<?php

namespace App\Services;

use App\Mail\SenhaProvisoriaMail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Gives a user a new generated password, makes them change it at the next
 * access and sends it by e-mail. The password is never returned or stored in
 * clear text.
 */
class SenhaProvisoria
{
    public function __construct(private GeradorDeSenha $gerador) {}

    /**
     * @return bool Whether the e-mail was handed to the mail server.
     */
    public function enviar(User $usuario): bool
    {
        $senha = $this->gerador->gerar();

        $usuario->forceFill(['password' => $senha, 'deve_trocar_senha' => true])->save();

        if (blank($usuario->email)) {
            return false;
        }

        try {
            Mail::to($usuario->email)->send(new SenhaProvisoriaMail($usuario, $senha));
        } catch (Throwable $erro) {
            report($erro);

            return false;
        }

        return true;
    }
}
