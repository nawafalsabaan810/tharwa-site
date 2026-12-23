(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement, main=$('#main');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const store={get(k,d){try{return localStorage.getItem('tharwa-'+k)||d}catch{return d}},set(k,v){try{localStorage.setItem('tharwa-'+k,v)}catch{}}};

/* ---------- content (samples and placeholders are marked) ---------- */
const App=window.TharwaApp;
let C,WINGS,VALUES,PATH,MEASURES,PARTNERS,ARTICLES,EVENTS,TEAM;
const escDeep=v=>typeof v==='string'?App.esc(v):Array.isArray(v)?v.map(escDeep):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,escDeep(x)]));
function useContent(){
  C=escDeep(App.content);
  WINGS=C.wings.map(w=>[w.title,w.summary,w.items.map(x=>{const i=x.indexOf('|');return i<0?x:`<b>${x.slice(0,i).trim()}.</b> ${x.slice(i+1).trim()}`})]);
  VALUES=C.values.map(v=>[v.title,v.text]);PATH=C.approach.map(v=>[v.title,v.text,v.note]);
  MEASURES=C.impact.measures.map(v=>[v.title,v.text]);PARTNERS=C.partners.map(v=>[v.title,v.text]);
  ARTICLES=C.articles.map(a=>[a.id,a.category,a.title,a.summary,a.body]);
  EVENTS=C.events.map(e=>[e.id,e.when,e.type,e.title,e.date]);
  TEAM=C.team;
}
useContent();
const CATS=['Research papers','Market perspectives','Sector deep dives','Investment concepts'];
const PAGES=[['home','Home'],['about','Who we are'],['programs','What we do'],['purpose','Our purpose'],['approach','Our approach'],['impact','Impact'],['insights','Insights'],['events','Events'],['membership','Join'],['team','Team'],['contact','Partner with us'],['admin','Admin']];
/* ---------- settings ---------- */
const ARTS={monolith:['Monolith','Burgundy concrete, one great diagonal sweep'],daylight:['Daylight','Ivory surface, the curve rising from the corner'],terraces:['Terraces','Six stacked slabs that climb, like compounding']};
const TRS={soft:['Quiet fade','The page dissolves into the next',0],seal:['The seal','Two slabs close on the sweep and the mark is struck',1],sweep:['Swept slabs','Three concrete layers pour across the screen',2],columns:['Rising columns','Five pillars lift in sequence',3]};
const METALS={brass:['Brass','Gold leaves, champagne trunk','#B99652','#E6D3A6'],bronze:['Aged bronze','Warmer and quieter','#8E6438','#C39A68'],pale:['Pale gold','Lighter and brighter','#D3B675','#F3E8CC']};
const NAVS={open:['Open header','No box: just the mark, Join and a full-screen menu'],masthead:['Masthead','Centred logo with the sections beneath'],side:['Side index','Sections marked down the right edge']};
const PACE={brisk:['Brisk',.72],measured:['Measured',1],slow:['Cinematic',1.6]};
let art=store.get('art','monolith'), tr=store.get('tr2','soft'), metalName=store.get('metal','brass'), pace=store.get('pace','measured');
if(!ARTS[art])art='monolith'; if(!TRS[tr])tr='soft'; if(!METALS[metalName])metalName='brass'; if(!PACE[pace])pace='measured';
root.dataset.art=art;
let navStyle=store.get('nav','open');if(!NAVS[navStyle])navStyle='open';root.dataset.nav=navStyle;

/* ---------- concrete surface: the supplied swoosh curves, lit in real time ---------- */
const DIAG=[[420,900,740,866,1040,690,1280,550,1450,345,1600,220],[520,900,850,865,1120,735,1350,625,1480,465,1600,360],[600,900,980,875,1230,785,1400,725,1520,610,1600,535]];
const RISE=[[350,885,670,740,960,500,1210,290,1430,160,1600,80],[440,900,810,780,1090,560,1330,370,1500,270,1600,235],[500,900,940,850,1220,665,1390,550,1510,480,1600,445]];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function sample(c){
  const pts=[];const [a,b,cc,d,e,f,g,h,i,j,k,l]=c;
  const seg=(p)=>{for(let n=0;n<=200;n++){const t=n/200,u=1-t;pts.push([u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]])}};
  seg([0,900,a,b,cc,d,e,f]);seg([e,f,g,h,i,j,k,l]);
  const out=[];let p=0;for(let n=0;n<256;n++){const x=n/255*1600;while(p<pts.length-2&&pts[p+1][0]<x)p++;const [x0,y0]=pts[p],[x1,y1]=pts[p+1];const t=x1>x0?Math.min(1,Math.max(0,(x-x0)/(x1-x0))):0;out.push(1-(y0+(y1-y0)*t)/900)}
  return out;
}
function scene(kind,small){
  let curves,cols,gold;
  if(kind==='monolith'){curves=DIAG.map(sample);cols=['#4B0D1C','#652234','#D8C5A2','#F7F2E8'];gold=1}
  else if(kind==='daylight'){curves=RISE.map(sample);cols=['#F7F2E8','#E9DDCD','#D8C5A2','#4B0D1C'];gold=1}
  else{const base=sample(RISE[1]);curves=[1.04,.86,.69,.53,.38,.24].map((k,i)=>base.map((v,n)=>Math.min(1,v*k+ (n/255)*.012*(6-i))));cols=['#2B0710','#3A0A16','#4B0D1C','#5B1A2B','#652234','#D8C5A2','#E9DDCD'];gold=5}
  // phones keep the curves low so type stays on one colour
  const scale=small?(small===2?.55:.62):(small===0?1:1);
  curves=curves.map(c=>c.map(v=>v*(small?scale:(kind==='daylight'?.82:.84))));
  return{curves,cols:cols.map(hex),gold};
}
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;precision highp sampler2D;
uniform float flip;uniform vec2 res;uniform vec2 light;uniform float time,intro,scroll,count,goldAt,mode,cover,dirOut,press;uniform sampler2D curves,logo,logo2,rock;uniform vec3 cols[7];
uniform vec3 seal;uniform vec3 metalA,metalB,dishCol;
float H(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
/* matte concrete: a soft baked height map, lit gently from the pointer side */
vec3 concrete(vec3 base,vec2 q,float seed){
 vec2 t=q*.62+seed*.173;vec2 L=vec2(light.x*res.x/res.y,light.y);vec2 ld=normalize(L-q+1e-4);
 float h=texture2D(rock,t).r,h2=texture2D(rock,t+ld*.004).r;float lum=dot(base,vec3(.33));
 vec3 c=base*(1.+(h-.5)*mix(.03,.015,lum));
 c+=(h-h2)*mix(.03,.05,lum);
 float fall=1.-smoothstep(0.,1.6,distance(q,L));
 c+=fall*fall*mix(vec3(.075,.032,.036),vec3(.04,.034,.02),lum);
 c+=(H(gl_FragCoord.xy)-.5)*.006;
 return c;}
vec3 metal(vec3 base,vec3 n,vec2 p,float fall){
 vec2 lp=vec2(light.x*res.x/res.y,light.y)-gl_FragCoord.xy/res.y;
 vec3 l=normalize(vec3(lp*1.3,.55));float diff=max(dot(n,l),0.);
 vec3 h=normalize(l+vec3(0,0,1));float spec=pow(max(dot(n,h),0.),38.);
 vec3 r=reflect(vec3(0,0,-1),n);
 float env=.5+.5*sin(r.y*5.5+r.x*3.+p.y*2.6+p.x*1.1+(light.x-.5)*3.);
 vec3 c=base*(.4+.36*diff+.5*env*env);
 c+=spec*vec3(1.,.9,.7)*.55;
 float sw=fract(time/7.)*5.-2.;float g=exp(-pow((p.x*.8+p.y*.55-sw)*5.,2.));
 c+=g*vec3(.42,.34,.2)*(1.-step(mode,.5)*0.);
 return c;}
vec3 addSeal(vec3 c,vec2 frag,float amount,float grow){
 vec2 p=(frag-seal.xy)/seal.z;float d=length(p);if(d>1.6)return c;
 float aa=1.6/seal.z;
 vec2 L=vec2(light.x*res.x,light.y*res.y);vec2 ld=normalize(L-seal.xy+vec2(1.,60.));
 /* soft shadow the whole seal presses into the wall */
 c*=1.-(1.-smoothstep(1.02,1.45,length(p+ld*.07)))*step(1.,d)*mix(.2,.07,step(.6,dot(c,vec3(.33))))*amount;
 /* pressed dish */
 float inside=1.-smoothstep(1.-aa,1.+aa,d);
 vec3 dish=concrete(dishCol*.82,frag/res.y,9.);
 float side=dot(p/max(d,1e-3),ld);
 float wall=smoothstep(.8,1.,d);
 dish*=1.-wall*wall*max(side,0.)*.62;
 dish+=wall*wall*wall*max(-side,0.)*vec3(.13,.085,.07);
 c=mix(c,dish,inside*amount);
 float lip=(1.-smoothstep(0.,.035,abs(d-1.02)));c+=lip*side*vec3(.14,.11,.09)*amount;
 /* brass inlay rings */
 float ring=max(1.-smoothstep(.007,.007+aa,abs(d-.9)),1.-smoothstep(.0025,.0025+aa,abs(d-.855)));
 float ang=atan(p.x,p.y)/6.28318+.5;ring*=smoothstep(0.,.03,grow*1.12-ang);
 vec3 rn=normalize(vec3(p/max(d,1e-3)*(d-.9)*45.,1.));
 c=mix(c,metal(metalA,rn,p,0.),ring*amount);
 /* the logo, raised from the dish */
 vec2 t=vec2(p.x,-p.y)/1.46+.5;
 if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){
  vec4 s=texture2D(logo,t);
  float g=grow*1.15-(1.-t.y);float show=smoothstep(0.,.05,g);
  float shadow=texture2D(logo2,t+vec2(ld.x,-ld.y)*.014).r;
  float halo=texture2D(logo2,t).r;
  c*=1.-(shadow*.55+halo*.18)*(1.-s.r)*show*amount;
  vec2 nx=(s.gb*255.-128.)/127.;
  vec3 n=normalize(vec3(nx.x,-nx.y,sqrt(max(.08,1.-dot(nx,nx)))));
  vec3 base=mix(metalA,metalB,smoothstep(.3,.7,texture2D(logo2,t).g));
  vec3 m=metal(base,n,p,0.);
  m+=(1.-smoothstep(0.,.16,g))*vec3(.7,.48,.18)*step(grow,.999);
  c=mix(c,m,s.r*show*amount);
 }
 return c;}
float edge(float i,float x){x=mix(x,1.-x,flip);vec4 t=texture2D(curves,vec2((clamp(x,0.,1.)*255.+.5)/256.,(i+.5)/8.));float v=(t.r*65280.+t.g*255.)/65535.;
 float k=clamp(intro*1.5-i*.09,0.,1.);k=1.-pow(1.-k,3.);
 return v*k+(1.-k)*-.25+scroll*(.05+.035*i)*x+sin(time*.22+i*1.7+x*2.6)*.004*x;}
vec3 pick(float n){vec3 c=cols[0];for(int k=0;k<7;k++){if(abs(float(k)-n)<.5)c=cols[k];}return c;}
void surface(){
 vec2 uv=gl_FragCoord.xy/res;float px=1./res.y;
 float layer=0.,under=1.,over=1.;
 for(int k=0;k<7;k++){float i=float(k);if(i>=count)break;
  float e=edge(i,uv.x);float s=(edge(i,uv.x+.004)-e)/.004;s*=res.y/res.x;float d=(e-uv.y)/sqrt(1.+s*s);
  if(d>0.){layer=i+1.;under=d;over=1.;}else if(i==layer){over=-d;}}
 vec3 base=pick(layer);
 if(layer>0.)base=mix(pick(layer-1.),base,smoothstep(0.,px*1.4,under));
 vec2 q=vec2(uv.x*res.x/res.y,uv.y);
 vec3 c=concrete(base,q,layer);float lum=dot(base,vec3(.33));
 if(layer<count){float sh=1.-smoothstep(0.,.085,over);c*=1.-sh*sh*.38;}
 if(layer>0.){float lip=1.-smoothstep(0.,.014,under);c+=lip*lip*mix(.13,.07,lum);c*=1.-smoothstep(.02,.3,under)*.1;}
 // the ivory that runs into the section below loses its lighting near the bottom, so there is no seam
 float meet=smoothstep(.85,.93,dot(base,vec3(.33)))*(1.-smoothstep(.015,.26,uv.y));
 c=mix(c,vec3(.9686,.9490,.9098)+(H(gl_FragCoord.xy)-.5)*.012,meet);
 if(seal.z>0.)c=addSeal(c,gl_FragCoord.xy,clamp(intro*4.,0.,1.),clamp((intro-.12)/.88,0.,1.));
 if(abs(layer-goldAt)<.5){float g=1.-smoothstep(px*.8,px*2.6,under);c=mix(c,metalA*(1.05+.35*sin(uv.x*9.-time*.8)),g);}
 gl_FragColor=vec4(c,1.);
}
/* page transitions: real slabs sliding over the page. premultiplied alpha */
void slab(inout vec4 o,float d,vec3 base,vec2 q,float seed,float gold){
 float px=1./res.y;
 float sh=(1.-smoothstep(0.,.07,-d))*step(d,0.);o=vec4(o.rgb*(1.-sh*.42),o.a+(1.-o.a)*sh*.42);
 float a=smoothstep(-px,px,d);if(a<=0.)return;
 vec3 c=concrete(base,q,seed);c+=(1.-smoothstep(0.,.016,d))*.09;
 if(gold>.5)c=mix(c,metalA*1.25,1.-smoothstep(px*1.6,px*3.6,abs(d-.012)));
 o=vec4(mix(o.rgb,c,a),mix(o.a,1.,a));}
float ease(float t){return t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;}
void curtain(){
 vec2 uv=gl_FragCoord.xy/res;vec2 q=vec2(uv.x*res.x/res.y,uv.y);vec4 o=vec4(0);
 if(mode<1.5){ /* the seal: two slabs close on the sweep, the mark is struck, they part */
  float k=cover;float s=.24+.5*pow(uv.x,2.2)+.06*uv.x;
  float gap=(1.-k)*1.25;
  slab(o,(s-gap)-uv.y,cols[1],q,2.,1.);
  slab(o,uv.y-(s+gap),cols[2],q,5.,1.);
  if(press>0.){float z=1.+(1.-press)*.16;vec3 sc=addSeal(o.rgb,seal.xy+(gl_FragCoord.xy-seal.xy)*z,press*smoothstep(.9,1.,k),1.);o.rgb=sc;}
 }else if(mode<2.5){ /* swept slabs */
  for(int i=0;i<3;i++){float f=float(i);
   float t=ease(clamp((cover*1.0-(dirOut>.5?(2.-f):f)*.11)/.78,0.,1.));
   float curve=.55*pow(uv.x,2.4);
   float top=t*1.62-.6+.55*pow(uv.x,2.4);
   float d= dirOut<.5 ? top-uv.y : uv.y-top;
   vec3 col=i==0?cols[3]:(i==1?cols[2]:cols[1]);
   slab(o,d,col,q,f*4.+1.,i==2?1.:0.);}
  if(press>0.)o.rgb=addSeal(o.rgb,gl_FragCoord.xy,press*o.a,1.);
 }else{ /* rising columns */
  float n=res.x<res.y?3.:5.;float i=floor(uv.x*n);float fx=fract(uv.x*n);
  float t=ease(clamp((cover-i*.08)/(1.-(n-1.)*.08),0.,1.));
  float bend=.1*fx*fx;
  float top=t*1.14-.12+bend;float d= dirOut<.5 ? top-uv.y : uv.y-top;
  slab(o,d,mod(i,2.)<.5?cols[1]:cols[2],q,i*3.,1.);
  o.rgb*=1.-(1.-smoothstep(0.,.14,fx))*.22*step(.5,i)*o.a;
  if(press>0.)o.rgb=addSeal(o.rgb,gl_FragCoord.xy,press*o.a,1.);
 }
 gl_FragColor=o;
}
void main(){if(mode<.5)surface();else curtain();}`;

/* ---------- logo relief map: sharp mask, bevel, shadow, and which parts are gold ---------- */
const logoMap=(async()=>{
  const S=2048,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});
  const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.THARWA_LOGO.replace(/width="[\d.]+" height="[\d.]+"/,'width="1662" height="2048"'));
  await im.decode();
  const hh=S*.9,ww=hh*487.22/600;g.drawImage(im,(S-ww)/2,(S-hh)/2,ww,hh);
  const d=g.getImageData(0,0,S,S).data,n=S*S;
  // exact distance to the edge of the mark, so the bevel is perfectly smooth
  const INF=1e9,dist=new Float32Array(n);for(let i=0;i<n;i++)dist[i]=d[i*4+3]>127?INF:0;
  const f=new Float64Array(S),out1=new Float64Array(S),v=new Int32Array(S),z=new Float64Array(S+1);
  const edt=(off,st)=>{for(let q=0;q<S;q++)f[q]=dist[off+q*st];let k=0;v[0]=0;z[0]=-INF;z[1]=INF;
    for(let q=1;q<S;q++){let s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;z[k]=s;z[k+1]=INF}
    k=0;for(let q=0;q<S;q++){while(z[k+1]<q)k++;out1[q]=(q-v[k])*(q-v[k])+f[v[k]]}for(let q=0;q<S;q++)dist[off+q*st]=out1[q]};
  for(let x=0;x<S;x++)edt(x,S);for(let y=0;y<S;y++)edt(y*S,1);
  const B=11,height=new Float32Array(n);for(let i=0;i<n;i++){const k=Math.min(1,Math.sqrt(dist[i])/B);height[i]=Math.sqrt(k*(2-k))*B}
  const blur=(src,r,passes)=>{let a=Float32Array.from(src),b=new Float32Array(n);
    for(let pass=0;pass<passes;pass++){for(const [st,line] of [[1,S],[S,1]]){for(let l=0;l<S;l++){let sum=0;const o=l*line;for(let k=-r;k<=r;k++)sum+=a[o+Math.max(0,Math.min(S-1,k))*st];for(let k=0;k<S;k++){b[o+k*st]=sum/(2*r+1);sum+=a[o+Math.min(S-1,k+r+1)*st]-a[o+Math.max(0,k-r)*st]}}[a,b]=[b,a]}}return a};
  const smooth=blur(height,2,2);
  const mask=new Float32Array(n),tone=new Float32Array(n);for(let i=0;i<n;i++){mask[i]=d[i*4+3]/255;tone[i]=d[i*4+2]>160?1:0}
  const soft=blur(mask,16,2),t2=blur(tone,5,1);
  const a=new Uint8Array(n*4),b=new Uint8Array(n*4);
  for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const i=y*S+x;
    let nx=(smooth[i-1]-smooth[i+1])*.72,ny=(smooth[i-S]-smooth[i+S])*.72;const l=Math.hypot(nx,ny,1);
    a[i*4]=d[i*4+3];a[i*4+1]=128+nx/l*127;a[i*4+2]=128+ny/l*127;a[i*4+3]=255;
    b[i*4]=soft[i]*255;b[i*4+1]=Math.min(1,t2[i]*1.5)*255;b[i*4+3]=255}
  return{S,a,b};
})().catch(e=>{console.log(String(e));document.documentElement.classList.add('no-relief');return{S:1,a:new Uint8Array(4),b:new Uint8Array(4)}});
const rockImg=(()=>{const im=new Image();im.src=window.THARWA_HEIGHT;return im.decode().then(()=>im).catch(()=>null)})();

function makeGL(cv,opts){
  const gl=cv.getContext('webgl',opts);if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
  gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const u={};for(const k of ['flip','res','light','time','intro','scroll','count','goldAt','mode','cover','dirOut','press','curves','logo','logo2','rock','cols','seal','metalA','metalB','dishCol'])u[k]=gl.getUniformLocation(pr,k);
  const tex=(unit,w,h,data,mip,wrap)=>{gl.activeTexture(gl.TEXTURE0+unit);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    data instanceof Image?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    const wr=wrap?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr)};
  gl.uniform1i(u.curves,0);gl.uniform1i(u.logo,1);gl.uniform1i(u.logo2,2);gl.uniform1i(u.rock,3);
  tex(1,1,1,new Uint8Array(4));tex(2,1,1,new Uint8Array(4));tex(3,1,1,new Uint8Array([128,128,128,255]));
  const ready=Promise.all([logoMap,rockImg]).then(([m,r])=>{if(gl.isContextLost())return;tex(1,m.S,m.S,m.a,m.S>1);tex(2,m.S,m.S,m.b,m.S>1);if(r)tex(3,0,0,r,true,true)});
  let curveTex;
  const setScene=sc=>{const data=new Uint8Array(256*8*4);sc.curves.forEach((c,i)=>c.forEach((v,n)=>{const o=(i*256+n)*4;const q=Math.round(Math.max(0,Math.min(1,v))*65535);data[o]=q>>8;data[o+1]=q&255;data[o+3]=255}));if(curveTex){gl.activeTexture(gl.TEXTURE0);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,8,gl.RGBA,gl.UNSIGNED_BYTE,data)}else{tex(0,256,8,data);curveTex=true}
    const cols=new Float32Array(21);sc.cols.forEach((c,i)=>cols.set(c,i*3));gl.uniform3fv(u.cols,cols);gl.uniform1f(u.count,sc.curves.length);gl.uniform1f(u.goldAt,sc.gold)};
  return{gl,u,setScene,ready};
}
const setMetal=(gl,u)=>{gl.uniform3fv(u.metalA,hex(METALS[metalName][2]));gl.uniform3fv(u.metalB,hex(METALS[metalName][3]))};

let surfaces=[];
const pointer={x:.3,y:.85,tx:.3,ty:.85,moved:0};
addEventListener('pointermove',e=>{pointer.tx=e.clientX/innerWidth;pointer.ty=1-e.clientY/innerHeight;pointer.moved=performance.now()},{passive:true});
function lightNow(now){const idle=now-pointer.moved>2500;return reduced.matches?[.3,.9]:idle?[.5+Math.sin(now/3800)*.42,.8+Math.cos(now/4700)*.18]:[pointer.x,pointer.y]}
let heroGL=null;
function getHero(){if(heroGL&&!heroGL.gl.isContextLost())return heroGL;const cv=document.createElement('canvas'),G=makeGL(cv,{antialias:false,alpha:false});return heroGL=G&&{...G,cv}}
function mountSurface(host){
  const G=getHero();
  if(!G){host.classList.add('flat');return}
  const phone=host.clientWidth<700,withSeal=host.hasAttribute('data-seal');
  const sc=scene(art,phone?(host.parentElement.classList.contains('short')?2:1):0);
  if(withSeal){sc.curves=sc.curves.map(c=>c.map(v=>v*(phone?.34:.5)))}
  G.setScene(sc);G.gl.uniform3fv(G.u.dishCol,art==='daylight'?hex('#4B0D1C'):sc.cols[0]);host.append(G.cv);
  surfaces.push({host,...G,born:root.classList.contains('settled')?-1e9:null,slot:withSeal?$('.seal-slot',host.parentElement):null});
}
function drawSurfaces(now){
  pointer.x+=(pointer.tx-pointer.x)*.07;pointer.y+=(pointer.ty-pointer.y)*.07;
  for(const s of surfaces){
    const r=s.host.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;
    const d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);
    if(s.cv.width!==w||s.cv.height!==h){s.cv.width=w;s.cv.height=h;s.gl.viewport(0,0,w,h)}
    if(!busy)s.born??=now;
    const still=reduced.matches,[lx,ly]=lightNow(now),gl=s.gl,u=s.u;
    gl.uniform2f(u.res,w,h);gl.uniform2f(u.light,lx,ly);setMetal(gl,u);gl.uniform1f(u.mode,0);gl.uniform1f(u.flip,root.dir==='rtl'?1:0);
    gl.uniform1f(u.time,still?0:now/1000);gl.uniform1f(u.intro,still?1:s.born==null?0:Math.min(1,(now-s.born)/3000/PACE[pace][1]));
    gl.uniform1f(u.scroll,still?0:Math.max(0,Math.min(1,-r.top/r.height)));
    if(s.slot){const b=s.slot.getBoundingClientRect();gl.uniform3f(u.seal,(b.left-r.left+b.width/2)*d,h-(b.top-r.top+b.height/2)*d,b.width/2*d)}else gl.uniform3f(u.seal,0,0,0);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
}

/* ---------- page building blocks ---------- */
const hero=(title,lead,extra='',short=true)=>`<section class="hero ${short?'short':''}"><div class="surface"></div><div class="hero-in"><h1>${title}</h1>${lead?`<p class="lead">${lead}</p>`:''}${extra}</div></section>`;
const seam=(top,fill)=>`<svg class="seam" data-seam aria-hidden="true" viewBox="0 220 1600 680" preserveAspectRatio="none" style="background:${top}"><path class="s1" d="M0 900C420 900 740 866 1040 690C1280 550 1450 345 1600 220V900Z" fill="#D8C5A2"/><g class="s2"><path d="M0 900C520 900 850 865 1120 735C1350 625 1480 465 1600 360V900Z" style="fill:${fill}"/><path d="M0 900C520 900 850 865 1120 735C1350 625 1480 465 1600 360" fill="none" stroke="#B99652" stroke-width="2" vector-effect="non-scaling-stroke"/></g></svg>`;
const words=t=>t.split(' ').map(w=>`<span>${w}</span>`).join(' ');
/* articles are shown on the supplied research cover */
/* the cards are leaves from the mark: a tapered midrib, fine side veins and the brand's sweep along the lower edge */
const leafArt=`<svg class="leaf-art" viewBox="0 0 440 600" preserveAspectRatio="none" aria-hidden="true"><path class="half" d="M18 582C230 540 392 372 424 16C452 150 452 430 440 600H18Z"/><g class="veins"><path d="M139 541C122 499 97 474 58 460M139 541C149 535 161 519 179 499M224 485C201 430 169 398 118 379M224 485C234 479 246 463 264 443M297 406C272 346 237 311 182 291M297 406C307 400 319 384 337 364M349 316C326 261 294 229 243 210M349 316C359 310 371 294 389 274M390 208C372 166 348 142 310 128M390 208C400 202 412 186 430 166"/></g><path class="rib" d="M18 582C230 540 392 372 424 16C404 376 242 552 18 582Z"/><g class="ribbon"><path class="r1" d="M0 600C190 584 282 546 340 499C384 462 412 440 440 426V600Z"/><path class="r2" d="M0 600C210 584 300 559 362 522C398 499 420 482 440 470V600Z"/><path class="r3" d="M0 600C210 584 300 559 362 522C398 499 420 482 440 470"/><path class="r4" d="M0 600C240 581 332 566 390 541C412 529 428 519 440 512V600Z"/></g></svg>`;
const crest=`<svg class="crest" viewBox="0 0 536.7216 600" aria-hidden="true">${window.THARWA_SYM.map(d=>`<path d="${d}"/>`).join('')}</svg>`;
const cover=(x,n)=>`<a class="cover leafy ${n%2?'light':'dark'}" href="#article-${x[0]}" data-cat="${x[1]}" data-text="${(x[2]+' '+x[3]).toLowerCase()}">${leafArt}<img src="img/${n%2?'s-sig':'s-rev'}.svg" alt=""><span class="cover-in"><span class="lab">${x[1]}</span><h3>${x[2]}</h3></span></a>`;
const artList=a=>`<div class="covers">${a.map(cover).join('')}</div>`;
const evList=a=>`<div class="evs">${a.map((e,i)=>`<a class="leafy ${i%2?'light':''}" href="#event-${e[0]}" data-when="${e[1]}">${leafArt}${crest}<span class="lab">${e[2]}</span><h3>${e[3]}</h3><span class="when">${e[4]||''}</span></a>`).join('')}</div>`;
const field=(id,label,type='text',wide='')=>`<label class="field ${wide}" for="${id}"><span>${label}</span>${type==='area'?`<textarea id="${id}" name="${id}" rows="5" maxlength="3000" dir="auto" required></textarea>`:`<input id="${id}" name="${id}" type="${type}" maxlength="200" dir="${type==='email'?'ltr':'auto'}" required>`}</label>`;
const liveForm=(kind,fields,cta,done,about='')=>`<form class="apply" novalidate data-kind="${kind}" data-done="${done}" data-about="${about}">${fields}<p class="wide privacy">Privacy: your details go to the THARWA team and are used only to reply to you. They are stored in the European Union. To see or delete them, write to us from the Partner with us page.</p><div class="wide row"><button class="btn solid" type="submit">${cta}</button><span class="note" role="status"></span></div></form>`;
const nextLink=id=>{if(id==='admin')return'';const i=PAGES.findIndex(p=>p[0]===id),n=PAGES[(i+1)%(PAGES.length-1)];return `<a class="next" href="#${n[0]}"><span>Next</span><b>${n[1]}</b></a>`};
const footer=()=>`<footer class="foot"><div><img src="img/h-rev.svg" alt="THARWA"><p>A student-led initiative. Built by the youth, for the youth.</p></div><ul>${PAGES.filter(p=>p[0]!=='admin').map(p=>`<li><a class="more" href="#${p[0]}">${p[1]}</a></li>`).join('')}</ul><small>THARWA is an educational community. It is not an investment fund, brokerage or financial adviser, and nothing here is investment advice.</small></footer>`;
const btn=(href,label,kind='',extra='')=>`<a class="btn ${kind}" href="${href}" ${extra}>${label}</a>`;

const whoSec=more=>`<section class="sec who con ivory" data-chapter="about"><h2 class="small-h">Who we are</h2><p class="statement big" data-words>${words(C.who.statement)}</p><p class="engrave reveal">${C.who.tagline}</p>${more?btn('#about','More about THARWA','solid'):''}</section>`;
/* one hand-drawn set, one line weight */
const ICON={
network:'<circle cx="24" cy="15" r="6"/><path d="M13 39c0-8 4.5-13 11-13s11 5 11 13"/><circle cx="9" cy="21" r="4"/><path d="M3 37c0-5 2.5-8 6-8 1.6 0 3 .5 4 1.6"/><circle cx="39" cy="21" r="4"/><path d="M45 37c0-5-2.5-8-6-8-1.6 0-3 .5-4 1.6"/>',
mentor:'<circle cx="17" cy="12" r="6"/><path d="M6 41v-7c0-7 4.5-11.5 11-11.5S28 27 28 34v7"/><circle cx="35" cy="22" r="4.5"/><path d="M28 31c1.8-2 4.2-3 7-3 4.600 0 7.500 3.200 7.500 8v5"/><path class="fill" d="M34 13c0-5 3-8 9-8 0 5.500-3 8-9 8z"/>',
mic:'<rect x="17" y="5" width="14" height="24" rx="7"/><path d="M10 22c0 9 6 14.500 14 14.500S38 31 38 22M24 36.500V43M16 43h16M17 13h5M17 19h5"/>',
chart:'<path d="M7 7v34h35"/><path d="M13 34l9-10 6 5 12-15"/><path d="M33 13h8v8"/>',
sprout:'<path d="M24 41V21M12 42h24"/><path d="M24 30c-10 0-15-5-15-13 10 0 15 5 15 13z"/><path class="fill" d="M24 21c0-10 6-15 16-15 0 10-6 15-16 15z"/>',
reach:'<circle class="fill" cx="24" cy="24" r="4"/><circle cx="24" cy="24" r="11"/><path d="M24 5c10.500 0 19 8.500 19 19M24 43C13.500 43 5 34.500 5 24"/><circle class="fill" cx="38" cy="10" r="2.500"/><circle class="fill" cx="10" cy="38" r="2.500"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${ICON[n]}</svg>`;
const ICONS=['network','mentor','mic','chart'];
/* what each activity contains, short enough to read at a glance */
const gist=w=>{const l=w[2].map(x=>{const m=x.match(/^<b>(.*?)\.<\/b>/);return m?m[1]:x});return l.every(x=>x.length<32)?l.join(root.lang==='ar'?'، ':', '):w[1]};
const wingsSec=()=>`<section class="sec wings-sec con burg" data-chapter="programs"><div class="head"><h2>What we do</h2><p>Four ways in.</p></div>
<div class="spin spot" data-spin><div class="stage">${WINGS.map((w,i)=>`<article class="face" data-i="${i}">${leafArt}${crest}${ic(ICONS[i%4])}<small class="no" data-raw>0${i+1}</small><h3>${w[0]}</h3><div class="more-in"><p>${w[1]}</p><ul>${w[2].map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="peek" aria-hidden="true">${ic(ICONS[i%4])}<small data-raw>0${i+1}</small><b>${w[0]}</b></div></article>`).join('')}</div>
<div class="spin-nav"><button type="button" class="turn prev" data-turn="-1" aria-label="Previous"></button><div class="tiles">${WINGS.map((w,i)=>`<button type="button" data-go="${i}">${ic(ICONS[i%4])}<small data-raw>0${i+1}</small><b>${w[0]}</b><i></i></button>`).join('')}</div><button type="button" class="turn next-t" data-turn="1" aria-label="Next"></button></div></div></section>`;
/* spotlight: the chosen card stands forward, its neighbours wait at each side showing only their name */
function turnTo(spin,n){
  const faces=$$('.face',spin),len=faces.length,at=((n%len)+len)%len,dir=root.dir==='rtl'?-1:1;spin._at=at;
  const w=faces[0].offsetWidth,room=spin.clientWidth,shift=innerWidth>760?Math.max(w*.6,Math.min(w*.93,(room-w*.8)/2)):w*.94;
  faces.forEach((c,i)=>{let o=((i-at)%len+len)%len;if(o>len/2)o-=len;const a=Math.abs(o);
    c.style.transform=`translateX(${a>1?0:o*dir*shift}px) scale(${a?a>1?.66:.8:1})`;
    c.style.opacity=a>1?0:1;
    // how much of a waiting card the front one covers, so its name is centred in what still shows
    const hid=a===1&&innerWidth>760?Math.max(0,w/2-(shift-w*.4))/.8:0,left=o*dir>0;c.style.setProperty('--hl',(left?hid:0)+'px');c.style.setProperty('--hr',(left?0:hid)+'px');c.style.zIndex=10-a;c.classList.toggle('front',!o);c.style.pointerEvents=a>1?'none':'';c.setAttribute('aria-hidden',!!o)});
  $$('[data-go]',spin).forEach((b,i)=>b.setAttribute('aria-pressed',i===at));
}
addEventListener('resize',()=>$$('[data-spin]').forEach(s=>turnTo(s,s._at||0)));
function mountSpin(spin){
  turnTo(spin,0);
  const stage=$('.stage',spin);let x0=null,moved=false;
  const stop=()=>{spin._held=true};
  spin.addEventListener('pointerdown',stop);spin.addEventListener('focusin',stop);
  stage.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
  stage.addEventListener('pointerup',e=>{if(x0==null)return;const d=(e.clientX-x0)*(root.dir==='rtl'?-1:1);x0=null;if(Math.abs(d)>40){moved=true;turnTo(spin,spin._at+(d<0?1:-1))}});
  stage.addEventListener('pointercancel',()=>x0=null);
  spin.addEventListener('click',e=>{const t=e.target.closest('[data-turn]'),g=e.target.closest('[data-go]'),c=e.target.closest('.face');
    if(t)turnTo(spin,spin._at+ +t.dataset.turn);else if(g)turnTo(spin,+g.dataset.go);else if(c&&!moved&&!c.classList.contains('front'))turnTo(spin,+c.dataset.i)});
  spin.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();turnTo(spin,spin._at+k*(root.dir==='rtl'?-1:1))}});
  // turns slowly by itself until the visitor takes over
  const timer=setInterval(()=>{if(!spin.isConnected)return clearInterval(timer);const r=spin.getBoundingClientRect();
    const on=!spin._held&&!reduced.matches&&!spin.matches(':hover')&&r.top<innerHeight*.5&&r.bottom>innerHeight*.5;spin.classList.toggle('auto',on);if(!on){spin._t=0;return}
    if((spin._t=(spin._t||0)+1)>=10){spin._t=0;turnTo(spin,spin._at+1)}},500);
}
const purposeSec=()=>`<section class="sec con ivory purpose" data-chapter="purpose"><h2 class="small-h">Our purpose</h2><div class="mv"><div class="reveal"><h3>Mission</h3><p>${C.purpose.mission}</p></div><div class="reveal"><h3>Vision</h3><p>${C.purpose.vision}</p></div></div></section>`
+`<section class="sec con burg stand"><div class="head"><h2>What we stand on</h2></div><div class="temple"><i class="beam"></i><ol>${VALUES.map((v,i)=>`<li class="reveal" style="--n:${i}"><img src="img/column.webp" alt="" width="360" height="1180"><div><h3>${v[0]}</h3><p>${v[1]}</p></div></li>`).join('')}</ol></div></section>`;
/* the growing tree: the supplied mark, revealed from its roots as the three steps are read */
const TREE=window.THARWA_SYM.flatMap(d=>d.split(/(?=M)/).filter(s=>s.trim()));
const treeSvg=()=>`<svg class="tree" viewBox="0 0 536.7216 600" aria-hidden="true"><defs><radialGradient id="growFade"><stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="grow" maskUnits="userSpaceOnUse" x="0" y="0" width="537" height="600"><circle id="growR" cx="268" cy="590" r="0" fill="url(#growFade)"/></mask></defs><g class="ghost">${TREE.map(d=>`<path d="${d}"/>`).join('')}</g><g mask="url(#grow)"><path class="trunk" d="${TREE[0]}"/></g>${TREE.slice(1).map(d=>`<path class="leaf" d="${d}"/>`).join('')}</svg>`;
/* one podcast with two sides, taken from the What we do copy */
const podSec=()=>{const sides=(C.wings[2]?.items||[]).map(x=>{const n=x.indexOf('|');return n<0?[x,'']:[x.slice(0,n).trim(),x.slice(n+1).trim()]});
  return `<section class="sec con burg pod" data-chapter="programs"><div class="show reveal"><div class="art"><img src="img/s-rev.svg" alt=""><b>The<br>podcast</b></div><div><h2>The podcast</h2><p class="pod-lead">One show, about the people and the market.</p><ul>${sides.map(p=>`<li><h3>${p[0]}</h3><p>${p[1]}</p></li>`).join('')}</ul><span class="soon-tag">First episodes coming soon</span></div></div></section>`};
/* one full-width moment: the name itself */
const nameBand=()=>`<section class="band"><p class="band-word" lang="ar" dir="rtl" data-raw>ثروة</p><p class="band-line">Tharwa means wealth. Ours starts with what you know.</p>${btn('#membership','Become a founding member','brass')}</section>`;
/* the supplied member card, with the applicant's name on it */
const cardArt=`<svg class="mc-art" viewBox="0 0 520 328" preserveAspectRatio="none" aria-hidden="true"><defs>
<linearGradient id="mcGold" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8E6B2C"/><stop offset=".28" stop-color="#F7E7B4"/><stop offset=".5" stop-color="#B28E45"/><stop offset=".74" stop-color="#FFF4CC"/><stop offset="1" stop-color="#9C7A36"/></linearGradient>
<linearGradient id="mcWine" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#33050F"/><stop offset=".45" stop-color="#5C1327"/><stop offset=".66" stop-color="#7E2A41"/><stop offset=".82" stop-color="#4B0D1C"/><stop offset="1" stop-color="#380713"/></linearGradient>
<linearGradient id="mcRose" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#541326"/><stop offset=".55" stop-color="#8A3049"/><stop offset="1" stop-color="#5C1529"/></linearGradient>
<linearGradient id="mcChamp" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#C0A266"/><stop offset=".5" stop-color="#F3E2B4"/><stop offset=".7" stop-color="#C9AC70"/><stop offset="1" stop-color="#E9D6A2"/></linearGradient></defs>
<path fill="url(#mcWine)" d="M0 328C250 318 400 236 520 92V328Z"/><path fill="url(#mcRose)" d="M80 328C300 310 430 254 520 158V328Z"/><path fill="url(#mcChamp)" d="M208 328C366 310 456 280 520 228V328Z"/>
<path fill="none" stroke="url(#mcGold)" stroke-width="2.6" d="M0 328C250 318 400 236 520 92"/><path fill="none" stroke="url(#mcGold)" stroke-width="1.2" d="M208 328C366 310 456 280 520 228"/></svg>`;
const memberCard=()=>`<section class="sec con burg card-sec"><div><h2>Your founding member card</h2><p>Type your name in the form and see it here.</p></div><div class="mcard">${cardArt}<svg class="mc-tree" viewBox="0 0 536.7216 600" aria-hidden="true">${window.THARWA_SYM.map(d=>`<path d="${d}"/>`).join('')}</svg><i class="mc-word" data-raw>THARWA</i><b data-card-name data-raw></b><span>Founding member</span><u aria-hidden="true"></u></div></section>`;
const approachSec=()=>`<section class="grow con beige" data-chapter="approach" data-grow><div class="grow-pin"><div class="grow-copy"><h2>Our approach</h2><p class="grow-note">Three steps, and the tree grows with each one.</p><ol>${PATH.map(p=>`<li><i class="stud"></i><div><h3>${p[0]}</h3><p>${p[1]}</p><small>${p[2]}</small></div></li>`).join('')}</ol></div><div class="grow-art">${treeSvg()}</div></div></section>`;
/* follows the scroll while the section passes by, without ever holding it */
function growTree(sec,still){
  const art=$('.grow-art',sec),r=art.getBoundingClientRect(),vh=innerHeight;
  // fully grown by the time the whole tree is comfortably on screen
  const k=still?1:clamp((vh*.92-r.top)/Math.max(vh*.5,vh*.92-Math.max(84,(vh-r.height)/2)));
  const rad=130+k*590;$('#growR',sec).setAttribute('r',rad);art.style.setProperty('--g',k.toFixed(3));
  $$('.leaf',sec).forEach(l=>{l._d??=(()=>{const b=l.getBBox();return Math.hypot(b.x+b.width/2-268,b.y+b.height/2-590)})();l.classList.toggle('on',l._d<rad*.9)});
  $$('li',sec).forEach((li,n)=>li.classList.toggle('lit',k>=n*.34));
}

const impactSec=()=>`<section class="sec con burg impact" data-chapter="impact"><img class="ghost-tree" src="img/sym-gold.svg" alt=""><div class="head"><h2>Impact</h2><p>${C.impact.intro}</p></div><ul class="arches">${MEASURES.map((m,i)=>`<li class="reveal" style="--n:${i}"><span class="seal"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" pathLength="1"/></svg>${ic(['sprout','chart','reach'][i%3])}</span><h3>${m[0]}</h3><p>${m[1]}</p><small>Measured from day one</small></li>`).join('')}</ul></section>`;
const partnerSec=()=>`<section class="sec con ivory partner" data-chapter="contact"><div class="head"><h2>Partner with us</h2><p>Help the next generation of investors get ready.</p></div><div class="evs ways">${PARTNERS.map((p,i)=>`<a class="leafy ${i%2?'light':''}" href="#contact">${leafArt}${crest}<h3>${p[0]}</h3><p>${p[1]}</p></a>`).join('')}</div><div class="row">${btn('#contact','Start a conversation','solid')}${btn('#membership','Join as a student')}</div></section>`;

const VIEWS={
home:()=>`<section class="hero emblem-hero" data-chapter="home"><div class="surface" data-seal></div><div class="hero-in"><div class="seal-slot" role="img" aria-label="THARWA emblem cast in metal"><img src="img/s-rev.svg" alt=""></div><h1>${C.hero.title}</h1><p class="lead">${C.hero.lead}</p><div class="row">${btn('#about','Discover THARWA','brass')}${btn('#membership','Become a founding member','light')}</div></div></section>`
+whoSec(true)+wingsSec()+podSec()+purposeSec()+approachSec()+impactSec()
+(App.form.showArticles?`<section class="sec con ivory" data-chapter="insights"><div class="head"><h2>Insights</h2><a class="more" href="#insights">Read all research</a></div>${artList(ARTICLES.slice(0,4))}</section>`:'')
+nameBand()
+partnerSec(),

about:()=>hero('Who we are','A student-led initiative, built by the youth, for the youth.')+whoSec(false)
+`<section class="sec con white"><ul class="pillars3"><li class="reveal"><h3>The name</h3><p>THARWA means wealth in Arabic. For us it starts with what you know.</p></li><li class="reveal"><h3>The gap</h3><p>Between studying finance, being curious about investing and being ready to act, there is a distance. We work inside it.</p></li><li class="reveal"><h3>What we are not</h3><p>Not a fund, a brokerage or an adviser. THARWA is where people learn and practise.</p></li></ul><div class="row" style="margin-top:48px">${btn('#purpose','Our purpose','solid')}${btn('#team','Meet the team')}</div></section>`,

programs:()=>hero('What we do','Networking events, mentorship, a podcast and applied investments.')+wingsSec()+podSec(),

purpose:()=>hero('Our purpose','What we are here to do, where we are going and what we hold to.')+purposeSec(),
approach:()=>hero('Our approach','Access, focus and practice.')+approachSec(),
impact:()=>hero('Impact','Measured, then published.')+impactSec(),

insights:()=>hero('THARWA Insights','Research and perspectives, written to be checked.')
+(!App.form.showArticles?`<section class="sec con ivory soon"><img src="img/sym-gold.svg" alt=""><p class="statement">Coming soon.</p><p class="soon-note">Our first research and market perspectives are being written.</p><div class="row">${btn('#membership','Join THARWA','solid')}</div></section>`:`<section class="sec con white"><div class="filters" role="group" aria-label="Filter by category">${['All',...CATS].map((c,i)=>`<button type="button" data-filter="${c}" aria-pressed="${!i}">${c}</button>`).join('')}<label for="q" class="skip">Search insights</label><input class="search" id="q" type="search" placeholder="Search insights"></div>${artList(ARTICLES)}<p class="note" id="none" hidden style="padding:28px 0">No articles match. Clear the search or choose All.</p></section>`),

events:()=>hero('Events','Speaker sessions, panels, visits and workshops.')
+`<section class="sec con ivory"><div class="head"><h2>The first season</h2></div>${evList(EVENTS)}<p class="note" id="noEvents" hidden></p></section>`,

membership:()=>hero('Join as a founding member','THARWA is just beginning. Be there from the first day.')+memberCard()
+`<section class="sec con beige join-sec" id="apply">${App.joinForm()}</section>`
+`<section class="sec con white"><div class="head"><h2>What members get</h2></div><ul class="pillars3"><li class="reveal"><h3>Structured learning</h3><p>A path from foundations to research, at a steady pace.</p></li><li class="reveal"><h3>Practice with feedback</h3><p>Simulations and competitions where your reasoning is examined.</p></li><li class="reveal"><h3>A serious circle</h3><p>Peers and industry conversations that raise your standard.</p></li></ul></section>`,

admin:()=>App.shell(),

team:()=>hero('The team','The people responsible for the standard.')
+(TEAM.every(m=>!m.name||/^(To be announced|يُعلن لاحقًا)$/.test(m.name))
?`<section class="sec con ivory soon"><img src="img/sym-gold.svg" alt=""><p class="statement">To be announced.</p><div class="row">${btn('#membership','Join THARWA','solid')}</div></section>`
:`<section class="sec con ivory"><ul class="team">${TEAM.map(m=>`<li class="reveal"><div class="portrait leafy">${leafArt}<img src="img/sym-gold.svg" alt=""></div><h3>${m.name}</h3><p class="lab">${m.role}</p><p>${m.bio}</p></li>`).join('')}</ul></section>`),

contact:()=>hero('Partner with us','For institutions, industry professionals, mentors and collaborators.')+partnerSec()
+`<section class="sec con white write" id="write"><div class="write-intro"><h2>Write to us</h2><p>Tell us who you are and how you would like to take part. Your message goes straight to the team.</p></div><div class="write-card">${liveForm('contact',field('name','Full name')+field('email','Email','email')+field('org','Organisation')+`<label class="field" for="about"><span>I am writing about</span><select id="about" name="about"><option>Institutional partnership</option><option>Speaking at a session</option><option>Mentorship</option><option>Membership</option><option>Something else</option></select></label>`+field('message','Message','area','wide'),'Send message','Thank you. Your message reached the team.')}</div></section>`
};
function detail(kind,id){
  if(kind==='article'){if(!App.form.showArticles)return{section:'insights',title:'Insights',html:VIEWS.insights()};const a=ARTICLES.find(x=>x[0]===id);if(!a)return null;return{section:'insights',title:a[2],html:hero(a[2],a[1])+`<article class="sec con ivory"><div class="article"><p class="standfirst">${a[3]}</p>${String(a[4]||'').split(/\n\s*\n/).map(p=>`<p>${p}</p>`).join('')}<p class="note">Educational content only, not investment advice.</p><p><a class="more" href="#insights">Back to Insights</a></p></div></article>`}}
  if(kind==='event'){const e=EVENTS.find(x=>x[0]===id);if(!e)return null;return{section:'events',title:e[3],html:hero(e[3],'Date and venue to be confirmed.')+`<section class="sec con ivory">${e[1]==='Past'?'<p class="statement">This session has taken place.</p><p style="margin-top:24px"><a class="more" href="#events">See upcoming events</a></p>':'<h2 style="margin-bottom:36px">Register interest</h2>'+liveForm('event',field('name','Full name')+field('email','Email','email'),'Register interest','Noted. The team will send you the date and venue.',e[3])}</section>`}}
  return null;
}

/* ---------- render, scroll scenes ---------- */
let current='', io=null;
function parse(){const h=location.hash.slice(1)||'home';if(VIEWS[h])return{id:h,section:h,title:PAGES.find(p=>p[0]===h)[1],html:VIEWS[h]()};const m=h.match(/^(article|event)-(.+)$/);const d=m&&detail(m[1],m[2]);if(d)return{id:h,...d};return{id:'home',section:'home',title:'Home',html:VIEWS.home()}}
function render(keep){
  useContent();
  const v=parse(),y=scrollY;current=v.id;
  surfaces=[];
  main.innerHTML=v.html+nextLink(v.section)+(v.id==='admin'?'':footer());
  root.dataset.page=v.section;
  if(v.id==='admin')App.mountAdmin($('.admin',main));
  // don't say the page title twice
  window.THARWA_LANG.refresh();const title=$('h1',main)?.textContent;$$('.sec h2,.grow h2',main).forEach(h=>{if(h.textContent===title){h.classList.add('sr');h.closest('.head')?.classList.add('solo')}});
  $$('.nav a').forEach(a=>a.getAttribute('href')==='#'+v.section?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  scrollTo(0,keep?y:0);
  $$('.surface',main).forEach(mountSurface);
  io?.disconnect();
  if(!reduced.matches&&'IntersectionObserver'in window){
    io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
    $$('.reveal',main).forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('wait');io.observe(el)}});
  }
  if(v.id==='events')whenFilter('Upcoming');
  $$('[data-spin]',main).forEach(mountSpin);
  glided=null;glideTo(null);onScroll();
}
const clamp=v=>Math.max(0,Math.min(1,v));
let lastY=0;
function onScroll(){
  const max=root.scrollHeight-innerHeight,p=max>0?clamp(scrollY/max):0;
  $('#progress').style.transform=`scaleX(${p})`;
  const vh=innerHeight,still=reduced.matches;
  const w=$('[data-walk]',main);if(w){const r=w.getBoundingClientRect(),k=clamp((vh*.95-r.top)/(vh*.7));$$('.step',w).forEach((s,i)=>{const q=clamp(k*5.6-i);s.style.setProperty('--p',still||innerWidth<=980?1:(1-Math.pow(1-q,3)).toFixed(3))})}
  $$('[data-words]',main).forEach(el=>{const r=el.getBoundingClientRect(),s=$$('span',el),n=Math.round(clamp((vh*.92-r.top)/(vh*.5))*s.length);s.forEach((x,i)=>x.classList.toggle('on',still||i<n))});
  const gr=$('[data-grow]',main);if(gr)growTree(gr,still);
  const bar=$('#bar');bar.classList.toggle('tight',scrollY>40);
  if(navStyle==='open'){const d=scrollY-lastY;if(scrollY<240||d<-6)bar.classList.remove('away');else if(d>6)bar.classList.add('away')}else bar.classList.remove('away');lastY=scrollY;
  let chap=null;if(current==='home'){$$('[data-chapter]',main).forEach(s=>{if(s.getBoundingClientRect().top<vh*.45)chap=s.dataset.chapter});const w2=$('.walk',main);if(w2&&w2.getBoundingClientRect().top<vh*.45&&chap==='purpose')chap='purpose';glideTo(chap&&$(`.nav a[href="#${chap}"]`))}
}
const index=$('#index');
index.innerHTML=$$('.nav a').map(a=>`<a href="${a.getAttribute('href')}"><span>${a.textContent}</span><i></i></a>`).join('');
let glided;
function glideTo(a){a??=$('.nav a[aria-current]');const g=$('#glide');if(a===glided&&a)return;glided=a;$$('.nav a').forEach(x=>x.classList.toggle('here',x===a));$$('a',index).forEach(x=>x.classList.toggle('here',!!a&&x.getAttribute('href')===a.getAttribute('href')));if(!a||!a.offsetWidth){g.style.opacity=0;return}g.style.opacity=1;g.style.width=a.offsetWidth+'px';g.style.transform=`translateX(${a.offsetLeft}px)`;g.style.left='0'}
$$('.nav a').forEach(a=>{a.addEventListener('pointerenter',()=>glideTo(a));a.addEventListener('focus',()=>glideTo(a))});
$('.nav').addEventListener('pointerleave',()=>{glided=null;glideTo(null);onScroll()});

/* ---------- page transitions ---------- */
const curtain=$('#curtain');let curtainGL=null,busy=false,pending=false;
function getCurtain(){if(curtainGL&&!curtainGL.gl.isContextLost())return curtainGL;curtainGL=makeGL(curtain,{premultipliedAlpha:true,antialias:false});return curtainGL}
const curtainCols=()=>art==='daylight'?['#4B0D1C','#E9DDCD','#F7F2E8','#D8C5A2']:art==='terraces'?['#2B0710','#3A0A16','#4B0D1C','#652234']:['#2B0710','#4B0D1C','#5A1424','#D8C5A2'];
function paint(cover,press,out){
  const G=curtainGL,gl=G.gl,u=G.u,w=curtain.width,h=curtain.height,now=performance.now(),[lx,ly]=lightNow(now);
  gl.viewport(0,0,w,h);gl.uniform2f(u.res,w,h);gl.uniform2f(u.light,lx,ly);gl.uniform1f(u.time,now/1000);setMetal(gl,u);
  gl.uniform1f(u.mode,TRS[tr][2]);gl.uniform1f(u.cover,cover);gl.uniform1f(u.press,press);gl.uniform1f(u.dirOut,out);gl.uniform1f(u.intro,1);
  gl.uniform3f(u.seal,w/2,h/2,Math.min(w,h)*.22);gl.drawArrays(gl.TRIANGLES,0,3);
}
const ease=t=>t*t*t*(t*(t*6-15)+10);
// the clock never jumps more than one frame, so a busy moment slows the motion instead of skipping it
function run(ms,fn){return new Promise(res=>{let last=null,el=0,done=false;const end=()=>{if(!done){done=true;clearTimeout(guard);res()}};
  const step=now=>{if(done)return;el+=last==null?0:Math.min(34,now-last);last=now;const t=clamp(el/ms);fn(t);t<1?requestAnimationFrame(step):end()};
  const guard=setTimeout(()=>{fn(1);end()},ms*4+1500);requestAnimationFrame(step)})}
const frames=n=>new Promise(res=>{const f=()=>n--?requestAnimationFrame(f):res();f();setTimeout(res,600)});
function prepCurtain(){
  const G=getCurtain();if(!G)return null;
  const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);
  if(curtain.width!==w||curtain.height!==h){curtain.width=w;curtain.height=h}
  G.setScene({curves:[],cols:curtainCols().map(hex),gold:-1});G.gl.uniform3fv(G.u.dishCol,hex(curtainCols()[0]));return G;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// the signature: one fine gold line draws along the sweep of the mark, led by a single leaf
let trace=0;
function sweepLine(ms){
  const svg=$('#sweep'),line=$('#sweepLine'),leaf=$('#sweepLeaf'),w=innerWidth,h=innerHeight,id=++trace;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);const X=v=>root.dir==='rtl'?w-v:v;line.setAttribute('d',`M${X(-20)} ${h*.84}C${X(w*.4)} ${h*.84} ${X(w*.72)} ${h*.64} ${X(w+20)} ${h*.24}`);
  const L=line.getTotalLength(),tail=L*.42;line.style.strokeDasharray=`${tail} ${L+tail}`;svg.style.display='block';
  let t0=null;
  const step=now=>{if(id!==trace)return;t0??=now;const t=Math.min(1,(now-t0)/ms),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,head=e*(L+tail);
    line.style.strokeDashoffset=tail-head;
    const a=line.getPointAtLength(Math.min(L,head)),b=line.getPointAtLength(Math.min(L,head+2)),p=line.getPointAtLength(Math.max(0,Math.min(L,head)-2));
    leaf.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-p.y,b.x-p.x)*180/Math.PI})`);leaf.style.opacity=head<L?1:0;
    svg.style.opacity=Math.min(1,Math.sin(Math.PI*t)*1.8);
    t<1?requestAnimationFrame(step):svg.style.display='none'};
  requestAnimationFrame(step);
}
async function fade(){
  const m=PACE[pace][1],covered=!menu.hidden;
  busy=true;root.style.setProperty('--fade',m);sweepLine(1100*m);
  // fade through the colour the next page opens on, never through a pale flash
  document.body.style.background=parse().id==='admin'?'var(--ivory)':'var(--hero-bg)';
  if(!covered){main.classList.add('leaving');await wait(220*m)}
  root.classList.add('settled');render();await frames(2);
  if(covered){menu.classList.add('closing');await wait(320*m);closeMenu();menu.classList.remove('closing')}
  main.classList.remove('leaving');await wait(420*m);document.body.style.background='';
  main.focus({preventScroll:true});busy=false;
  if(pending){pending=false;go()}
}
async function go(force){
  if(busy){pending=true;return}
  if(!force&&parse().id===current){closeMenu();return}
  if(tr==='soft'&&!reduced.matches)return fade();
  closeMenu();root.classList.add('settled');
  const G=!reduced.matches&&prepCurtain();
  if(!G){render();main.focus({preventScroll:true});return}
  busy=true;await G.ready;
  const m=PACE[pace][1],seal=tr==='seal';
  paint(0,0,0);curtain.style.display='block';await frames(1);
  if(seal){
    await run(820*m,t=>paint(ease(t),ease(clamp((t-.62)/.38))*.6,0));
    render();
    await run(380*m,t=>paint(1,.6+.4*ease(t),0));
    await frames(2);
    await run(1000*m,t=>paint(1-ease(t),1-ease(clamp(t/.42)),1));
  }else{
    await run(950*m,t=>paint(t,ease(clamp((t-.66)/.34)),0));
    render();await frames(2);
    await run(1050*m,t=>paint(t,1-ease(clamp(t/.36)),1));
  }
  main.focus({preventScroll:true});curtain.style.display='none';busy=false;
  if(pending){pending=false;go()}
}
addEventListener('hashchange',()=>go());

/* ---------- menu, filters, forms, studio ---------- */
const menu=$('#menu'),burger=$('#burger');
function closeMenu(){menu.hidden=true;burger.setAttribute('aria-expanded','false')}
menu.innerHTML=PAGES.filter(p=>p[0]!=='admin').map((p,i)=>`<a href="#${p[0]}" style="animation-delay:${i*45}ms">${p[1]}</a>`).join('');
burger.onclick=()=>{const open=menu.hidden;menu.hidden=!open;burger.setAttribute('aria-expanded',open)};
menu.onclick=e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href')==='#'+current)closeMenu()};
let cat='All';
function filterArticles(){const q=($('#q')?.value||'').trim().toLowerCase();let n=0;$$('[data-cat]',main).forEach(a=>{const ok=(cat==='All'||a.dataset.cat===cat)&&a.dataset.text.includes(q);a.style.display=ok?'':'none';n+=ok});$('#none').hidden=!!n}
function whenFilter(v){let n=0;$$('[data-when]',main).forEach(a=>{const ok=a.dataset.when===v;a.style.display=ok?'':'none';n+=ok});const e=$('#noEvents');if(e){e.hidden=!!n;e.textContent=v==='Past'?'No past events yet.':'No upcoming events yet. Check back soon.'}}
main.addEventListener('click',e=>{
  const f=e.target.closest('[data-filter]'),w=e.target.closest('[data-when-filter]'),s=e.target.closest('[data-scroll]');
  if(f){cat=f.dataset.filter;$$('[data-filter]',main).forEach(b=>b.setAttribute('aria-pressed',b===f));filterArticles()}
  if(w){$$('[data-when-filter]',main).forEach(b=>b.setAttribute('aria-pressed',b===w));whenFilter(w.dataset.whenFilter);onScroll()}
  if(s){e.preventDefault();document.getElementById(s.dataset.scroll)?.scrollIntoView({behavior:reduced.matches?'auto':'smooth'})}
});
addEventListener('pointermove',e=>{const b=e.target.closest?.('.btn,.wing,.offers a');if(!b)return;const r=b.getBoundingClientRect();b.style.setProperty('--mx',(e.clientX-r.left)+'px');b.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
main.addEventListener('input',e=>{if(e.target.id==='q')filterArticles();
  if(e.target.id==='f-name'){const n=$('[data-card-name]',main);if(n){const v=e.target.value.trim().slice(0,32);n.textContent=v;n.style.fontSize=v.length>22?(165/v.length).toFixed(2)+'cqw':''}}});
main.addEventListener('submit',async e=>{
  const f=e.target;if(!f.dataset.kind)return;e.preventDefault();
  const st=$('[role=status]',f),b=$('[type=submit]',f),v=Object.fromEntries(new FormData(f));
  if([...f.elements].some(x=>x.required&&!x.value.trim())||!f.checkValidity()){st.textContent='Please fill in every field with a valid email.';return}
  b.disabled=true;st.textContent='Sending…';
  try{const live=await App.sendMessage({...v,kind:f.dataset.kind,about:v.about||f.dataset.about});st.textContent=live?f.dataset.done:'Saved in this browser only (preview mode).';f.reset()}
  catch{st.textContent='It could not be sent. Please sign in and try again.'}
  b.disabled=false;
});
main.addEventListener('reset',e=>$$('.bad',e.target).forEach(x=>x.classList.remove('bad')));
$('[data-skip]').onclick=e=>{e.preventDefault();main.focus()};
addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();studio.hidden=true;sb.setAttribute('aria-expanded','false')}});

const studio=$('#studio'),sb=$('#studioBtn');
window.TharwaStudio=()=>toggle(true);
/* language */
const langBtn=$('#langBtn');
langBtn.hidden=!window.THARWA_LANG.arabic;
const labelLang=()=>{const ar=root.lang==='ar';langBtn.textContent=ar?'EN':'ع';langBtn.lang=ar?'en':'ar';langBtn.setAttribute('aria-label',ar?'Switch to English':'التبديل إلى العربية')};
langBtn.onclick=async()=>{if(busy)return;busy=true;closeMenu();main.classList.add('leaving');await wait(reduced.matches?0:220);window.THARWA_LANG.apply(root.lang==='ar'?'en':'ar');labelLang();root.classList.add('settled');render(true);await frames(2);main.classList.remove('leaving');busy=false};
labelLang();
const toggle=o=>{studio.hidden=!o;sb.setAttribute('aria-expanded',o)};
sb.onclick=()=>toggle(studio.hidden);$('#studioClose').onclick=()=>{toggle(false);sb.focus()};
function options(box,name,obj,val,on){Object.entries(obj).forEach(([k,v])=>{const l=document.createElement('label');l.innerHTML=`<input type="radio" name="${name}" id="${name}-${k}" value="${k}" ${k===val?'checked':''}><span>${v[0]}${typeof v[1]==='string'?`<small>${v[1]}</small>`:''}</span>`;$('input',l).onchange=()=>on(k);box.append(l)})}
async function replay(){if(busy)return;if(innerWidth<700)toggle(false);await go(true)}
options($('#navSet'),'navstyle',NAVS,navStyle,k=>{navStyle=k;store.set('nav',k);root.dataset.nav=k;glided=null;scrollTo(0,0);glideTo(null);onScroll();if(innerWidth<700)toggle(false)});
options($('#artSet'),'art',ARTS,art,k=>{art=k;store.set('art',k);root.dataset.art=k;replay()});
options($('#mtSet'),'metal',METALS,metalName,k=>{metalName=k;store.set('metal',k);if(current!=='home'){location.hash='home'}else{surfaces.forEach(s=>s.born=null);scrollTo(0,0);if(innerWidth<700)toggle(false)}});
options($('#trSet'),'tr',TRS,tr,k=>{tr=k;store.set('tr2',k);replay()});
options($('#spSet'),'pace',PACE,pace,k=>{pace=k;store.set('pace',k)});
$('#replay').onclick=replay;

addEventListener('scroll',onScroll,{passive:true});
let rw=innerWidth;addEventListener('resize',()=>{glided=null;onScroll();glideTo(null);if((rw<700)!==(innerWidth<700)){rw=innerWidth;render(true)}else rw=innerWidth});
render();
App.onChange(()=>{const typing=$('form.join',main)&&[...$$('form.join input,form.join textarea',main)].some(i=>i.type==='checkbox'||i.type==='radio'?i.checked:i.value);if(current!=='admin'&&!typing&&!busy)render(true)});
setTimeout(()=>{const G=!reduced.matches&&prepCurtain();G&&G.ready.then(()=>paint(0,0,0))},900);
document.fonts?.ready.then(()=>{glided=null;onScroll();glideTo(null)});
(function loop(now){drawSurfaces(now||0);requestAnimationFrame(loop)})();
})();
/* the member card tilts a little toward the pointer and the light moves with it */
document.addEventListener('pointermove',e=>{const c=e.target.closest?.('.mcard');if(!c||reduced.matches)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  c.style.setProperty('--ry',(x*9).toFixed(2)+'deg');c.style.setProperty('--rx',(-y*9).toFixed(2)+'deg');c.style.setProperty('--shine',(50-x*110).toFixed(0)+'%')});
document.addEventListener('pointerout',e=>{const c=e.target.closest?.('.mcard');if(c&&!c.contains(e.relatedTarget))['--rx','--ry','--shine'].forEach(k=>c.style.removeProperty(k))});
