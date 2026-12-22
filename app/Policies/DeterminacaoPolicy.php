<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * A Subprocuradoria reports compliance with the determinations addressed to
 * it, without changing what was determined or the deadline.
 */
class DeterminacaoPolicy extends DocumentoPolicy
{
    /**
     * @param  array<string, mixed>  $documento
     */
    public function update(User $user, Model $registro, array $documento): bool
    {
        return $user->pertenceA($registro->unidade_id)
            && $this->mantemCampos($registro, $documento, ['unidade', 'texto', 'prazo', 'responsavel', 'origem', 'ref']);
    }
}
