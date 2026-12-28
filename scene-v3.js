/* On-board character performances driven by accepted gestures. */
(() => {
  'use strict';
  const scenes = window.STELLA_SCENES;
  if (!scenes) return;

  const clips = {paint:'paint',dig:'dig',order:'carry',grow:'water',sort:'carry'};
  const cast = {paint:'stella',dig:'capi',order:'stella',grow:'stella',sort:'capi'};
  const overlays = new WeakMap();
  const traces = new WeakMap();
  const stances = new Map();
  const clamp = (n,min,max) => Math.min(Math.max(n,min),Math.max(min,max));
  const assist = 'v3-assist';
  const tools = {
    // Tool-local grip and working end, corresponding to the CSS drawings.
    // A stable actor-local heading makes tip-targeting deterministic even
    // while the forearm bends; the entire stage still mirrors with the actor.
    paint:{size:.34,aspect:4.5,anchorX:.14,angle:14,tip:{x:.98,y:.5},followAngle:false},
    dig:{size:.34,aspect:4.5,anchorX:.13,angle:32,tip:{x:1.2,y:.5},followAngle:false},
    grow:{size:.27,aspect:1.4,anchorX:-.13,anchorY:.53,angle:26,tip:{x:1.52,y:.18},followAngle:false},
    carry:{size:.38,anchorY:.67,followAngle:false}
  };

  function center(el) {
    const {left,top,width,height} = el.getBoundingClientRect();
    return {x:left+width/2, y:top+height/2};
  }

  function overlay(ctx,mode) {
    const board = ctx.app.querySelector('.game-board');
    let stage = board && overlays.get(board);
    if (!board || stage) return stage;
    const node = document.createElement('div');
    node.className = `v3-assist v3-assist-${mode}`;
    node.setAttribute('aria-hidden','true');
    node.innerHTML = '<div class="v3-assist-performance"><div class="v3-assist-figure"></div><i class="v3-assist-prop"></i></div>';
    board.classList.add('v3-performed-board');
    board.append(node);
    const figure = node.querySelector('.v3-assist-figure');
    const art = node.querySelector('.v3-assist-performance');
    stage = {board,node,art,figure,prop:node.querySelector('.v3-assist-prop')};
    overlays.set(board,stage);
    return stage;
  }

  function coordinate(stage,point,dy=0,spacing=0,heldFacing) {
    const {left,top,width,height} = stage.board.getBoundingClientRect();
    const radius = stage.node.offsetWidth/2;
    const facing = heldFacing ?? (point.x-left > width*.65?-1:1);
    return {
      x:clamp(point.x-left-facing*(radius+spacing),radius,width-radius),
      y:clamp(point.y-top+dy,radius,height-radius),
      facing
    };
  }

  function position(stage,{x,y,facing}) {
    stage.node.style.setProperty('--assist-x',`${x}px`);
    stage.node.style.setProperty('--assist-y',`${y}px`);
    stage.art.style.setProperty('--assist-facing',facing);
  }

  function grip(ctx,stage,mode) {
    return ctx.equip?.(assist,stage.prop,{socket:'handL',retainOnRehost:false,followAngle:true,...tools[mode]});
  }

  function contact(ctx,stage,point,facing,{x=0,y=0,weight=1,blend=95}={}) {
    const size = stage.node.offsetWidth;
    ctx.aimAt?.(assist,{x:point.x-facing*size*x,y:point.y-size*y},{chain:'leftArm',weight,blend});
  }
  function toolContact(ctx,point,blend=95,weight=1) {
    ctx.aimTipAt?.(assist,point,{chain:'leftArm',weight,blend});
  }

  // Anchor the feet in the figure's own local stage while the torso and arms
  // work. This is a soft stance, not a physics or world-space floor solver.
  function ground(ctx,mode,duration) {
    const id=cast[mode];
    if (!stances.has(id)) stances.set(id,window.STELLA_RIG?.sample(id,'idle',0));
    const pose=stances.get(id);
    for (const [chain,bone] of [['leftLeg','footL'],['rightLeg','footR']]) {
      const foot=pose?.[bone]?.matrix;
      if (foot) ctx.aim?.(assist,{chain,x:foot[4]/256,y:foot[5]/256,weight:.76,blend:120,duration});
    }
  }

  function reveal(stage,kind) {
    stage.fade?.cancel();
    stage.motion?.cancel();
    stage.node.dataset.action = kind;
    stage.art.style.opacity = '1';
  }

  function fade(ctx,stage,delay,clear) {
    stage.fade?.cancel();
    stage.fade = ctx.animate(stage.art,[{opacity:1},{opacity:0}],{delay,duration:135,fill:'forwards'});
    stage.fade?.finished.then(() => {
      ctx.release?.(assist);
      clear?.();
    },() => {});
  }

  function paint(ctx,stage) {
    const {kind,button,detail} = ctx;
    if (kind === 'paint-end') {
      ctx.release?.(assist,undefined,{blend:190});
      ctx.play(assist,'paint',{loop:false});
      fade(ctx,stage,370);
      return;
    }
    const point = detail.clientX === undefined ? center(button) : {x:detail.clientX,y:detail.clientY};
    stage.node.style.setProperty('--assist-ink',detail.color);
    const at = coordinate(stage,point,-5,-stage.node.offsetWidth*.05,kind==='paint-follow'?stage.paintFacing:undefined);
    stage.paintFacing = at.facing;
    position(stage,at);
    if (kind === 'paint-follow') {
      toolContact(ctx,point,45);
      return;
    }
    reveal(stage,kind);
    grip(ctx,stage,'paint');
    if (kind==='paint-start') ground(ctx,'paint');
    ctx.play(assist,kind==='paint-color'?'inspect':'paint',{loop:kind==='paint-start',restart:kind!=='paint-start'});
    if (kind!=='paint-color') toolContact(ctx,point);
    if (kind !== 'paint-start') fade(ctx,stage,400);
  }

  function toolAction(ctx,stage,mode) {
    reveal(stage,ctx.kind);
    const point = center(ctx.button);
    const size = stage.node.offsetWidth;
    const at = coordinate(stage,point,-size*.18,-size*.04);
    position(stage,at);
    if (mode==='grow') {
      stage.watered?.classList.remove('v3-being-watered');
      stage.watered = ctx.button;
      ctx.button.classList.add('v3-being-watered');
    }
    grip(ctx,stage,mode);
    ground(ctx,mode,680);
    ctx.play(assist,clips[mode],{restart:true,blend:145});
    toolContact(ctx,point,mode==='dig'?160:190,mode==='dig'?.86:.81);
    if (mode==='grow') ctx.button.classList.toggle('v3-being-watered',!ctx.reduced);
    fade(ctx,stage,575,() => ctx.button.classList.remove('v3-being-watered'));
  }

  function carry(ctx,stage) {
    const {kind,button,detail} = ctx;
    if (kind === 'sort-clear') {
      stage.fade?.cancel();
      delete stage.node.dataset.action;
      ctx.release?.(assist,'leftArm');
      ctx.unequip?.(assist);
      ctx.play(assist,'idle');
      return;
    }
    const follow = kind === 'sort-follow';
    const alreadyFollowing = stage.node.dataset.action === kind;
    if (!follow || !alreadyFollowing) reveal(stage,kind);
    const point = follow ? {x:detail.clientX,y:detail.clientY} : center(button);
    const size = stage.node.offsetWidth;
    const to = coordinate(stage,point,-size*.13,-size*.21,follow&&alreadyFollowing?stage.carryFacing:undefined);
    stage.carryFacing = to.facing;
    position(stage,to);
    if (follow && alreadyFollowing) {
      contact(ctx,stage,point,to.facing,{y:-.05,blend:40});
      return;
    }
    const source = detail.source || button;
    const token = source.querySelector('.token')?.firstElementChild;
    stage.prop.replaceChildren(...(token?[token.cloneNode(true)]:[]));
    if (token) grip(ctx,stage,'carry');
    else ctx.unequip?.(assist);
    ctx.play(assist,kind==='sort-pick'?'inspect':'carry',{loop:follow,restart:!follow,blend:145});
    if (detail.source && !ctx.reduced) {
      const from = coordinate(stage,center(source),-size*.13,-size*.21,to.facing);
      ctx.aim?.(assist,{x:.79,y:.68,chain:'leftArm',weight:.94,blend:85});
      stage.motion = ctx.animate(stage.node,[{translate:`${from.x-to.x}px ${from.y-to.y}px`},{translate:'0 0'}],{duration:260,easing:'cubic-bezier(.25,.7,.49,1)'});
      stage.motion?.finished.then(() => {
        if (stage.node.isConnected) contact(ctx,stage,point,to.facing,{y:-.05});
      },() => {});
    } else {
      contact(ctx,stage,point,to.facing,{y:-.05,blend:85});
    }
    if (!follow) fade(ctx,stage,kind==='sort-pick'?615:400,() => ctx.unequip?.(assist));
    return Boolean(stage.figure.hasAttribute('data-grip-live'));
  }

  function vehiclePilot(ctx,travel) {
    // World friends already have a persistent, articulated actor on the route.
    if (ctx.friend()) return;
    let pilot = travel.querySelector('.v3-vehicle-pilot');
    if (!pilot) {
      pilot = document.createElement('span');
      pilot.className = 'v3-vehicle-pilot';
      pilot.setAttribute('aria-hidden','true');
      travel.append(pilot);
    }
    ctx.actor('v3-pilot',pilot,ctx.state.game.mode==='trace'?'stella':'capi');
  }

  function travelClip(ctx,clip,friendClip=clip) {
    if (!ctx.friend(friendClip)) ctx.play('v3-pilot',clip,{restart:true});
  }

  function stepNavigate(ctx) {
    const {button,detail} = ctx;
    if (detail.arrived) travelClip(ctx,'cheer');
    else travelClip(ctx,'steer','walk');
    const trail = detail.source?.querySelector('.v3-nav-trail');
    if (trail) ctx.animate(trail,[{scale:'.45',opacity:.5},{scale:'1.28',opacity:1},{scale:'1',opacity:1}],{duration:360});
    button.dataset.v3Arrival = detail.arrived?'goal':'step';
  }

  function renderTrace(ctx) {
    const actor = ctx.app.querySelector('.v3-trace-actor');
    if (!actor) return;
    actor.setAttribute('data-v3-path','');
    vehiclePilot(ctx,actor);
  }

  function advanceTrace(track) {
    const {actor} = track;
    if (!actor.isConnected || !track.queue.length) {
      track.moving = false;
      return;
    }
    track.moving = true;
    const {ctx,x,y,index,final} = track.queue.shift();
    const fromX = parseFloat(actor.style.getPropertyValue('--x'));
    const fromY = parseFloat(actor.style.getPropertyValue('--y'));
    actor.style.setProperty('--x',`${x}%`);
    actor.style.setProperty('--y',`${y}%`);
    actor.dataset.v3Waypoint = `${index}`;
    if (fromX === x && fromY === y) {
      travelClip(ctx,final?'cheer':'steer');
      advanceTrace(track);
      return;
    }
    const map = actor.parentElement;
    const dx = (fromX-x)*map.clientWidth/100, dy = (fromY-y)*map.clientHeight/100;
    travelClip(ctx,'steer');
    const movement = ctx.animate(actor,[{translate:`${dx}px ${dy}px`},{translate:'0 0'}],{duration:118,easing:'linear'});
    const next = () => {
      if (final && actor.isConnected) travelClip(ctx,'cheer');
      advanceTrace(track);
    };
    if (movement) movement.finished.then(next,next);
    else next();
  }

  function traceStep(ctx) {
    const actor = ctx.app.querySelector('.v3-trace-actor');
    if (!actor) return;
    let track = traces.get(actor);
    if (!track) {
      track = {actor,queue:[],moving:false};
      traces.set(actor,track);
    }
    track.queue.push({ctx,...ctx.detail});
    if (!track.moving) advanceTrace(track);
  }

  for (const mode of Object.keys(cast)) {
    scenes.register(mode,{
      onRender(ctx) {
        const stage = overlay(ctx,mode);
        if (!stage) return;
        ctx.actor(assist,stage.figure,cast[mode]);
      },
      onSignal(ctx) {
        const stage = overlay(ctx,mode);
        if (!stage) return;
        if (mode==='paint') paint(ctx,stage);
        else if (mode==='dig'||mode==='grow') toolAction(ctx,stage,mode);
        else return carry(ctx,stage);
      }
    });
  }
  scenes.register('navigate',{
    onRender(ctx) {
      const actor = ctx.app.querySelector('.v3-nav-actor');
      if (actor) vehiclePilot(ctx,actor);
    },
    onSignal:stepNavigate
  });
  scenes.register('trace',{onRender:renderTrace,onSignal:traceStep});
})();
