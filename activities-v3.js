/* Original activities with in-place progress updates so a gesture never replaces its board. */
(() => {
  'use strict';

  const modes = new Set(['paint','dig','order','grow','sort','navigate','trace']);
  const hintText = {
    paint:'Escolha uma cor. Toque ou deslize na pintura!',
    dig:'Toque ou passe o dedo nos montinhos para tirar a areia.',
    order:'Toque na próxima peça para completar a ordem.',
    grow:'Toque nos vasinhos até as flores aparecerem.',
    sort:'Toque na figura e no destino, ou arraste a figura até lá.',
    navigate:'Toque na casa brilhante ou use as setas.',
    trace:'Toque ou deslize pelas marcas brilhantes em ordem.'
  };
  const defaultTrace = [[12,65],[30,28],[48,60],[68,28],[87,64]];
  const directions = [['up','↑','Cima'],['left','←','Esquerda'],['down','↓','Baixo'],['right','→','Direita']];
  const check = '✓';
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const digDepth = g => g.depth ?? 2;
  const waterings = g => g.waterings ?? 2;
  const stage = (count,total) => count === total ? 2 : count > 0 ? 1 : 0;
  const navDest = (s,dir) => ({up:s.pos-3,down:s.pos+3,left:s.pos-1,right:s.pos+1})[dir];
  const tracePoints = g => (g.points ?? defaultTrace).slice(0,g.count);
  let gesture = null;
  let lastSortDrag = null;

  function init(s,shuffle) {
    const g = s.game;
    if (!modes.has(g.mode)) return false;
    switch (g.mode) {
      case 'paint':
        s.total = g.count;
        s.paintColor = 0;
        s.paintPoints = [];
        break;
      case 'dig':
        s.total = g.items.length;
        s.digs = g.items.map(() => 0);
        break;
      case 'order':
        s.total = g.items.length;
        s.order = shuffle(g.items.map((_,i) => i));
        break;
      case 'grow':
        s.total = g.colors.length;
        s.growth = g.colors.map(() => 0);
        break;
      case 'sort':
        s.total = g.items.length;
        s.cards = shuffle(g.items.map((v,id) => ({v,id})));
        s.matched = [];
        s.selected = null;
        break;
      case 'navigate':
        s.total = g.route.length;
        s.pos = 0;
        s.navVisited = new Set([0]);
        break;
      case 'trace':
        s.total = g.count;
        break;
    }
    return true;
  }

  function units(count,total,kind) {
    return `<span class="v3-units ${kind}" aria-hidden="true">${Array.from({length:total},(_,i) => `<i${i<count?' class="filled"':''}></i>`).join('')}</span>`;
  }

  function paintMark(p) {
    const classes = p.shape ? ' flower' : p.line ? ' stroke' : '';
    return `<span class="paint-mark${classes}" style="--x:${p.x}%;--y:${p.y}%;--ink:${p.color};--mark-size:${p.size}px" aria-hidden="true"></span>`;
  }

  function paintBoard(s,token) {
    const g = s.game;
    const brush = g.brush ?? 'free';
    const labels = ['Rosa','Amarelo','Azul','Verde','Roxo'];
    const swatches = g.palette.map((color,i) => {
      const selected = s.paintColor === i;
      return `<button class="paint-color${selected?' chosen':''}" data-paint-color="${i}" style="--paint:${color}" aria-label="${g.brush?`Cor ${i+1}`:labels[i]}" aria-pressed="${selected}"><span aria-hidden="true">${check}</span></button>`;
    }).join('');
    const start = s.paintPoints.length ? '' : `<span class="paint-start" aria-hidden="true"><span>${token(g.token)}</span>${brush==='line'?'Deslize para pintar':'Toque para pintar'}</span>`;
    return `<div class="paint-tools v3-palette" role="group" aria-label="Cores">${swatches}</div>
      <button class="paint-pad v3-paper brush-${brush}" data-paint-pad aria-label="Pintar" style="--current-ink:${g.palette[s.paintColor]}">${start}${s.paintPoints.map(paintMark).join('')}</button>`;
  }

  function digBoard(s,{token,esc}) {
    const g = s.game;
    const total = digDepth(g);
    const plots = g.items.map((v,i) => {
      const n = s.digs[i];
      const done = n === total;
      return `<button class="dig-tile stage-${stage(n,total)}" data-dig="${i}" ${done?'disabled':''} aria-label="${done?esc(v.label):`Montinho ${i+1}, ${total-n} camadas de areia`}" style="--dig-color:${v.color};--cut:${n/total}">
        <span class="dig-treasure" aria-hidden="true">${token(v)}</span>
        <span class="dig-cover" aria-hidden="true"><i></i><i></i><i></i><span>?</span></span>
        ${units(n,total,'sand-units')}
      </button>`;
    }).join('');
    return `<div class="dig-board v3-sand" role="group" aria-label="Escavação na areia">${plots}</div>`;
  }

  function orderPiece(s,i,token) {
    const v = s.game.items[i];
    if (i < s.done) return `<span class="v3-order-piece">${token(v)}</span>`;
    return `<span class="v3-order-number" aria-hidden="true">${i+1}</span>`;
  }

  function orderBoard(s,{token,tile,esc}) {
    const g = s.game;
    const slots = g.items.map((v,i) => `<div class="order-slot ${i<s.done?'placed':i===s.done?'next':''}" data-order-slot="${i}" style="--slot-color:${v.color};--slot-size:${v.size??1}" aria-label="Posição ${i+1}${i<s.done?`, ${esc(v.label)}`:''}">${orderPiece(s,i,token)}</div>`).join('');
    const pieces = s.order.map(i => tile(g.items[i],`data-order="${i}" ${i<s.done?'disabled':''}`,i<s.done?'matched':'',false)).join('');
    return `<div class="order-stage v3-order ${esc(g.theme)}" role="group" aria-label="Ordem das peças">${slots}</div><div class="piece-row order-tray v3-order-tray" role="group" aria-label="Peças para ordenar">${pieces}</div>`;
  }

  function growBoard(s,{token,esc}) {
    const g = s.game;
    const total = waterings(g);
    const pots = g.colors.map((color,i) => {
      const n = s.growth[i];
      const plant = g.plants?.[i];
      return `<button class="grow-pot stage-${stage(n,total)}" data-grow="${i}" ${n===total?'disabled':''}
        style="--flower:${color};--growth:${n/total}"
        aria-label="${n===total?`Vaso ${i+1} com ${esc(plant?.label||'flor')}`:`Regar vaso ${i+1}, ${n} de ${total} regas`}">
        <span class="grow-flower" aria-hidden="true"><span class="stem"></span><span class="leaf one"></span><span class="leaf two"></span>
          <span class="petals${plant?' surprise':''}">${plant?token(plant):''}</span></span>
        <span class="grow-base" aria-hidden="true"></span><span class="grow-dirt" aria-hidden="true"></span>
        <span class="grow-water" aria-hidden="true">${token(g.token)}</span>
        ${units(n,total,'water-units')}
      </button>`;
    }).join('');
    return `<div class="grow-garden v3-garden" role="group" aria-label="${g.plants?'Jardim de surpresas':'Jardim de flores'}" style="grid-template-columns:repeat(${g.colors.length},minmax(0,1fr))">${pots}</div>`;
  }

  function sortLabel(g,i) {
    return g.sortBy ? g.bins[i].label : i ? 'Mar' : 'Lixeira';
  }

  function sortBoard(s,{token,tile,esc}) {
    const g = s.game;
    const cards = s.cards.map(c => {
      const matched = s.matched.includes(c.id);
      const selected = s.selected === c.id && !matched;
      const v = g.sortBy === 'color' ? {...c.v,art:c.v.label,label:`${c.v.label}, ${g.bins[c.v.bin].label}`} : c.v;
      return tile(v,`data-sort-item="${c.id}" aria-pressed="${selected}" ${matched?'disabled':''}`,matched?'matched':selected?'selected':'',false);
    }).join('');
    const bins = g.bins.map((v,i) => {
      const inBin = s.cards.filter(c => c.v.bin === i);
      const label = esc(sortLabel(g,i));
      const count = inBin.filter(c => s.matched.includes(c.id)).length;
      return `<button class="sort-bin bin-${i}" data-bin="${i}" aria-label="${label}, ${count} de ${inBin.length}" style="--bin-color:${v.color}">
        <span class="sort-icon">${token(v)}</span><span class="v3-bin-name">${label}</span>${units(count,inBin.length,'bin-units')}
      </button>`;
    }).join('');
    return `<div class="sort-tray v3-sort-tray ${g.sortBy==='color'?'by-color':''}" role="group" aria-label="Figuras para separar" style="--sort-items:${s.cards.length}">${cards}</div>
      <div class="sort-bins v3-bins sort-${g.sortBy??'habitat'}" role="group" aria-label="Destinos">${bins}</div>`;
  }

  function legalMove(s,id) {
    return id >= 0 && id < 9 && !s.game.blocked.includes(id)
      && Math.abs(id%3-s.pos%3) + Math.abs(Math.floor(id/3)-Math.floor(s.pos/3)) === 1;
  }

  function navCell(s,i,esc) {
    const g = s.game;
    const here = s.pos === i;
    const goal = i === g.route.at(-1);
    const next = g.route[s.done] === i;
    const blocked = g.blocked.includes(i);
    const visited = s.navVisited.has(i);
    const classNames = ['nav-cell',blocked&&'blocked',goal&&'nav-goal',next&&'nav-next',here&&'nav-here',visited&&'nav-visited'].filter(Boolean).join(' ');
    const label = here ? esc(g.token.label) : goal ? `Chegada de ${esc(g.goal.label)}` : blocked ? 'Casa bloqueada' : `Casa ${i+1}`;
    return {classNames,label:`${label}${next?', próximo passo':''}`,here,goal,blocked};
  }

  function navigateBoard(s,{token,esc}) {
    const g = s.game;
    const cells = Array.from({length:9},(_,i) => {
      const c = navCell(s,i,esc);
      return `<button class="${c.classNames}" data-nav-cell="${i}" ${c.blocked?'disabled':''} aria-label="${c.label}">
        <span class="v3-nav-trail" aria-hidden="true"></span>${c.goal?`<span class="v3-nav-goal">${token(g.goal)}</span>`:''}
        ${c.here?`<span class="v3-nav-actor">${token(g.token)}</span>`:''}</button>`;
    }).join('');
    const controls = directions.map(([d,icon,label]) => `<button class="nav-arrow ${d}" data-nav-dir="${d}"
      ${legalMove(s,navDest(s,d))?'':'disabled'} aria-label="${label}">${icon}</button>`).join('');
    return `<div class="navigate-layout v3-navigate"><div class="navigate-grid" role="group" aria-label="Caminho de ${esc(g.token.label)}">${cells}</div>
      <div class="nav-controls" role="group" aria-label="Controles de direção">${controls}</div></div>`;
  }

  function traceBoard(s,{token,esc}) {
    const g = s.game;
    const points = tracePoints(g);
    const path = points.map(p => p.join(',')).join(' ');
    const segments = points.slice(1).map((p,i) =>
      `<line class="v3-trace-segment${i+1<s.done?' traced':''}" data-trace-segment="${i+1}" x1="${points[i][0]}" y1="${points[i][1]}" x2="${p[0]}" y2="${p[1]}" />`).join('');
    const nodes = points.map(([x,y],i) => {
      const end = i === points.length-1;
      const label = end ? esc(g.goal.label) : `${esc(g.marker?.label||'Estrela')} ${i+1}`;
      const artwork = end ? token(g.goal) : g.marker ? token(g.marker) : '<span aria-hidden="true">★</span>';
      return `<button class="trace-node ${i<s.done?'visited':i===s.done?'next':'waiting'}${end?' trace-end':''}" data-trace="${i}" style="--x:${x}%;--y:${y}%" aria-label="${label}" ${i<s.done?'disabled':''} ${i===s.done?'aria-current="step"':''}>
        <span class="v3-trace-art">${artwork}</span><span class="v3-trace-check" aria-hidden="true">${check}</span>
      </button>`;
    }).join('');
    const [x,y] = points[Math.min(points.length-1,Math.max(0,s.done-1))];
    return `<div class="trace-map v3-trace" role="group" aria-label="Caminho de ${esc(g.token.label)}">
      <svg class="v3-trace-thread" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${path}" />${segments}</svg>
      ${nodes}<span class="v3-trace-actor${s.done?' rolling':''}" style="--x:${x}%;--y:${y}%" aria-hidden="true">${token(g.token)}</span>
    </div><div class="trace-caption v3-trace-caption">${token(g.token)} <span>${esc(g.caption??'Até a Lua!')}</span> ${token(g.goal)}</div>`;
  }

  function board(s,helpers) {
    switch (s.game.mode) {
      case 'paint': return paintBoard(s,helpers.token);
      case 'dig': return digBoard(s,helpers);
      case 'order': return orderBoard(s,helpers);
      case 'grow': return growBoard(s,helpers);
      case 'sort': return sortBoard(s,helpers);
      case 'navigate': return navigateBoard(s,helpers);
      case 'trace': return traceBoard(s,helpers);
      default: return null;
    }
  }

  function play(ctx,kind,volume) {
    if (ctx.cue) ctx.cue(kind,{volume});
    else ctx.playSignal(kind);
  }

  function progress(ctx,button,message,sound) {
    const s = ctx.state;
    ctx.step(button,false,{message,sound});
    const pill = ctx.app.querySelector('.play-right .pill');
    if (pill) {
      pill.textContent = `⭐ ${s.done}/${s.total}`;
      pill.setAttribute('aria-label',`${s.done} de ${s.total}`);
    }
    ctx.app.querySelectorAll('.play-progress .dot').forEach((dot,i) => {
      dot.classList.toggle('filled',i<s.done);
      dot.classList.toggle('just-earned',i===s.done-1);
    });
    ctx.app.querySelectorAll('.guided').forEach(el => el.classList.remove('guided'));
  }

  function paintScene(ctx,button,kind,clientX,clientY) {
    ctx.scene?.(kind,button,{clientX,clientY,color:ctx.state.game.palette[ctx.state.paintColor]});
  }

  function updateUnits(control,count) {
    control.querySelectorAll('.v3-units i').forEach((unit,i) => unit.classList.toggle('filled',i<count));
  }

  function pulse(node,frames,options) {
    if (!node || reducedMotion()) return;
    node.animate?.(frames,options);
  }

  function particles(control,kind) {
    if (reducedMotion()) return;
    control.querySelector('.v3-particles')?.remove();
    const group = document.createElement('span');
    group.className = `v3-particles ${kind}`;
    group.setAttribute('aria-hidden','true');
    for (let i=0;i<5;i++) {
      const particle = document.createElement('i');
      particle.style.setProperty('--dx',`${(i-2)*15}px`);
      particle.style.setProperty('--dy',`${-17-(i%3)*8}px`);
      particle.style.setProperty('--delay',`${i*18}ms`);
      group.append(particle);
    }
    control.append(group);
    setTimeout(() => group.remove(),530);
  }

  function fly(token,from,to) {
    if (!token || !from || !to || reducedMotion() || !token.animate) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const ghost = document.createElement('span');
    ghost.className = 'v3-flight';
    ghost.setAttribute('aria-hidden','true');
    const size = Math.min(a.width,a.height,90);
    ghost.style.cssText = `left:${a.x+a.width/2}px;top:${a.y+a.height/2}px;font-size:${size}px`;
    ghost.append(token.cloneNode(true));
    document.body.append(ghost);
    const dx = b.x+b.width/2-a.x-a.width/2, dy = b.y+b.height/2-a.y-a.height/2;
    const anim = ghost.animate([
      {transform:'translate(-50%,-50%) scale(.82)',opacity:1},
      {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.66)`,opacity:.5}
    ],{duration:260,easing:'cubic-bezier(.25,.7,.49,1)'});
    anim.finished.then(() => ghost.remove(),() => ghost.remove());
  }

  function setPaint(ctx,button,clientX,clientY,rect,line=false) {
    if (!rect.width || !rect.height) return;
    const s = ctx.state;
    const p = {
      x:clamp((clientX-rect.left)/rect.width*100,2,98),
      y:clamp((clientY-rect.top)/rect.height*100,3,97),
      color:s.game.palette[s.paintColor],size:line||s.game.brush==='line'?19:39,line,
      shape:s.game.brush==='stamp'||(!s.game.brush&&!line&&s.done%3===0)
    };
    s.paintPoints.push(p);
    button.querySelector('.paint-start')?.remove();
    button.insertAdjacentHTML('beforeend',paintMark(p));
    if (s.paintPoints.length>420) {
      s.paintPoints.shift();
      button.querySelector('.paint-mark')?.remove();
    }
  }

  function paintColor(ctx,button) {
    const s = ctx.state;
    const selected = Number(button.dataset.paintColor);
    if (selected === s.paintColor) return;
    s.paintColor = selected;
    ctx.app.querySelectorAll('[data-paint-color]').forEach((el,i) => {
      el.classList.toggle('chosen',i===selected);
      el.setAttribute('aria-pressed',i===selected);
    });
    ctx.app.querySelector('[data-paint-pad]').style.setProperty('--current-ink',s.game.palette[selected]);
    paintScene(ctx,button,'paint-color');
    play(ctx,'tap',.63);
  }

  function digHit(ctx,button) {
    if (!button || button.disabled || ctx.state.busy) return;
    const s = ctx.state, id = Number(button.dataset.dig), total = digDepth(s.game);
    if (gesture?.visited.has(id) || s.digs[id] >= total) return;
    gesture?.visited.add(id);
    const n = ++s.digs[id];
    button.classList.remove('stage-0','stage-1');
    button.classList.add(`stage-${stage(n,total)}`);
    button.style.setProperty('--cut',n/total);
    updateUnits(button,n);
    particles(button,'sand');
    ctx.scene?.('dig-layer',button,{layer:n,total});
    if (n < total) {
      button.setAttribute('aria-label',`Montinho ${id+1}, ${total-n} ${total-n===1?'camada':'camadas'} de areia`);
      play(ctx,'slide',.68);
      return;
    }
    button.disabled = true;
    button.setAttribute('aria-label',s.game.items[id].label);
    progress(ctx,button,`Você encontrou: ${s.game.items[id].label}!`,'xylophone');
  }

  function placeOrder(ctx,id,button,keyboard) {
    const s = ctx.state;
    if (id !== s.done) {
      ctx.wrong(button);
      return;
    }
    const slot = ctx.app.querySelector(`[data-order-slot="${id}"]`);
    if (!ctx.scene?.('order-carry',slot,{source:button})) fly(button.querySelector('.token'),button,slot);
    button.classList.add('matched');
    button.disabled = true;
    const tower = s.game.theme === 'stack';
    progress(ctx,slot,tower?'Mais uma peça na torre!':'Peça no lugar certo!','place');
    slot.classList.replace('next','placed');
    slot.setAttribute('aria-label',`Posição ${id+1}, ${s.game.items[id].label}`);
    slot.innerHTML = orderPiece(s,id,ctx.token);
    const next = ctx.app.querySelector(`[data-order-slot="${s.done}"]`);
    next?.classList.add('next');
    if (keyboard && !s.busy) ctx.app.querySelector('[data-order]:enabled')?.focus();
  }

  function plant(ctx,id,button,keyboard) {
    const s = ctx.state, g = s.game, total = waterings(g);
    if (s.growth[id] >= total) return;
    const n = ++s.growth[id];
    button.classList.remove('stage-0','stage-1');
    button.classList.add(`stage-${stage(n,total)}`);
    button.style.setProperty('--growth',n/total);
    updateUnits(button,n);
    particles(button,'drops');
    ctx.scene?.('grow-water',button,{watering:n,total});
    if (n < total) {
      button.setAttribute('aria-label',`Regar vaso ${id+1}, ${n} de ${total} regas`);
      play(ctx,'rain',.65);
      return;
    }
    button.disabled = true;
    const name = g.plants?.[id]?.label ?? 'flor';
    button.setAttribute('aria-label',`Vaso ${id+1} com ${name}`);
    progress(ctx,button,g.plants?`Olha o que cresceu: ${name}!`:'Uma flor se abriu!','bird');
    if (keyboard && !s.busy) ctx.app.querySelector('[data-grow]:enabled')?.focus();
  }

  function selectCard(ctx,id) {
    const s = ctx.state;
    s.selected = id;
    ctx.app.querySelectorAll('[data-sort-item]').forEach(el => {
      const selected = id !== null && Number(el.dataset.sortItem) === id;
      el.classList.toggle('selected',selected);
      el.setAttribute('aria-pressed',selected);
    });
    ctx.app.querySelector('.v3-bins')?.classList.toggle('has-selection',id!==null);
  }

  function chooseBin(ctx,id,button,keyboard=false,origin=null) {
    const s = ctx.state;
    if (s.selected === null || s.busy) return;
    const card = s.cards.find(c => c.id === s.selected);
    if (!card || s.matched.includes(card.id)) return;
    if (card.v.bin !== id) {
      const source = ctx.app.querySelector(`[data-sort-item="${card.id}"]`);
      if (source) ctx.scene?.('sort-pick',source);
      ctx.wrong(button);
      return;
    }
    const source = ctx.app.querySelector(`[data-sort-item="${card.id}"]`);
    if (!ctx.scene?.('sort-deliver',button,{source:source||origin})) fly(source?.querySelector('.token'),origin||source,button);
    s.matched.push(card.id);
    selectCard(ctx,null);
    if (source) {
      source.classList.add('matched');
      source.disabled = true;
    }
    const inBin = s.cards.filter(c => c.v.bin === id);
    const count = inBin.filter(c => s.matched.includes(c.id)).length;
    button.setAttribute('aria-label',`${sortLabel(s.game,id)}, ${count} de ${inBin.length}`);
    updateUnits(button,count);
    pulse(button.querySelector('.sort-icon'),[{transform:'scale(.87)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:310});
    progress(ctx,button,`Foi para o lugar certo!`,s.game.sortBy?'bubble':id?'waves':'place');
    if (keyboard && !s.busy) ctx.app.querySelector('[data-sort-item]:enabled')?.focus();
  }

  function navigate(ctx,id,button,keyboard) {
    const s = ctx.state;
    if (s.busy || id === s.pos) return;
    if (!legalMove(s,id)) {
      ctx.wrong(button);
      return;
    }
    const actor = ctx.app.querySelector('.v3-nav-actor');
    const source = actor?.parentElement;
    const from = actor?.getBoundingClientRect();
    const correct = id === s.game.route[s.done];
    const arrived = id === s.game.route.at(-1);
    s.pos = id;
    s.navVisited.add(id);
    const target = ctx.app.querySelector(`[data-nav-cell="${id}"]`);
    if (correct) progress(ctx,target,arrived?'Você chegou!':'Mais uma casa no caminho!',arrived?'bell':'tap');
    else play(ctx,'tap',.53);
    ctx.app.querySelectorAll('[data-nav-cell]').forEach((el,i) => {
      const c = navCell(s,i,String);
      el.className = c.classNames;
      el.setAttribute('aria-label',c.label);
    });
    ctx.app.querySelectorAll('[data-nav-dir]').forEach(b => {
      b.disabled = !legalMove(s,navDest(s,b.dataset.navDir));
    });
    if (actor && target) {
      actor.getAnimations?.().forEach(anim => anim.cancel());
      target.append(actor);
      const to = actor.getBoundingClientRect();
      if (from) pulse(actor,[{transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(.93)`},{transform:'translate(0,0) scale(1)'}],{duration:225,easing:'ease-out'});
    }
    ctx.scene?.('navigate-step',target,{source,correct,arrived:correct&&arrived});
    if (keyboard && button.disabled && !s.busy) (ctx.app.querySelector('.nav-next')||target)?.focus();
  }

  function traceHit(ctx,button,keyboard=false) {
    if (!button || button.disabled || ctx.state.busy) return;
    const s = ctx.state, id = Number(button.dataset.trace);
    if (id !== s.done) {
      if (keyboard) ctx.wrong(button);
      return;
    }
    const final = id === s.total-1;
    progress(ctx,button,final?'Você chegou ao fim do caminho!':'Marca alcançada!',final?'bell':'xylophone');
    button.disabled = true;
    button.classList.replace('next','visited');
    button.removeAttribute('aria-current');
    ctx.app.querySelector(`[data-trace-segment="${id}"]`)?.classList.add('traced');
    const next = ctx.app.querySelector(`[data-trace="${s.done}"]`);
    next?.classList.replace('waiting','next');
    next?.setAttribute('aria-current','step');
    const actor = ctx.app.querySelector('.v3-trace-actor');
    const [x,y] = tracePoints(s.game)[id];
    ctx.scene?.('trace-step',button,{x,y,final,index:id});
    actor.classList.add('rolling');
    if (!actor.hasAttribute('data-v3-path')) {
      actor.style.setProperty('--x',`${x}%`);
      actor.style.setProperty('--y',`${y}%`);
    }
    if (keyboard) next?.focus();
  }

  function click(ctx,button,e) {
    const s = ctx.state, d = button.dataset, keyboard = e.detail === 0;
    if (!modes.has(s.game.mode)) return false;
    if (d.paintColor !== undefined) { paintColor(ctx,button); return true; }
    if (d.paintPad !== undefined) {
      if (keyboard) {
        const rect = button.getBoundingClientRect();
        const x = rect.left+rect.width*(.25+(s.done*.14)% .60), y = rect.top+rect.height*(.35+(s.done*.11)% .40);
        setPaint(ctx,button,x,y,rect);
        paintScene(ctx,button,'paint-tap',x,y);
        progress(ctx,button,'Mais cor na pintura!',s.game.brush==='stamp'?'pop':'slide');
      }
      return true;
    }
    if (d.dig !== undefined) {
      if (keyboard) {
        digHit(ctx,button);
        if (button.disabled && !s.busy) ctx.app.querySelector('[data-dig]:enabled')?.focus();
      }
      return true;
    }
    if (d.order !== undefined) { placeOrder(ctx,Number(d.order),button,keyboard); return true; }
    if (d.grow !== undefined) { plant(ctx,Number(d.grow),button,keyboard); return true; }
    if (d.sortItem !== undefined) {
      if (!keyboard && lastSortDrag?.button === button && performance.now()-lastSortDrag.time < 300) return true;
      const id = Number(d.sortItem);
      selectCard(ctx,s.selected===id?null:id);
      ctx.scene?.(s.selected===null?'sort-clear':'sort-pick',button);
      play(ctx,'tap',.62);
      return true;
    }
    if (d.bin !== undefined) { chooseBin(ctx,Number(d.bin),button,keyboard); return true; }
    if (d.navCell !== undefined) { navigate(ctx,Number(d.navCell),button,keyboard); return true; }
    if (d.navDir !== undefined) { navigate(ctx,navDest(s,d.navDir),button,keyboard); return true; }
    if (d.trace !== undefined) {
      if (keyboard) traceHit(ctx,button,true);
      return true;
    }
    return false;
  }

  function cancelGesture() {
    const active = gesture;
    gesture = null;
    if (!active) return;
    active.ghost?.remove();
    active.hover?.classList.remove('v3-bin-hover');
    active.capture.classList.remove('v3-dragging','v3-painting');
    if (active.capture.hasPointerCapture(active.pointer)) active.capture.releasePointerCapture(active.pointer);
  }

  function pointerDown(ctx,e) {
    const s = ctx.state;
    if (s.busy || e.button !== 0 || !e.isPrimary) return false;
    const paint = e.target.closest('[data-paint-pad]');
    const dig = e.target.closest('.dig-board');
    const trace = e.target.closest('.trace-map');
    const sort = e.target.closest('[data-sort-item]:enabled');
    const capture = paint || dig || trace || sort;
    if (!capture) return false;
    cancelGesture();
    gesture = {kind:paint?'paint':dig?'dig':trace?'trace':'sort',pointer:e.pointerId,capture,visited:new Set(),x:e.clientX,y:e.clientY};
    if (sort) {
      lastSortDrag = null;
      return true;
    }
    try { capture.setPointerCapture(e.pointerId); } catch {}
    e.preventDefault();
    if (paint) {
      gesture.rect = paint.getBoundingClientRect();
      paint.classList.add('v3-painting');
      setPaint(ctx,paint,e.clientX,e.clientY,gesture.rect);
      paintScene(ctx,paint,'paint-start',e.clientX,e.clientY);
    } else if (dig) digHit(ctx,e.target.closest('[data-dig]'));
    else traceHit(ctx,e.target.closest('[data-trace]'));
    return true;
  }

  function binAt(x,y) {
    return document.elementFromPoint(x,y)?.closest('[data-bin]') ?? null;
  }

  function moveSort(ctx,e,g) {
    if (!g.ghost) {
      if (Math.hypot(e.clientX-g.x,e.clientY-g.y) < 12) return;
      g.ghost = document.createElement('span');
      g.ghost.className = 'v3-sort-ghost';
      g.ghost.setAttribute('aria-hidden','true');
      g.ghost.style.fontSize = `${Math.min(g.capture.clientWidth,g.capture.clientHeight,90)}px`;
      g.ghost.append(g.capture.querySelector('.token').cloneNode(true));
      document.body.append(g.ghost);
      g.capture.classList.add('v3-dragging');
      try { g.capture.setPointerCapture(e.pointerId); } catch {}
      selectCard(ctx,Number(g.capture.dataset.sortItem));
      play(ctx,'tap',.62);
    }
    e.preventDefault();
    g.ghost.style.left = `${e.clientX}px`;
    g.ghost.style.top = `${e.clientY}px`;
    ctx.scene?.('sort-follow',g.capture,{clientX:e.clientX,clientY:e.clientY});
    const bin = binAt(e.clientX,e.clientY);
    if (g.hover !== bin) {
      g.hover?.classList.remove('v3-bin-hover');
      bin?.classList.add('v3-bin-hover');
      g.hover = bin;
    }
  }

  function pointerMove(ctx,e) {
    if (!gesture || gesture.pointer !== e.pointerId) return false;
    if (ctx.state.busy) return true;
    const g = gesture;
    if (g.kind === 'sort') {
      moveSort(ctx,e,g);
      return true;
    }
    e.preventDefault();
    if (g.kind === 'paint' && ctx.state.game.brush === 'stamp') return true;
    const x = g.kind==='paint'?clamp(e.clientX,g.rect.left,g.rect.right):e.clientX;
    const y = g.kind==='paint'?clamp(e.clientY,g.rect.top,g.rect.bottom):e.clientY;
    const distance = Math.hypot(x-g.x,y-g.y);
    if (g.kind==='paint' && distance < 6) return true;
    const samples = Math.max(1,Math.min(100,Math.ceil(distance/(g.kind==='paint'?8:14))));
    for (let i=1;i<=samples && !ctx.state.busy;i++) {
      const sampleX = g.x+(x-g.x)*i/samples, sampleY = g.y+(y-g.y)*i/samples;
      if (g.kind==='paint') setPaint(ctx,g.capture,sampleX,sampleY,g.rect,true);
      else {
        const target = document.elementFromPoint(sampleX,sampleY);
        if (g.kind==='dig') digHit(ctx,target?.closest('[data-dig]'));
        else traceHit(ctx,target?.closest('[data-trace]'));
      }
    }
    g.x = x;
    g.y = y;
    if (g.kind === 'paint') paintScene(ctx,g.capture,'paint-follow',x,y);
    return true;
  }

  function pointerUp(ctx,e,cancel=false) {
    if (!gesture || gesture.pointer !== e.pointerId) return false;
    const g = gesture;
    if (g.kind==='sort') {
      if (g.ghost) {
        const target = cancel?null:binAt(e.clientX,e.clientY);
        lastSortDrag = {button:g.capture,time:performance.now()};
        if (target) chooseBin(ctx,Number(target.dataset.bin),target,false,g.ghost);
        else if (cancel) {
          selectCard(ctx,null);
          ctx.scene?.('sort-clear',g.capture);
        } else ctx.scene?.('sort-pick',g.capture);
        e.preventDefault();
      }
    } else {
      e.preventDefault();
      if (g.kind==='paint') ctx.scene?.('paint-end',g.capture);
      if (g.kind==='paint' && !cancel && !ctx.state.busy) {
        progress(ctx,g.capture,'Mais cor na pintura!',ctx.state.game.brush==='stamp'?'pop':'slide');
      }
    }
    cancelGesture();
    return true;
  }

  function guide(s) {
    switch (s.game.mode) {
      case 'order': return `[data-order="${s.done}"]`;
      case 'sort': {
        const card = s.cards.find(c => c.id === s.selected);
        return card ? `[data-bin="${card.v.bin}"]` : '';
      }
      case 'navigate': return `[data-nav-cell="${s.game.route[s.done]}"]`;
      case 'trace': return `[data-trace="${s.done}"]`;
      default: return '';
    }
  }

  window.STELLA_V3 = {init,board,click,pointerDown,pointerMove,pointerUp,cancelGesture,chooseBin,guide,hintText};
})();
