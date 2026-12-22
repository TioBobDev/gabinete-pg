<?php

namespace App\Policies;

/**
 * Contratos: o Gabinete cadastra, edita e exclui; a Subprocuradoria só consulta
 * os contratos ligados a ela.
 */
class ContratoPolicy extends DocumentoPolicy {}
