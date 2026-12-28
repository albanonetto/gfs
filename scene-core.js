/* Guided participation in the eleven original interaction families. */
(() => {
  'use strict';
  const api=window.STELLA_SCENES;if(!api)return;
  const configs={
    match:{clip:'offer',partial:'carry',prop:true},
    collect:{clip:'carry',prop:true},
    memory:{clip:'nod',partial:'inspect'},
    choice:{clip:'nod',prop:true},
    count:{clip:'nod',partial:'point'},
    pattern:{clip:'offer',prop:true},
    puzzle:{clip:'push',prop:true},
    decorate:{clip:'dress',prop:true},
    trail:{clip:'walk'},
    bubble:{clip:'pop'},
    toggle:{clip:'push',prop:true}
  };
  const records=new WeakMap();
  const data=state=>{if(!records.has(state))records.set(state,{});return records.get(state);};
  const centre=b=>({x:b.left+b.width/2,y:b.top+b.height/2});
  const rect=el=>el?.getBoundingClientRect();
  const intersect=(a,b)=>a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3;
  const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
  function prop(button,mode) {
    if(!button)return null;
    const token=button.querySelector('.token > *, .sprite, .token-shape, .token-bubble');
    if(token)return token.cloneNode(true);
    if(mode==='puzzle'&&button.style.backgroundImage){const el=document.createElement('span');el.className='scene-core-piece';el.style.backgroundImage=button.style.backgroundImage;el.style.backgroundPosition=button.style.backgroundPosition;return el;}
    return null;
  }
  function accepted(ctx,clip,{withProp=false}={}) {
    const r=data(ctx.state);r.action={id:ctx.last.id,at:performance.now(),clip,
      target:ctx.button?centre(rect(ctx.button)):null,prop:withProp?prop(ctx.button,ctx.state.game.mode):null,
      buttonDataset:ctx.button?{...ctx.button.dataset}:{}};
    ctx.unequip('core');
    ctx.release('core');
    ctx.play('core',clip,{restart:true,loop:false});
  }
  function locateTarget(ctx,r) {
    const {app,state}=ctx,g=state.game,a=r.action;
    if(g.mode==='trail')return centre(rect(app.querySelector(`[data-trail="${Math.max(0,Math.min(state.done-1,state.total-1))}"]`)||app.querySelector('.trail-map')));
    if(a?.target)return a.target;
    const selector={collect:'.core-sticker-strip',memory:'.memory-grid',count:'.core-count',pattern:'.pattern-row',puzzle:'.puzzle-grid',decorate:'.decor-stage',bubble:'.bubble-board',toggle:'.sky-object'}[g.mode];
    return centre(rect(app.querySelector(selector||'.game-board'))||rect(app.querySelector('.scene')));
  }
  function safeDock(ctx,board,target,prior) {
    const scene=ctx.app.querySelector('.scene');
    const b=rect(board),s=rect(scene);
    if(!b||!s)return null;
    // Compare the FULL square, not just the transparent drawing, against all
    // answer controls and key clue/target surfaces. Don't cover disabled cards.
    const obstacles=[...ctx.app.querySelectorAll('button,.instruction,.hint,.status,.puzzle-grid,.pattern-row,.core-sticker-strip,.decor-slot,.trail-finish,.sky-object,.core-tally')]
      .filter(el=>!el.closest('.scene-core-dock')).map(rect).filter(r=>r.width>0&&r.height>0);
    // Prefer a spot beside the hosts. Check the floating navigation too.
    const hosts=rect(scene.querySelector('.mascot-button'));
    const side=Math.min(130,Math.floor(hosts.height*.89));
    if(side>=46)for(const left of [hosts.right+6,hosts.left-side-6]){
      const spot={left,right:left+side,top:hosts.bottom-side,bottom:hosts.bottom,width:side,height:side};
      if(left>s.left && spot.right<s.right && !obstacles.some(o=>intersect(spot,o)))return spot;
    }
    const max=Math.min(120,Math.floor(b.width*.18),Math.floor(b.height*.52));
    const sizes=[max,Math.floor(max*.82),Math.floor(max*.66),46].filter(n=>n>=46);
    for(const zone of [b,s])for(const size of [...new Set(sizes)]){
      const left=zone.left+4,right=zone.right-size-4,top=zone.top+4,bottom=zone.bottom-size-4;
      if(right<left||bottom<top)continue;
      const X=[left,right,clamp(target.x-size/2,left,right),clamp(target.x-size-10,left,right),clamp(target.x+10,left,right)];
      const Y=[top,bottom,clamp(target.y-size/2,top,bottom),clamp(target.y-size-10,top,bottom),clamp(target.y+10,top,bottom)];
      const candidates=[];
      for(const x of X)for(const y of Y){const a={left:x,top:y,right:x+size,bottom:y+size,width:size,height:size};
        if(!obstacles.some(o=>intersect(a,o)))candidates.push(a);}
      if(candidates.length){
        const score=a=>Math.hypot(a.left+size/2-target.x,a.top+size/2-target.y)+(prior?.left===undefined?0:Math.hypot(a.left-prior.left,a.top-prior.top)*.28);
        return candidates.sort((x,y)=>score(x)-score(y))[0];
      }
    }
    return null; // A narrow board uses the existing unobstructed helper.
  }
  function dock(ctx) {
    const {app,state}=ctx,board=app.querySelector('.game-board'),scene=app.querySelector('.scene');if(!board||!scene)return;
    const r=data(state),action=r.action;
    const old=scene.querySelector('.scene-core-dock');if(old)old.remove();
    const point=locateTarget(ctx,r),placement=safeDock(ctx,board,point,r.placement);
    if(!placement)return;
    const anchor=rect(scene),host=document.createElement('span');host.className='scene-core-dock';host.setAttribute('aria-hidden','true');host.dataset.coreScene=state.game.mode;
    host.style.cssText=`left:${placement.left-anchor.left}px;top:${placement.top-anchor.top}px;width:${placement.width}px;height:${placement.height}px`;
    scene.append(host);
    const actor=ctx.actor('core',host,'friend');
    const fresh=action&&r.painted!==action.id&&performance.now()-action.at<1500;
    if(fresh){
      r.painted=action.id;
      // An accepted token is carried/placed in the scene, without ever cloning
      // an answer button or hinting at the correct answer before selection.
      if(action.prop&&!ctx.reduced){
        const carried=document.createElement('span');
        carried.className='scene-core-carried';
        carried.append(action.prop.cloneNode(true));
        host.append(carried);
        ctx.equip('core',carried,{socket:'handL',size:.34,anchorX:.25,anchorY:.65,preserve:false,duration:760});
        ctx.aimAt('core',point,{chain:'leftArm',weight:.48,duration:510});
        ctx.animate(carried,[{opacity:.25},{opacity:1,offset:.2},{opacity:1,offset:.7},{opacity:0}],
          {duration:760,easing:'ease-out',fill:'forwards'});
      }
      // Move between nearby contact locations when the board has a safe lane.
      if(r.placement&&!ctx.reduced&&actor){const dx=r.placement.left-placement.left,dy=r.placement.top-placement.top;
        if(Math.hypot(dx,dy)>4&&Math.hypot(dx,dy)<170&&Math.abs(dx)<placement.width*1.3){ctx.animate(host,[{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration:360,easing:'ease-out'});}}
    }
    r.placement=placement;
  }
  for(const [mode,c] of Object.entries(configs))api.register(mode,{
    onRender:dock,
    onResize:dock,
    onInput(ctx){const d=ctx.button?.dataset||{},s=ctx.state;
      if(mode==='match'&&d.piece!==undefined&&!s.matched.includes(Number(d.piece)))accepted(ctx,c.partial,{withProp:true});
      else if(mode==='memory'&&d.memory!==undefined&&!s.flips.includes(Number(d.memory))&&!s.matched.includes(Number(d.memory)))accepted(ctx,c.partial);
      else if(mode==='count'&&d.countItem!==undefined&&!s.countTouched.includes(Number(d.countItem)))accepted(ctx,c.partial);
    },
    onSignal(ctx){if(mode==='match'&&ctx.kind==='drag-piece')accepted(ctx,'carry',{withProp:true});},
    onFeedback(ctx){
      if(ctx.good)accepted(ctx,c.clip,{withProp:c.prop});
      else accepted(ctx,'inspect');
    }
  });
})();
