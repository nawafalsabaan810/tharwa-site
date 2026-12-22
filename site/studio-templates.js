/* Starting points for the studio. Each make() returns a fresh, fully editable design. */
(()=>{
const BURG='#4B0D1C',DEEP='#2B0710',GOLD='#B99652',LGOLD='#D9BD7C',IVORY='#F7F2E8',BEIGE='#E9DDCD';
const design=(name,w,h,pt,pages)=>({name,w,h,pt,pages,media:{},updated:new Date().toISOString()});
const page=(dark,els,img)=>({bg:dark?BURG:IVORY,bgImage:img===undefined?null:img,els});
const t=(x,y,w,size,text,o={})=>({t:'text',x,y,w,h:0,size,text,font:'serif',color:IVORY,align:'left',lh:1.2,...o});
const body=(x,y,w,size,text,o={})=>t(x,y,w,size,text,{font:'body',lh:1.45,...o});
const img=(src,x,y,w,h,o={})=>({t:'image',src:'img/'+src,x,y,w,h,fit:'contain',...o});
const line=(x,y,w,o={})=>({t:'line',x,y,w,h:10,stroke:GOLD,sw:2,...o});
const box=(x,y,w,h,o={})=>({t:'rect',x,y,w,h,fill:'none',...o});
const leaf=(x,y,w,h,o={})=>({t:'leaf',x,y,w,h,fill:'none',stroke:GOLD,sw:2,rad:.3,...o});
const sweep=(x,y,w,h,scheme)=>({t:'sweep',x,y,w,h,scheme});
const logoH=(x,y,w,dark)=>img(dark?'h-rev.svg':'h-sig.svg',x,y,w,w*.2815);
const logoS=(x,y,w,dark)=>img(dark?'s-rev.svg':'s-sig.svg',x,y,w,w*1.231);
const tree=(x,y,w,o)=>img('sym-gold.svg',x,y,w,w*1.118,o);
const ink=d=>d?IVORY:DEEP,soft=d=>d?BEIGE:'#5A2A34';

/* ---------- posters and print ---------- */
const poster=dark=>()=>design('Event poster',1240,1754,.48,[page(dark,[
  sweep(0,1254,1240,500,dark?'dark':'light'),logoH(100,100,340,dark),
  t(100,330,900,34,'Speaker session',{italic:true,color:dark?LGOLD:GOLD}),
  t(100,395,1040,150,'The first\nspeaker session',{weight:600,color:ink(dark),lh:1}),
  body(100,750,760,38,'An evening with people who do the work. Bring your questions.',{color:soft(dark)}),
  line(100,900,520),
  body(100,930,700,34,'Date to be announced\nTime to be announced\nPrince Sultan University',{color:ink(dark),lh:1.7}),
  t(100,1180,600,30,'tharwahub.com',{color:dark?LGOLD:GOLD,weight:600,ls:3})])]);
const eventBrief=()=>design('Event brief',1240,1754,.48,[page(false,[
  logoH(100,96,300,false),t(740,112,400,30,'Event brief',{italic:true,color:GOLD,align:'right'}),line(100,215,1040),
  t(100,270,1040,84,'Event name',{weight:600,color:BURG}),
  ...['Purpose|What this event should achieve, in one or two sentences.','Audience|Who it is for and how many we expect.','Format|Speaker session, panel, visit or workshop, and how long.','Speakers and guests|Names, roles and who confirms them.','Plan|Timeline from announcement to follow-up.','Budget and needs|Room, hospitality, equipment and costs.','How we measure it|Attendance, questions asked, feedback and who comes back.'].flatMap((s,i)=>{const [h,x]=s.split('|'),y=450+i*165;return[t(100,y,330,38,h,{color:BURG,weight:600}),body(460,y+6,680,28,x,{color:DEEP}),line(100,y+128,1040,{sw:1})]}),
  sweep(0,1604,1240,150,'light')])]);
const letterhead=()=>design('Letterhead',1240,1754,.48,[page(false,[
  logoH(100,96,320,false),body(760,118,380,23,'tharwahub.com\nRiyadh, Saudi Arabia',{color:DEEP,align:'right'}),line(100,240,1040),
  body(100,310,500,28,'Date',{color:DEEP}),body(100,390,800,28,'Dear [name],',{color:DEEP}),
  body(100,460,1040,28,'Write your letter here.\n\nTHARWA is a student-led initiative that transforms interest in investments into knowledge and the readiness to put it into practice.\n\nWith thanks,',{color:DEEP,lh:1.7}),
  body(100,960,600,28,'Name\nRole, THARWA',{color:DEEP}),sweep(0,1494,1240,260,'light')])]);

/* ---------- certificates, cards and badges ---------- */
const certificate=(title,line2,dark)=>()=>design(title,1754,1240,.48,[page(dark,[
  box(44,44,1666,1152,{sw:3,stroke:GOLD}),box(62,62,1630,1116,{sw:1,stroke:GOLD}),
  sweep(62,958,1630,220,dark?'dark':'light'),tree(807,110,140),
  t(177,295,1400,30,'THARWA',{align:'center',color:dark?LGOLD:GOLD,ls:16}),
  t(177,360,1400,82,title,{align:'center',weight:600,color:ink(dark)}),
  body(177,490,1400,30,'This certificate is presented to',{align:'center',color:soft(dark),italic:true}),
  t(177,550,1400,96,'Full Name',{align:'center',color:dark?LGOLD:BURG,italic:true}),line(577,690,600),
  body(327,725,1100,32,line2,{align:'center',color:soft(dark)}),
  body(230,880,420,26,'Signature\nFounder',{align:'center',color:ink(dark)}),line(260,862,360,{sw:1}),
  body(1104,880,420,26,'Date',{align:'center',color:ink(dark)}),line(1134,862,360,{sw:1})])]);
const businessCard=()=>design('Business card',1050,600,.24,[
  page(true,[logoS(410,90,230,true),t(125,420,800,28,'Built by the youth, for the youth.',{align:'center',italic:true,color:LGOLD}),sweep(0,470,1050,130,'dark')]),
  page(false,[t(80,90,700,56,'Full Name',{weight:600,color:BURG}),body(80,170,600,28,'Role, THARWA',{italic:true,color:GOLD}),line(80,245,240),body(80,285,700,28,'+966 00 000 0000\nname@example.com\ntharwahub.com',{color:DEEP,lh:1.6}),tree(860,80,110),sweep(0,470,1050,130,'light')])]);
const memberCard=()=>design('Member card',1050,660,.24,[page(true,[
  leaf(30,30,990,600,{sw:3}),logoH(90,100,330,true),tree(820,90,130),
  t(90,330,800,70,'Member Name',{weight:600}),body(90,425,500,30,'Founding member',{italic:true,color:LGOLD}),
  body(90,520,500,26,'Member no. 001',{color:BEIGE}),sweep(420,465,600,162,'dark')])]);
const badge=()=>design('Event name badge',900,1200,.24,[page(false,[
  box(0,0,900,330,{fill:BURG}),logoS(345,45,200,true),
  t(60,430,780,110,'Full Name',{align:'center',weight:600,color:BURG,lh:1.05}),body(60,720,780,40,'Role or university',{align:'center',color:DEEP}),
  leaf(225,830,450,110,{fill:BURG,sw:2,rad:.45}),t(225,855,450,46,'Guest',{align:'center'}),sweep(0,960,900,240,'light')])]);

/* ---------- social ---------- */
const announce=()=>design('Announcement post',1080,1080,.5,[page(true,[
  sweep(0,700,1080,380,'dark'),logoH(80,80,300,true),
  t(80,290,900,34,'Announcing',{italic:true,color:LGOLD}),t(80,345,920,110,'Founding\nmembership\nis open',{weight:600,lh:1.02}),
  body(80,740,480,30,'Join at tharwahub.com',{color:IVORY})])]);
const speaker=()=>design('Speaker post',1080,1350,.5,[page(false,[
  logoH(80,70,280,false),img('burgundy.jpg',300,250,480,640,{fit:'cover',mask:'leaf',rad:.3}),leaf(280,230,520,680),tree(450,450,180),t(300,700,480,30,'Add the speaker’s photo here',{align:'center',italic:true,color:LGOLD}),
  t(80,940,920,30,'Speaker session',{align:'center',italic:true,color:GOLD}),t(80,990,920,80,'Speaker Name',{align:'center',weight:600,color:BURG}),
  body(80,1100,920,32,'Role, organisation\nDate to be announced',{align:'center',color:DEEP}),sweep(0,1170,1080,180,'light')])]);
const quote=()=>design('Quote post',1080,1080,.5,[page(true,[
  leaf(70,70,940,940,{rad:.34}),tree(478,150,124),
  t(150,370,780,74,'“Understand before you act.”',{align:'center',italic:true,lh:1.15}),
  body(150,720,780,30,'Knowledge first',{align:'center',color:LGOLD,caps:true,ls:6}),logoH(400,860,280,true)])]);
const story=()=>design('Story',1080,1920,.5,[page(true,[
  logoS(390,190,300,true),t(90,700,900,40,'This week',{align:'center',italic:true,color:LGOLD}),
  t(90,780,900,130,'The first\nworkshop',{align:'center',weight:600,lh:1.02}),line(390,1120,300),
  body(140,1160,800,40,'Date to be announced\ntharwahub.com',{align:'center'}),sweep(0,1420,1080,500,'dark')])]);
const banner=()=>design('LinkedIn banner',1584,396,.5,[page(true,[
  logoH(100,120,420,true),t(620,160,700,42,'Built by the youth, for the youth.',{italic:true,color:LGOLD}),sweep(700,216,884,180,'dark')])]);

/* ---------- presentation ---------- */
const slide=(dark,title,els)=>page(dark,[t(130,110,1500,84,title,{weight:600,color:ink(dark)}),line(130,240,200,{sw:4}),...els,tree(1740,920,80)]);
const deck=()=>design('Presentation',1920,1080,.5,[
  page(true,[sweep(0,620,1920,460,'dark'),logoH(130,130,460,true),t(130,400,1300,130,'Presentation title',{weight:600}),body(130,580,900,40,'Presenter name, date',{color:LGOLD,italic:true})]),
  slide(false,'Agenda',['Who we are','What we do','Our approach','What comes next'].flatMap((s,i)=>[t(130,340+i*150,90,60,'0'+(i+1),{color:GOLD}),t(260,342+i*150,900,56,s,{color:DEEP}),line(130,450+i*150,1100,{sw:1})])),
  page(true,[t(130,430,1660,130,'Section title',{align:'center',weight:600}),line(860,620,200,{sw:4}),sweep(0,780,1920,300,'dark')]),
  slide(false,'One idea per slide',[body(130,320,960,40,'Say the point in a sentence, then support it.\n\n• First supporting point\n• Second supporting point\n• Third supporting point',{color:DEEP}),img('burgundy.jpg',1300,300,460,640,{fit:'cover',mask:'leaf'}),tree(1440,500,180)]),
  slide(true,'Two columns',[...[0,1].flatMap(i=>[leaf(130+i*840,320,780,560,{rad:.24,sw:4}),t(220+i*840,400,600,52,i?'Then':'First',{color:LGOLD}),body(220+i*840,500,600,34,'Explain this side in two or three short lines.',{color:IVORY})])]),
  slide(false,'Three things',[...[['Knowledge','i-knowledge-burgundy.svg'],['Research','i-research-burgundy.svg'],['Community','i-community-burgundy.svg']].flatMap(([h,f],i)=>[leaf(130+i*570,330,520,560,{fill:'#FFFFFF',sw:2}),img(f,310+i*570,420,160,160),t(160+i*570,620,460,52,h,{align:'center',color:BURG}),body(190+i*570,710,400,30,'One line about it.',{align:'center',color:DEEP})])]),
  slide(false,'A number that matters',[t(130,330,1000,300,'00%',{color:BURG,weight:600,lh:1}),body(130,680,900,40,'What the number measures and where it comes from.',{color:DEEP})]),
  page(true,[sweep(0,620,1920,460,'dark'),logoS(810,120,300,true),t(130,520,1660,100,'Thank you',{align:'center',weight:600}),body(130,660,1660,38,'tharwahub.com',{align:'center',color:LGOLD})])]);

/* ---------- the THARWA brief, written from what the website says today ---------- */
function brief(lang){return()=>{
  const C=window.THARWA_STUDIO_CONTENT()[lang],ar=lang==='ar',L=(en,a)=>ar?a:en;
  const al=ar?'right':'left',W=1040,X=100;
  let K=1; // text scale, lowered until a page fits above the curve
  const tx=(y,size,text,o={})=>t(X,y,W,Math.round(size*K),text,{align:al,color:DEEP,...o}),bd=(y,size,text,o={})=>body(X,y,W,Math.round(size*K),text,{align:al,color:DEEP,...o});
  const height=e=>window.TharwaStudioApp.textHeight(e);
  /* stacks blocks down the page using their real height */
  const flow=(els,y,blocks)=>{for(const [e,gap] of blocks){e.y=y;els.push(e);y+=height(e)+gap*K}return y};
  const head=(title)=>[logoH(ar?X:840,70,300,false),t(ar?590:X,90,550,30,title,{italic:!ar,color:GOLD,align:al}),line(X,200,W)];
  const list=(title,items,els,y)=>{y=flow(els,y,[[tx(0,60,title,{color:BURG,weight:600}),28]]);
    for(const [h,x] of items)y=flow(els,y,[[tx(0,38,h,{color:BURG,weight:600}),2],[bd(0,29,x),28]]);return y+24*K};
  /* lay a page out at the largest comfortable size that still fits */
  const fit=(title,build)=>{let els,y;for(K=1.2;K>.6;K-=.04){els=head(title);y=build(els);if(y<1600)break}return els};
  const sheet=els=>page(false,[...els,sweep(0,1634,1240,120,'light')]);
  const cover=page(true,[sweep(0,1150,1240,604,'dark'),logoS(440,170,360,true),
    t(120,700,1000,104,L('THARWA in brief','ثروة باختصار'),{align:'center',weight:600}),
    body(170,900,900,38,C.who.statement,{align:'center',color:BEIGE}),body(170,1110,900,34,C.who.tagline,{align:'center',color:LGOLD,italic:!ar})]);
  const a=fit(L('Who we are','من نحن'),els=>{
    const y=flow(els,260,[[tx(0,56,C.who.statement,{lh:1.3}),50],[tx(0,46,L('Mission','رسالتنا'),{color:GOLD}),8],[bd(0,32,C.purpose.mission),36],[tx(0,46,L('Vision','رؤيتنا'),{color:GOLD}),8],[bd(0,32,C.purpose.vision),50]]);
    return list(L('What we stand on','ما نقوم عليه'),C.values.map(v=>[v.title,v.text]),els,y)});
  const b=fit(L('What we do','ماذا نقدّم'),els=>list(L('Four ways in','أربعة مسارات'),C.wings.map(w=>[w.title,w.summary+'\n'+w.items.map(i=>i.split('|').map(x=>x.trim()).join(': ')).join('\n')]),els,260));
  const c=fit(L('Approach and impact','المنهج والأثر'),els=>{
    let y=list(L('Our approach','منهجنا'),C.approach.map(v=>[v.title,v.text]),els,260);
    y=flow(els,y,[[tx(0,60,L('What we will measure','ما سنقيسه'),{color:BURG,weight:600}),12],[bd(0,29,C.impact.intro),24]]);
    for(const m of C.impact.measures)y=flow(els,y,[[tx(0,36,m.title,{color:BURG,weight:600}),2],[bd(0,28,m.text),18]]);return y});
  const d=fit(L('Partner with us','كن شريكًا'),els=>list(L('How you can take part','كيف تشارك'),C.partners.map(v=>[v.title,v.text]),els,260));
  d.push(leaf(100,1210,1040,330,{fill:BURG,rad:.3}),t(160,1290,920,56,L('Start the conversation','ابدأ الحديث معنا'),{align:'center',weight:600}),body(160,1400,920,34,'tharwahub.com',{align:'center',color:LGOLD}));
  return design(L('THARWA brief','ملف ثروة التعريفي'),1240,1754,.48,[cover,sheet(a),sheet(b),sheet(c),sheet(d)]);
}}

/* the same brief as slides, written from the website's words. Every slide has its own composition. */
function briefDeck(lang){return()=>{
  const C=window.THARWA_STUDIO_CONTENT()[lang],ar=lang==='ar',L=(en,a)=>ar?a:en,al=ar?'right':'left';
  const height=e=>window.TharwaStudioApp.textHeight(e);
  const W=1920,X=(x,w)=>ar?W-x-w:x; // Arabic mirrors every position
  const tx=(x,y,w,size,text,o={})=>t(X(x,w),y,w,size,text,{align:al,color:DEEP,...o}),bd=(x,y,w,size,text,o={})=>body(X(x,w),y,w,size,text,{align:al,color:DEEP,...o});
  const mid=(x,y,w,size,text,o={})=>t(X(x,w),y,w,size,text,{align:'center',color:DEEP,...o}),midb=(x,y,w,size,text,o={})=>body(X(x,w),y,w,size,text,{align:'center',color:DEEP,...o});
  const rect=(x,y,w,h,fill,o={})=>box(X(x,w),y,w,h,{fill,...o}),oval=(x,y,w,h,o={})=>({t:'ellipse',x:X(x,w),y,w,h,fill:'none',stroke:GOLD,sw:2,...o});
  const pic=(src,x,y,w,h,o={})=>img(src,X(x,w),y,w,h,o),rule=(x,y,w,o={})=>line(X(x,w),y,w,o),lf=(x,y,w,h,o={})=>leaf(X(x,w),y,w,h,o);
  const mark=(x,y,w,o)=>pic('sym-gold.svg',x,y,w,w*1.118,o);
  const within=(e,bottom)=>{while(e.size>18&&e.y+height(e)>bottom)e.size-=1;return e};
  const track=n=>ar?{}:{caps:true,ls:n};
  const kicker=(x,y,text,{w=900,...o}={})=>bd(x,y,w,26,text,{color:GOLD,...track(7),...o});
  const slide=(bg,els,bgImage=null)=>({bg,bgImage,els});
  const dark=els=>slide(BURG,els,'img/burgundy.jpg');

  /* 1. the tree, far larger than the page */
  const cover=dark([
    mark(1175,-40,900,{o:.95}),
    kicker(130,120,L('A student-led initiative','مبادرة طلابية'),{color:LGOLD}),
    tx(130,420,1100,ar?190:220,L('THARWA','ثروة'),{color:IVORY,weight:500,lh:1,...track(8)}),
    tx(130,680,900,88,L('in brief','باختصار'),{color:LGOLD,italic:!ar,lh:1}),
    rule(130,860,120,{sw:5}),bd(130,900,900,36,C.who.tagline,{color:BEIGE})]);

  /* 2. three lines that step upwards, from interest to practice */
  const steps=ar?['من الاهتمام','إلى المعرفة','إلى التطبيق.']:['From interest','to knowledge','to practice.'];
  const who=slide(IVORY,[
    kicker(130,100,L('Who we are','من نحن')),
    ...steps.map((s,i)=>tx(130+i*230,[180,370,560][i],1100,ar?130:170,s,{color:[DEEP,BURG,GOLD][i],italic:!ar&&i===2,weight:500,lh:1.05})),
    rule(130,830,1660,{sw:1}),within(bd(130,865,1280,38,C.who.statement,{color:DEEP}),1040),
    mark(1630,60,170)]);

  /* 3. one page, two halves, a leaf across the seam */
  const half=(x,label,text,color,head)=>[tx(x,200,640,130,label,{color:head,italic:!ar,lh:1.1}),within(bd(x,440,660,52,text,{color,lh:1.5}),900)];
  const purpose=slide(IVORY,[
    rect(0,0,960,1080,BURG),
    ...half(130,L('Mission','رسالتنا'),C.purpose.mission,IVORY,LGOLD),
    ...half(1150,L('Vision','رؤيتنا'),C.purpose.vision,DEEP,BURG),
    lf(850,810,220,220,{fill:IVORY,stroke:GOLD,sw:4,rad:.46}),mark(905,850,110)]);

  /* 4. the five columns from the website, carrying one beam */
  const values=dark([
    mid(130,70,1660,84,L('What we stand on','ما نقوم عليه'),{color:IVORY,weight:500}),
    pic('beam.webp',200,210,1520,66,{fit:'stretch'}),
    ...C.values.slice(0,5).flatMap((v,i)=>{const x=200+i*304;return[pic('column.webp',x+57,280,190,524,{fit:'stretch'}),
      mid(x,850,304,40,v.title,{color:LGOLD,weight:600}),within(midb(x+17,915,270,28,v.text,{color:BEIGE}),1050)]}),
    pic('step.webp',170,800,1580,36,{fit:'stretch'})]);

  /* 5. four tiles of different weight */
  const tile=(w,x,y,wd,h,fill,ink,headInk,icon,size)=>{
    const head=tx(x+50,y+(h>500?210:150),wd-100,size,w.title,{color:headInk,weight:600,lh:1.05});
    const items=w.items.map(i=>i.split('|')[0].trim()).join(h>500?'\n':' · ');
    return[lf(x,y,wd,h,{fill,sw:0,rad:.16}),pic(icon,x+44,y+44,h>500?120:80,h>500?120:80),head,
      within(bd(x+50,head.y+height(head)+20,wd-100,h>500?36:32,h>500?w.summary+'\n\n'+items:items,{color:ink,lh:1.55}),y+h-30)]};
  const what=slide(BEIGE,[
    tx(130,70,1200,96,L('Four ways in','أربعة مسارات'),{color:BURG,weight:500}),kicker(1310,120,L('What we do','ماذا نقدّم'),{align:ar?'left':'right',w:480}),
    ...tile(C.wings[0],130,230,640,760,BURG,BEIGE,IVORY,'i-community-gold.svg',76),
    ...tile(C.wings[1],800,230,480,365,IVORY,DEEP,BURG,'i-build-burgundy.svg',52),
    ...tile(C.wings[2],1310,230,480,365,'#D9C6A0',DEEP,BURG,'i-research-burgundy.svg',52),
    ...tile(C.wings[3],800,625,990,365,DEEP,BEIGE,IVORY,'i-knowledge-gold.svg',60)]);

  /* 6. a staircase */
  const stair=[[BEIGE,DEEP,BURG,620],['#652134',BEIGE,IVORY,460],[BURG,BEIGE,IVORY,300]];
  const approach=slide(IVORY,[
    kicker(130,90,L('Our approach','منهجنا')),tx(130,140,760,92,L('Three steps up','ثلاث خطوات'),{color:BURG,weight:500,lh:1.05}),
    ...C.approach.slice(0,3).flatMap((v,i)=>{const [fill,ink,head,top]=stair[i],x=130+i*553,title=tx(x+44,top+150,465,50,v.title,{color:head,weight:600,lh:1.1});
      return[rect(x,top,553,1080-top,fill),tx(x+44,top+20,300,110,'0'+(i+1),{color:i?LGOLD:GOLD,lh:1}),title,within(bd(x+44,title.y+height(title)+18,465,33,v.text,{color:ink}),1050)]}),
    rect(130,618,553,6,GOLD),rect(683,458,553,6,GOLD),rect(1236,298,553,6,GOLD),mark(1610,70,150)]);

  /* 7. three rings */
  const impact=dark([
    mid(130,80,1660,100,L('Measured from day one','القياس من اليوم الأول'),{color:IVORY,italic:!ar,weight:500}),
    within(midb(360,230,1200,32,C.impact.intro,{color:BEIGE}),340),
    ...C.impact.measures.slice(0,3).flatMap((m,i)=>{const x=190+i*500,title=mid(x+80,540,380,48,m.title,{color:LGOLD,weight:600,lh:1.1});
      return[oval(x,360,540,540,{stroke:i===1?LGOLD:GOLD,sw:i===1?4:2}),title,within(midb(x+85,title.y+height(title)+20,370,31,m.text,{color:IVORY}),830)]}),
    sweep(0,940,1920,140,'dark')]);

  /* 8. four quarters around the tree */
  const spot=[[130,150],[1090,150],[130,650],[1090,650]];
  const partner=slide(IVORY,[
    rect(959,130,2,820,GOLD),rect(130,539,1660,2,GOLD),
    ...C.partners.slice(0,4).flatMap((p,i)=>{const [x,y]=spot[i],far=i%2===1,o={align:(far!==ar)?'right':'left'},title=tx(far?x+130:x,y+70,570,66,p.title,{color:BURG,weight:600,lh:1.1,...o});
      return[title,within(bd(far?x+120:x,title.y+height(title)+16,580,38,p.text,o),y+340)]}),
    lf(830,410,260,260,{fill:BURG,stroke:GOLD,sw:5,rad:.46}),mark(895,455,130),
    mid(130,45,1660,30,L('Partner with us','كن شريكًا'),{color:GOLD,...track(10)}),
    mid(130,990,1660,30,L('Four ways to take part','أربع طرق للمشاركة'),{color:BURG,italic:!ar})]);

  /* 9. the sweep, at full size */
  const end=dark([
    sweep(0,430,1920,650,'dark'),mark(1560,80,220),
    tx(130,120,1300,ar?120:150,L('Start the\nconversation.','ابدأ\nالحديث معنا.'),{color:IVORY,italic:!ar,weight:500,lh:1.05}),
    bd(130,520,700,44,'tharwahub.com',{color:LGOLD,...(ar?{}:{ls:4})})]);

  return design(L('THARWA brief slides','عرض ثروة التعريفي'),1920,1080,.5,[cover,who,purpose,values,what,approach,impact,partner,end]);
}}

const T=(group,name,size,make)=>({group,name,size,make});
window.THARWA_TEMPLATES=[
  T('Briefs and documents','THARWA brief, English','5 pages, A4',brief('en')),
  T('Briefs and documents','THARWA brief, Arabic','5 pages, A4',brief('ar')),
  T('Briefs and documents','Event brief','A4',eventBrief),
  T('Briefs and documents','Letterhead','A4',letterhead),
  T('Presentations','THARWA brief slides, English','9 slides, 16:9',briefDeck('en')),
  T('Presentations','THARWA brief slides, Arabic','9 slides, 16:9',briefDeck('ar')),
  T('Presentations','Presentation','8 slides, 16:9',deck),
  T('Posters','Event poster, dark','A4',poster(true)),
  T('Posters','Event poster, light','A4',poster(false)),
  T('Certificates','Certificate of attendance','A4 landscape',certificate('Certificate of Attendance','for attending the THARWA session held on [date].',false)),
  T('Certificates','Certificate of achievement','A4 landscape',certificate('Certificate of Achievement','for outstanding performance in the THARWA investment competition.',true)),
  T('Certificates','Certificate of appreciation','A4 landscape',certificate('Certificate of Appreciation','for sharing time and experience with our members.',false)),
  T('Cards and badges','Business card','Front and back',businessCard),
  T('Cards and badges','Member card','Card',memberCard),
  T('Cards and badges','Event name badge','Badge',badge),
  T('Social media','Announcement post','Square',announce),
  T('Social media','Speaker post','Portrait',speaker),
  T('Social media','Quote post','Square',quote),
  T('Social media','Story','9:16',story),
  T('Social media','LinkedIn banner','1584 × 396',banner)
];
})();
