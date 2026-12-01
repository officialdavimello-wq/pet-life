// Pet Life — multiplayer online (Supabase Realtime: presença + duelos)
// Carregado depois de config.js, supabase.js e game.js.
(function(){
"use strict";
const cfg=window.PETLIFE_CONFIG||{},OKEY="petlife-online-v1";
const me={id:(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Math.random()).slice(2)+Date.now()};
let sb=null,ch=null,connected=false,peers={},out=null,incoming=null,joinT=0,curRoom="",slotOf={},exploreMap="",exploreSeed=0;const MAXP=8;
let saved={},reconnectTimer=null,reconnectAttempts=0,lastExplorePos=null;try{saved=JSON.parse(localStorage.getItem(OKEY)||"{}")}catch(e){}
const say=t=>{$("onlineStatus").textContent=t};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okPet=k=>Object.prototype.hasOwnProperty.call(pets,k);
// tudo que vem de outros jogadores é tratado como não confiável
const clean=p=>({id:String((p&&p.id)||"").slice(0,64),exploreMap:String((p&&p.exploreMap)||"").slice(0,16),x:Number.isFinite(Number(p&&p.x))?Number(p.x):null,y:Number.isFinite(Number(p&&p.y))?Number(p.y):null,exploreSeed:Math.max(0,Number(p&&p.exploreSeed)||0),name:String((p&&p.name)||"Jogador").slice(0,14),pet:(p&&okPet(p.pet))?p.pet:"luna",level:Math.max(1,Math.min(999,parseInt(p&&p.level)||1)),worn:[...new Set(Array.isArray(p&&p.worn)?p.worn:[])].filter(k=>Object.prototype.hasOwnProperty.call(wearables,k)).slice(0,7)});
const mine=()=>({t:joinT,id:me.id,exploreMap:lastExplorePos?.map||exploreMap,exploreSeed,x:lastExplorePos?.x,y:lastExplorePos?.y,name:($("nick").value.trim().slice(0,14))||"Jogador",pet:data.pet,level:data.level,worn:data.worn||[]});
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function client(){
 if(sb)return sb;
 if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_KEY)return null;
 try{sb=window.__plsb||(window.__plsb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_KEY))}catch(e){console.error(e)}
 return sb;
}
function track(){if(ch&&connected&&data)Promise.resolve(ch.track(mine())).catch(e=>{console.warn("Presence Pet Life:",e);scheduleReconnect(curRoom)})}
function scheduleReconnect(room){if(!room||reconnectTimer)return;const old=ch;ch=null;connected=false;peers={};slotOf={};if(old&&sb){try{sb.removeChannel(old)}catch(e){}}list();ui();say("Conexão instável. Tentando reconectar à sala…");const wait=Math.min(15000,1000*Math.pow(2,reconnectAttempts++));reconnectTimer=setTimeout(()=>{reconnectTimer=null;if(curRoom===room)join(room)},wait)}
function send(event,payload){if(ch)Promise.resolve(ch.send({type:"broadcast",event:event,payload:payload})).catch(()=>{})}
function ui(){const on=!!ch;$("roomState").textContent=on?"Conectado · sala \""+curRoom+"\"":"Desconectado";$("roomCount").textContent=on?(Object.keys(peers).length+1)+"/"+MAXP:"0/"+MAXP;$("connect").textContent=on?"Sair da sala":"Entrar online";$("nick").disabled=on;$("room").disabled=on}

function assignSlots(){Object.keys(slotOf).forEach(id=>{if(!peers[id])delete slotOf[id]});const used=new Set(Object.values(slotOf));Object.keys(peers).forEach(id=>{if(slotOf[id]===undefined){let s=0;while(used.has(s))s++;slotOf[id]=s;used.add(s)}})}
function list(){
 const box=$("players");box.innerHTML="";
 if(!ch)return;
 const ids=Object.keys(peers),meRow=document.createElement("div");meRow.className="row me";meRow.innerHTML="<span></span>";meRow.firstChild.textContent="Você · "+(($("nick").value.trim().slice(0,14))||"Jogador")+" · "+(data&&pets[data.pet]?pets[data.pet].name:"")+" · Nv "+(data?data.level:1);box.append(meRow);
 if(!ids.length){const e=document.createElement("small");e.textContent="Ninguém mais na sala ainda. Mande o link e o código para a família!";box.append(e);return}
 ids.forEach(id=>{
  const p=peers[id],r=document.createElement("div"),s=document.createElement("span"),b=document.createElement("button");
  r.className="row";s.textContent=p.name+" · "+pets[p.pet].name+" · Nv "+p.level;
  b.textContent="Desafiar";b.onclick=()=>challenge(id);
  r.append(s,b);box.append(r);
 });
}

function join(roomOverride){
 if(reconnectTimer){clearTimeout(reconnectTimer);reconnectTimer=null}
 const c=client();
 if(!c){say("Não consegui carregar o Supabase. Confira o config.js e o supabase.js.");return}
 if(!data){say("Escolha seu pet primeiro, depois entre online.");return}
 joinT=Date.now();slotOf={};
 const name=String($("nick").value||"").trim().slice(0,14),r=(roomOverride||$("room").value).trim().toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,32);
 if(!name||!r){say(!name?"Entre na sua conta e escolha seu apelido público antes de entrar na sala.":"Informe o código da sala (letras e números).");return}
 curRoom=r;try{localStorage.setItem(OKEY,JSON.stringify({name:name,room:r}))}catch(e){}
 const channel=c.channel("petlife:"+r,{config:{presence:{key:me.id},broadcast:{self:false}}});ch=channel;
 ch.on("presence",{event:"sync"},()=>{
  if(ch!==channel)return;const previous=Object.keys(peers),oldPeers=peers;peers={};const state=channel.presenceState(),metaFor=k=>(state[k]||[]).reduce((best,item)=>!best||(Number(item&&item.t)||0)>(Number(best.t)||0)?item:best,null);
  const all=Object.keys(state).filter(k=>metaFor(k)).map(k=>({id:k,t:Number(metaFor(k).t)||0})).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1)),idx=all.findIndex(a=>a.id===me.id);
  if(idx>=MAXP){const m="Sala cheia: o limite é de "+MAXP+" pessoas.";leave(true);say(m);alert(m);return}
  const ok=new Set(all.slice(0,MAXP).map(a=>a.id));
  Object.keys(state).forEach(k=>{
   if(k!==me.id&&ok.has(k)&&metaFor(k)){
    const p=clean(metaFor(k)),previousPeer=oldPeers[k];p.id=k;
    // Presença mantém identidade e aparência; posição/mapa vêm do broadcast contínuo da exploração.
    if(previousPeer&&previousPeer.map)Object.assign(p,{map:previousPeer.map,x:previousPeer.x,y:previousPeer.y,dx:previousPeer.dx,dy:previousPeer.dy,lastX:previousPeer.lastX,lastY:previousPeer.lastY,face:previousPeer.face,mv:previousPeer.mv});
    peers[k]=p;
   }
  });
  Object.keys(peers).forEach(k=>{const p=peers[k],map=p.exploreMap;if(p.x!==null&&p.y!==null&&map){window.dispatchEvent(new CustomEvent('petlife-explore',{detail:{id:k,name:p.name,pet:p.pet,worn:p.worn,level:p.level,map,x:Math.max(0,Math.min(4000,p.x)),y:Math.max(0,Math.min(3000,p.y)),sentAt:Date.now()}}))}});
  assignSlots();
  previous.forEach(id=>{if(!peers[id])window.dispatchEvent(new CustomEvent("petlife-explore-left",{detail:id}))});
  list();ui();if(data)drawRoom();
 });
 channel.on("presence",{event:"join"},()=>{if(ch===channel&&connected)setTimeout(track,180)});
 channel.on("broadcast",{event:"challenge"},m=>onChallenge(m.payload));
 channel.on("broadcast",{event:"answer"},m=>onAnswer(m.payload));
 channel.on("broadcast",{event:"explore"},m=>{const p=m.payload;if(!p||typeof p!=="object")return;if(p.map==="leave"){window.dispatchEvent(new CustomEvent("petlife-explore-left",{detail:String(p.id||"")}));return}const x=Number(p.x),y=Number(p.y),map=String(p.map||"");if(!Number.isFinite(x)||!Number.isFinite(y)||!(["floresta","ilha","caverna","floresta:secret","ilha:secret","caverna:secret","floresta:secret2","ilha:secret2","caverna:secret2"].includes(map)))return;window.dispatchEvent(new CustomEvent("petlife-explore",{detail:{id:String(p.id||"").slice(0,64),name:String(p.name||"Jogador").slice(0,14),pet:okPet(p.pet)?p.pet:"luna",worn:Array.isArray(p.worn)?p.worn.filter(k=>Object.prototype.hasOwnProperty.call(wearables,k)).slice(0,7):[],level:Math.max(1,Math.min(999,parseInt(p.level)||1)),map,x:Math.max(0,Math.min(4000,x)),y:Math.max(0,Math.min(3000,y)),sentAt:Number(p.sentAt)||Date.now()}}))});
 say("Conectando...");
 channel.subscribe(s=>{
  if(ch!==channel)return;
  if(s==="SUBSCRIBED"){connected=true;reconnectAttempts=0;if(reconnectTimer){clearTimeout(reconnectTimer);reconnectTimer=null}track();setTimeout(track,350);say("Online na sala \""+r+"\". Desafie alguém para um duelo!");ui();window.dispatchEvent(new CustomEvent("petlife-room-joined",{detail:{room:r}}))}
  else if(s==="CHANNEL_ERROR"||s==="TIMED_OUT"||s==="CLOSED"){scheduleReconnect(r)}
 });
 ui();
}
function leave(keep){
 if(reconnectTimer){clearTimeout(reconnectTimer);reconnectTimer=null}reconnectAttempts=0;
 if(ch&&sb){try{sb.removeChannel(ch)}catch(e){}}
 ch=null;connected=false;peers={};slotOf={};curRoom="";exploreMap="";exploreSeed=0;lastExplorePos=null;out=null;incoming=null;busy=false;
 if(!keep)say("Você saiu da sala.");
 list();ui();if(data)drawRoom();
}

// ---------- duelos ----------
function showDuel(a,b,txt){
 $("arena").hidden=false;
 $("fighters").innerHTML="<b>"+esc(a.name)+" ("+esc(pets[a.pet].name)+") · Nível "+a.level+"</b><span> VS </span><b>"+esc(b.name)+" ("+esc(pets[b.pet].name)+") · Nível "+b.level+"</b>";
 $("arenaResult").textContent=txt;$("duelActions").innerHTML="";
}
const earn=(x,c)=>{if(!data)return;gain(x,c);save()};
function run(A,B,seed,iAmA){ // os dois aparelhos simulam a mesma luta (mesma semente) e animam ao vivo
 A=clean(A);B=clean(B);const o=sim(A,B,rng(seed),!iAmA),opp=iAmA?B:A,m=iAmA?A:B;
 showDuel(m,opp,"Duelo em andamento...");
 anim(m,opp,o,()=>{busy=false;$("arenaResult").textContent=o.win?"Você venceu "+opp.name+"! +40 XP e +10 moedas":opp.name+" venceu desta vez. +12 XP e +2 moedas pela experiência.";earn(o.win?40:12,o.win?10:2)});
}
function challenge(id){
 const p=peers[id];
 if(!ch||!connected||!p||!data)return;
 if(busy){say("Você já está em um duelo. Aguarde.");return}
 busy=true;
 const m=mine(),seed=Math.floor(Math.random()*2147483647),mark={to:id,seed:seed,opp:p,me:m};
 out=mark;send("challenge",{from:me.id,to:id,seed:seed,p:m});
 $("modal").hidden=true;$("roomModal").hidden=true;showDuel(m,p,"Aguardando "+p.name+" aceitar o duelo...");
 setTimeout(()=>{if(out===mark){out=null;busy=false;$("arenaResult").textContent=p.name+" não respondeu. Tente de novo!"}},20000);
}
function onChallenge(pl){
 if(!pl||pl.to!==me.id||!data||!connected)return;
 const a=clean(pl.p);a.id=String(pl.from||"").slice(0,64);
 if(busy){send("answer",{from:me.id,to:a.id,ok:false});return}
 busy=true;
 const mark={from:a.id,seed:parseInt(pl.seed)||1,opp:a};incoming=mark;
 showDuel(mine(),a,a.name+" te desafiou para um duelo!");
 const d=$("duelActions"),y=document.createElement("button"),n=document.createElement("button");
 y.textContent="Aceitar";n.textContent="Recusar";
 y.onclick=()=>{if(incoming!==mark)return;incoming=null;const mm=mine();send("answer",{from:me.id,to:mark.from,ok:true,p:mm});run(mark.opp,mm,mark.seed,false)};
 n.onclick=()=>{if(incoming!==mark)return;incoming=null;busy=false;send("answer",{from:me.id,to:mark.from,ok:false});d.innerHTML="";$("arena").hidden=true};
 d.append(y,n);
 setTimeout(()=>{if(incoming===mark){incoming=null;busy=false;d.innerHTML="";$("arenaResult").textContent="O desafio expirou."}},25000);
}
function onAnswer(pl){
 if(!pl||pl.to!==me.id||!out||pl.from!==out.to)return;
 const o=out;out=null;
 if(!pl.ok){busy=false;$("arenaResult").textContent=o.opp.name+" não pode duelar agora.";return}
 const b=clean(pl.p);b.id=o.to;
 run(clean(o.me),b,o.seed,true);
}

// ---------- pets dos outros jogadores aparecem no seu quarto ----------
const SL=[[135,262,.62],[505,262,.62],[62,238,.5],[578,238,.5],[190,214,.44],[450,214,.44],[100,200,.4]];
window.__plDrawPeersBehind=function(ctx){
 if(!data)return;const now=performance.now();
 Object.keys(peers).filter(id=>SL[slotOf[id]]).sort((a,b)=>SL[slotOf[a]][1]-SL[slotOf[b]][1]).forEach(id=>{
  const p=peers[id],sl=SL[slotOf[id]],s=sl[2],x=sl[0],y=sl[1]+Math.sin(now/430+slotOf[id]*1.7)*1.2,t=p.name;
  drawPet(ctx,p.pet,x,y,s,p.worn);
  ctx.font="bold 10px Arial";ctx.textAlign="center";const w=ctx.measureText(t).width,ly=y-(p.pet==="rabbit"?128:104)*s-6;
  pixel(ctx,x-w/2-4,ly-11,w+8,15,"#45352fcc");ctx.fillStyle="#fff";ctx.fillText(t,x,ly);ctx.textAlign="left";
 });
};
const _save=save;save=function(){_save();track()};

// ---------- botões ----------
$("nick").value=saved.name||"";$("room").value=saved.room||"";
$("connect").onclick=()=>ch?leave():join();
$("account").addEventListener("click",()=>{if(!data&&!ch)say("Escolha seu pet primeiro, depois entre online.");list();ui()});
$("openRoom").addEventListener("click",()=>{$("roomModal").hidden=false;if(!data&&!ch)say("Escolha seu pet primeiro, depois entre online.");list();ui()});
$("goRoom").addEventListener("click",()=>{$("modal").hidden=true;$("openRoom").click()});
$("roomClose").addEventListener("click",()=>{$("roomModal").hidden=true});$("roomOk").addEventListener("click",()=>{$("roomModal").hidden=true});
$("roomModal").addEventListener("click",e=>{if(e.target===$("roomModal"))$("roomModal").hidden=true});
$("roomCopy").addEventListener("click",()=>{const r=curRoom||$("room").value.trim(),t=location.href.split("#")[0]+"\nCódigo da sala: "+r;if(!r){say("Digite o código da sala primeiro.");return}(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>say("Convite copiado! Mande para a família."),()=>say("Não consegui copiar. Mande o código: "+r))});
$("findMatch").onclick=()=>{
 if(!ch||!connected){$("openRoom").click();return}
 const ids=Object.keys(peers);
 if(!ids.length){notice("Ninguém mais está online na sala agora. Chame a família!");return}
 challenge(ids[Math.floor(Math.random()*ids.length)]);
};
$("share").onclick=async()=>{
 const url=location.href;
 if(location.protocol==="file:"){
  notice("Publique o jogo primeiro para compartilhar um link que outras pessoas possam abrir.");
  return;
 }
 if(navigator.share){
  try{
   await navigator.share({title:"Pet Life",text:"Venha jogar Pet Life comigo! Entre na mesma sala para jogarmos juntos.",url});
   return;
  }catch(e){
   if(e&&e.name==="AbortError")return;
  }
 }
 try{
  if(navigator.clipboard&&window.isSecureContext){
   await navigator.clipboard.writeText(url);
   notice("Link copiado! Agora você pode enviar pelo WhatsApp ou outro aplicativo.");
   return;
  }
  const field=document.createElement("textarea");
  field.value=url;field.setAttribute("readonly","");
  field.style.position="fixed";field.style.opacity="0";
  document.body.appendChild(field);field.select();
  const copied=document.execCommand("copy");field.remove();
  if(copied){notice("Link copiado! Agora você pode enviar pelo WhatsApp ou outro aplicativo.");return;}
 }catch(e){}
 window.prompt("Copie o link do Pet Life para compartilhar:",url);
};
window.__plOnline={_peers:p=>{peers=p;assignSlots();list();ui();if(data)drawRoom()},connected:()=>!!connected&&!!ch,id:()=>me.id,joinRoomCode(code){if(ch)leave(true);$("room").value=String(code||"");join(code)},exploreSeed(map){const key=String(curRoom||"sala")+":"+String(map||"");let h=2166136261;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);return(h>>>0)||1},setExploreWorld(map,seed){exploreMap=String(map||"").slice(0,16);exploreSeed=Math.max(0,Number(seed)||0);if(!map)lastExplorePos=null;track()},sendExplore(pos){if(!connected||!ch||!data)return;let mapChanged=false;if(pos&&pos.map!=='leave'){const next={map:String(pos.map||exploreMap).slice(0,16),x:Number(pos.x)||0,y:Number(pos.y)||0};mapChanged=!lastExplorePos||lastExplorePos.map!==next.map;lastExplorePos=next}else if(pos&&pos.map==='leave'){mapChanged=!!lastExplorePos;lastExplorePos=null}if(mapChanged)track();send("explore",{...pos,id:me.id,name:($("nick").value.trim().slice(0,14))||"Jogador",pet:data.pet,level:data.level,worn:data.worn||[],sentAt:Date.now()})}};
setInterval(()=>{if(connected&&ch)track()},4000);
window.addEventListener("online",()=>{if(curRoom&&!connected)scheduleReconnect(curRoom);else track()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(curRoom&&!connected)scheduleReconnect(curRoom);else track()}});
window.__plDuel={clean,mine,run,showDuel};
})();
