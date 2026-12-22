<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/**
 * The new password must reach the "Forte" level (Password::defaults()).
 */
class TrocarSenhaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'atual' => ['required', 'current_password'],
            'senha' => ['required', 'string', 'max:64', 'confirmed', 'different:atual', Password::defaults()],
        ];
    }

    public function messages(): array
    {
        $fraca = 'A senha precisa ser Forte: 10 ou mais caracteres, com letra maiúscula, minúscula, número e símbolo.';

        return [
            'atual.current_password' => 'Senha atual incorreta.',
            'senha.confirmed' => 'As senhas não conferem.',
            'senha.different' => 'A nova senha precisa ser diferente da atual.',
            'senha.min' => $fraca,
            'senha.mixed' => $fraca,
            'senha.numbers' => $fraca,
            'senha.symbols' => $fraca,
        ];
    }
}
