// 이름·직업명·직급명 뒤 조사 바로잡기 (2026-12-19, 선생님 요청 "하준가 → 하준이, 교장로 → 교장으로")
// growmore.js josaFix는 "이(가)"처럼 두 꼴을 함께 쓴 곳만 고친다. 여기서는 코드가 "${name}가"처럼 한 꼴로 붙여 쓴 곳까지
// 화면에 그리기 직전(innerHTML)에 고친다. 알려진 단어(친구·내 이름, 직업 이름, 직급 이름, 일터 이름) 바로 뒤나
// 「」·『』로 묶인 말 바로 뒤에 붙은 조사만 본다. 받침에 맞으면 그대로 두므로, 맞게 쓴 글은 바뀌지 않는다.
'use strict';
const JX_PAIR = [ // [받침 있을 때, 받침 없을 때]
  ['이에요', '예요'], ['이었다', '였다'], ['이라는', '라는'], ['이라고', '라고'], ['이랑', '랑'],
  ['으로', '로'], ['이', '가'], ['을', '를'], ['은', '는'], ['과', '와'], ['아', '야'],
];
const JX_ALL = JX_PAIR.flat().sort((a, b) => b.length - a.length);
let JX_STATIC = null, JX_RE = null, JX_KEY = '';
function jxStaticWords() {
  if (JX_STATIC && document.readyState === 'complete') return JX_STATIC;
  const w = new Set();
  const add = t => { t = String(t || '').replace(/\s*\(.*\)$/, '').trim(); if (/[가-힣]$/.test(t) && t.length >= 2) w.add(t); };
  if (typeof FRIEND_NAMES !== 'undefined') FRIEND_NAMES.forEach(add);
  add('한결');
  if (typeof JOBS !== 'undefined') JOBS.forEach(j => add(j.name));
  if (typeof SIDE_JOBS !== 'undefined') Object.values(SIDE_JOBS).forEach(j => add(j && j.name));
  if (typeof WK_LEVELS !== 'undefined') Object.values(WK_LEVELS).forEach(L => (L || []).forEach(add));
  if (typeof WP !== 'undefined') Object.values(WP).forEach(L => L.forEach(p => add(p.name)));
  return (JX_STATIC = w);
}
function jxRe() {
  const dyn = [];
  try { if (typeof S !== 'undefined' && S) { dyn.push(S.name); (S.friends || []).forEach(f => dyn.push(f.name)); if (S.rival) dyn.push(S.rival.name); if (S.sasu) dyn.push(S.sasu.name, S.sasu.rk); } } catch (e) { /* 저장 전 */ }
  const st = jxStaticWords(), key = st.size + '|' + dyn.join(',');
  if (JX_RE && key === JX_KEY) return JX_RE;
  const words = new Set(st); dyn.forEach(t => { t = String(t || '').trim(); if (/[가-힣]$/.test(t)) words.add(t); });
  const alt = [...words].sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  JX_KEY = key;
  // (단어 또는 「…」)(닫는 태그들)(조사)(뒤가 한글이 아님)
  JX_RE = new RegExp(`(?:(${alt})|([가-힣])([」』]))((?:</[a-z]+>)*)(${JX_ALL.join('|')})(?![가-힣(])`, 'g');
  return JX_RE;
}
function jxPick(lastCh, particle) {
  const b = hasBatchim(lastCh); if (b < 0) return particle;
  const pair = JX_PAIR.find(p => p.includes(particle)); if (!pair) return particle;
  if (pair[0] === '으로') return b > 0 && b !== 8 ? '으로' : '로'; // ㄹ 받침은 "로"
  return b > 0 ? pair[0] : pair[1];
}
let JX_COUNT = 0; const JX_SAMPLE = [];
function jxFix(str) {
  const s = String(str); if (!/[가-힣]/.test(s)) return s;
  return s.replace(jxRe(), (m, word, ch, q, tags, particle, off) => {
    const last = word ? word[word.length - 1] : ch, right = jxPick(last, particle);
    if (right === particle) return m;
    // "이"·"아"는 이름 끝 글자로 쓰이기도 한다(하준이, 지우야): 받침 없는 말 + "이"/"아" 뒤가 끝이면 그 말의 일부일 수 있어 그대로 둔다
    if ((particle === '이' || particle === '아') && !word) return m;
    JX_COUNT++; if (JX_SAMPLE.length < 400) { const c = s.slice(Math.max(0, off - 18), off + m.length + 8).replace(/<[^>]*>/g, ''); if (!JX_SAMPLE.some(x => x.c === c)) JX_SAMPLE.push({ c, f: m + '→' + right }); }
    return (word || ch + q) + tags + right;
  });
}
// josaFix를 거치는 글(fill·wkFill·yaFill)과 화면에 그리는 모든 글(innerHTML)에 적용
if (typeof josaFix === 'function') josaFix = (f => function (s) { return jxFix(f.apply(this, arguments)); })(josaFix);
(function () {
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  if (!d || !d.set) return;
  Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: d.get,
    set(v) { d.set.call(this, typeof v === 'string' && v.length < 400000 ? jxFix(v) : v); } });
})();
function jxStats() { return { n: JX_COUNT, sample: JX_SAMPLE.slice() }; }
