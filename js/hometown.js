// 태어난 곳(실제 시·군·구)과 그 지역의 실제 학교, 지역 특색 기회 카드
// 데이터: js/places.js(지명·출생아 수), js/schools.js(학교 이름)

// ---------- 태어날 곳 뽑기 ----------
function wPick(list, w) {
  let r = Math.random() * list.reduce((a, x) => a + w(x), 0);
  for (const x of list) { r -= w(x); if (r <= 0) return x; }
  return list[list.length - 1];
}
// 출생아 수에 비례해서 시·도 → 시·군·구를 고른다
function pickPlace(sido) {
  const sd = sido ? SIDO.find(x => x.id === sido) : wPick(SIDO, x => x.births);
  const p = wPick(PLACES[sd.id], x => Math.max(20, x[1]));
  return { sido: sd.id, name: p[0], kind: p[2] };
}
function placeOf(key) {
  if (!key) return null;
  const [sd, nm] = key.split(' ');
  const p = (PLACES[sd] || []).find(x => x[0] === nm);
  return p ? { sido: sd, name: nm, kind: p[2] } : null;
}
function sidoName(id) { const s = SIDO.find(x => x.id === id); return s ? s.name : id; }
// 화면에 보일 이름
function placeShort() {
  if (!S.place) { const r = REGIONS.find(x => x.id === S.region); return r ? r.name : ''; }
  return S.place.sido === '세종' ? '세종시' : S.place.name;
}
function placeFull() {
  if (!S.place) return placeShort();
  return S.place.sido === '세종' ? sidoName('세종') : `${sidoName(S.place.sido)} ${S.place.name}`;
}

// ---------- 학교 ----------
const SCHOOL_SUFFIX = ['초등학교', '중학교', '고등학교', '고등학교', '고등학교'];
function schoolList(key, slot) {
  const raw = SCHOOL_DATA[key]; if (!raw) return [];
  const part = raw.split('|')[slot] || '';
  return part ? part.split(',').map(n => n[0] === '!' ? n.slice(1) : n + SCHOOL_SUFFIX[slot]) : [];
}
function sidoSchools(sd, slot) {
  return (PLACES[sd] || []).flatMap(p => schoolList(`${sd} ${p[0]}`, slot));
}
// slot: 0 초, 1 중, 2 일반고, 3 특성화고, 4 예술·체육고
function pickSchool(slot) {
  if (!S.place) return null;
  const key = `${S.place.sido} ${S.place.name}`;
  let list = schoolList(key, slot);
  if (!list.length && slot >= 3) list = sidoSchools(S.place.sido, slot); // 가까운 시·군에 있는 학교로 다닌다
  if (!list.length && slot >= 2) list = schoolList(key, 2).concat(schoolList(key, 3));
  if (!list.length) list = sidoSchools(S.place.sido, slot);
  if (!list.length && slot >= 2) list = sidoSchools(S.place.sido, 2);
  return list.length ? pick(list) : null;
}
function shortSchool(n) { return n ? n.replace(/등학교$/, '').replace(/중학교$/, '중') : ''; }
// 지금 다니는 학교 이름
function schoolNow(age) {
  const sc = S.school; if (!sc) return null;
  return age <= 13 ? sc.e : age <= 16 ? sc.m : sc.h;
}
// 입학할 때 학교를 정하고 피드·기록에 남긴다
function enterSchool(age) {
  if (!S.place) return null;
  S.school = S.school || {};
  let key = null, slot = 0;
  if (age === 8) { key = 'e'; slot = 0; }
  else if (age === 14) { key = 'm'; slot = 1; }
  else if (age === 17) { key = 'h'; slot = S.flags.hsSkill ? 3 : 2; }
  else return null;
  if (!S.school[key]) S.school[key] = (key === 'h' && specialKind() && pickSpecial(specialKind())) || pickSchool(slot);
  const n = S.school[key]; if (!n) return null;
  S.schoolIn = S.schoolIn || {};
  if (S.schoolIn[key]) return null;
  S.schoolIn[key] = 1;
  S.log.push({ age, t: `🏫 ${n} 입학` });
  if (S.rep) S.rep.stories.unshift(`🏫 ${n}에 입학했다.`);
  return n;
}

// ---------- 태어날 곳 고르기(해금 보너스) ----------
Object.assign(ACTIONS, {
  sidoPick(v) { UI.setup.sido = v; UI.setup.region = null; renderSetup(); },
  regionPick(v) { UI.setup.region = v; renderSetup(); },
});
function placePickBody(st) {
  const sd = st.sido;
  return `<h3 style="margin-top:14px">어디에서 태어날까요?</h3>
    <div class="choice-grid sido-grid">${SIDO.map(s => `<button class="choice ${sd === s.id ? 'on' : ''}" data-a="sidoPick" data-v="${s.id}">${s.id}</button>`).join('')}</div>
    ${sd ? `<div class="choice-grid sido-grid" style="margin-top:10px">${PLACES[sd].map(p => { const k = `${sd} ${p[0]}`; const r = REGIONS.find(x => x.id === p[2]); return `<button class="choice ${st.region === k ? 'on' : ''}" data-a="regionPick" data-v="${k}"><span class="ic">${r.icon}</span>${p[0]}</button>`; }).join('')}</div>` : ''}`;
}

// ---------- 지역 특색 기회 카드 ----------
// sido: 그 시·도에서 태어났을 때, place: 그 시·군·구에서 태어났을 때만 나온다. 실제 지명·축제·명소, 2026-12-14부터 실제 회사 이름도 쓴다.
const HOME_OPP = [
  // 서울
  { id: 'h_seoulPalace', name: '고궁 수문장 교대식 보기', icon: '🏯', a: [8, 15], m: 0, tag: '서울', sido: '서울', st: { inquiry: 2, detail: 1 }, story: '경복궁 앞에서 수문장 교대식을 보고 조선 시대 궁궐 이야기를 들었다.' },
  { id: 'h_seoulHangang', name: '한강 공원 자전거 타기', icon: '🚲', a: [9, 19], m: 1, tag: '서울', sido: '서울', st: { body: 3 }, life: { happy: 1 }, story: '한강 자전거 길을 따라 다리 세 개를 지나갔다.' },
  // 부산
  { id: 'h_busanSeaMuseum', name: '국립해양박물관 견학', icon: '⚓', a: [8, 16], m: 0, tag: '부산', sido: '부산', st: { inquiry: 3 }, story: '해양박물관에서 옛날 배와 바다 생물을 구경했다.' },
  { id: 'h_busanMarket', name: '자갈치 시장 장보기', icon: '🐟', a: [9, 19], m: 0, tag: '부산', sido: '부산', st: { care: 1, detail: 1 }, life: { social: 1 }, story: '상인분들이 생선 고르는 법을 알려 주셨다.' },
  // 대구
  { id: 'h_daeguMarket', name: '서문시장 구경하기', icon: '🏮', a: [9, 19], m: 0, tag: '대구', sido: '대구', st: { lead: 1, care: 1 }, life: { happy: 1 }, story: '서문시장 골목을 돌며 옷감과 먹거리를 구경했다.' },
  { id: 'h_daeguPalgong', name: '팔공산 가족 등산', icon: '⛰️', a: [9, 19], m: 2, tag: '대구', sido: '대구', st: { body: 3 }, story: '단풍이 든 팔공산을 가족과 함께 올랐다.' },
  // 인천
  { id: 'h_incheonAirport', name: '인천공항 견학', icon: '✈️', a: [9, 19], m: 0, tag: '인천', sido: '인천', dream: 2, st: { inquiry: 1 }, story: '공항에서 일하는 사람들이 이렇게 많은 줄 몰랐다. 관제탑도 멀리서 봤다.' },
  { id: 'h_incheonPort', name: '개항장 거리 역사 탐방', icon: '🏛️', a: [10, 19], m: 0, tag: '인천', sido: '인천', st: { inquiry: 2, detail: 1 }, story: '옛 건물이 남은 개항장 거리를 걸으며 130년 전 인천을 상상했다.' },
  // 광주
  { id: 'h_gwangjuCulture', name: '아시아문화전당 공연 보기', icon: '🎭', a: [9, 19], m: 0, tag: '광주', sido: '광주', st: { creative: 3 }, story: '아시아 여러 나라의 춤과 음악 공연을 봤다.' },
  { id: 'h_gwangjuMudeung', name: '무등산 오르기', icon: '🏔️', a: [10, 19], m: 2, tag: '광주', sido: '광주', st: { body: 2, detail: 1 }, life: { happy: 1 }, story: '무등산 주상절리 돌기둥을 보고 신기해서 사진을 찍었다.' },
  // 대전
  { id: 'h_daejeonScience', name: '국립중앙과학관 체험', icon: '🔭', a: [8, 16], m: 0, tag: '대전', sido: '대전', st: { inquiry: 3, creative: 1 }, story: '과학관 천체관에서 별자리 영상을 보고 로봇 체험도 했다.' },
  { id: 'h_daejeonRedClay', name: '계족산 황톳길 맨발 걷기', icon: '🦶', a: [8, 19], m: 1, tag: '대전', sido: '대전', st: { body: 2 }, life: { health: 2 }, story: '부드러운 황톳길을 맨발로 걸으니 발바닥이 간질간질했다.' },
  // 울산
  { id: 'h_ulsanWhale', name: '장생포 고래박물관', icon: '🐋', a: [8, 15], m: 0, tag: '울산', sido: '울산', st: { inquiry: 2 }, life: { happy: 1 }, story: '고래 뼈 모형 앞에서 고래가 얼마나 큰지 실감했다.' },
  { id: 'h_ulsanFactory', name: '현대자동차 울산공장 견학', icon: '🚗', a: [11, 19], m: 0, tag: '울산', sido: '울산', dream: 2, st: { body: 1, detail: 1 }, story: '로봇 팔이 자동차를 조립하는 모습을 유리창 너머로 봤다.' },
  // 세종
  { id: 'h_sejongGov', name: '정부세종청사 옥상정원 걷기', icon: '🏢', a: [10, 19], m: 1, tag: '세종', sido: '세종', st: { lead: 2 }, story: '나라 일을 하는 건물 위에 이렇게 긴 정원이 있는 줄 몰랐다.' },
  { id: 'h_sejongLib', name: '국립세종도서관 하루', icon: '📚', a: [8, 19], m: 0, tag: '세종', sido: '세종', st: { inquiry: 2, creative: 1 }, story: '책 모양 건물 안에서 하루 종일 책을 읽었다.' },
  // 경기
  { id: 'h_ggKidsMuseum', name: '경기도어린이박물관', icon: '🧸', a: [8, 10], m: 0, tag: '경기', sido: '경기', st: { creative: 2, inquiry: 1 }, story: '몸으로 해 보는 전시가 가득해서 시간 가는 줄 몰랐다.' },
  { id: 'h_ggPeace', name: '임진각 평화누리 바람개비 언덕', icon: '🎐', a: [10, 19], m: 0, tag: '경기', sido: '경기', st: { care: 2, inquiry: 1 }, story: '수많은 바람개비를 보며 남북이 하나 되는 날을 생각했다.' },
  // 강원
  { id: 'h_gwSki', name: '겨울 스키 강습', icon: '⛷️', a: [9, 19], m: 2, tag: '강원', sido: '강원', cost: 30000, st: { body: 3 }, life: { happy: 2 }, story: '눈밭에서 몇 번 넘어졌지만 마지막엔 끝까지 내려왔다.' },
  { id: 'h_gwSunrise', name: '동해 해돋이 보기', icon: '🌅', a: [8, 19], m: 2, tag: '강원', sido: '강원', st: { care: 1, creative: 1 }, life: { happy: 2 }, story: '새해 첫날 바다 위로 해가 떠오르는 걸 보며 소원을 빌었다.' },
  // 충북
  { id: 'h_cbJikji', name: '직지 금속활자 찍어 보기', icon: '🖨️', a: [9, 16], m: 0, tag: '충북', sido: '충북', st: { detail: 2, inquiry: 1 }, story: '세계에서 가장 오래된 금속활자 책 이야기를 듣고 활자를 직접 찍어 봤다.' },
  { id: 'h_cbCheongnam', name: '청남대 산책', icon: '🌳', a: [10, 19], m: 1, tag: '충북', sido: '충북', st: { lead: 1, care: 1 }, life: { happy: 1 }, story: '대통령 별장이었던 곳을 걸으며 대통령은 어떤 일을 할까 생각했다.' },
  // 충남
  { id: 'h_cnBaekje', name: '백제문화제 구경', icon: '🏮', a: [8, 19], m: 2, tag: '충남', sido: '충남', st: { inquiry: 2, creative: 1 }, story: '강 위에 뜬 등불을 보며 백제 사람들의 이야기를 들었다.' },
  { id: 'h_cnIndep', name: '독립기념관 견학', icon: '🇰🇷', a: [10, 19], m: 0, tag: '충남', sido: '충남', st: { care: 2, lead: 1 }, story: '나라를 되찾으려 애쓴 사람들의 이야기를 오래 읽었다.' },
  // 전북
  { id: 'h_jbHanok', name: '전주 한옥마을 한복 나들이', icon: '👘', a: [8, 19], m: 0, tag: '전북', sido: '전북', st: { creative: 2 }, life: { happy: 1 }, story: '한복을 입고 기와지붕 골목을 걸으며 사진을 찍었다.' },
  { id: 'h_jbTaekwon', name: '무주 태권도원 체험', icon: '🥋', a: [9, 17], m: 1, tag: '전북', sido: '전북', st: { body: 3, lead: 1 }, story: '태권도원에서 시범단의 멋진 발차기를 보고 따라 했다.' },
  // 전남
  { id: 'h_jnGarden', name: '순천만 갈대밭 탐조', icon: '🦢', a: [8, 19], m: 2, tag: '전남', sido: '전남', st: { inquiry: 2, care: 1 }, story: '갈대밭 사이로 겨울 철새 흑두루미를 쌍안경으로 봤다.' },
  { id: 'h_jnTea', name: '보성 녹차밭 체험', icon: '🍵', a: [8, 19], m: 1, tag: '전남', sido: '전남', st: { detail: 2, care: 1 }, story: '계단처럼 이어진 녹차밭에서 찻잎을 따고 직접 덖어 봤다.' },
  // 경북
  { id: 'h_gbHahoe', name: '안동 하회마을 탈춤 보기', icon: '🎭', a: [8, 19], m: 2, tag: '경북', sido: '경북', st: { creative: 2, inquiry: 1 }, story: '하회탈을 쓴 광대가 양반을 놀리는 장면에 다 같이 웃었다.' },
  { id: 'h_gbBulguk', name: '경주 불국사 나들이', icon: '🛕', a: [8, 19], m: 0, tag: '경북', sido: '경북', st: { inquiry: 2, detail: 1 }, story: '다보탑과 석가탑을 보고 돌을 어떻게 이렇게 깎았을까 궁금했다.' },
  // 경남
  { id: 'h_gnCherry', name: '진해 군항제 벚꽃길', icon: '🌸', a: [8, 19], m: 1, tag: '경남', sido: '경남', st: { creative: 1 }, life: { happy: 2, social: 1 }, story: '여좌천 벚꽃길에서 친구들과 꽃비를 맞았다.' },
  { id: 'h_gnUpo', name: '창녕 우포늪 생태 탐방', icon: '🦆', a: [9, 19], m: 0, tag: '경남', sido: '경남', st: { inquiry: 3 }, story: '아주 오래된 늪에서 따오기와 물풀을 관찰했다.' },
  // 제주
  { id: 'h_jejuHalla', name: '한라산 영실 코스 오르기', icon: '🌋', a: [11, 19], m: 0, tag: '제주', sido: '제주', st: { body: 3, detail: 1 }, story: '바람이 세게 불었지만 끝까지 올라 구름 위를 봤다.' },
  { id: 'h_jejuHaenyeo', name: '해녀 박물관과 해녀 삼촌 이야기', icon: '🤿', a: [8, 19], m: 0, tag: '제주', sido: '제주', st: { care: 2, inquiry: 1 }, story: '해녀 삼촌이 숨을 참고 바다에 들어가는 이야기를 들려주셨다.' },

  // 시·군·구 특색
  { id: 'p_pohangSunrise', name: '호미곶 새해 해맞이', icon: '🌅', a: [8, 19], m: 2, tag: '포항', place: '경북 포항시', st: { care: 1, lead: 1 }, life: { happy: 2 }, story: '상생의 손 너머로 해가 떠오르자 사람들이 다 같이 박수를 쳤다.' },
  { id: 'p_pohangSteel', name: '포스코 포항제철소 견학', icon: '🔥', a: [11, 19], m: 0, tag: '포항', place: '경북 포항시', dream: 2, st: { inquiry: 1, body: 1 }, story: '빨갛게 녹은 쇠가 길게 펴지는 모습을 보고 입이 떡 벌어졌다.' },
  { id: 'p_pohangSea', name: '영일대 바닷가 모래 놀이', icon: '🏖️', a: [8, 13], m: 1, tag: '포항', place: '경북 포항시', st: { creative: 2, body: 1 }, life: { happy: 1 }, story: '친구들과 모래로 커다란 성을 쌓았다.' },
  { id: 'p_gyeongjuStar', name: '첨성대 옆 별 보기', icon: '✨', a: [9, 19], m: 0, tag: '경주', place: '경북 경주시', st: { inquiry: 3 }, story: '신라 사람들이 하늘을 살피던 첨성대 옆에서 망원경으로 달을 봤다.' },
  { id: 'p_gyeongjuBike', name: '대릉원 자전거 문화재 투어', icon: '🚲', a: [10, 19], m: 1, tag: '경주', place: '경북 경주시', st: { body: 2, inquiry: 1 }, life: { happy: 1 }, story: '커다란 왕릉 사이를 자전거로 달리며 문화재 해설을 들었다.' },
  { id: 'p_andongMask', name: '탈춤 축제 탈 만들기', icon: '👺', a: [8, 16], m: 2, tag: '안동', place: '경북 안동시', st: { creative: 3 }, story: '종이로 나만의 탈을 만들어 축제 거리를 걸었다.' },
  { id: 'p_ulleungDokdo', name: '독도박물관 견학', icon: '🏝️', a: [9, 19], m: 0, tag: '울릉', place: '경북 울릉군', st: { inquiry: 2, care: 1 }, story: '독도에 사는 바다새와 독도를 지키는 사람들 이야기를 들었다.' },
  { id: 'p_gumiTech', name: '구미 전자 공장 견학', icon: '📱', a: [11, 19], m: 0, tag: '구미', place: '경북 구미시', dream: 2, st: { detail: 1 }, story: '휴대폰 부품이 만들어지는 깨끗한 공장을 둘러봤다.' },
  { id: 'p_suwonHwaseong', name: '수원 화성 성곽 한 바퀴', icon: '🏰', a: [9, 19], m: 0, tag: '수원', place: '경기 수원시', st: { body: 2, inquiry: 1 }, story: '정조 임금 때 쌓은 성곽 길을 한 바퀴 다 걸었다.' },
  { id: 'p_jeonjuBibim', name: '비빔밥 만들기 체험', icon: '🍲', a: [8, 15], m: 0, tag: '전주', place: '전북 전주시', st: { creative: 1, care: 1 }, life: { happy: 1 }, story: '여러 색 나물을 올려 내 손으로 비빔밥을 만들었다.' },
  { id: 'p_yeosuExpo', name: '여수 엑스포 해양공원', icon: '🌊', a: [8, 19], m: 1, tag: '여수', place: '전남 여수시', st: { inquiry: 2 }, life: { happy: 1 }, story: '밤바다 분수 쇼를 보고 바다 도시의 미래를 상상했다.' },
  { id: 'p_boryeongMud', name: '보령 머드축제', icon: '🟤', a: [8, 19], m: 1, tag: '보령', place: '충남 보령시', st: { body: 1 }, life: { happy: 3, social: 1 }, story: '친구들과 온몸에 진흙을 바르고 미끄럼틀을 탔다.' },
  { id: 'p_jinjuLantern', name: '진주 남강 유등축제', icon: '🏮', a: [8, 19], m: 2, tag: '진주', place: '경남 진주시', st: { creative: 2 }, life: { happy: 1 }, story: '강물 위에 소원을 적은 등을 띄웠다.' },
  { id: 'p_chuncheonPuppet', name: '춘천 인형극제', icon: '🧸', a: [8, 13], m: 1, tag: '춘천', place: '강원 춘천시', st: { creative: 3 }, story: '인형극을 보고 집에서 양말 인형극을 만들어 공연했다.' },
  { id: 'p_gangneungBeach', name: '경포 해변 바닷길 산책', icon: '🏖️', a: [8, 19], m: 1, tag: '강릉', place: '강원 강릉시', st: { body: 1 }, life: { happy: 2 }, story: '소나무 숲과 바닷가를 따라 가족과 걸었다.' },
  { id: 'p_danyangCave', name: '단양 동굴 탐험', icon: '🦇', a: [8, 16], m: 0, tag: '단양', place: '충북 단양군', st: { inquiry: 3 }, story: '종유석이 고드름처럼 매달린 동굴을 손전등을 들고 걸었다.' },
  { id: 'p_haeundae', name: '해운대 모래 축제', icon: '🏖️', a: [8, 15], m: 1, tag: '해운대', place: '부산 해운대구', st: { creative: 3 }, life: { happy: 1 }, story: '모래로 만든 거대한 작품을 보고 따라 만들어 봤다.' },
  { id: 'p_jongnoMuseum', name: '국립민속박물관 옛날 놀이', icon: '🪁', a: [8, 12], m: 0, tag: '종로', place: '서울 종로구', st: { inquiry: 1, creative: 1 }, life: { social: 1 }, story: '제기차기와 굴렁쇠 굴리기를 처음 해 봤다.' },
  { id: 'p_jejuOreum', name: '오름 오르기', icon: '🌄', a: [8, 19], m: 0, tag: '제주', place: '제주 제주시', st: { body: 2 }, life: { happy: 1 }, story: '동그란 오름 꼭대기에서 바다와 한라산을 함께 봤다.' },
  { id: 'p_seogwipoTangerine', name: '귤 따기 돕기', icon: '🍊', a: [8, 19], m: 2, tag: '서귀포', place: '제주 서귀포시', st: { body: 2, care: 1 }, life: { happy: 1 }, story: '할머니 귤밭에서 귤을 따고 상자에 담는 일을 도왔다.' },
];
HOME_OPP.forEach(o => { o.opp = true; o.p = 0; o.when = () => false; OPP.push(o); if (!LIMITED.some(x => x.id === o.id)) LIMITED.push(o); });
function homeOk(o) {
  if (!o.sido && !o.place) return true;
  if (!S.place) return false;
  if (o.place) return o.place === `${S.place.sido} ${S.place.name}`;
  return o.sido === S.place.sido;
}

// ---------- 특목고·자사고 (시·도 단위) ----------
const HS_KIND = { hsSci: 'sci', hsLang: 'lang', hsArt: 'art', hsAuto: 'auto' };
const HS_NAME = { sci: '과학고·영재학교', lang: '외국어고·국제고', art: '예술고·체육고', auto: '자율형 사립고' };
function specialKind() { for (const f in HS_KIND) if (S.flags[f]) return HS_KIND[f]; return null; }
function specialList(sd, kind) {
  const raw = (SCHOOL_SPECIAL[sd] || {})[kind] || '';
  return raw ? raw.split(',').map(n => n[0] === '!' ? n.slice(1) : n + '고등학교') : [];
}
function pickSpecial(kind) {
  if (!S.place) return null;
  let list = specialList(S.place.sido, kind), away = false;
  if (!list.length) { list = SIDO.flatMap(x => specialList(x.id, kind)); away = true; }
  if (!list.length) return null;
  const n = pick(list);
  if (away) S.schoolAway = true; // 다른 시·도 기숙사 학교
  return n;
}
// 입학 시험 결과 (고등학교 고르기 주사위)
function admission(d, win) {
  const kind = HS_KIND[d.passFlag];
  if (win) {
    S.flags[d.passFlag] = true;
    if (S.dream && (d.dreamJobs || []).includes(S.dream)) {
      applyEff({ dream: 5 }, {});
      S.rep.msgs.push(`🎯 ${HS_NAME[kind]}은(는) ${job(S.dream).name} 꿈과 잘 이어지는 학교라 꿈에 한 걸음 다가갔다.`);
    }
    if (typeof portAdd === 'function') portAdd(`🏫 ${HS_NAME[kind]} 합격`);
  } else {
    S.flags.hsGeneral = true;
    S.rep.msgs.push('🏫 집 가까운 일반고에 가기로 했다. 어느 학교에서든 꿈은 이어 갈 수 있다.');
  }
}

// ---------- 특목고·자사고 이야기 ----------
const HS_EVENTS = [
  { id: 'hsSciRE', icon: '🧪', title: '과학고 연구 시간! 1년 동안 할 연구 주제를 정해요', w: 20, once: true,
    cond: s => s.flags.hsSci && s.age >= 17,
    choices: [
      { t: '동네 하천의 물벼룩 수를 계절마다 세어 본다', e: { st: { inquiry: 3, detail: 1 } }, msg: '공책 한 권이 관찰 기록으로 꽉 찼어요.', port: '🧪 하천 생물 연구 보고서' },
      { t: '직접 만든 센서로 교실 미세먼지를 잰다', e: { st: { inquiry: 2, body: 1, creative: 1 } }, msg: '센서가 고장 나서 세 번이나 다시 만들었어요.', port: '🧪 미세먼지 센서 만들기 연구' },
      { t: '선배가 하던 연구를 이어받아 함께 한다', e: { st: { care: 2, detail: 2 }, life: { social: 2 } }, msg: '선배와 밤늦게까지 실험 결과를 정리했어요.' },
    ] },
  { id: 'hsLangUN', icon: '🌐', title: '모의 유엔 대회에서 한 나라의 대표를 맡았어요', w: 20, once: true,
    cond: s => s.flags.hsLang && s.age >= 17,
    choices: [
      { t: '영어 연설문을 쓰고 거울 앞에서 연습한다', e: { st: { lead: 3, detail: 1 } }, msg: '떨렸지만 연설을 끝까지 해냈어요.', port: '🌐 모의 유엔 대표 연설' },
      { t: '다른 나라 대표들과 쉬는 시간에 협상한다', e: { st: { care: 2, lead: 2 }, life: { social: 2 } }, msg: '서로 조금씩 양보해서 결의안을 함께 냈어요.' },
      { t: '통역 도우미를 맡아 대회를 돕는다', e: { st: { detail: 2, care: 1 }, dream: 1 }, msg: '두 언어를 오가며 말을 옮기는 일이 생각보다 재미있었어요.' },
    ] },
  { id: 'hsAutoClub', icon: '🗂️', title: '자율형 사립고에서는 동아리를 직접 만들 수 있어요', w: 20, once: true,
    cond: s => s.flags.hsAuto && s.age >= 17,
    choices: [
      { t: '학교 매점 개선 창업 동아리를 만든다', e: { st: { lead: 3, creative: 1 } }, msg: '설문 조사를 해서 매점에 건의서를 냈어요.', port: '🗂️ 창업 동아리 만들기' },
      { t: '근처 아동센터 공부방 봉사 동아리를 만든다', e: { st: { care: 3 }, life: { happy: 1 } }, msg: '초등학생 동생들이 다음 주를 기다린대요.', port: '🗂️ 공부방 봉사 동아리' },
      { t: '꿈이 같은 친구들과 진로 탐구 동아리를 만든다', e: { dream: 3, st: { inquiry: 1 } }, msg: '같은 꿈을 꾸는 친구들과 매주 자료를 나눴어요.' },
    ] },
  { id: 'hsAway', icon: '🧳', title: '다른 지역 기숙사 학교에 다니게 됐어요', w: 20, once: true,
    cond: s => s.schoolAway && s.age >= 17,
    choices: [
      { t: '주말마다 집에 가서 가족과 밥을 먹는다', e: { life: { happy: 2, social: 1 } }, msg: '엄마가 해 준 밥이 제일 맛있었어요.' },
      { t: '룸메이트와 서로 공부를 도와준다', e: { st: { care: 2, inquiry: 1 }, life: { social: 2 } }, msg: '룸메이트와 둘도 없는 친구가 됐어요.' },
      { t: '기숙사 생활 규칙을 스스로 만들어 지킨다', e: { st: { detail: 3 } }, msg: '혼자 생활하는 힘이 조금씩 붙었어요.' },
    ] },
];
HS_EVENTS.forEach(e => { if (!EVENTS.some(x => x.id === e.id)) EVENTS.push(e); });
