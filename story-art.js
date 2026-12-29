// Tiny storybook landmarks. Every SVG is self-contained, including when the same
// destination is shown twice, for instance on the map and in a chapter preview.
(() => {
  'use strict';

  const worlds = [
    ['ff9cbe','e33070','90f2dc','1fb2ab'],
    ['ffbc56','df6326','c1f972','3aaa55'],
    ['abafff','6646c8','5be4ff','228abc'],
    ['ff9cce','d64296','e4adff','9952cd'],
    ['ff9a6c','f14b75','82f1eb','1b98d7'],
    ['ff8367','e83534','83f3ff','2882c3'],
    ['ffc655','f76a28','a4ed50','359947'],
    ['c8a5ff','614bdc','8af8ff','378de7']
  ];
  const ink='#59324a', bright='#fffde9', trim='#ffce3a';
  let serial=0;

  const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const group=(transform,children,cls='')=>`<g transform="${transform}"${cls?' class="'+cls+'"':''}>${children}</g>`;
  const put=(x,y,size,children)=>group(`translate(${x} ${y}) scale(${size})`,children);
  const pen=(fill,stroke,width)=>`fill="${fill}" stroke="${stroke}" stroke-width="${width}"`;
  const path=(d,f,s=ink,w=3.4)=>`<path d="${d}" ${pen(f,s,w)}/>`;
  const line=(d,s=ink,w=3)=>path(d,'none',s,w);
  const paint=(d,f)=>path(d,f,'none');
  const oval=(x,y,rx,ry,f,s='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${pen(f,s,w)}/>`;
  const dot=(x,y,r,f,s='none',w=3)=>oval(x,y,r,r,f,s,w);
  const box=(x,y,a,b,r,f,s=ink,w=3.3)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${r}" ${pen(f,s,w)}/>`;
  const shine=(x,y,k=1)=>put(x,y,k,paint('M0 -12Q2 -2 10 0Q2 2 0 12Q-2 2 -10 0Q-2 -2 0 -12',bright));
  const star=(x,y,k,f=trim)=>put(x,y,k,path('M-3 -14Q0 -21 3 -14L7 -7L15 -6Q20 -5 16 0L10 5L11 13Q12 19 6 16L0 12L-7 16Q-13 18 -11 12L-10 5L-16 0Q-20 -5 -15 -6L-7 -7Z',f,ink,3)+line('M-8 -2L-4 -3L-1 -9',bright,2));
  const blossom=(x,y,k,f)=>put(x,y,k,
    times(5,i=>group(`rotate(${72*i})`,oval(0,-7,5.8,6.5,f,ink,1.6)))+dot(0,0,5,trim,ink,1.5));
  const leaves=(x,y,flip=1)=>group(`translate(${x} ${y}) scale(${flip} 1)`,
    path('M0 0Q-23 -12 -17 -32Q-4 -29 1 -13Q-1 -35 17 -42Q22 -23 8 -11Q21 -20 31 -15Q19 4 0 0Z','#6ac741','#34754d',2.7)+
    line('M4 -7L13 -29M-4 -8L-12 -21M8 -7L21 -13','#c5f778',2.8));
  const note=(x,y,k,angle,f)=>group(`translate(${x} ${y}) rotate(${angle}) scale(${k})`,
    path('M-2 -26L16 -33V-5C16 5 1 6 1 -2Q1 -9 10 -9V-22L4 -20V1C4 11 -13 12 -13 4Q-13 -3 -2 -3Z',f,ink,3));
  const gradient=(id,light,dark)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".23" y2="1"><stop stop-color="${light}"/><stop offset=".45" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;

  function landmark(worldId, chapterIndex) {
    const id=Number(worldId), index=Number(chapterIndex);
    if(!worlds[id-1] || !Number.isInteger(index) || index<0 || index>4)return '';
    const [a,b,c,d]=worlds[id-1].map(h=>'#'+h);
    const prefix='sc-art-'+(++serial)+'-';
    const colors=[[a,b],[c,d],['#fff8cf','#ffae56'],['#ffed70','#f59524'],['#77f6ff','#307ab8'],['#fffdfa','#d5c4ff']];
    const defs=colors.map(([light,dark],k)=>gradient(prefix+k,light,dark)).join('');
    const [rose,mint,cream,gold,glass,pearl]=colors.map((_,i)=>'url(#'+prefix+i+')');
    const portal=(x,y,k=1)=>put(x,y,k,
      path('M-22 0V-28a22 22 0 0 1 44 0V0Z',bright)+path('M-16 0V-28a16 16 0 0 1 32 0V0Z',mint,ink,2.6)+
      line('M-8 -1V-35M2 0V-42M11 0V-36',d,2)+dot(7,-17,4.7,gold,ink,2)+box(-26,-2,52,8,4,cream,ink,2.6));
    const windowAt=(x,y,k=1)=>put(x,y,k,
      dot(0,0,17,cream,ink)+dot(0,0,12,glass,ink,2)+line('M0 -12V12M-12 0H12',bright,2.6)+dot(-5,-5,2.5,bright));
    const flag=(x,y,k=1)=>put(x,y,k,
      line('M0 0V-34',ink,3.6)+path('M0 -31Q15 -38 32 -26L1 -14Z',rose,ink,2.4)+dot(0,-34,3.8,gold,ink,2));
    const rim=(x,y,k=1)=>put(x,y,k,
      box(-62,0,124,11,5,cream)+line('M-52 4H19',bright,2.5));

    function teapot(){
      return path('M62 108C-10 39 90 41 83 93L65 98C69 63 27 77 69 94Z',mint)+
        path('M158 102Q176 92 185 60L211 57Q203 111 162 126Z',mint)+
        group('rotate(-9 199 60)',oval(199,60,17,7,gold,ink)+oval(199,60,10,3,ink))+
        path('M80 61C45 87 45 144 88 151H150C190 137 193 91 154 62Z',rose)+
        paint('M69 95Q107 68 171 84Q189 150 125 151Q47 140 69 95',cream)+
        path('M64 84Q83 43 153 58Q166 64 175 85Q166 101 149 86Q136 103 120 86Q101 99 88 85Q73 98 64 84Z',mint,ink,2.7)+
        rim(118,146,.79)+portal(119,148,.91)+windowAt(77,113,.62)+windowAt(160,113,.62)+
        path('M71 59Q119 3 163 59Z',rose)+dot(117,32,11,gold,ink)+dot(113,28,3,bright)+
        line('M91 48Q96 43 101 43',bright,4)+rim(117,55,.79)+blossom(119,67,.94,bright);
    }
    function egg(){
      return leaves(66,145,-1)+leaves(175,146)+
        path('M67 115C67 70 91 23 119 23C153 23 174 81 174 115C174 175 67 175 67 115Z',cream)+
        path('M72 79L88 69L95 85L110 72L126 89L141 66L151 83L166 72Q152 23 120 23Q87 23 72 79Z',mint)+
        oval(108,46,8,10,d)+dot(134,53,7,d)+dot(97,60,4,d)+line('M92 48Q99 36 108 34',bright,4)+
        oval(89,106,6,8,ink)+oval(151,106,6,8,ink)+dot(87,103,2.4,bright)+dot(149,103,2.4,bright)+
        oval(85,119,9,4,'#ff968e')+oval(154,119,9,4,'#ff968e')+
        path('M107 110H133Q130 127 120 127Q110 127 107 110Z','#b14f56')+
        path('M43 129Q117 143 194 126Q180 163 119 163Q60 163 43 129Z',gold)+
        line('M55 129Q65 148 118 147M132 153Q175 147 183 135','#a85b27',4)+
        blossom(63,137,1.06,rose)+blossom(176,137,.75,bright);
    }
    function shell(){
      return path('M90 126C-31 83 63 21 74 52C62 17 106 13 109 33C128 2 162 26 156 46C176 16 210 59 183 77Q223 85 162 130Z',rose)+
        line('M74 52Q77 69 105 117M109 33L119 110M156 46L135 108M183 77L151 111','#fff2cc',6)+
        path('M32 110Q72 96 120 116Q176 99 208 110C173 178 76 178 32 110Z',mint)+
        oval(120,112,85,17,'#8760aa',ink)+dot(119,93,36,pearl,ink,3.2)+
        dot(106,79,10,bright)+dot(124,67,4,bright)+
        path('M34 110Q119 141 206 110Q178 174 121 153Q66 171 34 110Z',rose)+
        line('M67 129L91 144M103 135L113 145M176 129L150 145','#ffe5a8',5)+star(171,132,.85,gold);
    }
    function telescope(){
      return box(56,94,126,54,8,pearl)+rim(119,145,1.15)+
        path('M53 93A66 66 0 0 1 185 93Z',mint)+
        path('M79 90Q91 26 120 27Q95 46 99 92Z',bright,'none')+
        rim(119,87,1.19)+portal(120,149,.89)+windowAt(76,118,.63)+windowAt(161,118,.63)+
        group('rotate(-20 122 58)',box(94,44,61,28,5,gold)+box(135,39,58,38,7,rose)+
          box(187,34,15,49,7,cream)+oval(202,58,8,22,glass,ink)+line('M201 43V53',bright,3.5)+
          box(128,39,12,38,4,pearl)+line('M150 46H174',bright,4))+
        dot(111,67,17,rose,ink)+star(111,67,.59,gold);
    }
    function toyBox(){
      return group('rotate(-8 48 84)',box(48,42,133,55,12,rose)+box(57,50,114,39,10,'#9b4464'))+
        group('rotate(-19 75 87)',box(50,54,61,63,8,mint)+star(80,79,1.2,gold))+
        group('rotate(9 147 48)',box(116,41,64,55,13,pearl)+line('M148 41V23',ink,4)+dot(148,18,7,rose,ink)+
          box(122,49,52,31,12,'#333969')+dot(138,63,5,bright)+dot(159,63,5,bright)+line('M143 71Q147 77 154 71','#85f8ff',2.8))+
        path('M42 90H200L189 141Q187 155 171 155H65Q52 155 50 141Z',gold)+
        box(35,83,169,18,6,rose)+box(56,100,17,55,4,cream)+box(165,100,17,55,4,cream)+
        dot(65,143,4,ink)+dot(174,143,4,ink)+star(118,120,1.42,rose);
    }

    function tower(){
      const roof=(x,y,k)=>put(x,y,k,
        path('M-35 0L-7 -39Q0 -48 7 -39L35 0Z',rose)+line('M-22 -6L-5 -32',bright,4)+
        box(-38,-6,76,11,5,cream)+dot(0,-42,5.5,gold,ink,2.5));
      const turret=(x,y,k)=>put(x,y,k,box(-28,-68,56,68,6,cream)+roof(0,-68,1)+windowAt(0,-41,.76)+box(-31,-14,62,14,4,mint));
      if(id===4)return flag(120,48,.98)+turret(67,149,.94)+turret(171,149,.94)+
        box(86,82,67,70,5,pearl)+roof(120,92,1.17)+rim(120,145,1.23)+portal(120,151,.91)+star(120,71,.75,gold);
      const cube=(x,y,color,face)=>put(x,y,1,
        path('M-23 -17L-14 -25H26V15L17 23Z',d)+
        box(-26,-20,46,44,6,color)+face+line('M-20 -5V-13H-6','#ffffffac',4));
      return cube(60,128,rose,dot(-3,2,12,gold,ink,2))+
        cube(177,128,mint,path('M-15 13L-4 -9L9 13Z',bright,ink,2.4))+
        box(88,65,66,68,7,cream)+windowAt(121,82,.85)+
        path('M80 59L116 20Q120 15 125 20L161 59Q164 64 157 64H84Q77 64 80 59Z',rose)+
        line('M98 52L116 31',bright,4.6)+
        box(82,103,77,49,5,rose)+portal(120,151,.9)+rim(120,100,.7)+
        star(120,46,.64,gold)+dot(57,85,20,mint,ink)+dot(49,77,6,bright)+cube(174,81,gold,star(-2,1,.75,rose));
    }
    function bridge(){
      const post=(x,y)=>put(x,y,1,box(-9,-72,18,86,6,cream)+box(-14,-72,28,13,5,rose)+dot(0,-82,11,gold,ink)+
        line('M-4 -49V3',bright,3)+dot(1,-10,4,ink));
      return oval(120,145,83,16,glass,'#27739c',3.5)+
        line('M84 141Q90 137 98 141T112 141M128 150Q136 146 147 148',bright,4)+
        flag(62,39,.8)+flag(178,39,.8)+
        line('M36 95Q120 12 204 95',ink,12)+line('M36 95Q120 12 204 95',rose,7)+
        times(5,i=>line(`M${76+22*i} ${57+(i-2)**2*3}v46`,ink,8)+line(`M${76+22*i} ${57+(i-2)**2*3}v46`,cream,4))+
        post(62,123)+post(178,123)+
        path('M22 128Q120 34 218 128L210 150H176Q120 66 64 150H29Z',cream)+
        line('M30 126Q120 43 210 126',b,6)+line('M36 131Q120 55 204 131',bright,3)+
        star(120,92,1.05,gold)+box(22,141,45,12,6,mint)+box(173,141,45,12,6,mint);
    }
    function sail(){
      return flag(122,45,.92)+line('M122 35V132',ink,8)+
        path('M115 39Q63 65 47 103L115 96Z',pearl)+
        path('M128 39Q177 57 188 106L129 91Z',rose)+
        line('M92 59L69 94M108 52L90 93',b,7)+star(150,74,.76,gold)+
        path('M37 106L209 106Q187 154 140 154H91Q56 152 37 106Z',gold)+
        box(30,102,183,15,6,rose)+times(3,i=>windowAt(83+37*i,134,.58))+
        path('M19 144Q41 153 55 139Q78 159 102 143Q123 157 146 143Q170 156 189 136Q207 149 221 145Q201 166 124 163Q39 166 19 144Z',glass,'#1672a6',3);
    }
    function rocket(){
      return group('rotate(25 120 93)',
        path('M100 112L75 124Q62 137 71 156L111 137M138 111L164 125Q178 141 169 156L130 138',rose)+
        path('M117 15Q120 10 124 15Q169 58 144 130H95Q70 62 117 15Z',pearl)+
        path('M96 47Q111 10 120 13Q130 15 145 47Q120 55 96 47Z',rose)+
        line('M107 41L117 25',bright,4)+
        path('M99 132L120 166L140 132Z',gold)+
        path('M111 132L120 151L129 132Z',bright,'none')+
        box(94,123,51,14,5,mint)+
        dot(120,79,22,gold,ink)+dot(120,79,16,glass,ink)+dot(114,73,5,bright)+line('M91 108Q119 118 148 108',b,7))+
        star(57,53,.68,gold)+star(192,110,.9,cream);
    }
    function mill(){
      const sail=path('M-5 -7L-15 -57Q-16 -62 -11 -62H10Q16 -62 16 -57L6 -7Z',pearl)+
        path('M-15 -48L-15 -57Q-16 -62 -11 -62H10Q16 -62 16 -57L15 -48Z',rose,ink,2.2)+
        line('M0 -41V-13',b,3.6);
      return path('M70 153L88 75H152L170 153Z',cream)+
        path('M70 83Q82 35 120 34Q158 35 170 83Q120 92 70 83Z',mint)+
        rim(120,146,.92)+portal(120,152,.91)+
        put(120,66,1,group('rotate(0)',times(4,i=>group(`rotate(${43+i*90})`,sail)),'story-landmark-rotor'))+
        dot(120,66,17,rose,ink)+dot(120,66,9,gold,ink,2)+dot(116,62,3.3,bright)+
        blossom(69,134,.92,rose)+blossom(178,141,.9,pearl);
    }
    function garden(){
      return line('M81 119Q81 69 66 54M120 101Q137 69 121 39M157 113L175 63','#417f3d',9)+
        leaves(100,100,-1)+leaves(142,110)+
        blossom(66,64,2.19,rose)+blossom(121,43,2.63,gold)+blossom(176,68,2.18,pearl)+
        path('M56 97H184L173 142Q170 155 156 155H83Q70 155 67 142Z',rose)+
        box(49,91,143,20,8,mint)+line('M61 97H91',bright,4)+
        path('M117 142C80 119 115 106 120 122C128 104 159 120 123 142Z',bright,ink,2.4);
    }
    function music(){
      const pillar=box(-7,0,14,72,4,cream)+box(-11,2,22,10,3,rose)+box(-12,60,24,10,3,rose);
      return box(48,136,146,12,5,rose)+box(36,145,169,11,4,cream)+
        put(64,66,1,pillar)+put(176,66,1,pillar)+
        path('M39 64Q76 60 107 26Q120 13 133 26Q159 56 201 64Z',rose)+
        path('M87 63L111 27H129L154 63Z',cream,ink,2.6)+
        times(5,i=>path(`M${40+32*i} 63h32v4a16 14 0 0 1 -32 0Z`,i%2?pearl:mint,ink,2.5))+
        star(120,26,1,gold)+note(116,122,1.29,0,rose)+
        note(36,112,.83,-14,gold)+note(202,104,.89,18,gold);
    }

    const wheel=(x,y,k=1)=>put(x,y,k,dot(0,0,21,ink,ink)+dot(0,0,15,gold)+dot(0,0,8,cream,ink)+line('M-10 -6A12 12 0 0 1 0 -12',bright,3));
    const heart=(x,y,k,f=rose)=>put(x,y,k,path('M-3 14C-33 -8 -10 -23 0 -10C10 -23 33 -8 3 14Q0 17 -3 14Z',f,ink,2.6)+line('M-11 -3Q-12 -8 -8 -8',bright,3));
    const crown=(x,y,k=1)=>put(x,y,k,
      path('M-46 -29L-53 -74L-22 -56L0 -88L23 -56L52 -74L44 -29Z',gold)+
      box(-46,-35,91,12,6,cream)+
      dot(-53,-74,7,rose,ink)+dot(52,-74,7,rose,ink)+dot(0,-88,8,rose,ink)+
      path('M0 -68L11 -54L0 -41L-11 -54Z',rose,ink,2.5));
    function coach(){
      return path('M66 124Q28 71 89 52Q117 29 154 53Q217 70 175 124Z',rose)+
        path('M59 91Q61 66 89 68L83 101Q62 105 59 91M182 91Q179 66 151 68L157 101Q179 104 182 91',glass)+
        path('M92 124V78A28 28 0 0 1 148 78V124Z',cream)+
        path('M103 91V80A17 17 0 0 1 137 80V91Z',glass)+heart(120,109,.62)+
        crown(120,67,.62)+
        line('M17 96Q27 128 72 127H179Q213 126 207 102',ink,12)+
        line('M17 96Q27 128 72 127H179Q213 126 207 102',gold,6)+
        wheel(67,132,1.15)+wheel(173,132,1.15);
    }
    function bus(){
      return box(31,52,178,88,21,gold)+box(33,90,174,34,8,rose)+
        box(91,32,58,22,8,mint)+line('M104 43H134',bright,4)+
        times(3,i=>box(44+i*38,62,32,36,6,glass)+line(`M${50+i*38} 82l11 -13`,bright,4))+
        path('M161 63H185Q199 63 199 80V97H161Z',glass)+
        dot(199,113,8,bright,ink)+dot(41,113,6,bright,ink)+
        wheel(75,136)+wheel(166,136)+star(120,116,.7,gold);
    }
    function train(){
      return dot(167,24,13,pearl,ink)+dot(145,36,7,pearl,ink)+dot(182,29,9,pearl,ink)+
        box(49,82,120,46,13,rose)+box(71,61,18,24,4,gold)+
        path('M56 90L50 55H72L66 90Z',mint)+box(44,48,34,13,4,rose)+
        box(115,42,68,90,6,gold)+box(105,33,89,15,6,rose)+
        box(128,56,41,38,7,glass)+line('M137 77L147 64',bright,5)+
        box(38,84,20,47,9,gold)+box(29,110,16,16,6,cream)+star(86,104,.82,gold)+
        box(32,122,167,13,6,mint)+wheel(65,139,.78)+wheel(102,139,.78)+wheel(154,131,1.26);
    }
    function cup(){
      return path('M164 87C229 60 218 132 160 128L160 112Q194 104 182 96Q171 96 166 102Z',gold)+
        oval(119,144,87,14,cream,ink)+
        path('M48 77H175Q171 145 115 145Q56 145 48 77Z',rose)+
        oval(111,77,64,13,cream,ink)+oval(111,79,53,7,'#b85838',ink,2)+
        steam(94,61)+steam(119,50)+steam(145,61)+
        heart(112,113,1.1,bright)+line('M66 97Q68 109 78 117',bright,5);
    }
    function steam(x,y){
      return put(x,y,1,line('M0 0C13 -13 -14 -17 1 -30','#b47756',9)+line('M0 0C13 -13 -14 -17 1 -30',bright,6));
    }
    function picnic(){
      const bun=(x,y,k=1)=>put(x,y,k,
        path('M-27 0L-19 35H19L27 0Z',rose)+line('M-10 5L-7 30M2 6V29M13 6L10 28',b,3)+
        path('M-28 4Q-43 -7 -25 -17Q-31 -30 -9 -30Q7 -49 20 -29Q32 -27 28 -14Q41 4 19 8L-12 8Z',pearl)+
        dot(-1,-36,10,rose,ink)+dot(-5,-39,3,bright));
      return path('M39 144L202 144L224 164H18Z',pearl)+
        path('M55 80L72 147H171L186 80Z',gold)+
        line('M78 79Q119 -34 163 79',ink,16)+line('M78 79Q119 -34 163 79',cream,10)+
        line('M75 107H167M83 132H154M96 108V145M122 110V145M149 112V145','#b56531',3.5)+
        bun(86,73,.88)+dot(147,71,25,rose,ink)+leaves(149,56)+
        path('M50 80H193V99Q180 120 161 99Q146 122 121 99Q102 120 81 99Q61 119 50 99Z',pearl)+
        box(49,77,144,14,6,rose)+heart(121,124,.86);
    }
    function drum(){
      return path('M54 76H186V141Q121 173 54 141Z',rose)+
        path('M54 80L76 136L101 90L123 142L145 89L168 136L186 80',mint,ink,3.2)+
        path('M54 127Q121 153 186 127V142Q121 172 54 142Z',gold)+
        oval(120,75,67,23,gold,ink)+oval(120,74,57,15,cream,ink,2)+
        line('M50 23L102 69M183 16L143 66',ink,12)+line('M50 23L102 69M183 16L143 66',gold,6)+
        dot(103,69,11,mint,ink)+dot(143,66,11,mint,ink)+star(122,113,.84,gold)+
        note(39,102,.76,-12,gold)+note(205,85,.88,14,gold);
    }
    function bot(){
      return box(83,79,74,62,12,mint)+box(60,91,21,38,9,gold)+box(159,91,21,38,9,gold)+
        box(79,136,35,18,8,rose)+box(126,136,35,18,8,rose)+
        box(53,47,29,25,10,gold)+box(158,47,29,25,10,gold)+
        line('M120 40V19',ink,7)+dot(120,16,10,rose,ink)+
        box(66,30,108,64,19,pearl)+box(76,40,88,44,16,'#343055')+
        dot(99,60,7,c)+dot(141,60,7,c)+line('M112 68Q120 80 128 68',bright,3)+heart(120,114,.9);
    }
    function signal(){
      return line('M120 24V147',ink,20)+line('M120 24V147',cream,12)+
        box(54,51,132,66,14,ink)+box(59,56,122,56,10,'#535367',bright,2)+
        ['#ff535e','#ffe15b','#83f24b'].map((f,i)=>dot(83+37*i,84,17,f,ink)+dot(78+37*i,78,5,bright)).join('')+
        box(78,144,84,12,6,gold)+put(120,51,1,flag(0,0,1.2));
    }
    function crownBox(){
      return box(55,103,131,45,7,rose)+box(43,96,154,18,9,mint)+
        crown(120,127,1.14)+box(56,141,130,12,6,gold)+heart(120,125,.98,bright);
    }
    function moon(){
      return path('M134 17C26 2 31 181 143 154Q185 142 186 102Q91 142 134 17Z',gold)+
        line('M72 73Q78 48 98 40',bright,6)+line('M80 93Q90 106 100 93M103 117Q113 129 122 117',ink,4)+
        oval(82,110,8,5,'#ff8b78')+star(152,70,1.25,rose)+
        note(181,50,.81,14,mint)+note(45,83,.84,-20,glass);
    }
    function fossils(){
      const rock=(x,y,k,rot)=>group(`translate(${x} ${y}) rotate(${rot}) scale(${k})`,
        path('M-51 18L-46 -12L-28 -24L28 -23L48 -10L51 18Q0 30 -51 18Z',cream)+
        line('M-42 1L-37 -9L-26 -16H-8',bright,4)+dot(31,6,5,'#e29b58'));
      return rock(78,134,.85,-5)+rock(161,133,.85,4)+rock(122,101,1.1,3)+
        path('M79 77L73 42L98 16L143 18L166 44L158 81Z',gold)+
        path('M120 48Q88 72 118 72Q149 77 126 48Z',b)+
        oval(98,45,6,9,b,ink,2)+oval(120,35,6,10,b,ink,2)+oval(141,45,6,9,b,ink,2)+blossom(69,107,.82,rose);
    }
    function clock(){
      return flag(121,43,.97)+box(73,67,94,81,5,cream)+
        path('M61 74L120 27L179 74Z',rose)+rim(120,144,.94)+
        box(82,116,77,27,6,mint)+times(3,k=>box(89+k*23,121,15,18,4,glass,ink,2.5))+
        dot(120,81,35,gold,ink)+dot(120,81,27,bright,ink)+line('M120 60V81L133 89',ink,5)+dot(120,81,5,rose,ink,2);
    }
    function pearlBox(){
      return group('rotate(-10 61 92)',box(59,32,127,79,20,cream)+box(67,42,111,61,14,'#83426c'))+
        box(50,99,140,52,9,cream)+box(65,100,15,52,4,mint)+box(159,100,15,52,4,mint)+
        dot(90,81,21,pearl,ink)+dot(148,81,21,pearl,ink)+dot(119,77,27,pearl,ink)+dot(110,66,7,bright)+
        box(44,94,151,16,6,gold)+star(119,119,1.08,rose);
    }
    function satellite(){
      const panel=box(-18,-29,36,58,4,glass)+line('M-15 -11H15M-15 11H15M0 -26V26',bright,2.5);
      return group('rotate(-16 120 93)',
        line('M45 95H194',ink,15)+line('M45 95H194',gold,8)+
        put(51,95,1,panel)+put(188,95,1,panel)+
        box(87,61,66,69,8,pearl)+box(99,128,42,13,6,mint)+
        path('M108 61Q81 55 82 32H158Q158 55 132 61Z',rose)+line('M120 50V20',ink,5)+dot(120,20,7,gold,ink)+
        windowAt(120,96,1.34));
    }
    function clink(){
      return group('translate(12 44) rotate(17 60 50) scale(.52)',cup())+
        group('translate(228 44) rotate(-17 -60 50) scale(-.52 .52)',cup())+
        star(120,49,.75,gold)+note(28,63,.78,-12,mint)+note(209,62,.72,15,gold);
    }
    function bubbles(){
      const bubble=(x,y,r)=>put(x,y,r/30,dot(0,0,30,glass,ink,2.8)+line('M-21 0Q-20 -14 -8 -18',bright,5)+
        line('M0 23Q16 22 22 7','#ffb0d8',4)+dot(1,-20,2.8,bright));
      return bubble(85,47,26)+bubble(161,59,41)+bubble(162,128,24)+bubble(92,108,49)+
        note(89,126,1.19,5,gold)+heart(162,63,1.05);
    }
    function radio(){
      return path('M66 64V50Q66 28 88 28H152Q174 28 174 50V65H161V51Q161 41 149 41H91Q79 41 79 52V64Z',gold)+
        box(42,56,156,92,17,mint)+box(52,68,136,21,9,pearl)+line('M63 78H176',ink,3)+line('M136 71V84',b,6)+
        times(2,i=>dot(82+76*i,117,23,ink)+dot(82+76*i,117,18,rose)+dot(82+76*i,117,9,gold,ink))+
        note(41,56,.97,-14,gold)+note(198,47,.84,13,rose);
    }
    function chimes(){
      return box(48,66,145,57,12,cream)+
        ['#fa725d',gold,mint,glass,'#bb8ae9'].map((color,i)=>box(41+32*i,41+8*i,31,116-15*i,8,color)+
          dot(56+32*i,81,4,ink)+dot(56+32*i,116,4,ink)).join('')+
        note(98,42,.93,0,rose)+note(169,55,1.2,16,mint);
    }
    function message(){
      return box(42,57,156,89,12,pearl)+path('M44 138L120 86L196 138Q198 150 185 150H55Q42 149 44 138Z',mint)+
        path('M44 65L120 115L196 65Q198 55 185 55H55Q42 55 44 65Z',cream)+
        heart(120,99,1.55)+star(157,33,.76,gold)+note(80,49,.97,-12,gold);
    }

    function footprints(){
      const foot=path('M-18 1Q-29 -35 -8 -15Q5 -45 10 -13Q33 -25 21 0L15 17Q0 34 -15 17Z',rose,ink,3.5)+
        line('M-8 13Q0 18 7 12',bright,3);
      return path('M38 153Q21 119 94 95Q118 84 91 62Q70 41 104 18Q166 5 182 33Q195 58 169 82Q157 99 184 114Q206 126 207 153Z',cream)+
        group('translate(135 40) rotate(-21) scale(.73)',foot)+
        group('translate(147 85) rotate(19) scale(.87)',foot)+
        group('translate(97 121) rotate(16) scale(1.2)',foot)+
        leaves(72,98,-1)+leaves(174,140,1)+blossom(60,96,1.1,rose);
    }
    function ball(){
      return dot(119,89,65,rose,ink,4)+
        path('M59 63Q86 12 137 27Q161 42 129 75Q89 94 59 63Z',gold)+
        path('M125 71Q174 52 181 72Q194 121 144 148Q133 107 125 71Z',mint)+
        path('M125 71Q95 105 90 146Q117 161 144 148Q148 104 125 71Z',pearl)+
        dot(125,71,16,bright,ink)+line('M76 59Q86 43 101 42',bright,6)+star(174,130,.8,gold);
    }
    function home(){
      return box(51,112,140,36,19,pearl)+
        path('M54 121C51 24 185 23 185 121Z',glass)+
        line('M75 96Q77 76 102 72',bright,6)+
        path('M119 53V30L158 22V51Z',rose)+dot(119,30,5,gold,ink)+
        rim(120,115,1.31)+rim(120,145,1.13)+
        box(93,103,54,50,9,pearl)+portal(120,150,.82)+
        star(128,85,.75,gold)+times(2,i=>dot(72+i*96,134,6,rose,ink));
    }
    function carrot(){
      return put(123,61,1.26,leaves(0,0))+
        path('M78 74Q81 43 124 46Q180 49 156 95Q140 134 87 154Q69 158 78 74Z',rose)+
        line('M86 114L109 118M127 91L152 95M84 82L102 85','#c65325',4.5)+
        line('M91 73Q94 61 116 60',bright,6)+leaves(160,144,1)+blossom(150,131,.82,bright);
    }
    function track(){
      const marker=(x,y)=>put(x,y,.72,path('M-17 0L-6 -48Q0 -55 6 -48L18 0Z',rose)+box(-23,-6,46,10,4,cream)+line('M-8 -20H8',bright,8));
      return oval(123,122,100,32,rose,ink)+oval(123,122,58,16,mint,ink)+
        oval(123,122,80,24,'none',bright,3)+marker(58,145)+marker(183,95)+
        group('rotate(16 120 119)',line('M111 120V23',ink,6)+
          path('M111 25Q133 10 165 21L165 61Q130 52 111 65Z',bright)+
          paint('M112 26L130 19V41L112 45ZM130 41L147 37V57L130 59ZM147 19L164 21V41L147 37Z',ink));
    }
    function coral(){
      const branch=(x,y,k,f)=>group(`translate(${x} ${y}) scale(${k})`,
        path('M-13 0Q-5 -62 -25 -71C-58 -81 -49 -126 -34 -111Q-30 -89 -14 -88Q-21 -132 -2 -122Q3 -103 5 -55Q26 -61 26 -82Q28 -102 43 -91Q52 -49 9 -38L12 0Z',f)+
        line('M-10 -111Q-6 -88 -5 -67',bright,4));
      return branch(92,150,1,rose)+branch(156,145,.72,mint)+
        oval(120,149,69,11,gold,ink)+dot(66,124,12,pearl,ink)+
        heart(129,67,1.19,gold)+star(166,139,.96,rose);
    }
    function dino(){
      return path('M63 124Q33 127 27 82Q48 101 59 89Q72 72 110 80Q131 37 166 54Q220 68 201 110Q196 123 169 124L140 145H80Z',mint)+
        path('M60 90Q41 61 65 61Q65 42 88 59Q106 39 112 67L106 80Q79 74 60 90Z',rose)+
        oval(82,129,29,22,mint,ink)+oval(131,136,23,16,mint,ink)+
        line('M138 82Q146 95 159 81',ink,4)+oval(142,99,12,6,'#ffab81')+
        path('M151 119Q160 93 202 97Q218 122 191 128Q168 135 151 119Z',cream)+
        dot(177,109,3.5,ink)+dot(191,108,3,ink)+
        line('M175 119Q182 124 192 117',ink,2.8)+
        heart(128,30,.65,rose)+dot(80,98,7,d)+dot(98,91,4,d);
    }
    function cupcakes(){
      return box(57,142,123,14,7,mint)+box(99,110,41,36,6,cream)+box(39,101,163,17,8,mint)+
        path('M66 59H173L156 103H82Z',gold)+line('M88 69L95 95M114 72V98M140 68L135 96',b,5)+
        path('M61 56Q60 43 81 40Q79 28 107 29Q114 12 132 25Q158 20 158 43Q184 47 176 62Q161 79 138 63Q121 79 103 64Q80 80 61 56Z',rose)+
        dot(119,23,14,'#ed4357',ink)+dot(114,19,4,bright)+star(88,48,.53,gold)+heart(147,48,.54,bright);
    }
    const scenes=[
      [teapot, cup, bridge, cupcakes, clink],
      [egg, fossils, footprints, dino, drum],
      [ball, clock, bus, mill, moon],
      [crownBox, tower, coach, garden, music],
      [shell, pearlBox, sail, coral, bubbles],
      [toyBox, tower, train, bot, radio],
      [carrot, signal, track, picnic, chimes],
      [telescope, satellite, rocket, home, message]
    ];
    const body=scenes[id-1][index]();
    const shadow=oval(120,158,103,12,'#38314b3d')+oval(120,156,82,9,'#3e233b40');
    const sides = id===5 ? dot(30,90,9,'#b5f8ff8c',bright,2.2)+dot(39,66,5,'#c4f8ff8c',bright,2)+dot(201,49,8,'#b5f8ff8c',bright,2) :
      id===8 ? star(32,95,.69,gold)+star(212,74,.48,pearl) :
      put(47,155,.96,leaves(0,0,-1))+put(193,155,.83,leaves(0,0,1));
    const foreground=id===8 ? oval(62,155,12,6,pearl,ink,2.5)+oval(177,158,8,5,pearl,ink,2.4):
      id===5 ? star(51,145,.86,gold)+dot(190,150,11,pearl,ink):
      blossom(43,146,.88,bright)+blossom(199,143,.97,gold)+blossom(181,154,.6,bright);
    return `<svg class="story-landmark" viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">
      <defs>${defs}</defs>
      <g class="story-landmark-shadow">${shadow}</g>
      <g class="story-landmark-body">${sides}${body}${foreground}</g>
      <g class="story-landmark-spark">${shine(37,44,.86)}${shine(198,32,.67)}</g>
    </svg>`;
  }
  window.STORY_ART={landmark};
})();
