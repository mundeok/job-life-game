'use strict';
(()=>{
const keys=['viral','scout','abroad','invent','famous','genius'];
const positions=('doctor nurse pharmacist vet pettrainer zookeeper teacher librarian counselor socialworker smartfarm climate '+
'athlete coach gymceo peteacher front gamer escoach caster commentator gamedev ai robot '+
'police firefighter soldier civil politician lawyer profiler biologist weather drone pilot attendant '+
'creator webtoon novelist animator musician voice announcer reporter idol actor magician designer '+
'chef baker hairdresser makeup store architect office ceo travel astronaut').split(' ');
const node=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el};
function rare(k){
 const i=keys.indexOf(k),art=node('div','gm-rare');
 art.style.backgroundPosition=(i%2?99.4:0.6)+'% '+[0.7,50,99.3][Math.floor(i/2)]+'%';
 art.setAttribute('aria-hidden','true');return art;
}
function award(id,level){
 const j=wjob(id),i=positions.indexOf(id);
 const art=node('div','gm-award'+(level===3?' gm-gold':''));
 const tile=node('div','gw-world gw-'+Math.floor(i/12));
 tile.style.backgroundPosition=(i%2?99:1)+'% '+(0.5+Math.floor(i%12/2)*19.8)+'%';
 art.append(tile,node('span','gm-ribbon',level===3?'최고 단계 달성':level?'한 단계 성장':'새로운 출발'),node('strong','',j.icon+' '+j.name));
 if(level)art.append(node('span','gm-stars','★'.repeat(level)+'☆'.repeat(3-level)));
 return art;
}
function promotion(t){
 const w=S?.wk;
 return w?.level>0&&w.job&&t===wkGrowMsg(w.job,w.level)?w.level:0;
}
function preview(d){
 const wrap=node('details','gm-demo'),summary=node('summary','','특별 연출 미리보기');
 const select=node('select','');select.setAttribute('aria-label','특별 장면');
 ['취업','승진','최고 단계',...keys.map(k=>RARE_NAME[k])].forEach((label,i)=>select.add(new Option(label,i)));
 const output=node('div','gm-output');
 const work=d.querySelector('.ga-tools select+select');
 function draw(){
   if(!wrap.open)return;
   const i=+select.value,job=work.value;
   output.replaceChildren(i<3?award(job,[0,1,3][i]):rare(keys[i-3]));
   if(i>2)output.append(node('small','',rareTag(keys[i-3])));
 }
 wrap.append(summary,select,output);d.querySelector('.ga-tools').after(wrap);
 wrap.ontoggle=draw;select.onchange=draw;work.addEventListener('change',draw);
}
function scan(){
 const d=document.querySelector('.ga-dialog');
 if(d?.querySelector('.ga-tools')&&!d.querySelector('.gm-demo'))preview(d);
 if(!S||UI.screen!=='game')return;
 const m=S.moments?.[0],card=$app.querySelector('.moment-card:not(.gm-done)');
 if(m&&card){
   card.classList.add('gm-done');
   const lv=promotion(m.title);
   const id=lv?S.wk.job:/합격!$/.test(m.title)?S.ya?.job:null;
   if(id&&positions.includes(id)){
     card.classList.add('gm-card');card.querySelector('.mic')?.replaceWith(award(id,lv));
   }
 }
 const event=$app.querySelector('#play .event-card:not(.gm-illustrated)');
 if(event){
   const key=S.phase==='wkEvent'&&S.wk?.ev?.startsWith?.('rare:')?S.wk.ev.slice(5):
    S.phase==='event'&&S.cur?.kind==='event'?EVENTS.find(e=>e.id===S.cur.id)?.rare:null;
   if(keys.includes(key)){
    event.classList.add('gm-illustrated');
    const ic=event.querySelector('.ic');if(ic)ic.replaceWith(rare(key));else event.prepend(rare(key));
   }
 }
 document.querySelectorAll('.fp-toast:not(.gm-seen)').forEach(el=>{
   el.classList.add('gm-seen');
   const lv=promotion(el.querySelector('b')?.textContent);
   if(lv){el.classList.add('gm-rise');el.querySelector('.tp-ic')?.replaceWith(node('span','gm-level','★'.repeat(lv)));}
 });
 const scene=$app.querySelector('.stage-work .gs-view');
 if(scene&&S.wk?.job&&S.wk.t===0&&!scene.querySelector('.gm-first'))scene.append(node('span','gm-first','첫 출근'));
}
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
