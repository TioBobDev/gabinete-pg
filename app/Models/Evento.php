<?php

namespace App\Models;

use App\Models\Concerns\ArmazenaDocumento;
use Database\Factories\EventoFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Evento extends Model
{
    /** @use HasFactory<EventoFactory> */
    use ArmazenaDocumento, HasFactory;

    protected $table = 'eventos';

    /**
     * @return array<string, string>
     */
    public static function colunasDoDocumento(): array
    {
        return [
            'data' => 'data',
            'agenda' => 'agenda_id',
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

    /**
     * The Gabinete sees every agenda; a Subprocuradoria sees only its own.
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeVisivelPara(Builder $query, User $user): Builder
    {
        return $user->ehGabinete() ? $query : $query->where('agenda_id', $user->unidade_id);
    }
}
