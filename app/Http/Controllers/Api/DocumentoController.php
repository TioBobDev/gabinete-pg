<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

/**
 * Lists, saves (create or replace) and deletes the records of one collection
 * used by the front end. Each concrete controller names its model and the
 * validation of the fields the database relies on.
 */
abstract class DocumentoController extends Controller
{
    /**
     * @return class-string<Model>
     */
    abstract protected function modelo(): string;

    /**
     * Validation rules for the fields inside "documento".
     *
     * @return array<string, mixed>
     */
    protected function regras(): array
    {
        return [];
    }

    /**
     * Last adjustments before saving, such as stamping the author.
     *
     * @param  array<string, mixed>  $documento
     * @return array<string, mixed>
     */
    protected function prepararDocumento(Request $request, Model $registro, array $documento): array
    {
        return $documento;
    }

    /**
     * Side effects after a record is saved, such as booking agenda entries.
     */
    protected function depoisDeSalvar(Model $registro): void {}

    /**
     * Side effects after a record is deleted.
     */
    protected function depoisDeExcluir(Model $registro): void {}

    public function index(Request $request): JsonResponse
    {
        $modelo = $this->modelo();

        Gate::authorize('viewAny', $modelo);

        $registros = $modelo::query()->visivelPara($request->user())->get();

        return response()->json($registros->map(fn (Model $registro) => $registro->paraDocumento())->values());
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $modelo = $this->modelo();

        $request->validate([
            'documento' => ['required', 'array', 'max:300'],
            ...$this->regras(),
        ]);

        /*
         * The whole record is kept: validated() would return only the fields
         * that have their own rule.
         */
        $documento = (array) $request->input('documento');

        $registro = $modelo::query()->find($id);

        if ($registro === null) {
            Gate::authorize('create', [$modelo, $documento]);
            $registro = new $modelo;
            $registro->setAttribute($registro->getKeyName(), $id);
        } else {
            Gate::authorize('update', [$registro, $documento]);
        }

        $documento = $this->prepararDocumento($request, $registro, $documento);

        $registro->preencherDocumento($documento)->save();

        $this->depoisDeSalvar($registro);

        return response()->json($registro->paraDocumento(), $registro->wasRecentlyCreated ? 201 : 200);
    }

    public function destroy(string $id): Response
    {
        $registro = $this->modelo()::query()->findOrFail($id);

        Gate::authorize('delete', $registro);

        $registro->delete();

        $this->depoisDeExcluir($registro);

        return response()->noContent();
    }
}
