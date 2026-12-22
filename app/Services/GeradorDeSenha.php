<?php

namespace App\Services;

/**
 * Generates the temporary password sent to a new user. It always meets the
 * "Forte" level required by Password::defaults() (see AppServiceProvider).
 */
class GeradorDeSenha
{
    private const MINUSCULAS = 'abcdefghjkmnpqrstuvwxyz';

    private const MAIUSCULAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

    private const NUMEROS = '23456789';

    /** No & < > or quotes: they would be escaped twice in the Markdown e-mail and show up wrong. */
    private const SIMBOLOS = '!@#$%*?-_+=';

    public function gerar(int $tamanho = 14): string
    {
        $tamanho = max($tamanho, 12);
        $todos = self::MINUSCULAS.self::MAIUSCULAS.self::NUMEROS.self::SIMBOLOS;

        $caracteres = [
            $this->sortear(self::MINUSCULAS),
            $this->sortear(self::MAIUSCULAS),
            $this->sortear(self::NUMEROS),
            $this->sortear(self::SIMBOLOS),
        ];

        while (count($caracteres) < $tamanho) {
            $caracteres[] = $this->sortear($todos);
        }

        for ($i = count($caracteres) - 1; $i > 0; $i--) {
            $j = random_int(0, $i);
            [$caracteres[$i], $caracteres[$j]] = [$caracteres[$j], $caracteres[$i]];
        }

        return implode('', $caracteres);
    }

    private function sortear(string $alfabeto): string
    {
        return $alfabeto[random_int(0, strlen($alfabeto) - 1)];
    }
}
