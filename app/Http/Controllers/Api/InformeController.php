<?php

namespace App\Http\Controllers\Api;

use App\Models\Informe;

class InformeController extends DocumentoController
{
    protected function modelo(): string
    {
        return Informe::class;
    }

    protected function regras(): array
    {
        return [
            'documento.unidade' => ['nullable', 'string', 'exists:unidades,id'],
        ];
    }
}
