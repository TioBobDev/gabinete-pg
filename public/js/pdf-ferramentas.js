/* Ferramentas PDF do Gabinete PG.
   Tudo roda no navegador: os arquivos não são enviados ao servidor.
   Bibliotecas em /vendor/pdf (carregadas só quando a aba é usada):
   pdf-lib (@cantoo, com criptografia), pdf.js (desenhar páginas e ler texto) e fflate (ZIP). */
(function(){
'use strict';
let C=null; // {hero,esc,toast,render}
const esc=s=>C.esc(s);
const VND='/vendor/pdf/';

/* ---------- bibliotecas ---------- */
const scr={};
function script(src,glob){if(window[glob])return Promise.resolve(window[glob]);if(!scr[src])scr[src]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=()=>window[glob]?res(window[glob]):rej(new Error('Biblioteca não carregou'));s.onerror=()=>{delete scr[src];rej(new Error('Não foi possível carregar '+src))};document.head.appendChild(s)});return scr[src]}
const libPdf=()=>script(VND+'pdf-lib.min.js','PDFLib');
const libZip=()=>script(VND+'fflate.min.js','fflate');
let pjsP=null;
function libPjs(){if(!pjsP)pjsP=import(VND+'pdf.min.js').then(m=>{m.GlobalWorkerOptions.workerSrc=VND+'pdf.worker.min.js';return m}).catch(e=>{pjsP=null;throw e});return pjsP}

/* ---------- ferramentas ---------- */
const T=[
 {k:'juntar',ic:'🧩',n:'Juntar PDF',d:'Una vários PDFs em um só arquivo, na ordem que quiser.',ac:'pdf',multi:true,bt:'Juntar PDF'},
 {k:'dividir',ic:'✂️',n:'Dividir PDF',d:'Separe um PDF em vários arquivos: página a página, por intervalos ou a cada N páginas.',ac:'pdf',bt:'Dividir PDF'},
 {k:'extrair',ic:'📑',n:'Extrair páginas',d:'Crie um PDF só com as páginas escolhidas.',ac:'pdf',bt:'Extrair páginas'},
 {k:'remover',ic:'🗑️',n:'Remover páginas',d:'Tire do PDF as páginas que não interessam.',ac:'pdf',bt:'Remover páginas'},
 {k:'organizar',ic:'🗂️',n:'Organizar PDF',d:'Veja as páginas em miniatura para mudar a ordem, girar ou excluir.',ac:'pdf',bt:'Salvar PDF organizado'},
 {k:'girar',ic:'🔄',n:'Girar PDF',d:'Gire todas as páginas ou só algumas.',ac:'pdf',bt:'Girar PDF'},
 {k:'comprimir',ic:'🗜️',n:'Comprimir PDF',d:'Diminua o tamanho do arquivo para enviar por e-mail ou protocolar.',ac:'pdf',bt:'Comprimir PDF'},
 {k:'img2pdf',ic:'🖼️',n:'Imagem para PDF',d:'Transforme fotos e imagens (JPG, PNG) em um PDF.',ac:'image/*',multi:true,bt:'Converter para PDF'},
 {k:'pdf2img',ic:'📷',n:'PDF para JPG',d:'Transforme cada página do PDF em uma imagem JPG.',ac:'pdf',bt:'Converter para JPG'},
 {k:'numerar',ic:'🔢',n:'Numerar páginas',d:'Coloque número nas páginas, como “Página 1 de 10” ou “fl. 1”.',ac:'pdf',bt:'Numerar páginas'},
 {k:'marca',ic:'💧',n:'Marca d’água',d:'Escreva um texto por cima das páginas, como “MINUTA” ou “CONFIDENCIAL”.',ac:'pdf',bt:'Aplicar marca d’água'},
 {k:'proteger',ic:'🔒',n:'Proteger PDF',d:'Coloque senha para abrir o PDF.',ac:'pdf',bt:'Proteger PDF'},
 {k:'desbloquear',ic:'🔓',n:'Desbloquear PDF',d:'Tire a senha de um PDF de que você sabe a senha.',ac:'pdf',bt:'Desbloquear PDF'},
 {k:'pdf2txt',ic:'📝',n:'PDF para texto',d:'Copie o texto do PDF para colar em uma minuta (PDF digitalizado sem OCR não tem texto).',ac:'pdf',bt:'Extrair texto'},
];
const TK=k=>T.find(t=>t.k===k);

/* ---------- estado (sobrevive aos redesenhos da tela) ---------- */
const P={tool:'',files:[],opt:{},pages:[],busy:'',res:[],err:'',txt:''};
const DEF={dmode:'cada',faixas:'',cadaN:'2',pags:'',ang:'90',quais:'todas',nivel:'media',tam:'a4',marg:'s',pos:'bd',fmt:'pag',ini:'1',fonte:'11',mtxt:'MINUTA',mop:'25',mcor:'cinza',mtam:'60',pw1:'',pw2:'',pw:'',dpi:'150'};
const op=k=>P.opt[k]!=null?P.opt[k]:DEF[k];
function reset(tool){for(const r of P.res)URL.revokeObjectURL(r.url);Object.assign(P,{tool,files:[],opt:{},pages:[],busy:'',res:[],err:'',txt:''})}
const kb=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1).replace('.',',')+' MB';
const base=n=>String(n||'arquivo').replace(/\.[^.]+$/,'');
const redraw=()=>C&&C.render();
async function busy(msg,fn){P.busy=msg;P.err='';redraw();await new Promise(r=>setTimeout(r,30));try{await fn()}catch(e){console.error(e);P.err=msgErro(e)}finally{P.busy='';redraw()}}
const status=m=>{P.busy=m;const b=document.querySelector('.pdbusy span');if(b)b.textContent=m};
function msgErro(e){const m=String(e&&e.message||e);if(/encrypt|password/i.test(m))return 'Este PDF tem senha. Use antes a ferramenta “Desbloquear PDF”.';if(/^[a-zà-ú]/.test(m)&&!/[A-Z][a-z]+[A-Z]/.test(m))return m[0].toUpperCase()+m.slice(1)+'.';if(/WinAnsi|cannot encode/i.test(m))return 'O texto tem um caractere que a fonte do PDF não aceita (por exemplo, emoji). Tire esse caractere e tente de novo.';if(/Invalid PDF|No PDF header|Failed to parse/i.test(m))return 'O arquivo não parece ser um PDF válido.';return 'Não foi possível concluir: '+m}

/* ---------- arquivos ---------- */
let fid=0;
async function addFiles(list){
  const t=TK(P.tool);if(!t)return;
  let fs=[...list].filter(f=>t.ac==='pdf'?/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name):/^image\//.test(f.type));
  const ign=list.length-fs.length;
  if(!t.multi){fs=fs.slice(0,1);P.files=[];P.pages=[]}
  if(!fs.length){C.toast(t.ac==='pdf'?'Escolha um arquivo PDF':'Escolha imagens JPG ou PNG');return}
  for(const r of P.res)URL.revokeObjectURL(r.url);P.res=[];P.txt='';P.err='';
  const novos=fs.map(f=>({id:++fid,name:f.name,size:f.size,file:f,pages:null,thumb:'',lock:false}));
  P.files.push(...novos);redraw();
  if(ign)C.toast(ign+' arquivo(s) ignorado(s): tipo não aceito nesta ferramenta');
  for(const f of novos){
    try{
      f.bytes=new Uint8Array(await f.file.arrayBuffer());
      if(t.ac==='pdf'){
        const pj=await libPjs();const doc=await pj.getDocument({data:f.bytes.slice()}).promise.catch(e=>{if(e&&e.name==='PasswordException'){f.lock=true;return null}throw e});
        if(doc){f.pages=doc.numPages;f.thumb=await thumb(doc,1,110);
          if(P.tool==='organizar'){P.pages=[];for(let i=1;i<=doc.numPages;i++){P.pages.push({i:i-1,rot:0,thumb:i===1?f.thumb:''})}redraw();for(let i=2;i<=doc.numPages;i++){const p=P.pages.find(x=>x.i===i-1);if(p)p.thumb=await thumb(doc,i,110);if(i%6===0||i===doc.numPages)redraw()}}
          doc.destroy()}
      }else f.thumb=URL.createObjectURL(f.file);
    }catch(e){console.error(e);f.erro=true}
    redraw();
  }
}
async function thumb(doc,n,w){const pg=await doc.getPage(n),v1=pg.getViewport({scale:1}),v=pg.getViewport({scale:w/v1.width});const c=document.createElement('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;const u=c.toDataURL('image/jpeg',.7);pg.cleanup();return u}

/* ---------- utilidades de páginas ---------- */
// "1-3, 5, 8-" → [[1,3],[5,5],[8,n]] (números de página começando em 1)
function faixas(txt,n){
  const out=[];for(const raw of String(txt||'').split(/[,;]+/)){const s=raw.trim().replace(/\s/g,'');if(!s)continue;
    const m=s.match(/^(\d*)(?:(-|a|até)(\d*))?$/i);if(!m)throw new Error('não entendi “'+raw.trim()+'”. Use, por exemplo, 1-3, 5, 8-10');
    let a=m[1]?+m[1]:1,b=m[2]?(m[3]?+m[3]:n):a;if(a>b)[a,b]=[b,a];
    if(a<1||b>n)throw new Error('a página '+(a<1?a:b)+' não existe (o PDF tem '+n+' páginas)');out.push([a,b])}
  if(!out.length)throw new Error('informe as páginas');return out}
const listaPags=(txt,n)=>{const s=new Set();for(const[a,b]of faixas(txt,n))for(let i=a;i<=b;i++)s.add(i-1);return[...s].sort((x,y)=>x-y)};
async function carregar(f,opt){const L=await libPdf();return L.PDFDocument.load(f.bytes,{updateMetadata:false,...(opt||{})})}
async function novoCom(src,idx){const L=await libPdf(),d=await L.PDFDocument.create(),ps=await d.copyPages(src,idx);ps.forEach(p=>d.addPage(p));return d}
function saida(name,bytes,type){const blob=new Blob([bytes],{type:type||'application/pdf'});P.res.push({name,url:URL.createObjectURL(blob),size:blob.size})}
async function zipar(nome,itens){const z=await libZip(),o={},usados={};for(const it of itens){let n=it.name;if(usados[n]){let k=2;while(usados[base(n)+' ('+k+')'+n.slice(base(n).length)])k++;n=base(n)+' ('+k+')'+n.slice(base(n).length)}usados[n]=1;o[n]=[it.bytes,{level:0}]}saida(nome,z.zipSync(o),'application/zip')}
const salvar=d=>d.save({useObjectStreams:true});
const um=()=>{const f=P.files[0];if(!f)throw new Error('escolha o arquivo primeiro');if(f.lock&&P.tool!=='desbloquear')throw new Error('password');return f};

/* ---------- execução ---------- */
const RUN={
  async juntar(){if(P.files.length<2)throw new Error('escolha pelo menos dois PDFs');const L=await libPdf(),d=await L.PDFDocument.create();let i=0;
    for(const f of P.files){if(f.lock)throw new Error('password');status('Juntando '+(++i)+' de '+P.files.length+'…');const s=await carregar(f);(await d.copyPages(s,s.getPageIndices())).forEach(p=>d.addPage(p))}
    saida(base(P.files[0].name)+' (juntado).pdf',await salvar(d))},
  async dividir(){const f=um(),s=await carregar(f),n=s.getPageCount(),m=op('dmode');let gr=[];
    if(m==='cada')for(let i=0;i<n;i++)gr.push([i+1,i+1]);
    else if(m==='n'){const k=Math.max(1,parseInt(op('cadaN'))||1);for(let i=1;i<=n;i+=k)gr.push([i,Math.min(n,i+k-1)])}
    else gr=faixas(op('faixas'),n);
    if(gr.length===1&&gr[0][0]===1&&gr[0][1]===n)throw new Error('o resultado seria igual ao original: escolha intervalos menores');
    const its=[];let c=0;for(const[a,b]of gr){status('Criando arquivo '+(++c)+' de '+gr.length+'…');const d=await novoCom(s,Array.from({length:b-a+1},(_,j)=>a-1+j));its.push({name:base(f.name)+' - '+(a===b?'pág '+a:'págs '+a+'-'+b)+'.pdf',bytes:await salvar(d)})}
    if(its.length===1)saida(its[0].name,its[0].bytes);else{await zipar(base(f.name)+' (dividido).zip',its);for(const it of its)saida(it.name,it.bytes)}},
  async extrair(){const f=um(),s=await carregar(f),idx=listaPags(op('pags'),s.getPageCount());saida(base(f.name)+' (págs '+op('pags').replace(/\s/g,'')+').pdf',await salvar(await novoCom(s,idx)))},
  async remover(){const f=um(),s=await carregar(f),n=s.getPageCount(),rm=new Set(listaPags(op('pags'),n)),idx=s.getPageIndices().filter(i=>!rm.has(i));if(!idx.length)throw new Error('não dá para remover todas as páginas');saida(base(f.name)+' (sem '+rm.size+' pág).pdf',await salvar(await novoCom(s,idx)))},
  async organizar(){const f=um();if(!P.pages.length)throw new Error('todas as páginas foram excluídas');const L=await libPdf(),s=await carregar(f),d=await novoCom(s,P.pages.map(p=>p.i));
    d.getPages().forEach((pg,j)=>{const r=P.pages[j].rot;if(r)pg.setRotation(L.degrees((pg.getRotation().angle+r)%360))});saida(base(f.name)+' (organizado).pdf',await salvar(d))},
  async girar(){const f=um(),L=await libPdf(),s=await carregar(f),n=s.getPageCount(),a=+op('ang'),idx=op('quais')==='todas'?s.getPageIndices():listaPags(op('pags'),n);
    for(const i of idx){const pg=s.getPage(i);pg.setRotation(L.degrees((pg.getRotation().angle+a)%360))}saida(base(f.name)+' (girado).pdf',await salvar(s))},
  async comprimir(){const f=um(),nv=op('nivel');let bytes;
    if(nv==='leve'){bytes=await salvar(await carregar(f))}
    else{const cfg={media:[110,.62],forte:[80,.5]}[nv]||[110,.62],L=await libPdf(),pj=await libPjs(),doc=await pj.getDocument({data:f.bytes.slice()}).promise,d=await L.PDFDocument.create();
      for(let i=1;i<=doc.numPages;i++){status('Comprimindo página '+i+' de '+doc.numPages+'…');const pg=await doc.getPage(i),v1=pg.getViewport({scale:1}),v=pg.getViewport({scale:cfg[0]/72}),c=document.createElement('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:cx,viewport:v}).promise;
        const jb=await new Promise(r=>c.toBlob(r,'image/jpeg',cfg[1])),im=await d.embedJpg(new Uint8Array(await jb.arrayBuffer())),np=d.addPage([v1.width,v1.height]);np.drawImage(im,{x:0,y:0,width:v1.width,height:v1.height});pg.cleanup();c.width=c.height=0}
      doc.destroy();bytes=await d.save()}
    if(bytes.length>=f.size){P.err='Este PDF já está bem comprimido: o resultado não ficou menor que o original ('+kb(f.size)+').'+(nv==='leve'?' Tente o nível “Recomendada”.':'');return}
    saida(base(f.name)+' (comprimido).pdf',bytes);P.res[P.res.length-1].nota='de '+kb(f.size)+' para '+kb(bytes.length)+' ('+Math.round((1-bytes.length/f.size)*100)+'% menor)'},
  async img2pdf(){if(!P.files.length)throw new Error('escolha as imagens');const L=await libPdf(),d=await L.PDFDocument.create(),a4=op('tam')==='a4',mg=a4&&op('marg')==='s'?28:0;let i=0;
    for(const f of P.files){status('Convertendo imagem '+(++i)+' de '+P.files.length+'…');let im;
      if(/jpe?g$/i.test(f.file.type))im=await d.embedJpg(f.bytes);else if(/png$/i.test(f.file.type))im=await d.embedPng(f.bytes);
      else{const bm=await createImageBitmap(f.file),c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);cx.drawImage(bm,0,0);const jb=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));im=await d.embedJpg(new Uint8Array(await jb.arrayBuffer()))}
      if(!a4){d.addPage([im.width*.75,im.height*.75]).drawImage(im,{x:0,y:0,width:im.width*.75,height:im.height*.75});continue}
      const land=im.width>im.height,W=land?841.89:595.28,H=land?595.28:841.89,k=Math.min((W-2*mg)/im.width,(H-2*mg)/im.height,1),w=im.width*k,h=im.height*k;d.addPage([W,H]).drawImage(im,{x:(W-w)/2,y:(H-h)/2,width:w,height:h})}
    saida(base(P.files[0].name)+(P.files.length>1?' e outras':'')+'.pdf',await salvar(d))},
  async pdf2img(){const f=um(),pj=await libPjs(),doc=await pj.getDocument({data:f.bytes.slice()}).promise,dpi=+op('dpi')||150,its=[];
    for(let i=1;i<=doc.numPages;i++){status('Convertendo página '+i+' de '+doc.numPages+'…');const pg=await doc.getPage(i),v=pg.getViewport({scale:dpi/72}),c=document.createElement('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);const cx=c.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:cx,viewport:v}).promise;
      const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));its.push({name:base(f.name)+' - pág '+String(i).padStart(String(doc.numPages).length,'0')+'.jpg',bytes:new Uint8Array(await b.arrayBuffer())});pg.cleanup();c.width=c.height=0}
    doc.destroy();if(its.length===1)saida(its[0].name,its[0].bytes,'image/jpeg');else{await zipar(base(f.name)+' (imagens).zip',its);for(const it of its)saida(it.name,it.bytes,'image/jpeg')}},
  async numerar(){const f=um(),L=await libPdf(),s=await carregar(f),font=await s.embedFont(L.StandardFonts.Helvetica),n=s.getPageCount(),ini=parseInt(op('ini'))||1,fs=Math.max(6,Math.min(40,+op('fonte')||11)),pos=op('pos'),fm=op('fmt'),tot=n+ini-1;
    s.getPages().forEach((pg,j)=>{const num=j+ini,t=fm==='num'?String(num):fm==='fl'?'fl. '+num:fm==='de'?num+' / '+tot:'Página '+num+' de '+tot;
      const {width:W,height:H}=pg.getSize(),w=font.widthOfTextAtSize(t,fs),m=28,x=pos[1]==='e'?m:pos[1]==='c'?(W-w)/2:W-m-w,y=pos[0]==='s'?H-m-fs:m;pg.drawText(t,{x,y,size:fs,font,color:L.rgb(.15,.15,.15)})});
    saida(base(f.name)+' (numerado).pdf',await salvar(s))},
  async marca(){const f=um(),tx=String(op('mtxt')||'').trim();if(!tx)throw new Error('escreva o texto da marca d’água');const L=await libPdf(),s=await carregar(f),font=await s.embedFont(L.StandardFonts.HelveticaBold),op_=Math.max(.05,Math.min(1,(+op('mop')||25)/100)),cor={cinza:L.rgb(.45,.45,.45),vermelho:L.rgb(.8,.1,.1),azul:L.rgb(.05,.3,.6)}[op('mcor')]||L.rgb(.45,.45,.45);
    for(const pg of s.getPages()){const{width:W,height:H}=pg.getSize();let fs=Math.max(10,+op('mtam')||60);const diag=Math.hypot(W,H)*.85;let w=font.widthOfTextAtSize(tx,fs);if(w>diag){fs=fs*diag/w;w=diag}
      const ang=Math.atan2(H,W),cx=W/2,cy=H/2,x=cx-Math.cos(ang)*w/2+Math.sin(ang)*fs*.35,y=cy-Math.sin(ang)*w/2-Math.cos(ang)*fs*.35;pg.drawText(tx,{x,y,size:fs,font,color:cor,opacity:op_,rotate:L.radians(ang)})}
    saida(base(f.name)+' (marca dagua).pdf',await salvar(s))},
  async proteger(){const f=um(),a=op('pw1'),b=op('pw2');if(a.length<4)throw new Error('a senha precisa ter pelo menos 4 caracteres');if(a!==b)throw new Error('as duas senhas não são iguais');
    const s=await carregar(f),ow=Array.from(crypto.getRandomValues(new Uint8Array(18)),x=>x.toString(16).padStart(2,'0')).join('');s.encrypt({userPassword:a,ownerPassword:ow,permissions:{printing:'highResolution',copying:true,modifying:false,annotating:true,fillingForms:true,contentAccessibility:true,documentAssembly:false}});
    saida(base(f.name)+' (protegido).pdf',await s.save());P.opt.pw1=P.opt.pw2=''},
  async desbloquear(){const f=P.files[0];if(!f)throw new Error('escolha o arquivo primeiro');let s;
    try{s=await carregar(f,{password:op('pw')})}catch(e){if(/password|decrypt|encrypt/i.test(String(e&&e.message)))throw new Error(op('pw')?'senha incorreta':'digite a senha atual do PDF');throw e}
    if(!f.lock&&!s.isEncrypted){P.err='Este PDF não tem senha para abrir: não há o que desbloquear.';return}
    // Copiar as páginas para um documento novo é o que tira a criptografia (salvar o mesmo documento a mantém).
    const d=await novoCom(s,s.getPageIndices()),ti=s.getTitle();if(ti)d.setTitle(ti);
    saida(base(f.name)+' (sem senha).pdf',await salvar(d));P.opt.pw=''},
  async pdf2txt(){const f=um(),pj=await libPjs(),doc=await pj.getDocument({data:f.bytes.slice()}).promise;let out=[];
    for(let i=1;i<=doc.numPages;i++){status('Lendo página '+i+' de '+doc.numPages+'…');const pg=await doc.getPage(i),tc=await pg.getTextContent();let s='';for(const it of tc.items){s+=it.str;if(it.hasEOL)s+='\n';else if(it.str&&!/\s$/.test(it.str))s+=' '}out.push(s.replace(/[ \t]+\n/g,'\n').replace(/ {2,}/g,' ').trim());pg.cleanup()}
    doc.destroy();const txt=out.map((t,i)=>'--- Página '+(i+1)+' ---\n'+t).join('\n\n');
    if(!out.join('').trim()){P.err='Não há texto neste PDF: ele parece ser uma imagem digitalizada (precisaria de OCR).';return}
    P.txt=txt;saida(base(f.name)+'.txt',new TextEncoder().encode(txt),'text/plain;charset=utf-8')},
};

/* ---------- tela ---------- */
function opcoes(t){
  const inp=(k,lab,ext)=>`<label>${lab}<input data-po="${k}" value="${esc(op(k))}" ${ext||''}></label>`;
  const sel=(k,lab,os)=>`<label>${lab}<select data-po="${k}">${os.map(([v,l])=>`<option value="${v}"${op(k)===v?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
  const n=(P.files[0]||{}).pages;const tot=n?`<p class="hint">O PDF tem ${n} página${n>1?'s':''}.</p>`:'';
  switch(t.k){
   case 'dividir':return sel('dmode','Como dividir',[['cada','Uma página em cada arquivo'],['faixas','Pelos intervalos que eu escrever'],['n','A cada N páginas']])+(op('dmode')==='faixas'?inp('faixas','Intervalos (cada um vira um arquivo)','placeholder="Ex.: 1-3, 4-10, 11-"'):op('dmode')==='n'?inp('cadaN','Páginas por arquivo','type="number" min="1" inputmode="numeric"'):'')+tot;
   case 'extrair':return inp('pags','Páginas que ficam no novo PDF','placeholder="Ex.: 1-3, 7, 10-12"')+tot;
   case 'remover':return inp('pags','Páginas a remover','placeholder="Ex.: 2, 5-6"')+tot;
   case 'girar':return sel('ang','Girar',[['90','90° para a direita'],['180','180° (de cabeça para baixo)'],['270','90° para a esquerda']])+sel('quais','Quais páginas',[['todas','Todas'],['algumas','Só algumas']])+(op('quais')==='algumas'?inp('pags','Páginas','placeholder="Ex.: 1, 3-4"'):'')+tot;
   case 'comprimir':return sel('nivel','Nível de compressão',[['leve','Leve: mantém o texto selecionável (reduz pouco)'],['media','Recomendada: boa qualidade, bem menor'],['forte','Forte: menor possível, qualidade mais baixa']])+(op('nivel')!=='leve'?'<p class="hint">Nos níveis Recomendada e Forte as páginas viram imagem: o texto deixa de ser selecionável. Bom para PDFs digitalizados e para protocolar.</p>':'');
   case 'img2pdf':return sel('tam','Tamanho da página',[['a4','A4 (a imagem se ajusta à folha)'],['img','Do tamanho da imagem']])+(op('tam')==='a4'?sel('marg','Margem',[['s','Com margem'],['n','Sem margem']]):'');
   case 'pdf2img':return sel('dpi','Qualidade',[['100','Normal (100 dpi, arquivos menores)'],['150','Boa (150 dpi)'],['220','Alta (220 dpi, arquivos maiores)']]);
   case 'numerar':return `<div class="r2">${sel('fmt','Formato',[['pag','Página 1 de 10'],['num','1'],['de','1 / 10'],['fl','fl. 1']])}${sel('pos','Posição',[['bd','Embaixo, à direita'],['bc','Embaixo, no centro'],['be','Embaixo, à esquerda'],['sd','Em cima, à direita'],['sc','Em cima, no centro'],['se','Em cima, à esquerda']])}</div><div class="r2">${inp('ini','Começar no número','type="number" min="1" inputmode="numeric"')}${inp('fonte','Tamanho da letra','type="number" min="6" max="40" inputmode="numeric"')}</div>`;
   case 'marca':return inp('mtxt','Texto','maxlength="60"')+`<div class="r2">${sel('mcor','Cor',[['cinza','Cinza'],['vermelho','Vermelho'],['azul','Azul']])}${sel('mop','Transparência',[['15','Bem clara'],['25','Clara'],['40','Média'],['60','Forte']])}</div>`+sel('mtam','Tamanho',[['40','Pequeno'],['60','Médio'],['90','Grande']]);
   case 'proteger':return `<div class="r2">${inp('pw1','Senha para abrir','type="password" autocomplete="new-password"')}${inp('pw2','Repita a senha','type="password" autocomplete="new-password"')}</div><p class="hint">Guarde a senha: sem ela o PDF não abre. A proteção usa criptografia AES-256.</p>`;
   case 'desbloquear':return inp('pw','Senha atual do PDF','type="password" autocomplete="off"')+'<p class="hint">Só funciona se você souber a senha. O novo arquivo abre sem pedir senha.</p>';
  }
  return '';
}
function lista(t){
  if(!P.files.length)return '';
  if(t.k==='organizar'){const f=P.files[0];if(!P.pages.length&&f.pages==null)return `<p class="hint">Lendo as páginas…</p>`;
    return `<div class="pdhd"><b>${esc(f.name)}</b><span class="hint">${P.pages.length} página(s) · use as setas para mudar a ordem e ↻ para girar</span><button class="b sm" data-pdf="trocar">Trocar arquivo</button></div><div class="pdpg">${P.pages.map((p,j)=>`<figure><div class="th">${p.thumb?`<img src="${p.thumb}" alt="" style="transform:rotate(${p.rot}deg)">`:'<i>…</i>'}</div><figcaption>pág. ${p.i+1}</figcaption><div class="pa"><button data-pdf="pesq" data-j="${j}" title="Mover para a esquerda" aria-label="Mover para a esquerda" ${j?'':'disabled'}>◀</button><button data-pdf="prot" data-j="${j}" title="Girar" aria-label="Girar">↻</button><button data-pdf="pdel" data-j="${j}" title="Excluir página" aria-label="Excluir página">✕</button><button data-pdf="pdir" data-j="${j}" title="Mover para a direita" aria-label="Mover para a direita" ${j<P.pages.length-1?'':'disabled'}>▶</button></div></figure>`).join('')}</div>`}
  return `<ul class="pdfs">${P.files.map((f,j)=>`<li>${f.thumb?`<img src="${f.thumb}" alt="">`:`<span class="ph">${t.ac==='pdf'?'PDF':'IMG'}</span>`}<div><b>${esc(f.name)}</b><small>${kb(f.size)}${f.pages!=null?' · '+f.pages+' pág.':''}${f.lock?' · 🔒 com senha':''}${f.erro?' · ⚠️ arquivo com problema':''}</small></div><span class="pact">${t.multi&&P.files.length>1?`<button data-pdf="sobe" data-j="${j}" aria-label="Subir" title="Subir" ${j?'':'disabled'}>▲</button><button data-pdf="desce" data-j="${j}" aria-label="Descer" title="Descer" ${j<P.files.length-1?'':'disabled'}>▼</button>`:''}<button data-pdf="tira" data-j="${j}" aria-label="Tirar" title="Tirar da lista">✕</button></span></li>`).join('')}</ul>`;
}
function resultado(){
  if(!P.res.length&&!P.txt)return '';
  const zip=P.res.find(r=>/\.zip$/.test(r.name)),princ=zip?[zip]:P.res.slice(0,1),resto=zip?P.res.filter(r=>r!==zip):P.res.slice(1);
  return `<article class="card pdres"><div class="ch"><h3>✅ Pronto</h3></div><div class="pdin">${princ.map(r=>`<a class="b p pddl" href="${r.url}" download="${esc(r.name)}">⬇ Baixar ${esc(r.name)}</a><span class="hint">${kb(r.size)}${r.nota?' · '+esc(r.nota):''}</span>`).join('')}
   ${resto.length?`<details><summary>Ou baixe um por um (${resto.length})</summary><ul class="pdls">${resto.map(r=>`<li><a href="${r.url}" download="${esc(r.name)}">${esc(r.name)}</a> <small>${kb(r.size)}</small></li>`).join('')}</ul></details>`:''}
   ${P.txt?`<div class="pdtx"><button class="b sm" data-pdf="copiar">📋 Copiar texto</button><textarea readonly rows="10">${esc(P.txt.slice(0,200000))}</textarea></div>`:''}
   <p class="hint">O arquivo foi gerado neste computador; nada foi enviado pela internet.</p><button class="b sm" data-pdf="denovo">Fazer outro</button></div></article>`;
}
function view(){
  const t=TK(P.tool);
  if(!t){
    const body=`<p style="margin:12px 0 0;color:#cfe0ef;max-width:760px">Juntar, dividir, comprimir, converter e proteger PDFs sem sair do Gabinete. Tudo é feito <b>neste computador</b>: os arquivos não são enviados para nenhum site.</p>`;
    return C.hero('Ferramentas','PDF',{body})+`<div class="pdgrid">${T.map(x=>`<button class="pdtool" data-pdf="abrir" data-k="${x.k}"><span class="ic">${x.ic}</span><b>${esc(x.n)}</b><span>${esc(x.d)}</span></button>`).join('')}</div>`;
  }
  const pronto=t.k==='juntar'?P.files.length>1:P.files.length>0;
  const body=`<div class="acts"><button class="obtn" data-pdf="voltar">← Todas as ferramentas</button></div><p style="margin:12px 0 0;color:#cfe0ef;max-width:760px">${esc(t.d)}</p>`;
  let h=C.hero('Ferramentas PDF',t.ic+' '+t.n,{body});
  h+=`<article class="card"><div class="pdin">`;
  if(!(P.files.length&&!t.multi))h+=`<label class="pdz" tabindex="0"><input type="file" data-pdfin ${t.multi?'multiple':''} accept="${t.ac==='pdf'?'application/pdf,.pdf':'image/jpeg,image/png,image/webp'}" hidden><b>${P.files.length?'＋ Adicionar mais arquivos':t.multi?'Escolher arquivos':'Escolher arquivo'}</b><span>ou arraste ${t.multi?'os arquivos':'o arquivo'} para cá</span></label>`;
  h+=lista(t);
  if(t.k==='juntar'&&P.files.length===1)h+='<p class="hint">Adicione pelo menos mais um PDF para juntar.</p>';
  if(pronto){const o=opcoes(t);if(o)h+=`<form class="f pdop" onsubmit="return false">${o}</form>`}
  if(P.err)h+=`<p class="pderr" role="alert">${esc(P.err)}</p>`;
  if(P.busy)h+=`<p class="pdbusy" role="status"><i></i><span>${esc(P.busy)}</span></p>`;
  else if(pronto)h+=`<div class="pdgo"><button class="b p" data-pdf="rodar">${esc(t.bt)}</button>${!t.multi&&t.k!=='organizar'?'<button class="b" data-pdf="trocar">Trocar arquivo</button>':''}</div>`;
  h+=`</div></article>`+resultado();
  return h;
}

/* ---------- eventos ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-pdf]');if(!b)return;const a=b.dataset.pdf,j=+b.dataset.j;
  if(a==='abrir'){reset(b.dataset.k);redraw();scrollTo(0,0);return}
  if(a==='voltar'){reset('');redraw();return}
  if(a==='denovo'||a==='trocar'){const t=P.tool;reset(t);redraw();return}
  if(a==='tira'){P.files.splice(j,1);if(P.tool==='organizar')P.pages=[];redraw();return}
  if(a==='sobe'||a==='desce'){const k=a==='sobe'?j-1:j+1;if(k<0||k>=P.files.length)return;[P.files[j],P.files[k]]=[P.files[k],P.files[j]];redraw();return}
  if(a==='pesq'||a==='pdir'){const k=a==='pesq'?j-1:j+1;if(k<0||k>=P.pages.length)return;[P.pages[j],P.pages[k]]=[P.pages[k],P.pages[j]];redraw();return}
  if(a==='prot'){P.pages[j].rot=(P.pages[j].rot+90)%360;redraw();return}
  if(a==='pdel'){P.pages.splice(j,1);redraw();return}
  if(a==='copiar'){try{await navigator.clipboard.writeText(P.txt);C.toast('Texto copiado')}catch(_){const ta=document.querySelector('.pdtx textarea');if(ta){ta.select();document.execCommand('copy');C.toast('Texto copiado')}}return}
  if(a==='rodar'){if(P.busy)return;for(const r of P.res)URL.revokeObjectURL(r.url);P.res=[];P.txt='';const t=TK(P.tool);await busy('Processando…',()=>RUN[t.k]());if(P.res.length){C.toast('Pronto! Clique em Baixar');const r=document.querySelector('.pdres');if(r)r.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
});
document.addEventListener('change',e=>{const t=e.target;if(t.matches&&t.matches('input[data-pdfin]')){if(t.files&&t.files.length)addFiles(t.files);t.value='';return}
  if(t.dataset&&t.dataset.po){P.opt[t.dataset.po]=t.value;if(t.tagName==='SELECT')redraw()}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.po&&t.tagName!=='SELECT')P.opt[t.dataset.po]=t.value});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.pdz')){e.preventDefault();const i=e.target.querySelector('input');if(i)i.click()}});
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('.pdz');if(z){e.preventDefault();z.classList.add('on')}});
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('.pdz');if(z)z.classList.remove('on')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('.pdz');if(!z)return;e.preventDefault();z.classList.remove('on');if(e.dataTransfer&&e.dataTransfer.files.length)addFiles(e.dataTransfer.files)});

window.gpgPdf={init(ctx){C=ctx},view,ocupado:()=>!!P.busy||document.activeElement&&!!document.activeElement.closest&&!!document.activeElement.closest('.pdop')};
})();
