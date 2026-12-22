<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class RedefinirSenhaMail extends Mailable
{
    public function __construct(public User $usuario, public string $token) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Redefinição de senha do Gabinete PG');
    }

    public function content(): Content
    {
        $minutos = (int) config('auth.passwords.users.expire');

        return new Content(
            markdown: 'mail.redefinir-senha',
            with: [
                'url' => route('senha.redefinir', ['token' => $this->token, 'email' => $this->usuario->email]),
                'minutos' => $minutos,
            ],
        );
    }
}
