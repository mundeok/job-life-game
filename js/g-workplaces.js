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
function update(){
 const scene=$app.querySelector('.stage-work .gs-view:not(.gw-show)');
 if(scene&&S?.wk?.job)paint(scene,S.wk.job);
 const hero=document.querySelector('.ga-dialog .ga-hero');
 if(hero&&!hero.querySelector('.gw-world')){
   hero.classList.remove('gw-show');
   if(hero.querySelector('.ga-shirt'))paint(hero,document.querySelector('.ga-dialog select+select')?.value||S?.wk?.job);
 }
}
new MutationObserver(update).observe(document.body,{childList:true,subtree:true});update();
})();
