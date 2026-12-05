/* Pet Life — inventário da exploração, no estilo do Minecraft (V8.48)
   Regras copiadas do sistema do Minecraft (Java):
   - barra de 5 slots, começa vazia;
   - pegar item: completa primeiro uma pilha existente (a do slot selecionado tem prioridade),
     depois ocupa o primeiro slot vazio, do 1 ao 5; se só couber parte, o resto fica no chão;
   - cada item tem tamanho máximo de pilha (armas 1, comida 64, flechas 64, poções 16);
   - Q solta 1 item do slot selecionado; Ctrl+Q (ou Shift+Q) solta a pilha inteira;
   - item solto vira entidade no chão: só pode ser pego de novo após 2 s (itens de monstro: 0,5 s);
   - item no chão some depois de 5 minutos (6000 ticks), contados só enquanto o mapa está ativo;
   - itens iguais próximos se fundem em uma pilha (até o máximo); o tempo restante fica com o mais novo;
   - comer leva 1,6 s (32 ticks) e é cancelado ao trocar de slot;
   - mão vazia também ataca (dano baixo).
   Salvo só no aparelho (localStorage). Não usa Supabase nem SQL. */
(()=>{'use strict';
const KEY='petlife_inventory_mc_v1',OLD='petlife_battle_inventory_v1';
const SLOTS=5,DESPAWN_MS=300000,PICK_R=30,DELAY_PLAYER=2000,DELAY_MOB=500,MERGE_R=20,EAT_MS=1600,FIST=2;
const items={
 pao:{n:'Pão',e:'🍞',heal:18,max:64},fruta:{n:'Fruta',e:'🍎',heal:25,max:64},
 pocao:{n:'Poção',e:'🧪',heal:45,max:16},elixir:{n:'Elixir',e:'✨',heal:70,max:16},
 espada:{n:'Espada Inicial',e:'🗡️',atk:10,max:1,blade:'#8bc8ff'},bronze:{n:'Espada de Bronze',e:'⚔️',atk:15,max:1,blade:'#d9985a'},
 cristal:{n:'Lâmina Cristalina',e:'💎',atk:23,max:1,blade:'#b58cff'},relic:{n:'Lâmina Celestial',e:'🌟',atk:32,max:1,blade:'#ffe27a'},
 arco:{n:'Arco de Explorador',e:'🏹',atk:12,max:1},flecha:{n:'Flechas',e:'➶',max:64}
};
const clampInt=(v,a,b,def)=>{v=Math.floor(Number(v));return Number.isFinite(v)?Math.max(a,Math.min(b,v)):def};
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};

/* ---------- estado salvo ---------- */
let d=null;
try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch{d=null}
if(!d||typeof d!=='object'){
 let o={};try{o=JSON.parse(localStorage.getItem(OLD)||'{}')||{}}catch{o={}}
 d={hp:o.hp,kills:o.kills,bosses:o.bosses,map:o.map}; // só vida e progresso de combate; o inventário recomeça vazio
}
d.slots=Array.isArray(d.slots)?d.slots.slice(0,SLOTS):[];while(d.slots.length<SLOTS)d.slots.push(null);
d.slots=d.slots.map(x=>x&&items[x.id]?{id:x.id,qty:clampInt(x.qty,1,items[x.id].max,0)}:null).map(x=>x&&x.qty>0?x:null);
d.max=100;d.hp=clampInt(d.hp,0,100,100);
d.kills=Object.fromEntries(Object.entries(obj(d.kills)).map(([k,v])=>[k,clampInt(v,0,1e6,0)]));
d.bosses=obj(d.bosses);d.milestones=obj(d.milestones);
d.overflow=Array.isArray(d.overflow)?d.overflow.filter(x=>x&&items[x.id]&&x.qty>0).slice(0,40):[];
let selected=clampInt(d.selected,0,SLOTS-1,0);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};

/* ---------- avisos (texto acima da barra, como o nome do item no Minecraft) ---------- */
let toastTimer=0;
function hud(){return document.getElementById('plAdventureHud')}
function toast(text,ms){const h=hud();if(!h)return;let t=document.getElementById('plInvToast');if(!t){t=document.createElement('div');t.id='plInvToast';h.appendChild(t)}
 t.textContent=text;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),ms||2000)}
function changed(){save();window.dispatchEvent(new CustomEvent('petlife-inventory-changed'));
 window.dispatchEvent(new CustomEvent('petlife-inventory-selection',{detail:{index:selected,slot:d.slots[selected]||null}}))}

/* ---------- inventário ---------- */
function insert(id,q){
 const mx=items[id].max;
 const fill=i=>{const s=d.slots[i];if(q>0&&s&&s.id===id&&s.qty<mx){const t=Math.min(q,mx-s.qty);s.qty+=t;q-=t}};
 fill(selected);for(let i=0;i<SLOTS;i++)fill(i);          // 1º: pilhas existentes (selecionado primeiro)
 for(let i=0;i<SLOTS&&q>0;i++)if(!d.slots[i]){const t=Math.min(q,mx);d.slots[i]={id,qty:t};q-=t} // 2º: primeiro slot vazio
 return q}
const canTake=id=>{const mx=items[id].max;return d.slots.some(s=>!s||(s.id===id&&s.qty<mx))};
function arrows(){return d.slots.reduce((n,s)=>n+(s&&s.id==='flecha'?s.qty:0),0)}
function takeArrow(){const i=d.slots.findIndex(s=>s&&s.id==='flecha');if(i<0)return false;d.slots[i].qty--;if(d.slots[i].qty<=0)d.slots[i]=null;return true}
function setSelected(i){if(!Number.isInteger(i)||i<0||i>=SLOTS)return false;if(i!==selected)cancelEat();selected=i;d.selected=i;
 const s=d.slots[i];if(s)toast(items[s.id].n+(s.qty>1?' ×'+s.qty:''),1800);
 window.dispatchEvent(new CustomEvent('petlife-inventory-selection',{detail:{index:i,slot:s||null}}));window.dispatchEvent(new CustomEvent('petlife-inventory-changed'));return true}

/* ---------- itens no chão ---------- */
let G=null,mergeT=0,saveT=0,warnT=0,uiT=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
function solid(x,y){if(!G)return true;const M=G.M,tx=Math.floor(x/32),ty=Math.floor(y/32);return tx<0||ty<0||tx>=M.W||ty>=M.H||M.sol[ty*M.W+tx]===1}
function spawn(id,qty,x,y,o){o=o||{};if(!G||!items[id]||qty<1)return null;
 if(solid(x,y)){x=G.P.x;y=G.P.y}
 const it={id,qty,x,y,vx:o.vx||0,vy:o.vy||0,age:o.age||0,delay:o.delay==null?DELAY_MOB:o.delay,ph:Math.random()*6.28};G.list.push(it);return it}
function persist(){if(!G)return;d.ground={map:G.map,seed:G.seed,items:G.list.map(i=>({id:i.id,qty:i.qty,x:Math.round(i.x),y:Math.round(i.y),age:Math.round(i.age),delay:Math.round(i.delay)}))};save()}
function enter(map,M,P,seed){
 G={map,seed,M,P,list:[],mode:'top'};
 const g=d.ground;
 if(g&&g.map===map&&g.seed===seed&&Array.isArray(g.items))g.items.forEach(i=>{if(items[i.id]&&i.qty>0&&i.age<DESPAWN_MS&&!solid(i.x,i.y))G.list.push({id:i.id,qty:Math.min(i.qty,items[i.id].max),x:i.x,y:i.y,vx:0,vy:0,age:i.age,delay:i.delay||0,ph:Math.random()*6.28})});
 d.ground=null;
 const ov=d.overflow.splice(0);ov.forEach(o=>spawn(o.id,o.qty,P.x,P.y,{vx:rnd(-60,60),vy:rnd(-60,60),delay:DELAY_MOB}));
 if(ov.length)save();
 setTimeout(ensureUI,0)}
function leave(){if(!G)return;cancelEat();persist();G=null}
function update(dt,P,mode,trans){
 if(!G)return;G.P=P;G.mode=mode;
 uiT-=dt;if(uiT<=0){uiT=1;ensureUI()}
 if(mode!=='top'||trans)return;                       // mapa fora de foco: o tempo de vida fica pausado
 const ms=dt*1000;
 for(let k=G.list.length-1;k>=0;k--){const it=G.list[k];
  it.age+=ms;if(it.age>=DESPAWN_MS){G.list.splice(k,1);continue}
  if(it.delay>0)it.delay=Math.max(0,it.delay-ms);
  if(it.vx||it.vy){const nx=it.x+it.vx*dt,ny=it.y+it.vy*dt;if(!solid(nx,it.y))it.x=nx;else it.vx=0;if(!solid(it.x,ny))it.y=ny;else it.vy=0;
   const f=Math.exp(-dt*6);it.vx*=f;it.vy*=f;if(Math.abs(it.vx)<4)it.vx=0;if(Math.abs(it.vy)<4)it.vy=0}}
 mergeT-=dt;if(mergeT<=0){mergeT=.4;merge()}
 warnT=Math.max(0,warnT-dt);
 for(let k=G.list.length-1;k>=0;k--){const it=G.list[k];
  if(it.delay>0||Math.hypot(P.x-it.x,P.y-it.y)>PICK_R)continue;
  if(!canTake(it.id)){if(warnT<=0){warnT=2.5;toast('Inventário cheio! Solte um item (botão ⬇ ou tecla Q) para pegar '+items[it.id].n+'.',2600);flashFull()}continue}
  const before=it.qty,left=insert(it.id,it.qty);
  if(left<before){const got=before-left;if(left<=0)G.list.splice(k,1);else it.qty=left;
   toast('+'+got+' '+items[it.id].n,1400);changed()}}
 saveT-=dt;if(saveT<=0){saveT=5;persist()}}
function merge(){const L=G.list;
 for(let i=0;i<L.length;i++){const a=L[i];if(!a)continue;
  for(let j=i+1;j<L.length;j++){const b=L[j];if(!b||b.id!==a.id)continue;
   if(Math.hypot(a.x-b.x,a.y-b.y)>MERGE_R)continue;
   const mx=items[a.id].max;if(a.qty+b.qty>mx)continue;
   const keep=a.age<=b.age?a:b,gone=keep===a?b:a;keep.qty+=gone.qty;keep.delay=Math.max(keep.delay,gone.delay);L[L.indexOf(gone)]=null}}
 G.list=L.filter(Boolean)}
function draw(ctx,now){
 if(!G||!G.list.length)return;const t=now/1000;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 G.list.slice().sort((a,b)=>a.y-b.y).forEach(it=>{
  const bob=Math.sin(t*2.6+it.ph)*2.4,spin=Math.max(.18,Math.abs(Math.cos(t*1.4+it.ph))),copies=it.qty<=1?1:it.qty<=16?2:it.qty<=32?3:4;
  ctx.globalAlpha=.28;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(it.x,it.y,8+copies,3,0,0,7);ctx.fill();
  const left=DESPAWN_MS-it.age;ctx.globalAlpha=left<5000?(Math.floor(now/180)%2?.35:1):1; // pisca nos últimos 5 s (aviso visual)
  ctx.font='15px sans-serif';
  for(let c=0;c<copies;c++){ctx.save();ctx.translate(it.x+(c-(copies-1)/2)*3,it.y-11+bob-c*1.5);ctx.scale(spin,1);ctx.fillText(items[it.id].e,0,0);ctx.restore()}
  ctx.globalAlpha=1});
 ctx.restore()}

/* ---------- soltar item ---------- */
function drop(all){
 if(!G||G.mode!=='top'){toast('Não dá para soltar itens aqui.',1600);return false}
 const s=d.slots[selected];if(!s){toast('Slot vazio.',1200);return false}
 cancelEat();
 const n=all?s.qty:1;s.qty-=n;if(s.qty<=0)d.slots[selected]=null;
 const f=G.P.face||1;spawn(s.id,n,G.P.x+f*8,G.P.y-4,{vx:f*260,vy:rnd(-20,20),delay:DELAY_PLAYER});
 toast('Soltou '+n+' '+items[s.id].n,1400);changed();persist();return true}

/* ---------- comer (1,6 s, igual ao Minecraft) ---------- */
let eating=null;
function cancelEat(){if(eating){clearInterval(eating.iv);eating=null}}
function startEat(){
 const s=d.slots[selected];if(!s||!items[s.id].heal)return;
 if(eating)return;if(d.hp>=d.max){toast('Sua vida já está cheia.',1400);return}
 const slot=selected,id=s.id;eating={slot,id,t:0,iv:0};
 eating.iv=setInterval(()=>{if(!eating)return;const cur=d.slots[slot];
  if(!cur||cur.id!==id||selected!==slot){cancelEat();return}
  eating.t+=100;if(eating.t<EAT_MS){toast('Comendo '+items[id].n+'…',300);return}
  cancelEat();cur.qty--;if(cur.qty<=0)d.slots[slot]=null;
  d.hp=Math.min(d.max,d.hp+items[id].heal);toast('+'+items[id].heal+' de vida',1400);changed()},100)}

/* ---------- controles e interface ---------- */
const exploring=()=>document.getElementById('exploreModal')?.classList.contains('exploration-active');
function flashFull(){const el=document.getElementById('plExploreSlots');if(!el)return;el.classList.remove('full');void el.offsetWidth;el.classList.add('full')}
function ensureUI(){
 const h=hud();if(!h)return;
 if(!document.getElementById('plInvToast')){const t=document.createElement('div');t.id='plInvToast';h.appendChild(t)}
 if(!document.getElementById('plDropBtn')){
  const b=document.createElement('button');b.type='button';b.id='plDropBtn';b.innerHTML='<span>⬇</span><small>SOLTAR</small>';
  b.setAttribute('aria-label','Soltar item selecionado (segure para soltar a pilha toda)');h.appendChild(b);
  let timer=0,fired=false;
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();fired=false;clearTimeout(timer);timer=setTimeout(()=>{fired=true;drop(true)},550)});
  const end=e=>{clearTimeout(timer);if(e.type==='pointerup'&&!fired)drop(false)};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('pointerleave',()=>clearTimeout(timer))}}
document.addEventListener('keydown',e=>{
 if(!exploring()||e.repeat||(e.target&&e.target.closest&&e.target.closest('input,textarea')))return;
 if(e.key==='q'||e.key==='Q'){e.preventDefault();drop(e.ctrlKey||e.shiftKey)}});
document.addEventListener('wheel',e=>{
 if(!exploring()||!(e.target&&e.target.closest&&e.target.closest('#exploreGame')))return;
 e.preventDefault();setSelected((selected+(e.deltaY>0?1:-1)+SLOTS)%SLOTS)},{passive:false});
window.addEventListener('pagehide',()=>{if(G)persist()});

/* ---------- combate no mundo ---------- */
function say(t){toast(t,1500)}
function action(){
 const s=d.slots[selected],it=s&&items[s.id];
 if(it&&it.heal){startEat();return}
 if(window.PLEnemies?.active?.())window.PLEnemies.attack();else say('Nenhum inimigo próximo.')}
function dropLoot(id,q,x,y){
 if(G&&x!=null&&y!=null){spawn(id,q,x,y,{vx:rnd(-90,90),vy:rnd(-90,90),delay:DELAY_MOB});return}
 const left=insert(id,q);if(left>0){d.overflow.push({id,qty:left})}}
function give(id,q){q=Math.max(1,Math.floor(Number(q)||1));if(!items[id])return false;
 const left=insert(id,q);changed();
 if(left>0){if(G){spawn(id,left,G.P.x,G.P.y,{vx:rnd(-50,50),vy:rnd(-50,50),delay:DELAY_MOB});toast('Inventário cheio! '+items[id].n+' caiu no chão.',2600);flashFull();persist()}else{d.overflow.push({id,qty:left});save()}}
 else toast('+'+q+' '+items[id].n,1600);
 return true}
window.PLGround={enter,leave,update,draw,spawn:(id,q,x,y)=>spawn(id,q,x,y),count:()=>G?G.list.length:0};
window.PLBattle={
 selectSlot:i=>setSelected(i),
 useSelected:action,action,
 attack:()=>{if(window.PLEnemies?.active?.())window.PLEnemies.attack()},
 dropSelected:all=>drop(!!all),
 give,itemName:id=>items[id]?.n||'item',
 worldDamage:arrow=>{
  const s=d.slots[selected];
  if(arrow){if(!s||!['arco','flecha'].includes(s.id))return 0;if(!arrows()){say('Você não tem flechas!');return 0}takeArrow();changed();return items.arco.atk}
  const it=s&&items[s.id];return it&&it.atk&&s.id!=='arco'?it.atk:FIST},
 grant:(map,name,x,y)=>{
  d.kills[map]=(d.kills[map]||0)+1;const k=d.kills[map],loot=['pao','fruta','pocao'][Math.floor(Math.random()*3)];
  const once=(key,id,q)=>{const m=map+':'+key;if(!d.milestones[m]){d.milestones[m]=1;dropLoot(id,q,x,y)}};
  dropLoot(loot,1,x,y);if(k>=3)once('bronze','bronze',1);if(k>=5)once('arco','arco',1);if(k>=7)dropLoot('flecha',5,x,y);if(k>=8)once('cristal','cristal',1);
  save();return items[loot].n},
 grantBoss:(map,x,y)=>{d.bosses[map]=true;dropLoot(map==='caverna'?'relic':'cristal',1,x,y);dropLoot('elixir',2,x,y);save();return (map==='caverna'?items.relic.n:items.cristal.n)+' e 2 Elixires'},
 bossReady:map=>((d.kills[map]||0)>=3)&&!d.bosses[map],
 bossDefeated:map=>!!d.bosses[map],
 hurt:n=>{d.hp-=n;if(d.hp<=0){d.hp=25;cancelEat();save();return true}save();return false},
 heal:n=>{d.hp=Math.min(d.max,d.hp+n);save()},
 getHP:()=>[d.hp,d.max],
 getSlots:()=>d.slots.map(s=>s?{id:s.id,name:items[s.id].n,icon:items[s.id].e,qty:s.id==='arco'?arrows():s.qty}:null),
 getSelected:()=>selected,
 getHeld:()=>{const s=d.slots[selected];return s?{id:s.id,blade:items[s.id].blade||null,icon:items[s.id].e}:null}
};
})();
