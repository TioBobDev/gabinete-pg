// SPA → Gabinete PG. Só faz GET na tela "Busca de documentos" do SPA, com os filtros
// fixos do Consultivo (Processo Administrativo e Processo administrativo - SGAC).
// Usa os cookies da sessão aberta neste Chrome; não guarda senha, cookie nem resultado.
const ORIGENS = ['https://spa.pge.mt.gov.br', 'https://pge.mt.spa.coreplan.com.br'];
let origemBoa = null;

function montarBusca(termo, pagina) {
  const p = new URLSearchParams();
  p.append('utf8', '✓');
  p.append('q[query_type]', 'Correspondência Exata');
  p.append('q[query_tags][]', '');
  if (termo) p.append('q[query_tags][]', termo);
  p.append('advanced_search', 'true');
  for (const k of ['prepared_by', 'authors', 'people', 'document_types']) p.append(`q[${k}][]`, '');
  p.append('q[system_modules][]', '');
  p.append('q[system_modules][]', 'advisory');
  p.append('q[flows][]', '');
  p.append('q[flows][]', 'Processo Administrativo');
  p.append('q[flows][]', 'Processo administrativo - SGAC');
  p.append('q[start_date]', '');
  p.append('q[end_date]', '');
  p.append('q[sort]', 'newest');
  if (pagina > 1) p.append('page', String(pagina));
  p.append('commit', 'Buscar');
  return '/search/documents?' + p.toString();
}

async function buscarEm(origem, caminho) {
  const r = await fetch(origem + caminho, { method: 'GET', credentials: 'include', redirect: 'follow', cache: 'no-store' });
  const u = new URL(r.url);
  if (u.origin !== origem) throw new Error('o SPA redirecionou para outro endereço');
  if (u.pathname.startsWith('/users/sign_in') || u.pathname.includes('sign_in')) { const e = new Error('entre no SPA neste Chrome e tente de novo'); e.sessao = true; throw e; }
  if (u.pathname !== '/search/documents') throw new Error('o SPA respondeu outra página');
  if (!r.ok) throw new Error('SPA indisponível (' + r.status + ')');
  const html = await r.text();
  if (!html.includes('listview') && !html.includes('Exibindo documento')) throw new Error('a página do SPA veio diferente do esperado');
  return { html, url: r.url, origem };
}

async function buscar(termo, pagina) {
  termo = String(termo || '').slice(0, 80).replace(/[\r\n]/g, ' ').trim();
  pagina = Math.max(1, Math.min(40, parseInt(pagina, 10) || 1));
  const caminho = montarBusca(termo, pagina);
  const ordem = origemBoa ? [origemBoa, ...ORIGENS.filter(o => o !== origemBoa)] : ORIGENS;
  let ultimo;
  for (const o of ordem) {
    try { const r = await buscarEm(o, caminho); origemBoa = o; return { ok: true, ...r }; }
    catch (e) { ultimo = e; }
  }
  return { ok: false, erro: ultimo ? ultimo.message : 'SPA indisponível', sessao: !!(ultimo && ultimo.sessao) };
}

chrome.runtime.onMessage.addListener((m, sender, responder) => {
  // Só aceita pedidos da ponte (content script) desta própria extensão.
  if (sender.id !== chrome.runtime.id || !sender.tab) return;
  if (m && m.tipo === 'oi') { responder({ ok: true, versao: chrome.runtime.getManifest().version }); return; }
  if (m && m.tipo === 'buscar') { buscar(m.termo, m.pagina).then(responder, e => responder({ ok: false, erro: e.message })); return true; }
});
