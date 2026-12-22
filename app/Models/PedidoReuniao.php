<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A Subprocuradoria asks the Procurador-Geral for a meeting.
 *
 * Status flow: pendente → confirmada | recusada | aguardando_sub (the PG
 * proposed another date or time) → confirmada | recusada_sub.
 */
class PedidoReuniao extends Model
{
    use ArmazenaDocumento;

    public const PENDENTE = 'pendente';

    public const CONFIRMADA = 'confirmada';

    public const RECUSADA = 'recusada';

    public const AGUARDANDO_SUB = 'aguardando_sub';

    public const RECUSADA_SUB = 'recusada_sub';

    public const STATUS = [self::PENDENTE, self::CONFIRMADA, self::RECUSADA, self::AGUARDANDO_SUB, self::RECUSADA_SUB];

    protected $table = 'pedidos_reuniao';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'unidade' => 'unidade_id',
            'status' => 'status',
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

    /**
     * Ids of the two agenda entries created when the meeting is confirmed.
     *
     * @return array{pg: string, sub: string}
     */
    public function idsDosEventos(): array
    {
        return ['pg' => 'rq-'.$this->getKey().'-pg', 'sub' => 'rq-'.$this->getKey().'-sub'];
    }
}
