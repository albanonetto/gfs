/* Find and assemble activities use the original Stella scenes and tokens. */
(() => {
  'use strict';

  const modes = new Set(['odd','hidden','assemble']);
  const hints = {
    odd: 'Compare as quatro cartas com calma.',
    hidden: 'Observe a pista e procure os desenhos no cenário.',
    assemble: 'Toque numa peça e depois no lugar dela. Você também pode arrastar.'
  };
  const colors = [
    {name:'rosa',value:'#fcb0cd'}, {name:'azul',value:'#afd9f8'},
    {name:'amarelo',value:'#f7dd89'}, {name:'verde',value:'#bee5a9'}
  ];
  const locations = [[19,21],[49,19],[81,22],[20,50],[50,51],[80,50],[18,78],[51,79],[82,78]];
  const extras = [
    {label:'chave dourada',emoji:'🗝️',color:'#f8d88b'},
    {label:'lanterna',emoji:'🔦',color:'#b9dddf'},
    {label:'pedrinha redonda',emoji:'🪨',color:'#dcceef'},
    {label:'caixinha azul',emoji:'📦',color:'#bad2ed'},
    {label:'penas pequenas',emoji:'🪶',color:'#f3cfb4'}
  ];

  WORLDS.forEach((world,index) => {
    const theme=STELLA_THEMES[index];
    const items=theme.items;
    const hiddenItems=[...items.slice(0,6),...extras].slice(0,9);
    const add=(mode,variant,title,prompt,token,more={})=>world.games.push({mode,variant,title,prompt,token,progressId:`${world.id}-${mode}-${variant}`,...more});
    const targets=[(index+1)%3,(index+2)%3+3,index%3+6];
    const clueTargets=[(index+1)%3+3,(index+2)%3+6,index%3+3];
    add('odd',1,'Um desenho diferente','Qual carta tem um desenho diferente das outras?',items[index%items.length],{items});
    add('odd',2,'Um fundo de outra cor','Qual carta tem a cor de fundo diferente?',items[(index+1)%items.length],{items});
    add('hidden',1,'Tesouros na cena','Encontre no desenho os três objetos da lista.',hiddenItems[targets[0]],{items:hiddenItems,targets,page:1});
    add('hidden',2,'Pistas no cenário','Use a pista para encontrar onde o objeto está escondido.',hiddenItems[clueTargets[0]],{items:hiddenItems,targets:clueTargets,page:2});
    add('assemble',1,'Cena em quatro peças','Monte a cena com quatro peças.',{label:'Peças de imagem',emoji:'🧩',color:world.color},{page:1,columns:2,rows:2});
    add('assemble',2,'Cena em seis peças','Monte a cena com seis peças.',{label:'Peças de imagem',emoji:'🧩',color:world.color},{page:2,columns:3,rows:2});
  });
  Object.assign(GAME_ICONS,{odd:'🔎',hidden:'🗺️',assemble:'🧩'});

  function init(s,shuffle) {
    const g=s.game;
    if (!modes.has(g.mode)) return false;
    const data=s.mvpFind={};
    switch (g.mode) {
      case 'odd':
        s.total=3;
        data.sets=Array.from({length:s.total},(_,round)=>{
          const first=(s.world.id+round)%g.items.length;
          const second=(first+1+round)%g.items.length;
          const order=shuffle([0,1,2,3]);
          return {order,first,second,baseColor:colors[(s.world.id+round)%colors.length],otherColor:colors[(s.world.id+round+2)%colors.length]};
        });
        break;
      case 'hidden':
        s.total=g.targets.length;
        data.found=[];
        data.items=g.variant===1?shuffle(g.items):g.items;
        data.targets=g.variant===1?g.targets.map(i=>data.items.indexOf(g.items[i])):g.targets;
        break;
      case 'assemble':
        s.total=g.columns*g.rows;
        data.order=shuffle(Array.from({length:s.total},(_,i)=>i));
        data.placed=[];
        data.selected=null;
        break;
    }
    return true;
  }

  function prompt(s) {
    if (!s.mvpFind) return null;
    const g=s.game;
    if (g.mode!=='hidden'||g.variant===1) return null;
    const target=s.mvpFind.targets[s.done];
    if (target===undefined) return 'Você encontrou todos os objetos!';
    const anchor=g.items[target%3].label;
    return target<6 ? `Procure logo abaixo da figura de ${anchor}.` : `Procure no chão, abaixo da figura de ${anchor}.`;
  }

  function oddBoard(s,{token,esc}) {
    const g=s.game;
    const set=s.mvpFind.sets[Math.min(s.done,s.total-1)];
    return `<div class="f-board f-odd" aria-label="Cartas para comparar"><span class="abc-lens" aria-hidden="true">${token({label:'Lupa'})}</span>${set.order.map((id,index)=>{
      const different=id===3;
      const value=g.items[g.variant===1?(different?set.second:set.first):(set.first+index)%g.items.length];
      const background=g.variant===1?null:different?set.otherColor:set.baseColor;
      const description=background?`${value.label}, fundo ${background.name}`:value.label;
      return `<button type="button" class="f-odd-card ${s.busy&&different?'f-solved':''}" data-f-odd="${id}" style="--delay:${index*45}ms;--f-odd-color:${background?.value||'#fffaf0'}" aria-label="${esc(description)}" ${s.busy?'disabled':''}>${token(value)}</button>`;
    }).join('')}</div>`;
  }

  function imagePath(s) {
    return `assets/world-${s.world.id}-${s.game.page}.png`;
  }

  function hiddenBoard(s,{esc,token}) {
    const g=s.game,m=s.mvpFind;
    const current=m.targets[Math.min(s.done,s.total-1)];
    const clue=g.variant===1?`<div class="f-find-strip" aria-label="Objetos que faltam">${m.targets.map(i=>`<span class="f-find-clue ${m.found.includes(i)?'is-found':''}" aria-label="${esc(m.items[i].label)}${m.found.includes(i)?', encontrado':''}">${token(m.items[i])}</span>`).join('')}</div>`:
      `<div class="f-find-strip"><span class="f-find-clue" aria-hidden="true">${token(m.items[current%3])}</span><span>${current<6?'↓ Logo abaixo':'⇣ No chão'}</span></div>`;
    const objects=m.items.map((value,i)=>{
      const [x,y]=locations[i];
      const style=`--f-x:${x}%;--f-y:${y}%`;
      if (g.variant===2&&i<3) return `<span class="f-object f-anchor" style="${style}" aria-label="Referência: ${esc(value.label)}">${token(value)}</span>`;
      return `<button type="button" class="f-object ${m.found.includes(i)?'is-found':''}" data-f-object="${i}" style="${style}" aria-label="${esc(value.label)}${m.found.includes(i)?', encontrado':''}" ${m.found.includes(i)||s.busy?'disabled':''}>${m.found.includes(i)?'<span aria-hidden="true">✓</span>':token(value)}</button>`;
    }).join('');
    return `<div class="f-board f-hidden"><span class="abc-lens" aria-hidden="true">${token({label:'Lupa'})}</span>${clue}<div class="f-scene" style="--f-scene:url('${imagePath(s)}')" aria-label="Cenário para explorar">${objects}</div></div>`;
  }

  function fragment(s,i) {
    const g=s.game;
    const x=i%g.columns*100/(g.columns-1);
    const y=Math.floor(i/g.columns)*100/(g.rows-1);
    return `--f-fragment:url('${imagePath(s)}');--f-size:${g.columns*100}% ${g.rows*100}%;--f-position:${x}% ${y}%`;
  }

  function assembleBoard(s) {
    const g=s.game,m=s.mvpFind;
    const slots=Array.from({length:s.total},(_,i)=>`<button type="button" class="f-slot ${m.placed.includes(i)?'is-placed':''} ${m.last===i?'just-fit':''}" data-place="${i+1}" data-f-slot="${i}" style="${fragment(s,i)}" aria-label="Lugar ${i+1}${m.placed.includes(i)?', preenchido':''}" ${m.placed.includes(i)||s.busy?'disabled':''}></button>`).join('');
    const fragments=m.order.map(i=>`<button type="button" class="f-fragment ${m.placed.includes(i)?'is-used':''}" data-f-piece="${i}" style="${fragment(s,i)}" aria-label="Peça ${i+1}" aria-pressed="${m.selected===i}" ${m.placed.includes(i)||s.busy?'disabled':''}></button>`).join('');
    const guide=g.variant===2?`<img class="f-assemble-reference" src="${imagePath(s)}" alt="Cena para montar">`:'';
    return `<div class="f-board f-assemble" style="--f-columns:${g.columns};--f-photo:url('${imagePath(s)}')"><div class="f-slot-grid ${g.variant===1?'f-with-guide':''}" aria-label="Encaixes da cena">${slots}</div><div class="f-puzzle-tools">${guide}<div class="f-piece-grid" aria-label="Peças da cena">${fragments}</div></div></div>`;
  }

  function board(s,helpers) {
    switch (s.game.mode) {
      case 'odd': return oddBoard(s,helpers);
      case 'hidden': return hiddenBoard(s,helpers);
      case 'assemble': return assembleBoard(s);
      default: return null;
    }
  }

  function finishPiece(ctx,button,i) {
    const m=ctx.state.mvpFind;
    if (m.placed.includes(i)) return;
    if (m.selected===null) {ctx.feedback('Escolha uma peça primeiro.',button,false);return;}
    if (m.selected!==i) {ctx.wrong(button,'Veja onde o desenho continua.');return;}
    const keyboard=button.matches(':focus-visible');
    m.last=i;
    m.placed.push(i);
    m.selected=null;
    ctx.step(button,true,m.placed.length===ctx.state.total?'Cena completa!':'Encaixou!');
    if (keyboard&&!ctx.state.busy) ctx.app.querySelector('[data-f-piece]:enabled')?.focus();
  }

  function click(ctx,button) {
    const s=ctx.state,g=s.game,m=s.mvpFind,d=button.dataset;
    if (!m||s.busy) return false;
    if (g.mode==='odd'&&d.fOdd!==undefined) {
      if (Number(d.fOdd)===3) {
        const set=m.sets[s.done];
        ctx.step(button,true,g.variant===1?`É ${g.items[set.second].label}!`:`O fundo ${set.otherColor.name} é diferente!`);
      }else ctx.wrong(button,g.variant===1?'Qual desenho aparece só uma vez?':'Olhe a cor atrás de cada desenho.');
      return true;
    }
    if (g.mode==='hidden'&&d.fObject!==undefined) {
      const id=Number(d.fObject);
      const valid=g.variant===1?m.targets.includes(id):m.targets[s.done]===id;
      if (valid&&!m.found.includes(id)) {
        m.found.push(id);
        ctx.step(button,true,`Achou ${m.items[id].label}!`);
        if (g.variant===2&&!s.busy) ctx.say(prompt(s));
      } else ctx.wrong(button,g.variant===1?'Compare com a lista de cima.':prompt(s));
      return true;
    }
    if (g.mode==='assemble'&&d.fPiece!==undefined) {
      const keyboard=button.matches(':focus-visible');
      m.last=null;
      ctx.cue?.('tap');
      m.selected=Number(d.fPiece);
      ctx.render();
      if (keyboard) ctx.app.querySelector('[data-f-slot]:enabled')?.focus();
      return true;
    }
    if (g.mode==='assemble'&&d.fSlot!==undefined) {
      finishPiece(ctx,button,Number(d.fSlot));
      return true;
    }
    return false;
  }

  let gesture=null;

  function cancelGesture() {
    if (!gesture) return;
    const {source,id,ghost,over}=gesture;
    source.classList.remove('dragging');
    over?.classList.remove('drop-over');
    gesture=null;
    ghost?.remove();
    if (source.hasPointerCapture?.(id)) source.releasePointerCapture(id);
  }

  function pointerDown(ctx,e) {
    if (ctx.state.game.mode!=='assemble'||ctx.state.busy||e.button!==0) return false;
    const source=e.target.closest('[data-f-piece]:enabled');
    if (!source) return false;
    if (!gesture) gesture={id:e.pointerId,x:e.clientX,y:e.clientY,source};
    return true;
  }

  function pointerMove(ctx,e) {
    if (!gesture||gesture.id!==e.pointerId) return false;
    if (!gesture.ghost&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>10) {
      const ghost=document.createElement('span');
      ghost.className='f-floating-piece';
      ghost.style.cssText=gesture.source.style.cssText;
      document.body.append(ghost);
      gesture.ghost=ghost;
      ctx.cue?.('slide');
      gesture.source.classList.add('dragging');
      try {gesture.source.setPointerCapture(e.pointerId);} catch {}
    }
    if (gesture.ghost) {
      const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-f-slot]:enabled');
      if(over!==gesture.over){
        gesture.over?.classList.remove('drop-over');
        over?.classList.add('drop-over');
        gesture.over=over;
        if(over)ctx.scene?.('inspect-slot',over);
      }
      gesture.ghost.style.left=`${e.clientX}px`;
      gesture.ghost.style.top=`${e.clientY}px`;
      e.preventDefault();
    }
    return true;
  }

  function pointerUp(ctx,e,cancel=false) {
    if (!gesture||gesture.id!==e.pointerId) return false;
    const {ghost,source}=gesture;
    cancelGesture();
    if (!ghost||cancel) return true;
    e.preventDefault();
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-f-slot]:enabled');
    const selected=Number(source.dataset.fPiece);
    ctx.state.mvpFind.selected=selected;
    if (target&&Number(target.dataset.fSlot)===selected) finishPiece(ctx,target,selected);
    else {
      ctx.render();
      if (target) ctx.wrong(ctx.app.querySelector(`[data-f-slot="${target.dataset.fSlot}"]`),'Veja onde o desenho continua.');
    }
    return true;
  }

  function guide(s) {
    const m=s.mvpFind;
    switch (s.game.mode) {
      case 'odd': return '[data-f-odd="3"]';
      case 'hidden': {
        const id=m.targets.find(i=>!m.found.includes(i));
        return id===undefined?'':`[data-f-object="${id}"]`;
      }
      case 'assemble': return m.selected===null?'':`[data-f-slot="${m.selected}"]`;
      default: return '';
    }
  }

  window.STELLA_MVP_FIND={init,board,click,pointerDown,pointerMove,pointerUp,cancelGesture,guide,hintText:hints,prompt};
})();
