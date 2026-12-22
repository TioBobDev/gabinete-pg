<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AgendaIcs;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

/**
 * Links the user's Google Calendar through its secret iCal address and
 * returns its events, read only, for the agenda screens.
 */
class GoogleAgendaController extends Controller
{
    public function show(Request $request, AgendaIcs $agenda): JsonResponse
    {
        $url = $this->endereco($request);
        if ($url === null) {
            return response()->json(['vinculado' => false, 'eventos' => []]);
        }

        $dados = $request->validate([
            'de' => ['required', 'date_format:Y-m-d'],
            'ate' => ['required', 'date_format:Y-m-d', 'after_or_equal:de'],
        ]);

        try {
            [$ics, $em] = $this->baixar($url, $request->boolean('forcar'));
        } catch (\Throwable) {
            return response()->json(['vinculado' => true, 'erro' => 'Não foi possível ler o Google Agenda agora. Tente atualizar em instantes.', 'eventos' => []]);
        }

        return response()->json([
            'vinculado' => true,
            'atualizado' => $em,
            'eventos' => $agenda->eventos($ics, $dados['de'], $dados['ate']),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $url = trim((string) $request->input('url'));
        $url = preg_replace('#^webcal://#i', 'https://', $url);

        if (! preg_match('#^https://[^\s]+$#i', $url)) {
            throw ValidationException::withMessages(['url' => 'Cole o "Endereço secreto no formato iCal" do Google Agenda (começa com https://).']);
        }

        try {
            [$ics] = $this->baixar($url, true);
        } catch (\Throwable) {
            throw ValidationException::withMessages(['url' => 'Não foi possível abrir esse endereço. Confira se copiou o endereço secreto inteiro.']);
        }

        if (! str_contains($ics, 'BEGIN:VCALENDAR')) {
            throw ValidationException::withMessages(['url' => 'Esse endereço não é de uma agenda. Use o "Endereço secreto no formato iCal".']);
        }

        $usuario = $request->user();
        $usuario->forceFill(['preferencias' => ['gcalIcs' => Crypt::encryptString($url)] + ($usuario->preferencias ?? [])])->save();

        return response()->json(['vinculado' => true]);
    }

    public function destroy(Request $request): Response
    {
        $usuario = $request->user();
        $preferencias = $usuario->preferencias ?? [];
        unset($preferencias['gcalIcs']);
        $usuario->forceFill(['preferencias' => $preferencias])->save();

        return response()->noContent();
    }

    private function endereco(Request $request): ?string
    {
        $cifrado = $request->user()->preferencias['gcalIcs'] ?? null;
        if (! is_string($cifrado)) {
            return null;
        }

        try {
            return Crypt::decryptString($cifrado);
        } catch (\Throwable) {
            return null;
        }
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function baixar(string $url, bool $forcar): array
    {
        $chave = 'gcal-ics-'.md5($url);
        if ($forcar) {
            Cache::forget($chave);
        }

        return Cache::remember($chave, now()->addMinutes(5), function () use ($url) {
            $resposta = Http::timeout(20)->withHeaders(['Accept' => 'text/calendar'])->get($url)->throw();

            return [$resposta->body(), now()->toIso8601String()];
        });
    }
}
