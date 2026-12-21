// node tests/role-audit.cjs [--details]
// 같은 직업의 일반 계획 5개를 직급별로 비교한다. 같은 문구가 곧 오류라는 뜻은 아니다.
// 축구의 전용 훈련, 일반 휴식과 기회 카드, 실제 도달률은 이 비교에서 제외한다.
'use strict';
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage();
  await p.goto('file://'+require('path').resolve(__dirname,'..','index.html'));
  const jobs=await p.evaluate(()=>{
    newGame({name:'하늘',gender:'여자',childDream:'teacher',cards:[]});
    OPT.fast=true;UI.wkManual=false;UI.screen='game';S.turn=23;S.life={health:75,happy:75,social:70};S.rep=newRep();
    return JOBS.map(j=>{
      const id=j.id,levels=WK_LEVELS[id]||WK_LEVELS.office;
      S.wk={job:id,t:19,ev:null,jobs:[id],years:{[id]:28},perf:50,done:[],hand:WK_CARDS.map(x=>x.id),evFriend:0,skill:0,since:26,lsSeen:true,projAsk:3};
      S.wp={[id]:{k:0,n:2,hist:[0],ev:[1,1]}};
      S.careerTale={id,first:0,end:1};S.phase='wkPlan';UI.wkPick=[];
      // 연차·일터는 고정하고 직급만 바꾼다. 실제 화면의 버튼에서 계획 문장을 읽는다.
      const rows=levels.map((name,level)=>{
        S.wk.level=level;
        if(!jpKey())return null;
        const plans=[];
        for(const options of [['p.0','p.2','p.4'],['p.1','p.3','r.0']]){
          S.wk.jpOpts=options;
          const box=document.createElement('div');box.innerHTML=PHASES.wkPlan();
          for(const code of options.filter(x=>x.startsWith('p.'))){
            const btn=box.querySelector('[data-a="jpPick"][data-v="jp:'+code+'"]');
            const title=jpCard(code).t;
            if(!btn?.textContent.includes(title))throw Error(id+' '+name+' '+code);
            plans[+code.slice(2)]=title;
          }
        }
        return {name,plans,retire:ldOf(id).scene};
      });
      return {id,name:j.name,rows,same:rows.some(x=>!x)?null:JSON.stringify(rows[0].plans)===JSON.stringify(rows.at(-1).plans)};
    });
  });
  if(process.argv.includes('--details'))console.log(JSON.stringify(jobs,null,2));
  console.log('직업',jobs.length,'첫 단계와 최고 단계 일반 계획이 모두 같은 직업',jobs.filter(x=>x.same).length,
    '다른 직업',jobs.filter(x=>x.same===false).map(x=>x.name).join(', '),'전용 계획',jobs.filter(x=>x.same===null).map(x=>x.name).join(', '));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
