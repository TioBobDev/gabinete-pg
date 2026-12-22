<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use ZipArchive;

/**
 * Serves the "SPA → Gabinete PG" Chrome extension (folder extensao-spa) as a
 * ZIP, so the Gabinete can install it without copying folders by hand.
 */
class ExtensaoController extends Controller
{
    public function baixar(Request $request): BinaryFileResponse
    {
        abort_unless($request->user()->ehGabinete(), 403);

        $pasta = base_path('extensao-spa');
        abort_unless(is_dir($pasta), 404);

        $arquivo = tempnam(sys_get_temp_dir(), 'extensao');
        $zip = new ZipArchive;
        abort_unless($zip->open($arquivo, ZipArchive::OVERWRITE) === true, 500, 'Não foi possível montar o arquivo da extensão.');

        foreach (glob($pasta.DIRECTORY_SEPARATOR.'*') ?: [] as $caminho) {
            if (is_file($caminho)) {
                $zip->addFile($caminho, 'extensao-spa/'.basename($caminho));
            }
        }

        $zip->close();

        return response()->download($arquivo, 'extensao-spa-gabinete-pg.zip', ['Content-Type' => 'application/zip'])->deleteFileAfterSend();
    }
}
