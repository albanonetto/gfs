// Demonstrate one gesture after a pause. Never intercept a child's touch.
(() => {
  'use strict';
  let timer, hand, pending;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  function stop(){
    clearTimeout(timer);
    pending=null;
    hand?.remove();
    hand=null;
  }
  function route(app,s){
    const by=(key,id)=>app.querySelector(`[data-${key}="${id}"]:enabled`);
    const pair=(key,target,selected,bin=i=>i)=>{
      const from=by(key,selected) || app.querySelector(`[data-${key}]:enabled`);
      if(!from)return [];
      const id=Number(from.getAttribute('data-'+key));
      const to=by(target,bin(id));
      return to?[from,to]:[];
    };
    switch(s.game.mode){
      case 'match':return pair('piece','target',s.selected);
      case 'sort':return pair('sort-item','bin',s.selected,id=>s.game.items[id].bin);
      case 'shadow':return pair('a-piece','a-target',s.mvpA.selected);
      case 'bubble':return [app.querySelector('[data-bubble]:enabled')];
      case 'memory':return [app.querySelector('.memory-back:enabled')];
      case 'trail':return [by('trail',s.done)];
      case 'collect':return [by('collect',s.cards.find(c=>c.target&&!s.matched.includes(c.id))?.id)];
      default:return [];
    }
  }
  function schedule(app,s,requested=false){
    stop();
    if(s.busy || (s.done && !requested) || (quiet.matches && !requested))return;
    const page=app.querySelector('[data-mode]');
    pending={app,s,requested};
    timer=setTimeout(()=>{
      if(!page?.isConnected || s.busy || document.hidden || page.querySelector('.dragging,.v3-dragging'))return;
      const [from,to]=route(app,s);
      if(!from)return;
      const a=from.getBoundingClientRect(), b=(to||from).getBoundingClientRect();
      const x=a.left+a.width/2, y=a.top+a.height*.56;
      hand=document.createElement('div');
      hand.setAttribute('aria-hidden','true');
      hand.className='show-gesture';
      hand.style.left=x+'px';hand.style.top=y+'px';
      hand.innerHTML=`<svg viewBox="0 0 100 110"><g stroke-linejoin="round" stroke-linecap="round">
        <path d="M37 84L11 58C2 48 13 39 23 46L34 54L12 14C7 3 21 -2 27 7L47 38Q50 26 61 32Q68 24 77 33Q88 29 92 46Q102 73 85 91L57 103Z" fill="#ffdb9a" stroke="white" stroke-width="13"/>
        <path d="M37 84L11 58C2 48 13 39 23 46L34 54L12 14C7 3 21 -2 27 7L47 38Q50 26 61 32Q68 24 77 33Q88 29 92 46Q102 73 85 91L57 103Z" fill="#ffdb9a" stroke="#673b27" stroke-width="4"/>
        <path d="M47 38l5 9M61 32l6 10M77 33l4 7" stroke="#a16742" stroke-width="3"/>
        <path d="M47 96L90 76L96 94L54 108Z" stroke="#633459" stroke-width="4" fill="#ff5992"/>
      </g></svg>`;
      page.append(hand);
      if(quiet.matches){timer=setTimeout(stop,1700);return;}
      const end=`translate(${b.left+b.width/2-x}px,${b.top+b.height/2-y}px)`;
      const marker=hand;
      marker.animate([
        {opacity:0,transform:'scale(1.25)'},{opacity:1,transform:'scale(1)',offset:.15},
        {transform:'scale(.86)',offset:.28},{transform:end+' scale(.94)',offset:.73},
        {opacity:1,transform:end+' scale(1.1)',offset:.84},{opacity:0,transform:end+' scale(1.18)'}
      ],{duration:to?1850:1050,easing:'ease-in-out',iterations:2}).onfinish=()=>{if(hand===marker)stop();};
    },requested?120:2600);
  }
  for(const event of ['pointerdown','keydown','pagehide'])window.addEventListener(event,stop,true);
  window.addEventListener('resize',()=>{
    if(pending)schedule(pending.app,pending.s,pending.requested);
  });
  document.addEventListener('visibilitychange',stop);
  window.STELLA_GUIDE={schedule,stop};
})();
