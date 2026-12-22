<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * The Gabinete manages every agenda. A Subprocuradoria manages only its own
 * agenda and never sees the Procurador-Geral's.
 */
class EventoPolicy extends DocumentoPolicy
{
    /**
     * @param  array<string, mixed>  $documento
     */
    public function create(User $user, array $documento): bool
    {
        return $user->pertenceA($documento['agenda'] ?? null);
    }

    /**
     * @param  array<string, mixed>  $documento
     */
    public function update(User $user, Model $registro, array $documento): bool
    {
        return $user->pertenceA($registro->agenda_id)
            && ($documento['agenda'] ?? null) === $registro->agenda_id;
    }

    public function delete(User $user, Model $registro): bool
    {
        return $user->pertenceA($registro->agenda_id);
    }
}
