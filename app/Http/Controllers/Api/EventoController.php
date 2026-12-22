<?php

namespace App\Http\Controllers\Api;

use App\Models\Evento;

class EventoController extends DocumentoController
{
    protected function modelo(): string
    {
        return Evento::class;
    }
}
