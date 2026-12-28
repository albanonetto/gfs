/* Scene-local, noninteractive actors. Nothing in this layer changes game state. */
(() => {
  'use strict';
  const modes = new Map(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const engine = window.STELLA_RIG;
  let active, nextAction = 0;

  function register(mode, hooks) { modes.set(mode, hooks); }
  function reset() {
    if (!active) return;
    for (const actor of active.actors.values()) destroy(actor);
    for (const animation of active.animations.values()) animation.cancel();
    active = null;
  }
  function destroy(actor) {
    actor.unobservePose?.();
    for (const grip of actor.grips.values()) detachGrip(actor,grip);
    for (const timer of actor.aimTimers.values()) clearTimeout(timer);
    actor.grips.clear();actor.aimTimers.clear();actor.aims.clear();
    actor.controller?.destroy();
    actor.dead = true;
    actor.element.remove();
  }
  function session(app, state) {
    if (state?.screen !== 'play' || !modes.has(state.game.mode)) return null;
    if (active?.state !== state) {
      reset();
      active = {app,state,actors:new Map(),pending:new Map(),animations:new Map(),last:null,seen:null};
    }
    return active;
  }
  function fallback(element,id) {
    const friend = /^friend-(\d+)$/.exec(id);
    const number = friend ? Number(friend[1])-1 : -1;
    element.style.setProperty('--scene-fallback', `url("assets/${friend ? 'friends-'+(Math.floor(number/4)+1) : id+'-frames'}.png")`);
    element.style.setProperty('--scene-fallback-y',friend ? (number%4)*100/3+'%' : '0%');
  }
  function applyClip(actor, clip, options = {}) {
    if (!clip || actor.dead) return false;
    const now=performance.now(), previous=actor.request;
    actor.request = {clip,options,at:now};
    actor.element.dataset.sceneClip = clip;
    actor.element.parentElement?.setAttribute('data-scene-clip',clip);
    // Preserve the phase across a burst of repeated contacts. Explicit scene
    // restarts can retrigger after the minimum visible interval; a new action
    // is never delayed. Reduced motion still paints a static pose.
    if (actor.controller) {
      actor.controller.setSpeed(options.speed??1);
      const repeated=previous?.clip===clip && now-previous.at<180;
      actor.controller.play(clip, {restart:!repeated,blend:repeated?95:155,
        retriggerAfter:180, ...options});
    }
    return true;
  }
  function mount(actor, options) {
    if (actor.dead || actor.controller || !actor.element.isConnected || !engine?.ready(actor.id)) return;
    actor.controller = engine.mount(actor.element, actor.id, options);
    if (!actor.controller) return;
    actor.element.classList.add('scene-rig-live');
    actor.unobservePose=actor.controller.onPose?.(()=>syncGrips(actor));
    for (const [chain,spec] of actor.aims) actor.controller.setIK?.(chain,spec);
    syncGrips(actor);
    if (actor.request && (actor.request.options.loop || performance.now()-actor.request.at<1400)) applyClip(actor, actor.request.clip, actor.request.options);
    else if (actor.request) {actor.request=null;actor.element.dataset.sceneClip='idle';actor.host.dataset.sceneClip='idle';}
  }
  function findActor(s,key,host,id,clip,options={}) {
    if (!(host instanceof HTMLElement) || !host.isConnected) return null;
    id = id === 'friend' ? 'friend-'+s.state.world.id : id;
    if (!/^(stella|capi|friend-[1-8])$/.test(id)) return null;
    s.seen?.add(key);
    let a=s.actors.get(key);
    if (a && a.id !== id) {destroy(a);s.actors.delete(key);a=null;}
    if (!a) {
      const element=document.createElement('span');
      element.className='scene-rig';element.dataset.sceneActor=key;element.dataset.sceneCharacter=id;
      element.dataset.sceneClip='idle';element.setAttribute('aria-hidden','true');fallback(element,id);
      a={id,element,host,controller:null,request:null,dead:false,pending:false,grips:new Map(),aims:new Map(),aimTimers:new Map()};
      a.play=(name,opts)=>applyClip(a,name,opts);
      a.snapshot=()=>a.controller?.snapshot()||null;
      s.actors.set(key,a);
    }
    if(a.host!==host){
      a.host?.removeAttribute('data-grip-live');
      // A permanent element belongs to its original scene; don't carry a
      // stale copy into a newly rendered board. Timed, action-scoped props can
      // finish normally across a host change.
      for(const [slot,grip] of a.grips){
        if(grip.options.retainOnRehost===false){detachGrip(a,grip);a.grips.delete(slot);}
      }
      a.host=host;
    }
    host.dataset.sceneActorHost=key;
    if (a.element.parentElement!==host) host.append(a.element);
    host.dataset.sceneClip=a.element.dataset.sceneClip;
    if(a.element.hasAttribute('data-grip-live'))host.setAttribute('data-grip-live','');
    if (engine?.ready(id)) mount(a,options);
    else if (engine && !a.pending) {
      a.pending=true;
      engine.preload(id).then(ready=>{
        a.pending=false;
        if (active===s && !a.dead && ready) mount(a,options);
      });
    }
    const pending=s.pending.get(key);
    if (pending) {s.pending.delete(key);applyClip(a,pending.clip,pending.options);}
    else if (clip && clip!==a.element.dataset.sceneClip) applyClip(a,clip,options);
    syncGrips(a);
    return a;
  }
  function play(s,key,clip,options={}) {
    const a=s.actors.get(key);
    if (a) return applyClip(a,clip,options);
    s.pending.set(key,{clip,options});return false;
  }
  // A prop is an independent decorative DOM node, but its position and
  // orientation are sampled from the same socket as the canvas drawing.
  // Keep the previous source in its original location until a real socket
  // exists; that is the fallback for unloaded/older rigs.
  const number=(v,fallback)=>Number.isFinite(v)?v:fallback;
  function gripGeometry(actor,o,socket) {
    const width=actor.element.clientWidth,height=actor.element.clientHeight;
    const size=Math.min(.75,Math.max(.06,number(o.size,.26)));
    const aspect=Math.max(.15,number(o.aspect,1));
    const ax=number(o.anchorX,.5),ay=number(o.anchorY,.5);
    const angle=(o.followAngle===false?0:socket?.angle??0)+number(o.angle,0);
    return {width,height,size,aspect,ax,ay,angle,
      dx:number(o.offsetX,0)*width,dy:number(o.offsetY,0)*height};
  }
  function syncGrips(actor) {
    if(actor.dead)return false;
    let live=false;
    for(const grip of actor.grips.values()){
      const o=grip.options, socket=actor.controller?.socket?.(o.socket??'handL');
      if(!socket||![socket.x,socket.y,socket.angle].every(Number.isFinite)){
        // An invalid/replaced socket must never leave a prop floating at the
        // last valid position. Restore the fallback until it resolves again.
        restoreGrip(grip);
        continue;
      }
      if(!grip.wrapper){
        grip.parent=grip.source.parentNode;grip.next=grip.source.nextSibling;
        const node=document.createElement('span');node.className='scene-grip';node.setAttribute('aria-hidden','true');
        node.dataset.gripSlot=grip.slot;
        grip.source.classList.add('scene-grip-content');
        node.append(grip.source);actor.element.append(node);grip.wrapper=node;
      }
      const {size,aspect,ax,ay,angle,dx,dy}=gripGeometry(actor,o,socket);
      const node=grip.wrapper;
      node.dataset.socket=o.socket??'handL';
      node.style.width=(size*100)+'%';node.style.aspectRatio=String(aspect);
      node.style.left=`${socket.x+dx}px`;
      node.style.top=`${socket.y+dy}px`;
      node.style.transformOrigin=`${ax*100}% ${ay*100}%`;
      node.style.transform=`translate(${-ax*100}%,${-ay*100}%) rotate(${angle}deg)`;
      live=true;
    }
    actor.element.toggleAttribute('data-grip-live',live);
    actor.host?.toggleAttribute('data-grip-live',live);
    return live;
  }
  function restoreGrip(grip,disposing=false) {
    if(!grip.wrapper){if(disposing&&grip.options.preserve===false)grip.source.remove();return;}
    grip.source.classList.remove('scene-grip-content');
    if((!disposing||grip.options.preserve!==false)&&grip.parent?.isConnected)
      grip.parent.insertBefore(grip.source,grip.next?.parentNode===grip.parent?grip.next:null);
    else grip.source.remove();
    grip.wrapper.remove();grip.wrapper=null;
  }
  function detachGrip(actor,grip) {
    clearTimeout(grip.timer);
    restoreGrip(grip,true);
  }
  function unequip(s,key,slot='tool') {
    const actor=s.actors.get(key),grip=actor?.grips.get(slot);
    if(!grip)return false;
    detachGrip(actor,grip);actor.grips.delete(slot);syncGrips(actor);return true;
  }
  function equip(s,key,source,options={}) {
    const actor=s.actors.get(key);
    const controls='button,input,select,textarea,a[href],[tabindex],[role="button"]';
    if(!actor||!(source instanceof HTMLElement)||!source.isConnected||source.contains(actor.element)||source.matches(controls)||source.querySelector(controls))return false;
    const slot=options.slot??'tool';
    // One source may occupy exactly one socket. This also prevents one actor
    // from hiding/moving another actor's live wrapper.
    for(const a of s.actors.values())for(const [other,g] of a.grips)
      if(g.source===source&&(a!==actor||other!==slot))return false;
    let grip=actor.grips.get(slot);
    if(grip&&grip.source!==source){detachGrip(actor,grip);actor.grips.delete(slot);grip=null;}
    if(!grip){grip={slot,source,options,wrapper:null,timer:null,parent:null,next:null};actor.grips.set(slot,grip);}
    else {clearTimeout(grip.timer);grip.options=options;}
    if(Number.isFinite(options.duration)&&options.duration>0)grip.timer=setTimeout(()=>{if(active===s&&actor.grips.get(slot)===grip)unequip(s,key,slot);},options.duration);
    syncGrips(actor);
    return !!grip.wrapper;
  }
  function aim(s,key,spec={}) {
    const actor=s.actors.get(key);if(!actor||![spec.x,spec.y].every(Number.isFinite))return false;
    const chain=spec.chain??'leftArm',design=actor.id.startsWith('friend-')?240:256;
    const target={x:spec.x*design,y:spec.y*design,weight:spec.weight??.85,blend:spec.blend??105,...(spec.bend===undefined?{}:{bend:spec.bend})};
    clearTimeout(actor.aimTimers.get(chain));actor.aimTimers.delete(chain);actor.aims.set(chain,target);
    if(Number.isFinite(spec.duration)&&spec.duration>0)actor.aimTimers.set(chain,setTimeout(()=>{if(active===s)release(s,key,chain,{blend:125});},spec.duration));
    return actor.controller?.setIK?.(chain,target)??false;
  }
  // Invert the composed 2D linear transform around the projected center.
  // DOMRect alone loses the sign of a mirrored actor and the individual axes
  // of a rotating/animating parent. Translation and transform origins cancel
  // when using the center of the projected rectangle.
  function actorPoint(actor,point) {
    const el=actor.element,r=el.getBoundingClientRect(),width=el.clientWidth,height=el.clientHeight;
    const fit=Math.min(width,height);
    if(!fit||![point?.x,point?.y].every(Number.isFinite))return null;
    let matrix=new DOMMatrix();
    for(let node=el;node instanceof HTMLElement;node=node.parentElement){
      const css=getComputedStyle(node);
      const scale=css.scale&&css.scale!=='none'?css.scale.split(/\s+/).map(Number):[1,1];
      const rotation=css.rotate?.match(/^(?:z\s+)?(-?[\d.]+)deg$/);
      const m=new DOMMatrix(css.transform==='none'?undefined:css.transform);
      matrix=new DOMMatrix().rotate(rotation?Number(rotation[1]):0).scale(scale[0],scale[1]??scale[0]).multiply(m).multiply(matrix);
    }
    const determinant=matrix.a*matrix.d-matrix.b*matrix.c;
    if(!Number.isFinite(determinant)||Math.abs(determinant)<1e-9)return null;
    const dx=point.x-r.left-r.width/2,dy=point.y-r.top-r.height/2;
    return {fit,width,height,x:width/2+(matrix.d*dx-matrix.c*dy)/determinant,y:height/2+(matrix.a*dy-matrix.b*dx)/determinant};
  }
  function aimAt(s,key,point,spec={}) {
    const actor=s.actors.get(key);if(!actor)return false;
    const p=actorPoint(actor,point);if(!p)return false;
    if(spec.tip){
      const grip=actor.grips.get(spec.slot??'tool'),o=grip?.options;
      if(o?.tip){
        // Tools with an explicit forward heading have a stable tip relative
        // to the grip; for other props the current joint angle is an estimate.
        const g=gripGeometry(actor,o,actor.controller?.socket?.(o.socket??'handL'));
        const u=(number(o.tip.x,1)-g.ax)*g.width*g.size;
        const v=(number(o.tip.y,.5)-g.ay)*g.width*g.size/g.aspect;
        const angle=g.angle*Math.PI/180,c=Math.cos(angle),sn=Math.sin(angle);
        p.x-=g.dx+c*u-sn*v;p.y-=g.dy+sn*u+c*v;
      }
    }
    return aim(s,key,{...spec,x:(p.x-(p.width-p.fit)/2)/p.fit,y:(p.y-(p.height-p.fit)/2)/p.fit});
  }
  function release(s,key,chain,options={}) {
    const actor=s.actors.get(key);if(!actor)return false;
    const keys=chain?[chain]:[...actor.aims.keys()];
    for(const k of keys){clearTimeout(actor.aimTimers.get(k));actor.aimTimers.delete(k);actor.aims.delete(k);}
    return actor.controller?.clearIK?.(chain,{blend:options.blend??125})??false;
  }
  function animate(s,element,frames,options={}) {
    if (!(element instanceof HTMLElement) || !element.isConnected || reduced.matches || document.hidden || !element.animate) return null;
    s.animations.get(element)?.cancel();
    const animation=element.animate(frames,options);
    s.animations.set(element,animation);
    animation.finished.catch(()=>{}).finally(()=>{
      if (s.animations.get(element)===animation) s.animations.delete(element);
    });
    return animation;
  }
  function context(s,event={}) {
    return {app:s.app,state:s.state,button:event.button,good:event.good,kind:event.kind,detail:event.detail||{},last:s.last,
      reduced:reduced.matches||document.hidden,
      actor:(key,host,id,clip,options)=>findActor(s,key,host,id,clip,options),
      play:(key,clip,options)=>play(s,key,clip,options),
      equip:(key,source,options)=>equip(s,key,source,options),
      unequip:(key,slot)=>unequip(s,key,slot),
      aim:(key,spec)=>aim(s,key,spec),
      aimAt:(key,point,spec)=>aimAt(s,key,point,spec),
      aimTipAt:(key,point,spec)=>aimAt(s,key,point,{...spec,tip:true}),
      release:(key,chain,options)=>release(s,key,chain,options),
      friend:(clip)=>window.STELLA_FRIENDS?.sceneAct?.(s.state,clip),
      animate:(el,frames,options)=>animate(s,el,frames,options)};
  }
  function event(app,state,hook,kind,button,detail={},good) {
    const s=session(app,state);if (!s) return;
    const e={id:++nextAction,kind,button,buttonDataset:button?{...button.dataset}:{},detail,good,at:performance.now()};
    s.last=e;
    return modes.get(state.game.mode)[hook]?.(context(s,e));
  }
  function onRender(app,state) {
    const s=session(app,state);if (!s) return;
    reconcile(s,'onRender');
  }
  function reconcile(s,hook) {
    s.seen=new Set();
    modes.get(s.state.game.mode)[hook]?.(context(s));
    for (const [key,a] of s.actors) if (!s.seen.has(key)) {destroy(a);s.actors.delete(key);}
    s.seen=null;
    for (const [element,animation] of s.animations) if (!element.isConnected) {animation.cancel();s.animations.delete(element);}
  }
  const stopMoves=()=>{
    if (!(reduced.matches||document.hidden)||!active) return;
    for (const animation of active.animations.values()) animation.cancel();
    active.animations.clear();
  };
  document.addEventListener('visibilitychange',stopMoves);
  reduced.addEventListener?.('change',stopMoves);
  let resizeFrame=0;
  window.addEventListener('resize',()=>{
    if (!active || resizeFrame) return;
    resizeFrame=requestAnimationFrame(()=>{
      resizeFrame=0;
      if(active&&modes.get(active.state.game.mode)?.onResize) reconcile(active,'onResize');
    });
  });
  window.STELLA_SCENES={register,onRender,reset,
    onFeedback:(app,state,good,button)=>event(app,state,'onFeedback','feedback',button,{},good),
    onInput:(app,state,button)=>event(app,state,'onInput','input',button),
    signal:(app,state,kind,button,detail)=>event(app,state,'onSignal',kind,button,detail)};
})();
