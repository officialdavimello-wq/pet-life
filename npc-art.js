(()=>{'use strict';
// NPCs em pixel art 2D (mesmo estilo chunky dos pets): sprite 48x64 com contorno, sombreamento e animação leve.
const W=48,H=64,cache={};
const R=(c,x,y,a,b,f)=>{c.fillStyle=f;c.fillRect(x,y,a,b)};
const E=(c,cx,cy,rx,ry,f)=>{c.fillStyle=f;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));c.fillRect(cx-w,cy+y,w*2,1)}};
const face=(c,y,skin,eye)=>{R(c,19,y,3,4,eye);R(c,27,y,3,4,eye);R(c,19,y,1,1,'#fff');R(c,27,y,1,1,'#fff');R(c,16,y+4,3,2,'#ff9fa8aa');R(c,30,y+4,3,2,'#ff9fa8aa')};
const body={
fada(c){const skin='#f8d2b0';
 R(c,20,50,3,8,skin);R(c,25,50,3,8,skin);R(c,19,57,5,3,'#e66fa0');R(c,24,57,5,3,'#e66fa0');
 E(c,24,47,13,6,'#5cc994');E(c,24,45,11,7,'#7fe0b0');for(let i=0;i<5;i++)R(c,12+i*5,50,3,3,'#5cc994');
 R(c,19,34,10,11,'#7fe0b0');R(c,19,41,10,2,'#ffd86a');R(c,15,36,4,10,skin);R(c,29,36,4,10,skin);
 R(c,33,30,2,15,'#c8914d');R(c,32,26,4,1,'#ffe27a');R(c,33,24,2,5,'#ffe27a');R(c,31,26,6,2,'#fff1a8');
 E(c,24,26,13,13,'#c75fc4');R(c,12,26,4,14,'#c75fc4');R(c,32,26,4,14,'#c75fc4');
 E(c,24,24,10,10,skin);R(c,12,22,3,3,skin);R(c,33,22,3,3,skin);
 E(c,24,17,11,5,'#e58ae0');R(c,13,17,3,8,'#e58ae0');R(c,32,17,3,8,'#e58ae0');
 face(c,24,skin,'#3a2a5a');R(c,23,30,3,1,'#c0505f');
 R(c,18,12,3,3,'#ffe27a');R(c,23,10,3,3,'#fff');R(c,28,12,3,3,'#ffe27a');R(c,22,13,5,2,'#6ed39a')},
marujo(c){const skin='#e8b48a';
 R(c,19,49,4,9,'#244f75');R(c,25,49,4,9,'#244f75');R(c,18,57,6,4,'#3a2518');R(c,24,57,6,4,'#3a2518');
 R(c,17,34,14,14,'#f0f0f0');R(c,17,37,14,2,'#2f5f9a');R(c,17,43,14,2,'#2f5f9a');R(c,17,34,4,14,'#7a3b2a');R(c,27,34,4,14,'#7a3b2a');
 R(c,17,46,14,3,'#4a2f1d');R(c,22,46,4,3,'#ffd36a');R(c,13,35,4,12,'#f0f0f0');R(c,31,35,4,12,'#f0f0f0');R(c,13,46,4,3,skin);R(c,31,46,4,3,skin);R(c,35,45,2,5,'#b9c3cc');R(c,34,49,4,1,'#b9c3cc');
 E(c,24,25,9,9,skin);E(c,24,31,8,5,'#6b3f26');R(c,22,29,5,1,'#e8b48a');
 R(c,19,22,3,3,'#2a2a2a');R(c,19,22,1,1,'#fff');R(c,26,20,5,4,'#1c1c24');R(c,18,19,14,1,'#1c1c24');R(c,22,26,3,2,'#d99872');
 E(c,24,15,14,4,'#2b2b3a');R(c,16,8,16,8,'#2b2b3a');R(c,15,14,18,2,'#d8b24a');R(c,22,10,4,3,'#f4f4f4');R(c,22,13,1,1,'#2b2b3a');R(c,25,13,1,1,'#2b2b3a')},
miner(c){const skin='#e8b08a';
 R(c,19,49,4,9,'#3f6fa8');R(c,25,49,4,9,'#3f6fa8');R(c,18,57,6,4,'#3a2f27');R(c,24,57,6,4,'#3a2f27');
 R(c,17,34,14,8,'#c9573c');R(c,18,40,12,10,'#3f6fa8');R(c,19,34,3,7,'#3f6fa8');R(c,27,34,3,7,'#3f6fa8');R(c,22,43,4,3,'#2d527e');R(c,23,44,2,1,'#ffd36a');
 R(c,13,35,4,11,'#c9573c');R(c,31,35,4,11,'#c9573c');R(c,13,45,4,4,'#7a5a3a');R(c,31,45,4,4,'#7a5a3a');
 R(c,35,26,2,26,'#8b5a2b');R(c,29,25,14,3,'#aab6c2');R(c,29,25,3,7,'#aab6c2');R(c,40,25,3,6,'#aab6c2');
 R(c,10,38,4,12,'#6b4a2e');
 E(c,24,26,8,8,skin);R(c,17,29,14,3,'#5a3b24');R(c,19,23,3,4,'#2a2a2a');R(c,27,23,3,4,'#2a2a2a');R(c,19,23,1,1,'#fff');R(c,27,23,1,1,'#fff');R(c,22,26,4,2,'#d99872');
 E(c,24,17,11,8,'#f2c230');R(c,13,18,22,3,'#d9a521');R(c,21,9,6,5,'#fff6b0');R(c,21,9,6,1,'#d9a521');R(c,23,6,2,3,'#d9a521')}};
function build(id){if(cache[id])return cache[id];const fn=body[id]||body.miner;
 const a=document.createElement('canvas');a.width=W;a.height=H;const c=a.getContext('2d');c.imageSmoothingEnabled=false;fn(c);
 c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(.55,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,10,40,.26)');c.fillStyle=g;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
 const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');
 [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>x.drawImage(a,d[0],d[1]));x.globalCompositeOperation='source-in';x.fillStyle='#2a1b2e';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.drawImage(a,0,0);
 return cache[id]=o}
function draw(ctx,id,x,y,now){const sp=build(id),s=.78,t=now/1000,bob=id==='fada'?Math.sin(t*3)*2.5-4:Math.sin(t*2)*.8;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,1,13-(id==='fada'?bob*-.6:0),3.5,0,0,7);ctx.fill();
 ctx.translate(0,bob);
 if(id==='fada'){const f=.8+.2*Math.sin(t*14);[[-1],[1]].forEach(([d])=>{ctx.save();ctx.translate(d*14,-30);ctx.rotate(d*.25);ctx.fillStyle='rgba(168,230,255,.72)';ctx.beginPath();ctx.ellipse(0,0,9,15*f,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,190,240,.6)';ctx.beginPath();ctx.ellipse(d*1,5,5,8*f,0,0,7);ctx.fill();ctx.strokeStyle='#ffffffaa';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-12*f);ctx.lineTo(0,12*f);ctx.stroke();ctx.restore()})}
 ctx.drawImage(sp,-24,-60);
 if(id==='fada'){for(let i=0;i<4;i++){const p=t*1.6+i*1.6,a=1-((p%2)/2);ctx.fillStyle=`rgba(255,240,150,${a})`;ctx.fillRect(Math.round(10+Math.sin(p*3+i)*14),Math.round(-52+(p%2)*40),2,2)}}
 if(id==='miner'){const g=ctx.createRadialGradient(0,-50,2,0,-50,26);g.addColorStop(0,`rgba(255,246,176,${.5+.15*Math.sin(t*4)})`);g.addColorStop(1,'rgba(255,246,176,0)');ctx.fillStyle=g;ctx.fillRect(-30,-80,60,60)}
 ctx.restore()}
function portrait(id){const k='p_'+id;if(cache[k])return cache[k];const sp=build(id),c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 const g=x.createLinearGradient(0,0,0,96);g.addColorStop(0,'#fff3d6');g.addColorStop(1,'#e9c98e');x.fillStyle=g;x.fillRect(0,0,96,96);x.drawImage(sp,6,2,36,38,0,0,96,96);return cache[k]=c.toDataURL()}
window.PLNpcArt={draw,portrait,build};
})();
