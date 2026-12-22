<?php

namespace App\Http\Controllers\Api;

use App\Models\Reuniao;

class ReuniaoController extends DocumentoController
{
    protected function modelo(): string
    {
        return Reuniao::class;
    }
}
