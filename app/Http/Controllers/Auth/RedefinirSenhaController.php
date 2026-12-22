<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\NovaSenhaPorEmailRequest;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;

/**
 * "Esqueci minha senha": the user asks for a link by e-mail and chooses a new
 * password through it.
 */
class RedefinirSenhaController extends Controller
{
    public function create(): View
    {
        return view('auth.esqueci-senha');
    }

    /**
     * The answer is always the same, so the form cannot be used to find out
     * which e-mails are registered.
     */
    public function store(Request $request): RedirectResponse
    {
        $dados = $request->validate(['email' => ['required', 'string', 'email', 'max:120']], [
            'email.required' => 'Informe o seu e-mail.',
            'email.email' => 'Informe um e-mail válido.',
        ]);

        Password::sendResetLink(['email' => mb_strtolower(trim($dados['email'])), 'ativo' => true]);

        return back()->with('status', 'Se este e-mail estiver cadastrado, enviamos um link para criar uma nova senha. Ele vale por '.config('auth.passwords.users.expire').' minutos.');
    }

    public function edit(Request $request, string $token): View
    {
        return view('auth.redefinir-senha', ['token' => $token, 'email' => (string) $request->query('email')]);
    }

    public function update(NovaSenhaPorEmailRequest $request): RedirectResponse
    {
        $status = Password::reset(
            $request->only('email', 'token') + ['password' => $request->input('senha'), 'ativo' => true],
            function (User $usuario, string $senha): void {
                $usuario->forceFill([
                    'password' => $senha,
                    'deve_trocar_senha' => false,
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($usuario));
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['email' => 'Este link é inválido ou já expirou. Peça um novo link.']);
        }

        return redirect()->route('login')->with('status', 'Senha redefinida. Entre com a sua nova senha.');
    }
}
