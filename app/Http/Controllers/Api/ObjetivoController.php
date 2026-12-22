<?php

namespace App\Http\Controllers\Api;

use App\Models\Objetivo;

class ObjetivoController extends DocumentoController
{
    protected function modelo(): string
    {
        return Objetivo::class;
    }

    protected function regras(): array
    {
        return [
            'documento.unidade' => ['nullable', 'string', 'exists:unidades,id'],
        ];
    }
}
