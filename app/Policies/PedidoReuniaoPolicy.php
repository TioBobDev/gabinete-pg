<?php

namespace App\Policies;

use App\Models\PedidoReuniao;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * A Subprocuradoria asks for meetings for itself, answers a new date or time
 * proposed by the Procurador-Geral, and may withdraw a request not yet
 * answered. Everything else is the Gabinete's.
 */
class PedidoReuniaoPolicy extends DocumentoPolicy
{
    /**
     * @param  array<string, mixed>  $documento
     */
    public function create(User $user, array $documento): bool
    {
        return $user->pertenceA($documento['unidade'] ?? null)
            && ($documento['status'] ?? null) === PedidoReuniao::PENDENTE;
    }

    /**
     * @param  array<string, mixed>  $documento
     */
    public function update(User $user, Model $registro, array $documento): bool
    {
        return $user->pertenceA($registro->unidade_id)
            && ($documento['unidade'] ?? null) === $registro->unidade_id
            && $registro->status === PedidoReuniao::AGUARDANDO_SUB
            && in_array($documento['status'] ?? null, [PedidoReuniao::CONFIRMADA, PedidoReuniao::RECUSADA_SUB], true)
            && $this->mantemCampos($registro, $documento, ['assunto', 'data', 'hora', 'dataPedida', 'horaPedida']);
    }

    public function delete(User $user, Model $registro): bool
    {
        return $user->pertenceA($registro->unidade_id)
            && $registro->status === PedidoReuniao::PENDENTE;
    }
}
