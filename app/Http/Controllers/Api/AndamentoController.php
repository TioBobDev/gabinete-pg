<?php

namespace App\Http\Controllers\Api;

use App\Models\Andamento;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class AndamentoController extends DocumentoController
{
    protected function modelo(): string
    {
        return Andamento::class;
    }

    protected function regras(): array
    {
        return [
            'documento.obj' => ['required', 'string', 'exists:objetivos,id'],
        ];
    }

    /**
     * The author is always the logged-in user, never what the browser sends.
     */
    protected function prepararDocumento(Request $request, Model $registro, array $documento): array
    {
        if (! $registro->exists) {
            $registro->autor_id = $request->user()->id;
            $documento['autor'] = (string) $request->user()->id;
        }

        return $documento;
    }
}
