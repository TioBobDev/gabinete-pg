<?php

namespace App\Policies;

use App\Models\User;

/**
 * Only the Gabinete manages users and passwords.
 */
class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->ehGabinete();
    }

    public function create(User $user): bool
    {
        return $user->ehGabinete();
    }

    public function update(User $user, User $usuario): bool
    {
        return $user->ehGabinete();
    }

    public function delete(User $user, User $usuario): bool
    {
        return $user->ehGabinete() && ! $user->is($usuario);
    }
}
