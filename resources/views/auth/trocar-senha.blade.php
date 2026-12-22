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
<title>Crie sua senha — Gabinete PG</title>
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
        <h2>Crie sua senha</h2>
        <p>Este é o seu primeiro acesso. Troque a senha provisória enviada por e-mail por uma senha só sua para continuar.</p>
        <form method="POST" action="{{ route('senha.trocar.update') }}" id="trocar" novalidate>
            @csrf
            @method('PUT')
            <input type="password" name="atual" class="pinin lgin" placeholder="Senha provisória (a do e-mail)" aria-label="Senha provisória" autocomplete="current-password" maxlength="64" required autofocus>
            <input type="password" name="senha" id="senha" class="pinin lgin" placeholder="Nova senha" aria-label="Nova senha" autocomplete="new-password" maxlength="64" required>
            <div class="fs" id="forca"></div>
            <input type="password" name="senha_confirmation" id="confirmacao" class="pinin lgin" placeholder="Repita a nova senha" aria-label="Repita a nova senha" autocomplete="new-password" maxlength="64" required>
            <button class="b p" id="salvar" disabled>Salvar nova senha</button>
        </form>
        <p class="lmsg" id="msg">{{ $errors->first('senha') ?: $errors->first('atual') }}</p>
        <p class="hint">Só é possível salvar uma senha de nível <b>Forte</b>.</p>
        <form method="POST" action="{{ route('logout') }}">
            @csrf
            <button class="lk" type="submit">Sair</button>
        </form>
    </div>
</div>
<script src="{{ asset('js/forca-senha.js') }}"></script>
<script>
(function () {
    const senha = document.getElementById('senha');
    const confirmacao = document.getElementById('confirmacao');
    const salvar = document.getElementById('salvar');
    const msg = document.getElementById('msg');
    let forte = false;

    function atualizar() {
        const confere = confirmacao.value !== '' && confirmacao.value === senha.value;
        salvar.disabled = !(forte && confere);
        if (confirmacao.value !== '' && !confere) {
            msg.textContent = 'As senhas não conferem.';
        } else if (msg.textContent === 'As senhas não conferem.') {
            msg.textContent = '';
        }
    }

    gpgForca.montar(senha, document.getElementById('forca'), (a) => { forte = a.forte; atualizar(); });
    confirmacao.addEventListener('input', atualizar);
})();
</script>
</body>
</html>
