<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use DateTimeZone;

/**
 * Reads an iCalendar (.ics) feed, such as the secret address of a Google
 * Calendar, and lists the events of a date range in the local time zone.
 *
 * Supports the recurrence rules Google Calendar produces: FREQ DAILY,
 * WEEKLY, MONTHLY and YEARLY with INTERVAL, COUNT, UNTIL, BYDAY and
 * BYMONTHDAY, plus EXDATE and edited or cancelled single occurrences
 * (RECURRENCE-ID).
 */
class AgendaIcs
{
    public const FUSO = 'America/Cuiaba';

    private const DIAS = ['SU' => 0, 'MO' => 1, 'TU' => 2, 'WE' => 3, 'TH' => 4, 'FR' => 5, 'SA' => 6];

    private const LIMITE_REPETICOES = 3000;

    /**
     * @return list<array{id: string, titulo: string, data: string, ini: string, fim: string, dt: bool, local: string, desc: string}>
     */
    public function eventos(string $ics, string $de, string $ate): array
    {
        $fuso = new DateTimeZone(self::FUSO);
        $inicio = CarbonImmutable::parse($de, $fuso)->startOfDay();
        $fim = CarbonImmutable::parse($ate, $fuso)->endOfDay();

        $vevents = $this->blocos($ics);
        $alteradas = [];
        foreach ($vevents as $ev) {
            if (isset($ev['RECURRENCE-ID'])) {
                $alteradas[$ev['UID'][0]['valor'] ?? ''][] = $ev;
            }
        }

        $saida = [];
        foreach ($vevents as $ev) {
            if (isset($ev['RECURRENCE-ID']) || ! isset($ev['DTSTART'])) {
                continue;
            }
            $uid = $ev['UID'][0]['valor'] ?? md5(json_encode($ev));
            $substitutas = [];
            foreach ($alteradas[$uid] ?? [] as $alt) {
                [$quando] = $this->data($alt['RECURRENCE-ID'][0]);
                $substitutas[$quando->getTimestamp()] = $alt;
            }

            foreach ($this->ocorrencias($ev, $fim) as $ocorrencia) {
                $chave = $ocorrencia->getTimestamp();
                $atual = $ev;
                if (isset($substitutas[$chave])) {
                    $atual = $substitutas[$chave];
                    unset($substitutas[$chave]);
                    [$ocorrencia] = $this->data($atual['DTSTART'][0]);
                }
                $this->adicionar($saida, $atual, $ocorrencia, $inicio, $fim, $uid);
            }

            // Occurrences moved into the range from outside the rule.
            foreach ($substitutas as $alt) {
                [$quando] = $this->data($alt['DTSTART'][0]);
                $this->adicionar($saida, $alt, $quando, $inicio, $fim, $uid);
            }
        }

        usort($saida, fn ($a, $b) => [$a['data'], $a['dt'] ? 0 : 1, $a['ini']] <=> [$b['data'], $b['dt'] ? 0 : 1, $b['ini']]);

        return $saida;
    }

    /**
     * @param  list<array<string, mixed>>  $saida
     * @param  array<string, list<array{valor: string, params: array<string, string>}>>  $ev
     */
    private function adicionar(array &$saida, array $ev, CarbonImmutable $ocorrencia, CarbonImmutable $inicio, CarbonImmutable $fim, string $uid): void
    {
        if (strtoupper($ev['STATUS'][0]['valor'] ?? '') === 'CANCELLED') {
            return;
        }

        [$comeco, $diaTodo] = $this->data($ev['DTSTART'][0]);
        $duracao = isset($ev['DTEND']) ? $this->data($ev['DTEND'][0])[0]->getTimestamp() - $comeco->getTimestamp() : ($diaTodo ? 86400 : 3600);
        $duracao = max(0, $duracao);
        $termino = $ocorrencia->addSeconds($duracao);

        if ($termino->lessThan($inicio) || $ocorrencia->greaterThan($fim)) {
            return;
        }

        $titulo = $this->texto($ev['SUMMARY'][0]['valor'] ?? '') ?: '(sem título)';
        $base = [
            'titulo' => $titulo,
            'local' => $this->texto($ev['LOCATION'][0]['valor'] ?? ''),
            'desc' => mb_substr($this->texto($ev['DESCRIPTION'][0]['valor'] ?? ''), 0, 2000),
        ];
        $id = 'g-'.substr(md5($uid.'|'.$ocorrencia->getTimestamp()), 0, 16);

        if ($diaTodo) {
            $dias = max(1, (int) round($duracao / 86400));
            for ($d = 0; $d < min($dias, 62); $d++) {
                $dia = $ocorrencia->addDays($d);
                if ($dia->betweenIncluded($inicio->startOfDay(), $fim)) {
                    $saida[] = ['id' => $id.'-'.$d, 'data' => $dia->toDateString(), 'ini' => '', 'fim' => '', 'dt' => true] + $base;
                }
            }

            return;
        }

        $local = $ocorrencia->setTimezone(self::FUSO);
        $localFim = $termino->setTimezone(self::FUSO);
        $saida[] = [
            'id' => $id,
            'data' => $local->toDateString(),
            'ini' => $local->format('H:i'),
            'fim' => $localFim->toDateString() === $local->toDateString() ? $localFim->format('H:i') : '23:59',
            'dt' => false,
        ] + $base;
    }

    /**
     * Start of every occurrence up to $ate (in the event's own time zone).
     *
     * @param  array<string, list<array{valor: string, params: array<string, string>}>>  $ev
     * @return list<CarbonImmutable>
     */
    private function ocorrencias(array $ev, CarbonImmutable $ate): array
    {
        [$comeco] = $this->data($ev['DTSTART'][0]);
        $excluidas = [];
        foreach ($ev['EXDATE'] ?? [] as $ex) {
            foreach (explode(',', $ex['valor']) as $valor) {
                [$d] = $this->data(['valor' => $valor, 'params' => $ex['params']]);
                $excluidas[$d->getTimestamp()] = true;
            }
        }

        if (! isset($ev['RRULE'])) {
            return [$comeco];
        }

        $regra = [];
        foreach (explode(';', $ev['RRULE'][0]['valor']) as $parte) {
            [$k, $v] = array_pad(explode('=', $parte, 2), 2, '');
            $regra[strtoupper($k)] = $v;
        }

        $freq = strtoupper($regra['FREQ'] ?? '');
        $intervalo = max(1, (int) ($regra['INTERVAL'] ?? 1));
        $contagem = isset($regra['COUNT']) ? (int) $regra['COUNT'] : null;
        $limite = $ate;
        if (isset($regra['UNTIL'])) {
            [$ateRegra] = $this->data(['valor' => $regra['UNTIL'], 'params' => []]);
            $limite = $ateRegra->lessThan($ate) ? $ateRegra->endOfDay() : $ate;
        }
        $porDia = array_filter(explode(',', strtoupper($regra['BYDAY'] ?? '')));
        $porDiaMes = array_filter(array_map('intval', explode(',', $regra['BYMONTHDAY'] ?? '')));

        $lista = [];
        $total = 0;
        $hora = [$comeco->hour, $comeco->minute, $comeco->second];

        for ($n = 0; $n < self::LIMITE_REPETICOES; $n++) {
            $candidatas = match ($freq) {
                'DAILY' => [$comeco->addDays($n * $intervalo)],
                'WEEKLY' => $this->semana($comeco, $n * $intervalo, $porDia),
                'MONTHLY' => $this->mes($comeco, $n * $intervalo, $porDia, $porDiaMes),
                'YEARLY' => [$comeco->addYearsNoOverflow($n * $intervalo)],
                default => $n === 0 ? [$comeco] : [],
            };
            if ($candidatas === [] && ! in_array($freq, ['WEEKLY', 'MONTHLY'], true)) {
                break;
            }

            $passou = false;
            foreach ($candidatas as $c) {
                $c = $c->setTime(...$hora);
                if ($c->lessThan($comeco)) {
                    continue;
                }
                if ($c->greaterThan($limite) || ($contagem !== null && $total >= $contagem)) {
                    $passou = true;
                    break;
                }
                $total++;
                if (! isset($excluidas[$c->getTimestamp()])) {
                    $lista[] = $c;
                }
            }
            if ($passou) {
                break;
            }
        }

        return $lista;
    }

    /**
     * @param  list<string>  $porDia
     * @return list<CarbonImmutable>
     */
    private function semana(CarbonImmutable $comeco, int $semanas, array $porDia): array
    {
        $domingo = $comeco->subDays($comeco->dayOfWeek)->addWeeks($semanas);
        $dias = $porDia === [] ? [$comeco->dayOfWeek] : array_map(fn ($d) => self::DIAS[substr($d, -2)] ?? 0, $porDia);
        sort($dias);

        return array_map(fn ($d) => $domingo->addDays($d), array_unique($dias));
    }

    /**
     * @param  list<string>  $porDia
     * @param  list<int>  $porDiaMes
     * @return list<CarbonImmutable>
     */
    private function mes(CarbonImmutable $comeco, int $meses, array $porDia, array $porDiaMes): array
    {
        $primeiro = $comeco->startOfMonth()->addMonthsNoOverflow($meses);
        $ultimoDia = $primeiro->daysInMonth;
        $datas = [];

        foreach ($porDia as $d) {
            if (! preg_match('/^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/', $d, $m)) {
                continue;
            }
            $alvo = self::DIAS[$m[2]];
            $ordem = $m[1] === '' ? 0 : (int) $m[1];
            $dias = [];
            for ($dia = 1; $dia <= $ultimoDia; $dia++) {
                if ($primeiro->setDay($dia)->dayOfWeek === $alvo) {
                    $dias[] = $dia;
                }
            }
            if ($ordem === 0) {
                foreach ($dias as $dia) {
                    $datas[] = $primeiro->setDay($dia);
                }
            } elseif (isset($dias[$ordem > 0 ? $ordem - 1 : count($dias) + $ordem])) {
                $datas[] = $primeiro->setDay($dias[$ordem > 0 ? $ordem - 1 : count($dias) + $ordem]);
            }
        }

        foreach ($porDiaMes as $dia) {
            $dia = $dia < 0 ? $ultimoDia + $dia + 1 : $dia;
            if ($dia >= 1 && $dia <= $ultimoDia) {
                $datas[] = $primeiro->setDay($dia);
            }
        }

        if ($porDia === [] && $porDiaMes === [] && $comeco->day <= $ultimoDia) {
            $datas[] = $primeiro->setDay($comeco->day);
        }

        usort($datas, fn ($a, $b) => $a <=> $b);

        return $datas;
    }

    /**
     * @param  array{valor: string, params: array<string, string>}  $prop
     * @return array{0: CarbonImmutable, 1: bool}
     */
    private function data(array $prop): array
    {
        $valor = trim($prop['valor']);
        $tz = $prop['params']['TZID'] ?? null;

        if (($prop['params']['VALUE'] ?? '') === 'DATE' || preg_match('/^\d{8}$/', $valor)) {
            return [CarbonImmutable::createFromFormat('!Ymd', substr($valor, 0, 8), self::FUSO), true];
        }

        if (str_ends_with($valor, 'Z')) {
            return [CarbonImmutable::createFromFormat('Ymd\THis\Z', $valor, 'UTC'), false];
        }

        try {
            $zona = new DateTimeZone($tz ?: self::FUSO);
        } catch (\Throwable) {
            $zona = new DateTimeZone(self::FUSO);
        }

        return [CarbonImmutable::createFromFormat('Ymd\THis', substr($valor, 0, 15), $zona), false];
    }

    private function texto(string $valor): string
    {
        return trim(strtr($valor, ['\\n' => "\n", '\\N' => "\n", '\\,' => ',', '\;' => ';', '\\\\' => '\\']));
    }

    /**
     * @return list<array<string, list<array{valor: string, params: array<string, string>}>>>
     */
    private function blocos(string $ics): array
    {
        $ics = preg_replace("/\r?\n[ \t]/", '', str_replace("\r\n", "\n", $ics));
        $eventos = [];
        $atual = null;

        foreach (explode("\n", $ics) as $linha) {
            if ($linha === 'BEGIN:VEVENT') {
                $atual = [];

                continue;
            }
            if ($linha === 'END:VEVENT') {
                if ($atual !== null) {
                    $eventos[] = $atual;
                }
                $atual = null;

                continue;
            }
            if ($atual === null || ! str_contains($linha, ':')) {
                continue;
            }
            [$cabeca, $valor] = explode(':', $linha, 2);
            $partes = explode(';', $cabeca);
            $nome = strtoupper(array_shift($partes));
            $params = [];
            foreach ($partes as $p) {
                [$k, $v] = array_pad(explode('=', $p, 2), 2, '');
                $params[strtoupper($k)] = trim($v, '"');
            }
            $atual[$nome][] = ['valor' => $valor, 'params' => $params];
        }

        return $eventos;
    }
}
