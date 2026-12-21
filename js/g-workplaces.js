'use strict';
(()=>{
const ids=('doctor nurse pharmacist vet pettrainer zookeeper teacher librarian counselor socialworker smartfarm climate '+
'athlete coach gymceo peteacher front gamer escoach caster commentator gamedev ai robot '+
'police firefighter soldier civil politician lawyer profiler biologist weather drone pilot attendant '+
'creator webtoon novelist animator musician voice announcer reporter idol actor magician designer '+
'chef baker hairdresser makeup store architect office ceo travel astronaut').split(' ');
function paint(el,id){
 const i=ids.indexOf(id);
 if(i<0)return;
 const tile=document.createElement('div');
 tile.className='gw-world gw-'+Math.floor(i/12);
 tile.setAttribute('aria-hidden','true');
 tile.style.backgroundPosition=(i%2?99:1)+'% '+(0.5+Math.floor(i%12/2)*19.8)+'%';
 el.prepend(tile);
 el.classList.add('gw-show');
}
// 갈림길 배너에서도 일터 그림의 좌표를 공유한다.
window.gPaintWorkplace=paint;
// 실제 경력 단계는 이야기에서 쓰는 wkBand를 그대로 읽는다.
const bands=['신입','중견','베테랑'];
// 그림 속 활동 예시. 실제로 고른 행동이나 업적에는 넣지 않는다.
const examples={
 athlete:'공을 몰아요|동료에게 패스해요|팀의 방향을 짚어요',
 police:'동네를 순찰해요|길에서 차를 안내해요|순찰 경로를 나눠요',
 firefighter:'불길을 잡아요|함께 구조를 연습해요|출동할 팀을 이끌어요',
 smartfarm:'딸기를 살펴봐요|물을 줄 때를 정해요|채소의 성장을 비교해요',
 doctor:'진찰해요|엑스레이를 설명해요|동료와 진료를 의논해요',
 biologist:'세포를 관찰해요|들꽃을 조사해요|연구 결과를 발표해요',
 ai:'인공지능을 만들어요|학습 방법을 의논해요|연구 성과를 알려요',
 gamer:'경기에 집중해요|팀원과 호흡을 맞춰요|팀의 작전을 이끌어요',
 creator:'영상을 찍어요|바다에서 촬영해요|촬영팀과 방송해요',
 webtoon:'한 컷을 그려요|이야기 순서를 짜요|팀과 원고를 살펴봐요',
 chef:'재료를 볶아요|한 접시를 꾸며요|주방을 이끌어요',
 teacher:'새싹을 설명해요|학생과 싹을 키워요|태양계를 탐구해요',
 nurse:'수액을 확인해요|환자의 이동을 도와요|간호팀과 의논해요',
 socialworker:'어르신 댁에 가요|도시락을 전해요|봉사자들과 함께해요',
 ceo:'제품을 소개해요|새 제품을 시연해요|개발팀과 의논해요',
 lawyer:'법을 살펴봐요|의뢰인을 만나요|동료와 사건을 맡아요',
 travel:'마을 지도를 펴요|바닷길을 안내해요|마을과 여행을 꾸려요',
 politician:'의견을 발표해요|상인의 말을 들어요|의회에서 토론해요',
 civil:'서류를 발급해요|공원 계획을 살펴봐요|주민과 마을을 그려요',
 librarian:'책을 정리해요|그림책을 읽어 줘요|책 축제를 열어요',
 drone:'조종을 연습해요|농지를 살펴봐요|팀과 절벽을 조사해요',
 idol:'노래를 불러요|군무를 맞춰요|큰 무대를 이끌어요',
 vet:'강아지를 돌봐요|고양이를 진찰해요|팀과 토끼를 돌봐요',
 attendant:'승객을 맞아요|기내식을 드려요|동료를 안내해요',
 gamedev:'게임을 시험해요|가상 현실을 시험해요|팀과 게임을 설계해요',
 baker:'빵을 구워요|케이크를 꾸며요|빵 굽는 법을 알려 줘요',
 profiler:'지문을 비교해요|현장에서 단서를 찾아요|증거를 모아 설명해요',
 voice:'대본을 읽어요|동료와 대사를 맞춰요|후배의 녹음을 도와요',
 pettrainer:'손 주기를 가르쳐요|점프를 연습해요|보호자와 훈련해요',
 makeup:'색을 골라요|배우를 꾸며요|분장팀을 이끌어요',
 astronaut:'우주에 적응해요|우주선 밖에서 일해요|대원과 비행을 준비해요',
 pilot:'비행기를 조종해요|이륙 전에 점검해요|동료와 비행을 연습해요',
 designer:'옷을 설계해요|모델에게 맞춰 봐요|패션쇼를 열어요',
 actor:'촬영을 준비해요|사극에 출연해요|후배와 연기를 맞춰요',
 musician:'곡을 만들어요|가수와 녹음해요|연주자들을 지휘해요',
 architect:'모형을 만들어요|공사 현장을 살펴요|도시 설계를 발표해요',
 robot:'로봇을 조립해요|로봇 개를 시험해요|로봇 팔을 시연해요',
 announcer:'뉴스를 전해요|선수를 인터뷰해요|동료와 뉴스를 이끌어요',
 reporter:'현장을 보도해요|어민을 인터뷰해요|기자 회견에서 물어요',
 pharmacist:'약을 확인해요|약 먹는 법을 알려 줘요|동료와 약을 점검해요',
 counselor:'이야기를 들어요|두 친구의 말을 들어요|모둠 상담을 진행해요',
 zookeeper:'기린에게 먹이를 줘요|판다를 돌봐요|팀과 코끼리를 돌봐요',
 soldier:'주민을 도와요|수해 현장을 도와요|구조 계획을 세워요',
 hairdresser:'머리를 다듬어요|결혼식 머리를 꾸며요|기술을 가르쳐요',
 animator:'움직임을 그려요|여우를 움직여요|팀과 장면을 연결해요',
 weather:'날씨를 알려요|눈 소식을 전해요|팀과 태풍을 분석해요',
 climate:'묘목을 살펴봐요|강물을 조사해요|풍력 발전을 설명해요',
 magician:'카드 마술을 해요|비둘기 마술을 해요|큰 무대에서 공연해요',
 novelist:'원고를 써요|편집자와 의논해요|독자를 만나요',
 store:'상품을 계산해요|상품을 채워요|직원 회의를 이끌어요',
 baseball:'타석에 서요|공을 받아 내요|동료를 모아 작전을 짜요',
 office:'자료를 정리해요|회의에 참여해요|결과를 발표해요',
 coach:'기초를 가르쳐요|선수들을 훈련해요|작전을 짜요',
 commentator:'경기를 해설해요|동료와 경기를 분석해요|손님과 해설을 나눠요',
 gymceo:'회원을 맞아요|운동을 시범 보여요|강사 회의를 열어요',
 peteacher:'배구를 가르쳐요|이어달리기를 진행해요|농구 수업을 이끌어요',
 front:'입장권을 확인해요|경기를 준비해요|구단 회의를 이끌어요',
 caster:'게임을 방송해요|손님과 함께해요|게임 쇼를 진행해요',
 escoach:'경기를 분석해요|선수에게 조언해요|팀의 작전을 짜요',
};
function careerPhoto(id,band,current=false){
 const picture=window.gCareerPicture?.(id,band);
 if(!picture)return;
 const example=current&&id==='teacher'&&S.wk.level>=2
   ?'과학 수업을 참관하고 선생님과 이야기해요':examples[id].split('|')[band];
 picture.setAttribute('role','img');
 picture.setAttribute('aria-label',example);
 return picture;
}
function activeCareer(){
 const w=S?.wk;
 if(!w?.job||w.paused||S.rt||(S.phase==='wkEvent'&&w.ev==='gmil'))return;
 return {id:w.job==='athlete'&&S.flags?.sportBaseball?'baseball':w.job,band:wkBand()};
}
function decorateCareer(scene){
 const current=activeCareer();
 if(!current)return;
 const {id,band}=current;
 const picture=careerPhoto(id,band,true);
 if(!picture)return;
 const print=document.createElement('figure'),label=document.createElement('figcaption');
 print.className='gw-print';
 print.dataset.career=id;
 print.dataset.band=band;
 label.textContent=id==='teacher'&&S.wk.level>=2?wkLevelName():bands[band];
 print.append(picture,label);
 scene.append(print);
}
function album(hero,choice){
 const current=choice?{id:choice.value,band:2}:activeCareer();
 if(!current||!hero.querySelector('.ga-shirt'))return;
 const {id,band}=current;
 const row=document.createElement('div');
 row.className='gw-photos';
 row.dataset.career=id;
 row.setAttribute('role','group');
 row.setAttribute('aria-label','경력에 따라 달라지는 일터의 모습');
 for(let i=0;i<=band;i++){
   const picture=careerPhoto(id,i,!choice&&i===band);
   if(!picture)return;
   const card=document.createElement('figure'),label=document.createElement('figcaption');
   const action=document.createElement('span');
   action.textContent=picture.getAttribute('aria-label');
   picture.setAttribute('aria-hidden','true');
   label.append(bands[i],action);
   card.append(picture,label);
   if(!choice&&i===band)card.setAttribute('aria-current','step');
   row.append(card);
 }
 hero.closest('.ga-dialog').append(row);
}
function update(){
 const scene=$app.querySelector('.stage-work .gs-view:not(.gw-show)');
 if(scene&&S?.wk?.job){
   paint(scene,S.wk.job);
   if(scene.classList.contains('gw-show'))decorateCareer(scene);
 }
 const hero=document.querySelector('.ga-dialog .ga-hero');
 if(hero&&!hero.querySelector('.gw-world')){
   hero.classList.remove('gw-show');
   const dialog=hero.closest('.ga-dialog'),choice=dialog.querySelector('.ga-tools select+select');
   dialog.querySelector('.gw-photos')?.remove();
   const role=hero.querySelector('.ga-shirt')?.dataset.uniform;
   if(role){
     paint(hero,role);
     album(hero,choice);
   }
 }
}
new MutationObserver(update).observe(document.body,{childList:true,subtree:true});update();
})();
