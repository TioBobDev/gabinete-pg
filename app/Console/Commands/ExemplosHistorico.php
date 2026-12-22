<?php

namespace App\Console\Commands;

use App\Models\Andamento;
use App\Models\Objetivo;
use App\Models\Unidade;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

/**
 * Creates (or removes) completed example goals so the "Histórico" tab can be
 * seen with data. Every record is marked "exemplo" and its id starts with
 * "exh-", so nothing real is touched.
 */
class ExemplosHistorico extends Command
{
    protected $signature = 'gabinete:exemplos-historico {--remover : Apaga os exemplos criados por este comando}';

    protected $description = 'Cria metas cumpridas de exemplo para visualizar o Histórico';

    private const TITULOS = [
        'Reduzir o estoque de execuções fiscais antigas',
        'Padronizar as contestações em ações de saúde',
        'Revisar os contratos de TI vencendo em 2026',
        'Mapear os processos ambientais prioritários',
        'Implantar o fluxo eletrônico de pareceres',
        'Concluir o levantamento de precatórios',
        'Atualizar o manual de licitações',
        'Reduzir em 15% o prazo médio de pareceres',
        'Organizar mutirão de acordos',
        'Treinar a equipe no novo sistema',
    ];

    public function handle(): int
    {
        $antigas = Objetivo::query()->where('id', 'like', 'exh-%')->pluck('id');
        Andamento::query()->whereIn('objetivo_id', $antigas)->delete();
        Objetivo::query()->whereKey($antigas)->delete();

        if ($this->option('remover')) {
            $this->info($antigas->count().' meta(s) de exemplo removida(s).');

            return self::SUCCESS;
        }

        mt_srand(2026);
        $unidades = Unidade::query()->get()->sortBy(fn (Unidade $u) => $u->dados['ordem'] ?? 99)->values()->take(8);
        $n = 0;

        foreach ($unidades as $i => $unidade) {
            $ritmo = 12 + $i * 9;

            for ($k = 0; $k < 2 + ($i % 3); $k++) {
                $id = 'exh-'.$i.'-'.$k;
                $criada = Carbon::create(2026, 1, 5)->addDays(mt_rand(0, 220));
                $inicio = $criada->copy()->addDays(mt_rand(1, 6));
                $entrega = $inicio->copy()->addDays(max(3, $ritmo + mt_rand(-8, 15)));
                $devolvida = mt_rand(0, 4) === 0;
                $reentrega = $devolvida ? $entrega->copy()->addDays(mt_rand(4, 12)) : null;
                $validada = ($reentrega ?? $entrega)->copy()->addDays(mt_rand(1, 5));
                $prazo = $inicio->copy()->addDays($ritmo + mt_rand(-5, 10));

                (new Objetivo)->setAttribute('id', $id)->preencherDocumento([
                    'titulo' => self::TITULOS[($i * 3 + $k) % count(self::TITULOS)],
                    'unidade' => $unidade->id,
                    'prazo' => $prazo->toDateString(),
                    'prioridade' => ['alta', 'media', 'baixa'][mt_rand(0, 2)],
                    'status' => 'concluido',
                    'progresso' => 100,
                    'criado' => $criada->toIso8601String(),
                    'atualizado' => $validada->toIso8601String(),
                    'validadoEm' => $validada->toIso8601String(),
                    'arquivada' => true,
                    'arquivadaEm' => $validada->toIso8601String(),
                    'exemplo' => true,
                ])->save();

                $passos = [['Meta criada pelo gabinete (exemplo).', 'afazer', $criada], ['Início da execução pela unidade.', 'andamento', $inicio], ['Entregue para validação.', 'revisao', $entrega]];
                if ($devolvida) {
                    $passos[] = ['Devolvida pelo gabinete para ajustes.', 'andamento', $entrega->copy()->addDay()];
                    $passos[] = ['Entregue novamente para validação.', 'revisao', $reentrega];
                }
                $passos[] = ['✅ Validada e concluída pelo gabinete.', 'concluido', $validada];

                foreach ($passos as $j => [$texto, $status, $em]) {
                    (new Andamento)->setAttribute('id', $id.'-a'.$j)->preencherDocumento([
                        'obj' => $id,
                        'texto' => $texto,
                        'status' => $status,
                        'progresso' => $status === 'afazer' ? 0 : ($status === 'andamento' ? 40 : 100),
                        'em' => $em->toIso8601String(),
                        'exemplo' => true,
                    ])->save();
                }
                $n++;
            }
        }

        $this->info($n.' meta(s) cumprida(s) de exemplo criada(s) em '.$unidades->count().' Subprocuradoria(s).');

        return self::SUCCESS;
    }
}
