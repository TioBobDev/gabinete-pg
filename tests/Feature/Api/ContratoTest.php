<?php

namespace Tests\Feature\Api;

use App\Models\Unidade;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContratoTest extends TestCase
{
    use RefreshDatabase;

    private function contrato(array $extra = []): array
    {
        return $extra + [
            'numero' => '012/2026/PGE', 'objeto' => 'Locação de veículos', 'contratada' => 'Empresa X Ltda',
            'valor' => 120000.5, 'inicio' => '2026-01-10', 'fim' => '2027-01-09', 'fimVigente' => '2027-01-09',
            'situacao' => 'ativo', 'aditivos' => [],
        ];
    }

    public function test_gabinete_manages_and_sub_only_reads_its_own(): void
    {
        $fiscal = Unidade::factory()->create();
        $outra = Unidade::factory()->create();
        $gab = User::factory()->create();
        $sub = User::factory()->daSubprocuradoria($fiscal)->create();

        $this->actingAs($gab)->putJson('/api/contratos/c1', ['documento' => $this->contrato(['unidade' => $fiscal->id])])->assertSuccessful();
        $this->actingAs($gab)->putJson('/api/contratos/c2', ['documento' => $this->contrato(['unidade' => $outra->id, 'numero' => '013/2026'])])->assertSuccessful();
        $this->assertDatabaseHas('contratos', ['id' => 'c1', 'unidade_id' => $fiscal->id, 'status' => 'ativo']);
        $this->assertSame('2027-01-09', \App\Models\Contrato::find('c1')->vigencia_fim->format('Y-m-d'));

        $this->actingAs($gab)->putJson('/api/contratos/c3', ['documento' => ['objeto' => 'sem número']])->assertUnprocessable();

        $ids = collect($this->actingAs($sub)->getJson('/api/contratos')->assertOk()->json())->pluck('id')->all();
        $this->assertContains('c1', $ids);
        $this->assertNotContains('c2', $ids);

        $this->actingAs($sub)->putJson('/api/contratos/c1', ['documento' => $this->contrato(['unidade' => $fiscal->id, 'valor' => 1])])->assertForbidden();
        $this->actingAs($sub)->deleteJson('/api/contratos/c1')->assertForbidden();
        $this->actingAs($gab)->deleteJson('/api/contratos/c2')->assertSuccessful();
    }
}
