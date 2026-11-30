/* Pet Life — mapas da exploração. Cada mapa é um registro em DEFS: para criar um mundo novo,
   basta adicionar uma entrada (nome, tamanho, tema e função make) e um botão no HTML. */
(()=>{'use strict';
const Art=window.PLArt,T=32,A=2,{DK,GR,DI,SA,WA,DW,PL,ST,WL}=Art.T;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const DEFS={
 floresta:{name:'Floresta Encantada',subtitle:'Trilhas antigas • ruínas • vaga-lumes',W:72,H:52,spawn:[11,43],theme:'floresta',make:makeForest,portal:'110,230,255',portal2:'255,200,90'},
 ilha:{name:'Ilha Tropical',subtitle:'Lagoas claras • praias • tesouros do mar',W:72,H:52,spawn:[36,40],theme:'ilha',make:makeIsland,portal:'90,255,230',portal2:'255,150,200'},
 caverna:{name:'Caverna dos Cristais',subtitle:'Cristais vivos • salões antigos • relíquias',W:72,H:52,spawn:[11,43],theme:'caverna',make:makeCave,portal:'200,130,255',portal2:'120,255,170'}
};
const cache={};
const seedFor=(id,seed)=>Number.isFinite(Number(seed))?(Number(seed)>>>0):hash(id+':'+Date.now()+':'+Math.random());

function builder(M){
 const W=M.W,H=M.H,R=M.R,S=M.S,I=(x,y)=>y*W+x,inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
 const B={
  I,inb,
  set(x,y,t,s){if(!inb(x,y))return;M.g[I(x,y)]=t;if(s!==undefined)M.sol[I(x,y)]=s?1:0},
  fill(t,s){M.g.fill(t);M.sol.fill(s?1:0)},
  gt:(x,y)=>inb(x,y)?M.g[I(x,y)]:-1,
  solid:(x,y)=>!inb(x,y)||M.sol[I(x,y)]===1,
  area(cx,cy,rx,ry,t,s,wob){wob=wob===undefined?.45:wob;
   for(let y=Math.floor(cy-ry-2);y<=Math.ceil(cy+ry+2);y++)for(let x=Math.floor(cx-rx-2);x<=Math.ceil(cx+rx+2);x++){
    if(!inb(x,y))continue;const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry,n=Art.fbm(x,y,M.seed)-.5;
    if(dx*dx+dy*dy+n*wob<1)B.set(x,y,t,s)}},
  trail(pts,w,t,s){t=t===undefined?DI:t;
   for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len*2),nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;
    for(let k=0;k<=n;k++){const u=k/n,wob=Math.sin(k*.33+i*2.1)*.55,px=a[0]+(b[0]-a[0])*u+nx*wob,py=a[1]+(b[1]-a[1])*u+ny*wob,r=w/2;
     for(let y=Math.floor(py-r-1);y<=Math.ceil(py+r+1);y++)for(let x=Math.floor(px-r-1);x<=Math.ceil(px+r+1);x++)if(inb(x,y)&&Math.hypot(x+.5-px,y+.5-py)<=r)B.set(x,y,t,s||0)}}},
  rectSolid(x0,y0,x1,y1,forceX,forceY){
   for(let ty=Math.floor(y0/T);ty<=Math.floor(y1/T);ty++)for(let tx=Math.floor(x0/T);tx<=Math.floor(x1/T);tx++){
    const cx=tx*T+16,cy=ty*T+16;if(inb(tx,ty)&&cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1){M.sol[I(tx,ty)]=1;M.occ[I(tx,ty)]=1}}
   if(forceX!==undefined){const tx=Math.floor(forceX/T),ty=Math.floor(forceY/T);if(inb(tx,ty)){M.sol[I(tx,ty)]=1;M.occ[I(tx,ty)]=1}}},
  prop(s,wx,wy,o){o=o||{};const p={s,x:Math.round(wx),y:Math.round(wy),fx:s.fx||null,k:o.k||'',alpha:o.alpha};M.props.push(p);
   if(o.fp)B.rectSolid(wx-o.fp[0],wy-o.fp[1],wx+o.fp[0],wy,wx,wy-3);
   else if(o.solid)B.rectSolid(wx-4,wy-6,wx+4,wy,wx,wy-3);
   if(o.fx)(p.fx=(p.fx||[]).concat(o.fx));
   return p},
  tprop(s,tx,ty,o){o=o||{};return B.prop(s,tx*T+16+(o.dx||0),(ty+1)*T-(o.dy===undefined?3:o.dy),o)},
  deco(s,wx,wy){M.decals.push({s,x:Math.round(wx),y:Math.round(wy)})},
  occ(tx,ty,r){for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++)if(inb(x,y))M.occ[I(x,y)]=1},
  free(x,y){return inb(x,y)&&!M.sol[I(x,y)]&&!M.occ[I(x,y)]},
  near(x,y,r,fn){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(fn(B.gt(x+i,y+j)))return true;return false},
  denseTrees(pick){
   for(let gy=-1;gy<H+2;gy+=1.5)for(let gx=-1;gx<W+2;gx+=1.7){
    const x=gx+(R()-.5)*1.2,y=gy+(R()-.5)*.9,by=y+.9,tx=Math.floor(x),ty=Math.floor(y),ty2=Math.floor(by);
    if(!inb(tx,ty)||!inb(tx,ty2))continue;
    if(M.g[I(tx,ty)]!==DK||!M.sol[I(tx,ty)]||M.g[I(tx,ty2)]!==DK||!M.sol[I(tx,ty2)])continue;
    M.props.push({s:pick(R),x:Math.round(x*T),y:Math.round(by*T),fx:null,k:'tree'})}},
  flowers(palette){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(M.g[I(x,y)]!==GR||M.sol[I(x,y)]||M.occ[I(x,y)])continue;
    const n=Art.fbm(x,y,77);
    if(n>.6&&R()<.5){const c=Math.floor(Art.fbm(x>>2,y>>2,5)*palette)%S.flower.length;for(let k=0;k<1+(R()<.5?1:0);k++)B.deco(S.flower[(c+k)%S.flower.length],x*T+4+R()*24,y*T+10+R()*20)}
    else if(R()<.05)B.deco(S.fern,x*T+8+R()*16,y*T+14+R()*14)}},
  scatterSolo(list,count,test){let tries=0;while(count>0&&tries++<4000){const x=Math.floor(R()*W),y=Math.floor(R()*H);if(!B.free(x,y)||M.g[I(x,y)]!==GR)continue;if(test&&!test(x,y))continue;
    const s=list[Math.floor(R()*list.length)];B.tprop(s,x,y,{solid:true});B.occ(x,y,1);count--}},
  poi(i,name,x,y,r){M.pois.push({i,name,x,y,r})},
  chest(i,x,y){M.chests.push({i,x,y})},
  item(i,x,y){M.items.push({i,x,y,kind:i%5})}
 };
 return B;
}

/* ---------- Mapa compartilhado Floresta / Caverna: clareiras e trilhas ---------- */
function glades(B,gt,tt,wob){
 [[11,43,8,5.5],[26,37,6,4.5],[38,26,9.5,7],[59,38,8.5,5.8],[57,12,10,6.8],[14,14,8,5.8],[36,7.5,4.8,3.4],[46,45,6,3.6],[66,25,4.2,4.2],[25,23,3.8,3.2],[7,29,4.2,3.6],[48,16,4.2,3.2]]
  .forEach(g=>B.area(g[0],g[1],g[2],g[3],gt,0,wob));
 const tr=(p,w)=>B.trail(p,w,tt,0);
 tr([[11,43],[18,41],[26,37],[32,31],[38,26]],2.2);
 tr([[38,26],[44,31],[52,35],[59,38]],2.2);
 tr([[38,26],[44,20],[48,16],[54,13],[57,12]],2);
 tr([[38,26],[32,24],[25,23],[18,18],[14,14]],2);
 tr([[26,37],[26,41],[30,46],[38,46],[46,45]],1.8);
 tr([[46,45],[52,43],[59,38]],1.8);
 tr([[57,12],[62,18],[66,25],[63,32],[59,38]],1.8);
 tr([[14,14],[11,22],[7,29],[9,36],[11,43]],1.8);
 tr([[38,26],[38,18],[37,13],[36,8]],1.35);
}
function ruins(B,S,cx,cy){
 B.tprop(S.pillar[0],cx-4,cy-2,{fp:[14,8]});B.tprop(S.pillar[0],cx+4,cy-3,{fp:[14,8]});
 B.tprop(S.pillar[1],cx-3,cy+3,{fp:[14,8]});B.tprop(S.pillar[1],cx+3,cy+3,{fp:[14,8]});
 const a=B.tprop(S.arch,cx,cy-3);B.rectSolid(a.x-56,a.y-14,a.x-30,a.y,a.x-44,a.y-3);B.rectSolid(a.x+30,a.y-14,a.x+56,a.y,a.x+44,a.y-3);
 B.tprop(S.statue,cx,cy+1,{fp:[16,8]});B.occ(cx,cy,2);
}
function shrineNook(B,S,def,tx,ty){
 const p=B.tprop(S.shrine,tx,ty,{k:'shrine'});
 B.rectSolid(p.x-50,p.y-18,p.x-22,p.y,p.x-36,p.y-3);B.rectSolid(p.x+22,p.y-18,p.x+50,p.y,p.x+36,p.y-3);
 p.portalColor=def.portal;B.occ(tx,ty,2);
 return p;
}

function burrowNook(B,S,def,tx,ty){
 const p=B.tprop(S.burrow,tx,ty,{k:'burrow'});p.portalColor=def.portal2;
 B.rectSolid(p.x-56,p.y-14,p.x-26,p.y,p.x-40,p.y-3);B.rectSolid(p.x+26,p.y-14,p.x+56,p.y,p.x+40,p.y-3);B.occ(tx,ty,2);return p}
const pas=(p,tx,ty,room)=>({x:tx*T+16,y:(ty+1)*T+8,r:54,room,prop:p});
function makeForest(M,B,S,R,def){
 B.fill(DK,1);glades(B,GR,DI,.5);B.area(5,19,3.4,2.8,GR,0,.5);B.trail([[14,14],[9,17],[5,19]],1.4,DI,0);
 // lago com píer
 B.area(57,12,6.4,4.6,SA,0,.4);B.area(57,12,4.7,3.1,WA,1,.3);B.area(57,12,2.3,1.2,DW,1,.2);
 for(let x=51;x<=55;x++)B.set(x,12,Art.T.PL,0);
 for(let k=0;k<9;k++){const tx=52+Math.floor(R()*10),ty=9+Math.floor(R()*7);if(B.gt(tx,ty)===WA)B.deco(S.lily,tx*T+6+R()*18,ty*T+14+R()*10)}
 for(let k=0;k<10;k++){const a=R()*6.28,tx=Math.round(57+Math.cos(a)*5.6),ty=Math.round(12+Math.sin(a)*4);if(B.gt(tx,ty)===SA&&B.free(tx,ty)){B.tprop(S.reeds,tx,ty,{dx:(R()-.5)*14});M.occ[B.I(tx,ty)]=1}}
 // fonte central
 const f=B.tprop(S.fountain,38,27,{fp:[54,22]});B.occ(38,27,2);
 B.tprop(S.lantern,33,29,{solid:true});B.tprop(S.lantern,43,29,{solid:true});
 B.tprop(S.sign,36,31,{solid:true});B.tprop(S.sign,21,40,{solid:true});B.tprop(S.sign,51,36,{solid:true});
 // cabana
 const cb=B.tprop(S.cabin,59,36,{fp:[58,10]});B.occ(59,36,3);
 B.tprop(S.crates,64,37,{fp:[12,6]});B.tprop(S.barrel,55,37,{fp:[7,5]});B.tprop(S.lantern,57,39,{solid:true});
 for(let x=61;x<=65;x++)B.tprop(S.fence,x,40,{fp:[14,6]});
 // acampamento
 B.tprop(S.camp,45,45,{fp:[24,8]});B.tprop(S.log,49,44,{fp:[34,6]});B.tprop(S.log,49,47,{fp:[34,6]});B.occ(46,45,2);
 // ruínas
 ruins(B,S,14,14);
 // clareira oeste
 B.tprop(S.log,6,31,{fp:[34,6]});B.tprop(S.log,9,27,{fp:[34,6]});B.tprop(S.stump,5,27,{solid:true});B.tprop(S.stump,10,31,{solid:true});
 // mirante
 B.tprop(S.boulder,68,24,{fp:[26,10]});B.tprop(S.boulder,67,28,{fp:[26,10]});
 // círculo de cogumelos
 for(let k=0;k<11;k++){const a=k/11*6.283;B.deco(S.shroom[k%2],26*T+16+Math.cos(a)*76,37*T+22+Math.sin(a)*52)}
 B.occ(26,37,2);
 // abrigo do portal
 const sh1=shrineNook(B,S,def,36,8),sh2=burrowNook(B,S,def,5,20);
 B.tprop(S.bush[0],34,9,{solid:true});B.tprop(S.bush[1],39,9,{solid:true});B.tprop(S.fern,35,10,{});
 // árvores solitárias e vegetação
 B.scatterSolo(S.oak.concat(S.oakS),22,(x,y)=>!B.near(x,y,1,t=>t===DI));
 B.scatterSolo(S.bush,26,(x,y)=>!B.near(x,y,1,t=>t===DI));
 B.scatterSolo(S.rock,14,(x,y)=>!B.near(x,y,1,t=>t===DI));
 for(let y=0;y<M.H;y++)for(let x=0;x<M.W;x++)if(M.g[B.I(x,y)]===GR&&!M.occ[B.I(x,y)]&&B.near(x,y,1,t=>t===DK)&&R()<.09)B.tprop(S.fern,x,y,{});
 B.flowers(6);
 B.denseTrees(R=>{const r=R();return r<.62?S.oak[Math.floor(R()*4)]:r<.88?S.pine[Math.floor(R()*2)]:S.oakS[Math.floor(R()*2)]});
 // conteúdo
 [[0,59,33],[1,55,12],[2,17,10],[3,67,23],[4,6,28],[5,49,47]].forEach(c=>B.chest(c[0],c[1],c[2]));
 [[18,41],[30,34],[35,30],[44,28],[52,35],[49,18],[24,22],[12,24],[27,45],[64,30]].forEach((p,i)=>B.item(i,p[0],p[1]));
 [['Fonte Antiga',38,29,4],['Cabana do Eremita',59,39,4],['Lago Espelhado',52,13,4],['Ruínas Esquecidas',14,16,4],['Círculo de Cogumelos',26,37,3.5],['Acampamento',46,46,3.5]].forEach((p,i)=>B.poi(i,p[0],p[1],p[2],p[3]));
 M.passages=[pas(sh1,36,8,0),pas(sh2,5,20,1)];M.passage=M.passages[0];
}

function makeIsland(M,B,S,R,def){
 B.fill(DW,1);const cx=36,cy=26,rx=31,ry=21;
 for(let y=0;y<M.H;y++)for(let x=0;x<M.W;x++){
  const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry,r=Math.hypot(dx,dy)+(Art.fbm(x,y,31)-.5)*.3;
  if(r<.58)B.set(x,y,DK,1);else if(r<.7)B.set(x,y,GR,0);else if(r<.86)B.set(x,y,SA,0);else if(r<.95)B.set(x,y,WA,1);else B.set(x,y,DW,1)}
 [[36,26,6,4.2],[22,25,4.8,3.6],[49,19,3.8,3],[47,32,4,3],[26,33,3.6,3],[37,39,10,3.8],[25,17,3.2,2.6]].forEach(g=>B.area(g[0],g[1],g[2],g[3],GR,0,.5));
 const tr=(p,w)=>B.trail(p,w,DI,0);
 tr([[36,42],[36,36],[36,31],[36,27]],2.2);tr([[14,26],[20,25],[26,25],[32,26]],2);tr([[58,26],[52,26],[46,26],[40,26]],2);
 tr([[34,12],[35,17],[36,22]],2);tr([[28,17],[35,17]],1.4);tr([[44,24],[47,21],[49,19]],1.5);tr([[32,26],[27,25],[22,25]],1.8);tr([[38,28],[43,31],[47,32]],1.8);tr([[34,28],[30,31],[26,33]],1.8);
 const loop=[];for(let a=0;a<=6.4;a+=.35)loop.push([cx+rx*.78*Math.cos(a),cy+ry*.78*Math.sin(a)]);tr(loop,1.5);
 // píer oeste e ilhota
 for(let x=5;x<=12;x++)B.set(x,28,PL,0);for(let y=28;y<=34;y++)B.set(5,y,PL,0);
 B.area(5,36,3.2,2.6,SA,0,.3);
 B.tprop(S.boat,8,30,{fp:[34,5]});B.tprop(S.palm[0],4,36,{solid:true});B.tprop(S.rock[1],6,37,{solid:true});
 // farol
 B.tprop(S.lighthouse,32,11,{fp:[22,8]});B.occ(32,11,2);B.tprop(S.rock[0],35,12,{solid:true});
 // naufrágio
 B.tprop(S.wreck,57,31,{fp:[72,14]});B.occ(57,31,3);B.tprop(S.barrel,53,32,{fp:[7,5]});
 // vila
 B.tprop(S.hut,30,39,{fp:[50,10]});B.tprop(S.hut,44,39,{fp:[50,10]});B.tprop(S.hut,37,37,{fp:[50,10]});B.occ(37,38,4);
 B.tprop(S.parasol,40,42,{solid:true});B.tprop(S.parasol,33,42,{solid:true});B.tprop(S.crates,47,42,{fp:[14,6]});B.tprop(S.barrel,28,42,{fp:[7,5]});
 B.tprop(S.lantern,35,40,{solid:true});B.tprop(S.sign,36,43,{solid:true});
 // templo
 ruins(B,S,36,26);
 // lagoa
 B.area(22,25,3.4,2.4,WA,1,.3);B.area(22,25,1.6,1,DW,1,.2);
 for(let k=0;k<6;k++){const tx=19+Math.floor(R()*7),ty=23+Math.floor(R()*5);if(B.gt(tx,ty)===WA)B.deco(S.lily,tx*T+6+R()*18,ty*T+14+R()*10)}
 for(let k=0;k<9;k++){const a=R()*6.28,tx=Math.round(22+Math.cos(a)*4.4),ty=Math.round(25+Math.sin(a)*3.2);if(B.gt(tx,ty)===GR&&B.free(tx,ty)){B.tprop(S.reeds,tx,ty,{dx:(R()-.5)*14});M.occ[B.I(tx,ty)]=1}}
 // portal
 const sh1=shrineNook(B,S,def,49,20),sh2=burrowNook(B,S,def,25,18);B.tprop(S.boulder,46,20,{fp:[26,10]});B.tprop(S.boulder,52,21,{fp:[26,10]});
 // vegetação
 for(let y=0;y<M.H;y++)for(let x=0;x<M.W;x++){
  const i=B.I(x,y),dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry,r=Math.hypot(dx,dy);
  if(!B.free(x,y)||M.sol[i])continue;
  if(M.g[i]===SA){if(R()<.032&&r>.74&&r<.85&&!B.near(x,y,1,t=>t===DI)){B.tprop(S.palm[Math.floor(R()*3)],x,y,{solid:true});B.occ(x,y,1)}else if(R()<.06)B.deco(S.shell,x*T+R()*26,y*T+10+R()*18);else if(R()<.02)B.deco(S.starfish,x*T+R()*24,y*T+10+R()*18);else if(R()<.012&&!B.near(x,y,1,t=>t===DI)){B.tprop(S.rock[Math.floor(R()*3)],x,y,{solid:true})}}
  else if(M.g[i]===GR&&R()<.03&&!B.near(x,y,1,t=>t===DI)){B.tprop(R()<.5?S.palm[Math.floor(R()*3)]:S.bush[Math.floor(R()*3)],x,y,{solid:true});B.occ(x,y,1)}}
 B.flowers(6);
 B.denseTrees(R=>R()<.5?S.palm[Math.floor(R()*3)]:S.oak[Math.floor(R()*4)]);
 [[0,5,36],[1,28,11],[2,55,33],[3,37,23],[4,19,26],[5,47,33]].forEach(c=>B.chest(c[0],c[1],c[2]));
 for(let k=0;k<10;k++){const a=k*.628+.3;B.item(k,Math.round(cx+rx*.78*Math.cos(a)),Math.round(cy+ry*.78*Math.sin(a)))}
 [['Farol',32,12,4],['Naufrágio',57,32,4.5],['Vila dos Pescadores',37,39,4],['Templo Esquecido',36,27,4],['Lagoa Escondida',22,26,4],['Píer do Pescador',7,28,3.5]].forEach((p,i)=>B.poi(i,p[0],p[1],p[2],p[3]));
 M.passages=[pas(sh1,49,20,0),pas(sh2,25,18,1)];M.passage=M.passages[0];
}

function makeCave(M,B,S,R,def){
 B.fill(WL,1);glades(B,ST,DI,.95);B.area(5,19,3.4,2.8,ST,0,.9);B.trail([[14,14],[9,17],[5,19]],1.4,DI,0);
 // lago subterrâneo com ponte
 B.area(57,12,6.6,4.8,ST,0,.5);B.area(57,12,5,3.4,WA,1,.4);B.area(57,12,2.6,1.4,DW,1,.3);
 for(let x=50;x<=64;x++)B.set(x,12,PL,0);
 // salão central: altar
 B.tprop(S.altar,38,27,{fp:[46,12]});B.occ(38,27,3);
 B.tprop(S.statue,33,24,{solid:true});B.tprop(S.statue,43,24,{solid:true});
 // acampamento dos mineiros
 B.tprop(S.mineArch,56,36,{k:'arch'});B.rectSolid(56*T+16-44,36*T+29-20,56*T+16-30,36*T+29,56*T-14,36*T+27);B.rectSolid(56*T+16+30,36*T+29-20,56*T+16+44,36*T+29,56*T+46,36*T+27);
 B.tprop(S.cart,62,38,{fp:[30,8]});B.tprop(S.crates,55,40,{fp:[14,6]});B.tprop(S.barrel,64,36,{fp:[7,5]});B.tprop(S.lantern,60,40,{solid:true});B.occ(59,38,3);
 ruins(B,S,14,14);
 B.tprop(S.sign,22,40,{solid:true});B.tprop(S.lantern,15,41,{solid:true});B.tprop(S.lantern,8,44,{solid:true});
 const sh1=shrineNook(B,S,def,36,8),sh2=burrowNook(B,S,def,5,20);
 // cogumelos gigantes (gruta)
 for(let k=0;k<9;k++){const a=k/9*6.283+.3,tx=Math.round(26+Math.cos(a)*3.6),ty=Math.round(37+Math.sin(a)*2.6);if(B.free(tx,ty)&&M.g[B.I(tx,ty)]===ST&&!B.near(tx,ty,1,t=>t===DI)){B.tprop(S.gshroom[k%3],tx,ty,{solid:true});B.occ(tx,ty,1)}}
 // cristais, estalagmites, musgo
 for(let y=1;y<M.H-1;y++)for(let x=1;x<M.W-1;x++){
  const i=B.I(x,y);if(M.sol[i]||M.occ[i]||M.g[i]!==ST)continue;
  const nearWall=B.near(x,y,1,t=>t===WL),nearTrail=B.near(x,y,1,t=>t===DI);
  if(nearWall&&!nearTrail){const r=R();
   if(r<.3){const k=['cyan','purple','pink'][Math.floor(R()*3)];B.tprop(S.crystal[k][Math.floor(R()*3)],x,y,{solid:true});B.occ(x,y,1)}
   else if(r<.4){B.tprop(S.stalag[Math.floor(R()*3)],x,y,{solid:true});B.occ(x,y,1)}
   else if(r<.46){B.tprop(S.gshroom[Math.floor(R()*3)],x,y,{solid:true});B.occ(x,y,1)}}
  else if(!nearWall&&!nearTrail&&R()<.05)B.tprop(S.crystal.cyan[Math.floor(R()*3)],x,y,{solid:true});
  else if(R()<.05)B.deco(S.moss,x*T+R()*20,y*T+12+R()*14);else if(R()<.07)B.deco(S.pebble,x*T+R()*24,y*T+12+R()*14)}
 [[0,45,22],[1,57,13],[2,63,35],[3,10,11],[4,29,39],[5,6,28]].forEach(c=>B.chest(c[0],c[1],c[2]));
 [[18,41],[30,34],[35,30],[44,28],[52,35],[49,18],[24,22],[12,24],[27,45],[64,30]].forEach((p,i)=>B.item(i,p[0],p[1]));
 [['Salão dos Cristais',38,29,4.5],['Acampamento dos Mineiros',59,39,4],['Lago Subterrâneo',52,13,4],['Ruínas Soterradas',14,16,4],['Gruta dos Cogumelos',26,37,3.5],['Altar Brilhante',38,24,3.5]].forEach((p,i)=>B.poi(i,p[0],p[1],p[2],p[3]));
 M.passages=[pas(sh1,36,8,0),pas(sh2,5,20,1)];M.passage=M.passages[0];
}

/* ---------- Acabamento: alcançabilidade, ajuste de posições, índices ---------- */
function finish(M,B,def){
 const W=M.W,H=M.H,I=B.I,reach=new Uint8Array(W*H),q=[];
 // A posição precisa comportar a caixa de colisão inteira do pet, não apenas um tile vazio.
 const standable=(tx,ty)=>{
  const px=tx*T+16,py=(ty+1)*T-6;
  const insideTree=M.props.some(p=>p.k==='tree'&&p.s&&p.s.w&&p.s.h&&px>p.x-p.s.w/2-8&&px<p.x+p.s.w/2+8&&py>p.y-p.s.h+8&&py<p.y+5);
  if(insideTree)return false;
  return [[px-9,py-6],[px+9,py-6],[px-9,py+1],[px+9,py+1],[px,py-3]].every(([x,y])=>{
   const cx=Math.floor(x/T),cy=Math.floor(y/T);
   return B.inb(cx,cy)&&!M.sol[I(cx,cy)];
  });
 };
 const nearestSafe=(tx,ty,onlyReach=false)=>{
  let best=null,bd=Infinity;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
   const i=I(x,y);if(!standable(x,y)||(onlyReach&&!reach[i]))continue;
   const d=(x-tx)*(x-tx)+(y-ty)*(y-ty);
   if(d<bd){bd=d;best=[x,y]}
  }
  return best;
 };
 const spawn=nearestSafe(def.spawn[0],def.spawn[1]);
 const sx=spawn?spawn[0]:Math.max(1,Math.min(W-2,def.spawn[0])),sy=spawn?spawn[1]:Math.max(1,Math.min(H-2,def.spawn[1]));
 // Última proteção: abrir uma área segura real, removendo árvores que sobreponham o spawn.
 if(!spawn){
  for(let y=sy-2;y<=sy+2;y++)for(let x=sx-2;x<=sx+2;x++)if(B.inb(x,y))M.sol[I(x,y)]=0;
  const cx=sx*T+16,cy=(sy+1)*T-6,rx=2*T,ry=2*T;
  M.props=M.props.filter(p=>{
   if(p.k!=='tree'||!p.s||!p.s.w||!p.s.h)return true;
   const overlaps=p.x+p.s.w/2+8>cx-rx&&p.x-p.s.w/2-8<cx+rx&&p.y+5>cy-ry&&p.y-p.s.h+8<cy+ry;
   return !overlaps;
  });
  for(let y=sy-2;y<=sy+2;y++)for(let x=sx-2;x<=sx+2;x++)if(B.inb(x,y))M.sol[I(x,y)]=0;
 }
 M.spawn=[sx,sy];reach[I(sx,sy)]=1;q.push([sx,sy]);
 for(let h=0;h<q.length;h++){const[x,y]=q[h];[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const nx=x+d[0],ny=y+d[1],ni=I(nx,ny);if(B.inb(nx,ny)&&!reach[ni]&&standable(nx,ny)){reach[ni]=1;q.push([nx,ny])}})}
 M.reach=reach;
 const snap=o=>{if(B.inb(o.x,o.y)&&reach[I(o.x,o.y)])return;const best=nearestSafe(o.x,o.y,true);if(best){o.x=best[0];o.y=best[1]}};
 M.passages.forEach(ps=>{
  const target={x:Math.floor(ps.x/T),y:Math.floor(ps.y/T)};snap(target);
  ps.tileX=target.x;ps.tileY=target.y;ps.x=target.x*T+16;ps.y=(target.y+1)*T-6;
  ps.exitX=ps.x;ps.exitY=ps.y;
 });
 M.chests.forEach(snap);M.items.forEach(snap);M.pois.forEach(p=>snap(p));
 M.props.sort((a,b)=>a.y-b.y);
 M.rows=[];for(let i=0;i<H+12;i++)M.rows.push([]);
 M.props.forEach(p=>{const r=Math.max(0,Math.min(H+11,Math.floor(p.y/T)));M.rows[r].push(p)});
 M.drows=[];for(let i=0;i<H+12;i++)M.drows.push([]);
 M.decals.forEach(d=>{const r=Math.max(0,Math.min(H+11,Math.floor(d.y/T)));M.drows[r].push(d)});
 // minimapa (1 px por tile)
 const col={0:'#1f4a2b',1:'#4a9b40',2:'#cfa35d',3:'#e6d291',4:'#3d97d4',5:'#2b79b6',6:'#a8703f',7:'#6b728c',8:'#10142a',9:'#10142a'};
 const[mc,mx]=Art.cv(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){mx.fillStyle=col[M.g[I(x,y)]];mx.fillRect(x,y,1,1)}
 M.mini=mc;const[sc2]=Art.cv(W,H);M.seen=sc2;
 M.lights=[];M.props.forEach(p=>{if(p.fx)p.fx.forEach(f=>{if(f.t==='glow'||f.t==='fire')M.lights.push({x:p.x-p.s.ax*A+f.x*A,y:p.y-(p.s.ay+1)*A+f.y*A,r:(f.r||70),c:f.c||'255,170,80'})})});
 M.tc=[new Array(W*H),new Array(W*H)];M.atlasGT=(x,y)=>B.inb(x,y)?M.g[I(x,y)]:-1;
}
function build(id,visitSeed){
 const seed=seedFor(id,visitSeed),cacheKey=id+':'+seed;
 if(cache[cacheKey])return cache[cacheKey];
 const def=DEFS[id],M={id,def,W:def.W,H:def.H,g:new Uint8Array(def.W*def.H),sol:new Uint8Array(def.W*def.H),occ:new Uint8Array(def.W*def.H),props:[],decals:[],chests:[],items:[],pois:[],passage:null,seed:seed%2147483647,visitSeed:seed};
 M.R=Art.rng(seed);M.S=Art.sprites(def.theme);M.atlas=new Art.Atlas(def.theme);M.sides=[Art.sideRoom(def.theme,0),Art.sideRoom(def.theme,1)];
 const B=builder(M);def.make(M,B,M.S,M.R,def);
 // Biblioteca procedural: cada visita recebe novos esconderijos, pontos de interesse e objetos coletáveis.
 const extraChest=2+Math.floor(M.R()*3),extraItems=5+Math.floor(M.R()*6);
 const spots=[];let tries=0;
 while(spots.length<extraChest+extraItems&&tries++<5000){const x=2+Math.floor(M.R()*(M.W-4)),y=2+Math.floor(M.R()*(M.H-4)),i=y*M.W+x;
  if(M.g[i]!== (id==='caverna'?ST:GR)||M.sol[i]||M.occ[i]||spots.some(q=>Math.hypot(q[0]-x,q[1]-y)<3)||M.chests.some(q=>Math.hypot(q.x-x,q.y-y)<3)||M.items.some(q=>Math.hypot(q.x-x,q.y-y)<3))continue;
  if(!B.near(x,y,1,t=>t===DI)&&M.R()<.72)continue;spots.push([x,y]);
 }
 spots.forEach((q,i)=>{if(i<extraChest)B.chest(6+i,q[0],q[1]);else B.item(10+i-extraChest,q[0],q[1])});
 const discoveries=['Santuário Oculto','Ruínas Ocultas','Jardim Luminoso','Pedra dos Desejos','Ninho Misterioso','Círculo Antigo','Fonte Secreta','Observatório Perdido','Trilha das Fadas','Câmara Esquecida'];
 const poiSpots=[];tries=0;while(poiSpots.length<3&&tries++<2500){const x=2+Math.floor(M.R()*(M.W-4)),y=2+Math.floor(M.R()*(M.H-4)),i=y*M.W+x;if(M.g[i]!== (id==='caverna'?ST:GR)||M.sol[i]||M.occ[i]||spots.some(q=>Math.hypot(q[0]-x,q[1]-y)<4)||poiSpots.some(q=>Math.hypot(q[0]-x,q[1]-y)<5)||M.chests.some(q=>Math.hypot(q.x-x,q.y-y)<4)||M.items.some(q=>Math.hypot(q.x-x,q.y-y)<4))continue;poiSpots.push([x,y])}
 poiSpots.forEach((q,i)=>B.poi(6+i,discoveries[Math.floor(M.R()*discoveries.length)],q[0],q[1],2.2+M.R()*1.2));
 // As salas secretas também mudam: plataformas e baús variam sem tornar os saltos impossíveis.
 M.sides.forEach((R,room)=>{const r=Art.rng(seed+room*7919+313);R.chests.forEach((c,i)=>{const p=R.plats[(i+room)%R.plats.length];c.x=Math.max(90,Math.min(R.RW-70,p[0]+p[2]*.5+(r()-.5)*Math.min(34,p[2]*.25)));c.y=p[1]-2});
  if(room===1&&R.chests.length>3)R.chests.length=3;
  R.decor.forEach(d=>{d.x=Math.max(40,Math.min(R.RW-40,d.x+(r()-.5)*90))});
 });
 finish(M,B,def);cache[cacheKey]=M;const keys=Object.keys(cache);if(keys.length>6)delete cache[keys[0]];return M;
}
window.PLExploreMaps={DEFS,build,hash,T,A};
})();
