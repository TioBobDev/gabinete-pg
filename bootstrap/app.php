<?php

use App\Http\Middleware\ExigirTrocaDeSenha;
use App\Http\Middleware\GarantirUsuarioAtivo;
use App\Http\Middleware\ManterSessaoPwa;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');

        $middleware->alias([
            'usuario.ativo' => GarantirUsuarioAtivo::class,
            'sessao.pwa' => ManterSessaoPwa::class,
            'senha.trocada' => ExigirTrocaDeSenha::class,
        ]);
        $middleware->redirectGuestsTo(fn () => route('login'));

        // The API stores the screens' records exactly as sent ('' stays '').
        $middleware->convertEmptyStringsToNull(except: [fn (Request $request) => $request->is('api/*')]);
        $middleware->trimStrings(except: [fn (Request $request) => $request->is('api/*')]);
        $middleware->redirectUsersTo(fn () => route('gabinete'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (ThrottleRequestsException $exception, Request $request) {
            if ($request->routeIs('login.store')) {
                return back()->withInput($request->only('login'))->withErrors(['login' => 'Muitas tentativas. Aguarde 1 minuto e tente de novo.']);
            }
        });

        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
