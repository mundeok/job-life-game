// 꿈 직업 도전 날: 그해의 구체적 사정을 모든 직업으로 (2026-12-16, 선생님 "다음 ㄱㄱ")
// 축구·웹툰·요리(deep3.js dpChance)처럼 나머지 직업도 도전하는 해마다 사정이 달라요.
// 좋은 해(+1)·어려운 해(-1)·평소 해(0). 그리고 내가 쌓아 온 준비가 돌아와요:
// 학생 때 꿈 이야기 장면(dream2.js)·진로 준비 때 꿈 준비 카드(yadream.js).
// 한 줄: 직업|좋은 해|어려운 해   (athlete 줄은 야구)
const ED_SRC = `
athlete|올해 프로야구 신인 선발에서 구단들이 내 포지션 선수를 많이 찾아요.|올해는 대학 리그에 뛰어난 선수가 많아서 신인 선발 경쟁이 아주 치열해요.
gamer|새 프로팀이 두 곳 생겨서 연습생을 여럿 뽑아요.|올해 프로팀들은 이미 선수가 꽉 차서 한두 자리만 비었어요.
idol|기획사들이 올해 새 그룹을 만든다며 연습생을 많이 찾아요.|올해는 오디션에 나온 사람이 지난해의 두 배예요.
actor|새 드라마가 많이 만들어져서 신인 배우 오디션이 늘었어요.|올해는 영화와 드라마 촬영이 줄어서 오디션이 적어요.
musician|올해 큰 오케스트라와 밴드에서 새 단원을 뽑아요.|올해는 빈자리가 거의 없어서 단원 오디션이 한 번뿐이에요.
magician|큰 마술 대회가 올해 우리나라에서 열려요. 무대에 설 기회가 많아요.|올해는 마술 공연장 몇 곳이 문을 닫아 무대가 줄었어요.
voice|방송국과 게임 회사가 새 성우를 함께 뽑는 해예요.|올해 성우 공채는 딱 한 곳, 뽑는 사람도 몇 명뿐이에요.
novelist|올해 문학상이 새로 생겨서 응모할 곳이 늘었어요.|올해 공모전엔 원고가 지난해보다 훨씬 많이 들어왔어요.
animator|큰 애니메이션 영화를 만드는 스튜디오가 사람을 많이 뽑아요.|올해는 작품 사이 쉬는 해라 스튜디오들이 사람을 적게 뽑아요.
creator|요즘 사람들이 내가 만드는 종류의 영상을 많이 찾아요.|올해는 영상 앱 규칙이 바뀌어서 새 채널이 눈에 띄기 어려워요.
designer|새 브랜드가 많이 생겨서 디자이너를 찾는 회사가 늘었어요.|올해는 회사들이 디자인 일을 줄여서 신입 자리가 적어요.
architect|우리 지역에 새 도시를 짓는 계획이 생겨 설계 사무소가 바빠요.|올해는 건물을 새로 짓는 곳이 줄어서 설계 사무소가 사람을 적게 뽑아요.
gamedev|새 게임을 만드는 회사가 많아서 개발자를 여럿 뽑아요.|올해는 게임 회사들이 큰 게임 하나에만 힘을 모아 신입 자리가 적어요.
baker|동네에 새 빵집이 여러 곳 문을 열어 제빵사를 찾아요.|올해는 밀가루 값이 올라서 빵집들이 사람을 적게 뽑아요.
store|새 매장이 문을 열어서 매니저 후보를 뽑아요.|올해는 매장 몇 곳이 문을 닫아 자리가 적어요.
hairdresser|새 미용실이 많이 생겨서 디자이너 자리가 늘었어요.|올해는 가고 싶던 미용실이 사람을 뽑지 않아요.
makeup|드라마·공연 촬영이 많아서 메이크업 아티스트를 많이 찾아요.|올해는 촬영과 공연이 줄어서 일자리가 적어요.
smartfarm|정부가 청년 스마트팜을 돕는 사업을 크게 열었어요.|올해는 날씨가 나빠서 농장들이 새 사람을 적게 뽑아요.
pettrainer|반려동물을 키우는 집이 늘어서 훈련사를 찾는 곳이 많아요.|올해는 훈련 센터가 몇 곳 줄어서 자리가 적어요.
police|올해 경찰관 채용 인원이 지난해보다 늘었어요.|올해는 경찰 시험을 보는 사람이 아주 많아서 경쟁이 치열해요.
firefighter|새 소방서가 생겨서 소방관을 많이 뽑아요.|올해는 체력 시험 기준이 더 어려워졌어요.
doctor|올해 우리 지역 큰 병원에서 수련할 의사를 많이 뽑아요.|올해는 가고 싶은 과에 지원한 사람이 아주 많아요.
nurse|새 병원이 문을 열어서 간호사를 많이 뽑아요.|올해 국가시험 문제가 지난해보다 어렵게 나온대요.
soldier|올해 부사관·장교 선발 인원이 늘었어요.|올해는 지원한 사람이 많아서 체력 시험 경쟁이 치열해요.
pilot|새 항공사가 생겨서 부기장을 뽑아요.|올해는 비행기 수를 늘리지 않아서 조종사를 적게 뽑아요.
attendant|여행 가는 사람이 늘어서 항공사들이 승무원을 많이 뽑아요.|올해는 항공사 한 곳만 승무원을 뽑아요.
vet|우리 지역에 새 동물 병원이 문을 열어요.|올해 수의사 국가시험 문제가 어렵게 나온대요.
zookeeper|동물원이 새 동물 구역을 열어서 사육사를 뽑아요.|올해는 동물원 빈자리가 딱 한 자리예요.
profiler|과학 수사를 하는 부서가 커져서 사람을 더 뽑아요.|올해는 특별 채용이 열리지 않아 일반 경찰 시험부터 봐야 해요.
civil|올해 공무원 채용 인원이 늘었어요.|올해는 공무원 시험을 보는 사람이 아주 많아요.
drone|택배·농사에 드론을 쓰는 회사가 늘어서 조종사를 많이 찾아요.|올해는 드론 규칙이 바뀌어서 회사들이 사람 뽑기를 미뤘어요.
ceo|청년 창업을 돕는 지원금이 올해 두 배로 늘었어요.|올해는 투자하는 사람들이 조심스러워서 지원받기 어려워요.
politician|올해 선거가 있어서 의원 사무실들이 보좌진을 찾아요.|올해는 선거가 없어서 새 자리가 거의 없어요.
socialworker|새 복지관이 문을 열어서 사회복지사를 뽑아요.|올해는 가고 싶던 복지관 자리가 다 찼어요.
librarian|우리 지역에 새 도서관이 문을 열어요.|올해 사서 채용은 한 자리뿐이에요.
ai|AI 회사들이 새 연구 팀을 만들며 개발자를 많이 뽑아요.|올해는 AI를 공부한 사람이 많아서 경쟁이 치열해요.
travel|여행이 다시 인기라 여행사들이 사람을 많이 찾아요.|올해는 여행 가는 사람이 줄어서 여행사들이 사람을 적게 뽑아요.
teacher|올해 우리 지역 선생님 선발 인원이 늘었어요.|올해는 학생 수가 줄어서 선생님을 적게 뽑아요.
weather|기후 변화로 날씨 방송이 늘어서 기상 캐스터를 뽑아요.|올해 기상 캐스터 자리는 방송국 한 곳뿐이에요.
announcer|새 방송 채널이 생겨서 아나운서를 뽑아요.|올해 아나운서 시험엔 지원자가 천 명이 넘었어요.
reporter|큰 행사가 많은 해라 언론사들이 기자를 많이 뽑아요.|올해는 신문사 몇 곳이 기자를 뽑지 않아요.
pharmacist|새 약국과 제약 회사가 약사를 많이 찾아요.|올해 약사 국가시험 문제가 어렵게 나온대요.
robot|공장과 병원에서 로봇을 많이 쓰게 돼 연구원을 뽑아요.|올해는 로봇 연구소들이 큰 연구를 마치고 쉬는 해예요.
climate|기후 위기 때문에 정부와 회사가 기후 전문가를 많이 찾아요.|올해는 기후 연구소 자리가 몇 곳뿐이에요.
counselor|학교와 회사에 상담실이 늘어서 상담사를 뽑아요.|올해는 상담 센터 자리가 다 차서 기다려야 해요.
biologist|새 생명 과학 연구소가 문을 열어요.|올해는 연구비가 줄어서 연구소들이 사람을 적게 뽑아요.
lawyer|올해 변호사시험 합격 인원이 조금 늘었어요.|올해 변호사시험 문제가 아주 어렵게 나왔대요.
astronaut|우리나라 우주 탐사 계획이 시작돼서 우주인 후보를 뽑아요.|올해는 우주인 선발이 없어서 연구원으로 먼저 기회를 기다려야 해요.
`;
const ED = {};
ED_SRC.trim().split('\n').forEach(l => { const [id, good, hard] = l.split('|'); ED[id] = { good, hard }; });
const ED_NORMAL = '올해는 평소만큼 뽑아요. 내가 쌓아 온 준비가 가장 중요해요.';

function edKey(jid) {
  if (jid === 'athlete') return S.flags && S.flags.sportSoccer ? null : 'athlete';
  return ED[jid] ? jid : null;
}
function edChance(jid) {
  const k = edKey(jid), y = S.ya; if (!k || !y) return null;
  const key = `ed:${jid}:${y.t}:${y.tries || 0}`;
  if (y.edc && y.edc.key === key) return y.edc;
  const r = Math.random(), c = { key, plus: [], minus: [], story: '' };
  if (r < 0.3) { c.story = ED[k].good; c.plus.push('올해 사정이 좋음 1'); }
  else if (r < 0.6) { c.story = ED[k].hard; c.minus.push('올해 사정이 어려움 -1'); }
  else c.story = ED_NORMAL;
  // 학생 때 꿈 이야기 장면을 둘 다 해 봤으면
  const D = typeof dpS === 'function' ? dpS() : { done: {} }, dk = k === 'athlete' ? 'baseball' : k;
  const seen = ['dm_', 'dm2_'].filter(p => (D.done || {})[p + dk] != null).length;
  if (seen >= 2) c.plus.push('학생 때부터 쌓은 꿈 경험 1');
  // 진로 준비 때 꿈 준비 카드를 두 번 넘게 했으면
  const n = (y.ydBy || {})[jid] || 0;
  if (n >= 2) c.plus.push(`꾸준히 한 꿈 준비 ${n}번 1`);
  y.edc = c;
  return c;
}
// 진로 준비 때 고른 꿈 준비 카드 수 세기
yaPlanGo = (f => function () {
  const y = S.ya;
  if (y && (UI.yaPick || []).some(id => String(id).startsWith('ydp:'))) { const b = y.ydBy || (y.ydBy = {}); b[S.dream] = (b[S.dream] || 0) + 1; }
  return f.apply(this, arguments);
})(yaPlanGo);
examInfo = (f => function (kind) {
  const r = f.apply(this, arguments);
  if (kind !== 'exam' || !r || !r.jid) return r;
  const c = edChance(r.jid); if (!c) return r;
  c.plus.forEach(p => { r.bonus += 1; r.parts.push(p); });
  c.minus.forEach(p => { r.bonus -= 1; r.parts.push(p); });
  return r;
})(examInfo);
PHASES.yaRoll = (f => function () {
  const h = f.apply(this, arguments), R = S.ya && S.ya.roll;
  if (!R || R.kind !== 'exam') return h;
  const c = edChance(S.ya.examJob || S.dream);
  return c && c.story ? h.replace('</h2>', `</h2><p class="dp-chance">📍 ${esc(c.story)}</p>`) : h;
})(PHASES.yaRoll);
realWhy = (f => function (L) {
  const out = f.apply(this, arguments), c = S.ya && S.ya.edc;
  if (c && c.story && edKey(L.jid) && c.key.startsWith(`ed:${L.jid}:`)) {
    out.splice(1, 0, `📍 ${c.story}`);
    if (L.jid === S.dream && !c.plus.some(p => p.startsWith("꾸준히"))) out.push(`🎯 진로 준비 때 꿈 준비 카드를 두 해 넘게 하면 +1 (지금 ${(S.ya.ydBy || {})[L.jid] || 0}번)`);
  }
  return out;
})(realWhy);
