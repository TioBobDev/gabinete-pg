<?php

namespace App\Http\Controllers\Api;

use App\Models\ItemPauta;

class ItemPautaController extends DocumentoController
{
    protected function modelo(): string
    {
        return ItemPauta::class;
    }

    protected function regras(): array
    {
        return [
            'documento.reuniao' => ['nullable', 'string', 'exists:reunioes,id'],
        ];
    }
}
