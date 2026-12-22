<?php

namespace App\Http\Controllers\Api;

use App\Models\ParecerSpa;

class ParecerSpaController extends DocumentoController
{
    protected function modelo(): string
    {
        return ParecerSpa::class;
    }

    protected function regras(): array
    {
        return [
            'documento.tipo' => ['required', 'in:parecer,homologacao'],
            'documento.titulo' => ['required', 'string', 'max:300'],
            'documento.data' => ['nullable', 'date_format:Y-m-d'],
            'documento.contrato' => ['nullable', 'string', 'max:64'],
            'documento.pdf' => ['nullable', 'string', 'max:1000', 'regex:#^https://(spa\.pge\.mt\.gov\.br|pge\.mt\.spa\.coreplan\.com\.br)/#'],
            'documento.processoUrl' => ['nullable', 'string', 'max:300', 'regex:#^https://(spa\.pge\.mt\.gov\.br|pge\.mt\.spa\.coreplan\.com\.br)/#'],
        ];
    }
}
