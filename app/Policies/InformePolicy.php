<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Reports are written by the Subprocuradoria itself.
 */
class InformePolicy extends DocumentoPolicy
{
    /**
     * @param  array<string, mixed>  $documento
     */
    public function create(User $user, array $documento): bool
    {
        return $user->pertenceA($documento['unidade'] ?? null);
    }

    /**
     * @param  array<string, mixed>  $documento
     */
    public function update(User $user, Model $registro, array $documento): bool
    {
        return $user->pertenceA($registro->unidade_id)
            && ($documento['unidade'] ?? null) === $registro->unidade_id;
    }

    public function delete(User $user, Model $registro): bool
    {
        return $user->pertenceA($registro->unidade_id);
    }
}
