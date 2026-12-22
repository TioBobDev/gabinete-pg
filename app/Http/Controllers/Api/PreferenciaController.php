<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Per-user screen settings: last notice seen, rapporteur name, Google link.
 */
class PreferenciaController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $preferencias = $request->user()->preferencias ?? [];
        unset($preferencias['gcalIcs']);

        return response()->json((object) $preferencias);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'seen' => ['nullable', 'string', 'max:40'],
            'gcal' => ['nullable', 'boolean'],
            'relNome' => ['nullable', 'string', 'max:120'],
            'perfil' => ['nullable', 'string', 'max:64'],
        ]);

        $usuario = $request->user();
        $guardadas = array_intersect_key($usuario->preferencias ?? [], ['gcalIcs' => true]);
        $usuario->forceFill(['preferencias' => $validated + $guardadas])->save();

        return response()->json((object) $validated);
    }
}
