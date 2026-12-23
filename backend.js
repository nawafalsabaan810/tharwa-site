/* Supabase storage behind the same interface admin.js already uses (window.claude.use). */
(()=>{
const {url,key,env}=window.THARWA_CONFIG,KEEP='tharwa-session';
let session=null,admin=false,access=null;
try{session=JSON.parse(localStorage.getItem(KEEP))}catch{}
const keep=s=>{session=s&&{access:s.access_token,refresh:s.refresh_token,until:Date.now()+(s.expires_in-60)*1000};try{session?localStorage.setItem(KEEP,JSON.stringify(session)):localStorage.removeItem(KEEP)}catch{}};

async function call(path,{method='GET',body,headers={},token}={}){
  const r=await fetch(url+path,{method,headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined});
  if(!r.ok){const j=await r.json().catch(()=>({}));throw Object.assign(new Error(j.message||j.msg||'request failed'),{code:r.status})}
  const t=await r.text();return t?JSON.parse(t):null;
}
let renewing=null;
async function token(){
  if(!session)return null;
  if(Date.now()>session.until){
    renewing??=call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh}}).then(keep,e=>{if(e.code===400||e.code===401)keep(null)}).finally(()=>renewing=null);
    await renewing;
  }
  return session?.access||null;
}
const rest=async(path,o={})=>call('/rest/v1/'+path,{...o,token:await token()});
const snap=rows=>({exists:!!rows.length,data:()=>rows[0].data});

const db={
  doc(p){const [t,id]=p.split('/'),where=t+'?id=eq.'+encodeURIComponent(id);return{
    async get(){return snap(t==='site'||admin?await rest(where+'&select=data'):[])},
    // visitors may only add new rows; team members with the right permission may also overwrite
    async set(data){const need=t==='site'?(id==='form'?'form.edit':'content.edit'):t==='designs'?'studio.use':t+'.manage';await rest(t,{method:'POST',body:{id,data},headers:{Prefer:access?.permissions.includes(need)?'resolution=merge-duplicates,return=minimal':'return=minimal'}})},
    async delete(){await rest(where,{method:'DELETE'})}
  }},
  collection(t){return{async get(){const rows=await rest(t+'?select=id,data&order=created_at.desc');return{docs:rows.map(r=>({id:r.id,data:()=>r.data}))}}}}
};
const rpc=(n,body={})=>rest('rpc/'+n,{method:'POST',body});
let problem=null;
const check=async()=>{access=null;problem=null;if(await token())access=await rpc('my_access').catch(e=>{problem=e;return null});admin=!!access;return admin};
const user={id:async()=>'u'+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join(''),canEdit:check,access:()=>access};
/* roles and team accounts: the database enforces who may do what */
const fn=async body=>call('/functions/v1/team',{method:'POST',body,token:await token()}).then(r=>{if(!r?.ok)throw new Error('The team function is not set up yet.');return r}).catch(e=>{throw e.code===404?new Error('The team function is not set up yet.'):e});
const team={
  roles:()=>rest('roles?select=*&order=rank.desc,name'),
  staff:()=>rest('staff?select=*&order=created_at'),
  saveRole:r=>rpc('save_role',{role_id:r.id,role_name:r.name,role_rank:r.rank,role_permissions:r.permissions}),
  deleteRole:id=>rpc('delete_role',{role_id:id}),
  setRole:(s,role)=>rpc('set_staff',{target:s.user_id,staff_name:s.name,new_role:role}),
  create:v=>fn({action:'create',...v}),
  password:(id,password)=>fn({action:'password',id,password}),
  remove:id=>fn({action:'remove',id}),
  myPassword:async password=>call('/auth/v1/user',{method:'PUT',body:{password},token:await token()})
};
const downloads={async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}};
window.claude={use:async n=>({db,user,downloads,team})[n]};

window.TharwaSignIn=el=>{
  el.innerHTML=`<form class="panel fields sign-in"><p class="full">This area is for the THARWA team.</p><label>Email<input name="email" type="email" autocomplete="username" dir="ltr" required></label><label>Password<input name="password" type="password" autocomplete="current-password" dir="ltr" required></label><div class="full"><button class="btn solid" type="submit">Sign in</button> <p role="status"></p></div></form>`;
  el.firstChild.addEventListener('submit',async e=>{
    e.preventDefault();const f=e.target,st=f.querySelector('[role=status]'),v=Object.fromEntries(new FormData(f));
    st.textContent='';
    try{
      keep(await call('/auth/v1/token?grant_type=password',{method:'POST',body:v}));
      if(!await check()){const missing=problem?.code===404;keep(null);st.textContent=missing?'The database is not set up for roles yet. Run roles.sql first.':'That account is not an admin.';return}
      location.reload();
    }catch{st.textContent='Sign in failed. Check the email and password.'}
  });
};
window.TharwaSignOut=async()=>{const t=await token();if(t)await call('/auth/v1/logout',{method:'POST',token:t}).catch(()=>{});keep(null);location.reload()};

if(env==='main')document.head.insertAdjacentHTML('beforeend','<style>#studioBtn,#studio,.design-row{display:none!important}</style>');
})();
