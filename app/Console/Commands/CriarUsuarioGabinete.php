<?php

namespace App\Console\Commands;

use App\Enums\Perfil;
use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

use function Laravel\Prompts\password;
use function Laravel\Prompts\text;

/**
 * Creates a Gabinete user or resets the password of an existing user.
 * Used for the first access and when someone is locked out.
 */
#[Signature('gabinete:usuario {login : Usuário de acesso} {--nome= : Nome completo} {--senha= : Senha (se omitida, será perguntada)}')]
#[Description('Cria um usuário do Gabinete ou redefine a senha de um usuário existente')]
class CriarUsuarioGabinete extends Command
{
    public function handle(): int
    {
        $login = mb_strtolower(trim((string) $this->argument('login')));

        if (! preg_match('/^[a-z0-9._@-]{3,60}$/', $login)) {
            $this->error('Usuário: de 3 a 60 letras, números, ponto, hífen ou @, sem espaços.');

            return self::FAILURE;
        }

        $usuario = User::query()->firstWhere('login', $login);
        $nome = $usuario?->name ?? ($this->option('nome') ?: text('Nome completo', required: true));
        $senha = $this->option('senha') ?: password('Nova senha (mínimo 8 caracteres)', required: true, validate: fn (string $valor) => mb_strlen($valor) < 8 ? 'Use pelo menos 8 caracteres.' : null);

        if (mb_strlen($senha) < 8) {
            $this->error('A senha precisa ter pelo menos 8 caracteres.');

            return self::FAILURE;
        }

        if ($usuario === null) {
            User::query()->create([
                'name' => $nome,
                'login' => $login,
                'password' => $senha,
                'perfil' => Perfil::Gabinete,
                'ativo' => true,
            ]);
            $this->info("Usuário do Gabinete {$login} criado.");

            return self::SUCCESS;
        }

        $usuario->update(['password' => $senha, 'ativo' => true]);
        $this->info("Senha de {$login} redefinida e acesso ativado.");

        return self::SUCCESS;
    }
}
