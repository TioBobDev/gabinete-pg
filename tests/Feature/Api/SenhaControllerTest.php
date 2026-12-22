<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SenhaControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_changes_own_password(): void
    {
        $user = User::factory()->create(['password' => 'SenhaAntiga1']);

        $this->actingAs($user)
            ->putJson('/api/senha', ['atual' => 'SenhaAntiga1', 'senha' => 'NovaSenha#2026', 'senha_confirmation' => 'NovaSenha#2026'])
            ->assertNoContent();

        $this->assertTrue(Hash::check('NovaSenha#2026', $user->fresh()->password));
    }

    public function test_weak_new_password_is_rejected(): void
    {
        $user = User::factory()->create(['password' => 'SenhaAntiga1']);

        $this->actingAs($user)
            ->putJson('/api/senha', ['atual' => 'SenhaAntiga1', 'senha' => 'senhafraca', 'senha_confirmation' => 'senhafraca'])
            ->assertJsonValidationErrors('senha');

        $this->assertTrue(Hash::check('SenhaAntiga1', $user->fresh()->password));
    }

    public function test_wrong_current_password_is_rejected(): void
    {
        $user = User::factory()->create(['password' => 'SenhaAntiga1']);

        $this->actingAs($user)
            ->putJson('/api/senha', ['atual' => 'errada', 'senha' => 'NovaSenha#2026', 'senha_confirmation' => 'NovaSenha#2026'])
            ->assertJsonValidationErrors(['atual' => 'Senha atual incorreta.']);

        $this->assertTrue(Hash::check('SenhaAntiga1', $user->fresh()->password));
    }
}
