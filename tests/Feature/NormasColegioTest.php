<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class NormasColegioTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    public function test_downloads_and_caches_the_spreadsheet(): void
    {
        Http::fake(['docs.google.com/*' => Http::response("PK\x03\x04planilha", 200)]);
        $usuario = User::factory()->create(['perfil' => 'sub']);

        $this->actingAs($usuario)->get('/api/normas-colegio')
            ->assertOk()
            ->assertHeader('X-Normas-Atualizado')
            ->assertHeaderMissing('X-Normas-Aviso');
        $this->assertSame("PK\x03\x04planilha", Storage::disk('local')->get('normas/planilha.xlsx'));

        $this->actingAs($usuario)->get('/api/normas-colegio')->assertOk();
        Http::assertSentCount(1);

        Http::assertSent(fn ($r) => str_contains($r->url(), '1f9EaJjjm-NVUq6hIezGkV5fkq2xt8c2-vaWgWDA2G30/export?format=xlsx'));
    }

    public function test_serves_last_copy_when_google_fails(): void
    {
        Storage::disk('local')->put('normas/planilha.xlsx', "PK\x03\x04antiga");
        Http::fake(['docs.google.com/*' => Http::response('<html>login</html>', 200)]);

        $resposta = $this->actingAs(User::factory()->create())->get('/api/normas-colegio?forcar=1');

        $resposta->assertOk()->assertHeader('X-Normas-Aviso');
        $this->assertSame("PK\x03\x04antiga", $resposta->getContent());
    }

    public function test_reports_unavailable_without_any_copy(): void
    {
        Http::fake(['docs.google.com/*' => Http::response('', 500)]);

        $this->actingAs(User::factory()->create())->getJson('/api/normas-colegio')->assertStatus(503);
    }

    public function test_requires_login(): void
    {
        $this->get('/api/normas-colegio')->assertUnauthorized();
    }
}
