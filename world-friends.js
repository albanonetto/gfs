/* Articulated actors and sprite fallback for the eight world friends. */
(() => {
  'use strict';

  const names = [
    'coelho do jardim', 'dinossauro', 'ursinho', 'passarinho do castelo',
    'golfinho', 'robô', 'Ligeirinha', 'astronauta'
  ];
  const heroes = {
    care: '.care-recipient > .sprite[data-art]',
    dress: '.b-friend > .sprite[data-art]',
    navigate: '.v3-nav-actor > .sprite[data-art]',
    trace: '.v3-trace-actor > .sprite[data-art]',
    story: '.b-story-object > .sprite[data-art]'
  };
  const travelModes = new Set(['navigate', 'trace']);
  const frameEnds = [105, 225, 400, 560];
  const percent = index => (index * 100 / 3) + '%';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sheets = new Map();
  let active;
  let timer;

  function loadSheet(sheet) {
    if (!sheets.has(sheet)) {
      const url = 'assets/friends-' + sheet + '.png';
      const ready = new Promise(resolve => {
        const image = new Image();
        image.onload = () => resolve(true);
        image.onerror = () => resolve(false);
        image.src = url;
      });
      sheets.set(sheet, {url, ready});
    }
    return sheets.get(sheet);
  }

  function showFrame(scene) {
    clearTimeout(timer);
    const {actor, started, sticker} = scene;
    if (!scene.ready || !actor?.isConnected) return;
    const elapsed = started === null ? Infinity : performance.now() - started;
    const frame = motion.matches || document.hidden ? -1 : frameEnds.findIndex(end => elapsed < end);
    if (frame === -1 && !sticker) {
      actor.classList.remove('world-friend-playing');
      return;
    }
    actor.style.setProperty('--friend-x', percent(Math.max(0, frame)));
    actor.classList.add('world-friend-playing');
    if (frame >= 0) timer = setTimeout(() => showFrame(scene), frameEnds[frame] - elapsed);
  }

  function prepareFrames(scene) {
    const sheet = loadSheet(Math.floor(scene.index / 4) + 1);
    scene.actor.style.setProperty('--friend-sheet', 'url("' + sheet.url + '")');
    scene.actor.style.setProperty('--friend-y', percent(scene.index % 4));
    if (scene.ready) {
      if (scene.started !== null || scene.sticker) showFrame(scene);
      return;
    }
    if (!scene.ready) {
      const actor = scene.actor;
      sheet.ready.then(ready => {
        if (active !== scene || scene.actor !== actor || !ready) return;
        scene.ready = true;
        if (scene.sticker) {
          scene.host.append(scene.actor);
          scene.host.classList.add('has-world-friend');
        }
        if (scene.started === null) play(scene);
        else showFrame(scene);
      });
    }
  }

  function showSticker(scene) {
    if (!scene.sticker || scene.actor.isConnected) return;
    scene.host.append(scene.actor);
    scene.host.classList.add('has-world-friend');
  }

  function mountRig(scene) {
    if (scene.controller) return;
    showSticker(scene);
    scene.controller = window.STELLA_RIG.mount(scene.actor, scene.rigId);
    if (!scene.controller) {
      prepareFrames(scene);
      return;
    }
    scene.actor.classList.add('world-friend-rig');
    scene.actor.classList.remove('world-friend-playing');
    scene.actor.dataset.friendClip = 'idle';
    const recent = scene.started !== null && performance.now() - scene.started < 900;
    if (scene.sticker || recent) play(scene, scene.clip || 'cheer');
  }

  function prepare(scene) {
    const rig = window.STELLA_RIG;
    if (rig?.ready(scene.rigId)) {
      mountRig(scene);
      return;
    }
    if (!scene.rigReady) scene.rigReady = rig?.preload(scene.rigId) || Promise.resolve(false);
    const actor = scene.actor;
    scene.rigReady.then(ready => {
      if (active !== scene || actor !== scene.actor) return;
      if (ready) mountRig(scene);
      else prepareFrames(scene);
    });
  }

  function play(scene, clip = 'cheer') {
    scene.started = motion.matches || document.hidden ? null : performance.now();
    scene.clip = clip;
    if (scene.controller) {
      if (scene.started !== null) {
        scene.controller.play(clip, {restart: true, retriggerAfter:180, loop: false});
        scene.actor.dataset.friendClip = clip;
      }
    } else showFrame(scene);
  }

  function unmount(scene) {
    scene.controller?.destroy();
    scene.controller = null;
    scene.actor.classList.remove('world-friend-rig', 'world-friend-playing');
    delete scene.actor.dataset.friendClip;
  }

  function reset() {
    clearTimeout(timer);
    if (!active) return;
    unmount(active);
    if (active?.sticker) {
      active.actor.remove();
      active.host.classList.remove('has-world-friend');
    }
    active = undefined;
  }

  function onRender(app, state) {
    const index = state.world.id - 1;
    const selector = heroes[state.game.mode];
    const actor = selector && app.querySelector(selector);
    if (!actor || actor.dataset.art !== names[index]) {
      if (active) reset();
      return;
    }
    if (active?.state === state) {
      if (active.actor === actor) return;
      // The same hero continues its gesture after a board update. Moving its
      // live canvas synchronously preserves the controller, IK and clip phase;
      // the rig's observer still releases canvases when the hero really leaves.
      const canvas = active.controller && active.actor.querySelector('canvas.rig-canvas');
      if (canvas) {
        const clip = active.actor.dataset.friendClip || 'idle';
        active.actor.classList.remove('world-friend-rig', 'world-friend-playing');
        delete active.actor.dataset.friendClip;
        active.actor = actor;
        actor.append(canvas);
        actor.classList.add('world-friend-rig');
        actor.classList.remove('world-friend-playing');
        actor.dataset.friendClip = clip;
        return;
      }
      unmount(active);
      active.actor = actor;
      prepare(active);
      return;
    }
    reset();
    active = {state, actor, index, rigId: 'friend-' + (index + 1), started: null};
    prepare(active);
  }

  function onFeedback(app, state, good) {
    if (good && active?.state === state) play(active, travelModes.has(state.game.mode) ? 'walk' : 'cheer');
  }

  function onFinish(app, state) {
    reset();
    const index = state.world.id - 1;
    const host = app.querySelector('.reward-congrats');
    if (!names[index] || !host) return;
    const actor = document.createElement('span');
    actor.className = 'sprite world-friend-sticker';
    actor.dataset.art = names[index];
    actor.setAttribute('aria-hidden', 'true');
    active = {state, actor, index, rigId: 'friend-' + (index + 1), started: null, host, sticker: true};
    prepare(active);
  }

  function stopPlayback() {
    if (!active || (!document.hidden && !motion.matches)) return;
    active.started = null;
    if (!active.controller) showFrame(active);
    else if (motion.matches) {
      active.controller.play('idle', {restart: true, blend: 0});
      active.actor.dataset.friendClip = 'idle';
    }
  }

  document.addEventListener('visibilitychange', stopPlayback);
  if (motion.addEventListener) motion.addEventListener('change', stopPlayback);
  else motion.addListener?.(stopPlayback);

  // Scene choreography can address the same visible hero instead of adding a
  // second copy. The request survives the next render and atlas preload.
  function sceneAct(state, clip) {
    if (!active || active.state !== state || active.sticker) return false;
    if (clip) play(active,clip);
    return true;
  }
  window.STELLA_FRIENDS = {onRender, onFeedback, onFinish, reset, sceneAct};
})();
