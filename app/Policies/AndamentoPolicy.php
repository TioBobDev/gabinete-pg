<?php

namespace App\Policies;

use App\Models\Objetivo;
use App\Models\User;

/**
 * A Subprocuradoria records progress only on its own goals.
 */
class AndamentoPolicy extends DocumentoPolicy
{
    /**
     * @param  array<string, mixed>  $documento
     */
    public function create(User $user, array $documento): bool
    {
        $objetivo = Objetivo::query()->find($documento['obj'] ?? null);

        return $objetivo !== null && $user->pertenceA($objetivo->unidade_id);
    }
}
