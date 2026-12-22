/* Supabase storage behind the same interface admin.js already uses (window.claude.use). */
(()=>{
const {url,key,env}=window.THARWA_CONFIG,KEEP='tharwa-session';
let session=null,admin=false;
try{session=JSON.parse(localStorage.getItem(KEEP))}catch{}
const keep=s=>{session=s&&{access:s.access_token,refresh:s.refresh_token,until:Date.now()+(s.expires_in-60)*1000};try{session?localStorage.setItem(KEEP,JSON.stringify(session)):localStorage.removeItem(KEEP)}catch{}};

async function call(path,{method='GET',body,headers={},token}={}){
  const r=await fetch(url+path,{method,headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw Object.assign(new Error('request failed'),{code:r.status});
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
    // visitors may only add new rows; admins may also overwrite
    async set(data){await rest(t,{method:'POST',body:{id,data},headers:{Prefer:admin?'resolution=merge-duplicates,return=minimal':'return=minimal'}})},
    async delete(){await rest(where,{method:'DELETE'})}
  }},
  collection(t){return{async get(){const rows=await rest(t+'?select=id,data&order=created_at.desc');return{docs:rows.map(r=>({id:r.id,data:()=>r.data}))}}}}
};
const check=async()=>{admin=false;if(await token())admin=!!(await rest('rpc/is_admin',{method:'POST',body:{}}).catch(()=>false));return admin};
const user={id:async()=>'u'+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join(''),canEdit:check};
const downloads={async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}};
window.claude={use:async n=>({db,user,downloads})[n]};

window.TharwaSignIn=el=>{
  el.innerHTML=`<form class="panel fields sign-in"><p class="full">This area is for the THARWA team.</p><label>Email<input name="email" type="email" autocomplete="username" dir="ltr" required></label><label>Password<input name="password" type="password" autocomplete="current-password" dir="ltr" required></label><div class="full"><button class="btn solid" type="submit">Sign in</button> <p role="status"></p></div></form>`;
  el.firstChild.addEventListener('submit',async e=>{
    e.preventDefault();const f=e.target,st=f.querySelector('[role=status]'),v=Object.fromEntries(new FormData(f));
    st.textContent='';
    try{
      keep(await call('/auth/v1/token?grant_type=password',{method:'POST',body:v}));
      if(!await check()){keep(null);st.textContent='That account is not an admin.';return}
      location.reload();
    }catch{st.textContent='Sign in failed. Check the email and password.'}
  });
};
window.TharwaSignOut=async()=>{const t=await token();if(t)await call('/auth/v1/logout',{method:'POST',token:t}).catch(()=>{});keep(null);location.reload()};

if(env==='main')document.head.insertAdjacentHTML('beforeend','<style>#studioBtn,#studio,.design-row{display:none!important}</style>');
})();
