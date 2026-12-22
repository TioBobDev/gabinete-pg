/* Pareceres do SPA.
   A busca é feita pela extensão "SPA → Gabinete PG" (pasta extensao-spa), que usa a sessão do SPA
   aberta no Chrome de quem está usando o Gabinete. A extensão só devolve o HTML da tela
   "Busca de documentos"; a leitura da lista e a escolha dos pareceres acontecem aqui. */
(function(){
'use strict';
let seq=0;
const tem=()=>document.documentElement.dataset.spaGabinete==='1';

function pedir(tipo,extra,ms){
  return new Promise((res,rej)=>{
    if(!tem()){rej(new Error('extensão não instalada'));return}
    const id='spa'+(++seq)+'-'+Date.now();
    const fim=setTimeout(()=>{removeEventListener('message',ouvir);rej(new Error('a extensão demorou demais para responder'))},ms||60000);
    function ouvir(e){
      if(e.source!==window||e.origin!==location.origin)return;
      const m=e.data;if(!m||m.de!=='spa-gabinete'||m.id!==id)return;
      clearTimeout(fim);removeEventListener('message',ouvir);
      if(m.ok)res(m);else{const er=new Error(m.erro||'falha na extensão');er.sessao=!!m.sessao;rej(er)}
    }
    addEventListener('message',ouvir);
    window.postMessage({de:'gabinete-pg',tipo,id,...extra},location.origin);
  });
}

const txt=el=>(el?el.textContent:'').replace(/ /g,' ').replace(/[ \t]+/g,' ').trim();
const linha=(s,re)=>{const m=s.match(re);return m?m[1].replace(/\s+/g,' ').trim():''};
function iso(s){const m=String(s||'').match(/(\d{2})\/(\d{2})\/(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:''}
function idDe(url){
  const m=String(url).match(/--([0-9a-f]{20,64})\//i);if(m)return 'spa-'+m[1].slice(0,40);
  let h=0;for(const c of String(url))h=(h*31+c.charCodeAt(0))|0;return 'spa-u'+(h>>>0).toString(36);
}

/* Parecer de procurador ou despacho de homologação (Subprocuradoria). O SPA quase nunca informa
   o tipo do documento, então a decisão vem do nome do arquivo e do começo do texto. */
function classificar(titulo,resumo,tipoDoc){
  const t=titulo||'',r=resumo||'';
  if(/homolog/i.test(t)||/DESPACHO\s+DE\s+HOMOLOGA/i.test(r))return 'homologacao';
  if(/t[ée]cnic/i.test(t)||/t[ée]cnic/i.test(tipoDoc||''))return null;
  if(/^parecer$/i.test((tipoDoc||'').trim()))return 'parecer';
  if(/parecer/i.test(t)&&!/of[íi]cio|encaminh|minuta|capa/i.test(t))return 'parecer';
  if(/\bPARECER\b/.test(r)&&/\bProcurador(?:a)?\b/.test(r))return 'parecer';
  return null;
}

function ler(html,origem){
  const doc=new DOMParser().parseFromString(html,'text/html');
  const abs=h=>{try{return new URL(h,origem).href}catch(_){return ''}};
  const total=(()=>{const m=txt([...doc.querySelectorAll('.card-title')].find(x=>/total de/i.test(x.textContent))).match(/total de\s*([\d.]+)/i);return m?+m[1].replace(/\./g,''):null})();
  const itens=[];
  doc.querySelectorAll('.listview__item').forEach(it=>{
    const at=it.querySelector('.listview__attrs');if(!at)return;
    const a=it.querySelector('.listview__heading a[href]');if(!a)return;
    const titulo=txt(a),pdf=abs(a.getAttribute('href'));
    const docx=(it.querySelector('a[href*="download_document_as_docx"]')||{}).href?abs(it.querySelector('a[href*="download_document_as_docx"]').getAttribute('href')):'';
    const corpo=[...it.querySelectorAll('.listview__content > div')].find(d=>!d.className);
    const resumo=corpo?corpo.textContent.replace(/ /g,' ').replace(/[ \t]+/g,' ').replace(/\n\s*/g,'\n').trim():'';
    const spans=[...at.querySelectorAll(':scope > span')];
    const campo=n=>{const s=spans.find(x=>txt(x).toLowerCase().startsWith(n));return s?txt(s).slice(n.length).trim():''};
    const pa=at.querySelector('a[href*="/procedures/"]');
    const desc=txt(pa);
    const tipoDoc=campo('tipo de documento:').replace(/^não informado\.?$/i,'');
    const tipo=classificar(titulo,resumo,tipoDoc);
    itens.push({
      id:idDe(pdf),tipo,titulo,pdf,docx,
      autor:campo('criado por:'),data:iso(campo('criado:')),tipoDoc,
      processo:((desc.split(' / ')[0]||'').trim()||linha(resumo,/Processo\s*n[ºo°.]*\s*([A-Z0-9][^\s]*)/i)).replace(/[,;.:)]+$/,''),
      spa:linha(resumo,/SPA\s*n[ºo°.]*\s*([\d-]+)/i),
      interessado:linha(resumo,/Interessad[oa]s?(?:\(s\))?\s*[:\-]?\s*([\s\S]*?)\s*\n\s*(?:Assunto|Data|Procurador|DESPACHO|PARECER|EMENTA)/i)||linha(resumo,/Interessad[oa]s?(?:\(s\))?\s*[:\-]?\s*([^\n]+)/i),
      assunto:linha(resumo,/Assuntos?(?:\(s\))?\s*[:\-]?\s*([^\n]+)/i),
      valor:linha(desc,/(R\$\s*[\d.]+,\d{2})/),
      procurador:tipo!=='parecer'?'':linha(resumo,/\n\s*(?:Sub)?Procurador(?:a)?(?:[- ]Geral)?(?![a-zà-ú])\s*(?:do Estado)?\s*[:\-]?\s*([^\n]+)/i).replace(/^(?:do|da) Estado.*$/i,''),
      processoUrl:pa?abs(pa.getAttribute('href')):'',processoDesc:desc.slice(0,600),
      resumo:resumo.slice(0,700),
    });
  });
  return {itens,total};
}

/* Percorre a busca do mais recente para o mais antigo até passar da data "desde". */
async function importar(o){
  const desde=o.desde||'',max=Math.min(40,o.maxPag||20),achados=[];let vistos=0,paginas=0,origem='';
  for(let p=1;p<=max;p++){
    if(o.cancelado&&o.cancelado())break;
    o.progresso&&o.progresso({pagina:p,vistos,achados:achados.length});
    const r=await pedir('buscar',{termo:o.termo||'',pagina:p},90000);
    origem=r.origem||origem;
    const {itens}=ler(r.html,r.origem||r.url);paginas=p;
    if(!itens.length)break;
    let antigo=false;
    for(const it of itens){vistos++;if(desde&&it.data&&it.data<desde){antigo=true;continue}if(it.tipo)achados.push(it)}
    if(antigo)break;
    await new Promise(r=>setTimeout(r,400));
  }
  const unicos=[...new Map(achados.map(x=>[x.id,x])).values()];
  return {pareceres:unicos,vistos,paginas,origem};
}

window.gpgSpa={tem,ler,classificar,importar,oi:()=>pedir('oi',{},4000)};
})();
