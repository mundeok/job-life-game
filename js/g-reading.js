'use strict';
(()=>{
 const old=feedPanel;
 let expanded=false;
 feedPanel=function(){
   const raw=old.apply(this,arguments);
   if(!S||typeof lifeProgress!=='function')return raw;
   const p=lifeProgress(),stage=p?.parts.find(t=>t.now);
   const progress=stage?`<div class="gr-progress"><span>${stage.name} · ${Math.min(stage.done+1,stage.turns)}/${stage.turns}</span><progress aria-label="전체 인생 진행률" max="${p.total}" value="${p.done}"></progress><span>전체 ${p.pct}%</span></div>`:'';
   const t=document.createElement('template');t.innerHTML=raw;
   const feed=t.content.querySelector('#feed');
   if(!feed)return progress+raw;
   const entries=[...feed.querySelectorAll(':scope > .entry')];
   if(entries.length<2)return progress+raw;
   const current=entries.pop();
   const show=expanded||!fpOn();
   feed.classList.add('gr-history');
   feed.innerHTML='<details '+(show?'open':'')+'><summary>지난 기록 '+entries.length+'개</summary><div class="gr-scroll"></div></details>';
   feed.querySelector('.gr-scroll').append(...entries.reverse());
   feed.prepend(current);
   return progress+t.innerHTML;
 };
 document.addEventListener('toggle',e=>{
   if(e.target.matches?.('#feed.gr-history>details')&&e.target.isConnected&&fpOn())expanded=e.target.open;
 },true);
})();

// 새 판에서 원하는 경우에만 돈 관리 체험을 두 번 넣는다. 선택은 해당 판에만 저장한다.
(()=>{
 const setup=renderSetup;
 renderSetup=function(){
   const r=setup.apply(this,arguments),st=UI.setup;
   const row=st?.step===0 && $app.querySelector('[data-a=setupNext]')?.closest('.row');
   if(!row || $app.querySelector('#g-money-scenes'))return r;
   const label=document.createElement('label');
   label.className='gr-money';
   label.innerHTML='<input type="checkbox" id="g-money-scenes"><span>돈 관리 체험도 할래요 <small>(선택)</small><br><span>문구점 심부름과 한 달 용돈 계획</span></span>';
   const input=label.querySelector('input');
   input.checked=!!st.gMoneyScenes;
   input.addEventListener('change',()=>{st.gMoneyScenes=input.checked;});
   row.before(label);
   return r;
 };
 // 초기 선택을 저장하기 전에 적용한다. 보너스를 안 골라도 호출되는 지점이다.
 const bonus=applyBonus;
 applyBonus=function(st){
   const r=bonus.apply(this,arguments);
   if(st?.gMoneyScenes)S.flags.gMoneyScenes=true;
   return r;
 };

 // 첫 안내는 그대로 둔다. 그 뒤부터 활동 목록은 펼쳐 보고 바꾸기는 바로 누른다.
 const bar=hdBar;
 hdBar=function(){
   const html=bar.apply(this,arguments);
   if(!html)return html;
   const h=S.hold,auto=h.tag===fpTurnTag();
   if(fpFirst('gHold-'+h.kind,1))return html;
   const label=auto?'이어 한 활동':'이어 할 활동';
   const remaining=h.left>0?h.left+'회 남음':'다음엔 직접 선택';
   const list=h.names.map(esc).join(' · ');
   return '<div class="hold-bar gr-hold" role="status"><details><summary>🔁 '+label+' · '+remaining+'</summary>'+
     '<div>'+list+'</div></details><button class="btn ghost small" data-a="holdStop" aria-label="다음부터 직접 고르기">바꾸기</button></div>';
 };
 const plan=PHASES.wkPlan;
 PHASES.wkPlan=function(){
   let html=plan.apply(this,arguments);
   if(!fpOn())return html;
   if(html.includes('data-a="lsOpen"')){
     html=html.replace('<span class="muted" style="font-size:14px">한 번 정하면 해마다 저절로 해요</span>','');
   }
   // jpPick·spPick은 빠른 진행에서 한 번 누르면 바로 진행된다. 수동 카드 선택의 확인 버튼은 유지한다.
   if(!/data-a="(?:jpPick|spPick)"/.test(html))return html;
   const years=wkYrs();
   return html.replace(/올해 계획을 하나 골라요\. 누르면 바로 한 해가 지나가요\./,'하나를 누르면 '+years+'년이 지나요.')
     .replace('누르면 바로 한 해가 지나가요.', '누르면 바로 '+years+'년이 지나가요.')
     .replace(/<div class="row"[^>]*>\s*<button [^>]*data-a="wkPlanGo" disabled>올해 계획을 하나 골라요<\/button><\/div>/,'')
     .replace('✋ 카드로 직접 고르기','카드로 고르기');
 };
})();
