'use strict';
(() => {
 const names={child:'유년기',school:'학교생활',prepare:'진로 준비',work:'직업 생활',retired:'인생 2막'};
 function decorate(){
   const host=$app.querySelector('.life-game .board-main');
   if(!host||host.querySelector('.gs-view')||!S)return;
   const play=host.querySelector('#play');
   const original=$app.querySelector('.hud .avatar');
   if(!play||!original)return;
   const stage=lifeStage(S);
   if(!names[stage])return;
   const box=document.createElement('section');
   box.className='gs-view';
   const j=stage==='work'&&S.wk.job?wjob(S.wk.job):null;
   const portrait=original.cloneNode(true);
   portrait.classList.remove('avatar');
   portrait.classList.add('gs-portrait');
   const caption=document.createElement('div');
   caption.className='gs-name';
   caption.textContent=S.name;
   const tag=document.createElement('span');
   tag.textContent=j?.name||names[stage];
   caption.append(tag);
   box.append(portrait,caption);
   host.insertBefore(box,play);
   host.classList.add('gs-ready');
 }
 new MutationObserver(decorate).observe($app,{childList:true});
 decorate();
})();
