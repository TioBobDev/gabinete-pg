// Service Worker do Gabinete PG (PWA).
// Mantém dados da API sempre vindos do servidor (sem cache de dados sigilosos)
// e exibe uma tela amigável caso o celular esteja sem internet no momento.
const CACHE_ESTATICO = 'gabinete-pg-pwa-v2';
const ARQUIVOS_BASICOS = [
  '/manifest.webmanifest',
  '/icons/icon96.png',
  '/icons/icon180.png',
  '/icons/icon192.png',
];

const PAGINA_OFFLINE = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0d2740">
<title>Sem conexão — Gabinete PG</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;background:linear-gradient(135deg,#0d2a47,#0b3d66 50%,#0a7cc0);display:grid;place-items:center;padding:20px;font:15px/1.5 system-ui,-apple-system,sans-serif;color:#0d2740}
.box{background:#fff;border-radius:20px;padding:28px 24px;width:min(380px,100%);text-align:center;display:grid;gap:12px;box-shadow:0 20px 60px #0006}
img{width:64px;height:64px;border-radius:14px;margin:0 auto;display:block}
h2{margin:0;font-size:21px}
p{margin:0;color:#3d5168;font-size:15px}
button{background:#0d2740;color:#fff;border:0;border-radius:12px;min-height:48px;font:600 16px inherit;cursor:pointer;padding:0 18px}
</style>
</head>
<body>
<div class="box">
  <img src="/icons/icon192.png" alt="Gabinete PG">
  <h2>Sem conexão no momento</h2>
  <p>Verifique o sinal do Wi-Fi ou dos dados móveis e tente novamente. Sua sessão continua salva.</p>
  <button type="button" onclick="location.reload()">Tentar novamente</button>
</div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_ESTATICO).then((cache) => cache.addAll(ARQUIVOS_BASICOS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((c) => c !== CACHE_ESTATICO).map((c) => caches.delete(c)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') {
    return;
  }

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() =>
        new Response(PAGINA_OFFLINE, {
          status: 503,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        })
      )
    );
    return;
  }

  if (ARQUIVOS_BASICOS.includes(url.pathname)) {
    event.respondWith(
      caches.match(req).then((salvo) => salvo || fetch(req))
    );
  }
});
