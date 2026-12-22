<?php

namespace Database\Factories;

use App\Models\Determinacao;
use App\Models\Unidade;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * @extends Factory<Determinacao>
 */
class DeterminacaoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documento = [
            'unidade' => Unidade::factory()->create()->id,
            'texto' => fake()->sentence(),
            'status' => 'pendente',
            'prazo' => fake()->date(),
        ];

        $registro = (new Determinacao)->preencherDocumento($documento);

        return ['id' => Str::lower(Str::random(14))] + Arr::except($registro->getAttributes(), 'dados') + ['dados' => $registro->dados];
    }
}
