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
const WINE='#652134',CHAMP='#D9C6A0';
const rect=(x,y,w,h,fill,o={})=>box(x,y,w,h,{fill,...o});
const oval=(x,y,w,h,o={})=>({t:'ellipse',x,y,w,h,fill:'none',stroke:GOLD,sw:2,...o});
const pic=(src,x,y,w,h,o={})=>img(src,x,y,w,h,{fit:'stretch',...o});
const column=(x,y,h,o)=>pic('column.webp',x,y,h*.305,h,o),beam=(x,y,w,h=66)=>pic('beam.webp',x,y,w,h),step=(x,y,w,h=36)=>pic('step.webp',x,y,w,h);
const mid=(x,y,w,size,text,o={})=>t(x,y,w,size,text,{align:'center',...o}),midb=(x,y,w,size,text,o={})=>body(x,y,w,size,text,{align:'center',...o});
const caps=(x,y,w,size,text,o={})=>body(x,y,w,size,text,{caps:true,ls:Math.round(size*.28),color:GOLD,...o});
const solid=(bg,els,bgImage=null)=>({bg,bgImage,els});
const night=els=>solid(BURG,els,'img/burgundy.jpg');

/* ---------- posters ---------- */
const posterDark=()=>design('Event poster',1240,1754,.48,[night([
  tree(430,620,1180,{o:.13}),
  caps(100,100,700,24,'THARWA presents'),tree(1030,70,120),
  t(90,250,1100,200,'The first',{weight:500,lh:1}),t(90,450,1100,220,'speaker',{italic:true,color:LGOLD,lh:1}),t(90,680,1100,200,'session.',{weight:500,lh:1}),
  body(100,960,620,36,'An evening with people who do the work. Bring your questions.',{color:BEIGE}),
  leaf(100,1280,1040,370,{fill:IVORY,sw:0,rad:.34}),
  caps(190,1340,400,22,'When'),t(190,1385,420,56,'Date to be\nannounced',{color:BURG,weight:600,lh:1.1}),
  rect(640,1345,2,230,GOLD),
  caps(700,1340,400,22,'Where'),t(700,1385,400,56,'Prince Sultan\nUniversity',{color:BURG,weight:600,lh:1.1}),
  body(700,1540,400,28,'tharwahub.com',{color:GOLD})])]);
const posterLight=()=>design('Event poster',1240,1754,.48,[solid(IVORY,[
  beam(610,240,580,70),column(635,310,1060),column(845,310,1060),step(610,1370,580,44),
  logoH(90,90,300,false),
  caps(95,330,500,24,'Workshop'),
  t(90,390,540,124,'The\nfirst\nworkshop',{color:BURG,weight:600,lh:1}),
  line(95,1010,120,{sw:6}),
  body(95,1060,500,34,'A hands-on session on reading a company before you buy into it.',{color:DEEP}),
  rect(0,1500,1240,254,BURG),
  t(90,1555,600,52,'Date to be announced',{weight:600}),body(90,1635,600,30,'Prince Sultan University',{color:LGOLD}),
  body(700,1600,450,30,'tharwahub.com',{color:BEIGE,align:'right'})])]);

/* ---------- certificates: three different characters ---------- */
const signs=(x1,x2,y,color,w=330)=>[line(x1,y,w,{sw:1}),midb(x1,y+18,w,24,'Signature\nFounder',{color}),line(x2,y,w,{sw:1}),midb(x2,y+18,w,24,'Date',{color})];
const certAttend=()=>design('Certificate of Attendance',1754,1240,.48,[solid(IVORY,[
  leaf(-160,0,760,1240,{fill:BURG,sw:0,rad:.5}),tree(100,300,400),
  mid(40,800,520,34,'THARWA',{color:LGOLD,ls:14}),
  caps(720,190,900,24,'Certificate of attendance'),
  body(720,300,900,32,'This is to certify that',{italic:true,color:WINE}),
  t(715,370,940,130,'Full Name',{color:BURG,italic:true,lh:1.1}),line(720,560,920),
  body(720,610,880,38,'attended the THARWA session held on [date] and took part in the discussion.',{color:DEEP}),
  ...signs(720,1220,990,DEEP,380)])]);
const certAchieve=()=>design('Certificate of Achievement',1754,1240,.48,[night([
  ...[440,360,280].map((d,i)=>oval(877-d/2,245-d/2,d,d,{o:.25+i*.25,sw:2})),
  tree(802,155,150),
  mid(127,480,1500,96,'Certificate of Achievement',{color:IVORY,weight:500}),
  midb(127,615,1500,28,'awarded to',{color:BEIGE,italic:true}),
  mid(127,665,1500,120,'Full Name',{color:LGOLD,italic:true,lh:1.15}),
  midb(327,840,1100,32,'for outstanding performance in the THARWA investment competition.',{color:BEIGE}),
  ...signs(190,1234,1020,IVORY),
  leaf(787,985,180,180,{fill:GOLD,sw:0,rad:.46}),mid(787,1035,180,56,'1st',{color:DEEP,weight:600,italic:true})])]);
const certThanks=()=>design('Certificate of Appreciation',1754,1240,.48,[solid(IVORY,[
  beam(60,60,1634,80),column(90,140,960),column(1371,140,960),step(60,1100,1634,56),
  tree(822,190,110),
  caps(477,350,800,24,'With thanks',{align:'center'}),
  mid(427,405,900,84,'Certificate of\nAppreciation',{color:BURG,lh:1.05,weight:600}),
  mid(427,620,900,104,'Full Name',{color:GOLD,italic:true,lh:1.15}),
  midb(507,780,740,32,'for sharing time and experience with our members.',{color:DEEP}),
  ...signs(470,954,975,DEEP,330)])]);

/* ---------- cards and badges ---------- */
const businessCard=()=>design('Business card',1050,600,.24,[
  night([tree(560,-40,620,{o:1}),t(80,200,500,96,'THARWA',{ls:8,lh:1}),body(84,330,460,28,'Built by the youth,\nfor the youth.',{italic:true,color:LGOLD})]),
  solid(IVORY,[rect(720,0,330,600,BURG),leaf(640,220,160,160,{fill:IVORY,sw:3,rad:.46}),tree(678,250,84),
    t(70,90,580,64,'Full Name',{weight:600,color:BURG}),caps(72,180,560,20,'Role at THARWA'),
    body(72,370,560,27,'+966 00 000 0000\nname@example.com\ntharwahub.com',{color:DEEP,lh:1.65})])]);
const memberCard=()=>design('Member card',1050,660,.24,[solid(DEEP,[
  leaf(360,-180,900,900,{fill:BURG,sw:0,rad:.5}),
  t(470,60,560,300,'001',{color:WINE,align:'right',weight:600,lh:1}),
  logoH(70,70,300,true),
  caps(74,360,500,22,'Founding member'),t(70,410,800,84,'Member Name',{weight:500,lh:1.1}),
  body(74,540,600,26,'Member since 2026',{color:BEIGE}),tree(880,500,100),line(70,620,910,{sw:3})])]);
const badge=()=>design('Event name badge',900,1200,.24,[solid(IVORY,[
  leaf(-120,-260,1140,840,{fill:BURG,sw:0,rad:.5}),tree(360,70,180),mid(150,320,600,40,'THARWA',{color:LGOLD,ls:14}),
  mid(60,650,780,120,'Full Name',{weight:600,color:BURG,lh:1.05}),midb(60,820,780,38,'Role or university',{color:DEEP}),
  rect(0,990,900,210,GOLD),mid(60,1050,780,84,'SPEAKER',{color:DEEP,weight:600,ls:18})])]);

/* ---------- social ---------- */
const announce=()=>design('Announcement post',1080,1080,.5,[night([
  tree(520,330,760,{o:.95}),
  caps(80,90,700,24,'Founding membership'),
  t(70,190,800,300,'Join.',{italic:true,color:LGOLD,weight:500,lh:1}),
  t(80,540,560,72,'Be there from the first day.',{lh:1.1}),
  line(84,800,100,{sw:5}),body(80,850,520,34,'tharwahub.com',{color:BEIGE})])]);
const speaker=()=>design('Speaker post',1080,1350,.5,[solid(BEIGE,[
  img('burgundy.jpg',0,0,1080,920,{fit:'cover'}),
  leaf(190,120,700,800,{fill:WINE,sw:0,rad:.42}),tree(440,330,200),midb(290,600,500,30,'Replace with the speaker’s photo',{color:LGOLD,italic:true}),
  logoH(60,50,240,true),
  leaf(60,800,960,480,{fill:IVORY,sw:0,rad:.24}),
  caps(130,870,500,22,'Speaker session'),t(125,915,850,100,'Speaker Name',{color:BURG,weight:600,lh:1.1}),
  body(130,1045,700,34,'Role, organisation',{color:DEEP,italic:true}),
  rect(130,1125,820,2,GOLD),body(130,1155,450,30,'Date to be announced',{color:DEEP}),body(600,1155,350,30,'tharwahub.com',{color:GOLD,align:'right'})])]);
const quote=()=>design('Quote post',1080,1080,.5,[solid(IVORY,[
  t(60,20,500,520,'“',{color:GOLD,lh:1}),
  t(90,330,900,130,'Understand before you act.',{color:BURG,italic:true,weight:500,lh:1.08}),
  line(94,760,140,{sw:6}),caps(94,800,600,24,'Knowledge first'),
  rect(0,930,1080,150,BURG),logoH(90,968,250,true),body(640,988,350,28,'tharwahub.com',{color:LGOLD,align:'right'})])]);
const story=()=>design('Story',1080,1920,.5,[solid(IVORY,[
  rect(0,0,1080,760,BURG),tree(365,110,350),mid(90,590,900,44,'This week',{italic:true,color:LGOLD}),
  t(80,850,920,190,'The first\nworkshop',{color:BURG,weight:600,lh:1}),
  rect(0,1330,720,190,CHAMP),caps(80,1375,500,24,'Date',{color:BURG}),t(80,1420,600,56,'To be announced',{color:DEEP}),
  rect(0,1520,900,190,WINE),caps(80,1565,500,24,'Place',{color:LGOLD}),t(80,1610,800,56,'Prince Sultan University'),
  rect(0,1710,1080,210,BURG),body(80,1785,900,40,'tharwahub.com',{color:LGOLD})])]);
const banner=()=>design('LinkedIn banner',1584,396,.5,[night([
  tree(-70,-30,430,{o:1}),
  t(470,95,800,78,'Built by the youth,',{lh:1}),t(470,195,800,78,'for the youth.',{italic:true,color:LGOLD,lh:1}),
  leaf(1300,-80,220,300,{fill:WINE,sw:0,rad:.5}),leaf(1420,120,240,340,{fill:CHAMP,sw:0,rad:.5})])]);

/* ---------- documents ---------- */
const letterhead=()=>design('Letterhead',1240,1754,.48,[solid('#FFFFFF',[
  rect(0,0,150,1754,BURG),tree(30,60,90),leaf(30,1600,90,110,{fill:GOLD,sw:0,rad:.5}),
  tree(640,900,720,{o:.06}),
  t(240,80,600,62,'THARWA',{color:BURG,ls:12}),body(242,170,600,22,'A student-led investment initiative',{italic:true,color:GOLD}),
  body(760,95,380,22,'tharwahub.com\nRiyadh, Saudi Arabia',{color:DEEP,align:'right'}),
  body(240,340,500,28,'Date',{color:DEEP}),body(240,430,800,28,'Dear [name],',{color:DEEP}),
  body(240,500,900,28,'Write your letter here.\n\nTHARWA is a student-led initiative that transforms interest in investments into knowledge and the readiness to put it into practice.\n\nWith thanks,',{color:DEEP,lh:1.75}),
  body(240,1120,600,28,'Name\nRole, THARWA',{color:DEEP})])]);
const eventBrief=()=>design('Event brief',1240,1754,.48,[solid(IVORY,[
  rect(0,0,1240,470,BURG),tree(850,30,420,{o:.9}),
  caps(90,90,500,24,'Event brief'),t(85,170,760,110,'Event name',{weight:600,lh:1.05}),body(90,330,700,30,'Date · Place · Owner',{color:BEIGE,italic:true}),
  ...['Purpose|What this event should achieve.','Audience|Who it is for and how many we expect.','Format|Session, panel, visit or workshop, and length.','Speakers|Names, roles and who confirms them.','Plan|From announcement to follow-up.','Budget|Room, hospitality, equipment and costs.'].flatMap((row,i)=>{const [h,x]=row.split('|'),cx=90+(i%2)*550,cy=540+Math.floor(i/2)*330;
    return[leaf(cx,cy,510,300,{fill:i===0?CHAMP:'#FFFFFF',sw:i===0?0:2,rad:.22}),t(cx+40,cy+30,200,72,'0'+(i+1),{color:i===0?BURG:GOLD,italic:true}),t(cx+40,cy+130,430,40,h,{color:BURG,weight:600}),body(cx+40,cy+190,420,26,x,{color:DEEP})]}),
  rect(90,1545,1060,120,BURG),body(130,1585,1000,30,'How we measure it: attendance, questions asked, feedback and who comes back.',{color:IVORY})])]);

/* ---------- blank presentation ---------- */
const deck=()=>design('Presentation',1920,1080,.5,[
  night([tree(1175,-40,900,{o:.95}),caps(130,120,900,26,'Date and place'),t(125,400,1050,150,'Presentation\ntitle',{lh:1,weight:500}),line(130,790,120,{sw:5}),body(130,840,900,40,'Presenter name',{color:LGOLD,italic:true})]),
  solid(IVORY,[t(130,110,800,100,'Agenda',{color:BURG}),...['Who we are','What we do','Our approach','What comes next'].flatMap((h,i)=>{const x=130+i*423,y=300+i*70,f=[BEIGE,CHAMP,WINE,BURG][i];return[rect(x,y,423,1080-y,f),t(x+40,y+40,300,140,'0'+(i+1),{color:i>1?LGOLD:BURG,italic:true}),t(x+40,y+260,340,52,h,{color:i>1?IVORY:DEEP,weight:600})]})]),
  night([t(60,-60,900,700,'01',{color:WINE,weight:600,lh:1}),t(130,640,1500,150,'Section title',{lh:1.05}),line(134,860,200,{sw:6}),tree(1600,740,190)]),
  solid(IVORY,[pic('burgundy.jpg',960,0,960,1080,{fit:'cover'}),tree(1280,300,320),midb(1110,720,660,32,'Replace with a photo',{italic:true,color:LGOLD}),
    t(130,170,720,96,'One idea\nper slide',{color:BURG,lh:1.05}),line(134,460,110,{sw:5}),body(130,520,700,40,'Say the point in a sentence, then support it with what you saw, measured or read.',{color:DEEP})]),
  solid(IVORY,[rect(0,0,960,1080,BURG),t(130,150,640,110,'Before',{italic:true,color:LGOLD}),body(130,380,640,46,'Describe how things stand today.',{color:IVORY}),t(1150,150,640,110,'After',{italic:true,color:BURG}),body(1150,380,640,46,'Describe what changes.',{color:DEEP}),leaf(850,750,220,220,{fill:IVORY,sw:4,rad:.46}),mid(850,800,220,90,'→',{color:BURG})]),
  night([mid(130,100,1660,90,'Three things',{}),...[['Knowledge','i-knowledge-gold.svg'],['Research','i-research-gold.svg'],['Community','i-community-gold.svg']].flatMap(([h,f],i)=>{const x=190+i*500;return[oval(x,340,540,540,{sw:i===1?4:2}),img(f,x+195,420,150,150),mid(x+60,610,420,54,h,{color:LGOLD,weight:600}),midb(x+100,710,340,30,'One line about it.',{color:IVORY})]})]),
  solid(BEIGE,[...[220,340,470,620].map((h,i)=>rect(1060+i*190,1080-h,150,h,[CHAMP,GOLD,WINE,BURG][i])),caps(130,150,800,26,'A number that matters',{color:BURG}),t(115,230,900,380,'00%',{color:BURG,weight:600,lh:1}),body(130,700,760,42,'What the number measures and where it comes from.',{color:DEEP})]),
  night([sweep(0,430,1920,650,'dark'),tree(1560,80,220),t(130,160,1300,190,'Thank you.',{italic:true,weight:500}),body(130,480,700,44,'tharwahub.com',{color:LGOLD,ls:4})])]);

/* ---------- the A4 brief, written from what the website says today ---------- */
function brief(lang){return()=>{
  const C=window.THARWA_STUDIO_CONTENT()[lang],ar=lang==='ar',L=(en,a)=>ar?a:en,al=ar?'right':'left';
  const height=e=>window.TharwaStudioApp.textHeight(e),W=1240,X=(x,w)=>ar?W-x-w:x;
  const tx=(x,y,w,size,text,o={})=>t(X(x,w),y,w,size,text,{align:al,color:DEEP,...o}),bd=(x,y,w,size,text,o={})=>body(X(x,w),y,w,size,text,{align:al,color:DEEP,...o});
  const rc=(x,y,w,h,fill,o)=>rect(X(x,w),y,w,h,fill,o),lf=(x,y,w,h,o)=>leaf(X(x,w),y,w,h,o),tr=(x,y,w,o)=>tree(X(x,w),y,w,o),ic=(f,x,y,w)=>img(f,X(x,w),y,w,w),ov=(x,y,w,h,o)=>oval(X(x,w),y,w,h,o);
  const kick=(x,y,text,o={})=>bd(x,y,700,22,text,{color:GOLD,...(ar?{}:{caps:true,ls:6}),...o});
  const within=(e,bottom)=>{while(e.size>16&&e.y+height(e)>bottom)e.size-=1;return e};
  const under=(els,head,size,text,bottom,o={})=>{els.push(head);els.push(within(bd(ar?W-head.x-head.w:head.x,head.y+height(head)+14,head.w,size,text,o),bottom))};

  const cover=night([tr(330,-30,1060,{o:.95}),kick(100,100,L('A student-led initiative','مبادرة طلابية'),{color:LGOLD}),
    rc(0,1180,1240,574,IVORY),tx(100,1240,900,ar?150:176,L('THARWA','ثروة'),{color:BURG,lh:1,...(ar?{}:{ls:6})}),tx(100,1440,800,72,L('in brief','باختصار'),{color:GOLD,italic:!ar}),
    bd(100,1610,800,30,C.who.tagline,{color:DEEP})]);

  const steps=ar?['من الاهتمام','إلى المعرفة','إلى التطبيق.']:['From interest','to knowledge','to practice.'];
  const who=[kick(100,100,L('Who we are','من نحن')),tr(1040,80,100),
    ...steps.map((v,i)=>tx(100+i*150,190+i*140,840,ar?92:112,v,{color:[DEEP,BURG,GOLD][i],italic:!ar&&i===2,lh:1.05})),
    within(bd(100,660,940,34,C.who.statement),860)];
  who.push(rc(0,900,620,854,BURG),rc(620,900,620,854,BEIGE));
  under(who,tx(80,980,460,76,L('Mission','رسالتنا'),{color:LGOLD,italic:!ar}),36,C.purpose.mission,1660,{color:IVORY});
  under(who,tx(700,980,460,76,L('Vision','رؤيتنا'),{color:BURG,italic:!ar}),36,C.purpose.vision,1660);
  who.push(lf(540,1560,160,160,{fill:IVORY,sw:3,rad:.46}),tr(578,1592,84));

  const values=[tx(100,110,1040,84,L('What we stand on','ما نقوم عليه'),{color:IVORY}),beam(80,270,1080,60),
    ...C.values.slice(0,5).flatMap((v,i)=>{const y=330+i*250,name=tx(360,y+50,760,52,v.title,{color:LGOLD,weight:600});
      return[column(ar?970:200,y+8,230),name,within(bd(360,y+58+height(name),760,32,v.text,{color:BEIGE}),y+230),step(X(80,1080),y+238,1080,12)]})];

  const what=[kick(100,100,L('What we do','ماذا نقدّم')),tx(100,140,1040,90,L('Four ways in','أربعة مسارات'),{color:BURG})];
  const looks=[[BURG,IVORY,LGOLD,'i-community-gold.svg'],['#FFFFFF',DEEP,BURG,'i-build-burgundy.svg'],[CHAMP,DEEP,BURG,'i-research-burgundy.svg'],[DEEP,BEIGE,LGOLD,'i-knowledge-gold.svg']];
  [[80,300,520,640],[640,300,520,640],[80,980,520,700],[640,980,520,700]].forEach(([x,y,w,h],i)=>{
    const wing=C.wings[i],[fill,ink,hc,icon]=looks[i];if(!wing)return;
    const name=tx(x+44,y+170,w-88,48,wing.title,{color:hc,weight:600,lh:1.08});
    what.push(lf(x,y,w,h,{fill,sw:i===1?2:0,rad:.16}),ic(icon,x+44,y+44,96),name,
      within(bd(x+44,y+190+height(name),w-88,28,wing.summary+'\n\n'+wing.items.map(v=>v.split('|')[0].trim()).join('\n'),{color:ink,lh:1.5}),y+h-40))});

  const approach=[kick(100,90,L('Our approach','منهجنا')),tx(100,130,800,84,L('Three steps up','ثلاث خطوات'),{color:BURG})];
  C.approach.slice(0,3).forEach((v,i)=>{const [fill,ink,hc]=[[BEIGE,DEEP,BURG],[WINE,BEIGE,IVORY],[BURG,BEIGE,IVORY]][i],y=300+i*230,x=100+i*170;
    approach.push(rc(x,y,1240-x,230,fill),tx(x+30,y+30,170,92,'0'+(i+1),{color:i?LGOLD:GOLD,italic:true}));
    under(approach,tx(x+200,y+30,1240-x-260,40,v.title,{color:hc,weight:600}),26,v.text,y+220,{color:ink})});
  approach.push(tx(100,1050,1040,64,L('Measured from day one','القياس من اليوم الأول'),{color:BURG,italic:!ar}),within(bd(100,1145,1040,27,C.impact.intro),1230));
  C.impact.measures.slice(0,3).forEach((m,i)=>{const x=80+i*360,name=tx(x+35,1340,290,32,m.title,{align:'center',color:BURG,weight:600,lh:1.1});
    approach.push(ov(x,1260,360,360,{sw:i===1?4:2}),name,within(bd(x+45,1354+height(name),270,23,m.text,{align:'center'}),1580))});

  const spot=[[80,330],[640,330],[80,820],[640,820]];
  const partner=[tx(100,110,1040,90,L('Partner with us','كن شريكًا'),{color:IVORY,align:'center'}),
    ...spot.flatMap(([x,y],i)=>{const p=C.partners[i];if(!p)return[];const name=tx(x+40,y+80,440,46,p.title,{color:BURG,weight:600,lh:1.1,align:'center'});
      return[lf(x,y,520,450,{fill:IVORY,sw:0,rad:.26}),name,within(bd(x+60,y+110+height(name),400,28,p.text,{align:'center'}),y+420)]}),
    tx(100,1380,1040,100,L('Start the conversation.','ابدأ الحديث معنا.'),{color:LGOLD,italic:!ar,align:'center'}),bd(100,1540,1040,36,'tharwahub.com',{color:IVORY,align:'center'}),tr(560,1610,120)];

  return design(L('THARWA brief','ملف ثروة التعريفي'),1240,1754,.48,[cover,solid(IVORY,who),night(values),solid(BEIGE,what),solid(IVORY,approach),night(partner)]);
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
  T('Briefs and documents','THARWA brief, English','6 pages, A4',brief('en')),
  T('Briefs and documents','THARWA brief, Arabic','6 pages, A4',brief('ar')),
  T('Briefs and documents','Event brief','A4',eventBrief),
  T('Briefs and documents','Letterhead','A4',letterhead),
  T('Presentations','THARWA brief slides, English','9 slides, 16:9',briefDeck('en')),
  T('Presentations','THARWA brief slides, Arabic','9 slides, 16:9',briefDeck('ar')),
  T('Presentations','Presentation','8 slides, 16:9',deck),
  T('Posters','Event poster, dark','A4',posterDark),
  T('Posters','Event poster, light','A4',posterLight),
  T('Certificates','Certificate of attendance','A4 landscape',certAttend),
  T('Certificates','Certificate of achievement','A4 landscape',certAchieve),
  T('Certificates','Certificate of appreciation','A4 landscape',certThanks),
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
