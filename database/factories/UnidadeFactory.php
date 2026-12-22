<?php

namespace Database\Factories;

use App\Models\Unidade;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * @extends Factory<Unidade>
 */
class UnidadeFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documento = [
            'nome' => 'Subprocuradoria-Geral '.fake()->unique()->word(),
            'sigla' => fake()->lexify('???'),
            'cor' => fake()->hexColor(),
            'ordem' => fake()->numberBetween(1, 20),
        ];

        $registro = (new Unidade)->preencherDocumento($documento);

        return ['id' => Str::lower(Str::random(14))] + Arr::except($registro->getAttributes(), 'dados') + ['dados' => $registro->dados];
    }
}
