<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * A Subprocuradoria updates the progress of its own goals but cannot create,
 * move or delete them, nor change what the Gabinete set (title, deadline,
 * owner, priority, archiving).
 */
class ObjetivoPolicy extends DocumentoPolicy
{
    /**
     * @param  array<string, mixed>  $documento
     */
    public function update(User $user, Model $registro, array $documento): bool
    {
        return $user->pertenceA($registro->unidade_id)
            && $this->mantemCampos($registro, $documento, ['unidade', 'titulo', 'prazo', 'resp', 'prioridade', 'prioritaria', 'arquivada']);
    }
}
