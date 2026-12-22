<?php

namespace Tests\Feature\Api;

use App\Models\Evento;
use App\Models\Unidade;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PedidoReuniaoTest extends TestCase
{
    use RefreshDatabase;

    private Unidade $unidade;

    private User $sub;

    private User $gabinete;

    protected function setUp(): void
    {
        parent::setUp();

        $this->unidade = Unidade::factory()->create();
        $this->sub = User::factory()->daSubprocuradoria($this->unidade)->create();
        $this->gabinete = User::factory()->create();
    }

    /**
     * @param  array<string, mixed>  $extra
     * @return array<string, mixed>
     */
    private function pedido(array $extra = []): array
    {
        return $extra + ['unidade' => $this->unidade->id, 'assunto' => 'Metas de 2027', 'data' => '2027-01-20', 'hora' => '10:00', 'status' => 'pendente'];
    }

    public function test_sub_requests_a_meeting_and_the_pg_sees_it(): void
    {
        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido()])
            ->assertCreated()
            ->assertJson(['dataPedida' => '2027-01-20', 'horaPedida' => '10:00', 'autor' => (string) $this->sub->id]);

        $this->actingAs($this->gabinete)->getJson('/api/pedidos')->assertOk()->assertJsonCount(1);
    }

    public function test_sub_cannot_request_for_another_unit_or_already_confirmed(): void
    {
        $outra = Unidade::factory()->create();

        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['unidade' => $outra->id])])->assertForbidden();
        $this->actingAs($this->sub)->putJson('/api/pedidos/rq2', ['documento' => $this->pedido(['status' => 'confirmada'])])->assertForbidden();
        $this->assertDatabaseCount('eventos', 0);
    }

    public function test_pg_confirming_the_same_time_books_both_agendas(): void
    {
        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido()])->assertCreated();

        $this->actingAs($this->gabinete)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['status' => 'confirmada'])])
            ->assertOk()
            ->assertJson(['status' => 'confirmada']);

        $pg = Evento::query()->findOrFail('rq-rq1-pg');
        $sub = Evento::query()->findOrFail('rq-rq1-sub');
        $this->assertNull($pg->agenda_id);
        $this->assertSame($this->unidade->id, $sub->agenda_id);
        $this->assertSame('2027-01-20', $sub->data->toDateString());
        $this->assertSame(['10:00', '11:00'], [$sub->dados['ini'], $sub->dados['fim']]);

        $this->actingAs($this->sub)->getJson('/api/eventos')->assertJsonCount(1)->assertJsonPath('0.id', 'rq-rq1-sub');
    }

    public function test_pg_changing_the_time_waits_for_the_sub(): void
    {
        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido()])->assertCreated();

        $proposta = $this->pedido(['status' => 'confirmada', 'hora' => '15:30']);
        $this->actingAs($this->gabinete)->putJson('/api/pedidos/rq1', ['documento' => $proposta])
            ->assertOk()
            ->assertJson(['status' => 'aguardando_sub', 'hora' => '15:30', 'horaPedida' => '10:00']);
        $this->assertDatabaseCount('eventos', 0);

        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['status' => 'confirmada', 'hora' => '16:00'])])->assertForbidden();

        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['status' => 'confirmada', 'hora' => '15:30', 'dataPedida' => '2027-01-20', 'horaPedida' => '10:00'])])
            ->assertOk()
            ->assertJson(['status' => 'confirmada']);

        $this->assertSame('15:30', Evento::query()->findOrFail('rq-rq1-pg')->dados['ini']);
        $this->assertSame('15:30', Evento::query()->findOrFail('rq-rq1-sub')->dados['ini']);
    }

    public function test_sub_declining_the_new_time_books_nothing(): void
    {
        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido()])->assertCreated();
        $this->actingAs($this->gabinete)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['status' => 'confirmada', 'data' => '2027-01-22'])])->assertOk();

        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['status' => 'recusada_sub', 'data' => '2027-01-22', 'dataPedida' => '2027-01-20', 'horaPedida' => '10:00'])])
            ->assertOk()
            ->assertJson(['status' => 'recusada_sub']);

        $this->assertDatabaseCount('eventos', 0);
    }

    public function test_pg_declining_books_nothing_and_sub_cannot_answer_for_the_pg(): void
    {
        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido()])->assertCreated();

        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['status' => 'confirmada'])])->assertForbidden();

        $this->actingAs($this->gabinete)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['status' => 'recusada', 'motivo' => 'Agenda cheia'])])
            ->assertOk()
            ->assertJson(['status' => 'recusada']);
        $this->assertDatabaseCount('eventos', 0);
    }

    public function test_deleting_a_confirmed_request_removes_the_agenda_entries(): void
    {
        $this->actingAs($this->sub)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido()])->assertCreated();
        $this->actingAs($this->gabinete)->putJson('/api/pedidos/rq1', ['documento' => $this->pedido(['status' => 'confirmada'])])->assertOk();

        $this->actingAs($this->sub)->deleteJson('/api/pedidos/rq1')->assertForbidden();
        $this->actingAs($this->gabinete)->deleteJson('/api/pedidos/rq1')->assertNoContent();

        $this->assertDatabaseCount('eventos', 0);
    }
}
