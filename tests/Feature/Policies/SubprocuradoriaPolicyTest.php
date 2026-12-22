<?php

namespace Tests\Feature\Policies;

use App\Models\Andamento;
use App\Models\Determinacao;
use App\Models\Evento;
use App\Models\Informe;
use App\Models\ItemPauta;
use App\Models\Objetivo;
use App\Models\Reuniao;
use App\Models\Unidade;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * What a Subprocuradoria user may do. The Gabinete is allowed everything by
 * DocumentoPolicy::before(), checked at the end.
 */
class SubprocuradoriaPolicyTest extends TestCase
{
    use RefreshDatabase;

    private Unidade $propria;

    private Unidade $outra;

    private User $sub;

    protected function setUp(): void
    {
        parent::setUp();

        $this->propria = Unidade::factory()->create();
        $this->outra = Unidade::factory()->create();
        $this->sub = User::factory()->daSubprocuradoria($this->propria)->create();
    }

    public function test_updates_progress_of_own_goal(): void
    {
        $objetivo = Objetivo::factory()->create(['unidade_id' => $this->propria->id, 'dados' => ['titulo' => 'Meta', 'unidade' => $this->propria->id, 'prazo' => '2027-01-01', 'progresso' => 10]]);

        $this->assertTrue(Gate::forUser($this->sub)->allows('update', [$objetivo, ['titulo' => 'Meta', 'unidade' => $this->propria->id, 'prazo' => '2027-01-01', 'progresso' => 60]]));
    }

    /**
     * @return array<string, array{string, mixed}>
     */
    public static function camposDoGabinete(): array
    {
        return [
            'título' => ['titulo', 'Outro título'],
            'prazo' => ['prazo', '2030-12-31'],
            'unidade' => ['unidade', 'outra'],
            'arquivamento' => ['arquivada', true],
        ];
    }

    #[DataProvider('camposDoGabinete')]
    public function test_cannot_change_what_the_gabinete_set_on_own_goal(string $campo, mixed $valor): void
    {
        $dados = ['titulo' => 'Meta', 'unidade' => $this->propria->id, 'prazo' => '2027-01-01', 'arquivada' => false];
        $objetivo = Objetivo::factory()->create(['unidade_id' => $this->propria->id, 'dados' => $dados]);

        $this->assertFalse(Gate::forUser($this->sub)->allows('update', [$objetivo, [$campo => $valor] + $dados]));
    }

    public function test_cannot_update_goal_of_another_unit(): void
    {
        $objetivo = Objetivo::factory()->create(['unidade_id' => $this->outra->id, 'dados' => ['unidade' => $this->outra->id]]);

        $this->assertFalse(Gate::forUser($this->sub)->allows('update', [$objetivo, ['unidade' => $this->outra->id]]));
    }

    public function test_cannot_delete_own_goal(): void
    {
        $this->assertFalse(Gate::forUser($this->sub)->allows('delete', Objetivo::factory()->create(['unidade_id' => $this->propria->id])));
    }

    public function test_records_progress_only_on_own_goals(): void
    {
        $propria = Objetivo::factory()->create(['unidade_id' => $this->propria->id]);
        $alheia = Objetivo::factory()->create(['unidade_id' => $this->outra->id]);

        $this->assertTrue(Gate::forUser($this->sub)->allows('create', [Andamento::class, ['obj' => $propria->id]]));
        $this->assertFalse(Gate::forUser($this->sub)->allows('create', [Andamento::class, ['obj' => $alheia->id]]));
    }

    public function test_writes_and_deletes_reports_only_of_own_unit(): void
    {
        $proprio = Informe::factory()->create(['unidade_id' => $this->propria->id, 'dados' => ['unidade' => $this->propria->id]]);
        $alheio = Informe::factory()->create(['unidade_id' => $this->outra->id, 'dados' => ['unidade' => $this->outra->id]]);

        $this->assertTrue(Gate::forUser($this->sub)->allows('create', [Informe::class, ['unidade' => $this->propria->id]]));
        $this->assertFalse(Gate::forUser($this->sub)->allows('create', [Informe::class, ['unidade' => $this->outra->id]]));
        $this->assertTrue(Gate::forUser($this->sub)->allows('delete', $proprio));
        $this->assertFalse(Gate::forUser($this->sub)->allows('delete', $alheio));
    }

    public function test_reports_compliance_without_changing_the_determination(): void
    {
        $dados = ['unidade' => $this->propria->id, 'texto' => 'Enviar relatório', 'prazo' => '2027-01-10', 'status' => 'pendente'];
        $determinacao = Determinacao::factory()->create(['unidade_id' => $this->propria->id, 'dados' => $dados]);

        $this->assertTrue(Gate::forUser($this->sub)->allows('update', [$determinacao, ['status' => 'cumprida', 'comprovacao' => 'Ofício 12'] + $dados]));
        $this->assertFalse(Gate::forUser($this->sub)->allows('update', [$determinacao, ['prazo' => '2027-12-31'] + $dados]));
    }

    public function test_only_reads_units(): void
    {
        $this->assertTrue(Gate::forUser($this->sub)->allows('viewAny', Unidade::class));
        $this->assertFalse(Gate::forUser($this->sub)->allows('create', [Unidade::class, []]));
    }

    public function test_manages_the_colegio_like_the_gabinete(): void
    {
        foreach ([Reuniao::class, ItemPauta::class] as $modelo) {
            $this->assertTrue(Gate::forUser($this->sub)->allows('viewAny', $modelo));
            $this->assertTrue(Gate::forUser($this->sub)->allows('create', [$modelo, []]));
        }
    }

    public function test_manages_only_its_own_agenda(): void
    {
        $propria = Evento::factory()->create(['agenda_id' => $this->propria->id]);
        $outra = Evento::factory()->create(['agenda_id' => $this->outra->id]);
        $doPg = Evento::factory()->create();

        $this->assertTrue(Gate::forUser($this->sub)->allows('viewAny', Evento::class));
        $this->assertTrue(Gate::forUser($this->sub)->allows('create', [Evento::class, ['agenda' => $this->propria->id]]));
        $this->assertFalse(Gate::forUser($this->sub)->allows('create', [Evento::class, ['agenda' => $this->outra->id]]));
        $this->assertFalse(Gate::forUser($this->sub)->allows('create', [Evento::class, []]));
        $this->assertTrue(Gate::forUser($this->sub)->allows('update', [$propria, ['agenda' => $this->propria->id]]));
        $this->assertFalse(Gate::forUser($this->sub)->allows('update', [$propria, ['agenda' => $this->outra->id]]));
        $this->assertTrue(Gate::forUser($this->sub)->allows('delete', $propria));
        $this->assertFalse(Gate::forUser($this->sub)->allows('delete', $outra));
        $this->assertFalse(Gate::forUser($this->sub)->allows('delete', $doPg));
    }

    public function test_gabinete_is_allowed_everything(): void
    {
        $gabinete = User::factory()->create();
        $objetivo = Objetivo::factory()->create(['unidade_id' => $this->outra->id]);

        $this->assertTrue(Gate::forUser($gabinete)->allows('viewAny', Evento::class));
        $this->assertTrue(Gate::forUser($gabinete)->allows('update', [$objetivo, ['titulo' => 'qualquer']]));
        $this->assertTrue(Gate::forUser($gabinete)->allows('delete', $objetivo));
    }
}
