// 갈림길 공통 데이터 (2026-12-18, GPT 10차 "결정적 순간" 연출 연동 준비)
// 모든 중요한 갈림길(축구·야구·교사·게임 개발자·7개 직업)을 같은 모양으로 읽을 수 있게 한다.
//  - forkNow(): 지금 화면이 갈림길이면 { id, job, stage, kind, age, title, options:[{ i, t, gain, lose }] }, 아니면 null
//  - S.forkHist: 고른 갈림길 기록(한 판 동안, 저장에 들어감) [{ id, job, stage, kind, age, pick, t, gain, lose, result }]
//  - 화면: #app 에 data-fork-id·data-fork-kind·data-fork-stage, 갈림길 카드(.event-card / .card)에 같은 data-fork-id
//  - 알림: window 에 CustomEvent 'jlg:fork-show'(detail = forkNow()), 'jlg:fork-pick'(detail = S.forkHist 한 줄)
//  - FORK_LIST: 갈림길 ID 목록(직업·시기·설명) — docs/GPT_INTEGRATION.md 에 사용법
// 게임 진행은 바꾸지 않는다(읽기만 하고, 고른 뒤 기록만 남김). g- 파일보다 먼저 불러온다.
'use strict';

const FORK_STAGE_NAME = { youth: '학생 때', rookie: '프로 첫해', early: '초년', mid: '중년', vet: '베테랑' };
const FORK_LIST = (() => {
  const L = [
    ['fork.soccer.youth', 'athlete', 'youth', '유소년 대회: 주전 윙어 도전 / 빈자리 풀백'],
    ['fork.soccer.rookie', 'athlete', 'rookie', '프로 첫해: 강팀에서 배우기 / 임대로 실전'],
    ['fork.soccer.vet', 'athlete', 'vet', '30살 넘어: 후배에게 양보 / 다른 팀에서 한 시즌 더'],
    ['fork.baseball.youth', 'athlete', 'youth', '고교 야구: 투수 / 유격수'],
    ['fork.baseball.rookie', 'athlete', 'rookie', '프로 첫해: 2군에서 다듬기 / 1군 바로'],
    ['fork.baseball.vet', 'athlete', 'vet', '은퇴 두 해 전: 플레잉 코치 / 다른 구단에서 한 시즌 더'],
    ['fork.teacher.early', 'teacher', 'early', '발표가 어려운 아이: 짝과 함께 / 그림·글 먼저'],
    ['fork.gamedev.early', 'gamedev', 'early', '출시 직전: 새 기능 / 안정성'],
    ['fork.gamer.rookie', 'gamer', 'rookie', '프로 첫해: 강팀 후보로 배우기 / 작은 팀 주전'],
    ['fork.gamer.vet', 'gamer', 'vet', '은퇴 두 해 전: 연습생 가르치기 / 해설 방송(두 번째 진로와 이어짐)'],
  ];
  if (typeof F2 === 'object') Object.keys(F2).forEach(j => ['e', 'm', 'v'].forEach(s => { const d = F2[j][s]; if (d) { const st = { e: 'early', m: 'mid', v: 'vet' }[s]; L.push([`fork.${j}.${st}`, j, st, String(typeof d.title === 'function' ? '' : d.title || '').replace(/<[^>]+>/g, '').replace(/\{p\}/g, '동료').replace(/\{role\}/g, '내 일').slice(0, 60)]); } }));
  return L.map(([id, job, stage, about]) => ({ id, job, stage, about }));
})();

const fiTxt = t => String(t == null ? '' : (typeof fill === 'function' ? fill(String(t)) : t)).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const fiOpts = list => (list || []).map((c, i) => { const gl = (c.e && c.e.gl) || c.gl || {}; return { i, t: fiTxt(c.t), gain: fiTxt(gl.g), lose: fiTxt(gl.l) }; });
// f2 의 fid(fork.doctor.e.back)를 공통 이름(fork.doctor.early + kind back)으로
function fiFromFid(fid) {
  const p = fid.split('.'), st = { e: 'early', m: 'mid', v: 'vet' }[p[2]] || p[2];
  return { id: `fork.${p[1]}.${st}`, job: p[1], stage: st, kind: p[3] || 'fork' };
}
const FI_WK = { t: ['teacher', 'early', 'fork'], tb: ['teacher', 'early', 'back'], g: ['gamedev', 'early', 'fork'], gb: ['gamedev', 'early', 'back'],
  r: ['gamer', 'rookie', 'fork'], rb: ['gamer', 'rookie', 'back'], x: ['gamer', 'vet', 'fork'], xb: ['gamer', 'vet', 'back'],
  b: ['baseball', 'rookie', 'fork'], bb: ['baseball', 'rookie', 'back'], v: ['baseball', 'vet', 'fork'], vb: ['baseball', 'vet', 'back'] };
const fiMk = (job, stage, kind, real) => ({ id: `fork.${job}.${stage}`, job: real || job, stage, kind });

function forkNow() {
  if (typeof S === 'undefined' || !S) return null;
  let m = null, title = '', opts = null, age = S.age;
  try {
    if (S.phase === 'event' && S.cur && typeof curEvent === 'function') {
      const id = S.cur.id || '', r = /^dpFork(B?)(b?)$/.exec(id);
      if (r) { const ev = curEvent(); m = fiMk(r[1] ? 'baseball' : 'soccer', 'youth', r[2] ? 'back' : 'fork', 'athlete'); title = ev.title; opts = ev.choices; }
    } else if (S.phase === 'wkEvent' && S.wk && typeof S.wk.ev === 'string') {
      const ev = S.wk.ev; age = wkAge();
      if (/^(fk|f2|fg|pro):/.test(ev)) {
        const d = wkEventDef();
        if (ev.startsWith('f2:') && d && d.fid) m = fiFromFid(d.fid);
        else if (ev.startsWith('fg:') && FI_WK[ev.slice(3)]) { const [j, s, k] = FI_WK[ev.slice(3)]; m = fiMk(j, s, k); }
        else if (ev.startsWith('fk:') && FI_WK[ev.slice(3)]) { const [j, s, k] = FI_WK[ev.slice(3)]; m = fiMk(j, s, k, j === 'baseball' ? 'athlete' : j); }
        else if (ev === 'pro:proRookie') m = fiMk('soccer', 'rookie', 'fork', 'athlete');
        else if (ev === 'pro:proVet') m = fiMk('soccer', 'vet', 'fork', 'athlete');
        else if (ev === 'pro:back' && S.pro && S.pro.pend && /^pro(Rookie|Vet)$/.test(S.pro.pend.id)) m = fiMk('soccer', S.pro.pend.id === 'proVet' ? 'vet' : 'rookie', 'back', 'athlete');
        if (m && d) { title = d.title; opts = d.choices || d.opts; }
      }
    } else if (S.phase === 'yaEvent' && S.ya && /^fg_(r|rb)$/.test(S.ya.ev || '')) {
      const e = YA_EVENTS.find(x => x.id === S.ya.ev); age = yaAge();
      m = fiMk('gamer', 'rookie', S.ya.ev === 'fg_rb' ? 'back' : 'fork'); title = e.title; opts = e.choices;
    } else if (S.phase === 'yaEvent' && S.ya && /^fk_(b|bb)$/.test(S.ya.ev || '')) {
      const e = YA_EVENTS.find(x => x.id === S.ya.ev); age = yaAge();
      m = fiMk('baseball', 'rookie', S.ya.ev === 'fk_bb' ? 'back' : 'fork', 'athlete'); title = e.title; opts = e.choices;
    } else if (S.phase === 'proYa' && S.ya && typeof proDef === 'function') {
      const id = S.ya.proEv, P = S.pro || {}; age = yaAge();
      if (id === 'proRookie' || (id === 'back' && P.pend && P.pend.id === 'proRookie')) { const d = proDef(id); m = fiMk('soccer', 'rookie', id === 'back' ? 'back' : 'fork', 'athlete'); title = d.title; opts = d.opts; }
    }
  } catch (e) { return null; }
  if (!m) return null;
  return Object.assign(m, { age, stageName: FORK_STAGE_NAME[m.stage] || m.stage, title: fiTxt(title), options: fiOpts(opts) });
}

// 화면이 바뀔 때: 갈림길이면 표시를 붙이고 한 번 알림
renderGame = (f => function () {
  const r = f.apply(this, arguments);
  const app = document.getElementById('app'); if (!app) return r;
  const info = forkNow();
  ['forkId', 'forkKind', 'forkStage'].forEach(k => delete app.dataset[k]);
  UI.forkCur = info;
  if (!info) return r;
  Object.assign(app.dataset, { forkId: info.id, forkKind: info.kind, forkStage: info.stage });
  const card = app.querySelector('.event-card') || app.querySelector('#play .card');
  if (card) card.setAttribute('data-fork-id', info.id);
  const key = info.id + '|' + info.kind + '|' + info.age;
  if (UI.forkShown !== key) { UI.forkShown = key; try { window.dispatchEvent(new CustomEvent('jlg:fork-show', { detail: info })); } catch (e) { /* 알림 실패는 무시 */ } }
  return r;
})(renderGame);

// 고를 때: 기록하고 알림(결과 글은 pickpop.js·popup.js 가 만든 "내 선택의 결과")
['choose', 'wkChoose', 'yaChoose', 'proYaChoose'].forEach(act => {
  if (typeof ACTIONS[act] !== 'function') return;
  ACTIONS[act] = (f => function (v) {
    const info = (UI.forkCur && UI.forkCur.id ? UI.forkCur : null) || forkNow();
    const r = f.apply(this, arguments);
    if (info && S) {
      const o = info.options[+v] || {};
      const row = { id: info.id, job: info.job, stage: info.stage, kind: info.kind, age: info.age, pick: +v, t: o.t || '', gain: o.gain || '', lose: o.lose || '',
        result: fiTxt(UI.choiceReply && (UI.choiceReply.t || UI.choiceReply.msg || UI.choiceReply)) };
      (S.forkHist = S.forkHist || []).push(row); if (S.forkHist.length > 40) S.forkHist.shift();
      UI.forkCur = null;
      try { window.dispatchEvent(new CustomEvent('jlg:fork-pick', { detail: row })); } catch (e) { /* 무시 */ }
      if (typeof save === 'function') save();
    }
    return r;
  })(ACTIONS[act]);
});
