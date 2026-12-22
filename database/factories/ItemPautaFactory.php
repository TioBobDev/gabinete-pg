<?php

namespace Database\Factories;

use App\Models\ItemPauta;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * @extends Factory<ItemPauta>
 */
class ItemPautaFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documento = [
            'processo' => fake()->numerify('#######-##.2026.8.11.0041'),
            'reuniao' => null,
        ];

        $registro = (new ItemPauta)->preencherDocumento($documento);

        return ['id' => Str::lower(Str::random(14))] + Arr::except($registro->getAttributes(), 'dados') + ['dados' => $registro->dados];
    }
}
