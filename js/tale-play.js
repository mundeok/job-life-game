// 직업별 특별 엔딩: 게임 화면에 잇기 (GPT 시험판 tale-play.js를 2026-12-15에 다시 씀)
// - 일한 지 세 번째 턴에 그 직업의 위기 장면(epilogue.js) → 첫 선택(2개)
// - 네 턴 뒤 📌 그때 고른 것이 돌아오고, 직업마다 다른 두 번째 선택(tale-next.js) → 특별 엔딩 5개 중 하나
// - 엔딩은 축하 카드·연표·엔딩 화면에 남고, 도감(칭호 도감 탭)에 "직업 특별 엔딩"으로 모인다(B.tales).
(() => {
  const plan = PHASES.wkPlan, last = PHASES.lifeLast;
  const T = id => CareerTales.db[id];
  function pending() {
    const w = S.wk;
    if (!w || w.paused || !Object.hasOwn(CareerTales.db, w.job)) return null;
    const p = S.careerTale;
    if (p && p.end != null) return null;
    if (!p || p.id !== w.job) return w.t >= 2 ? { id: w.job, start: w.t } : null;
    return w.t >= Math.min(21, p.start + 4) ? p : null;
  }
  const secondOpts = p => (TALE_NEXT[p.id] || [[], []])[p.first];
  function card(p) {
    const name = wjob(p.id).name, [problem, a, b] = T(p.id);
    const step = p.first == null ? 0 : 1;
    const opts = step ? secondOpts(p) : [a, b];
    const yrs = step ? Math.max(1, (S.wk.t - p.start) * (typeof wkYrs === 'function' ? wkYrs() : 1)) : 0;
    return `<div class="card event-card story-focus tale-card">
      <div class="back-tag">${step ? `📌 ${yrs}년 전 나는: ${esc(T(p.id)[1 + p.first])}` : `📖 ${esc(name)} 이야기 · 1 / 2`}</div>
      <div class="ic">${wjob(p.id).icon}</div>
      <h2>${step ? `"${esc(problem)}" 그날 고른 길에서 뜻밖의 기회가 생겼어요. 이제 어떻게 할까요?` : `"${esc(problem)}"`}</h2>
      ${step ? '' : '<p class="muted">일하다 보면 이런 날이 와요. 이 순간을 어떻게 바꿔 볼까요?</p>'}
      <div class="answer-list">${opts.map((c, i) => `<button class="choice" data-a="talePick" data-v="${step}-${i}">${esc(c)}</button>`).join('')}</div></div>`;
  }
  function endText(p) {
    const [problem, a, b, ...titles] = T(p.id), first = [a, b][p.first], sec = secondOpts(p)[p.end - (p.first ? 2 : 0)];
    return { title: titles[p.end], line: `"${problem}" 그날 나는 '${first}'을(를) 골랐어요. 몇 해 뒤 ${sec}라고 마음먹었고, 그 끝에 이 이름이 붙었어요.` };
  }
  function endCard(p) {
    const e = endText(p), j = wjob(p.id);
    return `<div class="card tale-end"><h3>📖 나의 직업 특별 엔딩</h3><div class="te-title">${j.icon} ${esc(e.title)}</div><p>${esc(e.line)}</p></div>`;
  }
  window.taleEndCard = () => S.careerTale && S.careerTale.end != null ? endCard(S.careerTale) : '';
  PHASES.wkPlan = function () { const p = pending(); return p ? card(p) : plan.apply(this, arguments); };
  ACTIONS.talePick = v => {
    if (S.phase !== 'wkPlan') return;
    const p = pending();
    if (!p || !/^[01]-[012]$/.test(v) || +v[0] !== Number(p.first != null)) return;
    const n = +v[2], w = S.wk, msgs = S.rep ? S.rep.msgs : [];
    if (p.first == null) {
      if (!T(p.id)[1 + n]) return;
      S.careerTale = Object.assign({}, p, { first: n });
      wkApply({ perf: 1, life: { happy: 1 } }, msgs);
      const t = `📖 "${T(p.id)[0]}" → ${T(p.id)[1 + n]}`;
      msgs.push(t); UI.choiceReply = `${T(p.id)[1 + n]}. 이 선택은 몇 해 뒤에 다시 돌아와요.`;
      S.log.push({ age: wkAge(), t: `📖 ${T(p.id)[0]}` });
    } else {
      const opts = secondOpts(p); if (!opts[n]) return;
      const end = (p.first ? 2 : 0) + n, np = Object.assign({}, p, { end });
      S.careerTale = np;
      const eff = p.first === 0 ? { perf: 2, st: { detail: 1 } } : [{ perf: 1, life: { social: 3 } }, { perf: 2, life: { happy: 1 } }, { mentor: 1, life: { social: 2, happy: 2 } }][n];
      wkApply(eff, msgs);
      const e = endText(np);
      msgs.push(`🏅 특별 엔딩: ${e.title}`);
      UI.choiceReply = `${opts[n].replace(/^"|"$/g, '')} 그 끝에 "${e.title}"(이)라는 이름이 붙었어요!`;
      S.log.push({ age: wkAge(), t: `🏅 특별 엔딩: ${e.title}` });
      if (typeof portAdd === 'function') portAdd(`🏅 ${e.title}`);
      if (typeof moment === 'function') moment('🏅', `특별 엔딩: ${e.title}`, `${wjob(p.id).name}(으)로 일하며 얻은 나만의 결말이에요.`);
      B.tales = B.tales || {}; const key = `${p.id}:${end}`, isNew = !B.tales[key]; B.tales[key] = 1; saveBook();
      if (isNew) toast('📖 도감에 새 특별 엔딩이 기록됐어요!');
    }
    save(); render();
  };
  PHASES.lifeLast = function () { const p = S.careerTale; return (p && p.end != null ? endCard(p) : '') + last.apply(this, arguments); };
  // 엔딩 화면: 요약 카드 아래에
  endingCard = (f => function () { return f.apply(this, arguments) + window.taleEndCard(); })(endingCard);
  // 도감: 칭호 도감 탭 맨 아래에 직업 특별 엔딩
  endingBook = (f => function () {
    const got = B.tales || {}, ids = Object.keys(CareerTales.db), total = ids.length * 5, n = Object.keys(got).length;
    const rows = ids.filter(id => [0, 1, 2, 3, 4].some(i => got[`${id}:${i}`])).map(id => {
      const j = wjob(id);
      return `<div class="title-item got"><b>${j.icon} ${esc(j.name)}</b>${[0, 1, 2, 3, 4].map(i => got[`${id}:${i}`] ? `🏅 ${esc(T(id)[3 + i])}` : '❔ ???').join('<br>')}</div>`;
    }).join('');
    return f.apply(this, arguments) + `<h3 style="margin-top:20px">📖 직업 특별 엔딩 ${n} / ${total}</h3>
      <p class="muted" style="font-size:14px">직업마다 엔딩이 5개씩 있어요. 같은 직업이라도 다른 선택을 하면 다른 엔딩을 만나요.</p>
      ${rows ? `<div class="title-list">${rows}</div>` : '<p class="muted">아직 모은 특별 엔딩이 없어요. 일을 시작하고 세 번째 해쯤 첫 장면이 열려요.</p>'}`;
  })(endingBook);
})();
