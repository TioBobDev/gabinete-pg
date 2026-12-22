<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class TrocaDeSenhaTest extends TestCase
{
    use RefreshDatabase;

    private function usuarioComSenhaProvisoria(): User
    {
        return User::factory()->comSenhaProvisoria()->create(['password' => 'Provisoria#2026']);
    }

    public function test_user_with_provisional_password_is_sent_to_the_change_screen(): void
    {
        $this->actingAs($this->usuarioComSenhaProvisoria())
            ->get(route('gabinete'))
            ->assertRedirect(route('senha.trocar'));
    }

    public function test_api_is_blocked_until_the_password_is_changed(): void
    {
        $this->actingAs($this->usuarioComSenhaProvisoria())
            ->getJson('/api/objetivos')
            ->assertForbidden()
            ->assertJson(['codigo' => 'senha_provisoria']);
    }

    public function test_change_screen_is_shown_to_the_user_with_provisional_password(): void
    {
        $this->actingAs($this->usuarioComSenhaProvisoria())
            ->get(route('senha.trocar'))
            ->assertOk()
            ->assertSee('Crie sua senha');
    }

    public function test_user_without_provisional_password_skips_the_change_screen(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('senha.trocar'))
            ->assertRedirect(route('gabinete'));
    }

    public function test_strong_password_is_saved_and_opens_the_system(): void
    {
        $usuario = $this->usuarioComSenhaProvisoria();

        $this->actingAs($usuario)
            ->put(route('senha.trocar.update'), ['atual' => 'Provisoria#2026', 'senha' => 'MinhaSenha!2026', 'senha_confirmation' => 'MinhaSenha!2026'])
            ->assertRedirect(route('gabinete'));

        $usuario->refresh();
        $this->assertFalse($usuario->deve_trocar_senha);
        $this->assertTrue(Hash::check('MinhaSenha!2026', $usuario->password));
        $this->actingAs($usuario)->get(route('gabinete'))->assertOk();
    }

    /**
     * @return array<string, array{string}>
     */
    public static function senhasQueNaoSaoFortes(): array
    {
        return [
            'curta' => ['Ab1!xyz'],
            'sem maiúscula' => ['minhasenha!2026'],
            'sem minúscula' => ['MINHASENHA!2026'],
            'sem número' => ['MinhaSenha!!!!'],
            'sem símbolo' => ['MinhaSenha2026'],
        ];
    }

    #[DataProvider('senhasQueNaoSaoFortes')]
    public function test_password_below_strong_level_is_rejected(string $senha): void
    {
        $usuario = $this->usuarioComSenhaProvisoria();

        $this->actingAs($usuario)
            ->put(route('senha.trocar.update'), ['atual' => 'Provisoria#2026', 'senha' => $senha, 'senha_confirmation' => $senha])
            ->assertSessionHasErrors('senha');

        $this->assertTrue($usuario->fresh()->deve_trocar_senha);
    }

    public function test_new_password_must_differ_from_the_provisional_one(): void
    {
        $this->actingAs($this->usuarioComSenhaProvisoria())
            ->put(route('senha.trocar.update'), ['atual' => 'Provisoria#2026', 'senha' => 'Provisoria#2026', 'senha_confirmation' => 'Provisoria#2026'])
            ->assertSessionHasErrors(['senha' => 'A nova senha precisa ser diferente da atual.']);
    }

    public function test_wrong_provisional_password_is_rejected(): void
    {
        $this->actingAs($this->usuarioComSenhaProvisoria())
            ->put(route('senha.trocar.update'), ['atual' => 'errada', 'senha' => 'MinhaSenha!2026', 'senha_confirmation' => 'MinhaSenha!2026'])
            ->assertSessionHasErrors(['atual' => 'Senha atual incorreta.']);
    }

    public function test_confirmation_must_match(): void
    {
        $this->actingAs($this->usuarioComSenhaProvisoria())
            ->put(route('senha.trocar.update'), ['atual' => 'Provisoria#2026', 'senha' => 'MinhaSenha!2026', 'senha_confirmation' => 'Outra!Senha2026'])
            ->assertSessionHasErrors(['senha' => 'As senhas não conferem.']);
    }

    public function test_user_who_already_changed_cannot_use_the_first_access_route(): void
    {
        $this->actingAs(User::factory()->create(['password' => 'SenhaAntiga#1']))
            ->put(route('senha.trocar.update'), ['atual' => 'SenhaAntiga#1', 'senha' => 'MinhaSenha!2026', 'senha_confirmation' => 'MinhaSenha!2026'])
            ->assertForbidden();
    }

    public function test_logout_still_works_while_the_password_is_provisional(): void
    {
        $this->actingAs($this->usuarioComSenhaProvisoria())
            ->post(route('logout'))
            ->assertRedirect(route('login'));

        $this->assertGuest();
    }
}
