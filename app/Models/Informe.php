<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Database\Factories\InformeFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Informe extends Model
{
    /** @use HasFactory<InformeFactory> */
    use ArmazenaDocumento, HasFactory;

    protected $table = 'informes';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'unidade' => 'unidade_id',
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

    public function unidade(): BelongsTo
    {
        return $this->belongsTo(Unidade::class);
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeVisivelPara(Builder $query, User $user): Builder
    {
        return $user->ehGabinete() ? $query : $query->where('unidade_id', $user->unidade_id);
    }
}
