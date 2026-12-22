<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class SenhaProvisoriaMail extends Mailable
{
    public function __construct(public User $usuario, public string $senha) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Seu acesso ao Gabinete PG');
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.senha-provisoria',
            with: ['url' => route('login')],
        );
    }
}
