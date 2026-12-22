<?php

namespace Tests\Feature\Api;

use App\Mail\SenhaProvisoriaMail;
use App\Models\Unidade;
use App\Models\User;
use App\Services\GeradorDeSenha;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Tests\TestCase;

class SenhaProvisoriaTest extends TestCase
{
    use RefreshDatabase;

    public function test_generated_password_always_meets_the_strong_level(): void
    {
        $gerador = new GeradorDeSenha;

        for ($i = 0; $i < 200; $i++) {
            $senha = $gerador->gerar();

            $this->assertGreaterThanOrEqual(12, strlen($senha));
            $this->assertSame($senha, e($senha), 'A senha gerada não pode ter caracteres que o e-mail escaparia.');
            $this->assertTrue(
                Validator::make(['senha' => $senha], ['senha' => Password::defaults()])->passes(),
                "A senha gerada {$senha} não é Forte.",
            );
        }
    }

    public function test_creating_a_user_generates_a_password_and_emails_it(): void
    {
        Mail::fake();
        $unidade = Unidade::factory()->create();

        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'Joao', 'login' => 'joao.fiscal', 'email' => 'Joao@Exemplo.com', 'perfil' => 'sub', 'unidade' => $unidade->id])
            ->assertCreated()
            ->assertJson(['email' => 'joao@exemplo.com', 'senhaProvisoria' => true, 'emailEnviado' => true])
            ->assertJsonMissingPath('password');

        $usuario = User::query()->firstWhere('login', 'joao.fiscal');
        $this->assertTrue($usuario->deve_trocar_senha);

        Mail::assertSent(SenhaProvisoriaMail::class, function (SenhaProvisoriaMail $mail) use ($usuario): bool {
            return $mail->hasTo('joao@exemplo.com')
                && Hash::check($mail->senha, $usuario->password)
                && str_contains($mail->render(), $mail->senha);
        });
    }

    public function test_password_field_is_no_longer_accepted_on_creation(): void
    {
        Mail::fake();

        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'X', 'login' => 'x.y', 'email' => 'x@exemplo.com', 'perfil' => 'gab', 'senha' => 'Escolhida#123'])
            ->assertCreated();

        Mail::assertSent(SenhaProvisoriaMail::class, function (SenhaProvisoriaMail $mail): bool {
            return $mail->senha !== 'Escolhida#123';
        });
    }

    public function test_email_is_required_and_unique_on_creation(): void
    {
        User::factory()->create(['email' => 'repetido@exemplo.com']);

        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'X', 'login' => 'x.y', 'perfil' => 'gab'])
            ->assertJsonValidationErrors(['email' => 'Informe o e-mail para enviar a senha.']);

        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'X', 'login' => 'x.y', 'email' => 'repetido@exemplo.com', 'perfil' => 'gab'])
            ->assertJsonValidationErrors(['email' => 'Este e-mail já está cadastrado.']);

        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'X', 'login' => 'x.y', 'email' => 'nao-e-email', 'perfil' => 'gab'])
            ->assertJsonValidationErrors(['email' => 'Informe um e-mail válido.']);
    }

    public function test_user_is_created_even_if_the_email_cannot_be_sent(): void
    {
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('SMTP fora do ar'));
        $this->withoutExceptionHandling([\RuntimeException::class]);

        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'X', 'login' => 'x.y', 'email' => 'x@exemplo.com', 'perfil' => 'gab'])
            ->assertCreated()
            ->assertJson(['emailEnviado' => false, 'senhaProvisoria' => true]);

        $this->assertDatabaseHas('users', ['login' => 'x.y', 'deve_trocar_senha' => true]);
    }

    public function test_editing_does_not_touch_the_password(): void
    {
        Mail::fake();
        $usuario = User::factory()->create(['password' => 'SenhaAntiga#1']);

        $this->actingAs(User::factory()->create())
            ->putJson("/api/usuarios/{$usuario->id}", ['nome' => 'Novo', 'login' => $usuario->login, 'email' => 'novo@exemplo.com', 'perfil' => 'gab'])
            ->assertOk()
            ->assertJson(['email' => 'novo@exemplo.com']);

        $this->assertTrue(Hash::check('SenhaAntiga#1', $usuario->fresh()->password));
        $this->assertFalse($usuario->fresh()->deve_trocar_senha);
        Mail::assertNothingSent();
    }

    public function test_gabinete_sends_a_new_password_to_a_user_who_forgot_it(): void
    {
        Mail::fake();
        $usuario = User::factory()->create(['password' => 'SenhaAntiga#1', 'email' => 'esqueceu@exemplo.com']);

        $this->actingAs(User::factory()->create())
            ->postJson("/api/usuarios/{$usuario->id}/senha")
            ->assertOk()
            ->assertJson(['emailEnviado' => true, 'senhaProvisoria' => true]);

        $this->assertFalse(Hash::check('SenhaAntiga#1', $usuario->fresh()->password));
        $this->assertTrue($usuario->fresh()->deve_trocar_senha);
        Mail::assertSent(SenhaProvisoriaMail::class, fn (SenhaProvisoriaMail $mail): bool => $mail->hasTo('esqueceu@exemplo.com'));
    }

    public function test_new_password_needs_a_registered_email(): void
    {
        Mail::fake();
        $usuario = User::factory()->create(['email' => null]);

        $this->actingAs(User::factory()->create())
            ->postJson("/api/usuarios/{$usuario->id}/senha")
            ->assertUnprocessable();

        Mail::assertNothingSent();
    }

    public function test_subprocuradoria_cannot_send_new_passwords(): void
    {
        $sub = User::factory()->daSubprocuradoria(Unidade::factory()->create())->create();
        $alvo = User::factory()->create();

        $this->actingAs($sub)->postJson("/api/usuarios/{$alvo->id}/senha")->assertForbidden();
    }
}
