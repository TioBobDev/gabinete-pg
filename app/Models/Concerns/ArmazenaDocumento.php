<?php

namespace App\Models\Concerns;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

/**
 * Stores the full record sent by the front end in the `dados` JSON column and
 * copies the fields used for filtering, ordering and authorization into
 * real columns.
 *
 * Each model declares the copied fields in `colunasDoDocumento()` as
 * ['field in the document' => 'database column'].
 */
trait ArmazenaDocumento
{
    public function initializeArmazenaDocumento(): void
    {
        $this->incrementing = false;
        $this->keyType = 'string';
        $this->mergeCasts(['dados' => 'array']);
    }

    /**
     * @return array<string, string>
     */
    abstract public static function colunasDoDocumento(): array;

    /**
     * Restrict the query to the records the user may see.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeVisivelPara(Builder $query, User $user): Builder
    {
        return $query;
    }

    /**
     * @param  array<string, mixed>  $documento
     */
    public function preencherDocumento(array $documento): static
    {
        unset($documento['id']);

        foreach (static::colunasDoDocumento() as $campo => $coluna) {
            $this->{$coluna} = $this->valorDaColuna($coluna, $documento[$campo] ?? null);
        }

        $this->dados = $documento;

        return $this;
    }

    /**
     * @return array<string, mixed>
     */
    public function paraDocumento(): array
    {
        return ['id' => $this->getKey()] + ($this->dados ?? []);
    }

    private function valorDaColuna(string $coluna, mixed $valor): mixed
    {
        if ($valor === '' || $valor === null) {
            return in_array($coluna, ['arquivada'], true) ? false : null;
        }

        $cast = $this->getCasts()[$coluna] ?? null;

        if ($cast === 'date') {
            return preg_match('/^\d{4}-\d{2}-\d{2}/', (string) $valor) ? substr((string) $valor, 0, 10) : null;
        }

        if ($cast === 'datetime') {
            try {
                return Carbon::parse((string) $valor);
            } catch (\Throwable) {
                return null;
            }
        }

        if ($cast === 'boolean') {
            return (bool) $valor;
        }

        return is_scalar($valor) ? (string) $valor : null;
    }
}
