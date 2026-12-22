/* Resoluções e Enunciados do Colégio de Procuradores.
   Os dados vêm da planilha oficial do Google, entregue pelo servidor em /api/normas-colegio (.xlsx)
   e lida aqui no navegador com a SheetJS (/vendor/xlsx.full.min.js). */
(function(){
'use strict';
let C=null; // {hero,esc,toast,render}
const esc=s=>C.esc(s);
const PLANILHA='https://docs.google.com/spreadsheets/d/1f9EaJjjm-NVUq6hIezGkV5fkq2xt8c2-vaWgWDA2G30/edit';

/* Abas da planilha. O .xlsx corta o nome da aba em 31 letras, então a busca é pelo começo do nome. */
const TIPOS=[
 {k:'res',aba:/^resolu/i,nome:'Resoluções',longo:'Resoluções do CPPGE',sig:'Res.',ic:'📜',cor:'#0a7cc0'},
 {k:'ejaj',aba:/^enunciados.*atua/i,nome:'Enunciados de Atuação Judicial',longo:'Enunciados Jurídicos de Atuação Judicial',sig:'EJAJ',ic:'⚖️',cor:'#7b4bd6'},
 {k:'ejca',aba:/^enunciados.*conf/i,nome:'Enunciados de Conflito de Atribuição',longo:'Enunciados Jurídicos de Conflito de Atribuição',sig:'EJCA',ic:'🧭',cor:'#0f9d76'},
 {k:'ojn',aba:/^orienta/i,nome:'Orientações Jurídico-Normativas',longo:'Orientações Jurídico-Normativas',sig:'OJN',ic:'📘',cor:'#c27c0e'},
];
const SIT={vigente:['Vigente','#1d8a5a'],revogada:['Revogada','#c62828'],alterada:['Alterada','#b7791f'],pendente:['Publicação pendente','#2b6cb0'],'':['Sem situação','#7b8794']};
const N={aberto:false,de:'',carregando:false,erro:'',dados:null,em:'',aviso:'',tipo:'res',q:'',sit:'todas',und:'',dispensa:false,ordem:'rec',abertos:new Set()};

/* ---------- carregar ---------- */
let xlsxP=null;
function libX(){if(window.XLSX)return Promise.resolve(window.XLSX);if(!xlsxP)xlsxP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='/vendor/xlsx.full.min.js';s.onload=()=>window.XLSX?res(window.XLSX):rej(new Error('lib'));s.onerror=()=>{xlsxP=null;rej(new Error('Não foi possível carregar o leitor de planilhas'))};document.head.appendChild(s)});return xlsxP}
async function carregar(forcar){
  if(N.carregando)return;N.carregando=true;N.erro='';redraw();
  try{
    const [X,r]=await Promise.all([libX(),fetch('/api/normas-colegio'+(forcar?'?forcar=1':''),{credentials:'same-origin',headers:{Accept:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}})]);
    if(!r.ok){let m='A planilha não respondeu ('+r.status+').';try{const j=await r.json();if(j.message)m=j.message}catch(_){}throw new Error(m)}
    N.em=r.headers.get('X-Normas-Atualizado')||'';N.aviso=decodeURIComponent(r.headers.get('X-Normas-Aviso')||'');
    N.dados=ler(X,X.read(new Uint8Array(await r.arrayBuffer()),{type:'array'}));
    if(forcar)C.toast(N.aviso?N.aviso:'Atualizado com a planilha');
  }catch(e){console.error(e);N.erro=e.message||'Falha ao ler a planilha'}
  finally{N.carregando=false;redraw()}
}
const redraw=()=>C&&C.render();

/* ---------- interpretar a planilha ---------- */
// Junta as quebras de linha que vieram de cópia de PDF, mantendo as que abrem incisos, artigos e listas.
const juntar=s=>String(s||'').replace(/[ \t]*\n[ \t]*(?!(?:[IVXLC]+\s*[-–—.)]|Art\.|§|Par[áa]grafo|Processos? relacionados?|Obs|[a-z]\)|\d+[.)]\s))/g,' ').replace(/ {2,}/g,' ');
const limpo=v=>{const s=String(v??'').replace(/\r/g,'').trim();return /^\[?desconhecid[oa]\]?$/i.test(s)||s==='-'?'':s};
function data(v){const m=String(v||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(!m)return null;let a=+m[3];if(m[3].length===2)a+=a<=40?2000:1900;if(a<1980)return null;const d=new Date(a,+m[2]-1,+m[1]);return isNaN(d)?null:d}
function sit(v){const s=limpo(v).toLowerCase();if(!s)return '';if(s.startsWith('vig'))return 'vigente';if(s.startsWith('revog'))return 'revogada';if(s.startsWith('alter'))return 'alterada';if(s.includes('pend'))return 'pendente';return ''}
function ler(X,wb){
  const out={};
  for(const t of TIPOS){
    const nome=wb.SheetNames.find(n=>t.aba.test(n));const lista=[];out[t.k]=lista;if(!nome)continue;
    const ws=wb.Sheets[nome],rows=X.utils.sheet_to_json(ws,{header:1,raw:false,defval:''});
    const link=(r,c)=>{const cel=ws[X.utils.encode_cell({r,c})];return cel&&cel.l&&/^https?:\/\//i.test(cel.l.Target||'')?cel.l.Target:''};
    for(let r=1;r<rows.length;r++){const x=rows[r];const num=limpo(x[0]);if(!num)continue;let it;
      if(t.k==='res')it={num,dt:data(x[1]),dtx:limpo(x[1]),titulo:limpo(x[2]),sit:sit(x[3]),texto:juntar(limpo(x[4])),obs:limpo(x[5]),url:link(r,0)};
      else if(t.k==='ojn'){it={num,dt:data(x[1]),dtx:limpo(x[1]),titulo:'',sit:sit(x[3]),texto:juntar(limpo(x[2])),obs:limpo(x[4]),url:link(r,0)};if(!it.texto&&!it.url)continue}
      else{const tx=limpo(x[3]),m=t.k==='ejca'?tx.match(/^([^\n]{3,200}?)\s+-\s+Compet[êe]ncia:\s*([^\n]*?)\.?\s*\n([\s\S]*)$/):null;
        it={num,res:limpo(x[1]),dt:data(x[2]),dtx:limpo(x[2]),sit:sit(x[4]),und:limpo(x[5]),obs:limpo(x[6]),url:link(r,1)||link(r,0),titulo:m?m[1].trim():'',texto:juntar(m?m[3].trim():tx)};
        if(t.k==='ejaj'){it.dispensa=/dispensa/i.test(it.obs);if(it.dispensa&&/^dispensa de defesa$/i.test(it.obs))it.obs=''}
        if(!it.texto&&!it.titulo)continue}
      it.id=t.k+'-'+r;it.ano=it.dt?it.dt.getFullYear():null;
      it.rotulo=t.k==='res'?'Resolução nº '+num+(it.ano?'/CPPGE/'+it.ano:''):t.k==='ojn'?'Orientação '+num:t.sig+' nº '+num;
      it.busca=sem([it.rotulo,num,it.titulo,it.texto,it.obs,it.und,it.res&&'resolucao '+it.res].join(' '));
      lista.push(it)}
  }
  return out;
}
const sem=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const nnum=s=>{const m=String(s).match(/\d+/);return m?+m[0]:0};

/* ---------- filtros ---------- */
function filtrados(){
  const L=(N.dados&&N.dados[N.tipo])||[],q=sem(N.q).split(/\s+/).filter(Boolean);
  let r=L.filter(it=>(N.sit==='todas'||it.sit===N.sit)&&(!N.und||it.und===N.und)&&(!N.dispensa||it.dispensa)&&q.every(w=>it.busca.includes(w)));
  const cmpN=(a,b)=>nnum(a.num)-nnum(b.num)||String(a.num).localeCompare(String(b.num));
  if(N.ordem==='num')r.sort(cmpN);else if(N.ordem==='num-')r.sort((a,b)=>cmpN(b,a));
  else r.sort((a,b)=>(b.dt?b.dt.getTime():0)-(a.dt?a.dt.getTime():0)||cmpN(b,a));
  return r;
}
function marca(txt){const q=sem(N.q).split(/\s+/).filter(w=>w.length>1);let h=esc(txt);if(!q.length)return h;
  // marca ignorando acentos: mapeia posições do texto sem acento para o texto original
  const base=String(txt),norm=sem(base);if(norm.length!==base.length)return h;
  const marcas=[];for(const w of q){let i=0;while((i=norm.indexOf(w,i))>=0){marcas.push([i,i+w.length]);i+=w.length}}
  if(!marcas.length)return h;marcas.sort((a,b)=>a[0]-b[0]);let out='',p=0;for(const[a,b]of marcas){if(a<p)continue;out+=esc(base.slice(p,a))+'<mark>'+esc(base.slice(a,b))+'</mark>';p=b}return out+esc(base.slice(p))}
const rel=iso=>{if(!iso)return '';const d=new Date(iso),m=Math.round((Date.now()-d)/60000);if(m<1)return 'agora';if(m<60)return 'há '+m+' min';const h=Math.round(m/60);if(h<24)return 'há '+h+' h';return 'em '+d.toLocaleDateString('pt-BR')};
const fdt=it=>it.dt?it.dt.toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'}).replace(/\./g,''):'data não informada';

/* ---------- tela ---------- */
function cartao(it,t){
  const s=SIT[it.sit]||SIT[''],ab=N.abertos.has(it.id),longo=it.texto.length>420;
  return `<article class="nrc" style="--c:${s[1]}">
   <header><span class="nrn" style="--t:${t.cor}">${esc(it.num)}</span><div class="nrh"><b>${marca(it.rotulo)}</b><span>${esc(fdt(it))}${it.res?` · Resolução ${esc(it.res)}/CPPGE`:''}</span></div><span class="nrs">${esc(s[0])}</span></header>
   ${it.titulo?`<h4>${marca(it.titulo)}</h4>`:''}
   ${it.texto?`<div class="nrt${longo&&!ab?' cl':''}">${marca(it.texto)}</div>${longo?`<button class="nrmais" data-nrm="mais" data-id="${it.id}">${ab?'Mostrar menos':'Ler tudo'}</button>`:''}`:'<div class="nrt vz">Texto ainda não cadastrado na planilha.</div>'}
   ${it.und||it.dispensa?`<div class="nrtags">${it.und?`<span class="nrtag">🏢 ${marca(it.und)}</span>`:''}${it.dispensa?'<span class="nrtag dp">✋ Dispensa de defesa</span>':''}</div>`:''}
   ${it.obs?`<p class="nrobs">📝 ${marca(it.obs)}</p>`:''}
   <footer>${it.url?`<a class="b sm" href="${esc(it.url)}" target="_blank" rel="noopener">📄 Abrir íntegra</a>`:''}<button class="b sm" data-nrm="copiar" data-id="${it.id}">📋 Copiar</button></footer></article>`;
}
function lista(){
  const t=TIPOS.find(x=>x.k===N.tipo),r=filtrados();
  if(!r.length)return `<div class="nrvazio"><span>🔎</span><b>Nada encontrado</b><p>Tente outra palavra ou limpe os filtros.</p>${N.q||N.sit!=='todas'||N.und||N.dispensa?'<button class="b sm" data-nrm="limpar">Limpar filtros</button>':''}</div>`;
  let h=`<p class="nrqt">${r.length} ${r.length===1?'resultado':'resultados'}</p>`;
  if(N.ordem==='rec'&&t.k==='res'){let ano;for(const it of r){const a=it.ano||'Sem data';if(a!==ano){if(ano!==undefined)h+='</div>';h+=`<h3 class="nrano"><span>${a}</span></h3><div class="nrl">`;ano=a}h+=cartao(it,t)}h+='</div>'}
  else h+=`<div class="nrl">${r.map(it=>cartao(it,t)).join('')}</div>`;
  return h;
}
function view(){
  if(!N.dados&&!N.carregando&&!N.erro)setTimeout(()=>carregar(false),0);
  const ativo=document.activeElement&&document.activeElement.id==='nrmq',pos=ativo?document.activeElement.selectionStart:0;
  if(ativo)requestAnimationFrame(()=>{const i=document.getElementById('nrmq');if(i&&document.activeElement!==i){i.focus();try{i.setSelectionRange(pos,pos)}catch(_){}}});
  const body=`<p style="margin:12px 0 0;color:#cfe0ef;max-width:780px">Resoluções do Colégio de Procuradores e Enunciados Jurídicos da PGE-MT, lidos direto da planilha oficial.${N.em?` Atualizado ${esc(rel(N.em))}.`:''}</p><div class="acts"><button class="obtn" data-nrm="voltar">← ${N.de==='sub'?'Voltar ao painel da Sub':'Reuniões do Colégio'}</button><button class="wbtn" data-nrm="atualizar"${N.carregando?' disabled':''}>${N.carregando?'Atualizando…':'↻ Atualizar'}</button><a class="obtn" href="${PLANILHA}" target="_blank" rel="noopener" style="text-decoration:none">Abrir planilha ↗</a></div>`;
  let h=C.hero('Colégio de Procuradores','Resoluções e Enunciados',{body});
  if(N.erro&&!N.dados)return h+`<div class="nrvazio"><span>⚠️</span><b>Não foi possível ler a planilha</b><p>${esc(N.erro)}</p><button class="b sm" data-nrm="atualizar">Tentar de novo</button></div>`;
  if(!N.dados)return h+`<div class="nrstats">${TIPOS.map(()=>'<div class="nrst sk"></div>').join('')}</div><div class="nrl">${'<div class="nrc sk"></div>'.repeat(4)}</div>`;
  if(N.aviso)h+=`<p class="nraviso">⚠️ ${esc(N.aviso)} Mostrando a última cópia salva.</p>`;
  h+=`<div class="nrstats" role="tablist">${TIPOS.map(t=>{const L=N.dados[t.k]||[],v=L.filter(x=>x.sit==='vigente').length;return `<button role="tab" class="nrst" data-nrm="tipo" data-k="${t.k}" aria-selected="${N.tipo===t.k}" style="--t:${t.cor}"><span class="ic">${t.ic}</span><b>${L.length}</b><span class="nm">${esc(t.nome)}</span><small>${v} vigente${v===1?'':'s'}</small></button>`}).join('')}</div>`;
  const L=N.dados[N.tipo]||[],unds=[...new Set(L.map(x=>x.und).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'));
  const sits=['todas',...Object.keys(SIT).filter(k=>k&&L.some(x=>x.sit===k))];
  h+=`<div class="nrbar"><label class="nrq"><span aria-hidden="true">🔎</span><input id="nrmq" type="search" placeholder="Buscar por número, tema ou palavra do texto" value="${esc(N.q)}" autocomplete="off"></label>
   <div class="nrchips" role="group" aria-label="Situação">${sits.map(k=>`<button class="nrchip" data-nrm="sit" data-k="${k}" aria-pressed="${N.sit===k}">${k==='todas'?'Todas':esc(SIT[k][0])}</button>`).join('')}${N.tipo==='ejaj'?`<button class="nrchip" data-nrm="dispensa" aria-pressed="${N.dispensa}">✋ Dispensa de defesa</button>`:''}</div>
   <div class="nrsel">${unds.length?`<select id="nrmund" aria-label="Unidade"><option value="">Todas as unidades</option>${unds.map(u=>`<option${N.und===u?' selected':''}>${esc(u)}</option>`).join('')}</select>`:''}<select id="nrmord" aria-label="Ordem"><option value="rec"${N.ordem==='rec'?' selected':''}>Mais recentes</option><option value="num"${N.ordem==='num'?' selected':''}>Número crescente</option><option value="num-"${N.ordem==='num-'?' selected':''}>Número decrescente</option></select></div></div>`;
  h+=`<div id="nrmlist">${lista()}</div>`;
  return h;
}
function relista(){const l=document.getElementById('nrmlist');if(l)l.innerHTML=lista()}

/* ---------- eventos ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-nrm]');if(!b)return;const a=b.dataset.nrm;
  if(a==='abrir'){N.aberto=true;N.de='';redraw();scrollTo(0,0);return}
  // aberto a partir de outra tela (ex.: painel da Sub): o voltar retorna para ela
  if(a==='abrirde'){N.aberto=true;N.de=b.dataset.de||'';C.go('colegio');return}
  if(a==='voltar'){N.aberto=false;const de=N.de;N.de='';if(de)C.go(de);else{redraw();scrollTo(0,0)}return}
  if(a==='atualizar'){carregar(true);return}
  if(a==='tipo'){if(N.tipo!==b.dataset.k){N.tipo=b.dataset.k;N.und='';N.sit='todas';N.dispensa=false}redraw();return}
  if(a==='sit'){N.sit=b.dataset.k;redraw();return}
  if(a==='dispensa'){N.dispensa=!N.dispensa;redraw();return}
  if(a==='limpar'){N.q='';N.sit='todas';N.und='';N.dispensa=false;redraw();return}
  if(a==='mais'){const id=b.dataset.id;N.abertos.has(id)?N.abertos.delete(id):N.abertos.add(id);relista();return}
  if(a==='copiar'){const it=((N.dados&&N.dados[N.tipo])||[]).find(x=>x.id===b.dataset.id);if(!it)return;
    const t=[it.rotulo+(it.dt?' ('+it.dt.toLocaleDateString('pt-BR')+')':'')+(it.res?' — Resolução '+it.res+'/CPPGE':''),it.titulo,it.texto,it.und?'Unidade: '+it.und:'',it.url].filter(Boolean).join('\n');
    try{await navigator.clipboard.writeText(t)}catch(_){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()}C.toast('Copiado');return}
});
document.addEventListener('input',e=>{if(e.target.id==='nrmq'){N.q=e.target.value;relista()}});
document.addEventListener('change',e=>{if(e.target.id==='nrmund'){N.und=e.target.value;redraw()}else if(e.target.id==='nrmord'){N.ordem=e.target.value;redraw()}});

window.gpgNormas={init(ctx){C=ctx},view,aberto:()=>N.aberto};
})();
