<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;

class LoginController extends Controller
{
    public static function ehAcessoPwaOuMovel(Request $request): bool
    {
        if ($request->boolean('pwa') || $request->header('Sec-CH-UA-Mobile') === '?1') {
            return true;
        }

        return preg_match('/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i', (string) $request->userAgent()) === 1;
    }

    public function create(Request $request): View
    {
        return view('auth.login', [
            'inatividade' => $request->boolean('inatividade'),
            'inatividadePwa' => $request->input('motivo') === 'pwa',
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $credenciais = $request->validate([
            'login' => ['required', 'string', 'max:60'],
            'senha' => ['required', 'string', 'max:64'],
        ]);

        $manterSessaoPwa = self::ehAcessoPwaOuMovel($request);

        $autenticado = Auth::attempt([
            'login' => mb_strtolower(trim($credenciais['login'])),
            'password' => $credenciais['senha'],
            'ativo' => true,
        ], $manterSessaoPwa);

        if (! $autenticado) {
            throw ValidationException::withMessages(['login' => 'Usuário ou senha incorretos, ou acesso desativado.']);
        }

        $request->session()->regenerate();
        $request->session()->put('sessao_pwa', $manterSessaoPwa);
        $request->user()->forceFill(['ultimo_acesso' => now()])->save();

        return redirect()->intended(route('gabinete'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        $parametros = [];
        if ($request->boolean('inatividade')) {
            $parametros['inatividade'] = 1;
            if ($request->input('motivo') === 'pwa') {
                $parametros['motivo'] = 'pwa';
            }
        }

        return redirect()->route('login', $parametros);
    }
}
