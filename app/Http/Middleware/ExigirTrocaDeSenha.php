<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keeps a user who still has the generated password on the "new password"
 * screen: nothing else in the system opens until it is changed.
 */
class ExigirTrocaDeSenha
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->deve_trocar_senha !== true) {
            return $next($request);
        }

        if ($request->expectsJson()) {
            return response()->json(['message' => 'Defina uma nova senha para continuar.', 'codigo' => 'senha_provisoria'], 403);
        }

        return redirect()->route('senha.trocar');
    }
}
