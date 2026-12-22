/* THARWA design studio: templates, a canvas editor and exports. Loaded only when the team opens it.
   One renderer draws both the screen and every export, so what you see is what you download. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const T=s=>window.THARWA_LANG?window.THARWA_LANG.t(s):s;

const COLORS=[['Burgundy','#4B0D1C'],['Deep burgundy','#2B0710'],['Wine','#652134'],['Gold','#B99652'],['Light gold','#D9BD7C'],['Champagne','#D9C6A0'],['Beige','#E9DDCD'],['Ivory','#F7F2E8'],['White','#FFFFFF'],['Ink','#111111']];
const FONTS={serif:["'Cormorant Garamond','THARWA Arabic Serif',serif",'Cormorant Garamond'],body:["'EB Garamond','THARWA Arabic Sans',serif",'EB Garamond'],arabic:["'THARWA Arabic Serif','Cormorant Garamond',serif",'Amiri'],sans:["'THARWA Arabic Sans',sans-serif",'IBM Plex Sans Arabic']};
const ARABIC=/[\u0600-\u06FF]/;

/* ---------- brand assets ---------- */
const ASSETS=[];
const asset=(group,name,file)=>ASSETS.push({group,name,src:'img/'+file});
asset('Logos','Horizontal, dark background','h-rev.svg');asset('Logos','Horizontal, light background','h-sig.svg');
asset('Logos','Stacked, dark background','s-rev.svg');asset('Logos','Stacked, light background','s-sig.svg');asset('Logos','Tree symbol, gold','sym-gold.svg');
for(const [n,f] of [['Build','build'],['Community','community'],['Knowledge','knowledge'],['Research','research']]){asset('Icons',n+', gold',`i-${f}-gold.svg`);asset('Icons',n+', burgundy',`i-${f}-burgundy.svg`)}
for(const [n,f] of [['Diagonal sweep','diag'],['Double sweep','double'],['Low sweep','low'],['Rising sweep','rise']])asset('Brand curves',n,`sw-${f}.svg`);
for(const [n,f] of [['Corner, dark','corner-dark'],['Corner, light','corner-light'],['Diagonal, dark','diag-dark'],['Diagonal, light','diag-light'],['Cover, dark','cover-dark'],['Cover, light','cover-light'],['Horizon','horizon-dark'],['Ribbon','ribbon-dark'],['Burgundy surface','burgundy']])asset('Backgrounds',n,f+'.jpg');
asset('Backgrounds','Stone','stone.webp');asset('Artwork','Stone column','column.webp');asset('Artwork','Stone beam','beam.webp');asset('Artwork','Member card','member-card.jpg');

/* ---------- pictures and fonts ---------- */
const imgs=new Map();
function image(src){
  let r=imgs.get(src);
  if(!r){r={el:new Image(),ok:false};r.ready=new Promise(res=>{r.el.onload=()=>{r.ok=true;res()};r.el.onerror=res});r.el.src=src;imgs.set(src,r)}
  return r;
}
const srcOf=(d,s)=>s&&s.startsWith('media:')?d.media?.[s.slice(6)]:s;
async function fontsReady(){
  const f=[];
  for(const [css] of Object.values(FONTS))for(const w of ['400','500','600'])for(const st of ['','italic '])f.push(document.fonts.load(`${st}${w} 40px ${css}`,'Aa ثروة').catch(()=>{}));
  await Promise.all(f);
}
async function loadFor(d){
  await fontsReady();
  const all=[];
  for(const p of d.pages){if(p.bgImage)all.push(image(srcOf(d,p.bgImage)).ready);for(const e of p.els)if(e.t==='image'&&e.src)all.push(image(srcOf(d,e.src)).ready)}
  await Promise.all(all);
}

/* ---------- renderer ---------- */
const SWEEP={dark:['#652134','#D7C3A0','#F7F2E8'],light:['#E9DECF','#D9C6A0','#4B0D1C'],gold:['#B99652','#D9BD7C','#E9DDCD']};
const SWEEPS=['M0 176C190 160 282 122 340 75C384 38 412 16 440 2V176Z','M0 176C210 160 300 135 362 98C398 75 420 58 440 46V176Z','M0 176C240 157 332 142 390 117C412 105 428 95 440 88V176Z'];
function shapePath(ctx,e,shape){
  const w=e.w,h=e.h;ctx.beginPath();
  if(shape==='ellipse')ctx.ellipse(w/2,h/2,w/2,h/2,0,0,7);
  else if(shape==='leaf'){const R=Math.min(w,h)*(e.rad??.32),s=Math.min(8,R);ctx.roundRect(0,0,w,h,[R,s,R,s])}
  else ctx.roundRect(0,0,w,h,Math.min(e.rad||0,w/2,h/2));
}
const fontOf=e=>`${e.italic?'italic ':''}${e.weight||400} ${e.size}px ${(FONTS[e.font]||FONTS.serif)[0]}`;
function lines(ctx,e){
  ctx.font=fontOf(e);
  const spacing=ARABIC.test(e.text)?0:(e.ls||0),width=s=>ctx.measureText(s).width+spacing*s.length,out=[];
  for(const para of String(e.caps?e.text.toUpperCase():e.text).split('\n')){
    let line='';
    for(const word of para.split(' ')){
      const next=line?line+' '+word:word;
      if(width(next)<=e.w+1||!line)line=next;else{out.push(line);line=word}
    }
    out.push(line);
  }
  return out;
}
const textHeight=(ctx,e)=>Math.ceil(lines(ctx,e).length*e.size*(e.lh||1.25));
function drawText(ctx,e){
  const L=lines(ctx,e),lh=e.size*(e.lh||1.25),rtl=ARABIC.test(e.text),spacing=rtl?0:(e.ls||0);
  ctx.fillStyle=e.color;ctx.textBaseline='middle';ctx.direction=rtl?'rtl':'ltr';
  L.forEach((s,i)=>{
    const y=i*lh+lh/2,w=ctx.measureText(s).width+spacing*Math.max(0,s.length-1),a=e.align||'left';
    const x=a==='center'?(e.w-w)/2:a==='right'?e.w-w:0;
    if(!spacing){ctx.textAlign=rtl?'right':'left';ctx.fillText(s,rtl?x+w:x,y)}
    else{let cx=x;ctx.textAlign='left';for(const ch of s){ctx.fillText(ch,cx,y);cx+=ctx.measureText(ch).width+spacing}}
  });
}
function drawImageEl(ctx,d,e){
  const r=image(srcOf(d,e.src)||'');if(!r.ok)return;
  const iw=r.el.naturalWidth||300,ih=r.el.naturalHeight||300;
  const k=(e.fit==='cover'?Math.max:Math.min)(e.w/iw,e.h/ih),w=e.fit==='stretch'?e.w:iw*k,h=e.fit==='stretch'?e.h:ih*k;
  ctx.save();shapePath(ctx,e,e.mask||'rect');ctx.clip();
  let pic=r.el;
  if(e.tint){ // recolour a logo or icon
    const c=document.createElement('canvas'),s=Math.min(3,2400/Math.max(w,h));c.width=Math.max(1,w*s);c.height=Math.max(1,h*s);
    const x=c.getContext('2d');x.drawImage(r.el,0,0,c.width,c.height);x.globalCompositeOperation='source-in';x.fillStyle=e.tint;x.fillRect(0,0,c.width,c.height);pic=c;
  }
  ctx.drawImage(pic,(e.w-w)/2,(e.h-h)/2,w,h);ctx.restore();
}
function drawEl(ctx,d,e){
  ctx.save();
  ctx.translate(e.x+e.w/2,e.y+e.h/2);ctx.rotate((e.r||0)*Math.PI/180);ctx.translate(-e.w/2,-e.h/2);
  ctx.globalAlpha*=e.o??1;
  if(e.t==='text')drawText(ctx,e);
  else if(e.t==='image')drawImageEl(ctx,d,e);
  else if(e.t==='sweep'){ctx.scale(e.w/440,e.h/176);const c=SWEEP[e.scheme]||SWEEP.dark;SWEEPS.forEach((s,i)=>{const p=new Path2D(s);ctx.fillStyle=c[i];ctx.fill(p)});ctx.strokeStyle='#B99652';ctx.lineWidth=1.5;ctx.stroke(new Path2D('M0 176C210 160 300 135 362 98C398 75 420 58 440 46'))}
  else if(e.t==='line'){ctx.strokeStyle=e.stroke||'#B99652';ctx.lineWidth=e.sw||3;ctx.beginPath();ctx.moveTo(0,e.h/2);ctx.lineTo(e.w,e.h/2);ctx.stroke()}
  else{shapePath(ctx,e,e.t);if(e.fill&&e.fill!=='none'){ctx.fillStyle=e.fill;ctx.fill()}if(e.sw){ctx.strokeStyle=e.stroke||'#B99652';ctx.lineWidth=e.sw;ctx.stroke()}}
  ctx.restore();
}
function drawPage(ctx,d,i){
  const p=d.pages[i];
  ctx.save();ctx.beginPath();ctx.rect(0,0,d.w,d.h);ctx.clip();
  ctx.fillStyle=p.bg||'#FFFFFF';ctx.fillRect(0,0,d.w,d.h);
  if(p.bgImage){const r=image(srcOf(d,p.bgImage));if(r.ok){const k=Math.max(d.w/r.el.naturalWidth,d.h/r.el.naturalHeight),w=r.el.naturalWidth*k,h=r.el.naturalHeight*k;ctx.drawImage(r.el,d.w-w,d.h-h,w,h)}}
  for(const e of p.els)drawEl(ctx,d,e);
  ctx.restore();
}
function canvasOf(d,i,scale){
  const c=document.createElement('canvas');c.width=Math.round(d.w*scale);c.height=Math.round(d.h*scale);
  const x=c.getContext('2d');x.scale(scale,scale);drawPage(x,d,i);return c;
}

/* ---------- exports ---------- */
const blobOf=(c,type,q)=>new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('export failed')),type,q));
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
const fileName=d=>(d.name||'tharwa').replace(/[\\/:*?"<>|]+/g,'').trim().replace(/\s+/g,'-')||'tharwa';
const exportScale=d=>Math.min(3,Math.max(1,3000/Math.max(d.w,d.h)));
async function pdfBlob(d){
  // one full-page picture per page, at print resolution
  const enc=new TextEncoder(),parts=[],offs=[];let len=0;
  const push=v=>{const b=typeof v==='string'?enc.encode(v):v;parts.push(b);len+=b.length};
  const obj=(n,head,stream)=>{offs[n]=len;push(`${n} 0 obj\n${head}\n`);if(stream){push('stream\n');push(stream);push('\nendstream\n')}push('endobj\n')};
  const s=exportScale(d),pt=d.pt||.48,W=+(d.w*pt).toFixed(2),H=+(d.h*pt).toFixed(2),n=d.pages.length;
  push('%PDF-1.4\n');
  obj(1,'<</Type/Catalog/Pages 2 0 R>>');
  obj(2,`<</Type/Pages/Count ${n}/Kids[${d.pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`);
  for(let i=0;i<n;i++){
    const c=canvasOf(d,i,s),jpg=new Uint8Array(await (await blobOf(c,'image/jpeg',.93)).arrayBuffer()),p=3+i*3,content=enc.encode(`q ${W} 0 0 ${H} 0 0 cm /I Do Q`);
    obj(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${p+2} 0 R>>>>/Contents ${p+1} 0 R>>`);
    obj(p+1,`<</Length ${content.length}>>`,content);
    obj(p+2,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`,jpg);
  }
  const x=len,count=3+n*3;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for(let i=1;i<count;i++)push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push(`trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});
}
const script=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('could not load '+src));document.head.append(s)});
/* PowerPoint keeps text and simple shapes editable; curves, leaves and pictures go in as separate images */
async function pptxBlob(d){
  if(!window.PptxGenJS)await script('vendor/pptxgen.bundle.js');
  const P=new window.PptxGenJS(),pt=d.pt||.5,I=v=>+(v*pt/72).toFixed(3),hex=c=>String(c||'#000000').replace('#','').slice(0,6);
  P.defineLayout({name:'THARWA',width:I(d.w),height:I(d.h)});P.layout='THARWA';
  const picture=e=>{const s=Math.min(3,2200/Math.max(e.w,e.h,1)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(e.w*s));c.height=Math.max(1,Math.round(e.h*s));const x=c.getContext('2d');x.scale(s,s);drawEl(x,d,{...e,x:0,y:0,r:0});return c.toDataURL('image/png')};
  for(const p of d.pages){
    const S=P.addSlide();S.background={color:hex(p.bg||'#FFFFFF')};
    if(p.bgImage)S.addImage({data:canvasOf({...d,pages:[{...p,els:[]}]},0,1).toDataURL('image/jpeg',.92),x:0,y:0,w:I(d.w),h:I(d.h)});
    for(const e of p.els){
      const box={x:I(e.x),y:I(e.y),w:I(e.w),h:I(Math.max(e.h,1)),rotate:((e.r||0)%360+360)%360},tr=Math.round((1-(e.o??1))*100);
      if(e.t==='text'){const rtl=ARABIC.test(e.text);S.addText(e.caps?e.text.toUpperCase():e.text,{...box,fontFace:(FONTS[e.font]||FONTS.serif)[1],fontSize:+(e.size*pt).toFixed(1),color:hex(e.color),bold:(e.weight||400)>=600,italic:!!e.italic,align:e.align||'left',valign:'top',margin:0,lineSpacingMultiple:+((e.lh||1.25)/1.2).toFixed(2),charSpacing:rtl?0:+((e.ls||0)*pt).toFixed(1),rtlMode:rtl,transparency:tr,wrap:true})}
      else if(e.t==='line')S.addShape(P.ShapeType.line,{...box,y:I(e.y+e.h/2),h:0,line:{color:hex(e.stroke||'#B99652'),width:(e.sw||3)*pt,transparency:tr}});
      else if(e.t==='rect'||e.t==='ellipse')S.addShape(e.t==='ellipse'?P.ShapeType.ellipse:e.rad?P.ShapeType.roundRect:P.ShapeType.rect,{...box,fill:e.fill&&e.fill!=='none'?{color:hex(e.fill),transparency:tr}:{type:'none'},line:e.sw?{color:hex(e.stroke||'#B99652'),width:e.sw*pt,transparency:tr}:{type:'none'},...(e.rad&&e.t==='rect'?{rectRadius:Math.min(I(e.rad),I(Math.min(e.w,e.h)/2))}:{})});
      else S.addImage({data:picture(e),...box});
    }
  }
  return P.write({outputType:'blob'});
}
async function exportAs(d,kind,page){
  await loadFor(d);
  const name=fileName(d);
  if(kind==='pdf')download(await pdfBlob(d),name+'.pdf');
  else if(kind==='pptx')download(await pptxBlob(d),name+'.pptx');
  else{const type=kind==='jpg'?'image/jpeg':'image/png',list=page===undefined?d.pages.map((_,i)=>i):[page];
    for(const i of list){download(await blobOf(canvasOf(d,i,exportScale(d)),type,.93),`${name}${d.pages.length>1?'-'+(i+1):''}.${kind}`);await new Promise(r=>setTimeout(r,350))}}
}

/* ---------- storage: the team database, or this browser until it is set up ---------- */
const localKey='tharwa-designs';
const local={
  read(){try{return JSON.parse(localStorage.getItem(localKey))||{}}catch{return{}}},
  async list(){return Object.entries(this.read()).map(([id,data])=>({id,data}))},
  async set(id,data){const a=this.read();a[id]=data;localStorage.setItem(localKey,JSON.stringify(a))},
  async del(id){const a=this.read();delete a[id];localStorage.setItem(localKey,JSON.stringify(a))}
};
let remote=null,shared=false,saved=[];
async function loadSaved(){
  shared=false;
  if(remote)try{saved=await remote.list('designs');shared=true}catch{}
  if(!shared)saved=await local.list();
  saved.sort((a,b)=>String(b.data.updated).localeCompare(String(a.data.updated)));
}
const saveDesign=(id,data)=>shared?remote.set('designs/'+id,data):local.set(id,data);
const deleteDesign=id=>shared?remote.del('designs/'+id):local.del(id);

/* ---------- gallery (inside the admin page) ---------- */
let host=null,armed=null;
function thumb(canvas,d){
  const k=Math.min(520/d.w,520/d.h);canvas.width=d.w*k;canvas.height=d.h*k;
  const draw=()=>{const x=canvas.getContext('2d');x.setTransform(k,0,0,k,0,0);drawPage(x,d,0)};
  draw();loadFor({...d,pages:d.pages.slice(0,1)}).then(draw);
}
function gallery(){
  if(!host?.isConnected)return;
  const list=window.THARWA_TEMPLATES;
  const groups=[...new Set(list.map(t=>t.group))];
  const card=(label,sub,attrs,extra='')=>`<div class="st-card"><button type="button" class="st-open" ${attrs}><span class="st-thumb"><canvas></canvas></span><b>${label}</b><small>${sub}</small></button>${extra}</div>`;
  const assetGroups=[...new Set(ASSETS.map(a=>a.group))];
  host.innerHTML=`<div class="st-gallery">
  <nav class="st-jump">${[['tpl','Templates'],['mine','Saved designs'],['assets','Brand assets']].map(x=>`<button type="button" class="btn" data-s-jump="st-${x[0]}">${x[1]}</button>`).join('')}</nav>
  <h3 class="sub" id="st-tpl">Templates</h3>
  ${groups.map(g=>`<h4>${g}</h4><div class="st-grid">${list.map((t,i)=>t.group===g?card(`<span data-raw>${esc(t.name)}</span>`,`<span data-raw>${esc(t.size)}</span>`,`data-s-new="${i}"`):'').join('')}</div>`).join('')}
  <h3 class="sub" id="st-mine">Saved designs</h3>
  <p class="hint">${shared?'Shared with everyone on the team who can use the studio.':'Saved in this browser only. Run studio.sql in Supabase to share them with the team.'}</p>
  ${saved.length?`<div class="st-grid">${saved.map(s=>card(`<span data-raw>${esc(s.data.name)}</span>`,`<span data-raw>${esc(new Date(s.data.updated).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))}</span>`,`data-s-load="${esc(s.id)}"`,`<button type="button" class="danger" data-s-del="${esc(s.id)}">${armed===s.id?'Click again to delete':'Delete'}</button>`)).join('')}</div>`:'<p class="empty">Nothing saved yet.</p>'}
  <h3 class="sub" id="st-assets">Brand assets</h3>
  <h4>Colours</h4><div class="st-colors">${COLORS.map(c=>`<button type="button" data-s-copy="${c[1]}"><i style="background:${c[1]}"></i><b>${c[0]}</b><small data-raw>${c[1]}</small></button>`).join('')}</div>
  <h4>Fonts</h4><p class="st-fonts">${[['Cormorant Garamond','cormorant-garamond-latin-600-normal'],['EB Garamond','eb-garamond-latin-400-normal'],['Amiri','amiri-arabic-400-normal'],['IBM Plex Sans Arabic','ibm-plex-sans-arabic-arabic-400-normal']].map(f=>`<a class="more" href="fonts/${f[1]}.woff2" download data-raw>${f[0]}</a>`).join('')}</p>
  ${assetGroups.map(g=>`<h4>${g}</h4><div class="st-assets">${ASSETS.map((a,i)=>a.group===g?`<figure><span class="${/dark background|gold/.test(a.name)?'on-dark':''}"><img src="${a.src}" alt="" loading="lazy"></span><figcaption>${a.name}</figcaption><div><a href="${a.src}" download>${a.src.split('.').pop().toUpperCase()}</a>${/\.(svg|webp)$/.test(a.src)?`<button type="button" data-s-png="${i}">PNG</button>`:''}</div></figure>`:'').join('')}</div>`).join('')}
  </div>`;
  const tc=$$('[data-s-new] canvas',host);$$('[data-s-new]',host).forEach((b,i)=>thumb(tc[i],window.THARWA_TEMPLATES[+b.dataset.sNew].make()));
  $$('[data-s-load]',host).forEach(b=>thumb($('canvas',b),saved.find(s=>s.id===b.dataset.sLoad).data));
}
async function mount(el,opts){host=el;remote=opts.store;armed=null;el.innerHTML='<p class="empty">Loading…</p>';await loadSaved();gallery()}
document.addEventListener('click',async e=>{
  if(!host?.isConnected||!host.contains(e.target))return;
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.sJump)document.getElementById(d.sJump)?.scrollIntoView({behavior:'smooth',block:'start'});
  if(d.sNew!==undefined)open(window.THARWA_TEMPLATES[+d.sNew].make(),null);
  if(d.sLoad){const s=saved.find(x=>x.id===d.sLoad);open(clone(s.data),s.id)}
  if(d.sDel){if(armed!==d.sDel){armed=d.sDel;const y=scrollY;gallery();scrollTo(0,y);return}armed=null;try{await deleteDesign(d.sDel);await loadSaved()}catch{}const y=scrollY;gallery();scrollTo(0,y)}
  if(d.sCopy){try{await navigator.clipboard.writeText(d.sCopy);$('small',b).textContent='Copied';setTimeout(()=>$('small',b).textContent=d.sCopy,1200)}catch{}}
  if(d.sPng){const a=ASSETS[+d.sPng],r=image(a.src);await r.ready;const k=Math.max(1,2000/Math.max(r.el.naturalWidth,r.el.naturalHeight)),c=document.createElement('canvas');c.width=r.el.naturalWidth*k;c.height=r.el.naturalHeight*k;c.getContext('2d').drawImage(r.el,0,0,c.width,c.height);download(await blobOf(c,'image/png'),'tharwa-'+a.src.split('/').pop().replace(/\.\w+$/,'.png'))}
});

/* ---------- editor ---------- */
let E=null; // {d,id,page,sel,zoom,undo,redo,dirty}
const page=()=>E.d.pages[E.page];
const sel=()=>page().els.find(x=>x.id===E.sel);
const measure=document.createElement('canvas').getContext('2d');
function fitText(e){if(e.t==='text')e.h=textHeight(measure,e)}
const snapshot=()=>JSON.stringify({w:E.d.w,h:E.d.h,pt:E.d.pt,pages:E.d.pages});
let last='';
function commit(){const now=snapshot();if(now===last)return;E.undo.push(last);if(E.undo.length>80)E.undo.shift();E.redo=[];last=now;E.dirty=true;pageStrip()}
function restore(from,to){if(!from.length)return;to.push(last);last=from.pop();Object.assign(E.d,JSON.parse(last));E.page=Math.min(E.page,E.d.pages.length-1);E.dirty=true;refresh()}

async function open(d,id){
  d.media??={};d.pages.forEach(p=>p.els.forEach(x=>x.id??=uid()));
  close(true);
  const el=document.createElement('div');el.className='st';el.id='studioEditor';el.setAttribute('dir','ltr');
  el.innerHTML=`<header class="st-top"><button type="button" data-a="close">← Back</button><input class="st-name" aria-label="Design name" data-raw value="${esc(d.name)}"><span class="st-msg" role="status"></span>
    <button type="button" data-a="undo" title="Undo">Undo</button><button type="button" data-a="redo" title="Redo">Redo</button>
    <button type="button" data-a="zoom-out" aria-label="Zoom out">−</button><button type="button" data-a="zoom-fit">Fit</button><button type="button" data-a="zoom-in" aria-label="Zoom in">+</button>
    <button type="button" data-a="save" class="st-solid">Save</button>
    <details class="st-export"><summary class="st-solid">Export</summary><div><button type="button" data-x="png">PNG images</button><button type="button" data-x="jpg">JPG images</button><button type="button" data-x="pdf">PDF for print</button><button type="button" data-x="pptx">PowerPoint (editable)</button></div></details></header>
  <aside class="st-add">
    <h5>Add</h5><div class="st-btns">${[['heading','Heading'],['text','Text'],['rect','Box'],['ellipse','Circle'],['line','Line'],['leaf','Leaf'],['sweep','Brand curve'],['upload','Upload picture']].map(a=>`<button type="button" data-add="${a[0]}">${a[1]}</button>`).join('')}</div><input type="file" accept="image/*" hidden class="st-file">
    <h5>Brand</h5><div class="st-lib">${ASSETS.map((a,i)=>`<button type="button" data-asset="${i}" title="${a.name}" class="${/dark background|gold/.test(a.name)?'on-dark':''}"><img src="${a.src}" alt="${a.name}" loading="lazy"></button>`).join('')}</div>
  </aside>
  <main class="st-stage"><div class="st-board"><canvas data-raw></canvas><div class="st-guide v" hidden></div><div class="st-guide h" hidden></div><div class="st-sel" hidden>${['nw','n','ne','e','se','s','sw','w'].map(h=>`<i data-h="${h}"></i>`).join('')}<i data-h="rot"></i></div></div></main>
  <aside class="st-props"></aside>
  <footer class="st-pages"></footer>`;
  document.body.append(el);document.documentElement.classList.add('st-on');
  E={el,d,id,page:0,sel:null,zoom:0,undo:[],redo:[],dirty:!id};
  wire(el);
  await loadFor(d);
  if(E?.el!==el)return;
  d.pages.forEach(p=>p.els.forEach(fitText));
  last=snapshot();refresh();
}
function close(force){
  if(!E)return true;
  if(!force&&E.dirty&&!E.leaving){E.leaving=true;say('Not saved. Press Back again to leave.');setTimeout(()=>E&&(E.leaving=false),4000);return false}
  E.el.remove();E=null;document.documentElement.classList.remove('st-on');return true;
}
function say(m){const n=$('.st-msg',E.el);n.textContent=T(m)}
const zoomNow=()=>{if(E.zoom)return E.zoom;const s=$('.st-stage',E.el);return Math.max(.05,Math.min((s.clientWidth-48)/E.d.w,(s.clientHeight-48)/E.d.h))};
function paint(){
  const k=zoomNow(),c=$('.st-board canvas',E.el),dpr=Math.min(2,devicePixelRatio||1),W=Math.round(E.d.w*k),H=Math.round(E.d.h*k);
  if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);c.style.width=W+'px';c.style.height=H+'px'}
  const x=c.getContext('2d');x.setTransform(c.width/E.d.w,0,0,c.height/E.d.h,0,0);drawPage(x,E.d,E.page);
  const box=$('.st-sel',E.el),e=sel();box.hidden=!e;
  if(e){Object.assign(box.style,{left:e.x*k+'px',top:e.y*k+'px',width:e.w*k+'px',height:Math.max(e.h*k,2)+'px',transform:`rotate(${e.r||0}deg)`});box.classList.toggle('locked',!!e.lock)}
}
function pageStrip(){
  const f=$('.st-pages',E.el);
  f.innerHTML=E.d.pages.map((_,i)=>`<button type="button" data-page="${i}" aria-pressed="${i===E.page}"><canvas></canvas><small>${i+1}</small></button>`).join('')+`<div><button type="button" data-a="add-page">Add page</button><button type="button" data-a="copy-page">Copy page</button><button type="button" data-a="page-left">Move left</button><button type="button" data-a="del-page">Delete page</button></div>`;
  $$('[data-page] canvas',f).forEach((c,i)=>{const k=64/E.d.h;c.width=E.d.w*k;c.height=64;const x=c.getContext('2d');x.scale(k,k);drawPage(x,E.d,i)});
}
const SIZES=[['A4 portrait',1240,1754,.48],['A4 landscape',1754,1240,.48],['A3 portrait',1754,2480,.48],['Presentation 16:9',1920,1080,.5],['Square post',1080,1080,.5],['Portrait post',1080,1350,.5],['Story',1080,1920,.5],['Business card',1050,600,.24],['Banner',1584,396,.5]];
const swatches=(prop,val,none)=>`<div class="st-sw">${none?`<button type="button" data-color="${prop}" data-v="none" class="none" title="None" aria-pressed="${!val||val==='none'}"></button>`:''}${COLORS.map(c=>`<button type="button" data-color="${prop}" data-v="${c[1]}" style="background:${c[1]}" title="${c[0]}" aria-pressed="${val===c[1]}"></button>`).join('')}<input type="color" data-p="${prop}" value="${/^#[0-9a-f]{6}$/i.test(val)?val:'#4b0d1c'}" aria-label="Custom colour"></div>`;
const num=(p,label,val,step=1,min='',max='')=>`<label>${label}<input type="number" data-p="${p}" value="${+(+val).toFixed(2)}" step="${step}" min="${min}" max="${max}"></label>`;
const range=(p,label,val,min,max,step)=>`<label class="wide">${label}<input type="range" data-p="${p}" value="${val}" min="${min}" max="${max}" step="${step}"></label>`;
const pickOne=(p,label,val,list)=>`<label>${label}<select data-p="${p}">${list.map(o=>`<option value="${o[0]}" ${String(o[0])===String(val)?'selected':''}>${o[1]}</option>`).join('')}</select></label>`;
function props(){
  const box=$('.st-props',E.el),e=sel(),p=page();
  if(!e){
    const size=SIZES.findIndex(s=>s[1]===E.d.w&&s[2]===E.d.h);
    box.innerHTML=`<h5>Page</h5>${pickOne('size','Size',size,[[-1,'Custom'],...SIZES.map((s,i)=>[i,s[0]])])}<div class="st-two">${num('dw','Width',E.d.w,1,100,4000)}${num('dh','Height',E.d.h,1,100,4000)}</div>
    <h6>Background colour</h6>${swatches('bg',p.bg)}
    <h6>Background picture</h6><div class="st-lib bg"><button type="button" data-bg="" class="none">None</button>${ASSETS.filter(a=>a.group==='Backgrounds').map(a=>`<button type="button" data-bg="${a.src}" title="${a.name}"><img src="${a.src}" alt="${a.name}"></button>`).join('')}<button type="button" data-bg="upload" class="none">Upload</button></div>
    <p class="st-tip">Click anything on the page to edit it. Drag to move, pull the dots to resize, and use the round dot to rotate.</p>`;return}
  const t=e.t;
  box.innerHTML=`<h5>${{text:'Text',rect:'Box',ellipse:'Circle',line:'Line',image:'Picture',leaf:'Leaf',sweep:'Brand curve'}[t]}</h5>
  ${t==='text'?`<textarea data-p="text" rows="4" dir="auto" data-raw>${esc(e.text)}</textarea>${pickOne('font','Font',e.font,[['serif','Cormorant Garamond'],['body','EB Garamond'],['arabic','Amiri (Arabic)'],['sans','Plex Sans Arabic']])}<div class="st-two">${num('size','Size',e.size,1,6,600)}${pickOne('weight','Weight',e.weight||400,[[400,'Regular'],[500,'Medium'],[600,'Bold']])}${num('lh','Line height',e.lh||1.25,.05,.7,3)}${num('ls','Letter space',e.ls||0,1,-5,80)}</div>
    <div class="st-row">${[['left','Left'],['center','Centre'],['right','Right']].map(a=>`<button type="button" data-set="align" data-v="${a[0]}" aria-pressed="${(e.align||'left')===a[0]}">${a[1]}</button>`).join('')}<button type="button" data-set="italic" data-v="toggle" aria-pressed="${!!e.italic}">Italic</button><button type="button" data-set="caps" data-v="toggle" aria-pressed="${!!e.caps}">CAPS</button></div>
    <h6>Colour</h6>${swatches('color',e.color)}`:''}
  ${t==='rect'||t==='ellipse'||t==='leaf'?`<h6>Fill</h6>${swatches('fill',e.fill,true)}<h6>Outline</h6>${swatches('stroke',e.stroke)}<div class="st-two">${num('sw','Outline width',e.sw||0,1,0,60)}${t==='rect'?num('rad','Corner radius',e.rad||0,1,0,600):''}</div>${t==='leaf'?range('rad','Leaf curve',e.rad??.32,.05,.5,.01):''}`:''}
  ${t==='line'?`<h6>Colour</h6>${swatches('stroke',e.stroke)}${num('sw','Thickness',e.sw||3,1,1,60)}`:''}
  ${t==='sweep'?pickOne('scheme','Colours',e.scheme||'dark',[['dark','For dark pages'],['light','For light pages'],['gold','Gold']]):''}
  ${t==='image'?`${pickOne('fit','Fit',e.fit||'contain',[['contain','Whole picture'],['cover','Fill the frame'],['stretch','Stretch']])}${pickOne('mask','Shape',e.mask||'rect',[['rect','Rectangle'],['leaf','Leaf'],['ellipse','Circle']])}<h6>Recolour</h6>${swatches('tint',e.tint,true)}<button type="button" data-a="replace">Replace picture</button>`:''}
  ${range('o','Opacity',e.o??1,.05,1,.05)}
  <h6>Position</h6><div class="st-two">${num('x','X',Math.round(e.x))}${num('y','Y',Math.round(e.y))}${num('w','Width',Math.round(e.w),1,4)}${t==='text'?'':num('h','Height',Math.round(e.h),1,1)}${num('r','Angle',e.r||0,1,-360,360)}</div>
  <div class="st-row"><button type="button" data-a="center-x">Centre across</button><button type="button" data-a="center-y">Centre down</button><button type="button" data-a="front">Bring forward</button><button type="button" data-a="back">Send back</button><button type="button" data-a="dup">Duplicate</button><button type="button" data-a="lock" aria-pressed="${!!e.lock}">Lock</button><button type="button" data-a="del" class="st-danger">Delete</button></div>`;
}
function refresh(){if(!E)return;if(!sel())E.sel=null;props();paint();pageStrip()}
function add(e){e.id=uid();if(e.x===undefined){e.x=(E.d.w-e.w)/2;e.y=(E.d.h-e.h)/2}fitText(e);page().els.push(e);E.sel=e.id;commit();props();paint()}
const light=()=>{const c=page().bg||'#FFFFFF';return parseInt(c.slice(1,3),16)+parseInt(c.slice(3,5),16)+parseInt(c.slice(5,7),16)>380&&!/dark|burgundy|horizon|ribbon|stone/.test(page().bgImage||'')};
function addKind(k){
  const u=Math.min(E.d.w,E.d.h),ink=light()?'#2B0710':'#F7F2E8';
  if(k==='heading')add({t:'text',text:'Your heading',font:'serif',weight:600,size:Math.round(u*.08),color:ink,align:'center',w:E.d.w*.8,h:0,lh:1.1});
  if(k==='text')add({t:'text',text:'Write something here.',font:'body',size:Math.round(u*.032),color:ink,align:'center',w:E.d.w*.6,h:0});
  if(k==='rect')add({t:'rect',w:u*.4,h:u*.26,fill:'#B99652'});
  if(k==='ellipse')add({t:'ellipse',w:u*.28,h:u*.28,fill:'#D9BD7C'});
  if(k==='line')add({t:'line',w:u*.5,h:20,stroke:'#B99652',sw:4});
  if(k==='leaf')add({t:'leaf',w:u*.4,h:u*.52,fill:light()?'#4B0D1C':'#F7F2E8',stroke:'#B99652',sw:3,rad:.32});
  if(k==='sweep')add({t:'sweep',w:E.d.w,h:E.d.w*.4,x:0,y:E.d.h-E.d.w*.4,scheme:light()?'light':'dark'});
}
/* uploaded pictures are shrunk so designs stay quick to save */
function readPicture(file){return new Promise((res,rej)=>{
  const url=URL.createObjectURL(file),i=new Image();
  i.onload=()=>{const k=Math.min(1,1600/Math.max(i.naturalWidth||1600,i.naturalHeight||1600)),c=document.createElement('canvas');c.width=Math.round((i.naturalWidth||1600)*k);c.height=Math.round((i.naturalHeight||1600)*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(url);
    res({data:file.type==='image/jpeg'?c.toDataURL('image/jpeg',.86):c.toDataURL('image/png'),w:c.width,h:c.height})};
  i.onerror=()=>{URL.revokeObjectURL(url);rej()};i.src=url})}
async function upload(file){
  if(!file)return;const want=E.upload;E.upload=null;
  let p;try{p=await readPicture(file)}catch{say('That file is not a picture I can read.');return}
  const key=uid();E.d.media[key]=p.data;const src='media:'+key;await image(p.data).ready;
  if(want==='bg'){page().bgImage=src;commit();refresh();return}
  if(want==='replace'&&sel()){sel().src=src;commit();refresh();return}
  const k=Math.min(E.d.w*.6/p.w,E.d.h*.6/p.h);add({t:'image',src,w:p.w*k,h:p.h*k,fit:'cover'});
}
async function save(){
  say('Saving…');
  E.d.name=$('.st-name',E.el).value.trim()||'Untitled';E.d.updated=new Date().toISOString();
  const used=new Set();for(const p of E.d.pages){if(p.bgImage?.startsWith('media:'))used.add(p.bgImage.slice(6));for(const e of p.els)if(e.src?.startsWith('media:'))used.add(e.src.slice(6))}
  const data={...E.d,media:Object.fromEntries(Object.entries(E.d.media).filter(([k])=>used.has(k)))};
  if(JSON.stringify(data).length>5500000){say('Too large to save. Use fewer or smaller pictures.');return}
  E.id??='d'+uid();
  try{await saveDesign(E.id,data);E.dirty=false;say('Saved.');await loadSaved();gallery()}catch{say('Could not save.')}
}
function hit(x,y){
  const els=page().els;
  for(let i=els.length-1;i>=0;i--){
    const e=els[i];if(e.lock)continue;
    const a=-(e.r||0)*Math.PI/180,dx=x-e.x-e.w/2,dy=y-e.y-e.h/2,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
    const pad=e.t==='line'?14:0;
    if(Math.abs(lx)<=e.w/2+pad&&Math.abs(ly)<=Math.max(e.h/2,pad))return e;
  }
}
function wire(el){
  const board=$('.st-board',el),file=$('.st-file',el);
  let drag=null;
  const at=ev=>{const r=board.getBoundingClientRect(),k=zoomNow();return[(ev.clientX-r.left)/k,(ev.clientY-r.top)/k]};
  board.addEventListener('pointerdown',ev=>{
    const [x,y]=at(ev),h=ev.target.dataset?.h;
    let e=sel();
    if(!(h&&e&&!e.lock)){e=hit(x,y);E.sel=e?.id||null;props();paint();if(!e)return}
    drag={h,x,y,o:{...e},e};board.setPointerCapture(ev.pointerId);ev.preventDefault();
  });
  board.addEventListener('pointermove',ev=>{
    if(!drag)return;const [x,y]=at(ev),{h,o,e}=drag,dx=x-drag.x,dy=y-drag.y,snap=8/zoomNow();
    const gv=$('.st-guide.v',el),gh=$('.st-guide.h',el);gv.hidden=gh.hidden=true;
    if(!h){
      e.x=o.x+dx;e.y=o.y+dy;
      if(Math.abs(e.x+e.w/2-E.d.w/2)<snap){e.x=(E.d.w-e.w)/2;gv.hidden=false}
      if(Math.abs(e.y+e.h/2-E.d.h/2)<snap){e.y=(E.d.h-e.h)/2;gh.hidden=false}
    }else if(h==='rot'){
      let a=Math.atan2(y-(o.y+o.h/2),x-(o.x+o.w/2))*180/Math.PI+90;a=Math.round(a);if(Math.abs(a%45)<4||Math.abs(a%45)>41)a=Math.round(a/45)*45;e.r=(a+360)%360;
    }else{
      // resize in the element's own frame, keeping the opposite side still
      const a=(o.r||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),lx=dx*c+dy*s,ly=-dx*s+dy*c;
      const sx=h.includes('e')?1:h.includes('w')?-1:0,sy=h.includes('s')?1:h.includes('n')?-1:0;
      let w=Math.max(8,o.w+sx*lx),hh=o.t==='text'?o.h:Math.max(4,o.h+sy*ly);
      if(sx&&sy&&(o.t==='image'?!ev.shiftKey:ev.shiftKey)){const k=Math.max(w/o.w,hh/o.h);w=o.w*k;hh=o.h*k}
      if(o.t==='text'){if(sx&&sy){const k=w/o.w;e.size=Math.max(6,Math.round(o.size*k));e.ls=(o.ls||0)*k}e.w=w;fitText(e);hh=e.h}
      const ox=sx*(w-o.w)/2,oy=sy*(hh-o.h)/2,cx=o.x+o.w/2+ox*c-oy*s,cy=o.y+o.h/2+ox*s+oy*c;
      e.w=w;e.h=hh;e.x=cx-w/2;e.y=cy-hh/2;
    }
    paint();
  });
  const up=()=>{if(!drag)return;drag=null;$$('.st-guide',el).forEach(g=>g.hidden=true);commit();props()};
  board.addEventListener('pointerup',up);board.addEventListener('pointercancel',up);
  board.addEventListener('dblclick',()=>{const t=$('textarea[data-p=text]',el);if(t){t.focus();t.select()}});
  el.addEventListener('click',async ev=>{
    const b=ev.target.closest('button');
    if(!b){if(ev.target.classList.contains('st-stage')){E.sel=null;props();paint()}return}
    const d=b.dataset,e=sel();
    if(d.x){$('.st-export',el).open=false;say('Preparing your file…');try{await exportAs(E.d,d.x);say('Downloaded.')}catch(err){console.log(err);say('The export did not work.')}return}
    if(d.add){if(d.add==='upload'){E.upload=null;file.click()}else addKind(d.add);return}
    if(d.asset!==undefined){const a=ASSETS[+d.asset],r=image(a.src);await r.ready;
      if(a.group==='Backgrounds'){page().bgImage=a.src;commit();refresh();return}
      const ratio=r.el.naturalHeight/r.el.naturalWidth||1,w=a.group==='Brand curves'?E.d.w:Math.min(E.d.w,E.d.h)*(a.group==='Icons'?.18:.45);
      add({t:'image',src:a.src,w,h:w*ratio,fit:'contain'});return}
    if(d.bg!==undefined){if(d.bg==='upload'){E.upload='bg';file.click();return}page().bgImage=d.bg||null;await loadFor(E.d);commit();refresh();return}
    if(d.color){const v=d.v==='none'?(d.color==='tint'?null:'none'):d.v;if(d.color==='bg')page().bg=v;else if(e){e[d.color]=v;if(d.color==='stroke'&&!e.sw&&e.t!=='line')e.sw=4}commit();props();paint();return}
    if(d.set&&e){e[d.set]=d.v==='toggle'?!e[d.set]:d.v;fitText(e);commit();props();paint();return}
    if(d.page!==undefined){E.page=+d.page;E.sel=null;refresh();return}
    const els=page().els,i=els.indexOf(e),n=E.d.pages;
    switch(d.a){
      case'close':close();return;
      case'save':save();return;
      case'undo':restore(E.undo,E.redo);return;
      case'redo':restore(E.redo,E.undo);return;
      case'zoom-in':E.zoom=Math.min(4,zoomNow()*1.25);paint();return;
      case'zoom-out':E.zoom=Math.max(.05,zoomNow()/1.25);paint();return;
      case'zoom-fit':E.zoom=0;paint();return;
      case'replace':E.upload='replace';file.click();return;
      case'add-page':n.splice(++E.page,0,{bg:page()?.bg||n[E.page-1].bg,bgImage:n[E.page-1].bgImage,els:[]});E.sel=null;break;
      case'copy-page':{const c=clone(page());c.els.forEach(x=>x.id=uid());n.splice(++E.page,0,c);E.sel=null;break}
      case'page-left':if(E.page){[n[E.page-1],n[E.page]]=[n[E.page],n[E.page-1]];E.page--}break;
      case'del-page':if(n.length>1){n.splice(E.page,1);E.page=Math.max(0,E.page-1);E.sel=null}break;
      case'center-x':e.x=(E.d.w-e.w)/2;break;
      case'center-y':e.y=(E.d.h-e.h)/2;break;
      case'front':if(i<els.length-1)[els[i],els[i+1]]=[els[i+1],els[i]];break;
      case'back':if(i>0)[els[i],els[i-1]]=[els[i-1],els[i]];break;
      case'dup':{const c={...clone(e),id:uid(),x:e.x+24,y:e.y+24};els.push(c);E.sel=c.id;break}
      case'lock':e.lock=!e.lock;break;
      case'del':els.splice(i,1);E.sel=null;break;
      default:return;
    }
    commit();refresh();
  });
  el.addEventListener('input',ev=>{
    const t=ev.target,p=t.dataset.p;
    if(t.classList.contains('st-name')){E.dirty=true;return}
    if(!p)return;const e=sel(),v=t.type==='number'||t.type==='range'?+t.value:t.value;
    if((t.type==='number')&&t.value==='')return;
    if(p==='bg')page().bg=v;
    else if(p==='size'&&!e){const s=SIZES[+v];if(s)resize(s[1],s[2],s[3])}
    else if(p==='dw'||p==='dh'){if(v<100||v>4000)return;resize(p==='dw'?v:E.d.w,p==='dh'?v:E.d.h,E.d.pt)}
    else if(e){e[p]=p==='weight'?+v:v;if(p==='w')e.w=Math.max(4,v);fitText(e)}
    paint();
  });
  el.addEventListener('change',ev=>{if(ev.target===file){upload(file.files[0]);file.value='';return}if(ev.target.dataset.p){commit();if(ev.target.tagName!=='TEXTAREA')props()}});
}
/* a new page size keeps the layout: everything scales and stays centred */
function resize(w,h,pt){
  const k=Math.min(w/E.d.w,h/E.d.h),dx=(w-E.d.w*k)/2,dy=(h-E.d.h*k)/2;
  for(const p of E.d.pages)for(const e of p.els){const full=e.w>=E.d.w-2;e.x=e.x*k+dx;e.y=e.y*k+dy;e.w*=k;e.h*=k;if(e.size){e.size=Math.round(e.size*k);e.ls=(e.ls||0)*k}if(e.sw)e.sw*=k;if(e.rad>1)e.rad*=k;if(full){e.x=0;e.w=w}fitText(e)}
  E.d.w=w;E.d.h=h;E.d.pt=pt;
}
document.addEventListener('keydown',e=>{
  if(!E)return;
  const typing=e.target.closest?.('input,textarea,select'),m=e.metaKey||e.ctrlKey,el=sel(),k=e.key.toLowerCase();
  if(m&&k==='s'){e.preventDefault();save();return}
  if(typing)return;
  if(m&&k==='z'){e.preventDefault();e.shiftKey?restore(E.redo,E.undo):restore(E.undo,E.redo);return}
  if(m&&k==='y'){e.preventDefault();restore(E.redo,E.undo);return}
  if(k==='escape'){E.sel=null;props();paint();return}
  if(!el)return;
  if(k==='delete'||k==='backspace'){e.preventDefault();page().els.splice(page().els.indexOf(el),1);E.sel=null;commit();refresh();return}
  if(m&&k==='d'){e.preventDefault();const c={...clone(el),id:uid(),x:el.x+24,y:el.y+24};page().els.push(c);E.sel=c.id;commit();refresh();return}
  const step=e.shiftKey?10:1,mv={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];
  if(mv){e.preventDefault();el.x+=mv[0]*step;el.y+=mv[1]*step;commit();paint()}
});
addEventListener('resize',()=>{if(E)paint()});
addEventListener('beforeunload',e=>{if(E?.dirty)e.preventDefault()});
addEventListener('hashchange',()=>{if(E)close(true)});

window.TharwaStudioApp={mount,open,close,textHeight:e=>textHeight(measure,e),_:{canvasOf,loadFor,pdfBlob,pptxBlob,state:()=>E}};
})();
