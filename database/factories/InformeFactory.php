<?php

namespace Database\Factories;

use App\Models\Informe;
use App\Models\Unidade;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * @extends Factory<Informe>
 */
class InformeFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documento = [
            'unidade' => Unidade::factory()->create()->id,
            'titulo' => fake()->sentence(4),
        ];

        $registro = (new Informe)->preencherDocumento($documento);

        return ['id' => Str::lower(Str::random(14))] + Arr::except($registro->getAttributes(), 'dados') + ['dados' => $registro->dados];
    }
}
