'use strict';
(()=>{
  const games={
    athlete:['승부차기','골키퍼가 비운 곳을 노려요.','골','왼쪽 · 가운데 · 오른쪽 중 한 곳을 눌러 슛!'],
    profiler:['발자국 감식','같은 밑창 무늬를 찾아요.','개 일치','훈련장에 남은 발자국과 같은 신발 자국을 골라요.'],
    chef:['샌드위치 주문','주문대로 재료를 쌓아요.','개 완성','주문표를 왼쪽부터 보고 재료를 순서대로 눌러요.']
  };
  // 선택을 강제하지 않고 기존 카드와 행동을 그대로 둔다.
  for(const phase of ['wkPlan','wkEvent','proYa']){
    const original=PHASES[phase];
    PHASES[phase]=function(){
      const html=original.apply(this,arguments);
      const job=phase==='proYa'?S.ya?.job:S.wk?.job;
      if(phase==='wkEvent' && !/^(wk_job$|pro:)/.test(S.wk?.ev))return html;
      if(!games[job] || !html || S.wk?.paused || (job==='athlete' && (!S.flags?.sportSoccer || S.flags?.sportBaseball || S.pro?.retired)))return html;
      const [name,hint]=games[job];
      const invite=`<div class="gp-invite"><div><b>${name}</b><small>${hint}</small></div><button type="button" class="btn small" data-a="gPractice" data-v="${job}">체험하기</button></div>`;
      return phase==='wkPlan' && html.includes('</h2>')?html.replace('</h2>','</h2>'+invite):html+invite;
    };
  }
  // 별도 난수와 대화상자를 써서 인생 진행 및 저장 상태에 영향을 주지 않는다.
  const rand=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
  function shuffle(items){
    const list=items.slice();
    for(let i=list.length-1;i>0;i--){
      const j=rand(i+1);[list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  const button=(action,label,v='',attrs='')=>`<button type="button" data-a="${action}" data-v="${v}" ${attrs}>${label}</button>`;
  const foods=['토마토','치즈','달걀','상추'];
  const layer=i=>`<i class="gp-food gp-f${i}" aria-hidden="true"></i>`;
  function sole(n){
    const pattern=Array.from({length:4},(_,i)=>{
      const y=15+16*i;
      return n&(1<<i)?`<path d="M15 ${y}l15 7 15-7" fill="none" stroke="#fff6d9" stroke-width="5"/>`:
        `<path d="M15 ${y+2}h30" stroke="#fff6d9" stroke-width="5"/>`;
    }).join('');
    const code=[0,1,2,3].map(i=>n&(1<<i)?'꺾임':'일자').join(', ');
    return `<svg viewBox="0 0 60 108" role="img" aria-label="위에서부터 ${code}"><path fill="currentColor" d="M7 48Q-2 4 29 3Q62 0 53 45L47 75H13Z M13 80H47V88Q47 105 30 105T13 88Z"/>${pattern}<path stroke="#fff6d9" stroke-width="4" d="M19 88h22M24 95h12"/></svg>`;
  }
  function open(job){
    const [name,,unit,help]=games[job];
    const dialog=document.createElement('dialog');
    dialog.className='gp-modal gp-'+job;
    dialog.setAttribute('aria-label',name);
    document.body.append(dialog);
    let round=0,score=0,busy=false,timer,beat,keeper,answer,order,picked,previous;
    const stop=()=>{clearTimeout(timer);clearInterval(beat)};
    function cleanup(){stop();window.removeEventListener('click',route,true);dialog.onclose=null;dialog.remove()}
    dialog.onclose=cleanup;
    function field(){
      keeper=rand(3);
      return `<div class="gp-field"><div class="gp-goal">${['왼쪽','가운데','오른쪽'].map((s,i)=>button('gpKick',s,i)).join('')}
      <span class="gp-keeper" aria-hidden="true">🧤</span></div><div class="gp-ball">⚽</div></div>`;
    }
    function lab(){
      let n=rand(16);if(n===previous)n=(n+1)%16;previous=n;
      const bits=shuffle([1,2,4,8]);
      const options=shuffle([n,n^bits[0],n^bits[1]^bits[2]]);
      answer=options.indexOf(n);
      return `<div class="gp-sample">현장 기록 ${sole(n)}</div><div class="gp-row">${options.map((x,i)=>button('gpPrint',sole(x)+'ABC'[i],i)).join('')}</div>`;
    }
    function kitchen(){
      order=shuffle([0,1,2,3]).slice(0,round===0?2:round===1?3:4);picked=0;
      return `<div class="gp-order">${order.map(i=>'<span>'+foods[i]+'</span>').join(' → ')}</div>
        <div class="gp-plate"><div class="gp-stack"><i class="gp-bread"></i></div></div>
        <div class="gp-row">${foods.map((f,i)=>button('gpFood',layer(i)+f,i)).join('')}</div>`;
    }
    function draw(){
      stop();busy=false;
      const done=round===3;
      dialog.innerHTML=`<header><b>${name}</b>${button('gpExit','닫기')}</header>
        ${done?`<section class="gp-end"><strong>${score} ${unit}</strong><p>${score===3?'세 번 모두 성공했어요!':['골키퍼가 움직인 직후 빈 곳을 노려 봐요.','밑창의 꺾인 줄이 몇 번째인지 살펴봐요.','주문표에서 체크된 재료 다음을 살펴봐요.'][Object.keys(games).indexOf(job)]}</p>
        ${button('gpExit','인생으로 돌아가기')}${button('gpReplay','다시 도전')}</section>`:
        `<div class="gp-progress">도전 ${round+1} / 3 <b>${score} ${unit}</b></div><p>${help}</p>
        ${job==='athlete'?field():job==='profiler'?lab():kitchen()}
        <div class="gp-note" role="status"></div>`}`;
      if(!done && job==='athlete'){
        const glove=dialog.querySelector('.gp-keeper');
        const move=()=>{
          glove.style.left=(keeper*2+1)*100/6+'%';
          dialog.querySelectorAll('[data-a=gpKick]').forEach((b,i)=>b.setAttribute('aria-label',b.textContent+(i===keeper?' 골키퍼':' 빈 곳')));
        };
        move();beat=setInterval(()=>{keeper=(keeper+1+rand(2))%3;move()},1450);
      }
      dialog.querySelector(done?'.gp-end button':'header button').focus({preventScroll:true});
    }
    function result(ok,msg){
      busy=true;stop();if(ok)score++;
      const note=dialog.querySelector('.gp-note');
      note.textContent=msg;
      dialog.querySelector('.gp-progress b').textContent=score+' '+unit;
      timer=setTimeout(()=>{round++;draw()},ok?1050:1800);
    }
    function handle(e){
      const b=e.target.closest('button');if(!b)return;
      const a=b.dataset.a,i=Number(b.dataset.v);
      if(a==='gpExit'){dialog.close();cleanup();return}
      if(a==='gpReplay'){round=score=0;draw();return}
      if(busy)return;
      if(a==='gpKick'){
        const ball=dialog.querySelector('.gp-ball');
        ball.style.left=(i*2+1)*100/6+'%';ball.classList.add('gp-shot');
        result(i!==keeper,i===keeper?'골키퍼가 막았어요!':'골! 빈 곳을 잘 찾았어요.');
      }else if(a==='gpPrint'){
        dialog.querySelectorAll('[data-a=gpPrint]')[answer].classList.add('gp-right');
        result(i===answer,i===answer?'일치! 네 줄이 모두 같아요.':'정답은 '+'ABC'[answer]+'예요. 꺾인 줄을 비교해 봐요.');
      }else if(a==='gpFood'){
        if(i!==order[picked])return result(false,'다음 재료는 '+foods[order[picked]]+'였어요.');
        dialog.querySelector('.gp-stack').insertAdjacentHTML('beforeend',layer(i));
        dialog.querySelectorAll('.gp-order span')[picked++].classList.add('gp-used');
        if(picked===order.length){
          dialog.querySelector('.gp-stack').insertAdjacentHTML('beforeend','<i class="gp-bread gp-top"></i>');
          result(true,'주문 완성! 잘 쌓았어요.');
        }
      }
    };
    function route(e){if(dialog.contains(e.target)){e.stopImmediatePropagation();handle(e)}}
    window.addEventListener('click',route,true);
    dialog.showModal();draw();
  }
  // 일반 행동 처리 전에 열어 이전 선택 결과를 지우지 않는다.
  window.addEventListener('click',e=>{
    const el=e.target.closest('[data-a=gPractice]');
    if(!el||!$app.contains(el)||!games[el.dataset.v]||document.querySelector('.moment,.gp-modal'))return;
    e.stopImmediatePropagation();open(el.dataset.v);
  },true);
})();
