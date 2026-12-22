<?php

use App\Http\Controllers\Api\AndamentoController;
use App\Http\Controllers\Api\ContratoController;
use App\Http\Controllers\Api\DeterminacaoController;
use App\Http\Controllers\Api\EventoController;
use App\Http\Controllers\Api\GoogleAgendaController;
use App\Http\Controllers\Api\InformeController;
use App\Http\Controllers\Api\ItemPautaController;
use App\Http\Controllers\Api\MembroController;
use App\Http\Controllers\Api\NormasColegioController;
use App\Http\Controllers\Api\ObjetivoController;
use App\Http\Controllers\Api\ParecerSpaController;
use App\Http\Controllers\Api\ParecerSpaImportacaoController;
use App\Http\Controllers\Api\PedidoReuniaoController;
use App\Http\Controllers\Api\PreferenciaController;
use App\Http\Controllers\Api\ReuniaoController;
use App\Http\Controllers\Api\SenhaController;
use App\Http\Controllers\Api\SessaoController;
use App\Http\Controllers\Api\UnidadeController;
use App\Http\Controllers\Api\UsuarioController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RedefinirSenhaController;
use App\Http\Controllers\Auth\TrocaDeSenhaController;
use App\Http\Controllers\ExtensaoController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->middleware('throttle:login')->name('login.store');

    Route::get('/esqueci-senha', [RedefinirSenhaController::class, 'create'])->name('senha.esqueci');
    Route::post('/esqueci-senha', [RedefinirSenhaController::class, 'store'])->middleware('throttle:5,1')->name('senha.esqueci.enviar');
    Route::get('/redefinir-senha/{token}', [RedefinirSenhaController::class, 'edit'])->name('senha.redefinir');
    Route::post('/redefinir-senha', [RedefinirSenhaController::class, 'update'])->middleware('throttle:10,1')->name('senha.redefinir.salvar');
});

Route::post('/logout', [LoginController::class, 'destroy'])->middleware('auth')->name('logout');

Route::middleware(['auth', 'usuario.ativo', 'sessao.pwa'])->group(function () {
    Route::get('/senha/trocar', [TrocaDeSenhaController::class, 'create'])->name('senha.trocar');
    Route::put('/senha/trocar', [TrocaDeSenhaController::class, 'update'])->middleware('throttle:10,1')->name('senha.trocar.update');

    Route::middleware('senha.trocada')->group(function () {
        Route::view('/', 'gabinete')->name('gabinete');
        Route::get('/extensao/baixar', [ExtensaoController::class, 'baixar'])->name('extensao.baixar');

        Route::prefix('api')->name('api.')->group(function () {
            Route::get('/sessao', [SessaoController::class, 'show'])->name('sessao');
            Route::get('/preferencias', [PreferenciaController::class, 'show'])->name('preferencias.show');
            Route::put('/preferencias', [PreferenciaController::class, 'update'])->name('preferencias.update');
            Route::put('/senha', [SenhaController::class, 'update'])->name('senha.update');
            Route::get('/membros', [MembroController::class, 'index'])->name('membros.index');
            Route::get('/google-agenda', [GoogleAgendaController::class, 'show'])->name('google-agenda.show');
            Route::put('/google-agenda', [GoogleAgendaController::class, 'update'])->name('google-agenda.update');
            Route::delete('/google-agenda', [GoogleAgendaController::class, 'destroy'])->name('google-agenda.destroy');

            Route::get('/normas-colegio', [NormasColegioController::class, 'show'])->name('normas-colegio.show');

            Route::post('/pareceres/importar', [ParecerSpaImportacaoController::class, 'store'])->name('pareceres.importar');

            Route::apiResource('usuarios', UsuarioController::class)->except('show');
            Route::post('/usuarios/{usuario}/senha', [UsuarioController::class, 'redefinirSenha'])->name('usuarios.senha');

            $colecoes = [
                'unidades' => UnidadeController::class,
                'objetivos' => ObjetivoController::class,
                'andamentos' => AndamentoController::class,
                'eventos' => EventoController::class,
                'reunioes' => ReuniaoController::class,
                'pauta' => ItemPautaController::class,
                'informes' => InformeController::class,
                'determinacoes' => DeterminacaoController::class,
                'pedidos' => PedidoReuniaoController::class,
                'contratos' => ContratoController::class,
                'pareceres' => ParecerSpaController::class,
            ];

            foreach ($colecoes as $colecao => $controller) {
                Route::get("/{$colecao}", [$controller, 'index'])->name("{$colecao}.index");
                Route::put("/{$colecao}/{id}", [$controller, 'update'])->where('id', '[A-Za-z0-9_.~:@+-]{1,64}')->name("{$colecao}.update");
                Route::delete("/{$colecao}/{id}", [$controller, 'destroy'])->where('id', '[A-Za-z0-9_.~:@+-]{1,64}')->name("{$colecao}.destroy");
            }
        });
    });
});
