<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Contrato acompanhado pelo Gabinete: objeto, empresa, valor, vigência,
 * aditivos, gestor e fiscal. O documento inteiro fica em "dados".
 */
class Contrato extends Model
{
    use ArmazenaDocumento;

    protected $table = 'contratos';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'unidade' => 'unidade_id',
            'fimVigente' => 'vigencia_fim',
            'situacao' => 'status',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'vigencia_fim' => 'date',
        ];
    }

    public function unidade(): BelongsTo
    {
        return $this->belongsTo(Unidade::class);
    }

    /**
     * O Gabinete vê todos; a Subprocuradoria vê os contratos ligados a ela.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeVisivelPara(Builder $query, User $user): Builder
    {
        return $user->ehGabinete() ? $query : $query->where('unidade_id', $user->unidade_id);
    }
}
