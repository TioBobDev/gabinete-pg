<?php

namespace Tests\Feature\Auth;

use App\Mail\RedefinirSenhaMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class RedefinirSenhaTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_page_links_to_the_forgot_password_screen(): void
    {
        $this->get(route('login'))->assertOk()->assertSee(route('senha.esqueci'));
        $this->get(route('senha.esqueci'))->assertOk()->assertSee('Esqueci minha senha');
    }

    public function test_registered_email_receives_the_reset_link(): void
    {
        Mail::fake();
        $usuario = User::factory()->create(['email' => 'maria@exemplo.com']);

        $this->post(route('senha.esqueci.enviar'), ['email' => 'Maria@Exemplo.com'])
            ->assertSessionHas('status');

        Mail::assertSent(RedefinirSenhaMail::class, function (RedefinirSenhaMail $mail) use ($usuario): bool {
            return $mail->hasTo('maria@exemplo.com')
                && str_contains($mail->render(), route('senha.redefinir', ['token' => $mail->token, 'email' => $usuario->email]));
        });
    }

    public function test_unknown_email_gets_the_same_answer_and_no_mail(): void
    {
        Mail::fake();

        $this->post(route('senha.esqueci.enviar'), ['email' => 'ninguem@exemplo.com'])
            ->assertSessionHas('status')
            ->assertSessionHasNoErrors();

        Mail::assertNothingSent();
    }

    public function test_deactivated_user_does_not_receive_the_link(): void
    {
        Mail::fake();
        User::factory()->inativo()->create(['email' => 'ex@exemplo.com']);

        $this->post(route('senha.esqueci.enviar'), ['email' => 'ex@exemplo.com'])->assertSessionHas('status');

        Mail::assertNothingSent();
    }

    public function test_reset_screen_opens_with_the_token(): void
    {
        $this->get(route('senha.redefinir', ['token' => 'abc', 'email' => 'maria@exemplo.com']))
            ->assertOk()
            ->assertSee('Criar nova senha')
            ->assertSee('maria@exemplo.com');
    }

    public function test_strong_password_is_saved_through_the_link(): void
    {
        $usuario = User::factory()->comSenhaProvisoria()->create(['email' => 'maria@exemplo.com', 'password' => 'Antiga#12345']);
        $token = Password::createToken($usuario);

        $this->post(route('senha.redefinir.salvar'), ['token' => $token, 'email' => 'maria@exemplo.com', 'senha' => 'NovaSenha!2026', 'senha_confirmation' => 'NovaSenha!2026'])
            ->assertRedirect(route('login'))
            ->assertSessionHas('status');

        $usuario->refresh();
        $this->assertTrue(Hash::check('NovaSenha!2026', $usuario->password));
        $this->assertFalse($usuario->deve_trocar_senha);

        $this->post(route('login.store'), ['login' => $usuario->login, 'senha' => 'NovaSenha!2026'])->assertRedirect(route('gabinete'));
    }

    public function test_weak_password_is_rejected_through_the_link(): void
    {
        $usuario = User::factory()->create(['email' => 'maria@exemplo.com', 'password' => 'Antiga#12345']);
        $token = Password::createToken($usuario);

        $this->post(route('senha.redefinir.salvar'), ['token' => $token, 'email' => 'maria@exemplo.com', 'senha' => 'senhafraca', 'senha_confirmation' => 'senhafraca'])
            ->assertSessionHasErrors('senha');

        $this->assertTrue(Hash::check('Antiga#12345', $usuario->fresh()->password));
    }

    public function test_invalid_token_is_rejected(): void
    {
        $usuario = User::factory()->create(['email' => 'maria@exemplo.com', 'password' => 'Antiga#12345']);

        $this->post(route('senha.redefinir.salvar'), ['token' => 'invalido', 'email' => 'maria@exemplo.com', 'senha' => 'NovaSenha!2026', 'senha_confirmation' => 'NovaSenha!2026'])
            ->assertSessionHasErrors(['email' => 'Este link é inválido ou já expirou. Peça um novo link.']);

        $this->assertTrue(Hash::check('Antiga#12345', $usuario->fresh()->password));
    }

    public function test_token_can_only_be_used_once(): void
    {
        $usuario = User::factory()->create(['email' => 'maria@exemplo.com']);
        $token = Password::createToken($usuario);
        $dados = ['token' => $token, 'email' => 'maria@exemplo.com', 'senha' => 'NovaSenha!2026', 'senha_confirmation' => 'NovaSenha!2026'];

        $this->post(route('senha.redefinir.salvar'), $dados)->assertRedirect(route('login'));
        $this->post(route('senha.redefinir.salvar'), ['senha' => 'OutraSenha!2026', 'senha_confirmation' => 'OutraSenha!2026'] + $dados)->assertSessionHasErrors('email');
    }
}
