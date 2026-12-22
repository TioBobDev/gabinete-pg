<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class SessaoPwaTest extends TestCase
{
    use RefreshDatabase;

    public function test_desktop_login_does_not_issue_remember_cookie(): void
    {
        $usuario = User::factory()->create([
            'login' => 'maria.silva',
            'password' => 'SenhaForte123!',
            'remember_token' => null,
        ]);
        $nomeCookie = Auth::guard('web')->getRecallerName();

        $resposta = $this->withHeader('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)')
            ->post(route('login.store'), [
                'login' => 'maria.silva',
                'senha' => 'SenhaForte123!',
                'pwa' => '0',
            ]);

        $resposta->assertRedirect(route('gabinete'));
        $resposta->assertCookieMissing($nomeCookie);
        $this->assertNull($usuario->fresh()->remember_token);

        $this->getJson(route('api.sessao'))
            ->assertOk()
            ->assertHeader('X-CSRF-Token')
            ->assertJsonPath('sessaoPwa', false);
    }

    public function test_pwa_or_mobile_login_issues_remember_cookie_and_marks_pwa_session(): void
    {
        $usuario = User::factory()->create([
            'login' => 'maria.silva',
            'password' => 'SenhaForte123!',
            'remember_token' => null,
        ]);
        $nomeCookie = Auth::guard('web')->getRecallerName();

        $resposta = $this->post(route('login.store'), [
            'login' => 'maria.silva',
            'senha' => 'SenhaForte123!',
            'pwa' => '1',
        ]);

        $resposta->assertRedirect(route('gabinete'));
        $resposta->assertCookie($nomeCookie);
        $this->assertNotNull($usuario->fresh()->remember_token);

        $this->getJson(route('api.sessao'))
            ->assertOk()
            ->assertHeader('X-CSRF-Token')
            ->assertJsonPath('sessaoPwa', true);
    }

    public function test_mobile_user_agent_automatically_enables_three_month_pwa_session(): void
    {
        $nomeCookie = Auth::guard('web')->getRecallerName();
        User::factory()->create(['login' => 'maria.silva', 'password' => 'SenhaForte123!']);

        $resposta = $this->withHeader('User-Agent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15')
            ->post(route('login.store'), [
                'login' => 'maria.silva',
                'senha' => 'SenhaForte123!',
            ]);

        $resposta->assertRedirect(route('gabinete'));
        $resposta->assertCookie($nomeCookie);
    }

    public function test_pwa_session_stays_active_with_sliding_three_month_window_across_expired_php_sessions(): void
    {
        $this->freezeTime();

        $usuario = User::factory()->create(['login' => 'maria.silva', 'password' => 'SenhaForte123!']);
        $nomeCookie = Auth::guard('web')->getRecallerName();

        $login = $this->post(route('login.store'), [
            'login' => 'maria.silva',
            'senha' => 'SenhaForte123!',
            'pwa' => '1',
        ]);

        $valorCookie = $login->getCookie($nomeCookie)?->getValue();
        $this->assertNotNull($valorCookie);

        // Simulate the short PHP server session expiring after closing the app, then returning 89 days later.
        $this->travel(89)->days();
        $this->app['auth']->forgetGuards();
        $this->flushSession();

        $retorno89Dias = $this->withCredentials()
            ->withCookie($nomeCookie, $valorCookie)
            ->getJson(route('api.sessao'));

        $retorno89Dias->assertOk()
            ->assertJsonPath('sessaoPwa', true);

        $this->assertSame(now()->toIso8601String(), $usuario->fresh()->ultimo_acesso?->toIso8601String());

        // Returning another 60 days later (149 days after login, but only 60 days idle) still keeps the session alive.
        $this->travel(60)->days();
        $this->app['auth']->forgetGuards();
        $this->flushSession();

        $this->withCredentials()
            ->withCookie($nomeCookie, $valorCookie)
            ->getJson(route('api.sessao'))
            ->assertOk()
            ->assertJsonPath('sessaoPwa', true);
    }

    public function test_pwa_session_expires_after_more_than_90_days_of_inactivity(): void
    {
        $this->freezeTime();

        $usuario = User::factory()->create(['login' => 'maria.silva', 'password' => 'SenhaForte123!']);
        $nomeCookie = Auth::guard('web')->getRecallerName();

        $login = $this->post(route('login.store'), [
            'login' => 'maria.silva',
            'senha' => 'SenhaForte123!',
            'pwa' => '1',
        ]);

        $valorCookie = $login->getCookie($nomeCookie)?->getValue();
        $this->assertNotNull($valorCookie);

        $this->travel(91)->days();
        $this->app['auth']->forgetGuards();
        $this->flushSession();

        $resposta = $this->withCookie($nomeCookie, $valorCookie)
            ->get(route('gabinete'));

        $resposta->assertRedirect(route('login', ['inatividade' => 1, 'motivo' => 'pwa']));
        $this->assertGuest();

        $this->get(route('login', ['inatividade' => 1, 'motivo' => 'pwa']))
            ->assertOk()
            ->assertSee('Sua sessão foi encerrada após 3 meses sem acesso.');

        $this->assertNotNull($usuario->fresh());
    }

    public function test_pwa_api_returns_401_after_more_than_90_days_of_inactivity(): void
    {
        $this->freezeTime();

        User::factory()->create(['login' => 'maria.silva', 'password' => 'SenhaForte123!']);
        $nomeCookie = Auth::guard('web')->getRecallerName();

        $login = $this->post(route('login.store'), [
            'login' => 'maria.silva',
            'senha' => 'SenhaForte123!',
            'pwa' => '1',
        ]);

        $valorCookie = $login->getCookie($nomeCookie)?->getValue();

        $this->travel(91)->days();
        $this->app['auth']->forgetGuards();
        $this->flushSession();

        $this->withCredentials()
            ->withCookie($nomeCookie, (string) $valorCookie)
            ->getJson('/api/objetivos')
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Sessão encerrada após 3 meses sem acesso.');

        $this->assertGuest();
    }

    public function test_changing_provisional_password_in_pwa_reissues_valid_remember_cookie(): void
    {
        $this->freezeTime();

        User::factory()->comSenhaProvisoria()->create([
            'login' => 'maria.silva',
            'password' => 'Provisoria123!',
        ]);
        $nomeCookie = Auth::guard('web')->getRecallerName();

        $this->post(route('login.store'), [
            'login' => 'maria.silva',
            'senha' => 'Provisoria123!',
            'pwa' => '1',
        ])->assertRedirect(route('gabinete'));

        $troca = $this->put(route('senha.trocar.update'), [
            'atual' => 'Provisoria123!',
            'senha' => 'NovaSenhaForte99!',
            'senha_confirmation' => 'NovaSenhaForte99!',
        ]);

        $troca->assertRedirect(route('gabinete'));
        $novoCookie = $troca->getCookie($nomeCookie)?->getValue();
        $this->assertNotNull($novoCookie);

        $this->travel(30)->days();
        $this->app['auth']->forgetGuards();
        $this->flushSession();

        $this->withCredentials()
            ->withCookie($nomeCookie, $novoCookie)
            ->getJson(route('api.sessao'))
            ->assertOk()
            ->assertJsonPath('sessaoPwa', true);
    }
}
