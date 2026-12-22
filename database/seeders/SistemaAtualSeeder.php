<?php

namespace Database\Seeders;

use App\Enums\Perfil;
use App\Models\Andamento;
use App\Models\Determinacao;
use App\Models\Evento;
use App\Models\Informe;
use App\Models\ItemPauta;
use App\Models\Objetivo;
use App\Models\Reuniao;
use App\Models\Unidade;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Imports the data exported from the first version of the system
 * (database/seeders/dados/sistema-atual.json). Running it again only adds
 * what is missing, so it never overwrites records changed in the new system.
 *
 * Passwords from the first version cannot be converted, so imported users
 * get a random password and must have it reset with
 * `php artisan gabinete:usuario <login>`.
 */
class SistemaAtualSeeder extends Seeder
{
    /**
     * @var array<string, class-string<Model>>
     */
    private const COLECOES = [
        'unidades' => Unidade::class,
        'objetivos' => Objetivo::class,
        'andamentos' => Andamento::class,
        'eventos' => Evento::class,
        'reunioes' => Reuniao::class,
        'pauta' => ItemPauta::class,
        'informes' => Informe::class,
        'determinacoes' => Determinacao::class,
    ];

    public function run(): void
    {
        $arquivo = database_path('seeders/dados/sistema-atual.json');

        if (! is_file($arquivo)) {
            return;
        }

        /** @var array<string, list<array<string, mixed>>> $dados */
        $dados = json_decode((string) file_get_contents($arquivo), true, flags: JSON_THROW_ON_ERROR);

        DB::transaction(function () use ($dados): void {
            foreach (self::COLECOES as $colecao => $modelo) {
                foreach ($dados[$colecao] ?? [] as $documento) {
                    if ($modelo::query()->whereKey($documento['id'])->exists()) {
                        continue;
                    }

                    $registro = new $modelo;
                    $registro->setAttribute($registro->getKeyName(), $documento['id']);
                    $registro->preencherDocumento($documento)->save();
                }
            }

            foreach ($dados['usuarios'] ?? [] as $usuario) {
                User::query()->firstOrCreate(['login' => mb_strtolower($usuario['login'])], [
                    'name' => $usuario['nome'],
                    'perfil' => Perfil::from($usuario['perfil']),
                    'unidade_id' => $usuario['unidade'] ?: null,
                    'password' => Str::password(32),
                    'ativo' => true,
                ]);
            }
        });
    }
}
