<?php

namespace App\Policies;

/**
 * Pareceres do SPA: o Gabinete importa, vincula a contratos e exclui;
 * a Subprocuradoria só consulta.
 */
class ParecerSpaPolicy extends DocumentoPolicy {}
