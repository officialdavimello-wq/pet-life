(()=>{
 'use strict';
 const $=id=>document.getElementById(id),bridge=()=>window.__plProgressBridge;
 const defs=[];
 const add=(id,title,desc,category,event,goal=1,icon='🏅',secret=false)=>defs.push({id,title,desc,category,event,goal,icon,secret});
 const milestones=[
  ['care_feed','Banquetes servidos','Alimente seu pet', 'cuidados','🍎',[1,5,10,25,50,100,250]],
  ['care_water','Hidratação em dia','Ofereça água ao seu pet','cuidados','💧',[1,5,10,25,50,100,250]],
  ['care_play','Hora da diversão','Brinque com seu pet','cuidados','🎾',[1,5,10,25,50,100,250]],
  ['care_bath','Pet limpinho','Dê banho no seu pet','cuidados','🫧',[1,5,10,25,50,100]],
  ['care_cuddle','Carinho sem fim','Dê carinho ao seu pet','cuidados','💚',[1,5,10,25,50,100,250]],
  ['care_sleep','Boa noite, pet','Coloque seu pet para dormir','cuidados','🌙',[1,5,10,25,50,100]],
  ['care_total','Rotina de cuidados','Complete ações de cuidado','cuidados','🐾',[10,50,100,250,500,1000]],
  ['level_reached','Subindo de nível','Alcance níveis de evolução','progresso','⭐',[5,10,20,30,50,75,100]],
  ['xp_earned','Experiência acumulada','Ganhe experiência ao jogar','progresso','✨',[100,500,1000,2500,5000,10000,25000]],
  ['coins_earned','Pequena fortuna','Ganhe moedas ao longo da jornada','progresso','🪙',[100,500,1000,2500,5000,10000,25000]],
  ['coins_spent','Comprador dedicado','Gaste moedas na loja','progresso','🛍️',[50,250,500,1000,2500,5000]],
  ['item_acquired','Colecionador','Adquira itens diferentes','colecao','🎒',[1,5,10,20,30,40,50]],
  ['shop_purchase','Cliente da loja','Compre itens na loja','colecao','🛒',[1,5,10,20,30,50]],
  ['explore_chest','Caçador de baús','Abra baús durante as expedições','exploracao','🧰',[1,5,10,25,50,100,200]],
  ['explore_secret_chest','Câmara secreta','Abra baús em passagens secretas','exploracao','🗝️',[1,3,5,10,20,40]],
  ['explore_discovery','Cartógrafo','Descubra lugares escondidos','exploracao','🧭',[1,3,6,12,20,30]],
  ['explore_relic','Relíquias do mundo','Encontre relíquias de exploração','exploracao','💎',[1,3,5,10,15,20,24]],
  ['minigame_win','Mestre dos minijogos','Conclua minijogos com recompensa','social','🎮',[1,5,10,25,50,100]],
  ['mission_claimed','Missões cumpridas','Resgate missões concluídas','social','📜',[1,5,10,25,50,100,250]],
  ['weekly_event','Presença nos eventos','Participe dos eventos semanais','social','🎉',[1,3,5,10,20,40]],
  ['battle_win','Campeão da arena','Vença batalhas de treino','social','🏆',[1,5,10,25,50,100]],
  ['friend_added','Rede de amizade','Adicione amigos ao Pet Life','social','🤝',[1,3,5,10,20]],
  ['gift_sent','Amigo generoso','Envie presentes para seus amigos','social','🎁',[1,5,10,25,50]],
  ['gift_claimed','Presente recebido','Resgate presentes enviados por amigos','social','🎀',[1,5,10,25,50]]
 ];
 const names=['Primeiro passo','Aprendiz','Praticante','Veterano','Especialista','Mestre','Lenda'];
 milestones.forEach(([event,base,verb,category,icon,goals])=>goals.forEach((goal,i)=>add(event+'_'+goal, i===0?base:names[i]+' de '+base.toLowerCase(),verb+' '+goal+' '+(event.startsWith('level')?'níveis':event.includes('coins')?'moedas':event.includes('xp')?'XP':event.includes('item')?'itens':event.includes('chest')?'baús':event.includes('discovery')?'lugares':event.includes('relic')?'relíquias':event.includes('purchase')?'compras':event.includes('mission')?'missões':event.includes('minigame')?'minijogos':event.includes('event')?'eventos':'vezes')+'.',category,event,goal,icon)));
 add('pet_started','Uma nova amizade','Escolha seu primeiro companheiro.','progresso','pet_started',1,'🐣');
 add('first_feed','Barriguinha feliz','Alimente seu pet pela primeira vez.','cuidados','care_feed',1,'🍎');
 add('first_water','Primeiro gole','Ofereça água pela primeira vez.','cuidados','care_water',1,'💧');
 add('first_play','Vamos brincar!','Brinque pela primeira vez.','cuidados','care_play',1,'🎾');
 add('first_bath','Banho inaugural','Dê o primeiro banho.','cuidados','care_bath',1,'🫧');
 add('first_cuddle','Amizade verdadeira','Dê o primeiro carinho.','cuidados','care_cuddle',1,'💚');
 add('first_sleep','Soninho tranquilo','Ajude seu pet a dormir pela primeira vez.','cuidados','care_sleep',1,'🌙');
 add('first_daily','Presente surpresa','Resgate sua primeira recompensa de 15 horas.','progresso','daily_reward',1,'🎁');
 add('first_mission','Dever cumprido','Resgate sua primeira missão.','social','mission_claimed',1,'📜');
 add('first_purchase','Primeira compra','Compre seu primeiro item na loja.','colecao','shop_purchase',1,'🛍️');
 add('first_minigame','Diversão garantida','Conclua seu primeiro minijogo premiado.','social','minigame_win',1,'🎮');
 add('first_explore','Pé na estrada','Abra seu primeiro baú de exploração.','exploracao','explore_chest',1,'🧭');
 add('first_secret','Além do caminho','Encontre um baú em uma passagem secreta.','exploracao','explore_secret_chest',1,'🗝️');
 add('first_discovery','Olhos atentos','Descubra um lugar escondido.','exploracao','explore_discovery',1,'🔎');
 add('first_relic','Relíquia encontrada','Encontre uma relíquia secreta.','exploracao','explore_relic',1,'💎');
 add('legendary_relic','Lenda das expedições','Encontre um item lendário ultra raro.','exploracao','explore_legendary',1,'🌌',true);
 add('all_maps','Três horizontes','Abra baús nas três regiões de exploração.','exploracao','all_maps',1,'🗺️');
 add('collector_rare','Acervo extraordinário','Reúna 24 relíquias diferentes.','colecao','explore_relic',24,'🏛️');
 add('rich_hoarder','Cofre cheio','Tenha 1.000 moedas ao mesmo tempo.','progresso','wallet_1000',1,'💰');
 add('rich_royal','Fortuna real','Tenha 10.000 moedas ao mesmo tempo.','progresso','wallet_10000',1,'👑');
 add('night_owl','Explorador persistente','Entre em expedições em dias diferentes.','exploracao','explore_days',5,'🌙');
 add('secret_???','O que existe ali?','???','exploracao','ultra_secret',1,'❔',true);
 add('care_perfect','Cuidado completo','Mantenha fome, água, felicidade e energia acima de 90%.','cuidados','care_perfect',1,'🌈');
 add('level_legend','Pet lendário','Alcance o nível 100.','progresso','level_reached',100,'🏆');
 add('explore_legend','Além do mapa','Abra 200 baús em suas expedições.','exploracao','explore_chest',200,'🧭');
 add('item_hoarder','Museu particular','Colecione 50 itens diferentes.','colecao','item_acquired',50,'🏛️');
 add('event_regular','Figura carimbada','Participe de 40 eventos semanais.','social','weekly_event',40,'🎊');
 const state=()=>{const d=bridge()?.getData();if(!d)return null;d.achievementData=d.achievementData&&typeof d.achievementData==='object'?d.achievementData:{stats:{},unlocked:{}};d.achievementData.stats=d.achievementData.stats||{};d.achievementData.unlocked=d.achievementData.unlocked||{};return d.achievementData};
 const persist=()=>bridge()?.persist?.();
 function value(d,event){return Number(d.stats[event])||0}
 function unlockedCount(d){return Object.keys(d.unlocked).length}
 function check(){const d=state();if(!d)return;let changed=false;for(const a of defs){if(d.unlocked[a.id])continue;let ok=false;if(a.event==='wallet_1000')ok=(bridge().getData().coins||0)>=1000;else if(a.event==='wallet_10000')ok=(bridge().getData().coins||0)>=10000;else if(a.event==='pet_types')ok=(d.stats.pet_types||0)>=6;else if(a.event==='all_maps')ok=(d.stats.exploreMaps||[]).length>=3;else if(a.event==='care_perfect')ok=(d.stats.care_perfect||0)>=1;else if(a.event==='ultra_secret')ok=(d.stats.ultra_secret||0)>=1;else if(a.event==='explore_days')ok=(d.stats.exploreDays||[]).length>=5;else ok=value(d,a.event)>=a.goal;if(ok){d.unlocked[a.id]={at:new Date().toISOString()};changed=true;announce(a)}}if(changed){persist();render()}}
 function announce(a){const n=document.getElementById('notice');if(n)n.textContent='🏅 Conquista desbloqueada: '+a.title+'!';let stack=document.getElementById('achievementToastStack');if(!stack){stack=document.createElement('div');stack.id='achievementToastStack';stack.className='achievement-toast-stack';document.body.append(stack)}const toast=document.createElement('div');toast.className='achievement-toast';toast.textContent='🏅 Conquista desbloqueada · '+a.title;stack.append(toast);setTimeout(()=>toast.remove(),4500);const modal=$('achievementsModal');if(modal&&!modal.hidden)render()}
 function record(type,detail={}){const d=state();if(!d)return;if(type==='item_acquired'){const list=d.stats.itemList=d.stats.itemList||[];if(detail.id&&!list.includes(detail.id))list.push(detail.id);d.stats.item_acquired=list.length}else d.stats[type]=(Number(d.stats[type])||0)+(type==='xp_earned'||type==='coins_earned'||type==='coins_spent'?Math.max(0,Number(detail.amount)||0):1);if(type==='pet_started'){d.stats.pet_types=d.stats.pet_types||0;const pets=d.stats.petList=d.stats.petList||[];if(detail.pet&&!pets.includes(detail.pet)){pets.push(detail.pet);d.stats.pet_types=pets.length}}
  if(type==='explore_chest'||type==='explore_secret_chest'||type==='explore_discovery'||type==='explore_relic')d.stats.explore_days=d.stats.explore_days||0;
  if(type==='explore_legendary'){d.stats.ultra_secret=(d.stats.ultra_secret||0)+1;}
  if(type.startsWith('care_')||type==='care_perfect_check'){const raw=bridge().getData();if(['hunger','thirst','happy','energy'].every(k=>(Number(raw[k])||0)>=90))d.stats.care_perfect=1}
  if(type==='explore_enter'){const maps=d.stats.exploreMaps=d.stats.exploreMaps||[];if(detail.map&&!maps.includes(detail.map))maps.push(detail.map);const days=d.stats.exploreDays=d.stats.exploreDays||[];const day=new Date().toISOString().slice(0,10);if(!days.includes(day))days.push(day)}
  check();persist();
 }
 function progressOf(a,d){if(d.unlocked[a.id])return a.goal;if(a.event==='all_maps')return Math.min(a.goal,(d.stats.exploreMaps||[]).length);if(a.event==='explore_days')return Math.min(a.goal,(d.stats.exploreDays||[]).length);if(a.event==='wallet_1000'||a.event==='wallet_10000')return Math.min(a.goal,Number(bridge().getData().coins)||0);if(a.event==='care_perfect')return Number(d.stats.care_perfect)||0;return Math.min(a.goal,value(d,a.event))}
 let filter='todas';
 function render(){const d=state(),list=$('achievementList');if(!d||!list)return;const count=unlockedCount(d);$('achievementSummary').textContent=count+' de '+defs.length+' conquistas desbloqueadas · '+Math.round(count/defs.length*100)+'% concluído';const rows=defs.filter(a=>filter==='todas'||a.category===filter);list.innerHTML=rows.map(a=>{const got=!!d.unlocked[a.id],secret=a.secret&&!got,pr=progressOf(a,d),pct=Math.round(pr/a.goal*100);return `<article class="achievement-card ${got?'is-unlocked':'is-locked'}"><div class="achievement-icon">${secret?'?':got?a.icon:'🔒'}</div><div class="achievement-body"><b>${secret?'Conquista secreta':a.title}</b><p>${secret?'Uma descoberta extremamente rara espera por você.':a.desc}</p><div class="achievement-progress"><i style="width:${pct}%"></i></div><small>${got?'Desbloqueada em '+new Date(d.unlocked[a.id].at).toLocaleDateString('pt-BR'):(secret?'Ainda não descoberta':pr+' / '+a.goal)}</small></div></article>`}).join('')||'<p>Nenhuma conquista nesta categoria.</p>'}
 function init(){$('openAchievements').addEventListener('click',()=>{$('achievementsModal').hidden=false;render()});$('achievementsClose').addEventListener('click',()=>$('achievementsModal').hidden=true);$('achievementsModal').addEventListener('click',e=>{if(e.target===$('achievementsModal'))$('achievementsModal').hidden=true});$('achievementFilters').addEventListener('click',e=>{const b=e.target.closest('[data-ach-filter]');if(!b)return;filter=b.dataset.achFilter;$('achievementFilters').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));render()});const d=state();if(!d)return;const raw=bridge().getData();d.stats.level_reached=Math.max(Number(d.stats.level_reached)||0,Number(raw.level)||1);const owned=[...(raw.own||[]),...(raw.accessories||[]),...(raw.toys||[]),...(raw.houses||[]),...(raw.decorations||[]),...Object.keys(raw.inv||{}).filter(k=>(Number(raw.inv[k])||0)>0)];d.stats.itemList=[...new Set([...(d.stats.itemList||[]),...owned])];d.stats.item_acquired=Math.max(Number(d.stats.item_acquired)||0,d.stats.itemList.length);d.stats.exploreMaps=[...new Set([...(d.stats.exploreMaps||[]),...(raw.exploreClaims||[]).map(x=>String(x).split(':')[0])])];d.stats.explore_chest=Math.max(Number(d.stats.explore_chest)||0,(raw.exploreClaims||[]).filter(x=>/:b\d+$/.test(x)).length);d.stats.explore_secret_chest=Math.max(Number(d.stats.explore_secret_chest)||0,(raw.exploreClaims||[]).filter(x=>/:s\d+$/.test(x)).length);d.stats.explore_discovery=Math.max(Number(d.stats.explore_discovery)||0,(raw.exploreClaims||[]).filter(x=>/:d\d+$/.test(x)).length);d.stats.explore_relic=Math.max(Number(d.stats.explore_relic)||0,(raw.accessories||[]).filter(x=>!['coroa','asas','coleira'].includes(x)).length);if((raw.accessories||[]).some(x=>['unicornio','coroaflores','aureola','medalhao','asasdragao','lanterna'].includes(x)))d.stats.ultra_secret=1;persist();check()}
 window.__plAchievementEngine={record,render,definitions:defs};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
