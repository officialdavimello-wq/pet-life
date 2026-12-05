(()=>{'use strict';
// Inimigos 2D em pixel art que rondam o mapa, perseguem o jogador e causam/recebem dano.
const T=32,W=40,H=40,cache={};
const R=(c,x,y,a,b,f)=>{c.fillStyle=f;c.fillRect(x,y,a,b)};
const E=(c,cx,cy,rx,ry,f)=>{c.fillStyle=f;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));c.fillRect(cx-w,cy+y,w*2,1)}};
const TR=(c,x,y,w,h,f,down)=>{c.fillStyle=f;for(let r=0;r<h;r++){const k=down?h-1-r:r,ww=Math.max(1,Math.ceil((k+1)*w/h));c.fillRect(Math.round(x+(w-ww)/2),y+r,ww,1)}};
const S={
slime(c){E(c,20,29,13,8,'#4fb04c');E(c,20,27,12,8,'#6fd36a');E(c,20,23,9,6,'#8ee88a');R(c,13,20,5,2,'#d9ffd6');R(c,15,25,3,5,'#1f2a1f');R(c,23,25,3,5,'#1f2a1f');R(c,15,25,1,1,'#fff');R(c,23,25,1,1,'#fff');R(c,19,32,3,1,'#1f2a1f');R(c,14,15,3,4,'#3e8e41');R(c,18,12,4,6,'#3e8e41');R(c,23,15,3,3,'#58b85c')},
lobo(c){R(c,5,19,3,8,'#5b6270');R(c,3,17,3,5,'#464c58');E(c,18,26,12,7,'#5b6270');E(c,18,29,9,3,'#9aa1ad');R(c,9,30,3,7,'#464c58');R(c,14,31,3,6,'#3a4049');R(c,22,31,3,6,'#3a4049');R(c,27,30,3,7,'#464c58');TR(c,11,17,5,6,'#464c58');TR(c,17,16,5,7,'#464c58');E(c,31,21,6,5,'#6b7382');R(c,33,22,6,4,'#8a92a0');R(c,38,22,2,2,'#111');TR(c,28,12,4,6,'#464c58');TR(c,33,12,4,6,'#464c58');R(c,32,19,2,2,'#ff4a3d');R(c,35,26,1,2,'#fff');R(c,37,26,1,2,'#fff')},
guardiao(c){R(c,11,12,18,22,'#7a5230');R(c,14,14,2,18,'#5e3d22');R(c,24,14,2,16,'#5e3d22');R(c,8,32,6,5,'#5e3d22');R(c,26,32,6,5,'#5e3d22');R(c,3,16,8,3,'#7a5230');R(c,1,11,4,7,'#7a5230');R(c,29,16,8,3,'#7a5230');R(c,35,11,4,7,'#7a5230');E(c,20,9,13,7,'#3f9a47');E(c,13,7,6,5,'#58b85c');E(c,27,7,6,5,'#58b85c');R(c,15,20,4,4,'#ffe35a');R(c,23,20,4,4,'#ffe35a');R(c,16,21,2,2,'#7a3b00');R(c,24,21,2,2,'#7a3b00');R(c,17,27,8,2,'#2a1a0e');R(c,20,17,2,2,'#5e3d22')},
caranguejo(c){R(c,10,32,2,5,'#b03a2a');R(c,14,34,2,4,'#b03a2a');R(c,25,34,2,4,'#b03a2a');R(c,29,32,2,5,'#b03a2a');R(c,8,26,6,2,'#c9452f');R(c,27,26,6,2,'#c9452f');E(c,20,28,12,7,'#e0503c');E(c,18,26,7,3,'#ff7b62');R(c,14,17,2,6,'#e0503c');R(c,26,17,2,6,'#e0503c');R(c,13,14,4,4,'#fff');R(c,25,14,4,4,'#fff');R(c,14,15,2,2,'#111');R(c,26,15,2,2,'#111');E(c,6,22,5,5,'#f0654d');R(c,5,16,2,4,'#e0503c');R(c,8,18,2,3,'#e0503c');E(c,34,22,5,5,'#f0654d');R(c,34,16,2,4,'#e0503c');R(c,31,18,2,3,'#e0503c');R(c,18,31,5,1,'#7a1f14')},
pirata(c){E(c,20,24,10,12,'#cfe8ff');R(c,10,30,20,4,'#cfe8ff');for(let i=0;i<4;i++)TR(c,10+i*5,33,5,5,'#cfe8ff',true);E(c,20,26,7,8,'#e8f4ff');R(c,15,20,3,4,'#243a5a');R(c,23,20,3,4,'#243a5a');R(c,18,27,5,3,'#243a5a');R(c,13,6,14,6,'#2b2b3a');R(c,9,11,22,3,'#2b2b3a');R(c,19,8,3,3,'#fff');R(c,5,24,6,3,'#cfe8ff');R(c,2,15,2,13,'#aab6c2');R(c,0,26,6,2,'#6b4a2e')},
tubarao(c){R(c,12,33,3,5,'#3b6e9a');R(c,25,33,3,5,'#3b6e9a');TR(c,2,16,7,10,'#3b6e9a');TR(c,5,24,6,6,'#3b6e9a');E(c,20,26,15,8,'#4a86b8');E(c,21,29,12,4,'#dfeaf2');TR(c,15,9,9,11,'#3b6e9a');R(c,28,22,4,4,'#fff');R(c,29,23,2,2,'#111');R(c,24,30,12,2,'#2a1020');for(let i=0;i<4;i++)TR(c,25+i*3,30,2,3,'#fff',true)},
morcego(c){R(c,2,16,6,3,'#5a3b88');R(c,32,16,6,3,'#5a3b88');E(c,10,21,8,5,'#7d5bb3');E(c,30,21,8,5,'#7d5bb3');R(c,3,22,4,5,'#5a3b88');R(c,33,22,4,5,'#5a3b88');E(c,20,23,6,8,'#6b4a9a');TR(c,14,9,5,7,'#6b4a9a');TR(c,21,9,5,7,'#6b4a9a');E(c,20,19,6,5,'#8a68c4');R(c,16,18,3,3,'#ffe14a');R(c,22,18,3,3,'#ffe14a');R(c,17,23,1,3,'#fff');R(c,23,23,1,3,'#fff');R(c,18,30,2,3,'#4a3270');R(c,22,30,2,3,'#4a3270')},
golem(c){R(c,11,28,7,9,'#7b828c');R(c,22,28,7,9,'#7b828c');R(c,8,14,24,16,'#8d95a0');R(c,3,12,9,9,'#7b828c');R(c,28,12,9,9,'#7b828c');R(c,2,21,7,10,'#8d95a0');R(c,31,21,7,10,'#8d95a0');R(c,1,29,9,7,'#7b828c');R(c,30,29,9,7,'#7b828c');R(c,14,5,12,10,'#9aa2ad');R(c,16,9,3,3,'#4aeaff');R(c,22,9,3,3,'#4aeaff');E(c,20,22,5,6,'#2fb8d4');E(c,20,22,2,3,'#d8ffff');R(c,10,18,1,6,'#5f666f');R(c,29,24,1,5,'#5f666f');R(c,8,13,6,2,'#4f8f4a')},
draconete(c){R(c,3,26,8,3,'#58b95e');R(c,1,24,4,3,'#58b95e');TR(c,0,19,4,6,'#e07a3a');TR(c,9,8,12,14,'#e07a3a');TR(c,14,11,7,10,'#f09a58');E(c,19,28,10,7,'#58b95e');E(c,20,30,6,4,'#f2e08a');R(c,14,33,4,5,'#4aa050');R(c,23,33,4,5,'#4aa050');E(c,31,20,6,5,'#6ccb70');R(c,34,21,5,4,'#6ccb70');R(c,37,22,1,1,'#2a4a2a');R(c,31,18,2,2,'#ffb020');TR(c,28,10,3,7,'#f2e08a');TR(c,33,10,3,7,'#f2e08a');R(c,35,25,3,1,'#fff')}};
function build(id,tint){const k=id+(tint||'');if(cache[k])return cache[k];
 if(tint){const b=build(id),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(b,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=tint;x.fillRect(0,0,W,H);return cache[k]=c}
 const a=document.createElement('canvas');a.width=W;a.height=H;const c=a.getContext('2d');c.imageSmoothingEnabled=false;S[id](c);
 c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(20,10,30,.28)');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
 const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');
 [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>x.drawImage(a,d[0],d[1]));x.globalCompositeOperation='source-in';x.fillStyle='#241628';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.drawImage(a,0,0);return cache[k]=o}
// nomes iguais aos do inventário/combate (PLBattle) para contar vitórias e liberar recompensas
const DEFS={
floresta:[{id:'slime',n:'Slime Musgoso',hp:35,atk:5,spd:42,aggro:105,t:0},{id:'lobo',n:'Lobo Sombrio',hp:50,atk:8,spd:88,aggro:140,t:1},{id:'guardiao',n:'Guardião Raiz',hp:90,atk:12,spd:46,aggro:115,t:2}],
ilha:[{id:'caranguejo',n:'Caranguejo',hp:40,atk:6,spd:62,aggro:110,t:0},{id:'pirata',n:'Pirata Fantasma',hp:65,atk:9,spd:58,aggro:135,t:1,ghost:1},{id:'tubarao',n:'Tubarão',hp:110,atk:14,spd:72,aggro:130,t:2}],
caverna:[{id:'morcego',n:'Morcego',hp:38,atk:6,spd:84,aggro:135,t:0,fly:1},{id:'golem',n:'Golem Menor',hp:75,atk:10,spd:40,aggro:110,t:1},{id:'draconete',n:'Draconete',hp:125,atk:15,spd:76,aggro:135,t:2}]};
const BOSS={
 floresta:{id:'guardiao',n:'Titã das Raízes',hp:420,atk:20,spd:54,aggro:230,t:2,boss:1},
 ilha:{id:'tubarao',n:'Leviatã Abissal',hp:520,atk:23,spd:62,aggro:240,t:2,boss:1},
 caverna:{id:'draconete',n:'Dragão Prismático',hp:650,atk:27,spd:68,aggro:250,t:2,boss:1}
};
const COUNT=[5,4,3],RANGE=[[.3,.5],[.5,.72],[.72,1]];
let M=null,map='',P=null,list=[],fx=[],atkCd=0,inv=0,flash=0,calm=0,regen=0,rng=Math.random;
const mul=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const solid=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);return tx<0||ty<0||tx>=M.W||ty>=M.H||M.sol[ty*M.W+tx]===1};
const hitbox=(x,y)=>solid(x-8,y-4)||solid(x+8,y-4)||solid(x-8,y+1)||solid(x+8,y+1);
const open=(tx,ty)=>{const f=(a,b)=>a>=0&&b>=0&&a<M.W&&b<M.H&&M.sol[b*M.W+a]!==1;return f(tx,ty)&&f(tx+1,ty)&&f(tx-1,ty)&&f(tx,ty+1)&&f(tx,ty-1)&&!(M.occ&&M.occ[ty*M.W+tx])};
function spawnBoss(){
 if(!M||list.some(e=>e.df.boss))return;
 const B=window.PLBattle;if(!B?.bossReady?.(map))return;
 const sx=M.spawn[0],sy=M.spawn[1],poi=[].concat(M.chests||[],M.passages||[],M.items||[],M.npcs||[]).filter(o=>o&&typeof o.x==='number');
 const c=[],seen=new Set(),queue=[[sx,sy]],walkable=(x,y)=>x>=1&&y>=1&&x<M.W-1&&y<M.H-1&&M.sol[y*M.W+x]!==1&&!(M.occ&&M.occ[y*M.W+x]);
 for(let qi=0;qi<queue.length;qi++){const [x,y]=queue[qi],key=x+','+y;if(seen.has(key)||!walkable(x,y))continue;seen.add(key);queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
 for(const key of seen){const [tx,ty]=key.split(',').map(Number);if(!open(tx,ty))continue;
  const dist=Math.hypot(tx-sx,ty-sy);if(dist<18)continue;
  if(poi.some(o=>Math.hypot(o.x-tx,o.y-ty)<5))continue;
  if(list.some(e=>Math.hypot(e.x/T-tx,e.y/T-ty)<5))continue;
  c.push({tx,ty,dist});
 }
 c.sort((a,b)=>b.dist-a.dist);if(!c.length)return;
 const q=c[0],df=BOSS[map];if(!df)return;
 const e=mk(df,q.tx*T+16,(q.ty+1)*T-6);e.hx=e.x;e.hy=e.y;e.st='boss-hidden';e.wait=0;list.push(e);
}
function start(m,id,seed,p){stop();M=m;map=id;P=p;list=[];fx=[];atkCd=inv=flash=calm=0;rng=mul((seed||1)^0x9e3779b9);
 const defs=DEFS[id];if(!defs||!M.sol)return;const sx=M.spawn[0],sy=M.spawn[1],c=[];
 for(let ty=2;ty<M.H-2;ty++)for(let tx=2;tx<M.W-2;tx++)if(open(tx,ty)){const d=Math.hypot(tx-sx,ty-sy);if(d>=14)c.push([tx,ty,d])}
 c.sort((a,b)=>a[2]-b[2]);const poi=[].concat(M.chests||[],M.passages||[],M.items||[],M.npcs||[]).filter(o=>o&&typeof o.x==='number');
 defs.forEach(df=>{const[lo,hi]=RANGE[df.t],a=c.slice(Math.floor(lo*c.length),Math.floor(hi*c.length));
  for(let n=0;n<COUNT[df.t]&&a.length;n++){for(let k=0;k<400;k++){const q=(k<250?a:c)[Math.floor(rng()*(k<250?a:c).length)];
   if(list.some(e=>Math.hypot(e.hx/T-q[0],e.hy/T-q[1])<6))continue;if(poi.some(o=>Math.hypot(o.x-q[0],o.y-q[1])<4))continue;
   list.push(mk(df,q[0]*T+16,(q[1]+1)*T-6));break}}});spawnBoss()}
function mk(df,x,y){return{df,x,y,hx:x,hy:y,hp:df.hp,max:df.hp,st:'patrol',tx:x,ty:y,wait:rng()*2,cd:0,wind:0,fl:0,face:1,deadT:0,ph:rng()*6,mv:0}}
function stop(){M=null;P=null;list=[];fx=[]}
function step(e,dx,dy,dt){const l=Math.hypot(dx,dy);if(l<.01)return false;const v=e.df.spd*(e.st==='return'?1.3:1)*dt,vx=dx/l*v,vy=dy/l*v;let m=false;
 if(!hitbox(e.x+vx,e.y)){e.x+=vx;m=true}if(!hitbox(e.x,e.y+vy)){e.y+=vy;m=true}if(Math.abs(dx)>2)e.face=dx>0?1:-1;return m}
const txt=(x,y,s,col)=>fx.push({k:'t',x,y,s,col,t:0,life:.9});
function hurtPlayer(e){const B=window.PLBattle;if(!B||!B.hurt||inv>0)return;const dmg=Math.max(2,Math.round(e.df.atk*.8));inv=.8;flash=.5;calm=0;txt(P.x,P.y-30,'-'+dmg,'#ff6a5a');
 if(B.hurt(dmg)){txt(P.x,P.y-44,'Você desmaiou!','#fff');P.x=M.spawn[0]*T+16;P.y=(M.spawn[1]+1)*T-6;list.forEach(o=>{if(o.st!=='dead'){o.st='return';o.wind=0}})}}
function update(dt,p,now){if(!M)return;P=p;spawnBoss();const bm=document.getElementById('battleInventoryModal');
 if(document.getElementById('plQuestModal')||(bm&&!bm.hidden&&!bm.classList.contains('live')))return;
 atkCd=Math.max(0,atkCd-dt);inv=Math.max(0,inv-dt);flash=Math.max(0,flash-dt);calm+=dt;fx=fx.filter(f=>(f.t+=dt)<f.life);
 const B=window.PLBattle;if(calm>8&&B&&B.heal){regen+=dt;if(regen>2){regen=0;B.heal(1)}}
 list.forEach(e=>{e.fl=Math.max(0,e.fl-dt);e.cd=Math.max(0,e.cd-dt);e.mv=0;
  if(e.st==='dead'){if(e.df.boss)return;e.deadT-=dt;if(e.deadT<=0&&Math.hypot(P.x-e.hx,P.y-e.hy)>220){e.hp=e.max;e.x=e.hx;e.y=e.hy;e.st='patrol';e.wait=1}return}
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),home=Math.hypot(e.x-e.hx,e.y-e.hy);
  if(e.st==='patrol'){if(d<e.df.aggro){e.st='chase';return}
   if(e.wait>0){e.wait-=dt;return}if(Math.hypot(e.tx-e.x,e.ty-e.y)<6){e.wait=1+rng()*2;const a=rng()*6.283,r=30+rng()*70;const nx=e.hx+Math.cos(a)*r,ny=e.hy+Math.sin(a)*r;if(!hitbox(nx,ny)){e.tx=nx;e.ty=ny}else{e.tx=e.x;e.ty=e.y}return}
   e.mv=step(e,e.tx-e.x,e.ty-e.y,dt*.55)?1:0;if(!e.mv){e.tx=e.x;e.ty=e.y}}
  else if(e.st==='chase'){if(home>300||d>e.df.aggro*2.4){e.st='return';return}
   if(d>22)e.mv=step(e,dx,dy,dt)?1:0;else if(e.cd<=0){e.st='wind';e.wind=.5}}
  else if(e.st==='wind'){e.wind-=dt;if(e.wind<=0){if(d<34)hurtPlayer(e);e.cd=1.2;e.st='chase'}}
  else if(e.st==='return'){e.mv=step(e,e.hx-e.x,e.hy-e.y,dt)?1:0;e.hp=Math.min(e.max,e.hp+e.max*.1*dt);if(home<8){e.st='patrol';e.wait=1}else if(d<e.df.aggro*.7&&home<220)e.st='chase'}})}
function kill(e){e.st='dead';e.deadT=90;const B=window.PLBattle,loot=e.df.boss?(B&&B.grantBoss?B.grantBoss(map,e.x,e.y):'CHEFE DERROTADO'): (B&&B.grant?B.grant(map,e.df.n,e.x,e.y):'');txt(e.x,e.y-34,e.df.boss?'CHEFE DERROTADO!':(loot?'+ '+loot:'Derrotado!'),'#ffe27a');
 for(let i=0;i<8;i++)fx.push({k:'p',x:e.x,y:e.y-14,vx:(rng()-.5)*90,vy:-30-rng()*50,t:0,life:.5})}
function attack(){if(!M)return false;if(atkCd>0)return true;const B=window.PLBattle,sel=B.getSlots()[B.getSelected()],bow=!!sel&&(sel.id==='arco'||sel.id==='flecha'),f=P.face||1;
 const alive=list.filter(e=>e.st!=='dead'),inFront=e=>(e.x-P.x)*f>-12;let tg;
 if(bow){tg=alive.filter(e=>inFront(e)&&Math.abs(e.y-P.y)<36&&Math.abs(e.x-P.x)<190).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x)).slice(0,1);if(!tg.length){txt(P.x,P.y-30,'Sem alvo','#fff');atkCd=.3;return true}}
 else tg=alive.filter(e=>Math.hypot(e.x-P.x,e.y-P.y)<54&&inFront(e));
 const dmg=B.worldDamage(bow);if(!dmg){atkCd=.3;return true}atkCd=bow?.6:.38;calm=0;
 fx.push(bow?{k:'a',x:P.x,y:P.y-16,f,t:0,life:.18,len:tg[0]?Math.abs(tg[0].x-P.x):120}:{k:'s',f,t:0,life:.16});
 tg.forEach(e=>{e.hp-=dmg;e.fl=.15;txt(e.x,e.y-28,'-'+dmg,'#fff');if(e.st==='patrol'||e.st==='return')e.st='chase';
  const kx=Math.sign(e.x-P.x||f)*14;if(!hitbox(e.x+kx,e.y))e.x+=kx;if(e.hp<=0)kill(e)});return true}
function draw(ctx,sc,ox,oy,now){if(!M)return;ctx.save();ctx.setTransform(sc,0,0,sc,-ox,-oy);ctx.imageSmoothingEnabled=false;const t=now/1000,vx0=ox/sc-60,vy0=oy/sc-60,vx1=vx0+ctx.canvas.width/sc+120,vy1=vy0+ctx.canvas.height/sc+120;
 list.filter(e=>e.st!=='dead'&&e.st!=='boss-hidden'&&(!e.df.boss||Math.hypot(P.x-e.x,P.y-e.y)<190)&&e.x>vx0&&e.x<vx1&&e.y>vy0&&e.y<vy1).sort((a,b)=>a.y-b.y).forEach(e=>{const df=e.df,mv=e.mv?1:0,ph=t*(mv?9:3)+e.ph,fly=df.fly?10+Math.sin(t*4+e.ph)*3:0,bob=df.fly?0:(mv?Math.abs(Math.sin(ph))*-2.5:0);
  let sx=df.boss?1.65:.9,sy=df.boss?1.65:.9;if(df.id==='slime'){sy*=1+Math.sin(ph)*.08;sx*=1-Math.sin(ph)*.08}if(df.fly)sx*=.88+Math.abs(Math.sin(t*16+e.ph))*.2;
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(e.x,e.y,12-fly*.2,3.5,0,0,7);ctx.fill();
  ctx.save();ctx.translate(e.x+(e.st==='wind'?Math.sin(t*60)*1.5:0),e.y+bob-fly);ctx.scale(e.face*sx,sy);if(df.ghost)ctx.globalAlpha=.82;
  ctx.drawImage(build(df.id,df.boss?'#ffd34e':undefined),-20,-37);if(e.fl>0){ctx.globalAlpha=.75;ctx.drawImage(build(df.id,'#ffffff'),-20,-37)}else if(e.st==='wind'){ctx.globalAlpha=.35+.25*Math.sin(t*30);ctx.drawImage(build(df.id,'#ff3a2a'),-20,-37)}ctx.restore();
  if(df.boss){ctx.fillStyle='#ffe27a';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(df.n,e.x,e.y-67)}if(e.st==='wind'){ctx.fillStyle='#ff4a3a';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('!',e.x,e.y-48-fly)}
  if(e.hp<e.max||e.st==='chase'||e.st==='wind'){const w=df.boss?54:28,x=e.x-w/2,y=e.y-(df.boss?72:42)-fly;ctx.fillStyle='#000a';ctx.fillRect(x-1,y-1,w+2,6);ctx.fillStyle='#3b1a1a';ctx.fillRect(x,y,w,4);ctx.fillStyle=e.hp/e.max>.4?'#5fd46a':'#f0a030';ctx.fillRect(x,y,Math.max(0,w*e.hp/e.max),4)}});
 fx.forEach(f=>{const k=f.t/f.life;ctx.save();
  if(f.k==='t'){ctx.globalAlpha=1-k*k;ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(f.s,f.x,f.y-k*22);ctx.fillStyle=f.col;ctx.fillText(f.s,f.x,f.y-k*22)}
  else if(f.k==='p'){ctx.globalAlpha=1-k;ctx.fillStyle='#fff';ctx.fillRect(f.x+f.vx*f.t,f.y+f.vy*f.t+60*f.t*f.t,3,3)}
  else if(f.k==='s'){ctx.globalAlpha=1-k;ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();const cx=P.x+f.f*8,cy=P.y-14;ctx.arc(cx,cy,30,f.f>0?-1.1+k*.6:Math.PI-.5-k*.6,f.f>0?.5+k*.6:Math.PI+1.1-k*.6+.0);ctx.stroke()}
  else if(f.k==='a'){ctx.globalAlpha=1-k;ctx.fillStyle='#ffe9a8';ctx.fillRect(f.f>0?f.x+f.len*k:f.x-f.len*k-10,f.y,10,2)}
  ctx.restore()});ctx.restore()}
function hud(ctx,cvs){if(!M)return;const B=window.PLBattle;if(!B||!B.getHP)return;const[hp,mx]=B.getHP(),u=Math.max(1,Math.min(cvs.width,cvs.height)/360);ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(flash>0){ctx.fillStyle='rgba(220,30,30,'+flash*.5+')';ctx.fillRect(0,0,cvs.width,cvs.height)}
 const w=130*u,h=14*u,x=14*u,y=80*u,r=Math.max(0,Math.min(1,hp/mx));ctx.fillStyle='#000a';ctx.fillRect(x-2*u,y-2*u,w+4*u,h+4*u);ctx.fillStyle='#3b1a1a';ctx.fillRect(x,y,w,h);ctx.fillStyle=r>.5?'#5fd46a':r>.25?'#f0b030':'#e0453a';ctx.fillRect(x,y,w*r,h);
 ctx.fillStyle='#fff';ctx.font='bold '+10*u+'px sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText('♥ '+Math.max(0,Math.round(hp))+'/'+mx,x+5*u,y+h/2+u*.5);
 const boss=list.find(e=>e.df.boss&&e.st!=='dead'&&e.st!=='boss-hidden'&&Math.hypot(P.x-e.x,P.y-e.y)<220);
 if(boss){const bw=Math.min(cvs.width*.55,300*u),bx=(cvs.width-bw)/2,by=18*u;ctx.fillStyle='#160f1d';ctx.fillRect(bx-3*u,by-3*u,bw+6*u,18*u);ctx.fillStyle='#5b2020';ctx.fillRect(bx,by,bw,12*u);ctx.fillStyle='#d9a832';ctx.fillRect(bx,by,bw*Math.max(0,boss.hp/boss.max),12*u);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold '+10*u+'px sans-serif';ctx.fillText(boss.df.n,bx+bw/2,by-5*u)}
 ctx.restore()}
window.PLEnemies={start,stop,update,draw,hud,attack,active:()=>!!M&&list.length>0,build,_dbg:()=>({list,P,M})};
})();
