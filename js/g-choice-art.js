'use strict';
(()=>{
 const {box:r,path,at,repeat:many,svg,star,person,ink,paper,gold,red,teal}=window.gPixels;
 // Offline fallback art. Columns are consecutive pairs of options in fork order. A scene is a
 // workplace (or landscape) plus the action taking place in front of it.
 const pairs={
 teacher:'teacher.duo teacher.draw teacher.class teacher.group coast.school teacher.mentor',
 gamedev:'gamedev.quest gamedev.check ceo.crew gamedev.indie teacher.lecture gamedev.party',
 gamer:'escoach.train gamer.match escoach.coach commentator.cast',
 soccer:'athlete.attack athlete.guard coach.train athlete.match coach.mentor athlete.attack',
 baseball:'diamond.throw diamond.catch diamond.train diamond.match diamond.coach diamond.throw',
 doctor:'doctor.emergency nurse.child biologist.science coast.clinic coast.visit biologist.flask',
 idol:'idol.band musician.notes idol.group actor.solo musician.mentor idol.sing',
 chef:'chef.sauce chef.cook village.food chef.crew chef.box chef.sauce',
 profiler:'police.search profiler.lab profiler.file teacher.mentor profiler.search ai.file',
 firefighter:'firefighter.fire firefighter.rescue firefighter.crew teacher.child forest.fire city.ladder',
 webtoon:'night.castle village.draw webtoon.draw webtoon.crew civil.gallery webtoon.mentor',
 ceo:'ceo.chart store.talk office.case ceo.crew office.crew robot.bot',
 creator:'creator.phone creator.film ceo.camera creator.solo creator.slate creator.group',
 police:'police.solo city.signal profiler.search teacher.child police.tv city.walk',
 vet:'vet.cat forest.cow forest.bird vet.crew village.cat night.cat',
 nurse:'doctor.emergency nurse.child nurse.crew coast.clinic village.visit nurse.schedule',
 baker:'robot.bread village.bread store.bread baker.mentor baker.child store.bread',
 actor:'idol.solo actor.film actor.solo idol.class actor.camera idol.sing',
 designer:'designer.crew designer.draw village.dress designer.recycle idol.dress teacher.book',
 biologist:'biologist.science forest.search biologist.crew civil.gallery biologist.book forest.class',
 pilot:'city.plane coast.plane pilot.mentor pilot.plane pilot.pilot village.plane',
 attendant:'travel.plane attendant.talk attendant.crew teacher.mentor coast.plane attendant.case',
 musician:'musician.notes musician.album actor.notes musician.mentor musician.solo musician.band',
 animator:'actor.film animator.tv animator.camera animator.mentor animator.draw animator.crew',
 novelist:'night.story novelist.book actor.book novelist.draw novelist.book novelist.mentor',
 pharmacist:'doctor.pills village.pills biologist.flask pharmacist.pills village.pills coast.med',
 lawyer:'ceo.crew office.talk lawyer.solo civil.talk lawyer.book civil.talk',
 announcer:'announcer.cast idol.host gamer.cast announcer.child announcer.live creator.camera',
 makeup:'makeup.solo makeup.wedding makeup.mentor idol.crew actor.slate counselor.child',
 hairdresser:'hairdresser.crew hairdresser.talk hairdresser.solo teacher.mentor village.visit idol.crew',
 pettrainer:'pettrainer.dog village.dog pettrainer.class pettrainer.heart village.dog pettrainer.dog',
 zookeeper:'zookeeper.big zookeeper.baby zookeeper.class forest.bird zookeeper.heart zookeeper.book',
 voice:'animator.host forest.host voice.crew voice.book voice.host ai.talk',
 architect:'architect.crew village.house architect.draw village.school village.house city.hall',
 robot:'robot.arm robot.care ceo.bot coast.bot architect.draw robot.bot',
 ai:'doctor.chip teacher.chip ceo.chip ai.check ai.book teacher.talk',
 astronaut:'astronaut.flask space.moon astronaut.mentor space.mars space.rocket ai.crew',
 reporter:'city.camera reporter.file reporter.crew reporter.child reporter.draw reporter.book',
 counselor:'teacher.talk counselor.talk teacher.lecture counselor.crew announcer.host counselor.talk',
 weather:'weather.forecast coast.forecast announcer.forecast climate.lab weather.cast coast.forecast',
 magician:'magician.solo village.magic teacher.magic idol.magic magician.magic announcer.magic',
 drone:'forest.searchDrone village.parcel ceo.drone teacher.drone city.drone forest.drone',
 librarian:'librarian.crew village.bus librarian.solo librarian.file librarian.book village.book',
 civil:'civil.talk ceo.file city.rescue village.play civil.talk civil.book',
 smartfarm:'smartfarm.berry smartfarm.box forest.crew smartfarm.mentor forest.berry smartfarm.sprout',
 socialworker:'village.visit teacher.class socialworker.crew socialworker.talk ai.phone village.visit',
 travel:'village.group coast.clean travel.crew travel.group travel.plane village.walk',
 politician:'civil.talk politician.file politician.host village.talk robot.crew forest.class',
 soldier:'forest.rescue soldier.signal soldier.crew travel.heart soldier.mentor village.class',
 climate:'climate.forecast teacher.class civil.file city.forest climate.book forest.group',
 store:'village.shop store.crew office.chart store.solo store.pass store.class'
 };
 const byId=new Map();
 for(const [job,row] of Object.entries(pairs)){
   const keys=row.split(' ');
   const stages=job==='gamer'?['rookie','vet']:
     ['soccer','baseball'].includes(job)?['youth','rookie','vet']:['early','mid','vet'];
   stages.forEach((stage,i)=>byId.set('fork.'+job+'.'+stage,{row:i,keys:keys.slice(2*i,2*i+2)}));
 }
 const drone=[['city.med','village.parcel'],['forest.searchDrone','smartfarm.map'],['night.searchDrone','night.show']];
 const blues='#519ed3',grass='#4b9870',pink='#fa86a6',brown='#7c4233',cream='#ffdb9f';
 const house=(roof=red)=>r(-14,-19,28,19,paper)+r(-16,-20,32,4,brown)+path(roof,'M-18 -19L-10 -27H10L18 -19Z')+
   r(-13,-16,26,2,'#ce996b')+r(-3,-11,6,11,brown)+r(-1,-9,3,4,blues)+many(2,i=>r(-11+17*i,-12,5,6,ink)+r(-10+17*i,-11,3,4,'#75c7dc'));
 const tree=()=>r(-1,-10,3,10,brown)+path('#266556','M-7 -5L-4 -11H-6L-2 -17H-4L0 -24L5 -16H3L7 -10H5L8 -5Z')+path('#77b956','M-6 -7L-2 -12H-4L0 -20V-7Z');
 function landscape(bg){
   const dark=bg==='night'||bg==='space';
   let out=r(-100,0,320,48,dark?'#282551':'#73c5ee')+r(-100,15,320,15,dark?'#523373':'#b5e8ed')+r(-100,26,320,24,dark?'#885283':'#ffdda9');
   out+=dark?many(35,i=>r(i*31%155-15,i*17%23,1,1,paper)):many(5,i=>at(38*i-21,4+i*7%10,path(paper,'M0 6H4V3H8V1H13V4H18V6H22V8H0Z')));
   if(bg==='space')return r(-100,0,320,48,'#201e4c')+many(55,i=>r(i*43%161-22,i*17%48,1,1,paper))+star(37,8)+star(93,27);
   if(bg==='diamond')return out+r(-60,17,240,32,grass)+path('#d19053','M-4 35L60 19L124 35L60 56Z')+path('#85bd61','M24 35L60 25L96 35L60 48Z')+r(58,24,4,2,paper)+r(95,34,5,2,paper)+r(20,34,5,2,paper);
   if(bg==='city'||dark)out+=many(16,i=>{
    const y=14+(i*7%12);
    return r(i*11-25,y,10,32,dark?'#242550':'#717194')+r(i*11-25,y,2,32,dark?'#343477':'#a493a7')+
      many(4,j=>r(i*11-21,y+3+j*4,4,2,dark?gold:paper));
   });
   else out+=path('#6089a2','M-25 34L5 14L23 25L37 15L65 30L91 12L123 31L142 15V40H-25Z')+path(grass,'M-25 28L17 22L68 35L100 21L153 28V43H-25Z');
   if(bg==='coast'){
    out+=r(-100,29,320,19,'#2878b4')+r(-100,30,320,7,'#35c5cc')+many(23,i=>r(i*37%163-17,31+i*13%16,4+i%6,1,i%3?'#87f4e5':paper))+
      path('#3f6e59','M13 43L30 31H86L108 42L85 45H17Z')+r(21,36,73,6,'#8fba55')+at(37,36,tree(),.77)+at(84,36,tree(),.86);
   }else{
    out+=r(-100,34,320,14,dark?'#342655':bg==='city'?'#626680':'#87c455')+r(-100,42,320,6,dark?'#563f78':bg==='city'?'#484964':'#e5c683');
    if(bg==='forest'||bg==='village')out+=many(10,i=>at(i*16-9,38+(i%3),tree(),.8+i%3*.19));
    if(bg==='village')out+=at(20,40,house(),.76)+at(102,40,house('#528eb5'),.78);
   }
   return out;
 }
 // Props have a common baseline in the foreground. All ink and light are decorative.
 const pane=(x,y,w,h,c)=>r(x,y,w,h,ink)+r(x+1,y+1,w-2,h-2,c);
 const note=path(gold,'M-3 2H0V-6L8 -8V2H4V0H6V-5L2 -4V5H-3Z');
 const board=pane(-18,-26,36,22,'#384f5b')+r(-2,-4,4,3,'#566074')+r(-7,-2,14,2,ink);
 const heart=path('#f25971','M-8 -13H-2V-11H2V-13H8V-11H10V-6L0 3L-10 -6V-11H-8Z')+r(-6,-11,4,2,'#ffbcbd');
 const book=pane(-16,-21,32,21,'#a94d42')+r(-14,-23,28,20,paper)+r(-1,-23,2,21,'#cda980')+many(4,i=>r(-12,-20+i*4,9,1,'#906d54')+r(3,-20+i*4,8,1,'#906d54'));
 const paperSheet=pane(-11,-27,22,27,paper)+r(-8,-24,11,3,'#dc6059')+many(4,i=>r(-8,-18+i*4,i===3?8:16,1,'#756477'));
 const cross=r(-10,-18,20,16,paper)+r(-3,-24,6,6,ink)+r(-3,-17,6,14,red)+r(-7,-13,14,6,red);
 const box=pane(-11,-15,22,15,'#da823b')+r(-10,-14,20,4,gold)+r(-2,-14,4,8,paper)+r(3,-5,5,2,paper);
 const pencil=path(gold,'M-8 0L9 -19L14 -14L-4 2L-11 4Z')+r(9,-19,5,5,red)+r(-11,1,3,3,ink);
 const craft=path(paper,'M-21 -8H-10L4 -21H10L3 -8H14L20 -15H23L21 -6L24 -2H-22L-26 -4Z')+r(-21,-6,41,2,blues)+path('#becddf','M-7 -4H2L10 5H5Z');
 const propeller=pane(-5,-11,10,5,ink)+r(-9,-13,18,2,paper);
 const copter=at(-15,-3,propeller)+at(15,-3,propeller)+pane(-16,-10,32,4,'#8494ab')+pane(-8,-12,16,10,paper)+pane(-4,-7,8,6,'#42d4ff')+r(-17,-8,3,2,red)+r(14,-8,3,2,red);
 const flame=path('#ff894a','M-7 -1L-11 -8L-6 -19L-4 -13L2 -25L9 -12L11 -6L6 -1Z')+path('#ffe662','M-5 -1L-6 -8L-2 -7L0 -14L5 -6L3 -1Z');
 const bookStand=at(0,-1,book)+at(4,-8,pencil,.83);
 const game=board+path(teal,'M-12 -8V-11H-3V-15H5V-20H15V-8Z')+r(-6,-19,5,5,gold)+r(-5,-18,1,2,ink)+star(10,-21);
 const bench=r(-37,-3,74,5,brown)+r(-37,-4,74,2,cream)+r(-33,0,3,5,ink)+r(30,0,3,5,ink);
 const car=pane(-18,-16,36,15,gold)+many(4,i=>pane(i*8-16,-14,7,7,'#a9dcf1'))+many(2,i=>r(i*22-14,-5,6,6,ink)+r(i*22-12,-3,2,2,paper));
 const camera=pane(-12,-17,24,15,'#465270')+r(-9,-20,7,4,ink)+pane(-5,-15,10,10,'#56a4c7')+r(-3,-13,6,6,ink)+r(-2,-12,2,2,paper)+r(7,-15,3,3,red);
 const leaf=path('#50ca7b','M-1 0V-12L-9 -13L-12 -22H-4L0 -16L4 -25H13L11 -16L2 -13V0Z')+r(-8,-7,16,7,'#a05835')+r(-9,-9,18,3,'#d67544');
 const badge=pane(-11,-22,22,22,paper)+path('#357853','M-8 -11L-5 -14L-2 -10L5 -18L8 -15L-2 -4Z');
 const record=pane(-12,-23,24,23,'#5f549a')+r(-10,-21,20,5,pink)+r(-8,-18,16,13,ink)+r(-6,-20,12,17,ink)+r(-3,-14,6,6,gold);
 const creature=(ear,fur)=>path(ink,'M-13 -8V-17L-9 -21L-4 -18H5L9 -21L13 -17V-7L8 -2H-8Z')+r(-11,-16,22,10,fur)+r(-8,-18,16,14,fur)+
   r(-6,-13,3,3,ink)+r(4,-13,3,3,ink)+r(-2,-9,4,2,ink)+ear;
 const dog=creature(r(-13,-18,5,11,brown)+r(8,-18,5,11,brown),cream);
 const cat=creature(path('#f59c4d','M-11 -16V-24L-3 -17ZM11 -16V-24L3 -17Z'),'#fbb35d');
 const bot=pane(-11,-22,22,14,'#e4e6fb')+pane(-8,-19,16,8,ink)+r(-5,-17,2,4,teal)+r(3,-17,2,4,teal)+pane(-7,-8,14,8,teal)+r(-1,-27,2,6,ink)+r(-2,-28,4,3,red);
 const shop=at(0,0,house(),1.2)+many(7,i=>r(-17+5*i,-18,5,7,i%2?paper:red)+r(-16+5*i,-11,3,1,i%2?paper:red));
 const net=path(paper,'M-8 0V-21H9V0H7V-19H-6V0Z')+many(4,i=>r(-5+i*3,-18,1,18,'#ffffff75'));
 const ball='<circle cy="-3" r="3" stroke="#26334c" fill="#fff"/>'+r(-1,-4,2,2,ink);
 function scene(key,id){
   const [bg,act]=key.split('.');
   const outside=['coast','village','city','forest','space','night','diamond'].includes(bg);
   let art=outside?landscape(bg):'';
   const h=window.gPixels.seed(id.split('.')[1]);
   const hero=(x,pose='',left=false,k=1,y=43)=>at(x,y,person(h,undefined,pose),k,left);
   const helper=(x,pose='',left=true,k=.88,y=43)=>at(x,y,person(h+47,undefined,pose),k,left);
   const children=(n,x=46)=>many(n,i=>at(x+i*14,45,person(h+i*17+16,undefined,i%2?'book':'wave'),.64,true));
   const desk=()=>at(60,40,bench);
   const duo=hero(42,'point')+helper(76,'book');
   const talk=hero(42,'point')+helper(74);
   const host=hero(64,'host',true,1.15);
   const meal=at(64,40,pane(-12,-7,25,7,'#435168')+r(10,-7,12,3,ink)+many(5,i=>r(-9+4*i,-10-i%3*2,4,3,[gold,red,teal][i%3])));
   const draw=(body,x=68,y=40,k=1)=>at(x,y,body,k);
   const crew=hero(32,'book')+helper(89)+at(59,42,person(h+42,blues,'wave'),1.16)+desk();
   const goal=act==='attack'?92:31;
   const props={
    book,draw:bookStand,case:box,pills:cross,emergency:cross,lab:paperSheet,album:record,calendar:paperSheet,
    file:paperSheet,schedule:paperSheet,phone:pane(-8,-26,16,26,ink)+r(-6,-23,12,18,'#95e3fd')+r(-2,-4,4,2,paper)+path(red,'M-3 -18L4 -14L-3 -10Z'),
    slate:camera,film:camera,camera,tv:game,quest:game,check:board+at(0,-6,badge,.8),
    bot,care:bot+at(8,-20,heart,.5),chip:bot,
    flask:path(ink,'M-5 -25H5V-14L13 -2V0H-13V-2L-5 -14Z')+path(paper,'M-3 -23H3V-13L10 -2H-10L-3 -13Z')+path(teal,'M-6 -8H6L9 -3H-9Z')+r(-1,-12,2,2,blues),
    magic:r(-11,-14,22,14,ink)+r(-15,-14,30,4,ink)+r(-11,-9,22,4,red)+star(0,-23)+star(-9,-19,pink),
    wedding:path(paper,'M-4 -27H4L6 -22L4 -16L13 0H-13L-4 -16L-6 -22Z')+r(-5,-17,10,3,pink),
    dress:path('#ee6e8d','M-5 -24L-11 -19L-6 -16L-4 -12L-11 0H11L4 -12L6 -16L11 -19L5 -24Z')+r(-5,-15,10,3,gold),
    recycle:leaf,sprout:leaf,berry:at(0,-6,heart,1.25)+r(-8,-23,16,5,'#5bad50')+r(-7,-15,2,2,gold)+r(3,-11,2,2,gold),
    box:box+at(0,-12,leaf,.7),clean:box+at(0,-12,leaf,.7),
    bread:pane(-15,-12,30,11,'#ed8e39')+r(-12,-16,24,8,'#f5b952')+many(3,i=>r(i*8-9,-15,3,6,cream)),
    gallery:game,chart:board+many(4,i=>r(i*7-13,-10-i*4,5,4+i*4,teal)),
    rescue:pane(-11,-21,22,20,red)+pane(-6,-16,12,10,paper)+r(-11,-13,5,4,paper)+r(6,-13,5,4,paper),
    cow:creature(r(-10,-22,3,6,gold)+r(7,-22,3,6,gold)+r(-4,-9,8,5,pink),paper),
    bird:at(0,-14,path('#ffce58','M0 0L-16 -9L-9 1L-1 5L8 1L17 -10Z')+r(-2,-5,5,9,paper)),
    cat,dog,baby:at(0,0,cat,.7),big:creature(r(-18,-18,9,14,'#8990a5')+r(9,-18,9,14,'#8990a5')+r(-2,-9,5,11,'#8990a5'),'#bdc0d0'),
    search:'<circle cx="-2" cy="-16" r="9" fill="#a9e5f7" stroke="#293858" stroke-width="3"/>'+path(ink,'M4 -12L13 -3L10 0L1 -9Z')+r(-7,-20,5,2,paper),
    arm:path(ink,'M-12 0V-5H-8V-16L2 -25L14 -16L10 -12L2 -18L-3 -13V-5H3V0Z')+r(-10,-16,9,8,gold)+r(-1,-26,8,8,red),
    signal:pane(-5,-27,10,22,ink)+r(-1,-5,2,5,ink)+[red,gold,teal].map((c,i)=>r(-2,-25+i*7,4,4,c)).join(''),
    rocket:path(paper,'M0 -31L6 -22V-5H-6V-22Z')+r(-3,-21,6,6,blues)+r(-3,-5,6,6,gold)+r(-9,-11,3,9,red)+r(6,-11,3,9,red)
   };
   const plus=(body)=>{art+=body};
   switch(act){
    case 'school':plus(draw(house(),60,37,1.06)+draw(r(-1,-9,2,11,ink)+r(1,-9,8,5,gold),60,10)+at(0,-4,children(2,37)));break;
    case 'group':plus(hero(34,'wave')+children(5,45));break;
    case 'class':plus(hero(39,'book')+children(3,58));break;
    case 'lecture':plus(hero(45,'point')+many(4,i=>at(40+i*14,56,person(h+i),.68)));break;
    case 'duo':plus(children(2,48)+at(79,34,person(h+83,blues,'host'),.68));break;
    case 'child':plus(hero(45,'book')+children(1,76)+draw(heart,72,19,.66));break;
    case 'talk':case 'train':case 'mentor':case 'visit':plus(duo);break;
    case 'pass':plus(talk+draw(box,61,31,.65));break;
    case 'crew':case 'band':case 'party':plus(crew);if(act==='party')plus(draw(game,58,47,.73));break;
    case 'indie':plus(hero(37,'headset')+helper(85)+desk()+draw(game,62,39,.68));break;
    case 'coach':
     if(bg==='diamond')plus(hero(39,'point')+helper(83,'cap')+draw(ball,67,37));
     else plus(hero(33,'point')+helper(86,'headset')+desk()+draw(game,61,39,.68));
     break;
    case 'match':plus(hero(60,bg==='gamer'?'headset':'cap',false,1.14)+star(43,15)+star(78,8));if(bg==='gamer')plus(desk()+draw(game,58,47,.51));break;
    case 'cast':case 'live':plus(hero(63,'headset',true,1.13)+desk()+draw(r(0,-11,2,11,ink)+pane(-3,-20,8,12,'#818eb3')+r(-4,-2,10,2,ink),50,39)+draw(r(0,-13,21,13,ink)+many(4,i=>r(2+5*i,-3-i%3*3,2,2+i%3*3,teal)),75,38));break;
    case 'solo':case 'walk':case 'pilot':plus(hero(57,act==='pilot'||bg==='police'?'cap':'wave',false,1.14));break;
    case 'heart':plus(talk+draw(heart,60,18,.72));break;
    case 'sing':case 'host':case 'notes':plus(host+draw(note,39,21)+draw(note,83,15,.7));break;
    case 'cook':case 'sauce':plus(hero(44,'cook')+desk()+meal);if(act==='cook')plus(helper(86,'wave',true,.79));break;
    case 'shop':case 'house':case 'hall':case 'food':plus(draw(act==='house'?house():shop,65,40)+hero(40,act==='food'?'cook':'wave',false,.78));break;
    case 'clinic':plus(draw(house(),62,37)+draw(cross,62,24,.48)+hero(40,'book',false,.77));break;
    case 'forest':plus(draw(tree(),45,42,1.5)+draw(tree(),83,40,1.18)+hero(63,'wave'));break;
    case 'bus':plus(draw(car,60,38,1.4)+draw(book,60,28,.55));break;
    case 'play':plus(draw(path(red,'M-16 0L6 -23H12L-8 0Z')+r(7,-22,3,22,ink),51)+children(1,79));break;
    case 'fire':plus(hero(40,'cap')+draw(flame,74,41,1.2));break;
    case 'ladder':plus(draw(car,60,42)+draw(path(paper,'M-8 -14L12 -38H17L-3 -14Z'),60,42));break;
    case 'attack':case 'guard':plus(draw(net,goal,41)+hero(act==='attack'?49:51,'wave',false,.9)+draw(ball,act==='attack'?70:62,41));break;
    case 'throw':case 'catch':plus(hero(act==='throw'?52:69,'cap',act==='catch')+draw(ball,act==='throw'?74:39,25)+draw(r(-7,-1,13,1,paper),57,22));break;
    case 'map':plus(draw(copter,60,19)+draw(book,62,44,.89));break;
    case 'drone':case 'searchDrone':case 'parcel':case 'med':case 'show':
     if(act==='searchDrone')plus(path('#fffbc69c','M57 15H63L79 46H41Z'));
     if(act==='show')plus(many(14,i=>at(60+Math.round(28*Math.cos(i*Math.PI/7)),29+Math.round(12*Math.sin(i*Math.PI/7)),star(0,0,i%2?pink:teal),.6)));
     plus(draw(copter,60,21,1.13));
     if(act==='parcel'||act==='med')plus(draw(act==='med'?cross:box,60,34,.85));break;
    case 'plane':plus(draw(craft,59,24,1.31));break;
    case 'mars':case 'moon':plus('<circle cx="70" cy="23" r="17" fill="'+(act==='mars'?'#fa8663':'#fff1cb')+'"/>'+draw(r(-9,-6,8,6,'#92626766')+r(4,3,7,5,'#81536559'),70,26)+draw(props.rocket,39,40,.94));break;
    case 'science':plus(hero(49,'book')+draw(props.flask,70,39)+desk());break;
    case 'forecast':plus(hero(42,'point')+draw(r(-9,-21,17,10,paper)+r(-14,-16,28,6,paper)+many(3,i=>r(-8+7*i,-8,2,5,blues)),76,34));break;
    case 'story':case 'castle':plus(draw(pane(-16,-19,32,20,'#fde0ad')+many(3,i=>at(-13+i*13,0,pane(-5,-23,10,24,cream)+path(red,'M-7 -22L0 -34L7 -22Z')+r(-1,-17,3,6,ink)))+r(-3,-9,6,10,brown),58,39)+star(36,12));if(act==='story')plus(draw(book,60,47,.77));break;
    default:if(!props[act])return null;
     plus(hero(38,act==='camera'?'host':'point',false,.96)+draw(props[act],73,40,1.13));
   }
   const span=document.createElement('span');
   span.setAttribute('aria-hidden','true');
   span.className='gca-scene';span.dataset.scene=key;
   if(!outside)window.gPaintWorkplace(span,bg);
   span.insertAdjacentHTML('beforeend',svg(art));
   return span;
 }
 // Each normal sheet is read in pairs from top to bottom. Extra scenes reflect
 // the choices actually offered by forklink.js, including keeping a workplace.
 const stay=['vet:2','nurse:0','nurse:2','baker:1','actor:2','designer:2',
   'animator:1','pharmacist:2','lawyer:2','makeup:2','hairdresser:2','pettrainer:0',
   'zookeeper:1','zookeeper:2','architect:2','weather:1','librarian:1','librarian:2','civil:2'];
 const grow=['chef','baker','designer','pharmacist','hairdresser','architect','gamedev'];
 function albumCell(job,stage,row,pick,variant){
   if(variant!=null)return ['drone-work',variant*2+pick];
   const place=S.wp?.[job]?.k;
   let extra=-1;
   if(pick===2)extra=stay.indexOf(job+':'+place);
   else if(stage==='mid' && S.fork?.biz?.[job]?.from==='wp' && grow.includes(job)
       && typeof FL_BIZ!=='undefined' && FL_BIZ[job]?.m===pick)extra=stay.length+grow.indexOf(job);
   if(extra>=0)return ['work'+Math.floor(extra/6),extra%6];
   if(pick<2)return [job,row*2+pick];
 }
 function paint(card){
   const id=card.dataset.forkId;
   if(!id||card.dataset.gtStep!=='fork')return;
   const [,job,stage]=id.split('.');
   const pair=byId.get(id);
   if(!pair)return;
   const variant=card.dataset.gtDrone;
   const keys=drone[variant]||pair.keys;
   for(const btn of card.querySelectorAll('.gt-option')){
     if(btn.querySelector('.gca-scene'))continue;
     const key=btn.dataset.v==='2'?(job==='makeup'?'makeup.duo':job+'.solo'):keys[btn.dataset.v];
     const panel=key&&scene(key,id);
     if(!panel)continue;
     const cell=albumCell(job,stage,pair.row,Number(btn.dataset.v),variant);
     if(cell){
       panel.dataset.sheet=cell[0];
       panel.dataset.cell=cell[1];
     }
     btn.prepend(panel);
   }
 }
 window.gChoiceArt=paint;
 $app.querySelectorAll('#play .gt-scene').forEach(paint);
})();
