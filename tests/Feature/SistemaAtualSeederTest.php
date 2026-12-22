<?php

namespace Tests\Feature;

use App\Models\Objetivo;
use App\Models\Unidade;
use App\Models\User;
use Database\Seeders\SistemaAtualSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SistemaAtualSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_imports_the_eleven_units_the_goal_and_the_gabinete_user(): void
    {
        $this->seed(SistemaAtualSeeder::class);

        $this->assertSame(11, Unidade::query()->count());
        $this->assertSame('ex-fiscal', Objetivo::query()->findOrFail('mxonzl9r8u80ka')->unidade_id);
        $this->assertTrue(User::query()->where('login', 'gabinete@exemplo.com')->firstOrFail()->ehGabinete());
    }

    public function test_running_again_keeps_changes_made_in_the_new_system(): void
    {
        $this->seed(SistemaAtualSeeder::class);
        $objetivo = Objetivo::query()->findOrFail('mxonzl9r8u80ka');
        $objetivo->preencherDocumento(['titulo' => 'Título alterado', 'unidade' => 'ex-fiscal'] + $objetivo->dados)->save();

        $this->seed(SistemaAtualSeeder::class);

        $this->assertSame('Título alterado', $objetivo->fresh()->dados['titulo']);
        $this->assertSame(11, Unidade::query()->count());
    }
}
