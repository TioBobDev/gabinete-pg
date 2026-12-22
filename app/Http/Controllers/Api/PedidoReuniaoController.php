<?php

namespace App\Http\Controllers\Api;

use App\Models\Evento;
use App\Models\PedidoReuniao;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class PedidoReuniaoController extends DocumentoController
{
    protected function modelo(): string
    {
        return PedidoReuniao::class;
    }

    protected function regras(): array
    {
        return [
            'documento.unidade' => ['required', 'string', 'exists:unidades,id'],
            'documento.assunto' => ['required', 'string', 'max:2000'],
            'documento.data' => ['required', 'date_format:Y-m-d'],
            'documento.hora' => ['required', 'date_format:H:i'],
            'documento.status' => ['required', Rule::in(PedidoReuniao::STATUS)],
        ];
    }

    /**
     * When the Gabinete confirms with a date or time different from the one
     * the Subprocuradoria asked for, the Sub must agree before it is booked.
     */
    protected function prepararDocumento(Request $request, Model $registro, array $documento): array
    {
        if (! $registro->exists) {
            $documento['dataPedida'] = $documento['data'];
            $documento['horaPedida'] = $documento['hora'];
            $documento['autor'] = (string) $request->user()->id;

            return $documento;
        }

        $anterior = $registro->dados ?? [];
        $documento['dataPedida'] = $anterior['dataPedida'] ?? $documento['data'];
        $documento['horaPedida'] = $anterior['horaPedida'] ?? $documento['hora'];

        $mudouHorario = $documento['data'] !== $documento['dataPedida'] || $documento['hora'] !== $documento['horaPedida'];

        if ($request->user()->ehGabinete()
            && $registro->status === PedidoReuniao::PENDENTE
            && $documento['status'] === PedidoReuniao::CONFIRMADA
            && $mudouHorario) {
            $documento['status'] = PedidoReuniao::AGUARDANDO_SUB;
        }

        if ($documento['status'] !== ($anterior['status'] ?? null)) {
            $documento['respondidoEm'] = now()->toIso8601String();
        }

        return $documento;
    }

    protected function depoisDeSalvar(Model $registro): void
    {
        /** @var PedidoReuniao $registro */
        $ids = $registro->idsDosEventos();

        if ($registro->status !== PedidoReuniao::CONFIRMADA) {
            Evento::query()->whereKey(array_values($ids))->delete();

            return;
        }

        $dados = $registro->dados;
        $unidade = $registro->unidade;
        $nomeUnidade = $unidade?->sigla ?: $unidade?->nome ?: 'Subprocuradoria';
        $inicio = Carbon::createFromFormat('H:i', $dados['hora']);

        $comum = [
            'data' => $dados['data'],
            'ini' => $dados['hora'],
            'fim' => $inicio->copy()->addHour()->format('H:i'),
            'diaTodo' => false,
            'cat' => 'reuniao',
            'local' => '',
            'desc' => $dados['assunto'],
            'pedido' => $registro->getKey(),
            'exemplo' => false,
        ];

        $this->salvarEvento($ids['pg'], $comum + ['titulo' => 'Reunião com a '.$nomeUnidade, 'unidade' => $registro->unidade_id, 'agenda' => '']);
        $this->salvarEvento($ids['sub'], $comum + ['titulo' => 'Reunião com o Procurador-Geral', 'unidade' => '', 'agenda' => $registro->unidade_id]);
    }

    protected function depoisDeExcluir(Model $registro): void
    {
        /** @var PedidoReuniao $registro */
        Evento::query()->whereKey(array_values($registro->idsDosEventos()))->delete();
    }

    /**
     * @param  array<string, mixed>  $documento
     */
    private function salvarEvento(string $id, array $documento): void
    {
        $evento = Evento::query()->find($id) ?? (new Evento)->setAttribute('id', $id);
        $evento->preencherDocumento($documento)->save();
    }
}
