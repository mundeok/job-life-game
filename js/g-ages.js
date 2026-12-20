'use strict';
(()=>{
 const ages=[0,2,8,14,20,26,45,60], labels=['아기','어린이','초등학생','중고등학생','청년','어른','중년','노년'];
 const stage=n=>ages.filter(x=>n>=x).length-1;
 const wardrobe=new Map(`doctor lab f4fafc 218e91 청진기
nurse scrub 51afad efffff 주사기
pharmacist lab fffff0 64aa55 약병
vet scrub 4386c3 9ce7f1 고양이
pettrainer vest 3b7259 f2bd60 강아지
zookeeper cargo a3ad66 5c7043 기린
teacher knit b46747 fdeaba 교재와연필
librarian knit 40746a d9ce95 책더미
counselor knit 9270a8 ffe6f0 마음말풍선
socialworker vest 2b937f ffed96 도움의손길
smartfarm bib 779951 f1bc4f 딸기
climate cargo 258491 dbf187 풍력발전기
athlete sport c63c48 ffffff 축구공
coach track 214474 ffc454 작전판
gymceo sport 333344 4ee8a2 아령
peteacher track 226b61 f5fbf4 농구공
front suit 34445a b8513b 우승컵
gamer sport 332862 4bd7ee 게임패드
escoach track 403d5e d388ff 헤드셋
caster hood 8655cf ffa8d8 웹캠
commentator suit 263962 ee8e35 중계마이크
gamedev hood 286299 8ae9d4 게임화면
ai hood 343952 8dcfff 인공신경망
robot lab e5edf8 435cad 로봇
police rank 223960 f4c248 경찰배지
firefighter rescue b73626 f8e758 소방차
soldier cargo 627445 34442d 군용헬멧
civil suit 3b5d73 67c4ad 민원서류
politician suit 222947 965bc0 의사당
lawyer suit 27202c a83149 정의의저울
profiler vest 28445b f0d26a 돋보기
biologist lab ffffff 529b75 현미경
weather knit 4178a1 f0f5ff 비구름
drone rescue 444d56 ff9d38 드론
pilot rank 172338 f8ce62 비행기
attendant scarf 467a92 f3a677 여행가방
creator hood dd604c fce979 촬영카메라
webtoon hood 3d4165 ff9cc8 액정태블릿
novelist knit 9e7152 f7deac 만년필
animator bib 445ca3 e4a256 필름
musician hood 282543 dba3fc 건반
voice scarf 6c425a f7b9a8 녹음마이크
announcer suit 2a5096 6bd1d8 뉴스화면
reporter vest 48546a e6a352 취재카메라
idol show b74283 fce499 무대마이크
actor scarf 293a50 f4e2c5 슬레이트
magician show 352351 e1335b 마술모자
designer scarf 803b59 f3d577 마네킹
chef chef f9f5ed 303a47 프라이팬
baker chef f3dbb4 90412c 빵
hairdresser bib 262534 c68fcd 미용가위
makeup bib 69304b f9c9db 화장솔
store vest 266caf c2f276 계산대
architect cargo d69843 885833 삼각자
office suit 435975 5a90d6 노트북
ceo suit 253747 d5aa51 성장그래프
travel scarf 197974 fed65f 지구본
astronaut rescue ebf0f9 357bc0 우주헬멧`.split('\n').map((line,k)=>{const [id,type,a,b,label]=line.split(' ');return [id,{type,a:'#'+a,b:'#'+b,label,k}]}));
 window.gCoatColor=id=>wardrobe.get(id)?.a;
 window.gToolIndex = id => wardrobe.get(id)?.k;
 // 어깨의 중심, 옷깃의 높이, 목의 반너비. 그림 한 칸을 314 단위로 본다.
 const fit={
   4:[170,239,30],5:[168,232,31],6:[161,235,31],7:[165,238,32],
   12:[168,219,37],13:[162,216,42],14:[160,214,42],15:[164,216,42]
 };
 // 오른쪽과 왼쪽이 같은 옷깃은 한쪽만 그린다. 옷장에서도 같은 재단을 쓴다.
 function outfit(type,a,b,level,team,armband,n){
   const ink='#4f342c',paper='#fff9eb',shade='#25193933',light='#fff6c955';
   const path=(d,c,edge=ink,w=.64)=>`<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
   const line=(d,c=ink,w=.72)=>path(d,'none',c,w);
   const both=s=>s+`<g transform="translate(120 0) scale(-1 1)">${s}</g>`;
   const snap=(x,y,c=paper)=>`<circle cx="${x}" cy="${y}" r="1.18" fill="${c}" stroke="${ink}" stroke-width=".46"/>`;
   const [x,y,half]=fit[n]||[157,222,32];
   const collar=both(path('M48 1Q51 7 60 15L55 19 43 9Z',paper));
   const tie=path('M55 15L60 13 65 15 62 21 65 34H55L58 21Z',b)+line('M58 21H62');
   const zip=line('M60 15V34',ink,1.8)+line('M60 15V34',paper,.65)+path('M59 16H61V21H59Z',b);
   const chest=path('M74 19H89V28L81 31 74 28Z',shade)+line('M74 21H89',light,1.3);
   const flap=both(path('M27 19H43V27L35 30 27 27Z',shade)+path('M27 18H43V22L35 24 27 22Z',b)+snap(35,21));
   const lapels=both(path('M48 1Q49 12 60 33L34 16 41 13 36 9 45 1Z',a)+line('M43 5 42 8 57 29',light,1.3));
   const tee=path('M47 5Q60 17 73 5L64 33H56Z',paper);
   const piping=both(path('M38 6L43 4 19 33H12Z',b));
   if(team){a='#bb263b';b='#fcf2db'}
   const cut={
     lab:()=>path('M47 5L60 13 73 5 61 34H59Z',b)+lapels+chest+line('M78 22V15M81 22V17',b,1.6),
     scrub:()=>both(path('M47 3L60 15V22L42 7Z',b))+chest+path('M79 21H82V24H85V27H82V30H79V27H76V24H79Z',paper,'none'),
     vest:()=>tee+both(path('M42 5H48L60 24V34H46Z',b))+flap+line('M60 24V34',ink,1.6),
     cargo:()=>collar+flap+line('M59 15V34')+snap(61,20)+snap(61,28),
     knit:()=>tee+both(path('M47 3Q49 8 60 20V26Q51 17 42 5Z',b))+line('M60 25V34')+snap(61,29),
     sport:()=>piping+both(path('M47 1Q50 8 60 13V17Q46 12 43 3Z',b))+
       (team?path('M70 16H85V26H70Z',paper)+snap(77.5,21,'#345683'):path('M73 18H85V24Q84 28 79 30Q74 28 73 24Z',b)),
     track:()=>both(path('M46 0V10L60 17V23L41 13 39 3Z',b)+line('M36 8L12 30',b,3))+zip,
     suit:()=>path('M47 4H73L60 35Z',paper)+tie+collar+lapels+line('M74 23L87 22',b,1.7),
     hood:()=>both(path('M48 1Q27 -1 26 6T60 18Q48 10 48 1Z',a)+line('M31 6Q40 5 56 16',light,1.4)+line('M52 18 51 28',b,1.6)+snap(51,28,b)),
     bib:()=>tee+both(path('M33 7L40 5 44 23H35Z',b))+path('M34 17H86L88 34H32Z',a)+both(snap(40,20,b))+line('M42 27H78',b,1.3),
     rank:()=>tie+collar+both(path('M18 15 37 6 40 10 22 19Z',ink)+line('M24 13L28 17M29 11L33 15',b,2))+line('M72 20H86',b,2),
     rescue:()=>both(path('M46 0L60 13V18L39 12 38 2Z',a)+path('M12 23H60V29H10Z',b))+zip,
     scarf:()=>tee+lapels+path('M44 3L62 13 75 5 69 17 81 30 69 27 61 19 48 31 50 18Z',b)+snap(61,16),
     show:()=>tee+lapels+path('M45 8L60 13 75 8V22L60 16 45 22Z',b)+snap(60,15,b)+both(line('M29 14 36 22',b,1.8)),
     chef:()=>path('M44 0Q60 11 76 0V12H44Z',a)+line('M44 1Q60 12 76 1M76 11H48V34',b,1.5)+both(snap(52,17,b)+snap(52,26,b))
   };
   let pins='';
   if(level){
     const trim=['','#b9e0ed','#5eebd9','#ffce58'][level];
     pins=path('M73 14H87V22L80 27 73 22Z',trim)+line('M77 19H83','#583b32',1.5);
     if(level>=2)pins+=both(line('M23 12 36 6',trim,2.7));
     if(level===3)pins+=path('M80 12L82 17 87 17 83 21 84 26 80 23 76 26 77 21 73 17 78 17Z',paper);
     if(armband)pins+=path('M4 27L18 30 17 34H1Z','#ffd038');
   }
   const body=path('M-5 42Q-2 19 12 14Q33 8 43 2L48 0Q60 13 72 0L77 2Q87 8 108 14Q122 19 125 42Z',a)+
     path('M48 0Q60 11 72 0L60 16Z','#ffdab1')+cut[type]()+both(line('M18 21 22 35M17 26 12 32',shade,1.3)+line('M10 19Q15 16 24 14',light,1.5))+pins;
   if(n==null)return `<svg viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
   return `<svg viewBox="0 0 314 314" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(${x} ${y}) scale(${Math.max(2.7,half/12)} ${(314-y)/32}) translate(-60 0)">${body}</g></svg>`;
 }
 function uniform(id,current,n){
   const level=current?Math.min(3,Math.max(0,S.wk?.level||0)):0;
   const team=current&&id==='athlete'&&(level===3||S.pro?.nat>0);
   const d=wardrobe.get(id);if(!d)return '';
   const {type,a,b,k,label}=d;
   const shirt=outfit(type,a,b,level,team,id==='athlete'&&level===2,n);
   const tool=current&&id==='athlete'&&S.flags?.sportBaseball
     ? '<span class="gtool" role="img" aria-label="야구공" style="background-image:none"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12" fill="white" stroke="#273b4f" stroke-width="1.5"/><path d="M6 5Q16 14 6 23M22 5Q12 14 22 23" fill="none" stroke="#ce3d43" stroke-width="2" stroke-dasharray="2 1"/></svg></span>'
     : `<span class="gtool" role="img" aria-label="${label}" style="background-position:${k%8*100/7}% ${Math.floor(k/8)*100/7}%"></span>`;
   return `<span class="ga-shirt gwear" data-uniform="${id}" data-level="${level}">${shirt}</span>${tool}`;
 }
 function face(g,i,j,current=false){
   const row=Math.floor(i/4)+(g==='남자'?2:0),n=row*4+i%4;
   const dress=j&&i>=4&&(i<=6||current);
   const last=current&&S.rt&&wardrobe.get(S.wk?.job);
   const pin=last?`<span class="gtool gl-pin" role="img" aria-label="은퇴 기념 배지 · ${last.label}" style="background-position:${last.k%8*100/7}% ${Math.floor(last.k/8)*100/7}%"></span>`:'';
   return `<span class="ga-face" data-portrait="${n}" style="background-position:${i%4*100/3}% ${row*100/3}%">${dress?uniform(j.id,current,n):pin}</span>`;
 }
 // Same wardrobe in the room and the closing album. Preview portraits stay independent of S.
 window.gLifePortrait=(age,id)=>face(S.gender,stage(age),id?wjob(id):null);
 window.gLifeUniform=()=>S.wk?.job?uniform(S.wk.job,true):'';
 function now(){
   if(S.rt)return S.phase==='lifeLast'?S.rt.lastAge:rtAge();
   if(S.wk)return wkAge();
   if(S.ya)return yaAge();
   if(S.phase==='child')return parseInt(CHILDHOOD[S.childStep].age,10);
   return S.turn<0?0:ageOf(S.turn);
 }
 const inService=()=>S.wk?S.phase==='wkEvent'&&S.wk.ev==='gmil':!!S.ya&&isMil();
 function jobNow(){
   if(S.rt||S.wk?.paused)return null;
   const id=inService()?'soldier':S.wk?S.wk.job:S.ya?.job;
   return id?wjob(id):null;
 }
 const previous=hud;
 hud=function(){
   const h=previous.apply(this,arguments),i=stage(now()),j=jobNow();
   return h.replace(/<div class="avatar">[^<]*<\/div>/,()=>`<button type="button" data-a="myGrowth" class="avatar ga-me" aria-label="내 성장 앨범">${face(S.gender,i,j,!inService())}${j?'<span class="ga-badge">'+j.icon+'</span>':''}</button>`);
 };
 const birth=renderBirth;
 renderBirth=function(){
   const r=birth.apply(this,arguments);
   $app.querySelector('.reveal')?.insertAdjacentHTML('beforebegin','<div class="ga-new">'+face(S.gender,0)+'</div>');
   return r;
 };
 function album(demo){
   if(document.querySelector('.ga-dialog')) return;
   const jobs=[...new Map([...JOBS,OFFICE,...Object.values(SIDE_JOBS)].map(j=>[j.id,j])).values()];
   const age=demo?null:now(),limit=demo?7:stage(age);
   let gender=demo?'여자':S.gender, idx=demo?2:limit;
   const d=document.createElement('dialog');d.className='ga-dialog';d.setAttribute('aria-label','성장 앨범');
   d.innerHTML=`<form method="dialog"><button data-a="growthClose" class="btn">닫기</button></form><h2>${demo?'미래의 내 모습':esc(S.name)+'의 성장 앨범'}</h2>
   ${demo?'<div class="ga-tools"><select aria-label="주인공"><option>여자</option><option>남자</option></select><select aria-label="직업">'+jobs.map(j=>'<option value="'+j.id+'">'+j.icon+' '+esc(j.name)+'</option>').join('')+'</select></div>':''}
   <div class="ga-hero" aria-live="polite"></div><div class="ga-track"></div>`;
   document.body.append(d);
   const [sex,work]=d.querySelectorAll('select');
   const draw=()=>{
     const chosen=demo?jobs.find(j=>j.id===work.value):jobNow();
     const career=idx>=4&&(demo?idx>=5&&idx<=6:idx===limit)&&chosen;
     d.querySelector('.ga-hero').innerHTML=face(gender,idx,career,!demo&&idx===limit&&!inService())+'<b>'+(!demo&&idx===limit?age+'살 · ':'')+labels[idx]+(career?' · '+career.icon+' '+esc(career.name):'')+'</b>';
     d.querySelector('.gj-town')?.remove();
     if(window.gGrowthTown)d.querySelector('.ga-track').insertAdjacentHTML('beforebegin',window.gGrowthTown(ages[idx],career?.id));
     d.querySelectorAll('.ga-track button').forEach((el,i)=>{
       el.setAttribute('aria-pressed',String(i===idx));
       el.setAttribute('aria-label',ages[i]+'살부터 '+labels[i]);
       el.innerHTML=face(gender,i,(demo?i>=5:i===limit)&&chosen,!demo&&i===limit&&!inService())+'<span>'+ages[i]+'살~</span>';
     });
   };
   for(let i=0;i<=limit;i++){
     const el=document.createElement('button');el.dataset.a="growthPage";el.dataset.v=i;el.onclick=()=>{idx=i;draw()};d.querySelector('.ga-track').append(el);
   }
   if(demo){sex.onchange=()=>{gender=sex.value;draw()};work.onchange=()=>{if(idx!==6)idx=5;draw()}}
   draw();d.onclose=()=>d.remove();d.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('.ga-me'))album(false)});
 // 선택 버튼과 장면의 주인공이 같은 모습으로 이어진다.
 let lastGame,lastStep;
 function add(){
   for(const btn of $app.querySelectorAll('[data-a="gender"]')){
     if(!btn.querySelector('.ga-face'))btn.insertAdjacentHTML('afterbegin',face(btn.dataset.v,2));
   }
   const game=$app.querySelector('.life-game');
   if(game&&S&&game.querySelector('.hud .ga-me')){
     const step=stage(now());
     if(lastGame===S&&step>lastStep)game.classList.add('ga-grown');
     lastGame=S;lastStep=step;
   }

   const bar=$app.querySelector('.life-home .cover-actions');
   if(!bar||bar.querySelector('.ga-open'))return;
   const b=document.createElement('button');b.dataset.a="growthDemo";b.className="btn ga-open";b.textContent='성장 앨범';b.onclick=()=>album(true);bar.append(b);
 }
 add();new MutationObserver(add).observe($app,{childList:true});
})();
