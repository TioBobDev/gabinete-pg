<?php

namespace Tests\Feature\Api;

use App\Models\ParecerSpa;
use App\Models\Unidade;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParecerSpaTest extends TestCase
{
    use RefreshDatabase;

    private function parecer(array $extra = []): array
    {
        return $extra + [
            'tipo' => 'parecer', 'titulo' => 'Parecer (SGAC).pdf', 'data' => '2026-12-16',
            'processo' => 'XXXX-PRO-2000/00000', 'procurador' => 'Fulano de Tal',
            'pdf' => 'https://spa.pge.mt.gov.br/rails/active_storage/blobs/abc--0123/Parecer.pdf',
            'processoUrl' => 'https://spa.pge.mt.gov.br/procedures/1',
        ];
    }

    public function test_gabinete_imports_and_links_sub_only_reads(): void
    {
        $gab = User::factory()->create();
        $sub = User::factory()->daSubprocuradoria(Unidade::factory()->create())->create();

        $this->actingAs($gab)->putJson('/api/pareceres/spa-0123', ['documento' => $this->parecer()])->assertCreated();
        $this->assertSame('2026-12-16', ParecerSpa::find('spa-0123')->data_documento->format('Y-m-d'));

        $this->actingAs($gab)->putJson('/api/pareceres/spa-0123', ['documento' => $this->parecer(['contrato' => 'c1'])])->assertOk();
        $this->assertDatabaseHas('pareceres_spa', ['id' => 'spa-0123', 'contrato_id' => 'c1', 'tipo' => 'parecer']);

        $this->actingAs($gab)->putJson('/api/pareceres/spa-x', ['documento' => $this->parecer(['pdf' => 'https://exemplo.com/a.pdf'])])->assertUnprocessable();
        $this->actingAs($gab)->putJson('/api/pareceres/spa-y', ['documento' => $this->parecer(['tipo' => 'oficio'])])->assertUnprocessable();

        $this->assertSame(['spa-0123'], collect($this->actingAs($sub)->getJson('/api/pareceres')->assertOk()->json())->pluck('id')->all());
        $this->actingAs($sub)->putJson('/api/pareceres/spa-0123', ['documento' => $this->parecer()])->assertForbidden();
        $this->actingAs($sub)->deleteJson('/api/pareceres/spa-0123')->assertForbidden();
        $this->actingAs($gab)->deleteJson('/api/pareceres/spa-0123')->assertNoContent();
    }

    public function test_importa_em_lote_sem_duplicar_e_so_o_gabinete(): void
    {
        $gab = User::factory()->create();
        $sub = User::factory()->daSubprocuradoria(Unidade::factory()->create())->create();
        $lote = [$this->parecer(['id' => 'spa-a']), $this->parecer(['id' => 'spa-b', 'tipo' => 'homologacao'])];

        $this->actingAs($gab)->postJson('/api/pareceres/importar', ['pareceres' => $lote])->assertOk()->assertJson(['novos' => 2, 'existentes' => 0]);
        $this->actingAs($gab)->putJson('/api/pareceres/spa-a', ['documento' => $this->parecer(['contrato' => 'c9'])])->assertOk();
        $this->actingAs($gab)->postJson('/api/pareceres/importar', ['pareceres' => $lote])->assertOk()->assertJson(['novos' => 0, 'existentes' => 2]);
        $this->assertDatabaseHas('pareceres_spa', ['id' => 'spa-a', 'contrato_id' => 'c9']);

        $this->actingAs($gab)->postJson('/api/pareceres/importar', ['pareceres' => [$this->parecer(['id' => 'spa-c', 'pdf' => 'https://exemplo.com/x.pdf'])]])->assertUnprocessable();
        $this->actingAs($sub)->postJson('/api/pareceres/importar', ['pareceres' => $lote])->assertForbidden();
    }
}
