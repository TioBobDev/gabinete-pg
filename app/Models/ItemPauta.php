<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Database\Factories\ItemPautaFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ItemPauta extends Model
{
    /** @use HasFactory<ItemPautaFactory> */
    use ArmazenaDocumento, HasFactory;

    protected $table = 'pauta';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'reuniao' => 'reuniao_id',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
        ];
    }

    public function reuniao(): BelongsTo
    {
        return $this->belongsTo(Reuniao::class);
    }
}
