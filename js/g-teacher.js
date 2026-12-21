// 교직 경력. 직급 번호, 일터 번호, 갈림길 ID와 기존 선택 처리 경로를 유지한다.
'use strict';
(()=>{
 const teacher=()=>S?.wk?.job==='teacher';
 const rank=()=>teacher()?S.wk.level:0;
 const admin=()=>rank()>=2;
 const role=()=>WK_LEVELS.teacher[rank()];
 const active=()=>teacher()&&!S.rt&&!S.wk.paused;
 const term=5;

 // 학교는 한 번에 최대 5년. 2년 턴 중간에 바뀔 때는 미리 다음 학교를 정한다.
 function due(){
   const c=S?.wp?.teacher;
   return active()&&c&&c.nextSchool==null&&(c.n>=term||c.n+wkYrs()>term);
 }
 function moveScreen(){
   const c=S.wp.teacher,now=WP.teacher[c.k],later=c.n<term;
   const when=later?'올해를 마치면':'이번에';
   const years=c.n>term?'5년 이상':c.n+'년';
   const opts=WP.teacher.map((p,k)=>k===c.k?'':`<button class="choice" data-a="gSchoolMove" data-v="${k}"><b>${p.icon} ${esc(p.name)}</b><small style="display:block">${esc(p.clues.join(' · '))}</small></button>`).join('');
   return `<div class="card event-card"><div class="back-tag">🏫 ${role()} · 전근 희망서</div>
     <h2>${when} 다른 학교로 옮겨요</h2>
     <p>「${esc(now.name)}」에서 ${years} 근무했어요. 이 게임에서는 한 학교에서 5년까지 일해요.</p>
     <p class="muted">${later?'남은 한 해는 지금 학교에서 마쳐요. ':''}다음에 일하고 싶은 학교를 골라 보세요.</p>
     <div class="answer-list">${opts}</div></div>`;
 }
 function transfer(k,age){
   const c=S.wp.teacher,p=WP.teacher[k];
   const seen=c.schoolEvents||{};
   seen[c.k]=c.ev||[0,0];
   S.wp.teacher={k,age,n:0,hist:(c.hist||[c.k]).concat(k),moved:true,ev:seen[k]||[0,0],schoolEvents:seen};
   const line=`🏫 전근 · ${WP.teacher[c.k].name} → ${p.name}`;
   S.log.push({age,t:line});
   if(typeof portAdd==='function')portAdd(line);
   if(S.hold?.kind==='wk')S.hold=null;
   return line;
 }
 const start=wkStartTurn;
 wkStartTurn=function(){
   if(active()){
     const w=S.wk;
     if(w.gSchoolRank!==rank()){
       if(S.hold?.kind==='wk')S.hold=null;
       w.gSchoolRank=rank();
     }
     if(w.slMove&&(due()||S.wp?.teacher?.nextSchool!=null))w.slMove=false;
   }
   if(due()){
     S.phase='gSchoolMove';save();render();return;
   }
   return start.apply(this,arguments);
 };
 PHASES.gSchoolMove=moveScreen;
 // 예전 저장에서 이미 열린 계획 화면이나 기한을 넘긴 이직 제안도 처리한다.
 for(const phase of ['wkPlan','wkEvent']){
   const show=PHASES[phase];
   PHASES[phase]=function(){
     if(due()&&(phase==='wkPlan'||S.wk.ev==='wpm'))return moveScreen();
     return show.apply(this,arguments);
   };
 }
 ACTIONS.gSchoolMove=v=>{
   const c=S?.wp?.teacher,k=Number(v),phase=S.phase;
   if(!due()||!['gSchoolMove','wkPlan','wkEvent'].includes(phase)||
      (phase==='wkEvent'&&S.wk.ev!=='wpm')||!Number.isInteger(k)||k===c.k||!WP.teacher[k])return;
   if(c.n<term){
     c.nextSchool=k;
     UI.choiceReply=`다음 해부터 「${WP.teacher[k].name}」에서 일하기로 했어요.`;
   }else UI.choiceReply=transfer(k,wkAge());
   if(phase==='gSchoolMove')return wkStartTurn();
   if(phase==='wkEvent'){S.wk.ev=null;return wkEndTurn()}
   save();render();
 };
 const workplaceDue=wpDue;
 wpDue=function(){
   const ev=workplaceDue.apply(this,arguments);
   return teacher()&&ev==='wpm'?null:ev;
 };
 const schoolYear=wpYear;
 wpYear=function(st,yrs,payBase){
   if(!teacher())return schoolYear.apply(this,arguments);
   let c=S.wp?.teacher;
   if(!c)return;
   // 이전 저장에서 계획을 이미 고른 경우 이번 결산만 자동 배정한다.
   const destination=()=>WP.teacher[c.nextSchool]&&c.nextSchool!==c.k?c.nextSchool:(c.k===0?1:0);
   if(c.n>=term){
     st.push(transfer(destination(),wkAge()));
     c=S.wp.teacher;
   }
   const here=Math.min(yrs,term-c.n);
   schoolYear.call(this,st,here,payBase*here/yrs);
   if(here===yrs)return;
   st.push(transfer(destination(),wkAge()+here));
   // 두 학교의 근무 기간에 맞춰 수당을 나눈다. 능력치·생활 효과는 기존처럼 턴당 한 번이다.
   const next=S.wp.teacher,rem=yrs-here;
   next.n=rem;
   const bonus=Math.round(payBase*rem/yrs*(WP.teacher[next.k].lo-1)/100000)*100000;
   if(bonus>0){addCash(bonus);S.wallet.received+=bonus;st.push(`새 학교에서 수당 ${won(bonus)}을 받았다.`)}
 };
 const plan=PHASES.wkPlan;
 PHASES.wkPlan=function(){
   const html=plan.apply(this,arguments),c=S?.wp?.teacher;
   if(!active()||!c||due())return html;
   const when=c.nextSchool==null?`이 학교에서 ${c.n+1}년째`:`올해까지 근무 · 다음 해 전근`;
   return html.replace('나의 일터:','나의 일터 · '+when+' ·');
 };

 // 교감·교장 경로. 연수에서 정한 현장 과제가 다음 심사 문제로 이어진다.
 // 18년/24년 및 교감 3년은 한 판의 경력 속도에 맞춘 게임 기준이다.
 const courses={
   2:[
     ['교사들의 시간표를 함께 조정해 본다','두 학년이 같은 시간에 체육관을 쓰고 싶대요. 한 학년은 공연을 앞두고 있어요.',[
       ['공연 전까지 연습 시간을 먼저 주고 다음 달에 순서를 바꾼다','detail','바뀐 일정을 달력에 적어 두 학년이 함께 확인했다.'],
       ['두 학년이 함께 할 수 있는 준비 운동부터 찾아본다','creative','각 학년의 준비 시간을 맞춰 체육관을 나눠 썼다.']]],
     ['학부모와 선생님의 의견을 조율해 본다','현장 체험 날짜가 갑자기 바뀌었어요. 학부모는 이유를 묻고 담임들은 출발 준비로 바빠요.',[
       ['변경 이유를 학교에서 모아 한 번에 안내한다','lead','여러 반이 같은 내용을 안내할 수 있게 됐다.'],
       ['돌봄이 필요한 가정부터 연락해 대안을 찾는다','care','돌봄 선생님과 함께 아이들이 머물 곳을 정했다.']]]
   ],
   3:[
     ['학생들과 학교 곳곳을 돌며 불편한 점을 찾는다','운동장에는 그늘이 없고 도서관은 휠체어로 들어가기 어려워요. 두 곳을 한꺼번에 고치기엔 예산이 모자라요.',[
       ['도서관 입구부터 고치고 운동장에는 임시 그늘막을 놓는다','care','누구나 도서관에 갈 수 있도록 공사 계획을 세웠다.'],
       ['도서관을 1층 빈 교실로 옮기고 운동장에 나무를 심는다','creative','이사에 손이 많이 가지만 책과 그늘이 모두 가까워진다.']]],
     ['학부모와 교직원이 참여하는 학교 운영 모임을 꾸린다','방과 후 운동장 개방을 두고 의견이 갈려요. 주민들은 뛸 곳이 필요하고 아이들은 연습할 자리가 필요해요.',[
       ['학생 연습이 끝나고 주민들이 쓰는 시간표를 제안한다','detail','운동부와 주민 모임이 번갈아 쓰는 계획을 냈다.'],
       ['주말에만 열고 마을과 함께 관리하는 방안을 제안한다','lead','주말에 운동장을 함께 돌볼 사람들을 모았다.']]]
   ]
 };
 function review(level){
   const d=S?.lx?.due,tries=S?.lx?.tries?.['teacher:'+level]||0;
   const index=d?.job==='teacher'&&d.lv===level?d.study:null;
   const [,scene,options]=courses[level][index??(tries%2)];
   const post=WK_LEVELS.teacher[level];

   let minYears=level===2?18:24;
   if(level===3&&rank()===2)minYears=Math.max(minYears,lxYears()-deputyYears()+3);
   return {name:post,icon:'🏫',test:post+' 승진 심사',target:level===2?7:8,minYears,
     scene:`${post} 자격연수를 마쳤어요. 심사에서 다음 상황을 어떻게 풀겠는지 물었어요. ${scene}`,
     ch:options.map(([t,k,msg])=>[t,[LX_CLUE[k]],k,{},msg])};
 }
 for(const lv of [2,3])Object.defineProperty(LX.teacher,lv,{get:()=>review(lv),enumerable:true,configurable:true});
 WK_GROW.teacher[2]='교감으로 발령받았어요! 선생님들의 일을 조율해요.';
 WK_GROW.teacher[3]='교장으로 발령받았어요! 학교의 큰 결정을 책임져요.';
 function training(){
   const d=S?.lx?.due;
   return active()&&S.phase==='wkEvent'&&S.wk.ev==='lx'&&d?.job==='teacher'&&
     d.lv===rank()+1&&courses[d.lv]&&d.study==null&&!S.lx.tries['teacher:'+d.lv]?d:null;
 }
 const eventScreen=PHASES.wkEvent;
 PHASES.wkEvent=function(){
   const d=training();
   if(!d)return eventScreen.apply(this,arguments);
   const name=WK_LEVELS.teacher[d.lv];
   return `<div class="card event-card"><div class="back-tag">🏫 ${role()} → ${name} 준비</div>
     <h2>${name} 자격연수 대상자로 뽑혔어요</h2>
     <p>그동안 쌓은 경력과 학교에서 한 일을 인정받았어요. 연수에서 실습한 뒤 승진 심사를 받아요.</p>
     <p>어느 과제를 맡을까요?</p><div class="answer-list">${courses[d.lv].map(([t],i)=>
       `<button class="choice" data-a="gTeacherStudy" data-v="${i}">${t}</button>`).join('')}</div></div>`;
 };
 ACTIONS.gTeacherStudy=v=>{
   const d=training();
   if(!d||!['0','1'].includes(v))return;
   d.study=+v;
   S.log.push({age:wkAge(),t:`🏫 ${WK_LEVELS.teacher[d.lv]} 자격연수 수료 · ${courses[d.lv][d.study][0]}`});
   save();render();
 };
 const blocker=wkBlocker;
 wkBlocker=function(){
   if(!active()||rank()<1||rank()===3)return blocker.apply(this,arguments);
   if(lastTerm())return '<div class="msg">🏫 '+role()+' · 마지막 두 해예요. 다음 사람에게 무엇을 남길까요?</div>';
   const lv=rank(),target=WK_LEVELS.teacher[lv+1],main=wjob('teacher').main;
   const need=lxGate?.job==='teacher'&&lxGate.lv===lv?lxGate.perf:WK_PERF[lv];
   const min=review(lv+1).minYears;
   const ready=S.lx?.due?.job==='teacher'&&S.lx.due.lv===lv+1;
   return `<div class="msg" style="font-size:15px">🎯 ${target} 준비 · 교직 경력 ${lxYears()}년 (목표 ${lv===2?24:min}년)${lv===2?' · 교감 '+deputyYears()+'년 (목표 3년)':''} · 성과 ${Math.min(need,Math.floor(S.wk.perf))}/${need} · ${statName(main)} ${S.stats[main]}/${WK_NEED[lv]}<br>${ready?'이번에 승진 심사를 받아요.':'게임 속 기준을 채우면 자격연수와 승진 심사에 도전해요.'}</div>`;
 };

 // 인사 기록이 없는 예전 저장은 발령 로그에서 교감 경력을 복원한다.
 function deputyYears(){
   const w=S.wk;
   if(w.gDeputyYears!=null)return w.gDeputyYears;
   const app=(S.log||[]).slice().reverse().find(row=>row.t==='🎉 교감');
   return app?Math.max(0,wkAge()-app.age):0;
 }
 // 60~61살 마지막 턴에 심사를 치르면 발령일이 정년과 겹친다.
 // 직전 턴에 이미 조건을 채웠으면 그때 심사해 새 직책으로 일할 한 턴을 남긴다.
 const lastTerm=()=>wkAgeAt(S.wk.t+1)>=JR_FIXED.teacher;
 const lastReview=()=>!lastTerm()&&wkAgeAt(S.wk.t+2)>=JR_FIXED.teacher;
 // 마지막 심사에서 탈락하면 다음 해 재도전을 약속하지 않는다.
 const examDef=lxDef;
 lxDef=function(){
   const def=examDef.apply(this,arguments);
   if(active()&&(lastReview()||lastTerm())&&UI.lxRoll){
     for(const c of def.choices)c.msg=c.msg.replace('다음 해에 다시 도전한다. (다시 도전 +1)','남은 시간은 지금 맡은 일에 힘을 쏟기로 했다.');
   }
   return def;
 };
 const pickEvent=wkPickEvent;
 wkPickEvent=function(){
   const w=S.wk;
   if(active()&&rank()>0&&rank()<3&&!w.switchNow&&!lfBackDue()){
     const lv=rank(),X=lxNext();
     if(lastTerm())lxS().due=null;
     if(lastReview()&&X&&lxYears()>=X.minYears&&w.perf>=WK_PERF[lv]&&S.stats[wjob('teacher').main]>=WK_NEED[lv]&&!lxDue()){
       lxS().due={job:'teacher',lv:lv+1,t:w.t};
     }
     if(lxDue()){
       w.ev='lx';S.phase='wkEvent';save();render();return;
     }
   }
   return pickEvent.apply(this,arguments);
 };
 const repay=wkRepay;
 wkRepay=function(st){
   const n=st.length,r=repay.apply(this,arguments);
   if(active()&&rank()===2)S.wk.gDeputyYears=deputyYears()+wkYrs();
   if(active()&&lxGate?.job==='teacher'&&(lastTerm()||lastReview())){
     if(S.lx?.due?.job==='teacher')S.lx.due=null;
     const log=S.log.at(-1);
     if(log?.age===wkAge()&&log.t.includes('승진 심사 도전'))log.t=log.t.replace(' · 다음 해에 다시','');
     if(st.length>n&&st.at(-1).includes('승진 심사'))st.pop();
   }else if(active()&&lxGate?.job==='teacher'&&st.length>n&&st.at(-1).includes('년 넘게 일한 사람')){
     st[st.length-1]=rank()===1?'🏫 교감 연수 준비 중 · 게임에서 교직 경력 18년이 필요해요.':
       '🏫 교장 연수 준비 중 · 게임에서 교직 경력 24년과 교감 경력 3년이 필요해요.';
   }
   return r;
 };
 const chooseMove=ACTIONS.wpMove;
 ACTIONS.wpMove=function(v){
   if(teacher()&&(due()||S.wp?.teacher?.nextSchool!=null))return;
   return chooseMove.apply(this,arguments);
 };

 // 자료를 읽을 때 직급을 확인해, 계획 화면과 실제 결산에 같은 항목을 쓴다.
 function byRank(table,variants){
   const original=table.teacher;
   Object.defineProperty(table,'teacher',{configurable:true,enumerable:true,get:()=>variants[rank()]||original});
 }
 const planRows=rows=>rows.map(([t,a,b])=>({t,clue:[a,b]}));
 byRank(JP,{
   1:planRows([
     ['늦게까지 학년 전체의 체험 학습 코스를 짠다.','🚌 체험 학습','🕐 야근'],
     ['우리 학년의 평가 문항을 하나씩 다시 살핀다.','🔍 평가 검토','📋 꼼꼼하게'],
     ['학년 회의를 열어 반마다 준비할 일을 나눈다.','🤝 역할 나누기','💬 학년 회의'],
     ['다른 학교 부장 선생님들과 학년 운영 방법을 배운다.','📚 학년 운영','👥 함께 배우기'],
     ['쉬는 날 새내기 선생님의 첫 학부모 상담 준비를 돕는다.','💌 후배 돕기','🌱 첫 상담']]),
   2:planRows([
     ['늦게까지 선생님들의 희망을 맞춰 업무를 다시 나눈다.','🗂️ 업무 분담','🕐 야근'],
     ['시간표를 대조해 특별실이 겹치는 시간을 찾아낸다.','🗓️ 시간표','🔍 꼼꼼하게'],
     ['학부모와 담임이 서로의 이야기를 듣도록 자리를 마련한다.','🤝 중재','💬 대화'],
     ['선생님들이 지쳤을 때 돕는 상담 방법을 익힌다.','📖 상담 연수','🌱 동료 지원'],
     ['쉬는 날 새로 발령받은 선생님들에게 동네를 안내한다.','🗺️ 길잡이','👥 새 동료']]),
   3:planRows([
     ['밤늦게까지 학생 제안을 읽고 내년 학교 운영 계획을 짠다.','🏫 학교 운영','🕐 야근'],
     ['행정실과 예산안을 살펴 아이들에게 꼭 필요한 항목을 찾는다.','💰 예산 검토','🔍 꼼꼼하게'],
     ['학생회와 교직원, 학부모를 모아 학교 규칙을 의논한다.','🤝 학교 회의','💬 의견 듣기'],
     ['다른 학교 교장들과 재난이 났을 때의 대응 방법을 배운다.','📚 안전 연수','🧭 위기 대응'],
     ['주말에 마을 어른들과 학교 앞 골목의 위험한 곳을 찾는다.','🚸 등굣길','🏘️ 마을 봉사']])
 });
 byRank(WK_TASKS,{
   1:[['학년 수업 연구','📖',{care:2,creative:1},2,'같은 학년 선생님들과 새 활동을 연구했다.'],['학년 행사 기획','🎪',{lead:3},3,'운동회 종목을 학년별로 조율했다.'],['새 교사 돕기','💬',{care:2,lead:1},2,'첫 상담을 마친 선생님의 이야기를 들었다.']],
   2:[['수업 공백 메우기','📆',{care:2,detail:1},2,'갑자기 자리를 비운 선생님을 도울 시간표를 짰다.'],['교직원 업무 조정','📋',{lead:3},3,'한 사람에게 몰린 일을 나눴다.'],['학부모 상담 지원','💬',{care:2,lead:1},2,'담임과 학부모가 함께 납득할 방법을 찾았다.']],
   3:[['학생 제안 검토','📮',{care:2,creative:1},2,'학생회가 제안한 쉼터를 학교 계획에 담았다.'],['학교 예산 조율','📊',{lead:2,detail:1},3,'학교운영위원회와 예산을 논의했다.'],['통학로 안전 대책','🚸',{care:2,lead:1},2,'구청과 함께 횡단보도 위치를 살폈다.']]
 });
 byRank(WK_FLOW,{
   1:[['3월','🌱','학년 협의회',{lead:2},'학년 선생님들과 한 해 일정을 그렸다.'],['5월','🚌','현장 체험 준비',{detail:2},'학년 전체가 갈 장소를 미리 돌아봤다.'],['9월','🎪','학년 발표회',{creative:2},'반마다 다른 무대를 준비했다.'],['2월','📂','학년 인수인계',{care:2},'다음 부장 선생님에게 준비 자료를 건넸다.']],
   2:[['3월','📋','업무 배정',{lead:2},'새로 온 선생님에게 도움을 줄 짝을 찾았다.'],['5월','🗓️','시간표 조정',{detail:2},'두 학년의 강당 사용 날짜를 조율했다.'],['9월','💬','교직원 면담',{care:2},'학년마다 어려운 일을 듣고 지원할 방법을 정했다.'],['2월','📚','새 학기 준비',{lead:2},'담임 배정안을 교장 선생님과 의논했다.']],
   3:[['3월','🌸','입학식 환영사',{care:2},'신입생들을 교문에서 맞이했다.'],['6월','🚸','통학로 점검',{detail:2},'학생회와 학교 앞 길을 걸으며 고칠 곳을 살폈다.'],['10월','📣','학교 공개 토론',{lead:2},'내년 학교의 목표를 함께 정했다.'],['2월','🎓','졸업식 축사',{creative:2},'졸업생들이 보낸 질문에 답하는 축사를 썼다.']]
 });
 byRank(JOB_STAT,{2:'업무 체력|학교 조사|문제 해결|동료 공감|업무 조율|일정 관리',3:'업무 체력|정책 연구|학교 구상|의견 듣기|학교 운영|안전 점검'});
 byRank(MINI_MATCH,{
   2:['🏫 교감의 업무 조율',[['🗓️ 특별실 중복','🕐 시간표 조정'],['🪴 새내기 교사','🤝 도움 줄 동료'],['💬 학부모 갈등','🪑 대화 자리']]],
   3:['🏫 교장의 학교 운영',[['💰 예산안','📊 운영위원회 심의'],['🚸 위험한 길','🚦 통학로 개선'],['📮 학생 제안','🎤 학생회 간담회']]]
 });
 byRank(JOB_STAT_DO,{
   2:{body:'바쁜 날에도 학교 곳곳을 돌아봐요',inquiry:'어느 학년에 도움이 필요한지 살펴요',creative:'일을 나누는 새 방법을 찾아요',care:'선생님과 학부모의 말을 들어요',lead:'여러 사람의 일정을 맞춰요',detail:'특별실 사용이 겹치는지 확인해요'},
   3:{body:'등굣길부터 학교 안까지 직접 돌아봐요',inquiry:'다른 학교의 좋은 사례를 찾아요',creative:'학교의 새 모습을 그려요',care:'학생과 교직원의 목소리를 들어요',lead:'학교의 목표를 함께 정해요',detail:'아이들이 다칠 수 있는 곳을 점검해요'}
 });
 const projects={
   1:['학년 공동 발표회','우리 학년 마을 탐방','학년 독서 주간'],
   2:['교직원 업무 줄이기','새 교사 길잡이 만들기','특별실 예약표 정비'],
   3:['학교 숲 조성','마을과 도서관 개방','학생 참여 예산제']
 };
 const projPick=wkProjPick;
 wkProjPick=function(){
   const pool=projects[rank()];
   if(!pool)return projPick.apply(this,arguments);
   const fresh=pool.filter(t=>!S.wk.projDone?.includes(t));
   return shuffle(fresh.length?fresh:pool.slice()).slice(0,2);
 };
 const workDue=woDue,experience=xpDue,early=fkDue;
 woDue=function(){return admin()?null:workDue.apply(this,arguments)};
 xpDue=function(){return admin()?null:experience.apply(this,arguments)};
 fkDue=function(){return admin()?null:early.apply(this,arguments)};
 const recAdd=wkRecAdd,workAdd=woRecAdd,workLine=woRecLine;
 wkRecAdd=function(){if(!admin())return recAdd.apply(this,arguments)};
 woRecAdd=function(jid,yrs){
   if(jid!=='teacher'||!admin())return workAdd.apply(this,arguments);
   const w=S.wk;
   w.gSchoolYears=(w.gSchoolYears||0)+yrs;
 };
 woRecLine=function(jid){
   const line=workLine.apply(this,arguments),n=S.wk?.gSchoolYears;
   return jid==='teacher'&&n?[line,'학교 운영 '+n+'년'].filter(Boolean).join(' · '):line;
 };
 byRank(LD,{
   2:{scene:'교무실에 마지막 시간표를 걸었어요. 새내기 때 도왔던 선생님이 이제는 옆자리 후배를 돕고 있어요.',item:'업무 수첩',once:'교직원들과 학교 한 바퀴 돌기'},
   3:{scene:'교장실 문을 닫으려는데 학생회에서 편지를 들고 왔어요. “우리 목소리를 들어 주셔서 감사해요.”',item:'학교 운영 기록장',once:'교문에서 아이들과 작별 인사 나누기'}
 });
 const slump=()=>({
   scene:rank()===2?'요즘은 시간표를 한번 고치면 다른 부탁이 두 개씩 들어와요.':'어느 쪽을 선택해도 아쉬워하는 사람이 있어요. 결정할 일이 쌓여 가요.',
   acts:['주말에는 연락을 잠시 내려놓고 쉰다','갈등을 조율하는 연수를 받는다','다른 학교의 동료와 경험을 나눈다','매주 한 가지씩 불필요한 회의를 줄인다','다음 전근 때 새로운 환경에서 일할 준비를 한다'],
   peak:'“이제 아이들 이야기를 나눌 시간이 생겼어요.” 선생님의 말에 기운이 났다.'
 });
 byRank(SL5,{2:slump,3:slump});

 // 선택 결과까지 같은 자료에서 읽는다. 일터 사건은 기존의 첫 선택 회상과 연결한다.
 function situation(title,a,b){
   return {icon:'🏫',title,choices:[a,b].map(([t,g,l,msg],i)=>({t,msg,e:{
     gl:fkGL(g,l),gc:i?'p':'r',st:i?{lead:2}:{care:2},...(i?{perf:1}:{life:{social:2}})
   }}))};
 }
 const vp=[
   situation('아침에 두 선생님이 갑자기 병가를 냈어요. 오늘 빈 시간을 어떻게 메울까요?',
     ['여러 선생님에게 한 시간씩 부탁한다','나눠 맡는 부담','여러 사람의 준비 시간','여섯 명이 시간표에 한 칸씩 이름을 적었다.'],
     ['전담 선생님과 이번 주 시간표를 바꾼다','익숙한 선생님과 보내는 하루','다른 반의 원래 일정','바뀐 시간표를 각 반에 보내고 보충 일정을 잡았다.']),
   situation('새로 온 선생님이 학부모 상담을 앞두고 도움을 청했어요. 오늘은 상담이 겹쳐요.',
     ['첫 상담에 함께 들어가고 나머지 일정을 조정한다','곁에서 주는 안심','내 상담 준비 시간','내가 옆에서 듣자 선생님도 차분히 설명을 시작했다.'],
     ['먼저 예상 질문을 주고받고 상담 뒤 함께 돌아본다','혼자 해결해 본 경험','바로 도울 기회','선생님이 직접 찾은 해결책을 수첩에 적어 왔다.']),
   situation('한 선생님에게 행사 준비와 방과 후 업무가 몰렸어요. 한 달 뒤면 큰 행사가 열려요.',
     ['각 학년과 의논해 행사 준비를 나눈다','함께 일할 동료','다른 학년의 여유','학년마다 잘하는 일을 한 가지씩 가져갔다.'],
     ['겹치는 행사를 합치는 안을 교장에게 제안한다','줄어든 준비 시간','행사마다 따로 서던 무대','두 행사 담당자가 만나 하나의 일정을 짰다.'])
 ];
 const principal=[
   situation('학교 예산으로 올해 한 곳을 손볼 수 있어요. 학생회는 쉴 곳을, 선생님들은 도서관 확장을 원해요.',
     ['학생들과 함께 빈 교실을 쉼터로 꾸미는 안을 낸다','쉬는 시간의 여유','도서관 확장','학생회가 고른 쿠션과 작은 탁자가 쉼터에 들어왔다.'],
     ['도서관을 넓히고 창가에 쉴 자리를 두는 안을 낸다','책과 가까운 자리','자유롭게 떠들 공간','창가 자리는 금세 책을 펼친 아이들로 찼다.']),
   situation('학교 앞에 차가 몰려요. 구청이 학교와 함께 등굣길을 바꿔 보자고 해요.',
     ['가족들과 걸어 보고 차에서 내릴 곳을 멀리 정한다','아이들이 걷는 안전한 길','교문 앞에서 내리는 편리함','학부모들이 직접 걸어 본 길에 안내판이 생겼다.'],
     ['등교 시간에만 차가 다니지 않는 길을 제안한다','차 없는 교문 앞','주민들이 지나는 지름길','마을 대표와 우회할 길을 정하고 시험 운영을 시작했다.']),
   situation('수요일 오후마다 쉬는 강당을 두고 학생회와 마을 체육회에서 제안서를 보냈어요.',
     ['학생과 주민이 함께하는 운동 모임을 지원한다','세대가 어울릴 기회','학생들만의 연습 시간','첫 모임에서 아이들이 어른들에게 새 놀이를 소개했다.'],
     ['학생 동아리 시간을 보장하고 주말 개방을 논의한다','꾸준한 동아리 활동','주말 관리 인력의 여유','동아리 일정이 정해지고 주민들이 주말 관리에 나섰다.'])
 ];
 const workplace=[
   [situation('큰 학교의 점심 줄이 계단까지 길어져요. 급식실과 어떤 방법을 먼저 시도할까요?',
     ['학년 대표들에게 불편한 점을 듣고 줄 서는 길을 바꾼다','덜 붐비는 복도','기존 이동 경로','서로 부딪히던 두 줄이 나란히 움직였다.'],
     ['학년별 점심 시작 시각을 조금씩 늦춘다','짧은 대기 시간','다 같이 쉬던 시간','마지막 학년의 오후 일정도 함께 조정했다.']),
    situation('신입생이 많아져 입학식 날 강당에 가족이 모두 들어갈 수 없어요.',
     ['가족과 함께하는 작은 입학식을 두 번 연다','가까이서 보는 첫날','준비하는 사람들의 시간','두 번째 입학식에서도 신입생 이름이 한 명씩 불렸다.'],
     ['한 번에 열고 옆 공간에도 화면을 연결한다','모두가 함께하는 순간','일부 가족의 현장 관람','두 공간에서 동시에 박수가 터졌다.'])],
   [situation('작은 학교의 통학버스가 떠나면 멀리 사는 아이들은 동아리에 남기 어려워요.',
     ['가족들과 의논해 일주일에 하루 막차 시간을 바꾼다','동아리에 참여할 기회','빨리 집에 가는 날','먼 마을에 사는 아이도 합주단에 들어왔다.'],
     ['동아리를 점심시간에 짧게 두 번 열도록 조율한다','모두가 타는 통학버스','한 번에 길게 할 연습','버스 시간은 지켰지만 큰 악기는 미리 꺼내 둬야 했다.']),
    situation('전교생이 적어 운동회에서 팀을 꾸리기 힘들어요. 이웃 학교도 같은 고민이래요.',
     ['마을 어른들과 가족을 초대해 팀을 꾸린다','마을과의 만남','또래끼리 겨루는 기회','운동장에 세 세대가 나란히 섰다.'],
     ['두 학교가 함께 운동회를 열도록 협의한다','새 친구들과 뛸 기회','버스로 이동하는 시간','두 학교 깃발 아래에서 첫 경기가 시작됐다.'])],
   [situation('해외 한국학교의 가정통신문이 어렵다는 가족들이 있어요. 돕겠다는 분들이 찾아왔어요.',
     ['두 언어를 쓰는 학부모와 안내 모임을 연다','그 자리에서 묻고 듣기','참석하기 어려운 가족의 기회','첫 모임에서 질문이 열 개나 나왔다.'],
     ['자주 받는 질문을 두 언어로 정리해 배포한다','언제든 읽을 자료','얼굴을 마주할 시간','새 가족들이 안내 책자를 들고 학교를 찾아왔다.']),
    situation('현지 학교에서 교류 행사를 제안했어요. 두 학교의 방학이 달라 함께할 수 있는 날이 적어요.',
     ['하루 동안 두 학교 가족이 만나는 축제를 연다','직접 만나는 기쁨','여러 번 만날 기회','운동장에 두 나라의 놀이가 펼쳐졌다.'],
     ['두 학교가 번갈아 영상 편지를 보내도록 지원한다','계속 이어지는 교류','직접 만나 함께 놀 시간','학기가 바뀌어도 답장이 도착했다.'])]
 ];
 const place=wpPlace;
 wpPlace=function(jid,k){
   const p=place.apply(this,arguments);
   if(!admin()||jid!=='teacher'||!p||!workplace[k])return p;
   const hard=['많은 학년이 함께 쓰는 공간의 일정을 조율했다.','적은 인원으로도 학교가 돌아가도록 일을 나눴다.','두 언어로 학교 소식을 전할 방법을 의논했다.'][k];
   return {...p,hard,ev:workplace[k]};
 };
 // 같은 시대 변화도 학교 운영을 맡으면 학교 전체의 문제로 만난다.
 const changes={
   ai:'디지털 교과서를 쓰기 어려운 반이 있어요. 학교에서 기기와 연수 시간을 마련해야 해요.',
   games:'아이들이 대회에 나온 나라를 궁금해해요. 학교와 마을이 함께할 행사를 의논해요.',
   people:'학생 수가 줄어 빈 교실이 생겼어요. 어떻게 쓸지 여러 학년의 의견을 모아요.',
   train:'새 기차 노선이 생겨 학교 밖 체험을 갈 수 있는 곳이 늘었어요. 학년별로 예산을 의논해요.',
   trend:'여러 반에서 캐릭터 카드 때문에 다툼이 생겨요. 학생회에서 규칙을 만들고 싶대요.',
   climate:'폭염으로 운동장을 쓰기 어려워졌어요. 여러 학년이 함께 실내 공간을 쓸 방법이 필요해요.'
 };
 for(const [key,t] of Object.entries(changes))byRank(ERA[key].rep,{2:t,3:t});
 const eventDef=wkEventDef;
 wkEventDef=function(){
   if(admin()){
     const w=S.wk,id=w.ev;
     const i={wk_job:0,wk_hard:1,wk_career:2}[id];
     if(i!=null){
       const pool=rank()===2?vp:principal;
       return {id,tag:'🏫 '+role()+'의 하루',...pool[i]};
     }
   }
   return eventDef.apply(this,arguments);
 };
 // 베테랑 선택 당시의 문구를 기준으로 은퇴 날의 회상을 고른다.
 const veteran=CF_VET.teacher;
 const ops={icon:'🏫',title:'학교가 쌓아 온 자료를 이웃 학교와 나누고 싶어요. 올해는 한 가지 방식만 지원할 수 있어요.',
   o:[{t:'학교끼리 서로 방문하는 날을 만든다',g:'얼굴을 보고 묻는 시간',l:'이동과 준비에 드는 힘',gc:'r',lc:'h',msg:'방문을 마친 뒤에도 두 학교 선생님들이 계속 연락했다.',rt:'그날 만난 선생님들이 지금도 해마다 모여요.'},
      {t:'어느 학교에서나 열어 볼 자료실을 만든다',g:'멀리까지 닿는 자료',l:'직접 만날 기회',gc:'p',lc:'r',msg:'섬마을 학교에서 첫 자료를 내려받았다는 소식이 왔다.',rt:'후배들이 자료실에 새 기록을 보태고 있어요.'}]};
 Object.defineProperty(CF_VET,'teacher',{enumerable:true,configurable:true,get(){
   const saved=S?.cf?.vet?.teacher;
   return (saved?ops.o[saved.k]?.t===saved.t:admin())?ops:veteran;
 }});

 // 학교 행사/연수의 선택이 인사 발령을 덮어쓰지 않게 한다.
 // 이미 선택한 예전 갈림길은 그때의 이야기와 은퇴 문장을 유지한다.
 const middle={title:'학교에서 체험 활동 시간을 정해요. 아이들의 고민을 듣는 활동과 함께 떠나는 나들이 중 무엇을 제안할까요?',
   o:[f2o('반마다 고민 우체통을 둔다','조용한 아이들의 목소리','함께 나들이할 시간',{care:2},'첫 주에만 쪽지가 일곱 장 들어왔다.'),
      f2o('여러 반이 함께 동네 탐방을 간다','다른 반과 어울릴 기회','한 명씩 만날 시간',{lead:2},'선생님들이 아이들의 추천 장소를 모아 지도를 만들었다.')],
   b:[{title:'고민 우체통에 “쉬는 시간에 혼자 있어요”라는 쪽지가 왔어요. 이름은 없어요.',o:[
     f2o('누구나 들어갈 수 있는 놀이 모임을 제안한다','자연스럽게 어울릴 곳','바로 마음을 들을 기회',{care:2},'혼자 오던 아이가 다음 주에는 친구와 함께 왔다.'),
     f2o('선생님들과 상의해 조용히 상담을 신청할 길을 만든다','혼자 털어놓을 시간','여럿이 어울릴 기회',{care:1,inquiry:1},'첫 신청서에는 “친구에게 뭐라고 말을 걸까요?”라고 적혀 있었다.')]},
     {title:'동네 탐방을 떠나기 직전 버스가 고장 났어요. 새 버스는 한 시간 뒤에 온대요.',o:[
       f2o('강당에서 동네 퀴즈를 하며 기다린다','예정대로 가는 나들이','걸어서 돌아볼 시간',{creative:2},'퀴즈에서 본 가게를 찾자 아이들이 손을 흔들었다.'),
       f2o('마을 해설사와 의논해 다음 주로 미룬다','온전히 쓸 탐방 시간','다음 주에 잡힌 활동',{detail:2},'다음 주에는 천천히 골목 끝까지 걸었다.')]}]};
 const oldVet=F2.teacher.v;
 const senior={title:'학교 밖 동료들과 한 가지 일을 오래 이어 가기로 했어요. 전근을 가도 함께할 수 있어요.',
   o:[f2o('섬마을 학교와 교류 활동을 꾸린다','먼 곳의 친구들과 만남','가까운 동료들과 보낼 시간',{creative:1,care:1},'섬마을 학교에서 전교생 열두 명이 함께 쓴 편지가 왔다.',{rt:'섬마을 아이들이 직접 만든 깃발을 보내왔어요.'}),
      f2o('새내기 선생님들과 고민 모임을 연다','후배가 자라는 보람','새로운 지역과 만날 기회',{lead:1,care:1},'매주 목요일 세 명의 선생님과 모였다.',{rt:'새내기였던 선생님들이 고맙다는 편지를 한 권으로 엮었어요.'})],
   b:[oldVet.b[0],{...oldVet.b[1],o:[f2o('선생님이 원하면 수업을 참관하고 함께 돌아본다','현장에서 찾은 실마리','각자의 준비 시간',{detail:1,care:1},'아이들이 질문할 틈을 어디에 넣을지 함께 찾아봤다.'),oldVet.b[1].o[1]]}]};
 let choosing=null;
 for(const [key,next] of [['m',middle],['v',senior]]){
   const old=F2.teacher[key];
   Object.defineProperty(F2.teacher,key,{enumerable:true,configurable:true,get(){
     const prev=S?.fork?.j?.teacher?.[key];
     return prev&&!prev.gSchool&&choosing!==key?old:next;
   }});
 }
 const forkPick=f2Pick;
 f2Pick=function(key,c,def){
   if(!teacher()||!['m','v'].includes(key))return forkPick.apply(this,arguments);
   // f2Pick은 기록을 만든 직후 자료를 다시 읽으므로 이때도 같은 버전을 가리켜야 한다.
   choosing=key;
   try{
     const result=forkPick.apply(this,arguments);
     f2S('teacher')[key].gSchool=true;
     return result;
   }finally{choosing=null}
 };
})();
