<?php

namespace App\Models;

use App\Enums\Perfil;
use App\Mail\RedefinirSenhaMail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Mail;

#[Fillable(['name', 'login', 'email', 'password', 'perfil', 'unidade_id', 'ativo', 'deve_trocar_senha'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'perfil' => Perfil::class,
            'ativo' => 'boolean',
            'deve_trocar_senha' => 'boolean',
            'ultimo_acesso' => 'datetime',
            'preferencias' => 'array',
        ];
    }

    /**
     * Sends the "forgot my password" link with the system's own e-mail.
     */
    public function sendPasswordResetNotification(#[\SensitiveParameter] $token): void
    {
        Mail::to($this->email)->send(new RedefinirSenhaMail($this, $token));
    }

    public function unidade(): BelongsTo
    {
        return $this->belongsTo(Unidade::class);
    }

    public function ehGabinete(): bool
    {
        return $this->perfil === Perfil::Gabinete;
    }

    public function pertenceA(?string $unidadeId): bool
    {
        return $unidadeId !== null && $this->unidade_id === $unidadeId;
    }

    /**
     * The user as the front end expects it in the "usuarios" collection.
     *
     * @return array<string, mixed>
     */
    public function paraDocumento(): array
    {
        return [
            'id' => (string) $this->id,
            'nome' => $this->name,
            'login' => $this->login,
            'email' => $this->email ?? '',
            'perfil' => $this->perfil->value,
            'unidade' => $this->unidade_id ?? '',
            'ativo' => $this->ativo,
            'temSenha' => true,
            'senhaProvisoria' => $this->deve_trocar_senha,
            'ultimo' => $this->ultimo_acesso?->toIso8601String(),
            'criado' => $this->created_at?->toIso8601String(),
        ];
    }
}
