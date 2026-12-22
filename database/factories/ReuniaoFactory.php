<?php

namespace Database\Factories;

use App\Models\Reuniao;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * @extends Factory<Reuniao>
 */
class ReuniaoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documento = [
            'titulo' => 'Reunião do Colégio de Procuradores',
            'data' => fake()->date(),
        ];

        $registro = (new Reuniao)->preencherDocumento($documento);

        return ['id' => Str::lower(Str::random(14))] + Arr::except($registro->getAttributes(), 'dados') + ['dados' => $registro->dados];
    }
}
