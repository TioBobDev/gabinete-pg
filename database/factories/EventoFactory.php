<?php

namespace Database\Factories;

use App\Models\Evento;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * @extends Factory<Evento>
 */
class EventoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documento = [
            'titulo' => fake()->sentence(3),
            'data' => fake()->date(),
        ];

        $registro = (new Evento)->preencherDocumento($documento);

        return ['id' => Str::lower(Str::random(14))] + Arr::except($registro->getAttributes(), 'dados') + ['dados' => $registro->dados];
    }
}
