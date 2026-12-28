/* Local transforms use design pixels, clockwise degrees and milliseconds. */
(() => {
  'use strict';

  const rigs = new Map();
  const images = new Map();
  const actors = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mix = (a, b, t) => a + (b - a) * t;
  const channels = ['x', 'y', 'angle', 'scaleX', 'scaleY'];

  function register(id, {width, height, atlas, bones, clips, ik = {}, alphaPower = 1}) {
    // Solve parents first. Painter order is independent of the joint tree.
    const index = new Map(bones.map(b => [b.id, b]));
    const visiting = new Set(), order = new Set();
    function visit(b) {
      if (order.has(b)) return;
      if (!b || visiting.has(b)) throw Error('Invalid joint tree: ' + id);
      visiting.add(b);
      if (b.parent != null) visit(index.get(b.parent));
      order.add(b);
      visiting.delete(b);
    }
    if (!id || !atlas || !(width > 0 && height > 0) || !bones.length ||
        index.size !== bones.length || !clips.idle) throw Error('Invalid rig: ' + id);
    bones.forEach(visit);
    const chains = new Map(), roots = new Map(), driven = new Set();
    for (const [name, {root, mid, end, bend = 1}] of Object.entries(ik)) {
      if (!index.has(root) || index.get(mid)?.parent !== root || index.get(end)?.parent !== mid ||
          driven.has(root) || driven.has(mid) || ![1, -1].includes(bend)) {
        throw Error('Invalid IK chain: ' + id + '/' + name);
      }
      const chain = {name, root, mid, end, bend};
      chains.set(name, chain);
      roots.set(root, chain);
      driven.add(root);
      driven.add(mid);
    }
    const layers = bones.filter(b => b.part).sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
    const animations = new Map();
    for (const [name, clip] of Object.entries(clips)) {
      const {duration, tracks = {}, loop = name === 'idle'} = clip;
      if (!Number.isFinite(duration) || duration <= 0) throw Error('Invalid duration: ' + name);
      const keys = new Map();
      for (const [joint, frames] of Object.entries(tracks)) {
        if (!index.has(joint) || !frames.length || frames.some((key, i) =>
          !Number.isFinite(key.t) || key.t < 0 || key.t > duration ||
          (i > 0 && key.t <= frames[i - 1].t))) throw Error('Invalid track: ' + id + '/' + name + '/' + joint);
        keys.set(joint, frames);
      }
      animations.set(name, {name, duration, loop, easing: clip.easing, keys});
    }
    const cleanup = Number.isInteger(alphaPower) ? Math.max(1, Math.min(4, alphaPower)) : 1;
    rigs.set(id, {width, height, atlas, cleanup, order, layers, animations, roots, chains});
  }

  // Some original sheets have a very faint, rectangular background haze.
  // Multiply their alpha by the original alpha two or three times, then
  // composite the cleaned artwork twice to restore opacity on solid colours.
  // Unlike a threshold this keeps gradual edges, hair and whiskers. Drawing-only
  // compositing also works when readback is forbidden (for example file://).
  function cleanAlpha(image, power) {
    if (power === 1) return image;
    const layer = document.createElement('canvas');
    layer.width = image.naturalWidth;
    layer.height = image.naturalHeight;
    const ctx = layer.getContext('2d');
    if (!ctx) return image;
    ctx.drawImage(image, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    for (let pass = 1; pass < power; pass++) ctx.drawImage(image, 0, 0);
    const result = document.createElement('canvas');
    result.width = layer.width;
    result.height = layer.height;
    const output = result.getContext('2d');
    if (!output) { layer.width = layer.height = 0; return image; }
    output.drawImage(layer, 0, 0);
    output.drawImage(layer, 0, 0);
    layer.width = layer.height = 0;
    return result;
  }

  // Share a decoded image and pending request across all characters on an
  // atlas, even when their cleanup profiles differ. Keep one drawable per
  // profile so the first rendering prepares it and later frames reuse it.
  function drawable(entry, power) {
    if (!entry.drawables.has(power)) {
      try { entry.drawables.set(power, cleanAlpha(entry.image, power)); }
      catch { entry.drawables.set(power, entry.image); }
    }
    return entry.drawables.get(power);
  }

  function preload(id) {
    const rig = rigs.get(id);
    if (!rig) return Promise.resolve(false);
    const {atlas} = rig;
    if (!images.has(atlas)) {
      const image = new Image();
      const entry = {image, drawables: new Map([[1, image]]), pending: null};
      entry.pending = new Promise(resolve => {
        image.onload = () => resolve(true);
        image.onerror = () => { images.delete(atlas); resolve(false); };
        image.src = atlas;
      });
      images.set(atlas, entry);
    }
    return images.get(atlas).pending;
  }

  function ready(id) {
    const image = images.get(rigs.get(id)?.atlas)?.image;
    return !!(image?.complete && image.naturalWidth);
  }

  // Each key is a complete offset from the bind pose. Wrap sparse loop tracks
  // across the seam, but clamp the endpoints of single plays.
  const rest = {t: 0};
  function localPose(bone, clip, time, loop) {
    const keys = clip.keys.get(bone.id);
    let a = rest, b = rest, f = 0;
    if (keys) {
      let i = 0;
      while (i < keys.length && keys[i].t <= time) i++;
      a = keys[i - 1] || (loop ? keys[keys.length - 1] : keys[0]);
      b = keys[i] || (loop ? keys[0] : a);
      if (a !== b) {
        const start = a.t - (i === 0 ? clip.duration : 0);
        const end = b.t + (i === keys.length ? clip.duration : 0);
        f = (time - start) / (end - start);
        if ((a.easing ?? clip.easing) === 'smooth') f = f * f * (3 - 2 * f);
      }
    }
    return {
      x: (bone.x ?? 0) + mix(a.x ?? 0, b.x ?? 0, f),
      y: (bone.y ?? 0) + mix(a.y ?? 0, b.y ?? 0, f),
      angle: (bone.angle ?? 0) + mix(a.angle ?? 0, b.angle ?? 0, f),
      scaleX: (bone.scaleX ?? 1) * mix(a.scaleX ?? 1, b.scaleX ?? 1, f),
      scaleY: (bone.scaleY ?? 1) * mix(a.scaleY ?? 1, b.scaleY ?? 1, f),
      frame: a.frame ?? 0
    };
  }

  const degrees = 180 / Math.PI;
  const shortest = angle => angle - 360 * Math.round(angle / 360);
  const validTarget = t => Number.isFinite(t?.x) && Number.isFinite(t.y) &&
    Number.isFinite(t.weight ?? 1) && Math.abs(t.bend ?? 1) === 1;

  // Solve in the shoulder/hip parent's coordinates, undoing even a tilted,
  // stretched torso. Only the rotations change. The offsets to the next two
  // joints define the axes of the illustrated limbs, not a hardcoded +X.
  function aim(pose, parent, chain, target) {
    const root = pose[chain.root], mid = pose[chain.mid], end = pose[chain.end];
    const a = root.local, b = mid.local, c = end.local;
    let {x, y} = target;
    if (parent) {
      const [m, n, p, q, tx, ty] = parent.matrix;
      const determinant = m * q - n * p;
      if (Math.abs(determinant) < 1e-9) return;
      const dx = x - tx, dy = y - ty;
      x = (q * dx - p * dy) / determinant;
      y = (m * dy - n * dx) / determinant;
    }
    x -= a.x;
    y -= a.y;
    const ux = a.scaleX * b.x, uy = a.scaleY * b.y;
    const vx = b.scaleX * c.x, vy = b.scaleY * c.y;
    const upper = Math.hypot(ux, uy), lower = Math.hypot(vx, vy) * Math.abs(a.scaleX);
    if (upper < 1e-9 || lower < 1e-9) return;
    const distance = Math.hypot(x, y);
    const reach = Math.max(Math.abs(upper - lower), Math.min(upper + lower, distance));
    const cosine = (reach * reach - upper * upper - lower * lower) / (2 * upper * lower);
    const bend = (target.bend ?? chain.bend) * Math.acos(Math.max(-1, Math.min(1, cosine)));
    const axis = Math.atan2(uy, ux);
    const angle = distance < 1e-9 ? a.angle :
      (Math.atan2(y, x) - Math.atan2(lower * Math.sin(bend), upper + lower * Math.cos(bend)) - axis) * degrees;
    const elbow = (Math.atan2(Math.sin(axis + bend) / a.scaleY,
      Math.cos(axis + bend) / a.scaleX) - Math.atan2(vy, vx)) * degrees;
    const weight = Math.max(0, Math.min(1, target.weight ?? 1));
    // Keep the unmodified FK angles as the source for the next clip blend.
    // Retarget from current joint offsets, even halfway through a previous fade.
    function turn(joint, desired, start) {
      const base = joint.local.angle;
      const delta = weight * shortest(desired - base);
      joint.fkAngle = base;
      joint.local.angle += target.blend ?
        start + shortest(delta - start) * (target.elapsed / target.blend) : delta;
    }
    turn(root, angle, target.startRoot);
    turn(mid, elbow, target.startMid);
  }

  function solve(rig, clip, time, loop, from, weight, targets) {
    const pose = Object.create(null);
    const fade = weight * weight * (3 - 2 * weight);
    for (const bone of rig.order) {
      const local = localPose(bone, clip, time, loop);
      if (from) {
        // Blend locally so a child follows its parent's arc during transitions.
        const previous = from[bone.id], old = previous.local;
        for (const key of channels) {
          if (key === 'angle') {
            const start = previous.fkAngle ?? old.angle;
            local.angle = start + shortest(local.angle - start) * fade;
          } else local[key] = mix(old[key], local[key], fade);
        }
        if (weight < .5) local.frame = old.frame;
      }
      pose[bone.id] = {local};
    }
    for (const bone of rig.order) {
      const joint = pose[bone.id], {local} = joint;
      const parent = bone.parent == null ? null : pose[bone.parent];
      if (targets?.size) {
        const chain = rig.roots.get(bone.id), target = chain && targets.get(chain.name);
        if (target) aim(pose, parent, chain, target);
      }
      const {x, y, scaleX, scaleY} = local;
      const radians = local.angle * Math.PI / 180;
      const c = Math.cos(radians), s = Math.sin(radians);
      let matrix;
      if (parent) {
        const [a, b, d, e, tx, ty] = parent.matrix;
        matrix = [
          (a * c + d * s) * scaleX, (b * c + e * s) * scaleX,
          (d * c - a * s) * scaleY, (e * c - b * s) * scaleY,
          a * x + d * y + tx, b * x + e * y + ty
        ];
      } else matrix = [c * scaleX, s * scaleX, -s * scaleY, c * scaleY, x, y];
      joint.x = matrix[4];
      joint.y = matrix[5];
      joint.matrix = matrix;
    }
    return pose;
  }

  const clipTime = (clip, t, loop) => loop ? t % clip.duration : Math.min(t, clip.duration);
  function sample(id, name, time = 0, ikTargets) {
    const rig = rigs.get(id), clip = rig?.animations.get(name);
    if (!clip) return null;
    const targets = new Map();
    for (const [key, t] of Object.entries(ikTargets ?? {})) {
      if (rig.chains.has(key) && validTarget(t))
        targets.set(key, {x:t.x, y:t.y, weight:t.weight, bend:t.bend});
    }
    return solve(rig, clip, clipTime(clip, Math.max(0, time), clip.loop), clip.loop, null, 1, targets);
  }

  function draw(ctx, rig, pose) {
    const {width, height} = ctx.canvas;
    const fit = Math.min(width / rig.width, height / rig.height);
    const dx = (width - fit * rig.width) / 2, dy = (height - fit * rig.height) / 2;
    const image = drawable(images.get(rig.atlas), rig.cleanup);
    ctx.resetTransform();
    ctx.clearRect(0, 0, width, height);
    for (const {id, part} of rig.layers) {
      const {local, matrix} = pose[id];
      const src = part.frames?.[local.frame] ?? part.src ?? part.frames[0];
      const w = part.width ?? src[2], h = part.height ?? src[3];
      ctx.setTransform(fit, 0, 0, fit, dx, dy);
      ctx.transform(...matrix);
      if (part.flipX) ctx.scale(-1, 1);
      const x=-(part.anchorX ?? .5)*w, y=-(part.anchorY ?? .5)*h;
      if (part.mask?.length>=3) {
        ctx.save();
        ctx.beginPath();
        part.mask.forEach(([u,v],i)=>i?ctx.lineTo(x+u*w,y+v*h):ctx.moveTo(x+u*w,y+v*h));
        ctx.closePath();
        ctx.clip();
      }
      ctx.drawImage(image, ...src, x, y, w, h);
      if (part.mask?.length>=3) ctx.restore();
    }
  }

  // A single clock for the page. Drop hidden time instead of catching up.
  let request = null;
  const running = new Set();
  function tick(now) {
    request = null;
    for (const actor of running) {
      if (now - actor.last < 1000 / 30 - .5) continue;
      actor.advance(now - actor.last);
      actor.last = now;
    }
    if (running.size && request === null) request = requestAnimationFrame(tick);
  }

  function schedule(actor) {
    if (actor.visible && !document.hidden && !motion.matches && !actor.paused) {
      if (!running.has(actor)) {
        actor.last = performance.now();
        running.add(actor);
      }
      if (request === null) request = requestAnimationFrame(tick);
    } else if (running.delete(actor) && !running.size && request !== null) {
      cancelAnimationFrame(request);
      request = null;
    }
  }

  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const actor = actors.get(entry.target);
      if (!actor) continue;
      actor.visible = entry.isIntersecting && entry.intersectionRatio > 0;
      schedule(actor);
    }
  }, {threshold: [0, .001]});
  const sizes = new ResizeObserver(entries => {
    for (const entry of entries) actors.get(entry.target)?.resize();
  });
  const detached = new MutationObserver(() => {
    for (const [canvas, actor] of actors) {
      if (!canvas.isConnected) actor.destroy();
    }
  });
  document.addEventListener('visibilitychange', () => actors.forEach(schedule));
  window.addEventListener('resize', () => actors.forEach(actor => actor.resize()));
  motion.addEventListener('change', () => actors.forEach(actor => actor.resetMotion()));

  function mount(host, id, options = {}) {
    const rig = rigs.get(id);
    if (!host || !ready(id)) return null;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    canvas.className = 'rig-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);

    let clip = rig.animations.get(options.clip) || rig.animations.get('idle');
    let loop = options.loop ?? clip.loop, hold = options.hold ?? false;
    let speed = options.speed ?? 1;
    let time = 0, pose, from, blend = 0, elapsed = 0;
    const targets = new Map(), listeners = new Set();
    let cssWidth, cssHeight;

    function paint() {
      pose = solve(rig, clip, time, loop, from, blend ? elapsed / blend : 1, targets);
      draw(ctx, rig, pose);
      for (const listener of listeners) listener(controller);
    }

    // The canvas bitmap is fitted at device resolution. Convert both axes back
    // to CSS pixels, independent of page position or transforms on the host.
    function socket(name) {
      const joint = pose[name];
      if (!actors.has(canvas) || !joint) return null;
      const {width, height} = canvas;
      const fit = Math.min(width / rig.width, height / rig.height);
      const sx = fit * cssWidth / width, sy = fit * cssHeight / height;
      const [a, b, c, d, tx, ty] = joint.matrix;
      return {
        x: cssWidth / 2 + sx * (tx - rig.width / 2),
        y: cssHeight / 2 + sy * (ty - rig.height / 2),
        angle: Math.atan2(b * sy, a * sx) * degrees,
        scaleX: Math.hypot(a * sx, b * sy),
        scaleY: Math.hypot(c * sx, d * sy) * (a * d < b * c ? -1 : 1)
      };
    }

    function setTarget(chain, {x, y, weight = 1, bend, blend = 0}) {
      // Static poses settle immediately, without starting another clock.
      if (motion.matches || actor.paused || !Number.isFinite(blend) || blend < 0) blend = 0;
      if (!blend && weight <= 0) return targets.delete(chain.name);
      const offset = joint => joint.local.angle - (joint.fkAngle ?? joint.local.angle);
      targets.set(chain.name, {x, y, weight, bend, blend, elapsed: 0,
        startRoot: offset(pose[chain.root]), startMid: offset(pose[chain.mid])});
    }

    function advanceTargets(delta) {
      for (const [key, target] of targets) {
        if (!target.blend) continue;
        target.elapsed += delta;
        if (target.elapsed >= target.blend) {
          target.blend = 0;
          if (target.weight <= 0) targets.delete(key);
        }
      }
    }

    function play(name, settings = {}) {
      const next = rig.animations.get(name);
      if (!actors.has(canvas) || !next) return false;
      if (next === clip && !actor.paused &&
          (settings.loop ?? next.loop) === loop && (settings.hold ?? false) === hold) {
        // Allow callers to coalesce bursts of accepted touches without
        // repeatedly resetting the gesture before its contact pose is visible.
        // A different action or a completed/paused clip still starts at once.
        const gate = settings.retriggerAfter;
        if (!settings.restart || (Number.isFinite(gate) && elapsed < gate)) return true;
      }
      clip = next;
      loop = settings.loop ?? clip.loop;
      hold = settings.hold ?? false;
      time = elapsed = 0;
      blend = motion.matches ? 0 : Number.isFinite(settings.blend) ? Math.max(0, settings.blend) : 160;
      from = blend ? pose : null;
      actor.paused = false;
      actor.last = performance.now();
      paint();
      schedule(actor);
      return true;
    }

    function destroy() {
      if (!actors.delete(canvas)) return;
      listeners.clear();
      targets.clear();
      actor.visible = false;
      schedule(actor);
      visibility.unobserve(canvas);
      sizes.unobserve(canvas);
      if (!actors.size) detached.disconnect();
      canvas.remove();
    }

    const actor = {
      visible: false, paused: false, destroy,
      advance(delta) {
        const step = delta * speed;
        // Speeds change the rhythm of the clip, not the duration of a
        // cross-fade, IK reach/release or input guard (all in real milliseconds).
        if (targets.size) advanceTargets(delta);
        elapsed += delta;
        if (elapsed >= blend) from = null;
        time = clipTime(clip, time + step, loop);
        const currentClip = clip, currentElapsed = elapsed;
        paint();
        if (clip !== currentClip || elapsed !== currentElapsed || !actors.has(canvas)) return;
        if (!loop && time >= clip.duration) {
          // Return from the pose that was actually painted, not an unblended
          // endpoint. When holding, finish fades at the endpoint before pausing.
          if (!hold && clip.name !== 'idle') play('idle');
          else if (!from && ![...targets.values()].some(target => target.blend)) {
            actor.paused = true;
            schedule(actor);
          }
        }
      },
      resize() {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cw = canvas.clientWidth, ch = canvas.clientHeight;
        const w = Math.max(1, Math.round(cw * dpr));
        const h = Math.max(1, Math.round(ch * dpr));
        if (pose && canvas.width === w && canvas.height === h && cssWidth === cw && cssHeight === ch) return;
        cssWidth = cw;
        cssHeight = ch;
        canvas.width = w;
        canvas.height = h;
        paint();
      },
      resetMotion() {
        if (motion.matches) {
          time = 0;
          from = null;
          advanceTargets(Infinity);
          paint();
        }
        schedule(actor);
      }
    };
    actors.set(canvas, actor);
    actor.resize();
    visibility.observe(canvas);
    sizes.observe(canvas);
    if (actors.size === 1) detached.observe(document.documentElement, {childList: true, subtree: true});
    const controller = {
      play, destroy, socket,
      onPose(listener) {
        if (!actors.has(canvas) || typeof listener !== 'function') return () => {};
        listeners.add(listener);
        listener(controller);
        return () => listeners.delete(listener);
      },
      setIK(name, target) {
        const chain = rig.chains.get(name);
        if (!actors.has(canvas) || !chain || !validTarget(target)) return false;
        setTarget(chain, target);
        paint();
        return true;
      },
      clearIK(name, {blend = 0} = {}) {
        if (!actors.has(canvas) || (name != null && !rig.chains.has(name))) return false;
        if (name == null ? !targets.size : !targets.has(name)) return true;
        for (const [key, target] of targets) {
          if (name == null || key === name) setTarget(rig.chains.get(key), {...target, weight: 0, blend});
        }
        paint();
        return true;
      },
      setPose(name, t = 0) {
        if (!play(name, {restart: true, blend: 0})) return false;
        actor.paused = true;
        time = clipTime(clip, Math.max(0, t), loop);
        paint();
        schedule(actor);
        return true;
      },
      pause() {
        actor.paused = true;
        schedule(actor);
      },
      resume() {
        if (!actors.has(canvas)) return;
        actor.paused = false;
        schedule(actor);
      },
      setSpeed(value) {
        if (Number.isFinite(value) && value > 0) speed = value;
      },
      snapshot() {
        return {clip: clip.name, time, paused: !running.has(actor), pose};
      }
    };
    return controller;
  }

  window.STELLA_RIG = Object.freeze({register, ready, preload, mount, sample});
})();
