(() => {
  'use strict';

  // Angles in degrees relative to the illustrated rest pose. Lead with the
  // visible right arm, avoiding Stella's broad hair silhouette and Capi's muzzle.
  function motions(capi) {
    const dir = -1;
    const lead = 'L', other = 'R';
    const clip = (duration, tracks, loop = false) => ({ duration, tracks, loop, easing: 'smooth' });
    const turns = (...keys) => keys.map(([t, angle]) => ({ t, angle: dir * angle }));
    const face = (...keys) => keys.map(([t, frame]) => ({ t, frame }));
    const stretch = (...keys) => keys.map(([t, scaleY]) => ({ t, scaleY, scaleX: 1 + (1 - scaleY) * .5 }));
    const lift = (...keys) => keys.map(([t, y]) => ({ t, y }));
    const breath = capi ? 3780 : 4220;
    const beat = breath / 4;
    const blink = capi ? 1280 : 2840;
    const stride = capi ? 780 : 900;
    const step = stride / 4;

    // Stage gestures describe separate shoulders, elbows, head and torso.
    // Their contact pose is reached early enough for short toddler-game steps.
    const act = (duration, poses) => clip(duration, {
      ['arm'+lead]: turns(...poses.map(([f,p])=>[duration*f,p.a||0])),
      ['forearm'+lead]: turns(...poses.map(([f,p])=>[duration*f,p.f||0])),
      ['arm'+other]: turns(...poses.map(([f,p])=>[duration*f,p.b||0])),
      ['forearm'+other]: turns(...poses.map(([f,p])=>[duration*f,p.g||0])),
      neck: turns(...poses.map(([f,p])=>[duration*f,p.n||0])),
      torso: turns(...poses.map(([f,p])=>[duration*f,p.t||0])),
      root: lift(...poses.map(([f,p])=>[duration*f,p.y||0])),
      ['thigh'+lead]: turns(...poses.map(([f,p])=>[duration*f,p.k||0])),
      ['shin'+lead]: turns(...poses.map(([f,p])=>[duration*f,p.h||0]))
    });
    const gesture = (duration,...poses) => act(duration,[[0,{}],...poses,[1,{}]]);

    function jump(duration, height, both) {
      const k = duration / 10;
      return clip(duration, {
        torso: stretch([0,1], [k,.91], [3*k,1.03], [5*k,1], [7*k,.93], [9*k,1.02], [duration,1]),
        root: lift([0,0], [k,0], [3*k,-height*.89], [4*k,-height], [5*k,-height*.89], [7*k,0], [duration,0]),
        neck: turns([0,0], [k,3], [4*k,-6], [7*k,4], [duration,0]),
        head: face([0,0], [2*k,2], [7*k,0]),
        pack: lift([0,0], [k,-3], [3*k,4], [5*k,-2], [7*k,3], [duration,0]),
        ['arm'+lead]: turns([0,0], [k,-6], [4*k,108], [6*k,99], [8*k,23], [duration,0]),
        ['forearm'+lead]: turns([0,0], [2*k,14], [4*k,33], [7*k,46], [duration,0]),
        ['arm'+other]: turns([0,0], [k,5], [4*k,both ? -95 : -39], [6*k,-44], [duration,0]),
        ['forearm'+other]: turns([0,0], [4*k,both ? -43 : -12], [7*k,-18], [duration,0]),
        ['thigh'+lead]: turns([0,0], [k,0], [4*k,15], [7*k,0], [duration,0]),
        ['shin'+lead]: turns([0,0], [k,0], [5*k,23], [7*k,0], [duration,0])
      });
    }

    return {
      idle: clip(breath, {
        torso: stretch([0,1], [beat,1.031], [2*beat,1], [3*beat,1.024], [breath,1]),
        neck: turns([0,0], [beat,3], [2*beat,0], [3*beat,-3], [breath,0]),
        head: face([0,0], [blink,1], [blink+120,0]),
        ['arm'+lead]: turns([0,0], [beat,5], [2*beat,0], [3*beat,3], [breath,0]),
        ['forearm'+other]: turns([0,0], [2*beat,7], [breath,0]),
        pack: lift([0,0], [beat,2], [2*beat,0], [3*beat,1], [breath,0])
      }, true),
      guide: clip(1100, {
        torso: turns([0,0], [280,4], [830,2], [1100,0]),
        neck: turns([0,0], [340,-9], [700,-4], [1100,0]),
        ['arm'+lead]: turns([0,0], [270,76], [810,74], [1100,0]),
        ['forearm'+lead]: turns([0,0], [290,71], [430,48], [570,78], [710,48], [830,69], [1100,0])
      }),
      listening: clip(2000, {
        torso: stretch([0,1], [600,1.02], [1050,.98], [1520,1.02], [2000,1]),
        neck: turns([0,0], [400,8], [980,4], [1450,7], [2000,0]),
        head: face([0,3], [1230,1], [1350,3]),
        ['arm'+other]: turns([0,0], [700,-11], [1600,-9], [2000,0]),
        ['forearm'+other]: turns([0,0], [640,28], [1500,33], [2000,0])
      }, true),
      cheer: jump(1350,22,true),
      pop: jump(480,28,false),
      encourage: clip(1350, {
        torso: stretch([0,1], [380,.95], [800,1.02], [1350,1]),
        head: face([0,3], [920,0]),
        neck: turns([0,0], [340,-7], [540,-2], [790,-6], [1350,0]),
        ['arm'+lead]: turns([0,0], [430,21], [950,18], [1350,0]),
        ['forearm'+lead]: turns([0,0], [400,43], [620,31], [860,48], [1350,0]),
        ['forearm'+other]: turns([0,0], [540,29], [1350,0])
      }),
      victory: clip(1800, {
        ...jump(1800,25,true).tracks,
        ['arm'+lead]: turns([0,0], [160,-5], [540,106], [850,89], [1150,105], [1460,97], [1800,0]),
        ['arm'+other]: turns([0,0], [180,3], [520,-96], [1180,-91], [1480,-99], [1800,0]),
        neck: turns([0,0], [450,6], [940,-8], [1350,4], [1800,0])
      }),
      point: clip(1100, {
        neck: turns([0,0], [350,6], [800,4], [1100,0]),
        ['arm'+lead]: turns([0,0], [280,76], [690,73], [1100,0]),
        ['forearm'+lead]: turns([0,0], [300,16], [750,12], [1100,0])
      }),
      reach: clip(1000, {
        torso: turns([0,0], [420,8], [630,7], [1000,0]),
        neck: turns([0,0], [500,-5], [1000,0]),
        ['arm'+lead]: turns([0,0], [440,47], [640,42], [1000,0]),
        ['forearm'+lead]: turns([0,0], [420,20], [640,31], [1000,0]),
        ['arm'+other]: turns([0,0], [480,-15], [1000,0])
      }),
      // Each scene action is a different coordinated pose sequence rather than
      // an alias of the celebration animation. Angles are relative to bind.
      paint: gesture(850,[.18,{a:56,f:35,t:5,n:5}],[.37,{a:75,f:17,t:8,n:9}],[.56,{a:50,f:39,t:4,n:3}],[.76,{a:68,f:20,t:6,n:6}]),
      dig: gesture(830,[.17,{a:68,f:42,b:-26,g:-25,n:-4}],[.42,{a:25,f:23,t:13,n:11,y:8,k:14,h:17}],[.65,{a:74,f:26,b:-18,t:4,n:5}]),
      water: gesture(920,[.19,{a:46,f:47,b:-19,g:-24}],[.40,{a:73,f:16,b:-30,g:-15,t:9,n:8}],[.72,{a:72,f:21,b:-25,t:7,n:10}]),
      carry: gesture(1000,[.20,{a:44,f:50,b:-37,g:-53,n:4}],[.40,{a:43,f:53,b:-36,g:-49,y:-3}],[.60,{a:44,f:50,b:-37,g:-53,y:0}],[.78,{a:43,f:52,b:-36,g:-50,y:-2}]),
      inspect: gesture(900,[.24,{a:32,f:86,n:10,t:8}],[.51,{a:35,f:80,n:14,t:10,y:3}],[.72,{a:30,f:85,n:-5,t:8}]),
      wash: gesture(840,[.19,{a:45,f:40,t:7,n:8}],[.33,{a:65,f:11,t:8}],[.47,{a:43,f:42,t:5}],[.61,{a:65,f:11,t:8}],[.76,{a:43,f:42,t:5}]),
      mix: gesture(960,[.18,{a:37,f:54,b:-29,g:-38,n:5}],[.34,{a:54,f:31,b:-32,g:-39,t:6}],[.52,{a:35,f:55,b:-31,g:-37,t:3}],[.68,{a:53,f:31,b:-32,g:-39,t:5}],[.82,{a:37,f:54,b:-29,g:-38}]),
      eat: gesture(820,[.21,{a:43,f:94,n:-6}],[.42,{a:54,f:79,n:5,t:4}],[.61,{a:48,f:85,n:-3}]),
      dress: gesture(990,[.18,{a:55,f:31,b:-51,g:-30}],[.36,{a:92,f:26,b:-81,g:-18,n:-9}],[.56,{a:67,f:30,b:-65,g:-24,n:5}],[.76,{a:31,f:28,b:-30,g:-27}]),
      listen: gesture(1040,[.24,{a:72,f:79,n:12,t:4}],[.52,{a:70,f:82,n:17,t:5}],[.76,{a:72,f:74,n:10,t:3}]),
      play: gesture(820,[.16,{a:48,f:49,b:-45,g:-37}],[.31,{a:24,f:28,b:-65,g:-31,y:1}],[.47,{a:63,f:33,b:-22,g:-25,y:-3}],[.63,{a:24,f:29,b:-65,g:-31,y:1}],[.79,{a:53,f:39,b:-30,g:-32}]),
      steer: gesture(870,[.19,{a:54,f:30,b:-54,g:-30,n:4}],[.40,{a:67,f:23,b:-40,g:-36,t:8,n:8}],[.63,{a:42,f:37,b:-65,g:-22,t:-7,n:-6}],[.81,{a:54,f:30,b:-54,g:-30}]),
      nod: gesture(690,[.22,{n:17,t:4}],[.42,{n:-10,t:-2}],[.63,{n:12,t:3}],[.79,{n:-4}]),
      offer: gesture(840,[.20,{a:44,f:57,b:-22,g:-37,n:3}],[.40,{a:76,f:15,b:-36,g:-33,t:8,n:9}],[.69,{a:74,f:18,b:-33,g:-31,t:7,n:6}]),
      hide: gesture(870,[.24,{a:29,f:75,b:-35,g:-66,y:8,k:15,h:22,n:10}],[.50,{a:37,f:85,b:-38,g:-80,y:14,k:27,h:31,n:12,t:8}],[.73,{a:20,f:43,b:-22,g:-30,y:5,k:10,h:12}]),
      push: gesture(740,[.20,{a:43,f:65,b:-30,g:-45,y:4,k:14,t:5}],[.42,{a:79,f:14,b:-43,g:-16,t:10,n:7}],[.68,{a:70,f:20,b:-36,g:-21,t:8,n:4}]),
      walk: clip(stride, {
        root: lift([0,0], [step,-3], [2*step,0], [3*step,-3], [stride,0]),
        thighR: turns([0,-12], [step,0], [2*step,12], [3*step,0], [stride,-12]),
        thighL: turns([0,12], [step,0], [2*step,-12], [3*step,0], [stride,12]),
        shinR: turns([0,0], [step,21], [2*step,0], [stride,0]),
        shinL: turns([0,0], [2*step,0], [3*step,21], [stride,0]),
        armR: turns([0,12], [2*step,-12], [stride,12]),
        armL: turns([0,-12], [2*step,12], [stride,-12]),
        pack: lift([0,0], [step,3], [2*step,0], [3*step,3], [stride,0])
      }, true)
    };
  }

  // All joints use local design coordinates in a 256px square. Limb shapes
  // are transparent source rectangles, anchored at their proximal joints.
  const part = (src, width, height, anchorX = .5, anchorY = .5, frames) => ({
    src, width, height, anchorX, anchorY, ...(frames ? {frames} : {})
  });
  const bone = (id, parent, x, y, z, image, angle = 0) => ({
    id, ...(parent ? {parent} : {}), x, y, angle, z, ...(image ? {part: image} : {})
  });
  const ik = {
    leftArm: {root: 'armL', mid: 'forearmL', end: 'handL', bend: -1},
    rightArm: {root: 'armR', mid: 'forearmR', end: 'handR', bend: 1},
    leftLeg: {root: 'thighL', mid: 'shinL', end: 'footL', bend: 1},
    rightLeg: {root: 'thighR', mid: 'shinR', end: 'footR', bend: -1}
  };
  function register(id, bones) {
    window.STELLA_RIG?.register(id, {
      width: 256,
      height: 256,
      atlas: 'assets/' + id + '-rig.png',
      // Capi's atlas already has a clean matte. Stella's sheet has residual
      // low-alpha texture around the curls, clothing and limb rectangles.
      alphaPower: id === 'stella' ? 3 : 1,
      bones,
      ik,
      clips: motions(id === 'capi')
    });
  }

  // Each illustration has its own photographed orientation. Keep the joint
  // axes vertical, and compensate with a child drawable's bind angle: this
  // lets the same authored motion drive independently fitted body pieces.
  function segment(id, parent, x, y, z, src, proximal, distal, length, restAngle = 0, socket) {
    const dx = distal[0] - proximal[0], dy = distal[1] - proximal[1];
    const scale = length / Math.hypot(dx, dy);
    const nativeAngle = Math.atan2(-dx, dy);
    const image = part(src, src[2] * scale, src[3] * scale,
      (proximal[0] - src[0]) / src[2], (proximal[1] - src[1]) / src[3]);
    // Place the upper-arm illustration above the forearm's round proximal
    // cap, so the overlap reads as one elbow instead of two outline rings.
    // Both still render above the torso; skeletal offsets are unchanged.
    const paintZ = id.startsWith('forearm') ? 4.9 : z;
    const bones = [bone(id, parent, x, y, z, null, restAngle),
      bone(id + 'Art', id, 0, 0, paintZ, image, -nativeAngle * 180 / Math.PI)];
    if (socket) {
      const [name, atlasX, atlasY] = socket;
      const px = (atlasX - proximal[0]) * scale, py = (atlasY - proximal[1]) * scale;
      const c = Math.cos(nativeAngle), s = Math.sin(nativeAngle);
      bones.push(bone(name, id, c * px + s * py, c * py - s * px));
    }
    return bones;
  }

  const stellaHeads = [[19,17,327,307], [352,18,317,306], [21,932,320,302], [352,932,320,305]];
  register('stella', [
    bone('root', null, 139, 132, 0),
    bone('torso', 'root', 0, 0, 4, part([711,69,213,247],64,75,.54,.06)),
    bone('neck', 'torso', 0, 1, 0),
    bone('head', 'neck', 0, 0, 7, part(stellaHeads[0],126,118,.65,.9,stellaHeads)),
    bone('pack', 'torso', -25, 22, 0, part([983,77,244,229],68,64,.68,.28)),
    ...segment('thighR','torso',-14,62,1,[83,636,164,239],[168,691],[119,846],20,9),
    ...segment('shinR','thighR',0,20,2,[380,639,174,261],[479,664],[455,818],21,-5,['footR',466,875]),
    ...segment('thighL','torso',15,62,1,[691,636,161,238],[759,692],[805,845],20,-8),
    ...segment('shinL','thighL',0,20,2,[1008,640,185,258],[1082,665],[1090,818],21,4,['footL',1103,877]),
    ...segment('armR','torso',-22,14,5,[84,387,148,194],[180,425],[124,548],24,22),
    ...segment('forearmR','armR',0,24,6,[355,413,246,160],[384,538],[525,468],25,11,['handR',515,488]),
    ...segment('armL','torso',21,14,5,[694,379,164,200],[742,423],[815,547],24,-21),
    ...segment('forearmL','armL',0,24,6,[972,381,252,194],[999,541],[1157,464],25,-10,['handL',1134,470])
  ]);

  const capiHeads = [[23,50,292,258],[332,51,290,257],[22,951,294,257],[337,951,291,255]];
  register('capi', [
    bone('root',null,124,132,0),
    bone('torso','root',0,0,4,part([666,66,245,252],96,100,.5,.09)),
    bone('neck','torso',0,0,0),
    bone('head','neck',0,0,7,part(capiHeads[0],132,116,.51,.9,capiHeads)),
    bone('pack','torso',33,36,0,part([976,92,240,201],70,59,.35,.28)),
    ...segment('thighR','torso',-24,73,1,[82,669,157,191],[164,718],[133,825],17,7),
    ...segment('shinR','thighR',0,17,2,[381,682,146,200],[475,709],[465,820],16,-4,['footR',449,867]),
    ...segment('thighL','torso',24,73,1,[705,671,150,187],[763,719],[797,827],17,-7),
    ...segment('shinL','thighL',0,17,2,[1037,684,139,198],[1087,709],[1095,820],16,4,['footL',1111,869]),
    ...segment('armR','torso',-35,30,5,[84,394,157,187],[181,432],[134,548],24,16),
    ...segment('forearmR','armR',0,24,6,[376,379,205,202],[414,544],[526,427],25,8,['handR',500,458]),
    ...segment('armL','torso',35,30,5,[693,393,167,188],[749,430],[813,544],24,-17),
    ...segment('forearmL','armL',0,24,6,[995,400,191,178],[1034,538],[1139,444],25,-8,['handL',1134,447])
  ]);
})();
