<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Database\Factories\ReuniaoFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Reuniao extends Model
{
    /** @use HasFactory<ReuniaoFactory> */
    use ArmazenaDocumento, HasFactory;

    protected $table = 'reunioes';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'data' => 'data',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'data' => 'date',
        ];
    }

    public function itensDaPauta(): HasMany
    {
        return $this->hasMany(ItemPauta::class);
    }
}
