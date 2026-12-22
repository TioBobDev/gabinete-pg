<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;

/**
 * Names and units of everyone, used to show who wrote each progress note.
 */
class MembroController extends Controller
{
    public function index(): JsonResponse
    {
        $membros = User::query()->orderBy('name')->get(['id', 'name', 'login', 'unidade_id', 'ultimo_acesso']);

        return response()->json($membros->map(fn (User $usuario) => [
            'id' => (string) $usuario->id,
            'nome' => $usuario->name,
            'login' => $usuario->login,
            'unidade' => $usuario->unidade_id ?? '',
            'ultimo' => $usuario->ultimo_acesso?->toIso8601String(),
        ])->values());
    }
}
