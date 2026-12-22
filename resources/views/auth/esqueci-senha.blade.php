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
<title>Esqueci minha senha — Gabinete PG</title>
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
        <h2>Esqueci minha senha</h2>
        <p>Informe o e-mail cadastrado e enviaremos um link para você criar uma nova senha.</p>
        @if (session('status'))
            <p class="lok">{{ session('status') }}</p>
        @endif
        <form method="POST" action="{{ route('senha.esqueci.enviar') }}">
            @csrf
            <input type="email" name="email" value="{{ old('email') }}" class="pinin lgin" placeholder="Seu e-mail" aria-label="E-mail" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="120" required autofocus>
            <button class="b p">Enviar link</button>
        </form>
        <p class="lmsg">{{ $errors->first('email') }}</p>
        <a class="lk" href="{{ route('login') }}">Voltar para a entrada</a>
    </div>
</div>
</body>
</html>
