// Service worker mínimo: permite instalar o Gabinete PG como aplicativo.
// Não guarda dados em cache; tudo continua vindo do servidor.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
