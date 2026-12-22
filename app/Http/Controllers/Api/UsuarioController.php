<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SalvarUsuarioRequest;
use App\Models\User;
use App\Services\SenhaProvisoria;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class UsuarioController extends Controller
{
    public function index(): JsonResponse
    {
        Gate::authorize('viewAny', User::class);

        return response()->json(User::query()->orderBy('name')->get()->map->paraDocumento()->values());
    }

    public function store(SalvarUsuarioRequest $request, SenhaProvisoria $senhaProvisoria): JsonResponse
    {
        // The column is required; this throwaway value is replaced right away by the generated password.
        $usuario = User::query()->create($this->atributos($request) + ['ativo' => true, 'password' => Str::random(64)]);

        $emailEnviado = $senhaProvisoria->enviar($usuario);

        return response()->json($usuario->refresh()->paraDocumento() + ['emailEnviado' => $emailEnviado], 201);
    }

    public function update(SalvarUsuarioRequest $request, User $usuario): JsonResponse
    {
        $usuario->update($this->atributos($request));

        return response()->json($usuario->paraDocumento());
    }

    /**
     * Generates a new temporary password and e-mails it (forgotten password).
     */
    public function redefinirSenha(User $usuario, SenhaProvisoria $senhaProvisoria): JsonResponse
    {
        Gate::authorize('update', $usuario);

        abort_if(blank($usuario->email), 422, 'Cadastre o e-mail do usuário antes de enviar uma nova senha.');
        abort_if(auth()->user()->is($usuario), 422, 'Para trocar a sua própria senha, use "Trocar minha senha".');

        $emailEnviado = $senhaProvisoria->enviar($usuario);

        return response()->json($usuario->refresh()->paraDocumento() + ['emailEnviado' => $emailEnviado]);
    }

    public function destroy(User $usuario): Response
    {
        Gate::authorize('delete', $usuario);

        $usuario->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function atributos(SalvarUsuarioRequest $request): array
    {
        $atributos = [
            'name' => $request->validated('nome'),
            'login' => $request->validated('login'),
            'perfil' => $request->validated('perfil'),
            'unidade_id' => $request->validated('unidade'),
        ];

        if ($request->filled('email')) {
            $atributos['email'] = $request->validated('email');
        }

        if ($request->has('ativo')) {
            $atributos['ativo'] = $request->boolean('ativo');
        }

        return $atributos;
    }
}
