<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

/**
 * Resoluções e Enunciados do Colégio de Procuradores.
 *
 * Baixa a planilha oficial do Google (compartilhada por link) como .xlsx e a
 * entrega à tela, que lê as abas no navegador. Guarda a última cópia boa em
 * storage/app/normas para continuar funcionando se o Google não responder.
 */
class NormasColegioController extends Controller
{
    private const ARQUIVO = 'normas/planilha.xlsx';

    private const VALIDADE_MINUTOS = 30;

    public function show(Request $request): Response
    {
        $disco = Storage::disk('local');
        $tem = $disco->exists(self::ARQUIVO);
        $idade = $tem ? time() - $disco->lastModified(self::ARQUIVO) : PHP_INT_MAX;
        $aviso = null;

        if ($request->boolean('forcar') || $idade > self::VALIDADE_MINUTOS * 60) {
            try {
                $resposta = Http::timeout(25)->get(self::endereco())->throw();
                $corpo = $resposta->body();
                if (! str_starts_with($corpo, "PK")) {
                    throw new \RuntimeException('A planilha não veio em formato Excel. Confira se ela está compartilhada para "qualquer pessoa com o link".');
                }
                $disco->put(self::ARQUIVO, $corpo);
                $tem = true;
            } catch (\Throwable $e) {
                report($e);
                $aviso = 'Não foi possível atualizar a partir da planilha do Google agora.';
            }
        }

        if (! $tem) {
            return response()->json(['message' => ($aviso ?? 'Planilha indisponível.').' Tente de novo em instantes.'], 503);
        }

        $headers = [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Cache-Control' => 'no-store',
            'X-Normas-Atualizado' => gmdate('c', $disco->lastModified(self::ARQUIVO)),
        ];
        if ($aviso !== null) {
            $headers['X-Normas-Aviso'] = rawurlencode($aviso);
        }

        return response($disco->get(self::ARQUIVO), 200, $headers);
    }

    public static function endereco(): string
    {
        return 'https://docs.google.com/spreadsheets/d/'.config('services.normas_colegio.planilha').'/export?format=xlsx';
    }
}
