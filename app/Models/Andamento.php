<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Database\Factories\AndamentoFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Andamento extends Model
{
    /** @use HasFactory<AndamentoFactory> */
    use ArmazenaDocumento, HasFactory;

    protected $table = 'andamentos';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'obj' => 'objetivo_id',
            'em' => 'registrado_em',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'registrado_em' => 'datetime',
        ];
    }

    public function objetivo(): BelongsTo
    {
        return $this->belongsTo(Objetivo::class);
    }

    public function autor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'autor_id');
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeVisivelPara(Builder $query, User $user): Builder
    {
        return $user->ehGabinete() ? $query : $query->whereHas('objetivo', fn (Builder $objetivo) => $objetivo->where('unidade_id', $user->unidade_id));
    }
}
