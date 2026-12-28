/* Original shadow challenges and themed journeys. Both modes are data-driven. */
(()=>{
  'use strict';
  const modes=new Set(['shadow','journey']);
  const hintText={shadow:'Observe o contorno e encontre a figura. Também pode arrastar!',journey:'Em cada parada, ajude Stella e Capi com um desafio.'};
  let drag=null;
  const number=n=>({label:String(n),emoji:String(n),color:'#ffe7ad',number:n});
  const itemSize=(v,size,description)=>({...v,art:v.art||v.label,size,label:`${v.label} ${description}`});
  const task=(prompt,options,answer,clue,kind='figure',quantity=0)=>({prompt,options,answer,clue,kind,quantity});
  WORLDS.forEach((w,i)=>{
    const t=STELLA_THEMES[i],[a,b,c,d,e,f]=t.items;
    const journeys=[
      {title:`Passeio de ${t.vehicle.label}`,prompt:`Vamos passear: ${t.setting.toLowerCase()}!`,tasks:[
        task(`Primeira parada: encontre ${a.label}.`,[b,a,c],1,a),
        task(`Quantos desenhos de ${b.label} estão aqui?`,[number(3),number(1),number(2)],2,b,'count',2),
        task(`Qual figura faz par com a sombra?`,[c,e,d],0,c,'shadow'),
        task(`Na chegada, encontre ${t.friend.label}.`,[e,f,t.friend],2,t.friend)
      ]},
      {title:`Entregas em ${t.place.toLowerCase()}`,prompt:`O ${t.vehicle.label} vai ajudar os amigos!`,tasks:[
        task(`Escolha ${d.label} para a primeira entrega.`,[d,f,a],0,d),
        task(`Qual desenho de ${e.label} é maior?`,[itemSize(e,.62,'pequeno'),itemSize(e,1.2,'grande')],1,e,'size'),
        task(`Conte os desenhos de ${f.label} para a próxima parada.`,[number(4),number(2),number(3)],0,f,'count',4),
        task(`Qual tem a sombra de ${t.friend.label}?`,[a,t.friend,t.vehicle],1,t.friend,'shadow'),
        task(`Última entrega! Escolha ${b.label}.`,[c,b,d],1,b)
      ]}
    ];
    [{title:`De quem é a sombra?`,prompt:`${t.setting}, descubra quem combina com o contorno.`,items:[a,b,c]},{title:`Encaixes de sombra em ${t.place.toLowerCase()}`,prompt:'Leve cada figura à sua sombra: toque ou arraste.',items:[d,e,f,t.friend]}].forEach((config,v)=>w.games.push({...config,mode:'shadow',variant:v+1,progressId:`${w.id}-shadow-${v+1}`,token:config.items[0]}));
    journeys.forEach((config,v)=>w.games.push({...config,mode:'journey',variant:v+1,progressId:`${w.id}-journey-${v+1}`,token:t.vehicle}));
  });
  Object.assign(GAME_ICONS,{shadow:'👤',journey:'🚗'});
  function init(s,shuffle){const g=s.game;if(!modes.has(g.mode))return false;s.mvpA={};if(g.mode==='shadow'){s.total=g.items.length;s.mvpA.order=shuffle(g.items.map((_,i)=>i));s.mvpA.choices=shuffle(g.items.map((_,i)=>i));s.mvpA.matched=[];s.mvpA.selected=null;}else{s.total=g.tasks.length;s.mvpA.choices=g.tasks.map(t=>shuffle(t.options.map((_,i)=>i)));}return true;}
  function prompt(s){if(s.game.mode==='journey')return s.game.tasks[Math.min(s.done,s.game.tasks.length-1)].prompt;return null;}
  function shadowBoard(s,{token,tile,esc}) {
    const g=s.game,a=s.mvpA;
    if(g.variant===1){
      const i=a.order[Math.min(s.done,s.total-1)];
      const choices=a.choices.map(j=>{
        const found=a.order.indexOf(j)<s.done;
        return tile(g.items[j],`data-a-shadow-choice="${j}" ${found?'disabled':''}`,found?'a-complete':'',false);
      });
      return `<div class="a-shadow-stand"><span class="abc-beam" aria-hidden="true"></span><span class="a-shadow-model" aria-label="Sombra a identificar">${token(g.items[i])}</span></div><div class="a-choice-row">${choices.join('')}</div>`;
    }
    const pieces=a.choices.map(i=>tile(g.items[i],`data-a-piece="${i}" aria-pressed="${a.selected===i}" ${a.matched.includes(i)?'disabled':''}`,a.matched.includes(i)?'matched':a.selected===i?'selected':'',false));
    const targets=a.order.map(i=>{
      const filled=a.matched.includes(i);
      return `<button class="a-slot ${filled?'filled':''} ${a.last===i?'just-fit':''}" data-a-target="${i}" aria-label="Sombra de ${esc(g.items[i].label)}" ${filled?'disabled':''}><span class="${filled?'':'a-shadow-model'}">${token(g.items[i])}</span>${filled?'<small aria-hidden="true">✓</small>':''}</button>`;
    });
    return `<div class="a-match-stage"><div class="a-choice-row a-shadow-tray" aria-label="Figuras">${pieces.join('')}</div><div class="a-choice-row a-shadow-tray" aria-label="Sombras">${targets.join('')}</div></div>`;
  }

  function journeyBoard(s,{token,tile}) {
    const g=s.game,index=Math.min(s.done,s.total-1),t=g.tasks[index];
    const route=g.tasks.map((_,i)=>{
      const marker=i===index?token(g.token):i<s.done?'✓':i===s.total-1?token({label:'bandeirinha'}):'•';
      return `<div class="a-stop ${i===index?'current':i<s.done?'visited':''}" ${i===s.done?'aria-current="step"':''}><span class="a-stop-vehicle">${marker}</span><span class="a-stop-number">${i+1}</span></div>`;
    });
    let clue;
    if(t.kind==='count'){
      const items=Array.from({length:t.quantity},(_,i)=>`<span style="--delay:${i*100}ms">${token(t.clue)}</span>`);
      clue=`<div class="a-journey-count" aria-label="Figuras para contar">${items.join('')}</div>`;
    }else if(t.kind==='size'){
      clue='<div class="a-stop-instruction" aria-hidden="true"><i></i><i></i><i></i></div>';
    }else{
      clue=`<div class="a-journey-clue ${t.kind==='shadow'?'a-shadow-model':''}">${token(t.clue)}</div>`;
    }
    const answers=s.mvpA.choices[index].map(i=>t.options[i].number!==undefined?
      `<button class="tile a-number" data-a-stop-answer="${i}" aria-label="${t.options[i].number}">${t.options[i].number}</button>`:
      tile(t.options[i],`data-a-stop-answer="${i}"`,'',false));
    return `<div class="a-journey"><div class="a-journey-route" style="--visited:${100*index/(s.total-1)}%" aria-label="Paradas do passeio">${route.join('')}</div>
      <div class="a-journey-task"><div class="a-journey-heading">${s.done===s.total?'Chegamos!':`Parada ${s.done+1} de ${s.total}`}</div>${clue}<div class="a-choice-row">${answers.join('')}</div></div></div>`;
  }

  function board(s,h){return s.game.mode==='shadow'?shadowBoard(s,h):s.game.mode==='journey'?journeyBoard(s,h):null;}

  function chooseTarget(ctx,i,b){
    const s=ctx.state,a=s.mvpA;
    if(a.matched.includes(i)||s.busy)return;
    if(a.selected===null){ctx.feedback('Escolha uma figura primeiro.',b,false);return;}
    if(a.selected!==i){ctx.wrong(b,'Compare as pontas e as curvas.');return;}
    const keyboard=b.matches(':focus-visible');
    a.matched.push(i);
    a.last=i;
    a.selected=null;
    ctx.step(b,true,'A figura encontrou sua sombra!');
    if(keyboard&&!s.busy)ctx.app.querySelector('[data-a-piece]:enabled')?.focus();
  }

  function click(ctx,b){
    const s=ctx.state,g=s.game,d=b.dataset;
    if(!modes.has(g.mode)||s.busy)return false;
    if(d.aShadowChoice!==undefined){
      if(Number(d.aShadowChoice)===s.mvpA.order[s.done])ctx.step(b,true,`É ${g.items[d.aShadowChoice].label}!`);
      else ctx.wrong(b,'Olhe o formato da sombra.');
      return true;
    }
    if(d.aPiece!==undefined){
      const keyboard=b.matches(':focus-visible');
      s.mvpA.selected=Number(d.aPiece);
      s.mvpA.last=null;
      ctx.cue?.('tap');
      ctx.render();
      if(keyboard)ctx.app.querySelector('[data-a-target]:enabled')?.focus();
      return true;
    }
    if(d.aTarget!==undefined){chooseTarget(ctx,Number(d.aTarget),b);return true;}
    if(d.aStopAnswer!==undefined){
      const t=g.tasks[s.done];
      if(Number(d.aStopAnswer)===t.answer){
        ctx.step(b,true,s.done===s.total-1?'Chegamos!':t.kind==='count'?`São ${t.quantity}!`:'Próxima parada!');
        if(!s.busy)ctx.say(prompt(s));
      }else ctx.wrong(b,({count:'Conte um de cada vez.',size:'Qual ocupa mais espaço?',shadow:'Compare os contornos.'})[t.kind]||'Procure a figura da pista.');
      return true;
    }
    return false;
  }

  function cancelGesture(){
    if(!drag)return;
    drag.ghost?.remove();
    drag.over?.classList.remove('drop-over');
    drag.source.classList.remove('dragging');
    if(drag.source.hasPointerCapture?.(drag.pointer))drag.source.releasePointerCapture(drag.pointer);
    drag=null;
  }
  function pointerDown(ctx,e){const source=e.target.closest('[data-a-piece]');if(ctx.state.game.mode!=='shadow'||ctx.state.busy||!source||source.disabled||e.button!==0)return false;cancelGesture();drag={source,id:Number(source.dataset.aPiece),pointer:e.pointerId,x:e.clientX,y:e.clientY,active:false};return true;}
  function pointerMove(ctx,e){if(!drag||e.pointerId!==drag.pointer)return false;if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10){drag.active=true;const ghost=document.createElement('div');ghost.className='drag-ghost a-floating';ctx.cue?.('slide');ghost.innerHTML=ctx.token(ctx.state.game.items[drag.id]);document.body.append(ghost);drag.ghost=ghost;drag.source.classList.add('dragging');try{drag.source.setPointerCapture(e.pointerId);}catch{}}if(drag.active){
      const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-a-target]:enabled');
      if(over!==drag.over){
        drag.over?.classList.remove('drop-over');
        over?.classList.add('drop-over');
        drag.over=over;
        if(over)ctx.scene?.('inspect-shadow',over);
      }
      drag.ghost.style.left=`${e.clientX}px`;drag.ghost.style.top=`${e.clientY}px`;e.preventDefault();}return true;}
  function pointerUp(ctx,e,cancel=false){if(!drag||e.pointerId!==drag.pointer)return false;const d=drag;if(d.active&&!cancel){const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-a-target]:enabled');
      cancelGesture();
      ctx.state.mvpA.selected=d.id;
      if(target&&Number(target.dataset.aTarget)===d.id)chooseTarget(ctx,d.id,target);
      else {
        ctx.render();
        if(target)ctx.wrong(ctx.app.querySelector(`[data-a-target="${target.dataset.aTarget}"]`),'Compare as pontas e as curvas.');
      }e.preventDefault();return true;}cancelGesture();return d.active;}
  function guide(s){if(s.game.mode==='journey')return `[data-a-stop-answer="${s.game.tasks[s.done]?.answer}"]`;if(s.game.mode==='shadow'){if(s.game.variant===1)return `[data-a-shadow-choice="${s.mvpA.order[s.done]}"]`;if(s.mvpA.selected!==null)return `[data-a-target="${s.mvpA.selected}"]`;}return '';}
  window.STELLA_MVP_A={init,board,click,pointerDown,pointerMove,pointerUp,cancelGesture,guide,hintText,prompt};
})();
