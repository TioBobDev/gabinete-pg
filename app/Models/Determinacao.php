<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Database\Factories\DeterminacaoFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Determinacao extends Model
{
    /** @use HasFactory<DeterminacaoFactory> */
    use ArmazenaDocumento, HasFactory;

    protected $table = 'determinacoes';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'unidade' => 'unidade_id',
            'prazo' => 'prazo',
            'status' => 'status',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'prazo' => 'date',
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
