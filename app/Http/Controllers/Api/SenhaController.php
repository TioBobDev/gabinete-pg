<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TrocarSenhaRequest;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class SenhaController extends Controller
{
    public function update(TrocarSenhaRequest $request): Response
    {
        $ehSessaoPwa = (bool) $request->session()->get('sessao_pwa', false)
            || $request->hasCookie(Auth::guard('web')->getRecallerName());

        $request->user()->update(['password' => $request->validated('senha')]);

        if ($ehSessaoPwa) {
            Auth::login($request->user()->fresh(), true);
            $request->session()->put('sessao_pwa', true);
        }

        return response()
            ->noContent()
            ->header('X-CSRF-Token', csrf_token());
    }
}
