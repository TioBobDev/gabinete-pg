<?php

namespace App\Http\Controllers\Api;

use App\Models\Unidade;

class UnidadeController extends DocumentoController
{
    protected function modelo(): string
    {
        return Unidade::class;
    }

    protected function regras(): array
    {
        return [
            'documento.nome' => ['required', 'string', 'max:255'],
            'documento.sigla' => ['nullable', 'string', 'max:40'],
        ];
    }
}
