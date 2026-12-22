<?php

namespace App\Http\Controllers\Api;

use App\Models\Contrato;

class ContratoController extends DocumentoController
{
    protected function modelo(): string
    {
        return Contrato::class;
    }

    protected function regras(): array
    {
        return [
            'documento.unidade' => ['nullable', 'string', 'exists:unidades,id'],
            'documento.numero' => ['required', 'string', 'max:60'],
            'documento.objeto' => ['required', 'string', 'max:4000'],
            'documento.fimVigente' => ['nullable', 'date_format:Y-m-d'],
            'documento.aditivos' => ['nullable', 'array', 'max:100'],
        ];
    }
}
