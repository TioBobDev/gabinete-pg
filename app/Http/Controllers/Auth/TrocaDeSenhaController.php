<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\TrocarSenhaRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

/**
 * First access: the user replaces the generated password with their own.
 */
class TrocaDeSenhaController extends Controller
{
    public function create(Request $request): View|RedirectResponse
    {
        if (! $request->user()->deve_trocar_senha) {
            return redirect()->route('gabinete');
        }

        return view('auth.trocar-senha');
    }

    public function update(TrocarSenhaRequest $request): RedirectResponse
    {
        abort_unless($request->user()->deve_trocar_senha, 403);

        $ehSessaoPwa = (bool) $request->session()->get('sessao_pwa', false)
            || $request->hasCookie(Auth::guard('web')->getRecallerName());

        $request->user()->forceFill([
            'password' => $request->validated('senha'),
            'deve_trocar_senha' => false,
        ])->save();

        if ($ehSessaoPwa) {
            Auth::login($request->user()->fresh(), true);
            $request->session()->put('sessao_pwa', true);
        } else {
            $request->session()->regenerate();
        }

        return redirect()->route('gabinete');
    }
}
