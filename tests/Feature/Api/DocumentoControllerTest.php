<?php

namespace Tests\Feature\Api;

use App\Models\Andamento;
use App\Models\Evento;
use App\Models\Informe;
use App\Models\Objetivo;
use App\Models\Unidade;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DocumentoControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_gabinete_creates_goal_keeping_every_field_and_returns_201(): void
    {
        $unidade = Unidade::factory()->create();
        $documento = [
            'titulo' => 'Reduzir execução fiscal 20%',
            'unidade' => $unidade->id,
            'prazo' => '2027-01-01',
            'status' => 'afazer',
            'marcos' => [['t' => 'Primeiro relatório', 'ok' => false]],
        ];

        $this->actingAs(User::factory()->create())
            ->putJson('/api/objetivos/meta1', ['documento' => $documento])
            ->assertCreated()
            ->assertJson(['id' => 'meta1'] + $documento);

        $objetivo = Objetivo::query()->findOrFail('meta1');
        $this->assertSame($unidade->id, $objetivo->unidade_id);
        $this->assertSame('2027-01-01', $objetivo->prazo->toDateString());
        $this->assertSame($documento['marcos'], $objetivo->dados['marcos']);
    }

    public function test_saving_existing_record_replaces_it_and_returns_200(): void
    {
        $objetivo = Objetivo::factory()->create();

        $this->actingAs(User::factory()->create())
            ->putJson("/api/objetivos/{$objetivo->id}", ['documento' => ['titulo' => 'Novo título', 'unidade' => $objetivo->unidade_id, 'arquivada' => true]])
            ->assertOk();

        $this->assertTrue($objetivo->fresh()->arquivada);
        $this->assertSame('Novo título', $objetivo->fresh()->dados['titulo']);
    }

    public function test_goal_for_unknown_unit_is_rejected(): void
    {
        $this->actingAs(User::factory()->create())
            ->putJson('/api/objetivos/meta1', ['documento' => ['titulo' => 'x', 'unidade' => 'nao-existe']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('documento.unidade');
    }

    public function test_progress_note_author_is_the_logged_in_user(): void
    {
        $user = User::factory()->create();
        $objetivo = Objetivo::factory()->create();

        $this->actingAs($user)
            ->putJson('/api/andamentos/a1', ['documento' => ['obj' => $objetivo->id, 'texto' => 'Relatório enviado', 'autor' => '999']])
            ->assertCreated()
            ->assertJsonPath('autor', (string) $user->id);

        $this->assertSame($user->id, Andamento::query()->findOrFail('a1')->autor_id);
    }

    public function test_deleting_goal_deletes_its_progress_notes(): void
    {
        $andamento = Andamento::factory()->create();

        $this->actingAs(User::factory()->create())
            ->deleteJson("/api/objetivos/{$andamento->objetivo_id}")
            ->assertNoContent();

        $this->assertModelMissing($andamento);
    }

    public function test_deleting_missing_record_returns_404(): void
    {
        $this->actingAs(User::factory()->create())
            ->deleteJson('/api/eventos/nao-existe')
            ->assertNotFound();
    }

    public function test_subprocuradoria_lists_only_its_own_goals_reports_and_notes(): void
    {
        $fiscal = Unidade::factory()->create();
        $judicial = Unidade::factory()->create();
        $metaFiscal = Objetivo::factory()->create(['unidade_id' => $fiscal->id]);
        $metaJudicial = Objetivo::factory()->create(['unidade_id' => $judicial->id]);
        Andamento::factory()->create(['objetivo_id' => $metaJudicial->id]);
        Informe::factory()->create(['unidade_id' => $judicial->id]);
        $sub = User::factory()->daSubprocuradoria($fiscal)->create();

        $this->actingAs($sub)->getJson('/api/objetivos')->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $metaFiscal->id);
        $this->actingAs($sub)->getJson('/api/andamentos')->assertOk()->assertJsonCount(0);
        $this->actingAs($sub)->getJson('/api/informes')->assertOk()->assertJsonCount(0);
    }

    public function test_subprocuradoria_lists_only_its_own_agenda(): void
    {
        $propria = Unidade::factory()->create();
        $outra = Unidade::factory()->create();
        $sub = User::factory()->daSubprocuradoria($propria)->create();

        $this->actingAs(User::factory()->create())->putJson('/api/eventos/pg1', ['documento' => ['titulo' => 'Agenda do PG', 'data' => '2027-01-10']])->assertCreated();
        $this->actingAs(User::factory()->create())->putJson('/api/eventos/out1', ['documento' => ['titulo' => 'Outra Sub', 'data' => '2027-01-10', 'agenda' => $outra->id]])->assertCreated();

        $this->actingAs($sub)
            ->putJson('/api/eventos/sub1', ['documento' => ['titulo' => 'Audiência', 'data' => '2027-01-10', 'agenda' => $propria->id]])
            ->assertCreated();

        $this->actingAs($sub)->getJson('/api/eventos')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', 'sub1');
    }

    public function test_subprocuradoria_cannot_write_to_other_agendas(): void
    {
        $propria = Unidade::factory()->create();
        $outra = Unidade::factory()->create();
        $sub = User::factory()->daSubprocuradoria($propria)->create();

        $this->actingAs($sub)->putJson('/api/eventos/e1', ['documento' => ['titulo' => 'x', 'data' => '2027-01-10']])->assertForbidden();
        $this->actingAs($sub)->putJson('/api/eventos/e2', ['documento' => ['titulo' => 'x', 'data' => '2027-01-10', 'agenda' => $outra->id]])->assertForbidden();

        $this->actingAs(User::factory()->create())->putJson('/api/eventos/pg1', ['documento' => ['titulo' => 'PG', 'data' => '2027-01-10']])->assertCreated();
        $this->actingAs($sub)->putJson('/api/eventos/pg1', ['documento' => ['titulo' => 'PG', 'data' => '2027-01-10', 'agenda' => $propria->id]])->assertForbidden();
        $this->actingAs($sub)->deleteJson('/api/eventos/pg1')->assertForbidden();

        $this->assertDatabaseMissing('eventos', ['id' => 'e1']);
        $this->assertDatabaseHas('eventos', ['id' => 'pg1', 'agenda_id' => null]);
    }

    public function test_gabinete_sees_every_agenda(): void
    {
        $unidade = Unidade::factory()->create();
        $sub = User::factory()->daSubprocuradoria($unidade)->create();

        $this->actingAs($sub)->putJson('/api/eventos/sub1', ['documento' => ['titulo' => 'Audiência', 'data' => '2027-01-10', 'agenda' => $unidade->id]])->assertCreated();
        $this->actingAs(User::factory()->create())->putJson('/api/eventos/pg1', ['documento' => ['titulo' => 'PG', 'data' => '2027-01-10']])->assertCreated();

        $this->actingAs(User::factory()->create())->getJson('/api/eventos')->assertOk()->assertJsonCount(2);
    }

    public function test_subprocuradoria_gets_403_when_creating_a_goal(): void
    {
        $unidade = Unidade::factory()->create();
        $sub = User::factory()->daSubprocuradoria($unidade)->create();

        $this->actingAs($sub)
            ->putJson('/api/objetivos/meta1', ['documento' => ['titulo' => 'x', 'unidade' => $unidade->id]])
            ->assertForbidden();

        $this->assertDatabaseMissing('objetivos', ['id' => 'meta1']);
    }

    public function test_empty_text_fields_are_saved_as_sent(): void
    {
        $this->actingAs(User::factory()->create())
            ->putJson('/api/eventos/e1', ['documento' => ['titulo' => ' Reunião ', 'local' => '']])
            ->assertCreated()
            ->assertJson(['titulo' => ' Reunião ', 'local' => '']);
    }
}
