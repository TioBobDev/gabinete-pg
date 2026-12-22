<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Colégio de Procuradores: as Subprocuradorias têm as mesmas funções do
 * Gabinete (cadastrar, editar e excluir), a pedido do Procurador-Geral.
 */
class ItemPautaPolicy extends DocumentoPolicy
{
    public function create(User $user, array $documento): bool
    {
        return true;
    }

    public function update(User $user, Model $registro, array $documento): bool
    {
        return true;
    }

    public function delete(User $user, Model $registro): bool
    {
        return true;
    }
}
