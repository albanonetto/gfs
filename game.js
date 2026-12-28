(() => {
  'use strict';
  const app = document.querySelector('#app');
  const live = document.querySelector('#live');
  const key = 'stella-capi-progress-v1';
  const cfgKey = 'stella-capi-settings-v1';
  const read = (k,f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
  const save = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {} };
  let progress = read(key,{}), settings = {...{sound:true,voice:true},...read(cfgKey,{})};
  let state = {screen:'home'}, audioCtx, feedbackTimer, transitionTimer, drag;
  const audio=window.STELLA_AUDIO, motion=window.STELLA_MOTION, friends=window.STELLA_FRIENDS, scenes=window.STELLA_SCENES;
  audio?.configure(settings);
  const cue=(kind,options)=>{if(!settings.sound)return false;try{return audio?.play(kind,options)===true;}catch{return false;}};
  const unlockAudio=()=>{try{audio?.unlock();}catch{}};
  const shuffle = arr => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
  const wKey = (w,g) => w.games[g]?.progressId || `${w.id}-${g}`;
  const stars = () => WORLDS.reduce((n,w)=>n+w.games.filter((_,i)=>progress[wKey(w,i)]).length,0);
  const asset = (w,n=1) => `assets/world-${w.id}-${n}.png`;
  const theme = w => `--world:${w.color};--soft:${w.bg};--scene-url:url('${asset(w,w.id===8?1:2)}')`;
  const esc = str => String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const extensions=[window.STELLA_V3,window.STELLA_MVP_A,window.STELLA_MVP_FIND,window.STELLA_MVP_CLEAN,window.STELLA_MVP_B].filter(Boolean);
  const v3ctx=()=>({state,app,token,tile,esc,step,render:renderPlay,feedback,wrong,say,playSignal,cue,shuffle,scene:(kind,button,detail={})=>scenes?.signal(app,state,kind,button,detail)});
  function announce(msg){live.textContent=''; requestAnimationFrame(()=>{live.textContent=msg;});}
  function say(text, force=false){
    if ((!settings.voice && !force) || !text) return;
    try {
      if(audio?.speak){audio.speak(text,settings,force);return;}
      if(window.StellaNative?.speak){if(!window.StellaNative.isReady||window.StellaNative.isReady())window.StellaNative.speak(text);return;}
      if(!window.speechSynthesis || !window.SpeechSynthesisUtterance)return;
      speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='pt-BR';u.rate=.86;u.pitch=1.13;
      const pt=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==='pt-br' && v.localService) || speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('pt'));
      if(pt)u.voice=pt;speechSynthesis.speak(u);
    } catch {}
  }
  function stopVoice(){try{if(audio?.stopVoice){audio.stopVoice();return;}window.StellaNative?.stopSpeaking?.();window.speechSynthesis?.cancel();}catch{}}
  function sfx(kind='good'){
    if(!settings.sound||cue(kind))return;
    try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;audioCtx??=new Ctx();audioCtx.resume();
      const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;o.type='sine';o.frequency.setValueAtTime(kind==='good'?610:280,t);o.frequency.exponentialRampToValueAtTime(kind==='good'?950:370,t+.11);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.10,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.19);
    }catch{}
  }
  function playSignal(kind){
    if(!settings.sound)return false;
    if(cue(kind))return true;
    try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return false;audioCtx??=new Ctx();audioCtx.resume();const t=audioCtx.currentTime;
      // Short original, isolated listening cues. No songs or recorded third-party audio.
      const note=(freq,duration,delay=0,type='sine',volume=.065,endFreq=freq)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),start=t+delay;o.type=type;o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(endFreq,start+duration);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+.015);g.gain.exponentialRampToValueAtTime(.0001,start+duration);o.connect(g);g.connect(audioCtx.destination);o.start(start);o.stop(start+duration+.015);};
      const noise=(duration,cutoff,volume,delay=0)=>{const n=Math.ceil(audioCtx.sampleRate*duration),buf=audioCtx.createBuffer(1,n,audioCtx.sampleRate),arr=buf.getChannelData(0);for(let i=0;i<n;i++)arr[i]=(Math.random()*2-1)*(Math.sin(Math.PI*(i+1)/(n+1))**.7);const src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=cutoff;g.gain.value=volume;src.connect(f);f.connect(g);g.connect(audioCtx.destination);src.start(t+delay);};
      switch(kind){case 'rain':noise(.55,4200,.07);break;case 'waves':noise(.8,650,.09);break;case 'wind':noise(.65,1350,.08);break;case 'shaker':noise(.15,5500,.095);noise(.13,4700,.075,.22);break;case 'drum':note(155,.24,0,'sine',.13,48);noise(.1,1300,.04);break;case 'bird':note(1250,.15,0,'sine',.055,2100);note(1480,.14,.21,'sine',.045,2300);break;case 'bell':note(880,.65);note(1320,.38,0,'sine',.025);break;case 'piano':note(392,.4,0,'triangle');note(784,.2,0,'sine',.025);break;case 'flute':note(523,.55,0,'sine',.07,530);break;case 'xylophone':note(659,.22,0,'sine',.08);note(1318,.11,0,'sine',.035);break;default:note(523,.24);}
      return true;
    }catch{return false;}
  }
  function cancelTimers(){STELLA_GUIDE.stop();scenes?.reset();motion?.reset();friends?.reset?.();clearTimeout(feedbackTimer);clearTimeout(transitionTimer);stopVoice();cleanDrag();extensions.forEach(x=>x.cancelGesture?.());document.querySelectorAll('.spark-burst,.confetti-rain').forEach(e=>e.remove());}
  function controls(){return `<div class="controls"><button class="pill album-button" data-action="album" aria-label="Abrir álbum: ${stars()} brincadeiras concluídas">⭐ ${stars()}</button><button class="icon-btn" data-action="settings" aria-label="Configurações">⚙</button></div>`;}
  function header(back=false){return `<header class="topbar"><div class="brand">${back?'<button class="icon-btn" data-action="back" aria-label="Voltar">←</button>':'<span class="brand-star" aria-hidden="true">⭐</span>'}<span>Stella &amp; Capi</span></div>${controls()}</header>`;}
  function home(){
    app.innerHTML=`<main class="page meadow-home">
      ${STELLA_LANDSCAPE.draw(1)}
      <header class="topbar">${controls()}</header>
      <section class="welcome">
        <div><h1>Stella <span>&amp; Capi</span></h1>
          <button class="primary" data-action="start"><span aria-hidden="true">▶</span> Brincar</button></div>
        <img src="assets/mascot.png" alt="Stella e Capi" draggable="false">
      </section>
      <nav class="portals" aria-label="Escolha sua aventura">
        ${WORLDS.map(w=>`<button class="portal" data-world="${w.id}" style="${theme(w)}" aria-label="${esc(w.title)}. ${w.games.filter((_,i)=>progress[wKey(w,i)]).length} de ${w.games.length} estrelas">
          <img src="${asset(w)}" alt="" draggable="false">
          <span>${esc(w.title)}</span></button>`).join('')}
      </nav>
    </main>`;
  }
  function gamePreview(w,g){
    if(g.mode==='puzzle')return `<img src="${asset(w,g.page||2)}" alt="" class="preview-scene">`;
    const v=g.target||g.token||g.items?.[0]||g.rounds?.[0]?.opts?.[0];
    return v&&typeof v==='object'?token(v):GAME_ICONS[g.mode];
  }
  const catalogGroups=[
    {id:'find',icon:'🔎',title:'Encontrar',modes:['collect','match','shadow','odd','memory','hidden']},
    {id:'think',icon:'🧩',title:'Montar e aprender',modes:['puzzle','assemble','pattern','order','count','choice','sort']},
    {id:'adventure',icon:'🚗',title:'Aventuras',modes:['trail','navigate','trace','journey','obstacle','story']},
    {id:'create',icon:'🎨',title:'Criar e cuidar',modes:['decorate','paint','dig','grow','wash','care','cook','dress','toggle']},
    {id:'sound',icon:'🎈',title:'Sons e gestos',modes:['sound','instruments','write','bubble']}
  ];
  const modeLabels={match:'Associação',memory:'Memória',puzzle:'Completar figura',decorate:'Decoração',paint:'Pintura',collect:'Seleção',count:'Contagem',trail:'Trilha',dig:'Descoberta',choice:'Escolha',pattern:'Sequências',toggle:'Transformação',order:'Ordenação',grow:'Cultivo',bubble:'Bolhas',sort:'Separação',navigate:'Navegação',trace:'Traçado',shadow:'Sombras',journey:'Viagem',odd:'Diferenças',hidden:'Esconde-esconde',assemble:'Montagem',wash:'Limpeza',care:'Cuidados',cook:'Receitas',dress:'Acessórios',sound:'Sons',instruments:'Instrumentos',write:'Pré-escrita',obstacle:'Desvios',story:'História'};
  const worldFilters={};
  function world(){const w=state.world,selected=worldFilters[w.id]||'all';
    const rows=w.games.map((g,i)=>({g,i}));
    const cards=rows=>rows.map(({g,i})=>`<button class="game-card catalog-card" data-game="${i}"><span class="game-emblem" aria-hidden="true">${gamePreview(w,g)}</span><span class="catalog-card-name">${esc(g.title)}<small>${esc(modeLabels[g.mode]||g.mode)}</small></span><span class="done">${progress[wKey(w,i)]?'⭐ Concluído':'▶ Brincar'}</span></button>`).join('');
    const groups=catalogGroups.map(group=>({...group,rows:rows.filter(({g})=>group.modes.includes(g.mode)).sort((a,b)=>group.modes.indexOf(a.g.mode)-group.modes.indexOf(b.g.mode)||(a.g.variant||1)-(b.g.variant||1))})).filter(group=>group.rows.length);
    app.innerHTML=`<main class="page catalog-page" style="${theme(w)}">${header(true)}<section class="world-head"><div class="text"><h1>${w.icon} ${esc(w.title)}</h1><p>${esc(w.description)}</p><button class="primary enter-world" data-action="enter-world">▶ Brincar</button></div><div class="picture"><img src="${asset(w,(w.id===3||w.id===8)?1:2)}" alt="Ilustração desta aventura"></div></section><div class="catalog-heading"><h2 class="section-title">Vamos jogar?</h2><span>${w.games.length} brincadeiras</span></div><nav class="catalog-filters" aria-label="Tipos de jogos"><button data-catalog-filter="all" class="${selected==='all'?'current':''}" aria-pressed="${selected==='all'}"><span>⭐</span> Todas</button>${groups.map(g=>`<button data-catalog-filter="${g.id}" class="${selected===g.id?'current':''}" aria-pressed="${selected===g.id}"><span>${g.icon}</span> ${esc(g.title)}</button>`).join('')}</nav><div class="catalog-sections">${groups.filter(g=>selected==='all'||selected===g.id).map(group=>`<section class="catalog-section"><h3><span>${group.icon}</span> ${esc(group.title)}</h3><div class="games-grid">${cards(group.rows)}</div></section>`).join('')}</div></main>`;
  }
  function album(){cancelTimers();state={screen:'album'};const total=WORLDS.reduce((n,w)=>n+w.games.length,0);
    app.innerHTML=`<main class="page album-page">${header(true)}<section class="album-hero"><img src="assets/mascot.png" alt="Stella e Capi"><div><h1>Meu álbum de estrelas</h1><p>${stars()} de ${total} brincadeiras concluídas. Cada aventura é uma nova estrela!</p><div class="album-meter" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${stars()}"><span style="width:${stars()/total*100}%"></span></div></div></section><div class="album-grid">${WORLDS.map(w=>{const n=w.games.filter((_,i)=>progress[wKey(w,i)]).length;return `<button class="album-card" data-world="${w.id}" style="${theme(w)}"><img src="${asset(w)}" alt=""><div><h2>${esc(w.title)}</h2><div class="album-stars" aria-label="${n} de ${w.games.length}">${w.games.map((_,i)=>`<span class="${progress[wKey(w,i)]?'earned':''}">★</span>`).join('')}</div><span class="album-state">${n===w.games.length?'Mundo completo!':`${n}/${w.games.length} estrelas`}</span></div></button>`;}).join('')}</div></main>`;window.scrollTo(0,0);say('Meu álbum de estrelas!');}
  function goHome(){cancelTimers();state={screen:'home'};home();window.scrollTo(0,0);}
  function goWorld(id){cancelTimers();const w=WORLDS.find(x=>x.id===Number(id));if(!w)return;state={screen:'world',world:w};world();window.scrollTo(0,0);say(w.title);}
  function back(){if(app.querySelector('.dialog-overlay')){closeSettings();return true;}if(state.screen==='home')return false;if(state.screen==='world'||state.screen==='album'){goHome();return true;}goWorld(state.world.id);return true;}
  window.stellaBack=back;
  function startGame(index){
    cancelTimers(); const w=state.world,g=w.games[index];if(!g)return;
    state={screen:'play',world:w,game:g,index,done:0,round:0,selected:null,busy:false,feedback:'',total:4,misses:0};
    extensions.forEach(x=>x.init?.(state,shuffle));
    switch(g.mode){
      case 'match':state.total=g.items.length;state.left=shuffle(g.items.map((v,i)=>({v,i})));state.right=shuffle(g.items.map((v,i)=>({v,i})));state.matched=[];break;
      case 'memory':{const items=shuffle(g.items).slice(0,g.pairs||3);state.total=items.length;state.cards=shuffle(items.flatMap((v,i)=>[{v,pair:i},{v,pair:i}])).map((v,id)=>({...v,id}));state.flips=[];state.matched=[];break;}
      case 'collect':state.total=g.count;state.cards=shuffle([...Array(g.count)].map(()=>({v:g.target,target:true})).concat(Array.from({length:g.distractors??4},(_,i)=>({v:g.others[i%g.others.length],target:false})))).map((v,id)=>({...v,id}));state.matched=[];break;
      case 'choice':state.total=g.rounds.length;break;
      case 'count':state.values=shuffle(g.values||[1,2,3,4]);state.total=state.values.length;break;
      case 'puzzle':state.missing=shuffle(g.missing||[0,1,2,3]);state.total=state.missing.length;break;
      case 'decorate':state.total=g.items.length;state.decorated=[];state.options=shuffle(g.items.map((_,i)=>i));break;
      case 'trail':state.total=g.count;break;
      case 'bubble':state.total=g.count;state.matched=[];state.cards=Array.from({length:g.count},(_,id)=>({id,v:g.items[id%g.items.length]}));break;
      case 'toggle':state.total=g.rounds.length;state.preview=g.items[g.startIndex??1].label;break;
    }
    prepareRound();renderPlay();window.scrollTo(0,0);say(prompt());
  }
  function prepareRound(){const g=state.game;if(g.mode==='pattern'){
    const [a,b]=shuffle(g.items);const base=g.sequence?.map(i=>g.items[i])||[a,b];const len=g.lengths?.[state.round]??4+state.round%2;const row=Array.from({length:len+1},(_,i)=>base[i%base.length]);const answer=row[len];state.pattern={shown:row.slice(0,len),answer,opts:shuffle([answer,...shuffle(g.items.filter(x=>x.label!==answer.label)).slice(0,2)])};
  }else if(g.mode==='count'){const num=state.values[state.round];state.countTouched=[];state.options=shuffle([num,...shuffle([1,2,3,4,5,6].filter(x=>x!==num)).slice(0,2)]);}else if(g.mode==='choice'){state.choiceOrder=shuffle(g.rounds[state.round].opts.map((_,i)=>i));}else if(g.mode==='puzzle'){state.puzzleOrder=shuffle([0,1,2,3]);}}
  function prompt(){if(state.world.id===1&&state.index===0)return 'Leve cada bolinho ao prato da mesma cor!';for(const x of extensions){const p=x.prompt?.(state);if(p)return p;}if(state.game.mode==='choice')return state.game.rounds[state.round].prompt;if(state.game.mode==='toggle')return state.game.prompts?.[state.round]|| (state.game.rounds[state.round]==='dia'?'Vamos fazer o dia chegar!':state.game.rounds[state.round]==='noite'?'Vamos fazer a noite chegar!':`Toque em ${state.game.rounds[state.round]}!`);return state.game.prompt;}
  const atlas1 = {'rosa':0,'azul':1,'amarelo':2,'verde':3,'xícara':4,'bule':5,'biscoito':6,'fóssil':7,'dinossauro':8,'tiranossauro':9,'ovo':10,'folha':11,'coroa':12,'sapatinho':13,'vestido':14,'flor':15,'bolinho':0};
  const atlas2 = {'peixe':0,'polvo':1,'tartaruga':2,'baleia':3,'lixo':4,'Ligeirinha':5,'Tartuga':6,'cenoura':7,'estrela':9,'Lua':10,'Terra':11,'foguete':12,'Sol':13,'nuvem':14,'urso grande':15,'urso pequeno':15,'ursinho pequeno':15,'ursinho médio':15,'ursinho grande':15,'dia':13,'noite':10};
  const atlas3={'pincel de tinta':0,'paleta':1,'vaso':2,'regador':3,'folha fóssil':4,'pincel de escavação':5,'pedra':6,'âmbar':7,'cesta':8,'maçã':9,'banana':10,'morango':11,'reciclagem':12,'oceano':13,'submarino':13,'peça de foguete':14,'robô':15};
  const atlas4={'borboleta':0,'coelho do jardim':1,'carrinho de chá':2,'jipe do vale':3,'ônibus da cidade':4,'carruagem':5,'trem de brinquedo':6,'carrinho de corrida':7,'ursinho':8,'passarinho do castelo':9,'golfinho':10,'astronauta':11,'concha':12,'coral':13,'pipa':14,'guarda-chuva':15,'Pássaro':9,'Coral':13};
  const atlas5={'laço':0,'cometa':1,'bola':2,'bola pequena':2,'bola grande':2,'bloco':3,'presente':4,'porca':5,'bandeirinha':6,'anel de Saturno':7,'medalha':8,'chave dourada':9,'lanterna':10,'pedrinha redonda':11,'esponja':12,'pano seco':13,'Xilofone':14,'xilofone':14,'Tambor':15,'tambor':15};
  const atlas6={'limão':0,'laranja':1,'pera':2,'kiwi':3,'manga':4,'uva':5,'mirtilos':6,'tomate':7,'alface':8,'pepino':9,'pão':10,'queijo':11,'iogurte':12,'leite':13,'água':14,'milho':15};
  const atlas7={'Sino':0,'Flauta':1,'Piano':2,'Chocalho':3,'Chuva':4,'Ondas':5,'Vento':6,'Placa':7,'Cone':8,'Caixa':9,'Muro':10,'Chapéu de jardim':11,'Mochila':12,'Lupa':13,'livro':14,'Traço':15};
  const artTables=[atlas1,atlas2,atlas3,atlas4,atlas5,atlas6,atlas7];
  const artAliases={'Vaso':'vaso','Vaso vazio':'vaso','Regador':'regador','Bule':'bule','Pedra':'pedra','Rocha espacial':'pedra','Flor':'flor','Laço':'laço','Medalha':'medalha','Coroa':'coroa','Concha':'concha','Ursinho':'ursinho','Pipa':'pipa','Lanterna':'lanterna','Cesta':'cesta','Lixeira':'lixo','Chave dourada':'chave dourada','Lua':'Lua','Sol':'Sol'};
  const emojiArt={'📖':'livro','✏':'Traço','👒':'Chapéu de jardim','🎒':'Mochila','🔍':'Lupa','🔎':'Lupa','📦':'Caixa','🧱':'Muro','🪧':'Placa','🔔':'Sino','🪈':'Flauta','🪇':'Chocalho','🎹':'Piano','🌧':'Chuva','🌊':'Ondas','💨':'Vento','🧸':'ursinho','🪁':'pipa','🔦':'lanterna','🧺':'cesta','🪴':'vaso'};
  function lookupArt(name){
    for(let i=0;i<artTables.length;i++){const pos=artTables[i][name];if(typeof pos==='number')return [i+1,pos];}
    return null;
  }
  function token(v){
    if(v.shape)return `<span class="token-shape ${esc(v.shape)}" style="--token:${v.color};--shape-scale:${v.size||1}" aria-hidden="true"></span>`;
    const art=v.art||v.label,emoji=String(v.emoji||'').replace(/️/g,'');
    const sprite=emoji==='🌼'?[2,8]:lookupArt(art)||lookupArt(artAliases[art])||lookupArt(emojiArt[emoji]);
    if(sprite){const [sheet,pos]=sprite;return `<span class="sprite" data-art="${esc(art)}" style="--sprite:url('assets/atlas${sheet}.png');--sx:${pos%4*100/3}%;--sy:${Math.floor(pos/4)*100/3}%;--scale:${v.size||1}" aria-hidden="true"></span>`;}
    return `<span class="token-bubble emoji" data-art="${esc(art)}" style="--token:${v.color};transform:scale(${v.size||1})" aria-hidden="true">${v.emoji}</span>`;
  }
  function tile(v,attrs='',extra='',label=true){return `<button class="tile ${extra}" ${attrs} aria-label="${esc(v.label)}" style="--token:${v.color}"><span class="token">${token(v)}</span>${label?`<span class="token-label">${esc(v.label)}</span>`:''}</button>`;}
  function piecePos(id){return `${id%2*100}% ${Math.floor(id/2)*100}%`;}
  // Only the last interaction is animated. Hit targets keep their geometry.
  const coreFresh=(s,kind,id)=>s.coreFx?.kind===kind&&s.coreFx.id===id?' core-fresh':'';
  const answerFresh=(s,id)=>s.coreFx?.kind==='answer'&&s.coreFx.id===id?' core-answer core-fresh':'';
  const trailPoints=g=>Array.from({length:g.count},(_,i)=>[g.points?.[i]?.[0]??12+i*76/Math.max(1,g.count-1),g.points?.[i]?.[1]??(i%2?28:68)]);
  function trailTrack(points,done){
    return points.slice(1).map(([x2,y2],i)=>{
      const [x1,y1]=points[i],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,nx=-dy/len*1.8,ny=dx/len*2.8;
      const poly=[[x1+nx,y1+ny],[x2+nx,y2+ny],[x2-nx,y2-ny],[x1-nx,y1-ny]].map(([x,y])=>x.toFixed(2)+'% '+y.toFixed(2)+'%').join(',');
      return `<span class="core-track-segment ${i<done-1?'visited':''}" style="clip-path:polygon(${poly})"></span>`;
    }).join('');
  }
  function board(){const s=state,g=s.game;
    for(const x of extensions){const view=x.board?.(s,{token,tile,esc});if(view!==null&&view!==undefined)return view;}
    switch(g.mode){
      case 'match':return `<div class="piece-row match-row" aria-label="Peças">${s.left.map(({v,i})=>tile(v,`data-piece="${i}" ${s.matched.includes(i)?'disabled':''} aria-pressed="${s.selected===i}"`,(s.matched.includes(i)?'matched':s.selected===i?'selected':'')+coreFresh(s,'match',i))).join('')}</div><div class="piece-row match-row core-match-docks" aria-label="Encaixes">${s.right.map(({v,i})=>tile(v,`data-target="${i}" ${s.matched.includes(i)?'disabled':''}`,`target ${s.matched.includes(i)?'matched':''}${coreFresh(s,'match',i)}`,true)).join('')}</div>`;
      case 'collect':return `<div class="collection core-collection" style="--columns:${Math.ceil(s.cards.length/2)}">${s.cards.map(c=>tile(c.v,`data-collect="${c.id}" ${s.matched.includes(c.id)?'disabled':''}`,(s.matched.includes(c.id)?'collected':'')+coreFresh(s,'collect',c.id),false)).join('')}</div><div class="core-sticker-strip" aria-label="${s.done} de ${s.total} objetos encontrados">${Array.from({length:s.total},(_,i)=>`<span class="core-sticker ${i<s.done?'filled':''}${i===s.done-1&&s.coreFx?.kind==='collect'?' core-fresh':''}" aria-hidden="true">${token(g.target)}</span>`).join('')}</div>`;
      case 'memory':return `<div class="memory-grid ${s.cards.length>6?'memory-eight':''}">${s.cards.map(c=>s.matched.includes(c.id)||s.flips.includes(c.id)?tile(c.v,`data-memory="${c.id}" ${s.matched.includes(c.id)?'disabled':''}`,(s.matched.includes(c.id)?'matched':'core-revealed')+(s.coreFx?.ids?.includes(c.id)?' core-fresh':''),false):`<button class="tile memory-back" data-memory="${c.id}" aria-label="Virar carta ${c.id+1}"><span class="token core-card-back" aria-hidden="true"><span class="core-card-emblem">${s.world.icon}</span><small>?</small></span></button>`).join('')}</div>`;
      case 'choice':{const r=g.rounds[s.round];return `<div class="choice-grid ${r.opts.length===2?'two':''}">${s.choiceOrder.map(i=>tile(r.opts[i],`data-answer="${i}" ${s.busy?'disabled':''}`,answerFresh(s,i),false)).join('')}</div>`;}
      case 'count':return `<div class="count-row core-count" aria-label="${s.values[s.round]} ${esc(g.token.plural||g.token.label)}">${Array.from({length:s.values[s.round]},(_,i)=>{const marked=s.coreFx?.kind==='answer'||s.countTouched.includes(i),number=s.coreFx?.kind==='answer'?i+1:s.countTouched.indexOf(i)+1;return `<button class="core-count-item ${marked?'counted':''}${coreFresh(s,'count-touch',i)}" data-count-item="${i}" aria-pressed="${marked}" aria-label="Contar ${esc(g.token.label)} ${i+1}" ${s.busy?'disabled':''}>${token(g.token)}<span class="core-tally" aria-hidden="true">${marked?number:''}</span></button>`;}).join('')}</div><div class="choice-grid">${s.options.map(n=>`<button class="tile number-card${answerFresh(s,n)}" data-answer="${n}" ${s.busy?'disabled':''} aria-label="${n}">${n}</button>`).join('')}</div>`;
      case 'pattern':return `<div class="pattern-row">${s.pattern.shown.map(v=>`<div class="pattern-token" aria-label="${esc(v.label)}">${token(v)}</div>`).join('')}<div class="pattern-token ${s.coreFx?.kind==='answer'?'core-solved core-fresh':'missing'}">${s.coreFx?.kind==='answer'?token(s.pattern.answer):'?'}</div></div><div class="choice-grid">${s.pattern.opts.map((v,i)=>tile(v,`data-answer="${i}" ${s.busy?'disabled':''}`,answerFresh(s,i),false)).join('')}</div>`;
      case 'puzzle':{const missing=s.missing[s.round],url=asset(s.world,g.page||2),solved=s.coreFx?.kind==='answer',piece=n=>`background-image:url('${url}');background-position:${piecePos(n)}`;return `<div class="puzzle-wrap"><div class="puzzle-grid ${solved?'core-picture-complete':''}" aria-label="${solved?'Figura completa':'Figura incompleta'}">${[0,1,2,3].map(n=>n===missing&&!solved?'<div class="puzzle-cell puzzle-empty">?</div>':`<div class="puzzle-cell ${n===missing&&solved?'core-picture-piece core-fresh':''}" style="${piece(n)}"></div>`).join('')}</div><div class="puzzle-options" aria-label="Escolha uma peça">${s.puzzleOrder.map(n=>`<button class="${answerFresh(s,n)}" data-answer="${n}" ${s.busy?'disabled':''} aria-label="Peça ${n+1}" style="${piece(n)}"></button>`).join('')}</div></div>`;}
      case 'decorate':return `<div class="decor-stage ${esc(g.theme)}" aria-label="Cenário de decoração">${g.theme==='robot'?'<div class="robot-head"><span></span><span></span></div>':''}<div class="decor-slots">${g.items.map((v,i)=>`<div class="decor-slot ${s.decorated.includes(i)?'placed':'empty'}${coreFresh(s,'decorate',i)}" aria-label="${esc(v.label)} ${s.decorated.includes(i)?'colocado':'a colocar'}">${s.decorated.includes(i)?token(v):`<div class="core-decor-preview" aria-hidden="true">${token(v)}</div>`}</div>`).join('')}</div></div><div class="piece-row match-row">${s.options.map(i=>tile(g.items[i],`data-decorate="${i}" ${s.decorated.includes(i)?'disabled':''}`,s.decorated.includes(i)?'matched':'',false)).join('')}</div>`;
      case 'trail':{const points=trailPoints(g);return `<div class="trail-map ${esc(g.theme)}" aria-label="Caminho de ${g.count} passos"><div class="core-track" aria-hidden="true">${trailTrack(points,s.done)}</div>${points.map(([x,y],i)=>`<button class="trail-step ${i<s.done?'visited':i===s.done?'next':'waiting'}${coreFresh(s,'trail',i)}" data-trail="${i}" ${i<s.done?'disabled':''} aria-label="Passo ${i+1}" style="--left:${x}%;--top:${y}%">${i<=s.done||g.theme==='space'?token(g.token):`<span>${i+1}</span>`}</button>`).join('')}${g.theme==='space'&&!g.goal?'':`<span class="trail-finish" aria-hidden="true">${g.goal?token(g.goal):'🏁'}</span>`}</div><div class="trail-text">${s.done} / ${s.total} passos</div>`;}
      case 'bubble':return `<div class="bubble-board" style="--columns:${Math.ceil(s.cards.length/2)}" aria-label="Bolhas dos amigos">${s.cards.map(c=>`<button class="bubble ${s.matched.includes(c.id)?'popped':''}${coreFresh(s,'bubble',c.id)}" style="--phase:${c.id*.36}s;--bob:${c.id%2?'-7':'6'}px" data-bubble="${c.id}" ${s.matched.includes(c.id)?'disabled':''} aria-label="Bolha ${esc(c.v.label)}">${token(c.v)}<span class="bubble-light"></span><span class="core-bubble-ring" aria-hidden="true"></span></button>`).join('')}</div>`;
      case 'toggle':return `<div class="day-stage ${s.preview===g.items[0].label?'day':'night'} ${g.stageLabel?'generic-stage':''}${s.coreFx?.kind==='answer'?' core-change':''}" aria-label="${esc(g.stageLabel||'Cenário')}: ${esc(s.preview)}"><div class="sky-object">${token(g.items.find(v=>v.label===s.preview)||g.items[0])}</div><span class="core-sky-shimmer" aria-hidden="true"></span><div class="city-hills"></div><div class="city-houses" aria-hidden="true"><span></span><span></span><span></span></div></div><div class="choice-grid two">${g.items.map((v,i)=>tile(v,`data-answer="${i}" ${s.busy?'disabled':''}`,answerFresh(s,i),true)).join('')}</div>`;
      default:return '';
    }
  }
  function gameHint(s){return extensions.find(x=>x.hintText?.[s.game.mode])?.hintText[s.game.mode]||({match:'Toque ou arraste uma peça.',collect:`Encontre: ${s.game.target?.label}!`,memory:'Vire duas cartas.',count:'Toque nas figuras para contar. Depois escolha o número.',pattern:'Observe a fila e complete o espaço.',puzzle:'Qual peça está faltando?',decorate:'Escolha um objeto e veja onde ele vai.',trail:'Toque no próximo passo brilhante.',bubble:'Toque em qualquer bolha!',toggle:s.game.stageLabel?'Toque na figura pedida.':'Toque no Sol ou na Lua.'})[s.game.mode]||'Escolha tocando no desenho.';}
  function renderPlay(){const s=state,w=s.world;
    const picnic=w.id===1 && s.index===0;
    const instruction=prompt();
    app.innerHTML=`<main class="page play-page" data-mode="${esc(s.game.mode)}" data-land="${w.id}" data-picnic="${picnic}" style="${theme(w)}">${STELLA_LANDSCAPE.draw(w.id)}<header class="playbar"><button class="icon-btn" data-action="back" aria-label="Voltar">←</button><div class="play-title">${esc(s.game.title)}</div><div class="play-right"><button class="icon-btn" data-action="repeat" aria-label="Ouvir instrução">🔊</button><div class="pill" aria-label="${s.done} de ${s.total}">⭐ ${s.done}/${s.total}</div></div></header><div class="play-progress" aria-hidden="true">${Array.from({length:s.total},(_,i)=>`<span class="dot ${i<s.done?'filled':''}"></span>`).join('')}</div><section class="scene"><h1 class="instruction">${esc(instruction)}</h1><div class="helper"><button class="mascot-button" data-action="repeat" aria-label="Ouvir Stella e Capi"><img class="helper-mascot ${s.feedback?'react':''}" src="assets/mascot.png" alt="Stella e Capi"></button><div class="hint ${s.game.mode==='collect'?'hint-collect':''}">${s.game.mode==='collect'?`<span class="hint-token">${token(s.game.target)}</span>`:''}${esc(gameHint(s))}</div></div><div class="game-board">${board()}</div><div class="status" aria-live="polite">${esc(s.feedback||'')}</div></section></main>`;
    motion?.onRender(app,s);friends?.onRender?.(app,s);scenes?.onRender(app,s);
    STELLA_GUIDE.schedule(app,s);
  }
  function burst(button){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=(button||app.querySelector('.game-board'))?.getBoundingClientRect();if(!r)return;const node=document.createElement('div');node.className='spark-burst';node.setAttribute('aria-hidden','true');node.style.left=`${r.left+r.width/2}px`;node.style.top=`${r.top+r.height/2}px`;for(let i=0;i<8;i++){const angle=i/8*Math.PI*2,el=document.createElement('span');el.textContent=i%2?'✦':'★';el.style.setProperty('--dx',`${Math.cos(angle)*(55+i%3*20)}px`);el.style.setProperty('--dy',`${Math.sin(angle)*(55+i%3*20)}px`);el.style.setProperty('--spark',['#ffcc42','#f77ca8','#5ec9d1'][i%3]);node.append(el);}document.body.append(node);setTimeout(()=>node.remove(),850);}
  function confetti(){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const node=document.createElement('div');node.className='confetti-rain';node.setAttribute('aria-hidden','true');for(let i=0;i<24;i++){const el=document.createElement('span');el.style.cssText=`--x:${i*4.3}%;--delay:${(i%6)*.09}s;--spin:${i%2?1:-1};--spark:${['#ffb640','#f885b5','#68cfe0','#94cd73','#b8a0ed'][i%5]}`;node.append(el);}document.body.append(node);setTimeout(()=>node.remove(),2400);}
  function feedback(msg,button,good,sound){
    state.feedback=msg;const el=app.querySelector('.status');if(el)el.textContent=msg;announce(msg);if(sound!==false)sfx(sound||(good?(({bubble:'pop',wash:'bubble',match:'place',shadow:'place',assemble:'place',sort:'place',decorate:'place',dress:'place',dig:'slide',trace:'slide',write:'slide'})[state.game.mode]||'good'):'gentle'));motion?.onFeedback(app,state,good,button);friends?.onFeedback?.(app,state,good,button);scenes?.onFeedback(app,state,good,button);
    if(good)burst(button);
    if(button){button.classList.remove('wrong','good');void button.offsetWidth;button.classList.add(good?'good':'wrong');}
    clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>{if(state.screen==='play'){state.feedback='';const e=app.querySelector('.status');if(e)e.textContent='';}},1450);
  }
  function step(button,render=true,options={}){
    if(state.busy)return;state.done++;state.misses=0;const opts=typeof options==='string'?{message:options}:options;feedback(opts.message||'Muito bem!',button,true,opts.sound);
    if(state.done>=state.total){state.busy=true;if(render)renderPlay();transitionTimer=setTimeout(finish,650);return;}
    if(render)renderPlay();
  }
  const rewardColors=[['#ff79a9','#cb346b','rosa'],['#ffc951','#e49720','amarelo'],['#6ed6e5','#238bab','azul'],['#9ad77b','#479a58','verde'],['#b99bed','#8056bb','roxo'],['#ff9472','#de5840','laranja']];
  const rewardTotal=12;
  function rewardBalloons(){return Array.from({length:rewardTotal},(_,i)=>{const [color,shade,name]=rewardColors[i%rewardColors.length];return `<button class="reward-balloon" data-reward-balloon="${i}" aria-label="Estourar balão ${name} ${i+1}" style="--balloon:${color};--balloon-shade:${shade};--float-delay:${-i*.23}s"><span class="balloon-art" aria-hidden="true"><span class="balloon-body"></span><span class="balloon-knot"></span><span class="balloon-string"></span></span><span class="balloon-pop-star" aria-hidden="true">✦</span></button>`;}).join('');}
  function popSound(){if(!settings.sound||cue('pop'))return;try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;audioCtx??=new Ctx();audioCtx.resume();const t=audioCtx.currentTime,n=Math.ceil(audioCtx.sampleRate*.09),buffer=audioCtx.createBuffer(1,n,audioCtx.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<n;i++)samples[i]=(Math.random()*2-1)*Math.exp(-i/(n*.14));const source=audioCtx.createBufferSource(),gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=2600;gain.gain.setValueAtTime(.18,t);source.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);source.start();}catch{}}
  function popRewardBalloon(button){if(state.screen!=='finish'||button.disabled)return;button.disabled=true;button.classList.add('balloon-popped');button.setAttribute('aria-label','Balão estourado');state.rewardPopped++;popSound();burst(button);motion?.onRewardPop?.(app,state);const count=app.querySelector('.reward-count');count.textContent=`${state.rewardPopped}/${rewardTotal}`;if(state.rewardPopped===rewardTotal){app.querySelector('[data-action="more-balloons"]').hidden=false;count.textContent='Todos estourados!';announce('Estourou todos os balões!');say('Estourou todos os balões!');}}
  function resetRewardBalloons(){if(state.screen!=='finish')return;state.rewardPopped=0;app.querySelector('.reward-balloon-field').innerHTML=rewardBalloons();app.querySelector('.reward-count').textContent=`0/${rewardTotal}`;app.querySelector('[data-action="more-balloons"]').hidden=true;announce('Mais balões!');}
  function finish(){if(state.screen!=='play')return;STELLA_GUIDE.stop();const {world:w,index,game:g}=state;scenes?.reset();motion?.reset();friends?.reset?.();progress[wKey(w,index)]=true;save(key,progress);state={screen:'finish',world:w,index,game:g,rewardPopped:0};
    app.innerHTML=`<main class="page play-page reward-land" style="${theme(w)}">${STELLA_LANDSCAPE.draw(w.id)}${header(true)}<section class="celebration reward-celebration"><div class="reward-congrats"><div class="stars" aria-hidden="true">⭐ ⭐ ⭐</div><h1>Parabéns!</h1><img class="celebration-mascot" src="assets/mascot.png" alt="Stella e Capi comemorando"><p>Você completou ${esc(g.title)}!</p></div><div class="balloon-reward" aria-label="Brincadeira de comemoração"><h2>Estoure os balões!</h2><div class="reward-balloon-field">${rewardBalloons()}</div><div class="reward-bottom"><span class="reward-count" aria-live="polite">0/${rewardTotal}</span><button class="reward-more" data-action="more-balloons" hidden>Mais balões!</button></div></div><div class="celebration-actions"><button class="primary" data-action="next">▶ Próxima brincadeira</button><button class="secondary" data-action="replay">↻ Jogar de novo</button><button class="secondary" data-action="back">Outras brincadeiras</button></div></section></main>`;motion?.onFinish(app,state);friends?.onFinish?.(app,state);cue('finish');confetti();say('Parabéns! Você conseguiu! Vamos estourar os balões?');window.scrollTo(0,0);
  }
  function wrong(button,msg='Vamos tentar outra vez!'){feedback(msg,button,false);state.misses=(state.misses||0)+1;if(state.misses<2)return;if(state.misses===2)say(msg);const s=state,g=s.game;let selector=extensions.map(x=>x.guide?.(s)).find(Boolean);
    if(!selector){switch(g.mode){case 'match':if(s.selected!==null)selector=`[data-target="${s.selected}"]`;break;case 'collect':{const c=s.cards.find(c=>c.target&&!s.matched.includes(c.id));if(c)selector=`[data-collect="${c.id}"]`;break;}case 'choice':selector=`[data-answer="${g.rounds[s.round].answer}"]`;break;case 'count':selector=`[data-answer="${s.values[s.round]}"]`;break;case 'pattern':selector=`[data-answer="${s.pattern.opts.findIndex(v=>v.label===s.pattern.answer.label)}"]`;break;case 'puzzle':selector=`[data-answer="${s.missing[s.round]}"]`;break;case 'trail':selector=`[data-trail="${s.done}"]`;break;case 'toggle':selector=`[data-answer="${g.items.findIndex(v=>v.label===g.rounds[s.round])}"]`;break;}}
    if(selector){app.querySelectorAll('.guided').forEach(e=>e.classList.remove('guided'));app.querySelector(selector)?.classList.add('guided');}}
  function chooseTarget(id,button,drop){
    const s=state;
    if(s.busy||s.selected===null||s.matched.includes(id))return;
    if(s.selected!==id){wrong(button);return;}
    const source=app.querySelector(`[data-piece="${id}"]`).getBoundingClientRect();
    s.matched.push(id);s.selected=null;s.coreFx={kind:'match',id};
    const picnic=s.world.id===1&&s.index===0;
    step(button,true,{message:picnic?'Oba! Bolinho no prato!':'As duas figuras se encontraram!',sound:'place'});
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const toy=app.querySelector(`[data-target="${id}"] .token`);
    const dest=toy.getBoundingClientRect();
    const dx=(drop?.clientX??source.left+source.width/2)-dest.left-dest.width/2;
    const dy=(drop?.clientY??source.top+source.height/2)-dest.top-dest.height/2;
    toy.animate([{transform:`translate(${dx}px,${dy}px)`},
      {transform:'translateY(-6px) scale(1.06)',offset:.78},{transform:'none'}],
      {duration:drop?210:390,easing:'ease-out'});
  }
  function chooseAnswer(id,button){if(state.busy)return;let correct=false;const s=state,g=s.game;
    if(g.mode==='choice')correct=id===g.rounds[s.round].answer;
    if(g.mode==='count')correct=id===s.values[s.round];
    if(g.mode==='pattern')correct=s.pattern.opts[id]?.label===s.pattern.answer.label;
    if(g.mode==='puzzle')correct=id===s.missing[s.round];
    if(g.mode==='toggle')correct=g.items[id]?.label===g.rounds[s.round];
    if(!correct){wrong(button);return;}
    s.done++;s.busy=true;s.misses=0;s.coreFx={kind:'answer',id};
    const messages={choice:'Essa mesmo!',count:`Isso! São ${id}!`,pattern:'A sequência ficou completa!',puzzle:'A peça encaixou!',toggle:'Olhe como mudou!'};
    feedback(messages[g.mode]||'Muito bem!',button,true,g.mode==='puzzle'||g.mode==='pattern'?'place':g.mode==='toggle'?'slide':'good');
    if(g.mode==='toggle')s.preview=g.items[id].label;
    renderPlay();
    if(s.done>=s.total){transitionTimer=setTimeout(finish,650);return;}
    transitionTimer=setTimeout(()=>{if(state!==s)return;s.round++;s.busy=false;s.feedback='';s.coreFx=null;prepareRound();renderPlay();say(prompt());},610);
  }
  function flip(id,button){const s=state;if(s.busy||s.matched.includes(id)||s.flips.includes(id))return;s.flips.push(id);s.coreFx={kind:'memory',ids:[id]};renderPlay();if(s.flips.length<2)return;
    const [a,b]=s.flips;s.busy=true;if(s.cards[a].pair===s.cards[b].pair){s.matched.push(a,b);s.flips=[];s.busy=false;s.coreFx={kind:'memory',ids:[a,b]};step(null,true,{message:'Encontrou um par!',sound:'good'});}else{feedback('Tente outro par!',null,false);transitionTimer=setTimeout(()=>{if(state!==s)return;s.flips=[];s.busy=false;s.feedback='';s.coreFx=null;renderPlay();},950);}
  }
  function showSettings(){if(app.querySelector('.dialog-overlay'))return;const prev=document.activeElement;let voiceUnavailable=false;try{voiceUnavailable=audio?.voiceAvailable?!audio.voiceAvailable():!!window.StellaNative?.isReady&&!window.StellaNative.isReady();}catch{}
    app.insertAdjacentHTML('beforeend',`<div class="dialog-overlay"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="setting-title"><h2 id="setting-title">Configurações</h2><button class="setting" data-action="toggle-sound">${settings.sound?'🔊':'🔇'} Sons: ${settings.sound?'ligados':'desligados'}</button><button class="setting" data-action="toggle-voice">${settings.voice?'🗣️':'🔕'} Voz: ${settings.voice?'ligada':'desligada'}</button><button class="setting" data-action="test-sound">🔊 Testar som</button><button class="setting" data-action="test-voice">🗣️ Testar voz</button><p class="voice-warning" data-audio-result role="status" aria-live="polite" hidden></p>${voiceUnavailable?'<p class="voice-warning">A voz offline em português ainda não está disponível no dispositivo. As brincadeiras continuam funcionando.</p>':''}<p>Versão 0.12.0 · O progresso fica somente neste dispositivo. Não há cadastro, anúncios nem compras.</p><button class="primary" data-action="close-settings">Voltar</button></section></div>`);app.querySelector('[data-action="toggle-sound"]').focus();app.querySelector('.dialog-overlay')._previous=prev;
  }
  function closeSettings(){const el=app.querySelector('.dialog-overlay');if(el){const prev=el._previous;el.remove();prev?.focus();}}
  function dropZone(e){
    // Allow a small miss outside a plate, without favouring a correct answer.
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target]');
    if(hit)return hit;
    let best=24, nearest=null;
    for(const zone of app.querySelectorAll('[data-target]:enabled')){
      const r=zone.getBoundingClientRect();
      const dx=Math.max(0,r.left-e.clientX,e.clientX-r.right);
      const dy=Math.max(0,r.top-e.clientY,e.clientY-r.bottom);
      const distance=Math.hypot(dx,dy);
      if(distance<best){best=distance;nearest=zone;}
    }
    return nearest;
  }
  function cleanDrag(){drag?.over?.classList.remove('hover-drop');if(drag){drag.ghost?.remove();drag.button?.classList.remove('dragging');drag=null;}}
  // Touch/pointer release is the activation event on iOS. Keep the mouse
  // path, but do not create an AudioContext early on touch pointerdown.
  app.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')unlockAudio();},{capture:true,passive:true});
  app.addEventListener('pointerup',()=>unlockAudio(),{capture:true,passive:true});
  app.addEventListener('touchend',()=>unlockAudio(),{capture:true,passive:true});
  app.addEventListener('pointerdown',e=>{if(state.screen==='play'&&extensions.some(x=>x.pointerDown?.(v3ctx(),e)))return;const b=e.target.closest('[data-piece]');if(!b||b.disabled||state.busy||drag||e.button!==0)return;drag={button:b,id:Number(b.dataset.piece),x:e.clientX,y:e.clientY,pointer:e.pointerId,active:false};});
  app.addEventListener('pointermove',e=>{if(state.screen==='play'&&extensions.some(x=>x.pointerMove?.(v3ctx(),e)))return;if(!drag||drag.pointer!==e.pointerId)return;if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12){drag.active=true;drag.button.classList.add('dragging');scenes?.signal(app,state,'drag-piece',drag.button,{id:drag.id});const d=document.createElement('div');d.className='drag-ghost';d.style.fontSize=getComputedStyle(drag.button.querySelector('.token')).fontSize;d.innerHTML=drag.button.querySelector('.token').innerHTML;document.body.append(d);drag.ghost=d;try{drag.button.setPointerCapture(e.pointerId);}catch{}}if(drag.active){
    const over=dropZone(e);
    if(over!==drag.over){drag.over?.classList.remove('hover-drop');drag.over=over;over?.classList.add('hover-drop');}
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';e.preventDefault();}});
  app.addEventListener('pointerup',e=>{if(state.screen==='play'&&extensions.some(x=>x.pointerUp?.(v3ctx(),e)))return;if(!drag||drag.pointer!==e.pointerId)return;const d=drag;if(d.active){const target=dropZone(e);state.selected=d.id;cleanDrag();if(target&&!target.disabled){chooseTarget(Number(target.dataset.target),target,e);}else renderPlay();e.preventDefault();}else cleanDrag();});
  app.addEventListener('pointercancel',e=>{if(state.screen==='play')extensions.forEach(x=>x.pointerUp?.(v3ctx(),e,true));cleanDrag();});
  app.addEventListener('click',e=>{
    if(e.target.matches('.meadow-home,.welcome,.welcome img,.scene,.game-board,.match-row,.core-collection,.bubble-board')){
      STELLA_LANDSCAPE.touch(e, state.world?.id||1);
    }
    const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,a=d.action;
    unlockAudio();
    if(a==='start'||a==='back'||a==='replay'||a==='next'||d.world!==undefined||d.game!==undefined||d.catalogFilter!==undefined)cue('tap');
    if(d.catalogFilter!==undefined&&state.screen==='world'){worldFilters[state.world.id]=d.catalogFilter;const y=window.scrollY;world();window.scrollTo(0,y);return;}
    if(a==='settings'){showSettings();return;}if(a==='close-settings'){closeSettings();return;}if(a==='album'){album();return;}
    if(a==='test-sound'||a==='test-voice'){
      const result=app.querySelector('[data-audio-result]');
      if(!result)return;
      result.hidden=false;
      if(a==='test-sound'){
        if(!settings.sound){result.textContent='Ligue os sons para testar.';return;}
        const accepted=cue('finish');
        result.textContent=accepted?'Teste de som enviado. Você ouviu o sinal?':'Não foi possível iniciar o som.';
        setTimeout(()=>{if(result.isConnected&&audio?.status?.().audio==='blocked')result.textContent='O navegador bloqueou o som. Toque em Testar som novamente.';},700);
      }else{
        if(!settings.voice){result.textContent='Ligue a voz para testar.';return;}
        const accepted=audio?.speak('Olá! Vamos brincar com Stella e Capi?',settings);
        result.textContent=accepted?'Teste de voz enviado. Você ouviu a instrução?':'A voz em português não está disponível. Verifique as vozes do dispositivo.';
      }
      return;
    }
    if(a==='toggle-sound'||a==='toggle-voice'){const k=a.split('-')[1];settings[k]=!settings[k];audio?.configure(settings);if(k==='sound'&&settings.sound)cue('tap');if(!settings.voice)stopVoice();save(cfgKey,settings);closeSettings();showSettings();return;}
    if(a==='enter-world'&&state.screen==='world'){
      const i=state.world.games.findIndex((_,i)=>!progress[wKey(state.world,i)]);
      startGame(Math.max(0,i));return;
    }
    if(a==='start'){const w=WORLDS.find(w=>w.games.some((_,i)=>!progress[wKey(w,i)]))||WORLDS[0];const i=Math.max(0,w.games.findIndex((_,i)=>!progress[wKey(w,i)]));goWorld(w.id);startGame(i);return;}
    if(a==='back'){back();return;}if(a==='repeat'&&state.screen==='play'){motion?.onGuide?.(app,state);STELLA_GUIDE.schedule(app,state,true);say(prompt(),true);return;}if(a==='replay'){startGame(state.index);return;}if(a==='next'&&state.screen==='finish'){const next=state.index+1;if(next<state.world.games.length){startGame(next);}else{const w=WORLDS[(state.world.id)%WORLDS.length];goWorld(w.id);startGame(0);}return;}
    if(d.world!==undefined){goWorld(d.world);return;}if(d.game!==undefined&&state.screen==='world'){startGame(Number(d.game));return;}
    if(state.screen==='finish'){if(a==='more-balloons')resetRewardBalloons();else if(d.rewardBalloon!==undefined)popRewardBalloon(b);return;}
    if(state.screen!=='play'||state.busy)return;
    scenes?.onInput(app,state,b);
    if(extensions.some(x=>x.click?.(v3ctx(),b,e)))return;
    if(d.piece!==undefined){cue('tap');state.coreFx=null;state.selected=Number(d.piece);renderPlay();return;}
    if(d.target!==undefined){chooseTarget(Number(d.target),b);return;}
    if(d.collect!==undefined){const id=Number(d.collect),c=state.cards[id];if(c?.target&&!state.matched.includes(id)){state.matched.push(id);state.coreFx={kind:'collect',id};step(b,true,{message:'Achou! Mais um para a coleção!',sound:'place'});}else wrong(b,'Procure uma figura igual à do exemplo.');return;}
    if(d.memory!==undefined){cue('tap');flip(Number(d.memory),b);return;}
    if(d.decorate!==undefined){const id=Number(d.decorate);if(!state.decorated.includes(id)){state.decorated.push(id);state.coreFx={kind:'decorate',id};step(b,true,{message:'Que bonito! Colocou mais um!',sound:'place'});}return;}
    if(d.trail!==undefined){if(Number(d.trail)===state.done){state.coreFx={kind:'trail',id:state.done};step(b,true,{message:'Mais um passo!',sound:'tap'});}else wrong(b,'Siga o caminho brilhante.');return;}
    if(d.bubble!==undefined){const id=Number(d.bubble);if(!state.matched.includes(id)){state.matched.push(id);state.coreFx={kind:'bubble',id};step(b,true,{message:'Pop! Libertou um amigo!',sound:'pop'});}return;}
    if(d.countItem!==undefined&&state.game.mode==='count'){
      const id=Number(d.countItem),touched=state.countTouched;
      if(!touched.includes(id)){touched.push(id);state.coreFx={kind:'count-touch',id};cue('tap');renderPlay();say(String(touched.length));}
      return;
    }
    if(d.answer!==undefined){chooseAnswer(Number(d.answer),b);}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(app.querySelector('.dialog-overlay'))closeSettings();else back();}});
  home();
  if('serviceWorker' in navigator && ['http:','https:'].includes(location.protocol)){navigator.serviceWorker.register('./sw.js').catch(()=>{});}
})();
