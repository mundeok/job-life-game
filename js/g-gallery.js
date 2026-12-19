'use strict';
(()=>{
 const groups=[
 'athlete gamer idol actor police firefighter civil soldier smartfarm drone chef baker hairdresser makeup pettrainer zookeeper magician store',
 'creator webtoon novelist musician voice ceo politician socialworker librarian designer animator attendant office ai gamedev travel teacher nurse',
 'weather announcer reporter architect profiler pilot doctor vet pharmacist robot climate counselor biologist lawyer astronaut'
 ].map(x=>x.split(' '));
 const ids=groups.flat(),choices=[0,1,2,3,4];
 function art(id){
  const g=groups.findIndex(a=>a.includes(id));if(g<0)return '';
  const k=groups[g].indexOf(id);
  return `<div class="gg-art gg-${g}" role="img" aria-label="${esc(wjob(id).name)} 대표 장면" style="background-position:${.7+k%4*32.87}% ${.48+Math.floor(k/4)*24.76}%"></div>`;
 }
 // 은퇴 앨범에도 같은 직업 그림을 사용한다.
 window.gGalleryArt=art;
 const collected=(id,i)=>!!B.tales?.[id+':'+i];
 function gallery(root){
  const count=id=>choices.filter(i=>collected(id,i)).length;
  const total=ids.reduce((n,id)=>n+count(id),0);
  root.innerHTML=`<section class="gg-header"><b>내가 모은 결말　${total} / 255</b><progress value="${total}" max="255"></progress><small>직업마다 다섯 가지 결말이 있어요. 그림을 눌러 첫 사건을 확인해 보세요.</small></section>
  <div class="gg-tools"><input type="search" placeholder="직업 이름 찾기" aria-label="직업 이름 찾기"><select aria-label="수집 상태"><option>전체</option><option>모은 직업</option><option>아직 못 만난 직업</option><option>다 모은 직업</option></select></div>
  <div class="gg-grid"></div>`;
  const input=root.querySelector('input'),filter=root.querySelector('select'),grid=root.querySelector('.gg-grid');
  function draw(){
    const q=input.value.replace(/\s/g,'').toLowerCase();
    const list=ids.filter(id=>wjob(id).name.replace(/\s/g,'').toLowerCase().includes(q)&&[true,count(id)>0,!count(id),count(id)===5][filter.selectedIndex]);
    grid.innerHTML=list.map(id=>`<button type="button" data-a="endingDetail" data-v="${id}" class="gg-tile" data-job="${id}">${art(id)}<b>${esc(wjob(id).name)}</b><span>${choices.map(i=>collected(id,i)?'★':'☆').join('')}　${count(id)}/5</span></button>`).join('')||'<p>조건에 맞는 직업이 없어요.</p>';
  }
  grid.onclick=e=>{
    const id=e.target.closest('[data-job]')?.dataset.job;if(!id)return;
    const data=CareerTales.db[id],d=document.createElement('dialog');
    d.className='gg-dialog';d.setAttribute('aria-label',wjob(id).name+' 결말');
    d.innerHTML=`<form method="dialog"><button data-a="endingClose" class="btn small">닫기</button></form><h2>${esc(wjob(id).name)}</h2>${art(id)}<p>첫 사건　“${esc(data[0])}”</p><ol>${choices.map(i=>`<li>${collected(id,i)?'★ '+esc(data[3+i]):'아직 찾지 못한 결말'}</li>`).join('')}</ol>`;
    document.body.append(d);d.onclose=()=>d.remove();d.showModal();
  };
  input.oninput=filter.onchange=draw;draw();
 }
 const prev=renderBook;
 renderBook=function(){
  const r=prev.apply(this,arguments),tabs=$app.querySelector('.tabs');if(!tabs)return r;
  const selected=UI.bookTab==='gg';
  tabs.classList.add('gg-tabs');
  tabs.insertAdjacentHTML('beforeend','<button class="btn small '+(selected?'on':'')+'" data-a="bookTab" data-v="gg">엔딩 도감</button>');
  if(selected){
   while(tabs.nextSibling)tabs.nextSibling.remove();
   const root=document.createElement('section');tabs.after(root);gallery(root);
  }
  return r;
 };
 function illustrate(){
  if(!S?.careerTale||S.careerTale.end==null)return;
  $app.querySelectorAll('.tale-end:not(.gg-ready)').forEach(el=>{
   el.classList.add('gg-ready');el.querySelector('.te-title')?.insertAdjacentHTML('beforebegin',art(S.careerTale.id));
  });
 }
 new MutationObserver(illustrate).observe($app,{childList:true,subtree:true});
})();
