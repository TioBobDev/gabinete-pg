<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SessaoController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $documento = $request->user()->paraDocumento();
        $documento['sessaoPwa'] = (bool) $request->session()->get('sessao_pwa', false);

        return response()
            ->json($documento)
            ->header('X-CSRF-Token', csrf_token());
    }
}
