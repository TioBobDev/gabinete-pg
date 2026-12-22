<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Illuminate\Database\Eloquent\Model;

/**
 * Parecer de procurador (ou despacho de homologação da Subprocuradoria) trazido
 * do SPA pela extensão "SPA → Gabinete PG". Guarda só a ficha da busca
 * (processo, interessado, assunto, autor, data e links); o PDF fica no SPA.
 */
class ParecerSpa extends Model
{
    use ArmazenaDocumento;

    protected $table = 'pareceres_spa';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'tipo' => 'tipo',
            'data' => 'data_documento',
            'contrato' => 'contrato_id',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'data_documento' => 'date',
        ];
    }
}
