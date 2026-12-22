<?php

namespace App\Http\Requests;

use App\Enums\Perfil;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SalvarUsuarioRequest extends FormRequest
{
    public function authorize(): bool
    {
        $usuario = $this->route('usuario');

        return $usuario instanceof User
            ? $this->user()->can('update', $usuario)
            : $this->user()->can('create', User::class);
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'login' => mb_strtolower(trim((string) $this->input('login'))),
            'email' => filled($this->input('email')) ? mb_strtolower(trim((string) $this->input('email'))) : null,
            'unidade' => $this->input('perfil') === Perfil::Subprocuradoria->value ? $this->input('unidade') : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $usuario = $this->route('usuario');

        return [
            'nome' => ['required', 'string', 'max:120'],
            'login' => ['required', 'string', 'regex:/^[a-z0-9._@-]{3,60}$/', Rule::unique('users', 'login')->ignore($usuario)],
            'perfil' => ['required', Rule::enum(Perfil::class)],
            'unidade' => ['nullable', 'required_if:perfil,sub', 'string', 'exists:unidades,id'],
            'ativo' => ['sometimes', 'boolean'],
            'email' => [$usuario instanceof User ? 'nullable' : 'required', 'string', 'email:rfc', 'max:120', Rule::unique('users', 'email')->ignore($usuario)],
        ];
    }

    /**
     * A Gabinete user cannot lock themselves out.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $usuario = $this->route('usuario');

                if (! $usuario instanceof User || ! $this->user()->is($usuario)) {
                    return;
                }

                if ($this->input('perfil') !== Perfil::Gabinete->value) {
                    $validator->errors()->add('perfil', 'Você não pode tirar o seu próprio perfil de Gabinete.');
                }

                if ($this->has('ativo') && ! $this->boolean('ativo')) {
                    $validator->errors()->add('ativo', 'Você não pode desativar o seu próprio acesso.');
                }
            },
        ];
    }

    public function messages(): array
    {
        return [
            'login.regex' => 'Usuário: de 3 a 60 letras, números, ponto, hífen ou @, sem espaços.',
            'login.unique' => 'Este usuário já existe.',
            'email.required' => 'Informe o e-mail para enviar a senha.',
            'email.email' => 'Informe um e-mail válido.',
            'email.unique' => 'Este e-mail já está cadastrado.',
            'unidade.required_if' => 'Escolha a Subprocuradoria.',
        ];
    }
}
