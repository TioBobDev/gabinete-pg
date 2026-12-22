<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Symfony\Component\Mailer\Transport\Dsn;
use Symfony\Component\Mailer\Transport\Smtp\EsmtpTransport;
use Symfony\Component\Mailer\Transport\Smtp\EsmtpTransportFactory;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // O PHP instalado no computador do Gabinete não traz certificados raiz configurados
        // (curl.cainfo / openssl.cafile). Sem eles, os acessos HTTPS ao Google falham com
        // "cURL error 60". Nesse caso, usa os certificados que acompanham o sistema.
        $certificados = resource_path('certs/cacert.pem');
        if (! ini_get('curl.cainfo') && ! ini_get('openssl.cafile') && is_file($certificados)) {
            Http::globalOptions(['verify' => $certificados]);

            // O mesmo vale para o SMTP (STARTTLS/SSL): sem certificados raiz o envio de e-mail falha.
            Mail::extend('smtp', function (array $config) use ($certificados): EsmtpTransport {
                $transporte = (new EsmtpTransportFactory)->create(new Dsn(
                    $config['scheme'] ?? ((int) ($config['port'] ?? 0) === 465 ? 'smtps' : 'smtp'),
                    $config['host'],
                    $config['username'] ?? null,
                    $config['password'] ?? null,
                    isset($config['port']) ? (int) $config['port'] : null,
                ));

                $transporte->getStream()->setStreamOptions(['ssl' => ['cafile' => $certificados]]);

                if (! empty($config['local_domain'])) {
                    $transporte->setLocalDomain($config['local_domain']);
                }

                return $transporte;
            });
        }

        // "Forte" level: 10+ characters with lower case, upper case, number and symbol.
        // The strength meter in public/js/forca-senha.js mirrors these criteria.
        Password::defaults(fn (): Password => Password::min(10)->mixedCase()->numbers()->symbols());

        RateLimiter::for('login', function (Request $request): Limit {
            return Limit::perMinute(5)->by(Str::lower((string) $request->input('login')).'|'.$request->ip());
        });
    }
}
