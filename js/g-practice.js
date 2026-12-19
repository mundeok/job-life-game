'use strict';
(()=>{
  const games={
    baseball:['타격 연습','공을 보고 스윙해요.','안타','야구공이 노란 칸 안에 들어올 때 스윙!'],
    drone:['숲길 비행','나무 사이로 날아가요.','회 통과','아래에서 위로 한 줄씩 날아요. 바로 앞의 나무를 피해요.'],
    firefighter:['소방차 길 찾기','막힌 길을 돌아가요.','회 도착','훈련 지도에서 파란 점을 눌러 깃발까지 이동해요.'],
    idol:['무대 리듬 연습','박자에 맞춰 손뼉을 쳐요.','회 성공','음표가 노란 칸에 올 때마다 한 번씩, 두 번 연속 박수!'],
    gamedev:['게임 버그 찾기','잘못 표시된 모양을 찾아요.','개 수정','게임 화면에서 혼자 다른 모양을 눌러요.'],
    webtoon:['세 컷 웹툰','이야기를 순서대로 배치해요.','편 완성','맨 처음 일어난 일부터 차례로 눌러요.'],
    biologist:['현미경 관찰','작은 차이를 찾아요.','개 발견','관찰 그림에서 점이 네 개인 동그라미를 찾아요.'],
    athlete:['승부차기','골키퍼가 비운 곳을 노려요.','골','왼쪽 · 가운데 · 오른쪽 중 한 곳을 눌러 슛!'],
    profiler:['발자국 감식','같은 밑창 무늬를 찾아요.','개 일치','훈련장에 남은 발자국과 같은 신발 자국을 골라요.'],
    chef:['샌드위치 주문','주문대로 재료를 쌓아요.','개 완성','주문표를 왼쪽부터 보고 재료를 순서대로 눌러요.']
  };
  // 선택을 강제하지 않고 기존 카드와 행동을 그대로 둔다.
  for(const phase of ['wkPlan','wkEvent','proYa','yaEvent']){
    const original=PHASES[phase];
    PHASES[phase]=function(){
      const html=original.apply(this,arguments);
      const id=(phase==='proYa'||phase==='yaEvent')?S.ya?.job:S.wk?.job;
      if(phase==='yaEvent' && (id!=='athlete'||!/^fk_b/.test(S.ya?.ev)))return html;
      if(id==='athlete' && S.pro?.retired)return html;
      const job=id==='athlete' && S.flags?.sportBaseball?'baseball':id;
      if(phase==='wkEvent' && !/^(wk_job$|pro:|fk:[bv])/.test(S.wk?.ev))return html;
      if(!games[job] || !html || S.wk?.paused || (job==='athlete' && (!S.flags?.sportSoccer || S.flags?.sportBaseball || S.pro?.retired)))return html;
      const [name]=games[job];
      const invite=`<div class="gp-invite"><div><b>${name}</b><small>보상은 ‘오늘의 순간’에서 받아요.</small></div><button type="button" class="btn small" data-a="gPractice" data-v="${job}">자유 연습</button></div>`;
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
  // Decorative sprites keep the original labels, targets and timing.
  const pixel=(size,body)=>`<svg aria-hidden="true" class="gp-pixel" viewBox="0 0 ${size}" shape-rendering="crispEdges">${body}</svg>`;
  const keeperArt=pixel('26 26',`
    <path fill="#18263b" d="M8 2H18V11H20V15H17V21H20V24H14V19H12V24H6V21H9V15H6V11H8Z"/>
    <path fill="#ffd3a0" d="M9 5H17V10H9Z"/><path fill="#20223a" d="M10 6H12V8H10ZM14 6H16V8H14Z"/>
    <path fill="#ffaf38" d="M7 11H19V8H23V14H17V17H9V14H3V8H7Z"/>
    <path fill="white" d="M1 6H6V10H1ZM20 6H25V10H20ZM12 12H14V16H12Z"/>
    <path fill="#88f2e6" d="M1 9H6V11H1ZM20 9H25V11H20Z"/>`);
  const droneArt=pixel('36 22',`
    <path fill="#243458" d="M4 4H8V8H11V9H14V6H22V9H25V8H28V4H32V11H25V13H23V16H26V20H24V18H21V16H15V18H12V20H10V16H13V13H11V11H4Z"/>
    <path fill="#fffefa" d="M14 8H22V12H14ZM5 6H7V8H5ZM29 6H31V8H29Z"/>
    <path fill="#0ac5ed" d="M16 10H20V14H16Z"/>
    <path fill="#eb5349" d="M4 8H8V10H4ZM28 8H32V10H28Z"/>
    <g fill="#314067"><path class="gp-blade" d="M0 2H12V4H0Z"/><path class="gp-blade" d="M24 2H36V4H24Z"/></g>`);
  const treeArt=pixel('20 22',`<path fill="#773d29" d="M8 16H12V22H8Z"/>
    <path fill="#165c50" d="M9 0H11L17 8H14L19 13H16L20 18H0L4 13H1L6 8H3Z"/>
    <path fill="#409158" d="M9 0H11L16 7H13L17 12H13L16 16H3L8 10H5L9 6H6Z"/>
    <path fill="#aed762" d="M9 1H11L12 5H7ZM7 8H11L8 11H5ZM6 13H9L7 15H4Z"/>`);
  const truckArt=pixel('26 20',`<path fill="#182842" d="M1 5H15V3H20V5H22L25 10V16H22V19H17V16H10V19H5V16H1Z"/>
    <path fill="#f04a35" d="M2 6H21V9H23V11H24V15H2Z"/><path fill="white" d="M3 7H14V12H3ZM2 13H24V14H2Z"/>
    <path fill="#77dff4" d="M17 6H20L22 10H17ZM16 1H20V4H16Z"/><path fill="#fbe171" d="M2 3H14V5H2ZM22 11H25V13H22Z"/>`);
  function sole(n){
    const pattern=Array.from({length:4},(_,i)=>{
      const y=15+16*i;
      return n&(1<<i)?`<path d="M15 ${y}l15 7 15-7" fill="none" stroke="#fff6d9" stroke-width="5"/>`:
        `<path d="M15 ${y+2}h30" stroke="#fff6d9" stroke-width="5"/>`;
    }).join('');
    const code=[0,1,2,3].map(i=>n&(1<<i)?'꺾임':'일자').join(', ');
    return `<svg viewBox="0 0 60 108" role="img" aria-label="위에서부터 ${code}"><path fill="currentColor" d="M7 48Q-2 4 29 3Q62 0 53 45L47 75H13Z M13 80H47V88Q47 105 30 105T13 88Z"/>${pattern}<path stroke="#fff6d9" stroke-width="4" d="M19 88h22M24 95h12"/></svg>`;
  }
  // 자유 연습은 독립적으로 끝난다. 정식 도전일 때만 점수 하나를 전달한다.
  window.gPractice={
    info(job){return games[job]?.slice(0,2)},
    play(job,complete){if(games[job]&&!document.querySelector('.gp-modal'))open(job,complete)}
  };
  function open(job,complete){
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
      <span class="gp-keeper" aria-hidden="true">${keeperArt}</span></div><div class="gp-ball">⚽</div></div>`;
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
    let cursor,lane,steps,layout,position,panelOrder;
    const row=(a,labels)=>'<div class="gp-row">'+labels.map((x,i)=>button(a,x,i)).join('')+'</div>';
    const stories=[
      ['🌰 도토리를 심었다','🌱 싹이 났다','🌳 나무가 자랐다'],
      ['✏️ 밑그림을 그렸다','🎨 색을 채웠다','🖼️ 완성작을 전시했다'],
      ['🥚 알이 흔들렸다','🐣 껍데기가 갈라졌다','🐥 병아리가 걸었다'],
      ['🧊 얼음을 꺼냈다','💧 얼음이 녹았다','☀️ 물까지 말랐다'],
      ['🧶 털실을 샀다','🧵 목도리를 짰다','🧣 목도리를 둘렀다']
    ];
    const maps=['.....#...#...#..','.#...#...#.#...#','....##...#.#...#'];
    let storyDeck=shuffle(stories),mapDeck=shuffle(maps);
    function stage(){
      steps=0;
      if(job==='baseball'||job==='idol'){
        cursor=0;
        const bat=job==='baseball';
        return `<div class="gx-time"><div class="gx-track"><span>${bat?'⚾':'♫'}</span></div>
          ${button('gpHit',bat?'스윙!':'👏 박수!')}</div>`;
      }
      if(job==='drone'){
        lane=1;
        layout=Array.from({length:3+round},()=>rand(3));
        return '<div class="gx-air"></div>'+row('gpFly',['↖ 왼쪽','↑ 직진','↗ 오른쪽']);
      }
      if(job==='firefighter'){
        layout=mapDeck[round].split('');
        // 왼쪽 아래에서 오른쪽 위로 이동한다.
        position=12;
        return '<div class="gx-map"></div>'+button('gpReset','출발점으로');
      }
      if(job==='webtoon'){
        panelOrder=shuffle([0,1,2]);
        if(panelOrder.join('')==='012')panelOrder.reverse();
        return '<div class="gx-panels">'+panelOrder.map((v,i)=>button('gpPanel',storyDeck[round][v],i)).join('')+'</div>';
      }
      const size=3+round;
      answer=rand(size*size);
      const dev=job==='gamedev';
      const mark=dev?['▶','▲','◆'][round]:'';
      const alt=dev?['◀','▼','◇'][round]:'';
      function cell(odd){
        const count=odd?4:3;
        return `<svg viewBox="0 0 50 50" role="img" aria-label="점 ${count}개"><circle cx="25" cy="25" r="22" fill="#c4f5dc" stroke="#348e86" stroke-width="3"/>
          <g fill="#155f65" transform="rotate(${rand(360)} 25 25)"><circle cx="25" cy="14" r="4"/><circle cx="15" cy="31" r="4"/><circle cx="35" cy="31" r="4"/>${odd?'<circle cx="25" cy="24" r="4"/>':''}</g></svg>`;
      }
      return `<div class="gx-scan" style="--n:${size}">`+Array.from({length:size*size},(_,i)=>
        button('gpScan',dev?(i===answer?alt:mark):cell(i===answer),i)).join('')+'</div>';
    }
    function air(){
      const area=dialog.querySelector('.gx-air');
      area.innerHTML=layout.slice(steps,steps+4).reverse().map((block,i,arr)=>
        '<div>'+[0,1,2].map(x=>'<span>'+(block===x?'<b role="img" aria-label="나무">'+treeArt+'</b>':'·')+'</span>').join('')+'</div>').join('')+
        '<div>'+[0,1,2].map(x=>'<span>'+(x===lane?'<i class="gx-drone" role="img" aria-label="드론">'+droneArt+'</i>':'')+'</span>').join('')+'</div>';
      const btns=dialog.querySelectorAll('[data-a=gpFly]');
      btns[0].disabled=lane===0;btns[2].disabled=lane===2;
    }
    function routeMap(){
      dialog.querySelector('.gx-map').innerHTML=layout.map((v,i)=>{
        const distance=Math.abs(i%4-position%4)+Math.abs((i>>2)-(position>>2));
        return button('gpWalk',i===position?'<span role="img" aria-label="소방차">'+truckArt+'</span>' :i===3?'🏁':v==='#'?'🚧':distance===1?'●':'·',i,
          v==='#'||distance!==1?'disabled':'aria-label="'+(i<position?(i===position-1?'왼쪽':'위'):(i===position+1?'오른쪽':'아래'))+'으로 이동"');
      }).join('');
    }
    function activate(){
      if(job==='drone')air();
      if(job==='firefighter')routeMap();
      if(job==='baseball'||job==='idol'){
        const token=dialog.querySelector('.gx-track span');
        function tick(){
          token.style.left=(5+cursor*9)+'%';
          const hit=cursor>=4&&cursor<=6;
          dialog.querySelector('[data-a=gpHit]').classList.toggle('gx-now',hit);
          cursor=(cursor+1)%11;
        }
        tick();beat=setInterval(tick,[190,155,125][round]);
      }
    }
    function playExtra(a,i,b){
      if(a==='gpHit'){
        const ok=b.classList.contains('gx-now');
        if(job==='idol' && ok && steps===0){
          steps=1;cursor=0;
          b.classList.remove('gx-now');
          dialog.querySelector('.gx-track span').style.left='5%';
          dialog.querySelector('.gp-note').textContent='첫 박자 성공! 한 번 더!';
          return;
        }
        result(ok,ok?(job==='idol'?'박자가 딱 맞았어요!':'안타! 멋진 타격이에요.'):'가운데 노란 칸에서 눌러 봐요.');
      }else if(a==='gpScan'){
        dialog.querySelectorAll('[data-a=gpScan]')[answer].classList.add('gp-right');
        result(i===answer,i===answer?'발견! 정확히 찾았어요.':'테두리가 빛나는 칸을 살펴봐요.');
      }else if(a==='gpFly'){
        lane+=i-1;
        if(layout[steps]===lane)return result(false,'나무에 막혔어요. 바로 앞줄을 확인해요.');
        steps++;air();
        if(steps===layout.length)result(true,'무사히 통과했어요!');
      }else if(a==='gpWalk'||a==='gpReset'){
        position=a==='gpReset'?12:i;
        routeMap();if(position===3)result(true,'목적지까지 길을 찾았어요!');
      }else if(a==='gpPanel'){
        if(panelOrder[i]!==steps)return result(false,'다음 장면은 '+storyDeck[round][steps]+'예요.');
        b.disabled=true;b.textContent=(++steps)+'컷 · '+b.textContent;
        if(steps===3)result(true,'세 컷 이야기가 완성됐어요!');
      }
    }
    function draw(){
      stop();busy=false;
      const done=round===3;
      if(done&&complete){dialog.close();cleanup();return}
      dialog.innerHTML=`<header><b>${complete?'도전':'연습'} · ${name}</b>${button('gpExit',complete?'나가기':'닫기')}</header>
        ${done?`<section class="gp-end"><strong>${score} ${unit}</strong><p>${score===3?'세 번 모두 성공했어요!':['골키퍼가 움직인 직후 빈 곳을 노려 봐요.','밑창의 꺾인 줄이 몇 번째인지 살펴봐요.','주문표에서 체크된 재료 다음을 살펴봐요.'][['athlete','profiler','chef'].indexOf(job)]||help}</p>
        ${button('gpExit','인생으로 돌아가기')}${button('gpReplay','다시 도전')}</section>`:
        `<div class="gp-progress">도전 ${round+1} / 3 <b>${score} ${unit}</b></div><p>${help}</p>
        ${job==='athlete'?field():job==='profiler'?lab():job==='chef'?kitchen():stage()}
        <div class="gp-note" role="status"></div>`}`;
      if(!done)activate();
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
      note.dataset.result=ok?'ok':'retry';
      note.textContent=msg;
      dialog.querySelector('.gp-progress b').textContent=score+' '+unit;
      if(round===2&&complete)complete(score);
      timer=setTimeout(()=>{round++;draw()},ok?1050:1800);
    }
    function handle(e){
      const b=e.target.closest('button');if(!b)return;
      const a=b.dataset.a,i=Number(b.dataset.v);
      if(a==='gpExit'){dialog.close();cleanup();return}
      if(a==='gpReplay'){storyDeck=shuffle(stories);mapDeck=shuffle(maps);round=score=0;draw();return}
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
      }else playExtra(a,i,b);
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
