/* Original illustration cutouts. Source rectangles measured against alpha silhouettes. */
(() => {
  'use strict';
  const rig = window.STELLA_RIG;
  if (!rig) return;
  const cells = [
    [[31,32,277,272],[336,136,218,160],[612,112,140,161],[836,108,160,185],[1078,129,134,138]],
    [[38,331,161,293],[297,413,229,186],[604,410,125,184],[830,400,148,197],[1045,415,176,174]],
    [[19,677,265,221],[298,686,276,219],[605,690,154,175],[819,688,169,216],[1076,687,138,211]],
    [[37,979,238,203],[324,1001,222,188],[612,1009,170,155],[844,1025,153,142],[1063,1010,147,155]],
    [[28,49,272,222],[323,76,232,184],[619,95,110,154],[805,101,174,138],[1070,123,139,92]],
    [[28,322,254,229],[335,388,180,159],[597,366,121,182],[825,377,139,182],[1084,381,110,161]],
    [[22,604,283,268],[340,693,206,166],[625,698,113,164],[822,680,162,183],[1058,710,149,138]],
    [[27,938,279,260],[355,981,192,197],[610,983,109,197],[818,979,148,209],[1083,999,108,174]]
  ];

  // Local contour masks traced around the original dolphin illustrations.
  // The source sheet has a colored rectangular haze; keep the original
  // outlines and pale belly/mouth while dropping that excess background.
  // Points are in source-atlas pixels, converted below after padding.
  const dolphinMasks = [
    [[48,143],[52,119],[67,91],[88,71],[115,56],[144,47],[169,47],[192,53],[219,65],[240,60],[260,59],[280,66],[294,76],[301,88],[299,101],[280,116],[274,131],[279,154],[280,179],[276,204],[267,229],[252,252],[239,272],[195,272],[181,259],[160,250],[135,240],[109,225],[89,231],[70,232],[55,224],[50,211],[55,198],[64,187],[45,185],[31,177],[24,165],[28,154],[39,147]],
    [[320,156],[329,130],[343,109],[366,91],[393,77],[418,74],[445,79],[469,91],[489,110],[510,134],[526,147],[539,148],[550,149],[557,160],[557,175],[549,196],[536,215],[518,231],[497,245],[470,256],[440,261],[410,260],[385,255],[360,242],[341,225],[329,204],[320,181]],
    [[666,121],[664,108],[672,99],[689,93],[705,94],[721,100],[729,111],[731,124],[724,136],[724,154],[716,177],[702,196],[682,212],[662,228],[650,244],[640,253],[631,250],[622,236],[617,219],[616,202],[619,181],[627,161],[640,144],[652,132]],
    [[861,132],[859,118],[866,107],[880,100],[896,99],[911,103],[921,112],[923,128],[922,139],[935,153],[953,166],[968,181],[978,199],[981,218],[977,235],[968,241],[953,236],[932,227],[911,222],[895,207],[889,196],[881,209],[864,221],[846,225],[828,235],[817,241],[808,238],[802,226],[803,208],[811,188],[824,171],[841,156],[855,143]],
    [[1067,200],[1075,184],[1088,166],[1105,151],[1128,135],[1151,125],[1173,121],[1191,123],[1205,130],[1211,139],[1209,151],[1196,168],[1189,184],[1187,197],[1191,211],[1184,217],[1167,208],[1147,202],[1128,199],[1108,201],[1085,209],[1074,213],[1067,209]]
  ];

  // Per-character bind pose: world coordinates below are converted into
  // parent-local offsets. Back limbs and tails render behind the torso.
  function register(i, shape, type, contacts) {
    const bones = [{id:'root', x:120, y:120}];
    const positions = {root:[120,120]};
    function add(id,parent,slot,x,y,w,h,ax,ay,z=0,angle=0,flipX=false,src=null) {
      const [px,py] = positions[parent];
      positions[id] = [x,y];
      const bounds = src || cells[i][slot];
      const rect = [bounds[0]-1,bounds[1]-1,bounds[2]+2,bounds[3]+2];
      const mask=i===4?dolphinMasks[slot].map(([mx,my])=>[(mx-rect[0])/rect[2],(my-rect[1])/rect[3]]):null;
      bones.push({id,parent,x:x-px,y:y-py,angle,z,part:{src:rect,width:w,height:h,anchorX:ax,anchorY:ay,flipX,mask}});
    }
    shape(add);
    // Contacts are normalized points on the authored paw, wing or glove.
    // Use the same anchor and mirror transform as the rendering layer.
    const ik = {};
    for (const [name, parent, u, v, chain] of contacts) {
      const {part} = bones.find(bone => bone.id === parent);
      bones.push({id:name, parent,
        x:(u - part.anchorX) * part.width * (part.flipX ? -1 : 1),
        y:(v - part.anchorY) * part.height
      });
      if (chain) {
        const [id, root, bend] = chain;
        ik[id] = {root, mid:parent, end:name, bend};
      }
    }
    const joints = new Set(bones.map(b=>b.id));
    const times = (duration, vals) => vals.map(([fraction,pose])=>({t:duration*fraction,...pose}));
    const track = (duration, tracks) => Object.fromEntries(Object.entries(tracks).filter(([k])=>joints.has(k)).map(([k,v])=>[k,times(duration,v)]));
    const oscillate = (duration,angle) => [[0,{angle:0}],[.25,{angle}],[.5,{angle:0}],[.75,{angle:-angle}],[1,{angle:0}]];
    const duration=3200+i*110, cheer=980, walk=740+i*20;
    const flying = type==='bird'||type==='dolphin';
    const wave = type==='bird'?30:type==='dolphin'?23:type==='human'?37:18;
    // The same story gestures are fitted to each species: animals use paws,
    // fins or wings; the articulated robot/astronaut additionally bend wrists.
    const action=(duration,...poses)=>{
      const sequence=[[0,{}],...poses,[1,{}]];
      const channel=(joint,k)=>sequence.map(([f,p])=>[f,{angle:p[k]||0}]);
      return {duration,loop:false,easing:'smooth',tracks:track(duration,{
        head:channel('head','n'),body:channel('body','t'),foreNear:channel('foreNear','a'),foreFar:channel('foreFar','b'),
        handNear:channel('handNear','f'),handFar:channel('handFar','g'),hindNear:channel('hindNear','k'),hindFar:channel('hindFar','h'),tail:channel('tail','w'),
        root:sequence.map(([f,p])=>[f,{y:p.y||0}])
      })};
    };
    const clips={
      idle:{duration,loop:true,easing:'smooth',tracks:track(duration,{
        root:[[0,{y:0}],[.5,{y:flying?-4:-1.5}],[1,{y:0}]],
        body:[[0,{scaleY:1}],[.5,{scaleY:1.018}],[1,{scaleY:1}]],
        head:oscillate(duration,3.5),foreNear:oscillate(duration,type==='bird'?8:3.5),
        foreFar:oscillate(duration,-3),tail:oscillate(duration,5)
      })},
      cheer:{duration:cheer,loop:false,easing:'smooth',tracks:track(cheer,{
        root:[[0,{y:0}],[.15,{y:1}],[.34,{y:-10}],[.48,{y:-13}],[.68,{y:0}],[.85,{y:-2}],[1,{y:0}]],
        body:[[0,{}],[.15,{scaleX:1.02,scaleY:.96}],[.34,{scaleY:1.025}],[.68,{scaleY:.97}],[1,{}]],
        head:[[0,{angle:0}],[.32,{angle:-9}],[.62,{angle:8}],[1,{angle:0}]],
        foreNear:[[0,{angle:0}],[.32,{angle:wave}],[.6,{angle:wave*.7}],[1,{angle:0}]],
        foreFar:[[0,{angle:0}],[.32,{angle:-wave*.8}],[.7,{angle:-wave*.4}],[1,{angle:0}]],
        hindNear:[[0,{angle:0}],[.36,{angle:13}],[.65,{angle:-7}],[1,{angle:0}]],
        hindFar:[[0,{angle:0}],[.36,{angle:-10}],[.65,{angle:6}],[1,{angle:0}]],
        handNear:[[0,{angle:0}],[.33,{angle:20}],[.55,{angle:-8}],[.72,{angle:16}],[1,{angle:0}]],
        handFar:[[0,{angle:0}],[.33,{angle:-16}],[.72,{angle:-10}],[1,{angle:0}]],
        tail:[[0,{angle:0}],[.32,{angle:18}],[.62,{angle:-12}],[1,{angle:0}]]
      })},
      paint:action(850,[.19,{a:wave,f:15,n:5}],[.38,{a:wave*.5,f:-19,t:5}],[.57,{a:wave,f:16,n:8}],[.76,{a:wave*.5,f:-16}]),
      dig:action(830,[.2,{a:wave,b:-wave*.65,n:-5}],[.42,{a:-12,b:-8,t:9,n:13,y:5,k:15}],[.65,{a:wave,f:22,n:4}]),
      water:action(920,[.2,{a:wave,f:15,b:-11}],[.4,{a:wave*1.25,f:-8,n:11,t:6}],[.75,{a:wave,f:-6,n:7,t:4}]),
      carry:action(1000,[.22,{a:wave,b:-wave,f:25,g:-25}],[.45,{a:wave,b:-wave,f:25,g:-25,y:-3}],[.73,{a:wave,b:-wave,f:25,g:-25}]),
      inspect:action(900,[.25,{n:14,t:6,a:wave*.6}],[.51,{n:19,t:9,y:3}],[.74,{n:-9,t:4}]),
      wash:action(840,[.16,{a:wave,f:19,n:4}],[.32,{a:-wave*.15,f:-20,t:4}],[.48,{a:wave,f:19}],[.64,{a:-wave*.15,f:-20,t:4}],[.80,{a:wave,f:16}]),
      mix:action(960,[.18,{a:wave,b:-8,f:22,g:-17}],[.35,{a:wave*.35,b:-13,f:-20}],[.53,{a:wave,b:-8,f:22}],[.71,{a:wave*.35,b:-13,f:-20}]),
      eat:action(820,[.22,{a:wave*1.3,n:-8,f:28}],[.44,{a:wave,n:10,f:24}],[.65,{n:-5,a:wave*.8,f:25}]),
      dress:action(990,[.2,{a:wave,b:-wave}],[.37,{a:wave*1.4,b:-wave*1.4,n:-10,f:15,g:-15}],[.65,{a:wave*.6,b:-wave*.6,n:10}]),
      listen:action(1040,[.24,{n:14,a:wave*.65,f:25}],[.52,{n:18,t:3,a:wave*.65,f:25}],[.76,{n:10,a:wave*.65}]),
      play:action(820,[.2,{a:wave,b:-8,f:22,y:-3}],[.38,{a:6,b:-wave,g:-19,y:1}],[.55,{a:wave,b:-8,f:21,y:-3}],[.74,{a:6,b:-wave,g:-19}]),
      steer:action(870,[.2,{a:wave,b:-wave,f:18,g:-18}],[.44,{n:7,t:7,a:wave*1.2,b:-wave*.7}],[.67,{n:-7,t:-7,a:wave*.7,b:-wave*1.2,w:9}]),
      nod:action(690,[.22,{n:15,t:3}],[.42,{n:-10}],[.63,{n:12,t:3}]),
      offer:action(840,[.2,{a:wave*.7,b:-10,f:22}],[.44,{a:wave*1.25,b:-wave*.5,f:-8,t:6,n:8}],[.73,{a:wave*1.15,t:4,n:6}]),
      hide:action(870,[.2,{n:7,a:wave,b:-wave,y:5}],[.49,{n:12,a:wave*1.25,b:-wave*1.25,y:10,k:12,h:-12}],[.75,{y:5,n:7}]),
      push:action(740,[.2,{a:wave*.6,b:-wave*.6,f:20,t:5}],[.43,{a:wave*1.4,b:-wave*1.4,n:7,t:9,k:10,h:-10}],[.7,{a:wave,t:6,n:4}]),
      walk:{duration:walk,loop:true,easing:'smooth',tracks:track(walk,{
        root:[[0,{y:0}],[.25,{y:-6}],[.5,{y:0}],[.75,{y:-6}],[1,{y:0}]],
        head:oscillate(walk,5),foreNear:oscillate(walk,flying?30:18),foreFar:oscillate(walk,flying?-20:-18),
        hindNear:oscillate(walk,-16),hindFar:oscillate(walk,16),handNear:oscillate(walk,12),handFar:oscillate(walk,-12),
        tail:oscillate(walk,18)
      })}
    };
    // The second friends sheet has a stronger translucent matte, particularly
    // around the robot and astronaut's helmets. Keep the dolphin's authored
    // outline masks as well, to remove the remaining coloured border.
    rig.register('friend-'+(i+1),{width:240,height:240,atlas:'assets/friends-rig-'+(Math.floor(i/4)+1)+'.png',alphaPower:i<4?3:4,bones,clips,ik});
  }

  register(0, add => {
    add('body','root',1,139,163,106,78,.5,.5,2);
    add('tail','body',4,183,154,42,43,.20,.5,0);
    add('hindFar','body',3,150,180,45,51,.5,.15,1);
    add('foreFar','body',2,98,178,35,40,.5,.12,1);
    add('hindNear','body',3,161,177,51,58,.5,.12,3);
    add('foreNear','body',2,101,173,44,51,.5,.12,4);
    add('head','body',0,108,151,126,124,.5,.94,5);
  },'rabbit', [['handL','foreNear',.25,.86],['handR','foreFar',.25,.86]]);

  register(1, add => {
    add('body','root',1,139,164,106,86,.5,.5,2);
    add('tail','body',4,174,157,59,58,.08,.75,1);
    add('hindFar','body',3,155,179,40,53,.5,.15,0);
    add('foreFar','body',2,105,178,32,47,.5,.13,0);
    add('hindNear','body',3,163,175,43,57,.5,.12,3);
    add('foreNear','body',2,106,178,34,51,.5,.11,3);
    add('head','body',0,103,172,76,139,.58,.89,4);
  },'dino', [['handL','foreNear',.46,.85],['handR','foreFar',.46,.85]]);

  register(2, add => {
    add('body','root',1,120,174,116,92,.5,.5,2);
    // The illustrator included the seated bear's feet in its torso; don't
    // duplicate them. Arms and full head remain independently articulated.
    add('foreNear','body',2,75,147,46,52,.63,.12,1,5);
    add('foreFar','body',4,165,147,39,60,.36,.12,1,-8);
    add('head','body',0,120,137,130,108,.5,.91,3);
  },'bear', [['handL','foreNear',.26,.80],['handR','foreFar',.35,.86]]);

  register(3, add => {
    add('body','root',1,113,156,119,101,.5,.5,3);
    add('tail','body',3,66,150,60,56,.9,.44,1);
    add('hindFar','body',4,121,191,38,40,.45,.12,1);
    add('hindNear','body',4,104,194,38,40,.45,.12,2);
    add('foreFar','body',2,158,142,63,57,.25,.2,2,-25,true);
    add('foreNear','body',2,89,137,70,63,.25,.2,5);
    add('head','body',0,142,147,122,104,.53,.86,6);
  },'bird', [['handL','foreNear',.85,.83],['handR','foreFar',.85,.83]]);

  register(4, add => {
    add('body','root',1,140,128,108,86,.5,.5,2,0);
    add('tail','body',3,180,143,67,53,.49,.09,0,-55);
    add('foreFar','body',2,125,137,32,45,.67,.13,1,12);
    add('head','body',0,106,131,126,103,.77,.74,4,0);
    add('foreNear','body',2,123,132,40,56,.68,.12,5);
  },'dolphin', [['handL','foreNear',.25,.81],['handR','foreFar',.25,.81]]);

  function humanoid(i, headWidth, headHeight, torsoWidth, torsoHeight, torsoY, headY, armY, legY, palmX) {
    register(i, add => {
      add('body','root',1,120,torsoY,torsoWidth,torsoHeight,.5,.5,3);
      add('hindNear','body',3,102,legY,32,43,.5,.12,1);
      add('hindFar','body',3,138,legY,32,43,.5,.12,1,0,true);
      // Arm source intentionally stops before the illustrated hand. The
      // separate glove takes the elbow as its parent, so it follows a bent arm.
      const arm=cells[i][2], base=[arm[0]+Math.round(arm[2]*.15),arm[1],Math.round(arm[2]*.85),Math.round(arm[3]*.48)];
      // Recover the curved inside sleeve boundary from the source cutout.
      // Robot also has another metal ring before its glove; astronaut's gold
      // cuff starts earlier, so its lower cut must not extend into the hand.
      // Recompute paint size and anchors (including add()'s 1px padding) to
      // preserve the original shoulder pivot and the two-link IK geometry.
      const extraLeft=7,extraBottom=i===5?10:0;
      const upper=[base[0]-extraLeft,base[1],base[2]+extraLeft,base[3]+extraBottom];
      const uw=29*(upper[2]+2)/(base[2]+2),uh=25*(upper[3]+2)/(base[3]+2);
      const ax=(.68*(base[2]+2)+extraLeft)/(upper[2]+2),ay=.12*(base[3]+2)/(upper[3]+2);
      add('foreNear','body',2,120-torsoWidth*.47,armY,uw,uh,ax,ay,2,6,false,upper);
      add('handNear','foreNear',4,120-torsoWidth*.47-5,armY+18,28,38,.5,.15,2,0,false);
      add('foreFar','body',2,120+torsoWidth*.47,armY,uw,uh,ax,ay,2,-6,true,upper);
      add('handFar','foreFar',4,120+torsoWidth*.47+5,armY+18,28,38,.5,.15,2,0,true);
      add('head','body',0,120,headY,headWidth,headHeight,.5,.91,4);
    },'human', [
      ['handL','handFar',palmX,.76,['leftArm','foreFar',-1]],
      ['handR','handNear',palmX,.76,['rightArm','foreNear',1]]
    ]);
  }
  humanoid(5,122,110,84,74,154,131,141,184,.60);

  register(6, add => {
    add('body','root',1,104,161,100,81,.5,.5,2);
    add('tail','body',4,62,151,43,40,.80,.5,0);
    add('hindFar','body',3,89,178,49,55,.5,.12,1);
    add('foreFar','body',2,142,177,36,52,.5,.12,1);
    add('hindNear','body',3,85,176,55,62,.5,.12,3);
    add('foreNear','body',2,137,171,40,58,.5,.12,4);
    add('head','body',0,133,149,133,126,.5,.93,5);
  },'rabbit', [['handL','foreNear',.59,.85],['handR','foreFar',.59,.85]]);

  humanoid(7,126,118,85,87,150,124,132,184,.51);
})();
