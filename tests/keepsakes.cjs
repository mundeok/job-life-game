// node tests/keepsakes.cjs — 일터와 이름, 은퇴 기록을 두 진입 화면에서 점검한다.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch();
  try{
    for(const [file,width] of [['index.html',1180],['artifact-page.html',360]]){
      const page=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(pathToFileURL(path.join(__dirname,'..',file)).href);
      const total=await page.evaluate(async()=>{
        newGame({name:'하늘',gender:'여자',childDream:'vet',cards:[]});
        UI.screen='game';S.turn=23;
        const all=(sel,root=$app)=>[...root.querySelectorAll(sel)];
        let count=0,stage='';
        function check(ok){if(!ok)throw Error(S.wk.job+' / '+stage);}
        const actions=()=>all('#play button[data-a]:not([data-a=gPractice])').map(b=>b.dataset.a+':'+b.dataset.v).join();
        async function show(ev){
          stage=ev||'wpPick';
          S.phase=ev?'wkEvent':'wkPlan';
          S.wk.ev=ev;
          UI.woSug=null;
          renderGame();
          const saved=JSON.stringify(S),keys=actions();
          await Promise.resolve();
          const play=document.getElementById('play');
          check(keys===actions()&&JSON.stringify(S)===saved);
          check(play.scrollWidth<=play.clientWidth+1);
          count++;
        }
        for(const {id} of JOBS){
          S.wk={job:id,t:3,jobs:[id],level:0,done:[],years:{[id]:6},perf:0,evFriend:0};
          S.wp={};S.works={};S.forkHist=[];
          await show('');
          // 경력 조건이 붙은 일터는 첫 취업 때 고를 수 없다. 실제로 열려야 하는 일터 번호까지 확인한다.
          const first=WP[id].flatMap((p,k)=>p.later||p.need?[]:[String(k)]);
          check(all('.gk-place .gw-world').length===1&&first.length>0);
          check(all('[data-a=wpPick]').map(b=>b.dataset.v).join()===first.join());
          check(getComputedStyle($app.querySelector('.gk-copy h2')).color==='rgb(255, 255, 255)');
          S.wp[id]={k:0,n:4,hist:[0],ev:[0,0]};
          await show('wpm');
          check(all('.gk-place [data-v=stay]').length===1);
          if(WP[id].some(p=>p.later)){
            await show('wpb');
            check(all('.gk-place [data-v=stayBig]').length===1);
          }
          await show('wo');
          const input=document.getElementById('woName'),saved=JSON.stringify(S);
          input.value='별빛<우편함>';
          input.dispatchEvent(new Event('input',{bubbles:true}));
          check($app.querySelector('.gk-name').textContent==='별빛우편함'&&input.value==='별빛<우편함>');
          check(JSON.stringify(S)===saved&&all('.gk-confirm')[0]?.dataset.v==='3');
          S.works[id]={list:[{n:'봄빛과 바람',age:31}],rec:{n:3218},lastT:1};
          if(WO[id].next){
            await show('wo');
            check(all('.gk-naming .back-tag:not([hidden])').length===1);
          }
          stage='album';
          S.forkHist=[{job:id,kind:'fork',age:29,t:'선택 <그대로>'},{job:id,kind:'gone',age:33,t:'다른 장면'}];
          for(const where of ['rt','end']){
            $app.innerHTML=legacyAlbum(where);
            const before=JSON.stringify(S),line=woRecLine(id);
            await Promise.resolve();
            const row=$app.querySelector('.gk-record');
            check(row&&row.querySelector('.gg-art')&&row.textContent.includes('봄빛과 바람'));
            check(row.querySelector('.gk-total')?.textContent===line.slice(line.lastIndexOf('」 · ')+4));
            const paths=row.querySelector('details');
            paths.open=true;
            check(paths.textContent.includes('선택 <그대로>')&&!paths.textContent.includes('다른 장면'));
            check(row.scrollWidth<=row.clientWidth+1&&JSON.stringify(S)===before);
            count++;
          }
        }
        S.wk.jobs=['gamer','teacher'];S.wk.years={gamer:4,teacher:14};
        S.works={teacher:{list:[{n:'햇살반',age:34}],rec:{classes:14,students:338}}};
        delete S.forkHist;
        $app.innerHTML=legacyAlbum('rt');
        await Promise.resolve();
        check(all('.gk-record').length===2&&all('.gk-paths').length===0&&$app.textContent.includes('4년'));
        return count;
      });
      // 추천과 직접 입력이 원래 wkChoose의 서로 다른 번호로 전달되는지 실제로 클릭한다.
      for(const custom of [false,true]){
        await page.evaluate(()=>{
          newGame({name:'하늘',gender:'여자',childDream:'webtoon',cards:[]});
          UI.screen='game';UI.woSug=null;S.turn=23;S.rep=newRep();S.phase='wkEvent';
          S.wk={job:'webtoon',t:3,ev:'wo',jobs:['webtoon'],level:0,done:[],years:{webtoon:3},perf:0,evFriend:0};
          S.wp={webtoon:{k:0,hist:[0],n:3,ev:[0,0]}};
          renderGame();
        });
        const name=custom?'별빛 우편함':await page.evaluate(()=>UI.woSug[0]);
        if(custom)await page.locator('#woName').fill(name);
        await page.locator(custom?'.gk-confirm':'[data-a=wkChoose][data-v="0"]').click({timeout:3500});
        assert.equal(await page.evaluate(()=>S.works.webtoon.list[0].n),name);
      }
      assert.deepEqual(errors,[]);
      console.log('PASS',file,total);
      await page.close();
    }
  }finally{await browser.close();}
})();
