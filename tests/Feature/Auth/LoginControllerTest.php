<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/')->assertRedirect(route('login'));
    }

    public function test_api_returns_401_without_session(): void
    {
        $this->getJson('/api/objetivos')->assertUnauthorized();
    }

    public function test_correct_login_opens_the_system_and_records_last_access(): void
    {
        $user = User::factory()->create(['login' => 'maria.silva', 'password' => 'SenhaForte123']);

        $this->post(route('login.store'), ['login' => 'Maria.Silva', 'senha' => 'SenhaForte123'])
            ->assertRedirect(route('gabinete'));

        $this->assertAuthenticatedAs($user);
        $this->assertNotNull($user->fresh()->ultimo_acesso);
    }

    public function test_wrong_password_is_rejected_with_message(): void
    {
        User::factory()->create(['login' => 'maria.silva', 'password' => 'SenhaForte123']);

        $this->from(route('login'))
            ->post(route('login.store'), ['login' => 'maria.silva', 'senha' => 'errada'])
            ->assertRedirect(route('login'))
            ->assertSessionHasErrors(['login' => 'Usuário ou senha incorretos, ou acesso desativado.']);

        $this->assertGuest();
    }

    public function test_deactivated_user_cannot_log_in(): void
    {
        User::factory()->inativo()->create(['login' => 'ex.servidor', 'password' => 'SenhaForte123']);

        $this->post(route('login.store'), ['login' => 'ex.servidor', 'senha' => 'SenhaForte123'])
            ->assertSessionHasErrors('login');

        $this->assertGuest();
    }

    public function test_user_deactivated_during_session_is_logged_out(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user);
        $user->update(['ativo' => false]);

        $this->getJson('/api/objetivos')->assertUnauthorized();
        $this->assertGuest();
    }

    public function test_sixth_attempt_in_a_minute_is_blocked(): void
    {
        User::factory()->create(['login' => 'maria.silva', 'password' => 'SenhaForte123']);

        for ($tentativa = 0; $tentativa < 5; $tentativa++) {
            $this->post(route('login.store'), ['login' => 'maria.silva', 'senha' => 'errada']);
        }

        $this->from(route('login'))
            ->post(route('login.store'), ['login' => 'maria.silva', 'senha' => 'SenhaForte123'])
            ->assertSessionHasErrors(['login' => 'Muitas tentativas. Aguarde 1 minuto e tente de novo.']);

        $this->assertGuest();
    }

    public function test_logout_ends_the_session(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('logout'))
            ->assertRedirect(route('login'));

        $this->assertGuest();
    }
}
