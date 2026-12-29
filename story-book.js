// The child's route and the free-play choices use the original progress IDs.
(() => {
  'use strict';
  const groups = [
    ['match','collect','shadow','odd','memory','hidden'],
    ['puzzle','assemble','pattern','order','count','choice','sort'],
    ['trail','navigate','trace','journey','obstacle','story'],
    ['decorate','paint','dig','grow','wash','care','cook','dress','toggle'],
    ['sound','instruments','write','bubble']
  ];
  const routes = new Map();
  function route(w){
    if(routes.has(w.id))return routes.get(w.id);
    const chapters=STORY_WORDS[w.id].chapters.map((story,c)=>{
      const indexes=w.games.map((g,i)=>i).filter(i=>groups[c].includes(w.games[i].mode));
      const rank=g=>g.progressId===story.lead?-1:groups[c].indexOf(g.mode)+32*((g.variant||1)-1);
      indexes.sort((a,b)=>rank(w.games[a])-rank(w.games[b]));
      return {...story,indexes};
    });
    routes.set(w.id,chapters);
    return chapters;
  }
  const locate=(w,index)=>route(w).findIndex(ch=>ch.indexes.includes(index));
  const wrap=(n,length)=>(n+length)%length;
  const cover=w=>'assets/world-'+w.id+'-'+[2,1,1,1,1,2,2,1][w.id-1]+'.png';
  const marks=['rosa','dinossauro','ursinho','coroa','golfinho','robô','Ligeirinha','foguete'];
  const strokes={
    back:'M24 6 11 18 24 30', next:'M12 6 25 18 12 30',
    home:'M3 17 18 4 33 17M8 15V31H15V22H21V31H28V15',
    speak:'M4 14H10L19 6V30L10 22H4ZM24 13Q29 18 24 23M29 8Q38 18 29 28',
    map:'M3 8 13 4 23 8 33 4V28L23 32 13 28 3 32ZM13 4V28M23 8V32',
    play:'M9 5 30 18 9 31Z'
  };
  function icon(key){
    return `<svg aria-hidden="true" viewBox="0 0 36 36"><path d="${strokes[key]}" stroke="currentColor" stroke-width="4.3" stroke-linejoin="round" stroke-linecap="round" fill="${key==='play'?'currentColor':'none'}"/></svg>`;
  }
  const action=(id,ic,name)=>`<button class="story-round" data-action="${id}" aria-label="${name}">${icon(ic)}</button>`;
  const turns=label=>[-1,1].map(d=>`<button data-turn="${d}" class="story-round turn" aria-label="${label} ${d<0?'anterior':'seguinte'}">${icon(d<0?'back':'next')}</button>`).join('');
  const primary=(id,text)=>`<button class="story-start" data-action="${id}">${icon('play')}${text}</button>`;
  const sticker=(token,art)=>token({label:art});
  function startLabel(w,done,last){
    const resume=w.games.some((g,i)=>g.progressId===last&&!done(w,i));
    if(resume)return 'Continuar';
    if(route(w).every(ch=>ch.indexes.some(i=>done(w,i))))return 'De novo';
    return w.games.some((_,i)=>done(w,i))?'Continuar':'Brincar';
  }
  function home({w,controls,token,esc,done,dir,last}){
    const words=STORY_WORDS[w.id];
    const visited=route(w).filter(ch=>ch.indexes.some(i=>done(w,i))).length;
    return `<main class="storybook story-home" data-book="${w.id}">
      <header class="story-head topbar"><h1>Stella <em>&amp;</em> Capi</h1>${controls()}</header>
      <section class="book-spread" aria-label="Histórias">
        <div class="open-book" data-dir="${dir}">
          <button class="book-picture" data-action="open-map" aria-label="Abrir mapa de ${esc(words.title)}"><img src="${cover(w)}" alt="" draggable="false"></button>
          <div class="book-copy">
            <button class="bookmark" data-action="narrate" aria-label="Ouvir a história">${icon('speak')}</button>
            <span class="story-number">História ${w.id}${visited?` <span class="story-marks" aria-label="${visited} de 5 paradas">${'★'.repeat(visited)}${'☆'.repeat(5-visited)}</span>`:''}</span>
            <h2>${esc(words.title)}</h2>
            <p>${esc(words.opening)}</p>
            ${primary('start',startLabel(w,done,last))}
            <button class="explore" data-action="open-map">${icon('map')} Ver mapa</button>
          </div>
        </div>
        ${turns('História')}
      </section>
      <nav class="story-shelf" aria-label="Escolha um mundo">
        ${WORLDS.map(v=>`<button class="portal" data-world="${v.id}" aria-label="${esc(STORY_WORDS[v.id].title)}" aria-current="${v===w}" style="--tab:${v.bg}">
          ${sticker(token,marks[v.id-1])}</button>`).join('')}
      </nav>
    </main>`;
  }

  const bar=(title,esc,isMap,fromAlbum)=>`<header class="story-head topbar">
    ${fromAlbum?action('back','back','Voltar ao céu de estrelas'):action('back',isMap?'home':'map',isMap?'Voltar ao livro':'Voltar ao mapa')}
    <h1>${esc(title)}</h1>${action('narrate','speak','Ouvir de novo')}</header>`;
  function album({token,esc,done,stars,total}){
    return `<main class="storybook night-album">
      <header class="story-head topbar">
        ${action('back','home','Voltar ao livro')}
        <h1>Meu céu de estrelas</h1>
        ${action('narrate','speak','Ouvir de novo')}
      </header>
      <div class="night-count" role="progressbar" aria-label="Brincadeiras concluídas" aria-valuenow="${stars}" aria-valuemin="0" aria-valuemax="${total}">⭐ ${stars} / ${total}</div>
      <nav class="constellations" aria-label="Minhas histórias">
        ${WORLDS.map((w,i)=>{
          const n=w.games.filter((_,j)=>done(w,j)).length;
          const title=esc(STORY_WORDS[w.id].title);
          return `<button class="album-card orbit" data-world="${w.id}" style="--planet:${w.bg}" aria-label="${title}. ${n} de ${w.games.length} estrelas">
            <span class="planet">
              <span class="album-stars" aria-hidden="true">${w.games.map((_,j)=>`<span class="${j<n?'earned':''}" style="--turn:${j*360/w.games.length}deg"></span>`).join('')}</span>
              ${sticker(token,marks[i])}
              <b>★ ${n}/${w.games.length}</b>
            </span>
            <span class="sky-title">${title}</span>
          </button>`;
        }).join('')}
      </nav>
    </main>`;
  }
  function map({w,done,esc,chapter,token,fromAlbum,last}){
    const words=STORY_WORDS[w.id];
    const path='M-50 565 C158 635 45 252 155 315 S252 650 325 596 S381 299 500 317 S568 620 672 596 S732 305 854 315 S890 622 1080 572';
    return `<main class="storybook story-map" data-book="${w.id}">
      ${STELLA_LANDSCAPE.draw(w.id)}
      ${bar(words.title,esc,true,fromAlbum)}
      <section class="map-field" aria-label="Lugares da história">
        <svg class="story-trail" aria-hidden="true" viewBox="0 0 1000 800" preserveAspectRatio="none">
          <path d="${path}" fill="none" stroke="#80452b35" stroke-width="72"/>
          <path d="${path}" fill="none" stroke="#ffdd86" stroke-width="65"/>
          <path d="${path}" fill="none" stroke="#fff9ce" stroke-width="9" stroke-linecap="round" stroke-dasharray="12 25"/>
        </svg>
        ${route(w).map((ch,i)=>{
          const won=ch.indexes.some(index=>done(w,index));
          return `<button data-chapter="${i}" class="story-stop ${chapter===i?'current':''}" aria-label="${i+1}. ${esc(ch.title)}${won?', estrela conquistada':''}">
            ${STORY_ART.landmark(w.id,i)}
            <span class="road-sign"><b>${won?'★':i+1}</b>${esc(ch.title)}</span>
          </button>`;
        }).join('')}
        <button class="friend-peek" data-action="greet" aria-label="Chamar o amigo">${token(STELLA_THEMES[w.id-1].friend)}</button>
      </section>
      ${primary('enter-world',startLabel(w,done,last))}
    </main>`;
  }
  function toy(g,w,token){
    const theme=STELLA_THEMES[w.id-1];
    const v=g.target||g.token||g.items?.[0]||g.rounds?.[0]?.opts?.[0]||theme.items[0];
    const icon={
      puzzle:'livro',assemble:'bloco',paint:'paleta',grow:'regador',wash:'esponja',
      care:'cesta',dress:'laço',cook:'morango',dig:'pincel de escavação',sound:'Sino',
      instruments:g.variant===1?'Tambor':'Xilofone',write:'Traço',hidden:'Lupa',
      story:'livro',obstacle:'Cone',order:'bola',trace:'pincel de tinta',sort:'cesta',
      journey:theme.vehicle.label,navigate:theme.vehicle.label,trail:'bandeirinha',toggle:'Sol'
    }[g.mode];
    const main=icon?sticker(token,icon):token(v);
    const second={
      shadow:main,memory:main,journey:sticker(token,'Mochila'),collect:sticker(token,'cesta'),
      trail:g.variant===1?'':sticker(token,theme.vehicle.label),count:main
    }[g.mode]||(['match','pattern'].includes(g.mode)&&g.items[1]?token(g.items[1]):'');
    return `<span class="toy-figure toy-${g.mode}">${main}${second?`<i>${second}</i>`:''}</span>`;
  }
  function chapterPage({w,esc,token,done,chapter,page,dir}){
    const ch=route(w)[chapter], total=Math.ceil(ch.indexes.length/3);
    return `<main class="storybook story-chapter" data-book="${w.id}">
      ${STELLA_LANDSCAPE.draw(w.id)}
      ${bar(ch.title,esc,false)}
      <div class="story-voice"><button data-action="narrate" aria-label="Ouvir Stella e Capi"><img src="assets/mascot.png" alt=""></button>
        <p>${esc(ch.invite)}</p></div>
      <section class="toy-row" data-dir="${dir}" aria-label="Brincadeiras">
        ${ch.indexes.slice(page*3,page*3+3).map(i=>{
          const g=w.games[i],won=done(w,i);
          return `<button data-game="${i}" class="story-toy" aria-label="${esc(g.title)}${won?', concluído':''}">
            <span class="toy-base">${toy(g,w,token)}${won?'<b>★</b>':''}</span>
            <span class="toy-name">${esc(g.title)}</span></button>`;
        }).join('')}
      </section>
      ${turns('Página')}
      <div class="page-dots" aria-label="Página ${page+1} de ${total}">${Array.from({length:total},(_,i)=>`<span class="${i===page?'open':''}"></span>`).join('')}</div>
    </main>`;
  }
  window.STELLA_BOOK={home,album,map,chapterPage,route,locate,wrap};
})();
