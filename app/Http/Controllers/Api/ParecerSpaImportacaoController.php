<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ParecerSpa;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * Grava de uma vez os pareceres que a extensão trouxe do SPA. Os que já
 * existem ficam como estão (a ligação a contrato feita à mão é preservada).
 */
class ParecerSpaImportacaoController extends Controller
{
    private const SPA = '#^https://(spa\.pge\.mt\.gov\.br|pge\.mt\.spa\.coreplan\.com\.br)/#';

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', [ParecerSpa::class, []]);

        $dados = $request->validate([
            'pareceres' => ['required', 'array', 'max:200'],
            'pareceres.*.id' => ['required', 'string', 'regex:/^[A-Za-z0-9_.~:@+-]{1,64}$/'],
            'pareceres.*.tipo' => ['required', 'in:parecer,homologacao'],
            'pareceres.*.titulo' => ['required', 'string', 'max:300'],
            'pareceres.*.data' => ['nullable', 'date_format:Y-m-d'],
            'pareceres.*.pdf' => ['nullable', 'string', 'max:1000', 'regex:'.self::SPA],
            'pareceres.*.processoUrl' => ['nullable', 'string', 'max:300', 'regex:'.self::SPA],
        ]);

        $lista = collect($request->input('pareceres'))->keyBy('id');
        $existentes = ParecerSpa::query()->whereIn('id', $lista->keys())->pluck('id')->all();
        $novos = 0;

        DB::transaction(function () use ($lista, $existentes, &$novos) {
            foreach ($lista as $id => $documento) {
                if (in_array($id, $existentes, true)) {
                    continue;
                }
                $registro = new ParecerSpa;
                $registro->setAttribute('id', $id);
                $registro->preencherDocumento(array_slice((array) $documento, 0, 40))->save();
                $novos++;
            }
        });

        return response()->json(['novos' => $novos, 'existentes' => count($existentes)]);
    }
}
