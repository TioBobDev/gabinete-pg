<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Database\Factories\ObjetivoFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Objetivo extends Model
{
    /** @use HasFactory<ObjetivoFactory> */
    use ArmazenaDocumento, HasFactory;

    protected $table = 'objetivos';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'unidade' => 'unidade_id',
            'prazo' => 'prazo',
            'status' => 'status',
            'arquivada' => 'arquivada',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'prazo' => 'date',
            'arquivada' => 'boolean',
        ];
    }

    public function unidade(): BelongsTo
    {
        return $this->belongsTo(Unidade::class);
    }

    public function andamentos(): HasMany
    {
        return $this->hasMany(Andamento::class);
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
