// 직업 미니게임 (2026-12-15, GPT 재미 평가 제안 7번)
// 직업 생활 세 턴마다 한 번, 15초쯤 되는 "⚡ 오늘의 순간". 5가지 놀이를 50개 직업이 나눠 쓴다.
//  timing(딱 맞는 순간 누르기) · reaction(신호 보고 빨리 누르기) · find(단서·물건 찾기) · order(일 순서 맞추기) · match(알맞은 짝 찾기)
// 점수 0~3에 따라 성과와 그 직업 능력치가 조금 오른다. 틀려도 훈계 없이 "다음엔 더 잘할 거예요". 건너뛸 수도 있다.
const MINI_TIMING = {
  athlete: ['⚽ 페널티킥', '골키퍼가 움직이는 사이, 점이 초록 칸(골대 구석)에 들어올 때 차요!'],
  chef: ['🔥 불 조절', '점이 초록 칸(딱 알맞게 익은 때)에 들어올 때 불을 꺼요!'], baker: ['🍞 오븐에서 꺼내기', '점이 초록 칸(노릇노릇한 때)에 들어올 때 꺼내요!'],
  pilot: ['🛬 부드러운 착륙', '점이 초록 칸(활주로 시작점)에 올 때 바퀴를 내려요!'], drone: ['📦 짐 내려놓기', '점이 초록 칸(마당 한가운데)에 올 때 짐을 놓아요!'],
  idol: ['🎵 박자 맞추기', '점이 초록 칸(강한 박자)에 들어올 때 동작을 해요!'], actor: ['🎬 대사 타이밍', '점이 초록 칸(상대 대사가 끝난 순간)에 올 때 말해요!'], musician: ['🎹 박자 맞추기', '점이 초록 칸(첫 박)에 올 때 건반을 눌러요!'],
  voice: ['🎙️ 입 모양 맞추기', '점이 초록 칸(캐릭터 입이 열리는 순간)에 올 때 말해요!'], hairdresser: ['✂️ 한 번에 다듬기', '점이 초록 칸(딱 맞는 길이)에 올 때 잘라요!'],
  makeup: ['🖌️ 한 번에 긋기', '점이 초록 칸에 올 때 붓을 떼요!'], magician: ['🎩 카드 바꿔치기', '관객이 다른 곳을 보는 순간(초록 칸)에 바꿔요!'], smartfarm: ['💧 물 주는 때', '점이 초록 칸(흙이 마르기 시작할 때)에 올 때 물을 줘요!'],
  astronaut: ['🛰️ 도킹', '점이 초록 칸(연결 구멍)에 올 때 붙여요!'], soldier: ['🪂 낙하산 펴기', '점이 초록 칸(알맞은 높이)에 올 때 펴요!'],
};
const MINI_REACT = {
  gamer: ['🎮 반응 속도', '화면이 초록으로 바뀌면 바로 눌러요!'], firefighter: ['🚒 출동 벨', '벨이 울리면(초록) 바로 눌러 출동해요!'], police: ['🚓 신호 확인', '무전이 오면(초록) 바로 눌러 응답해요!'],
  announcer: ['🎙️ 큐 사인', 'PD님 손이 내려가면(초록) 바로 말을 시작해요!'], attendant: ['🔔 승객 호출', '호출 불이 켜지면(초록) 바로 달려가요!'],
  creator: ['📸 셔터 찬스', '고양이가 하품하는 순간(초록) 찍어요!'], reporter: ['📸 결정적 순간', '선수가 결승선을 넘는 순간(초록) 찍어요!'], nurse: ['🛎️ 호출 벨', '병실 호출 불(초록)이 켜지면 바로 가요!'],
};
const MINI_FIND = {
  profiler: ['🔍 현장 단서 찾기', ['👣', '🧤', '🔑'], ['🪑', '📚', '🪴', '🖼️', '🧸', '🕰️', '🛋️', '💡', '🪞', '📦', '🧺', '🎒', '🧦']],
  police: ['🔍 잃어버린 물건 찾기', ['🚲', '👛', '🔑'], ['🌳', '🚗', '🏠', '🐕', '🛴', '🪧', '🚏', '🗑️', '☂️', '🧢', '📮', '🛍️', '🪑']],
  doctor: ['🩺 증상 찾기', ['🤧', '🤒', '🤕'], ['😀', '😊', '😄', '🙂', '😃', '😁', '😌', '😉', '😆', '🤗', '😇', '🥰', '😎']],
  vet: ['🐾 아픈 동물 찾기', ['🤕', '🤧', '🤒'], ['🐶', '🐱', '🐰', '🐹', '🐦', '🐢', '🐟', '🦜', '🐿️', '🐭', '🐥', '🦔', '🐕']],
  biologist: ['🐸 숨은 생물 찾기', ['🐸', '🦋', '🐞'], ['🌿', '🍃', '🌱', '🌾', '🪨', '🌳', '🍂', '🌼', '🪵', '💧', '🌸', '☘️', '🌲']],
  zookeeper: ['🦦 숨은 수달 찾기', ['🦦', '🦦', '🦦'], ['🪨', '🌿', '💧', '🪵', '🐟', '🌊', '🍃', '🦆', '🐢', '🌾', '🪷', '🐚', '🦀']],
  weather: ['☁️ 비구름 찾기', ['🌧️', '⛈️', '🌧️'], ['☀️', '⛅', '🌤️', '☁️', '🌈', '🌙', '⭐', '🌥️', '☀️', '🌤️', '⛅', '🌙', '☁️']],
  climate: ['🌡️ 뜨거운 곳 찾기', ['🔥', '🔥', '🔥'], ['🌳', '🏠', '🌲', '🏢', '🌳', '⛲', '🌿', '🏫', '🌲', '🏬', '🌳', '🚲', '🌴']],
  librarian: ['📚 찾는 책 고르기', ['📕', '📗', '📘'], ['📙', '📓', '📔', '📒', '📰', '🗞️', '📃', '📄', '📑', '🗂️', '📁', '📂', '🧾']],
  pharmacist: ['💊 처방전의 약 찾기', ['💊', '🩹', '🧴'], ['🧃', '🍬', '🧸', '🪥', '🧼', '🧻', '🕶️', '🧦', '🎀', '🪮', '🧽', '🪒', '🧯']],
  store: ['🛒 손님이 찾는 물건', ['🥛', '🍞', '🥚'], ['🧃', '🍫', '🍪', '🧀', '🥫', '🍜', '🍙', '🍩', '🥤', '🍭', '🧈', '🥨', '🍿']],
  travel: ['🗺️ 숨은 골목 명소', ['⛩️', '🏮', '🍡'], ['🏢', '🏬', '🚗', '🚕', '🏪', '🚏', '🏦', '🚦', '🏨', '🚙', '🏤', '🛣️', '🚌']],
};
const MINI_MATCH = {
  counselor: ['💬 마음과 방법 짝짓기', [['😢 속상해요', '🫂 끝까지 들어 주기'], ['😠 화가 나요', '🌬️ 같이 숨 고르기'], ['😟 걱정돼요', '📝 걱정 적어 보기']]],
  teacher: ['🍎 아이에게 맞는 방법', [['🙋 질문이 많은 아이', '💡 같이 찾아보기'], ['😶 말이 없는 아이', '🤝 작은 역할 맡기기'], ['🏃 몸이 근질근질한 아이', '🧩 움직이는 활동']]],
  socialworker: ['🤲 이웃에게 맞는 도움', [['👵 혼자 사시는 어르신', '📞 안부 전화'], ['👦 저녁을 혼자 먹는 아이', '🍚 마을 밥상'], ['👨‍👩‍👧 이사 온 가족', '🗺️ 동네 안내']]],
  pettrainer: ['🐕 행동과 훈련 짝짓기', [['🐕 자꾸 짖어요', '🦴 조용할 때 칭찬'], ['🐕 줄을 당겨요', '🚶 멈췄다 다시 걷기'], ['🐕 손님을 무서워해요', '🍖 천천히 간식 주기']]],
  lawyer: ['⚖️ 고민과 도움 짝짓기', [['📄 계약서가 어려워요', '🖍️ 그림으로 풀기'], ['🏠 이웃과 다퉜어요', '🤝 마주 앉아 이야기'], ['❓ 내 권리가 궁금해요', '📘 쉬운 안내서']]],
  civil: ['🏛️ 민원과 해결 짝짓기', [['🚌 버스가 너무 늦어요', '🕐 시간표 고치기'], ['💡 가로등이 꺼졌어요', '🔧 고치는 팀 보내기'], ['🛝 놀이터가 낡았어요', '📐 새로 짓는 계획']]],
  politician: ['🗳️ 목소리와 약속 짝짓기', [['👧 놀 곳이 없어요', '🛝 놀이터 만들기'], ['👴 계단이 힘들어요', '🛗 엘리베이터 놓기'], ['🚲 자전거 길이 위험해요', '🛣️ 안전한 길 만들기']]],
};
function miniType(jid) {
  if (MINI_TIMING[jid]) return 'timing';
  if (MINI_REACT[jid]) return 'reaction';
  if (MINI_FIND[jid]) return 'find';
  if (MINI_MATCH[jid]) return 'match';
  if (typeof JOB_STEPS !== 'undefined' && JOB_STEPS[jid] && JOB_STEPS[jid].length >= 3) return 'order';
  return 'timing';
}
function miniNew(jid) {
  const t = miniType(jid), j = wjob(jid) || job(jid), M = { t, jid, stage: 'intro', score: 0, tries: 0 };
  if (t === 'timing') { const d = MINI_TIMING[jid] || [`⏱️ ${j.name}의 딱 맞는 순간`, '점이 초록 칸에 들어올 때 눌러요!']; M.title = d[0]; M.how = d[1] + ' (기회 3번)'; }
  if (t === 'reaction') { const d = MINI_REACT[jid]; M.title = d[0]; M.how = d[1] + ' (3번, 초록이 되기 전에 누르면 다시)'; }
  if (t === 'find') {
    const d = MINI_FIND[jid]; M.title = d[0]; M.how = `${d[1].join(' ')} 세 개를 찾아 눌러요! (15초)`;
    const tiles = shuffle(d[2].slice()).slice(0, 13).concat(d[1]); M.tiles = shuffle(tiles).map(x => ({ x, hit: 0, want: d[1].includes(x) }));
    M.need = M.tiles.filter(z => z.want).length;
  }
  if (t === 'match') { const d = MINI_MATCH[jid]; M.title = d[0]; M.how = '왼쪽을 누르고, 어울리는 오른쪽을 눌러요!'; M.pairs = d[1]; M.right = shuffle(d[1].map((p, i) => i)); M.done = []; M.sel = null; M.miss = 0; }
  if (t === 'order') { const st = JOB_STEPS[jid].slice(0, 4); M.title = `📋 ${j.name}의 하루 순서`; M.how = '일하는 순서대로 하나씩 눌러요!'; M.steps = st; M.mix = shuffle(st.map((s, i) => i)); M.next = 0; M.miss = 0; }
  return M;
}
function miniDue() {
  const w = S.wk;
  return w && !w.paused && w.job && w.t % 3 === 2 && S.miniFor !== w.t;
}
wkStartTurn = (f => function () {
  if (miniDue()) { S.miniFor = S.wk.t; UI.mini = miniNew(S.wk.job); S.phase = 'mini'; save(); render(); return; }
  return f.apply(this, arguments);
})(wkStartTurn);
function miniStop() { const M = UI.mini; if (!M) return; cancelAnimationFrame(M.raf); clearTimeout(M.to); clearInterval(M.iv); }
function miniFinish() {
  const M = UI.mini; miniStop(); M.stage = 'done';
  M.score = Math.max(0, Math.min(3, M.score));
  refreshPlay();
}
const MINI_SAY = ['괜찮아요. 처음엔 누구나 그래요. 하다 보면 손이 기억해요.', '조금씩 감이 와요. 다음엔 더 잘할 거예요.', '잘했어요! 동료가 엄지를 들었어요.', '완벽해요! 오늘 일터에서 가장 멋진 순간이었어요.'];
PHASES.mini = function () {
  const M = UI.mini || (UI.mini = miniNew(S.wk.job)), j = wjob(M.jid) || job(M.jid);
  const head = `<div class="back-tag">⚡ 오늘의 순간 · ${j.icon} ${esc(j.name)}</div><h2>${M.title}</h2>`;
  if (M.stage === 'intro') return `<div class="card event-card mini-card">${head}<p>${M.how}</p>
    <div class="row" style="justify-content:center;gap:10px;margin-top:10px"><button class="btn orange" data-a="miniGo">해 보기 ▶</button><button class="btn ghost" data-a="miniSkip">이번엔 건너뛰기</button></div></div>`;
  if (M.stage === 'done') return `<div class="card event-card mini-card">${head}<div class="mini-score">${'⭐'.repeat(M.score)}${'☆'.repeat(3 - M.score)}</div><p>${MINI_SAY[M.score]}</p>
    <button class="btn orange" data-a="miniEnd">계속 ▶</button></div>`;
  let body = '';
  if (M.t === 'timing') body = `<div class="mini-bar"><div class="mini-zone" style="left:${M.zone}%;width:${M.zw}%"></div><div class="mini-dot" id="miniDot"></div></div>
    <p class="muted">남은 기회 ${3 - M.tries}번 · 성공 ${M.score}번</p><button class="btn orange mini-big" data-a="miniTap">지금!</button>`;
  if (M.t === 'reaction') body = `<button class="mini-signal ${M.go ? 'go' : ''}" data-a="miniTap">${M.go ? '지금!' : M.early ? '조금 일렀어요! 다시 기다려요…' : '기다려요…'}</button><p class="muted">${M.tries} / 3번 · 빨랐던 번 ${M.score}</p>`;
  if (M.t === 'find') body = `<p class="muted">⏳ ${M.left}초 · 찾은 것 ${M.score} / ${M.need}</p><div class="mini-grid">${M.tiles.map((z, i) => `<button class="mini-tile ${z.hit ? (z.want ? 'ok' : 'no') : ''}" data-a="miniPick" data-v="${i}" ${z.hit ? 'disabled' : ''}>${z.x}</button>`).join('')}</div>`;
  if (M.t === 'match') body = `<div class="mini-match"><div>${M.pairs.map((p, i) => `<button class="choice ${M.sel === i ? 'on' : ''} ${M.done.includes(i) ? 'ok' : ''}" data-a="miniPick" data-v="L${i}" ${M.done.includes(i) ? 'disabled' : ''}>${p[0]}</button>`).join('')}</div>
    <div>${M.right.map(i => `<button class="choice ${M.done.includes(i) ? 'ok' : ''}" data-a="miniPick" data-v="R${i}" ${M.done.includes(i) ? 'disabled' : ''}>${M.pairs[i][1]}</button>`).join('')}</div></div>${M.msg ? `<p class="muted">${M.msg}</p>` : ''}`;
  if (M.t === 'order') body = `<div class="mini-order">${M.steps.slice(0, M.next).map((s, i) => `<span class="chip up">${i + 1}. ${esc(s)}</span>`).join('')}</div>
    <div class="answer-list">${M.mix.filter(i => i >= M.next).map(i => `<button class="choice" data-a="miniPick" data-v="${i}">${esc(M.steps[i])}</button>`).join('')}</div>${M.msg ? `<p class="muted">${M.msg}</p>` : ''}`;
  return `<div class="card event-card mini-card">${head}${body}</div>`;
};
function miniTimingRun() {
  const M = UI.mini; M.pos = 0; M.dir = 1; const sp = 1.6 + Math.random() * 0.8;
  const step = () => {
    if (!UI.mini || UI.mini !== M || M.stage !== 'play') return;
    M.pos += M.dir * sp; if (M.pos >= 100) { M.pos = 100; M.dir = -1; } if (M.pos <= 0) { M.pos = 0; M.dir = 1; }
    const el = document.getElementById('miniDot'); if (el) el.style.left = M.pos + '%';
    M.raf = requestAnimationFrame(step);
  };
  M.raf = requestAnimationFrame(step);
}
function miniReactWait() { const M = UI.mini; M.go = false; M.to = setTimeout(() => { if (UI.mini === M && M.stage === 'play') { M.go = true; M.goAt = Date.now(); refreshPlay(); } }, 900 + Math.random() * 2000); }
Object.assign(ACTIONS, {
  miniGo() {
    const M = UI.mini; M.stage = 'play';
    if (M.t === 'timing') { M.zw = 18; M.zone = 15 + Math.floor(Math.random() * 60); refreshPlay(); miniTimingRun(); return; }
    if (M.t === 'reaction') { refreshPlay(); miniReactWait(); return; }
    if (M.t === 'find') { M.left = 15; M.iv = setInterval(() => { if (UI.mini !== M) return clearInterval(M.iv); M.left--; if (M.left <= 0) miniFinish(); else refreshPlay(); }, 1000); }
    refreshPlay();
  },
  miniTap() {
    const M = UI.mini; if (!M || M.stage !== 'play') return;
    if (M.t === 'timing') {
      M.tries++; if (M.pos >= M.zone - 1 && M.pos <= M.zone + M.zw + 1) { M.score++; toast('딱 맞았어요! ✨'); } else toast('아깝다! 조금 ' + (M.pos < M.zone ? '빨랐어요' : '늦었어요'));
      if (M.tries >= 3) return miniFinish();
      M.zone = 15 + Math.floor(Math.random() * 60); refreshPlay(); return;
    }
    if (M.t === 'reaction') {
      if (!M.go) {
        clearTimeout(M.to); M.early = true; M.eCnt = (M.eCnt || 0) + 1;
        if (M.eCnt >= 3) { M.eCnt = 0; M.tries++; toast('이번 판은 넘어가요. 초록이 될 때까지 기다려 봐요!'); if (M.tries >= 3) return miniFinish(); }
        refreshPlay(); miniReactWait(); return;
      }
      M.eCnt = 0;
      const ms = Date.now() - M.goAt; M.tries++; M.early = false; if (ms <= 650) M.score++; toast(`${ms}ms!`);
      if (M.tries >= 3) return miniFinish();
      refreshPlay(); miniReactWait();
    }
  },
  miniPick(v) {
    const M = UI.mini; if (!M || M.stage !== 'play') return;
    if (M.t === 'find') { const z = M.tiles[+v]; if (!z || z.hit) return; z.hit = 1; if (z.want) { M.score++; if (M.score >= M.need) return miniFinish(); } refreshPlay(); return; }
    if (M.t === 'order') {
      const i = +v; if (i === M.next) { M.next++; M.msg = ''; if (M.next >= M.steps.length) { M.score = Math.max(0, 3 - M.miss); return miniFinish(); } }
      else { M.miss++; M.msg = `"${M.steps[i]}"은(는) 조금 뒤에 해요. 다른 걸 먼저 해 볼까요?`; }
      refreshPlay(); return;
    }
    if (M.t === 'match') {
      if (v[0] === 'L') { M.sel = +v.slice(1); M.msg = ''; refreshPlay(); return; }
      if (M.sel == null) { M.msg = '왼쪽을 먼저 골라요.'; refreshPlay(); return; }
      const r = +v.slice(1);
      if (r === M.sel) { M.done.push(r); M.sel = null; M.msg = ''; if (M.done.length >= M.pairs.length) { M.score = Math.max(0, 3 - M.miss); return miniFinish(); } }
      else { M.miss++; M.msg = '음, 다른 방법이 더 잘 맞을 것 같아요.'; }
      refreshPlay();
    }
  },
  miniSkip() { miniStop(); UI.mini = null; S.phase = 'wkPlan'; wkStartTurn(); },
  miniEnd() {
    const M = UI.mini; UI.mini = null; const j = wjob(M.jid) || job(M.jid);
    wkStartTurn();
    if (S.rep) {
      wkApply({ perf: M.score * 0.5, st: M.score && j.main ? { [j.main]: M.score } : {} }, S.rep.msgs);
      S.rep.msgs.push(`⚡ 오늘의 순간 "${M.title}": ${'⭐'.repeat(M.score) || '다음엔 더 잘할 거예요'}`);
    }
    save();
  },
});
