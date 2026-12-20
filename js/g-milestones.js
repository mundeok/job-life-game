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
function emblem(level,medal){
 const {box:r,path,at,svg,star,ink,paper,gold,red,teal}=window.gPixels;
 const shade='#d98635';
 const kind=medal?'medal':level===3?'cup':level?'rank':'letter';
 let art;
 if(medal){
   art=path('#3688d6','M-11 -14H-4L5 0H-2Z')+path(red,'M4 -14H11L2 0H-5Z')+
     path(shade,'M-9 1L-5 -3H5L9 1V10L5 14H-5L-9 10Z')+path(gold,'M-8 1L-4 -3H4L8 1V9L4 12H-4L-8 9Z')+r(-1,0,3,9,shade)+r(-3,2,3,2,shade)+r(-3,8,7,2,shade)+r(-5,-1,3,2,paper);
 }else if(level===3){
   art=path(gold,'M-14 -10H14V-3L10 1H-10L-14 -3Z')+r(-11,-8,22,5,ink)+
    path(shade,'M-9 -13H9V-3L2 4V8H7V11H-7V8H-2V4L-9 -3Z')+
    path(gold,'M-8 -12H6V-3L0 3L-8 -4Z')+r(-10,-14,20,3,gold)+r(-6,-10,2,6,paper)+r(-9,10,18,4,ink)+r(-5,11,10,2,gold);
 }else if(level){
   art=path(gold,'M-11 -12H11V4L0 14L-11 4Z')+path(ink,'M-9 -10H9V3L0 11L-9 3Z')+star(0,-6,paper)+
    path(teal,'M-7 2L0 -2L7 2V6L0 2L-7 6Z');
 }else{
   art=r(-11,-12,22,25,ink)+r(-10,-11,20,22,paper)+r(-7,-8,10,2,teal)+r(-7,-4,14,1,ink)+r(-7,0,10,1,ink)+r(-7,4,7,1,ink)+
    path(red,'M3 4H11V15L7 12L3 15Z')+r(2,2,10,9,shade)+r(3,2,8,7,gold)+r(5,4,4,3,paper);
 }
 const el=node('span','gm-emblem');
 el.dataset.badge=kind;el.setAttribute('aria-hidden','true');
 el.innerHTML=svg(at(22,16,art+star(-17,-4)+star(16,6,paper)),44,32);
 return el;
}
function award(id,level,medal=false){
 const j=wjob(id),i=positions.indexOf(id);
 const art=node('div','gm-award'+(level===3||medal?' gm-gold':''));
 const tile=node('div','gw-world gw-'+Math.floor(i/12));
 tile.style.backgroundPosition=(i%2?99:1)+'% '+(0.5+Math.floor(i%12/2)*19.8)+'%';
 art.append(tile,emblem(level,medal),node('span','gm-ribbon',medal?'금메달':level===3?'최고 단계 달성':level?'한 단계 성장':'새로운 출발'),node('strong','',j.icon+' '+j.name));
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
 ['취업','승진','최고 단계',...keys.map(k=>RARE_NAME[k]),'올림픽 금메달'].forEach((label,i)=>select.add(new Option(label,i)));
 const output=node('div','gm-output');
 const work=d.querySelector('.ga-tools select+select');
 function draw(){
   if(!wrap.open)return;
   const i=+select.value,job=work.value;
   if(i===keys.length+3){output.replaceChildren(award('athlete',0,true));return}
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
   const medal=m.icon==='🥇'&&m.title==='올림픽 금메달!'&&S.flags?.gold;
   const id=medal?'athlete':lv?S.wk.job:/합격!$/.test(m.title)?S.ya?.job:null;
   if(id&&positions.includes(id)){
     card.classList.add('gm-card');card.querySelector('.mic')?.replaceWith(award(id,lv,medal));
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
   if(lv){el.classList.add('gm-rise');const badge=node('span','gm-level','★'.repeat(lv));badge.prepend(emblem(lv));el.querySelector('.tp-ic')?.replaceWith(badge);}
 });
 const scene=$app.querySelector('.stage-work .gs-view');
 if(scene&&S.wk?.job&&S.wk.t===0&&!scene.querySelector('.gm-first'))scene.append(node('span','gm-first','첫 출근'));
}
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
