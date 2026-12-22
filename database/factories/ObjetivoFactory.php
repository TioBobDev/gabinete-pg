<?php

namespace Database\Factories;

use App\Models\Objetivo;
use App\Models\Unidade;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * @extends Factory<Objetivo>
 */
class ObjetivoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documento = [
            'titulo' => fake()->sentence(4),
            'unidade' => Unidade::factory()->create()->id,
            'prazo' => fake()->dateTimeBetween('+1 month', '+1 year')->format('Y-m-d'),
            'status' => 'afazer',
            'progresso' => 0,
            'arquivada' => false,
        ];

        $registro = (new Objetivo)->preencherDocumento($documento);

        return ['id' => Str::lower(Str::random(14))] + Arr::except($registro->getAttributes(), 'dados') + ['dados' => $registro->dados];
    }
}
