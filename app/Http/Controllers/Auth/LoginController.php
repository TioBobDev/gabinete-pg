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
    public function create(Request $request): View
    {
        return view('auth.login', ['inatividade' => $request->boolean('inatividade')]);
    }

    public function store(Request $request): RedirectResponse
    {
        $credenciais = $request->validate([
            'login' => ['required', 'string', 'max:60'],
            'senha' => ['required', 'string', 'max:64'],
        ]);

        $autenticado = Auth::attempt([
            'login' => mb_strtolower(trim($credenciais['login'])),
            'password' => $credenciais['senha'],
            'ativo' => true,
        ]);

        if (! $autenticado) {
            throw ValidationException::withMessages(['login' => 'Usuário ou senha incorretos, ou acesso desativado.']);
        }

        $request->session()->regenerate();
        $request->user()->forceFill(['ultimo_acesso' => now()])->save();

        return redirect()->intended(route('gabinete'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login', $request->boolean('inatividade') ? ['inatividade' => 1] : []);
    }
}
