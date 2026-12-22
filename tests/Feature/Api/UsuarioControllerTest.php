<?php

namespace Tests\Feature\Api;

use App\Enums\Perfil;
use App\Mail\SenhaProvisoriaMail;
use App\Models\Unidade;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class UsuarioControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_gabinete_creates_subprocuradoria_user_with_generated_hashed_password(): void
    {
        Mail::fake();
        $unidade = Unidade::factory()->create();

        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'Joao', 'login' => 'Joao.Fiscal', 'email' => 'joao@exemplo.com', 'perfil' => 'sub', 'unidade' => $unidade->id])
            ->assertCreated()
            ->assertJson(['nome' => 'Joao', 'login' => 'joao.fiscal', 'perfil' => 'sub', 'unidade' => $unidade->id, 'ativo' => true])
            ->assertJsonMissingPath('password');

        $usuario = User::query()->firstWhere('login', 'joao.fiscal');
        $this->assertSame(Perfil::Subprocuradoria, $usuario->perfil);
        Mail::assertSent(SenhaProvisoriaMail::class, fn (SenhaProvisoriaMail $mail): bool => Hash::check($mail->senha, $usuario->password));
    }

    public function test_empty_payload_reports_required_fields(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', [])
            ->assertJsonValidationErrors(['nome', 'login', 'perfil', 'email']);
    }

    public function test_subprocuradoria_user_requires_a_unit(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'X', 'login' => 'x.y', 'email' => 'x@exemplo.com', 'perfil' => 'sub'])
            ->assertJsonValidationErrors(['unidade' => 'Escolha a Subprocuradoria.']);
    }

    public function test_duplicate_login_is_rejected(): void
    {
        User::factory()->create(['login' => 'joao.fiscal']);

        $this->actingAs(User::factory()->create())
            ->postJson('/api/usuarios', ['nome' => 'X', 'login' => 'joao.fiscal', 'email' => 'x@exemplo.com', 'perfil' => 'gab'])
            ->assertJsonValidationErrors(['login' => 'Este usuário já existe.']);
    }

    public function test_editing_without_password_keeps_the_current_one(): void
    {
        $usuario = User::factory()->create(['password' => 'SenhaAntiga1']);

        $this->actingAs(User::factory()->create())
            ->putJson("/api/usuarios/{$usuario->id}", ['nome' => 'Novo Nome', 'login' => $usuario->login, 'perfil' => 'gab', 'ativo' => false])
            ->assertOk()
            ->assertJson(['nome' => 'Novo Nome', 'ativo' => false]);

        $this->assertTrue(Hash::check('SenhaAntiga1', $usuario->fresh()->password));
    }

    public function test_gabinete_cannot_deactivate_or_demote_itself(): void
    {
        $gabinete = User::factory()->create();

        $this->actingAs($gabinete)
            ->putJson("/api/usuarios/{$gabinete->id}", ['nome' => $gabinete->name, 'login' => $gabinete->login, 'perfil' => 'sub', 'unidade' => Unidade::factory()->create()->id, 'ativo' => false])
            ->assertJsonValidationErrors([
                'perfil' => 'Você não pode tirar o seu próprio perfil de Gabinete.',
                'ativo' => 'Você não pode desativar o seu próprio acesso.',
            ]);
    }

    public function test_gabinete_cannot_delete_itself(): void
    {
        $gabinete = User::factory()->create();

        $this->actingAs($gabinete)->deleteJson("/api/usuarios/{$gabinete->id}")->assertForbidden();
        $this->assertModelExists($gabinete);
    }

    public function test_subprocuradoria_gets_403_on_user_management(): void
    {
        $sub = User::factory()->daSubprocuradoria(Unidade::factory()->create())->create();

        $this->actingAs($sub)->getJson('/api/usuarios')->assertForbidden();
        $this->actingAs($sub)->postJson('/api/usuarios', ['nome' => 'X', 'login' => 'x.y', 'email' => 'x@exemplo.com', 'perfil' => 'gab'])->assertForbidden();
        $this->assertDatabaseMissing('users', ['login' => 'x.y']);
    }
}
