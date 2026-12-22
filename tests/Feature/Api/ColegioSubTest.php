<?php

namespace Tests\Feature\Api;

use App\Models\Unidade;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ColegioSubTest extends TestCase
{
    use RefreshDatabase;

    public function test_sub_manages_meetings_and_agenda_like_the_gabinete(): void
    {
        $sub = User::factory()->daSubprocuradoria(Unidade::factory()->create())->create();

        $this->actingAs($sub)->putJson('/api/reunioes/ext-1', ['documento' => [
            'tipo' => 'extraordinaria', 'data' => '2027-01-14', 'hora' => '14:00', 'local' => '', 'status' => 'agendada', 'ata' => '',
        ]])->assertSuccessful();

        $item = ['reuniao' => 'ext-1', 'processo' => 'PGE-PRO-2027/00001', 'assunto' => 'Consulta', 'relator' => 'Dr. Fulano', 'situacao' => 'pautado', 'ordem' => 1];
        $this->actingAs($sub)->putJson('/api/pauta/it-1', ['documento' => $item])->assertSuccessful();
        $this->actingAs($sub)->putJson('/api/pauta/it-1', ['documento' => ['situacao' => 'julgado', 'decisao' => 'Aprovado'] + $item])->assertSuccessful();
        $this->actingAs($sub)->deleteJson('/api/pauta/it-1')->assertSuccessful();
        $this->actingAs($sub)->deleteJson('/api/reunioes/ext-1')->assertSuccessful();
    }
}
