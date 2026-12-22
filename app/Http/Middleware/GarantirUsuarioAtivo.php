<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Ends the session of a user the Gabinete has deactivated.
 */
class GarantirUsuarioAtivo
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user() !== null && ! $request->user()->ativo) {
            Auth::logout();
            $request->session()->invalidate();

            abort_if($request->expectsJson(), 401, 'Acesso desativado.');

            return redirect()->route('login');
        }

        return $next($request);
    }
}
