'use strict';
(()=>{
 const {box:r,path,at,repeat:many,svg,star,person,ink,paper,gold,red,tops,seed}=window.gPixels;

 // An existing contact keeps the same face through school, work and retirement.
 function contact(v){
   const {hair,face,color,acc}=v.look||{};
   const n=seed([v.name,hair,face,acc].join('|'));
   const coat=tops[Math.abs(color??n)%tops.length];
   const pose=v.age<14?'book':v.age<20?'wave':v.kind==='sasu'?'point':v.kind==='junior'?'book':'';
   const crop=v.age<14 ? .79 : v.age<20 ? .9 : 1;
   return svg(at(15,33,person(n,coat,pose,v.age),crop),32,32);
 }
 // 화면을 열 때마다 기존 순서로 배정한다. 같은 번호가 나오면 비어 있는 다음 얼굴을 쓴다.
 // 친구가 짝꿍이 되거나, 가까운 순서가 바뀌어도 먼저 만난 사람의 얼굴은 유지된다.
 function identity(v){
   const used=new Set(),book=S?.bond;
   const index=p=>{
     const look=p.look||bondLook(p.name);
     let n=seed([p.name,look.hair,look.face,look.acc].join('|'))%10;
     for(let i=0;i<10&&used.has(n);i++)n=(n+1)%10;
     return n;
   };
   for(const pid of book?.order||[]){
     if(pid===v.pid)break;
     const p=book.p[pid];
     if(p)used.add(index(p));
   }
   return index(v);
 }
 const chapter=age=>age<14?0:age<20?1:age<40?2:age<60?3:4;
 function face(v,age=v.age){
   const n=identity(v),k=chapter(age);
   return `<span aria-hidden="true" class="gj-face" data-look="${n}" data-age-step="${k}" style="--fx:${k*25}%;--fy:${n%5*25}%">${contact({...v,age})}</span>`;
 }
 function personAt(pid,at=bondNowAge()){
   const p=S.bond?.p?.[pid];
   if(!p)return null;
   return {...p,age:Math.max(1,at+(p.older||0))};
 }
 function pair(v){
   const first=v.since+(S.bond?.p?.[v.pid]?.older||0);
   const two=first>0&&chapter(first)<chapter(v.age);
   return (two?'<span class="gj-first">'+face(v,first)+'<small>첫 만남</small></span>':'')+
     '<span class="gj-now">'+face(v)+(two?'<small>지금</small>':'')+'</span>';
 }
 const portrait=bondPortrait;
 bondPortrait=function(v){
   const html=portrait.call(this,{...v,look:v.look||bondLook(v.name)});
   return html.replace(/>([^<>]*)<\/div>$/,()=> '>'+pair(v)+'</div>');
 };
 function group(ids,age){
   const people=ids.map(pid=>personAt(pid,age)).filter(Boolean);
   if(!people.length)return '';
   return '<div class="gj-group">'+people.map(p=>'<span>'+face(p)+'<b>'+esc(p.name)+'</b></span>').join('')+'</div>';
 }

 // 내 수첩이 모달로 열린 휴대폰에서도 인연 수첩을 그 위에 연다.
 const openBook=ACTIONS.bondOpen,closeBook=ACTIONS.bondClose;
 ACTIONS.bondOpen=function(){
   openBook.apply(this,arguments);
   const old=document.querySelector('.bond-book');
   if(!old)return;
   const paper=old.querySelector('.bond-paper'),head=paper.querySelector('.bond-head');
   const meet=S.bond?.meet;
   if(meet?.k==='photo'&&Array.isArray(meet.who)){
     const photos=group(meet.who,meet.age);
     if(photos)head.insertAdjacentHTML('afterend','<section class="gj-kept"><b>'+esc(String(meet.age))+'살 생일에 남긴 사진</b>'+photos+'</section>');
   }
   if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
   const d=document.createElement('dialog');
   d.className='bond-book';
   d.setAttribute('aria-label','인연 수첩');
   d.append(paper);
   old.replaceWith(d);
   d.addEventListener('close',()=>d.remove(),{once:true});
   d.showModal();
 };
 ACTIONS.bondClose=function(){
   document.querySelector('dialog.bond-book[open]')?.close();
   closeBook.apply(this,arguments);
 };

 // 현재 장면이 이미 정한 인물만 읽는다. 사건 생성이나 친구 추첨을 되풀이하지 않는다.
 function guest(){
   const w=S.wk,ev=w?.ev;
   if(S.phase==='event'&&S.cur?.kind==='event'){
     if(/^rvMeet[23]?$/.test(S.cur.id)){
       const pre=S.rival||UI.rvPre;
       return personAt('rv')||(pre&&{pid:'rv',name:pre.name,age:bondNowAge()});
     }
     if(['desk_0','fight','transfer','dSecret'].includes(S.cur.id))return personAt('f'+S.cur.friend);
   }
   if(S.phase==='yaEvent'&&S.ya?.ev==='ya_sasu'||S.phase==='wkEvent'&&ev==='ss'){
     return personAt('ss')||(S.sasu&&{pid:'ss',name:S.sasu.name,age:bondNowAge()+6});
   }
   if(S.phase!=='wkEvent')return;
   if(/^rv:/.test(ev))return personAt('rv');
   if(ev==='ssb')return personAt('jr')||(S.sasu?.rk&&{pid:'jr',name:S.sasu.rk,age:bondNowAge()-8});
   if(ev==='wk_bondCall'||ev==='wk_bondTogether')return personAt('f'+w.evFriend);
 }
 function encounters(){
   if(!S)return;
   const card=$app.querySelector('#play .event-card');
   if(!card||card.querySelector('.gj-face'))return;
   if(S.phase==='rtEvent'&&S.rt.ev==='rt_bondMeet'){
     const frame=card.querySelector('.g-frame-2');
     if(!frame)return;
     const ids=(S.bond?.order||[]).filter(id=>{
       const p=S.bond.p[id],f=p&&S.friends?.[p.fi];
       return p&&!(f?.moved&&f.score<20);
     });
     const html=group(ids,bondNowAge());
     if(html){
       frame.classList.add('gj-meeting');
       frame.removeAttribute('role');
       frame.removeAttribute('aria-label');
       frame.innerHTML=html;
     }
     return;
   }
   if(S.phase==='rtBondWith'||S.phase==='rtGoal'){
     for(const el of card.querySelectorAll('[data-a="bondWith"],.bond-with')){
       const p=personAt(el.dataset.v||S.rt?.goal2?.with);
       if(p)el.insertAdjacentHTML('afterbegin',face(p));
     }
     return;
   }
   const v=guest(),title=card.querySelector('h2');
   if(v&&title)title.insertAdjacentHTML('afterbegin',face(v));
 }
 // 메인 화면과 내 수첩. 선택 효과는 읽지 않고 지금 가진 값만 보여 준다.
 const navIcons={
   book:['도감','M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21M6 9L9 10M15 10L18 9'],
   home:['처음','M2 11L12 3 22 11M5 9V21H10V14H14V21H19V9'],
   gRoom:['내 방','M3 21H21M6 21V4L17 2V21M17 5H20V21M13 12H14']
 };
 const icon=d=>`<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
 function resources(){
   const cash=Math.round((S.wallet?.cash||0)+(S.wallet?.savings||0));
   const money=cash>=10000&&cash%10000===0?won(cash):cash.toLocaleString('ko-KR')+'원';
   const book=icon('M5 3H20V21H5ZM3 7H7M3 12H7M3 17H7M11 8H16M11 12H15');
   const values=['health','happy','social'].map((id,i)=>{
     const v=Number(S.life?.[id])||0;
     return `<span class="gj-life ${v<30?'gj-low':''}"><span>${['건강','행복','관계'][i]}</span><b>${v}</b></span>`;
   }).join('');
   return `<span class="gj-cash"><span>쓸 수 있는 돈</span><b>${money}</b></span>${values}<span class="gj-link">${book}내 수첩</span>`;
 }
 function showResources(button){
   const info=resources();
   if(button.innerHTML===info)return;
   button.innerHTML=info;
   button.setAttribute('aria-description', [...button.querySelectorAll('.gj-cash,.gj-life')].map(el=>el.firstChild.textContent+' '+el.lastChild.textContent).join(', '));
 }
 function statusBar(hud){
   if(!hud||hud.querySelector('.gj-status'))return;
   const button=document.createElement('button');
   button.type='button';
   button.dataset.a='journalOpen';
   button.className='gj-status';
   button.setAttribute('aria-haspopup','dialog');
   button.setAttribute('aria-label','내 수첩');
   button.title='현금과 통장을 합친 금액이에요. 누르면 능력치와 지갑을 볼 수 있어요.';
   showResources(button);
   hud.append(button);
   for(const el of hud.querySelectorAll('.hud-btn')){
     const item=navIcons[el.dataset.a];
     if(item)el.innerHTML=icon(item[1])+'<span>'+item[0]+'</span>';
   }
   const time=hud.querySelector('.when small');
   // 진행 막대 위의 단계·횟수와 겹치는 부분만 덜고 한 턴이 몇 년인지는 남긴다.
   if(time&&$app.querySelector('.board-main>.gr-progress')){
     const t=time.textContent;
     if(/^\d+\s*\/\s*\d+\s*(학기|장면)$/.test(t))time.remove();
     else if(t.includes(' = 1턴'))time.textContent=t.replace(/^.*?·\s*/,'');
   }
   const role=hud.querySelector('.hud-where span:nth-child(2)');
   const school=role?.textContent.replace(/^🏫\s*/,'');
   if(role&&S.turn>=0&&!S.ya&&!S.wk&&school&&hud.querySelector('.when span')?.textContent.includes(school))role.remove();
   hud.classList.add('gj-hud');
 }
 function skills(panel){
   const box=panel?.querySelector('.hex-wrap');
   if(!box||!S?.stats)return;
   let list=box.querySelector('.gj-skills');
   if(!list){
     const radar=box.querySelector('svg');
     if(!radar)return;
     const fold=document.createElement('details');
     fold.className='gj-chart';
     fold.innerHTML='<summary>육각형으로 보기</summary>';
     radar.replaceWith(fold);fold.append(radar);
     box.insertAdjacentHTML('afterbegin','<h3>내 능력치</h3><ul class="gj-skills"></ul>');
     list=box.querySelector('.gj-skills');
   }
   const rows=STATS.map(s=>{
     const v=Number(S.stats[s.id])||0,delta=Number(S.lastRep?.st?.[s.id]);
     const change=delta?`<small class="${delta<0?'down':'up'}">${delta>0?'↑':'↓'}${Math.abs(delta)}</small>`:'';
     return `<li><span>${esc(s.short)}</span><b>${v}${change}</b><i aria-hidden="true" style="--value:${Math.max(0,Math.min(100,v))}%"></i></li>`;
   }).join('');
   if(list.innerHTML===rows)return;
   if(list.childElementCount){
     const chart=document.createElement('template');
     chart.innerHTML=hexSvg(S.stats);
     const svg=chart.content.querySelector('svg');
     if(svg)box.querySelector('.gj-chart svg')?.replaceWith(svg);
   }
   list.innerHTML=rows;
 }
 // 내 수첩의 두 탭은 게임 전체를 다시 그리지 않는다.
 function journal(){
   const body=$app.querySelector('#life-journal .journal-body');
   if(!body)return;
   const feed=body.querySelector('#feed');
   if(feed){feed.id='gj-log';feed.scrollTop=0}
   skills(body);
 }
 for(const name of ['journalOpen','journalPage']){
   const show=ACTIONS[name];
   ACTIONS[name]=function(){
     const result=show.apply(this,arguments);
     journal();
     return result;
   };
 }
 // 부분 갱신(예: 퀴즈 풀이) 뒤에도 수치가 바뀌면 반영한다.
 const refresh=refreshPlay;
 refreshPlay=function(){
   const result=refresh.apply(this,arguments);
   const button=$app.querySelector('.gj-status');
   if(button&&S){
     showResources(button);
     skills($app.querySelector('.board>.side'));
   }
   return result;
 };

 // Each stop has a different outline, so progress remains legible without color.
 const frame=(x,y,w,h,c)=>r(x,y,w,h,ink)+r(x+1,y+1,w-2,h-2,c);
 const water='#83cbdc',peach='#efa867',wood='#865338';
 const windows=(cols,rows)=>many(cols,i=>many(rows,j=>r(7*i,-7*j,4,5,'#524660')+r(7*i+1,-7*j,3,3,water)));
 const tree=(x,y,c)=>at(x,y,r(-1,-10,3,10,wood)+path('#286954','M-6 -8V-14H-4V-18H0V-21H4V-16H6V-12H8V-6H4V-4H-5V-8Z')+r(-5,-15,9,7,c)+r(-3,-18,6,9,c)+r(-3,-14,3,2,'#fcf6bb88'));
 const arch=(x,y)=>at(x,y,r(-3,-8,6,8,wood)+r(-2,-7,4,6,peach)+r(0,-4,1,1,paper));
 const home=frame(-12,-16,24,16,paper)+path(ink,'M-15 -13L0 -28L15 -13Z')+path(red,'M-12 -14L0 -26L12 -14Z')+
  r(-11,-13,22,2,'#be6050')+arch(0,-1)+at(-9,-10,windows(1,1))+at(5,-10,windows(1,1))+r(6,-26,4,7,wood);
 const school=frame(-23,-22,46,22,'#ffd08c')+r(-24,-24,48,4,'#b94c4c')+at(-20,-10,windows(2,2))+at(9,-10,windows(2,2))+
  frame(-7,-29,14,29,paper)+path('#c65247','M-9 -28L0 -35L9 -28Z')+r(-4,-26,8,8,ink)+r(-3,-25,6,6,paper)+r(-1,-25,1,4,ink)+r(0,-22,2,1,ink)+arch(0,-1);
 const library=frame(-19,-21,38,21,'#e9b584')+path(ink,'M-24 -21L0 -32L24 -21Z')+path('#5076ac','M-20 -22L0 -30L20 -22Z')+
   many(4,i=>r(-17+i*10,-20,4,19,paper))+r(-21,-3,42,3,'#fff4cd')+r(-23,-1,46,2,'#b26e5e')+arch(0,-3)+star(0,-25,gold);
 const tower=frame(-15,-35,24,35,'#74aebe')+r(-16,-36,26,3,ink)+at(-12,-11,windows(3,4))+
  frame(5,-20,15,20,'#82c89b')+at(7,-9,windows(2,2))+r(-5,-6,7,5,ink);
 const light=path(paper,'M-8 0L-5 -27H5L8 0Z')+r(-6,-21,12,5,red)+r(-7,-10,14,5,red)+frame(-6,-32,12,8,gold)+r(-8,-26,16,3,ink)+path(red,'M-8 -32L0 -38L8 -32Z')+arch(0,0);
 const landmarks=[home,school,library,tower,light];
 function player(age,job,pose){
   const n=seed(S?.name||'하늘');
   const top=job?window.gCoatColor(job):age<14?gold:age<20?'#5278b2':age>=60?'#659674':tops[n%8];
   return person(n,top,pose,age);
 }
 const unit=['child','school','prepare','work','retired'];
 function town(index,age,job,open=false){
   const evening=index===4;
   const road=r(0,0,360,68,evening?'#827fb7':'#97d7f4')+r(0,14,360,20,evening?'#ffa980':'#dbf1fd')+
    r(293,7,13,13,'#ffeb9a')+many(5,i=>at(62*i+15,3+(i*17)%13,path(paper,'M0 6H5V3H10V1H17V4H22V6H27V8H0Z')))+
    path(evening?'#625782':'#7eb9b3','M0 24L35 9L80 29L141 10L184 24L245 12L274 28L307 17L360 30V49H0Z')+
    path('#459473','M0 32L48 22L102 35L150 27L202 34L271 23L360 31V55H0Z')+
    r(0,42,360,26,'#94c96b')+r(0,51,360,12,'#f6d590')+r(0,63,360,2,'#c9985a')+
    many(15,i=>r(1+i*25,54+i%4,4,2,'#d7af6d'))+
    many(6,i=>tree(5+70*i,46,i%2?'#75b948':'#ffae92'))+
    many(5,i=>at(36+72*i,46,'<g opacity="'+(index<0||i<=index?1:.45)+'">'+
     r(-23,-1,46,3,'#37605455')+landmarks[i]+r(-3,0,6,5,'#f6d590')+'</g>'));
   const group=index<0?'':at(36+index*72,62,
     '<ellipse cx="0" cy="0" rx="11" ry="2" fill="#57394555"/><g class="gj-step">'+
     player(age,job,['wave','book','point',job==='chef'?'cook':job==='gamer'?'headset':'wave','wave'][index])+'</g>',[.62,.76,.9,1,.94][index]);
   const name=unit[index]||'home';
   const glow=index<0?'':at(36+index*72,19,star(14,4)+star(-14,8,paper));
   return '<div class="gj-town'+(open?' gj-wide':'')+'" data-stage="'+name+'" aria-hidden="true">'+svg(road+glow+group,360,68)+'</div>';
 }
 // No state is written when the map is painted or an album page is browsed.
 window.gGrowthTown=function(age,id){
   const index=age<8?0:age<20?1:age>=60?4:id||age>=26?3:2;
   return town(index,age,id,true);
 };
 // Walk into a new stage once, even when choosing several activities in one turn.
 let lastStop='';
 function decorate(){
   encounters();
   const header=$app.querySelector('.life-game>.hud:not(.gj-hud)');
   if(header&&S){
     statusBar(header);
     skills($app.querySelector('.board>.side'));
   }
   const route=$app.querySelector('.life-route:not(.gj-route)');
   if(route){
     lastStop='';
     route.classList.add('gj-route');
     route.querySelector('ol')?.insertAdjacentHTML('beforebegin',town(-1,0,null,true));
   }
   const track=$app.querySelector('.life-game .gr-progress:not(.gj-done)');
   if(!track||!S)return;
   track.classList.add('gj-done');
   const st=lifeStage(S),i=unit.indexOf(st);
   if(i<0)return;
   const job=st==='work'?(S.phase==='wkEvent'&&S.wk.ev==='gmil'?'soldier':S.wk.job):null;
   const hud=$app.querySelector('.life-game>.hud');
   if(!hud)return;
   const place=hud.querySelector('.hud-where b');
   const who=hud.querySelector('.who small');
   if(who&&place?.textContent)who.textContent=S.name;
   // Retain school names and special roles that appear only on the location line.
   const role=hud.querySelector('.hud-where span:nth-child(2)');
   const label=hud.querySelector('.when span');
   if(st==='work'&&label&&role?.textContent==='💼 '+label.textContent.replace(/^직업 생활 · /,''))role.remove();
   const grow=hud.querySelector('.grow');
   if(!grow)return;
   grow.insertAdjacentHTML('beforeend',town(i,bondNowAge(),job));
   const stop=st+'|'+(job||'');
   if(lastStop!==stop)grow.classList.add('gj-enter');
   lastStop=stop;
 }
 new MutationObserver(decorate).observe($app,{childList:true});
 decorate();
})();
