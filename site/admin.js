/* Join form, shared data and the admin side. Every value from storage is escaped or set as text. */
window.TharwaApp=(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=o=>JSON.parse(JSON.stringify(o));
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('tharwa-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('tharwa-'+k,JSON.stringify(v))}catch{}}};

/* saved values over the defaults; anything with the wrong shape falls back to the default */
function merge(def,saved){
  if(saved===undefined||saved===null)return copy(def);
  if(Array.isArray(def))return Array.isArray(saved)?saved.map(s=>def.length&&typeof def[0]==='object'?{...copy(def[0]),...s}:String(s)):copy(def);
  if(typeof def==='object'){const o={};for(const k in def)o[k]=merge(def[k],saved[k]);return o}
  return typeof saved===typeof def?saved:def;
}
const cleanForm=f=>{const d=window.THARWA_FORM,o={...copy(d),...(f||{})};['titleAr','introAr','closedAr'].forEach(k=>o[k]=String(o[k]??''));o.questions=(Array.isArray(o.questions)?o.questions:d.questions).map(q=>({optionsAr:(Array.isArray(q.optionsAr)?q.optionsAr:[]).map(String),id:String(q.id),type:['text','email','tel','long','one','many'].includes(q.type)?q.type:'text',en:String(q.en??''),ar:String(q.ar??''),required:!!q.required,options:Array.isArray(q.options)?q.options.map(String):[]}));return o};

const DEF={en:window.THARWA_CONTENT,ar:window.THARWA_CONTENT_AR},KEY={en:'content',ar:'content_ar'};
const isAr=()=>document.documentElement.lang==='ar',t=s=>window.THARWA_LANG.t(s);
const texts={en:merge(DEF.en,ls.get(KEY.en)),ar:merge(DEF.ar,ls.get(KEY.ar))};
let form=cleanForm(ls.get('form'));
let db=null,user=null,downloads=null,isAdmin=true,changed=()=>{};

/* storage: the artifact's shared database when it is there, otherwise this browser only */
const local={
  async get(p){return ls.get('db:'+p,null)},
  async set(p,d){ls.set('db:'+p,d);const [c,id]=p.split('/'),ix=new Set(ls.get('ix:'+c,[]));ix.add(id);ls.set('ix:'+c,[...ix])},
  async del(p){try{localStorage.removeItem('tharwa-db:'+p)}catch{}const [c,id]=p.split('/');ls.set('ix:'+c,ls.get('ix:'+c,[]).filter(x=>x!==id))},
  async list(c){return ls.get('ix:'+c,[]).map(id=>({id,data:ls.get('db:'+c+'/'+id,null)})).filter(x=>x.data)}
};
const shared={
  async get(p){const s=await db.doc(p).get();return s.exists?copy(s.data()):null},
  async set(p,d){await db.doc(p).set(d)},
  async del(p){await db.doc(p).delete()},
  async list(c){const s=await db.collection(c).get();return s.docs.map(x=>({id:x.id,data:copy(x.data())}))}
};
const store=()=>db?shared:local;
const ready=(async()=>{
  if(!window.claude?.use)return;
  const [d,u,dl]=await Promise.all(['db','user','downloads'].map(n=>window.claude.use(n).catch(()=>null)));
  db=d;user=u;downloads=dl;
  if(!db)return;
  isAdmin=!!(await user?.canEdit?.().catch(()=>false));
  const [c,a,f]=await Promise.all(['site/content','site/content_ar','site/form'].map(p=>shared.get(p).catch(()=>null)));
  const next={en:merge(DEF.en,c),ar:merge(DEF.ar,a)},nf=cleanForm(f);
  const diff=JSON.stringify([next,nf])!==JSON.stringify([texts,form]);
  Object.assign(texts,next);form=nf;ls.set('content',c);ls.set('content_ar',a);ls.set('form',f);
  if(diff)changed();
})().catch(e=>console.log('storage',e?.code||e));

/* ---------- the application form ---------- */
const label=q=>`<span data-raw>${esc(isAr()&&q.ar?q.ar:q.en)}</span>`;
const pick=k=>esc(isAr()&&form[k+'Ar']?form[k+'Ar']:form[k]);
function field(q){
  const req=q.required?'required':'',id='f-'+esc(q.id);
  if(q.type==='one'||q.type==='many')return `<fieldset class="q choices" data-q="${esc(q.id)}" data-type="${q.type}" ${q.required?'data-req':''}><legend>${label(q)}</legend><div class="opts ${q.options.length>6?'two':''}">${q.options.map((o,i)=>`<label><input type="${q.type==='one'?'radio':'checkbox'}" name="${id}" value="${esc(o)}" ${q.type==='one'&&!i?req:''}><span data-raw>${esc(isAr()&&q.optionsAr[i]?q.optionsAr[i]:o)}</span></label>`).join('')}</div><p class="err" hidden>Choose at least one.</p></fieldset>`;
  const auto={name:'name',email:'email',phone:'tel'}[q.id]||'off';
  return `<div class="q ${q.type==='long'?'wide':''}" data-q="${esc(q.id)}" data-type="${q.type}"><label for="${id}">${label(q)}</label>${q.type==='long'?`<textarea id="${id}" rows="4" maxlength="4000" ${req}></textarea>`:`<input id="${id}" type="${q.type}" maxlength="200" autocomplete="${auto}" ${q.type==='email'||q.type==='tel'?'dir="ltr"':'dir="auto"'} ${req}>`}</div>`;
}
function joinForm(){
  if(!form.open)return `<div class="sheet closed"><h2 data-raw>${pick('title')}</h2><p data-raw>${pick('closed')}</p></div>`;
  return `<form class="sheet join" novalidate><header><h2 data-raw>${pick('title')}</h2><p data-raw>${pick('intro')}</p></header>${form.questions.map(field).join('')}<div class="send"><button class="btn solid" type="submit">Submit application</button><button class="more" type="reset">Clear the form</button><p class="status" role="status"></p></div></form>`;
}
/* contact and event messages: one record per person, newest last */
async function sendMessage(m){
  await Promise.race([ready,new Promise(r=>setTimeout(r,6000))]);
  let id=db&&user?await user.id():null;
  if(db&&!id)throw new Error('signin');
  id??='local';
  const old=await store().get('messages/'+id).catch(()=>null);
  await store().set('messages/'+id,{items:[...(old?.items||[]),{...m,at:new Date().toISOString()}].slice(-30)});
  return !!db;
}
async function submit(f){
  const answers=[];let bad=null;
  for(const q of form.questions){
    const box=$(`[data-q="${CSS.escape(q.id)}"]`,f);if(!box)continue;let a,ok=true;
    if(q.type==='one'||q.type==='many'){const v=$$('input:checked',box).map(i=>i.value);a=q.type==='one'?(v[0]||''):v;ok=!q.required||v.length>0;$('.err',box).hidden=ok}
    else{const i=$('input,textarea',box);a=i.value.trim();ok=(!q.required||!!a)&&(!a||i.validity.valid)}
    box.classList.toggle('bad',!ok);if(!ok)bad??=box;
    answers.push({id:q.id,q:q.en,a});
  }
  const st=$('.status',f),btn=$('[type=submit]',f);
  if(bad){st.textContent='Some answers are missing or need checking.';bad.scrollIntoView({behavior:'smooth',block:'center'});$('input,textarea',bad)?.focus({preventScroll:true});return}
  btn.disabled=true;st.textContent='Sending…';
  try{
    await Promise.race([ready,new Promise(r=>setTimeout(r,6000))]);
    let id=db&&user?await user.id():null;
    if(db&&!id)throw new Error('signin');
    id??='a'+Date.now().toString(36);
    await store().set('applications/'+id,{answers,status:'New',at:new Date().toISOString()});
    f.innerHTML=`<div class="done"><h2>Application received</h2><p>Thank you. The THARWA team will read it and get back to you.</p>${db?'':'<p class="hint">Preview mode: this was saved in this browser only.</p>'}</div>`;
    f.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){btn.disabled=false;st.textContent='Your application could not be sent. Please sign in and try again.'}
}
document.addEventListener('submit',e=>{const f=e.target.closest('form.join');if(f){e.preventDefault();e.stopImmediatePropagation();submit(f)}},true);

/* ---------- admin ---------- */
const TABS=[['overview','Overview'],['applications','Applications'],['members','Members'],['messages','Messages'],['form','Application form'],['content','Site content']];
const STATUS=['New','Reviewing','Accepted','Declined'];
let tab='overview',editLang='en',msgs=[],apps=[],members=[],filter='All',query='',open=null,draft=null,host=null,armed=null;
const get=(a,id)=>{const x=a.data.answers?.find(y=>y.id===id);return x?[].concat(x.a).join(', '):''};
const when=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString(isAr()?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{day:'numeric',month:'short',year:'numeric'})};

const shell=()=>`<section class="admin"><header class="admin-head"><h1>Admin</h1><p id="adminNote"></p></header><div class="admin-tabs" role="tablist">${TABS.map(t=>`<button type="button" role="tab" data-tab="${t[0]}" aria-selected="${t[0]===tab}">${t[1]}</button>`).join('')}</div><div id="adminBody"><p class="empty">Loading…</p></div></section>`;
async function mountAdmin(el){
  host=el;draft=null;open=null;
  await Promise.race([ready,new Promise(r=>setTimeout(r,8000))]);
  if(!el.isConnected)return;
  if(db&&!isAdmin){$('.admin-tabs',el).remove();$('#adminBody',el).innerHTML='<p class="empty">This area is for the THARWA team. Sign in with an admin account to open it.</p>';return}
  $('#adminNote',el).textContent=db?'Changes here are saved for everyone who uses this site.':'Preview mode: changes are saved in this browser only.';
  await load();paint();
}
async function load(){
  try{let boxes;[apps,members,boxes]=await Promise.all([store().list('applications'),store().list('members'),store().list('messages')]);msgs=boxes.flatMap(b=>(b.data.items||[]).map((m,i)=>({box:b.id,i,...m}))).sort((a,b)=>String(b.at).localeCompare(String(a.at)));apps.sort((a,b)=>String(b.data.at).localeCompare(String(a.data.at)));members.sort((a,b)=>String(a.data.name).localeCompare(String(b.data.name)))}
  catch(e){toast('Could not load the records.')}
}
function toast(m){const n=$('#adminNote');if(n){n.textContent=m;n.classList.remove('flash');void n.offsetWidth;n.classList.add('flash')}}
function paint(){
  if(!host?.isConnected)return;
  $$('[data-tab]',host).forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  $('#adminBody',host).innerHTML=VIEW[tab]();
}
const badge=s=>`<span class="badge s-${esc(String(s).toLowerCase())}">${esc(s)}</span>`;
const rows=list=>list.map(a=>`<button type="button" class="row-item" data-open="${esc(a.id)}"><b ${get(a,'name')?'data-raw':''}>${esc(get(a,'name')||'No name')}</b><span data-raw>${esc(get(a,'major'))}</span><span>${esc(when(a.data.at))}</span>${badge(a.data.status)}</button>`).join('');
const VIEW={
overview(){
  const n=s=>apps.filter(a=>a.data.status===s).length;
  return `<div class="stats"><div><b>${apps.length}</b><span>Applications</span></div><div><b>${n('New')}</b><span>Waiting to be read</span></div><div><b>${members.length}</b><span>Members</span></div><div><b>${msgs.length}</b><span>Messages</span></div></div>
  <div class="panel switch-row"><div><h3>Applications are ${form.open?'open':'closed'}</h3><p>${form.open?'Anyone using the site can send the form.':'The join page shows your closed message.'}</p></div><button type="button" class="switch" role="switch" aria-checked="${form.open}" data-act="toggle" aria-label="Applications open"><i></i></button></div>
  <h3 class="sub">Latest applications</h3>${apps.length?rows(apps.slice(0,5)):'<p class="empty">No applications yet. Send one from the Join page to try it.</p>'}
  <div class="panel switch-row design-row"><div><h3>Design options</h3><p>Switch art direction, navigation and transitions on this device.</p></div><button type="button" class="btn" data-act="design">Open</button></div>`},
messages(){
  return msgs.length?msgs.map(m=>`<article class="panel msg"><header><div><h3 data-raw>${esc(m.name)}</h3><p><span data-raw dir="ltr">${esc(m.email)}</span></p></div><span class="badge">${m.kind==='event'?'Event interest':'Partnership message'}</span></header>${[m.org,m.about,m.message].filter(Boolean).map(x=>`<p data-raw dir="auto">${esc(x)}</p>`).join('')}<footer><span data-raw>${esc(when(m.at))}</span><button type="button" class="danger" data-msg="${esc(m.box)}:${m.i}">${armed===m.box+':'+m.i?'Click again to delete':'Delete'}</button></footer></article>`).join(''):'<p class="empty">No messages yet.</p>'},
applications(){
  if(open){const a=apps.find(x=>x.id===open);if(a)return `<button type="button" class="more" data-act="back">Back to all applications</button><article class="panel detail"><header><div><h2 ${get(a,'name')?'data-raw':''}>${esc(get(a,'name')||'No name')}</h2><p>${esc(when(a.data.at))}</p></div>${badge(a.data.status)}</header><dl>${(a.data.answers||[]).map(x=>`<div><dt data-raw dir="auto">${esc(x.q)}</dt><dd ${[].concat(x.a).join('')?'data-raw dir="auto"':''}>${esc([].concat(x.a).join(', ')||'No answer')}</dd></div>`).join('')}</dl><div class="actions"><button type="button" class="btn solid" data-status="Accepted">Accept as member</button><button type="button" class="btn" data-status="Reviewing">Mark reviewing</button><button type="button" class="btn" data-status="Declined">Decline</button><button type="button" class="danger" data-act="del-app">${armed==='app'?'Click again to delete':'Delete'}</button></div></article>`;open=null}
  const list=apps.filter(a=>(filter==='All'||a.data.status===filter)&&(get(a,'name')+' '+get(a,'email')+' '+get(a,'major')).toLowerCase().includes(query));
  return `<div class="tools"><div class="seg">${['All',...STATUS].map(s=>`<button type="button" data-filt="${s}" aria-pressed="${s===filter}">${s}</button>`).join('')}</div><input type="search" id="adminSearch" placeholder="Search name, email or major" aria-label="Search applications" value="${esc(query)}"><button type="button" class="btn" data-act="csv">Export CSV</button></div><div id="appRows">${list.length?rows(list):'<p class="empty">No applications here.</p>'}</div>`},
members(){
  return `<form class="tools add-member"><input name="name" placeholder="Name" aria-label="Name" required maxlength="120"><input name="email" type="email" placeholder="Email" aria-label="Email" maxlength="160"><input name="department" placeholder="Department" aria-label="Department" maxlength="120"><button class="btn solid" type="submit">Add member</button></form>${members.length?members.map(m=>`<div class="row-item static"><b data-raw>${esc(m.data.name)}</b><span data-raw>${esc(m.data.email)}${m.data.phone?' · '+esc(m.data.phone):''}</span><span data-raw>${esc(m.data.department)}</span><button type="button" class="danger" data-remove="${esc(m.id)}">${armed===m.id?'Click again to remove':'Remove'}</button></div>`).join(''):'<p class="empty">No members yet. Accept an application or add someone above.</p>'}`},
form(){
  draft??=copy(form);const f=draft;
  const T=[['text','Short answer'],['email','Email'],['tel','Phone'],['long','Paragraph'],['one','Choose one'],['many','Choose several']];
  return `<div class="panel fields"><label class="check"><input type="checkbox" data-f="open" ${f.open?'checked':''}> Accept applications</label><label>Form title<input dir="ltr" data-f="title" value="${esc(f.title)}"></label><label>Introduction<textarea dir="ltr" data-f="intro" rows="2">${esc(f.intro)}</textarea></label><label>Message when closed<textarea dir="ltr" data-f="closed" rows="2">${esc(f.closed)}</textarea></label><label>Form title in Arabic<input data-f="titleAr" dir="rtl" value="${esc(f.titleAr)}"></label><label>Introduction in Arabic<textarea data-f="introAr" dir="rtl" rows="2">${esc(f.introAr)}</textarea></label><label>Closed message in Arabic<textarea data-f="closedAr" dir="rtl" rows="2">${esc(f.closedAr)}</textarea></label></div>
  ${f.questions.map((q,i)=>`<div class="panel fields question" data-i="${i}"><div class="q-head"><h3>Question ${i+1}</h3><span><button type="button" data-move="-1" ${i?'':'disabled'}>Move up</button><button type="button" data-move="1" ${i<f.questions.length-1?'':'disabled'}>Move down</button><button type="button" class="danger" data-act="del-q">Remove</button></span></div><label>Question<input dir="ltr" data-k="en" value="${esc(q.en)}"></label><label>Arabic<input data-k="ar" dir="rtl" value="${esc(q.ar)}"></label><label>Answer type<select data-k="type">${T.map(t=>`<option value="${t[0]}" ${t[0]===q.type?'selected':''}>${t[1]}</option>`).join('')}</select></label><label class="check"><input type="checkbox" data-k="required" ${q.required?'checked':''}> Required</label>${q.type==='one'||q.type==='many'?`<label class="full">Choices, one per line<textarea dir="ltr" data-k="options" rows="${Math.max(3,q.options.length)}">${esc(q.options.join('\n'))}</textarea></label><label class="full">Arabic choices, same order<textarea data-k="optionsAr" dir="rtl" rows="${Math.max(3,q.options.length)}">${esc(q.optionsAr.join('\n'))}</textarea></label>`:''}</div>`).join('')}
  <div class="savebar"><button type="button" class="btn" data-act="add-q">Add question</button><button type="button" class="more" data-act="reset-form">Restore the original form</button><button type="button" class="btn solid" data-act="save-form">Save form</button></div>`},
content(){
  draft??=copy(texts[editLang]);
  const NAMES={hero:'Home headline',who:'Who we are',purpose:'Mission and vision',values:'Values',wings:'What we do',approach:'Our approach',impact:'Impact',partners:'Partner options',events:'Events',articles:'Insights articles',team:'Team'};
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const node=(v,path,name)=>{
    if(typeof v==='string')return `<label dir="auto" class="${v.length>60||name==='body'?'full':''}">${esc(cap(name))}${v.length>60||name==='body'?`<textarea dir="auto" rows="${name==='body'?9:3}" data-path="${path}">${esc(v)}</textarea>`:name==='when'?`<select data-path="${path}">${['Upcoming','Past'].map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`:`<input dir="auto" data-path="${path}" value="${esc(v)}">`}</label>`;
    if(Array.isArray(v)){
      if(name==='items')return `<label class="full">Items, one per line (use | after a bold lead)<textarea rows="${v.length+2}" data-path="${path}" data-lines>${esc(v.join('\n'))}</textarea></label>`;
      return `<div class="full list-edit">${v.map((x,i)=>`<div class="fields item-edit">${node(x,path+'.'+i,'')}<button type="button" class="danger full" data-del="${path}.${i}">Remove this entry</button></div>`).join('')}<button type="button" class="btn" data-add="${path}">Add entry</button></div>`;
    }
    return Object.entries(v).filter(([k])=>k!=='id').map(([k,x])=>node(x,path?path+'.'+k:k,k)).join('');
  };
  return `<div class="panel switch-row"><div><h3>Editing</h3><p>Each language is saved on its own, so update both when something changes.</p></div><div class="seg">${[['en','English text'],['ar','Arabic text']].map(l=>`<button type="button" data-edit="${l[0]}" aria-pressed="${l[0]===editLang}">${l[1]}</button>`).join('')}</div></div>`+Object.keys(draft).map(k=>`<details class="panel" data-sec="${k}" ${openSec.has(k)?'open':''}><summary>${NAMES[k]}</summary><div class="fields">${node(draft[k],k,Array.isArray(draft[k])?'':k)}</div></details>`).join('')+`<div class="savebar"><button type="button" class="more" data-act="reset-content">Restore the original text</button><button type="button" class="btn solid" data-act="save-content">Save and publish to the site</button></div>`}
};
const openSec=new Set();
const at=path=>{const p=path.split('.'),k=p.pop();return[p.reduce((o,s)=>o[s],draft),k]};
async function act(fn,ok){try{await fn();toast(ok)}catch(e){toast('That change could not be saved.')}}
function repaintKeep(){const y=scrollY;paint();scrollTo(0,y)}

document.addEventListener('click',async e=>{
  if(!host?.isConnected||!e.target.closest('.admin'))return;
  const b=e.target.closest('button,summary');if(!b)return;const d=b.dataset;
  if(b.tagName==='SUMMARY'){const s=b.parentElement;setTimeout(()=>s.open?openSec.add(s.dataset.sec):openSec.delete(s.dataset.sec));return}
  if(d.tab){tab=d.tab;draft=null;open=null;armed=null;paint();return}
  if(d.open){tab='applications';open=d.open;armed=null;paint();return}
  if(d.filt){filter=d.filt;paint();return}
  if(d.edit){editLang=d.edit;draft=null;paint();return}
  if(d.msg){if(armed!==d.msg){armed=d.msg;repaintKeep();return}armed=null;const[box,i]=d.msg.split(':');await act(async()=>{const items=(await store().get('messages/'+box))?.items||[];items.splice(+i,1);items.length?await store().set('messages/'+box,{items}):await store().del('messages/'+box);await load()},'Message deleted.');paint();return}
  if(d.status){const a=apps.find(x=>x.id===open);if(!a)return;await act(async()=>{await store().set('applications/'+a.id,{...a.data,status:d.status});if(d.status==='Accepted')await store().set('members/'+a.id,{name:get(a,'name'),email:get(a,'email'),phone:get(a,'phone'),department:get(a,'department'),joined:new Date().toISOString()});await load()},d.status==='Accepted'?'Accepted and added to members.':'Status updated.');paint();return}
  if(d.remove){if(armed!==d.remove){armed=d.remove;repaintKeep();return}armed=null;await act(async()=>{await store().del('members/'+d.remove);await load()},'Member removed.');paint();return}
  if(d.move){const i=+b.closest('[data-i]').dataset.i,j=i+ +d.move;[draft.questions[i],draft.questions[j]]=[draft.questions[j],draft.questions[i]];repaintKeep();return}
  if(d.del){const[o,k]=at(d.del);o.splice(+k,1);repaintKeep();return}
  if(d.add){const[o,k]=at(d.add),list=o[k],top=d.add.split('.')[0],base=copy(list[0]??DEF[editLang][top]?.[0]??{title:'',text:''});for(const x in base)base[x]=x==='when'?'Upcoming':x==='id'?top[0]+Date.now().toString(36):'';list.push(base);repaintKeep();return}
  switch(d.act){
    case'design':window.TharwaStudio?.();break;
    case'back':open=null;armed=null;paint();break;
    case'toggle':await act(async()=>{const n={...form,open:!form.open};await store().set('site/form',n);form=n;ls.set('form',n)},form.open?'Applications closed.':'Applications opened.');paint();break;
    case'del-app':if(armed!=='app'){armed='app';repaintKeep();break}armed=null;await act(async()=>{await store().del('applications/'+open);open=null;await load()},'Application deleted.');paint();break;
    case'add-q':draft.questions.push({id:'q'+Date.now().toString(36),type:'text',en:'New question',ar:'',required:false,options:[]});repaintKeep();$$('.question',host).pop()?.scrollIntoView({behavior:'smooth',block:'center'});break;
    case'del-q':draft.questions.splice(+b.closest('[data-i]').dataset.i,1);repaintKeep();break;
    case'reset-form':draft=copy(window.THARWA_FORM);draft=cleanForm(draft);repaintKeep();toast('Original form restored. Save to keep it.');break;
    case'save-form':await act(async()=>{const n=cleanForm(draft);n.questions.forEach(q=>{q.options=q.options.map(s=>s.trim()).filter(Boolean);q.optionsAr=q.optionsAr.map(s=>s.trim()).filter(Boolean)});await store().set('site/form',n);form=n;ls.set('form',n);draft=null},'Form saved.');repaintKeep();break;
    case'reset-content':draft=copy(DEF[editLang]);repaintKeep();toast('Original text restored. Save to keep it.');break;
    case'save-content':await act(async()=>{const n=merge(DEF[editLang],draft);await store().set('site/'+KEY[editLang],n);texts[editLang]=n;ls.set(KEY[editLang],n);changed()},'Saved. The site now shows your changes.');break;
    case'csv':{const ids=[...new Set(apps.flatMap(a=>(a.data.answers||[]).map(x=>x.q)))];
      // a leading quote mark stops spreadsheets running an answer as a formula
      const cell=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
      const csv='\ufeff'+[['Submitted','Status',...ids],...apps.map(a=>[a.data.at,a.data.status,...ids.map(q=>[].concat((a.data.answers||[]).find(x=>x.q===q)?.a??'').join('; '))])].map(r=>r.map(cell).join(',')).join('\n');
      if(!downloads){toast('Export works in the published site view.');break}
      try{await downloads.save({filename:'tharwa-applications.csv',data:new Blob([csv],{type:'text/csv'})});toast('Export saved.')}catch{toast('Export was cancelled.')}break}
  }
});
document.addEventListener('input',e=>{
  if(!e.target.closest('.admin'))return;const t=e.target,d=t.dataset;
  if(t.id==='adminSearch'){query=t.value.toLowerCase();const n=document.createElement('div');n.innerHTML=VIEW.applications();$('#appRows',host).replaceWith($('#appRows',n));return}
  if(!draft)return;
  if(d.f){draft[d.f]=t.type==='checkbox'?t.checked:t.value}
  if(d.k){const q=draft.questions[+t.closest('[data-i]').dataset.i];q[d.k]=d.k==='required'?t.checked:d.k==='options'||d.k==='optionsAr'?t.value.split('\n'):t.value;if(d.k==='type')repaintKeep()}
  if(d.path){const[o,k]=at(d.path);o[k]='lines'in d?t.value.split('\n').filter(x=>x.trim()):t.value}
});
document.addEventListener('submit',async e=>{const f=e.target.closest('.add-member');if(!f)return;e.preventDefault();e.stopImmediatePropagation();const v=Object.fromEntries(new FormData(f));await act(async()=>{await store().set('members/m'+Date.now().toString(36),{...v,joined:new Date().toISOString()});await load()},'Member added.');paint()},true);

// the Admin button stays only for the team
ready.then(()=>{if(db&&!isAdmin)document.getElementById('adminLink')?.remove()});

return{esc,sendMessage,get content(){return texts[isAr()?'ar':'en']},get form(){return form},joinForm,shell,mountAdmin,onChange(fn){changed=fn},ready};
})();
