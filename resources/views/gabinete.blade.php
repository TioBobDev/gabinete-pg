<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="csrf-token" content="{{ csrf_token() }}">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Gabinete PG">
<meta name="theme-color" content="#0d2740">
<title>Gabinete PG</title>
<link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
<link rel="icon" type="image/png" href="{{ asset('icons/icon96.png') }}">
<link rel="apple-touch-icon" sizes="180x180" href="{{ asset('icons/icon180.png') }}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{{ asset('css/gabinete.css') }}">
</head>
<body>
<div class="lock" id="lock" role="dialog" aria-modal="true" aria-label="Bloqueio do sistema"><div class="lbox"><img class="lg" src="{{ asset('icons/icon96.png') }}" alt=""><h2>Gabinete PG</h2><p>Carregando…</p></div></div>

<aside class="side">
  <img class="logo" src="{{ asset('icons/icon96.png') }}" alt="Gabinete PG">
  <nav class="nav" id="nav" aria-label="Seções">
    <button data-go="painel" title="Painel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="8" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="15" width="7" height="6" rx="2"/></svg><span>Painel</span></button>
    <button data-go="quadro" title="Quadro das Subprocuradorias"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 7v9M12 7v5M16 7v7"/></svg><span>Quadro</span></button>
    <button data-go="agenda" title="Agenda"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="15.5" cy="15.5" r="2.5"/></svg><span>Agenda</span></button>
    <button data-go="historico" title="Histórico das metas cumpridas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4h4"/><path d="M12 7v5l3 2"/></svg><span>Histórico</span></button>
    <button data-go="sub" title="Panorama por Subprocuradoria"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17.5l9 5 9-5" opacity=".6"/></svg><span>Sub</span></button>
    <button data-go="colegio" title="Colégio de Procuradores"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-5 9 5"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18M3 18h18"/></svg><span>Colégio</span></button>
    <button data-go="contratos" title="Pareceres"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 11h5M10 14.5h5"/><path d="M9.5 18.5c1-1 1.8-1 2.6 0s1.6 1 2.4 0"/></svg><span>Pareceres</span></button>
    <button data-act="avisos" title="Avisos" class="bell"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg><span>Avisos</span><b class="bd" id="bd" hidden></b></button>
    <i class="nsep" aria-hidden="true"></i>
    <button data-go="obsidian" title="Obsidian"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 2.5l7.5 3.5 3 8-6 7.5-6.5-2.5L4 12z"/><path d="M9 2.5l2 9.5 2.5 9.5M11 12l8.5 2M11 12L4 12"/></svg><span>Obsidian</span></button>
    <button data-go="pdf" title="Ferramentas PDF"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h5"/></svg><span>PDF</span></button>
    <div class="ncfg" id="ncfg" hidden>
      <i class="nsep" aria-hidden="true"></i>
      <button type="button" class="ngrp" id="ngrp" data-act="grupocfg" aria-expanded="false" aria-controls="nsub" title="Configurações"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg><span>Configurações</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
      <div class="nsub" id="nsub" hidden>
        <button data-go="extensao" title="Extensão do Chrome"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 4a2 2 0 1 1 4 0v1h4a1 1 0 0 1 1 1v4h-1a2 2 0 1 0 0 4h1v4a1 1 0 0 1-1 1h-4v-1a2 2 0 1 0-4 0v1H6a1 1 0 0 1-1-1v-4h1a2 2 0 1 0 0-4H5V6a1 1 0 0 1 1-1h4z"/></svg><span>Extensão</span></button>
      </div>
    </div>
  </nav>
  <button type="button" class="navtog" id="navtog" aria-expanded="false" aria-label="Expandir menu" title="Expandir menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg><span>Recolher menu</span></button>
</aside>
<script>
(function () {
    var botao = document.getElementById('navtog');
    function aplicar(aberto) {
        document.body.classList.toggle('nav-aberto', aberto);
        botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
        var rotulo = aberto ? 'Recolher menu' : 'Expandir menu';
        botao.setAttribute('aria-label', rotulo);
        botao.title = rotulo;
    }
    var salvo = false;
    try { salvo = localStorage.getItem('gpg-menu') === 'aberto'; } catch (e) {}
    aplicar(salvo);
    botao.addEventListener('click', function () {
        var aberto = !document.body.classList.contains('nav-aberto');
        aplicar(aberto);
        try { localStorage.setItem('gpg-menu', aberto ? 'aberto' : 'recolhido'); } catch (e) {}
    });
})();
</script>


<main id="main"><p style="padding:40px;color:var(--mut)">Carregando o gabinete…</p></main>










<div class="ov" id="ov" role="dialog" aria-modal="true"><div class="md" id="md"></div></div>
<div class="toast" id="toast" role="status"></div>

<script src="{{ asset('js/forca-senha.js') }}"></script>
<script src="{{ asset('js/api.js') }}"></script>
<script src="{{ asset('js/pdf-ferramentas.js') }}"></script>
<script src="{{ asset('js/normas-colegio.js') }}"></script>
<script src="{{ asset('js/spa-pareceres.js') }}"></script>
<script src="{{ asset('js/gabinete.js') }}"></script>
</body>
</html>
