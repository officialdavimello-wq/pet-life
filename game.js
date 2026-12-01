const $=id=>document.getElementById(id),KEY="petlife-family-2d-v1";
const pets={lora:{name:"Lora",mood:"CRA! Oi! Vamos brincar?",kind:"parrot"},luna:{name:"Luna",mood:"Prrr... tem cenourinha?",kind:"guinea"},pipoca:{name:"Pipoca",mood:"Piu! Cadê meu petisco?",kind:"hamster"},dog:{name:"Thor",mood:"Au au! Vamos passear?",kind:"dog"},cat:{name:"Mimi",mood:"Miau... quero um carinho.",kind:"cat"},rabbit:{name:"Nuvem",mood:"Nhac! Tem uma cenourinha?",kind:"rabbit"},mimo_fada:{name:"Aurora",mood:"Sou guardiã dos sonhos da floresta!",kind:"rabbit"},lontra_pirata:{name:"Capitã Maré",mood:"Tesouros e aventuras!",kind:"cat"},draco_cristal:{name:"Draco Prismático",mood:"Meu brilho vem dos cristais ancestrais!",kind:"dog"}};
let data=JSON.parse(localStorage.getItem(KEY)||"null");
const cooldown={feed:3000,water:3000,play:12000,bath:20000,cuddle:8000,sleep:25000,battle:20000};
const CARE={hunger:4*60*1000,thirst:3*60*1000,happy:8*60*1000,energy:10*60*1000},OFFLINE_CAP=2*60*60*1000;
const WEEKLY_EVENTS=[
 {title:"Chuva de moedas",desc:"Moedas estão caindo do céu!",icon:"🪙",reward:20,effect:"🪙"},{title:"Tempestade de baús",desc:"Baús misteriosos despencaram pelo quarto!",icon:"🎁",reward:24,effect:"🎁"},{title:"Meteoro dourado",desc:"Um meteoro brilhante passou voando!",icon:"☄️",reward:28,effect:"✨"},{title:"Arco-íris maluco",desc:"O quarto ficou cheio de cores e sorte!",icon:"🌈",reward:18,effect:"🌈"},{title:"Chuva de petiscos",desc:"Petiscos estão caindo por todo lado!",icon:"🍪",reward:20,effect:"🍪"},{title:"Chuva de estrelas",desc:"Estrelas cadentes iluminam o quarto!",icon:"⭐",reward:25,effect:"⭐"},{title:"Presente gigante",desc:"Uma chuva de presentes surpresa começou!",icon:"🎀",reward:26,effect:"🎁"},{title:"Invasão de patinhos",desc:"Patinhos de borracha tomaram conta do lugar!",icon:"🦆",reward:18,effect:"🦆"},{title:"Chuva de cristais",desc:"Cristais brilhantes estão caindo!",icon:"💎",reward:30,effect:"💎"},{title:"Desfile dos pets",desc:"Uma festa de bichinhos começou!",icon:"🐾",reward:22,effect:"🐾"},{title:"Explosão de confete",desc:"É confete para todo lado!",icon:"🎉",reward:20,effect:"🎉"},{title:"Superlua",desc:"A superlua apareceu e trouxe um prêmio especial!",icon:"🌕",reward:35,effect:"🌟"}
];
// Biblioteca procedural: combinações dão milhares de eventos com raridades escalonadas.
const EVENT_PREFIX=["Caos Cósmico","Festival Infinito","Invasão","Mutação","Apocalipse","Portal","Anomalia","Carnaval","Chuva","Revolta","Fenda","Milagre","Tempestade","Conspiração","Desfile","Julgamento","Nebulosa","Dimensão","Colapso","Supernova"];
const EVENT_OBJECT=["de patinhos","de moedas","de chefões","de petiscos","de cristais","de gatos gigantes","de baús","de portais","de relíquias","de meteoros","de robôs","de fadas","de coelhos","de dragões","de brinquedos","de estrelas","de clones","de missão","de XP","de tesouros"];
const EVENT_ACTION=["invadiram o mundo","caíram do céu","transformaram tudo","abriram um portal","desafiaram os exploradores","duplicaram as recompensas","criaram uma dimensão","fizeram o mapa flutuar","estão dando presentes","convocaram um boss","mudaram a gravidade","embaralharam os mapas","criaram uma corrida","liberaram uma caça","ativaram um modo turbo"];
const EVENT_RARITIES=[{name:"Comum",chance:0.72,mult:1},{name:"Incomum",chance:0.20,mult:3},{name:"Raro",chance:0.065,mult:12},{name:"Épico",chance:0.013,mult:60},{name:"Lendário",chance:0.001999,mult:250},{name:"Singular (1 em 1 milhão)",chance:0.000001,mult:1000000}];
function rollRarity(){let r=Math.random();for(const tier of EVENT_RARITIES){if(r<tier.chance)return tier;r-=tier.chance}return EVENT_RARITIES[0]}
function generateCrazyEvent(){const tier=rollRarity(),title=EVENT_PREFIX[Math.floor(Math.random()*EVENT_PREFIX.length)]+" "+EVENT_OBJECT[Math.floor(Math.random()*EVENT_OBJECT.length)];return{title,desc:title+" "+EVENT_ACTION[Math.floor(Math.random()*EVENT_ACTION.length)]+"!",icon:["🎉","🌌","🌀","🐲","🪙","🎁","💥","🦄","⭐"][Math.floor(Math.random()*9)],effect:"✨",reward:Math.min(100000000,Math.round((18+Math.random()*40)*tier.mult)),tier:tier.name,mult:tier.mult}}
function eventLibraryCount(){return EVENT_PREFIX.length*EVENT_OBJECT.length*EVENT_ACTION.length}
let __plWeeklyEventCache={key:"",event:null};
function weeklyEventNow(now=new Date()){if(now.getDay()!==6||now.getHours()!==12)return null;const minute=now.getMinutes();if(minute>=60)return null;const slot=Math.floor(minute/5),date=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0"),key=date+"-"+slot;if(__plWeeklyEventCache.key!==key){__plWeeklyEventCache={key,event:Math.random()<0.22?generateCrazyEvent():WEEKLY_EVENTS[slot%WEEKLY_EVENTS.length]};}return{...__plWeeklyEventCache.event,slot,secondsLeft:(4-minute%5)*60+(60-now.getSeconds())%60,date}}
function updateWeeklyEvent(){const box=$("weeklyEvent"),claim=$("weeklyEventClaim");if(!box||!data)return;const e=weeklyEventNow();if(!e){box.classList.remove("event-live");$("weeklyEventTitle").textContent="Próximo evento maluco: sábado, 12h";$("weeklyEventDesc").textContent="Das 12h às 13h, um evento novo aparece a cada 5 minutos.";$("weeklyEventTimer").textContent="Aguardando sábado";claim.hidden=true;return}box.classList.add("event-live");$("weeklyEventTitle").textContent=e.icon+" "+e.title;$("weeklyEventDesc").textContent=e.desc;$("weeklyEventTimer").textContent="Próximo evento em "+String(Math.floor(e.secondsLeft/60)).padStart(2,"0")+":"+String(e.secondsLeft%60).padStart(2,"0");const key=e.date+"-"+e.slot,claimed=Array.isArray(data.weeklyEventClaims)?data.weeklyEventClaims:[];claim.hidden=false;claim.disabled=claimed.includes(key);claim.textContent=claim.disabled?"Recompensa recebida":"Coletar +"+e.reward+" moedas";claim.dataset.eventKey=key;if(window.__plLastEventSlot!==key){window.__plLastEventSlot=key;drawRoom()}}
function claimWeeklyEvent(){const e=weeklyEventNow();if(!e)return;const key=e.date+"-"+e.slot;data.weeklyEventClaims=Array.isArray(data.weeklyEventClaims)?data.weeklyEventClaims:[];if(data.weeklyEventClaims.includes(key))return;data.weeklyEventClaims.push(key);data.weeklyEventClaims=data.weeklyEventClaims.slice(-24);trackProgress("weekly_event");addCoins(e.reward);addXP(5);save();updateWeeklyEvent();notice("Evento "+(e.tier||"especial")+" concluído! +"+e.reward+" moedas e +5 XP.")}

let lastCareSave=Date.now();
function careStats(){data.careStats=data.careStats&&typeof data.careStats==="object"?data.careStats:{good:0,play:0,mistakes:0,critical:{}};const s=data.careStats;s.good=Math.max(0,Number(s.good)||0);s.play=Math.max(0,Number(s.play)||0);s.mistakes=Math.max(0,Number(s.mistakes)||0);s.critical=s.critical&&typeof s.critical==="object"?s.critical:{};return s}
function personalityStats(){data.personalityStats=data.personalityStats&&typeof data.personalityStats==="object"?data.personalityStats:{play:0,cuddle:0,feed:0,sleep:0};for(const k of ["play","cuddle","feed","sleep"])data.personalityStats[k]=Math.max(0,Number(data.personalityStats[k])||0);return data.personalityStats}
function currentPersonality(){const s=personalityStats(),items=[{id:"brincalhao",name:"Brincalhão",color:"#e99b45",score:s.play},{id:"carinhoso",name:"Carinhoso",color:"#e783a2",score:s.cuddle},{id:"guloso",name:"Guloso",color:"#75a95e",score:s.feed},{id:"dorminhoco",name:"Dorminhoco",color:"#8b83c7",score:s.sleep}].sort((a,b)=>b.score-a.score);return items[0].score>=3&&items[0].score>items[1].score?items[0]:{id:"equilibrado",name:"Equilibrado",color:"#579db0",score:0}}
function recordCare(action){if(!data)return;const ps=personalityStats();if(action==="play")ps.play++;if(action==="cuddle"||action==="bath")ps.cuddle++;if(action==="feed")ps.feed++;if(action==="sleep")ps.sleep++;const s=careStats(),need={feed:["hunger",55],water:["thirst",55],bath:["happy",55],cuddle:["happy",55],sleep:["energy",45]}[action];if(action==="play")s.play++;else if(need&&data[need[0]]<=need[1])s.good++}
function updateCareMistakes(){const s=careStats();let changed=false;for(const k of ["hunger","thirst","happy","energy"]){if(data[k]<=15&&!s.critical[k]){s.critical[k]=true;s.mistakes++;changed=true}else if(data[k]>=36&&s.critical[k]){s.critical[k]=false;changed=true}}return changed}
function evolutionPath(){const s=careStats();if(s.mistakes>=3&&s.mistakes>s.good)return "resistente";if(s.play>=8&&s.play>s.good)return "aventureiro";if(s.good>=8)return "cuidadoso";return "equilibrado"}
function evolutionPathName(){return ({cuidadoso:"Cuidadoso",aventureiro:"Aventureiro",resistente:"Resistente",equilibrado:"Equilibrado"})[evolutionPath()]}
function currentEvolutionPath(){return data.evolutionForm||evolutionPath()}
function syncEvolutionForm(){if(data.level>=10&&!data.evolutionForm)data.evolutionForm=evolutionPath()}
function applyCareDecay(now=Date.now()){if(!data)return false;const fallback=Number(data.careUpdatedAt)||now;data.careTimes=data.careTimes&&typeof data.careTimes==="object"?data.careTimes:{hunger:fallback,thirst:fallback,happy:fallback,energy:fallback};let changed=false;for(const [key,period] of Object.entries(CARE)){let last=Number(data.careTimes[key])||fallback;if(now-last>OFFLINE_CAP)last=now-OFFLINE_CAP;const elapsed=Math.max(0,now-last),loss=Math.floor(elapsed/period);if(loss>0){const before=Number(data[key])||0;data[key]=Math.max(0,before-loss);data.careTimes[key]=last+loss*period;changed=changed||data[key]!==before;}else data.careTimes[key]=last;}data.careUpdatedAt=now;return updateCareMistakes()||changed;}
let animation={action:"",until:0},animationFrame=0,activeShopTab="comidas",careHold=null,careHoldTimer=0;
let roomMove={x:320,y:260,fromX:320,fromY:260,toX:320,toY:260,start:0,duration:0};
function save(){
 if(!data)return;
 const safeScore=o=>Math.max(0,Number(o&&o.level)||0)*100+Math.max(0,Number(o&&o.xp)||0);
 try{const prev=JSON.parse(localStorage.getItem(KEY)||"null");if(prev&&safeScore(prev)>safeScore(data)){notice("Proteção de save: progresso anterior preservado.");return;}
 if(prev){const bk=JSON.parse(localStorage.getItem("petlife-backups-v1")||"[]");bk.unshift({savedAt:Date.now(),save:prev});localStorage.setItem("petlife-backups-v1",JSON.stringify(bk.slice(0,5)));}
 const snap={...data,_savedAt:Date.now()};localStorage.setItem(KEY,JSON.stringify(snap));data._savedAt=snap._savedAt;render();
 }catch(e){console.error("Falha no backup/salvamento local",e);notice("Falha ao salvar. O progresso anterior foi preservado, se disponível.");}
}
function trackProgress(type,detail={}){if(window.__plAchievementEngine)window.__plAchievementEngine.record(type,detail);if(window.__plMuseumEngine)window.__plMuseumEngine.record(type,detail)}
function registerCollectionItem(id,category){if(!data||!id)return;data.collectionDates=data.collectionDates&&typeof data.collectionDates==="object"?data.collectionDates:{};if(!data.collectionDates[id]||data.collectionDates[id]==="legacy")data.collectionDates[id]=new Date().toISOString();trackProgress("item_acquired",{id,category})}
function left(a){return Math.max(0,((data.cooldowns||{})[a]||0)-Date.now())}
function seconds(ms){return Math.ceil(ms/1000)+"s"}
function pixel(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function drawPet(ctx,type,x,y,s=1,worn=[],level=1,path="equilibrado"){
 const secret=type==="mimo_fada"||type==="lontra_pirata"||type==="draco_cristal";
 if(secret){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const palette=type==="mimo_fada"?{fur:"#b88be8",dk:"#8152bc",lt:"#e7caff",belly:"#fff0ff"}:type==="lontra_pirata"?{fur:"#a66b48",dk:"#72442e",lt:"#d7a27a",belly:"#ffe4bc"}:{fur:"#6cc7d7",dk:"#347eac",lt:"#c1f7ff",belly:"#f5fdff"};const pixel=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};pixel(-30,47,60,9,"#77988a");pixel(-30,-12,60,58,palette.fur);pixel(-24,-6,48,44,palette.belly);pixel(-34,-44,16,25,palette.fur);pixel(18,-44,16,25,palette.fur);pixel(-22,-32,44,36,palette.fur);pixel(-16,-25,32,27,palette.belly);pixel(-12,-19,8,10,"#fff");pixel(8,-19,8,10,"#fff");pixel(-9,-17,4,7,type==="draco_cristal"?"#4aeaff":"#55334c");pixel(11,-17,4,7,type==="draco_cristal"?"#4aeaff":"#55334c");pixel(-4,-5,8,5,"#ff8b9d");if(type==="mimo_fada"){pixel(-38,-55,16,22,"#f5b8ff");pixel(22,-55,16,22,"#f5b8ff");pixel(-10,-62,20,8,"#ffe27a");pixel(-3,-70,6,8,"#ffe27a")}if(type==="lontra_pirata"){pixel(-25,-55,50,10,"#422e27");pixel(-8,-66,28,13,"#422e27");pixel(5,-61,12,8,"#ffd36a")}if(type==="draco_cristal"){pixel(-34,-53,14,19,"#347eac");pixel(20,-53,14,19,"#347eac");pixel(-9,-62,18,14,"#4aeaff");pixel(-4,-69,8,7,"#d8ffff");pixel(-42,4,12,26,"#48e3f2");pixel(30,4,12,26,"#48e3f2")}ctx.restore();return;}
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const rect=(a,b,w,h,c)=>pixel(ctx,a,b,w,h,c);
 // soft pixel shadow
 rect(-30,47,60,9,"#77988a");rect(-34,50,68,3,"#77988a");if(worn.includes("capa"))rect(-38,-10,76,56,"#d94a6e");
 const O="#4a3040",dark="#302a31",pinkC="#e99891";
 const ol=(a,b,w,h,c,oc=O)=>{rect(a-3,b-3,w+6,h+6,oc);rect(a,b,w,h,c)};
const olm=(rs,c)=>{rs.forEach(r=>rect(r[0]-3,r[1]-3,r[2]+6,r[3]+6,O));rs.forEach(r=>rect(r[0],r[1],r[2],r[3],c))};
 const bl=!(typeof window!=="undefined"&&window.__plNoBlink)&&(Date.now()%4600)<150,sw=Math.sin(Date.now()/170);
 const eye=(x,y,iris)=>{if(bl){rect(x,y+4,9,3,dark);return}
  rect(x-1,y-1,10,11,O);rect(x,y,8,9,"#fff");
  if(iris){rect(x+1,y+1,6,8,iris);rect(x+3,y+1,2,8,dark)}else rect(x+2,y+2,5,7,dark);
  rect(x+(iris?1:3),y+(iris?2:3),2,2,"#fff")};
 const feet=(xa,xb,y,w,c,d)=>{[xa,xb].forEach(fx=>{ol(fx,y,w,12,c);rect(fx,y+8,w,4,d);rect(fx+(w>>1)-1,y+8,2,4,O)})};
 const rodent=(fur,dk,lt,belly,pre,extra)=>{
  ol(-34,-13,68,57,fur);rect(-34,-13,68,5,lt);rect(-34,30,68,14,dk);
  rect(-25,-5,50,44,belly);rect(-25,26,50,13,"#f0d6b2");
  feet(-22,8,39,15,fur,dk);
  ol(-33,-47,22,29,fur);ol(11,-47,22,29,fur);
  rect(-27,-41,11,17,pinkC);rect(16,-41,11,17,pinkC);rect(-27,-41,11,4,"#f7c4be");rect(16,-41,11,4,"#f7c4be");
  pre&&pre();
  ol(-20,-29,40,34,fur);rect(-20,-29,40,5,lt);rect(-15,-25,30,29,belly);
  extra&&extra();
  eye(-13,-20);eye(7,-20);
  rect(-18,-5,8,5,"#f3a4a0");rect(11,-5,8,5,"#f3a4a0");
  rect(-4,-7,9,5,pinkC);rect(-2,-8,5,3,"#8a4a52");rect(-1,-2,3,4,"#b86a6a");
 };
 if(type==="lora"){
  const g="#39aa72",g2="#43bd78",gd="#258c68",yl="#f0d45c",yd="#d9b94a",blue="#3b80d0";
  ol(-12,38,24,15,gd);rect(-5,49,10,4,blue);
  ol(-24,-16,48,62,g);rect(-24,-16,48,5,"#4bc58a");rect(-17,-8,34,47,yl);
  [4,16,28].forEach((r,i)=>{rect(-14+(i%2)*3,r,8,3,yd);rect(-2+(i%2)*3,r,8,3,yd);rect(10+(i%2)*3-6,r,6,3,yd)});
  ol(-31,-5,12,32,gd);ol(19,-5,12,32,gd);rect(-31,21,12,6,blue);rect(19,21,12,6,blue);
  [-16,7].forEach(fx=>{ol(fx,42,10,10,"#e7a83c");rect(fx+4,49,2,3,O)});
  ol(-30,-52,15,18,g2);ol(15,-52,15,18,g2);
  ol(-21,-48,42,39,g2);rect(-21,-48,42,5,"#5fd28f");
  rect(-18,-40,16,17,"#5fd28f");rect(2,-40,16,17,"#5fd28f");
  rect(-16,-48,10,5,"#ffcf4d");rect(-7,-55,9,8,"#ffcf4d");rect(3,-52,7,6,"#ffe07a");
  eye(-13,-36);eye(8,-36);
  ol(-8,-24,16,13,"#ef9b3e");rect(-5,-22,7,3,"#ffd08a");rect(-4,-12,9,5,"#bd6d31");
 }else if(type==="dog"){
  const fur="#c98b52",dk="#9b603d",cream="#fff0d5",tan="#e8c48a";
  olm([[27,10+sw*2,12,8],[34,4+sw*2,8,8]],dk);
  ol(-32,-12,64,56,fur);rect(-32,-12,64,5,"#dba269");rect(-32,30,64,14,"#b27544");rect(-25,-4,50,43,cream);rect(-25,26,50,13,"#f0dcb8");
  feet(-21,8,38,15,fur,dk);
  ol(-34,-43,17,38,dk);ol(17,-43,17,38,dk);rect(-31,-40,5,30,"#b27544");rect(26,-40,5,30,"#b27544");
  ol(-22,-34,44,38,fur);rect(-22,-34,44,5,"#dba269");rect(-16,-27,32,29,cream);
  rect(-10,-12,20,14,"#fff9ec");
  rect(-12,-25,8,3,tan);rect(8,-25,8,3,tan);
  eye(-12,-20);eye(8,-20);
  rect(-4,-8,9,6,"#3b2a30");rect(-2,-7,3,2,"#7b656c");
  rect(-1,-2,3,5,"#3b2a30");rect(-3,3,7,5,pinkC);rect(0,3,1,4,"#c97b78");
 }else if(type==="cat"){
  const fur="#e49b62",dk="#c47a45",cream="#fff0d5",pink="#e99891";
  olm([[28,13+sw*2,8,24],[33,3+sw*2,8,14]],fur);rect(33,3+sw*2,8,5,dk);
  ol(-31,-13,62,57,fur);rect(-31,-13,62,5,"#f0b07a");rect(-31,30,62,14,dk);rect(-24,-5,48,44,cream);rect(-24,26,48,13,"#f0dcb8");
  [2,12].forEach(y=>{rect(-31,y,7,3,dk);rect(24,y,7,3,dk)});
  feet(-22,8,39,14,fur,dk);
  olm([[-29,-33,21,11],[-27,-42,17,9],[-24,-50,11,9]],fur);olm([[8,-33,21,11],[10,-42,17,9],[13,-50,11,9]],fur);
  rect(-21,-36,9,12,pink);rect(12,-36,9,12,pink);rect(-19,-44,5,8,pink);rect(14,-44,5,8,pink);
  ol(-21,-31,42,37,fur);rect(-21,-31,42,5,"#f0b07a");rect(-15,-25,30,30,cream);
  rect(-6,-31,3,8,dk);rect(0,-31,3,10,dk);rect(6,-31,3,8,dk);
  eye(-13,-20,"#6bbf7a");eye(7,-20,"#6bbf7a");
  rect(-4,-7,8,5,pink);rect(-1,-2,2,3,"#b86a6a");
  rect(-30,-5,12,2,"#fff");rect(-30,0,12,2,"#fff");rect(19,-5,12,2,"#fff");rect(19,0,12,2,"#fff");
 }else if(type==="rabbit"){
  const fur="#eee0d0",dk="#d9c8b4",cream="#fff8eb",pink="#e99b9b";
  ol(28,25,13,13,cream);rect(30,27,5,4,"#fff");
  ol(-31,-12,62,56,fur);rect(-31,-12,62,5,"#f7ecde");rect(-31,30,62,14,dk);rect(-24,-4,48,43,cream);rect(-24,26,48,13,"#f3e6d2");
  feet(-22,8,39,14,fur,dk);
  ol(-25,-83,15,48,fur);ol(10,-83,15,48,fur);rect(-21,-77,7,35,pink);rect(14,-77,7,35,pink);rect(-21,-77,7,10,"#f4b6b6");rect(14,-77,7,10,"#f4b6b6");
  ol(-22,-33,44,39,fur);rect(-22,-33,44,5,"#f7ecde");rect(-16,-26,32,31,cream);
  eye(-13,-20);eye(7,-20);
  rect(-18,-3,9,4,"#f3a4a0");rect(10,-3,9,4,"#f3a4a0");
  rect(-4,-7,8,5,pink);rect(-1,-2,2,3,"#c98c8c");rect(-3,1,3,4,"#fff");rect(1,1,3,4,"#fff");rect(0,1,1,4,"#d8c8b8");
 }else if(type==="pipoca"){
  rodent("#d79a4e","#b97f3a","#e9b269","#fff0d5",()=>{ol(-11,-45,22,20,"#e9b269");rect(-11,-45,22,4,"#f5c45f")},()=>{
   rect(-24,-8,6,12,"#efb878");rect(18,-8,6,12,"#efb878");
   ol(-4,-54,8,9,"#f5c45f");rect(-1,-52,2,3,"#fff0d5");
   rect(-3,2,3,3,"#fff");rect(1,2,3,3,"#fff");
  });
 }else{
  rodent("#b77b4d","#8f5a38","#cf9462","#fff0d5",null,()=>{rect(-3,-29,7,9,"#fff0d5")});
 }
 const ey=type==="lora"?-36:-20,ht=type==="lora"?-63:-57;
 if(worn.includes("oculos")){ctx.strokeStyle="#2b2b3a";ctx.lineWidth=3;ctx.strokeRect(-17,ey-4,16,14);ctx.strokeRect(3,ey-4,16,14);rect(-1,ey+1,4,3,"#2b2b3a")}
 if(worn.includes("laco")){rect(-15,8,11,10,"#ff6f91");rect(5,8,11,10,"#ff6f91");rect(-4,10,9,7,"#d94a6e")}
 if(worn.includes("chapeu")){rect(-19,ht,38,8,"#6b5bd1");rect(-12,ht-11,24,12,"#8a79e8")}
 if(worn.includes("coroa")){rect(-17,ht-15,34,9,"#e8b943");rect(-17,ht-21,8,8,"#f5d56b");rect(-4,ht-25,8,12,"#f5d56b");rect(9,ht-21,8,8,"#f5d56b");rect(-3,ht-12,6,4,"#e87883")}
 if(worn.includes("asas")){rect(-49,3,17,30,"#9bc9e8");rect(-55,10,13,21,"#c3e3f4");rect(32,3,17,30,"#9bc9e8");rect(42,10,13,21,"#c3e3f4")}
 if(worn.includes("coleira")){rect(-19,30,38,7,"#d85b69");rect(-4,34,8,8,"#f3c85b")}
 if(worn.includes("cristal")){rect(-5,ht-31,10,12,"#72e3df");rect(-2,ht-35,4,5,"#d8ffff")}
 if(worn.includes("amuleto")){rect(-5,29,10,10,"#b78be8");rect(-2,31,4,5,"#f3dcff")}
 if(worn.includes("estrela")){rect(-4,ht-30,8,8,"#f5d36b");rect(-2,ht-33,4,14,"#fff0a6")}
 if(worn.includes("coroaflores")){rect(-20,ht-4,40,5,"#3f9a3e");rect(-17,ht-11,8,8,"#ff8ab4");rect(-5,ht-13,8,8,"#ffffff");rect(7,ht-11,8,8,"#ffe46a");rect(-11,ht-8,4,4,"#ffffff");rect(13,ht-8,4,4,"#ff8ab4");rect(-3,ht-11,4,4,"#ff9a3c")}
 if(worn.includes("unicornio")){rect(-3,ht-26,7,12,"#fff0f8");rect(-2,ht-33,5,9,"#ffe0f4");rect(-3,ht-22,7,2,"#c8a0ff");rect(-3,ht-18,7,2,"#8ad8ff");rect(-20,ht-4,7,12,"#ff9ad0");rect(13,ht-4,7,12,"#9ad8ff")}
 if(worn.includes("aureola")){rect(-15,ht-30,30,4,"#ffe680");rect(-21,ht-26,7,7,"#ffe680");rect(14,ht-26,7,7,"#ffe680");rect(-15,ht-21,30,4,"#f5c542");rect(-12,ht-29,12,1,"#fffbe0")}
 if(worn.includes("medalhao")){rect(-12,24,24,3,"#8a5a2a");rect(-7,27,14,14,"#f5c542");rect(-4,30,8,8,"#ff9a3c");rect(-2,32,4,4,"#fff2a0")}
 if(worn.includes("asasdragao")){rect(-66,-8,26,36,"#7a2a8a");rect(-74,2,15,24,"#a8408a");rect(-62,-17,9,14,"#5a1a6a");rect(40,-8,26,36,"#7a2a8a");rect(59,2,15,24,"#a8408a");rect(53,-17,9,14,"#5a1a6a");rect(-60,10,4,14,"#d86ab0");rect(56,10,4,14,"#d86ab0")}
 if(worn.includes("lanterna")){rect(47,-8,18,24,"#2a2a38");rect(50,-5,12,18,"#ffd870");rect(53,-12,6,5,"#2a2a38");rect(52,1,8,8,"#fff4c0")}
 if(worn.includes("brochefada")){rect(25,8,9,9,"#ff9acb");rect(27,10,5,5,"#fff0a8")}
 if(worn.includes("orelhasraposa")){rect(-24,ht-15,9,20,"#d77a3c");rect(15,ht-15,9,20,"#d77a3c");rect(-21,ht-11,4,12,"#ffe1b8");rect(18,ht-11,4,12,"#ffe1b8")}
 if(worn.includes("cajadofloral")){rect(43,-30,4,54,"#8b603c");rect(38,-37,14,10,"#78c77b");rect(41,-41,8,8,"#ff9acb")}
 if(worn.includes("borboletas")){rect(-37,-20,10,8,"#f58ac5");rect(-39,-25,7,7,"#ffe48b");rect(30,-17,10,8,"#8adfff");rect(33,-23,7,7,"#ffe48b")}
 if(worn.includes("tiaralua")){rect(-17,ht-16,34,4,"#9c8ce8");rect(-3,ht-25,8,9,"#fff0a8");rect(7,ht-20,5,5,"#d9e8ff")}
 if(worn.includes("petalas")){rect(-28,19,9,6,"#ff9ab8");rect(19,19,9,6,"#fff0a8");rect(-4,38,8,6,"#b5e68a")}
 if(worn.includes("perolamar")){rect(-4,29,8,10,"#fff3d2");rect(-2,31,4,5,"#7de5e8")}
 if(worn.includes("conchadourada")){rect(24,21,12,10,"#e8b95d");rect(27,23,6,6,"#fff0a8")}
 if(worn.includes("coralreal")){rect(-31,23,9,14,"#f08a7e");rect(-34,17,6,10,"#ffb18d");rect(24,23,9,14,"#f08a7e")}
 if(worn.includes("barbatana")){rect(-44,3,12,23,"#5cc8d1");rect(32,3,12,23,"#5cc8d1")}
 if(worn.includes("colarconchas")){rect(-20,31,40,5,"#f2d9a0");rect(-4,34,8,8,"#fff3d2")}
 if(worn.includes("estrelaoceano")){rect(-5,ht-28,10,10,"#74dce8");rect(-2,ht-32,4,18,"#e9ffff")}
 if(worn.includes("chifrecristal")){rect(-3,ht-30,7,18,"#a7eaff");rect(-2,ht-37,5,9,"#f4ffff")}
 if(worn.includes("olhodragao")){rect(-5,29,10,10,"#553080");rect(-2,30,4,8,"#ffb04d")}
 if(worn.includes("coroacristal")){rect(-17,ht-15,34,8,"#80d9f5");rect(-4,ht-25,8,12,"#e6fbff");rect(9,ht-21,7,8,"#c6a0ff")}
 if(worn.includes("runaantiga")){rect(-5,30,10,12,"#4c3d78");rect(-2,32,4,8,"#a6f0dc")}
 if(worn.includes("mascarapedra")){rect(-20,ey-7,40,18,"#777b91");rect(-13,ey-2,7,5,"#f6e7a6");rect(7,ey-2,7,5,"#f6e7a6")}
 if(worn.includes("cristalflutuante")){rect(-3,ht-35,6,13,"#9ce9ff");rect(-8,ht-29,4,4,"#fff");rect(6,ht-29,4,4,"#fff")}
 // Evolução visual: detalhes internos ao sprite. A caixa e a escala do pet nunca mudam.
 const stage=level>=30?5:level>=20?4:level>=10?3:level>=5?2:1;
 if(stage>=2){rect(-4,19,8,8,stage>=4?"#f4d36b":"#e9c45b");rect(-2,21,4,4,stage>=4?"#fff0a3":"#fff0d0")}
 if(stage>=3){rect(-3,ht+10,6,4,"#f4d36b");rect(-1,ht+8,2,8,"#fff0a3")}
 if(stage>=4){rect(-29,8,4,4,"#fff0a3");rect(25,-2,4,4,"#fff0a3");rect(-22,-39,3,3,"#fff0a3");rect(20,-34,3,3,"#fff0a3")}
 if(stage>=5){rect(-11,ht+2,5,3,"#8dd8c0");rect(6,ht+2,5,3,"#8dd8c0");rect(-3,ht-1,6,3,"#f4d36b")}
 // Caminhos visuais definidos pelo histórico de cuidados, sem alterar a caixa do sprite.
 if(stage>=3&&path==="cuidadoso"){rect(-31,19,5,8,"#75b978");rect(26,19,5,8,"#75b978");rect(-29,16,3,3,"#b4e28a");rect(27,16,3,3,"#b4e28a")}
 if(stage>=3&&path==="aventureiro"){rect(-37,-2,6,6,"#e9a64c");rect(31,-2,6,6,"#e9a64c");rect(-39,7,4,4,"#f4d36b");rect(35,7,4,4,"#f4d36b")}
 if(stage>=3&&path==="resistente"){rect(-31,20,5,7,"#8c83b8");rect(26,20,5,7,"#8c83b8");rect(-29,17,3,3,"#c5b8e8");rect(27,17,3,3,"#c5b8e8")}
 // tiny blush and sparkle
 if(type!=="lora"){rect(-25,-6,7,4,"#f4a3a0");rect(19,-6,7,4,"#f4a3a0");}
 ctx.restore();
}
function drawPortraits(){window.__plNoBlink=true;document.querySelectorAll(".portrait").forEach(c=>{const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.clearRect(0,0,96,96);drawPet(x,c.dataset.draw,48,57,.9)});window.__plNoBlink=false}
function drawEventEffect(ctx,e){if(!e)return;const t=Date.now()/350;ctx.save();ctx.font="bold 25px Arial";ctx.textAlign="center";for(let i=0;i<15;i++){const x=(i*47+Math.sin(t+i)*18+640)%640,y=((i*71+t*34)%320)+25;ctx.globalAlpha=.55+Math.sin(t+i)*.2;ctx.fillText(e.effect,x,y)}ctx.restore()}
function drawRoomBackground(ctx){
 // Parede em camadas: madeira colorida, luz quente e detalhes em pixel art.
 const p=(x,y,w,h,c)=>pixel(ctx,x,y,w,h,c);
 p(0,0,640,278,"#82c9dc");p(0,0,640,14,"#4d879d");p(0,14,640,8,"#f4c66b");
 p(0,22,640,8,"#d98d65");p(0,30,640,244,"#f3d9a7");
 for(let y=34;y<270;y+=48){p(0,y,640,3,"#e6bd87");p(0,y+3,640,2,"#f8e6bd")}
 // Vigas e rodapé
 p(0,28,640,10,"#8c5948");p(0,38,640,5,"#c47a55");p(0,258,640,13,"#a75e49");p(0,271,640,8,"#e5a66a");
 p(18,38,12,220,"#b76f4e");p(610,38,12,220,"#b76f4e");
 // Janela grande com vista para um jardim colorido
 p(38,48,176,150,"#8a5545");p(44,54,164,138,"#f8d58b");p(50,60,152,126,"#5ab7d1");
 p(50,128,152,58,"#75c875");p(50,112,152,18,"#8edc83");
 p(61,103,28,28,"#4e9b67");p(69,87,13,27,"#39895b");p(58,93,15,15,"#54ad69");
 p(151,105,30,26,"#459b61");p(160,88,13,27,"#39895b");p(145,95,18,15,"#58b96c");
 p(96,144,24,24,"#f4c45e");p(102,138,12,12,"#ffe58c");p(173,145,15,13,"#e98a78");
 p(117,54,7,138,"#9c624b");p(44,118,164,7,"#9c624b");p(34,47,184,9,"#f0bd66");
 // Cortinas e amarrações
 p(32,50,17,115,"#e96f76");p(34,50,10,108,"#ff9b87");p(203,50,17,115,"#e96f76");p(206,50,10,108,"#ff9b87");
 p(27,48,198,8,"#9a5d4c");p(29,42,194,8,"#e7a65e");
 // Prateleira direita com livros, vasos e pequenos tesouros
 p(424,64,166,10,"#8d5744");p(432,74,8,35,"#a9674c");p(574,74,8,35,"#a9674c");
 p(442,42,17,22,"#e86f6e");p(461,47,15,17,"#4c9dba");p(478,38,20,26,"#e9b84e");p(500,45,14,19,"#7cba76");
 p(526,46,32,18,"#f0d58f");p(532,35,20,13,"#e8a35b");
 p(446,84,24,15,"#65b67b");p(451,73,14,13,"#83d18b");p(483,83,29,17,"#c77caa");p(489,73,17,13,"#e69ac3");
 // Quadro central com paisagem e moldura dourada
 p(274,49,94,70,"#9a5b45");p(280,55,82,58,"#f5c76b");p(286,61,70,46,"#64b9d0");p(286,86,70,21,"#69b96d");
 p(296,76,15,13,"#4d9c60");p(302,67,8,14,"#39875a");p(324,80,17,13,"#e88b75");p(330,71,9,11,"#f6bd66");
 // Relógio de parede
 p(390,45,44,44,"#9b5a48");p(395,50,34,34,"#ffe8ad");p(410,56,4,14,"#7e5a49");p(410,68,12,4,"#7e5a49");p(407,60,5,5,"#e77b62");
 // Piso de madeira em perspectiva
 p(0,279,640,121,"#c98257");p(0,279,640,7,"#f0b36d");
 for(let y=292;y<400;y+=22){p(0,y,640,3,"#a96149");p(0,y+3,640,2,"#e39a62")}
 for(let x=40;x<640;x+=100){p(x,286,3,114,"#b96f50");p(x+3,286,2,114,"#e39b63")}
 // Tapete central com borda dourada e padrão de flores
 p(145,309,350,69,"#a94f83");p(153,316,334,55,"#e98cb0");p(162,322,316,43,"#f7b7c7");
 p(177,332,14,14,"#f5d16d");p(183,327,4,24,"#fff0b5");p(172,337,24,4,"#fff0b5");
 p(448,332,14,14,"#f5d16d");p(454,327,4,24,"#fff0b5");p(443,337,24,4,"#fff0b5");
 // Cama do pet à esquerda, com almofada e brinquedo
 p(28,224,112,53,"#98543f");p(34,213,100,56,"#e8a15e");p(40,218,88,42,"#f6d48d");p(46,222,76,31,"#e88d9d");
 p(54,226,58,23,"#f4b2bf");p(68,231,29,12,"#fff0d6");
 // Abajur e mesa lateral direita
 p(530,211,82,12,"#8e5944");p(539,223,10,42,"#9d674b");p(593,223,10,42,"#9d674b");
 p(553,169,35,12,"#e8ad57");p(560,151,21,20,"#ffdb82");p(565,143,12,9,"#fff0b4");
 // Vasos com flores nas extremidades
 p(12,246,31,25,"#b75e54");p(17,238,21,11,"#e88b65");p(18,220,5,22,"#4c9b60");p(30,215,5,27,"#5cb56d");p(11,225,12,10,"#f5c85f");p(30,207,12,10,"#f48ba4");
 p(594,250,32,21,"#b75e54");p(600,241,20,12,"#e88b65");p(600,222,5,22,"#4c9b60");p(613,217,5,27,"#5cb56d");p(592,229,12,10,"#f5c85f");p(611,209,12,10,"#f48ba4");
 // Brilhos de luz da janela
 const glow=ctx.createRadialGradient(120,120,8,120,120,190);glow.addColorStop(0,"rgba(255,244,180,.20)");glow.addColorStop(1,"rgba(255,244,180,0)");ctx.fillStyle=glow;ctx.fillRect(0,30,340,240);
}
function drawRoom(){
 const c=$("world"),ctx=c.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,640,400);
 drawRoomBackground(ctx);
 // Decorações compradas e colocadas pelo jogador
 const decor=data.decorActive||[];
 if(decor.includes("planta")){pixel(ctx,72,235,34,22,"#bd7957");pixel(ctx,78,218,22,20,"#4f9c68");pixel(ctx,67,222,18,12,"#6dbb78");pixel(ctx,91,207,19,16,"#75c47c");pixel(ctx,83,199,12,14,"#4d9c65")}
 if(decor.includes("quadro")){pixel(ctx,264,43,74,57,"#9b765e");pixel(ctx,270,49,62,45,"#f0d6a7");pixel(ctx,278,73,15,15,"#78b77f");pixel(ctx,296,58,27,24,"#82c3d1");pixel(ctx,296,82,27,7,"#d98c77")}
 if(decor.includes("luminaria")){pixel(ctx,225,95,8,112,"#8b6c55");pixel(ctx,207,84,44,14,"#d7ad62");pixel(ctx,214,66,30,19,"#f5d98a");pixel(ctx,219,60,20,8,"#fff0b3")}
 if(decor.includes("tapete")){pixel(ctx,205,330,230,35,"#b87991");pixel(ctx,215,337,210,21,"#e4a9b5");pixel(ctx,225,342,14,10,"#f5d8c4");pixel(ctx,390,342,14,10,"#f5d8c4")}
 // Casinha escolhida pelo jogador
 if(data.house){const royal=data.house==="mansao";pixel(ctx,500,190,92,74,royal?"#e8d9b7":"#c98e68");pixel(ctx,490,185,112,14,royal?"#8069ad":"#a85f55");pixel(ctx,505,165,82,26,royal?"#8069ad":"#a85f55");pixel(ctx,537,224,22,40,"#75513f");pixel(ctx,512,202,17,17,"#9bd0dc");pixel(ctx,565,202,17,17,"#9bd0dc");if(royal){pixel(ctx,540,158,12,12,"#e9c85b");pixel(ctx,525,180,42,5,"#f5df9d")}}
 const now=performance.now(),active=now<animation.until,elapsed=active?(now-animation.start)/1000:0,phase=elapsed*Math.PI*2;
 const moveT=roomMove.duration?Math.min(1,(now-roomMove.start)/roomMove.duration):1;roomMove.x=roomMove.fromX+(roomMove.toX-roomMove.fromX)*moveT;roomMove.y=roomMove.fromY+(roomMove.toY-roomMove.fromY)*moveT;
 let bob=Math.sin(now/430)*1.5,dx=0,dy=0,scaleX=1,scaleY=1,rot=0;
 if(active){
  if(animation.action==="walk"){bob=Math.sin(phase*3)*2.5;scaleX=1+Math.sin(phase*3)*.025;scaleY=1-Math.sin(phase*3)*.025}
  if(animation.action==="play"){dy=-Math.abs(Math.sin(phase*1.4))*13;dx=Math.sin(phase)*13;scaleX=1+Math.sin(phase*1.4)*.035;scaleY=1-Math.sin(phase*1.4)*.035}
  if(animation.action==="feed"){rot=Math.sin(phase*2)*.055;dy=Math.sin(phase*2)*2}
  if(animation.action==="bath"){rot=Math.sin(phase*3)*.035;dy=Math.sin(phase*3)*2}
  if(animation.action==="cuddle"){dy=-Math.abs(Math.sin(phase))*5;scaleX=1+Math.sin(phase)*.025;scaleY=1-Math.sin(phase)*.025}
  if(animation.action==="sleep"){scaleY=1-Math.sin(phase)*.025;bob=0}
 }
 if(window.__plDrawPeersBehind)window.__plDrawPeersBehind(ctx);ctx.save();ctx.translate(roomMove.x+dx,roomMove.y+bob+dy);ctx.rotate(rot);ctx.scale(2.55*scaleX,2.55*scaleY);drawPet(ctx,data.pet,0,0,1,data.worn,data.level,currentEvolutionPath());ctx.restore();
 const liveEvent=weeklyEventNow();if(liveEvent)drawEventEffect(ctx,liveEvent);
 if(active){
  const fade=Math.min(1,(animation.until-now)/350);ctx.globalAlpha=Math.max(0,fade);
  if(animation.action==="feed"){pixel(ctx,383,280,15,11,"#e98b57");pixel(ctx,386,276,9,5,"#78ad6a")}
  if(animation.action==="play"){const bx=390+Math.sin(phase)*24,by=300-Math.abs(Math.sin(phase*1.4))*13;ctx.beginPath();ctx.arc(bx,by,9,0,Math.PI*2);ctx.fillStyle="#e98b57";ctx.fill();ctx.fillStyle="#fff0d5";ctx.fillRect(bx-3,by-3,6,6)}
  if(animation.action==="sleep"){ctx.fillStyle="#fffaf2";ctx.font="bold 22px Arial";ctx.fillText("Z z z",390,175-Math.sin(phase)*4)}
  if(animation.action==="cuddle"){ctx.fillStyle="#ef8e9d";ctx.font="bold 23px Arial";ctx.fillText("♥",270,170-Math.sin(phase)*8);ctx.fillText("♥",355,155+Math.sin(phase)*6)}
  if(animation.action==="bath"||animation.action==="water"){for(let i=0;i<5;i++){const x=270+i*23+Math.sin(phase+i)*4,y=185+((elapsed*55+i*19)%35);ctx.beginPath();ctx.arc(x,y,3+(i%2),0,Math.PI*2);ctx.fillStyle="#8dcbd8";ctx.fill()}}
  ctx.globalAlpha=1;
 }
}
function animateRoom(){drawRoom();if(performance.now()<animation.until)animationFrame=requestAnimationFrame(animateRoom);else animationFrame=0}
function startAnimation(action){if(animationFrame)cancelAnimationFrame(animationFrame);animation={action,start:performance.now(),until:performance.now()+2200};drawRoom();animationFrame=requestAnimationFrame(animateRoom)}


const DAILY_REWARD_INTERVAL=15*60*60*1000;
const DAILY_REWARD_POOL=[
 {id:"coins_100",type:"coins",amount:100,label:"100 moedas",rarity:"Comum"},
 {id:"coins_150",type:"coins",amount:150,label:"150 moedas",rarity:"Comum"},
 {id:"coins_250",type:"coins",amount:250,label:"250 moedas",rarity:"Incomum"},
 {id:"coins_350",type:"coins",amount:350,label:"350 moedas",rarity:"Rara"},
 {id:"coins_500",type:"coins",amount:500,label:"500 moedas",rarity:"Épica"},
 {id:"biscoito_5",type:"item",item:"biscoito",amount:5,label:"5 biscoitos",rarity:"Comum"},
 {id:"bolo_3",type:"item",item:"bolo",amount:3,label:"3 bolos",rarity:"Incomum"},
 {id:"banquete_2",type:"item",item:"banquete",amount:2,label:"2 banquetes",rarity:"Rara"},
 {id:"pocao_energia",type:"item",item:"energia",amount:1,label:"Poção de energia",rarity:"Rara"},
 {id:"pocao_experiencia",type:"item",item:"experiencia",amount:1,label:"Poção de experiência",rarity:"Rara"},
 {id:"pocao_sorte",type:"item",item:"sorte",amount:1,label:"Poção da sorte",rarity:"Épica"}
];
function dailyRewardState(){
 if(!data.dailyReward||typeof data.dailyReward!=="object")data.dailyReward={nextAt:0,lastId:"",lastLabel:""};
 data.dailyReward.nextAt=Math.max(0,Number(data.dailyReward.nextAt)||0);
 data.dailyReward.lastId=String(data.dailyReward.lastId||"");
 data.dailyReward.lastLabel=String(data.dailyReward.lastLabel||"");
 return data.dailyReward;
}
function dailyRewardRemaining(){return Math.max(0,dailyRewardState().nextAt-Date.now())}
function formatRewardTime(ms){
 const total=Math.ceil(ms/1000),h=Math.floor(total/3600),m=Math.floor((total%3600)/60),s=total%60;
 return h+"h "+String(m).padStart(2,"0")+"m "+String(s).padStart(2,"0")+"s";
}
function renderDailyReward(){
 const box=$("dailyRewardInfo"),btn=$("dailyRewardClaim"),last=$("dailyRewardLast");
 if(!box||!btn||!data)return;
 const state=dailyRewardState(),left=dailyRewardRemaining();
 btn.disabled=left>0;
 btn.textContent=left>0?"Disponível em "+formatRewardTime(left):"Resgatar recompensa";
 box.textContent=left>0?"Sua próxima recompensa estará disponível em "+formatRewardTime(left)+".":"Há uma recompensa esperando por você!";
 if(last)last.textContent=state.lastLabel?"Última recompensa: "+state.lastLabel:"Cada resgate traz um prêmio aleatório.";
}
function claimDailyReward(){
 if(!data)return;
 const state=dailyRewardState(),left=dailyRewardRemaining();
 if(left>0){notice("Aguarde "+formatRewardTime(left)+" para resgatar outra recompensa.");renderDailyReward();return}
 let choices=DAILY_REWARD_POOL.filter(r=>r.id!==state.lastId);
 if(!choices.length)choices=DAILY_REWARD_POOL;
 const reward=choices[Math.floor(Math.random()*choices.length)];
 if(reward.type==="coins")data.coins+=reward.amount;
 else data.inv[reward.item]=(Number(data.inv[reward.item])||0)+reward.amount;
 state.lastId=reward.id;
 state.lastLabel=reward.label;trackProgress("daily_reward");if(reward.type!=="coins")registerCollectionItem(reward.item,reward.type);
 state.nextAt=Date.now()+DAILY_REWARD_INTERVAL;
 save();
 notice("Presente resgatado: "+reward.label+"!");
 $("dailyRewardResult").textContent="Você ganhou: "+reward.label+"!";
 $("dailyRewardResult").hidden=false;
 renderDailyReward();
}

const MISSION_INTERVAL=5*60*60*1000;
const missionPool=[
 {id:"feed_once",title:"Alimente seu pet",action:"feed",goal:1,reward:8},
 {id:"feed_twice",title:"Sirva duas refeições ao seu pet",action:"feed",goal:2,reward:14},
 {id:"feed_three",title:"Alimente seu pet 3 vezes",action:"feed",goal:3,reward:18},
 {id:"play_once",title:"Brinque com seu pet",action:"play",goal:1,reward:8},
 {id:"play_twice",title:"Brinque com seu pet 2 vezes",action:"play",goal:2,reward:13},
 {id:"play_three",title:"Faça 3 brincadeiras",action:"play",goal:3,reward:18},
 {id:"cuddle_once",title:"Dê carinho ao seu pet",action:"cuddle",goal:1,reward:7},
 {id:"cuddle_twice",title:"Dê carinho 2 vezes",action:"cuddle",goal:2,reward:12},
 {id:"water_once",title:"Ofereça água fresquinha",action:"water",goal:1,reward:6},
 {id:"water_twice",title:"Encha o potinho de água 2 vezes",action:"water",goal:2,reward:11},
 {id:"bath_once",title:"Dê um banho no seu pet",action:"bath",goal:1,reward:9},
 {id:"bath_twice",title:"Dê banho no seu pet em duas ocasiões",action:"bath",goal:2,reward:15},
 {id:"sleep_once",title:"Coloque seu pet para dormir",action:"sleep",goal:1,reward:8},
 {id:"sleep_twice",title:"Ajude seu pet a dormir 2 vezes",action:"sleep",goal:2,reward:13},
 {id:"train_once",title:"Treine contra um adversário",action:"train",goal:1,reward:12},
 {id:"train_twice",title:"Faça 2 treinos contra rivais",action:"train",goal:2,reward:20},
 {id:"train_three",title:"Participe de 3 treinos na arena",action:"train",goal:3,reward:26},
 {id:"train_win",title:"Vença um adversário no treino",action:"train_win",goal:1,reward:16},
 {id:"train_wins_two",title:"Consiga 2 vitórias na arena",action:"train_win",goal:2,reward:25}
];
function missionCycle(){return Math.floor(Date.now()/MISSION_INTERVAL)}
function missionHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function makeMissionTasks(cycle){const byAction=new Map();for(const m of missionPool){if(!byAction.has(m.action))byAction.set(m.action,[]);byAction.get(m.action).push(m)}const groups=[...byAction.entries()].sort((a,b)=>missionHash(cycle+"|"+a[0])-missionHash(cycle+"|"+b[0])).slice(0,4);return groups.map(([action,items])=>items[missionHash(cycle+"|"+action+"|pick")%items.length])}
function dailyTasks(){return data.missions.tasks||[]}
function missionState(){const cycle=missionCycle();if(!data.missions||data.missions.cycle!==cycle)data.missions={cycle,tasks:makeMissionTasks(cycle),counts:{},claimed:[]};data.missions.tasks=Array.isArray(data.missions.tasks)?data.missions.tasks:makeMissionTasks(cycle);data.missions.counts=data.missions.counts||{};data.missions.claimed=data.missions.claimed||[]}
function countMission(action){missionState();data.missions.counts[action]=(data.missions.counts[action]||0)+1}
function renderMissions(){const box=$("missions");if(!box||!data)return;missionState();box.innerHTML=dailyTasks().map(m=>{const n=Math.min(m.goal,data.missions.counts[m.action]||0),done=n>=m.goal,claimed=data.missions.claimed.includes(m.id);return `<div class="mission"><div><b>${m.title}</b><small>${n}/${m.goal} · +${m.reward} moedas</small></div><button data-claim="${m.id}" ${!done||claimed?"disabled":""}>${claimed?"Resgatada":"Resgatar"}</button></div>`}).join("")}
function render(){if(!data)return;norm();const p=pets[data.pet];$("petname").textContent=data.petName;$("profileName").value=data.petName;$("profileSpecies").textContent=({parrot:"Papagaio",guinea:"Porquinho-da-Índia",hamster:"Hamster",dog:"Cachorro",cat:"Gato",rabbit:"Coelho"})[p.kind]||"Pet";$("profileAge").textContent=data.petAge;$("profileGender").value=data.gender||"macho";$("profileLevel").textContent=data.level;$("profileEvolution").textContent=evolutionName(data.level)+" · "+({cuidadoso:"Cuidadoso",aventureiro:"Aventureiro",resistente:"Resistente",equilibrado:"Equilibrado"})[currentEvolutionPath()];$("profileAbout").textContent=p.mood;const portrait=$("profilePortrait").getContext("2d");portrait.imageSmoothingEnabled=false;portrait.clearRect(0,0,96,96);drawPet(portrait,data.pet,48,57,.9,data.worn,data.level,currentEvolutionPath());$("mood").textContent=p.mood;const personality=currentPersonality(),badge=$("personalityBadge");if(badge){badge.textContent="✦ "+personality.name;badge.style.setProperty("--personality-color",personality.color);badge.dataset.personality=personality.id;}$("level").textContent=data.level;$("bottomLevel").textContent=data.level;$("xp").textContent=`${data.xp} / 100 XP`;$("xpbar").style.width=data.xp+"%";$("coins").textContent=data.coins;
 for(const k of ["hunger","thirst","happy","energy"]){$(k).style.width=data[k]+"%";$(k+"N").textContent=data[k]+"%"}
 document.querySelectorAll("[data-action]").forEach(b=>{const a=b.dataset.action,ms=left(a);if(a==="feed"||a==="water"){b.disabled=!!careHold&&careHold.action!==a||ms>0;b.querySelector("small").textContent=careHold&&careHold.action===a?(a==="feed"?"Comendo...":"Bebendo..."):ms?"Aguarde "+seconds(ms):"Segure"}else{b.disabled=ms>0;b.querySelector("small").textContent=ms?"Aguarde "+seconds(ms):"Pronto"}});renderShop();renderMissions();renderDailyReward();syncSleepBtn();drawRoom()}
function choose(id){const cycle=missionCycle();data={pet:id,petName:pets[id].name,petAge:"6 meses",gender:"macho",careUpdatedAt:Date.now(),thirst:80,missions:{cycle,tasks:makeMissionTasks(cycle),counts:{},claimed:[]},level:1,xp:0,coins:30,hunger:80,happy:80,energy:80,cooldowns:{}};$("select").hidden=true;$("game").hidden=false;trackProgress("pet_started",{pet:id});save();notice(pets[id].mood)}
function notice(t){$("notice").textContent=t}
function startCareHold(action){
 if(!data||!['feed','water'].includes(action)||careHold)return;
 if(data.sleep){notice("Seu pet está dormindo. Clique em Acordar primeiro.");return}
 const key=action==="feed"?"hunger":"thirst";
 if(data[key]>=100){notice(action==="feed"?"Seu pet já está satisfeito!":"Seu pet já está bem hidratado!");return}
 const wait=left(action);if(wait){notice("Aguarde "+seconds(wait)+" para cuidar novamente.");return}
 recordCare(action);trackProgress("care_"+action);trackProgress("care_total");careHold={action,key,gained:0};
 if(animationFrame)cancelAnimationFrame(animationFrame);
 animation={action,start:performance.now(),until:Infinity};drawRoom();animationFrame=requestAnimationFrame(animateRoom);
 notice(action==="feed"?"Segure para seu pet comer...":"Segure para seu pet beber água...");
 careHoldTimer=setInterval(careHoldStep,250);
}
function careHoldStep(){
 if(!careHold||!data)return;
 const h=careHold;const before=data[h.key];data[h.key]=Math.min(100,before+1);h.gained+=data[h.key]-before;
 $(h.key).style.width=data[h.key]+"%";$(h.key+"N").textContent=data[h.key]+"%";
 const b=document.querySelector('[data-action="'+h.action+'"]');if(b)b.querySelector("small").textContent=(h.action==="feed"?"Comendo ":"Bebendo ")+data[h.key]+"%";
 drawRoom();
 if(data[h.key]>=100)stopCareHold();
}
function stopCareHold(){
 if(!careHold)return;clearInterval(careHoldTimer);careHoldTimer=0;
 const h=careHold;careHold=null;trackProgress("care_perfect_check");data.cooldowns[h.action]=Date.now()+cooldown[h.action];
 if(h.gained>0){const xp=Math.max(1,Math.floor(h.gained/10));const coins=Math.floor(h.gained/25);addXP(xp);if(coins)addCoins(coins);countMission(h.action);}
 animation={action:h.action,start:performance.now(),until:performance.now()+450};if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=requestAnimationFrame(animateRoom);
 save();notice(h.action==="feed"?"Seu pet terminou de comer! Fome +"+h.gained+"%.":"Seu pet terminou de beber! Sede +"+h.gained+"%.");
}
function act(a){if(!data)return;if(a==="sleep"){sleepToggle();return}if(data.sleep){notice("Seu pet está dormindo. Clique em Acordar primeiro.");return}const map={feed:{hunger:20,thirst:-5,xp:5,coins:1,msg:"Seu pet comeu: fome +20% e sede -5%."},water:{thirst:25,xp:3,coins:1,msg:"Água fresquinha! Sede +25%."},play:{happy:20,hunger:-15,thirst:-15,energy:-35,xp:7,coins:2,msg:"Seu pet brincou: felicidade +20%, mas ficou com fome, sede e sono (-35% energia)."},bath:{happy:14,xp:5,coins:1,msg:"Hora do banho!"},cuddle:{happy:20,xp:4,coins:1,msg:"Seu pet adorou o carinho."},sleep:{energy:25,xp:4,coins:1,msg:"Seu pet descansou: energia +25%."}};let c=map[a],ms=left(a);if(ms){notice("Seu pet precisa descansar. Tente novamente em "+seconds(ms)+".");return}if(a==="play"&&data.energy<30){notice("Seu pet está cansado. Deixe-o dormir primeiro.");return}if(a==="feed"&&data.hunger>=96){notice("Seu pet já está satisfeito!");return}if(a==="water"&&data.thirst>=96){notice("Seu pet já está bem hidratado!");return}if(a==="sleep"&&data.energy>=95){notice("Seu pet já está cheio de energia!");return}recordCare(a);for(let k of ["hunger","thirst","happy","energy"])if(c[k]){let amount=c[k];if(k==="happy"&&amount>0)addHappy(amount);else data[k]=Math.max(0,Math.min(100,data[k]+amount))}addXP(c.xp);addCoins(c.coins);data.cooldowns[a]=Date.now()+cooldown[a];countMission(a);trackProgress("care_"+a);trackProgress("care_total");startAnimation(a);save();notice(c.msg)}
const SLEEP_MS=2000; // +1% de energia a cada 2 segundos dormindo
function startSleepAnim(){if(animationFrame)cancelAnimationFrame(animationFrame);animation={action:"sleep",start:performance.now(),until:Infinity};drawRoom();animationFrame=requestAnimationFrame(animateRoom)}
function syncSleepBtn(){const b=document.querySelector('[data-action="sleep"]');if(!b||!data)return;b.disabled=false;b.querySelector(".action-label").firstChild.nodeValue=data.sleep?"Acordar":"Dormir";b.querySelector("small").textContent=data.sleep?"Dormindo... "+data.energy+"%":"Pronto"}
function sleepToggle(){
 if(data.sleep){wake();return}
 if(data.energy>=95){notice("Seu pet já está cheio de energia!");return}
 recordCare("sleep");trackProgress("care_sleep");trackProgress("care_total");data.sleep={last:Date.now(),gained:0};save();startSleepAnim();notice("Seu pet foi dormir... Clique em Acordar quando quiser.")
}
function wake(){
 const g=data.sleep?data.sleep.gained:0;data.sleep=null;animation={action:"",start:0,until:0};
 if(g>=10){addXP(4);addCoins(1);countMission("sleep")}
 save();notice("Seu pet acordou! Energia +"+g+"%.")
}
function sleepStep(){
 if(!data||!data.sleep)return;
 const n=Math.floor((Date.now()-data.sleep.last)/SLEEP_MS);
 if(n>0){const add=Math.min(n,100-data.energy);data.energy+=add;data.sleep.gained+=add;data.sleep.last+=n*SLEEP_MS;$("energy").style.width=data.energy+"%";$("energyN").textContent=data.energy+"%";if(data.energy>=100){wake();return}}
 if(animation.until!==Infinity)startSleepAnim()
}
function tick(){if(!data)return;sleepStep();updateWeeklyEvent();if(weeklyEventNow())drawRoom();const careChanged=applyCareDecay();if(careChanged||Date.now()-lastCareSave>=30000){lastCareSave=Date.now();save()}if(!data.missions||data.missions.cycle!==missionCycle()){missionState();renderMissions();save()}document.querySelectorAll("[data-action]").forEach(b=>{const a=b.dataset.action,ms=left(a);if(a==="feed"||a==="water"){b.disabled=!!careHold&&careHold.action!==a||ms>0;b.querySelector("small").textContent=careHold&&careHold.action===a?(a==="feed"?"Comendo...":"Bebendo..."):ms?"Aguarde "+seconds(ms):"Segure"}else{b.disabled=ms>0;b.querySelector("small").textContent=ms?"Aguarde "+seconds(ms):"Pronto"}});if(data.boosts&&data.boosts.luckUntil&&data.boosts.luckUntil<=Date.now()){data.boosts.luckUntil=0;save()}renderShop();renderDailyReward();syncSleepBtn()}
let busy=0;
const foods={biscoito:{n:"Biscoito",p:4,h:14,hp:0},bolo:{n:"Bolo",p:9,h:26,hp:8},banquete:{n:"Banquete",p:16,h:45,hp:15}},clothes={laco:{n:"Laço",p:12},chapeu:{n:"Chapéu",p:20},oculos:{n:"Óculos",p:25},capa:{n:"Capa",p:35}};
const potions={energia:{n:"Poção de energia",p:35,desc:"Recupera 40 de energia"},experiencia:{n:"Poção de experiência",p:50,desc:"Concede 30 XP"},sorte:{n:"Poção da sorte",p:65,desc:"+50% moedas por 5 minutos"}};
const toys={bola:{n:"Bola",p:30,desc:"Felicidade +18 · XP +8 · energia -5"},ursinho:{n:"Ursinho",p:45,desc:"Energia +15 · felicidade +8"},patinho:{n:"Patinho de banho",p:25,desc:"Felicidade +12 · XP +5"},arranhador:{n:"Arranhador",p:55,desc:"Felicidade +14 · XP +7"}};
const accessories={coroa:{n:"Coroa real",p:120,desc:"+5% moedas recebidas"},asas:{n:"Asas mágicas",p:150,desc:"+10% XP recebido"},coleira:{n:"Coleira encantada",p:100,desc:"+10% felicidade nas atividades"},cristal:{n:"Cristal da passagem",p:0,desc:"Relíquia exclusiva encontrada nas passagens secretas"},amuleto:{n:"Amuleto antigo",p:0,desc:"Relíquia exclusiva encontrada nas passagens secretas"},estrela:{n:"Estrela subterrânea",p:0,desc:"Relíquia exclusiva encontrada nas passagens secretas"},coroaflores:{n:"Coroa de flores encantadas",p:0,desc:"Item lendário secreto: só aparece em baús raros, não existe na loja"},unicornio:{n:"Chifre arco-íris",p:0,desc:"Item lendário secreto: só aparece em baús raros, não existe na loja"},aureola:{n:"Auréola da alvorada",p:0,desc:"Item lendário secreto: só aparece em baús raros, não existe na loja"},medalhao:{n:"Medalhão do explorador",p:0,desc:"Item lendário secreto: só aparece em baús raros, não existe na loja"},asasdragao:{n:"Asas de dragão",p:0,desc:"Item lendário secreto: só aparece em baús raros, não existe na loja"},lanterna:{n:"Lanterna espiritual",p:0,desc:"Item lendário secreto: só aparece em baús raros, não existe na loja"},brochefada:{n:"Broche das Fadas",p:0,desc:"Relíquia secreta da Floresta Encantada"},orelhasraposa:{n:"Orelhas de Raposa",p:0,desc:"Relíquia secreta da Floresta Encantada"},cajadofloral:{n:"Cajado Floral",p:0,desc:"Relíquia secreta da Floresta Encantada"},borboletas:{n:"Borboletas Guardiãs",p:0,desc:"Relíquia secreta da Floresta Encantada"},tiaralua:{n:"Tiara da Lua",p:0,desc:"Relíquia secreta da Floresta Encantada"},petalas:{n:"Manto de Pétalas",p:0,desc:"Relíquia secreta da Floresta Encantada"},perolamar:{n:"Pérola do Mar",p:0,desc:"Relíquia secreta da Ilha Tropical"},conchadourada:{n:"Concha Dourada",p:0,desc:"Relíquia secreta da Ilha Tropical"},coralreal:{n:"Coroa de Coral",p:0,desc:"Relíquia secreta da Ilha Tropical"},barbatana:{n:"Barbatana Mágica",p:0,desc:"Relíquia secreta da Ilha Tropical"},colarconchas:{n:"Colar de Conchas",p:0,desc:"Relíquia secreta da Ilha Tropical"},estrelaoceano:{n:"Estrela do Oceano",p:0,desc:"Relíquia secreta da Ilha Tropical"},chifrecristal:{n:"Chifre de Cristal",p:0,desc:"Relíquia secreta da Caverna dos Cristais"},olhodragao:{n:"Olho de Dragão",p:0,desc:"Relíquia secreta da Caverna dos Cristais"},coroacristal:{n:"Coroa de Cristal",p:0,desc:"Relíquia secreta da Caverna dos Cristais"},runaantiga:{n:"Runa Antiga",p:0,desc:"Relíquia secreta da Caverna dos Cristais"},mascarapedra:{n:"Máscara de Pedra",p:0,desc:"Relíquia secreta da Caverna dos Cristais"},cristalflutuante:{n:"Cristal Flutuante",p:0,desc:"Relíquia secreta da Caverna dos Cristais"}};
const houses={casinha:{n:"Casinha aconchegante",p:90,desc:"Uma casinha nova para o quarto"},mansao:{n:"Casinha real",p:180,desc:"Uma casa especial para seu pet"}};
const decorations={planta:{n:"Planta de estimação",p:45,desc:"Um toque de natureza para o quarto"},quadro:{n:"Quadro colorido",p:65,desc:"Decore a parede do quarto"},luminaria:{n:"Luminária aconchegante",p:85,desc:"Deixa o quarto mais bonito"},tapete:{n:"Tapete macio",p:100,desc:"Um tapete especial para seu pet"}};
const wearables={...clothes,...accessories};
const shopAccessories=Object.fromEntries(Object.entries(accessories).filter(([k,v])=>v.p>0));
function norm(){careStats();personalityStats();data.unlockedPets=Array.isArray(data.unlockedPets)?[...new Set(data.unlockedPets)].filter(k=>Object.hasOwn(pets,k)):[];data.exploreClaims=Array.isArray(data.exploreClaims)?[...new Set(data.exploreClaims)].filter(k=>/^(floresta|ilha|caverna):(?:\d{1,10}:)?([ci][0-4]|[bt]\d{1,2}|d\d{1,2}|s\d{1,2})$/.test(k)).slice(-300):[];data.weeklyEventClaims=Array.isArray(data.weeklyEventClaims)?data.weeklyEventClaims.filter(x=>/^\d{4}-\d{2}-\d{2}-\d+$/.test(x)).slice(-24):[];if(Number(data.level)>=10&&!data.evolutionForm)data.evolutionForm=evolutionPath();for(const k of ["hunger","thirst","happy","energy"])data[k]=Math.max(0,Math.min(100,Number.isFinite(Number(data[k]))?Number(data[k]):80));data.careUpdatedAt=Number(data.careUpdatedAt)||Date.now();data.careTimes=data.careTimes&&typeof data.careTimes==="object"?data.careTimes:{hunger:data.careUpdatedAt,thirst:data.careUpdatedAt,happy:data.careUpdatedAt,energy:data.careUpdatedAt};data.gender=["macho","femea"].includes(data.gender)?data.gender:"macho";data.missions=data.missions||{cycle:missionCycle(),tasks:makeMissionTasks(missionCycle()),counts:{},claimed:[]};data.petName=String(data.petName||pets[data.pet].name).trim().slice(0,18)||pets[data.pet].name;data.petAge=data.petAge||"6 meses";data.cooldowns=data.cooldowns||{};data.inv=data.inv&&typeof data.inv==="object"?data.inv:{};data.own=Array.isArray(data.own)?[...new Set(data.own)].filter(k=>Object.hasOwn(clothes,k)):[];data.worn=Array.isArray(data.worn)?[...new Set(data.worn)]:[];data.toys=Array.isArray(data.toys)?[...new Set(data.toys)].filter(k=>Object.hasOwn(toys,k)):[];data.accessories=Array.isArray(data.accessories)?[...new Set(data.accessories)].filter(k=>Object.hasOwn(accessories,k)):[];data.houses=Array.isArray(data.houses)?[...new Set(data.houses)].filter(k=>Object.hasOwn(houses,k)):[];data.decorations=Array.isArray(data.decorations)?[...new Set(data.decorations)].filter(k=>Object.hasOwn(decorations,k)):[];data.decorActive=Array.isArray(data.decorActive)?[...new Set(data.decorActive)].filter(k=>data.decorations.includes(k)):[];data.toyCooldowns=data.toyCooldowns&&typeof data.toyCooldowns==="object"?data.toyCooldowns:{};data.boosts=data.boosts&&typeof data.boosts==="object"?data.boosts:{luckUntil:0};data.boosts.luckUntil=Number(data.boosts.luckUntil)||0;dailyRewardState();data.house=data.houses.includes(data.house)?data.house:"";data.worn=data.worn.filter(k=>Object.hasOwn(wearables,k)&&(data.own.includes(k)||data.accessories.includes(k)))}
function equipped(id){return data.worn.includes(id)}
function evolutionName(level){return level>=30?"Lendário":level>=20?"Radiante":level>=10?"Brilhante":level>=5?"Especial":"Inicial"}
function addXP(amount){const gained=Math.ceil(amount*(equipped("asas")?1.1:1));data.xp+=gained;trackProgress("xp_earned",{amount:gained});while(data.xp>=100){data.xp-=100;data.level++;trackProgress("level_reached",{level:data.level});addCoins(15)}syncEvolutionForm()}
function addHappy(amount){const mult=equipped("coleira")?1.1:1;data.happy=Math.min(100,data.happy+Math.ceil(amount*mult))}
function addCoins(amount){if(!amount)return;const luck=data.boosts.luckUntil>Date.now()?1.5:1;const crown=equipped("coroa")?1.05:1;data.coins+=Math.round(amount*luck*crown);trackProgress("coins_earned",{amount:Math.round(amount*luck*crown)})}
function gain(x,c){addXP(x);addCoins(c)}
function shopSection(title,items,build){return `<div class="shop-group"><h3>${title}</h3>${Object.entries(items).map(([id,it])=>build(id,it)).join("")}</div>`}
 function renderShop(){const s=$("shop");if(!s)return;const row=(it,info,btn)=>`<div class="item"><span><b>${it.n}</b><small>${it.p} moedas · ${info}</small></span><div>${btn}</div></div>`;
  const groups={
   comidas:shopSection("Comidas",foods,(id,it)=>row(it,"fome +"+it.h+" · estoque "+(data.inv[id]||0),`<button data-buy="f:${id}">Comprar</button> <button data-use="${id}" ${(data.inv[id]||0)?"":"disabled"}>Dar</button>`)),
   consumiveis:shopSection("Poções",potions,(id,it)=>row(it,it.desc+" · estoque "+(data.inv[id]||0),`<button data-buy="p:${id}">Comprar</button> <button data-potion="${id}" ${(data.inv[id]||0)?"":"disabled"}>Usar</button>`)),
   brinquedos:shopSection("Brinquedos",toys,(id,it)=>{const own=data.toys.includes(id),wait=Math.max(0,(data.toyCooldowns[id]||0)-Date.now());return row(it,it.desc,own?`<button data-toy="${id}" ${wait?"disabled":""}>${wait?"Aguarde "+seconds(wait):"Usar"}</button>`:`<button data-buy="t:${id}">Comprar</button>`)}),
   roupas:shopSection("Roupas",clothes,(id,it)=>{const own=data.own.includes(id),w=equipped(id);return row(it,"Acessório visual",own?`<button data-wear="${id}">${w?"Retirar":"Equipar"}</button>`:`<button data-buy="c:${id}">Comprar</button>`)}),
   acessorios:shopSection("Acessórios",shopAccessories,(id,it)=>{const own=data.accessories.includes(id),w=equipped(id);return row(it,it.desc,own?`<button data-wear="${id}">${w?"Retirar":"Equipar"}</button>`:`<button data-buy="a:${id}">Comprar</button>`)})+shopSection("Relíquias e itens secretos",Object.fromEntries(Object.entries(accessories).filter(([k,v])=>v.p===0&&data.accessories.includes(k))),(id,it)=>`<div class="item"><span><b>${it.n}</b><small>${it.desc}</small></span><div><button data-wear="${id}">${equipped(id)?"Retirar":"Equipar"}</button></div></div>`),
   casas:shopSection("Casas",houses,(id,it)=>row(it,it.desc,data.houses.includes(id)?`<button data-house="${id}">${data.house===id?"Em uso":"Usar"}</button>`:`<button data-buy="h:${id}">Comprar</button>`)),
   decoracao:shopSection("Decoração",decorations,(id,it)=>{const own=data.decorations.includes(id),on=data.decorActive.includes(id);return row(it,it.desc,own?`<button data-decor="${id}">${on?"Guardar":"Colocar"}</button>`:`<button data-buy="d:${id}">Comprar</button>`)})
  };
  const tabs=[["comidas","Comidas"],["consumiveis","Consumíveis"],["brinquedos","Brinquedos"],["roupas","Roupas"],["acessorios","Acessórios"],["casas","Casas"],["decoracao","Decoração"]];
  if(!tabs.some(([id])=>id===activeShopTab))activeShopTab="comidas";
  s.innerHTML=`<div class="shop-tabs" role="tablist" aria-label="Categorias da loja">${tabs.map(([id,label])=>`<button type="button" role="tab" data-shop-tab="${id}" aria-selected="${id===activeShopTab}">${label}</button>`).join("")}</div><div class="shop-content">${tabs.map(([id])=>`<div class="shop-category" data-shop-category="${id}" ${id===activeShopTab?"":"hidden"}>${groups[id]}</div>`).join("")}</div>`;
 }
function shopClick(e){const b=e.target.closest("button");if(!b)return;if(b.dataset.shopTab){activeShopTab=b.dataset.shopTab;renderShop();return}if(!data)return;if(data.sleep&&(b.dataset.use||b.dataset.potion||b.dataset.toy)){notice("Seu pet está dormindo. Clique em Acordar primeiro.");return}const{buy,use,wear,potion,toy,house}=b.dataset;
 if(buy){const[t,id]=buy.split(":");const catalogs={f:foods,p:potions,c:clothes,a:accessories,t:toys,h:houses,d:decorations},it=catalogs[t]&&catalogs[t][id];if(!it)return;if(data.coins<it.p){notice("Moedas insuficientes. Cuide do pet para ganhar mais.");return}if(t==="c"&&data.own.includes(id)||t==="a"&&data.accessories.includes(id)||t==="t"&&data.toys.includes(id)||t==="h"&&data.houses.includes(id)||t==="d"&&data.decorations.includes(id)){notice("Você já possui esse item.");return}data.coins-=it.p;trackProgress("coins_spent",{amount:it.p});if(t==="f"||t==="p"){data.inv[id]=(data.inv[id]||0)+1;registerCollectionItem(id,t==="f"?"comida":"consumivel");}else if(t==="c"){data.own.push(id);data.worn.push(id);registerCollectionItem(id,"roupa")}else if(t==="a"){data.accessories.push(id);data.worn.push(id);registerCollectionItem(id,"acessorio")}else if(t==="t"){data.toys.push(id);registerCollectionItem(id,"brinquedo")}else if(t==="h"){data.houses.push(id);data.house=id;registerCollectionItem(id,"casa")}else if(t==="d"){data.decorations.push(id);data.decorActive.push(id);registerCollectionItem(id,"decoracao")}trackProgress("shop_purchase",{category:t});notice("Comprado: "+it.n+".")}
 else if(use){if(data.hunger>=96){notice("Seu pet já está satisfeito.");return}const f=foods[use];if(!f||!data.inv[use])return;data.inv[use]--;data.hunger=Math.min(100,data.hunger+f.h);data.thirst=Math.max(0,data.thirst-5);addHappy(f.hp);addXP(3);addCoins(1);countMission("feed");trackProgress("care_feed");trackProgress("care_total");startAnimation("feed");notice(f.n+" servido.")}
 else if(potion){if(!data.inv[potion])return;const effects={energia:()=>{if(data.energy>=100){notice("A energia já está completa.");return false}data.energy=Math.min(100,data.energy+40);notice("Poção de energia usada: +40 de energia.")},experiencia:()=>{addXP(30);notice("Poção de experiência usada: +30 XP.")},sorte:()=>{data.boosts.luckUntil=Date.now()+300000;notice("Sorte ativada por 5 minutos: +50% moedas.")}};if(!effects[potion]||effects[potion]()===false)return;data.inv[potion]--;startAnimation("cuddle")}
 else if(toy){if(!data.toys.includes(toy))return;const wait=Math.max(0,(data.toyCooldowns[toy]||0)-Date.now());if(wait){notice("Esse brinquedo precisa descansar por "+seconds(wait)+".");return}const effects={bola:()=>{addHappy(18);data.energy=Math.max(0,data.energy-5);addXP(8);addCoins(2);startAnimation("play")},ursinho:()=>{data.energy=Math.min(100,data.energy+15);addHappy(8);addXP(6);addCoins(1);startAnimation("cuddle")},patinho:()=>{addHappy(12);addXP(5);addCoins(1);startAnimation("bath")},arranhador:()=>{addHappy(14);addXP(7);addCoins(1);startAnimation("play")}};effects[toy]();data.toyCooldowns[toy]=Date.now()+30000;notice("Você brincou com "+toys[toy].n+".")}
 else if(wear){if(!Object.hasOwn(wearables,wear)||(!data.own.includes(wear)&&!data.accessories.includes(wear)))return;data.worn=equipped(wear)?data.worn.filter(x=>x!==wear):[...data.worn,wear];notice("Visual e bônus atualizados.")}
 else if(house){if(!data.houses.includes(house))return;data.house=house;notice("Seu quarto recebeu uma nova casinha.")}
 else if(b.dataset.decor){const id=b.dataset.decor;if(!data.decorations.includes(id))return;data.decorActive=data.decorActive||[];data.decorActive=data.decorActive.includes(id)?data.decorActive.filter(x=>x!==id):[...data.decorActive,id];notice(data.decorActive.includes(id)?"Decoração colocada no quarto.":"Decoração guardada na coleção.")}
 save()}
// A = quem desafiou (índice 0), B = quem aceitou (índice 1); flip = eu sou o B. Mesma semente => mesmo resultado nos dois aparelhos.
function sim(A,B,rnd,flip){const mx=[A,B].map(p=>60+p.level*8),hp=[...mx],pw=[A,B].map(p=>6+p.level*2+p.worn.filter(k=>Object.hasOwn(clothes,k)).length*2+(p.worn.includes("asas")?2:0)),R=[];let t=rnd()<.5?0:1;
 while(hp[0]>0&&hp[1]>0&&R.length<14){const d=Math.max(3,Math.round(pw[t]*(.7+rnd()*.6)));hp[1-t]=Math.max(0,hp[1-t]-d);R.push({t,d,hp:[...hp]});t=1-t}
 const o={R,mx,win:hp[0]>=hp[1]};return flip?{R:R.map(r=>({t:1-r.t,d:r.d,hp:[r.hp[1],r.hp[0]]})),mx:[mx[1],mx[0]],win:!o.win}:o}
function anim(L,Q,o,end){const g=$("battle").getContext("2d"),{R,mx,win}=o,T=900,t0=performance.now(),nm=p=>p.name||pets[p.pet].name;g.imageSmoothingEnabled=false;
 const frame=now=>{const k=(now-t0)/T,i=Math.min(Math.floor(k),R.length),ph=k-i,r=R[i],sh=R[r&&ph>.5?i:i-1]||{hp:mx},y=190+Math.sin(now/200)*2;
  g.globalAlpha=1;g.fillStyle="#bfe3f0";g.fillRect(0,0,640,260);g.fillStyle="#cfe8c6";g.fillRect(0,170,640,90);g.fillStyle="#9ccf8f";for(let x=0;x<640;x+=40)g.fillRect(x,215+(x/40%2)*10,20,6);
  const off=r?Math.sin(Math.min(ph,1)*Math.PI)*100*(r.t?-1:1):0,sk=r&&ph>.5&&ph<.85?Math.sin(ph*90)*6:0,px=150+(r&&r.t===0?off:0)+(r&&r.t===1?sk:0),ox=490+(r&&r.t===1?off:0)+(r&&r.t===0?sk:0);
  g.globalAlpha=!r&&!win?.45:1;drawPet(g,L.pet,px,y,1.5,L.worn,L.level,currentEvolutionPath());
  g.globalAlpha=!r&&win?.45:1;g.save();g.translate(ox,0);g.scale(-1,1);drawPet(g,Q.pet,0,y,1.5,Q.worn,Q.level);g.restore();g.globalAlpha=1;
  if(r&&ph>.5&&ph<.9){const tx=r.t?px:ox,u=(ph-.5)*70;g.fillStyle="#ffd34d";[[-34,-60],[28,-50],[0,-88],[-12,-38]].forEach(([a,b])=>g.fillRect(tx+a,y+b-u,10,10));g.fillStyle="#e0476b";g.font="bold 28px Arial";g.fillText("-"+r.d,tx-14,y-100-u)}
  [L,Q].forEach((p,j)=>{const x=j?380:20,v=sh.hp[j]/mx[j];g.fillStyle="#0003";g.fillRect(x,16,240,16);g.fillStyle=v>.35?"#52c27a":"#e0476b";g.fillRect(x,16,240*v,16);g.fillStyle="#2b2b3a";g.font="bold 14px Arial";g.fillText(nm(p)+" "+sh.hp[j]+"/"+mx[j],x,48)});
  if(k<R.length+.8)requestAnimationFrame(frame);else end()};
 requestAnimationFrame(frame)}
// Interface segura para o módulo do torneio: reutiliza a mesma simulação visual dos duelos.
window.__plTournamentLevel=function(){return data?data.level:1};
window.__plTournamentCoins=function(){return data?data.coins:0};
window.__plTournamentFight=function(bot,done){
 if(!data||busy)return false;
 if(data.sleep){notice("Seu pet está dormindo. Acorde-o antes do torneio.");return false}
 busy=1;
 const L={pet:data.pet,level:data.level,worn:data.worn||[]};
 const Q={pet:Object.hasOwn(pets,bot.pet)?bot.pet:"luna",level:Math.max(1,Math.min(999,Number(bot.level)||1)),worn:[]};
 $("arena").hidden=false;$("duelActions").innerHTML="";
 $("fighters").innerHTML="<b>"+pets[L.pet].name+" · Nv "+L.level+"</b><span> VS </span><b>"+String(bot.name)+" · Nv "+Q.level+"</b>";
 $("arenaResult").textContent="Batalha do torneio semanal...";
 const result=sim(L,Q,Math.random);
 anim(L,Q,result,()=>{busy=0;gain(5,0);save();$("arenaResult").textContent=result.win?"Vitória no torneio! Resultado registrado.":"Derrota no torneio. Tente novamente em outra semana ou contra outro rival.";if(typeof done==="function")done(!!result.win)});
 return true;
};

function battle(){
 if(!data||busy)return;if(data.sleep){notice("Seu pet está dormindo. Clique em Acordar primeiro.");return}const w=left("battle");if(w){notice("Seu pet precisa descansar. Tente em "+seconds(w)+".");return}
 busy=1;const L={pet:data.pet,level:data.level,worn:data.worn},k=Object.keys(pets).filter(x=>x!==data.pet)[Math.floor(Math.random()*(Object.keys(pets).length-1))],Q={pet:k,level:Math.max(1,data.level+Math.floor(Math.random()*5)-2),worn:[]};
 $("arena").hidden=false;$("duelActions").innerHTML="";$("fighters").innerHTML="<b>"+pets[L.pet].name+" · Nv "+L.level+"</b><span> VS </span><b>"+pets[Q.pet].name+" · Nv "+Q.level+"</b>";$("arenaResult").textContent="Treino com rival da casa.";
 const o=sim(L,Q,Math.random);
 anim(L,Q,o,()=>{countMission("train");if(o.win){countMission("train_win");trackProgress("battle_win");gain(35,10)}else{trackProgress("battle_loss");gain(8,2);}data.cooldowns.battle=Date.now()+25000;busy=0;save();$("arenaResult").textContent=o.win?"🏆 Vitória! +35 XP e +10 moedas":"Seu pet perdeu, mas aprendeu! +8 XP e +2 moedas"})}


// Minijogos: até 5 recompensas por dia, compartilhadas entre os dois modos.
const MINIGAME_DAILY_LIMIT=5;
let clickTimer=null,clickActive=false,clickCount=0,clickEndsAt=0,memoryCards=[],memoryFirst=null,memoryBusy=false,memoryMatches=0;
function minigameDay(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function minigameState(){if(!data.minigames||data.minigames.date!==minigameDay())data.minigames={date:minigameDay(),played:0,coinsEarned:0};data.minigames.played=Math.max(0,Math.min(MINIGAME_DAILY_LIMIT,Number(data.minigames.played)||0));data.minigames.coinsEarned=Math.max(0,Number(data.minigames.coinsEarned)||0);return data.minigames}
function minigamesRemaining(){return Math.max(0,MINIGAME_DAILY_LIMIT-minigameState().played)}
function renderMinigameLimit(){const s=minigameState();$("minigamesLimit").textContent=minigamesRemaining()+" de "+MINIGAME_DAILY_LIMIT+" recompensas disponíveis hoje · "+s.coinsEarned+" moedas ganhas nos minijogos";const exhausted=!minigamesRemaining();$("clickStart").disabled=exhausted;$("memoryRestart").disabled=exhausted}
function finishMinigame(reward,message){if(!data||!minigamesRemaining())return;const s=minigameState();s.played++;s.coinsEarned+=reward;addCoins(reward);trackProgress("minigame_win");save();renderMinigameLimit();notice(message+" +"+reward+" moedas!")}
function stopClickTimer(){if(clickTimer){clearInterval(clickTimer);clickTimer=null}clickActive=false;$("clickTarget").disabled=true;$("clickStart").disabled=!minigamesRemaining()}
function startClickGame(){if(!minigamesRemaining()){renderMinigameLimit();$("clickResult").textContent="Você já usou suas recompensas de hoje.";return}stopClickTimer();clickCount=0;clickEndsAt=Date.now()+10000;$("clickScore").textContent="0";$("clickTime").textContent="10";$("clickResult").textContent="Valendo!";clickActive=true;$("clickTarget").disabled=false;$("clickStart").disabled=true;clickTimer=setInterval(()=>{const left=Math.max(0,clickEndsAt-Date.now());$("clickTime").textContent=Math.ceil(left/1000);if(!left){stopClickTimer();const reward=clickCount*10;$("clickResult").textContent="Fim! Você fez "+clickCount+" cliques e ganhou "+reward+" moedas (10 por clique).";finishMinigame(reward,"Clique rápido concluído.")}},100)}
function newMemoryGame(){memoryCards=["🐾","🍎","⭐","🎈","🐾","🍎","⭐","🎈"].sort(()=>Math.random()-.5).map((v,i)=>({id:i,value:v,revealed:false,matched:false}));memoryFirst=null;memoryBusy=false;memoryMatches=0;$("memoryResult").textContent="Encontre todos os 4 pares.";$("memoryBoard").innerHTML=memoryCards.map(c=>`<button class="memory-card" type="button" data-memory="${c.id}" aria-label="Carta fechada">?</button>`).join("")}
function memoryPick(id){if(memoryBusy||!minigamesRemaining())return;const c=memoryCards[id];if(!c||c.revealed||c.matched)return;c.revealed=true;const b=$("memoryBoard").querySelector(`[data-memory="${id}"]`);b.textContent=c.value;b.classList.add("revealed");b.setAttribute("aria-label","Carta "+c.value);if(memoryFirst===null){memoryFirst=id;return}const first=memoryCards[memoryFirst];if(first.value===c.value){first.matched=c.matched=true;memoryMatches++;memoryFirst=null;[first,c].forEach(x=>{const el=$("memoryBoard").querySelector(`[data-memory="${x.id}"]`);el.classList.add("matched");el.disabled=true});if(memoryMatches===4){$("memoryResult").textContent="Parabéns! Você encontrou todos os pares.";finishMinigame(12,"Jogo da memória concluído.")}}else{memoryBusy=true;const prev=memoryFirst;memoryFirst=null;setTimeout(()=>{[prev,id].forEach(n=>{memoryCards[n].revealed=false;const el=$("memoryBoard").querySelector(`[data-memory="${n}"]`);if(el){el.textContent="?";el.classList.remove("revealed");el.setAttribute("aria-label","Carta fechada")}});memoryBusy=false},700)}}
function openMinigameTab(which){const click=which==="click";$("clickGame").hidden=!click;$("memoryGame").hidden=click;$("clickGameOpen").classList.toggle("active",click);$("memoryGameOpen").classList.toggle("active",!click)}
$("openMinigames").onclick=()=>{$("minigamesModal").hidden=false;renderMinigameLimit();openMinigameTab("click");newMemoryGame();$("clickResult").textContent="Prepare-se para começar."};
$("minigamesClose").onclick=()=>{$("minigamesModal").hidden=true;stopClickTimer()};
$("minigamesModal").addEventListener("click",e=>{if(e.target===$("minigamesModal")){$("minigamesModal").hidden=true;stopClickTimer()}});
$("clickGameOpen").onclick=()=>openMinigameTab("click");$("memoryGameOpen").onclick=()=>openMinigameTab("memory");
$("clickStart").onclick=startClickGame;$("clickTarget").onclick=()=>{if(!clickActive)return;clickCount++;$("clickScore").textContent=clickCount};
$("memoryRestart").onclick=()=>{if(minigamesRemaining())newMemoryGame();else renderMinigameLimit()};
$("memoryBoard").addEventListener("click",e=>{const b=e.target.closest("[data-memory]");if(b)memoryPick(Number(b.dataset.memory))});

$("profileGender").addEventListener("change",()=>{if(!data)return;data.gender=$("profileGender").value;save();notice("Informação do pet atualizada.")});
$("dailyRewardClaim").addEventListener("click",claimDailyReward);$("openDailyReward").onclick=()=>{$("dailyRewardModal").hidden=false;renderDailyReward();$("dailyRewardResult").hidden=true};$("dailyRewardClose").onclick=()=>$("dailyRewardModal").hidden=true;$("dailyRewardModal").addEventListener("click",e=>{if(e.target===$("dailyRewardModal"))$("dailyRewardModal").hidden=true});
$("missions").addEventListener("click",e=>{const b=e.target.closest("[data-claim]");if(!b||!data)return;missionState();const m=dailyTasks().find(x=>x.id===b.dataset.claim);if(!m||data.missions.claimed.includes(m.id)||(data.missions.counts[m.action]||0)<m.goal)return;data.missions.claimed.push(m.id);addCoins(m.reward);trackProgress("mission_claimed");save();notice("Missão concluída. +"+m.reward+" moedas.")});
$("saveProfileName").addEventListener("click",()=>{if(!data)return;const name=$("profileName").value.trim().slice(0,18);if(!name){notice("Digite um nome para o pet.");return}data.petName=name;save();notice("Nome do pet atualizado!")});

function ensurePetSwitcher(){
 const stage=document.querySelector(".stagewrap");if(!stage||document.getElementById("petSwitchBtn"))return;
 const btn=document.createElement("button");btn.id="petSwitchBtn";btn.type="button";btn.textContent="🐾 Trocar pet";
 const panel=document.createElement("div");panel.id="petSwitchPanel";panel.hidden=true;panel.setAttribute("aria-label","Pets desbloqueados");
 // O seletor fica FORA do canvas: não cobre o pet nem é cortado pela moldura do cenário.
 stage.insertAdjacentElement("afterend",btn);btn.insertAdjacentElement("afterend",panel);
 btn.addEventListener("click",()=>{if(!data)return;const owned=[data.pet,...(Array.isArray(data.unlockedPets)?data.unlockedPets:[])];const ids=[...new Set(owned)].filter(id=>pets[id]);panel.innerHTML="";
  if(ids.length<2){notice("Você ainda não desbloqueou outro pet.");return}
  ids.forEach(id=>{const b=document.createElement("button");b.type="button";b.className="pet-switch-option";b.textContent=pets[id].name+(id===data.pet?" · Atual":"");b.disabled=id===data.pet;b.addEventListener("click",()=>{const allowed=[data.pet,...(Array.isArray(data.unlockedPets)?data.unlockedPets:[])];if(!allowed.includes(id)||!pets[id]){notice("Esse pet ainda não foi desbloqueado.");return}data.petNames=data.petNames&&typeof data.petNames==="object"?data.petNames:{};data.petNames[data.pet]=data.petName;data.pet=id;data.petName=String(data.petNames[id]||pets[id].name);panel.hidden=true;save();render();notice("Agora seu companheiro é "+pets[id].name+".")});panel.appendChild(b)});
  panel.hidden=!panel.hidden;
 });
 document.addEventListener("click",e=>{if(!stage.contains(e.target)&&e.target!==btn&&!panel.contains(e.target))panel.hidden=true});
}
function refreshPetSelection(){const grid=document.querySelector(".choices");if(grid){["mimo_fada","lontra_pirata","draco_cristal"].forEach(id=>{if(!grid.querySelector(`[data-pet="${id}"]`)){const b=document.createElement("button");b.dataset.pet=id;b.innerHTML=`<canvas class="portrait" width="96" height="96" data-draw="${id}"></canvas><b>${pets[id].name}</b><small>Pet lendário de missão</small><em>🔒 MISSÃO SECRETA</em>`;grid.appendChild(b);b.addEventListener("click",()=>{if(!b.disabled)choose(id)});const c=b.querySelector("canvas"),ctx=c.getContext("2d");drawPet(ctx,id,48,57,.9);}})}document.querySelectorAll("[data-pet]").forEach(b=>{const id=b.dataset.pet,locked=!Object.hasOwn(pets,id)||(!["lora","luna","pipoca","dog","cat","rabbit"].includes(id)&&!(data&&data.unlockedPets&&data.unlockedPets.includes(id)));b.disabled=locked;b.classList.toggle("pet-locked",locked);const em=b.querySelector("em");if(em)em.textContent=locked?"🔒 MISSÃO SECRETA":"ESCOLHER"});}
document.querySelectorAll("[data-pet]").forEach(b=>b.addEventListener("click",()=>{if(b.disabled)return;choose(b.dataset.pet)}));
document.querySelectorAll("[data-action]").forEach(b=>{const a=b.dataset.action;if(a==="feed"||a==="water"){
 b.addEventListener("pointerdown",e=>{e.preventDefault();if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId)}catch{}startCareHold(a)});
 b.addEventListener("pointerup",stopCareHold);b.addEventListener("pointercancel",stopCareHold);b.addEventListener("lostpointercapture",stopCareHold);
 b.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();startCareHold(a)}});
 b.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter")stopCareHold()});
 }else b.addEventListener("click",()=>act(a))});

// Movimento e interação básica do pet no quarto: toque/clique no espaço livre ou nos objetos.
const roomCanvas=$("world");
if(roomCanvas){roomCanvas.style.cursor="pointer";roomCanvas.addEventListener("pointerdown",e=>{if(!data||data.sleep)return;const r=roomCanvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*400/r.height;
 let tx=Math.max(72,Math.min(568,x)),ty=Math.max(218,Math.min(342,y)),msg="Seu pet foi explorar o quarto.";
 if(x<150&&y>205){tx=92;ty=245;msg="Seu pet foi descansar na caminha.";}else if(x>380&&y>270){tx=420;ty=305;msg="Seu pet encontrou o brinquedo!";}else if(x>420&&y<125){tx=500;ty=130;msg="Seu pet está curioso com a prateleira.";}
 roomMove.fromX=roomMove.x;roomMove.fromY=roomMove.y;roomMove.toX=tx;roomMove.toY=ty;roomMove.start=performance.now();roomMove.duration=Math.min(1400,Math.max(350,Math.hypot(tx-roomMove.x,ty-roomMove.y)*4));
 animation={action:"walk",start:roomMove.start,until:roomMove.start+roomMove.duration};notice(msg);if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=requestAnimationFrame(animateRoom);
 });}

window.addEventListener("pointerup",stopCareHold);window.addEventListener("blur",stopCareHold);document.addEventListener("visibilitychange",()=>{if(document.hidden)stopCareHold()});
$("account").onclick=()=>$("modal").hidden=false;$("close").onclick=$("ok").onclick=()=>$("modal").hidden=true;
$("share").onclick=async()=>{try{await navigator.clipboard.writeText(location.href);notice("Endereço copiado! Depois de publicar, envie o link para sua família.")}catch{notice("Copie o endereço do navegador para compartilhar depois da publicação.")}};
$("weeklyEventClaim").onclick=claimWeeklyEvent;$("practice").onclick=()=>{$("battleMenuModal").hidden=true;battle()};$("openProfile").onclick=()=>{$("profileModal").hidden=false};$("profileClose").onclick=()=>$("profileModal").hidden=true;$("profileModal").addEventListener("click",e=>{if(e.target===$("profileModal"))$("profileModal").hidden=true});$("openMissions").onclick=()=>{$("missionsModal").hidden=false;renderMissions()};$("missionsClose").onclick=()=>$("missionsModal").hidden=true;$("missionsModal").addEventListener("click",e=>{if(e.target===$("missionsModal"))$("missionsModal").hidden=true});$("openBattleMenu").onclick=()=>$("battleMenuModal").hidden=false;$("battleMenuClose").onclick=()=>$("battleMenuModal").hidden=true;$("battleMenuModal").addEventListener("click",e=>{if(e.target===$("battleMenuModal"))$("battleMenuModal").hidden=true});$("shop").onclick=shopClick;$("openShop").onclick=()=>{$("shopModal").hidden=false;renderShop()};$("shopClose").onclick=()=>$("shopModal").hidden=true;$("shopModal").addEventListener("click",e=>{if(e.target===$("shopModal"))$("shopModal").hidden=true});$("findMatch").onclick=()=>{$("battleMenuModal").hidden=true;notice("O modo online ainda precisa de servidor e publicação. O treino local já pode ser testado.")};$("arenaClose").onclick=()=>$("arena").hidden=true;drawPortraits();refreshPetSelection();ensurePetSwitcher();if(data){if(!data.cooldowns)data.cooldowns={};applyCareDecay();$("select").hidden=true;$("game").hidden=false;render()}setInterval(tick,1000);window.addEventListener("pagehide",()=>{stopCareHold();if(data){applyCareDecay();save()}});document.addEventListener("visibilitychange",()=>{if(document.hidden&&data){applyCareDecay();save()}});

// API controlada para o módulo de exploração; usa o save já existente.
window.__plProgressBridge={getData:()=>data,persist:()=>{if(data){localStorage.setItem(KEY,JSON.stringify(data));window.__plScheduleSave?.()}},track:trackProgress,registerItem:registerCollectionItem};
window.__plExploreAPI={unlockPet:id=>{if(!data||!Object.hasOwn(pets,id))return false;data.unlockedPets=Array.isArray(data.unlockedPets)?data.unlockedPets:[];if(!data.unlockedPets.includes(id))data.unlockedPets.push(id);save();return true},owns:id=>!!data&&Array.isArray(data.accessories)&&data.accessories.includes(id),ready:()=>!!data&&!!pets[data.pet],pet:()=>data&&data.pet,worn:()=>data&&data.worn||[],level:()=>data&&data.level||1,drawPet,claims:()=>{if(!data)return[];data.unlockedPets=Array.isArray(data.unlockedPets)?[...new Set(data.unlockedPets)].filter(k=>Object.hasOwn(pets,k)):[];data.exploreClaims=Array.isArray(data.exploreClaims)?data.exploreClaims:[];return data.exploreClaims},claim:key=>{if(!data)return;data.unlockedPets=Array.isArray(data.unlockedPets)?[...new Set(data.unlockedPets)].filter(k=>Object.hasOwn(pets,k)):[];data.exploreClaims=Array.isArray(data.exploreClaims)?data.exploreClaims:[];if(!data.exploreClaims.includes(key)){data.exploreClaims.push(key);const part=String(key).split(":").pop()||"";if(part.startsWith("b"))trackProgress("explore_chest",{map:String(key).split(":")[0],key});else if(part.startsWith("s"))trackProgress("explore_secret_chest",{map:String(key).split(":")[0],key});else if(part.startsWith("d"))trackProgress("explore_discovery",{map:String(key).split(":")[0],key});save()}},coins:n=>{if(!data)return;addCoins(n);save();notice('Você encontrou '+n+' moedas!')},reward:(coins,item)=>{if(!data)return'';addCoins(coins);data.accessories=Array.isArray(data.accessories)?data.accessories:[];if(data.accessories.includes(item)){addCoins(100);save();return''}data.accessories.push(item);data.worn=Array.isArray(data.worn)?data.worn:[];data.worn.push(item);registerCollectionItem(item,"reliquia");trackProgress("explore_relic");if(accessories[item]&&accessories[item].p===0&&!["cristal","amuleto","estrela"].includes(item))trackProgress("explore_legendary");save();return accessories[item].n}};
