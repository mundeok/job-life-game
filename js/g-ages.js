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
 function regalia(id,level,team){
   const trim=['#bed5f0','#66e3da','#ffbd51','#ffe68e'][level];
   const badge='<path fill="#283555" d="M27 5H36V10L32 12L27 10Z"/>'+
     '<path fill="'+trim+'" d="M28 6H35V9L32 11L28 9Z"/>'+
     '<path fill="#253454" d="M30 7H33V9H30Z"/>';
   const sash='<path fill="'+trim+'" d="M7 5H15V7H7ZM33 5H41V7H33Z"/>';
   const star='<path fill="#fff3ae" d="M11 4H13V6H15V8H13V10H11V8H9V6H11Z"/>';
   if(team)return '<path fill="#d9334c" d="M0 0H48V12H0Z"/><path fill="#203155" d="M0 0H18L7 12H0ZM48 0H30L41 12H48Z"/>'+
     '<path fill="white" d="M14 1H16L6 12H4ZM32 1H34L44 12H42ZM28 5H35V10H28Z"/><path fill="#eb3446" d="M30 6H33V8H30Z"/><path fill="#27469b" d="M30 8H33V9H30Z"/>'+star;
   if(id==='athlete'&&level===2)return '<path fill="#ffc632" d="M3 7H12V10H3Z"/>'+badge;
   return ['' ,badge,sash+badge,sash+badge+star][level];
 }
 function uniform(id,current){
   const level=current?Math.min(3,Math.max(0,S.wk.level||0)):0;
   const team=current&&id==='athlete'&&(level===3||S.pro?.nat>0);

   const d=wardrobe.get(id);if(!d)return '';
   const {type,a,b,k,label}=d;
   const path=(fill,p)=>'<path fill="'+fill+'" d="'+p+'"/>';
   const pair=(p,c=b)=>path(c,p)+'<g transform="translate(48 0) scale(-1 1)">'+path(c,p)+'</g>';
   const white='#fff7e9',ink='#26344b';
   const pattern={
     lab:pair('M16 1h4l4 5v6h-3l-6-6h3z')+path(ink,'M30 8h6v1h-6z'),
     scrub:pair('M17 1h3l4 4v4z')+path(white,'M32 5h2v2h2v2h-2v2h-2V9h-2V7h2z'),
     vest:pair('M12 3h3v9h-3z M16 8h5v2h-5z')+path(ink,'M23 4h2v8h-2z'),
     cargo:pair('M9 5h8v2H9z M12 8h7v4h-7z')+pair('M14 8h2v1h-2z',white),
     knit:pair('M14 2h4l6 5v3z M7 10h10v1H7z'),
     sport:pair('M10 3h3l-6 9H4z M15 2h2l-6 10H9z')+path(b,'M29 6h5v4l-3 2-2-2z'),
     track:pair('M6 6h12v2H6z M12 3h7v1h-7z')+path(white,'M23 3h2v9h-2z'),
     suit:pair('M15 1h5l4 4v7h-2z',white)+path(b,'M22 4h4l-1 3 2 5h-6l2-5z M31 7h5v1h-5z'),
     hood:pair('M11 2h8l5 5v2L11 5z M17 6h2v5h-2z'),
     bib:pair('M11 3h5v6h-5z')+path(b,'M11 7h26v5H11z')+pair('M13 7h2v2h-2z',white),
     rank:pair('M7 5h9v1H7z M8 3h8v1H8z M12 8h5v2h-5z')+path(white,'M20 2h8l-4 10z'),
     rescue:pair('M4 7h19v3H4z M11 3h4v9h-4z')+path(ink,'M23 4h2v8h-2z'),
     scarf:path(b,'M15 1h5l5 4 9-4-7 6 6 5h-7l-3-5-9-3z'),
     show:pair('M16 2l8 3v3l-8 2z M8 6h2v4H8z M7 7h4v2H7z')+path(white,'M23 5h2v3h-2z'),
     chef:pair('M17 2h3v10h-1V4h-2z M13 6h2v2h-2z M13 10h2v2h-2z')
   };
   const tool=current&&id==='athlete'&&S.flags?.sportBaseball
     ? '<span class="gtool" role="img" aria-label="야구공" style="background-image:none"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12" fill="white" stroke="#273b4f" stroke-width="1.5"/><path d="M6 5Q16 14 6 23M22 5Q12 14 22 23" fill="none" stroke="#ce3d43" stroke-width="2" stroke-dasharray="2 1"/></svg></span>'
     : `<span class="gtool" role="img" aria-label="${label}" style="background-position:${k%8*100/7}% ${Math.floor(k/8)*100/7}%"></span>`;
   return `<span class="ga-shirt gwear" data-uniform="${id}" data-level="${level}"><svg viewBox="0 0 48 12" preserveAspectRatio="none" aria-hidden="true" shape-rendering="crispEdges">${path(a,'M0 0h48v12H0z')}${pattern[type]}${regalia(id,level,team)}</svg></span>${tool}`;
 }
 function face(g,i,j,current=false){
   const row=Math.floor(i/4)+(g==='남자'?2:0);
   const dress=j&&i>=4&&(i<=6||current);
   const last=current&&S.rt&&wardrobe.get(S.wk?.job);
   const pin=last?`<span class="gtool gl-pin" role="img" aria-label="은퇴 기념 배지 · ${last.label}" style="background-position:${last.k%8*100/7}% ${Math.floor(last.k/8)*100/7}%"></span>`:'';
   return `<span class="ga-face" style="background-position:${i%4*100/3}% ${row*100/3}%">${dress?uniform(j.id,current):pin}</span>`;
 }
 // Same wardrobe in the room and the closing album. Preview portraits stay independent of S.
 window.gLifePortrait=(age,id)=>face(S.gender,stage(age),id?wjob(id):null);
 window.gLifeUniform=()=>S.wk?.job?uniform(S.wk.job,true):'';
 const now=()=>S.rt?Math.max(60,rtAge()):S.wk?wkAge():S.ya?yaAge():S.phase==='child'?parseInt(CHILDHOOD[S.childStep].age):S.turn<0?0:ageOf(S.turn);
 const inService=()=>S.phase==='wkEvent'&&S.wk?.ev==='gmil';
 const jobNow=()=>S.wk?.job&&!S.rt?wjob(inService()?'soldier':S.wk.job):null;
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
   const limit=demo?7:stage(now());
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
     d.querySelector('.ga-hero').innerHTML=face(gender,idx,career,!demo&&idx===limit)+'<b>'+labels[idx]+(career?' · '+career.icon+' '+esc(career.name):'')+'</b>';
     d.querySelector('.gj-town')?.remove();
     if(window.gGrowthTown)d.querySelector('.ga-track').insertAdjacentHTML('beforebegin',window.gGrowthTown(ages[idx],career?.id));
     d.querySelectorAll('.ga-track button').forEach((el,i)=>{
       el.setAttribute('aria-pressed',String(i===idx));
       el.innerHTML=face(gender,i,(demo?i>=5:i===limit)&&chosen,!demo&&i===limit)+'<span>'+ages[i]+'살~</span>';
     });
   };
   for(let i=0;i<=limit;i++){
     const el=document.createElement('button');el.dataset.a="growthPage";el.dataset.v=i;el.onclick=()=>{idx=i;draw()};d.querySelector('.ga-track').append(el);
   }
   if(demo){sex.onchange=()=>{gender=sex.value;draw()};work.onchange=()=>{if(idx!==6)idx=5;draw()}}
   draw();d.onclose=()=>d.remove();d.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('.ga-me'))album(false)});
 function add(){
   const bar=$app.querySelector('.life-home .cover-actions');
   if(!bar||bar.querySelector('.ga-open'))return;
   const b=document.createElement('button');b.dataset.a="growthDemo";b.className="btn ga-open";b.textContent='성장 앨범';b.onclick=()=>album(true);bar.append(b);
 }
 add();new MutationObserver(add).observe($app,{childList:true});
})();
