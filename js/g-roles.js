// 직급별 계획·업무와 선택의 뒷이야기. 화면을 그리면서 게임 상태를 바꾸지 않는다.
'use strict';
(()=>{
 const data={};
 for(const block of G_DUTIES.trim().split(/\n\s*\n/)){
   const [[id,scene,item,once],one,two,three,[q,a,afterA,b,afterB]]=block.split('\n').map(line=>line.split('|'));
   const levels=[null,...[one,two,three].map(([work,...plans])=>({tasks:work.split('/'),plans}))];
   data[id]={levels,retire:{scene,item,once},q,options:[a,b],after:[afterA,afterB]};
 }
 const current=(id=S?.wk?.job)=>id&&S?.wk?.job===id?data[id]?.levels[S.wk.level]:null;
 const canPlan=()=>current()&&!S.rt&&!S.wk.paused;
 const assignment=()=>{
   const w=S?.wk,d=w?.gDuty;
   return d&&d.id===w.job&&d.level===w.level?d:null;
 };
 const choosing=()=>canPlan()&&assignment()?.ask===S.wk.t;
 const outcome=()=>{
   const w=S?.wk,r=w?.gResults?.[w.job];
   return r&&data[w.job]&&w.t>r.t&&r.shown==null?r:null;
 };
 // 준비가 끝나고 실제로 계획을 고르는 날에만 지난 활동 이어 하기를 멈춘다.
 const deal=wkDeal;
 wkDeal=function(){
   if(canPlan()){
     const w=S.wk;
     if(!assignment()){
       w.gDuty={id:w.job,level:w.level};
       if(w.level>=2&&!w.gResults?.[w.job])w.gDuty.ask=w.t;
       if(S.hold?.kind==='wk')S.hold=null;
     }
     if((choosing()||outcome())&&S.hold?.kind==='wk')S.hold=null;
   }else if(S.wk?.gDuty&&S.wk.job!==S.wk.gDuty.id)delete S.wk.gDuty;
   return deal.apply(this,arguments);
 };
 const draw=jpDeal;
 jpDeal=function(){
   const r=draw.apply(this,arguments);
   if(choosing()&&jpKey()){
     // 두 경로의 보상은 집중(성과와 피로), 협력(관계와 성과)의 기존 값이다.
     const w=S.wk;
     w.jpOpts=['p.0','p.2',w.jpOpts[2]];
     w.jpLast=w.jpOpts.slice();
   }
   return r;
 };
 const plan=jpCard;
 jpCard=function(code){
   const d=plan.apply(this,arguments);
   if(!canPlan()||!/^p\.[0-4]$/.test(code))return d;
   const i=Number(code[2]),special=choosing()&&(i===0||i===2);
   const t=special?data[S.wk.job].options[i/2]:localPlan(i);
   const cost=d.clue.find(x=>x.startsWith('💸'));
   const clue=[
     ['🎯 성과','🕐 여유가 줄어요'],['🔍 집중','🕐 시간이 들어요'],
     ['🤝 협력','💬 함께해요'],[cost||'📘 배움','🌱 새 기술'],['💝 나눔','🙂 보람']
   ][i];
   return {...d,t:t+'.',clue,story:'이번 계획 · '+t+'.'};
 };
 // 축구 전용 훈련과 보상은 그대로 두고 역할 고민이 있는 날만 무료 훈련 두 칸을 쓴다.
 const sports=spDeal;
 spDeal=function(){
   const r=sports.apply(this,arguments);
   if(choosing()&&spOn()){
     const w=S.wk;
     w.spOpts=[0,4,w.spOpts[2]];w.spLast=w.spOpts.slice();
   }
   return r;
 };
 const card=wkCard;
 wkCard=function(id){
   const d=card.apply(this,arguments);
   if(!d||!canPlan()||!spOn()||!/^sp:/.test(id))return d;
   const n=+id.slice(3);
   if(choosing()&&(n===0||n===4)){
     const t=data.athlete.options[n===0?0:1];
     return {...d,name:t+'.',story:'이번 계획 · '+t+'.'};
   }
   if(n===2&&S.wk.level>=2){
     return {...d,name:current().plans[0]+'.',story:'경기를 다시 보며 팀에 필요한 훈련을 찾았다.'};
   }
   return d;
 };
 function approach(id){
   if(!choosing())return -1;
   return (spOn()?['sp:0','sp:4']:['jp:p.0','jp:p.2']).indexOf(id);
 }
 // 계획 실행 직전에 기록한다. jpPick/spPick을 눌러 미리 보는 동안에는 기록하지 않는다.
 const go=wkPlanGo;
 wkPlanGo=function(){
   const w=S.wk;
   if(canPlan()&&S.phase==='wkPlan'){
     const r=outcome();
     if(r){
       r.shown=w.t;
       const line='📬 '+data[w.job].after[r.pick];
       S.log.push({age:wkAge(),t:line});S.rep.stories.push(line);
     }
     const i=approach(UI.wkPick?.[0]);
     if(i>=0&&!w.gResults?.[w.job]){
       (w.gResults||(w.gResults={}))[w.job]={t:w.t,age:wkAge(),pick:i};
       S.log.push({age:wkAge(),t:'🧭 '+wkLevelName()+' · '+data[w.job].options[i]});
       if(S.hold?.kind==='wk')S.hold=null;
     }
   }
   return go.apply(this,arguments);
 };
 // 정해진 사례 한 문단만 선택해서 읽는다. 실화와 게임 속 결과를 구분한다.
 function fieldNote(id){
   return '<details class="gd-note"><summary>실제 일터에서는?</summary>'+esc(G_FIELD_NOTES[id])+'</details>';
 }
 // 승진하기 전에도 꿈을 탐색할 때 사례를 볼 수 있다.
 const jobInfo=jobDetail;
 jobDetail=function(j){
   const h=jobInfo.apply(this,arguments);
   return G_FIELD_NOTES[j?.id]?h.replace('<div class="need">',match=>fieldNote(j.id)+match):h;
 };
 const eventScreen=PHASES.wkEvent;
 PHASES.wkEvent=function(){
   const h=eventScreen.apply(this,arguments),m=S?.fork?.j?.teacher?.m;
   if(S.wk?.job!=='teacher'||S.wk.ev!=='f2:mb'||!m?.gSchool||m.k!==0)return h;
   return h.replace('</h2>','</h2>'+fieldNote('teacher'));
 };
 const echo=r=>'<div class="gd-echo" role="status"><strong>📬 '+r.age+'살에 고른 일</strong><small>'+esc(data[S.wk.job].options[r.pick])+'</small>'+esc(data[S.wk.job].after[r.pick])+fieldNote(S.wk.job)+'</div>';
 const screen=PHASES.wkPlan;
 PHASES.wkPlan=function(){
   let h=screen.apply(this,arguments);
   if(!canPlan()||!h.includes('data-a="wkPlanGo"')&&!/data-a="(?:jpPick|spPick)"/.test(h))return h;
   const w=S.wk,info=data[w.job],last=outcome();
   if(last)h=h.replace('</h2>','</h2>'+echo(last));
   if(!choosing()||UI.wkManual)return h;
   const pos=h.search(/data-a="(?:jpPick|spPick)"/);
   if(pos<0)return h;
   const a=h.lastIndexOf('<p ',pos),b=h.indexOf('</p>',a);
   if(a<0||b<0||b>pos)return h;
   const question='<div class="gd-question"><strong>🧭 '+esc(wkLevelName())+'의 선택</strong>'+esc(info.q)+'<small>다른 활동을 골라도 돼요.</small></div>';
   h=h.slice(0,a)+question+h.slice(b+4);
   if(spOn())h=h.replace(/(data-a="spPick" data-v="sp:(0|4)">[^<]*<span class="dp-clues small"[^>]*>)[\s\S]*?<\/span><\/span>/g,
     (_,open,n)=>open+'<span class="dp-clue">'+(n==='0'?'🎯 집중 · 시간 투자':'🤝 팀 훈련')+'</span></span>');
   return h;
 };
 // 마지막 직업 턴에 골라도 정년 뒤 첫 화면에서 답장이 온다.
 const intro=PHASES.rtIntro;
 PHASES.rtIntro=function(){
   const h=intro.apply(this,arguments),r=outcome();
   return r&&!S.rt?.lastDay?h.replace('</h2>','</h2>'+echo(r)):h;
 };
 const last=ACTIONS.ldPick;
 ACTIONS.ldPick=function(){
   if(!current()||!S.rt||S.rt.lastDay)return last.apply(this,arguments);
   const r=outcome();
   if(r){
     r.shown=S.wk.t;
     S.log.push({age:S.rt.base||60,t:'📬 '+data[S.wk.job].after[r.pick]});
   }
   const result=last.apply(this,arguments);
   if(S.rt?.lastDay){S.rt.lastDay.gDuty=true;save()}
   return result;
 };
 // 기본 업무의 수치와 아이콘은 그대로 두고 직급에 맞게 실제 표시와 결산을 함께 바꾼다.
 const tasks=wkTasksNow;
 wkTasksNow=function(id,level){
   const base=tasks.apply(this,arguments),row=data[id]?.levels[level];
   if(!row)return base;
   const path=id===S?.wk?.job&&level===(id==='drone'?2:3)?route(id):null;
   return base.map((old,i)=>{
     const t=old.slice();t[0]=path?path[2+i%3]:row.tasks[i%3];t[4]='「'+t[0]+'」 업무를 맡았다.';return t;
   });
 };
 // 기존 getter(일터별 이름 포함)를 살리고 전역 직업표에는 선택한 판의 값을 쓰지 않는다.
 function variant(table,id,read){
   const spec=Object.getOwnPropertyDescriptor(table,id);
   const orig=()=>spec?.get?spec.get.call(table):spec?.value;
   Object.defineProperty(table,id,{enumerable:true,configurable:true,get(){
     const base=orig();
     return S?.wk?.job===id?read(base):base;
   }});
 }
 for(const [id,d] of Object.entries(data)){
   variant(LD,id,base=>{
     if(!current(id))return base;
     // 이미 마지막 날을 선택한 41차 저장은 당시 받았던 물건으로 회상한다.
     if(S.rt?.lastDay&&!S.rt.lastDay.gDuty)return base;
     return d.retire;
   });
 }
 // 일부 일터에서는 같은 직급 숫자라도 책임 범위와 심사 주체가 다르다.
 const routes={
   reporter:{1:['선임 방송 기자','보도국장','보도 방향','영상 점검','취재팀 배치','어떤 소식을 어떤 영상으로 전할지 방송 계획을 발표해요.']},
   pilot:{2:['헬기 기장','헬기 운항 총괄','훈련 조율','운항 검토','안전 관리','산림을 지키는 헬기 팀의 연간 훈련 계획을 발표해요.']},
   civil:{1:['복지 행정 팀장','행정복지센터장','민원 조율','주민 협의','복지 연계','동네 주민들의 목소리를 담은 센터 운영 계획을 설명해요.']},
   doctor:{
     1:['의원 원장','지역 진료 협력 대표','의원 운영','주민 상담','지역 연계','여러 의원의 진료 협력을 이끌 대표를 뽑아요.'],
     2:['지역 진료 책임자','지역 의료 협력 대표','방문 진료 계획','지역 협력','의료 지원','섬과 육지를 잇는 의료 협력 계획을 발표해요.']},
   nurse:{2:['방문간호 팀장','지역 간호 총괄','방문 조율','주민 지원','기관 연계','여러 지역의 방문 간호를 조율할 사람을 뽑아요.']},
   pharmacist:{
     1:['전문약사','지역 약사 교육 대표','약국 운영','주민 상담','후배 교육','이웃 약사들과 함께할 교육과 상담 계획을 발표해요.'],
     2:['전문약사','의약품 안전 책임자','정보 검토','제품 안전','의견 수집','약을 쓰는 사람들이 보내온 의견을 어떻게 살필지 발표해요.']},
   vet:{1:['전문 수의사','농장동물 진료 책임자','농가 지원','진료 조율','교육 연구','여러 농가를 도울 수의사 팀의 운영 계획을 발표해요.'],
     2:['전문 수의사','보호소 진료 책임자','동물 보호','진료 계획','입양 지원','보호소에서 아픈 동물을 돌볼 팀의 계획을 발표해요.']},
   librarian:{1:['학교 독서교육 담당','학교도서관 운영 책임자','읽기 교육','자료 선정','학교 연계','학교에서 책과 학생을 어떻게 연결할지 제안해요.']},
   socialworker:{2:['지역 복지 팀장','지역 복지 총괄','지원 연결','주민 협력','방문 운영','동네마다 필요한 복지 지원을 어떻게 연결할지 발표해요.']},
   zookeeper:{1:['수석 사육사','아쿠아리움 관장','수조 환경','생물 보전','관람 운영','물속 동물이 편히 지낼 환경을 제안해요.'],
     2:['수석 사육사','야생동물 구조센터장','시설 관리','자연 복귀','지역 협력','야생동물을 돌보고 자연으로 돌려보낼 계획을 발표해요.']},
   drone:{1:['작업 관리자','드론 실기 평가 조종사','농가 협의','운항 계획','장비 관리','농가 작업을 맡을 조종사의 비행 실력을 평가할 준비를 해요.'],
     2:['공연 팀장','드론 실기 평가 조종사','공연 기획','연습 조율','비행 검토','공연 조종사의 모의 비행을 공정하게 평가할 방법을 발표해요.']}
 };
 // 기본 계획의 성과·비용은 그대로 두고, 근무지가 다른 경우에만 문구를 고른다.
 const local={
   doctor:{
     1:{1:{2:'간호사와 다음 진료 안내를 다듬는다'},3:{0:'이웃 의원끼리 진료를 연결할 방법을 짠다',2:'동네 의사들과 주민 질문에 답한다'}},
     2:{1:{2:'섬 주민과 다음 방문 일정을 맞춘다'},2:{0:'섬마을을 찾아갈 순서를 정한다',2:'마을마다 필요한 진료 지원을 함께 정리한다'},3:{0:'배편에 맞춰 여러 섬의 진료 일정을 조정한다',2:'육지 병원과 진료 기록을 나눌 방법을 정한다'}}},
   pharmacist:{
     1:{3:{0:'어르신이 읽기 편한 약 안내문을 만든다',2:'이웃 약국과 함께 주민 설명회를 연다'}},
     2:{1:{4:'어려운 포장 설명을 읽기 쉽게 고친다'},3:{0:'새 포장을 공개하기 전 확인할 기준을 만든다',1:'약을 쓰는 사람들이 보내온 질문을 분류한다',2:'약사들과 제품의 글자 크기를 검토한다'}}},
   nurse:{2:{1:{1:'주민이 집에서 지내며 겪는 어려움을 살핀다',2:'동료와 방문 기록을 함께 읽는다'},2:{0:'방문 요청이 몰린 날의 담당자를 정한다'},3:{2:'지역별로 방문 일정을 조정한다'}}},
   vet:{0:{2:{1:'이동장에서 꺼내지 않고 고양이 몸무게를 잴 방법을 찾는다'}},1:{3:{0:'멀리 떨어진 농가의 방문 일정을 조정한다',4:'농장 동물을 처음 돌보는 사람을 돕는다'}}},
   librarian:{1:{3:{2:'학년별로 교실에 보낼 책을 선생님들과 고른다'}}},
   civil:{1:{3:{0:'우리 동네에 필요한 사업 순서를 정한다',2:'여러 기관과 중복되는 지원을 조정한다'}}},
   reporter:{1:{3:{2:'취재팀과 뉴스마다 쓸 방송 시간을 나눈다'}}}
 };
 function localPlan(i){
   const w=S.wk;
   return local[w.job]?.[S.wp?.[w.job]?.k]?.[w.level]?.[i]||current().plans[i];
 }
 const route=id=>routes[id]?.[S?.wp?.[id]?.k];
 for(const id of Object.keys(routes)){
   variant(WK_LEVELS,id,names=>{
     const path=route(id);
     if(!path)return names;
     const out=names.slice();
     if(id==='pilot')out[1]='헬기 부기장';
     if(id==='drone')out[1]='운항 담당자';
     out[2]=path[0];out[3]=path[1];
     return out;
   });
   variant(WK_GROW,id,lines=>{
     const path=route(id);
     if(!path)return lines;
     const out=lines.slice();
     if(id==='pilot')out[1]='헬기 부기장으로 팀에 합류했어요.';
     if(id==='drone')out[1]='비행 일정을 관리하게 됐어요.';
     if(id==='pharmacist'&&S.wp[id].k===2)out[1]='의약품 정보를 검토하는 약사가 됐어요.';
     for(const lv of [2,3])out[lv]=path[lv-2]+' 역할을 맡았어요.';
     return out;
   });
   variant(PK,id,p=>route(id)?{...p,scene:route(id)[1]+' 역할을 맡았어요.',goal:route(id)[2]+' 개선'}:p);
 }
 // 첫 직책은 기존의 진로 준비 경로를 따른다. 승진 심사·축하 문장도 같은 경로를 읽는다.
 const nco=()=>S.ya?.path!=='uni';
 variant(WK_GROW,'soldier',lines=>nco()?[lines[0],'중사로 진급했어요.','상사로 진급해 후배 간부들을 돕게 됐어요.','원사로 진급해 부대원과 지휘관을 잇게 됐어요.']:lines);
 variant(PK,'soldier',p=>nco()?{...p,scene:'부대원의 목소리를 지휘관에게 전하는 원사가 됐어요.'}:p);
 for(const id of [...Object.keys(routes),'soldier']){
   const table=LX[id],base=table[3];
   Object.defineProperty(table,3,{enumerable:true,configurable:true,get(){
     if(S?.wk?.job!==id)return base;
     if(id==='soldier')return nco()?{...base,name:'원사',test:'원사 진급 심사',scene:'후배 간부를 이끌 경험과 부대원들을 도운 일을 살펴봐요.'}:base;
     const path=route(id);
     if(!path)return base;
     const topics=id==='doctor'||id==='vet'?['현장의 어려움을 해결했던 과정을 정리한다','동료들과 진료 지원 계획을 세운다','지역에 필요한 일을 조사해 발표한다']:
       ['자주 생기는 문제와 해결책을 정리한다','함께 일할 동료들과 계획을 발표한다','실제 이용자의 의견을 모아 제안한다'];
     return {...base,name:path[1],test:path[1]+' 심사',scene:path[5],ch:base.ch.map((c,i)=>[topics[i%3],c[1],c[2],c[3],
       ['그때의 경험을 차근차근 들려줬다.','동료들의 생각을 담은 계획을 보여 줬다.','현장에서 들은 목소리를 전했다.'][i%3]])};
   }});
 }
 // 일터·직급별로 맞지 않는 사건만 교체한다. 원본에 묶인 선택 효과는 그대로 보존한다.
 const scenes=G_ROLE_EVENTS.trim().split('\n').map(line=>{
   const [key,title,...choices]=line.split('|'),[id,level,site,n]=key.split(' ');
   return {id,level:+level,site,n,title,choices:choices.map(c=>c.split('~'))};
 });
 const eventDef=wkEventDef;
 wkEventDef=function(){
   const w=S?.wk,ev=eventDef.apply(this,arguments);
   if(!w||!['wk_job','wk_hard'].includes(w.ev))return ev;
   const k=S.wp?.[w.job]?.k,n=w.ev==='wk_hard'?'h':w.jobEvKey?.split(':')[1];
   const scene=scenes.find(x=>x.id===w.job&&x.n===n&&w.level>=x.level&&(x.site==='*'||(k!=null&&x.site.includes(String(k)))));
   if(!scene||scene.choices.length!==ev?.choices?.length)return ev;
   return {...ev,tag:wkLevelName()+'의 하루',icon:wjob(w.job).icon,title:scene.title,
     choices:ev.choices.map((c,i)=>({...c,t:scene.choices[i][0],msg:scene.choices[i][1]}))};
 };
 // 이미 기록된 선택은 이직한 뒤에도 그때 보았던 결말로 회상한다.
 const veteranWhen={
   firefighter:(l)=>l>=2,doctor:()=>true,nurse:(l,k)=>l>=2||k===2,
   civil:l=>l>=2,pharmacist:(l,k)=>k!==1||l>=3,
   zookeeper:(l,k)=>k===1||k===2,pilot:(l,k)=>k===2,
   politician:l=>l===3,socialworker:(l,k)=>k===2,attendant:l=>l===3
 };
 for(const [id,[title,...options]] of Object.entries(G_DUTY_VETERANS)){
   const original=CF_VET[id];
   const edited={icon:original.icon,title,o:options.map(([t,msg,g,l,rt],i)=>({t,msg,g,l,rt,gc:i?'r':'p',lc:'h'}))};
   Object.defineProperty(CF_VET,id,{enumerable:true,configurable:true,get(){
     const prev=S?.cf?.vet?.[id];
     if(prev)return edited.o[prev.k]?.t===prev.t?edited:original;
     return S?.wk?.job===id&&veteranWhen[id](S.wk.level,S.wp?.[id]?.k)?edited:original;
   }});
 }

 // 관리자 직무와 맞지 않는 계절 일정과 대형 과제. 원래의 능력 효과와 평가 난이도는 유지한다.
 const calendar={
   police:'치안 계획/행사 협의/순찰 분석/주민 보고/축제 안전 지원단/주민 참여 순찰 지도',
   firefighter:'훈련 편성/기관 합동 훈련/장비 검토/대원 면담/여러 구조대의 합동 훈련/동네 소방차 진입로 조사',
   soldier:'교육 계획/부대원 면담/재난 지원/훈련 평가/신입 대원 적응 프로그램/지역 재난 지원 협약',
   civil:'시민 제안/사업 조정/예산 협의/성과 보고/주민 제안 예산 회의/공공시설 함께 쓰기',
   doctor:'진료 계획/사례 토의/동료 교육/환자 의견/쉬운 진료 안내서/진료 대기 개선',
   pharmacist:'보관 점검/쉬운 설명/문의 분석/안전 교육/보기 쉬운 설명 그림/이름이 비슷한 약 표시 개선',
   nurse:'교육 배정/근무 조정/환경 조사/팀 면담/새 간호사 짝꿍 제도/교대 기록 개선',
   vet:'진료 계획/건강 기록/사례 교류/돌봄 교육/동물의 대기 환경 개선/동물 진료팀 교류회',
   ai:'개발 방향/사용 시험/품질 점검/다음 기술/다양한 말투 이해하기/작은 기기용 서비스',
   biologist:'연구 설계/생태 조사/자료 교류/연구 발표/마을 생태 기록/여러 기관의 철새 조사',
   climate:'관측 협의/지역 분석/시민 참여/정책 검토/마을 더위 지도/지역별 쉼터 조사',
   robot:'설계 회의/사용자 만남/제품 검토/결과 발표/모두를 위한 조작판/오래 쓰는 로봇 연구',
   profiler:'사례 배정/기록 검토/분석 회의/교육 계획/동료 검토 체계/쉬운 분석 보고서',
   reporter:'취재 기획/지역 간담회/연속 보도/독자 평가/어린이 기자단/지역 문제 장기 취재',
   announcer:'방송 편성/리허설/특별 방송/시청자 의견/화면 없이도 즐기는 중계/어린이 진행자 체험',
   socialworker:'주민 조사/사업 기획/돌봄 연계/기부 보고/마을 안부 모임/찾아가는 복지 안내',
   librarian:'책 구입/공간 기획/독서 행사/만족도 조사/주민 낭독회/읽기 쉬운 자료실',
   politician:'정책 제안/시민 의견/예산 토론/이행 점검/청소년 정책 발표회/시민과의 공개 대화',
   zookeeper:'돌봄 계획/환경 개선/기관 교류/활동 보고/동물 관찰 일기 전시/조용한 휴식 공간',
   store:'매장 분석/고객 조사/재고 협의/점장 교육/매장 사이 재고 공유/새 점장 적응 돕기',
   gamedev:'시제품/사용자 시험/제작 회의/출시 평가/친구와 연습하는 기능/접근성 개선',
   drone:'작업 계획/모의 비행/현장 점검/교육 평가/팀별 모의 비행/조종사 연습 자료',
   office:'사업 목표/팀 면담/예산 검토/성과 평가/부서 공동 사업/회의 시간 줄이기',
   pilot:'운항 검토/모의 훈련/교신 연습/비행 평가/기상 사례 연구/조종사 모의 훈련',
   attendant:'승무원 편성/안내 연습/고객 의견/신입 교육/다국어 환승 안내/첫 비행 길잡이'
 };
 for(const [id,s] of Object.entries(calendar)){
   const words=s.split('/');
   calendar[id]=words;
   variant(WK_FLOW,id,base=>!base||S.wk.level<2?base:base.map((x,i)=>[
     ['봄','여름','가을','겨울'][i],['📋','🤝','🔎','📘'][i],words[i],x[3],words[i]+' 기간에 동료들과 다음 할 일을 정했다.'
   ]));
 }
 const projects=wkProjPick;
 wkProjPick=function(){
   const w=S.wk,words=calendar[w.job];
   if(!words||w.level<2)return projects.apply(this,arguments);
   const left=words.slice(4).filter(name=>!w.projDone?.includes(name));
   return left.length?left:projects.apply(this,arguments);
 };

 // 승진 뒤의 짝짓기는 현장 도구 대신 담당자가 조율해야 하는 일을 묻는다.
 const matches={
   police:'어두운 골목/조명 개선 협의/길 잃은 아이/가족 찾기 지원/축제 인파/이동 동선 점검',
   firefighter:'낡은 장비/교체 예산/새 대원/합동 연습/긴 출동 뒤/휴식 조정',
   nurse:'첫 출근/지도 간호사/휴가 겹침/근무표 조정/인계 누락/확인표 보완',
   civil:'새 사업/주민 설명회/중복 서류/절차 간소화/예산 사용/결과 공개',
   soldier:'전입 대원/적응 도우미/장비 고장/정비 일정/집중호우 뒤/마을 복구 지원',
   doctor:'긴 대기/진료 일정 조율/어려운 설명/그림 안내/후배 의사/사례 토론',
   pharmacist:'비슷한 이름/구분 표시/작은 글씨/확대 안내문/물량 부족/공급 협의',
   vet:'긴장한 동물/조용한 공간/회복 과정/관찰 일지/새 수의사/동료 지도',
   reporter:'반론 요청/당사자 의견 확인/지면 부족/기사 순서 조율/신입 기자/취재 동행',
   announcer:'소리가 작음/음량 점검/화면 없이 중계/움직임 묘사/이름 읽기/발음 확인',
   store:'매장 품절/재고 이동/신규 점장/운영 교육/새 매장/상권 조사',
   zookeeper:'무료한 동물/먹이 놀이/큰 관람 소음/휴식 구역/새 환경/행동 관찰',
   ai:'느린 기기/가벼운 모델/낯선 말투/다양한 표현 시험/잘못된 답/의견 접수',
   robot:'떨어진 물건/잡는 힘 점검/짧은 작동 시간/전력 확인/복잡한 버튼/사용자 시험',
   profiler:'기록 누락/자료 보완/의견 차이/교차 검토/어려운 용어/그림 설명'
 };
 const mini=miniNew;
 miniNew=function(id){
   const m=mini.apply(this,arguments),line=matches[id];
   if(!line||S?.wk?.job!==id||S.rt||S.wk.level<2)return m;
   const parts=line.split('/');
   return {jid:id,t:'match',title:'🧩 '+wkLevelName()+'의 업무',how:'왼쪽의 상황과 오른쪽의 일을 짝지어요.',
     pairs:[0,2,4].map(i=>parts.slice(i,i+2)),right:shuffle([0,1,2]),stage:'intro',score:0,tries:0,done:[],sel:null,miss:0};
 };
})();
