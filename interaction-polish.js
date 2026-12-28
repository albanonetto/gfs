(() => {
  'use strict';
  const atlas = new Image();
  atlas.onload = () => {
    document.documentElement.style.setProperty('--pose-ratio', atlas.naturalWidth / atlas.naturalHeight);
    document.documentElement.classList.add('poses-ready');
  };
  atlas.src = 'assets/mascot-poses.png';


  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let loaded = 0, frame, tick, speaking = false, guiding = false;
  let started = 0, paused = null, current = '', reaction = 'idle', previousDone = null;
  let mode = '', controllers = [], rigsReady = false, popTimer;
  const castIds = ['stella', 'capi'];
  const rig = window.STELLA_RIG;
  if (rig) Promise.all(castIds.map(id => rig.preload(id))).then(ok => {
    rigsReady = ok.every(Boolean);
    if (rigsReady) paint();
  });
  // The semantic feedback is shared; the actual gesture follows the activity.
  const actionClips = {
    match:'reach', memory:'point', puzzle:'reach', decorate:'reach', paint:'reach',
    collect:'point', count:'point', trail:'walk', dig:'reach', choice:'point',
    pattern:'point', toggle:'cheer', order:'point', grow:'reach', bubble:'pop', sort:'reach',
    navigate:'walk', trace:'walk', shadow:'reach', journey:'walk', odd:'point', hidden:'point',
    assemble:'reach', wash:'reach', care:'reach', cook:'reach', dress:'reach', sound:'point',
    instruments:'point', write:'reach', obstacle:'walk', story:'cheer'
  };
  function gesture(name, index) {
    const action = actionClips[mode] || 'cheer';
    return name === 'cheer' && (!index || action === 'walk' || action === 'pop') ? action : name;
  }
  function destroyCast() {
    clearTimeout(popTimer);
    for (const controller of controllers) controller?.destroy();
    controllers = [];
  }
  function mountCast() {
    const actors = [...frame.querySelectorAll('.actor')];
    if (!rigsReady || controllers.length || actors.length !== 2) return false;
    controllers = actors.map((actor, i) => rig.mount(actor, castIds[i], {speed: i ? .94 : 1}));
    if (!controllers.every(Boolean)) { destroyCast(); return false; }
    actors.forEach(actor => actor.classList.add('rig-live'));
    frame.classList.add('has-rig');
    return true;
  }
  function playCast(name) {
    controllers.forEach((controller, i) => {
      const clip = gesture(name, i);
      const loop = ['idle','listening','victory'].includes(clip);
      controller.play(clip, {restart:!loop, retriggerAfter:180, blend:110, loop, hold:true});
      frame.querySelector('.actor.' + castIds[i]).dataset.rigClip = clip;
    });
  }
  for (const name of ['stella', 'capi']) {
    const image = new Image();
    image.onload = () => {
      if (image.naturalWidth && image.naturalWidth === image.naturalHeight && ++loaded === 2) paint();
    };
    image.src = 'assets/' + name + '-frames.png';
  }
  // Row and duration per drawing, in ms. Hold the opening pose between idle gestures.
  const clips = {
    idle:      [0, [2350, 130, 340, 420]],
    guide:     [0, [90, 120, 320, 580]],
    listening: [0, [760, 130, 410, 300]],
    cheer:     [1, [160, 250, 490, 700]],
    encourage: [2, [240, 310, 370, 700]],
    victory:   [3, [260, 300, 320, 360]]
  };
  function paint() {
    clearTimeout(tick);
    if (!frame?.isConnected || document.hidden) return;
    const name = reaction !== 'idle' ? reaction : guiding ? 'guide' : speaking ? 'listening' : 'idle';
    const now = performance.now();
    const changed = current !== name;
    if (changed) {
      current = name;
      started = now;
    }
    const elapsed = now - started;
    const remaining = guiding ? 1100 - elapsed : reaction === 'cheer' || reaction === 'encourage' ? 1350 - elapsed : Infinity;
    if (remaining <= 0) {
      guiding = false;
      reaction = 'idle';
      frame.closest('.play-page').dataset.pose = reaction;
      return paint();
    }
    let next = remaining;
    if (loaded === 2 || rigsReady) {
      if (!frame.classList.contains('has-frames')) {
        const cast = document.createElement('i');
        cast.className = 'cast';
        cast.setAttribute('aria-hidden', 'true');
        cast.innerHTML = '<i class="actor stella"></i><i class="actor capi"></i>';
        frame.append(cast);
        frame.classList.add('has-frames');
      }
      frame.dataset.clip = name;
      const mounted = mountCast();
      if (controllers.length) {
        if (changed || mounted) playCast(name);
        if (Number.isFinite(next)) tick = setTimeout(paint, Math.ceil(next));
        return;
      }
      const [row, durations] = clips[name];
      frame.querySelectorAll('.actor').forEach((actor, index) => {
        let column = row === 0 ? 0 : 2;
        if (!reduced.matches) {
          const speed = index ? 1.07 : 1;
          let time = (elapsed - index * 135) / speed;
          time %= durations.reduce((sum, duration) => sum + duration, 0);
          column = 0;
          while (time >= durations[column]) time -= durations[column++];
          next = Math.min(next, (durations[column] - time) * speed);
        }
        actor.style.backgroundPosition = (column * 100 / 3) + '% ' + (row * 100 / 3) + '%';
      });
    }
    if (Number.isFinite(next)) tick = setTimeout(paint, Math.ceil(next));
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      paused = performance.now();
      clearTimeout(tick);
    } else {
      if (paused !== null) started += performance.now() - paused;
      paused = null;
      paint();
    }
  });
  if (reduced.addEventListener) reduced.addEventListener('change', paint);
  else reduced.addListener(paint);
  window.addEventListener('stella:voice', event => {
    speaking = !!event.detail?.speaking;
    paint();
  }, true);

  function reset() {
    clearTimeout(tick);
    destroyCast();
    frame = null;
    current = '';
    speaking = guiding = false;
    reaction = 'idle';
    previousDone = null;
    mode = '';
  }

  function showPose(app, pose) {
    const page = app.querySelector('.play-page');
    if (!page) return;
    page.dataset.pose = pose;
    const image = page.querySelector('img.helper-mascot, img.celebration-mascot');
    if (image) {
      const role = image.classList.contains('helper-mascot') ? 'helper-mascot' : 'celebration-mascot';
      // Preserve the actual actors when a step regenerates the board, so their
      // movement and blending continue rather than restarting on every touch.
      if (!frame?.classList.contains(role)) {
        destroyCast();
        frame = document.createElement('span');
        frame.className = role + ' pose-frame';
        frame.setAttribute('role', 'img');
        frame.append(document.createElement('span'));
        current = '';
      }
      frame.setAttribute('aria-label', image.alt);
      image.replaceWith(frame);
    }
    paint();
  }

  function onGuide(app, state) {
    if (state.screen !== 'play' || reaction !== 'idle') return;
    guiding = true;
    current = '';
    showPose(app, reaction);
  }

  function celebrateStep(app, state) {
    app.querySelector('.just-earned')?.classList.remove('just-earned');
    app.querySelectorAll('.play-progress .dot')[state.done - 1]?.classList.add('just-earned');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (state.game.mode === 'journey') {
      // Measure both stops after layout so wrapped routes travel diagonally too.
      const stop = app.querySelector('.a-stop.current');
      if (!stop?.previousElementSibling) return;
      const from = stop.previousElementSibling.getBoundingClientRect();
      const to = stop.getBoundingClientRect();
      stop.style.setProperty('--trip-x', (from.left - to.left) + 'px');
      stop.style.setProperty('--trip-y', (from.top - to.top) + 'px');
      stop.classList.add('travelling');
    } else if (state.game.mode === 'care') {
      app.querySelector('.care-recipient')?.classList.add('grateful');
    }
  }

  function onRender(app, state) {
    mode = state.game.mode;
    showPose(app, reaction);
    if (previousDone === null) app.querySelector('.game-board')?.classList.add('board-arrival');
    else if (state.done > previousDone) celebrateStep(app, state);
    previousDone = state.done;
  }

  function onFeedback(app, state, good, button) {
    mode = state.game.mode;
    guiding = false;
    current = '';
    reaction = good ? 'cheer' : 'encourage';
    showPose(app, reaction);
    // Washing keeps the same board during a swipe to preserve pointer capture.
    if (good && state.game.mode === 'wash' && state.done > previousDone) {
      button?.classList.add('just-cleaned');
      celebrateStep(app, state);
      previousDone = state.done;
    }
  }

  function onFinish(app) {
    reset();
    reaction = 'victory';
    showPose(app, reaction);
  }

  function onRewardPop(app, state) {
    if (state.screen !== 'finish' || reduced.matches || document.hidden) return;
    const capi = app.querySelector('.celebration-mascot .capi');
    if (controllers[1] && capi) {
      if (capi.dataset.rigClip === 'pop') return;
      capi.dataset.rigClip = 'pop';
      controllers[1].play('pop', {restart:true, loop:false, hold:true, blend:65});
      popTimer = setTimeout(() => {
        if (!controllers[1] || !capi.isConnected) return;
        controllers[1].play('victory', {restart:true, loop:true, blend:100});
        capi.dataset.rigClip = 'victory';
      }, 580);
      return;
    }
    if (!capi || capi.classList.contains('pop-hop')) return;
    capi.classList.add('pop-hop');
    capi.addEventListener('animationend', () => capi.classList.remove('pop-hop'), { once: true });
  }

  window.STELLA_MOTION = { onRender, onFeedback, onGuide, onFinish, onRewardPop, reset };
})();

