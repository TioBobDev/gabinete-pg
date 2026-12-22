<?php

namespace Database\Factories;

use App\Models\Andamento;
use App\Models\Objetivo;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * @extends Factory<Andamento>
 */
class AndamentoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documento = [
            'obj' => Objetivo::factory()->create()->id,
            'texto' => fake()->sentence(),
            'em' => now()->toIso8601String(),
        ];

        $registro = (new Andamento)->preencherDocumento($documento);

        return ['id' => Str::lower(Str::random(14))] + Arr::except($registro->getAttributes(), 'dados') + ['dados' => $registro->dados];
    }
}
