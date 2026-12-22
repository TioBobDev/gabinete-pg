<?php

namespace Tests\Feature\Api;

use App\Models\Unidade;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use ZipArchive;

class ExtensaoTest extends TestCase
{
    use RefreshDatabase;

    public function test_gabinete_downloads_the_extension_as_a_zip_with_its_folder(): void
    {
        $resposta = $this->actingAs(User::factory()->create())->get(route('extensao.baixar'));

        $resposta->assertOk()->assertDownload('extensao-spa-gabinete-pg.zip');

        $zip = new ZipArchive;
        $this->assertTrue($zip->open($resposta->baseResponse->getFile()->getPathname()));
        $this->assertNotFalse($zip->locateName('extensao-spa/manifest.json'));
        $this->assertNotFalse($zip->locateName('extensao-spa/worker.js'));
        $this->assertNotFalse($zip->locateName('extensao-spa/ponte.js'));
        $zip->close();
    }

    public function test_subprocuradoria_cannot_download_the_extension(): void
    {
        $sub = User::factory()->daSubprocuradoria(Unidade::factory()->create())->create();

        $this->actingAs($sub)->get(route('extensao.baixar'))->assertForbidden();
    }

    public function test_guest_is_sent_to_login(): void
    {
        $this->get(route('extensao.baixar'))->assertRedirect(route('login'));
    }

    public function test_user_with_provisional_password_cannot_download_it(): void
    {
        $this->actingAs(User::factory()->comSenhaProvisoria()->create())
            ->get(route('extensao.baixar'))
            ->assertRedirect(route('senha.trocar'));
    }
}
