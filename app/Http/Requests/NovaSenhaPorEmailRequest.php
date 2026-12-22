<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/**
 * New password chosen through the link sent by e-mail. It must be "Forte".
 */
class NovaSenhaPorEmailRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['email' => mb_strtolower(trim((string) $this->input('email')))]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'token' => ['required', 'string'],
            'email' => ['required', 'string', 'email'],
            'senha' => ['required', 'string', 'max:64', 'confirmed', Password::defaults()],
        ];
    }

    public function messages(): array
    {
        $fraca = 'A senha precisa ser Forte: 10 ou mais caracteres, com letra maiúscula, minúscula, número e símbolo.';

        return [
            'senha.confirmed' => 'As senhas não conferem.',
            'senha.min' => $fraca,
            'senha.mixed' => $fraca,
            'senha.numbers' => $fraca,
            'senha.symbols' => $fraca,
        ];
    }
}
