<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Database\Factories\UnidadeFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Unidade extends Model
{
    /** @use HasFactory<UnidadeFactory> */
    use ArmazenaDocumento, HasFactory;

    protected $table = 'unidades';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'nome' => 'nome',
            'sigla' => 'sigla',
            'ordem' => 'ordem',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'ordem' => 'integer',
        ];
    }
}
