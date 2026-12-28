// Scenery is independent of the hit areas. Keep the centre clear for the toys.
(() => {
  'use strict';
  const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join('');
  const use = (id,x,y,k=1,extra='') => `<use href="#land-${id}" transform="translate(${x} ${y}) scale(${k})" ${extra}/>`;
  const gradient = (name,a,b)=>`<linearGradient id="land-${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const palettes = [
    ['#49cdfa','#fffccc','#c6ee66','#6acb59'],
    ['#59dcd9','#fff7a5','#bde564','#52b980'],
    ['#7dd4ff','#fff9ce','#a4e677','#58cabb'],
    ['#baa0ff','#ffe1c1','#fbd2e3','#ce90df'],
    ['#51eff5','#21b7df','#ffe6a0','#f4b066'],
    ['#ffb875','#ffe49c','#ffe4ae','#ec9b52'],
    ['#44caff','#e4ffff','#c4f661','#78cd44'],
    ['#211965','#6961ce','#ab91e3','#6554ae']
  ];
  const symbols = `
    ${gradient('leaf','#c0ef4a','#449e47')}
    ${gradient('canopy','#80dd51','#168459')}
    ${gradient('bark','#eeae55','#a65426')}
    <g id="land-cloud" fill="#fff"><path d="M-97 0 Q-120 -30 -70 -36 Q-52 -88 -17 -60 Q17 -112 50 -49 Q95 -58 91 -27 Q144 0 74 4H-55Z"/></g>
    <g id="land-spark" fill="currentColor"><path d="M0 -18Q2 -2 13 0Q2 2 0 18Q-2 2 -13 0Q-2 -2 0 -18"/></g>
    <g id="land-flower">
      ${repeat(5,i=>`<ellipse cy="-10" ry="10" rx="7.5" fill="currentColor" transform="rotate(${i*72})"/>`)}
      <circle r="7" fill="#ffb535"/><circle cy="-2" r="5" fill="#ffe35d"/>
    </g>
    <g id="land-bush">
      <path d="M-122 0Q-137 -61 -78 -54Q-80 -102 -26 -85Q6 -130 44 -76Q90 -89 96 -40Q140 -34 122 0Z" fill="url(#land-canopy)"/>
      <path fill="#d0f977" opacity=".54" d="M-73 -60Q-75 -95 -34 -81Q-62 -78 -73 -60M-16 -83Q9 -121 35 -80Q10 -97 -16 -83"/>
      ${repeat(6,i=>use('flower',i*37-91,-20-(i*43%49),.35,'color="#fffcbb"'))}
    </g>
    <g id="land-tree">
      <path fill="url(#land-bark)" d="M-44 4Q-5 -37 -23 -120L-88 -188L-11 -148L22 -232L16 -103L79 -145L19 -67Q16 -16 51 4Z"/>
      <path d="M-11 -10Q4 -44 -6 -85" stroke="#ffc277" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M-131 -168Q-153 -219 -101 -245Q-83 -313 -20 -297Q42 -354 85 -271Q163 -258 128 -199Q168 -140 89 -130Q56 -83 5 -126Q-69 -84 -79 -137Q-124 -128 -131 -168" fill="url(#land-leaf)"/>
      <path d="M-122 -202Q-126 -231 -87 -237Q-82 -295 -14 -282Q42 -334 81 -260Q28 -295 4 -249Q-49 -267 -64 -219Q-104 -226 -122 -202" fill="#e9fa6f" opacity=".72"/>
      ${repeat(11,i=>use('flower',(i*83%196)-89,-151-(i*37%120),.48,'color="#fffac6"'))}
    </g>
    <g id="land-leaves">
      ${repeat(7,i=>`<path fill="url(#land-leaf)" stroke="#469744" stroke-width="2" d="M0 0Q-43 -70 3 -112Q40 -78 0 0" transform="rotate(${i*25-75}) scale(${1-(i%2)*.32})"/>`)}
    </g>
    <g id="land-tower">
      <rect width="74" height="135" x="-37" y="-132" rx="8" fill="#fff0c6" stroke="#ec978a" stroke-width="5"/>
      <path d="M-53 -123L0 -225L53 -123Q0 -109 -53 -123" fill="#b952af" stroke="#994a97" stroke-width="4"/>
      <path fill="#ea82bf" d="M-40 -129L0 -210L-15 -126Z"/>
      <path fill="#6e69b1" d="M-12 -53V-83a12 12 0 0 1 24 0V-53Z"/>
      <path d="M0 -219V-260" stroke="#966197" stroke-width="5"/><path d="M0 -260l44 12 -44 12" fill="#ff5484"/>
    </g>
  `;
  function meadow(id){
    let skyline='';
    if(id===2)skyline=`<path fill="#629c99" d="M95 340L293 118L374 122L597 340"/><path fill="#f4814e" d="M247 170L293 118L374 122L458 205L372 167L351 224L315 145Z"/>${use('cloud',357,101,.53)}`;
    if(id===3)skyline=repeat(14,i=>`<g transform="translate(${i*92} ${188-i*53%74})"><rect width="86" height="163" rx="10" fill="${['#ec8a85','#ffa956','#78b6d0'][i%3]}"/>${repeat(6,j=>`<rect x="${14+j%2*33}" y="${12+Math.floor(j/2)*36}" width="23" height="25" rx="6" fill="#ffefbb"/>`)}</g>`);
    if(id===4)skyline=use('tower',891,313,.86)+use('tower',1030,306,.8)+use('tower',960,308,1.04);
    if(id===7)skyline=`<path d="M0 129Q600 285 1200 129" stroke="#78534f" stroke-width="4" fill="none"/>${repeat(20,i=>`<path d="M${i*60+5} ${133+i*(19-i)*.81}l25 42 22 -42Z" fill="${['#f25552','#fff','#2687d9','#ffbb27'][i%4]}"/>`)}`;
    return `<circle cx="221" cy="130" r="66" fill="#fff7ac" opacity=".6"/><circle cx="221" cy="130" r="51" fill="#ffde54"/>
      <g opacity=".88" class="sky-drift">${use('cloud',152,194,.81)}${use('cloud',740,148,.51)}${use('cloud',1084,176,.93)}</g>
      <path fill="#88cf98" d="M0 291Q193 98 465 268Q684 108 926 260Q1086 137 1200 209V409H0Z"/>
      ${skyline}
      <path fill="#80c75d" d="M0 233Q295 322 535 250T1200 260V370H0Z"/>
      ${use('tree',38,330,1.12)}${use('tree',1150,337,1.02)}
      ${repeat(10,i=>use('bush',i*133,330+(i%2)*9,.6+(i%3)*.17))}
      <path d="M0 291Q593 347 1200 287V800H0Z" fill="url(#land-ground)"/>
      <path fill="#fffe9e" opacity=".31" d="M0 291Q593 347 1200 287Q700 380 0 308Z"/>
      ${repeat(34,i=>`<path d="M${i*233%1192} ${346+i*133%444}q-3 -9 -12 -13l12 4 5 -12 4 14 12 -7 -9 14Z" fill="#fffdb0" opacity=".37"/>`)}
      ${id===7?'<path fill="none" stroke="#e69963" stroke-width="137" d="M-50 615Q610 510 1250 615"/><path fill="none" stroke="#fff7ce" stroke-width="5" stroke-dasharray="40 30" d="M-50 615Q610 510 1250 615"/>':''}
      ${[0,1200].map(x=>`<g transform="translate(${x} 800) scale(${x?-1:1} 1)">${use('bush',44,16,1.36)}${use('leaves',0,-44,1.4)}${use('leaves',148,31,.92)}
      ${repeat(7,i=>use('flower',i*28,-15-(i*23%81),1-i*.068,'color="'+['#ffe57e','#ff8ca6','#fffaf4'][i%3]+'"'))}</g>`).join('')}`;
  }

  function ocean(){
    return `<path d="M77 0H209L88 590H-90ZM340 0H414L244 685H80ZM537 0H595L507 545H380ZM990 0H1090L1160 660H915Z" fill="#fff" opacity=".13"/>
      <path fill="#188fc6" d="M0 335Q163 242 311 392T672 368T1200 305V722H0Z"/>
      <path fill="#167fb0" d="M0 470Q110 364 300 494T744 493T1200 447V740H0Z"/>
      <path d="M0 612Q300 680 585 628T1200 616V800H0Z" fill="url(#land-ground)"/>
      ${[0,1200].map(x=>`<g transform="translate(${x} 734) scale(${x?-1:1} 1)">
        <path d="M44 0Q17 -129 66 -210M39 -77Q129 -108 122 -163M63 -167L17 -228M93 -111L87 -162" stroke="#ff8384" stroke-width="24" stroke-linecap="round" fill="none"/>
        ${use('leaves',61,64,1.25)}${use('leaves',172,82,.83)}
        ${repeat(8,i=>`<circle class="ocean-air" style="animation-delay:-${i*1.3}s" cx="${20+i*67%121}" cy="${-78-i*66}" r="${6+i%3*5}" stroke="#fff" fill="#fff3" stroke-width="3" opacity=".69"/>`)}
      </g>`).join('')}`;
  }
  function orbit(){
    return `${repeat(67,i=>use('spark',i*227%1200,i*73%608,.2+i%6*.09,'color="#fff6cb"'))}
      <g transform="translate(985 177) rotate(-22)">
        <circle r="69" fill="#ffbc68"/><path d="M-65 -16Q-12 2 66 -18M-65 10Q12 30 65 9" fill="none" stroke="#ef816a" stroke-width="10"/>
        <path d="M-63 -20C-260 13 -2 55 95 19Q168 -6 63 -20Q195 7 9 11T-63 -20" fill="#ffe4aa"/>
      </g>
      <path d="M0 634Q525 455 1200 636V800H0Z" fill="url(#land-ground)"/>
      ${repeat(12,i=>`<ellipse cx="${i*331%1210}" cy="${643+i*79%170}" rx="${22+i%4*15}" ry="${8+i%4*4}" stroke="#ad93eb" stroke-width="5" fill="#6955ac"/>`)}`;
  }
  function workshop(){
    return `${repeat(12,i=>`<rect x="${i*100}" width="49" height="600" fill="#fff2"/>`)}
      <rect x="740" y="106" width="330" height="211" rx="32" fill="#67d9ff" stroke="#fffce9" stroke-width="16"/>
      ${use('cloud',807,270,.53)}${use('cloud',988,194,.6)}
      <path d="M905 106V317M739 218H1070" stroke="#fffce9" stroke-width="11"/>
      <path d="M0 440H1200" stroke="#ad664b" stroke-width="36"/>
      <path d="M0 432H1200V800H0Z" fill="url(#land-ground)"/>
      ${repeat(9,i=>`<path d="M${i*150} 434l${(i-4)*125} 366" stroke="#de9658" stroke-width="4" opacity=".52"/>`)}
      ${repeat(3,i=>`<g transform="translate(${32+i%2*82} ${337-Math.floor(i/2)*87})"><rect width="81" height="84" rx="12" fill="${['#ef6465','#4da9df','#83c859'][i]}" stroke="#fff3c4" stroke-width="5"/>${use('spark',40,42,1.45,'color="#fff"')}</g>`)}`;
  }
  const cache = new Map();
  function draw(id){
    if(cache.has(id))return cache.get(id);
    const [a,b,c,d]=palettes[id-1];
    const art=`<svg class="landscape" aria-hidden="true" viewBox="0 0 1200 800" preserveAspectRatio="none">
      <defs>${gradient('sky',a,b)}${gradient('ground',c,d)}${symbols}</defs>
      <rect width="1200" height="800" fill="url(#land-sky)"/>
      ${id===5?ocean():id===6?workshop():id===8?orbit():meadow(id)}
    </svg>`;
    cache.set(id,art);
    return art;
  }
  // Background touches are exploratory, never a wrong answer.
  function touch(e,id){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const page=e.target.closest('.meadow-home,[data-land]');
    if(!page)return;
    const burst=document.createElement('span');
    burst.className='garden-touch';
    burst.setAttribute('aria-hidden','true');
    burst.style.left=e.clientX+'px';burst.style.top=e.clientY+'px';
    const icon=id===5?'<circle r="15" fill="#fff3" stroke="white" stroke-width="3"/>':
      use([6,8].includes(id)?'spark':'flower',0,0);
    burst.innerHTML=repeat(5,i=>`<svg viewBox="-22 -22 44 44" color="${['#ff86af','#ffdb3e','#fff','#ff994c','#fff295'][i]}">${icon}</svg>`);
    page.append(burst);
    [...burst.children].forEach((petal,i)=>{
      const angle=i*Math.PI*.4;
      petal.animate([{transform:'scale(.3)'},{transform:`translate(${Math.cos(angle)*42}px,${Math.sin(angle)*38-30}px) rotate(55deg)`,opacity:1,offset:.6},
        {transform:`translate(${Math.cos(angle)*60}px,${Math.sin(angle)*50-51}px) scale(.5)`,opacity:0}],{duration:620,fill:'forwards'});
    });
    setTimeout(()=>burst.remove(),650);
  }
  window.STELLA_LANDSCAPE={draw,touch};
})();
