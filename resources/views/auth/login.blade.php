<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Gabinete PG">
<meta name="theme-color" content="#0d2740">
<title>Entrar — Gabinete PG</title>
<link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
<link rel="icon" type="image/png" href="{{ asset('icons/icon96.png') }}">
<link rel="apple-touch-icon" sizes="180x180" href="{{ asset('icons/icon180.png') }}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{{ asset('css/gabinete.css') }}">
</head>
<body>
<div class="lock">
    <div class="lbox">
        <img class="lg" src="{{ asset('icons/icon96.png') }}" alt="">
        <h2>Gabinete PG</h2>
        <p>{{ ($inatividadePwa ?? false) ? 'Sua sessão foi encerrada após 3 meses sem acesso.' : ($inatividade ? 'Sua sessão foi encerrada após 15 minutos sem uso.' : 'Entre com seu usuário e senha.') }}</p>
        @if (session('status'))
            <p class="lok">{{ session('status') }}</p>
        @endif
        <form method="POST" action="{{ route('login.store') }}">
            @csrf
            <input type="hidden" name="pwa" id="campo-pwa" value="0">
            <input type="text" name="login" value="{{ old('login') }}" class="pinin lgin" placeholder="Usuário" aria-label="Usuário" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="60" required autofocus>
            <input type="password" name="senha" class="pinin lgin" placeholder="Senha" aria-label="Senha" autocomplete="current-password" maxlength="64" required>
            <button class="b p">Entrar</button>
        </form>
        <p class="lmsg">{{ $errors->first('login') ?: $errors->first('senha') ?: ($errors->has('throttle') ? $errors->first('throttle') : '') }}</p>
        <a class="lk" href="{{ route('senha.esqueci') }}">Esqueci minha senha</a>
        <p class="hint">Sem e-mail cadastrado? Peça uma nova senha ao Gabinete do Procurador-Geral.</p>
        <div class="pwa-login" id="pwa-login" hidden>
            <button type="button" class="pwa-btn" id="pwa-btn">📲 Instalar aplicativo no celular</button>
            <p class="pwa-dica" id="pwa-dica" hidden>No Safari, toque em <b>Compartilhar</b> (quadrado com seta ↑) na barra do navegador e escolha <b>Adicionar à Tela de Início</b>.</p>
        </div>
    </div>
</div>
<script>
(function () {
    var instalado = (window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches)) || window.navigator.standalone === true;
    var movel = instalado || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent);
    var campo = document.getElementById('campo-pwa');
    if (campo && movel) {
        campo.value = '1';
    }
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(function () {});
    }
    if (instalado) {
        return;
    }
    var caixa = document.getElementById('pwa-login');
    var botao = document.getElementById('pwa-btn');
    var dica = document.getElementById('pwa-dica');
    var pedido = null;
    var ehIos = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    if (ehIos && caixa) {
        caixa.hidden = false;
    }

    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        pedido = e;
        if (caixa) {
            caixa.hidden = false;
        }
    });

    window.addEventListener('appinstalled', function () {
        pedido = null;
        if (caixa) {
            caixa.hidden = true;
        }
    });

    if (botao) {
        botao.addEventListener('click', function () {
            if (pedido) {
                pedido.prompt();
                pedido.userChoice.then(function (escolha) {
                    if (escolha && escolha.outcome === 'accepted' && caixa) {
                        caixa.hidden = true;
                    }
                    pedido = null;
                });
            } else if (dica) {
                dica.hidden = !dica.hidden;
            }
        });
    }
})();
</script>
</body>
</html>
