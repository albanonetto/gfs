/* Choreography lives outside the rules. Each gesture may be interrupted immediately. */
(() => {
  'use strict';
  const scenes = window.STELLA_SCENES;
  if (!scenes) return;
  const key = 'companion';
  const grip = {socket:'handL',size:.45,anchorX:.24,anchorY:.58,preserve:false};
  const lensGrip = {...grip,size:.49,anchorX:.68,anchorY:.75,followAngle:false};
  function helper(ctx, parent, id, action, prop, options=grip) {
    const host = document.createElement('span');
    host.className = 'abc-helper';
    host.setAttribute('aria-hidden','true');
    parent.append(host);
    ctx.actor(key,host,id);
    ctx.play(key,action);
    if (prop) {
      prop.classList.add('abc-prop');
      host.append(prop);
      ctx.equip(key,prop,options);
    }
    return host;
  }

  // Local displacement between actual centers works on wrapped routes and stacked puzzles.
  function delta(from,to) {
    const a=from.getBoundingClientRect(), b=to.getBoundingClientRect();
    return [b.left-a.left+(b.width-a.width)/2,b.top-a.top+(b.height-a.height)/2];
  }
  const at=(x,y,angle=0)=>`translate(${x}px,${y}px) rotate(${angle}deg)`;
  function reach(ctx,host,x,y,duration,weight=.65) {
    if (ctx.reduced) return;
    const bounds=host.getBoundingClientRect();
    ctx.aimAt(key,{x:bounds.left+bounds.width/2+x,y:bounds.top+bounds.height/2+y},
      {chain:'leftArm',duration,weight});
  }
  function visit(ctx,host,target,clip) {
    if (!host || !target) return;
    ctx.play(key,clip);
    host.getAnimations?.().forEach(animation=>animation.cancel());
    const [x,y]=delta(host,target), r=host.offsetWidth;
    reach(ctx,host,r*.42,r*.08,460);
    const contact=at(x-r*.55,y-r*.03,Math.sign(x)*7);
    ctx.animate(host,[{transform:'none'},{transform:contact,offset:.38},
      {transform:contact,offset:.62},{transform:'none'}],{duration:640,easing:'ease-in-out'});
  }
  function inspect(ctx) {
    visit(ctx,ctx.app.querySelector('.abc-helper'),ctx.button,'inspect');
  }
  function assemble(ctx) {
    const {app,state:s}=ctx, shadow=s.game.mode==='shadow';
    const m=shadow?s.mvpA:s.mvpFind;
    const parent=app.querySelector(shadow?'.a-match-stage':'.f-assemble');
    const id=m.selected??m.last;
    const source=parent.querySelector(`[data-${shadow?'a-piece':'f-piece'}="${id}"]`);
    const slot=parent.querySelector('.just-fit');
    const host=helper(ctx,parent,shadow?'friend':'stella','inspect');
    ctx.unequip(key);
    ctx.release(key);
    if (!source) return;
    if (!slot) return visit(ctx,host,source,'reach');
    ctx.play(key,'carry');
    if (ctx.reduced) return;
    const piece=document.createElement('span');
    piece.className='abc-prop';
    if (shadow) piece.append(source.querySelector('.token').firstElementChild.cloneNode(true));
    else {
      piece.classList.add('abc-fragment');
      piece.style.cssText=source.style.cssText;
    }
    host.append(piece);
    ctx.equip(key,piece,{...grip,anchorX:.22,anchorY:.7,duration:430});
    const [x,y]=delta(host,source), [dx,dy]=delta(host,slot), hand=host.offsetWidth*.46;
    reach(ctx,host,hand,host.offsetWidth*.06,420);
    ctx.animate(host,[{transform:at(x-hand,y,-8)},{transform:at(dx-hand,dy),offset:.57},
      {transform:at(dx-hand,dy+3,9),offset:.68},{transform:'none'}],{duration:620,easing:'ease-in-out'});
    ctx.animate(piece,[{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:410});
  }

  scenes.register('shadow',{
    onRender(ctx) {
      const stand=ctx.app.querySelector('.a-shadow-stand');
      if (!stand) return assemble(ctx);
      helper(ctx,stand,'friend','point');
      ctx.animate(stand.querySelector('.abc-beam'),[{transform:'scaleY(.1) rotate(18deg)'},{transform:'none'}],{duration:470,easing:'ease-out'});
    },
    onSignal:inspect,
    onFeedback(ctx) {if(!ctx.good) inspect(ctx);}
  });

  scenes.register('journey',{
    onRender(ctx) {
      const {app,state:s}=ctx;
      const vehicle=app.querySelector('.a-stop.current .a-stop-vehicle');
      const previous=app.querySelector('.a-stop.current').previousElementSibling;
      helper(ctx,vehicle,'capi',s.busy?'victory':'steer');
      if (!previous || s.busy) return;
      const [x,y]=delta(vehicle,previous.querySelector('.a-stop-vehicle'));
      ctx.animate(vehicle,[{transform:at(x,y,-5)},{transform:at(x*.5,y*.5-9,4)},
        {transform:at(0,2,-2),offset:.88},{transform:'none'}],{duration:570,easing:'ease-in-out'});
    },
    onFeedback(ctx) {
      if (ctx.good) return;
      const clue=ctx.app.querySelector('.a-journey-clue,.a-journey-count,.a-stop-instruction');
      visit(ctx,ctx.app.querySelector('.abc-helper'),clue,'point');
    }
  });

  scenes.register('odd',{
    onRender(ctx) {
      const board=ctx.app.querySelector('.f-odd');
      const host=helper(ctx,board,'stella','inspect',board.querySelector('.abc-lens'),lensGrip);
      reach(ctx,host,host.offsetWidth*.34,-host.offsetWidth*.12,1600,.48);
      // Inspect the corners in screen order, never the answer order.
      const frames=[...board.querySelectorAll('.f-odd-card')].map(card=>{
        const [x,y]=delta(host,card);
        return {transform:at(x-card.offsetWidth*.36,y-card.offsetHeight*.35,9)};
      });
      ctx.animate(host,[{transform:'none'},...frames,{transform:'none'}],{duration:1900,easing:'ease-in-out'});
    },
    onFeedback(ctx) {if(!ctx.good) inspect(ctx);}
  });
  scenes.register('hidden',{
    onRender(ctx) {
      const board=ctx.app.querySelector('.f-hidden');
      const host=helper(ctx,board,'capi','inspect',board.querySelector('.abc-lens'),lensGrip);
      const id=ctx.state.mvpFind.found.at(-1);
      const found=board.querySelector(`[data-f-object="${id}"]`);
      if (found) visit(ctx,host,found,'reach');
      else visit(ctx,host,board.querySelector('.f-find-clue'),'point');
    },
    onFeedback(ctx) {if(!ctx.good) inspect(ctx);}
  });
  scenes.register('assemble',{
    onRender:assemble,
    onSignal:inspect,
    onFeedback(ctx) {if(!ctx.good) inspect(ctx);}
  });

  scenes.register('wash',{
    onRender(ctx) {
      const pad=ctx.app.querySelector('.clean-pad');
      const tool=pad.querySelector('.clean-wiper').firstElementChild.cloneNode(true);
      helper(ctx,pad,'capi','offer',tool,{...grip,size:.49,anchorX:.38,anchorY:.42,angle:12});
    },
    onSignal(ctx) {
      if (ctx.kind!=='scrub') {
        ctx.release(key);
        return ctx.play(key,'offer');
      }
      const host=ctx.app.querySelector('.clean-pad .abc-helper');
      host.getAnimations?.().forEach(animation=>animation.cancel());
      const [x,y]=delta(host,ctx.button), hand=host.offsetWidth*.48;
      const dry=ctx.detail.tool===1;
      ctx.play(key,'wash');
      reach(ctx,host,hand,0,425,.52);
      ctx.animate(host,[{transform:'none'},{transform:at(x-hand-8,y,-12),offset:.22},
        {transform:at(x-hand+8,y+(dry?0:7),10)},{transform:at(x-hand-8,y,-9)},
        {transform:at(x-hand+6,y-(dry?0:7),9),offset:.72},{transform:'none'}],
        {duration:590,easing:'ease-in-out'});
    }
  });
  scenes.register('care',{
    onRender(ctx) {
      const {app,state:s}=ctx, room=app.querySelector('.care-recipient');
      const item=s.game.tasks[s.done-1]?.answer;
      const prop=room.querySelector('.care-keepsakes > span:last-child > *')?.cloneNode(true);
      const brush=item==='brush';
      const host=helper(ctx,room,'stella',brush?'wash':'offer',prop,
        {...grip,anchorX:brush ? .23 : .38,anchorY:brush ? .7 : .64,angle:brush ? 15 : 0});
      if (!item) return;
      const friend=room.querySelector(':scope > .sprite');
      if (!friend) return;
      const [x,y]=delta(host,friend), edge=x-friend.offsetWidth*.35-host.offsetWidth*.44;
      const lift=item==='lamp'?-16:item==='cushion'||item==='blanket'?16:0;
      const offer=at(edge,y+lift,9);
      reach(ctx,host,host.offsetWidth*.41,brush?0:-host.offsetWidth*.08,435,.54);
      ctx.animate(host,[{transform:'none'},{transform:offer,offset:.3},
        {transform:at(edge,y+lift+(brush?15:3),brush?-8:4)},
        {transform:offer,offset:.7},{transform:'none'}],{duration:620,easing:'ease-in-out'});
      ctx.friend(({brush:'wash',snack:'eat',water:'eat',blanket:'dress',lamp:'inspect',cushion:'nod'})[item]);
    },
    onFeedback(ctx) {if(!ctx.good) {ctx.release(key);ctx.play(key,'listen');}}
  });
})();
