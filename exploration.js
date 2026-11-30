/* Exploração cooperativa do Pet Life v8.34 — mundo 2D em pixel art. Exige sala online ativa.
   Render em resolução real do aparelho, escala uniforme (nunca estica), câmera com tiles inteiros. */
(()=>{'use strict';
const $=id=>document.getElementById(id),Art=window.PLArt,Mp=window.PLExploreMaps,T=32,A=2,hash=Mp.hash,claimKey=(m,t)=>m+':'+visitSeed+':'+t;
let active=false,mapId='',visitSeed=0,M=null,cvs=null,ctx=null,raf=0,lastSend=0,lastT=0,peers={},keys={},touch={x:0,y:0},mode='top',trans=null,camInit=true;
let nearChest=-1,nearPassage=-1,nearNpc=-1,room=0,burst=0,sideChest=-1,sideExit=false,banner=null,seenPoi={},dpr=1,cw=0,ch=0,tileDev=64,sc=2,OX=0,OY=0,hintTxt='',lastTile=-1,jumpHeld=false,portalAct=.3,jumpBtn=null;
const cam={x:0,y:0},P={x:0,y:0,face:1,mv:0,vy:0,air:false},SP=118,petCache=new Map(),glowC={},lc=document.createElement('canvas');
let mobs=[],mobCanvas={},mobAttackAt=0,mobFX=[],mobHP=100,mobMax=100,mobCooldown=0,mobBossFound=false,mobKills=0;
const api=()=>window.__plOnline&&window.__plOnline.connected()&&window.__plExploreAPI&&window.__plExploreAPI.ready();
const X=()=>window.__plExploreAPI;
function open(){if(!api()){alert('Entre primeiro em uma sala online pelo botão Sala.');return}$('exploreModal').hidden=false;$('exploreSelect').hidden=false;$('exploreGame').hidden=true}
function fit(){
 if(!cvs)return;const r=cvs.getBoundingClientRect();cw=Math.max(200,r.width);ch=Math.max(200,r.height);dpr=Math.min(3,window.devicePixelRatio||1);
 cvs.width=Math.round(cw*dpr);cvs.height=Math.round(ch*dpr);
 const td=Math.min(cw,ch)/9*dpr,k0=Math.max(1,Math.floor(td/64)),k=(64*(k0+1))/td<td/(64*k0)?k0+1:k0;
 tileDev=64*k;sc=tileDev/32;ctx.imageSmoothingEnabled=true;petCache.clear();lc.width=Math.ceil(cvs.width/4);lc.height=Math.ceil(cvs.height/4);camInit=true}
function start(id){
 if(!api()||!Mp.DEFS[id])return;
 if(window.__plProgressBridge?.track)window.__plProgressBridge.track('explore_enter',{map:id});
 $('exploreModal').hidden=false;$('exploreModal').classList.add('exploration-active');mapId=id;visitSeed=window.__plOnline.exploreSeed?window.__plOnline.exploreSeed(id):0;if(!visitSeed)visitSeed=(Math.floor(Math.random()*2147483646)+1)>>>0;M=Mp.build(id,visitSeed);if(window.__plOnline.setExploreWorld)window.__plOnline.setExploreWorld(id,visitSeed);mode='top';trans=null;room=0;
 P.x=M.spawn[0]*T+16;P.y=(M.spawn[1]+1)*T-6;nearNpc=-1;P.face=1;P.vy=0;P.air=false;peers={};active=true;seenPoi={};lastTile=-1;banner=null;
 $('exploreSelect').hidden=true;$('exploreGame').hidden=false;$('exploreMapTitle').textContent=M.def.name;const mapbar=$('exploreHint');if(mapbar&&M.def.subtitle)mapbar.textContent=M.def.subtitle;
 cvs=$('exploreCanvas');ctx=cvs.getContext('2d');cvs.style.touchAction='none';M.seen.getContext('2d').clearRect(0,0,M.W,M.H);
 fit();requestAnimationFrame(fit);setTimeout(fit,250);ensureJump();initMobs();ensureMobButtons();if(raf)cancelAnimationFrame(raf);lastT=performance.now();raf=requestAnimationFrame(loop)}
function stop(){
 if(active&&window.__plOnline&&window.__plOnline.connected())window.__plOnline.sendExplore({map:'leave',x:0,y:0});
 active=false;if(window.__plOnline&&window.__plOnline.setExploreWorld)window.__plOnline.setExploreWorld('',0);if(raf)cancelAnimationFrame(raf);raf=0;$('exploreModal').hidden=true;$('exploreModal').classList.remove('exploration-active');keys={};touch={x:0,y:0};jumpHeld=false}
function ensureJump(){if(jumpBtn)return;const a=document.querySelector('.explore-actions');if(!a)return;jumpBtn=document.createElement('button');jumpBtn.id='exploreJump';jumpBtn.type='button';jumpBtn.className='explore-interact explore-jump';jumpBtn.hidden=true;jumpBtn.innerHTML='<span>⤒</span><small>PULAR</small>';a.insertBefore(jumpBtn,a.firstChild);
 jumpBtn.addEventListener('pointerdown',e=>{e.preventDefault();jumpHeld=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>jumpBtn.addEventListener(ev,()=>{jumpHeld=false}))}

/* ---------- pets: cache em resolução inteira, sem a sombra clara embutida ---------- */
function petImg(type,worn,level){
 const s=tileDev/64,key=type+'|'+worn.join(',')+'|'+level+'|'+s;let c=petCache.get(key);if(c)return c;
 const w=Math.round(256*s),h=Math.round(352*s);c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=true;
 X().drawPet(x,type,128*s,224*s,2*s,worn,level);
 const id=x.getImageData(0,0,w,h),d=id.data;for(let i=0;i<d.length;i+=4)if(d[i]===119&&d[i+1]===152&&d[i+2]===138)d[i+3]=0;x.putImageData(id,0,0);
 if(petCache.size>40)petCache.clear();petCache.set(key,c);return c}
function drawPet(type,worn,level,wx,wy,face,alpha,label,moving,now,self){
 const s=tileDev/64,img=petImg(type,worn||[],level||1);
 ctx.save();ctx.globalAlpha=.3*(alpha===undefined?1:alpha);ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(wx,wy-1,13,4.5,0,0,7);ctx.fill();ctx.restore();
 const hop=moving?Math.abs(Math.sin(now/95))*2:0,dx=Math.round(wx*sc-OX),dy=Math.round((wy-hop)*sc-OY);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);if(alpha!==undefined)ctx.globalAlpha=alpha;
 if(face<0){ctx.translate(dx,0);ctx.scale(-1,1);ctx.drawImage(img,-64*s,dy-164*s,128*s,176*s)}else ctx.drawImage(img,dx-64*s,dy-164*s,128*s,176*s);
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
 if(label){ctx.font='bold '+Math.round(11*dpr)+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=Math.max(2,dpr*2);ctx.strokeStyle='rgba(8,14,12,.9)';ctx.fillStyle=self?'#ffe9a0':'#fff';const ly=dy-(type==='rabbit'?152:124)*s;ctx.strokeText(label,dx,ly);ctx.fillText(label,dx,ly)}
 ctx.restore()}

/* ---------- efeitos ---------- */
function glowTex(c,peak){const k=c+'|'+peak;if(glowC[k])return glowC[k];const[cc,x]=Art.cv(64,64),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${c},${peak})`);g.addColorStop(.45,`rgba(${c},${peak*.4})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);return glowC[k]=cc}
function glow(wx,wy,r,c,a){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.imageSmoothingEnabled=true;ctx.drawImage(glowTex(c,.6),wx-r,wy-r,r*2,r*2);ctx.restore()}
function drawFx(p,f,now){
 const s=p.s,gx=p.x-s.ax*A+f.x*A,gy=p.y-(s.ay+1)*A+f.y*A;
 if(f.t==='glow')glow(gx,gy,f.r,f.c,.5+.14*Math.sin(now/420+p.x*.05));
 else if(f.t==='fire'){const h=7+Math.sin(now/90)*2+Math.sin(now/53);ctx.fillStyle='#e0561e';ctx.fillRect(gx-5,gy-h,10,h);ctx.fillStyle='#ff9a2a';ctx.fillRect(gx-3,gy-h-3,6,h);ctx.fillStyle='#ffe070';ctx.fillRect(gx-1,gy-h-6,2,h-2);glow(gx,gy-6,70,'255,150,60',.6+.1*Math.sin(now/110))}
 else if(f.t==='smoke'){for(let k=0;k<3;k++){const t=((now/2600)+k/3)%1;ctx.globalAlpha=(1-t)*.3;ctx.fillStyle='#e8e8f0';ctx.beginPath();ctx.arc(gx+Math.sin(t*6+k)*4,gy-t*30,3+t*5,0,7);ctx.fill()}ctx.globalAlpha=1}
 else if(f.t==='sparkle'){const a=.5+.5*Math.sin(now/200+gx);ctx.fillStyle=`rgba(255,255,255,${a})`;ctx.fillRect(gx-1,gy-5,2,10);ctx.fillRect(gx-5,gy-1,10,2)}}
function drawPortal(p,now){
 const s=p.s,q=s.portal,px=p.x-s.ax*A+q.x*A,py=p.y-(s.ay+1)*A+q.y*A,w=q.w*A,h=q.h*A,c=p.portalColor||'110,230,255',act=p.act===undefined?.3:p.act,a=.25+.75*act;
 ctx.save();ctx.beginPath();ctx.moveTo(px,py+h);ctx.lineTo(px,py+16);ctx.quadraticCurveTo(px,py,px+w/2,py);ctx.quadraticCurveTo(px+w,py,px+w,py+16);ctx.lineTo(px+w,py+h);ctx.closePath();ctx.clip();
 const g=ctx.createLinearGradient(0,py,0,py+h);g.addColorStop(0,`rgba(${c},${.18*a})`);g.addColorStop(1,`rgba(${c},${.85*a})`);ctx.fillStyle=g;ctx.fillRect(px,py,w,h);
 for(let k=0;k<7;k++){const yy=py+((now/38+k*h/7)%h);ctx.fillStyle=`rgba(255,255,255,${.3*a})`;ctx.fillRect(px+6+Math.sin(now/260+k*1.7)*8,Math.round(yy),w-12-Math.abs(Math.sin(now/310+k))*10,2)}
 ctx.restore();glow(px+w/2,py+h*.55,110*(.4+.6*act),c,.55*a);
 if(act>.5)for(let k=0;k<6;k++){const t=((now/1400)+k/6)%1;ctx.fillStyle=`rgba(${c},${(1-t)*.9})`;ctx.fillRect(Math.round(px+6+((k*37)%(w-12))),Math.round(py+h-t*h),2,2)}}
function star(wx,wy,a){ctx.fillStyle=`rgba(255,250,200,${a})`;ctx.fillRect(Math.round(wx)-1,Math.round(wy)-4,2,8);ctx.fillRect(Math.round(wx)-4,Math.round(wy)-1,8,2)}

/* ---------- mapa de cima ---------- */
const nbT=(x,y)=>[M.atlasGT(x,y-1),M.atlasGT(x+1,y),M.atlasGT(x,y+1),M.atlasGT(x-1,y),M.atlasGT(x+1,y-1),M.atlasGT(x+1,y+1),M.atlasGT(x-1,y+1),M.atlasGT(x-1,y-1)];
function tileC(x,y,fr){const a=M.tc[fr],i=y*M.W+x;return a[i]||(a[i]=M.atlas.tile(M.g[i],x,y,nbT(x,y),fr))}
function blocked(x,y){const tx=Math.floor(x/T),ty=Math.floor(y/T);return tx<0||ty<0||tx>=M.W||ty>=M.H||M.sol[ty*M.W+tx]===1}
const hit=(x,y)=>blocked(x-9,y-6)||blocked(x+9,y-6)||blocked(x-9,y+1)||blocked(x+9,y+1)||blocked(x,y-3);
/* Criaturas persistentes do mapa: patrulha, alerta, perseguição, golpes e animações. */
const mobDefs={floresta:[['Slime',38,6,'#62d978'],['Lobo Sombrio',58,9,'#727b9c'],['Slime Folha',46,7,'#8ccf49']],ilha:[['Caranguejo',48,7,'#e66c57'],['Pirata Fantasma',68,10,'#8a84bd'],['Tubarão',105,13,'#4c9ec3']],caverna:[['Morcego',42,6,'#8774c9'],['Golem',82,11,'#8c9a9b'],['Draconete',118,14,'#e48b53']]};
const bossDefs={floresta:['Guardião da Raiz',210,18,'#519b48'],ilha:['Rei Abissal',250,21,'#317dba'],caverna:['Dragão Prismático',290,24,'#b16be0']};
function initMobs(){mobs=[];mobFX=[];mobBossFound=false;mobHP=mobMax=100;mobKills=0;const list=mobDefs[mapId]||mobDefs.floresta;let seed=(visitSeed^hash(mapId+'mobs'))>>>0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<8;i++){let x,y,tries=0;do{x=(2+rand()*(M.W-4))*T;y=(2+rand()*(M.H-4))*T;tries++}while((blocked(x,y)||Math.hypot(x-P.x,y-P.y)<190)&&tries<180);if(tries>=180)continue;const d=list[i%list.length];mobs.push({id:'m'+i,name:d[0],hp:d[1],max:d[1],dmg:d[2],color:d[3],x,y,homeX:x,homeY:y,face:1,state:'idle',phase:rand()*6.28,alert:0,attack:0,hit:0,dead:0,patrol:rand()*6.28})}}
function mobSprite(type,color){const key=type+'|'+color;if(mobCanvas[key])return mobCanvas[key];const c=document.createElement('canvas');c.width=128;c.height=128;const q=c.getContext('2d');q.lineJoin='round';q.lineWidth=5;q.strokeStyle='#273343';q.fillStyle=color;
 // Body silhouette and lively proportions: soft shaded blob, ears, eyes and accent marks.
 if(/Lobo|Pirata|Golem|Dragão|Tubarão|Guardião/.test(type)){q.beginPath();q.ellipse(64,78,42,31,0,0,Math.PI*2);q.fill();q.stroke();q.beginPath();q.moveTo(30,55);q.lineTo(20,23);q.lineTo(49,43);q.moveTo(86,44);q.lineTo(108,21);q.lineTo(103,58);q.fill();q.stroke()}else{q.beginPath();q.ellipse(64,78,40,35,0,0,Math.PI*2);q.fill();q.stroke();q.beginPath();q.moveTo(39,54);q.lineTo(31,26);q.lineTo(55,46);q.moveTo(73,46);q.lineTo(96,23);q.lineTo(89,59);q.fill();q.stroke()}
 const g=q.createRadialGradient(43,48,5,65,78,52);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(20,30,55,.08)');q.fillStyle=g;q.beginPath();q.ellipse(64,78,37,30,0,0,Math.PI*2);q.fill();q.fillStyle='#fff';q.beginPath();q.ellipse(50,70,9,12,0,0,7);q.ellipse(78,70,9,12,0,0,7);q.fill();q.fillStyle='#273343';q.beginPath();q.arc(52,73,4,0,7);q.arc(76,73,4,0,7);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(54,70,2,0,7);q.arc(78,70,2,0,7);q.fill();q.fillStyle='#f9c7bd';q.beginPath();q.ellipse(64,87,7,5,0,0,7);q.fill();q.strokeStyle='#273343';q.lineWidth=3;q.beginPath();q.moveTo(58,94);q.quadraticCurveTo(64,100,70,94);q.stroke();q.fillStyle='rgba(255,255,255,.65)';q.beginPath();q.ellipse(38,92,7,3,-.5,0,7);q.ellipse(90,92,7,3,.5,0,7);q.fill();return mobCanvas[key]=c}
function ensureMobButtons(){if(document.getElementById('mobAttackBtn'))return;const a=document.querySelector('.explore-actions');if(!a)return;const b=document.createElement('button');b.id='mobAttackBtn';b.className='explore-interact';b.innerHTML='<span>⚔</span><small>ATACAR</small>';a.appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();attackMob()});const badge=document.createElement('div');badge.id='mobStatus';badge.style.cssText='position:absolute;left:10px;top:52px;padding:6px 10px;border-radius:10px;background:rgba(13,18,29,.76);color:#fff;font:600 12px system-ui;pointer-events:none';$('exploreGame').appendChild(badge)}
function attackMob(){if(!active||mode!=='top'||mobCooldown>0)return;let target=mobs.filter(m=>!m.dead&&Math.hypot(P.x-m.x,P.y-m.y)<70).sort((a,b)=>Math.hypot(P.x-a.x,P.y-a.y)-Math.hypot(P.x-b.x,P.y-b.y))[0];if(!target){hintTxt='Aproxime-se de uma criatura para atacar.';$('exploreHint').textContent=hintTxt;return}mobCooldown=.35;P.mv=2;P.face=target.x>=P.x?1:-1;mobAttackAt=performance.now();target.hp-=22+(window.__plExploreAPI?.level?.()||1)*1.5;target.hit=.28;mobFX.push({x:(P.x+target.x)/2,y:(P.y+target.y)/2,t:performance.now(),kind:'slash'});if(target.hp<=0){target.dead=1;target.deadAt=performance.now();mobKills++;mobFX.push({x:target.x,y:target.y,t:performance.now(),kind:'burst'});$('exploreReward').textContent='Criatura derrotada! '+target.name+' deixou moedas e materiais.';if(window.__plExploreAPI?.coins)window.__plExploreAPI.coins(12+Math.floor(Math.random()*18));if(mobKills>=3&&!mobBossFound){mobBossFound=true;spawnBoss()}}}
function spawnBoss(){const d=bossDefs[mapId]||bossDefs.floresta;let x=Math.min(M.W-3,Math.max(3,Math.floor(P.x/T)+8))*T,y=Math.min(M.H-3,Math.max(3,Math.floor(P.y/T)+4))*T;while(blocked(x,y)){x-=T;if(x<T*2)x=Math.floor(P.x/T)*T+T}mobs.push({id:'boss',name:d[0],hp:d[1],max:d[1],dmg:d[2],color:d[3],x,y,homeX:x,homeY:y,face:-1,state:'idle',phase:0,alert:0,attack:0,hit:0,dead:0,patrol:0,boss:true});banner={t:performance.now(),text:'UMA PRESENÇA SE REVELA...',sub:'👑 Chefe secreto descoberto!'};burst=performance.now()}
function updateMobs(dt,now){mobCooldown=Math.max(0,mobCooldown-dt);mobs.forEach(m=>{if(m.dead){m.deadAlpha=Math.min(1,(m.deadAlpha||0)+dt*1.7);return}m.phase+=dt*5.5;m.hit=Math.max(0,m.hit-dt);m.attack=Math.max(0,m.attack-dt);const d=Math.hypot(P.x-m.x,P.y-m.y);if(d<240)m.alert=Math.min(1,m.alert+dt*2.2);else m.alert=Math.max(0,m.alert-dt*.5);if(m.alert>.5&&d>42){m.state='chase';const speed=m.boss?46:58,dx=(P.x-m.x)/Math.max(d,1),dy=(P.y-m.y)/Math.max(d,1),nx=m.x+dx*speed*dt,ny=m.y+dy*speed*dt;if(!blocked(nx,m.y))m.x=nx;if(!blocked(m.x,ny))m.y=ny;m.face=dx>=0?1:-1}else if(m.alert<.4){m.state='idle';m.patrol+=dt;const nx=m.homeX+Math.sin(m.patrol*.65+m.phase)*30,ny=m.homeY+Math.sin(m.patrol*1.1+m.phase)*14;if(!blocked(nx,ny))m.x+=(nx-m.x)*dt*.7;if(!blocked(m.x,ny))m.y+=(ny-m.y)*dt*.7}if(d<44&&m.attack<=0){m.attack=.9;m.state='attack';mobHP=Math.max(0,mobHP-m.dmg);mobFX.push({x:P.x,y:P.y-20,t:now,kind:'hurt',amount:m.dmg});if(mobHP<=0){mobHP=45;banner={t:now,text:'Você recuou para se recuperar',sub:'❤️ Recuperou parte da vida'};mobs.forEach(o=>o.alert=0)}}});mobFX=mobFX.filter(f=>now-f.t<600);const badge=$('mobStatus');if(badge)badge.textContent=`❤️ ${mobHP}/${mobMax} · ${mobs.filter(m=>!m.dead).length} criaturas no mapa`}
function drawMobs(now){mobs.forEach(m=>{if(m.dead){const a=1-(m.deadAlpha||0);ctx.globalAlpha=a;ctx.fillStyle='rgba(255,232,130,.85)';ctx.beginPath();ctx.arc(m.x,m.y-20,8+(m.deadAlpha||0)*18,0,7);ctx.fill();ctx.globalAlpha=1;return}const bob=Math.sin(m.phase)*3,scale=m.boss?1.65:1;ctx.save();ctx.globalAlpha=1;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(m.x,m.y-1,19*scale,6*scale,0,0,7);ctx.fill();ctx.translate(m.x,m.y-50-bob);ctx.scale(m.face<0?-scale:scale,scale);ctx.drawImage(mobSprite(m.name,m.color),-32,-32,64,64);ctx.restore();if(m.alert>.35) {ctx.fillStyle='#fff';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText('!',m.x,m.y-85*scale)}const bw=m.boss?70:42;ctx.fillStyle='#282833';ctx.fillRect(m.x-bw/2,m.y-86*scale,bw,5);ctx.fillStyle=m.boss?'#d04bfa':'#5fe66e';ctx.fillRect(m.x-bw/2,m.y-86*scale,bw*m.hp/m.max,5);if(m.boss){ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(m.name,m.x,m.y-96)}});mobFX.forEach(f=>{const a=1-(now-f.t)/600;ctx.save();ctx.globalAlpha=a;ctx.translate(f.x,f.y);if(f.kind==='slash'){ctx.strokeStyle='#c9f4ff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,30,-1.1,1.2);ctx.stroke();ctx.strokeStyle='#6be5ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,38,-1,1.1);ctx.stroke()}else if(f.kind==='hurt'){ctx.fillStyle='#ff565b';ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText('-'+f.amount,0,-10)}else{for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#fff3a2':'#ffbb61';ctx.fillRect(Math.cos(i)*20,Math.sin(i)*20,3,3)}}ctx.restore()})}

function dirIn(){let x=(keys.ArrowRight||keys.d||keys.D?1:0)-(keys.ArrowLeft||keys.a||keys.A?1:0)+touch.x,y=(keys.ArrowDown||keys.s||keys.S?1:0)-(keys.ArrowUp||keys.w||keys.W?1:0)+touch.y;const l=Math.hypot(x,y);if(l<.14)return[0,0];if(l>1){x/=l;y/=l}return[x,y]}
function updateTop(dt){
 const[dx,dy]=trans?[0,0]:dirIn(),sp=SP*Math.min(1,Math.hypot(dx,dy)*1.15);
 if(dx||dy){const l=Math.hypot(dx,dy),vx=dx/l*sp*dt,vy=dy/l*sp*dt;if(!hit(P.x+vx,P.y))P.x+=vx;if(!hit(P.x,P.y+vy))P.y+=vy;if(Math.abs(dx)>.2)P.face=dx>0?1:-1;P.mv=1}else P.mv=0;updateMobs(dt,performance.now());
 const tx=Math.floor(P.x/T),ty=Math.floor((P.y-4)/T),ti=ty*M.W+tx;
 if(ti!==lastTile&&tx>=0&&ty>=0&&tx<M.W&&ty<M.H){lastTile=ti;const s=M.seen.getContext('2d');s.save();s.beginPath();s.arc(tx+.5,ty+.5,7,0,7);s.clip();s.drawImage(M.mini,0,0);s.restore()}
 const cl=X().claims();nearChest=-1;
 M.chests.forEach(c=>{if(cl.includes(claimKey(mapId,'b'+c.i)))return;if(Math.hypot(P.x-(c.x*T+16),P.y-((c.y+1)*T-8))<50)nearChest=c.i});
 M.items.forEach(it=>{if(cl.includes(claimKey(mapId,'t'+it.i)))return;if(Math.hypot(P.x-(it.x*T+16),P.y-(it.y*T+16))<26)collectItem(it.i)});
 M.pois.forEach(p=>{const d=Math.hypot(P.x-(p.x*T+16),P.y-(p.y*T+16));if(d<p.r*T&&!seenPoi[p.i]){seenPoi[p.i]=1;discover(p)}});
 nearNpc=window.PLQuests?window.PLQuests.near(P.x,P.y,mapId,M.W,M.H):-1;nearPassage=-1;M.passages.forEach((ps,i)=>{const pd=Math.hypot(P.x-ps.x,P.y-ps.y);if(pd<ps.r)nearPassage=i;const o=ps.prop.act===undefined?.3:ps.prop.act;ps.prop.act=o+((pd<260?1:.3)-o)*Math.min(1,dt*4)})}
function discover(p){
 const key=claimKey(mapId,'d'+p.i),first=!X().claims().includes(key);banner={t:performance.now(),text:p.name,sub:first?'✦ Lugar descoberto!':'Lugar conhecido'};
 if(first){X().claim(key);const n=20+hash(mapId+':poi:'+p.i)%21;X().coins(n);$('exploreReward').textContent='Lugar descoberto: '+p.name+'! +'+n+' moedas.'}}
function drawTop(now,dt){
 const vw=cvs.width/sc,vh=cvs.height/sc,WW=M.W*T,WH=M.H*T;
 let tx=P.x-vw/2,ty=P.y-vh/2+8;tx=vw>=WW?(WW-vw)/2:Math.max(0,Math.min(WW-vw,tx));ty=vh>=WH?(WH-vh)/2:Math.max(0,Math.min(WH-vh,ty));
 if(camInit){cam.x=tx;cam.y=ty;camInit=false}else{const k=Math.min(1,dt*9);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k}
 OX=Math.round(cam.x*sc);OY=Math.round(cam.y*sc);const cx=OX/sc,cy=OY/sc;
 ctx.setTransform(sc,0,0,sc,-OX,-OY);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#05070d';ctx.fillRect(cx-2,cy-2,vw+4,vh+4);
 const x0=Math.max(0,Math.floor(cx/T)),x1=Math.min(M.W-1,Math.floor((cx+vw)/T)),y0=Math.max(0,Math.floor(cy/T)),y1=Math.min(M.H-1,Math.floor((cy+vh)/T)),fr=Math.floor(now/520)%2;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)ctx.drawImage(tileC(x,y,fr),x*T,y*T,T,T);
 for(let r=y0;r<=Math.min(M.drows.length-1,y1+1);r++)M.drows[r].forEach(d=>{if(d.x<cx-20||d.x>cx+vw+20)return;ctx.drawImage(d.s.c,d.x-d.s.ax*A,d.y-(d.s.ay+1)*A,d.s.w*A,d.s.h*A)});
 drawMobs(now);const cl=X().claims(),ents=[];
 M.chests.forEach(c=>{const wx=c.x*T+16,wy=(c.y+1)*T-5;if(wx<cx-40||wx>cx+vw+40||wy<cy-40||wy>cy+vh+60)return;const found=cl.includes(claimKey(mapId,'b'+c.i)),d=Math.hypot(P.x-wx,P.y-wy),a=found?.92:Math.max(0,Math.min(1,(190-d)/70));if(a>0)ents.push({y:wy,k:'chest',c,wx,wy,found,a,d})});
 M.items.forEach(it=>{if(cl.includes(claimKey(mapId,'t'+it.i)))return;const wx=it.x*T+16,wy=it.y*T+24;if(wx<cx-30||wx>cx+vw+30||wy<cy-30||wy>cy+vh+40)return;ents.push({y:wy,k:'item',it,wx,wy})});
 if(window.PLQuests){window.PLQuests.draw(ctx,sc,OX,OY,now,mapId,M.W,M.H);}
 Object.values(peers).forEach(p=>{
   if(p.map!==mapId)return;
   if(p.dx===undefined){p.dx=p.x;p.dy=p.y;p.lastX=p.x;p.lastY=p.y;p.mv=false}
   const moved=Math.hypot(p.x-(p.lastX??p.x),p.y-(p.lastY??p.y))>1;
   p.lastX=p.x;p.lastY=p.y;if(moved)p.mvUntil=now+240;p.mv=now<(p.mvUntil||0);
   const ox=p.dx;p.dx+=(p.x-p.dx)*Math.min(1,dt*12);p.dy+=(p.y-p.dy)*Math.min(1,dt*12);
   if(Math.abs(p.dx-ox)>.05)p.face=p.dx>ox?1:-1;
   ents.push({y:p.dy,k:'peer',p,mv:p.mv});
  });
 ents.push({y:P.y,k:'me'});ents.sort((a,b)=>a.y-b.y);
 let ei=0,meDrawn=false,covered=false;const ap=X();
 const drawEnt=e=>{
  if(e.k==='chest'){const s=e.found?M.S.chestO:M.S.chest;ctx.globalAlpha=.25*e.a;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(e.wx,e.wy-1,12,4,0,0,7);ctx.fill();ctx.globalAlpha=e.a;ctx.drawImage(s.c,e.wx-s.ax*A,e.wy-(s.ay+1)*A,s.w*A,s.h*A);ctx.globalAlpha=1}
  else if(e.k==='item'){const s=M.S.items[e.it.kind],b=Math.sin(now/300+e.it.i)*2.5;ctx.globalAlpha=.25;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(e.wx,e.wy,7,2.5,0,0,7);ctx.fill();ctx.globalAlpha=1;ctx.drawImage(s.c,Math.round(e.wx-s.ax*A),Math.round(e.wy-12-(s.ay+1)*A+b),s.w*A,s.h*A);glow(e.wx,e.wy-18,26,'255,230,140',.35)}
  else if(e.k==='peer'){const p=e.p;drawPet(p.pet,p.worn,p.level,p.dx,p.dy,p.face||1,undefined,p.name,e.mv,now,false)}
  else{meDrawn=true;drawPet(ap.pet(),ap.worn(),ap.level(),P.x,P.y,P.face,undefined,'Você',P.mv,now,true)}};
 for(let r=y0;r<=Math.min(M.rows.length-1,y1+9);r++)M.rows[r].forEach(p=>{
  if(p.x+130<cx||p.x-130>cx+vw)return;
  while(ei<ents.length&&ents[ei].y<=p.y)drawEnt(ents[ei++]);
  const s=p.s;
  if(p.k==='tree'){ctx.globalAlpha=.22;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(p.x,p.y-2,16,5,0,0,7);ctx.fill();ctx.globalAlpha=1}
  const px=p.x-s.ax*A,py=p.y-(s.ay+1)*A;ctx.drawImage(s.c,px,py,s.w*A,s.h*A);
  if(s.portal)drawPortal(p,now);if(p.fx)p.fx.forEach(f=>drawFx(p,f,now));
  if(meDrawn&&!covered&&s.h>=30&&P.x>px&&P.x<px+s.w*A&&P.y-34>py&&P.y-34<p.y)covered=true});
 while(ei<ents.length)drawEnt(ents[ei++]);
 if(covered)drawPet(ap.pet(),ap.worn(),ap.level(),P.x,P.y,P.face,.5,'',P.mv,now,true);
 ents.forEach(e=>{if(e.k==='chest'&&!e.found&&e.d<200){const a=.5+.5*Math.sin(now/180);star(e.wx-14+Math.sin(now/500)*6,e.wy-22,a);star(e.wx+14,e.wy-14+Math.cos(now/430)*4,1-a)}});
 ctx.setTransform(1,0,0,1,0,0);
 if(M.def.theme!=='caverna'){
  ctx.save();ctx.globalCompositeOperation='lighter';const W_=cvs.width,H_=cvs.height;
  for(let i=0;i<3;i++){const sx=((now/70+i*W_/2.4)%(W_*1.5))-W_*.25,g=ctx.createLinearGradient(sx,0,sx+H_*.5,H_);g.addColorStop(0,'rgba(255,248,200,.05)');g.addColorStop(1,'rgba(255,248,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx+W_*.12,0);ctx.lineTo(sx+W_*.12+H_*.5,H_);ctx.lineTo(sx+H_*.5-W_*.04,H_);ctx.fill()}
  ctx.restore();
  ctx.fillStyle='rgba(255,236,150,.8)';for(let i=0;i<14;i++){const fx=((i*977+now*.012*(1+i%3))%cvs.width),fy=((i*613+Math.sin(now/900+i)*40+now*.004)%cvs.height);ctx.globalAlpha=.4+.4*Math.sin(now/300+i);ctx.fillRect(fx,fy,Math.max(2,dpr*1.5),Math.max(2,dpr*1.5))}ctx.globalAlpha=1;
 }else darkness(cx,cy,vw,vh);
 biomeAmbience(now);vignette()}

function biomeAmbience(now){
 const W_=cvs.width,H_=cvs.height,theme=M.def.theme;ctx.save();ctx.setTransform(1,0,0,1,0,0);
 if(theme==='floresta'){
  // Vaga-lumes em camadas: poucos pixels, movimento lento e sem cobrir o personagem.
  for(let i=0;i<20;i++){const x=(i*173+Math.sin(now/1700+i*2.1)*24+now*(.004+(i%4)*.001))%W_,y=(i*97+Math.cos(now/1300+i)*19+now*(.002+(i%3)*.001))%H_,a=.25+.45*(.5+.5*Math.sin(now/360+i*1.7));ctx.globalAlpha=a;ctx.fillStyle=i%4===0?'#fff3a6':'#b8f58b';ctx.fillRect(Math.round(x),Math.round(y),Math.max(2,dpr*2),Math.max(2,dpr*2));if(i%5===0){ctx.globalAlpha=a*.2;ctx.fillRect(Math.round(x-dpr*2),Math.round(y-dpr),dpr*6,dpr*4)}}
 }else if(theme==='ilha'){
  // Reflexos de água e pequenas partículas salinas.
  for(let i=0;i<18;i++){const x=(i*211+now*(.008+(i%3)*.002))%W_,y=(i*131+Math.sin(now/800+i*2)*15)%H_;ctx.globalAlpha=.18+.34*(.5+.5*Math.sin(now/250+i));ctx.fillStyle=i%3===0?'#fff8d8':'#a9f6ff';ctx.fillRect(Math.round(x),Math.round(y),dpr*(i%4+2),Math.max(1,dpr));}
  ctx.globalAlpha=.12;const g=ctx.createLinearGradient(0,0,W_,H_);g.addColorStop(0,'#fff4b5');g.addColorStop(.45,'transparent');g.addColorStop(1,'#4be5f2');ctx.fillStyle=g;ctx.fillRect(0,0,W_,H_);
 }else{
  // Poeira cristalina e brilho frio nas câmaras subterrâneas.
  for(let i=0;i<24;i++){const x=(i*157+Math.sin(now/1100+i)*28)%W_,y=(i*89+now*(.006+(i%4)*.002))%H_,a=.2+.5*(.5+.5*Math.sin(now/310+i));ctx.globalAlpha=a;ctx.fillStyle=i%3===0?'#f2d7ff':'#9beaff';const z=Math.max(2,dpr*(i%3+1));ctx.fillRect(Math.round(x),Math.round(y),z,z);if(i%6===0){ctx.globalAlpha=a*.16;ctx.fillRect(x-z*2,y-z*2,z*5,z*5)}}
 }
 ctx.restore();ctx.globalAlpha=1;
}
function darkness(cx,cy,vw,vh){
 const l=lc.getContext('2d'),k=sc/4;l.globalCompositeOperation='source-over';l.globalAlpha=1;l.fillStyle='rgba(3,5,16,.6)';l.fillRect(0,0,lc.width,lc.height);l.globalCompositeOperation='destination-out';
 const lamp=(wx,wy,r,a)=>{const x=(wx*sc-OX)/4,y=(wy*sc-OY)/4,rr=r*k;l.globalAlpha=a;l.drawImage(glowTex('255,255,255',1),x-rr,y-rr,rr*2,rr*2)};
 lamp(P.x,P.y-20,210,1);M.lights.forEach(o=>{if(o.x>cx-200&&o.x<cx+vw+200&&o.y>cy-200&&o.y<cy+vh+200)lamp(o.x,o.y,o.r*1.5,.9)});
 l.globalAlpha=1;ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(lc,0,0,cvs.width,cvs.height);ctx.restore()}
function vignette(){const W_=cvs.width,H_=cvs.height,g=ctx.createRadialGradient(W_/2,H_/2,Math.min(W_,H_)*.35,W_/2,H_/2,Math.max(W_,H_)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,10,.38)');ctx.fillStyle=g;ctx.fillRect(0,0,W_,H_)}
function hud(now){
 ctx.setTransform(1,0,0,1,0,0);
 if(mode==='top'){
  const k=Math.max(2,Math.floor(Math.min(cvs.width*.3,140*dpr)/M.W)),mw=M.W*k,mh=M.H*k,mx=cvs.width-mw-10*dpr,my=10*dpr;
  ctx.fillStyle='rgba(8,14,20,.55)';ctx.fillRect(mx-3,my-3,mw+6,mh+6);ctx.imageSmoothingEnabled=false;ctx.drawImage(M.seen,mx,my,mw,mh);
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=Math.max(1,dpr);ctx.strokeRect(mx-3,my-3,mw+6,mh+6);
  ctx.fillStyle=Math.floor(now/350)%2?'#fff':'#ffd84a';ctx.fillRect(mx+P.x/T*k-dpr*1.5,my+P.y/T*k-dpr*1.5,dpr*3.5,dpr*3.5)}
 if(burst){const a=(now-burst)/1800;if(a>1)burst=0;else{const bx=P.x*sc-OX,by=(P.y-40)*sc-OY;for(let k=0;k<30;k++){const an=k/30*6.283+a,d=a*cvs.height*(.18+.22*((k*7)%5)/5);ctx.globalAlpha=1-a;ctx.fillStyle=k%2?'#ffe680':'#fff';ctx.fillRect(bx+Math.cos(an)*d,by+Math.sin(an)*d,dpr*(k%3+2)*1.6,dpr*(k%3+2)*1.6)}ctx.globalAlpha=1}}
 if(banner){const a=now-banner.t;if(a>3600)banner=null;else{const al=Math.min(1,a/300,(3600-a)/500),fs=Math.round(16*dpr),y=cvs.height*.2;ctx.globalAlpha=al;ctx.textAlign='center';ctx.font='bold '+fs+'px sans-serif';const w=Math.max(ctx.measureText(banner.text).width,ctx.measureText(banner.sub).width*1.1)+fs*2;
  ctx.fillStyle='rgba(10,24,28,.86)';ctx.fillRect(cvs.width/2-w/2,y-fs*1.3,w,fs*3.1);ctx.fillStyle='#ffd86a';ctx.fillRect(cvs.width/2-w/2,y-fs*1.3,Math.max(3,dpr*3),fs*3.1);ctx.strokeStyle='#ffe39a';ctx.lineWidth=Math.max(1,dpr);ctx.strokeRect(cvs.width/2-w/2,y-fs*1.3,w,fs*3.1);
  ctx.fillStyle='#ffd86a';ctx.font='bold '+Math.round(fs*.72)+'px sans-serif';ctx.fillText(banner.sub,cvs.width/2,y-fs*.2);ctx.fillStyle='#fff';ctx.font='bold '+fs+'px sans-serif';ctx.fillText(banner.text,cvs.width/2,y+fs*1.05);ctx.globalAlpha=1}}}

/* ---------- sala secreta lateral ---------- */
const support=(R,x,y)=>{for(const p of R.plats)if(x>p[0]-6&&x<p[0]+p[2]+6&&Math.abs(p[1]-y)<2)return p[1];return R.FY};
function updateSide(dt){
 const R=M.sides[room],dx=trans?0:dirIn()[0],jump=!trans&&jumpHeld;
 P.x=Math.max(24,Math.min(R.RW-24,P.x+dx*SP*1.05*dt));if(Math.abs(dx)>.2)P.face=dx>0?1:-1;P.mv=Math.abs(dx)>.2?1:0;
 if(!P.air&&P.y<support(R,P.x,P.y)-.5){P.air=true;P.vy=0}
 if(jump&&!P.air){P.vy=-520;P.air=true}
 if(P.air){const oy=P.y;P.vy+=1500*dt;P.y+=P.vy*dt;let land=null;
  if(P.vy>=0){for(const p of R.plats)if(P.x>p[0]-6&&P.x<p[0]+p[2]+6&&oy<=p[1]+1&&P.y>=p[1])land=land===null?p[1]:Math.min(land,p[1]);if(land===null&&P.y>=R.FY)land=R.FY}
  if(land!==null){P.y=land;P.vy=0;P.air=false}}
 const cl=X().claims();sideChest=-1;R.chests.forEach((c,i)=>{if(cl.includes(claimKey(mapId,'s'+(room*4+i))))return;if(Math.abs(P.x-c.x)<42&&Math.abs(P.y-c.y)<46)sideChest=i});
 sideExit=P.x<110&&!P.air}
function drawSide(now,dt){
 const R=M.sides[room],vw=cvs.width/sc,vh=cvs.height/sc;
 const tx=vw>=R.RW?(R.RW-vw)/2:Math.max(0,Math.min(R.RW-vw,P.x-vw/2)),ty=vh>=R.RH?(R.RH-vh)/2:Math.max(0,Math.min(R.RH-vh,P.y-vh*.62));
 if(camInit){cam.x=tx;cam.y=ty;camInit=false}else{const k=Math.min(1,dt*9);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k}
 OX=Math.round(cam.x*sc);OY=Math.round(cam.y*sc);const cx=OX/sc,cy=OY/sc;
 ctx.setTransform(sc,0,0,sc,-OX,-OY);ctx.imageSmoothingEnabled=false;ctx.fillStyle=R.C.g0;ctx.fillRect(cx-2,cy-2,vw+4,vh+4);
 ctx.fillStyle='#04081a';ctx.fillRect(cx-2,R.RH,vw+4,vh+8+Math.max(0,cy));ctx.fillStyle='#050b18';ctx.fillRect(cx-2,cy-2,vw+4,Math.max(0,-cy)+2);
 const lay=(c,p)=>ctx.drawImage(c,Math.round(cx*(1-p)),0,R.RW,R.RH);
 lay(R.back,.3);
 ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalCompositeOperation='lighter';
 [[.12],[.5],[.82]].forEach((s,i)=>{const sx=s[0]*cvs.width+Math.sin(now/2600+i)*cvs.width*.03,g=ctx.createLinearGradient(sx,0,sx-cvs.height*.25,cvs.height);g.addColorStop(0,'rgba(110,200,255,.16)');g.addColorStop(1,'rgba(110,200,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx+cvs.width*.09,0);ctx.lineTo(sx+cvs.width*.09-cvs.height*.3,cvs.height);ctx.lineTo(sx-cvs.height*.3,cvs.height);ctx.fill()});ctx.restore();
 ctx.setTransform(sc,0,0,sc,-OX,-OY);
 lay(R.mid,.6);lay(R.fore,1);
 const draw=(s,x,y)=>{ctx.drawImage(s.c,Math.round(x-s.ax*A),Math.round(y-(s.ay+1)*A),s.w*A,s.h*A);if(s.fx)s.fx.forEach(f=>{if(f.t==='glow')glow(x-s.ax*A+f.x*A,y-(s.ay+1)*A+f.y*A,f.r,f.c,.5+.14*Math.sin(now/420+x))})};
 R.decor.forEach(d=>draw((d.big?M.S.crystalBig:M.S.crystal)[d.k][d.v],d.x,R.FY+2));
 glow(60,R.FY-40,90,M.def.portal,.4+.15*Math.sin(now/300));
 const cl=X().claims();
 R.chests.forEach((c,i)=>{const found=cl.includes(claimKey(mapId,'s'+(room*4+i))),s=found?M.S.chestO:M.S.chest;ctx.globalAlpha=.3;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(c.x,c.y,12,3.5,0,0,7);ctx.fill();ctx.globalAlpha=1;draw(s,c.x,c.y);if(!found){glow(c.x,c.y-12,46,'255,220,120',.5+.2*Math.sin(now/250+i));star(c.x+Math.sin(now/400+i)*12,c.y-26,.5+.5*Math.sin(now/170+i))}});
 if(window.PLQuests){window.PLQuests.draw(ctx,sc,OX,OY,now,mapId,M.W,M.H);}
 Object.values(peers).forEach(p=>{
   if(p.map!==mapId+':secret'+(room?'2':''))return;
   if(p.dx===undefined){p.dx=p.x;p.dy=p.y;p.lastX=p.x;p.lastY=p.y;p.mv=false}
   const moved=Math.hypot(p.x-(p.lastX??p.x),p.y-(p.lastY??p.y))>1;
   p.lastX=p.x;p.lastY=p.y;if(moved)p.mvUntil=now+240;p.mv=now<(p.mvUntil||0);
   const ox=p.dx;p.dx+=(p.x-p.dx)*Math.min(1,dt*12);p.dy+=(p.y-p.dy)*Math.min(1,dt*12);
   if(Math.abs(p.dx-ox)>.05)p.face=p.dx>ox?1:-1;
   drawPet(p.pet,p.worn,p.level,p.dx,p.dy,p.face||1,undefined,p.name,p.mv,now,false);
  });
 drawPet(X().pet(),X().worn(),X().level(),P.x,P.y,P.face,undefined,'Você',P.mv&&!P.air,now,true);
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(150,235,255,.7)';
 for(let i=0;i<40;i++){const fx=((i*131+now*.012*(1+i%3)+cam.x*sc*.3)%cvs.width+cvs.width)%cvs.width,fy=((i*263-now*.01*(1+i%2))%cvs.height+cvs.height)%cvs.height;ctx.globalAlpha=.25+.35*Math.sin(now/400+i);ctx.fillRect(fx,fy,Math.max(1,dpr*1.5),Math.max(1,dpr*1.5))}ctx.globalAlpha=1;
 vignette()}

/* ---------- recompensas e interação ---------- */
const rewardForChest=i=>{const s=hash(mapId+':'+visitSeed+':'+i+':petlife');return{coins:80+(s%171),item:['coroa','asas','coleira'][s%3]}};
const SECRET={floresta:['coroaflores','unicornio','brochefada','orelhasraposa','cajadofloral','borboletas','tiaralua','petalas'],ilha:['aureola','medalhao','perolamar','conchadourada','coralreal','barbatana','colarconchas','estrelaoceano'],caverna:['asasdragao','lanterna','chifrecristal','olhodragao','coroacristal','runaantiga','mascarapedra','cristalflutuante']};
function luckyItem(chance){
 if(Math.random()>=chance)return null;
 const own=id=>X().owns(id),mine=(SECRET[mapId]||[]).filter(id=>!own(id)),others=Object.keys(SECRET).filter(k=>k!==mapId).flatMap(k=>SECRET[k]).filter(id=>!own(id)),pool=mine.length?mine:others;
 return pool.length?pool[Math.floor(Math.random()*pool.length)]:null}
function legend(name){banner={t:performance.now(),text:name,sub:'✨ ITEM SECRETO LENDÁRIO!'};burst=performance.now()}
function collectChest(){if(nearChest<0)return;const i=nearChest,key=claimKey(mapId,'b'+i);if(X().claims().includes(key))return;const r=rewardForChest(i),lucky=luckyItem(.12);X().claim(key);const got=X().reward(r.coins,lucky||r.item);
 if(lucky){legend(got);$('exploreReward').textContent='✨ SORTE INCRÍVEL! Item secreto lendário: '+got+'! +'+r.coins+' moedas. Ele não existe na loja!'}
 else $('exploreReward').textContent=got?'Baú aberto! +'+r.coins+' moedas e acessório '+got+'!':'Baú aberto! +'+r.coins+' moedas. Você já tinha os acessórios disponíveis.'}
function collectSideChest(){if(mode!=='side'||sideChest<0)return;const i=sideChest,g=room*4+i,key=claimKey(mapId,'s'+g);if(X().claims().includes(key))return;
 const base=room===0?[['cristal',180],['amuleto',240],['estrela',320],['cristal',150]][i]:[['cristal',260],['amuleto',340],['estrela',480]][i],r=base||['cristal',180],lucky=luckyItem(room===1?.32:.18);
 const coins=r[1]+(hash(mapId+':'+visitSeed+':secret:'+g)%121);X().claim(key);const got=X().reward(coins,lucky||r[0]);
 if(lucky){legend(got);$('exploreReward').textContent='✨ SORTE INCRÍVEL! Item secreto lendário: '+got+'! +'+coins+' moedas.'}
 else $('exploreReward').textContent='Tesouro secreto! +'+coins+' moedas'+(got?' e item exclusivo '+got+'!':'. Você já possui essa relíquia.')}
function collectItem(i){const key=claimKey(mapId,'t'+i);if(X().claims().includes(key))return;X().claim(key);const n=10+hash(mapId+':'+visitSeed+':item:'+i)%26;X().coins(n);$('exploreReward').textContent='Item encontrado! +'+n+' moedas.'}
function fadeTo(fn){if(trans)return;trans={a:0,dir:1,fn}}
function enterSecret(r){fadeTo(()=>{room=r||0;mode='side';P.x=90;P.y=M.sides[room].FY;P.vy=0;P.air=false;camInit=true;$('exploreMapTitle').textContent=room?'Câmara profunda':'Passagem secreta'})}
function leaveSecret(){
  if(mode!=='side'||trans)return;
  const passage=M.passages&&M.passages[room];
  fadeTo(()=>{
    mode='top';
    const fallback=M.spawn||[2,2];
    P.x=passage&&Number.isFinite(passage.exitX)?passage.exitX:fallback[0]*T+16;
    P.y=passage&&Number.isFinite(passage.exitY)?passage.exitY:(fallback[1]+1)*T-6;
    P.vy=0;P.air=false;P.mv=0;sideChest=-1;sideExit=false;
    nearChest=-1;nearPassage=-1;camInit=true;
    $('exploreMapTitle').textContent=M.def.name;$('exploreHint').textContent=M.def.subtitle||'Explore e encontre tesouros.';
  });
}
function interact(){if(trans)return;if(mode==='top'&&mobs.some(m=>!m.dead&&Math.hypot(P.x-m.x,P.y-m.y)<70)){attackMob();return}if(mode==='top'&&nearNpc>=0&&window.PLQuests){window.PLQuests.interact(nearNpc,mapId);return}if(mode==='side'){if(sideChest>=0)collectSideChest();else if(sideExit)leaveSecret()}else if(nearChest>=0)collectChest();else if(nearPassage>=0)enterSecret(M.passages[nearPassage].room)}
function setHud(){
 const side=mode==='side',pb=$('explorePassage'),ob=$('exploreOpenChest');
 pb.hidden=side?false:nearPassage<0;pb.disabled=false;pb.textContent=side?'Voltar ao mapa':'Entrar na passagem';if(jumpBtn)jumpBtn.hidden=!side;
 ob.disabled=side?(sideChest<0&&!sideExit):(nearChest<0&&nearPassage<0&&nearNpc<0);
 const h=side?(sideChest>=0?'Tesouro secreto! Toque em ABRIR BAÚ.':'Pule pelas plataformas e encontre os '+M.sides[room].chests.length+' tesouros.'):nearNpc>=0?'Um explorador quer falar! Pressione E ou INTERAGIR.':nearChest>=0?'Baú encontrado! Toque em ABRIR BAÚ.':nearPassage>=0?'Passagem secreta! Toque em entrar ou pressione E.':'Explore o mapa: baús escondidos, itens e passagens secretas.';
 if(h!==hintTxt){hintTxt=h;$('exploreHint').textContent=h}}
function loop(t){
 if(!active)return;if(!api()){stop();return}
 const dt=Math.min(.05,Math.max(.001,(t-lastT)/1000));lastT=t;
 if(trans){trans.a+=trans.dir*dt*3.4;if(trans.dir>0&&trans.a>=1){trans.a=1;trans.fn();trans.dir=-1}else if(trans.dir<0&&trans.a<=0)trans=null}
 if(mode==='side'){updateSide(dt);drawSide(t,dt)}else{updateTop(dt);drawTop(t,dt)}
 hud(t);
 if(trans){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(0,0,0,'+Math.max(0,Math.min(1,trans.a))+')';ctx.fillRect(0,0,cvs.width,cvs.height)}
 setHud();
 if(t-lastSend>160){lastSend=t;window.__plOnline.sendExplore({map:mode==='side'?mapId+':secret'+(room?'2':''):mapId,x:Math.round(P.x),y:Math.round(P.y)})}
 raf=requestAnimationFrame(loop)}
function controls(){
 document.addEventListener('keydown',e=>{if(!active)return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key.toLowerCase()==='e')interact()});
 document.addEventListener('keyup',e=>{keys[e.key]=false});window.addEventListener('blur',()=>{keys={};touch={x:0,y:0};jumpHeld=false});
 const pad=$('exploreJoystick'),knob=pad.querySelector('.joystick-knob');let pointer=null;
 const move=e=>{const r=pad.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,len=Math.hypot(dx,dy),s=len>max?max/len:1;touch={x:Math.max(-1,Math.min(1,dx*s/max)),y:Math.max(-1,Math.min(1,dy*s/max))};knob.style.transform=`translate(${touch.x*max}px,${touch.y*max}px)`};
 const reset=()=>{pointer=null;touch={x:0,y:0};knob.style.transform='translate(0,0)'};
 pad.addEventListener('pointerdown',e=>{if(!active)return;e.preventDefault();pointer=e.pointerId;pad.setPointerCapture(pointer);move(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===pointer)move(e)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>pad.addEventListener(ev,reset));
 $('exploreOpenChest').addEventListener('click',interact);
 if(window.ResizeObserver)new ResizeObserver(()=>{if(active)fit()}).observe($('exploreGame'));
 window.addEventListener('resize',()=>{if(active)fit()});window.addEventListener('orientationchange',()=>setTimeout(()=>{if(active)fit()},300))}
$('openExplore').addEventListener('click',open);$('exploreClose').addEventListener('click',stop);$('exploreModal').addEventListener('click',e=>{if(e.target===$('exploreModal'))stop()});
document.querySelectorAll('[data-map]').forEach(b=>b.addEventListener('click',()=>start(b.dataset.map)));
$('explorePassage').addEventListener('click',()=>mode==='side'?leaveSecret():enterSecret(nearPassage>=0?M.passages[nearPassage].room:0));$('exploreExit').addEventListener('click',stop);
window.addEventListener('petlife-explore',e=>{const p=e.detail;if(!p||p.id===window.__plOnline.id())return;if(p.map===mapId||p.map===mapId+':secret'||p.map===mapId+':secret2'){const o=peers[p.id];if(o){p.dx=o.dx;p.dy=o.dy;p.face=o.face}peers[p.id]=p}else delete peers[p.id]});
window.addEventListener('petlife-explore-left',e=>{if(e.detail)delete peers[e.detail]});
window.addEventListener('petlife-room-joined',()=>{if(window.__plPendingInviteMap){const m=window.__plPendingInviteMap;window.__plPendingInviteMap='';start(m)}});
window.__plStartInvitedMap=id=>{if(api())start(id);else window.__plPendingInviteMap=id};
window.__plExploreDebug={tp:(x,y)=>{P.x=x;P.y=y;camInit=true},mode:m=>{mode=m;camInit=true},state:()=>({mode,x:P.x,y:P.y,sc,tileDev,cw,ch,dpr})};
window.__plExploreDebug.snap=id=>{const sv=[cvs,ctx,sc,tileDev,dpr,M,mapId,mode];M=Mp.build(id);mapId=id;mode='top';cvs=document.createElement('canvas');cvs.width=M.W*32;cvs.height=M.H*32;ctx=cvs.getContext('2d');sc=1;tileDev=32;dpr=1;lc.width=cvs.width/4;lc.height=cvs.height/4;P.x=M.spawn[0]*32+16;P.y=(M.spawn[1]+1)*32-6;camInit=true;petCache.clear();drawTop(performance.now(),.016);const u=cvs.toDataURL('image/png');[cvs,ctx,sc,tileDev,dpr,M,mapId,mode]=sv;return u};
controls();
})();
