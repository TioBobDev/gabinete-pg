<?php

namespace App\Http\Controllers\Api;

use App\Models\Determinacao;

class DeterminacaoController extends DocumentoController
{
    protected function modelo(): string
    {
        return Determinacao::class;
    }

    protected function regras(): array
    {
        return [
            'documento.unidade' => ['nullable', 'string', 'exists:unidades,id'],
        ];
    }
}
