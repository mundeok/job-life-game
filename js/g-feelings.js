'use strict';
(()=>{
 const names=['기쁨','환희','아쉬움','놀람','결심','긴장','피곤','만족'];
 const motion=['hop','cheer','dip','wow','nod','shake','tired','calm'];
 function mood(){
   const t=UI.choiceReply||'',g=UI.growLine||'';
   if(/불합격|탈락|실패했|실패한|아쉽게|눈물이|속상|(?:^|\s)졌어요|지고 말/.test(t))return 2;
   if(/피곤|지쳤|지친|졸려/.test(t))return 6;
   if(/우승했|합격했|대성공|내 기록을 \d+m 넘|최고 기록|금메달/.test(t))return 1;
   if(/걱정|긴장|떨렸|불안|조마조마/.test(t))return 5;
   if(/뜻밖|깜짝|놀랐|갑자기/.test(t))return 3;
   if(/다짐|다시 도전|결심|해 보기로|포기하지/.test(t))return 4;
   if(/편안|뿌듯|만족|안심|푹 쉬/.test(t))return 7;
   if(/좋아졌어요|웃었|기뻤|고마워|신났|즐거|성공했/.test(t))return 0;
   if(g.includes('줄었')&&!g.includes('올랐'))return 5;
   if(g.includes('올랐')&&!g.includes('줄었'))return g.includes('많이')?1:0;
   return null;
 }
 function icon(i){
   const el=document.createElement('span');el.className='gf-icon';
   el.setAttribute('role','img');el.setAttribute('aria-label',names[i]);
   el.style.backgroundPosition=(i%4*100/3)+'% '+(i<4?0:100)+'%';
   return el;
 }
 // g-leads 원본(1254×1254)의 양 눈과 입 중심. 표정은 원래 눈매와 안경을 살린다.
 const anchors=[
 [131,170,195,167,164,203],[440,161,506,158,475,200],[742,162,807,161,776,201],[1061,148,1126,145,1097,188],
 [135,460,199,456,170,501],[447,466,513,464,483,509],[753,466,818,463,788,509],[1065,478,1138,473,1105,518],
 [133,788,198,785,167,825],[441,783,507,782,476,827],[750,778,819,776,787,820],[1071,771,1138,770,1106,814],
 [138,1081,200,1082,169,1127],[444,1076,508,1076,478,1125],[753,1075,817,1074,787,1123],[1069,1077,1141,1073,1107,1124]];
 function expression(face,i){
   const n=Number(face?.dataset.portrait);
   if(!anchors[n])return;
   const [l,y,r,z,m,v]=anchors[n],old=n%8===7,baby=n%8<2;
   const ink='#522b27';
   const line=(d,c=ink,w=4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
   const place=(x,y,art)=>`<g transform="translate(${x} ${y})">${art}</g>`;
   const star='<path d="M0 -17Q2 -2 13 0Q2 2 0 17Q-2 2 -13 0Q-2 -2 0 -17Z" fill="#ffe47a" stroke="#995011" stroke-width="1.6"/>';
   const tear='<path d="M0 -11Q-15 11 0 12Q14 11 0 -11Z" fill="#95e4ff" stroke="#377ca3" stroke-width="2.4"/>'+line('M-2 2Q-3 5 0 6','white',2.5);
   const laugh='<path d="M-23 -9Q0 -3 23 -9Q19 16 0 16Q-19 16 -23 -9Z" fill="#902f32" stroke="#582221" stroke-width="3"/><path d="M-14 7Q0 -1 14 7Q0 22 -14 7Z" fill="#ff9384"/>';
   const mouth=[laugh,laugh,line('M-14 5Q0 -9 14 5'),'<ellipse rx="9" ry="12" fill="#87352d" stroke="#612722" stroke-width="3"/>',
     line('M-14 2L5 2L15 -2'),line('M-14 3L-7 -2L0 3L7 -2L14 3'),'<ellipse rx="8" ry="9" fill="#893930"/>',''][i];
   const cheeks=line('M-11 -4L-15 4M-2 -4L-6 4M7 -4L3 4','#f28b74',3);
   const side=[
     place(l-13,y+22,cheeks)+place(r+15,z+22,cheeks),
     place(l,y-1,star)+place(r,z-1,star)+place(r+47,z-36,star)+place(l-46,y+20,star),
     place(l-10,y+(old?28:20),tear)+place(r+11,z+(old?28:20),tear),
     place(r+35,z-33,line('M0 0L12 -19M10 8L33 -1','#ffbd3a',7)),
     place(l,y-17,line('M-17 -9L15 1',ink,5))+place(r,z-17,line('M17 -9L-15 1',ink,5)),
     place(r+37,z,tear)+place(l-49,y-29,line('M0 0L-2 20M10 -6L8 13M20 -4L18 8','#7197b0',3)),
     place(l,y+16,line('M-13 -3Q-1 3 8 0','#c37861',3))+place(r,z+16,line('M-8 0Q1 3 13 -3','#c37861',3))+place(r+33,z+35,line('M0 1Q32 -13 32 3T19 4','#69a4bb',4)),
     place(r+43,z-40,'<path d="M0 14C-30 -5 -9 -22 0 -10C10 -22 30 -5 0 14" fill="#ff7d85" stroke="#9f3a3b" stroke-width="2.5"/>')
   ][i];
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox',[n%4*313.5,Math.floor(n/4)*313.5,313.5,313.5].join(' '));
   svg.setAttribute('class','gx-face');svg.setAttribute('role','img');svg.setAttribute('aria-label',names[i]);
   const cover=`<ellipse rx="${old?30:25}" ry="${baby?17:10}" fill="#ffe0bd"/>`;
   svg.innerHTML=(mouth?place(m,v,cover+mouth):'')+side;
   face.querySelector('.gx-face')?.remove();face.append(svg);
 }
 function react(host,i){
   expression(host.querySelector(".ga-face"),i);
   host.dataset.feeling=motion[i];
   const target=host.querySelector('.ga-face');
   if(target&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const mid=['translateY(-6px)','translateY(-10px) rotate(5deg)','translateY(4px) rotate(-5deg)','scale(1.08)','translateY(3px)','translateX(-3px)','rotate(-7deg)','scale(1.025)'][i];
    target.animate([{transform:'none'},{transform:mid},{transform:'none'}],{duration:350,iterations:[1,4,5].includes(i)?2:1,easing:'ease-out'});
   }
 }
 // 기존 판정에서 고른 항목만, 실제로 반영된 값(상한·성장 둔화 적용 후)으로 쓴다.
 function changes(before){
   const items=[];
   function add(k,d){
     if(d)items.push({key:statIcon(k)+' '+statName(k),label:statName(k)+' '+(d>0?'+':'')+d});
   }
   for(const {id} of STATS)add(id,(S.stats[id]||0)-(before.st[id]||0));
   for(const k of ['health','happy','social'])add(k,(S.life[k]||0)-(before.life[k]||0));
   return items;
 }
 const originalLine=growLine;
 growLine=function(before){
   const line=originalLine.apply(this,arguments);
   if(!line)return line;
   const items=changes(before);
   return line.split(' · ').map(part=>items.find(x=>part.startsWith(x.key))?.label||part).join(' · ');
 };
 // 마지막 출근 날은 growLine을 거치지 않는다. 선택이 끝난 뒤 이 화면에만 표시한다.
 const lastDay=ACTIONS.ldPick;
 ACTIONS.ldPick=function(){
   const before=S?.rt&&!S.rt.lastDay&&growSnapNow();
   const result=lastDay.apply(this,arguments);
   if(before&&S?.rt?.lastDay&&UI.choiceReply){
     const box=$app.querySelector('.board-main .choice-reply');
     const text=changes(before).map(x=>x.label).join(' · ');
     if(box&&text&&!box.querySelector('.grow-line')){
       const line=document.createElement('div');
       line.className='grow-line';line.textContent=text;box.append(line);
     }
   }
   return result;
 };
 // 닫혀 있는 조언은 읽는 시간에서 제외하되 원래의 속도 설정은 따른다.
 const duration=popDur;
 popDur=function(text){
   const visible=[UI.choiceReply,UI.growLine].filter(Boolean).join(' ');
   return duration.call(this,visible||text);
 };
 function advice(pop,talk){
   const details=document.createElement('details'),summary=document.createElement('summary');
   summary.textContent=talk.querySelector('b').textContent.replace(/^[^가-힣]+/u,'');
   talk.querySelector('b').remove();
   talk.replaceWith(details);details.append(summary,talk);
   details.addEventListener('click',e=>e.stopPropagation());
   new MutationObserver(()=>{
     if(!pop.isConnected||pop.classList.contains('leave'))return;
     clearTimeout(popApply.t);
     if(!details.open){
       const ms=popDur(pop.innerText);
       UI.popUntil=Date.now()+ms;
       popApply.t=setTimeout(()=>popClose(),ms);
     }
   }).observe(details,{attributes:true,attributeFilter:['open']});
 }
 function feedback(pop){
   const x=pop.querySelector('span.pop-x');
   if(x){
     const close=document.createElement('button');
     close.type='button';close.dataset.a='gResultClose';close.dataset.auto='1';close.className='pop-x';
     close.setAttribute('aria-label','결과 닫기');close.textContent=x.textContent;x.replaceWith(close);
   }
   const line=pop.querySelector('.grow-line:not(.gf-painted)');
   if(line){
     line.classList.add('gf-painted');
     for(const node of [...line.childNodes]){
       if(node.nodeType!==3)continue;
       const tags=[];
       for(const part of node.data.trim().split(' · ')){
         if(!part)continue;
         const tag=document.createElement('span');
         tag.className=/줄었어요| -\d/.test(part)?'gf-loss':'gf-gain';
         tag.textContent=part;tags.push(tag);
       }
       node.replaceWith(...tags);
     }
   }
   const talk=pop.querySelector(':scope > .grow-talk');
   if(talk?.querySelector('b')&&pop.querySelector(':scope > b,.grow-line'))advice(pop,talk);
 }
 function sync(){
   const board=$app.querySelector('.board-main'),scene=board?.querySelector('.gs-view');
   const pop=board?.querySelector('.choice-reply.pop:not(.leave)');
   if(pop&&S)feedback(pop);
   if(scene){
     const i=pop&&S?mood():null;
     if(i===null)delete scene.dataset.feeling;
     else scene.dataset.feeling=motion[i];
   }
   const dlg=document.querySelector('.ga-dialog');
   if(!dlg?.querySelector('.ga-tools')||dlg.querySelector('.gf-list'))return;
   const list=document.createElement('div');list.className='gf-list';
   names.forEach((name,i)=>{
     const b=document.createElement('button');b.type='button';b.dataset.a="growthFeeling";b.dataset.v=i;b.append(icon(i),name);
     b.onclick=()=>{
       list.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
       react(dlg.querySelector('.ga-hero'),i);
     };list.append(b);
   });
   dlg.querySelector('.ga-track').after(list);
   const hero=dlg.querySelector('.ga-hero');
   new MutationObserver(()=>{
     const i=motion.indexOf(hero.dataset.feeling);
     if(i>=0)expression(hero.querySelector('.ga-face'),i);
   }).observe(hero,{childList:true});
 }
 new MutationObserver(sync).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
