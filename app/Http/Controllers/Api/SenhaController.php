<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TrocarSenhaRequest;
use Illuminate\Http\Response;

class SenhaController extends Controller
{
    public function update(TrocarSenhaRequest $request): Response
    {
        $request->user()->update(['password' => $request->validated('senha')]);

        return response()->noContent();
    }
}
