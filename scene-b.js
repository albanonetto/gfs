/* Actor cues for the kitchen, fitting room, studio, notebook, road and storybook. */
(() => {
  'use strict';
  const director=window.STELLA_SCENES;
  if (!director) return;
  const actor=(ctx,key,id)=>ctx.actor(key,ctx.app.querySelector(`.b-actor-${key}`),id);
  const oneShot={loop:false};
  const short={duration:260,easing:'ease-out'};
  const grip={socket:'handL',size:.42,anchorX:.25,anchorY:.66,duration:540};
  function aimAt(ctx,key,target,{weight=.65,duration=430,tip=false}={}) {
    if (!target || ctx.reduced) return;
    const bounds=target.getBoundingClientRect();
    (tip?ctx.aimTipAt:ctx.aimAt)(key,{x:bounds.left+bounds.width/2,y:bounds.top+bounds.height/2},
      {chain:'leftArm',weight,duration});
  }
  function carryToken(ctx,key,source,options={}) {
    const host=ctx.app.querySelector(`.b-actor-${key}`);
    if (!host || !source) return;
    const copy=document.createElement('span');
    copy.className='b-held-token';
    copy.setAttribute('aria-hidden','true');
    copy.append(source.cloneNode(true));
    host.append(copy);
    ctx.equip(key,copy,{...grip,...options,preserve:false});
  }
  function groundCook(ctx) {
    if (ctx.reduced) return;
    const pose=window.STELLA_RIG?.sample('capi','idle',0);
    if (!pose) return;
    for (const [side,foot] of [['leftLeg',pose.footL],['rightLeg',pose.footR]]) {
      if (foot) ctx.aim('cook',{chain:side,x:foot.x/256,y:foot.y/256,weight:.78,blend:100,duration:770});
    }
  }

  director.register('cook',{
    onRender(ctx) {
      actor(ctx,'cook','capi');
      ctx.unequip('cook');
      ctx.release('cook');
    },
    onSignal(ctx) {
      const clips={
        'ingredient-select':'point', 'ingredient-drag':'carry', ingredient:'reach',
        mix:'mix', serve:'eat'
      };
      const clip=clips[ctx.kind];
      if (!clip) return;
      ctx.play('cook',clip,oneShot);
      const dish=ctx.app.querySelector('.b-dish');
      if (ctx.kind==='mix') {
        const spoon=dish?.querySelector(':scope > .b-dish-spoon');
        if (spoon) ctx.equip('cook',spoon,{...grip,size:.51,anchorX:.29,anchorY:.2,angle:24,duration:810});
        aimAt(ctx,'cook',dish,{weight:.42,duration:650});
        groundCook(ctx);
      } else if (ctx.kind==='ingredient') {
        carryToken(ctx,'cook',dish?.querySelector('.b-portion.is-fresh > *'));
        aimAt(ctx,'cook',dish);
      } else if (ctx.kind==='ingredient-drag') {
        carryToken(ctx,'cook',ctx.button?.querySelector('.token > *'),{duration:900});
      } else if (ctx.kind==='ingredient-select') {
        const selected=ctx.app.querySelector('.b-choices .is-chosen');
        aimAt(ctx,'cook',selected);
      }
    },
    onFeedback(ctx) {
      if (!ctx.good) {
        ctx.unequip('cook');
        ctx.release('cook');
        ctx.play('cook','inspect',oneShot);
      }
    }
  });

  director.register('dress',{
    onRender(ctx) { actor(ctx,'fitting','stella'); },
    onSignal(ctx) {
      if (ctx.kind==='outfit-slot') ctx.play('fitting','point',oneShot);
      else if (ctx.kind==='fit') {
        ctx.play('fitting','dress',oneShot);
        ctx.friend('dress');
        const accessory=ctx.app.querySelector(`[data-b-wear-slot="${ctx.detail.slot}"]`);
        carryToken(ctx,'fitting',accessory?.querySelector('.token > *')??accessory?.firstElementChild);
        aimAt(ctx,'fitting',accessory,{weight:.5});
        ctx.animate(accessory,[{translate:'-14px 0'},{translate:'0 0'}],short);
      } else if (ctx.kind==='show-outfit') {
        ctx.play('fitting','guide',oneShot);
        ctx.friend('cheer');
      }
    }
  });

  director.register('sound',{
    onRender(ctx) { actor(ctx,'listener','capi'); },
    onSignal(ctx) {
      if (ctx.kind==='listen' || ctx.kind==='sound-preview') ctx.play('listener','listen',oneShot);
      else if (ctx.kind==='sound-clue') ctx.play('listener',ctx.detail.open?'point':'listen',oneShot);
      else if (ctx.kind==='recognize') ctx.play('listener','nod',oneShot);
    },
    onFeedback(ctx) {
      if (!ctx.good) ctx.play('listener','listen',oneShot);
    }
  });

  const instrumentPace={flute:.78, piano:.95, drum:1.1, shaker:1.28, xylophone:1.4};
  director.register('instruments',{
    onRender(ctx) { actor(ctx,'maestro','stella'); },
    onSignal(ctx) {
      if (ctx.kind==='play-instrument') {
        ctx.play('maestro','play',{loop:false,speed:instrumentPace[ctx.detail.key]??1});
        // Only handheld instruments become hand props. Larger instruments
        // remain on the activity stage instead of floating in one hand.
        if(['flute','shaker'].includes(ctx.detail.key)){
          const token=ctx.app.querySelector(`[data-b-instrument="${ctx.detail.key}"] .token > *`);
          carryToken(ctx,'maestro',token,{size:.47,anchorX:.32,anchorY:.68,angle:ctx.detail.key==='flute'?-25:12,duration:760});
        }else ctx.unequip('maestro');
      }
      else if (ctx.kind==='confirm-instrument') {
        ctx.unequip('maestro');ctx.play('maestro',ctx.state.busy?'cheer':'point',oneShot);
      }
    },
    onFeedback(ctx) {
      if (!ctx.good) ctx.play('maestro','point',oneShot);
    }
  });

  director.register('write',{
    onRender(ctx) {
      actor(ctx,'scribe','stella');
      ctx.unequip('scribe');
      ctx.release('scribe');
    },
    onSignal(ctx) {
      if (ctx.kind!=='trace-point') return;
      const host=ctx.app.querySelector('.b-actor-scribe');
      const {position,previous,complete}=ctx.detail;
      host.style.setProperty('--trace-x',`${position}%`);
      ctx.animate(host,[{left:`${previous}%`},{left:`${position}%`}],short);
      ctx.play('scribe',complete?'cheer':'paint',{loop:false,speed:complete?1:1.4});
      if (complete) {
        ctx.unequip('scribe');
        ctx.release('scribe');
        return;
      }
      const pencil=document.createElement('span');
      pencil.className='b-held-pencil';
      pencil.setAttribute('aria-hidden','true');
      host.append(pencil);
      ctx.equip('scribe',pencil,{...grip,size:.52,anchorX:.36,anchorY:.5,angle:-20,
        followAngle:false,tip:{x:.98,y:.5},preserve:false});
      const drawn=ctx.app.querySelector(`[data-b-point="${ctx.state.done-1}"]`);
      aimAt(ctx,'scribe',drawn,{weight:.8,duration:380,tip:true});
    }
  });

  director.register('obstacle',{
    onRender(ctx) { actor(ctx,'driver','capi'); },
    onSignal(ctx) {
      if (ctx.kind==='steer' || ctx.kind==='drive') ctx.play('driver','steer',oneShot);
      else if (ctx.kind==='pickup') ctx.play('driver','reach',oneShot);
      if (ctx.kind==='drive' || ctx.kind==='pickup') {
        const rider=ctx.app.querySelector('.b-rider');
        ctx.animate(rider,[{translate:'0 0'},{translate:'0 -8px'},{translate:'0 0'}],short);
      }
    },
    onFeedback(ctx) {
      if (!ctx.good) ctx.play('driver','inspect',oneShot);
    }
  });

  // One gesture per branch, in the same order as the chapters in the storybook.
  const storyGestures=[
    [['offer','water'],['inspect','inspect']],
    [['wash','carry'],['reach','offer']],
    [['reach','push'],['dress','inspect']],
    [['offer','carry'],['carry','push']],
    [['carry','guide'],['push','carry']],
    [['dress','push'],['carry','offer']],
    [['offer','offer'],['push','carry']],
    [['inspect','guide'],['point','point']]
  ];
  director.register('story',{
    onRender(ctx) {
      actor(ctx,'story-stella','stella');
      actor(ctx,'story-capi','capi');
    },
    onSignal(ctx) {
      if (ctx.kind==='story-branch') {
        const cast=ctx.app.querySelector('.b-story-cast');
        const origin=ctx.detail.branch===0?48:-48;
        ctx.animate(cast,[{translate:`${origin}px 0`},{translate:'0 0'}],{duration:560,easing:'ease-out'});
        ctx.play('story-stella','walk',oneShot);
        ctx.play('story-capi','walk',oneShot);
      } else if (ctx.kind==='story-inspect') {
        ctx.play('story-stella','inspect',oneShot);
        ctx.play('story-capi','point',oneShot);
      } else if (ctx.kind==='story-help') {
        const {world,game,mvpB}=ctx.state;
        const lead=mvpB.branch===0?'story-stella':'story-capi';
        const partner=mvpB.branch===0?'story-capi':'story-stella';
        ctx.play(lead,storyGestures[world.id-1][game.variant-1][mvpB.branch],oneShot);
        ctx.play(partner,'nod',oneShot);
        const object=ctx.app.querySelector('.b-story-object');
        carryToken(ctx,lead,object?.firstElementChild,{size:.38,anchorX:.34,anchorY:.7,duration:650});
        aimAt(ctx,lead,object,{weight:.55,duration:470});
        ctx.animate(object,[{scale:'.82',opacity:.55},{scale:'1',opacity:1}],short);
      } else if (ctx.kind==='story-end') {
        ctx.play('story-stella','guide',oneShot);
        ctx.play('story-capi','cheer',oneShot);
      }
    },
    onFeedback(ctx) {
      if (!ctx.good) ctx.play('story-capi','inspect',oneShot);
    }
  });
})();
