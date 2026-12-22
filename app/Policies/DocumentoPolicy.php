<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Default rules for the system's records: the Gabinete can do everything,
 * Subprocuradorias can only read unless a policy grants more.
 */
abstract class DocumentoPolicy
{
    public function before(User $user): ?bool
    {
        return $user->ehGabinete() ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * @param  array<string, mixed>  $documento
     */
    public function create(User $user, array $documento): bool
    {
        return false;
    }

    /**
     * @param  array<string, mixed>  $documento
     */
    public function update(User $user, Model $registro, array $documento): bool
    {
        return false;
    }

    public function delete(User $user, Model $registro): bool
    {
        return false;
    }

    /**
     * Whether the listed fields keep the value already saved.
     *
     * @param  array<string, mixed>  $documento
     * @param  list<string>  $campos
     */
    protected function mantemCampos(Model $registro, array $documento, array $campos): bool
    {
        $atual = $registro->dados ?? [];

        foreach ($campos as $campo) {
            if (($atual[$campo] ?? null) != ($documento[$campo] ?? null)) {
                return false;
            }
        }

        return true;
    }
}
