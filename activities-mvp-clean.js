/* Original cooperative cleaning and care games. */
(() => {
  'use strict';

  const modes = new Set(['wash','care']);
  const prop = (label,emoji,color) => ({label,emoji,color});
  const sponge = prop('esponja','🧽','#ffd76a');
  const cloth = prop('pano seco','🧻','#9ed8e9');
  const water = prop('água','💧','#8dd7f5');
  const snack = prop('lanche','🍎','#f7b3ac');
  const brush = prop('escova macia','🪥','#abddac');
  const blanket = prop('cobertor','🧣','#e5a6cd');
  const cushion = prop('almofada','🛏️','#bfbaf0');
  const lamp = prop('lanterna','🔦','#fada83');
  const props = {water,snack,brush,blanket,cushion,lamp};
  snack.art='maçã';
  const thanks={water:'Que fresquinho!',snack:'Que delícia!',brush:'Sem poeira!',lamp:'Agora dá para ver!',cushion:'Que macio!',blanket:'Que quentinho!'};
  const dirt = [[22,35],[51,60],[78,33]];
  const splashes = [[16,58],[34,27],[50,64],[67,29],[84,57]];
  const tasks = (entries) => entries.map(([prompt,clue,answer,options])=>({prompt,clue,answer,options}));

  window.WORLDS.forEach((world,index)=>{
    const {place,setting,vehicle,friend,items} = window.STELLA_THEMES[index];
    const visits = [
      {
        mode:'wash',title:`Manchinhas de ${vehicle.label}`,
        prompt:`${setting}, passe a esponja nas três manchas do veículo.`,
        token:vehicle,spots:dirt,tools:[sponge]
      },
      {
        mode:'wash',title:`Lavagem e secagem de ${items[0].label}`,
        prompt:'Passe a esponja nas cinco marcas. Depois use o pano seco nas gotas.',
        token:items[0],spots:splashes,tools:[sponge,cloth]
      },
      {
        mode:'care',title:`Pedidos de ${friend.label}`,
        prompt:`${setting}, ajude com o pedido de cada vez.`,
        token:friend,tasks:tasks([
          ['A boca está seca. O que podemos oferecer?','🥤','water',['water','snack','brush']],
          ['A barriga está roncando. O que podemos oferecer?','💭','snack',['water','snack','brush']],
          ['A roupa ficou com poeira. O que ajuda a tirar?','🪶','brush',['water','snack','brush']]
        ])
      },
      {
        mode:'care',title:`Hora de descansar com ${friend.label}`,
        prompt:`${setting}, prepare um cantinho para descansar.`,
        token:friend,tasks:tasks([
          ['Está escuro. O que ajuda a enxergar o caminho?','🌙','lamp',['blanket','lamp','cushion','snack']],
          ['Onde podemos apoiar a cabeça para descansar?','💤','cushion',['blanket','lamp','cushion','snack']],
          ['Está frio. O que ajuda a ficar quentinho?','❄️','blanket',['blanket','lamp','cushion','snack']],
          ['E se der fome antes de dormir?','💭','snack',['blanket','lamp','cushion','snack']]
        ])
      }
    ];
    visits.forEach((game,i)=>{
      const variant = i%2+1;
      world.games.push({...game,variant,progressId:`${world.id}-${game.mode}-${variant}`});
    });
  });
  Object.assign(window.GAME_ICONS,{wash:'🧽',care:'💛'});

  const hintText = {
    wash:'Toque ou deslize pelas marcas até limpar.',
    care:'Escolha um objeto que ajuda no pedido.'
  };
  let gesture = null;

  function init(s,shuffle) {
    const g=s.game;
    if(!modes.has(g.mode))return false;
    if(g.mode==='wash'){
      s.total=g.spots.length;
      s.washSpots=g.spots.map(()=>0);
      s.washTool=0;
    }else{
      s.total=g.tasks.length;
      s.careOptions=g.tasks.map(task=>shuffle(task.options));
    }
    return true;
  }

  function prompt(s) {
    const g=s.game;
    if(g.mode==='wash'&&g.tools.length===2){
      if(s.washTool===1)return 'Deslize o pano seco pelas gotas.';
      if(s.washSpots.every(n=>n>0))return 'Agora escolha o pano seco.';
    }
    return g.mode==='care' ? (g.tasks[s.done]?.prompt??g.prompt) : null;
  }

  function washLabel(stage,id,required) {
    if(stage===required)return `Marca ${id+1} limpa`;
    return stage===0 ? `Mancha ${id+1}` : `Gota ${id+1}`;
  }

  function mark(stage,required) {
    return stage===required?'✦':stage===0?'●':'💧';
  }

  function washBoard(s,{token,esc}) {
    const g=s.game,required=g.tools.length;
    return `<div class="clean-tools" aria-label="Ferramentas de limpeza">
      ${g.tools.map((tool,i)=>`<button type="button" data-clean-tool="${i}" class="clean-tool ${s.washTool===i?'active':''}" aria-pressed="${s.washTool===i}">
        ${token(tool)} <span>${esc(tool.label)}</span>
      </button>`).join('')}
    </div>
    <div class="clean-pad" data-clean-pad aria-label="Área da limpeza">
      <div class="clean-object" aria-hidden="true">${token(g.token)}</div>
      ${g.spots.map(([x,y],i)=>{
        const stage=s.washSpots[i],label=washLabel(stage,i,required);
        return `<button type="button" class="clean-spot stage-${stage}" data-clean-spot="${i}"
          style="--x:${x}%;--y:${y}%" aria-label="${esc(label)}" ${stage===required?'disabled':''}>
          ${mark(stage,required)}
        </button>`;
      }).join('')}
      <span class="clean-wiper" aria-hidden="true">${token(g.tools[s.washTool])}</span>
    </div>`;
  }

  function careBoard(s,{token,tile,esc}) {
    const g=s.game,task=g.tasks[s.done];
    const completed=g.tasks.slice(0,s.done);
    const mood=g.variant===2?(s.done?'lit':'night'):'day';
    return `<div class="care-recipient ${mood}" aria-label="${esc(g.token.label)}">
      ${token(g.token)}${task?`<span class="care-clue" aria-hidden="true">${task.clue}</span>`:''}
      <span class="care-keepsakes" aria-hidden="true">${completed.map(t=>`<span>${token(props[t.answer])}</span>`).join('')}</span>
    </div>
    <div class="choice-grid care-options" style="--care-count:${task?.options.length||1}" aria-label="Objetos para ajudar">
      ${(s.careOptions[s.done]??[]).map(key=>tile(props[key],`data-care-item="${key}"`)).join('')}
    </div>`;
  }

  function board(s,view) {
    if(s.game.mode==='wash')return washBoard(s,view);
    if(s.game.mode==='care')return careBoard(s,view);
    return null;
  }

  function writeProgress(ctx) {
    const {app,state:s}=ctx;
    const pill=app.querySelector('.play-right .pill');
    if(pill){
      pill.textContent=`⭐ ${s.done}/${s.total}`;
      pill.setAttribute('aria-label',`${s.done} de ${s.total}`);
    }
    app.querySelectorAll('.play-progress .dot').forEach((dot,i)=>dot.classList.toggle('filled',i<s.done));
  }

  function washSpot(ctx,button) {
    const s=ctx.state;
    if(!button||button.disabled||s.busy)return;
    const id=Number(button.dataset.cleanSpot),stage=s.washSpots[id],required=s.game.tools.length;
    if(stage>=required)return;
    if(stage!==s.washTool){
      if(!gesture||!gesture.moving)ctx.feedback(stage===0?'Use a esponja na mancha.':'Use o pano seco na gota.',button,false);
      return;
    }
    const next=++s.washSpots[id];
    ctx.scene?.('scrub',button,{tool:s.washTool});
    button.classList.replace(`stage-${stage}`,`stage-${next}`);
    button.setAttribute('aria-label',washLabel(next,id,required));
    button.textContent=mark(next,required);
    if(next===required){
      button.disabled=true;
      ctx.step(button,false,s.done===s.total-1?'Tudo limpo!':stage===0?'Mancha removida!':'Gota seca!');
      writeProgress(ctx);
    }else if(s.washSpots.every(n=>n>0)){
      ctx.app.querySelector('[data-clean-tool="1"]')?.classList.add('next-tool');
      ctx.feedback('Agora escolha o pano seco.',button,true);
      ctx.say('Agora escolha o pano seco.');
    }else ctx.cue?.('bubble');
  }

  function selectTool(ctx,tool) {
    const keyboard=tool.matches(':focus-visible');
    ctx.state.washTool=Number(tool.dataset.cleanTool);
    ctx.cue?.('tap');
    ctx.render();
    ctx.scene?.('tool-ready',ctx.app.querySelector('.clean-tool.active'));
    if(keyboard)ctx.app.querySelector('.clean-tool.active')?.focus();
  }

  function click(ctx,button,event) {
    const {state:s}=ctx,data=button.dataset;
    if(s.game.mode==='wash'){
      if(data.cleanTool!==undefined){
        if(!s.busy)selectTool(ctx,button);
        return true;
      }
      if(data.cleanSpot!==undefined){
        if(event.detail===0)washSpot(ctx,button);
        return true;
      }
    }
    if(s.game.mode==='care'&&data.careItem!==undefined){
      if(s.busy)return true;
      if(data.careItem!==s.game.tasks[s.done].answer){
        ctx.wrong(button,s.game.tasks[s.done].prompt);
      }else{
        ctx.step(button,true,thanks[data.careItem]);
        if(!s.busy)ctx.say(prompt(s));
      }
      return true;
    }
    return false;
  }

  function cancelGesture() {
    const active=gesture;
    gesture=null;
    active?.wiper.classList.remove('active');
    if(active?.pad.hasPointerCapture(active.id))active.pad.releasePointerCapture(active.id);
  }

  function pointerDown(ctx,event) {
    if(ctx.state.game.mode!=='wash'||ctx.state.busy||event.button!==0)return false;
    // Touch browsers can suppress the synthesized click immediately after a
    // captured swipe. Select the next tool at touch-down in that case.
    const tool=event.target.closest('[data-clean-tool]');
    if(tool&&event.pointerType==='touch'){
      cancelGesture();event.preventDefault();
      selectTool(ctx,tool);
      return true;
    }
    const pad=event.target.closest('[data-clean-pad]');
    if(!pad)return false;
    cancelGesture();
    const wiper=pad.querySelector('.clean-wiper');
    const spots=Array.from(pad.querySelectorAll('[data-clean-spot]:enabled'),button=>({button,rect:button.getBoundingClientRect()}));
    gesture={pad,id:event.pointerId,spots,wiper,rect:pad.getBoundingClientRect(),x:event.clientX,y:event.clientY};
    wiper.classList.add('active');
    moveWiper(event);
    pad.setPointerCapture(event.pointerId);
    event.preventDefault();
    washSpot(ctx,event.target.closest('[data-clean-spot]'));
    return true;
  }

  function moveWiper(event) {
    const {rect,wiper}=gesture;
    wiper.style.transform=`translate(${event.clientX-rect.left}px,${event.clientY-rect.top}px) translate(-50%,-85%) rotate(-12deg)`;
  }

  function pointerMove(ctx,event) {
    if(!gesture||gesture.id!==event.pointerId)return false;
    event.preventDefault();
    gesture.moving=true;
    moveWiper(event);
    // Project each spot centre onto the stroke, including skipped touch samples.
    const {x,y}=gesture,dx=event.clientX-x,dy=event.clientY-y;
    for(const {button,rect} of gesture.spots){
      const rx=rect.left+rect.width/2-x,ry=rect.top+rect.height/2-y;
      const t=Math.max(0,Math.min(1,(rx*dx+ry*dy)/(dx*dx+dy*dy||1)));
      if(Math.hypot(rx-t*dx,ry-t*dy)<=rect.width/2)washSpot(ctx,button);
    }
    gesture.x=event.clientX;
    gesture.y=event.clientY;
    return true;
  }

  function pointerUp(_ctx,event) {
    if(!gesture||gesture.id!==event.pointerId)return false;
    event.preventDefault();
    cancelGesture();
    return true;
  }

  function guide(s) {
    if(s.game.mode==='care'){
      const answer=s.game.tasks[s.done]?.answer;
      return answer ? `[data-care-item="${answer}"]` : '';
    }
    if(s.game.mode==='wash'){
      const index=s.washSpots.findIndex(stage=>stage===s.washTool);
      return index>=0 ? `[data-clean-spot="${index}"]` : (s.game.tools.length>1?'[data-clean-tool="1"]':'');
    }
    return '';
  }

  window.STELLA_MVP_CLEAN={init,board,click,pointerDown,pointerMove,pointerUp,cancelGesture,guide,hintText,prompt};
})();
