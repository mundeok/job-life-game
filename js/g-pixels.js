'use strict';
// Game sprites use integer coordinates. The seed comes from the character, never the game RNG.
(()=>{
 const ink='#292137',paper='#fff7df',gold='#ffd361',red='#dc5358',teal='#42c9b0';
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 const path=(c,d)=>`<path fill="${c}" d="${d}"/>`;
 const at=(x,y,body,k=1,flip=false)=>`<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k})">${body}</g>`;
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const svg=(body,w=120,h=48)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" shape-rendering="crispEdges">${body}</svg>`;
 const star=(x,y,c=gold)=>at(x,y,path(c,'M-1 -4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z'));
 const seed=s=>Array.from(String(s)).reduce((v,ch)=>(v*31+ch.codePointAt(0))>>>0,7);
 const tops=['#1f938a','#da5260','#497bce','#9c64b3','#ec903b','#389fbd','#cd5d82','#525e96'];
 // The origin is between the shoes. The same face can be cropped for the notebook.
 function person(n,coat=tops[n%8],pose='',age=30){
   const hair=age>=60?'#bcb3ac':['#523139','#262239','#793f2d','#3a2c39','#6d4230'][(n>>>3)%5];
   const skin=['#ffd2a4','#f2b488','#ffdbb6','#da966e'][(n>>>6)%4];
   const cut=n%5,glasses=(n>>>5)%4===2;
   const shirt=path(ink,'M-6 -17H6V-15H8V-7H6V-5H-6V-7H-8V-15H-6Z')+
     box(-5,-16,10,10,coat)+box(-5,-8,10,2,'#25203d38')+path(paper,'M-3 -16H3V-14H1V-13H-1V-14H-3Z')+
     box(-7,-14,2,5,coat)+box(-8,-10,3,3,skin)+box(5,-14,2,5,coat)+box(5,-10,3,3,skin);
   const head=path(ink,'M-6 -32H6V-30H8V-28H9V-19H7V-17H5V-15H-5V-17H-7V-19H-9V-28H-8V-30H-6Z')+
     box(-6,-29,13,11,skin)+box(-8,-24,2,4,skin)+box(-5,-19,10,3,skin)+box(-5,-17,10,1,'#b055492e')+
     path(hair,'M-5 -31H5V-29H7V-27H8V-25H-4V-22H-7V-24H-8V-28H-6V-29H-5Z')+
     [box(-3,-26,4,3,hair)+box(4,-26,2,2,hair),box(-8,-21,2,5,hair)+box(-9,-17,5,3,hair)+box(6,-26,2,3,hair),
      box(-1,-33,5,5,hair)+box(-3,-33,2,2,ink),box(-10,-29,6,6,hair)+box(-8,-31,2,3,coat)+box(-4,-27,2,3,hair),
      box(-3,-26,2,3,hair)+box(1,-26,2,2,hair)+box(5,-26,2,3,hair)][cut]+
     box(-5,-29,5,1,'#ffffff41')+box(1,-29,2,1,'#ffffff41')+
     box(-3,-23,2,3,ink)+box(4,-23,2,3,ink)+box(-5,-20,2,1,'#ed8c71')+box(5,-20,2,1,'#ed8c71')+
     box(0,-19,3,1,'#983c45')+(glasses?'<path fill="none" stroke="#3b3248" d="M-5 -24h6v5h-6zM2 -24h6v5H2zM1 -22h1"/>':'');
   const legs='<g class="gpx-legs">'+box(-5,-6,4,6,ink)+box(1,-6,4,6,ink)+box(-5,-2,5,2,'#383758')+box(1,-2,6,2,'#383758')+box(-4,-2,3,1,paper)+box(2,-2,3,1,paper)+'</g>';
   const gestures={
    wave:box(6,-15,5,4,coat)+box(9,-19,3,6,coat)+box(9,-22,4,4,skin)+box(12,-24,1,4,skin),
    point:box(6,-15,7,4,coat)+box(12,-15,5,3,skin)+box(16,-15,3,1,skin),
    book:box(0,-14,10,8,ink)+box(1,-13,8,6,gold)+box(2,-12,6,1,paper)+box(-1,-10,3,3,skin),
    host:box(7,-18,2,9,ink)+box(6,-19,4,4,'#383656')+box(6,-17,4,1,teal)+box(6,-12,4,3,skin),
    headset:box(-10,-24,5,6,ink)+box(-9,-23,3,4,teal)+box(-8,-19,2,2,ink)+box(-6,-18,5,1,ink)+box(-10,-27,2,6,ink)+box(-8,-30,2,4,ink),
    cook:box(-7,-36,14,9,paper)+box(-9,-35,18,5,paper)+box(-6,-28,12,1,'#94c1cd')+box(-4,-13,8,7,paper),
    cap:box(-8,-31,15,5,coat)+box(-4,-32,8,2,coat)+box(-5,-27,16,2,ink)+box(2,-31,2,3,paper)
   };
   return legs+shirt+head+(pose==='wave'?'<g class="gpx-arm">'+gestures.wave+'</g>':gestures[pose]||'');
 }
 window.gPixels={box,path,at,repeat,svg,star,seed,person,ink,paper,gold,red,teal,tops};
})();
