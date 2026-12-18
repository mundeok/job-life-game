'use strict';
(()=>{
  const titles=['첫 등굣길','졸업하는 날','다시 만난 친구들'];
  const scene=i=>'<div class="g-frame g-frame-'+i+'" role="img" aria-label="'+titles[i]+'"></div>';
  for(const [key,i,when] of [['plan',0,()=>S.turn===0&&!S.mission],['yaValues',1,()=>true],['rtEvent',2,()=>S.rt?.ev==='rt_bondMeet']]){
    const prev=PHASES[key];
    PHASES[key]=function(){
      const html=prev.apply(this,arguments);
      if(!when())return html;
      return i===0?scene(i)+html:html.replace(/<div class="ic">[^<]*<\/div>/,scene(i));
    };
  }
  function decorate(){
    const home=document.querySelector('.life-home:not(.g-ready)');
    if(!home)return;
    home.classList.add('g-ready');
    const title=home.querySelector('#life-title');
    if(title)title.textContent='직업의 세계';
    const start=home.querySelector('.cover-actions');
    if(!start)return;
    const button=document.createElement('button');
    button.className='btn g-tour';button.textContent='그림 앨범';
    start.append(button);
    button.onclick=()=>{
      const d=document.createElement('dialog');
      d.className='g-album';
      d.setAttribute('aria-label','그림 앨범');
      d.innerHTML='<form method="dialog"><button class="btn">닫기</button></form><strong>내가 만날 순간들</strong><div aria-live="polite"></div><nav></nav>';
      home.append(d);
      const draw=n=>{
        d.querySelector('div').innerHTML=scene(n);
        [...d.querySelectorAll('nav button')].forEach((el,j)=>el.setAttribute('aria-pressed',String(j===n)));
      };
      titles.forEach((label,i)=>{
        const t=document.createElement('button');t.textContent=label;t.onclick=()=>draw(i);d.querySelector('nav').append(t);
      });
      d.onclose=()=>d.remove();draw(0);d.showModal();
    };
  }
  decorate();
  new MutationObserver(decorate).observe(document.getElementById('app'),{childList:true});
})();
