<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0d2740">
<title>Entrar — Gabinete PG</title>
<link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
<link rel="icon" type="image/png" href="{{ asset('icons/icon96.png') }}">
<link rel="apple-touch-icon" href="{{ asset('icons/icon256.png') }}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{{ asset('css/gabinete.css') }}">
</head>
<body>
<div class="lock">
    <div class="lbox">
        <img class="lg" src="{{ asset('icons/icon96.png') }}" alt="">
        <h2>Gabinete PG</h2>
        <p>{{ $inatividade ? 'Sua sessão foi encerrada após 15 minutos sem uso.' : 'Entre com seu usuário e senha.' }}</p>
        @if (session('status'))
            <p class="lok">{{ session('status') }}</p>
        @endif
        <form method="POST" action="{{ route('login.store') }}">
            @csrf
            <input type="text" name="login" value="{{ old('login') }}" class="pinin lgin" placeholder="Usuário" aria-label="Usuário" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="60" required autofocus>
            <input type="password" name="senha" class="pinin lgin" placeholder="Senha" aria-label="Senha" autocomplete="current-password" maxlength="64" required>
            <button class="b p">Entrar</button>
        </form>
        <p class="lmsg">{{ $errors->first('login') ?: $errors->first('senha') ?: ($errors->has('throttle') ? $errors->first('throttle') : '') }}</p>
        <a class="lk" href="{{ route('senha.esqueci') }}">Esqueci minha senha</a>
        <p class="hint">Sem e-mail cadastrado? Peça uma nova senha ao Gabinete do Procurador-Geral.</p>
    </div>
</div>
</body>
</html>
