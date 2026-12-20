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
  // Only decorate the scene already chosen by the game. Never call curEvent()
  // a second time, since a story can draw a friend or branch while rendering.
  const schoolEvents={
    desk_0:'deskmate', festa_0:'stage', hwSeed:'homework', sports_0:'relay',
    middleStart:'middle', freeSemester:'fair', highSchoolPick:'schools', lastFestival:'festival'
  };
  const labels={
    gate:'벚꽃 핀 교문으로 향하는 아이들', deskmate:'옆자리에 앉아 수줍게 눈을 맞추는 두 친구',
    stage:'무대 뒤에서 학예회를 기다리는 아이들', quarrel:'놀이터에서 서로 등을 돌린 두 친구',
    homework:'숙제 공책을 펴고 친구에게 고민을 털어놓는 아이', capsule:'미래의 나에게 쓴 편지를 상자에 넣는 손',
    relay:'달리기와 응원으로 함께하는 운동회', dream:'책을 펼치자 별빛 속에 떠오른 여러 가지 꿈',
    middle:'처음 걷는 중학교 복도', distance:'학교 계단에 떨어져 앉은 두 친구',
    fair:'인터뷰와 만들기, 봉사 활동을 둘러보는 학생들', schools:'여러 고등학교로 갈라지는 길',
    festival:'친구들과 맞는 마지막 학교 축제', paths:'공책 위에 펼쳐진 학교와 공방, 일터로 가는 길',
    campus:'지원 서류를 들고 대학을 둘러보는 두 사람', mentor:'선배와 처음 인사를 나누는 모습'
  };
  function schoolPicture(){
    switch(S.phase){
      case 'plan':return S.turn===0&&!S.mission && 'gate';
      case 'capsule':return 'capsule';
      case 'dream':return !S.dream && !S.cur?.reason && ageOf(S.turn)===11 && 'dream';
      case 'event':{
        if(S.cur?.kind!=='event')return;
        if(S.cur.id==='fight')return ageOf(S.turn)<14?'quarrel':'distance';
        return schoolEvents[S.cur.id];
      }
      case 'yaPath':return 'paths';
      case 'yaUni':return 'campus';
      case 'yaEvent':return S.ya?.ev==='ya_sasu' && 'mentor';
      case 'wkEvent':return S.wk?.ev==='ss' && 'mentor';
    }
  }
  function illustrate(play){
    if(!play||!S||play.querySelector('.g-school'))return;
    const id=schoolPicture();
    if(!id||!Object.hasOwn(labels,id))return;
    const frame=play.querySelector('.g-frame-0')||document.createElement('div');
    frame.className='g-frame g-school';
    frame.dataset.schoolArt=id;
    frame.setAttribute('role','img');
    frame.setAttribute('aria-label',labels[id]);
    if(!frame.parentNode)play.prepend(frame);
  }
  // 직업을 고르면 refreshPlay가 #play 내용만 다시 그린다.
  const selectionObserver=new MutationObserver(([change])=>illustrate(change.target));
  function decorate(){
    selectionObserver.disconnect();
    const play=$app.querySelector('#play');
    if(play&&['capsule','dream'].includes(S?.phase))selectionObserver.observe(play,{childList:true});
    illustrate(play);
    const home=document.querySelector('.life-home:not(.g-ready)');
    if(!home)return;
    home.classList.add('g-ready');
    const start=home.querySelector('.cover-actions');
    if(!start)return;
    const button=document.createElement('button');
    button.dataset.a="galleryTour";button.className='btn g-tour';button.textContent='그림 앨범';
    start.append(button);
    button.onclick=()=>{
      const d=document.createElement('dialog');
      d.className='g-album';
      d.setAttribute('aria-label','그림 앨범');
      d.innerHTML='<form method="dialog"><button data-a="tourClose" class="btn">닫기</button></form><strong>내가 만날 순간들</strong><div aria-live="polite"></div><nav></nav>';
      home.append(d);
      const draw=n=>{
        d.querySelector('div').innerHTML=scene(n);
        [...d.querySelectorAll('nav button')].forEach((el,j)=>el.setAttribute('aria-pressed',String(j===n)));
      };
      titles.forEach((label,i)=>{
        const t=document.createElement('button');t.dataset.a="tourPage";t.dataset.v=i;t.textContent=label;t.onclick=()=>draw(i);d.querySelector('nav').append(t);
      });
      d.onclose=()=>d.remove();draw(0);d.showModal();
    };
  }
  decorate();
  new MutationObserver(decorate).observe(document.getElementById('app'),{childList:true});
})();
