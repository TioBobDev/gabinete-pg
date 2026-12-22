<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\AgendaIcs;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GoogleAgendaTest extends TestCase
{
    use RefreshDatabase;

    private const ICS = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"
        ."BEGIN:VEVENT\r\nUID:a1\r\nDTSTART:20270115T130000Z\r\nDTEND:20270115T140000Z\r\nSUMMARY:Reunião com a SEFAZ\r\nLOCATION:Palácio Paiaguás\\, sala 2\r\nEND:VEVENT\r\n"
        ."BEGIN:VEVENT\r\nUID:a2\r\nDTSTART;VALUE=DATE:20270120\r\nDTEND;VALUE=DATE:20270122\r\nSUMMARY:Viagem a Brasília\r\nEND:VEVENT\r\n"
        ."BEGIN:VEVENT\r\nUID:a3\r\nDTSTART;TZID=America/Cuiaba:20270104T090000\r\nDTEND;TZID=America/Cuiaba:20270104T100000\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE;COUNT=6\r\nEXDATE;TZID=America/Cuiaba:20270106T090000\r\nSUMMARY:Despacho semanal\r\nEND:VEVENT\r\n"
        ."BEGIN:VEVENT\r\nUID:a3\r\nRECURRENCE-ID;TZID=America/Cuiaba:20270111T090000\r\nDTSTART;TZID=America/Cuiaba:20270111T150000\r\nDTEND;TZID=America/Cuiaba:20270111T160000\r\nSUMMARY:Despacho semanal (remarcado)\r\nEND:VEVENT\r\n"
        ."BEGIN:VEVENT\r\nUID:a4\r\nDTSTART;TZID=America/Cuiaba:20270101T080000\r\nRRULE:FREQ=MONTHLY;BYDAY=-1FR\r\nSUMMARY:Reunião mensal\r\nEND:VEVENT\r\n"
        ."END:VCALENDAR\r\n";

    public function test_parses_single_all_day_and_recurring_events(): void
    {
        $eventos = collect((new AgendaIcs)->eventos(self::ICS, '2027-01-01', '2027-02-28'));

        $sefaz = $eventos->firstWhere('titulo', 'Reunião com a SEFAZ');
        $this->assertSame(['2027-01-15', '09:00', '10:00'], [$sefaz['data'], $sefaz['ini'], $sefaz['fim']]);
        $this->assertSame('Palácio Paiaguás, sala 2', $sefaz['local']);

        $this->assertSame(['2027-01-20', '2027-01-21'], $eventos->where('titulo', 'Viagem a Brasília')->pluck('data')->all());

        $despachos = $eventos->filter(fn ($e) => str_starts_with($e['titulo'], 'Despacho'));
        $this->assertSame(['2027-01-04', '2027-01-11', '2027-01-13', '2027-01-18', '2027-01-20'], $despachos->pluck('data')->values()->all());
        $this->assertSame('15:00', $despachos->firstWhere('data', '2027-01-11')['ini']);

        $this->assertSame(['2027-01-29', '2027-02-26'], $eventos->where('titulo', 'Reunião mensal')->pluck('data')->values()->all());
    }

    public function test_user_links_reads_and_unlinks_the_calendar(): void
    {
        Http::fake(['calendar.google.com/*' => Http::response(self::ICS)]);
        $usuario = User::factory()->create();
        $url = 'https://calendar.google.com/calendar/ical/x%40gmail.com/private-abc/basic.ics';

        $this->actingAs($usuario)->getJson('/api/google-agenda?de=2027-01-01&ate=2027-01-31')->assertJson(['vinculado' => false]);

        $this->actingAs($usuario)->putJson('/api/google-agenda', ['url' => 'http://inseguro.test/a.ics'])->assertUnprocessable();
        $this->actingAs($usuario)->putJson('/api/google-agenda', ['url' => $url])->assertOk();

        $this->assertStringNotContainsString('private-abc', (string) $usuario->fresh()->getRawOriginal('preferencias'));
        $this->actingAs($usuario)->getJson('/api/preferencias')->assertJsonMissingPath('gcalIcs');

        $this->actingAs($usuario)->putJson('/api/preferencias', ['seen' => '2027-01-01'])->assertOk();

        $this->actingAs($usuario)->getJson('/api/google-agenda?de=2027-01-01&ate=2027-01-31')
            ->assertOk()
            ->assertJson(['vinculado' => true])
            ->assertJsonFragment(['titulo' => 'Reunião com a SEFAZ']);

        $this->actingAs($usuario)->deleteJson('/api/google-agenda')->assertNoContent();
        $this->actingAs($usuario)->getJson('/api/google-agenda?de=2027-01-01&ate=2027-01-31')->assertJson(['vinculado' => false]);
    }
}
