<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keeps mobile/PWA sessions active for up to 90 days of inactivity, sliding the
 * remember cookie forward on activity and logging out after 90 idle days.
 */
class ManterSessaoPwa
{
    public function handle(Request $request, Closure $next): Response
    {
        $usuario = $request->user();

        if ($usuario === null) {
            return $next($request);
        }

        $guard = Auth::guard('web');
        $veioDoCookieLembrar = $guard->viaRemember();
        $nomeCookieLembrar = $guard->getRecallerName();
        $temCookieLembrar = $request->hasCookie($nomeCookieLembrar);
        $ehSessaoPwa = (bool) $request->session()->get('sessao_pwa', false) || $veioDoCookieLembrar || $temCookieLembrar;

        if (! $ehSessaoPwa) {
            return $next($request);
        }

        $diasLimite = (int) config('auth.inatividade_pwa_dias', 90);

        if ($usuario->ultimo_acesso !== null && $usuario->ultimo_acesso->lt(now()->subDays($diasLimite))) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($request->expectsJson()) {
                return response()->json(['message' => 'Sessão encerrada após 3 meses sem acesso.'], 401);
            }

            return redirect()->route('login', ['inatividade' => 1, 'motivo' => 'pwa']);
        }

        if (! $request->session()->get('sessao_pwa')) {
            $request->session()->put('sessao_pwa', true);
        }

        $renovarCookie = $veioDoCookieLembrar
            || $usuario->ultimo_acesso === null
            || $usuario->ultimo_acesso->lt(now()->subHours(12));

        $renovarAcesso = $veioDoCookieLembrar
            || $usuario->ultimo_acesso === null
            || $usuario->ultimo_acesso->lt(now()->subMinutes(15));

        if ($renovarAcesso) {
            $usuario->forceFill(['ultimo_acesso' => now()])->save();
        }

        if ($renovarCookie && $temCookieLembrar) {
            $valorCookie = $request->cookie($nomeCookieLembrar);
            if (is_string($valorCookie) && $valorCookie !== '') {
                Cookie::queue(
                    $nomeCookieLembrar,
                    $valorCookie,
                    (int) config('auth.guards.web.remember', 129600),
                );
            }
        }

        return $next($request);
    }
}
