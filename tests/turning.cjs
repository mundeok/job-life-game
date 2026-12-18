const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser = await chromium.launch();
 try{
  for(const [file,width] of [['index.html',1180],['artifact-page.html',360]]){
   const p=await browser.newPage({viewport:{width,height:820}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+require('path').resolve(__dirname,'..',file));
   for(const ev of ['fk:t','fk:tb','fk:g','fk:gb']){
    const actual=await p.evaluate(async ev=>{
     UI.screen='game';
     S={wallet:{cash:0},friends:[],phase:'wkEvent',wk:{ev,job:ev[3]==='t'?'teacher':'gamedev'},fork:{t:{kid:'하준',k:0,age:26},g:{k:1}}};
     const d=fkDef(ev.slice(3));
     const raw='<div id="play"><div class="event-card"><div class="back-tag">'+d.tag+'</div><h2>'+d.title+'</h2><div class="answer-list">'+d.choices.map((c,i)=>'<button class="choice" data-a="wkChoose" data-v="'+i+'">'+c.t+fkGLHtml(c.e.gl)+'</button>').join('')+'</div></div></div>';
     const before=JSON.stringify(S);
     $app.innerHTML=raw;
     await new Promise(requestAnimationFrame);
     const choices=[...document.querySelectorAll('.gt-option')];
     const toast=document.querySelector('#toast');
     toast.textContent='이전 선택 결과를 알려 드려요';toast.classList.add('show');
     return [document.querySelectorAll('.gt-banner').length,choices.map(b=>b.dataset.v).join(),JSON.stringify(S)===before,document.documentElement.scrollWidth<=innerWidth,innerWidth>600||toast.getBoundingClientRect().bottom<choices[0].getBoundingClientRect().top];
    },ev);
    assert.deepEqual(actual,[1,'0,1',true,true,true]);
   }
   const sports=await p.evaluate(async()=>{
    const results=[];
    for(const [phase,id] of [['event','dpFork'],['event','dpForkB'],['yaEvent','fk_b'],['wkEvent','fk:vb'],['proYa','proRookie'],['wkEvent','pro:back'],['wkEvent','regular']]){
     S.phase=phase;S.wk.ev=id;S.cur={id};S.ya={ev:id,proEv:id};S.pro={pend:{id:'proVet'}};
     $app.innerHTML='<div id="play"><div class="event-card"></div></div>';
     await new Promise(requestAnimationFrame);
     results.push(document.querySelector('.event-card').className.split(' ').pop());
    }
    return results;
   });
   assert.deepEqual(sports,['gt-field','gt-ball','gt-ball','gt-ball','gt-field','gt-field','event-card']);
   assert.deepEqual(errors,[]);await p.close();console.log('PASS',file);
  }
 }finally{await browser.close()}
})();
