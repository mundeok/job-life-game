'use strict';
// The backdrop and its animation share a 300 × 98 artboard, including the mobile crop.
(()=>{
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const ink='#192640',ivory='#fff9db',gold='#ffca58';
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 const path=(c,d)=>`<path fill="${c}" d="${d}"/>`;
 const at=(x,y,graphic,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${graphic}</g>`;
 const move=(name,graphic,t=0)=>`<g class="gl-${name}" style="animation-delay:-${t}s">${graphic}</g>`;
 const star=(x,y,c=ivory)=>at(x,y,path(c,'M-1 -4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z'));
 const svg=body=>`<svg class="gl-art" aria-hidden="true" viewBox="0 0 300 98" preserveAspectRatio="none" shape-rendering="crispEdges">${body}</svg>`;
 function quad(k){
   const rotor=rect(-4,0,8,7,ink)+rect(-3,1,6,3,'#75869a')+rect(-3,5,6,1,'#ff6354')+
    move('spin',rect(-14,-2,28,2,'#c6f4ff')+rect(-6,-3,12,1,ivory))+rect(-2,-4,4,4,ink);
   const box=rect(-9,12,18,13,ink)+rect(-8,13,16,11,'#df853c')+rect(-8,13,16,4,gold)+rect(-2,13,4,7,ivory)+rect(2,20,4,2,ivory);
   const mist=many(6,i=>move('mist',rect(i*6-16,16+i%2*2,2,2,'#bcffff'),i*.21));
   return move('flight',at(-22,0,rotor)+at(22,0,rotor)+path(ink,'M-22 4L-10 7V3H-6V1H6V3H10V7L22 4V8L10 11V14H-10V11L-22 8Z')+
     rect(-8,5,16,6,'#9bacbf')+rect(-6,3,12,4,ivory)+rect(-4,7,8,6,ink)+rect(-2,8,4,3,'#46e5ff')+rect(-2,8,2,1,'white')+
     (k===0?box:k===1?mist:rect(-7,13,14,2,'#ff94ef')));
 }
 function sky(k){
   const dusk=k===2;
   const colors=dusk?['#151e4c','#272768','#403180','#654087','#b95c94']:['#5e9edc','#76b7ee','#9fd6ef','#ffd6b3','#ffcb8f'];
   const clouds=move('drift',many(6,i=>at(i*61-20,22+(i*23)%28,path('#fffffa','M0 8H6V5H11V2H19V6H24V8H30V10H0Z')+rect(9,11,30,1,'#ffefda'))));
   const city=many(20,i=>{
     const h=(i*37)%24+10,x=i*16-4,y=72-h;
     return rect(x,y,15,h,dusk?'#292350':'#9b7d99')+rect(x,y,3,h,dusk?'#48428b':'#efaa92')+rect(x+3,y-3,8,3,dusk?'#3f3874':'#be8596')+
       many(3,j=>many(Math.floor(h/5),r=>(j*r+i+r)%3?rect(x+5+3*j,y+r*5+2,2,2,dusk?(i%2?'#ffb082':'#76d7fe'):'#ffe7b2'):''));
   });
   const lights=many(50,i=>move('shine',rect(i*47%286,6+i*81%39,i%2+1,1,ivory),i*.25));
   const heart=['01100110','11111111','11111111','01111110','00111100','00011000'].map((row,r)=>many(8,i=>row[i]==='1'?move('shine',rect(117+i*5,24+r*5,3,3,r>2?'#ff8bbe':'#ffe0eb'),r*.18):'')).join('');
   const ground=dusk?rect(0,72,300,26,'#22265a')+many(90,i=>rect(i*37%300,73+i*11%20,3+i%9,1,i%3?'#494190':'#a0629a'))+heart:
    rect(0,72,300,26,'#516276')+many(7,i=>at(i*47-6,58+i%2*5,rect(0,0,42,32,'#ffda91')+rect(0,0,42,5,'#cf6051')+
      rect(-2,-2,46,4,'#963e48')+rect(8,-7,7,5,'#d56b4c')+many(4,j=>rect(3+j*10,10,7,10,'#5e7391')+rect(3+j*10,10,7,3,'#a8daef'))));
   return many(5,i=>rect(0,16*i,300,18,colors[i]))+(dusk?lights:clouds)+city+ground+at(196,34,quad(k));
 }
 function pitch(){
   const player=(shirt,hair)=>rect(-4,-19,8,7,ink)+rect(-3,-18,6,6,'#ffc294')+rect(-4,-20,8,4,hair)+rect(-4,-18,2,4,hair)+rect(2,-16,1,2,ink)+
     move('run',path(ink,'M-3 -6H2V-4H-1V0H-7V-2H-3ZM2 -5H4V-2H7V0H3Z'))+
     rect(-4,-12,8,7,shirt)+rect(-4,-6,8,2,ink)+rect(-2,-11,3,4,ivory)+rect(-6,-10,2,4,'#feb688')+rect(4,-11,2,4,'#feb688');
   const ball='<circle r="3.3" fill="white" stroke="#212741"/><circle r="1.5" fill="#212741"/>';
   const digit=path(ivory,'M0 0H5V8H0ZM1 1V7H4V1Z');
   return rect(133,34,33,13,ink)+at(141,36,digit)+at(153,36,digit)+rect(149,38,1,1,gold)+rect(149,41,1,1,gold)+
    many(10,i=>move('flash',star(70+i*21,32+i*13%29),i*1.37))+
    move('race',at(181,67,player('#4087ef','#4b2f34'))+at(204,69,player('#dc3f4a','#201f35'))+at(215,66,move('hop',ball)));
 }
 function kitchen(){
   const steam=x=>at(x,44,move('steam',path('#fffdeb','M0 5H2V-1H-1V-6H2V-10H4V-4H1V-2H4V6H0Z'),x*.65));
   return steam(224)+steam(231)+steam(265)+many(4,i=>at(220+i*5,66,move('flame',path('#ff8b38','M-2 0L0 -5L2 0Z')+rect(-1,-2,2,2,gold),i*.18)))+
     at(189,68,move('flip',rect(-19,-5,32,3,ink)+rect(-16,-2,26,5,ink)+rect(-14,-2,23,2,'#5c6576')+rect(12,-8,14,4,ink)+
     many(7,i=>move('toss',rect(-14+4*i,-8,4,3,['#ffce47','#ef5942','#7fcb52'][i%3]),i*.035))));
 }
 function school(){
   const head=(shirt,hair,t)=>move('bob',rect(-11,0,22,13,shirt)+rect(-7,-3,14,4,'#e79b72')+rect(-10,-15,20,14,hair)+rect(-8,-18,16,6,hair)+rect(-6,-19,6,2,hair)+rect(-7,-14,6,2,'#ffffff38'),t);
   const season=(S.wk.t||0)%4;
   return move('chalk','<path stroke="#fff7d2" stroke-width="1.6" fill="none" d="M188 44L198 28L209 44H188L198 36L209 44M215 35H221M218 32V38M226 30H238V43H226ZM244 34H251M244 39H251"/>')+
     at(261,37,move('bob',star(0,0,[gold,'#72f8cb','#ffa06a','#f2fbff'][season])))+
     at(171,79,head('#5278b9','#433036',1))+at(203,76,head('#ffb266','#272439',2))+
     move('bob',rect(215,57,4,16,'#ffa46b')+rect(214,54,6,6,'#faba80')+rect(215,64,5,13,'#ffb266'),2)+at(240,79,head('#469f96','#6d3f33',.4))+
     many(5,i=>move('petal',rect(69+i*8,24+i*4,3,2,['#ffd0ea','#caf090','#fd9854','#fcffff'][season]),i*.86));
 }
 function monitor(){
   return rect(122,25,95,50,'#568ee1')+rect(122,43,95,30,'#7abef5')+rect(122,56,95,15,'#9ad6ff')+
     path(ivory,'M126 39H130V36H133V34H139V37H144V40H126ZM183 34H186V32H193V34H198V36H183Z')+
     many(10,i=>at(122+10*i,i<5?63:55,rect(0,0,i===9?5:10,8,'#955a4b')+rect(0,0,i===9?5:10,3,'#7eda68')+rect(1,3,3,2,'#efac69')))+rect(172,63,45,8,'#744549')+rect(122,71,95,4,'#513744')+
     many(3,i=>move('bob',star(177+i*13,47-i%2*4,gold),i*.29))+
     move('play',at(132,62,rect(0,-8,10,7,ink)+rect(2,-10,6,10,ink)+rect(3,-9,4,7,'#66eadb')+rect(1,-7,8,4,'#19a8a9')+rect(4,-7,5,3,ink)+rect(5,-6,1,1,ivory)+rect(8,-6,1,1,ivory)));
 }
 function farm(){
   return rect(0,0,300,98,'#82cae6')+rect(0,32,300,16,'#b6e2e4')+
     move('drift',many(4,i=>at(6+i*81,22+i%2*11,path(ivory,'M0 7H6V3H14V0H24V5H30V7H36V10H0Z'))))+
     path('#588b91','M0 54L42 31L71 52L102 39L160 53L235 33L265 49L300 35V60H0Z')+
     path('#3a7265','M0 44L70 56L166 47L238 55L300 47V63H0Z')+
     rect(0,58,300,40,'#508943')+many(18,i=>path(i%2?'#aaca4c':'#e5db70',`M${i*18} 58h9l${i*20-157} 40h-23Z`))+
     at(92,42,rect(0,6,24,13,'#ce4d3e')+rect(8,10,8,9,ink)+rect(3,9,3,3,ivory)+rect(18,9,3,3,ivory)+path('#703f43','M-3 7L7 -2H18L27 7Z'))+
     many(5,i=>at(220+8*i,50-i%3*3,rect(3,3,2,10,'#624043')+rect(0,0,8,8,'#264f40')+rect(2,-3,4,5,'#448648')))+at(184,34,quad(1));
 }
 function diamond(){
   return rect(0,0,300,98,'#5ea7c7')+many(7,i=>rect(0,23+i*3,300,3,i%2?'#5b638c':'#8390b4'))+
     many(100,i=>rect(i*37%300,25+i*7%18,2,2,[ivory,gold,'#b5343c'][i%3]))+rect(0,44,300,7,'#254866')+
     rect(0,51,300,48,'#438160')+path('#c77546','M82 67L171 51L254 67L171 92Z')+path('#66ac65','M112 67L171 56L227 67L171 81Z')+
     rect(166,65,11,4,'#dd9965')+rect(228,65,6,3,ivory)+rect(104,65,6,3,ivory)+rect(168,53,6,3,ivory)+
     move('hit',rect(139,60,6,6,'white')+rect(139,61,2,3,'#cf3935')+rect(143,62,2,3,'#cf3935'));
 }
 function office(){
   const staff=(x,y,i)=>at(x,y,move('bob',rect(-9,-11,18,14,['#437e99','#ef8966','#639270','#865b99'][i])+
     rect(-6,-19,12,10,'#f9bc94')+rect(-7,-22,14,6,ink)+rect(-5,-23,10,2,ink)+rect(-7,-19,3,8,ink)+rect(-1,-15,1,2,ink)+rect(4,-15,1,2,ink),i*.85)+
     rect(-5,-9,17,11,ink)+rect(-4,-8,15,9,'#596885')+rect(3,-5,2,2,ivory)+rect(-8,1,20,2,ink));
   return many(Math.min(4,1+S.wk.level),i=>staff([211,126,240,96][i],68-i%2*3,i));
 }
 // Small effects use landmarks in the existing workplace atlas.
 function detail(id){
   const glints=(x,y)=>many(4,i=>move('shine',at(x+i*16,y+i*17%25,star(0,0,i%2?ivory:gold),.45+i%3*.2),i*.6));
   const notes=many(3,i=>move('music',at(155+i*23,50,path(i%2?gold:ivory,'M0 0H5V-9H10V-7H7V2H5V4H0Z')),i*1.2));
   const heart=move('bob',path('#e94d67','M183 32H188V35H190V32H195V34H197V39L189 46L181 39V34H183Z')+rect(184,34,3,2,ivory));
   const cloud=move('drift',at(155,27,path('#fffbea','M-9 8H-5V4H0V0H9V3H12V6H18V9H-9Z')));
   const steam=[0,1,2].map(i=>at(185+i*8,48,move('steam',path(ivory,'M0 0H2V-4H0V-9H-2V-2H0Z'),i*.6))).join('');
   const page=at(191,48,move('bob',rect(-14,-10,29,19,'#733f32')+rect(-13,-11,26,18,ivory)+rect(0,-10,1,17,'#d59865')+many(3,i=>rect(-10,-7+4*i,8,1,'#98745d')+rect(3,-7+4*i,8,1,'#98745d'))));
   const signal=at(196,39,rect(-20,-10,40,20,'#15384c')+move('pulse','<path d="M-18 0H-8L-5 -4L-2 5L1 -8L5 3L9 0H18" stroke="#74ffca" stroke-width="1.6" fill="none"/>'));
   switch(id){
    case 'ceo':return office();
    case 'doctor':case 'nurse':return signal;
    case 'pharmacist':case 'biologist':return many(6,i=>move('music',rect(182+i*9,50+i%2*6,3,3,i%2?'#42f3d2':ivory),i*.55));
    case 'firefighter':case 'police':return move('shine',rect(id==='police'?246:229,id==='police'?60:55,6,2,'#ff9460'))+glints(id==='police'?202:177,41);
    case 'creator':case 'actor':case 'announcer':case 'reporter':return at(191,34,move('shine',rect(0,0,5,5,'#f33f53'))+rect(7,0,2,5,ivory)+rect(11,0,2,5,ivory)+rect(15,0,2,5,ivory));
    case 'gamer':case 'idol':case 'magician':return glints(110,27)+glints(179,38)+many(6,i=>move('flash',star(113+23*i,46+i%3*10),i*.56));
    case 'voice':case 'musician':return notes;
    case 'pettrainer':case 'vet':case 'zookeeper':case 'counselor':case 'socialworker':return heart;
    case 'librarian':case 'lawyer':case 'civil':case 'politician':case 'novelist':return page;
    case 'baker':return at(72,0,steam)+glints(116,46);
    case 'travel':case 'pilot':case 'attendant':return at(165,26,move('plane',path(ivory,'M0 0H9L4 -7H8L15 0H23L25 2H15L8 9H4L9 2H0L-3 -4H0Z')));
    case 'weather':return cloud+many(5,i=>move('mist',rect(150+6*i,39,1,4,'#b4eaff'),i*.45));
    case 'climate':case 'soldier':return cloud;
    case 'smartfarm':return many(6,i=>move('petal',rect(165+i*13,30,2,4,'#b3faff'),i*.6));
    case 'ai':case 'robot':case 'profiler':return move('scan',rect(147,29,65,1,'#80fdff'))+glints(163,32);
    case 'astronaut':return move('plane',star(148,36))+glints(155,33);
    case 'designer':case 'webtoon':case 'animator':case 'architect':return at(205,48,move('pen',path('#ffbf4a','M0 0L14 -14L17 -11L3 3L-2 5Z')+rect(13,-13,4,4,'#ee6767')+rect(-2,3,2,2,ink)));
    case 'store':case 'makeup':case 'hairdresser':return glints(153,34)+glints(196,45);
    default:return glints(159,32);
   }
 }
 // Select only scenes recorded during this playthrough. Older saves can have no
 // workplace, fork or project records, or finish at high school.
 function montage(){
   const cards=[];
   const put=(age,label,caption,id,place)=>{
     if(caption)cards.push({age,label,caption,id,place});
   };
   const dream=job(S.childDream);
   if(dream)put(8,'어릴 적 꿈',dream.name,null,'young');
   const grad=Object.values(S.grad?.pick||{}).filter(p=>p?.age&&p.t).sort((a,b)=>b.age-a.age)[0];
   if(grad)put(grad.age,grad.school+' 졸업',grad.t,null,'school');
   else if(S.dream&&job(S.dream))put(19,'학교에서 키운 꿈',job(S.dream).name,null,'school');
   const w=S.wk;
   if(w?.job){
     const id=w.jobs?.[0]||w.job,wp=S.wp?.[id],first=wpPlace(id,wp?.hist?.[0]??wp?.k);
     if(wjob(id))put(20,'직업 생활',[wjob(id).name,first?.name].filter(Boolean).join(' · '),id);
     const fork=(S.forkHist||[]).filter(h=>h.kind==='fork'&&h.t&&wjob(h.job)).at(-1);
     if(fork)put(fork.age,fork.age+'살의 선택',fork.t,fork.job,'choice');
     const work=Object.entries(S.works||{}).flatMap(([id,v])=>(v.list||[]).map(o=>({...o,id})))
       .filter(o=>o.n&&wjob(o.id)).sort((a,b)=>b.age-a.age)[0];
     if(work)put(work.age,work.age+'살 · '+(WO[work.id]?.what||'대표작').replace(/^첫 /,''),'「'+work.n+'」',work.id,'made');
     const change=(S.log||[]).find(e=>e.t?.includes(' 은퇴 → '));
     if(change&&w.secondName&&wjob(w.job))put(change.age,change.age+'살의 새 출발',change.t.split(' 은퇴 → ').pop(),w.job);
     if(S.rt){
       const r=S.rt,second=(S.log||[]).find(e=>e.t?.includes('두 번째 직업:'));
       const memory=second?.t.split('두 번째 직업:').pop().trim();
       put(r.lastAge||Math.max(60,r.base||0),'인생 2막',memory||
         [(r.vol>0?'봉사 '+r.vol+'번':''),(r.learn>0?'새로운 배움 '+r.learn+'번':'')].filter(Boolean).join(' · ')||
         (wjob(w.job)?.name+' 생활을 마치고 은퇴'),null,'later');
     }
   }
   if(cards.length<2)return;
   const reel=document.createElement('section');
   reel.className='gl-reel';reel.setAttribute('aria-label','내 인생의 장면들');
   for(const [n,card] of cards.sort((a,b)=>a.age-b.age).entries()){
     const print=document.createElement('figure'),picture=document.createElement('div');
     print.style.setProperty('--order',n);
     picture.className='gl-photo gl-'+(card.place||'job');
     if(card.id)window.gPaintWorkplace(picture,card.id);
     if(card.place==='made'||card.place==='choice'){
       const sign=rect(145,17,10,80,'#553a37')+rect(147,18,5,77,'#d59051')+
         path('#573944','M103 22H182L197 35L182 48H103ZM112 51H192V77H112L97 64Z')+
         path('#ffd478','M106 25H181L192 35L181 45H106Z')+path('#66ccae','M113 54H189V74H113L102 64Z')+
         path('#40313c','M125 32H159V27L169 35L159 43V38H125ZM169 61H135V56L125 64L135 72V67H169Z');
       const book=rect(110,20,80,58,ink)+rect(113,23,74,51,'#dbab62')+rect(115,19,70,51,ivory)+rect(148,19,4,52,'#d6b397')+
         many(4,i=>rect(120,29+9*i,22,3,'#a47454')+rect(158,29+9*i,20,3,'#a47454'))+
         path('#f1962e','M154 59L191 22L198 29L161 66L151 69Z')+rect(191,21,8,8,'#e64a53')+rect(151,65,5,5,ink)+star(107,24);
       picture.insertAdjacentHTML('beforeend',svg(card.place==='made'?book:sign));
     }else picture.insertAdjacentHTML('beforeend',window.gLifePortrait(card.age,card.id));
     picture.setAttribute('aria-hidden','true');
     const caption=document.createElement('figcaption'),title=document.createElement('b');
     title.textContent=card.label;
     caption.append(title,document.createTextNode(card.caption));
     print.append(picture,caption);
     reel.append(print);
   }
   const room=$app.querySelector('section.grm');
   if(room)room.before(reel);
 }
 const end=renderEnd;
 renderEnd=function(){
   const result=end.apply(this,arguments);
   montage();
   return result;
 };
 function decorate(){
   let world=$app.querySelector('.stage-work .gs-view .gw-world:not(.gl-ready)');
   if(!world||!S?.wk?.job)return;
   const service=S.phase==='wkEvent'&&S.wk.ev==='gmil';
   const id=service?'soldier':S.wk.job,k=S.wp?.[id]?.k;
   if(service){
     const scene=world.parentElement;
     scene.querySelector('.gs-name span').textContent='군 복무';
     world.remove();
     window.gPaintWorkplace(scene,id);
     world=scene.querySelector('.gw-world');
   }
   const art={athlete:()=>S.flags?.sportBaseball?diamond():pitch(),drone:()=>k===1?farm():k===0||k===2?sky(k):'',chef:kitchen,teacher:school,gamedev:monitor};
   world.classList.add('gl-ready');
   const body=art[id]?art[id]():detail(id);
   if(body)world.insertAdjacentHTML('beforeend',svg(body));
 }
 new MutationObserver(decorate).observe($app,{childList:true,subtree:true});
 decorate();
})();
