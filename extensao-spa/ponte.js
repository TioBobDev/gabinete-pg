// Roda só nas páginas do Gabinete PG (localhost). A página pede por postMessage;
// a extensão busca no SPA com a sessão deste Chrome e devolve o HTML da lista.
(() => {
  document.documentElement.dataset.spaGabinete = '1';
  addEventListener('message', e => {
    if (e.source !== window || e.origin !== location.origin) return;
    const m = e.data;
    if (!m || m.de !== 'gabinete-pg' || !['oi', 'buscar'].includes(m.tipo)) return;
    const pedido = { tipo: m.tipo, termo: m.termo, pagina: m.pagina };
    chrome.runtime.sendMessage(pedido, r => {
      const falhou = chrome.runtime.lastError;
      window.postMessage({ de: 'spa-gabinete', id: m.id, ...(falhou || !r ? { ok: false, erro: 'a extensão não respondeu' } : r) }, location.origin);
    });
  });
})();
