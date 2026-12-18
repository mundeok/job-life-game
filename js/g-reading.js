'use strict';
(()=>{
 const old=feedPanel;
 let expanded=false;
 feedPanel=function(){
   const raw=old.apply(this,arguments);
   if(!S||typeof lifeProgress!=='function')return raw;
   const p=lifeProgress(),stage=p?.parts.find(t=>t.now);
   const progress=stage?`<div class="gr-progress"><span>${stage.name} · ${Math.min(stage.done+1,stage.turns)}/${stage.turns}</span><progress aria-label="전체 인생 진행률" max="${p.total}" value="${p.done}"></progress><span>전체 ${p.pct}%</span></div>`:'';
   const t=document.createElement('template');t.innerHTML=raw;
   const feed=t.content.querySelector('#feed');
   if(!feed)return progress+raw;
   const entries=[...feed.querySelectorAll(':scope > .entry')];
   if(entries.length<2)return progress+raw;
   const current=entries.pop();
   const show=expanded||!fpOn();
   feed.classList.add('gr-history');
   feed.innerHTML='<details '+(show?'open':'')+'><summary>지난 기록 '+entries.length+'개</summary><div class="gr-scroll"></div></details>';
   feed.querySelector('.gr-scroll').append(...entries.reverse());
   feed.prepend(current);
   return progress+t.innerHTML;
 };
 document.addEventListener('toggle',e=>{
   if(e.target.matches?.('#feed.gr-history>details')&&e.target.isConnected&&fpOn())expanded=e.target.open;
 },true);
})();
