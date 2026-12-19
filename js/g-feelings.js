'use strict';
(()=>{
 const names=['기쁨','환희','아쉬움','놀람','결심','긴장','피곤','만족'];
 const motion=['hop','cheer','dip','wow','nod','shake','tired','calm'];
 function mood(){
   const t=UI.choiceReply||'',g=UI.growLine||'';
   if(/불합격|탈락|실패했|실패한|아쉽게|눈물이|속상|(?:^|\s)졌어요|지고 말/.test(t))return 2;
   if(/피곤|지쳤|지친|졸려/.test(t)||S.life?.health<25)return 6;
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
 // Original atlas positions: left eye, right eye, eye baseline, mouth x/y.
 const anchors=[
 [132,201,192,167,226],[436,510,186,473,224],[742,817,183,780,221],[1053,1126,163,1090,204],
 [128,201,483,166,526],[437,512,486,474,530],[744,817,490,783,534],[1063,1132,502,1098,539],
 [131,201,815,166,849],[437,513,804,474,842],[745,818,791,783,828],[1059,1133,778,1096,818],
 [128,199,1094,164,1137],[438,512,1089,475,1136],[745,817,1092,782,1137],[1063,1132,1093,1098,1138]];
 function expression(face,i){
   if(!face)return;
   const col=Math.round(parseFloat(face.style.backgroundPositionX)*.03),row=Math.round(parseFloat(face.style.backgroundPositionY)*.03);
   const n=row*4+col;
   if(!anchors[n])return;
   const [l,r,y,m,v]=anchors[n],old=n%8===7,baby=n%8<2;
   const skin='#ffe0c5',ink='#43251f';
   const path=(d,color=ink,w=6)=>`<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
   const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
   const eyes=[
     path('M-13 5 Q0 -14 13 5',ink,7),
     oval(0,0,15,17,ink)+'<path fill="#ffe564" d="M0 -15L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z"/>',
     path('M-13 4 Q0 -9 13 4')+path('M-9 9v18','#48a8e6',10)+path('M-10 10v12','#bef5ff',4),
     oval(0,0,16,17,ink)+oval(0,0,12,13,'white')+oval(1,1,7,9,ink),
     oval(0,2,11,12,ink)+oval(3,0,3,4,'white'),
     oval(0,2,8,12,ink)+oval(2,-2,3,3,'white'),
     path('M-14 -2H12')+oval(0,3,7,6,ink)+path('M-7 14H7','#ca8268',3),
     path('M-13 -2 Q0 12 13 -2')
   ];
   const brows=['M-9 -13Q0 -21 9 -15','M-10 -19Q0 -23 9 -19','M-13 -10L9 -18','M-8 -21H8','M-15 -17L12 -7','M-12 -10L8 -18','M-13 -12L9 -10','M-10 -14H9'];
   const eye=(x,flip)=>`<g transform="translate(${x} ${y}) scale(${flip} 1)">`+
     (old?oval(0,0,19,17,skin):'<rect x="-20" y="-21" width="41" height="39" rx="9" fill="'+skin+'"/>')+
     '<g transform="scale('+(old?.73:1)+')">'+eyes[i]+path(brows[i],ink,4)+'</g></g>';
   const grin='<path d="M-19 -10H19Q17 15 0 15Q-17 15 -19 -10Z" fill="#832e31" stroke="#55241f" stroke-width="4"/><path d="M-11 7Q0 -3 11 7Q0 19 -11 7" fill="#ff9586"/>';
   const mouths=[path('M-15 -4 Q0 15 15 -4','#8b382b'),grin,path('M-13 4Q0 -11 13 4'),oval(0,0,10,12,'#722f2b'),path('M-14 2L6 2L14 -3'),path('M-14 3L-7 -2L0 3L7 -2L14 3',ink,5),oval(0,1,9,10,'#773b34'),path('M-11 -1Q0 8 11 -1','#934431',5)];
   const extra=i===5?'<path d="M-5 -20Q-24 11 -5 11Q13 11 -5 -20" fill="#71d4ff" stroke="#3479ad" stroke-width="3" transform="translate('+(r+27)+' '+(y+9)+')"/>':'';
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox',[col*313.5,row*313.5,313.5,313.5].join(' '));
   svg.setAttribute('class','gx-face');svg.setAttribute('role','img');svg.setAttribute('aria-label',names[i]);
   svg.innerHTML=eye(l,1)+eye(r,-1)+oval(m,v,24,baby?19:12,skin)+`<g transform="translate(${m} ${v}) scale(${baby?.86:1})">${mouths[i]}</g>`+extra;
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
 // Style the existing feedback without changing its text (also the popup timer key).
 function feedback(pop){
   const line=pop.querySelector('.grow-line:not(.gf-painted)');
   if(!line)return;
   line.classList.add('gf-painted');
   for(const node of [...line.childNodes]){
     if(node.nodeType!==3)continue;
     const out=document.createDocumentFragment();
     for(const part of node.data.split(/( · )/)){
       if(!/올랐어요|줄었어요/.test(part)){out.append(part);continue}
       const tag=document.createElement('span');
       tag.className=part.includes('줄었어요')?'gf-loss':'gf-gain';
       tag.textContent=part;out.append(tag);
     }
     node.replaceWith(out);
   }
 }
 function sync(){
   const board=$app.querySelector('.board-main'),scene=board?.querySelector('.gs-view');
   const pop=board?.querySelector('.choice-reply.pop:not(.leave)');
   if(pop&&S){
     feedback(pop);
     const i=mood();
     if(i!==null&&pop.dataset.gf!==String(i)){
       pop.dataset.gf=i;
       pop.querySelector('.gx-mini')?.remove();
       const sample=board.closest('.life-game')?.querySelector('.hud .ga-face')?.cloneNode(true);
       if(sample){sample.classList.add('gx-mini');expression(sample,i);pop.prepend(sample);}
       if(scene)react(scene,i);
     }
   }else if(scene?.dataset.feeling){
     delete scene.dataset.feeling;
     scene.querySelector('.gx-face')?.remove();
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
   dlg.append(list);
   const hero=dlg.querySelector('.ga-hero');
   new MutationObserver(()=>{
     const i=motion.indexOf(hero.dataset.feeling);
     if(i>=0)expression(hero.querySelector('.ga-face'),i);
   }).observe(hero,{childList:true});
 }
 new MutationObserver(sync).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
