
{
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=String(s||'').split('-').map(Number);return new Date(a||2000,(b||1)-1,c||1)};
const hoje=()=>ds(new Date());
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const DS=['dom','seg','ter','qua','qui','sex','sáb'];
const DL=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const fmt=s=>{if(!s)return'';const d=pd(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const longD=d=>DL[d.getDay()]+', '+d.getDate()+' de '+MES[d.getMonth()]+' de '+d.getFullYear();
const mins=t=>{const[h,m]=String(t||'0:0').split(':').map(Number);return (h||0)*60+(m||0)};
const STAT=[['afazer','Gabinete PGE','#8a97a6'],['andamento','SUB · Em andamento','#0a7cc0'],['bloqueado','SUB · Bloqueada','#d0453a'],['revisao','SUB · Finalizado','#7c4dce'],['concluido','Retorno PGE · concluída','#1d8a5a']];
const COLS=[['afazer','Gabinete PGE','#8a97a6',['afazer'],'Meta definida, aguardando início'],['andamento','SUB · Em andamento','#0a7cc0',['andamento','bloqueado'],'Em execução pela unidade'],['revisao','SUB · Finalizado','#7c4dce',['revisao'],'Aguarda validação do gabinete'],['concluido','Retorno PGE','#1d8a5a',['concluido'],'Validada e concluída']];
const QUEM={gabinete:'decisão do gabinete',unidade:'providência da própria unidade',externo:'órgão ou sistema externo'};
const SIT={pautado:'Pautado',julgado:'Julgado / decidido',vista:'Pedido de vista',adiado:'Adiado',retirado:'Retirado de pauta'};
const RST={agendada:'Agendada',realizada:'Realizada',cancelada:'Cancelada'};
function lastThu(y,m){const d=new Date(y,m+1,0);while(d.getDay()!==4)d.setDate(d.getDate()-1);return d}
function sessoes(){const map=new Map(),t=new Date();
  for(let k=-3;k<=6;k++){const d=lastThu(t.getFullYear(),t.getMonth()+k),id='ord-'+d.getFullYear()+'-'+pad(d.getMonth()+1);map.set(id,{id,tipo:'ordinaria',data:ds(d),hora:'',local:'',status:'agendada',virt:true})}
  for(const r of S.r)if(r.data)map.set(r.id,{...r,virt:false});
  return[...map.values()].sort((a,b)=>String(a.data).localeCompare(String(b.data)))}
const itensDe=id=>S.pt.filter(x=>x.reuniao===id).sort((a,b)=>(a.ordem||0)-(b.ordem||0)||String(a.criado).localeCompare(String(b.criado)));
const proxSes=()=>sessoes().find(x=>x.data>=hoje()&&x.status!=='cancelada');
const sesNome=x=>{const d=pd(x.data);return(x.tipo==='extraordinaria'?'Reunião extraordinária':'Reunião ordinária de '+MES[d.getMonth()]+'/'+d.getFullYear())};
const PGN='Procurador-Geral';
const isPG=r=>/procurador[- ]geral/i.test(String(r||''));
const MED={ind:'Indicador numérico',mar:'Marcos (entregas intermediárias)',est:'Percentual estimado'};
const SN=Object.fromEntries(STAT.map(s=>[s[0],s]));
const PRI={alta:'Alta',media:'Média',baixa:'Baixa'};
const CAT={reuniao:['Reunião','#0a7cc0'],audiencia:['Audiência','#d0453a'],despacho:['Despacho','#1d8a5a'],institucional:['Evento institucional','#7c4dce'],viagem:['Viagem','#d98a00'],pessoal:['Pessoal','#5b6b7b'],google:['Google Agenda','#1a73e8']};
const CORES=['#0a7cc0','#7c4dce','#1d8a5a','#d98a00','#d0453a','#0f9aa8','#c2417d','#5b6b7b'];
const S={u:[],o:[],a:[],e:[],got:{},view:'painel',f:'',ff:'',cm:innerWidth<700?'mes':'mes',cd:new Date(),sel:hoje(),db:null,usr:null,me:null,names:{},asked:new Set(),st:'Sincronizando…',seen:'',gab:true,r:[],pt:[],rs:'',ge:[],inf:[],det:[],rq:[],oa:[],mb:[],mu:'',prev:false,us:[]};
const U=id=>S.u.find(x=>x.id===id)||{id:'',nome:'Sem unidade',sigla:'—',cor:'#8a97a6'};
const late=o=>o.prazo&&o.prazo<hoje()&&o.status!=='concluido';
const ativos=l=>l.filter(o=>o.status!=='concluido');
const DAY=864e5;
const dias=o=>Math.round((pd(o.prazo)-pd(hoje()))/DAY);
function esp(o){if(!o.prazo)return null;const c=o.criado?new Date(o.criado):new Date(),a=new Date(c.getFullYear(),c.getMonth(),c.getDate()),f=pd(o.prazo),t=pd(hoje());if(f<=a)return 100;return Math.max(0,Math.min(100,Math.round((t-a)/(f-a)*100)))}
const mrc=o=>Array.isArray(o.marcos)?o.marcos:(o.checklist||[]).map(c=>({t:c.t,ok:!!c.ok,prazo:''}));
const fN=n=>Number(n||0).toLocaleString('pt-BR');
const num=v=>{v=String(v??'').trim().replace(',','.');return v===''||isNaN(+v)?null:+v};
function medOf(o){if(o.med)return o.med;if(o.ind&&o.ind.alvo!=null)return'ind';if(mrc(o).length)return'mar';return'est'}
function prog(o){
  if(o.status==='concluido')return{p:100,txt:'entrega validada',f:'ok'};
  const m=medOf(o),i=o.ind||{};
  if(m==='ind'&&i.alvo!=null&&+i.alvo!==+(i.ini||0)){const p=Math.round(Math.max(0,Math.min(1,((i.atual==null?+(i.ini||0):+i.atual)-(+i.ini||0))/(+i.alvo-(+i.ini||0))))*100);return{p,txt:fN(i.atual??i.ini)+(i.un?' '+i.un:'')+' (meta: '+fN(i.alvo)+')',f:'ind'}}
  const ms=mrc(o);if(m==='mar'&&ms.length){const d=ms.filter(x=>x.ok).length;return{p:Math.round(d/ms.length*100),txt:d+' de '+ms.length+' marcos cumpridos',f:'mar'}}
  return{p:+o.progresso||0,txt:'percentual estimado pela unidade',f:'est'};
}
function lastUpd(o){let m=String(o.criado||'');for(const a of S.a)if(a.obj===o.id&&a.tipo!=='cobranca'&&String(a.em||'')>m)m=String(a.em);return m}
const lastCob=o=>S.a.filter(a=>a.obj===o.id&&a.tipo==='cobranca').map(a=>String(a.em)).sort().pop()||'';
const fmtL=s=>s?fmt(s)+'/'+pd(s).getFullYear():'';
const utag=id=>{const u=U(id);return `<span class="tag" title="${esc(u.nome)}"><i class="dot" style="--c:${esc(u.cor)}"></i>${esc(u.sigla||u.nome)}</span>`};
const semAt=o=>{const m=lastUpd(o);if(!m)return null;return Math.max(0,Math.floor((Date.now()-new Date(m))/DAY))};
const atTxt=n=>n==null?'':n===0?'Atualizada hoje':'Atualizada há '+n+(n===1?' dia':' dias');
const URG={alta:'Alta',media:'Média',baixa:'Baixa'};
const CLS={ciencia:['Para ciência','ok'],acompanhamento:['Exige acompanhamento','warn'],decisao:['Precisa de decisão','late']};
const PREV={sim:'Sim, no prazo',risco:'Em risco',nao:'Não vai cumprir'};
const detVenc=d=>d.status!=='cumprida'&&d.prazo&&d.prazo<hoje();
const diasDe=iso=>iso?Math.max(0,Math.floor((Date.now()-new Date(iso))/DAY)):null;
function ultReg(uid){let m='';for(const i of S.inf)if(i.unidade===uid&&String(i.criado||'')>m)m=String(i.criado);const ids=new Set(S.o.filter(o=>o.unidade===uid).map(o=>o.id));for(const a of S.a)if(ids.has(a.obj)&&a.tipo!=='cobranca'&&a.autor!==undefined&&String(a.em||'')>m)m=String(a.em);return m}
const ultTxt=uid=>{const d=diasDe(ultReg(uid));return d==null?'<span class="rt late">Sem registros</span>':`<span class="rt ${d>14?'late':d>7?'warn':''}">Último registro ${d===0?'hoje':'há '+d+(d===1?' dia':' dias')}</span>`};
const urgO=i=>({alta:0,media:1,baixa:2}[i.urgencia]??1);
const ordP=(a,b)=>(b.prioritaria?1:0)-(a.prioritaria?1:0);
function ritmo(o){
  if(o.status==='concluido')return['ok','Concluída','#1d8a5a',0];
  if(o.status==='revisao')return['val','Aguarda validação','#7c4dce',2];
  if(late(o))return['late','Vencida','#d0453a',3];
  if(o.status==='bloqueado')return['late','Bloqueada','#d0453a',3];
  if(o.previsao==='nao')return['late','Não vai cumprir o prazo','#d0453a',3];
  const e=esp(o),p=prog(o).p;
  if(o.previsao==='risco'&&!(e!=null&&p<e-25))return['warn','Prazo em risco','#d98a00',2];
  if(e==null||p>=e-10)return['ok','No ritmo','#1d8a5a',1];
  if(p>=e-25)return['warn','Atenção','#d98a00',2];
  return['late','Abaixo do ritmo','#d0453a',3];
}
const quando=o=>{if(!o.prazo)return'Sem prazo';if(o.status==='concluido')return'Concluída';const d=dias(o);return d<0?'Venceu há '+(-d)+(d===-1?' dia':' dias'):d===0?'Vence hoje':d===1?'Vence amanhã':'Vence em '+d+' dias'};
function mrow(o,su){const r=ritmo(o),e=esp(o),pg=prog(o),p=pg.p,sa=semAt(o),nx=o.prox&&o.prox.t,tick=e!=null&&!['concluido','revisao'].includes(o.status);
  const qa=podeArq(o);
  return `<div class="mrw">${qa?`<button class="b sm qa" data-arq="${esc(o.id)}" title="Concluir e arquivar">🗄️ Arquivar</button>`:''}<button class="mr${qa?' hasqa':''}" data-obj="${esc(o.id)}"><span class="mt">${o.prioritaria?'<span class="star" title="Meta prioritária">★</span> ':''}${su?utag(o.unidade)+' ':''}${esc(o.titulo)}</span><span class="mb"><span class="bar"><i style="width:${p}%;background:${r[2]}"></i>${tick?`<em style="left:${e}%" title="Ritmo esperado hoje (estimativa): ${e}%"></em>`:''}</span><b>${p}%</b></span><span class="mm"><span class="rt ${r[0]}">${r[1]}</span><span>${esc(pg.txt)}</span><span>${esc(quando(o))}${o.prazo?' ('+fmt(o.prazo)+')':''}</span>${sa!=null&&o.status!=='concluido'?`<span class="${sa>7?'late':''}">${atTxt(sa)}</span>`:''}</span>${o.status==='bloqueado'&&o.bloq&&o.bloq.motivo?`<span class="nx late">🚧 ${esc(o.bloq.motivo)} — depende de ${esc(QUEM[o.bloq.quem]||'—')}</span>`:''}${nx&&o.status!=='concluido'?`<span class="nx">➜ Próximo passo: ${esc(nx)}${o.prox.data?' · até '+fmt(o.prox.data):''}</span>`:''}</button></div>`}
function avisos(){
  const mine=x=>S.gab||!S.mu||x.unidade===S.mu,OO=S.o.filter(mine),II=S.inf.filter(mine),DD=S.det.filter(mine);
  const L=[];
  for(const o of OO){if(o.status==='concluido')continue;const u=U(o.unidade),s=o.titulo+' · '+(u.sigla||u.nome);
    if(o.status==='revisao'){L.push({n:S.gab?3:1,ic:'✅',t:S.gab?'Entrega aguarda sua validação':'Entrega enviada ao gabinete',s,obj:o.id});continue}
    if(o.prazo){const d=dias(o);
      if(d<0)L.push({n:3,ic:'⛔',t:'Meta vencida há '+(-d)+(d===-1?' dia':' dias'),s,obj:o.id});
      else if(d<=3)L.push({n:2,ic:'⏰',t:d===0?'Meta vence hoje':d===1?'Meta vence amanhã':'Meta vence em '+d+' dias',s,obj:o.id});
      else if(d<=7)L.push({n:1,ic:'📌',t:'Prazo nos próximos 7 dias ('+fmt(o.prazo)+')',s,obj:o.id});}
    if(o.status==='bloqueado')L.push({n:3,ic:'🚧',t:o.bloq&&o.bloq.quem==='gabinete'?'Bloqueio aguarda decisão do gabinete':'Meta bloqueada',s:s+(o.bloq&&o.bloq.motivo?' — '+o.bloq.motivo:''),obj:o.id});
    else if(!late(o)&&ritmo(o)[0]==='late')L.push({n:2,ic:'📉',t:'Meta abaixo do ritmo esperado',s,obj:o.id});
    const sa=semAt(o);if(sa!=null&&sa>7)L.push({n:2,ic:'🕒',t:'Sem atualização há '+sa+' dias',s,obj:o.id});
  }
  for(const i of II){const u=U(i.unidade),s=i.titulo+' · '+(u.sigla||u.nome);
    if(i.tipo==='decisao'&&i.status!=='decidido'&&S.gab)L.push({n:3,ic:'⚖️',t:'Solicitação de decisão'+(i.prazo?' até '+fmt(i.prazo):''),s,inf:i.id,em:i.criado,novo:String(i.criado)>S.seen});
    else if(i.tipo==='acontecimento'&&i.status!=='arquivado'&&String(i.criado)>S.seen&&!(S.me&&i.autor===S.me))L.push({n:i.classe==='decisao'?3:i.classe==='acompanhamento'?2:1,ic:'📰',t:'Acontecimento: '+CLS[i.classe||'ciencia'][0],s,inf:i.id,em:i.criado,novo:true});
    else if(i.tipo==='decisao'&&i.status==='decidido'&&!S.gab&&String(i.decididoEm||'')>S.seen)L.push({n:2,ic:'✅',t:'O gabinete decidiu sua solicitação',s,inf:i.id,em:i.decididoEm,novo:true})}
  for(const d of DD){if(d.status==='cumprida')continue;const u=U(d.unidade),s=d.texto.slice(0,90)+' · '+(u.sigla||u.nome);
    if(detVenc(d))L.push({n:3,ic:'📌',t:'Determinação vencida em '+fmt(d.prazo),s,det:d.id});
    else if(String(d.criado)>S.seen&&!(S.me&&d.autor===S.me))L.push({n:2,ic:'📌',t:'Nova determinação do gabinete'+(d.prazo?' · prazo '+fmt(d.prazo):''),s,det:d.id,novo:true})}
  for(const q of S.rq||[]){const u=U(q.unidade),s=String(q.assunto||'').slice(0,90)+' · '+(u.sigla||u.nome);
    if(S.gab&&q.status==='pendente')L.push({n:3,ic:'🤝',t:'Pedido de reunião para '+fmt(q.data)+' às '+q.hora,s,rq:q.id,em:q.criado,novo:String(q.criado)>S.seen});
    else if(!S.gab&&q.status==='aguardando_sub')L.push({n:3,ic:'🤝',t:'O Procurador-Geral propôs '+fmt(q.data)+' às '+q.hora,s,rq:q.id,em:q.respondidoEm,novo:true});
    else if(!S.gab&&['confirmada','recusada'].includes(q.status)&&String(q.respondidoEm||'')>S.seen)L.push({n:2,ic:'🤝',t:q.status==='confirmada'?'Reunião com o PGE confirmada: '+fmt(q.data)+' às '+q.hora:'O PGE não confirmou a reunião',s,rq:q.id,em:q.respondidoEm,novo:true});
    else if(S.gab&&['confirmada','recusada_sub'].includes(q.status)&&q.dataPedida&&(q.data!==q.dataPedida||q.hora!==q.horaPedida)&&String(q.respondidoEm||'')>S.seen)L.push({n:2,ic:'🤝',t:q.status==='confirmada'?'A Sub aceitou o novo horário: '+fmt(q.data)+' às '+q.hora:'A Sub não aceitou o novo horário',s,rq:q.id,em:q.respondidoEm,novo:true})}
  const px=proxSes();if(px){const d=Math.round((pd(px.data)-pd(hoje()))/DAY);if(d<=7){const it=itensDe(px.id).filter(x=>x.situacao!=='retirado'),sr=it.filter(x=>!x.relator).length;
    L.push({n:d<=2||sr?2:1,ic:'🏛️',t:'Reunião do Colégio '+(d===0?'hoje':d===1?'amanhã':'em '+d+' dias')+' ('+fmt(px.data)+')',s:it.length+' processo(s) em pauta'+(sr?' · '+sr+' sem relator':''),ses:px.id})}}
  for(const a of S.a){if(!a.em||(S.me&&a.autor===S.me)||String(a.em)<=S.seen)continue;const o=S.o.find(x=>x.id===a.obj);if(!o)continue;
    L.push({n:1,ic:'💬',t:'Novo andamento',s:o.titulo+' — '+String(a.texto).slice(0,80),obj:o.id,novo:true,em:a.em})}
  return L.sort((a,b)=>b.n-a.n||String(b.em||'').localeCompare(String(a.em||'')));
}
const urg=()=>avisos().filter(x=>x.n>=2||x.novo).length;
const sortU=()=>[...S.u].sort((a,b)=>(a.ordem??99)-(b.ordem??99)||String(a.nome).localeCompare(b.nome));
const nm=id=>id?(S.names[id]||'Usuário'):'—';
let toastT;
const toast=(m,lab,fn)=>{const t=$('#toast');t.textContent=m;if(lab&&fn){const b=document.createElement('button');b.textContent=lab;b.className='tb';b.onclick=()=>{t.classList.remove('on');fn()};t.append(' ',b)}t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),lab?7000:2800)};
const podeArq=o=>S.gab&&!o.arquivada&&(o.status==='concluido'||o.status==='revisao'||prog(o).p>=100);
async function arqRapido(id){const o=findO(id);if(!o)return;const now=new Date().toISOString(),ant={...o};delete ant.id;
  const d={...o,status:'concluido',progresso:100,validadoEm:o.validadoEm||now,arquivada:true,arquivadaEm:now,bloq:null,atualizado:now};delete d.id;
  if(!await put('objetivos',id,d))return;await logA(id,o.status==='concluido'?'🗄️ Meta arquivada pelo gabinete.':'✅ Meta concluída e arquivada pelo gabinete.',d);
  toast('Meta concluída e arquivada','Desfazer',async()=>{if(await put('objetivos',id,ant)){await logA(id,'↩️ Arquivamento desfeito pelo gabinete.',ant);toast('Arquivamento desfeito')}})}

async function put(col,id,data){
  if(!S.db){toast('Banco de dados indisponível nesta visualização');return false}
  try{await S.db.doc(col+'/'+id).set(data);return true}
  catch(e){toast(e&&e.message?e.message:'Erro ao salvar');return false}
}
async function del(col,id){
  if(!S.db)return false;
  try{await S.db.doc(col+'/'+id).delete();return true}catch(e){toast(e&&e.message?e.message:'Erro ao excluir');return false}
}

/* ---------- PAINEL ---------- */
function hero(eye,title,extra){
  return `<section class="hero"><div class="top"><div><div class="eye">${esc(eye)}</div><h1>${esc(title)}</h1></div>${extra.pills||''}<div class="hbs">${S.gab?'<button class="obtn" data-go="usuarios">👥 Usuários e acessos</button>':''}${S.sess?'<button class="obtn" data-act="sair" title="Sair">🚪 Sair</button>':''}</div></div>${extra.body||''}</section>`;
}
function painel(){
  const t=hoje(),now=new Date(),at=ativos(S.o),atr=S.o.filter(late),blq=S.o.filter(o=>o.status==='bloqueado');
  const conc=S.o.length?Math.round(S.o.filter(o=>o.status==='concluido').length/S.o.length*100):0;
  const pills=`<div class="pills"><span class="pill"><i class="dot" style="--c:${S.db?'#2ecc71':'#f5b301'}"></i>${esc(S.st)}</span><span class="pill"><i class="dot" style="--c:#4fc3f7"></i>Perfil: ${S.gab?'Gabinete':'Subprocuradoria'}</span><span class="pill"><i class="dot" style="--c:#b39ddb"></i>${S.e.filter(e=>e.data===t).length} compromissos hoje</span>${(()=>{const px=proxSes();return px?`<button class="pill" data-ses="${esc(px.id)}" style="cursor:pointer"><i class="dot" style="--c:#ffd166"></i>Colégio ${fmt(px.data)} · ${itensDe(px.id).filter(x=>x.situacao!=='retirado').length} em pauta</button>`:''})()}</div>`;
  const nval=S.o.filter(o=>o.status==='revisao').length;
  const body=`<div class="acts">${S.gab?'<button class="wbtn y" data-act="novoobj">＋ Nova meta</button>':''}<button class="wbtn" data-act="novoev" data-d="${t}">＋ Compromisso</button><button class="obtn" data-go="quadro">Abrir quadro</button></div><hr><div class="since"><span class="eye">Situação geral</span><span class="chip"><i class="dot" style="--c:#0a7cc0"></i><b>${at.length}</b> metas ativas</span><span class="chip"><i class="dot" style="--c:#d0453a"></i><b>${atr.length}</b> vencidas</span><span class="chip"><i class="dot" style="--c:#f5b301"></i><b>${blq.length}</b> bloqueadas</span><span class="chip"><i class="dot" style="--c:#7c4dce"></i><b>${nval}</b> aguardam validação</span><span class="chip"><i class="dot" style="--c:#1d8a5a"></i><b>${S.o.length-at.length} de ${S.o.length}</b> metas concluídas</span></div>`;
  let h=hero(longD(now),'Painel do Procurador-Geral',{pills,body});
  const us=sortU();
  const ab=ativos(S.o),val=ab.filter(o=>o.status==='revisao');
  const sols=S.inf.filter(i=>i.tipo==='decisao'&&i.status!=='decidido').sort((a,b)=>urgO(a)-urgO(b)||String(a.prazo||'9').localeCompare(String(b.prazo||'9')));
  const bloqG=ab.filter(o=>o.status==='bloqueado'&&o.bloq&&o.bloq.quem==='gabinete');
  const head=o=>`<button class="lk0" data-obj="${esc(o.id)}">${utag(o.unidade)}<span class="t">${o.prioritaria?'<span class="star">★</span> ':''}${esc(o.titulo)}</span></button>`;
  const di=(c,inner)=>`<div class="di" style="--c:${esc(U(c).cor)}">${inner}</div>`;
  const rqP=(S.rq||[]).filter(q=>q.status==='pendente').sort((a,b)=>String(a.data+a.hora).localeCompare(String(b.data+b.hora)));
  const decI=[...rqP.map(q=>di(q.unidade,`<button class="lk0" data-rq="${esc(q.id)}">${utag(q.unidade)}<span class="t">${esc(String(q.assunto||'').slice(0,140))}</span></button><span class="w"><span class="rt warn">🤝 Pedido de reunião</span><span class="rt">${fmtL(q.data)} às ${esc(q.hora)}</span></span><div class="da"><button class="b p sm" data-rq="${esc(q.id)}">Responder</button></div>`)),...sols.map(i=>di(i.unidade,`<button class="lk0" data-inf="${esc(i.id)}">${utag(i.unidade)}<span class="t">${esc(i.titulo)}</span></button><span class="w"><span class="rt late">Solicitação de decisão</span>${i.prazo?`<span class="rt ${i.prazo<t?'late':'warn'}">Decidir até ${fmt(i.prazo)}</span>`:''}<span class="rt">Urgência ${esc((URG[i.urgencia]||'Média').toLowerCase())}</span></span>${i.pedido?`<span class="nx"><b>Pedido:</b> ${esc(i.pedido)}</span>`:''}${i.consequencia?`<span class="nx late">Se não decidir: ${esc(i.consequencia)}</span>`:''}<div class="da"><button class="b p sm" data-inf="${esc(i.id)}">${S.gab?'Decidir':'Abrir'}</button></div>`)),
    ...val.map(o=>di(o.unidade,`${head(o)}<span class="w"><span class="rt val">Entrega a validar</span></span><span class="nx">${esc(prog(o).txt)} · prazo ${fmt(o.prazo)}</span>${S.gab?`<div class="da"><button class="b p sm" data-val="${esc(o.id)}">Validar</button><button class="b sm" data-obj="${esc(o.id)}">Devolver…</button></div>`:''}`)),
    ...bloqG.map(o=>di(o.unidade,`${head(o)}<span class="w"><span class="rt late">Bloqueio depende do gabinete</span></span>${o.bloq.motivo?`<span class="nx">${esc(o.bloq.motivo)}</span>`:''}${S.gab?`<div class="da"><button class="b p sm" data-dec="${esc(o.id)}">Registrar decisão</button></div>`:''}`))];
  const acs=S.inf.filter(i=>i.tipo==='acontecimento'&&i.status!=='arquivado'&&(String(i.criado)>S.seen||diasDe(i.criado)<=14)).sort((a,b)=>String(b.criado).localeCompare(String(a.criado)));
  const att=[];
  for(const o of ab){if(o.status==='revisao'||bloqG.includes(o))continue;const r=ritmo(o);
    if(late(o))att.push([3,o.unidade,`${head(o)}<span class="w"><span class="rt late">Vencida em ${fmt(o.prazo)}</span></span>${S.gab?`<div class="da"><button class="b sm" data-dec="${esc(o.id)}">Registrar decisão</button></div>`:''}`]);
    else if(r[0]==='late'||r[0]==='warn')att.push([r[3],o.unidade,`${head(o)}<span class="w"><span class="rt ${r[0]}">${r[1]}</span><span class="rt">${esc(prog(o).txt)}</span></span>`]);
    else if((semAt(o)??0)>7){const lc=lastCob(o);att.push([1,o.unidade,`${head(o)}<span class="w"><span class="rt warn">Sem atualização há ${semAt(o)} dias</span>${lc?`<span class="rt">Cobrada em ${fmt(ds(new Date(lc)))}</span>`:''}</span>${S.gab?`<div class="da"><button class="b sm" data-cob="${esc(o.id)}">Cobrar (copiar texto)</button></div>`:''}`])}}
  for(const d of S.det.filter(detVenc))att.push([3,d.unidade,`<button class="lk0" data-det="${esc(d.id)}">${utag(d.unidade)}<span class="t">${esc(d.texto)}</span></button><span class="w"><span class="rt late">Determinação vencida em ${fmt(d.prazo)}</span>${d.responsavel?`<span class="rt">${esc(d.responsavel)}</span>`:''}</span>`]);
  for(const i of S.inf.filter(i=>i.tipo==='acontecimento'&&i.classe==='acompanhamento'&&i.status!=='arquivado'&&diasDe(i.criado)>14))att.push([2,i.unidade,`<button class="lk0" data-inf="${esc(i.id)}">${utag(i.unidade)}<span class="t">${esc(i.titulo)}</span></button><span class="w"><span class="rt warn">Em acompanhamento desde ${fmt(ds(new Date(i.criado)))}</span></span>`]);
  att.sort((a,b)=>b[0]-a[0]);
  h+=`<article class="card" style="margin-bottom:22px"><div class="ch"><h3>⚖️ Preciso decidir</h3><span class="cnt">${decI.length}</span>${S.gab?'':'<button class="ob" data-act="novoinf">📝 Novo informe</button>'}</div>${decI.length?`<div class="decg">${decI.join('')}</div>`:'<div class="nada">Nada aguardando decisão do gabinete.</div>'}</article>
  <div class="s2"><article class="card"><div class="ch"><h3>📰 Preciso saber</h3><span class="cnt">${acs.length}</span></div><div class="sec-t g" style="padding-top:10px">Acontecimentos relevantes informados pelas unidades</div>${acs.length?`<div class="dl">${acs.slice(0,10).map(i=>di(i.unidade,`<button class="lk0" data-inf="${esc(i.id)}">${utag(i.unidade)}<span class="t">${esc(i.titulo)}${String(i.criado)>S.seen?' <span class="nv">novo</span>':''}</span></button><span class="w"><span class="rt ${CLS[i.classe||'ciencia'][1]}">${CLS[i.classe||'ciencia'][0]}</span><span class="rt">${fmt(ds(new Date(i.criado)))}</span></span>${i.contexto?`<span class="nx">${esc(i.contexto.slice(0,180))}${i.contexto.length>180?'…':''}</span>`:''}`)).join('')}</div>`:'<div class="nada">Nenhum acontecimento relevante recente.</div>'}</article>
  <article class="card"><div class="ch"><h3>⚠️ Exige atenção</h3><span class="cnt">${att.length}</span></div><div class="sec-t g" style="padding-top:10px">Entregas em risco, determinações vencidas e unidades sem atualização</div>${att.length?`<div class="dl">${att.slice(0,12).map(x=>di(x[1],x[2])).join('')}</div>`:'<div class="nada">Nada exigindo atenção agora.</div>'}</article></div>`;
  h+=`<div class="legend"><span><i class="f"></i>Barra: quanto foi cumprido (indicador ou marcos)</span><span><i class="k"></i>Traço: ritmo esperado hoje (estimativa linear até o prazo)</span><span class="rt ok">No ritmo</span><span class="rt warn">Atenção</span><span class="rt late">Abaixo do ritmo / vencida</span><span class="rt val">Aguarda validação</span></div>`;
  const cm=us.filter(u=>ativos(S.o.filter(o=>o.unidade===u.id)).length),sm=us.filter(u=>!cm.includes(u));
  h+=`<div class="grid4">${us.length?(cm.length?cm.map(u=>{
    const os=S.o.filter(o=>o.unidade===u.id),a=ativos(os).sort((x,y)=>ordP(x,y)||ritmo(y)[3]-ritmo(x)[3]||String(x.prazo||'9').localeCompare(String(y.prazo||'9'))),c=os.length-a.length;
    const cnt=k=>a.filter(o=>ritmo(o)[0]===k).length;
    return `<article class="card"><div class="ch"><h3><span>${esc(u.nome)}</span><i class="dot" style="--c:${esc(u.cor)}"></i></h3><button class="ob" data-unit="${esc(u.id)}">Abrir ›</button></div>
    <div class="sumu">${ultTxt(u.id)}<span class="rt ok">${cnt('ok')} no ritmo</span><span class="rt warn">${cnt('warn')} atenção</span><span class="rt late">${cnt('late')} em risco</span>${cnt('val')?`<span class="rt val">${cnt('val')} a validar</span>`:''}</div>
    ${a.length?a.slice(0,5).map(o=>mrow(o)).join(''):'<div class="nada">Nenhuma meta ativa.</div>'}
    <div class="mais"><span>${c} concluída(s)</span>${a.length>5?`<button class="lk" data-unit="${esc(u.id)}">Ver mais ${a.length-5}</button>`:''}</div></article>`}).join(''):'<article class="card"><div class="nada">Nenhuma unidade com metas ativas.</div></article>'):`<article class="card"><div class="ch"><h3>Nenhuma unidade cadastrada</h3></div><div class="nada">Cadastre as Subprocuradorias e setores para começar.<br><br><button class="b p" data-go="unidades">Cadastrar unidades</button></div></article>`}</div>`;
  if(sm.length)h+=`<div class="semm"><span>Sem metas ativas:</span>${sm.map(u=>{const c=S.o.filter(o=>o.unidade===u.id).length;return `<button class="tag" data-unit="${esc(u.id)}" title="${esc(u.nome)}"><i class="dot" style="--c:${esc(u.cor)}"></i>${esc(u.sigla||u.nome)}${c?' · '+c+' concluída(s)':''}</button>`}).join('')}</div>`;
  // agenda de hoje
  const evs=[...S.e.filter(e=>!e.agenda&&e.data===t&&!e.diaTodo),...gTimed(t).map(e=>({...e,cat:'google',g:true}))].sort((a,b)=>mins(a.ini)-mins(b.ini));
  const H0=8,H1=20,span=(H1-H0)*60,nowM=now.getHours()*60+now.getMinutes();
  const pzHoje=S.o.filter(o=>o.prazo===t&&o.status!=='concluido');
  const allDay=S.e.filter(e=>!e.agenda&&e.data===t&&e.diaTodo);
  h+=`<section class="strip"><div class="l"><h3>📅 Agenda de hoje</h3><span>${evs.length+allDay.length} compromisso(s)</span></div><div class="tl"><div class="hrs">${Array.from({length:12},(_,i)=>`<span>${pad(H0+i)}h</span>`).join('')}</div><div class="lane">${evs.map(e=>{const s=Math.max(0,mins(e.ini)-H0*60),f=Math.min(span,Math.max(mins(e.fim)||mins(e.ini)+60,mins(e.ini)+30)-H0*60);if(f<=0||s>=span)return'';const c=(CAT[e.cat]||CAT.reuniao)[1];return `<button class="ev" ${e.g?'data-gev':'data-ev'}="${esc(e.id)}" style="left:${s/span*100}%;width:${Math.max(3,(f-s)/span*100)}%;background:${c}" title="${esc(e.titulo)}">${esc(e.ini)} ${esc(e.titulo)}</button>`}).join('')}${evs.length?'':'<div class="empty">Nenhum compromisso com horário hoje</div>'}${nowM>=H0*60&&nowM<=H1*60?`<i class="now" style="left:${(nowM-H0*60)/span*100}%"></i>`:''}</div></div>
  <div class="r">${pzHoje.length?pzHoje.map(o=>`<span><b class="late">Vence hoje:</b> ${esc(o.titulo)}</span>`).join(''):'<span>Nenhuma meta vence hoje</span>'}${allDay.map(e=>`<span>Dia todo: ${esc(e.titulo)}</span>`).join('')}<button class="lk" data-go="agenda">Abrir agenda completa</button></div></section>`;
  // linha inferior
    const ff=S.ff;const feed=S.a.filter(x=>!ff||(S.o.find(o=>o.id===x.obj)||{}).unidade===ff).sort((x,y)=>String(y.em).localeCompare(String(x.em))).slice(0,12);
  const prox=ativos(S.o).filter(o=>o.prazo).sort((a,b)=>String(a.prazo).localeCompare(String(b.prazo))).slice(0,8);
  h+=`<div class="row2">
  <article class="card"><div class="ch"><h3>💬 Últimos andamentos</h3><select id="ffsel" aria-label="Filtrar por unidade" style="background:#ffffff14;color:#fff;border:1px solid #ffffff55;border-radius:8px;padding:7px 10px;font-size:15px;max-width:55%"><option value="" style="color:#000">Todas as unidades (${S.a.length})</option>${us.map(u=>`<option value="${esc(u.id)}" ${ff===u.id?'selected':''} style="color:#000">${esc(u.sigla||u.nome)}</option>`).join('')}</select></div>
   <div class="sec-t g">Últimos andamentos informados pelas unidades</div>
   ${feed.length?`<ul class="list">${feed.map(x=>{const o=S.o.find(o=>o.id===x.obj)||{};return `<li data-obj="${esc(o.id||'')}"><span class="t">${esc(o.titulo||'Objetivo removido')}</span><span>${esc(x.texto)}</span>${x.prox?`<span class="nx">➜ ${esc(x.prox)}</span>`:''}${x.imped?`<span class="nx late">🚧 ${esc(x.imped)}</span>`:''}<span class="m"><span class="tag"><i class="dot" style="--c:${esc(U(o.unidade).cor)}"></i>${esc(U(o.unidade).sigla||U(o.unidade).nome)}</span><span>${esc(nm(x.autor))}</span><span>${x.em?esc(new Date(x.em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})):''}</span>${x.progresso!=null?`<span>${+x.progresso}%</span>`:''}</span></li>`}).join('')}</ul>`:'<div class="nada">Nenhum andamento informado ainda.</div>'}
  </article>
  <article class="card"><div class="ch"><h3>⏳ Próximos prazos das metas</h3></div>${prox.length?`<ul class="list pzl">${prox.map(o=>{const d=dias(o),r=ritmo(o);return `<li data-obj="${esc(o.id)}"><span class="cd rt ${d<0?'late':d<=3?'warn':'ok'}">${d<0?-d:d}<small>${d<0?'dias vencida':d===0?'vence hoje':d===1?'dia':'dias'}</small></span><span><span class="t">${esc(o.titulo)}</span><span class="m"><span class="tag"><i class="dot" style="--c:${esc(U(o.unidade).cor)}"></i>${esc(U(o.unidade).sigla||U(o.unidade).nome)}</span><span>Prazo ${fmt(o.prazo)}</span><span>${prog(o).p}% cumprido</span></span></span></li>`}).join('')}</ul>`:'<div class="nada">Nenhuma meta com prazo pendente.</div>'}</article>
  </div>`;
  return h;
}

/* ---------- QUADRO ---------- */
function quadro(){
  const us=sortU(),f=(!S.gab&&S.mu)?S.mu:S.f,qm=S.qm||(innerWidth<700?'lista':'quadro'),os=S.o.filter(o=>!f||o.unidade===f);
  const body=`<div class="fl"><button data-fu="" aria-pressed="${!f}">Todas</button>${us.map(u=>`<button data-fu="${esc(u.id)}" aria-pressed="${f===u.id}" title="${esc(u.nome)}"><i class="dot" style="--c:${esc(u.cor)}"></i>${esc(u.sigla||u.nome)}</button>`).join('')}</div><div class="acts">${S.gab?'<button class="wbtn y" data-act="novoobj">＋ Nova meta</button>':''}<div class="seg" style="margin-left:0"><button data-qm="lista" aria-pressed="${qm==='lista'}">Lista</button><button data-qm="quadro" aria-pressed="${qm==='quadro'}">Quadro</button></div></div>${S.gab?'':'<p style="margin:14px 0 0;color:#cfe0ef">Abra a meta e registre a atualização. Ao terminar, marque “Entregue”: o gabinete valida.</p>'}`;
  let h=hero('Metas das Subprocuradorias',f?U(f).nome:'Todas as unidades',{body});
  if(qm==='lista'){
    const sf=S.lsf||'ativas',pf=S.lpf||'';
    let l=sf==='arquivadas'?(S.oa||[]).filter(o=>!f||o.unidade===f):os.filter(o=>sf==='todas'?true:sf==='ativas'?o.status!=='concluido':o.status===sf);
    if(pf==='vencidas')l=l.filter(late);else if(pf)l=l.filter(o=>o.prazo&&o.status!=='concluido'&&dias(o)>=0&&dias(o)<=+pf);
    l.sort((a,b)=>ritmo(b)[3]-ritmo(a)[3]||String(a.prazo||'9').localeCompare(String(b.prazo||'9')));
    h+=`<div class="lbar"><select id="lsf" aria-label="Situação">${opt([['ativas','Metas ativas'],...STAT.map(x=>[x[0],x[1]]),['todas','Todas as metas'],['arquivadas','🗄️ Arquivadas']],sf)}</select><select id="lpf" aria-label="Prazo">${opt([['','Qualquer prazo'],['vencidas','Vencidas'],['7','Vencem em até 7 dias'],['30','Vencem em até 30 dias']],pf)}</select><span>${l.length} meta(s)</span></div>`;
    h+=`<article class="card">${l.length?l.map(o=>mrow(o,!f)).join(''):'<div class="nada">Nenhuma meta com esses filtros.</div>'}</article>`;
    return h;
  }
  const ord={alta:0,media:1,baixa:2};
  h+=`<div class="board" style="grid-auto-columns:minmax(260px,1fr)">${COLS.map(s=>{const l=os.filter(o=>s[3].includes(o.status||'afazer')).sort((a,b)=>(ord[a.prioridade]??1)-(ord[b.prioridade]??1)||String(a.prazo||'9').localeCompare(String(b.prazo||'9')));
    return `<section class="col" data-drop="${s[0]}"><div class="ch"><h3><i class="dot" style="--c:${s[2]}"></i>${s[1]}</h3><span class="cnt">${l.length}</span></div><div class="cards">${l.map(card).join('')}</div>${S.gab&&s[0]==='afazer'?`<button class="addc" data-act="novoobj" data-st="afazer">＋ Adicionar meta</button>`:''}${S.gab&&s[0]==='concluido'&&l.length?`<button class="addc" data-act="arqtodas" data-un="${esc(f)}">🗄️ Arquivar concluídas (${l.length})</button>`:''}${s[0]==='concluido'&&(S.oa||[]).filter(o=>!f||o.unidade===f).length?`<button class="addc" data-act="verarq" style="border-style:solid">Ver arquivadas (${(S.oa||[]).filter(o=>!f||o.unidade===f).length})</button>`:''}</section>`}).join('')}</div>`;
  return h;
}
function card(o){return `<div class="kcw">${card0(o)}${podeArq(o)?`<button class="b sm qa" data-arq="${esc(o.id)}">🗄️ Arquivar</button>`:''}</div>`}
function card0(o){
  const u=U(o.unidade),pg=prog(o),r=ritmo(o),n=S.a.filter(x=>x.obj===o.id).length,sa=semAt(o);
  return `<button class="kc" draggable="true" data-obj="${esc(o.id)}"><span class="m"><span class="tag"><i class="dot" style="--c:${esc(u.cor)}"></i>${esc(u.sigla||u.nome)}</span><span class="pri ${esc(o.prioridade||'media')}">${esc(PRI[o.prioridade]||'Média')}</span><span class="rt ${r[0]}">${r[1]}</span></span><span class="t">${esc(o.titulo)}</span><span class="p3"><span class="prog"><i style="width:${pg.p}%;background:${r[2]}"></i></span>${pg.p}%</span><span class="m"><span>${esc(pg.txt)}</span></span><span class="m">${o.prazo?`<span class="${late(o)?'late':''}">⏱ ${fmt(o.prazo)}</span>`:''}${o.resp?`<span>👤 ${esc(o.resp)}</span>`:''}${n?`<span>💬 ${n}</span>`:''}${sa!=null&&sa>7&&o.status!=='concluido'?`<span class="late">🕒 ${sa} dias sem atualizar</span>`:''}</span>${o.prox&&o.prox.t&&o.status!=='concluido'?`<span class="nx">➜ ${esc(o.prox.t)}</span>`:''}</button>`;
}

/* ---------- HISTÓRICO ---------- */
// Tempo na Sub: do início da execução (primeiro registro em andamento) até a última entrega para validação.
const NA_SUB=['andamento','bloqueado','revisao'];
function ciclo(o){
  const hs=S.a.filter(a=>a.obj===o.id&&a.em).sort((x,y)=>String(x.em).localeCompare(String(y.em)));
  const ini=(hs.find(a=>NA_SUB.includes(a.status))||{}).em||o.criado||null;
  const ent=[...hs].reverse().find(a=>a.status==='revisao');
  const fim=o.validadoEm||o.arquivadaEm||(hs.filter(a=>a.status==='concluido').pop()||{}).em||o.atualizado||null;
  const entrega=(ent&&ent.em)||fim;
  const d=(a,b)=>a&&b?Math.max(0,Math.round((new Date(b)-new Date(a))/864e5)):null;
  return{ini,entrega,fim,sub:d(ini,entrega),total:d(o.criado||ini,fim),noPrazo:o.prazo&&entrega?ds(new Date(entrega))<=o.prazo:null}}
const media=a=>{const v=a.filter(n=>n!=null);return v.length?Math.round(v.reduce((s,n)=>s+n,0)/v.length):null};
const pct=a=>{const v=a.filter(x=>x!=null);return v.length?Math.round(v.filter(Boolean).length/v.length*100):null};
const dtxt=n=>n==null?'—':n+(n===1?' dia':' dias');
const dcur=s=>s?fmtL(ds(new Date(s))):'—';
function historico(){
  const us=sortU(),f=S.gab?(S.hf||''):(S.mu||''),per=S.hp||'';
  let l=[...S.o.filter(o=>o.status==='concluido'),...(S.oa||[])].map(o=>({o,c:ciclo(o)}));
  if(per){const lim=per==='ano'?new Date().getFullYear()+'-01-01':ds(addD(new Date(),-(+per)));l=l.filter(x=>x.c.fim&&ds(new Date(x.c.fim))>=lim)}
  const lf=(f?l.filter(x=>x.o.unidade===f):l).sort((a,b)=>String(b.c.fim||'').localeCompare(String(a.c.fim||'')));
  const sel=`<div class="lbar" style="margin:14px 0 0">${S.gab?`<select id="hfsel" aria-label="Subprocuradoria"><option value="">Todas as Subprocuradorias</option>${opt(us.map(u=>[u.id,u.sigla?u.sigla+' — '+u.nome:u.nome]),f)}</select>`:''}<select id="hpsel" aria-label="Período">${opt([['','Todo o período'],['ano','Este ano'],['90','Últimos 90 dias'],['30','Últimos 30 dias']],per)}</select></div>`;
  const ms=media(lf.map(x=>x.c.sub)),mt=media(lf.map(x=>x.c.total)),pp=pct(lf.map(x=>x.c.noPrazo));
  const body=sel+`<hr><div class="since"><span class="eye">Resumo</span><span class="chip"><i class="dot" style="--c:#1d8a5a"></i><b>${lf.length}</b> meta(s) cumprida(s)</span><span class="chip"><i class="dot" style="--c:#0a7cc0"></i>Média na Sub: <b>${dtxt(ms)}</b></span><span class="chip"><i class="dot" style="--c:#7c4dce"></i>Média do pedido à conclusão: <b>${dtxt(mt)}</b></span><span class="chip"><i class="dot" style="--c:#d98a00"></i>Entregues no prazo: <b>${pp==null?'—':pp+'%'}</b></span></div>`;
  let h=hero('Histórico das metas cumpridas',f?U(f).nome:'Todas as Subprocuradorias',{body});
  if(S.gab){
    const rows=us.map(u=>{const x=l.filter(y=>y.o.unidade===u.id);return{u,n:x.length,ms:media(x.map(y=>y.c.sub)),mt:media(x.map(y=>y.c.total)),pp:pct(x.map(y=>y.c.noPrazo))}}).filter(r=>r.n).sort((a,b)=>(a.ms??1e9)-(b.ms??1e9));
    const mx=Math.max(1,...rows.map(r=>r.ms||0)),geral=media(l.map(x=>x.c.sub));
    h+=`<article class="card" style="margin-bottom:22px"><div class="ch"><h3>📊 Comparativo das Subprocuradorias</h3><span class="cnt">${rows.length}</span></div>${rows.length?`<div class="hcmp"><div class="hr hh"><span>Subprocuradoria</span><span>Média de dias na Sub</span><span>Cumpridas</span><span>Do pedido à conclusão</span><span>No prazo</span></div>${rows.map(r=>`<button class="hr${f===r.u.id?' on':''}" data-hf="${esc(r.u.id)}" title="Ver só ${esc(r.u.nome)}"><span>${utag(r.u.id)}</span><span class="hb"><i style="width:${(r.ms||0)/mx*100}%;background:${esc(r.u.cor)}"></i><b>${dtxt(r.ms)}</b></span><span>${r.n}</span><span>${dtxt(r.mt)}</span><span>${r.pp==null?'—':r.pp+'%'}</span></button>`).join('')}</div><p class="hint" style="margin:10px 18px 16px">Média geral na Sub: <b>${dtxt(geral)}</b>. Ordenado da Sub mais rápida para a mais lenta. Clique numa linha para filtrar.</p>`:'<div class="nada">Nenhuma meta cumprida no período.</div>'}</article>`}
  h+=`<article class="card"><div class="ch"><h3>✅ Metas cumpridas</h3><span class="cnt">${lf.length}</span></div>${lf.length?`<div class="htw"><table class="ht"><thead><tr><th>Meta</th>${f?'':'<th>Sub</th>'}<th>Início na Sub</th><th>Entrega da Sub</th><th>Concluída</th><th>Dias na Sub</th><th>Total</th><th>Prazo</th></tr></thead><tbody>${lf.map(({o,c})=>`<tr data-obj="${esc(o.id)}"><td class="t">${esc(o.titulo)}</td>${f?'':`<td>${utag(o.unidade)}</td>`}<td>${dcur(c.ini)}</td><td>${dcur(c.entrega)}</td><td>${dcur(c.fim)}</td><td><b>${dtxt(c.sub)}</b></td><td>${dtxt(c.total)}</td><td>${o.prazo?`<span class="rt ${c.noPrazo===false?'late':'ok'}">${fmtL(o.prazo)}${c.noPrazo===false?' · atrasou':''}</span>`:'—'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="nada">Nenhuma meta cumprida com esses filtros.</div>'}</article>`;
  h+=`<p class="hint" style="margin:12px 4px">“Dias na Sub” conta do primeiro registro da meta em andamento até a última entrega para validação. “Total” conta da criação da meta até a validação pelo gabinete.</p>`;
  return h}

/* ---------- OBSIDIAN ---------- */
// O cofre fica no computador de cada usuário, então o vínculo é guardado neste navegador.
const OBK='gpg-obsidian';
const obLer=()=>{try{return JSON.parse(localStorage.getItem(OBK)||'null')||{}}catch(_){return{}}};
const obGravar=o=>{try{localStorage.setItem(OBK,JSON.stringify(o))}catch(_){}};
const obUri=(acao,p)=>'obsidian://'+acao+'?'+Object.entries(p).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
function obAbrir(uri){const l=document.createElement('a');l.href=uri;l.rel='noopener';document.body.appendChild(l);l.click();l.remove()}
function obsidian(){
  const o=obLer(),v=o.vault||'',ats=o.atalhos||[];
  const body=v?`<div class="acts"><button class="wbtn y" data-act="obopen">🔮 Abrir o cofre “${esc(v)}” no Obsidian</button><button class="wbtn" data-act="obvinc">Trocar cofre</button><button class="wbtn" data-act="obdesv">Desvincular</button></div>`:`<div class="acts"><button class="wbtn y" data-act="obvinc">🔗 Vincular meu Obsidian</button></div><p style="margin:14px 0 0;color:#cfe0ef">Vincule o seu cofre (vault) do Obsidian para abri-lo direto daqui, com um clique.</p>`;
  let h=hero('Obsidian',v?'Cofre vinculado: '+v:'Notas no Obsidian',{body});
  if(!v){h+=`<article class="card"><div class="ch"><h3>Como funciona</h3></div><div class="help" style="margin:0;border:0;box-shadow:none"><ol><li>O <b>Obsidian</b> precisa estar instalado neste computador (obsidian.md).</li><li>Clique em <b>🔗 Vincular meu Obsidian</b> e digite o <b>nome do seu cofre</b>, exatamente como aparece no Obsidian (no canto inferior esquerdo ou em “Gerenciar cofres”).</li><li>Pronto: o botão <b>Abrir no Obsidian</b> abre o aplicativo direto no seu cofre. Na primeira vez, o navegador pergunta se pode abrir o Obsidian: marque “Sempre permitir”.</li></ol><p>O vínculo fica guardado neste computador. Em outro computador, vincule de novo.</p></div></article>`;return h}
  h+=`<div class="s2"><article class="card"><div class="ch"><h3>📝 Nova nota</h3></div><form class="f" id="fobn" style="padding:16px 18px" novalidate><label>Título<input name="nome" maxlength="150" placeholder="Ex.: Reunião com a Sub Fiscal 16-12"></label><label>Pasta no cofre (opcional)<input name="pasta" maxlength="150" value="${esc(o.pasta||'')}" placeholder="Ex.: Gabinete/Reuniões"></label><label>Texto inicial (opcional)<textarea name="texto" rows="4" maxlength="5000"></textarea></label><footer style="padding:0"><span></span><button class="b p">Criar no Obsidian</button></footer></form></article>
   <article class="card"><div class="ch"><h3>⭐ Notas favoritas</h3><span class="cnt">${ats.length}</span><button class="ob" data-act="obadd">＋ Adicionar</button></div>${ats.length?`<ul class="list">${ats.map((a,i)=>`<li><span class="t"><button class="lk0" data-obat="${i}">📄 ${esc(a.nome||a.arquivo)}</button></span><span class="m"><span>${esc(a.arquivo)}</span><button class="lk" data-obrm="${i}">remover</button></span></li>`).join('')}</ul>`:'<div class="nada">Guarde aqui as notas que você abre sempre, como “Pauta do Colégio” ou “Metas 2027”.</div>'}</article></div>`;
  return h}
document.addEventListener('submit',e=>{if(e.target&&e.target.id==='fobn'){e.preventDefault();obSubmit(e.target)}});
function obVincular(){const o=obLer();M={k:'obv'};
  md.innerHTML=`<header><h2>Vincular meu Obsidian</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="fobv" novalidate>
   <label>Nome do cofre (vault)<input name="vault" required maxlength="150" value="${esc(o.vault||'')}" placeholder="Ex.: Gabinete PG"></label>
   <p class="hint" style="margin:0">Use o nome exato do cofre, como aparece no Obsidian. Ao salvar, o Obsidian abre para conferir.</p>
   <footer><span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Vincular e abrir</button></footer></form>`;show()}
function obAtalho(){M={k:'oba'};
  md.innerHTML=`<header><h2>Nota favorita</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="foba" novalidate>
   <label>Caminho da nota no cofre<input name="arquivo" required maxlength="300" placeholder="Ex.: Gabinete/Pauta do Colégio"></label>
   <label>Nome para mostrar (opcional)<input name="nome" maxlength="120"></label>
   <p class="hint" style="margin:0">Dica: no Obsidian, clique com o botão direito na nota › “Copiar caminho” e cole aqui (sem o “.md”).</p>
   <footer><span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Adicionar</button></footer></form>`;show()}
function obSubmit(f){const fd=new FormData(f),g=k=>String(fd.get(k)||'').trim(),o=obLer();
  if(f.id==='fobv'){if(!g('vault')){toast('Informe o nome do cofre');return}o.vault=g('vault');obGravar(o);hide();render();toast('Obsidian vinculado');obAbrir(obUri('open',{vault:o.vault}));return}
  if(f.id==='foba'){if(!g('arquivo')){toast('Informe o caminho da nota');return}(o.atalhos=o.atalhos||[]).push({arquivo:g('arquivo').replace(/\.md$/i,''),nome:g('nome')});obGravar(o);hide();render();return}
  if(f.id==='fobn'){const nome=g('nome')||('Nota '+new Date().toLocaleString('pt-BR').replace(/[/:]/g,'-'));o.pasta=g('pasta');obGravar(o);
    obAbrir(obUri('new',{vault:o.vault,file:(o.pasta?o.pasta.replace(/\/+$/,'')+'/':'')+nome,content:g('texto')}));f.reset();f.elements.pasta.value=o.pasta||'';toast('Abrindo o Obsidian…')}}

/* ---------- CONTRATOS ---------- */
// Controle dos contratos: vigência com aviso de vencimento, aditivos, gestor e fiscal.
// O fim vigente é o maior entre o fim original e as novas vigências dos aditivos.
const CTMOD=[['pregao','Pregão'],['concorrencia','Concorrência'],['dispensa','Dispensa'],['inexigibilidade','Inexigibilidade'],['adesao','Adesão a ata'],['convenio','Convênio / termo'],['outro','Outro']];
const CTADT=[['prazo','Prorrogação de prazo'],['valor','Acréscimo/supressão de valor'],['ambos','Prazo e valor'],['outro','Outro']];
const brl=v=>v==null||v===''||isNaN(+v)?'—':(+v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const brlIn=v=>v==null||v===''?'':(+v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const numBR=s=>{s=String(s||'').replace(/[R$\s]/g,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=+s;return isNaN(n)?null:n};
const ctFim=c=>[c.fim,...(c.aditivos||[]).map(a=>a.novoFim)].filter(Boolean).sort().pop()||'';
const ctValor=c=>(+c.valor||0)+(c.aditivos||[]).reduce((s,a)=>s+(+a.valor||0),0);
const ctDias=c=>{const f=ctFim(c);return f?Math.round((pd(f)-pd(hoje()))/864e5):null};
function ctSit(c){if(c.situacao==='encerrado')return['enc','Encerrado','#7b8794'];if(c.situacao==='rescindido')return['res','Rescindido','#7b8794'];
  const d=ctDias(c);if(d==null)return['sem','Sem vigência','#7b8794'];if(d<0)return['venc','Vencido há '+(-d)+' dia'+(d===-1?'':'s'),'#c62828'];
  if(d===0)return['v30','Vence hoje','#c62828'];if(d<=30)return['v30','Vence em '+d+' dia'+(d===1?'':'s'),'#d9480f'];if(d<=90)return['v90','Vence em '+d+' dias','#b7791f'];return['ok','Vigente','#1d8a5a']}
const ctAtivo=c=>!['encerrado','rescindido'].includes(c.situacao);
function contratos(){
  const L=S.ct||[],at=L.filter(ctAtivo),q=nrm(S.ctq||''),fs=S.ctf||'ativos',fu=S.ctu||'',ord=S.cto||'venc';
  const v90=at.filter(c=>{const d=ctDias(c);return d!=null&&d>=0&&d<=90}),vc=at.filter(c=>{const d=ctDias(c);return d!=null&&d<0});
  const pills=`<div class="pills"><span class="pill"><i class="dot" style="--c:#2ecc71"></i>${at.length} ativos</span><span class="pill"><i class="dot" style="--c:#f5b301"></i>${v90.length} vencem em 90 dias</span><span class="pill"><i class="dot" style="--c:#ff6b6b"></i>${vc.length} vencidos</span><span class="pill"><i class="dot" style="--c:#4fc3f7"></i>${esc(brl(at.reduce((s,c)=>s+ctValor(c),0)))} em contratos ativos</span></div>`;
  const body=`<p style="margin:12px 0 0;color:#cfe0ef;max-width:760px">Acompanhe a vigência, os aditivos, o gestor e o fiscal de cada contrato. Os que vencem em até 90 dias aparecem em destaque.</p>${S.gab&&S.ctv!=='spa'?'<div class="acts"><button class="wbtn y" data-act="novoct">＋ Novo contrato</button></div>':''}`;
  const tabs=`<div class="ctabs" role="tablist"><button role="tab" class="${S.ctv==='spa'?'':'on'}" data-act="ctv" data-v="">📄 Contratos <small>${L.length}</small></button><button role="tab" class="${S.ctv==='spa'?'on':''}" data-act="ctv" data-v="spa">📑 Pareceres do SPA <small>${spUnicos(S.sp||[]).length}</small></button></div>`;
  // Decisão (16/12): a aba mostra só os pareceres do SPA; a lista de contratos fica guardada, sem botão.
  {const P=spUnicos([...new Map([...(S.spRes||[]),...(S.sp||[])].map(p=>[p.id,p])).values()]),hj=P.filter(p=>p.data===hoje()).length;
   const pp=`<div class="pills"><span class="pill"><i class="dot" style="--c:#4fc3f7"></i>${P.length} pareceres trazidos</span><span class="pill"><i class="dot" style="--c:#2ecc71"></i>${hj} de hoje</span><span class="pill"><i class="dot" style="--c:#b39ddb"></i>${P.filter(p=>p.tipo==='homologacao').length} homologações da Sub</span></div>`;
   return hero('Gestão','Pareceres',{pills:pp,body:'<p style="margin:12px 0 0;color:#cfe0ef;max-width:760px">Pareceres de procurador e homologações da Subprocuradoria do Consultivo (Processo Administrativo e SGAC), trazidos do SPA logado neste Chrome.</p>'})+spaV();}
  let h=hero('Gestão','Contratos',{pills,body:body+tabs});
  let l=L.filter(c=>(fs==='todos'||(fs==='ativos'&&ctAtivo(c))||(fs==='v90'&&ctAtivo(c)&&(d=>d!=null&&d>=0&&d<=90)(ctDias(c)))||(fs==='venc'&&ctAtivo(c)&&(d=>d!=null&&d<0)(ctDias(c)))||(fs==='enc'&&!ctAtivo(c)))&&(!fu||c.unidade===fu)&&(!q||nrm([c.numero,c.processo,c.objeto,c.contratada,c.cnpj,c.gestor,c.fiscal].join(' ')).includes(q)));
  const k=c=>{const d=ctDias(c);return d==null?1e9:d};
  l.sort(ord==='valor'?(a,b)=>ctValor(b)-ctValor(a):ord==='num'?(a,b)=>String(a.numero).localeCompare(String(b.numero),'pt',{numeric:true}):(a,b)=>(ctAtivo(b)-ctAtivo(a))||k(a)-k(b));
  const us=[...new Set(L.map(c=>c.unidade).filter(Boolean))];
  h+=`<div class="ctbar"><label class="nrq"><span aria-hidden="true">🔎</span><input id="ctq" type="search" placeholder="Buscar por número, objeto, empresa, CNPJ, gestor ou fiscal" value="${esc(S.ctq||'')}" autocomplete="off"></label>
   <select id="ctf" aria-label="Situação">${opt([['ativos','Contratos ativos'],['v90','Vencem em até 90 dias'],['venc','Vencidos'],['enc','Encerrados ou rescindidos'],['todos','Todos']],fs)}</select>
   ${us.length?`<select id="ctu" aria-label="Unidade"><option value="">Todas as unidades</option>${opt(sortU().filter(u=>us.includes(u.id)).map(u=>[u.id,u.sigla||u.nome]),fu)}</select>`:''}
   <select id="cto" aria-label="Ordem">${opt([['venc','Vencimento mais próximo'],['valor','Maior valor'],['num','Número']],ord)}</select><span class="hint">${l.length} contrato(s)</span></div>`;
  if(!L.length)return h+`<div class="nrvazio"><span>📄</span><b>Nenhum contrato cadastrado</b><p>${S.gab?'Cadastre o primeiro contrato para acompanhar a vigência e os aditivos.':'O Gabinete ainda não cadastrou contratos ligados à sua unidade.'}</p>${S.gab?'<button class="b p sm" data-act="novoct">＋ Novo contrato</button>':''}</div>`;
  if(!l.length)return h+'<div class="nrvazio"><span>🔎</span><b>Nenhum contrato com esses filtros</b></div>';
  return h+`<div class="ctgrid">${l.map(ctCard).join('')}</div>`;
}
function ctCard(c){
  const s=ctSit(c),f=ctFim(c),u=c.unidade?U(c.unidade):null,ad=(c.aditivos||[]).length;
  let pct=0;if(c.inicio&&f){const a=pd(c.inicio),b=pd(f),t=pd(hoje());pct=Math.max(0,Math.min(100,Math.round((t-a)/(b-a||1)*100)))}
  return `<button class="ctc ${s[0]}" data-ct="${esc(c.id)}" style="--c:${s[2]}">
   <span class="cth"><span class="ctn">Contrato nº ${esc(c.numero)}</span><span class="nrs">${esc(s[1])}</span></span>
   <span class="cto">${esc(c.objeto)}</span>
   <span class="cte">🏢 ${esc(c.contratada||'Empresa não informada')}${c.cnpj?` <small>· CNPJ ${esc(c.cnpj)}</small>`:''}</span>
   <span class="ctv"><b>${esc(brl(ctValor(c)))}</b>${ad?`<small>com ${ad} aditivo${ad>1?'s':''}</small>`:''}${c.modalidade?`<small>· ${esc((CTMOD.find(m=>m[0]===c.modalidade)||[,''])[1])}</small>`:''}</span>
   ${c.inicio||f?`<span class="ctt"><span class="ctbr"><i style="width:${pct}%"></i></span><span class="ctd"><span>${c.inicio?esc(fmtL(c.inicio)):'—'}</span><span>${f?esc(fmtL(f)):'—'}</span></span></span>`:''}
   ${(n=>n?`<span class="ctsp">📑 ${n} parecer${n>1?'es':''} do SPA</span>`:'')(spDoCt(c).length)}
   <span class="ctm">${u?`<span><i class="dot" style="--c:${esc(u.cor)}"></i>${esc(u.sigla||u.nome)}</span>`:''}${c.gestor?`<span>👤 Gestor: ${esc(c.gestor)}</span>`:''}${c.fiscal?`<span>🔍 Fiscal: ${esc(c.fiscal)}</span>`:''}</span></button>`;
}
function openCt(id){
  const c=id?(S.ct||[]).find(x=>x.id===id):null;if(id&&!c)return;const G=S.gab,dis=G?'':'disabled';
  M={k:'ct',id:id||uid(),novo:!c,o:c,ads:((c&&c.aditivos)||[]).map(a=>({...a}))};
  const v=c||{numero:'',processo:'',objeto:'',contratada:'',cnpj:'',modalidade:'pregao',unidade:'',valor:null,inicio:'',fim:'',gestor:'',fiscal:'',link:'',obs:'',situacao:'ativo'};
  md.innerHTML=`<header><h2>${M.novo?'Novo contrato':'Contrato nº '+esc(v.numero)}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>
  <form class="f" id="fct" novalidate>
   <div class="r2"><label>Nº do contrato<input name="numero" required maxlength="60" ${dis} value="${esc(v.numero)}" placeholder="012/2026/PGE"></label><label>Processo (SEI)<input name="processo" maxlength="80" ${dis} value="${esc(v.processo||'')}" placeholder="PGE-PRO-2026/00000"></label></div>
   <label>Objeto<textarea name="objeto" rows="2" required maxlength="4000" ${dis}>${esc(v.objeto)}</textarea></label>
   <div class="r2"><label>Empresa contratada<input name="contratada" maxlength="200" ${dis} value="${esc(v.contratada||'')}"></label><label>CNPJ<input name="cnpj" maxlength="20" ${dis} value="${esc(v.cnpj||'')}" placeholder="00.000.000/0000-00"></label></div>
   <div class="r2"><label>Modalidade<select name="modalidade" ${dis}>${opt(CTMOD,v.modalidade||'outro')}</select></label><label>Unidade / setor<select name="unidade" ${dis}><option value="">Gabinete / PGE</option>${opt(sortU().map(u=>[u.id,u.nome]),v.unidade||'')}</select></label></div>
   <div class="r2"><label>Valor global (R$)<input name="valor" inputmode="decimal" ${dis} value="${esc(brlIn(v.valor))}" placeholder="0,00"></label><label>Situação<select name="situacao" ${dis}>${opt([['ativo','Ativo'],['encerrado','Encerrado'],['rescindido','Rescindido']],v.situacao||'ativo')}</select></label></div>
   <div class="r2"><label>Início da vigência<input type="date" name="inicio" ${dis} value="${esc(v.inicio||'')}"></label><label>Fim da vigência (original)<input type="date" name="fim" ${dis} value="${esc(v.fim||'')}"></label></div>
   <div class="r2"><label>Gestor do contrato<input name="gestor" maxlength="120" ${dis} value="${esc(v.gestor||'')}"></label><label>Fiscal do contrato<input name="fiscal" maxlength="120" ${dis} value="${esc(v.fiscal||'')}"></label></div>
   <label>Link do contrato (SEI, Drive…)<input name="link" type="url" maxlength="500" ${dis} value="${esc(v.link||'')}" placeholder="https://"></label>
   <fieldset><legend>Aditivos</legend><div id="ctads"></div>${G?'<button type="button" class="b sm" data-act="addad">＋ Adicionar aditivo</button>':''}</fieldset>
   <label>Observações<textarea name="obs" rows="2" maxlength="2000" ${dis}>${esc(v.obs||'')}</textarea></label>
   ${c&&spDoCt(c).length?`<fieldset><legend>Pareceres do SPA</legend><div class="ctsplist">${spDoCt(c).map(p=>`<a href="${esc(p.pdf)}" target="_blank" rel="noopener"><b>${p.tipo==='homologacao'?'Homologação':'Parecer'}</b> · ${esc(fmtL(p.data)||'')} · ${esc(p.autor||p.procurador||'')}<small>${esc(p.assunto||p.titulo)}</small></a>`).join('')}</div></fieldset>`:''}
   ${v.link?`<p style="margin:0"><a class="b sm" href="${esc(v.link)}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex">📄 Abrir contrato</a></p>`:''}
   ${G?`<footer>${M.novo?'':'<button type="button" class="b d" data-act="delct">Excluir</button>'}<span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Salvar contrato</button></footer>`:'<footer><span></span><button type="button" class="b" data-act="fechar">Fechar</button></footer>'}
  </form>`;drawAds();show();
}
function drawAds(){const el=$('#ctads');if(!el)return;const G=S.gab,dis=G?'':'disabled';
  el.innerHTML=M.ads.length?M.ads.map((a,i)=>`<div class="ctad"><div class="r2"><label>Aditivo<input data-ad="${i}" data-f="numero" maxlength="40" ${dis} value="${esc(a.numero||'')}" placeholder="1º Termo Aditivo"></label><label>Tipo<select data-ad="${i}" data-f="tipo" ${dis}>${opt(CTADT,a.tipo||'prazo')}</select></label></div><div class="r2"><label>Assinado em<input type="date" data-ad="${i}" data-f="data" ${dis} value="${esc(a.data||'')}"></label><label>Nova vigência até<input type="date" data-ad="${i}" data-f="novoFim" ${dis} value="${esc(a.novoFim||'')}"></label><label>Valor (+/− R$)<input data-ad="${i}" data-f="valor" inputmode="decimal" ${dis} value="${esc(brlIn(a.valor))}"></label></div>${G?`<button type="button" class="lk" data-rmad="${i}">remover aditivo</button>`:''}</div>`).join(''):'<p class="hint" style="margin:0">Nenhum aditivo.</p>'}
async function saveCt(){const f=$('#fct'),fd=new FormData(f),g=k=>String(fd.get(k)??'').trim();
  if(!g('numero')){toast('Informe o número do contrato');f.elements.numero.focus();return}if(!g('objeto')){toast('Informe o objeto');f.elements.objeto.focus();return}
  if(g('inicio')&&g('fim')&&g('fim')<g('inicio')){toast('O fim da vigência é antes do início');return}
  const ads=M.ads.map(a=>({numero:a.numero||'',tipo:a.tipo||'prazo',data:a.data||'',novoFim:a.novoFim||'',valor:typeof a.valor==='number'?a.valor:numBR(a.valor)}));
  const d={...(M.o||{}),numero:g('numero'),processo:g('processo'),objeto:g('objeto'),contratada:g('contratada'),cnpj:g('cnpj'),modalidade:g('modalidade'),unidade:g('unidade'),valor:numBR(g('valor')),inicio:g('inicio'),fim:g('fim'),gestor:g('gestor'),fiscal:g('fiscal'),link:g('link'),obs:g('obs'),situacao:g('situacao')||'ativo',aditivos:ads,criado:(M.o&&M.o.criado)||new Date().toISOString(),atualizado:new Date().toISOString()};
  delete d.id;d.fimVigente=ctFim(d)||null;
  if(await put('contratos',M.id,d)){hide();toast(M&&M.novo?'Contrato cadastrado':'Contrato salvo')}}

/* ---------- PARECERES DO SPA ---------- */
// A busca no SPA é feita pela extensão "SPA → Gabinete PG" com a sessão do Chrome de quem usa o Gabinete
// (js/spa-pareceres.js). Aqui ficam a lista, os filtros e a ligação de cada parecer a um contrato.
const nProc=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function spAuto(p){const pp=nProc(p.processo),dd=nrm(p.processoDesc||'');
  for(const c of S.ct||[]){const cp=nProc(c.processo);
    if(cp.length>=8&&pp.length>=8&&(pp===cp||pp.startsWith(cp)||cp.startsWith(pp)))return c;
    const m=String(c.numero||'').match(/\d{1,5}\/\d{4}/);if(m&&dd.includes('contrato '+m[0])||m&&dd.includes('contrato n '+m[0])||m&&dd.includes('contrato no '+m[0]))return c}
  return null}
function spCt(p){if(p.contrato==='-')return null;if(p.contrato)return(S.ct||[]).find(c=>c.id===p.contrato)||null;return spAuto(p)}
const spDoCt=c=>(S.sp||[]).filter(p=>{const x=spCt(p);return x&&x.id===c.id}).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
const SPDIAS=[['7','Últimos 7 dias'],['30','Últimos 30 dias'],['90','Últimos 90 dias'],['365','Último ano']];
// Nº do processo: o 1º trecho da descrição do processo no SPA é o mais confiável (o texto do parecer às vezes traz outro protocolo).
const spPnum=p=>{const d=String(p.processoDesc||'').split(' / ')[0].trim();return d&&/\d/.test(d)?d:(p.processo||'')};
// O SPA às vezes guarda o mesmo parecer duas vezes (PDF anexado de novo no processo). Junta pelo processo, data, tipo, autor e nome do arquivo.
const spChave=p=>[nProc(spPnum(p)),p.data,p.tipo,nrm(spProc(p)),nrm(p.titulo)].join('|');
function spUnicos(L){const m=new Map();for(const p of L){const k=spChave(p),a=m.get(k);if(a)a._copias=[...(a._copias||[]),p];else m.set(k,{...p,_copias:[]})}return [...m.values()]}
const spProc=p=>p.procurador&&!/estado|procuradoria|^do |^da /i.test(p.procurador)?p.procurador:(p.autor||'');
const spNome=n=>String(n||'').trim().toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
function spaV(){
  const T=spUnicos([...new Map([...(S.spRes||[]),...(S.sp||[])].map(p=>[p.id,p])).values()]),L=S.spHoje?T.filter(p=>p.data===hoje()):T,q=nrm(S.spq||''),ft=S.spt||'',fl=S.spl||'',ext=window.gpgSpa&&gpgSpa.tem();
  const fp=S.spp||'',ws=q.split(' ').filter(Boolean);
  let l=L.filter(p=>(!ft||p.tipo===ft)&&(!fl||(fl==='lig'?!!spCt(p):!spCt(p)))&&(!fp||nrm(spProc(p))===fp)&&(!ws.length||(t=>ws.every(w=>t.includes(w)))(nrm([p.titulo,p.processo,p.spa,p.interessado,p.assunto,spProc(p),p.processoDesc].join(' ')))));
  const procs=[...new Map(L.map(p=>[nrm(spProc(p)),spNome(spProc(p))]).filter(x=>x[0])).entries()].sort((a,b)=>a[1].localeCompare(b[1],'pt'));
  l.sort((a,b)=>String(b.data).localeCompare(String(a.data))||String(a.titulo).localeCompare(String(b.titulo)));
  let h='';
  if(S.gab&&!ext)h+=`<div class="spaviso"><b>🧩 Falta a extensão “SPA → Gabinete PG” neste Chrome.</b><span>Ela busca os pareceres usando o SPA que estiver logado neste navegador, sem pedir senha.</span><button class="b sm" data-act="spajuda">Como instalar</button></div>`;
  h+=`<div class="ctbar"><label class="nrq"><span aria-hidden="true">🔎</span><input id="spq" type="search" placeholder="Buscar por processo, interessado ou assunto (todas as palavras)" value="${esc(S.spq||'')}" autocomplete="off"></label>
   <select id="spp" aria-label="Procurador"><option value="">Todos os procuradores</option>${opt(procs.map(([k,n])=>[k,n+' ('+L.filter(p=>nrm(spProc(p))===k).length+')']),fp)}</select>
   <select id="spt" aria-label="Tipo">${opt([['','Pareceres e homologações'],['parecer','Só pareceres (procurador)'],['homologacao','Só homologações (Sub)']],ft)}</select>
   ${(S.ct||[]).length?`<select id="spl" aria-label="Contrato">${opt([['','Com ou sem contrato'],['lig','Ligados a um contrato'],['sem','Sem contrato']],fl)}</select>`:''}
   ${S.gab?`<span class="spgo"><button class="b sm ${S.spHoje?'p':''}" data-act="sphoje" ${S.spBusy?'disabled':''} title="${S.spHoje?'Clique para voltar a ver todos':'Busca no SPA e mostra só os pareceres de hoje'}">📅 Do dia${S.spHoje?' ✕':''}</button><select id="spd" aria-label="Período">${opt(SPDIAS,S.spd||'30')}</select><button class="b p sm" data-act="spbuscar" ${S.spBusy?'disabled':''}>${S.spBusy?'Buscando…':'⟳ Buscar no SPA'}</button></span>`:''}
   ${S.gab?'':`<button class="b sm ${S.spHoje?'p':''}" data-act="sphoje">📅 Do dia</button>`}<span class="hint">${l.length} documento(s)</span></div>`;
  if(S.spHoje)h+=`<p class="spst">Mostrando só os pareceres de hoje (${esc(fmtL(hoje()))}). <button class="lk" data-act="sptodos">ver todos</button></p>`;
  if(S.spSt)h+=`<p class="spst ${S.spErr?'err':''}" role="status">${esc(S.spSt)}</p>`;
  if(!L.length&&S.spHoje)return h+`<div class="nrvazio"><span>📅</span><b>${S.spBusy?'Buscando os pareceres de hoje…':'Nenhum parecer de hoje até agora'}</b></div>`;
  if(!L.length)return h+`<div class="nrvazio"><span>📑</span><b>Nenhum parecer trazido do SPA</b><p>${S.gab?'Escolha o período e clique em “Buscar no SPA”. Entram só os pareceres de procurador e as homologações da Subprocuradoria, do Consultivo (Processo Administrativo e SGAC).':'O Gabinete ainda não trouxe pareceres do SPA.'}</p></div>`;
  if(!l.length)return h+'<div class="nrvazio"><span>🔎</span><b>Nenhum documento com esses filtros</b></div>';
  return h+`<div class="spgrid">${l.map(spCard).join('')}</div>`;
}
function spCard(p){
  const c=spCt(p),hom=p.tipo==='homologacao',cts=(S.ct||[]).slice().sort((a,b)=>String(a.numero).localeCompare(String(b.numero),'pt',{numeric:true}));
  return `<article class="spc ${hom?'hom':''}">
   <header><span class="sptp">${hom?'Homologação · Sub':'Parecer'}</span><span class="spdt">${esc(p.data?fmtL(p.data):'')}</span></header>
   <h3>${esc(p.assunto||p.titulo)}</h3>${p.processoDesc?`<p class="spds">${esc(p.processoDesc.split(' / ').slice(1).filter(x=>!/^R\$|^\d{4}-\d+$|^Processo administrativo$/i.test(x.trim())).join(' · '))}</p>`:''}
   <dl>${spPnum(p)?`<div><dt>Processo</dt><dd>${esc(spPnum(p))}${p.spa?` <small>· SPA ${esc(p.spa)}</small>`:''}</dd></div>`:''}
    ${p.interessado?`<div><dt>Interessado</dt><dd>${esc(p.interessado)}</dd></div>`:''}
    ${p.valor?`<div><dt>Valor</dt><dd class="spv">${esc(p.valor)}</dd></div>`:''}
    <div><dt>${hom?'Assinado por':'Procurador'}</dt><dd>${esc(spProc(p)||'—')}</dd></div></dl>
   ${(S.ct||[]).length?`<div class="spl">${c?`<button class="spct" data-ct="${esc(c.id)}">📄 Contrato nº ${esc(c.numero)}${p.contrato?'':' <small>(automático)</small>'}</button>`:'<span class="spsem">Sem contrato ligado</span>'}
    ${S.gab?`<select data-spct="${esc(p.id)}" aria-label="Ligar a um contrato"><option value="">Ligação automática</option><option value="-" ${p.contrato==='-'?'selected':''}>Nenhum contrato</option>${cts.map(x=>`<option value="${esc(x.id)}" ${p.contrato===x.id?'selected':''}>Contrato nº ${esc(x.numero)}</option>`).join('')}</select>`:''}</div>`:''}
   <footer><a class="b sm" href="${esc(p.pdf)}" target="_blank" rel="noopener">📄 Abrir PDF</a>${p.docx?`<a class="b sm" href="${esc(p.docx)}" target="_blank" rel="noopener">Word</a>`:''}${(p._copias||[]).map((x,i)=>`<a class="b sm" href="${esc(x.pdf)}" target="_blank" rel="noopener" title="O SPA tem outra cópia deste parecer">Cópia ${i+2}</a>`).join('')}${p.processoUrl?`<a class="b sm" href="${esc(p.processoUrl)}" target="_blank" rel="noopener">Processo no SPA</a>`:''}${S.gab?`<button class="lk" data-spdel="${esc(p.id)}">remover</button>`:''}</footer>
  </article>`;
}
async function spBuscar(soHoje){
  if(S.spBusy)return;
  if(!window.gpgSpa||!gpgSpa.tem()){go('extensao');toast('Instale a extensão para buscar no SPA');return}
  const dias=soHoje?0:+(S.spd||30),d=new Date();d.setDate(d.getDate()-dias);const desde=soHoje?hoje():d.toISOString().slice(0,10);
  S.spHoje=!!soHoje;
  S.spBusy=true;S.spErr=false;S.spSt='Conectando ao SPA…';S.spq='';render();
  try{
    const r=await gpgSpa.importar({termo:'parecer',desde,maxPag:soHoje?10:dias>90?40:20,progresso:x=>{S.spSt=`Lendo a página ${x.pagina} da busca do SPA… ${x.achados} parecer(es) encontrados até agora.`;render()}});
    // O que veio do SPA já aparece na tela, mesmo antes de gravar.
    const agora=new Date().toISOString();
    S.spRes=r.pareceres.map(p=>({...p,importado:agora}));render();
    const ja=new Set((S.sp||[]).map(p=>p.id)),novos=S.spRes.filter(p=>!ja.has(p.id));let gravados=0;
    for(let i=0;i<novos.length;i+=100){
      S.spSt=`Gravando no banco do Gabinete: ${Math.min(i+100,novos.length)} de ${novos.length}…`;render();
      const lote=novos.slice(i,i+100).map(p=>{const x={...p};if(!x.data)delete x.data;return x});
      const resp=await fetch('/api/pareceres/importar',{method:'POST',credentials:'same-origin',headers:{Accept:'application/json','Content-Type':'application/json','X-CSRF-TOKEN':document.querySelector('meta[name="csrf-token"]').content,'X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({pareceres:lote})});
      if(!resp.ok){let m='erro '+resp.status;try{const j=await resp.json();m=j.message||m}catch(_){}throw new Error('a busca foi feita, mas o Gabinete não conseguiu gravar ('+m+'). Os resultados continuam na tela; rode o ATUALIZAR-BANCO.bat e busque de novo.')}
      gravados+=(await resp.json()).novos||0;
    }
    S.spSt=`Busca concluída: ${r.vistos} documento(s) lidos em ${r.paginas} página(s) do SPA; ${r.pareceres.length} parecer(es) e homologação(ões) no período; ${gravados} novo(s) gravado(s) no banco do Gabinete.`;
    toast(gravados?`${gravados} parecer(es) novo(s) do SPA`:'Nenhum parecer novo no período');
  }catch(e){S.spErr=true;S.spSt=e&&e.sessao?'O SPA não está logado neste Chrome. Entre no SPA em outra aba e clique de novo em “Buscar no SPA”.':'Não foi possível concluir: '+(e&&e.message||'erro desconhecido')}
  finally{S.spBusy=false;render()}
}
function extensaoV(){
  const ext=window.gpgSpa&&gpgSpa.tem();
  let h=hero('Configurações','Extensão do Chrome',{body:`<p style="margin:12px 0 0;color:#cfe0ef;max-width:820px">A extensão <b>“SPA → Gabinete PG”</b> permite que o botão <b>Buscar no SPA</b> (aba Pareceres) leia os pareceres do SPA usando a sessão que você já abriu neste navegador. Ela não guarda senha e não altera nada no SPA.</p>`});
  h+=`<div class="xext"><div class="xdl"><a class="wbtn y" href="/extensao/baixar" download>⬇ Baixar a extensão</a><p>Arquivo <b>extensao-spa-gabinete-pg.zip</b>. Depois de baixar, siga os passos abaixo (leva uns 2 minutos e só precisa ser feito uma vez em cada computador).</p><span class="xst ${ext?'ok':'no'}">${ext?'✔ Extensão detectada neste navegador':'● Ainda não instalada neste navegador'}</span></div>
  <ol class="xpassos">
   <li><b class="t">Baixe e extraia o arquivo</b><p>Clique em <b>Baixar a extensão</b>. Quando terminar, clique com o botão direito no arquivo <code>.zip</code> e escolha <b>Extrair tudo…</b>.</p><p><b>Importante:</b> extraia para um lugar onde a pasta fique guardada, por exemplo <code>C:\\Extensoes</code> ou <code>Documentos</code>. Se você apagar ou mover a pasta depois, a extensão para de funcionar.</p></li>
   <li><b class="t">Abra a página de extensões do navegador</b><p>No <b>Chrome</b> (ou Edge), abra uma nova aba, cole o endereço <code>chrome://extensions</code> e aperte Enter. No Edge, use <code>edge://extensions</code>.</p><div class="xa"><button type="button" class="b sm" data-act="cpchrome">📋 Copiar chrome://extensions</button></div></li>
   <li><b class="t">Ligue o “Modo do desenvolvedor”</b><p>É o interruptor no <b>canto superior direito</b> da página de extensões. Ele precisa ficar ligado (azul).</p></li>
   <li><b class="t">Clique em “Carregar sem compactação”</b><p>O botão aparece no canto superior esquerdo depois de ligar o Modo do desenvolvedor. Na janela que abrir, escolha a pasta <code>extensao-spa</code> (a que tem o arquivo <code>manifest.json</code> dentro) e clique em <b>Selecionar pasta</b>.</p><p>A extensão <b>SPA → Gabinete PG</b> vai aparecer na lista, ligada.</p></li>
   <li><b class="t">Entre no SPA neste mesmo navegador</b><p>Abra <code>spa.pge.mt.gov.br</code> em outra aba e faça o login normalmente. A extensão usa essa sessão: não pede nem guarda senha.</p></li>
   <li><b class="t">Volte ao Gabinete e atualize a página</b><p>Aperte <b>F5</b> aqui. Se tudo deu certo, o aviso acima muda para <b>✔ Extensão detectada</b>. Depois vá em <b>Pareceres</b> e clique em <b>Buscar no SPA</b>.</p><div class="xa"><button type="button" class="b sm" data-go="contratos">Ir para Pareceres</button></div></li>
  </ol>
  <div class="xdica"><b>Deu algum problema?</b> Se aparecer “o SPA não está logado neste Chrome”, entre no SPA em outra aba e tente de novo. Se continuar “não detectada” depois do F5, confirme que a extensão está ligada em <code>chrome://extensions</code> e que você está abrindo o Gabinete no mesmo navegador em que a instalou.</div></div>`;
  return h}

/* ---------- FERRAMENTAS PDF ---------- */
// A tela e o processamento ficam em js/pdf-ferramentas.js (tudo roda no navegador).
if(window.gpgNormas)gpgNormas.init({hero,esc,toast,go,render:()=>{if(S.view==='colegio')render()}});
if(window.gpgPdf)gpgPdf.init({hero,esc,toast,render:()=>{if(S.view==='pdf')render()}});
function pdfV(){return window.gpgPdf?gpgPdf.view():hero('Ferramentas','PDF',{body:'<p>Não foi possível carregar as ferramentas de PDF. Atualize a página.</p>'})}

/* ---------- AGENDA ---------- */
// Agenda aberta: '' é a do Procurador-Geral; o id de uma unidade é a agenda daquela Subprocuradoria.
const agId=()=>S.gab?(S.ag||''):(S.mu||'');
const evA=()=>{const a=agId();return S.e.filter(e=>(e.agenda||'')===a)};
function itens(k){
  const ev=evA().filter(e=>e.data===k).map(e=>({t:'e',id:e.id,titulo:e.titulo,cor:(CAT[e.cat]||CAT.reuniao)[1],ini:e.ini,fim:e.fim,dt:!!e.diaTodo}));
  const pz=S.o.filter(o=>o.prazo===k&&o.status!=='concluido'&&(!agId()||o.unidade===agId())).map(o=>({t:'p',id:o.id,titulo:'Prazo: '+o.titulo,cor:U(o.unidade).cor,dt:true}));
  const AF=S.af||{};const cs=AF.c===false?[]:sessoes().filter(x=>x.data===k&&x.status!=='cancelada').map(x=>({t:'c',id:x.id,titulo:'Colégio de Procuradores'+(x.hora?' · '+x.hora:''),cor:'#0d2740',dt:true}));
  if(AF.p===false)pz.length=0;if(AF.e===false)ev.length=0;
  if(S.gon&&gMine()&&AF.g!==false)for(const x of S.ge||[])if(x.data===k)ev.push({t:'g',id:x.id,titulo:x.titulo,cor:'#1a73e8',ini:x.ini,fim:x.fim,dt:x.dt});
  return [...cs,...pz,...ev.filter(e=>e.dt),...ev.filter(e=>!e.dt).sort((a,b)=>mins(a.ini)-mins(b.ini))];
}
const attr=x=>x.t==='p'?'data-obj':x.t==='c'?'data-ses':x.t==='g'?'data-gev':'data-ev';
const chip=x=>`<button class="ec ${x.t==='p'?'pz':''}" style="${x.t==='p'?'--c:'+esc(x.cor):'background:'+esc(x.cor)}" ${attr(x)}="${esc(x.id)}">${x.t==='e'&&!x.dt?esc(x.ini)+' ':''}${esc(x.titulo)}</button>`;
function agenda(){
  const d=S.cd,m=S.cm;let title;
  if(m==='mes'||m==='lista')title=MES[d.getMonth()]+' de '+d.getFullYear();
  else if(m==='semana'){const a=addD(d,-d.getDay()),b=addD(a,6);title=a.getDate()+(a.getMonth()!==b.getMonth()?' de '+MES[a.getMonth()]:'')+' – '+b.getDate()+' de '+MES[b.getMonth()]+' de '+b.getFullYear()}
  else title=longD(d);
  const body=`<div class="calh"><button class="wbtn" data-cal="hoje">Hoje</button><button class="ib" data-cal="prev" aria-label="Anterior">‹</button><button class="ib" data-cal="next" aria-label="Próximo">›</button><h2>${esc(title.charAt(0).toUpperCase()+title.slice(1))}</h2><div class="seg">${[['mes','Mês'],['semana','Semana'],['dia','Dia'],['lista','Lista']].map(x=>`<button data-cm="${x[0]}" aria-pressed="${m===x[0]}">${x[1]}</button>`).join('')}</div><button class="wbtn y" data-act="novoev" data-d="${esc(S.sel)}">＋ Criar</button></div><div class="gbar">${gMine()?gBar():''}</div><div class="afl">${[['e','Compromissos','#b39ddb'],['p','Prazos de metas','#ffd166'],['c','Colégio','#4fc3f7'],...(S.gon?[['g','Google Agenda','#1a73e8']]:[])].map(x=>`<button data-af="${x[0]}" aria-pressed="${(S.af||{})[x[0]]!==false}"><i class="dot" style="--c:${x[2]}"></i>${x[1]}</button>`).join('')}</div>`;
  const ag=agId(),agN=ag?(U(ag).nome||'Subprocuradoria'):'Procurador-Geral';
  const sel=S.gab?`<div class="lbar" style="margin-top:12px"><select id="agsel" aria-label="Escolher agenda" style="background:#ffffff14;color:#fff;border:1px solid #ffffff55;border-radius:8px;padding:7px 10px;font-size:15px"><option value="" style="color:#000">Agenda do Procurador-Geral</option>${sortU().map(u=>`<option value="${esc(u.id)}" ${ag===u.id?'selected':''} style="color:#000">Agenda: ${esc(u.sigla||u.nome)}</option>`).join('')}</select></div>`:'';
  let h=hero(S.gab?(ag?'Agenda da Subprocuradoria':'Agenda do gabinete'):'Minha agenda',ag?agN:'Compromissos e prazos',{body:sel+body});
  h+=`<div class="calw">${m==='mes'?mes():m==='lista'?lista():grade(m==='dia'?1:7)}</div>`;
  return h;
}
function mes(){
  const d=S.cd,first=new Date(d.getFullYear(),d.getMonth(),1),st=addD(first,-first.getDay()),t=hoje();
  let h=`<div class="mg">${DS.map(x=>`<div class="wd">${x}</div>`).join('')}`;
  for(let i=0;i<42;i++){const x=addD(st,i),k=ds(x),it=itens(k);
    h+=`<div class="mc ${x.getMonth()!==d.getMonth()?'out':''} ${k===t?'hj':''} ${k===S.sel?'sel':''}" data-day="${k}" role="button" tabindex="0"><span class="dn">${x.getDate()}</span>${it.slice(0,3).map(chip).join('')}${it.length>3?`<span class="more">+${it.length-3} mais</span>`:''}<span class="dots">${it.slice(0,4).map(y=>`<i style="background:${esc(y.cor)}"></i>`).join('')}</span></div>`}
  h+='</div>';
  const sd=pd(S.sel),it=itens(S.sel);
  h+=`<div class="dayl"><h3><span style="text-transform:capitalize">${esc(longD(sd))}</span><button class="b" data-act="novoev" data-d="${esc(S.sel)}">＋ Compromisso</button></h3>${it.length?`<ul class="list">${it.map(li).join('')}</ul>`:'<div class="nada">Nada marcado neste dia.</div>'}</div>`;
  return h;
}
function li(x){if(x.t==='g'){return `<li data-gev="${esc(x.id)}"><span class="t"><i class="dot" style="--c:#1a73e8"></i> ${esc(x.titulo)}</span><span class="m"><span>${x.dt?'Dia todo':esc(x.ini)+(x.fim?' – '+esc(x.fim):'')}</span><span>Google Agenda</span></span></li>`}
  const e=x.t==='e'?S.e.find(y=>y.id===x.id):null;
  return `<li ${attr(x)}="${esc(x.id)}"><span class="t"><i class="dot" style="--c:${esc(x.cor)}"></i> ${esc(x.titulo)}</span><span class="m"><span>${x.dt?'Dia todo':esc(x.ini)+(x.fim?' – '+esc(x.fim):'')}</span>${e?`<span>${esc((CAT[e.cat]||CAT.reuniao)[0])}</span>${e.local?`<span>📍 ${esc(e.local)}</span>`:''}${e.unidade?`<span class="tag">${esc(U(e.unidade).sigla||U(e.unidade).nome)}</span>`:''}`:''}</span></li>`;
}
function lista(){
  let h='<div class="ag">',any=false;const t=hoje(),st=pd(S.sel<ds(new Date(S.cd.getFullYear(),S.cd.getMonth(),1))?ds(new Date(S.cd.getFullYear(),S.cd.getMonth(),1)):S.sel);
  for(let i=0;i<45;i++){const k=ds(addD(st,i)),it=itens(k);if(!it.length)continue;any=true;h+=`<h4 class="${k===t?'hj':''}">${esc(longD(pd(k)))}</h4><ul class="list">${it.map(li).join('')}</ul>`}
  return h+(any?'':'<div class="nada">Nenhum compromisso nos próximos 45 dias.</div>')+'</div>';
}
const H0=6,H1=23,PX=48;
function grade(n){
  const d=S.cd,st=n===1?new Date(d):addD(d,-d.getDay()),days=Array.from({length:n},(_,i)=>addD(st,i)),t=hoje(),now=new Date(),nowM=now.getHours()*60+now.getMinutes();
  let h=`<div class="tgw"><div class="tg" style="--n:${n}"><div class="hd"></div>${days.map(x=>`<div class="hd ${ds(x)===t?'hj':''}" data-day="${ds(x)}" data-goday="1">${DS[x.getDay()]}<b>${x.getDate()}</b></div>`).join('')}`;
  h+=`<div class="gut" style="font-size:11px;padding-top:6px">dia todo</div>${days.map(x=>`<div class="ad">${itens(ds(x)).filter(y=>y.dt).map(chip).join('')}</div>`).join('')}`;
  h+=`<div class="gut" style="height:${(H1-H0)*PX}px">${Array.from({length:H1-H0},(_,i)=>i?`<span style="top:${i*PX}px">${pad(H0+i)}h</span>`:'').join('')}</div>`;
  h+=days.map(x=>{const k=ds(x),l=[...((S.af||{}).e===false?[]:evA()).filter(e=>e.data===k&&!e.diaTodo).map(e=>({e,g:false})),...(gMine()?gTimed(k):[]).map(e=>({e,g:true}))].map(({e,g})=>{const s=mins(e.ini);return{e,g,s,f:Math.max(mins(e.fim)||s+60,s+30)}});lay(l);
    return `<div class="tcol" data-col="${k}" style="height:${(H1-H0)*PX}px">${l.map(o=>{const top=Math.max(0,(o.s-H0*60)/60*PX),hh=Math.max(22,(o.f-o.s)/60*PX);return `<button class="te" ${o.g?'data-gev':'data-ev'}="${esc(o.e.id)}" style="top:${top}px;height:${hh}px;left:calc(${o.l/o.n*100}% + 2px);width:calc(${100/o.n}% - 4px);background:${o.g?'#1a73e8':(CAT[o.e.cat]||CAT.reuniao)[1]}">${esc(o.e.titulo)}<small>${esc(o.e.ini)}${o.e.fim?' – '+esc(o.e.fim):''}${o.e.local?' · '+esc(o.e.local):''}</small></button>`}).join('')}${k===t&&nowM>H0*60&&nowM<H1*60?`<i class="nowl" style="top:${(nowM-H0*60)/60*PX}px"></i>`:''}</div>`}).join('');
  return h+'</div></div>';
}
function lay(list){
  list.sort((a,b)=>a.s-b.s||b.f-a.f);let groups=[],cur=[],end=-1;
  for(const x of list){if(cur.length&&x.s>=end){groups.push(cur);cur=[];end=-1}cur.push(x);end=Math.max(end,x.f)}
  if(cur.length)groups.push(cur);
  for(const g of groups){const lanes=[];for(const x of g){let i=lanes.findIndex(e=>e<=x.s);if(i<0){i=lanes.length;lanes.push(0)}lanes[i]=x.f;x.l=i}g.forEach(x=>x.n=lanes.length)}
}

/* ---------- GOOGLE AGENDA (versão Laravel: endereço secreto iCal, somente leitura) ---------- */
const LV=()=>!!(window.claude&&window.claude.laravel);
const CSRF_G=()=>(document.querySelector('meta[name="csrf-token"]')||{}).content||'';
async function gApi(m,url,body){const r=await fetch(url,{method:m,credentials:'same-origin',headers:{Accept:'application/json','Content-Type':'application/json','X-CSRF-TOKEN':CSRF_G(),'X-Requested-With':'XMLHttpRequest'},body:body===undefined?undefined:JSON.stringify(body)});
  if(r.status===401||r.status===419){location.href='/login';throw new Error('Sessão encerrada')}
  const d=r.status===204?null:await r.json().catch(()=>null);if(!r.ok){const e=new Error(d&&d.errors?Object.values(d.errors)[0][0]:(d&&d.message)||'Erro');throw e}return d}
let gTimer=null;
async function gWatchL(forcar){const[a,b]=gRange(),key=ds(a)+'|'+ds(b);if(key===gKey&&!forcar)return;gKey=key;
  try{const d=await gApi('GET','/api/google-agenda?de='+ds(a)+'&ate='+ds(b)+(forcar?'&forcar=1':''));
    S.gon=!!d.vinculado;S.ge=d.eventos||[];S.gst=d.erro?'erro':'ok';S.gerr=d.erro||'';S.gat=d.atualizado?Date.parse(d.atualizado):Date.now()}
  catch(e){S.gst='erro';S.gerr=e.message}
  if(!gTimer)gTimer=setInterval(()=>{if(S.gon&&!document.hidden){gKey='';gWatchL()}},300000);sched2()}
function gBarL(){if(!S.gon)return `<button class="obtn" data-act="glink">🔗 Vincular Google Agenda</button>`;
  const st=S.gst==='erro'?`<span class="ge">${esc(S.gerr||'Não foi possível ler o Google Agenda agora.')}</span>`:S.gst==='carregando'?'<span class="gs">Lendo o Google Agenda…</span>':`<span class="gs">Google Agenda vinculada · ${(S.ge||[]).length} evento(s) · atualizado ${new Date(S.gat||Date.now()).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span>`;
  return st+'<button class="obtn" data-act="grefresh">Atualizar</button><button class="obtn" data-act="gunlink">Desvincular</button>'}
function gLinkL(){M={k:'gc'};
  md.innerHTML=`<header><h2>Vincular o Google Agenda</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="fgc" novalidate>
   <ol style="margin:0;padding-left:20px;display:grid;gap:6px;line-height:1.45"><li>Abra o <b>Google Agenda</b> no computador (calendar.google.com).</li><li>Na lista "Minhas agendas", passe o mouse sobre a sua agenda, clique nos <b>três pontinhos</b> e em <b>Configurações e compartilhamento</b>.</li><li>Desça até <b>Integrar agenda</b> e copie o <b>Endereço secreto no formato iCal</b> (termina em <code>.ics</code>).</li><li>Cole o endereço abaixo.</li></ol>
   <label>Endereço secreto no formato iCal<input name="url" required placeholder="https://calendar.google.com/calendar/ical/.../basic.ics" autocomplete="off"></label>
   <p class="hint" style="margin:0">Os compromissos do Google aparecem na sua agenda e são atualizados a cada 5 minutos. Eles continuam sendo criados e editados no Google. O endereço fica guardado de forma cifrada e só você o usa.</p>
   <footer><span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Vincular</button></footer></form>`;show();setTimeout(()=>{const i=$('#fgc [name=url]');if(i)i.focus()},50)}
async function gSaveL(){const f=$('#fgc'),u=String(new FormData(f).get('url')||'').trim(),bt=f.querySelector('button.p');if(!u){toast('Cole o endereço secreto');return}
  bt.disabled=true;bt.textContent='Verificando…';
  try{await gApi('PUT','/api/google-agenda',{url:u});hide();S.gon=true;S.gst='carregando';gKey='';render();await gWatchL(true);toast('Google Agenda vinculada')}
  catch(e){toast(e.message);bt.disabled=false;bt.textContent='Vincular'}}
async function gUnlinkL(){try{await gApi('DELETE','/api/google-agenda')}catch(e){toast(e.message);return}S.gon=false;S.ge=[];S.gst='';gKey='';render();toast('Google Agenda desvinculada')}

/* ---------- GOOGLE AGENDA ---------- */
const GC='Google Calendar';
let gUnsub=null,gKey='',pend2=null;
const sched2=()=>{if(pend2)return;pend2=requestAnimationFrame(()=>{pend2=null;render()})};
const GMSG={server_not_connected:'O Google Agenda ainda não está conectado à sua conta Claude. Conecte em claude.ai › Configurações › Conectores e clique em Vincular de novo.',needs_reauth:'A conexão com o Google expirou. Reconecte em claude.ai › Configurações › Conectores.',not_in_manifest:'Permissão não concedida. Clique em Vincular para autorizar.',approval_required:'Permissão não concedida. Clique em Vincular para autorizar.',consent_required:'Permissão não concedida. Clique em Vincular para autorizar.',blocked_by_policy:'O Google Agenda não está disponível para este sistema.',selection_required:'Escolha qual conta do Google usar no aviso do claude.ai.',server_unavailable:'O Google Agenda não respondeu agora. Tente atualizar em instantes.',held_export:'A integração não está disponível nesta visualização.',not_granted:'A integração não está disponível nesta visualização.',capability_disabled:'A integração não está disponível nesta visualização.',response_too_large:'Há eventos demais neste período para trazer de uma vez.'};
const gMsg=c=>GMSG[c]||'Não foi possível ler o Google Agenda agora. Tente atualizar.';
async function gMcp(){if(S.mcp)return S.mcp;try{const m=window.claude&&claude.use?await claude.use('mcp'):null;S.mcp=m;return m}catch(_){return null}}
function gRange(){const d=S.cd;let a,b;
  if(S.cm==='mes'||S.cm==='lista'){a=addD(new Date(d.getFullYear(),d.getMonth(),1),-7);b=addD(new Date(d.getFullYear(),d.getMonth()+1,1),S.cm==='lista'?45:14)}
  else{a=addD(d,-d.getDay()-1);b=addD(a,10)}
  const t=new Date();t.setHours(0,0,0,0);if(t<a)a=new Date(t);const t2=addD(t,8);if(t2>b)b=t2;
  a.setHours(0,0,0,0);b.setHours(0,0,0,0);return[a,b]}
function gInput(sc,a,b){const p=(sc&&sc.properties)||{},k=Object.keys(p),inp={};if(!k.length)return inp;
  const f=re=>k.find(x=>re.test(x));
  const val=(key,d)=>{const pr=p[key]||{},dsc=String(pr.description||'');return pr.format==='date'||/YYYY-MM-DD(?!T)/.test(dsc)&&!/T|RFC|ISO 8601 date-?time/i.test(dsc)?ds(d):d.toISOString()};
  const mn=f(/^(time_?min|timemin|start_?time|start_?date|start|from|min_?time|after)$/i)||f(/time_?min/i);
  const mx=f(/^(time_?max|timemax|end_?time|end_?date|end|to|max_?time|before)$/i)||f(/time_?max/i);
  if(mn)inp[mn]=val(mn,a);if(mx)inp[mx]=val(mx,b);
  const lim=f(/^(max_?results|maxresults|limit|page_?size|max_?events)$/i);if(lim){const pr=p[lim];inp[lim]=Math.min(250,pr&&pr.maximum?pr.maximum:250)}
  const cal=f(/^calendar_?id$/i);if(cal&&!(sc.required||[]).includes(cal)===false)inp[cal]='primary';else if(cal)inp[cal]='primary';
  const se=f(/^(single_?events|expand_?recurring|expand)$/i);if(se&&p[se].type==='boolean')inp[se]=true;
  const ob=f(/^order_?by$/i);if(ob&&Array.isArray(p[ob].enum)&&p[ob].enum.includes('startTime'))inp[ob]='startTime';
  return inp}
function gParse(r){const c=[];const push=v=>{if(v==null)return;if(typeof v==='string'){try{v=JSON.parse(v)}catch(_){return}}c.push(v)};
  push(r&&r.structuredContent);push(r&&r.payload);for(const b of (r&&r.content)||[])if(b&&b.type==='text')push(b.text);
  const fa=v=>{if(Array.isArray(v))return v;if(v&&typeof v==='object'){for(const k of['events','items','data','results'])if(Array.isArray(v[k]))return v[k];for(const x of Object.values(v))if(Array.isArray(x)&&x.length&&x[0]&&typeof x[0]==='object')return x}return null};
  let arr=null;for(const x of c){const a=fa(x);if(a){arr=a;break}}
  if(!arr)arr=c.filter(x=>x&&typeof x==='object'&&!Array.isArray(x)&&(x.summary||x.title)&&x.start);
  const out=[],gv=(o,...ks)=>{for(const k of ks)if(o&&o[k]!=null&&o[k]!=='')return o[k];return null};
  for(const e of arr){if(!e||typeof e!=='object'||e.status==='cancelled')continue;
    const so=e.start,eo=e.end,st=so&&typeof so==='object'?gv(so,'dateTime','date_time','date'):gv(e,'start','startTime','start_time','start_date'),en=eo&&typeof eo==='object'?gv(eo,'dateTime','date_time','date'):gv(e,'end','endTime','end_time','end_date');
    if(!st)continue;const sS=String(st),tit=String(gv(e,'summary','title','name')||'(sem título)'),lk=[e.htmlLink,e.html_link,e.url].find(u=>typeof u==='string'&&u.startsWith('https://'))||'';
    const base={titulo:tit,local:String(e.location||''),desc:String(e.description||'').slice(0,2000),link:lk};
    if(/^\d{4}-\d{2}-\d{2}$/.test(sS)){const d0=pd(sS),d1=en&&/^\d{4}-\d{2}-\d{2}$/.test(String(en))?pd(String(en)):addD(d0,1);for(let d=d0,i=0;d<d1&&i<31;d=addD(d,1),i++)out.push({...base,data:ds(d),dt:true})}
    else{const a=new Date(sS);if(isNaN(a))continue;const b=en?new Date(String(en)):new Date(a.getTime()+36e5);out.push({...base,data:ds(a),dt:false,ini:pad(a.getHours())+':'+pad(a.getMinutes()),fim:isNaN(b)?'':(ds(b)===ds(a)?pad(b.getHours())+':'+pad(b.getMinutes()):'23:59')})}}
  return out.map((x,i)=>({...x,id:'g'+i}))}
function gWatch(){if(LV())return gWatchL();if(!S.gon||!S.mcp)return;const[a,b]=gRange(),key=ds(a)+'|'+ds(b);if(key===gKey)return;gKey=key;if(gUnsub){try{gUnsub()}catch(_){}}
  try{gUnsub=S.mcp.watchTool(GC,'list_events',gInput(S.gsch,a,b),ev=>{
    if(ev.type==='data'){S.ge=gParse(ev.result);S.gst='ok';S.gat=(ev.result&&ev.result.cache&&ev.result.cache.storedAt)||Date.now()}
    else{const c=(ev.error&&ev.error.code)||'upstream_error';S.gst=c;if(['needs_reauth','server_not_connected','blocked_by_policy','approval_required','not_in_manifest','selection_required','held_export','not_granted','capability_disabled'].includes(c))S.ge=[]}
    sched2()},{refetchInterval:300000})}catch(_){S.gst='upstream_error'}}
async function savePrefs(){if(!S.db||!S.me)return;try{await S.db.doc('data/users/'+S.me+'/prefs').set({seen:S.seen||'',gcal:!!S.gon,relNome:S.relNome||'',perfil:S.perfil||''})}catch(_){}}
async function gLink(){if(LV())return gLinkL();const m=await gMcp();if(!m){S.gst='not_granted';render();return}
  S.gst='conectando';render();
  try{await m.callTool(GC,'list_calendars',{})}catch(e){S.gst=(e&&e.code)||'upstream_error';render();return}
  try{const d=await m.describeTool(GC,'list_events');S.gsch=d&&d.inputSchema}catch(_){S.gsch=null}
  S.gon=true;S.gst='carregando';gKey='';await savePrefs();gWatch();render();toast('Google Agenda vinculada')}
async function gResume(){if(S.gon)return;const m=await gMcp();if(!m)return;S.gon=true;S.gst='carregando';try{const d=await m.describeTool(GC,'list_events');S.gsch=d&&d.inputSchema}catch(_){S.gsch=null}gKey='';gWatch();render()}
async function gUnlink(){if(LV())return gUnlinkL();S.gon=false;if(gUnsub){try{gUnsub()}catch(_){}}gUnsub=null;gKey='';S.ge=[];S.gst='';await savePrefs();render();toast('Google Agenda desvinculada')}
function gBar(){if(LV())return gBarL();if(!S.gon)return S.gst&&S.gst!=='conectando'?`<span class="ge">${esc(gMsg(S.gst))}</span><button class="obtn" data-act="glink">🔗 Vincular Google Agenda</button>`:`<button class="obtn" data-act="glink" ${S.gst==='conectando'?'disabled':''}>${S.gst==='conectando'?'Conectando…':'🔗 Vincular Google Agenda'}</button>`;
  const st=S.gst==='ok'?`<span class="gs">Google Agenda vinculada · ${S.ge.length} evento(s) · atualizado ${new Date(S.gat).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span>`:S.gst==='carregando'?'<span class="gs">Lendo o Google Agenda…</span>':`<span class="ge">${esc(gMsg(S.gst))}</span>`;
  return st+`<button class="obtn" data-act="grefresh">Atualizar</button>${['needs_reauth','approval_required','not_in_manifest','consent_required','server_not_connected'].includes(S.gst)?'<button class="obtn" data-act="glink">Autorizar de novo</button>':''}<button class="obtn" data-act="gunlink">Desvincular</button>`}
function gTimed(k){return((S.af||{}).g===false||!S.gon?[]:(S.ge||[])).filter(x=>x.data===k&&!x.dt)}
const gMine=()=>!S.gab||!S.ag;
function openGev(id){const x=(S.ge||[]).find(y=>y.id===id);if(!x)return;M={k:'g'};
  md.innerHTML=`<header><h2>${esc(x.titulo)}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><div class="f" style="padding:18px 20px;display:grid;gap:10px"><div class="mm"><span class="tag"><i class="dot" style="--c:#1a73e8"></i>Google Agenda</span><span>${esc(longD(pd(x.data)))}${x.dt?' · dia todo':' · '+esc(x.ini)+(x.fim?' – '+esc(x.fim):'')}</span></div>${x.local?`<div>📍 ${esc(x.local)}</div>`:''}${x.desc?`<div style="white-space:pre-wrap;font-size:14px">${esc(x.desc)}</div>`:''}<p class="hint" style="margin:0">Este compromisso vem do Google Agenda e é editado lá.</p><footer style="display:flex;gap:10px">${x.link?`<a class="b" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center">Abrir no Google Agenda</a>`:''}<span style="flex:1"></span><button class="b" data-act="fechar">Fechar</button></footer></div>`;show()}

/* ---------- COLÉGIO ---------- */
// No Colégio, a Sub tem as mesmas funções do Procurador-Geral (16/12/2026).
const colEdita=()=>true;
function colegio(){
  if(window.gpgNormas&&gpgNormas.aberto())return gpgNormas.view();
  const all=sessoes(),t=hoje(),px=proxSes();
  if(!S.rs||!all.some(x=>x.id===S.rs))S.rs=(px||all[all.length-1]||{}).id||'';
  const cur=all.find(x=>x.id===S.rs);
  const fut=all.filter(x=>x.data>=t),pas=all.filter(x=>x.data<t).reverse();
  const pend=S.pt.filter(x=>['adiado','vista'].includes(x.situacao)).length;
  const body=`<p style="margin:12px 0 0;color:#cfe0ef">Reuniões ordinárias na última quinta-feira de cada mês · Presidência: Procurador-Geral do Estado</p><div class="acts">${S.mr&&S.relNome?'<button class="obtn" data-act="sairrel">← Reuniões do Colégio</button>':''}${colEdita()?'<button class="wbtn y" data-act="novoitpt">＋ Cadastrar processo</button><button class="wbtn" data-act="novases">＋ Reunião extraordinária</button>':''}<button class="wbtn" data-nrm="abrir">📚 Resoluções e Enunciados</button><button class="wbtn" data-act="minharel">👤 Minha relatoria${S.relNome?' ('+S.pt.filter(x=>isMine(x.relator)&&x.situacao!=='julgado'&&x.situacao!=='retirado').length+')':''}</button></div><hr><div class="since"><span class="eye">Situação</span>${px?`<span class="chip"><i class="dot" style="--c:#0a7cc0"></i>Próxima: <b>${fmt(px.data)}</b></span><span class="chip"><i class="dot" style="--c:#7c4dce"></i><b>${itensDe(px.id).filter(x=>x.situacao!=='retirado').length}</b> em pauta</span><span class="chip"><i class="dot" style="--c:#d0453a"></i><b>${itensDe(px.id).filter(x=>!x.relator&&x.situacao!=='retirado').length}</b> sem relator</span>`:''}<span class="chip"><i class="dot" style="--c:#f5b301"></i><b>${pend}</b> adiados ou com vista</span></div>`;
  let h=hero('Colégio de Procuradores','Reuniões do Colégio',{body});
  const sb=x=>{const n=itensDe(x.id).filter(y=>y.situacao!=='retirado').length,d=pd(x.data);return `<li><button data-ses="${esc(x.id)}" aria-current="${x.id===S.rs}"><span class="d">${DL[d.getDay()]}, ${fmt(x.data)}/${d.getFullYear()}</span><span class="m"><span>${x.tipo==='extraordinaria'?'Extraordinária':'Ordinária'}</span><span>${n} processo(s)</span>${x.status!=='agendada'?`<span>${esc(RST[x.status]||'')}</span>`:''}</span></button></li>`};
  if(S.mr&&S.relNome)return h+minhaRel();
  h+=`<div class="cg"><article class="card"><div class="ch"><h3>🏛️ Reuniões</h3></div><ul class="sl"><h4>Próximas</h4>${fut.map(sb).join('')||'<li class="nada">Nenhuma</li>'}<h4>Anteriores</h4>${pas.map(sb).join('')}</ul></article>`;
  if(!cur){h+='<article class="card"><div class="nada">Selecione uma reunião.</div></article></div>';return h}
  const it=itensDe(cur.id),d=pd(cur.data);
  h+=`<article class="card"><div class="ch"><h3>${esc(sesNome(cur))}</h3><span class="cnt" style="background:#ffffff22;border-radius:9px;padding:1px 10px">${esc(RST[cur.status]||'Agendada')}</span></div><div class="sd">
   <div class="info"><span>Data: <b>${esc(longD(d))}</b></span><span>Horário: <b>${esc(cur.hora||'a definir')}</b></span><span>Local: <b>${esc(cur.local||'a definir')}</b></span><span>Presidência: <b>Procurador-Geral do Estado</b></span></div>
   <div class="stb">${colEdita()?`<button class="b p" data-act="novoit">＋ Processo na pauta</button><button class="b" data-act="impxls">📥 Importar planilha</button><button class="b" data-act="edses">Editar reunião</button>`:''}<button class="b" data-act="cppauta">Copiar pauta</button><button class="b" data-act="cpres">Copiar resultado</button></div>
   ${it.length?`<ol class="pt">${it.map((x,i)=>`<li><span class="n">${i+1}</span><span class="bd2" data-it="${esc(x.id)}"><span class="pr">Processo nº ${esc(x.processo||'—')}</span><span class="as">${esc(x.assunto||'')}</span><span class="mm2">${x.interessado?`<span>Interessado: ${esc(x.interessado)}</span>`:''}${x.relator?(isPG(x.relator)?'<span class="pg">Relator: Procurador-Geral</span>':`<span>Relator: <b>${esc(x.relator)}</b></span>`):'<span class="late">Sem relator</span>'}<span class="sit ${esc(x.situacao||'pautado')}">${esc(SIT[x.situacao]||'Pautado')}</span>${x.unidade?`<span class="tag"><i class="dot" style="--c:${esc(U(x.unidade).cor)}"></i>${esc(U(x.unidade).sigla||U(x.unidade).nome)}</span>`:''}${x.origem?`<span>${esc(x.origem)}</span>`:''}</span>${x.decisao?`<span class="dec"><b>Decisão:</b> ${esc(x.decisao)}${x.votacao?' · '+esc(x.votacao):''}</span>`:''}</span>${colEdita()?`<span class="ord"><button data-mv="${esc(x.id)}" data-dir="-1" aria-label="Subir" ${i?'':'disabled'}>▲</button><button data-mv="${esc(x.id)}" data-dir="1" aria-label="Descer" ${i<it.length-1?'':'disabled'}>▼</button></span>`:'<span></span>'}</li>`).join('')}</ol>`:'<div class="nada">Nenhum processo em pauta nesta reunião.</div>'}
   ${cur.ata?`<div><b>Ata / observações</b><p style="white-space:pre-wrap;margin:6px 0 0">${esc(cur.ata)}</p></div>`:''}
  </div></article></div>`;
  return h;
}
async function ensureSes(x){if(!x.virt)return true;const d={tipo:x.tipo,data:x.data,hora:x.hora||'',local:x.local||'',status:x.status||'agendada',ata:'',exemplo:false};return put('reunioes',x.id,d)}
const nrm=v=>String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const isMine=r=>!!S.relNome&&(nrm(r)===nrm(S.relNome)||(isPG(S.relNome)&&isPG(r)));
function openRelNome(){M={k:'rn'};const rels=[...new Set([PGN,...S.pt.map(y=>y.relator).filter(Boolean)])];
  md.innerHTML=`<header><h2>Minha relatoria</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="frn" novalidate><p class="hint" style="margin:0">Informe o nome que aparece como relator nas pautas. O sistema guarda essa escolha só para você.</p><label>Meu nome como relator<div class="inl"><input name="rn" list="rels2" maxlength="120" value="${esc(S.relNome||'')}" placeholder="Nome do relator"><button type="button" class="b" data-act="rnpg">Sou o Procurador-Geral</button></div><datalist id="rels2">${rels.map(r=>`<option value="${esc(r)}">`).join('')}</datalist></label><footer><span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Ver meus processos</button></footer></form>`;show()}
function minhaRel(){const all=sessoes(),t=hoje(),mine=S.pt.filter(x=>isMine(x.relator)),by=id=>all.find(y=>y.id===id);
  const fut=mine.filter(x=>(by(x.reuniao)||{data:''}).data>=t).sort((a,b)=>String((by(a.reuniao)||{}).data).localeCompare(String((by(b.reuniao)||{}).data))||(a.ordem||0)-(b.ordem||0));
  const pas=mine.filter(x=>!fut.includes(x)).sort((a,b)=>String((by(b.reuniao)||{}).data).localeCompare(String((by(a.reuniao)||{}).data)));
  const row=x=>{const r=by(x.reuniao);return `<li><span class="n">⚖</span><span class="bd2" data-it="${esc(x.id)}"><span class="pr">Processo nº ${esc(x.processo||'—')}</span><span class="as">${esc(x.assunto||'')}</span><span class="mm2"><span>${r?esc(sesNome(r))+' · '+fmtL(r.data):'Reunião não encontrada'}</span><span class="sit ${esc(x.situacao||'pautado')}">${esc(SIT[x.situacao]||'Pautado')}</span>${x.interessado?`<span>Interessado: ${esc(x.interessado)}</span>`:''}</span>${x.decisao?`<span class="dec"><b>Decisão:</b> ${esc(x.decisao)}</span>`:''}</span><span></span></li>`};
  return `<article class="card"><div class="ch"><h3>👤 Minha relatoria · ${esc(S.relNome)}</h3><button class="ob" data-act="rnome">Trocar nome</button><button class="ob" data-act="sairrel">Voltar à pauta</button></div><div class="sd mrl">
   <div class="info"><span>Total: <b>${mine.length}</b></span><span>A relatar: <b>${fut.filter(x=>x.situacao!=='retirado').length}</b></span><span>Com vista ou adiados: <b>${mine.filter(x=>['vista','adiado'].includes(x.situacao)).length}</b></span><span>Julgados: <b>${mine.filter(x=>x.situacao==='julgado').length}</b></span></div>
   <h4>Próximas reuniões</h4>${fut.length?`<ol class="pt">${fut.map(row).join('')}</ol>`:'<div class="nada">Nenhum processo seu nas próximas reuniões.</div>'}
   ${pas.length?`<h4>Reuniões anteriores</h4><ol class="pt">${pas.map(row).join('')}</ol>`:''}
  </div></article>`}
let xlsxP=null;
function loadXLSX(){if(window.XLSX)return Promise.resolve(window.XLSX);if(!xlsxP)xlsxP=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='/vendor/xlsx.full.min.js';sc.onload=()=>window.XLSX?res(window.XLSX):rej(new Error('lib'));sc.onerror=()=>{xlsxP=null;rej(new Error('lib'))};document.head.appendChild(sc)});return xlsxP}
const XCOL=[['processo',/^(n[o°º.]*\s*(do\s*)?processo|processo|numero|n[uú]mero|proc\b)/],['assunto',/assunto|ementa|objeto|materia/],['interessado',/interessad|parte|requerente/],['relator',/relator/],['unidade',/unidade|origem|subprocuradoria|setor/],['obs',/^obs/],['data',/data|reuniao|sessao/]];
function xDate(v){if(v instanceof Date&&!isNaN(v))return ds(v);const t=String(v||'').trim();let m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+pad(+m[2])+'-'+pad(+m[3]);m=t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(m){const y=+m[3]<100?2000+ +m[3]:+m[3];return y+'-'+pad(+m[2])+'-'+pad(+m[1])}return''}
function xUnit(v){const n=nrm(v);if(!n)return'';const u=S.u.find(u=>nrm(u.sigla)===n||nrm(u.nome)===n)||S.u.find(u=>nrm(u.nome).includes(n)||n.includes(nrm(u.sigla)));return u?u.id:''}
function openImp(){M={k:'imp',rows:[]};
  md.innerHTML=`<header><h2>Importar pauta de planilha</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><div class="f" style="padding:18px 20px;display:grid;gap:12px">
   <p class="hint" style="margin:0">Escolha um arquivo Excel (.xlsx ou .xls) ou CSV. A primeira linha deve ter os títulos das colunas: <b>Processo</b>, <b>Assunto</b>, Interessado, Relator, Unidade, Observações e, se quiser, <b>Data da reunião</b> (sem essa coluna, os processos vão para a reunião selecionada). Só a primeira aba é lida.</p>
   <input type="file" id="xf" accept=".xlsx,.xls,.csv" style="font-size:16px"><div id="xprev"></div></div>`;show()}
async function readImp(file){const pv=$('#xprev');pv.innerHTML='<p class="hint">Lendo a planilha…</p>';
  let X;try{X=await loadXLSX()}catch(_){pv.innerHTML='<p class="late">Não foi possível carregar o leitor de planilhas. Verifique a conexão e tente de novo.</p>';return}
  let rows;try{const wb=X.read(await file.arrayBuffer(),{type:'array',cellDates:true});rows=X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''})}catch(_){pv.innerHTML='<p class="late">Não consegui ler este arquivo. Confira se é uma planilha Excel ou CSV.</p>';return}
  const all=sessoes(),cur=all.find(y=>y.id===S.rs);
  M.rows=rows.slice(0,300).map(r=>{const o={};for(const[k,v]of Object.entries(r)){const h=nrm(k);const c=XCOL.find(([,re])=>re.test(h));if(c&&o[c[0]]==null)o[c[0]]=v}
    const dt=o.data?xDate(o.data):'',ses=dt?all.find(y=>y.data===dt):cur;
    const it={processo:String(o.processo??'').trim(),assunto:String(o.assunto??'').trim(),interessado:String(o.interessado??'').trim(),relator:String(o.relator??'').trim(),unidade:xUnit(o.unidade),obs:String(o.obs??'').trim(),reuniao:ses?ses.id:'',dataPedida:dt};
    it.dup=!!it.processo&&!!it.reuniao&&S.pt.some(y=>y.reuniao===it.reuniao&&nrm(y.processo)===nrm(it.processo));
    it.erro=!it.processo?'sem nº do processo':!it.assunto?'sem assunto':!it.reuniao?'sem reunião nessa data ('+fmt(dt)+')':it.dup?'já está na pauta':'';
    it.ok=!it.erro;return it}).filter(it=>it.processo||it.assunto);
  drawImp()}
function drawImp(){const pv=$('#xprev');if(!pv)return;const l=M.rows,n=l.filter(x=>x.ok).length,all=sessoes();
  if(!l.length){pv.innerHTML='<p class="late">Nenhuma linha com processo encontrada. Confira os títulos das colunas.</p>';return}
  pv.innerHTML=`<div class="xw"><table class="xt"><thead><tr><th></th><th>Processo</th><th>Assunto</th><th>Relator</th><th>Reunião</th><th>Situação</th></tr></thead><tbody>${l.map((x,i)=>{const r=all.find(y=>y.id===x.reuniao);return `<tr class="${x.ok?'':'off'}"><td><input type="checkbox" data-xi="${i}" ${x.ok?'checked':''} ${x.erro&&x.erro!=='já está na pauta'?'disabled':''} aria-label="Incluir"></td><td>${esc(x.processo)}</td><td>${esc(x.assunto.slice(0,120))}</td><td>${esc(x.relator||'—')}</td><td>${r?fmt(r.data):'—'}</td><td>${x.erro?`<span class="late">${esc(x.erro)}</span>`:'pronto'}</td></tr>`}).join('')}</tbody></table></div>
   <div class="da" style="margin-top:12px"><span style="flex:1;color:var(--mut)">${l.length} linha(s) lidas · ${n} selecionada(s)</span><button class="b" data-act="fechar">Cancelar</button><button class="b p" data-act="impok" ${n?'':'disabled'}>Incluir ${n} processo(s) na pauta</button></div>`}
async function doImp(btn){const l=M.rows.filter(x=>x.ok),all=sessoes();btn.disabled=true;let k=0,f=0;
  for(const sid of [...new Set(l.map(x=>x.reuniao))]){const x=all.find(y=>y.id===sid);if(x&&!await ensureSes(x)){toast('Não foi possível criar a reunião');return}}
  const ord={};for(const x of l){if(ord[x.reuniao]==null)ord[x.reuniao]=itensDe(x.reuniao).reduce((m,y)=>Math.max(m,y.ordem||0),0);ord[x.reuniao]++;
    btn.textContent='Incluindo '+(k+f+1)+' de '+l.length+'…';
    const d={reuniao:x.reuniao,processo:x.processo,assunto:x.assunto,interessado:x.interessado,unidade:x.unidade,relator:x.relator,situacao:'pautado',decisao:'',votacao:'',obs:x.obs,ordem:ord[x.reuniao],criado:new Date().toISOString(),atualizado:new Date().toISOString(),exemplo:false,importado:true};
    if(await put('pauta',uid(),d))k++;else f++}
  hide();toast(k+' processo(s) incluído(s)'+(f?' · '+f+' falharam':''))}
function openSes(id){
  const x=id?sessoes().find(y=>y.id===id):null;M={k:'s',id:id||('ext-'+uid()),novo:!x,o:x};
  const v=x||{tipo:'extraordinaria',data:hoje(),hora:'',local:'',status:'agendada',ata:''};
  md.innerHTML=`<header><h2>${M.novo?'Nova reunião extraordinária':esc(sesNome(v))}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>
  <form class="f" id="fs">
   <div class="r2"><label>Data${v.tipo==='ordinaria'?' <span class="hint">(ordinária: última quinta do mês)</span>':''}<input type="date" name="data" required value="${esc(v.data)}"></label><label>Horário<input type="time" name="hora" value="${esc(v.hora||'')}"></label><label>Situação<select name="status">${opt(Object.entries(RST),v.status||'agendada')}</select></label></div>
   <label>Local<input name="local" maxlength="200" value="${esc(v.local||'')}"></label>
   <label>Ata / observações<textarea name="ata" rows="5" maxlength="20000">${esc(v.ata||'')}</textarea></label>
   <footer>${!M.novo&&(v.tipo==='extraordinaria'||!v.virt)?'<button type="button" class="b d" data-act="delses">Excluir</button>':''}<span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Salvar</button></footer>
  </form>`;show();
}
function openIt(id,pre){
  const x=id?S.pt.find(y=>y.id===id):null;if(id&&!x)return;M={k:'i',id:id||uid(),novo:!x,o:x,ses:x?x.reuniao:S.rs};
  const v=x||{processo:'',assunto:'',interessado:'',origem:'',unidade:'',relator:(pre&&pre.relator)||'',situacao:'pautado',decisao:'',votacao:'',obs:''};
  const G=colEdita(),dis=G?'':'disabled',ses=sessoes().find(y=>y.id===M.ses),fase=!!ses&&(ses.data<=hoje()||ses.status==='realizada'||(x&&x.situacao&&x.situacao!=='pautado'));
  const rels=[...new Set([PGN,...S.pt.map(y=>y.relator).filter(Boolean)])];
  md.innerHTML=`<header><h2>${M.novo?'Incluir processo na pauta':'Processo em pauta'}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>
  <form class="f" id="fi">
   <fieldset><legend>Preparar pauta</legend>
   <label>Nº do processo<input name="processo" required maxlength="80" ${dis} value="${esc(v.processo)}" placeholder="PGE-PRO-2026/00000"></label>
   <label>Assunto / ementa<textarea name="assunto" rows="2" required maxlength="2000" ${dis}>${esc(v.assunto)}</textarea></label>
   <div class="r2"><label>Interessado<input name="interessado" maxlength="200" ${dis} value="${esc(v.interessado)}"></label><label>Unidade de origem<select name="unidade" ${dis}><option value="">—</option>${opt(sortU().map(u=>[u.id,u.nome]),v.unidade)}</select></label></div>
   <label>Relator<div class="inl"><input name="relator" list="rels" maxlength="120" ${dis} value="${esc(v.relator)}" placeholder="Nome do Procurador relator">${G?'<button type="button" class="b" data-act="relpg">Procurador-Geral</button>':''}</div><datalist id="rels">${rels.map(r=>`<option value="${esc(r)}">`).join('')}</datalist></label>
   <label>Observações<input name="obs" maxlength="500" ${dis} value="${esc(v.obs)}"></label>
   </fieldset>
   ${fase?`<fieldset><legend>Resultado da reunião</legend><label>Situação<select name="situacao" ${dis}>${opt(Object.entries(SIT),v.situacao||'pautado')}</select></label><label>Decisão<textarea name="decisao" rows="3" maxlength="4000" ${dis}>${esc(v.decisao)}</textarea></label><label>Votação<input name="votacao" maxlength="120" ${dis} value="${esc(v.votacao)}" placeholder="Ex.: unânime; 8 x 2"></label></fieldset>`:'<p class="hint" style="margin:0">Situação, decisão e votação são registradas a partir da data da reunião.</p>'}
   ${G?`<footer>${M.novo?'':'<button type="button" class="b d" data-act="delit">Excluir</button>'+(fase?'<button type="button" class="b" data-act="proxit">Levar à próxima reunião</button>':'<button type="button" class="b" data-act="retit">Retirar de pauta</button>')}<span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Salvar</button></footer>`:'<footer><span></span><button type="button" class="b" data-act="fechar">Fechar</button></footer>'}
  </form>`;show();
}
function itData(){const fd=new FormData($('#fi')),g0=k=>String(fd.get(k)??'').trim(),O=M.o||{},g=k=>['situacao','decisao','votacao'].includes(k)&&!fd.has(k)?String(O[k]||''):g0(k);
  return{...O,reuniao:O.reuniao||M.ses,processo:g('processo'),assunto:g('assunto'),interessado:g('interessado'),unidade:g('unidade'),relator:g('relator'),situacao:g('situacao')||'pautado',decisao:g('decisao'),votacao:g('votacao'),obs:g('obs'),ordem:O.ordem??(itensDe(M.ses).reduce((m,y)=>Math.max(m,y.ordem||0),0)+1),criado:O.criado||new Date().toISOString(),atualizado:new Date().toISOString(),exemplo:!!O.exemplo}}
function txtPauta(x,res){const it=itensDe(x.id).filter(y=>res||y.situacao!=='retirado'),d=pd(x.data);
  let t='PROCURADORIA-GERAL DO ESTADO DE MATO GROSSO\nCOLÉGIO DE PROCURADORES\n\n'+(res?'RESULTADO DA ':'PAUTA DA ')+sesNome(x).toUpperCase()+'\nData: '+longD(d)+(x.hora?', às '+x.hora:'')+(x.local?'\nLocal: '+x.local:'')+'\nPresidência: Procurador-Geral do Estado\n\n';
  it.forEach((y,i)=>{t+=(i+1)+'. Processo nº '+(y.processo||'—')+' — '+(y.assunto||'')+(y.interessado?'\n   Interessado: '+y.interessado:'')+'\n   Relator: '+(y.relator||'a designar');
    if(res)t+='\n   Situação: '+(SIT[y.situacao]||'Pautado')+(y.decisao?'\n   Decisão: '+y.decisao:'')+(y.votacao?' ('+y.votacao+')':'');t+='\n\n'});
  return t+(it.length?'':'Sem processos em pauta.\n')}
async function copiar(t){try{await navigator.clipboard.writeText(t);toast('Texto copiado')}catch(_){M={k:'cp'};md.innerHTML=`<header><h2>Copie o texto</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><div class="f" style="padding:18px 20px"><textarea class="copyta" readonly>${esc(t)}</textarea></div>`;show();setTimeout(()=>{const a=md.querySelector('textarea');a.focus();a.select()},50)}}

/* ---------- PANORAMA DA SUB ---------- */
function gantt(l){if(!l.length)return'<div class="nada">Nenhuma meta com prazo.</div>';
  const t=pd(hoje()),st=o=>{const c=o.criado?new Date(o.criado):new Date();return new Date(c.getFullYear(),c.getMonth(),c.getDate())};
  let a=new Date(Math.min(t,...l.map(st))),b=new Date(Math.max(t,...l.map(o=>pd(o.prazo))));a=addD(a,-2);b=addD(b,4);const span=(b-a)||1,pos=d=>Math.max(0,Math.min(100,(d-a)/span*100)),tp=pos(t);
  const ticks=[];for(let m=new Date(a.getFullYear(),a.getMonth()+1,1);m<b;m=new Date(m.getFullYear(),m.getMonth()+1,1))ticks.push(m);
  const step=Math.ceil(ticks.length/8)||1;
  return `<div class="gan"><div class="gr gh"><span class="hint">Meta</span><div class="gt">${ticks.filter((_,i)=>i%step===0).map(m=>`<span style="left:${pos(m)}%">${MES[m.getMonth()].slice(0,3)}/${String(m.getFullYear()).slice(2)}</span>`).join('')}</div></div>
  ${l.map(o=>{const s0=pos(st(o)),e0=pos(pd(o.prazo)),r=ritmo(o),p=prog(o).p;return `<div class="gr"><button class="gl" data-obj="${esc(o.id)}">${esc(o.titulo)}</button><div class="gt" title="${esc(fmtL(o.prazo))} · ${p}%"><div class="gb" style="left:${s0}%;width:${Math.max(1.5,e0-s0)}%"><i style="width:${p}%;background:${r[2]}"></i></div><i class="gtd" style="left:${tp}%"></i></div></div>`}).join('')}
  <p class="hint" style="margin:8px 0 0">Cada barra vai da criação ao prazo da meta; o preenchimento é o quanto já foi cumprido. A linha vermelha é hoje.</p></div>`}
function subv(){
  const us=sortU();if(!S.gab&&S.mu)S.su=S.mu;if(!S.su||!us.some(u=>u.id===S.su))S.su=(us.find(u=>ativos(S.o.filter(o=>o.unidade===u.id)).length)||us[0]||{}).id||'';
  if(!S.su)return hero('Panorama da Subprocuradoria','Nenhuma unidade cadastrada',{body:'<div class="acts"><button class="wbtn" data-go="unidades">Cadastrar unidades</button></div>'});
  const u=U(S.su),os=S.o.filter(o=>o.unidade===S.su),at=ativos(os),t=hoje();
  const venc=at.filter(late).length,blq=at.filter(o=>o.status==='bloqueado').length,val=at.filter(o=>o.status==='revisao').length,sem=at.filter(o=>o.status!=='revisao'&&(semAt(o)??0)>7).length;
  const avg=at.length?Math.round(at.reduce((x,o)=>x+prog(o).p,0)/at.length):0;
  const body=`<div class="acts" style="align-items:center">${S.gab?'':'<span style="display:none">'}<select id="susel" aria-label="Escolher Subprocuradoria" style="background:#fff;color:#0d2740;border:0;border-radius:10px;padding:10px 14px;font-size:16px;font-weight:600;min-height:44px;max-width:100%">${us.map(x=>`<option value="${esc(x.id)}" ${x.id===S.su?'selected':''}>${esc((x.sigla?x.sigla+' — ':'')+x.nome)}</option>`).join('')}</select>${S.gab?'':'</span>'}${S.gab?`<button class="wbtn y" data-act="novoobj" data-un="${esc(S.su)}">＋ Nova meta para esta Sub</button><button class="wbtn" data-nrm="abrirde" data-de="sub">📚 Resoluções e Enunciados</button>`:''}</div><hr><div class="since"><span class="eye">Situação</span><span class="chip"><i class="dot" style="--c:#0a7cc0"></i><b>${at.length}</b> metas ativas</span><span class="chip"><i class="dot" style="--c:#1d8a5a"></i><b>${os.length-at.length} de ${os.length}</b> concluídas</span><span class="chip"><i class="dot" style="--c:#d0453a"></i><b>${venc}</b> vencidas</span><span class="chip"><i class="dot" style="--c:#f5b301"></i><b>${blq}</b> bloqueadas</span><span class="chip"><i class="dot" style="--c:#7c4dce"></i><b>${val}</b> aguardam validação</span><span class="chip"><i class="dot" style="--c:#8a97a6"></i><b>${sem}</b> sem atualização há +7 dias</span>${ultTxt(S.su).replace('class="rt','class="chip')}</div>${S.gab?'':`<div class="acts"><button class="wbtn" data-act="novoinf" data-un="${esc(S.su)}">📝 Novo informe da unidade</button><button class="wbtn" data-act="novorq" data-un="${esc(S.su)}">🤝 Requerer reunião PGE</button><button class="wbtn" data-nrm="abrirde" data-de="sub">📚 Resoluções e Enunciados</button></div>`}`;
  let h=hero(S.gab?'Panorama da Subprocuradoria':'Portal da Subprocuradoria',u.nome,{body});
  // metas por etapa
  const sst=S.sst||'';const cnt=c=>os.filter(o=>c[3].includes(o.status||'afazer')).length;
  const lst=(sst?os.filter(o=>(COLS.find(c=>c[0]===sst)||[,,,[]])[3].includes(o.status||'afazer')):at).slice().sort((a,b)=>ordP(a,b)||ritmo(b)[3]-ritmo(a)[3]||String(a.prazo||'9').localeCompare(String(b.prazo||'9')));
  const dist=[['ok','No ritmo','#1d8a5a'],['warn','Atenção','#d98a00'],['late','Em risco','#d0453a'],['val','A validar','#7c4dce']].map(x=>[...x,at.filter(o=>ritmo(o)[0]===x[0]).length]);
  h+=`<article class="card" style="margin-bottom:22px"><div class="ch"><h3>🎯 Metas da ${esc(u.sigla||u.nome)}</h3><span class="cnt">${os.length}</span></div>
   <div class="stg"><button data-sst="" aria-pressed="${!sst}" style="--c:#0a7cc0"><b>${at.length}</b><span>Ativas (todas as etapas)</span></button>${COLS.map(c=>`<button data-sst="${c[0]}" aria-pressed="${sst===c[0]}" style="--c:${c[2]}"><b>${cnt(c)}</b><span>${c[1]}</span></button>`).join('')}</div>
   ${at.length?`<div class="dist"><div class="ln" style="display:flex;justify-content:space-between;gap:10px;font-size:14px;color:var(--mut)"><span>Ritmo das metas ativas</span><span>Avanço médio: <b style="color:var(--ink)">${avg}%</b></span></div><div class="prog">${dist.filter(x=>x[3]).map(x=>`<i style="width:${x[3]/at.length*100}%;background:${x[2]}" title="${x[1]}: ${x[3]}"></i>`).join('')}</div><div class="mm">${dist.map(x=>`<span class="rt ${x[0]}">${x[3]} ${x[1].toLowerCase()}</span>`).join('')}</div></div>`:''}
   ${lst.length?lst.map(o=>mrow(o)).join(''):'<div class="nada">Nenhuma meta nesta etapa.</div>'}</article>`;
  // gantt
  h+=`<article class="card" style="margin-bottom:22px"><div class="ch"><h3>📆 Linha do tempo das metas ativas</h3></div>${gantt(at.filter(o=>o.prazo).sort((a,b)=>String(a.prazo).localeCompare(String(b.prazo))))}</article>`;
  // marcos + andamentos
  const mks=[];for(const o of at)if(medOf(o)==='mar')for(const m of mrc(o))if(!m.ok)mks.push({o,m});mks.sort((a,b)=>String(a.m.prazo||'9').localeCompare(String(b.m.prazo||'9')));
  const ands=S.a.filter(x=>os.some(o=>o.id===x.obj)).sort((a,b)=>String(b.em).localeCompare(String(a.em))).slice(0,15);
  const infs=S.inf.filter(i=>i.unidade===S.su).sort((a,b)=>String(b.criado).localeCompare(String(a.criado))).slice(0,12);
  const dts=S.det.filter(d=>d.unidade===S.su).sort((a,b)=>(a.status==='cumprida')-(b.status==='cumprida')||String(a.prazo||'9').localeCompare(String(b.prazo||'9'))).slice(0,15);
  h+=`<div class="s2"><article class="card"><div class="ch"><h3>📝 Informes da unidade</h3><span class="cnt">${infs.length}</span>${S.gab?'':`<button class="ob" data-act="novoinf" data-un="${esc(S.su)}">＋ Novo</button><button class="ob" data-act="novorq" data-un="${esc(S.su)}">🤝 Requerer reunião PGE</button>`}</div>${infs.length?`<ul class="list">${infs.map(i=>`<li data-inf="${esc(i.id)}"><span class="t">${esc(i.titulo)}</span><span class="m">${i.tipo==='decisao'?`<span class="rt ${i.status==='decidido'?'ok':'late'}">${i.status==='decidido'?'Decisão tomada':'Aguarda decisão'}</span>`:`<span class="rt ${CLS[i.classe||'ciencia'][1]}">${CLS[i.classe||'ciencia'][0]}</span>`}<span>${fmt(ds(new Date(i.criado)))}</span>${i.status==='arquivado'?'<span>arquivado</span>':''}</span></li>`).join('')}</ul>`:'<div class="nada">Nenhum informe registrado.</div>'}</article>
   <article class="card"><div class="ch"><h3>📌 Determinações do gabinete</h3><span class="cnt">${dts.filter(d=>d.status!=='cumprida').length}</span></div>${dts.length?`<ul class="list">${dts.map(d=>`<li data-det="${esc(d.id)}"><span class="t">${esc(d.texto)}</span><span class="m"><span class="rt ${d.status==='cumprida'?'ok':detVenc(d)?'late':'warn'}">${d.status==='cumprida'?'Cumprida':detVenc(d)?'Vencida':'Pendente'}</span>${d.prazo?`<span>até ${fmt(d.prazo)}</span>`:''}${d.responsavel?`<span>${esc(d.responsavel)}</span>`:''}</span></li>`).join('')}</ul>`:'<div class="nada">Nenhuma determinação para esta unidade.</div>'}</article></div>`;
  h+=`<div class="s2"><article class="card"><div class="ch"><h3>🚩 Próximos marcos</h3><span class="cnt">${mks.length}</span></div>${mks.length?`<ul class="list">${mks.slice(0,12).map(({o,m})=>`<li data-obj="${esc(o.id)}"><span class="t">${esc(m.t)}</span><span class="m"><span class="${m.prazo&&m.prazo<t?'late':''}">${m.prazo?(m.prazo<t?'Atrasado · ':'Até ')+fmt(m.prazo):'Sem data'}</span><span>${esc(o.titulo)}</span></span></li>`).join('')}</ul>`:'<div class="nada">Nenhum marco pendente.</div>'}</article>
   <article class="card"><div class="ch"><h3>💬 Andamentos recentes</h3><span class="cnt">${ands.length}</span></div>${ands.length?`<ul class="list">${ands.map(x=>{const o=os.find(y=>y.id===x.obj)||{};return `<li data-obj="${esc(o.id||'')}"><span class="t">${esc(o.titulo||'')}</span><span>${esc(x.texto)}</span>${x.prox?`<span class="nx">➜ ${esc(x.prox)}</span>`:''}${x.imped?`<span class="nx late">🚧 ${esc(x.imped)}</span>`:''}<span class="m"><span>${esc(nm(x.autor))}</span><span>${x.em?esc(new Date(x.em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})):''}</span></span></li>`}).join('')}</ul>`:'<div class="nada">Nenhum andamento registrado.</div>'}</article></div>`;
  // reuniões pedidas ao PGE
  const rqs=(S.rq||[]).filter(q=>q.unidade===S.su).sort((a,b)=>String(b.criado||'').localeCompare(String(a.criado||''))).slice(0,12);
  h+=`<article class="card" style="margin-bottom:22px"><div class="ch"><h3>🤝 Reuniões pedidas ao Procurador-Geral</h3><span class="cnt">${rqs.length}</span>${S.gab?'':`<button class="ob" data-act="novorq" data-un="${esc(S.su)}">＋ Requerer reunião</button>`}</div>${rqs.length?`<ul class="list">${rqs.map(q=>`<li data-rq="${esc(q.id)}"><span class="t">${esc(String(q.assunto||'').slice(0,160))}</span><span class="m">${rqTag(q)}<span>${fmtL(q.data)} às ${esc(q.hora)}</span>${q.status==='aguardando_sub'?`<span>pedido para ${fmt(q.dataPedida)} às ${esc(q.horaPedida)}</span>`:''}</span></li>`).join('')}</ul>`:'<div class="nada">Nenhuma reunião pedida.</div>'}</article>`;
  // colégio + agenda
  const sesById=id=>sessoes().find(y=>y.id===id);
  const pts=S.pt.filter(x=>x.unidade===S.su).sort((a,b)=>String((sesById(b.reuniao)||{}).data).localeCompare(String((sesById(a.reuniao)||{}).data))).slice(0,12);
  const evs=S.e.filter(e=>!e.agenda&&e.unidade===S.su&&e.data>=t).sort((a,b)=>String(a.data+a.ini).localeCompare(String(b.data+b.ini))).slice(0,12);
  h+=`<div class="s2"><article class="card"><div class="ch"><h3>🏛️ Processos no Colégio</h3><span class="cnt">${pts.length}</span></div>${pts.length?`<ul class="list">${pts.map(x=>{const r=sesById(x.reuniao);return `<li data-it="${esc(x.id)}"><span class="t">Processo nº ${esc(x.processo||'—')}</span><span>${esc(x.assunto||'')}</span><span class="m"><span>${r?fmtL(r.data):''}</span><span class="sit ${esc(x.situacao||'pautado')}">${esc(SIT[x.situacao]||'Pautado')}</span><span>Relator: ${esc(x.relator||'a designar')}</span></span></li>`}).join('')}</ul>`:'<div class="nada">Nenhum processo da unidade nas pautas.</div>'}</article>
   ${S.gab?'':'<!--'}<article class="card"><div class="ch"><h3>📅 Compromissos com a unidade</h3><span class="cnt">${evs.length}</span></div>${evs.length?`<ul class="list">${evs.map(e=>`<li data-ev="${esc(e.id)}"><span class="t">${esc(e.titulo)}</span><span class="m"><span>${fmtL(e.data)}${e.diaTodo?'':' · '+esc(e.ini)}</span>${e.local?`<span>📍 ${esc(e.local)}</span>`:''}</span></li>`).join('')}</ul>`:'<div class="nada">Nenhum compromisso futuro vinculado a esta unidade.</div>'}</article>${S.gab?'':'-->'}</div>`;
  h+=`<p style="text-align:center;margin:8px 0 0"><button class="lk" data-go="unidades" style="color:var(--mut);font-weight:500">⚙️ ${S.gab?'Configurar unidades, pessoas, dados de exemplo e instalação':'Meu PIN e instalação no computador ou iPhone'}</button></p>`;
  return h;
}

/* ---------- UNIDADES ---------- */
function unidades(){
  if(!S.gab){let h=hero('Configuração','Meu acesso',{body:`<p style="margin:12px 0 0;color:#cfe0ef">Unidade: <b>${esc(U(S.mu).nome)}</b></p>`});
    h+=`${minhaSenha()}`;
    h+=ajudaPwaHtml();return h}
  const us=sortU(),ex=[...S.u,...S.o,...S.a,...S.e,...S.inf,...S.det].filter(x=>x.exemplo).length;
  let h=hero('Configuração','Subprocuradorias e setores',{body:`<div class="acts"><button class="wbtn y" data-act="novaund">＋ Nova unidade</button></div>`});
  h+=`<div class="ul">${us.length?us.map(u=>`<div class="urow"><span class="nm"><i class="dot" style="--c:${esc(u.cor)};width:14px;height:14px"></i>${esc(u.nome)} <small>${esc(u.sigla||'')}</small></span><small>${S.o.filter(o=>o.unidade===u.id).length} objetivos</small><button class="b" data-und="${esc(u.id)}">Editar</button></div>`).join(''):'<div class="help nada">Nenhuma unidade cadastrada.</div>'}</div>`;
  const mbs=(S.mb||[]).slice().sort((a,b)=>String(U(a.unidade).sigla).localeCompare(String(U(b.unidade).sigla)));
  h+=`<div class="help"><h3>Pessoas das Subprocuradorias</h3><p>Quem entra como Colaborador escolhe a própria unidade no primeiro acesso. Aqui você confere e corrige.</p>${mbs.length?`<div class="ul" style="margin:10px 0 0">${mbs.map(m=>`<div class="urow"><span class="nm">${esc(nm(m.id))}</span><select data-mbu="${esc(m.id)}" style="border:1px solid var(--ln);border-radius:10px;padding:8px 10px;font-size:15px;background:var(--card);color:var(--ink)">${opt(sortU().map(u=>[u.id,u.sigla||u.nome]),m.unidade)}</select><small>desde ${m.criado?fmt(ds(new Date(m.criado))):'—'}</small></div>`).join('')}</div>`:'<p class="hint">Ninguém das Subprocuradorias acessou ainda.</p>'}</div>`;
  if(ex)h+=`<div class="help"><h3>Dados de exemplo</h3><p>Há ${ex} registro(s) de demonstração no sistema. Remova-os quando começar a usar com dados reais.</p><button class="b d" style="border:1px solid var(--ln)" data-act="limparex">Remover dados de exemplo</button></div>`;
  h+=`${minhaSenha()}`;
  h+=ajudaPwaHtml();
  return h;
}

/* ---------- RENDER ---------- */
function render(){
  if(!S.gab&&!S.prev){const m=(S.mb||[]).find(x=>x.id===S.me);S.mu=(S.sess&&S.sess.perfil==='sub'&&S.sess.unidade)||(m?m.unidade:(S.muLocal||''))}
  if(!S.gab&&['painel','usuarios','extensao'].includes(S.view)){S.view='sub';if(location.hash!=='#sub')history.replaceState(null,'','#sub')}
  for(const b of document.querySelectorAll('#nav button')){b.setAttribute('aria-current',b.dataset.go===S.view);if(b.dataset.go==='painel')b.hidden=!S.gab;if(b.dataset.go==='sub'){b.title=S.gab?'Panorama por Subprocuradoria':'Minha Subprocuradoria';const sp=b.querySelector('span');if(sp)sp.textContent=S.gab?'Sub':'Minha Sub'}}
  cfgSync();
  if(!S.gab&&!S.prev&&S.ready&&!S.mu&&!S.locked&&!(M&&M.k==='mu')&&S.u.length)openMu();
  const f={painel,quadro,agenda,historico,obsidian,pdf:pdfV,contratos,colegio,sub:subv,unidades,usuarios:usuariosV,extensao:extensaoV}[S.view]||painel;
  const tgw=$('.tgw'),sc=tgw?tgw.scrollTop:null;
  // Mantém o foco e o cursor de um campo de busca quando a tela é redesenhada.
  const ae=document.activeElement,aid=ae&&ae.id&&ae.closest&&ae.closest('#main')?ae.id:'',asel=aid&&'selectionStart' in ae?ae.selectionStart:null;
  $('#main').innerHTML=f();
  if(aid){const n2=document.getElementById(aid);if(n2){n2.focus();if(asel!=null)try{n2.setSelectionRange(asel,asel)}catch(_){}}}
  const n=$('.tgw');if(n)n.scrollTop=sc!=null&&S.keepSc?sc:(8-H0)*PX;S.keepSc=false;
  if(M&&M.k==='o'&&!M.novo)drawHist();
  if(M&&M.k==='av')drawAv();
  if(LV()&&S.sess&&!S.gchk){S.gchk=true;gWatchL()}
  if(S.gon)gWatch();
  notifCheck();
  const n2=urg(),bd=$('#bd');bd.hidden=!n2;bd.textContent=n2>99?'99+':n2;
  if(S.ready&&!S.banDone&&n2&&(S.gab||S.mu)){S.banDone=true;S.ban=n2}
  if(S.prev){const b=document.createElement('div');b.className='pvbar';b.innerHTML=`Perfil: Portal da Subprocuradoria<select id="pvu" aria-label="Subprocuradoria">${opt(sortU().map(u=>[u.id,u.sigla||u.nome]),S.mu)}</select>`;$('#main').prepend(b)}
  if(S.ban){const b=document.createElement('div');b.className='banner';b.innerHTML=`<span>🔔 Você tem ${S.ban} aviso(s) de prazo ou andamento.</span><button class="b p" data-act="avisos">Ver avisos</button><button class="b" data-act="fecharban">Dispensar</button>`;$('#main').prepend(b)}
  names();
}
// Grupo "Configurações" do menu: abre sozinho ao entrar numa das suas telas e só mostra para o Gabinete.
function cfgSync(){const w=$('#ncfg');if(!w)return;w.hidden=!S.gab;if(S.view!==S.cfgView){S.cfgView=S.view;if(S.view==='extensao')S.cfg=true}
  const g=$('#ngrp'),sb=$('#nsub');if(g)g.setAttribute('aria-expanded',!!S.cfg);if(sb)sb.hidden=!S.cfg}
function go(v){S.view=v;if(location.hash!=='#'+v)history.replaceState(null,'','#'+v);render();scrollTo(0,0)}
function names(){
  if(!S.usr)return;const ids=[...new Set(S.a.map(x=>x.autor).filter(Boolean))].filter(i=>!S.asked.has(i));
  if(!ids.length)return;ids.forEach(i=>S.asked.add(i));
  S.usr.profiles(ids).then(ps=>{let ch=false;for(const i of ids){const n=ps&&ps[i]&&ps[i].name;if(n){S.names[i]=n;ch=true}}if(ch)render()}).catch(()=>{});
}

/* ---------- MODAIS ---------- */
let M=null;
const ov=$('#ov'),md=$('#md');
function show(){ov.classList.add('on');setTimeout(()=>{const i=md.querySelector('input:not([type=checkbox]),textarea');if(i&&innerWidth>700)i.focus()},30)}
function hide(){const wasAv=M&&M.k==='av';ov.classList.remove('on');M=null;md.innerHTML='';if(wasAv){markSeen().then(render)}}
const opt=(arr,v)=>arr.map(([k,n])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(n)}</option>`).join('');

const findO=id=>S.o.find(x=>x.id===id)||(S.oa||[]).find(x=>x.id===id);
function sumMeta(o){const pg=prog(o),r=ritmo(o),e=esp(o),tick=e!=null&&!['concluido','revisao'].includes(o.status);
  return `<div class="msum"><div class="mm">${utag(o.unidade)}<span class="rt ${r[0]}">${r[1]}</span><span>${esc(quando(o))}${o.prazo?' ('+fmtL(o.prazo)+')':''}</span>${o.prazoOriginal?`<span>prazo original ${fmt(o.prazoOriginal)}</span>`:''}${o.resp?`<span>👤 ${esc(o.resp)}</span>`:''}</div><div class="mb"><span class="bar"><i style="width:${pg.p}%;background:${r[2]}"></i>${tick?`<em style="left:${e}%"></em>`:''}</span><b>${pg.p}%</b></div><div class="mm"><span>${esc(pg.txt)}</span>${tick?`<span>Esperado hoje: ${e}% (estimativa)</span>`:''}</div>${o.desc?`<span class="hint">${esc(o.desc)}</span>`:''}</div>`}
function openObj(id,pre={}){
  if(!id)return openDef(null,pre);
  const o=findO(id);if(!o)return;
  M={k:'o',id,o,ms:mrc(o).map(c=>({...c}))};
  const med=medOf(o),i=o.ind||{},px=o.prox||{},bq=o.bloq||{},st=pre.status||(o.status==='concluido'?'andamento':o.status),done=o.status==='concluido';
  const sts=[['afazer','Ainda não iniciada'],['andamento','Em andamento'],['bloqueado','Bloqueada (há impedimento)'],['revisao','Finalizado · enviar ao gabinete']];
  const ed=S.gab?'<button type="button" class="b" data-act="editdef">Editar definição da meta</button>':'';
  md.innerHTML=`<header><h2>${esc(o.titulo)}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>
  <form class="f" id="fo" novalidate>${sumMeta(o)}
   ${o.status==='revisao'&&S.gab?`<div class="valbox"><b>A unidade informou que a meta foi entregue.</b><span class="hint">Valide para concluir, ou devolva explicando o que falta.</span><input id="jdev" placeholder="Se for devolver: o que falta?" maxlength="500" style="border:1px solid var(--ln);border-radius:10px;padding:10px 12px;font-size:16px;background:var(--card)"><div class="da"><button type="button" class="b p" data-act="validar">✅ Validar entrega</button><button type="button" class="b" data-act="devolver">↩️ Devolver à unidade</button></div></div>`:''}
   ${done?`<p class="hint" style="margin:0">${o.arquivada?'🗄️ Meta arquivada'+(o.arquivadaEm?' em '+fmt(ds(new Date(o.arquivadaEm))):'')+'. ':''}Meta concluída e validada pelo gabinete${o.validadoEm?' em '+fmt(ds(new Date(o.validadoEm))):''}.</p><footer>${S.gab?(o.arquivada?'<button type="button" class="b" data-act="desarq">↩️ Desarquivar</button>':'<button type="button" class="b p" data-act="arquivar">🗄️ Arquivar meta</button>'):''}${ed}<span></span><button type="button" class="b" data-act="fechar">Fechar</button></footer>`:`
   <fieldset><legend>Atualizar andamento</legend>
    <label>O que avançou<textarea name="texto" rows="3" maxlength="2000" placeholder="O que foi feito desde a última atualização"></textarea></label>
    ${med==='ind'?`<label>Valor atual${i.un?' ('+esc(i.un)+')':''} <span class="hint">meta: ${fN(i.alvo)} · inicial: ${fN(i.ini)}</span><input name="atual" inputmode="decimal" value="${esc(i.atual??'')}"></label>`:''}
    ${med==='mar'?`<div><b style="font-size:13.5px;color:var(--mut)">Marque os marcos cumpridos</b><ul class="mk" id="mk" style="margin-top:6px"></ul></div>`:''}
    ${med==='est'?`<label>Percentual estimado: <output id="pv">${+o.progresso||0}%</output><input type="range" name="progresso" min="0" max="100" step="5" value="${+o.progresso||0}"></label>`:''}
    <div class="r2"><label>Próximo passo<input name="proxt" maxlength="200" value="${esc(px.t||'')}"></label><label>Até<input type="date" name="proxd" value="${esc(px.data||'')}"></label></div>
    <div class="r2"><label>Previsão de cumprir o prazo (${fmt(o.prazo)})<select name="previsao">${opt(Object.entries(PREV),o.previsao||'sim')}</select></label><label>Situação<select name="status">${opt(sts,st)}</select></label></div>
    <div id="bqbox" class="r2" ${st==='bloqueado'?'':'hidden'}><label>O que impede o avanço<input name="bmot" maxlength="300" value="${esc(bq.motivo||'')}"></label><label>Quem pode resolver<select name="bquem">${opt(Object.entries(QUEM).map(([k,x])=>[k,x[0].toUpperCase()+x.slice(1)]),bq.quem||'gabinete')}</select></label></div>
   </fieldset>
   <footer>${ed}<span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Registrar atualização</button></footer>`}
   <div><b>Histórico</b><ol class="hist" id="hist" style="margin-top:8px"></ol></div>
  </form>`;
  drawMk();drawHist();show();
}
function openDef(id,pre={}){
  const o=id?findO(id):null;if(id&&!o)return;
  M={k:'d',id:id||uid(),novo:!o,o,ms:mrc(o||{}).map(c=>({...c})),pst:pre.status||'afazer'};
  const v=o||{titulo:'',desc:'',unidade:pre.unidade||S.f||(sortU()[0]||{}).id||'',resp:'',prazo:'',prioridade:'media',med:'ind',ind:{un:'',ini:0,alvo:null}};
  const med=v.med||medOf(v),i=v.ind||{};
  md.innerHTML=`<header><h2>${M.novo?'Nova meta':'Definição da meta'}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>
  <form class="f" id="fdef" novalidate>
   <label>Meta (resultado pretendido)<input name="titulo" maxlength="200" value="${esc(v.titulo)}" placeholder="Ex.: Reduzir em 20% o estoque de execuções fiscais paradas"></label>
   <div class="r2"><label>Subprocuradoria<select name="unidade">${opt(sortU().map(u=>[u.id,u.sigla?u.sigla+' — '+u.nome:u.nome]),v.unidade)}</select></label><label>Responsável na unidade<input name="resp" maxlength="120" value="${esc(v.resp||'')}"></label></div>
   <div class="r2"><label>Prazo da meta${v.prazoOriginal?` <span class="hint">(original ${fmt(v.prazoOriginal)})</span>`:''}<input type="date" name="prazo" value="${esc(v.prazo)}"></label><label>Prioridade<select name="prioridade">${opt(Object.entries(PRI),v.prioridade||'media')}</select></label></div>
   <label id="ljpz" hidden>Justificativa da alteração de prazo<input name="jpz" maxlength="300" placeholder="Por que o prazo mudou?"></label>
   <fieldset><legend>Como o avanço será medido</legend>
    <label>Forma de medir<select name="med">${opt(Object.entries(MED),med)}</select></label>
    <div data-m="ind" ${med==='ind'?'':'hidden'} class="r2"><label>Unidade de medida<input name="un" maxlength="40" value="${esc(i.un||'')}" placeholder="processos, pareceres, R$…"></label><label>Valor inicial<input name="ini" inputmode="decimal" value="${esc(i.ini??'')}"></label><label>Meta (alvo)<input name="alvo" inputmode="decimal" value="${esc(i.alvo??'')}"></label></div>
    <div data-m="mar" ${med==='mar'?'':'hidden'}><ul class="mk" id="mk"></ul><div class="inl" style="margin-top:8px"><input id="nmk" placeholder="Novo marco (entrega intermediária)" maxlength="200"><input id="nmkd" type="date" style="max-width:170px"><button type="button" class="b" data-act="addmk">Adicionar</button></div></div>
    <p data-m="est" ${med==='est'?'':'hidden'} class="hint" style="margin:0">A unidade informará um percentual estimado, que aparecerá como “estimado” no painel.</p>
   </fieldset>
   <label>Orientação do gabinete<textarea name="desc" rows="2" maxlength="4000">${esc(v.desc||'')}</textarea></label>
   <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" name="prio" ${v.prioritaria?'checked':''} style="width:20px;height:20px"> ★ Meta prioritária da unidade <span class="hint">(recomendado: até 5 por unidade)</span></label>
   <footer>${M.novo?'':'<button type="button" class="b d" data-act="delobj">Excluir meta</button>'}<span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Salvar meta</button></footer>
  </form>`;drawMk();show();
}
function drawMk(){const ul=$('#mk');if(!ul)return;const G=M.k==='d';ul.innerHTML=M.ms.map((c,i)=>`<li class="${c.ok?'ok':''}"><input type="checkbox" data-mk="${i}" ${c.ok?'checked':''} aria-label="Marco cumprido"><span class="tx">${esc(c.t)}</span><span class="dt">${c.prazo?fmt(c.prazo):''}</span>${G?`<button type="button" class="x" data-rmmk="${i}" aria-label="Remover marco">✕</button>`:'<span></span>'}</li>`).join('')||'<li style="display:block;color:var(--mut);font-size:14px">Nenhum marco definido.</li>'}
function drawHist(){const ol=$('#hist');if(!ol||!M)return;const l=S.a.filter(x=>x.obj===M.id).sort((x,y)=>String(y.em).localeCompare(String(x.em)));
  ol.innerHTML=l.map(x=>`<li><div>${esc(x.texto)}</div>${x.atual!=null?`<div class="m">Valor informado: ${fN(x.atual)}</div>`:''}${x.prox?`<div class="m">➜ Próximo passo: ${esc(x.prox)}</div>`:''}${x.imped?`<div class="m late">🚧 Impedimento: ${esc(x.imped)}</div>`:''}<div class="m">${esc(nm(x.autor))} · ${x.em?esc(new Date(x.em).toLocaleString('pt-BR')):''}${x.progresso!=null?' · '+(+x.progresso)+'%':''}${x.status?' · '+esc((SN[x.status]||[])[1]||''):''}</div></li>`).join('')||'<li style="border:0;color:var(--mut)">Nenhum andamento ainda.</li>'}
async function logA(obj,texto,d,extra={}){return put('andamentos',uid(),{obj,texto,progresso:d.progresso,status:d.status,autor:S.me||null,em:new Date().toISOString(),exemplo:false,...extra})}
async function saveUpd(){
  const f=$('#fo'),O=M.o,fd=new FormData(f),g=k=>String(fd.get(k)??'').trim();
  const tx=g('texto');if(!tx){toast('Descreva o que avançou');f.elements.texto.focus();return}
  const st=g('status');if(st==='bloqueado'&&!g('bmot')){toast('Informe o que impede o avanço');f.elements.bmot.focus();return}
  const med=medOf(O),d={...O};delete d.id;delete d.checklist;
  if(med==='ind')d.ind={...(O.ind||{}),atual:num(g('atual'))};
  if(med==='mar')d.marcos=M.ms;
  d.prox={t:g('proxt'),data:g('proxd')};d.status=st;d.previsao=g('previsao')||'sim';d.bloq=st==='bloqueado'?{motivo:g('bmot'),quem:g('bquem')||'gabinete'}:null;
  d.progresso=med==='est'?(+g('progresso')||0):prog(d).p;d.atualizado=new Date().toISOString();
  if(!await put('objetivos',M.id,d))return;
  const mud=(O.status!==st?' — situação: '+SN[O.status][1]+' → '+SN[st][1]:'')+((O.previsao||'sim')!==d.previsao?' — previsão de prazo: '+PREV[d.previsao]:'');
  await logA(M.id,tx+mud,d,{atual:med==='ind'?d.ind.atual:null,prox:d.prox.t||null,imped:st==='bloqueado'?d.bloq.motivo:null});
  hide();toast(st==='revisao'?'Entrega enviada ao gabinete para validação':'Atualização registrada');
}
async function saveDef(){
  const f=$('#fdef'),O=M.o,fd=new FormData(f),g=k=>String(fd.get(k)??'').trim(),now=new Date().toISOString();
  if(!g('titulo')){toast('Informe a meta');f.elements.titulo.focus();return}
  if(!g('prazo')){toast('Informe o prazo da meta');f.elements.prazo.focus();return}
  const med=g('med');
  if(med==='ind'&&num(g('alvo'))==null){toast('Informe o valor-alvo');f.elements.alvo.focus();return}
  if(med==='mar'&&!M.ms.length){toast('Cadastre ao menos um marco');$('#nmk').focus();return}
  const pzMud=O&&O.prazo&&g('prazo')!==O.prazo,jpz=g('jpz');
  if(pzMud&&!jpz){toast('Justifique a alteração de prazo');$('#ljpz').hidden=false;f.elements.jpz.focus();return}
  const d={...(O||{})};delete d.id;delete d.checklist;
  Object.assign(d,{prioritaria:fd.get('prio')==='on',titulo:g('titulo'),unidade:g('unidade'),resp:g('resp'),prazo:g('prazo'),prioridade:g('prioridade'),med,desc:g('desc'),marcos:M.ms,atualizado:now,criado:(O&&O.criado)||now,exemplo:!!(O&&O.exemplo)});
  if(med==='ind'){const ini=num(g('ini'))??0,oa=O&&O.ind&&O.ind.atual!=null?O.ind.atual:null;d.ind={un:g('un'),ini,alvo:num(g('alvo')),atual:oa??ini}}
  if(!O){d.status=M.pst;d.prox={t:'',data:''};d.bloq=null;d.progresso=0}
  if(pzMud)d.prazoOriginal=O.prazoOriginal||O.prazo;
  d.progresso=med==='est'?(+d.progresso||0):prog(d).p;
  if(!await put('objetivos',M.id,d))return;
  if(!O)await logA(M.id,'Meta criada pelo gabinete com prazo em '+fmtL(d.prazo)+'.',d);
  else{if(pzMud)await logA(M.id,'Prazo alterado de '+fmt(O.prazo)+' para '+fmt(d.prazo)+'. Justificativa: '+jpz,d);else await logA(M.id,'Definição da meta ajustada pelo gabinete.',d)}
  hide();toast('Meta salva');
}
async function validar(id){const o=S.o.find(x=>x.id===id);if(!o)return false;const d={...o,status:'concluido',progresso:100,validadoEm:new Date().toISOString(),atualizado:new Date().toISOString(),bloq:null};delete d.id;
  if(!await put('objetivos',id,d))return false;await logA(id,'✅ Entrega validada pelo gabinete.',d);toast('Entrega validada');return true}
async function devolver(id,tx){const o=S.o.find(x=>x.id===id);if(!o)return false;const d={...o,status:'andamento',atualizado:new Date().toISOString()};delete d.id;d.progresso=medOf(d)==='est'?(+d.progresso||0):prog(d).p;
  if(!await put('objetivos',id,d))return false;await logA(id,'↩️ Entrega devolvida pelo gabinete: '+tx,d);toast('Devolvida à unidade');return true}
function openInf(id,pre={}){
  const i=id?S.inf.find(x=>x.id===id):null;if(id&&!i)return;
  if(i){M={k:'inf',id,o:i,dets:[]};const dec=i.tipo==='decisao',ab=i.status!=='decidido'&&i.status!=='arquivado';
    const meta=i.meta?S.o.find(o=>o.id===i.meta):null,dts=S.det.filter(d=>d.ref===i.id);
    md.innerHTML=`<header><h2>${dec?'Solicitação de decisão':'Acontecimento relevante'}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="fdi" novalidate>
     <div class="mm">${utag(i.unidade)}${dec?`<span class="rt ${i.status==='decidido'?'ok':'late'}">${i.status==='decidido'?'Decidida':'Aguarda decisão'}</span>`:`<span class="rt ${CLS[i.classe||'ciencia'][1]}">${CLS[i.classe||'ciencia'][0]}</span>`}<span class="rt">Urgência ${esc((URG[i.urgencia]||'Média').toLowerCase())}</span><span>${esc(nm(i.autor))} · ${fmt(ds(new Date(i.criado)))}</span></div>
     <h3 style="font-size:18px;margin:0">${esc(i.titulo)}</h3>
     <div class="ifx">${i.contexto?`<div><b>Contexto</b>${esc(i.contexto)}</div>`:''}${dec&&i.pedido?`<div><b>Decisão ou providência solicitada</b>${esc(i.pedido)}</div>`:''}${dec&&i.recomendacao?`<div><b>Recomendação da Subprocuradoria</b>${esc(i.recomendacao)}</div>`:''}${dec&&i.prazo?`<div><b>Prazo para decidir</b>${fmtL(i.prazo)}</div>`:''}${i.consequencia?`<div><b>${dec?'Consequência de não decidir':'Impacto'}</b>${esc(i.consequencia)}</div>`:''}${meta?`<div><b>Meta vinculada</b><button type="button" class="lk" data-obj="${esc(meta.id)}">${esc(meta.titulo)}</button></div>`:''}
     ${i.decisao?`<div class="valbox" style="border-color:#1d8a5a"><b>Decisão do gabinete (${i.decididoEm?fmt(ds(new Date(i.decididoEm))):''})</b><span>${esc(i.decisao)}</span></div>`:''}
     ${dts.length?`<div><b>Determinações</b><ul class="list" style="padding:0">${dts.map(d=>`<li data-det="${esc(d.id)}"><span class="t">${esc(d.texto)}</span><span class="m"><span class="rt ${d.status==='cumprida'?'ok':detVenc(d)?'late':'warn'}">${d.status==='cumprida'?'Cumprida':detVenc(d)?'Vencida':'Pendente'}</span>${d.responsavel?`<span>${esc(d.responsavel)}</span>`:''}${d.prazo?`<span>até ${fmt(d.prazo)}</span>`:''}</span></li>`).join('')}</ul></div>`:''}</div>
     ${S.gab&&dec&&ab?`<fieldset><legend>Decisão do gabinete</legend><label>Decisão<textarea name="dec" rows="3" maxlength="3000"></textarea></label><b style="font-size:13.5px;color:var(--mut)">Determinações decorrentes (opcional)</b><div class="rows3" id="drows"></div><div><button type="button" class="b sm" data-act="adddet">＋ Determinação</button></div></fieldset>`:''}
     <footer>${S.gab?'<button type="button" class="b d" data-act="delinf">Excluir</button>':''}${S.gab&&!dec&&ab?'<button type="button" class="b" data-act="arqinf">Ciente · arquivar</button>':''}<span></span><button type="button" class="b" data-act="fechar">Fechar</button>${S.gab&&dec&&ab?'<button class="b p">Registrar decisão</button>':''}</footer></form>`;
    if(S.gab&&dec&&ab){M.dets.push({texto:'',resp:'',prazo:'',un:i.unidade});drawDets()}show();return}
  const un=pre.unidade||S.su||S.f||(sortU()[0]||{}).id||'';M={k:'infn',id:uid()};
  const metas=S.o.filter(o=>o.unidade===un&&o.status!=='concluido');
  md.innerHTML=`<header><h2>Novo informe da unidade</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="fni" novalidate>
   <div class="seg" style="margin:0;background:var(--soft);border-color:var(--ln)"><label style="display:flex;align-items:center;gap:6px;padding:8px 14px;color:var(--ink)"><input type="radio" name="tipo" value="acontecimento" ${pre.tipo!=='decisao'?'checked':''}> Acontecimento relevante</label><label style="display:flex;align-items:center;gap:6px;padding:8px 14px;color:var(--ink)"><input type="radio" name="tipo" value="decisao" ${pre.tipo==='decisao'?'checked':''}> Solicitação de decisão ao PG</label></div>
   <div class="r2"><label>Subprocuradoria<select name="unidade" id="niu">${opt(sortU().map(u=>[u.id,u.sigla?u.sigla+' — '+u.nome:u.nome]),un)}</select></label><label>Urgência<select name="urgencia">${opt(Object.entries(URG),'media')}</select></label></div>
   <label>Assunto<input name="titulo" maxlength="200" placeholder="Ex.: Liminar suspende cobrança de ICMS de grande contribuinte"></label>
   <label>Contexto breve<textarea name="contexto" rows="3" maxlength="3000" placeholder="O que aconteceu, em poucas linhas"></textarea></label>
   <div data-tp="acontecimento" ${pre.tipo==='decisao'?'hidden':''}><label>Classificação<select name="classe">${opt(Object.entries(CLS).map(([k,x])=>[k,x[0]]),'ciencia')}</select></label></div>
   <div data-tp="decisao" class="rows3" ${pre.tipo==='decisao'?'':'hidden'}><label>Decisão ou providência solicitada<textarea name="pedido" rows="2" maxlength="2000"></textarea></label><label>Recomendação da Subprocuradoria<textarea name="recomendacao" rows="2" maxlength="2000"></textarea></label><label>Prazo para decidir<input type="date" name="prazo" min="${hoje()}"></label></div>
   <label><span data-tp="acontecimento" ${pre.tipo==='decisao'?'hidden':''}>Impacto</span><span data-tp="decisao" ${pre.tipo==='decisao'?'':'hidden'}>Consequência de não decidir</span><input name="consequencia" maxlength="500"></label>
   <label>Meta vinculada (opcional)<select name="meta" id="nim"><option value="">—</option>${opt(metas.map(o=>[o.id,o.titulo]),'')}</select></label>
   <p class="hint" style="margin:0">Não identifique servidores nem registre dados pessoais: descreva a situação (ex.: “déficit de dois assessores”).</p>
   <footer><span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Enviar informe</button></footer></form>`;show()}
const RQS={pendente:['Aguarda o PGE','warn'],aguardando_sub:['Novo horário proposto','late'],confirmada:['Confirmada','ok'],recusada:['Não confirmada pelo PGE','late'],recusada_sub:['Novo horário recusado','late']};
const rqTag=q=>{const x=RQS[q.status]||RQS.pendente;return `<span class="rt ${x[1]}">${x[0]}</span>`};
function openRq(id,pre={}){
  if(!id){const un=pre.unidade||S.su||S.mu||'';M={k:'rqn',id:uid(),un};
    md.innerHTML=`<header><h2>Requerer reunião com o Procurador-Geral</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="frq" novalidate>
     <div class="mm">${utag(un)}</div>
     <label>Assunto<textarea name="assunto" rows="3" maxlength="2000" required placeholder="O que a Subprocuradoria quer tratar na reunião"></textarea></label>
     <div class="r2"><label>Dia<input type="date" name="data" required min="${hoje()}"></label><label>Horário<input type="time" name="hora" required value="09:00"></label></div>
     <p class="hint" style="margin:0">O pedido vai para o painel do Procurador-Geral. Quando ele confirmar, a reunião entra na sua agenda e na dele.</p>
     <footer><span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Enviar pedido</button></footer></form>`;show();return}
  const q=(S.rq||[]).find(x=>x.id===id);if(!q)return;M={k:'rq',id,o:q};
  const mud=q.dataPedida&&(q.data!==q.dataPedida||q.hora!==q.horaPedida);
  let corpo=`<div class="mm">${utag(q.unidade)}${rqTag(q)}${q.criado?`<span>Pedido em ${fmt(ds(new Date(q.criado)))}</span>`:''}</div>
   <div class="ifx"><div><b>Assunto</b>${esc(q.assunto)}</div><div><b>Dia e horário pedidos pela Sub</b>${fmtL(q.dataPedida||q.data)} às ${esc(q.horaPedida||q.hora)}</div>${mud?`<div><b>Dia e horário propostos pelo Procurador-Geral</b>${fmtL(q.data)} às ${esc(q.hora)}</div>`:''}${q.motivo?`<div><b>Observação do gabinete</b>${esc(q.motivo)}</div>`:''}</div>`;
  let pe='<button type="button" class="b" data-act="fechar">Fechar</button>',pi='';
  if(S.gab&&q.status==='pendente'){corpo+=`<fieldset><legend>Resposta do Procurador-Geral</legend><div class="r2"><label>Dia<input type="date" name="data" required value="${esc(q.data)}"></label><label>Horário<input type="time" name="hora" required value="${esc(q.hora)}"></label></div><label>Observação (opcional)<input name="motivo" maxlength="500"></label><p class="hint" style="margin:0">Se mantiver o dia e o horário, a reunião entra nas duas agendas na hora. Se mudar, a Sub precisa aceitar o novo horário.</p></fieldset>`;
    pe='<button type="button" class="b d" data-act="rqno">Não confirmar</button><button class="b p">Confirmar</button>'}
  else if(!S.gab&&q.status==='aguardando_sub'){corpo+=`<p style="margin:0">O Procurador-Geral propôs <b>${esc(longD(pd(q.data)))} às ${esc(q.hora)}</b>. Se você aceitar, a reunião entra na sua agenda e na dele.</p>`;
    pe='<button type="button" class="b d" data-act="rqno">Não aceitar</button><button type="button" class="b p" data-act="rqsubok">Aceitar novo horário</button>'}
  else if(!S.gab&&q.status==='pendente')pi='<button type="button" class="b d" data-act="delrq">Retirar pedido</button>';
  else if(S.gab)pi='<button type="button" class="b d" data-act="delrq">Excluir</button>';
  md.innerHTML=`<header><h2>Pedido de reunião</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="frq" novalidate>${corpo}<footer>${pi}<span></span>${S.gab&&q.status==='pendente'||!S.gab&&q.status==='aguardando_sub'?'<button type="button" class="b" data-act="fechar">Fechar</button>':''}${pe}</footer></form>`;show()}
async function saveRq(){const f=$('#frq'),fd=new FormData(f),g=k=>String(fd.get(k)??'').trim();
  if(M.k==='rqn'){if(!g('assunto')){toast('Informe o assunto');f.elements.assunto.focus();return}if(!g('data')){toast('Informe o dia');f.elements.data.focus();return}if(!g('hora')){toast('Informe o horário');f.elements.hora.focus();return}
    const d={unidade:M.un,assunto:g('assunto'),data:g('data'),hora:g('hora'),status:'pendente',criado:new Date().toISOString(),exemplo:false};
    if(await put('pedidos',M.id,d)){hide();toast('Pedido enviado ao Procurador-Geral')}return}
  if(M.k==='rq'&&S.gab){if(!g('data')||!g('hora')){toast('Informe o dia e o horário');return}
    const q=M.o,d={...q,data:g('data'),hora:g('hora'),motivo:g('motivo'),status:'confirmada'};delete d.id;
    const mud=d.data!==(q.dataPedida||q.data)||d.hora!==(q.horaPedida||q.hora);
    if(await put('pedidos',M.id,d)){hide();toast(mud?'Novo horário enviado à Sub para confirmação':'Reunião confirmada e marcada nas duas agendas')}}}
async function respRq(st){const q=M&&M.o;if(!q)return;let motivo=q.motivo||'';
  if(S.gab){const f=$('#frq');if(f)motivo=String(new FormData(f).get('motivo')||'').trim()||motivo}
  const d={...q,status:st,motivo};delete d.id;
  if(await put('pedidos',M.id,d)){hide();toast(st==='confirmada'?'Reunião confirmada e marcada nas duas agendas':S.gab?'Pedido não confirmado':'Novo horário recusado')}}
function drawDets(){const w=$('#drows');if(!w)return;w.innerHTML=M.dets.map((d,i)=>`<div class="drow"><input data-dt="${i}" data-f="texto" placeholder="O que deve ser feito" value="${esc(d.texto)}"><input data-dt="${i}" data-f="resp" placeholder="Responsável" value="${esc(d.resp)}"><input type="date" data-dt="${i}" data-f="prazo" value="${esc(d.prazo)}"><button type="button" class="x" data-rmdt="${i}" aria-label="Remover">✕</button></div>`).join('')||'<span class="hint">Nenhuma determinação.</span>'}
async function saveNovoInf(){const f=$('#fni'),fd=new FormData(f),g=k=>String(fd.get(k)??'').trim(),tp=g('tipo');
  if(!g('titulo')){toast('Informe o assunto');f.elements.titulo.focus();return}
  if(tp==='decisao'&&!g('pedido')){toast('Diga qual decisão ou providência é solicitada');f.elements.pedido.focus();return}
  if(tp==='decisao'&&!g('prazo')){toast('Informe o prazo para decidir');f.elements.prazo.focus();return}
  const d={tipo:tp,unidade:g('unidade'),urgencia:g('urgencia')||'media',titulo:g('titulo'),contexto:g('contexto'),classe:tp==='decisao'?'decisao':g('classe')||'ciencia',pedido:tp==='decisao'?g('pedido'):'',recomendacao:tp==='decisao'?g('recomendacao'):'',prazo:tp==='decisao'?g('prazo'):'',consequencia:g('consequencia'),meta:g('meta'),status:'aberto',autor:S.me||null,criado:new Date().toISOString(),exemplo:false};
  if(await put('informes',M.id,d)){if(d.meta){const o=S.o.find(x=>x.id===d.meta);if(o)await logA(o.id,(tp==='decisao'?'⚖️ Solicitada decisão do gabinete: ':'📰 Informe: ')+d.titulo,{progresso:o.progresso,status:o.status})}hide();toast(tp==='decisao'?'Solicitação enviada ao gabinete':'Informe registrado')}}
async function saveDecInf(){const f=$('#fdi'),tx=String(new FormData(f).get('dec')||'').trim(),I=M.o;if(!tx){toast('Descreva a decisão');f.elements.dec.focus();return}
  const now=new Date().toISOString(),d={...I,status:'decidido',decisao:tx,decididoEm:now};delete d.id;
  const dts=M.dets.filter(x=>x.texto.trim());
  if(!await put('informes',M.id,d))return;
  for(const x of dts)await put('determinacoes',uid(),{origem:'informe',ref:M.id,unidade:x.un||I.unidade,texto:x.texto.trim(),responsavel:x.resp.trim(),prazo:x.prazo,status:'pendente',comprovacao:'',criado:now,autor:S.me||null,exemplo:false});
  if(I.meta){const o=S.o.find(x=>x.id===I.meta);if(o)await logA(o.id,'⚖️ Decisão do gabinete: '+tx,{progresso:o.progresso,status:o.status})}
  hide();toast('Decisão registrada'+(dts.length?' · '+dts.length+' determinação(ões)':''))}
function openDet(id){const d=S.det.find(x=>x.id===id);if(!d)return;M={k:'det',id,o:d};
  const ori=d.origem==='informe'?S.inf.find(i=>i.id===d.ref):d.origem==='meta'?S.o.find(o=>o.id===d.ref):null;
  md.innerHTML=`<header><h2>Determinação do gabinete</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="fdt" novalidate>
   <div class="mm">${utag(d.unidade)}<span class="rt ${d.status==='cumprida'?'ok':detVenc(d)?'late':'warn'}">${d.status==='cumprida'?'Cumprida':detVenc(d)?'Vencida':'Pendente'}</span>${d.prazo?`<span>Prazo ${fmtL(d.prazo)}</span>`:''}${d.responsavel?`<span>👤 ${esc(d.responsavel)}</span>`:''}</div>
   <h3 style="font-size:18px;margin:0">${esc(d.texto)}</h3>
   ${ori?`<div class="ifx"><div><b>Origem</b><button type="button" class="lk" ${d.origem==='informe'?`data-inf="${esc(ori.id)}"`:`data-obj="${esc(ori.id)}"`}>${esc(ori.titulo)}</button></div></div>`:''}
   ${d.status==='cumprida'?`<div class="valbox" style="border-color:#1d8a5a"><b>Cumprida em ${d.cumpridaEm?fmt(ds(new Date(d.cumpridaEm))):''}</b><span>${esc(d.comprovacao||'')}</span></div>`:`<label>Comprovação do cumprimento<textarea name="comp" rows="3" maxlength="2000" placeholder="O que foi feito, nº de processo, documento…"></textarea></label>`}
   <footer>${S.gab?'<button type="button" class="b d" data-act="deldet">Excluir</button>':''}<span></span><button type="button" class="b" data-act="fechar">Fechar</button>${d.status!=='cumprida'?'<button class="b p">Marcar como cumprida</button>':''}</footer></form>`;show()}
async function saveDet(){const f=$('#fdt'),c=String(new FormData(f).get('comp')||'').trim();if(!c){toast('Descreva a comprovação do cumprimento');f.elements.comp.focus();return}
  const d={...M.o,status:'cumprida',comprovacao:c,cumpridaEm:new Date().toISOString(),cumpridaPor:S.me||null};delete d.id;if(await put('determinacoes',M.id,d)){hide();toast('Determinação cumprida')}}
const APPURL=location.origin;
const MSGSUB='Olá! Você foi incluído(a) no Portal da Subprocuradoria do Gabinete PG (PGE-MT), onde a sua unidade acompanha as metas, envia informes ao Gabinete e cumpre as determinações.\n\nComo acessar:\n1) Entre no claude.ai (ou no aplicativo Claude) com o seu e-mail institucional.\n2) Abra o link: '+APPURL+'\n3) Crie o seu PIN e escolha a sua Subprocuradoria no primeiro acesso.';
const MSGZAP='Olá! Este é o Gabinete PG, sistema de acompanhamento das metas, informes e reuniões da PGE-MT.\n\nPara instalar no seu computador:\n1) Instale o aplicativo Claude para computador (https://claude.ai/download) e entre com o seu e-mail institucional.\n2) No aplicativo, abra este link: '+APPURL+'\n3) No primeiro acesso, crie o seu PIN.\n\nNo celular, abra o mesmo link no Safari e use Compartilhar > Adicionar à Tela de Início.';
function openAcesso(){M={k:'ac'};
  md.innerHTML=`<header><h2>👥 Incluir pessoa no sistema</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><div class="f" style="padding:18px 20px;display:grid;gap:14px">
   <ol class="steps"><li>Clique em <b>Compartilhar</b>, no topo da página do claude.ai (fora deste quadro).</li><li>Digite o <b>e-mail</b> da pessoa.</li><li>Escolha o nível de acesso, conforme a tabela abaixo, e confirme.</li><li>Envie o link do sistema à pessoa. Ela entra com a conta Claude desse mesmo e-mail.</li></ol>
   <table class="xt"><thead><tr><th>Nível no Compartilhar</th><th>Perfil no sistema</th><th>O que faz</th></tr></thead><tbody><tr><td><b>Editor</b></td><td>Gabinete</td><td>Cria metas, valida, decide e determina</td></tr><tr><td><b>Colaborador</b></td><td>Subprocuradoria</td><td>Atualiza metas, envia informes, cumpre determinações</td></tr><tr><td><b>Leitor</b></td><td>Consulta</td><td>Vê tudo, sem alterar</td></tr></tbody></table>
   <p class="hint" style="margin:0">Quem for de fora da sua organização Claude entra apenas como leitor, salvo se convidado como Editor.</p>
   <label>Link do sistema<div class="inl"><input readonly value="${APPURL}" style="border:1px solid var(--ln);border-radius:10px;padding:10px 12px;font-size:15px;background:var(--soft);color:var(--ink);width:100%"><button type="button" class="b p" data-act="cplink">Copiar link</button></div></label>
   <div class="valbox" style="border-color:#25d366;background:var(--soft)"><b>Enviar convite por WhatsApp</b><span class="hint">Depois de liberar o e-mail no Compartilhar, envie esta mensagem com o link e o passo a passo de instalação.</span><div class="da"><a class="b" href="https://wa.me/?text=${encodeURIComponent(MSGSUB)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center">📲 Convite para Subprocuradoria</a><a class="b p" href="https://wa.me/?text=${encodeURIComponent(MSGZAP)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center;background:#1f9d55;border-color:#1f9d55">📲 Convite para o Gabinete</a><button type="button" class="b" data-act="cpzap">Copiar mensagem</button></div></div>
   <footer style="display:flex"><span style="flex:1"></span><button class="b" data-act="fechar">Fechar</button></footer></div>`;show()}
function openDec(id){const o=S.o.find(x=>x.id===id);if(!o)return;M={k:'dc',id,o};
  md.innerHTML=`<header><h2>Decisão do gabinete</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>
  <form class="f" id="fdc" novalidate>${sumMeta(o)}${o.bloq&&o.bloq.motivo?`<p style="margin:0"><b>Bloqueio informado:</b> ${esc(o.bloq.motivo)}</p>`:''}
   <label>Decisão<textarea name="dec" rows="3" maxlength="2000" placeholder="O que o gabinete decidiu"></textarea></label>
   ${o.status==='bloqueado'?'<label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" name="desb" checked style="width:20px;height:20px"> Desbloquear a meta (volta para “Em andamento”)</label>':''}
   <label>Novo prazo (opcional)<input type="date" name="npz" min="${hoje()}"></label>
   <div class="r2"><label>Determinação à unidade (opcional)<input name="dtx" maxlength="300" placeholder="O que deve ser feito"></label><label>Responsável<input name="dresp" maxlength="120"></label><label>Prazo<input type="date" name="dpz"></label></div>
   <footer><span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Registrar decisão</button></footer></form>`;show()}
async function saveDec(){const f=$('#fdc'),fd=new FormData(f),O=M.o,tx=String(fd.get('dec')||'').trim(),np=String(fd.get('npz')||'');
  if(!tx){toast('Descreva a decisão');f.elements.dec.focus();return}
  const d={...O,atualizado:new Date().toISOString()};delete d.id;
  if(fd.get('desb')==='on'){d.status='andamento';d.bloq=null}
  if(np&&np!==O.prazo){d.prazoOriginal=O.prazoOriginal||O.prazo;d.prazo=np}
  if(!await put('objetivos',M.id,d))return;
  await logA(M.id,'⚖️ Decisão do gabinete: '+tx+(np&&np!==O.prazo?' — prazo alterado de '+fmt(O.prazo)+' para '+fmt(np)+'.':''),d);
  const dtx=String(fd.get('dtx')||'').trim();if(dtx)await put('determinacoes',uid(),{origem:'meta',ref:M.id,unidade:O.unidade,texto:dtx,responsavel:String(fd.get('dresp')||'').trim(),prazo:String(fd.get('dpz')||''),status:'pendente',comprovacao:'',criado:new Date().toISOString(),autor:S.me||null,exemplo:false});
  hide();toast('Decisão registrada')}
async function cobrar(id){const o=S.o.find(x=>x.id===id);if(!o)return;const u=U(o.unidade),sa=semAt(o);
  const t='Prezado(a) Subprocurador(a),\n\nSolicito a atualização da meta “'+o.titulo+'”, sob responsabilidade da '+u.nome+', com prazo em '+fmtL(o.prazo)+'. O último andamento registrado no Gabinete PG tem '+sa+' dias.\n\nPeço que o andamento seja registrado no sistema, com o que avançou, o próximo passo e eventual impedimento.\n\nAtenciosamente,\nGabinete do Procurador-Geral';
  await copiar(t);await logA(id,'📣 Atualização cobrada pelo gabinete.',{progresso:o.progresso,status:o.status},{tipo:'cobranca'})}

function openAv(){M={k:'av'};S.ban=0;md.innerHTML=`<header><h2>🔔 Avisos</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>${S.desk&&S.desk.notification&&S.notifSt==='prompt'?'<div style="padding:12px 20px 0"><button class="b p" data-act="notifon">🔔 Receber estes avisos como notificação do computador</button></div>':''}<ul class="avl" id="avl"></ul>`;drawAv();show();
  const now=new Date().toISOString();if(S.db&&S.me){S.seenNext=now}}
function drawAv(){const ul=$('#avl');if(!ul)return;const L=avisos();ul.innerHTML=L.length?L.map(x=>`<li class="n${x.n}" ${x.ses?`data-ses="${esc(x.ses)}"`:x.rq?`data-rq="${esc(x.rq)}"`:x.inf?`data-inf="${esc(x.inf)}"`:x.det?`data-det="${esc(x.det)}"`:`data-obj="${esc(x.obj)}"`}><span class="ic">${x.ic}</span><span class="t">${esc(x.t)}${x.novo?'<span class="nv">novo</span>':''}</span><span class="s">${esc(x.s)}</span></li>`).join(''):'<li style="grid-template-columns:1fr;cursor:default">Nenhum aviso. Todas as metas estão em dia.</li>'}
async function markSeen(){if(!S.seenNext||!S.db||!S.me)return;const v=S.seenNext;S.seenNext=null;S.seen=v;try{await S.db.doc('data/users/'+S.me+'/prefs').set({seen:v,gcal:!!S.gon,relNome:S.relNome||'',perfil:S.perfil||''})}catch(_){}}
function openEv(id,pre={}){
  const e=id?S.e.find(x=>x.id===id):null;if(id&&!e)return;
  M={k:'e',id:id||uid(),novo:!e,o:e};
  const h=pre.h!=null?pre.h:9;
  const v=e||{titulo:'',data:pre.d||S.sel||hoje(),ini:pad(h)+':00',fim:pad(Math.min(23,h+1))+':00',diaTodo:false,cat:'reuniao',local:'',desc:'',unidade:''};
  md.innerHTML=`<header><h2>${M.novo?'Novo compromisso':'Compromisso'}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>
  <form class="f" id="fe">
   <label>Título<input name="titulo" required maxlength="200" value="${esc(v.titulo)}" placeholder="Ex.: Audiência, reunião, despacho"></label>
   <div class="r2"><label>Data<input type="date" name="data" required value="${esc(v.data)}"></label><label>Início<input type="time" name="ini" value="${esc(v.ini)}"></label><label>Término<input type="time" name="fim" value="${esc(v.fim)}"></label></div>
   <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" name="diaTodo" ${v.diaTodo?'checked':''} style="width:20px;height:20px"> Dia todo</label>
   <div class="r2"><label>Tipo<select name="cat">${opt(Object.entries(CAT).map(([k,x])=>[k,x[0]]),v.cat)}</select></label>${(e?e.agenda:agId())?'':`<label>Unidade envolvida<select name="unidade"><option value="">—</option>${opt(sortU().map(u=>[u.id,u.nome]),v.unidade)}</select></label>`}</div>
   <label>Local<input name="local" maxlength="200" value="${esc(v.local)}"></label>
   <label>Pauta / observações<textarea name="desc" rows="3" maxlength="4000">${esc(v.desc)}</textarea></label>
   <footer>${M.novo?'':'<button type="button" class="b d" data-act="delev">Excluir</button>'}<span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Salvar</button></footer>
  </form>`;show();
}
function openUnd(id){
  const u=id?S.u.find(x=>x.id===id):null;M={k:'u',id:id||uid(),novo:!u,o:u};
  const v=u||{nome:'',sigla:'',cor:CORES[S.u.length%CORES.length],ordem:S.u.length+1};
  md.innerHTML=`<header><h2>${M.novo?'Nova unidade':'Editar unidade'}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header>
  <form class="f" id="fu">
   <label>Nome<input name="nome" required maxlength="120" value="${esc(v.nome)}" placeholder="Ex.: Subprocuradoria-Geral Fiscal"></label>
   <div class="r2"><label>Sigla<input name="sigla" maxlength="20" value="${esc(v.sigla)}"></label><label>Ordem de exibição<input type="number" name="ordem" min="1" value="${+v.ordem||1}"></label></div>
   <label>Cor<div class="sw">${[...new Set([...CORES,...S.u.map(x=>x.cor).filter(c=>/^#[0-9a-f]{6}$/i.test(c||""))])].map(c=>`<label><input type="radio" name="cor" value="${c}" ${c===v.cor?'checked':''} aria-label="Cor ${c}"><i style="--c:${c}"></i></label>`).join('')}</div></label>
   <footer>${M.novo?'':'<button type="button" class="b d" data-act="delund">Excluir</button>'}<span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Salvar</button></footer>
  </form>`;show();
}

md.addEventListener('submit',async ev=>{
  ev.preventDefault();const f=ev.target;
  if(f.id==='fo')return saveUpd();
  if(f.id==='fdef')return saveDef();
  if(f.id==='fct')return saveCt();
  if(f.id==='fdc')return saveDec();
  const fd=new FormData(f),g=k=>String(fd.get(k)||'').trim();
  if(f.id==='fe'){const d={titulo:g('titulo'),data:g('data'),ini:g('ini')||'09:00',fim:g('fim'),diaTodo:fd.get('diaTodo')==='on',cat:g('cat'),unidade:g('unidade'),local:g('local'),desc:g('desc'),exemplo:!!(M.o&&M.o.exemplo),agenda:M.o?(M.o.agenda||''):agId()};
    if(d.fim&&!d.diaTodo&&mins(d.fim)<=mins(d.ini)){toast('O término deve ser depois do início');return}
    if(await put('eventos',M.id,d)){S.sel=d.data;hide();toast('Compromisso salvo')}}
  if(f.id==='fusu')return saveUsu();
  if(f.id==='fmu')return saveMu();
  if(f.id==='fni')return saveNovoInf();
  if(f.id==='fgc')return gSaveL();
  if(f.id==='frq')return saveRq();
  if(['fobv','foba'].includes(f.id))return obSubmit(f);
  if(f.id==='fdi')return saveDecInf();
  if(f.id==='fdt')return saveDet();
  if(f.id==='frn'){const v=String(new FormData(f).get('rn')||'').trim();if(!v){toast('Informe seu nome como relator');return}S.relNome=v;S.mr=true;hide();await savePrefs();render();return}
  if(f.id==='fs'){const d={tipo:M.o?M.o.tipo:'extraordinaria',data:g('data'),hora:g('hora'),local:g('local'),status:g('status'),ata:g('ata'),exemplo:false};if(!d.data){toast('Informe a data');return}
    if(await put('reunioes',M.id,d)){S.rs=M.id;hide();toast('Reunião salva')}}
  if(f.id==='fi'){const d=itData();if(!d.processo||!d.assunto){toast('Informe o processo e o assunto');return}const x=sessoes().find(y=>y.id===d.reuniao);if(x&&!await ensureSes(x))return;
    if(await put('pauta',M.id,d)){hide();toast('Pauta atualizada')}}
  if(f.id==='fu'){const d={nome:g('nome'),sigla:g('sigla'),cor:g('cor')||CORES[0],ordem:+g('ordem')||1,exemplo:!!(M.o&&M.o.exemplo)};if(await put('unidades',M.id,d)){hide();toast('Unidade salva')}}
});
md.addEventListener('input',e=>{const n=e.target.name;if(e.target.dataset.ad!=null&&M&&M.ads){M.ads[+e.target.dataset.ad][e.target.dataset.f]=e.target.value;return}if(e.target.dataset.dt!=null&&M&&M.dets){M.dets[+e.target.dataset.dt][e.target.dataset.f]=e.target.value;return}if(n==='progresso')$('#pv').textContent=e.target.value+'%';
  if(n==='prazo'&&M&&M.k==='d'&&M.o){$('#ljpz').hidden=e.target.value===M.o.prazo}});
md.addEventListener('change',e=>{const t=e.target,n=t.name;
  if(t.dataset.mk!=null){M.ms[+t.dataset.mk].ok=t.checked;drawMk();return}
  if(n==='perfil'&&$('#lun')){$('#lun').hidden=t.value==='gab'}
  if(n==='tipo'){for(const x of md.querySelectorAll('[data-tp]'))x.hidden=x.dataset.tp!==t.value}
  if(t.id==='niu'){const ms=S.o.filter(o=>o.unidade===t.value&&o.status!=='concluido');$('#nim').innerHTML='<option value="">—</option>'+opt(ms.map(o=>[o.id,o.titulo]),'')}
  if(n==='status'&&$('#bqbox')){$('#bqbox').hidden=t.value!=='bloqueado'}
  if(n==='med'){for(const x of md.querySelectorAll('[data-m]'))x.hidden=x.dataset.m!==t.value}});
md.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='nmk'||e.target.id==='nmkd')){e.preventDefault();addMk()}});
function addMk(){const i=$('#nmk'),t=i.value.trim();if(!t){i.focus();return}M.ms.push({t,ok:false,prazo:$('#nmkd').value||''});i.value='';$('#nmkd').value='';drawMk();i.focus()}
ov.addEventListener('mousedown',e=>{if(e.target===ov&&!(M&&M.k==='mu'))hide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&M&&M.k!=='mu')hide()});

/* ---------- CLIQUES ---------- */
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,[data-day],[data-col],[data-it],li[data-it],li[data-inf],li[data-det],li[data-obj],li[data-ev],li[data-ses],li[data-gev],li[data-rq],tr[data-obj]');if(!t)return;
  const ds_=t.dataset;
  if(ds_.go){go(ds_.go);return}
  if(ds_.spdel){if(t.dataset.sure){if(await del('pareceres',ds_.spdel))toast('Parecer removido da lista')}else{t.dataset.sure=1;t.textContent='confirmar remoção'}return}
  if(ds_.gev){openGev(ds_.gev);return}
  if(ds_.ev){openEv(ds_.ev);return}
  if(ds_.it){openIt(ds_.it);return}
  if(ds_.obj){if(M&&M.k==='av')await markSeen();openObj(ds_.obj);return}
  if(ds_.unit!=null){S.su=ds_.unit;S.sst='';go('sub');return}
  if(ds_.sst!=null){S.sst=ds_.sst;render();return}
  if(ds_.fu!=null){S.f=ds_.fu;render();return}
  if(ds_.ff!=null){S.ff=ds_.ff;render();return}
  if(ds_.und){openUnd(ds_.und);return}
  if(ds_.cm){S.cm=ds_.cm;S.cd=pd(S.sel);render();return}
  if(ds_.cal){const c=ds_.cal,m=S.cm,d=S.cd;
    if(c==='hoje')S.cd=new Date();
    else{const k=c==='next'?1:-1;S.cd=m==='mes'||m==='lista'?new Date(d.getFullYear(),d.getMonth()+k,1):addD(d,k*(m==='semana'?7:1))}
    if(m==='mes'||m==='lista'){const t0=new Date();S.sel=S.cd.getMonth()===t0.getMonth()&&S.cd.getFullYear()===t0.getFullYear()?hoje():ds(S.cd)}else S.sel=ds(S.cd);
    render();return}
  if(ds_.day){S.sel=ds_.day;if(ds_.goag){S.cd=pd(ds_.day);S.cm='dia';go('agenda');return}if(ds_.goday){S.cd=pd(ds_.day);S.cm='dia';render();return}S.cd=S.cm==='mes'?S.cd:pd(ds_.day);render();return}
  if(ds_.col){const r=t.getBoundingClientRect(),h=Math.floor(H0+(e.clientY-r.top)/PX);openEv(null,{d:ds_.col,h:Math.max(H0,Math.min(22,h))});return}
  if(ds_.rmmk!=null){M.ms.splice(+ds_.rmmk,1);drawMk();return}
  if(ds_.hf!=null&&t.classList.contains('hr')){S.hf=S.hf===ds_.hf?'':ds_.hf;render();scrollTo(0,0);return}
  if(ds_.obat!=null){const o=obLer(),x=(o.atalhos||[])[+ds_.obat];if(x)obAbrir(obUri('open',{vault:o.vault,file:x.arquivo}));return}
  if(ds_.obrm!=null){const o=obLer();(o.atalhos||[]).splice(+ds_.obrm,1);obGravar(o);render();return}
  if(ds_.ct){openCt(ds_.ct);return}
  if(ds_.rmad!=null){M.ads.splice(+ds_.rmad,1);drawAds();return}
  if(ds_.rq){if(M&&M.k==='av')await markSeen();openRq(ds_.rq);return}
  if(ds_.inf){if(M&&M.k==='av')await markSeen();openInf(ds_.inf);return}
  if(ds_.det){if(M&&M.k==='av')await markSeen();openDet(ds_.det);return}
  if(ds_.rmdt!=null){M.dets.splice(+ds_.rmdt,1);drawDets();return}
  if(ds_.arq){t.disabled=true;await arqRapido(ds_.arq);return}
  if(ds_.usu){openUsu(ds_.usu);return}
  if(ds_.qm){S.qm=ds_.qm;render();return}
  if(ds_.af){S.af={...(S.af||{})};S.af[ds_.af]=S.af[ds_.af]===false;render();return}
  if(ds_.val){if(t.dataset.sure){t.disabled=true;await validar(ds_.val)}else{t.dataset.sure=1;t.textContent='Confirmar validação'}return}
  if(ds_.dec){openDec(ds_.dec);return}
  if(ds_.cob){t.disabled=true;await cobrar(ds_.cob);return}
  if(ds_.ses){if(M&&M.k==='av'){await markSeen();hide()}S.rs=ds_.ses;go('colegio');return}
  if(ds_.mv){const x=S.pt.find(y=>y.id===ds_.mv);if(!x)return;const l=itensDe(x.reuniao),i=l.indexOf(x),j=i+(+ds_.dir);if(j<0||j>=l.length)return;
    const o=l.map((y,k)=>({y,k:k+1}));o[i].k=j+1;o[j].k=i+1;for(const z of o)if((z.y.ordem||0)!==z.k){const dd={...z.y,ordem:z.k};delete dd.id;await put('pauta',z.y.id,dd)}return}
  const a=ds_.act;if(!a)return;
  if(a==='fechar')hide();
  else if(a==='avisos')openAv();
  else if(a==='acesso')openAcesso();
  else if(a==='novousu')openUsu(null);
  else if(a==='desatusu')usuFlag({ativo:false},'Acesso desativado');
  else if(a==='reatusu')usuFlag({ativo:true},'Acesso reativado');
  else if(a==='novasenha'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Confirmar: gerar e enviar por e-mail'}else{t.disabled=true;await novaSenhaUsu()}}
  else if(a==='delusu'){if(t.dataset.sure){const id=M.id;hide();if(await del('usuarios',id))toast('Usuário excluído')}else{t.dataset.sure=1;t.textContent='Confirmar exclusão'}}
  else if(a==='prevsub')prevOn();
  else if(a==='trocaperfil')lockPerfil();
  else if(a==='sair')logout();
  else if(a==='sairprev')prevOff();
  else if(a==='arquivar'||a==='desarq'){const o=M.o,arq=a==='arquivar',d={...o,arquivada:arq,arquivadaEm:arq?new Date().toISOString():''};delete d.id;const id=M.id;if(await put('objetivos',id,d)){await logA(id,arq?'🗄️ Meta arquivada pelo gabinete.':'↩️ Meta desarquivada pelo gabinete.',d);hide();toast(arq?'Meta arquivada':'Meta desarquivada')}}
  else if(a==='arqtodas'){const l=S.o.filter(o=>o.status==='concluido'&&(!ds_.un||o.unidade===ds_.un));if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Confirmar: arquivar '+l.length+' meta(s)';return}t.disabled=true;let k=0;for(const o of l){const d={...o,arquivada:true,arquivadaEm:new Date().toISOString()};delete d.id;if(await put('objetivos',o.id,d))k++}toast(k+' meta(s) arquivada(s)')}
  else if(a==='verarq'){S.qm='lista';S.lsf='arquivadas';render()}
  else if(a==='instalar')deskInstall();
  else if(a==='notifon')notifAtivar();
  else if(a==='trocapin')lockChange();
  else if(a==='cplink')copiar(APPURL);
  else if(a==='cpzap')copiar(MSGZAP);
  else if(a==='novoinf'){if(!S.gab)openInf(null,{unidade:ds_.un})}
  else if(a==='obvinc')obVincular();
  else if(a==='obopen'){const o=obLer();if(o.vault)obAbrir(obUri('open',{vault:o.vault}))}
  else if(a==='obdesv'){const o=obLer();delete o.vault;obGravar(o);render();toast('Obsidian desvinculado')}
  else if(a==='obadd')obAtalho();
  else if(a==='novorq'){if(!S.gab)openRq(null,{unidade:ds_.un})}
  else if(a==='rqno'){await respRq(S.gab?'recusada':'recusada_sub')}
  else if(a==='rqsubok'){await respRq('confirmada')}
  else if(a==='delrq'){if(t.dataset.sure){const id=M.id;hide();if(await del('pedidos',id))toast('Pedido retirado')}else{t.dataset.sure=1;t.textContent='Confirmar retirada'}}
  else if(a==='adddet'){M.dets.push({texto:'',resp:'',prazo:'',un:M.o.unidade});drawDets()}
  else if(a==='arqinf'){const d={...M.o,status:'arquivado',arquivadoEm:new Date().toISOString()};delete d.id;if(await put('informes',M.id,d)){hide();toast('Arquivado')}}
  else if(a==='delinf'){if(t.dataset.sure){const id=M.id;hide();if(await del('informes',id))toast('Informe excluído')}else{t.dataset.sure=1;t.textContent='Confirmar exclusão'}}
  else if(a==='deldet'){if(t.dataset.sure){const id=M.id;hide();if(await del('determinacoes',id))toast('Determinação excluída')}else{t.dataset.sure=1;t.textContent='Confirmar exclusão'}}
  else if(a==='glink')gLink();
  else if(a==='gunlink')gUnlink();
  else if(a==='grefresh'){if(LV()){S.gst='carregando';render();gKey='';gWatchL(true)}else if(S.mcp){S.gst='carregando';render();S.mcp.invalidate(GC,'list_events').catch(()=>{gKey='';gWatch()})}}
  else if(a==='novases')openSes(null);
  else if(a==='minharel'){if(S.relNome){S.mr=true;render()}else openRelNome()}
  else if(a==='rnome')openRelNome();
  else if(a==='rnpg'){$('#frn').elements.rn.value=PGN}
  else if(a==='sairrel'){S.mr=false;render()}
  else if(a==='impxls')openImp();
  else if(a==='impok')doImp(t);
  else if(a==='edses')openSes(S.rs);
  else if(a==='novoit')openIt(null);
  else if(a==='novoct')openCt(null);
  else if(a==='ctv'){S.ctv=t.dataset.v||'';render()}
  else if(a==='spbuscar')spBuscar(false);
  else if(a==='sphoje'){if(S.spHoje){S.spHoje=false;render()}else if(S.gab)spBuscar(true);else{S.spHoje=true;render()}}
  else if(a==='sptodos'){S.spHoje=false;render()}
  else if(a==='spajuda')go('extensao');
  else if(a==='grupocfg'){S.cfg=!S.cfg;cfgSync()}
  else if(a==='cpchrome')copiar('chrome://extensions')
  else if(a==='addad'){M.ads.push({tipo:'prazo'});drawAds();return}
  else if(a==='delct'){if(t.dataset.sure){const id=M.id;hide();if(await del('contratos',id))toast('Contrato excluído')}else{t.dataset.sure=1;t.textContent='Confirmar exclusão'}}
  else if(a==='novoitpt'){if(!S.rs){toast('Cadastre antes uma reunião');return}openIt(null,S.mr&&S.relNome?{relator:S.relNome}:null)}
  else if(a==='retit'){const d=itData();d.situacao='retirado';if(await put('pauta',M.id,d)){hide();toast('Retirado de pauta')}}
  else if(a==='relpg'){$('#fi').elements.relator.value=PGN}
  else if(a==='cppauta'||a==='cpres'){const x=sessoes().find(y=>y.id===S.rs);if(x)copiar(txtPauta(x,a==='cpres'))}
  else if(a==='delses'){if(t.dataset.sure){const id=M.id;if(S.pt.some(y=>y.reuniao===id)){toast('Retire ou mova os processos antes de excluir');return}hide();if(await del('reunioes',id)){S.rs='';toast('Reunião excluída')}}else{t.dataset.sure=1;t.textContent='Confirmar exclusão'}}
  else if(a==='delit'){if(t.dataset.sure){const id=M.id;hide();if(await del('pauta',id))toast('Processo retirado da lista')}else{t.dataset.sure=1;t.textContent='Confirmar exclusão'}}
  else if(a==='proxit'){const d=itData(),cur=sessoes().find(y=>y.id===d.reuniao),nx=sessoes().find(y=>cur&&y.data>cur.data&&y.status!=='cancelada');if(!nx){toast('Não há próxima reunião cadastrada');return}
    if(!await ensureSes(nx))return;const id=M.id;d.obs=((d.obs?d.obs+' · ':'')+(SIT[d.situacao]||'Adiado')+' na reunião de '+fmt(cur.data)).slice(0,500);d.reuniao=nx.id;d.situacao='pautado';d.ordem=itensDe(nx.id).reduce((m,y)=>Math.max(m,y.ordem||0),0)+1;
    if(await put('pauta',id,d)){hide();S.rs=nx.id;render();toast('Levado à reunião de '+fmt(nx.data))}}
  else if(a==='fecharban'){S.ban=0;render()}
  else if(a==='novoobj'){if(!S.u.length){toast('Cadastre antes uma unidade');go('unidades');return}openObj(null,{status:ds_.st,unidade:ds_.un})}
  else if(a==='novoev')openEv(null,{d:ds_.d});
  else if(a==='novaund')openUnd(null);
  else if(a==='addmk')addMk();
  else if(a==='editdef')openDef(M.id);
  else if(a==='validar'){const id=M.id;if(await validar(id))hide()}
  else if(a==='devolver'){const j=$('#jdev'),tx=j.value.trim();if(!tx){toast('Explique o que falta para devolver');j.focus();return}const id=M.id;if(await devolver(id,tx))hide()}
  else if(a==='delobj'){if(t.dataset.sure){const id=M.id;hide();if(await del('objetivos',id)){for(const x of S.a.filter(x=>x.obj===id))await del('andamentos',x.id);toast('Meta excluída')}}else{t.dataset.sure=1;t.textContent='Confirmar exclusão'}}
  else if(a==='delev'){if(t.dataset.sure){const id=M.id;hide();if(await del('eventos',id))toast('Compromisso excluído')}else{t.dataset.sure=1;t.textContent='Confirmar exclusão'}}
  else if(a==='delund'){if(t.dataset.sure){const id=M.id;hide();if(await del('unidades',id))toast('Unidade excluída')}else{t.dataset.sure=1;t.textContent=S.o.some(o=>o.unidade===M.id)?'Há objetivos vinculados — confirmar?':'Confirmar exclusão'}}
  else if(a==='limparex'){if(t.dataset.sure){t.disabled=true;t.textContent='Removendo…';for(const[c,k]of[['determinacoes','det'],['informes','inf'],['andamentos','a'],['objetivos','o'],['objetivos','oa'],['eventos','e'],['unidades','u']])for(const x of (S[k]||[]).filter(x=>x.exemplo))await del(c,x.id);toast('Exemplos removidos')}else{t.dataset.sure=1;t.textContent='Confirmar remoção dos exemplos'}}
});
document.addEventListener('change',async e=>{const id=e.target.id;
  if(e.target.dataset&&e.target.dataset.ad!=null&&M&&M.ads){M.ads[+e.target.dataset.ad][e.target.dataset.f]=e.target.value;return}
  if(id==='ctf'||id==='ctu'||id==='cto'||id==='spt'||id==='spl'||id==='spd'||id==='spp'){S[id]=e.target.value;render();return}
  if(e.target.dataset&&e.target.dataset.spct){const p=(S.sp||[]).find(x=>x.id===e.target.dataset.spct);if(p){const d={...p,contrato:e.target.value};delete d.id;if(!d.contrato)delete d.contrato;if(await put('pareceres',p.id,d))toast(d.contrato==='-'?'Parecer sem contrato':d.contrato?'Parecer ligado ao contrato':'Ligação automática')}return}
  if(id==='pvu'){S.mu=e.target.value;S.su=S.mu;S.perfil=S.mu;savePrefs();render();return}
  if(e.target.dataset&&e.target.dataset.mbu){const m=S.mb.find(x=>x.id===e.target.dataset.mbu);if(m){const d={...m,unidade:e.target.value};delete d.id;if(await put('membros',m.id,d))toast('Unidade atualizada')}return}
  if(id==='susel'){S.su=e.target.value;S.sst='';render();return}
  if(id==='xf'&&e.target.files&&e.target.files[0]){readImp(e.target.files[0]);return}
  if(e.target.dataset&&e.target.dataset.xi!=null&&M&&M.k==='imp'){M.rows[+e.target.dataset.xi].ok=e.target.checked;drawImp();return}if(id==='ffsel'){S.ff=e.target.value;render()}if(id==='agsel'){S.ag=e.target.value;render()}if(id==='hfsel'){S.hf=e.target.value;render()}if(id==='hpsel'){S.hp=e.target.value;render()}if(id==='lsf'){S.lsf=e.target.value;render()}if(id==='lpf'){S.lpf=e.target.value;render()}});
document.addEventListener('input',e=>{if(e.target.id==='ctq'||e.target.id==='spq'){S[e.target.id]=e.target.value;render()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.mc[data-day]')){e.preventDefault();e.target.click()}});

/* ---------- ARRASTAR CARTÕES ---------- */
let dragId=null;
document.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('.kc');if(!c)return;dragId=c.dataset.obj;c.classList.add('drag');try{e.dataTransfer.setData('text/plain',dragId);e.dataTransfer.effectAllowed='move'}catch(_){}} );
document.addEventListener('dragend',e=>{document.querySelectorAll('.drag,.over').forEach(x=>x.classList.remove('drag','over'));dragId=null});
document.addEventListener('dragover',e=>{const c=e.target.closest&&e.target.closest('[data-drop]');if(!c||!dragId)return;e.preventDefault();document.querySelectorAll('.over').forEach(x=>x!==c&&x.classList.remove('over'));c.classList.add('over')});
document.addEventListener('drop',async e=>{const c=e.target.closest&&e.target.closest('[data-drop]');if(!c||!dragId)return;e.preventDefault();const o=S.o.find(x=>x.id===dragId),st=c.dataset.drop;dragId=null;c.classList.remove('over');
  if(!o||o.status===st)return;
  if(st==='bloqueado'){openObj(o.id,{status:'bloqueado'});toast('Informe o motivo do bloqueio e salve');return}
  if(st==='concluido'&&!S.gab){toast('Só o gabinete conclui. Mova para “Entregue” para pedir validação.');return}
  if(st==='concluido'&&o.status==='revisao'){openObj(o.id);toast('Confira e valide a entrega');return}
  const d={...o};delete d.id;d.status=st;if(st!=='bloqueado')d.bloq=null;if(st==='concluido'){d.progresso=100;d.validadoEm=new Date().toISOString()}else d.progresso=prog(d).p;d.atualizado=new Date().toISOString();
  if(await put('objetivos',o.id,d))await put('andamentos',uid(),{obj:o.id,texto:st==='revisao'?'Entrega informada pela unidade — aguarda validação do gabinete.':st==='concluido'?'✅ Concluída pelo gabinete.':'Movida para “'+SN[st][1]+'”.',progresso:d.progresso,status:st,autor:S.me||null,em:new Date().toISOString(),exemplo:false})});

/* ---------- USUÁRIOS E ACESSOS ---------- */
const ukey=e=>String(e||'').toLowerCase().trim().replace(/[^a-z0-9_.~:@+-]/g,'_');
const nlog=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const ulog=u=>u.login||u.email||'';
function ustatus(u){if(u.ativo===false)return['late','Desativado'];if(!u.temSenha)return['warn','Sem senha definida'];if(u.senhaProvisoria)return['warn','Aguardando troca da senha provisória'];const m=(S.mb||[]).filter(x=>nlog(x.login)===nlog(ulog(u))).map(x=>x.ultimo||'').sort().pop(),ul=[u.ultimo||'',m||''].sort().pop();if(!ul)return['warn','Aguardando 1º acesso'];return['ok','Ativo · último acesso '+fmt(ds(new Date(ul)))+' '+new Date(ul).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})]}
function usuariosV(){
  const l=(S.us||[]).slice().sort((a,b)=>(a.perfil==='gab'?0:1)-(b.perfil==='gab'?0:1)||String(U(a.unidade).sigla).localeCompare(String(U(b.unidade).sigla))||String(a.nome).localeCompare(String(b.nome)));
  let h=hero('Gabinete do Procurador-Geral','Usuários e acessos',{body:`<p style="margin:12px 0 0;color:#cfe0ef;max-width:820px">Cada pessoa entra com <b>usuário e senha do próprio sistema</b>, criados aqui. O perfil e a Subprocuradoria vêm do cadastro. Quem não tiver usuário ativo não passa da tela de entrada.</p><div class="acts"><button class="wbtn y" data-act="novousu">＋ Novo usuário</button></div>`});
  h+=`<article class="card" style="margin-bottom:22px"><div class="ch"><h3>👥 Usuários cadastrados</h3><span class="cnt">${l.length}</span></div>${l.length?`<div class="scroll"><table class="utab stack"><thead><tr><th>Nome</th><th>Usuário</th><th>Perfil</th><th>Situação</th><th></th></tr></thead><tbody>${l.map(u=>{const st=ustatus(u);return `<tr class="${u.ativo===false?'off':''}"><td><b>${esc(u.nome)}</b></td><td>${esc(ulog(u))}</td><td>${u.perfil==='gab'?'<span class="rt val">Gabinete</span>':utag(u.unidade)}</td><td><span class="rt ${st[0]}">${esc(st[1])}</span></td><td><div class="da"><button class="b sm" data-usu="${esc(u.id)}">Editar</button></div></td></tr>`}).join('')}</tbody></table></div>`:'<div class="nada">Nenhum usuário cadastrado. Clique em “＋ Novo usuário”.</div>'}</article>`;
  h+=`<div class="help"><h3>Como funciona o acesso</h3><ol><li><b>Crie o usuário</b> com nome, e-mail, usuário, perfil e Subprocuradoria. O sistema gera uma senha forte e a envia para o e-mail cadastrado.</li><li><b>No primeiro acesso</b>, a pessoa entra com a senha enviada e é obrigada a criar uma senha nova (nível Forte) antes de usar o sistema.</li><li>Se alguém esquecer a senha, abra <b>Editar</b> e use <b>Enviar nova senha por e-mail</b>. Para bloquear, use <b>Desativar</b>.</li></ol><p class="hint">As senhas ficam guardadas só em forma cifrada (bcrypt) no banco do sistema, e ninguém consegue lê-las depois de salvas. Você não pode desativar nem tirar o perfil de Gabinete do seu próprio usuário.</p></div>`;
  return h}
function openUsu(id){const u=id?(S.us||[]).find(x=>x.id===id):null;M={k:'usu',id:u?u.id:'',o:u};
  const v=u||{nome:'',login:'',perfil:'sub',unidade:(sortU()[0]||{}).id||'',ativo:true};
  md.innerHTML=`<header><h2>${u?'Editar usuário':'Novo usuário'}</h2><button data-act="fechar" aria-label="Fechar">✕</button></header><form class="f" id="fusu" novalidate>
   <label>Nome<input name="nome" maxlength="120" value="${esc(v.nome)}" placeholder="Nome do Procurador"></label>
   <label>Usuário (para entrar no sistema)<input name="login" maxlength="60" value="${esc(v.login||'')}" ${u&&u.login?'readonly':''} autocomplete="off" placeholder="ex.: wilmer.fiscal"></label>
   <div class="r2"><label>Perfil<select name="perfil">${opt([['sub','Subprocuradoria'],['gab','Gabinete do Procurador-Geral']],v.perfil)}</select></label><label id="lun" ${v.perfil==='gab'?'hidden':''}>Subprocuradoria<select name="unidade">${opt(sortU().map(x=>[x.id,(x.sigla?x.sigla+' — ':'')+x.nome]),v.unidade)}</select></label></div>
   <label>E-mail (a senha provisória é enviada para ele)<input name="email" type="email" maxlength="120" value="${esc(v.email||'')}" autocomplete="off" placeholder="nome@exemplo.com"></label>
   <footer>${u?`<button type="button" class="b d" data-act="delusu">Excluir</button>${u.email?'<button type="button" class="b" data-act="novasenha">Enviar nova senha por e-mail</button>':''}<button type="button" class="b" data-act="${u.ativo===false?'reatusu':'desatusu'}">${u.ativo===false?'Reativar':'Desativar'}</button>`:''}<span></span><button type="button" class="b" data-act="fechar">Cancelar</button><button class="b p">Salvar</button></footer></form>`;show()}
async function saveUsu(){const f=$('#fusu'),fd=new FormData(f),g=k=>String(fd.get(k)||'').trim(),O=M.o;
  if(!g('nome')){toast('Informe o nome');f.elements.nome.focus();return}
  const login=O&&O.login?O.login:nlog(g('login'));
  if(!/^[a-z0-9._@-]{3,60}$/.test(login)){toast('Usuário: de 3 a 60 letras, números, ponto, hífen ou @, sem espaços');f.elements.login.focus();return}
  if((S.us||[]).some(x=>nlog(x.login)===login&&(!O||x.id!==O.id))){toast('Este usuário já existe');return}
  const email=g('email').toLowerCase();
  if(!O&&!email){toast('Informe o e-mail para enviar a senha');f.elements.email.focus();return}
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast('Informe um e-mail válido');f.elements.email.focus();return}
  const id=O?O.id:ukey(login);
  const d={...(O||{}),nome:g('nome'),login,email,perfil:g('perfil'),unidade:g('perfil')==='sub'?g('unidade'):'',ativo:O?O.ativo!==false:true,criado:(O&&O.criado)||new Date().toISOString(),atualizado:new Date().toISOString()};delete d.id;delete d.senhaProvisoria;
  try{const r=await S.db.doc('usuarios/'+id).set(d);hide();
  toast(!O?(r&&r.emailEnviado?'Usuário criado. Senha provisória enviada para '+email:'Usuário criado, mas o e-mail NÃO foi enviado. Abra Editar e use “Enviar nova senha por e-mail”'):'Usuário atualizado')}catch(e){toast(e&&e.message?e.message:'Erro ao salvar')}}
async function novaSenhaUsu(){const O=M.o;try{const r=await S.db.doc('usuarios/'+O.id).set({reset:true});hide();toast(r&&r.emailEnviado?'Nova senha enviada para '+O.email:'A senha foi gerada, mas o e-mail NÃO foi enviado. Verifique o e-mail configurado e tente de novo')}catch(e){toast(e&&e.message?e.message:'Erro ao enviar a nova senha');hide()}}
async function usuFlag(patch,msg){const O=M.o,d={...O,...patch};delete d.id;if(await put('usuarios',O.id,d)){hide();toast(msg)}}

/* ---------- PORTAL DA SUB ---------- *//* ---------- PORTAL DA SUB ---------- */
function openMu(){M={k:'mu'};md.innerHTML=`<header><h2>Bem-vindo ao Portal da Subprocuradoria</h2></header><form class="f" id="fmu" novalidate><p style="margin:0">Escolha a sua unidade. Você vai acompanhar as metas dela, enviar informes ao Gabinete e cumprir as determinações. O Gabinete pode corrigir essa escolha depois.</p><label>Minha Subprocuradoria<select name="un">${opt([['','Selecione…'],...sortU().map(u=>[u.id,(u.sigla?u.sigla+' — ':'')+u.nome])],'')}</select></label><footer><span></span><button class="b p">Entrar no portal</button></footer></form>`;show()}
async function saveMu(){const v=String(new FormData($('#fmu')).get('un')||'');if(!v){toast('Escolha a sua unidade');return}
  if(await put('membros',S.me,{unidade:v,criado:new Date().toISOString()})){S.mu=v;S.muLocal=v;hide();S.view='sub';render();toast('Bem-vindo ao portal da '+(U(v).sigla||U(v).nome))}}
function prevOn(){S.prev=true;S.gabReal=true;S.gab=false;S.mu=S.su||S.f||(sortU()[0]||{}).id||'';S.view='sub';hide();render();scrollTo(0,0)}
function prevOff(){S.prev=false;S.gab=true;S.mu='';S.view='painel';render();scrollTo(0,0)}

/* ---------- APP DE COMPUTADOR ---------- */
const ICO256='/icons/icon256.png',ICO96='/icons/icon96.png';
async function deskInit(){let d=null;try{d=window.claude&&claude.use?await claude.use('desktop'):null}catch(_){}S.desk=d;if(!d)return;
  if(d.app&&d.app.dock){d.app.dock.setIcon(ICO256).catch(()=>{});if(d.window)d.window.setOptions({width:1360,height:880,minWidth:900,minHeight:600}).catch(()=>{});
    if(d.permissions){try{S.notifSt=await d.permissions.state('notifications')}catch(_){S.notifSt='unavailable'}}render();return}
  if(d.install){try{S.inst=await d.install.state()}catch(_){S.inst='unavailable'}render()}}
async function deskInstall(){const d=S.desk;if(!d||!d.install)return;try{const r=await d.install.request();if(r==='installed'){S.inst='installed';toast('Instalação iniciada: o Gabinete PG vai aparecer entre os seus aplicativos')}else if(r==='failed')toast('Não foi possível instalar agora');render()}catch(_){toast('Não foi possível instalar agora')}}
async function notifAtivar(){const d=S.desk;if(!d||!d.permissions)return;try{const r=await d.permissions.request(['notifications']);S.notifSt=r.notifications;if(S.notifSt==='granted')toast('Notificações ativadas');else if(S.notifSt==='denied')toast('Notificações recusadas');if(M&&M.k==='av')drawAv()}catch(_){toast('Não foi possível ativar agora')}}
const NK=new Set();let nInit=false;
function notifCheck(){const d=S.desk;if(!d||!d.notification||S.notifSt!=='granted'||!S.ready)return;const L=avisos().filter(x=>x.n>=2||x.novo),novos=[];
  for(const x of L){const k=x.t+'|'+x.s;if(!NK.has(k)){NK.add(k);if(nInit)novos.push(x)}}nInit=true;
  if(!novos.length)return;const body=novos.length===1?novos[0].t+' — '+novos[0].s:novos.length+' novos avisos no Gabinete PG: '+novos.slice(0,2).map(x=>x.t).join('; ');
  d.notification.show({body:body.slice(0,300)}).catch(()=>{});if(d.app&&d.app.dock)d.app.dock.setBadge(String(urg()||'')).catch(()=>{})}

/* ---------- SESSÃO (login feito pelo servidor Laravel) ---------- */
const IDLE_PC=15*60*1000,IDLE_PWA=90*24*60*60*1000;
function ehPwaInstalado(){return!!((window.matchMedia&&(window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches))||window.navigator.standalone===true)}
function ehSessaoPwa(){return!!(ehPwaInstalado()||(S.sess&&S.sess.sessaoPwa)||(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches)||/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent))}
function limiteInatividade(){return ehSessaoPwa()?IDLE_PWA:IDLE_PC}
const LK={idle:IDLE_PC,last:Date.now(),hid:0};
const lockEl=$('#lock');
const pwIn=(n,ph,ac)=>`<input type="password" autocomplete="${ac||'current-password'}" maxlength="64" name="${n}" class="pinin lgin" placeholder="${ph}" aria-label="${ph}">`;
function lockShow(html){lockEl.innerHTML=`<div class="lbox"><img class="lg" src="${ICO96}" alt=""><h2>Gabinete PG</h2>${html}</div>`;lockEl.hidden=false;S.locked=true;document.body.style.overflow='hidden';setTimeout(()=>{const i=lockEl.querySelector('input');if(i)i.focus()},60)}
function unlock(){lockEl.hidden=true;lockEl.innerHTML='';S.locked=false;document.body.style.overflow='';LK.last=Date.now();if(!S.gab&&!S.prev&&S.ready&&!S.mu)render()}
async function lockStart(){
  try{S.sess=await gpgApi.sessao()}catch(_){lockShow('<p>Não foi possível carregar a sua sessão.</p><button class="b p" data-lk="retry">Tentar de novo</button>');return}
  entrar(S.sess)}
function lockChange(msg){if(!S.sess)return;lockShow(`<p>Trocar a senha de <b>${esc(ulog(S.sess))}</b></p><form id="lkx" novalidate>${pwIn('p0','Senha atual')}${pwIn('p1','Nova senha','new-password')}<div class="fs" id="lkf"></div>${pwIn('p2','Repita a nova senha','new-password')}<button class="b p" disabled>Trocar senha</button></form><p class="lmsg">${esc(msg||'')}</p><button type="button" class="lk" data-lk="cancel">Cancelar</button>`);lockForca()}
function lockForca(){const f=lockEl.querySelector('#lkx');if(!f||!window.gpgForca)return;const p1=f.elements.p1,p2=f.elements.p2,bt=f.querySelector('button.p');let ok=false;const up=()=>{bt.disabled=!(ok&&p2.value!==''&&p2.value===p1.value)};gpgForca.montar(p1,lockEl.querySelector('#lkf'),a=>{ok=a.forte;up()});p2.addEventListener('input',up)}
function textoSessao(){return ehSessaoPwa()?'No celular, sua sessão permanece conectada e só expira após 3 meses sem acesso.':'Por segurança, no computador o sistema sai sozinho depois de 15 minutos sem uso.'}
function minhaSenha(){if(!S.sess)return'';return S.sess.perfil==='gab'?`<div class="help"><h3>Minha senha</h3><p>Usuário: <b>${esc(ulog(S.sess))}</b>. ${textoSessao()}</p><button class="b" data-act="trocapin">🔑 Trocar minha senha</button></div>`:`<div class="help"><h3>Minha senha</h3><p>Usuário: <b>${esc(ulog(S.sess))}</b>. ${textoSessao()} Para trocar a senha, peça ao Gabinete do Procurador-Geral.</p></div>`}
function ajudaPwaHtml(){
  const btnInst=(!ehPwaInstalado()&&S.inst==='available')?`<p style="margin:10px 0 4px"><button type="button" class="b p" data-act="instalar">📲 Instalar aplicativo agora</button></p>`:'';
  const jaInst=ehPwaInstalado()?`<p style="color:var(--grn);font-weight:600">✓ Aplicativo instalado neste dispositivo (sessão ativa por até 3 meses sem uso).</p>`:'';
  return `<div class="help"><h3>Instalar no celular (Android e iPhone)</h3>${jaInst}${btnInst}<p>Instalado no celular, o Gabinete PG abre como aplicativo em tela cheia e mantém sua sessão conectada por até <b>3 meses de inatividade</b>.</p><ol><li><b>Android (Chrome / Samsung / Edge):</b> toque no botão <i>Instalar aplicativo</i> (ou no menu <b>⋮ › Instalar aplicativo</b>).</li><li><b>iPhone / iPad (Safari):</b> toque em <b>Compartilhar</b> (quadrado com seta para cima) e escolha <b>Adicionar à Tela de Início</b>.</li></ol></div><div class="help"><h3>Instalar no computador</h3><ol><li>Abra o sistema no <b>Chrome</b> ou no <b>Edge</b>.</li><li>Clique no ícone de instalar na barra de endereço do navegador.</li></ol></div>`;
}
function mu0(){const m=(S.mb||[]).find(x=>x.id===S.me);return m?m.unidade:(S.muLocal||'')}
function gabEff(){return!!(S.sess&&S.sess.perfil==='gab')}
function entrar(u){S.sess=u;unlock();if(u.perfil==='sub'){S.muLocal=u.unidade;applyPerfil(u.unidade)}else applyPerfil('pg')}
function logout(inatividade){gpgApi.sair(!!inatividade,ehSessaoPwa())}
function lockPerfil(){}
async function applyPerfil(p){S.perfil=p;
  if(gabEff()){S.prev=false;S.gab=true;S.mu='';if(!['painel','quadro','agenda','historico','obsidian','pdf','contratos','sub','colegio','unidades','usuarios','extensao'].includes(S.view)||S.view==='sub'&&!location.hash)S.view='painel'}
  else{S.gab=false;S.prev=false;S.mu=p;if(['painel','usuarios','extensao'].includes(S.view))S.view='sub'}
  if(location.hash!=='#'+S.view)history.replaceState(null,'','#'+S.view);savePrefs();render();scrollTo(0,0)}
lockEl.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,fd=new FormData(f),g=k=>String(fd.get(k)||''),bt=f.querySelector('button.p');if(bt)bt.disabled=true;
  try{
  if(f.id==='lkx'){try{await gpgApi.trocarSenha(g('p0'),g('p1'),g('p2'));unlock();toast('Senha alterada')}catch(err){lockChange(err.message||'Não foi possível trocar a senha.')}}
  }finally{if(bt&&bt.isConnected)bt.disabled=false}
});
lockEl.addEventListener('click',e=>{const b=e.target.closest('[data-lk]');if(!b)return;const k=b.dataset.lk;if(k==='retry')lockStart();else if(k==='cancel')unlock()});
for(const ev of['pointerdown','keydown','wheel','touchstart'])addEventListener(ev,()=>{LK.last=Date.now()},{passive:true});
setInterval(()=>{if(S.sess&&Date.now()-LK.last>limiteInatividade())logout(true)},30000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)LK.hid=Date.now();else if(S.sess&&LK.hid&&Date.now()-LK.hid>limiteInatividade())logout(true)});
window.gpgOnInstallAvailable=()=>{S.inst='available';render()};

/* ---------- INÍCIO ---------- */
const VIEWS=['painel','quadro','agenda','historico','obsidian','pdf','contratos','sub','colegio','unidades','usuarios','extensao'];
const vh=location.hash.slice(1);if(VIEWS.includes(vh))S.view=vh;
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(v&&v!==S.view&&VIEWS.includes(v)){S.view=v;render()}});
render();
setInterval(()=>{if(!M&&S.view!=='unidades'&&S.view!=='pdf'&&!(S.view==='colegio'&&window.gpgNormas&&gpgNormas.aberto())){S.keepSc=true;render()}},60000);
(async()=>{
  const C=window.claude;
  if(!C||!C.use){S.st='Sem banco de dados nesta visualização';unlock();render();return}
  deskInit();
  const [db,usr]=await Promise.all([C.use('db'),C.use('user')]);
  S.usr=usr;if(usr){try{S.me=await usr.id()}catch(_){}try{const ce=await usr.canEdit();S.gab=ce!==false}catch(_){}}
  S.gabReal=S.gab;try{S.isOwner=usr?!!(await usr.isOwner()):false}catch(_){S.isOwner=false}
  if(!S.gab&&(!location.hash||['#painel'].includes(location.hash)))S.view='sub';
setTimeout(()=>{if(S.locked&&!S.db&&!S.sess)unlock()},20000);
  if(!db){S.st='Sem conexão com o servidor';unlock();render();return}
  S.db=db;lockStart();
  const tm=setTimeout(()=>{S.st='Sem resposta do servidor — dados podem estar desatualizados';render()},10000);
  const cols=[['unidades','u'],['objetivos','o'],['andamentos','a'],['eventos','e'],['reunioes','r'],['pauta','pt'],['informes','inf'],['determinacoes','det'],['pedidos','rq'],['contratos','ct'],['pareceres','sp'],['membros','mb'],['usuarios','us']];
  let pend=null;const sched=()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=null;render()})};
  if(S.me){try{db.doc('data/users/'+S.me+'/prefs').onSnapshot(s=>{if(s.exists){const pd0=s.data()||{};S.seen=String(pd0.seen||'');if(pd0.relNome!=null)S.relNome=String(pd0.relNome);if(pd0.perfil&&!S.perfil)S.perfil=String(pd0.perfil);if(pd0.gcal&&!S.gon)gResume()}sched()},()=>{})}catch(_){}}
  for(const[c,k]of cols){
    db.collection(c).onSnapshot(snap=>{S[k]=snap.docs.filter(d=>d.exists).map(d=>({...d.data(),id:d.id}));if(k==='o'){S.oa=S.o.filter(o=>o.arquivada);S.o=S.o.filter(o=>!o.arquivada)}if(!snap.metadata.fromCache){S.got[k]=1;if(Object.keys(S.got).length===cols.length){clearTimeout(tm);S.st='Sincronizado';S.ready=true}}sched()},err=>{clearTimeout(tm);S.st=err&&err.code==='revoked'?'Acesso encerrado':'Falha na sincronização';sched()});
  }
})();
}
