/* Pet Life — arte procedural da exploração (pixel art 2D), parte 1.
   Gera tiles, bordas suaves e sprites em canvas, sem imagens externas.
   Unidades: 1 pixel de arte = 2 px de mundo; 1 tile = 16 px de arte = 32 px de mundo. */
(()=>{'use strict';
const H2=(x,y,s)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul((s|0)+1013,2246822519))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296};
const vn=(x,y,sc,s)=>H2(Math.floor(x/sc),Math.floor(y/sc),s);
const fbm=(x,y,s)=>vn(x,y,6,s)*.4+vn(x,y,3,s+7)*.35+vn(x,y,1,s+13)*.25;
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return[c,x]}
const rect=(x,a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
const dot=(x,a,b,c)=>{x.fillStyle=c;x.fillRect(a,b,1,1)};
function line(x,x0,y0,x1,y1,col,th){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)*2;for(let i=0;i<=n;i++){const t=i/n;rect(x,Math.round(x0+(x1-x0)*t),Math.round(y0+(y1-y0)*t),th||1,th||1,col)}}

/* ---------- Paletas ---------- */
const TH={
 floresta:{
  DK:['#1b4426','#235330','#2b6339','#33723f'],GR:['#3b8737','#4a9b40','#5eaf49','#7fc95a'],
  DI:['#b88b4d','#cfa35d','#e0b872','#9d7440'],SA:['#d8c27c','#e6d291','#f1e2a9','#c4ab62'],
  WA:['#2e83c2','#3d97d4','#66b8e8','#e6f8ff'],DW:['#23679f','#2b79b6','#3a8fcd','#9ed4f2'],
  PL:['#8a5a34','#a8703f','#c28a52','#5f3b20'],ST:['#5a6078','#6b728c','#7d86a0','#454a60'],WL:['#161a2c','#1d2238','#262c48','#323a5c']},
 ilha:{
  DK:['#1d5a34','#256a3d','#2e7b46','#388c50'],GR:['#3f9a44','#52ae4c','#6cc255','#8bd868'],
  DI:['#c9a35e','#dcb972','#ecd08c','#b08a4a'],SA:['#ecd596','#f5e3a8','#fff1c2','#d6bb7a'],
  WA:['#1fa0b4','#35b8c8','#66d6dc','#effffc'],DW:['#177f9c','#1f95ae','#2eacc3','#8be2ec'],
  PL:['#9a6a3c','#b88246','#d09c5c','#6a4524'],ST:['#8a8478','#9c968a','#aea89c','#6c675c'],WL:['#3a342c','#4a4238','#5c5246','#6e6254']},
 caverna:{
  DK:['#10152a','#151b34','#1a2140','#20284c'],GR:['#2a5a5e','#35706c','#46887f','#6aaea0'],
  DI:['#4a4f70','#585e82','#6a7096','#3a3e5a'],SA:['#6c5f94','#7c6fa6','#9284bc','#574b7c'],
  WA:['#1b4a9a','#2a64b8','#4a88d8','#c4e6ff'],DW:['#143a7c','#1c4e98','#2a64b0','#6aa0e6'],
  PL:['#6a4a30','#82603c','#9c7a4e','#4a3020'],ST:['#4a5278','#586290','#6874a8','#3a4064'],WL:['#141a34','#1b2244','#242c56','#323c6e']}
};
const PAL={
 oak:['#0e2c1a','#174e25','#226a2c','#36893a','#62b04a'],
 oakD:['#0c281b','#154a26','#216a2f','#378c39','#62b84a'],
 jungle:['#0d3828','#18683a','#269042','#44b84f','#84de6c'],
 pine:['#0b2a18','#15481f','#1f6528','#2e8436','#54ad4c'],
 bush:['#143720','#215c2c','#32803a','#4fa648','#80cd68'],
 rock:['#1f2434','#38405a','#54607c','#7685a2','#a2b0cc'],
 rockW:['#3a342c','#5a5248','#7c7266','#a29686','#c8bca8'],
 wood:['#2c190e','#4a2c1a','#6c4326','#8d5c34','#b27d49'],
 cap1:['#240f4a','#4a2488','#6a3cc0','#9a68ea','#d2acff'],
 cap2:['#08323f','#12627a','#1e9ab4','#46d0e0','#b4fbff'],
 cap3:['#4a1030','#8a2258','#c0407e','#ec6ea4','#ffc0dc'],
 cyan:['#0a3a4a','#157086','#20a8c0','#52dcea','#c4ffff'],
 purple:['#2a1450','#52289a','#7c44d0','#b07cf4','#e6c8ff'],
 pink:['#4a1238','#901c68','#cc3c90','#f070b8','#ffc4e4']
};
const STONE_SETS={
 floresta:['#2b2a36','#4a4858','#6c6a7c','#8e8c9e','#b4b2c4'],
 ilha:['#4a4036','#6e6252','#948670','#b8a98e','#d8caae'],
 caverna:['#1c1a38','#34305a','#4e4a80','#6e6aa6','#9a96d0']
};

/* ---------- Tiles ---------- */
const DK=0,GR=1,DI=2,SA=3,WA=4,DW=5,PL=6,ST=7,WL=8,WF=9;
const PRI={0:0,1:1,2:3,3:4,4:6,5:7,6:9,7:2,8:-1,9:-1};
const FR={1:{c:1,e:null},2:{c:1,e:3},3:{c:1,e:3},4:{c:1,e:3},5:{c:1,e:3},7:{c:1,e:null}};
function paintTile(type,v,th,frame){
 const P=th[type===WF?'WL':['DK','GR','DI','SA','WA','DW','PL','ST','WL'][type]],[c,x]=cv(16,16),seed=type*131+v*17+(frame||0)*29;
 const R=(a,b,w,h,col)=>rect(x,a,b,w,h,col),tone=v%3;
 if(type===DK||type===GR){
  const base=tone===2?2:1,lo=tone===0?.2:tone===1?.13:.09,hi=tone===2?.92:tone===1?.9:.95;
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const r=H2(i,j,seed);let col=P[base];if(r<lo)col=P[base-1];else if(r>hi)col=P[Math.min(3,base+1)];dot(x,i,j,col)}
  const n=2+(v>>1)+(type===GR?1:0);
  for(let k=0;k<n;k++){const i=1+Math.floor(H2(k,1,seed)*13),j=3+Math.floor(H2(k,2,seed)*11);dot(x,i,j,P[0]);dot(x,i,j-1,P[3]);dot(x,i+1,j-2,P[3]);dot(x,i-1,j-2,P[2])}
 }else if(type===DI){
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const r=H2(i,j,seed);let col=P[1];if(r<.12)col=P[0];else if(r>.9)col=P[2];dot(x,i,j,col)}
  for(let k=0;k<3;k++){const i=1+Math.floor(H2(k,3,seed)*13),j=1+Math.floor(H2(k,4,seed)*13);R(i,j,2,1,P[3]);dot(x,i,j-1,P[2])}
 }else if(type===SA){
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const r=H2(i,j,seed);let col=P[1];if(r<.08)col=P[0];else if(r>.93)col=P[2];dot(x,i,j,col)}
  for(let k=0;k<2;k++){const j=2+Math.floor(H2(k,5,seed)*12),i=Math.floor(H2(k,6,seed)*10);R(i,j,4,1,P[2]);R(i+1,j+1,3,1,P[0])}
 }else if(type===WA||type===DW){
  R(0,0,16,16,P[1]);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++)if(H2(i,j,seed+500)<.1)dot(x,i,j,P[0]);
  for(let k=0;k<4;k++){const j=1+Math.floor(H2(k,7,v)*14),i=(Math.floor(H2(k,8,v)*14)+(frame||0)*3)%16;R(i,j,3,1,P[2]);if(i+3<16)dot(x,i+3,j,P[2]);if(H2(k,9,v)>.5)dot(x,(i+1)%16,Math.max(0,j-1),P[3])}
 }else if(type===PL){
  for(let j=0;j<16;j++){const row=j>>2,seam=j%4===3;for(let i=0;i<16;i++){const off=(row%2)*6,end=((i+off)%12===0);let col=P[1];if(seam)col=P[3];else if(end)col=P[0];else if(H2(i,j,seed)<.14)col=P[0];else if(H2(i,j,seed+4)>.88)col=P[2];dot(x,i,j,col)}}
 }else if(type===ST){
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const r=H2(i,j,seed);let col=P[1];if(r<.16)col=P[0];else if(r>.92)col=P[2];dot(x,i,j,col)}
  if(v>=3){R(0,7,16,1,P[3]);R(7,0,1,8,P[3]);R(11,8,1,8,P[3])}
  for(let k=0;k<2;k++){const i=1+Math.floor(H2(k,10,seed)*12),j=1+Math.floor(H2(k,11,seed)*12);for(let s=0;s<4;s++)dot(x,i+s,j+(s>>1),P[3])}
 }else if(type===WL){
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){const r=H2(i,j,seed),b=vn(i,j,3,seed);let col=P[1];if(b<.3||r<.1)col=P[0];else if(b>.8&&r>.4)col=P[2];dot(x,i,j,col)}
 }else if(type===WF){
  R(0,0,16,16,P[2]);R(0,0,16,2,P[3]);
  for(let j=2;j<14;j+=4){R(0,j+3,16,1,P[0]);const off=(j%8===2)?0:4;for(let i=off;i<16;i+=8)R(i,j,1,3,P[0])}
  for(let j=0;j<16;j++)for(let i=0;i<16;i++)if(H2(i,j,seed)<.12)dot(x,i,j,P[1]);
  R(0,14,16,2,P[0]);
 }
 return c;
}
function paintFringe(N,side,th){
 const f=FR[N],P=th[['DK','GR','DI','SA','WA','DW','PL','ST'][N]],[c,x]=cv(16,16),seed=N*17+side*3;
 for(let i=0;i<16;i++){
  let d=1+(H2(i,1,seed)>.55?1:0)+(H2(i>>1,2,seed)>.68?1:0);
  if(N===GR)d=2+(H2(i,1,seed)>.4?1:0)+(H2(i>>1,2,seed)>.6?1:0);
  for(let k=0;k<=d;k++){
   const col=k<d?P[f.c]:(f.e!==null&&H2(i,k,seed+9)>.3?P[f.e]:null);if(!col)continue;
   let px,py;if(side===0){px=i;py=k}else if(side===1){px=15-k;py=i}else if(side===2){px=i;py=15-k}else{px=k;py=i}
   dot(x,px,py,col)}}
 return c;
}
function paintCorner(N,corner,th){
 const P=th[['DK','GR','DI','SA','WA','DW','PL','ST'][N]],[c,x]=cv(16,16);
 rect(x,(corner===0||corner===1)?13:0,(corner===1||corner===2)?13:0,3,3,P[FR[N].c]);return c;
}
function Atlas(name){
 const th=TH[name],cache=new Map(),base=new Map(),fr=new Map();
 const baseT=(t,v,f)=>{const k=t+'|'+v+'|'+f;let c=base.get(k);if(!c){c=paintTile(t,v,th,f);base.set(k,c)}return c};
 const fringeT=(N,s)=>{const k=N+'|'+s;let c=fr.get(k);if(!c){c=paintFringe(N,s,th);fr.set(k,c)}return c};
 const cornerT=(N,s)=>{const k='c'+N+'|'+s;let c=fr.get(k);if(!c){c=paintCorner(N,s,th);fr.set(k,c)}return c};
 // nb: [N,E,S,W,NE,SE,SW,NW] tipos vizinhos (-1 fora do mapa)
 this.tile=(type,tx,ty,nb,frame)=>{
  const t=type===WL&&nb[2]!==WL&&nb[2]!==WF&&nb[2]!==-1?WF:type;
  const tone=Math.floor(fbm(tx,ty,3)*3.4),v=Math.min(2,tone)+(H2(tx,ty,9)>.5?3:0),fm=(t===WA||t===DW)?frame:0;
  const fs=[],pr=PRI[t];let key=t+'|'+v+'|'+fm+'|';
  if(pr>=0&&t!==PL){
   for(let s=0;s<4;s++){const n=nb[s];fs.push(n>=0&&FR[n]&&PRI[n]>pr&&n!==t?n:-1)}
   for(let s=0;s<4;s++){const n=nb[4+s],a=nb[s],b=nb[(s+1)%4];fs.push(n>=0&&FR[n]&&PRI[n]>pr&&n!==t&&a!==n&&b!==n?n:-1)}
   key+=fs.join(',');
  }
  const shade=t!==WL&&t!==WF&&(nb[0]===WL||nb[0]===WF);if(shade)key+='|sh';
  let c=cache.get(key);if(c)return c;
  const [cc,x]=cv(16,16);x.drawImage(baseT(t,v,fm),0,0);
  if(fs.length){for(let s=0;s<4;s++)if(fs[s]>=0)x.drawImage(fringeT(fs[s],s),0,0);for(let s=0;s<4;s++)if(fs[4+s]>=0)x.drawImage(cornerT(fs[4+s],s),0,0)}
  if(shade){rect(x,0,0,16,3,'rgba(6,8,20,.5)');rect(x,0,3,16,2,'rgba(6,8,20,.22)')}
  cache.set(key,cc);return cc;
 };
}

/* ---------- Sprites ---------- */
function blob(w,h,E,P,seed,o){
 o=o||{};const [c,x]=cv(w,h),n=w*h,ins=new Uint8Array(n),sh=new Float32Array(n);
 if(o.under)o.under(x);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let best=-1,nx=0,ny=0;
  for(const e of E){const dx=(i+.5-e[0])/e[2],dy=(j+.5-e[1])/e[3],d=dx*dx+dy*dy;if(d<1){const hh=Math.sqrt(1-d);if(hh>best){best=hh;nx=dx;ny=dy}}}
  if(best<0)continue;ins[j*w+i]=1;
  let s=.5+(-nx*.4-ny*.62+best*.48)*.5;
  s+=(fbm(i,j,seed)-.5)*(o.noise===undefined?.75:o.noise);
  if(vn(i,j,3,seed+3)<.2)s-=.2;
  if(vn(i+2,j+1,2,seed+9)>.82)s+=.18;
  sh[j*w+i]=s}
 const lv=o.lv||[.3,.52,.72,.9];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  if(!ins[j*w+i])continue;
  const edge=i===0||j===0||i===w-1||j===h-1||!ins[j*w+i-1]||!ins[j*w+i+1]||!ins[(j-1)*w+i]||!ins[(j+1)*w+i];
  const s=sh[j*w+i];
  dot(x,i,j,edge?P[0]:s<lv[0]?P[1]:s<lv[1]?P[2]:s<lv[2]?P[3]:P[4])}
 return{c,w,h,ax:w>>1,ay:h-1};
}
function trunk(x,cx,y0,y1,wTop,flare,pal){
 const P=pal||PAL.wood;
 for(let y=y0;y<=y1;y++){
  const w=Math.round(wTop+(y>y1-flare?(y-(y1-flare))*.9:0)),l=cx-(w>>1);
  for(let i=0;i<w;i++){let col=P[3];if(i===0||i===w-1)col=P[0];else if(i<=1)col=P[4];else if(i>=w-3)col=P[2];else if(H2(i,y,5)<.18)col=P[2];dot(x,l+i,y,col)}}
}
function oak(seed,pal,sz){
 const R=rng(seed*977+13),k=sz||1,W=Math.round(64*k),H=Math.round(68*k),cx=W>>1,j=()=>(R()-.5)*3;
 const E=[[cx,26*k,22*k,19*k],[cx-14*k+j(),32*k,14*k,13*k],[cx+14*k+j(),32*k,14*k,13*k],[cx-8*k+j(),16*k,13*k,12*k],[cx+9*k+j(),15*k,14*k,12*k],[cx+j(),39*k,17*k,12*k]];
 const s=blob(W,H,E,pal||PAL.oak,seed*31+7,{under:x=>{trunk(x,cx,Math.round(36*k),H-1,Math.round(8*k),5,PAL.wood)}});
 s.ay=H-2;return s;
}
function pine(seed){
 const W=44,H=76,E=[],cx=22;
 for(let t=0;t<5;t++)E.push([cx,18+t*11,8+t*3.2,8.5]);
 return blob(W,H,E,PAL.pine,seed*17+3,{under:x=>trunk(x,cx,56,H-1,6,3,PAL.wood),noise:.6});
}
function palm(seed){
 const R=rng(seed*53+1),W=60,H=70,[c,x]=cv(W,H),lean=(R()-.5)*14,tx=Math.round(30+lean),ty=22;
 const bx=y=>{const t=(y-ty)/(H-1-ty);return Math.round(tx*(1-t)+27*t+Math.sin(t*3)*2)};
 for(let y=H-1;y>=ty;y--){const px=bx(y),w=y>H-8?5:3;for(let i=0;i<w;i++)dot(x,px-1+i,y,(i===0||i===w-1)?'#4a2c18':(y%3===0)?'#7a5330':'#99703f')}
 for(let f=0;f<8;f++){
  const a=f/8*Math.PI*2+R()*.4,len=20+R()*6,dx=Math.cos(a),dy=Math.sin(a)*.5;let px=tx,py=ty;
  for(let s=0;s<len;s++){const t=s/len;px+=dx;py+=dy+t*t*.9;const ix=Math.round(px),iy=Math.round(py);
   dot(x,ix,iy,'#1a5a30');dot(x,ix,iy+1,'#2e8a44');
   if(s%2===0&&s>3){const w=Math.round(3*(1-t)+1);for(let k=1;k<=w;k++){dot(x,ix,iy+1+k,s%4===0?'#2e8a44':'#48b655');dot(x,ix,iy-k+1,'#48b655')}}}}
 rect(x,tx-2,ty+1,2,2,'#5a3a1c');rect(x,tx+1,ty+2,2,2,'#5a3a1c');dot(x,tx,ty+1,'#3a2410');
 return{c,w:W,h:H,ax:27,ay:H-2};
}
function stoneRect(x,a,b,w,h,P,seed){
 rect(x,a,b,w,h,P[2]);
 for(let j=0;j<h;j+=4){rect(x,a,b+j+3,w,1,P[1]);const off=((j>>2)%2)*5;for(let i=off;i<w;i+=10)rect(x,a+i,b+j,1,3,P[1])}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(H2(a+i,b+j,seed)<.08)dot(x,a+i,b+j,P[3]);
 rect(x,a,b,w,1,P[3]);rect(x,a,b,1,h,P[3]);rect(x,a+w-1,b,1,h,P[1]);rect(x,a,b+h-1,w,1,P[1]);
}
function bmp(rows,key){const h=rows.length,w=rows[0].length,[c,x]=cv(w,h);rows.forEach((r,j)=>{for(let i=0;i<w;i++){const k=r[i];if(k!=='.'&&key[k])dot(x,i,j,key[k])}});return{c,w,h,ax:w>>1,ay:h-1}}

function sprites(name){
 const S={name,stone:STONE_SETS[name]};
 S.oak=[1,2,3,4].map(i=>oak(i,name==='ilha'?PAL.jungle:PAL.oak));
 S.oakS=[5,6].map(i=>oak(i,name==='ilha'?PAL.jungle:PAL.oak,.62));
 S.pine=[1,2].map(pine);
 S.palm=[1,2,3].map(palm);
 const bushP=name==='ilha'?PAL.jungle:PAL.bush,bE=[[13,11,9,7],[7,12,6,5],[19,12,6,5],[12,7,6,5]];
 S.bush=[0,1,2].map(i=>blob(26,18,bE,bushP,40+i));
 S.berry=(()=>{const b=blob(26,18,bE,PAL.bush,60),x=b.c.getContext('2d');[[8,8],[15,6],[18,11],[11,12],[6,12]].forEach(p=>{dot(x,p[0],p[1],'#e03c4c');dot(x,p[0],p[1]-1,'#ff8a96')});return b})();
 S.rock=[0,1,2].map(i=>blob(20+i*2,15+i,[[10+i,9,9,6],[6,10,5,4],[15,10,5,4]],name==='ilha'?PAL.rockW:PAL.rock,70+i,{noise:.5}));
 S.boulder=blob(34,28,[[17,16,15,11],[9,19,8,8],[25,19,8,8],[17,9,10,8]],name==='ilha'?PAL.rockW:PAL.rock,90,{noise:.5});
 S.stump=(()=>{const[c,x]=cv(18,16);rect(x,2,4,14,10,'#6c4326');rect(x,2,4,2,10,'#8d5c34');rect(x,14,4,2,10,'#4a2c1a');rect(x,3,13,12,2,'#2c190e');
  for(let j=0;j<16;j++)for(let i=0;i<18;i++){const dx=(i+.5-9)/8,dy=(j+.5-5)/4;if(dx*dx+dy*dy<1)dot(x,i,j,(Math.floor(Math.sqrt(dx*dx+dy*dy*1.6)*4)%2)?'#c99a62':'#e0b87c')}
  return{c,w:18,h:16,ax:9,ay:14}})();
 S.log=(()=>{const[c,x]=cv(40,14);rect(x,3,3,34,9,'#6c4326');rect(x,3,3,34,2,'#8d5c34');rect(x,3,10,34,2,'#4a2c1a');
  for(let i=6;i<36;i+=5)rect(x,i,5,1,5,'#4a2c1a');rect(x,36,4,3,7,'#4a2c1a');rect(x,0,4,3,8,'#d8a868');rect(x,1,6,1,4,'#a87a44');
  dot(x,9,2,'#4fa648');dot(x,10,2,'#4fa648');dot(x,26,2,'#4fa648');return{c,w:40,h:14,ax:20,ay:12}})();
 S.shroom=[['#d8384c','#ff8a98'],['#e8a040','#ffd88a']].map(cc=>{const[c,x]=cv(12,12);rect(x,5,6,3,5,'#f0e6d0');rect(x,3,2,8,5,cc[0]);rect(x,4,1,6,1,cc[0]);rect(x,4,2,2,2,cc[1]);dot(x,8,3,'#fff');dot(x,6,5,'#fff');rect(x,3,7,8,1,'#8a2030');return{c,w:12,h:12,ax:6,ay:11}});
 S.reeds=(()=>{const[c,x]=cv(16,22);for(let k=0;k<5;k++){const bx=2+k*3,hh=10+((k*7)%6);rect(x,bx,22-hh,1,hh,'#3a7a3a');dot(x,bx+1,22-hh+2,'#5aa84c');if(k%2===0){rect(x,bx-1,22-hh-3,3,4,'#6c4326');dot(x,bx,22-hh-3,'#8d5c34')}}return{c,w:16,h:22,ax:8,ay:21}})();
 S.flower=[['#ffffff','#ffe46a'],['#ffe46a','#ff9a3c'],['#ff8ab4','#ffffff'],['#b98aff','#ffffff'],['#ff6a6a','#ffe46a'],['#7ac8ff','#ffffff']].map(cc=>{const[c,x]=cv(5,6);dot(x,2,5,'#2e7a34');dot(x,2,4,'#2e7a34');dot(x,1,1,cc[0]);dot(x,3,1,cc[0]);dot(x,2,0,cc[0]);dot(x,2,2,cc[0]);dot(x,2,1,cc[1]);return{c,w:5,h:6,ax:2,ay:5}});
 S.fern=(()=>{const[c,x]=cv(14,10);for(let k=0;k<5;k++){const a=-1.2+k*.6;line(x,7,9,Math.round(7+Math.sin(a)*6),Math.round(9-Math.cos(a)*7),k%2?'#3f9a3e':'#2b7a34',1)}return{c,w:14,h:10,ax:7,ay:9}})();
 S.lily=(()=>{const[c,x]=cv(9,6);rect(x,1,1,7,4,'#2f8a3c');rect(x,2,0,5,1,'#48b24c');rect(x,3,1,3,1,'#6bd06a');dot(x,4,3,'#ffd0e0');dot(x,4,2,'#fff');return{c,w:9,h:6,ax:4,ay:5}})();
 S.shell=(()=>{const[c,x]=cv(7,6);rect(x,1,2,5,3,'#f6d6c4');rect(x,2,1,3,1,'#fff0e8');dot(x,3,3,'#e8a898');dot(x,3,4,'#e8a898');return{c,w:7,h:6,ax:3,ay:5}})();
 S.starfish=bmp(['....o....','...ooo...','ooooooooo','.ooooooo.','..ooooo..','.oo...oo.','oo.....oo'],{o:'#ff8a5c'});
 S.moss=(()=>{const[c,x]=cv(12,6);rect(x,1,2,10,3,'#4fd0a8');rect(x,3,1,6,1,'#8af0d0');dot(x,5,3,'#e0fff4');dot(x,8,2,'#e0fff4');return{c,w:12,h:6,ax:6,ay:5}})();
 S.pebble=(()=>{const[c,x]=cv(8,5);rect(x,1,2,3,2,'#6a7090');rect(x,4,1,3,3,'#7a82a4');dot(x,1,2,'#98a0c0');dot(x,4,1,'#b4bcd8');return{c,w:8,h:5,ax:4,ay:4}})();
 S.chest=bmp(['..eeeeeeeeee..','.eBBBBBBBBBBe.','eBhhhhhhhhhhBe','eBBBBBBBBBBBBe','eGGGGGGGGGGGGe','eBBBBGGGGBBBBe','eBBBBGyyGBBBBe','eBBBBGGGGBBBBe','eBBBBBBBBBBBBe','eDDDDDDDDDDDDe','eDDDDDDDDDDDDe','.eeeeeeeeeeee.'],{e:'#2a1608',B:'#a4622e',h:'#c98640',G:'#e8b83e',y:'#fff3a8',D:'#744020'});
 S.chestO=bmp(['..eeeeeeeeee..','.eDDDDDDDDDDe.','eDDDDDDDDDDDDe','eDDhhhhhhhhDDe','eGGGGGGGGGGGGe','.eeeeeeeeeeee.','eJJJJJJJJJJJJe','eJJyyyyyyyyJJe','eJJJJJJJJJJJJe','eGGGGGGGGGGGGe','eBBBBBBBBBBBBe','eBBBBBBBBBBBBe','eBBBBBBBBBBBBe','eDDDDDDDDDDDDe','eDDDDDDDDDDDDe','.eeeeeeeeeeee.'],{e:'#2a1608',B:'#a4622e',h:'#c98640',G:'#e8b83e',y:'#fff8c8',D:'#744020',J:'#ffd86a'});
 // itens coletáveis: 0 gema, 1 moeda, 2 estrela, 3 trevo, 4 orbe
 S.items=[
  bmp(['....e....','...ewe...','..eccce..','.ecwcbce.','eccccbbce','.ecccbbe.','..ecbbe..','...ebe...','....e....'],{e:'#0a4a5a',c:'#52dcea',b:'#1a9ab8',w:'#ffffff'}),
  bmp(['..eeeee..','.eGGGGGe.','eGyyGGdGe','eGyGGGdGe','eGGGGGdGe','eGGGGddGe','.eGdddGe.','..eeeee..'],{e:'#7a4c0c',G:'#f4c430',y:'#fff4b0',d:'#d89a18'}),
  bmp(['....e....','...eye...','eeeeyeeee','.eyyyyye.','..eyyye..','.eyyeyye.','.eye.eye.','..e...e..'],{e:'#9a6a10',y:'#ffd84a'}),
  bmp(['.ee...ee.','eggeeegge','egGgegGge','.eggggge.','eggeeegge','egGgegGge','.ee.e.ee.','....e....','....e....'],{e:'#1a5a2a',g:'#46b855',G:'#a8f090'}),
  bmp(['..eeeee..','.epppppe.','epwwwwppe','epwkkwppe','epwkkwppe','epwwwwppe','.epppppe.','..eeeee..'],{e:'#240f4a',p:'#7c44d0',w:'#f4eaff',k:'#2a1450'})
 ];
 if(PLArt.more)PLArt.more(S,name);
 return S;
}
const PLArt={H2,vn,fbm,rng,cv,rect,dot,line,TH,PAL,STONE_SETS,Atlas,blob,trunk,stoneRect,bmp,oak,pine,palm,sprites,T:{DK,GR,DI,SA,WA,DW,PL,ST,WL,WF}};
window.PLArt=PLArt;
})();
