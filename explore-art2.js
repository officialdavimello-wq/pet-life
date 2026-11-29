/* Pet Life — arte procedural da exploração, parte 2: construções, marcos, cristais e sala secreta lateral. */
(()=>{'use strict';
const P0=window.PLArt,{H2,vn,fbm,rng,cv,rect,dot,line,PAL,blob,trunk,stoneRect,bmp}=P0;

function crystal(P,v,H){
 const W=38,Hh=H||46,[c,x]=cv(W,Hh);
 const sets=[
  [[19,Hh-2,19,2,7],[8,Hh-2,6,16,5],[30,Hh-2,33,20,5],[13,Hh-2,12,26,4]],
  [[18,Hh-2,16,6,6],[28,Hh-2,31,18,5],[8,Hh-2,5,22,4]],
  [[19,Hh-2,20,14,6],[9,Hh-2,8,26,4],[29,Hh-2,30,28,4]]
 ][v%3];
 sets.slice().sort((a,b)=>b[1]-a[1]||a[3]-b[3]).forEach(s=>{
  const[bx,by,tx,ty,hw]=s;
  for(let y=ty;y<=by;y++){const t=(y-ty)/Math.max(1,by-ty),cx=tx+(bx-tx)*t,w=.6+(hw-.6)*t,l=Math.round(cx-w),r=Math.round(cx+w);
   for(let i=l;i<=r;i++){let col=i<cx-.4?P[3]:i>cx+1.2?P[1]:P[2];if(i===l||i===r||y===ty)col=P[0];else if(i===l+1&&y>ty+2)col=P[4];dot(x,i,y,col)}}
  dot(x,tx,ty+2,P[4]);
 });
 rect(x,2,Hh-3,34,3,'rgba(0,0,0,.28)');
 for(let k=0;k<7;k++)dot(x,3+Math.floor(H2(k,v,4)*32),Hh-2-Math.floor(H2(k,v,5)*3),P[1]);
 return{c,w:W,h:Hh,ax:19,ay:Hh-1};
}
function gshroom(P,i){
 const W=40,H=52;
 const s=blob(W,H,[[20,15,17,12],[10,19,9,7],[30,19,9,7]],P,200+i,{noise:.55,under:x=>{rect(x,17,22,7,28,'#cfc8e8');rect(x,17,22,2,28,'#f0ecff');rect(x,22,22,2,28,'#9a92c0');rect(x,13,46,15,5,'#8a82b0');rect(x,12,48,17,3,'#6a6290')}});
 const x=s.c.getContext('2d');[[14,10],[24,7],[29,14],[19,16],[9,15]].forEach(p=>{rect(x,p[0],p[1],2,2,P[4]);dot(x,p[0],p[1],'#fff')});
 s.ay=H-1;return s;
}
function stalag(v){
 const W=30,H=44+v*6,[c,x]=cv(W,H),P=PAL.rock,sp=[[[15,H-2,15,2,8],[6,H-2,5,18,5],[24,H-2,25,22,5]],[[15,H-2,14,4,7],[26,H-2,26,24,4]],[[10,H-2,10,6,7],[22,H-2,23,10,6]]][v];
 sp.forEach(s=>{const[bx,by,tx,ty,hw]=s;for(let y=ty;y<=by;y++){const t=(y-ty)/Math.max(1,by-ty),cx=tx+(bx-tx)*t,w=.6+(hw-.6)*t,l=Math.round(cx-w),r=Math.round(cx+w);
  for(let i=l;i<=r;i++){let col=i<cx-.4?P[3]:i>cx+1.2?P[1]:P[2];if(i===l||i===r||y===ty)col=P[0];else if(H2(i,y,7)<.12)col=P[1];dot(x,i,y,col)}}});
 rect(x,1,H-3,28,3,'rgba(0,0,0,.3)');
 return{c,w:W,h:H,ax:15,ay:H-1};
}
function cabin(){
 const W=64,H=60,[c,x]=cv(W,H),RP=['#4a1c14','#80321e','#a84626','#cc6234'],ST=P0.STONE_SETS.floresta;
 rect(x,44,2,8,16,'#6c6a7c');rect(x,44,2,8,1,'#b4b2c4');rect(x,51,2,1,16,'#4a4858');rect(x,43,1,10,2,'#8e8c9e');
 rect(x,8,32,48,17,'#a9784a');for(let i=8;i<56;i+=4)rect(x,i,32,1,17,'#82563a');rect(x,8,32,48,2,'#6e452a');
 stoneRect(x,6,48,52,9,ST,3);
 for(let r=0;r<26;r++){const hw=Math.min(31,8+r),y=5+r,sr=Math.floor(r/4),off=(sr%2)*3,x0=32-hw,x1=32+hw;
  for(let i=x0;i<=x1;i++){let col=sr%2?RP[2]:RP[3];if((i+off)%6===0)col=RP[1];else if(r%4===3)col=RP[1];else if(H2(i,y,8)<.1)col=RP[1];if(i===x0||i===x1)col=RP[0];dot(x,i,y,col)}}
 rect(x,1,30,62,1,RP[0]);rect(x,2,31,60,1,'rgba(40,20,10,.45)');
 rect(x,27,38,11,16,'#4a2c1a');rect(x,28,37,9,1,'#4a2c1a');rect(x,28,38,9,15,'#6c4326');rect(x,32,38,1,15,'#4a2c1a');dot(x,35,46,'#f0c050');dot(x,29,40,'#8d5c34');
 [[13,38],[41,38]].forEach(p=>{rect(x,p[0],p[1],11,10,'#3a2418');rect(x,p[0]+1,p[1]+1,9,8,'#ffd978');rect(x,p[0]+5,p[1]+1,1,8,'#3a2418');rect(x,p[0]+1,p[1]+4,9,1,'#3a2418');rect(x,p[0]+1,p[1]+1,3,2,'#fff2b8');
  rect(x,p[0]-1,p[1]+10,13,3,'#6c4326');[0,3,6,9].forEach((o,k)=>{dot(x,p[0]+o,p[1]+9,k%2?'#ff7a9a':'#ffe46a');dot(x,p[0]+o+1,p[1]+9,'#3a9a3e')})});
 rect(x,25,55,14,2,'#a4a2b2');
 return{c,w:W,h:H,ax:32,ay:H-2,fx:[{t:'smoke',x:48,y:2}]};
}
function hut(){
 const W=56,H=58,[c,x]=cv(W,H),TP=['#5a3a14','#8a6a24','#b8923c','#dcb85a'];
 rect(x,8,32,40,18,'#c49a5a');for(let i=8;i<48;i+=3)rect(x,i,32,1,18,'#9a7240');rect(x,8,32,40,2,'#7a5430');
 rect(x,6,49,44,5,'#8a6a40');rect(x,6,49,44,1,'#b89a68');
 for(let r=0;r<30;r++){const hw=Math.min(27,6+Math.round(r*.85)),y=4+r,x0=28-hw,x1=28+hw;
  for(let i=x0;i<=x1;i++){let col=TP[2];if(r%3===2)col=TP[1];else if(H2(i,y,11)<.22)col=TP[3];else if(H2(i,y,12)<.12)col=TP[1];if(i===x0||i===x1)col=TP[0];dot(x,i,y,col)}
  if(r%3===2)for(let i=x0+2;i<x1;i+=2)dot(x,i,y+1,TP[0])}
 rect(x,1,34,54,1,TP[0]);
 rect(x,23,38,10,12,'#3a2418');rect(x,24,39,8,11,'#5a3a20');dot(x,30,45,'#f0c050');
 rect(x,38,38,9,8,'#3a2418');rect(x,39,39,7,6,'#9ad8e8');rect(x,39,39,2,2,'#e8fbff');
 return{c,w:W,h:H,ax:28,ay:H-3};
}
function well(){
 const W=30,H=36,[c,x]=cv(W,H),ST=P0.STONE_SETS.floresta;
 rect(x,4,6,3,20,'#6c4326');rect(x,23,6,3,20,'#6c4326');
 rect(x,3,2,24,4,'#8d5c34');rect(x,3,2,24,1,'#b27d49');rect(x,3,5,24,1,'#4a2c1a');rect(x,14,6,1,9,'#c8b890');rect(x,12,14,5,4,'#8a6a40');
 stoneRect(x,2,20,26,14,ST,5);rect(x,4,20,22,3,'#2e83c2');rect(x,6,21,6,1,'#66b8e8');
 return{c,w:W,h:H,ax:15,ay:H-1};
}
function fountain(name){
 const W=62,H=60,[c,x]=cv(W,H),ST=P0.STONE_SETS[name],wt=name==='caverna'?['#2a64b8','#4a88d8','#c4e6ff']:['#3d97d4','#66b8e8','#e6f8ff'];
 for(let j=0;j<24;j++)for(let i=0;i<58;i++){const dx=(i-29)/29,dy=(j-12)/12,d=dx*dx+dy*dy;if(d<1)dot(x,2+i,34+j,j>16?ST[1]:(d>.7?ST[3]:ST[2]))}
 for(let j=0;j<15;j++)for(let i=0;i<46;i++){const dx=(i-23)/23,dy=(j-7.5)/7.5,d=dx*dx+dy*dy;if(d<1)dot(x,8+i,36+j,d>.8?wt[2]:((i+j)%7===0?wt[1]:wt[0]))}
 stoneRect(x,26,20,10,18,ST,8);stoneRect(x,22,15,18,6,ST,9);stoneRect(x,27,8,8,8,ST,10);
 rect(x,29,3,4,6,wt[1]);rect(x,30,1,2,3,wt[2]);rect(x,15,24,2,11,wt[1]);rect(x,45,24,2,11,wt[1]);
 return{c,w:W,h:H,ax:31,ay:H-3,fx:[{t:'sparkle',x:31,y:6}]};
}
function pillar(v,ST){
 const W=22,H=v?46:64,[c,x]=cv(W,H);
 stoneRect(x,3,H-8,16,8,ST,v+20);
 if(!v){stoneRect(x,5,10,12,H-18,ST,21);stoneRect(x,3,2,16,8,ST,22)}
 else{stoneRect(x,5,18,12,H-26,ST,21);for(let i=5;i<17;i++){const d=(i%3);rect(x,i,16+d,1,2,ST[0])}rect(x,5,15,12,1,'rgba(0,0,0,.3)')}
 for(let j=10;j<H-10;j++)if(H2(j,v,3)<.2)dot(x,6+Math.floor(H2(j,2,3)*10),j,'#4a9a4a');
 rect(x,5,H-9,12,1,'#4a9a4a');dot(x,4,H-9,'#6ac06a');
 return{c,w:W,h:H,ax:11,ay:H-1};
}
function ruinArch(ST){
 const W=60,H=66,[c,x]=cv(W,H);
 stoneRect(x,2,12,12,H-12,ST,31);stoneRect(x,0,8,16,6,ST,32);
 stoneRect(x,46,34,12,H-34,ST,33);for(let i=46;i<58;i++)rect(x,i,32+(i%3),1,2,ST[0]);
 stoneRect(x,14,4,18,8,ST,34);stoneRect(x,14,10,10,6,ST,35);
 for(let k=0;k<12;k++)dot(x,3+Math.floor(H2(k,1,9)*10),14+Math.floor(H2(k,2,9)*40),'#4a9a4a');
 for(let k=0;k<8;k++){rect(x,16+k*2,12+(k%2),1,3+k%3,'#3a8a3c')}
 rect(x,2,H-3,56,3,'rgba(0,0,0,.25)');
 return{c,w:W,h:H,ax:30,ay:H-1};
}
function shrine(name){
 const W=60,H=80,[c,x]=cv(W,H),ST=P0.STONE_SETS[name];
 stoneRect(x,2,74,56,6,ST,41);stoneRect(x,6,70,48,5,ST,42);
 stoneRect(x,6,30,12,41,ST,43);stoneRect(x,42,30,12,41,ST,44);
 rect(x,18,32,24,38,'#07091a');
 for(let y=32;y<40;y++){const inset=Math.round((40-y)*1.1);rect(x,18,y,inset,1,ST[2]);rect(x,42-inset,y,inset,1,ST[2]);if(y===32)rect(x,18,y,24,1,ST[2])}
 stoneRect(x,4,20,52,12,ST,45);stoneRect(x,18,10,24,11,ST,46);stoneRect(x,24,5,12,6,ST,47);
 rect(x,27,0,6,7,'#7af0ff');rect(x,28,0,2,5,'#e8ffff');rect(x,32,2,1,5,'#1a9ab8');
 for(let k=0;k<16;k++){const i=5+Math.floor(H2(k,3,6)*50),j=20+Math.floor(H2(k,4,6)*50);dot(x,i,j,'#4a9a4a');if(k%3===0)dot(x,i,j+1,'#3a8a3c')}
 for(let i=6;i<54;i+=2)if(H2(i,5,5)>.5)rect(x,i,19,1,2+Math.floor(H2(i,6,5)*5),'#3a8a3c');
 rect(x,2,78,56,2,'rgba(0,0,0,.28)');
 return{c,w:W,h:H,ax:30,ay:H-1,portal:{x:18,y:32,w:24,h:38},gem:{x:30,y:3}};
}
function camp(){
 const W=60,H=44,[c,x]=cv(W,H);
 for(let r=0;r<30;r++){const hw=2+Math.round(r*.85),y=4+r;for(let i=-hw;i<=hw;i++){const px=22+i;let col=(Math.floor((i+hw)/4)%2)?'#d8c8a0':'#c4b080';if(i===-hw||i===hw)col='#6a5a38';else if(i<-hw+2)col='#e8dcb8';dot(x,px,y,col)}}
 rect(x,8,33,28,2,'#6a5a38');
 for(let r=14;r<34;r++){const hw=Math.round((r-14)*.34);rect(x,22-hw,r,hw*2+1,1,'#1e1812')}
 rect(x,21,1,2,4,'#4a2c1a');
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;rect(x,46+Math.round(Math.cos(a)*7),38+Math.round(Math.sin(a)*3),3,2,i%2?'#7a7888':'#5a5868')}
 rect(x,41,38,11,2,'#4a2c1a');rect(x,43,36,2,6,'#6c4326');rect(x,47,36,2,6,'#6c4326');
 return{c,w:W,h:H,ax:22,ay:H-1,fx:[{t:'fire',x:46,y:36}]};
}
function sign(){
 const W=18,H=28,[c,x]=cv(W,H);rect(x,8,8,3,20,'#4a2c1a');rect(x,8,8,1,20,'#6c4326');
 rect(x,1,2,16,10,'#8d5c34');rect(x,1,2,16,1,'#b27d49');rect(x,1,11,16,1,'#4a2c1a');rect(x,1,2,1,10,'#4a2c1a');rect(x,16,2,1,10,'#4a2c1a');
 rect(x,4,6,9,2,'#3a2418');rect(x,12,4,2,6,'#3a2418');dot(x,13,5,'#3a2418');
 return{c,w:W,h:H,ax:9,ay:H-1};
}
function lantern(){
 const W=12,H=36,[c,x]=cv(W,H);rect(x,5,10,2,26,'#3a3a48');rect(x,3,34,6,2,'#3a3a48');
 rect(x,2,2,8,9,'#2a2a38');rect(x,3,3,6,7,'#ffd870');rect(x,4,4,2,2,'#fff4c0');rect(x,1,1,10,2,'#2a2a38');
 return{c,w:W,h:H,ax:6,ay:H-1,fx:[{t:'glow',x:6,y:7,c:'255,210,110',r:60}]};
}
function fence(){
 const W=16,H=16,[c,x]=cv(W,H);
 rect(x,0,5,16,3,'#8d5c34');rect(x,0,5,16,1,'#b27d49');rect(x,0,11,16,3,'#8d5c34');rect(x,0,11,16,1,'#b27d49');
 rect(x,1,2,3,13,'#6c4326');rect(x,12,2,3,13,'#6c4326');rect(x,1,2,1,13,'#8d5c34');rect(x,12,2,1,13,'#8d5c34');rect(x,1,1,3,1,'#4a2c1a');rect(x,12,1,3,1,'#4a2c1a');
 return{c,w:W,h:H,ax:8,ay:H-1};
}
function parasol(){
 const W=36,H=44,[c,x]=cv(W,H);
 rect(x,17,10,2,33,'#e8e0d0');rect(x,17,10,1,33,'#fff');
 for(let r=0;r<13;r++){const hw=Math.round(17*Math.sqrt(1-Math.pow((12-r)/13,2)));for(let i=-hw;i<=hw;i++){const px=18+i;let col=(Math.floor((i+20)/4)%2)?'#e04a4a':'#f6f0e4';if(i===-hw||i===hw||r===0)col='#6a2020';dot(x,px,r+1,col)}}
 for(let i=2;i<35;i+=4)rect(x,i,14,3,1,'#e04a4a');
 rect(x,4,38,28,5,'#4ab8e0');for(let i=4;i<32;i+=4)rect(x,i,38,2,5,'#f6f0e4');rect(x,4,42,28,1,'#2a7a9a');
 return{c,w:W,h:H,ax:18,ay:H-1};
}
function crates(){
 const W=30,H=28,[c,x]=cv(W,H);
 const box=(a,b,w,h)=>{rect(x,a,b,w,h,'#a8703f');rect(x,a,b,w,1,'#c99458');rect(x,a,b+h-1,w,1,'#6c4326');rect(x,a,b,1,h,'#6c4326');rect(x,a+w-1,b,1,h,'#6c4326');line(x,a+1,b+1,a+w-2,b+h-2,'#7a4c2a');line(x,a+w-2,b+1,a+1,b+h-2,'#7a4c2a')};
 box(2,14,14,13);box(15,16,13,11);box(7,3,14,12);
 return{c,w:W,h:H,ax:15,ay:H-1};
}
function barrel(){
 const W=16,H=20,[c,x]=cv(W,H);
 for(let y=1;y<19;y++){const hw=y<3||y>16?5:7;rect(x,8-hw,y,hw*2,1,'#8d5c34');dot(x,8-hw,y,'#4a2c1a');dot(x,7+hw,y,'#4a2c1a')}
 rect(x,2,5,12,2,'#3a3a48');rect(x,2,13,12,2,'#3a3a48');rect(x,4,2,3,16,'#a8703f');
 return{c,w:W,h:H,ax:8,ay:H-1};
}
function lighthouse(){
 const W=34,H=112,[c,x]=cv(W,H);
 for(let y=32;y<H-1;y++){const t=(y-32)/(H-34),hw=Math.round(7+t*5),band=Math.floor((y-32)/9)%2;
  for(let i=-hw;i<=hw;i++){let col=band?'#c83a3a':'#f0ece0';if(i<-hw+2)col=band?'#e86060':'#ffffff';else if(i>hw-3)col=band?'#8a2222':'#b8b4a8';if(i===-hw||i===hw)col='#3a2a2a';dot(x,17+i,y,col)}}
 rect(x,14,H-14,6,13,'#4a2c1a');rect(x,15,H-13,4,12,'#6c4326');
 [52,72].forEach(y=>{rect(x,15,y,4,5,'#2a2a38');rect(x,16,y+1,2,3,'#9ad8e8')});
 rect(x,5,26,24,6,'#4a4a5a');rect(x,5,26,24,1,'#8a8a9a');for(let i=6;i<29;i+=4)rect(x,i,21,1,6,'#4a4a5a');rect(x,5,21,24,1,'#4a4a5a');
 rect(x,11,10,12,12,'#2a2a38');rect(x,12,11,10,10,'#ffe890');rect(x,12,11,3,3,'#fffbe0');rect(x,16,10,2,12,'#2a2a38');
 for(let r=0;r<8;r++){const hw=Math.round(r*1.5)+2;rect(x,17-hw,3+r,hw*2,1,r<7?'#c83a3a':'#8a2222');dot(x,17-hw,3+r,'#3a1a1a');dot(x,16+hw,3+r,'#3a1a1a')}
 rect(x,16,0,2,4,'#3a3a48');
 return{c,w:W,h:H,ax:17,ay:H-1,fx:[{t:'glow',x:17,y:16,c:'255,235,150',r:110}]};
}
function wreck(){
 const W=84,H=62,[c,x]=cv(W,H);
 for(let y=22;y<56;y++){const t=(y-22)/34,x0=Math.round(6+t*10),x1=Math.round(78-t*8);
  for(let i=x0;i<=x1;i++){const seam=(y%4===3);let col=seam?'#3a2010':'#6c4326';if(!seam&&H2(i,y,13)<.14)col='#4a2c1a';else if(!seam&&H2(i,y,14)>.9)col='#8d5c34';if(i===x0||i===x1)col='#2a160a';dot(x,i,y,col)}}
 for(let i=6;i<78;i++)if(H2(i,1,15)>.5)dot(x,i,22,'#2a160a');
 for(let y=22;y<37;y++)for(let i=24;i<60;i++)dot(x,i,y,'#241208');
 for(let i=26;i<60;i+=6){rect(x,i,22,2,15,'#6c4326');rect(x,i,22,1,15,'#8d5c34')}
 line(x,44,24,38,3,'#4a2c1a',3);line(x,30,12,54,10,'#4a2c1a',2);
 for(let r=0;r<18;r++){const w=Math.round(16-r*.8);if(w>0)rect(x,41-Math.round(r*.2),6+r,w,1,H2(r,1,2)>.2?'#d8d0b8':'#a8a088')}
 for(let k=0;k<6;k++)dot(x,42+Math.floor(H2(k,2,2)*12),8+Math.floor(H2(k,3,2)*14),'#6a6048');
 for(let j=0;j<9;j++){const hw=Math.round(40*Math.sqrt(Math.max(0,1-Math.pow((j-3)/6,2))));rect(x,42-hw,53+j,hw*2,1,j>5?'#d6bb7a':'#ecd596')}
 return{c,w:W,h:H,ax:42,ay:H-1};
}
function boat(){
 const W=40,H=18,[c,x]=cv(W,H);
 for(let y=4;y<14;y++){const t=(y-4)/9,hw=Math.round(18-t*7);for(let i=-hw;i<=hw;i++){let col=y%3===2?'#7a4c2a':'#a8703f';if(i===-hw||i===hw||y===13)col='#3a2010';dot(x,20+i,y,col)}}
 rect(x,3,3,34,2,'#c99458');rect(x,3,3,34,1,'#e6b878');rect(x,14,5,3,2,'#6c4326');rect(x,24,5,3,2,'#6c4326');line(x,8,0,30,15,'#6c4326',2);
 return{c,w:W,h:H,ax:20,ay:H-1};
}
function statue(ST){
 const W=20,H=38,[c,x]=cv(W,H);
 stoneRect(x,2,30,16,8,ST,51);stoneRect(x,4,25,12,6,ST,52);
 rect(x,7,5,6,6,ST[3]);rect(x,7,5,1,6,ST[4]);rect(x,12,5,1,6,ST[1]);rect(x,6,11,8,15,ST[2]);rect(x,6,11,2,15,ST[3]);rect(x,12,11,2,15,ST[1]);
 rect(x,3,12,3,11,ST[2]);rect(x,14,12,3,11,ST[1]);rect(x,9,1,2,5,ST[4]);dot(x,9,3,ST[0]);
 for(let k=0;k<6;k++)dot(x,4+Math.floor(H2(k,1,3)*12),12+Math.floor(H2(k,2,3)*18),'#4a9a4a');
 return{c,w:W,h:H,ax:10,ay:H-1};
}
function mineArch(){
 const W=48,H=52,[c,x]=cv(W,H);
 rect(x,3,8,6,44,'#6c4326');rect(x,3,8,2,44,'#8d5c34');rect(x,7,8,2,44,'#4a2c1a');
 rect(x,39,8,6,44,'#6c4326');rect(x,39,8,2,44,'#8d5c34');rect(x,43,8,2,44,'#4a2c1a');
 rect(x,0,3,48,8,'#8d5c34');rect(x,0,3,48,2,'#b27d49');rect(x,0,9,48,2,'#4a2c1a');
 line(x,9,24,20,11,'#4a2c1a',3);line(x,39,24,28,11,'#4a2c1a',3);
 rect(x,23,11,2,6,'#3a3a48');rect(x,20,17,8,8,'#2a2a38');rect(x,21,18,6,6,'#ffd870');rect(x,22,19,2,2,'#fff4c0');
 return{c,w:W,h:H,ax:24,ay:H-1,fx:[{t:'glow',x:24,y:21,c:'255,205,110',r:80}]};
}
function cart(){
 const W=36,H=26,[c,x]=cv(W,H);
 for(let y=7;y<19;y++){const t=(y-7)/11,x0=Math.round(3+t*3),x1=Math.round(33-t*3);for(let i=x0;i<=x1;i++){let col=y<9?'#8a90b4':'#5a5f80';if(i===x0||i===x1||y===18)col='#2a2e48';else if(H2(i,y,4)<.08)col='#6a70a0';dot(x,i,y,col)}}
 rect(x,2,6,32,2,'#9aa0c4');rect(x,2,6,32,1,'#c4cae8');
 [[8,6],[18,4],[26,5]].forEach(p=>{rect(x,p[0],p[1]-3,3,4,'#52dcea');rect(x,p[0]+1,p[1]-5,1,3,'#c4ffff')});
 [[9,21],[27,21]].forEach(p=>{for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(i*i+j*j<=10)dot(x,p[0]+i,p[1]+j,'#1a1d34');dot(x,p[0],p[1],'#8a90b4')});
 return{c,w:W,h:H,ax:18,ay:H-1,fx:[{t:'glow',x:18,y:6,c:'80,230,240',r:44}]};
}
function altar(ST){
 const W=52,H=58,[c,x]=cv(W,H);
 stoneRect(x,2,46,48,12,ST,61);stoneRect(x,8,38,36,9,ST,62);stoneRect(x,14,32,24,7,ST,63);
 const cr=crystal(PAL.cyan,0,36);x.drawImage(cr.c,7,0);
 return{c,w:W,h:H,ax:26,ay:H-1,fx:[{t:'glow',x:26,y:22,c:'80,230,240',r:90}]};
}
function burrow(name){
 const W=56,H=46,pal=name==='ilha'?PAL.rockW:PAL.rock,s=blob(W,H,[[28,26,26,20],[12,32,12,12],[44,32,12,12],[28,14,16,10]],pal,300+name.length,{noise:.55}),x=s.c.getContext('2d');
 for(let y=14;y<H-1;y++){const hw=Math.round(11*Math.sqrt(Math.min(1,(y-11)/9)));rect(x,28-hw,y,hw*2,1,'#07091a')}
 for(let y=13;y<H-1;y++){const hw=Math.round(11*Math.sqrt(Math.min(1,(y-10)/9)))+1;dot(x,28-hw,y,pal[0]);dot(x,27+hw,y,pal[0])}
 for(let k=0;k<26;k++){const i=3+Math.floor(H2(k,1,5)*50),j=4+Math.floor(H2(k,2,5)*20);dot(x,i,j,name==='caverna'?'#6ac0d8':'#4a9a4a')}
 s.portal={x:17,y:14,w:22,h:31};s.ay=H-1;return s}
P0.burrow=burrow;
P0.more=(S,name)=>{
 const ST=S.stone;
 S.cabin=cabin();S.hut=hut();S.well=well();S.fountain=fountain(name);S.pillar=[0,1].map(v=>pillar(v,ST));S.arch=ruinArch(ST);
 S.shrine=shrine(name);S.burrow=burrow(name);S.camp=camp();S.sign=sign();S.lantern=lantern();S.fence=fence();S.parasol=parasol();S.crates=crates();S.barrel=barrel();
 S.lighthouse=lighthouse();S.wreck=wreck();S.boat=boat();S.statue=statue(ST);
 const GL={cyan:'80,230,240',purple:'170,120,255',pink:'255,120,200'};
 S.crystal={};S.crystalBig={};
 ['cyan','purple','pink'].forEach(k=>{
  S.crystal[k]=[0,1,2].map(v=>{const s=crystal(PAL[k],v);s.fx=[{t:'glow',x:19,y:26,c:GL[k],r:72}];return s});
  S.crystalBig[k]=[0,1,2].map(v=>{const s=crystal(PAL[k],v,70);s.fx=[{t:'glow',x:19,y:44,c:GL[k],r:110}];return s});});
 S.gshroom=[PAL.cap1,PAL.cap2,PAL.cap3].map((P,i)=>{const s=gshroom(P,i);s.fx=[{t:'glow',x:20,y:16,c:['160,110,255','80,220,240','255,120,190'][i],r:64}];return s});
 S.stalag=[0,1,2].map(stalag);S.mineArch=mineArch();S.cart=cart();S.altar=altar(ST);
};

/* ---------- Sala secreta lateral (visão 2D de lado) ---------- */
P0.sideRoom=function(name,variant){
 variant=variant||0;const cn=variant?{floresta:'caverna',ilha:'floresta',caverna:'ilha'}[name]:name;
 const RW=1536,RH=288,FY=216,aw=RW/2,ah=RH/2,fy=FY/2;
 const C={
  floresta:{g0:'#08182c',g1:'#12405e',rock:'#0a1a30',rock2:'#10304e',cr:'cyan',brick:['#141c30','#202c48','#2e4064','#4a6492']},
  ilha:{g0:'#06242c',g1:'#10525a',rock:'#0a2a32',rock2:'#0f4048',cr:'cyan',brick:['#262218','#403a2c','#5c5440','#8a7e5c']},
  caverna:{g0:'#10092a',g1:'#33195e',rock:'#150a32',rock2:'#241250',cr:'pink',brick:['#181430','#282348','#3a3470','#5a54a0']}
 }[cn];
 const R=rng(name.length*977+name.charCodeAt(0)+variant*7919),mk=()=>cv(aw,ah);
 const[back,b]=mk();
 const g=b.createLinearGradient(0,0,0,ah);g.addColorStop(0,C.g0);g.addColorStop(1,C.g1);b.fillStyle=g;b.fillRect(0,0,aw,ah);
 const mass=(cx,w,top,col,edge)=>{for(let i=-w/2;i<=w/2;i++){const u=Math.abs(i)/(w/2),y=Math.round(top+Math.pow(u,1.7)*(ah-top)+fbm(cx+i,0,5)*8);b.fillStyle=col;b.fillRect(Math.round(cx+i),y,1,ah-y);b.fillStyle=edge;b.fillRect(Math.round(cx+i),y,1,1)}};
 mass(120,300,40,C.rock2,'#1a4a6a');mass(470,260,26,C.rock,C.rock2);mass(680,300,34,C.rock2,C.rock);mass(300,220,60,C.rock,C.rock2);
 for(let i=0;i<120;i++)dot(b,Math.floor(R()*aw),Math.floor(R()*ah*.85),R()>.5?'rgba(110,235,245,.55)':'rgba(200,240,255,.35)');
 [[60,92,'cyan'],[640,96,'cyan'],[250,100,'cyan']].forEach(p=>{const s=crystal(PAL[p[2]],1,34);b.globalAlpha=.55;b.drawImage(s.c,p[0],p[1]-34);b.globalAlpha=1});
 const[mid,m]=mk();
 for(let i=0;i<20;i++){const x0=Math.floor(R()*aw),len=16+R()*36,hw=4+R()*7;for(let y=0;y<len;y++){const w=Math.max(.5,hw*(1-y/len));rect(m,Math.round(x0-w),y,Math.round(w*2),1,y>len-3?C.rock2:'#050b18')}}
 rect(m,0,0,aw,10,'#050b18');
 for(let i=0;i<aw;i+=2){rect(m,i,10,2,Math.floor(fbm(i,0,9)*8),'#050b18')}
 const[fore,f]=mk(),B=C.brick;
 const stoneRow=(y0,h,x0,x1,tone)=>{let i=x0;while(i<x1){const w=9+Math.floor(R()*9),cc=B[1+Math.floor(R()*2)];rect(f,i,y0,Math.min(w,x1-i),h,cc);rect(f,i,y0,Math.min(w,x1-i),1,B[3]);rect(f,i+Math.min(w,x1-i)-1,y0,1,h,B[0]);rect(f,i,y0+h-1,Math.min(w,x1-i),1,B[0]);for(let k=0;k<3;k++)dot(f,i+Math.floor(R()*w),y0+1+Math.floor(R()*(h-2)),B[2]);i+=w}};
 for(let r=0;r<3;r++)stoneRow(r*5,5,0,aw);
 for(let i=0;i<aw;i++){const d=Math.floor(fbm(i,3,11)*5);rect(f,i,15,1,d,B[0])}
 for(let r=0;fy+r*6<ah;r++){stoneRow(fy+r*6,6,0,aw)}
 for(let i=0;i<aw;i++){dot(f,i,fy,B[3]);if(H2(i,1,4)>.82)dot(f,i,fy-1,'rgba(120,235,245,.5)')}
 const gr=f.createLinearGradient(0,fy,0,ah);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,10,.75)');f.fillStyle=gr;f.fillRect(0,fy,aw,ah-fy);
 const plats=variant?[[190,152,90],[400,130,90],[610,152,90],[820,128,90],[1040,152,90],[1280,130,110]]:[[230,150,110],[700,134,120],[1110,150,110],[1330,138,120]];
 plats.forEach(p=>{const px=p[0]/2,py=p[1]/2,pw=p[2]/2;for(let r=0;r<2;r++)stoneRow(py+r*5,5,px,px+pw);rect(f,px,py+10,pw,2,'rgba(0,0,10,.5)');for(let i=0;i<pw;i++){dot(f,px+i,py,B[3]);if(H2(i,py,5)>.7)dot(f,px+i,py-1,'#4a9a6a')}});
 rect(f,0,0,8,ah,'#04081a');rect(f,aw-8,0,8,ah,'#04081a');
 const decor=variant?[{x:110,k:'pink',v:2,big:1},{x:470,k:'cyan',v:0,big:0},{x:780,k:'purple',v:1,big:1},{x:1160,k:'pink',v:0,big:0},{x:1480,k:'cyan',v:2,big:1}]:[{x:150,k:'cyan',v:0,big:1},{x:520,k:C.cr==='pink'?'pink':'purple',v:1,big:0},{x:930,k:'cyan',v:2,big:0},{x:1230,k:'purple',v:0,big:0},{x:1470,k:'pink',v:1,big:1}];
 const chests=variant?[{x:300,y:FY},{x:655,y:152},{x:1335,y:130}]:[{x:340,y:FY},{x:760,y:134},{x:1150,y:FY},{x:1390,y:138}];
 return{RW,RH,FY,back,mid,fore,plats,decor,chests,C};
};
})();
