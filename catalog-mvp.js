/* Original themed configurations for the eighteen shared game modes. */
(() => {
  'use strict';

  const item = (label, plural, emoji, color, shape) => ({label, plural, emoji, color, shape});
  const themes = [
    {
      place:'Jardim do chá', setting:'No jardim do chá', decor:'tea',
      items:[
        item('xícara','xícaras','☕','#ffb77c'),item('bule','bules','🫖','#80d9c8'),
        item('biscoito','biscoitos','🍪','#dca467'),item('borboleta','borboletas','🦋','#c5a3ed'),
        item('bolinho','bolinhos','🧁','#f9a9cb'),item('flor','flores','🌸','#ff83b1')
      ],
      vehicle:item('carrinho de chá','carrinhos de chá','🛒','#f0ab78'),
      friend:item('coelho do jardim','coelhos do jardim','🐇','#d2a4e6'),
      scene:['Chegada ao jardim','Festa entre as flores']
    },
    {
      place:'Vale dos dinossauros', setting:'No vale dos dinossauros', decor:'dino',
      items:[
        item('ovo','ovos','🥚','#f3ace2'),item('folha','folhas','🍃','#9cda72'),
        item('fóssil','fósseis','🦴','#eacba8'),item('pedra','pedras','🪨','#d5a780'),
        item('âmbar','pedaços de âmbar','🟠','#ffba48'),item('tiranossauro','tiranossauros','🦖','#e3bb63')
      ],
      vehicle:item('jipe do vale','jipes do vale','🚙','#8fc97e'),
      friend:item('dinossauro','dinossauros','🦕','#7acb84'),
      scene:['Entrada do vale','Encontro com os dinossauros']
    },
    {
      place:'Cidade dos contrários', setting:'Na cidade dos contrários', decor:'city',
      items:[
        item('bola','bolas','⚽','#fbc980'),item('nuvem','nuvens','☁️','#9ed8ef'),
        item('Sol','sóis','☀️','#ffd170'),item('Lua','luas','🌙','#baaaf0'),
        item('guarda-chuva','guarda-chuvas','☂️','#a1d9cb'),item('pipa','pipas','🪁','#ff9b99')
      ],
      vehicle:item('ônibus da cidade','ônibus da cidade','🚌','#ffbe63'),
      friend:item('ursinho','ursinhos','🧸','#e9b37e'),
      scene:['Chegada à cidade','Passeio entre os contrários']
    },
    {
      place:'Salão do castelo', setting:'No salão do castelo', decor:'castle',
      items:[
        item('coroa','coroas','👑','#f4bd3d'),item('sapatinho','sapatinhos','👠','#83d7e9'),
        item('vestido','vestidos','👗','#e9a8e4'),item('laço','laços','🎀','#f390b7'),
        item('flor','flores','🌸','#f1a7bc'),item('presente','presentes','🎁','#b9a2f4')
      ],
      vehicle:item('carruagem','carruagens','🛺','#f3d588'),
      friend:item('passarinho do castelo','passarinhos do castelo','🐦','#91d1ea'),
      scene:['Portões do castelo','Festa no castelo']
    },
    {
      place:'Recife de coral', setting:'No recife de coral', decor:'sea',
      items:[
        item('peixe','peixes','🐠','#ffbf64'),item('polvo','polvos','🐙','#ee82a7'),
        item('tartaruga','tartarugas','🐢','#81cb8a'),item('baleia','baleias','🐋','#7cc9f8'),
        item('concha','conchas','🐚','#f2aa83'),item('coral','corais','🪸','#ea8b94')
      ],
      vehicle:item('submarino','submarinos','🛟','#70d6dc'),
      friend:item('golfinho','golfinhos','🐬','#88b2ec'),
      scene:['Mergulho até o recife','Visita aos amigos marinhos']
    },
    {
      place:'Oficina de brinquedos', setting:'Na oficina de brinquedos', decor:'robot',
      items:[
        item('círculo','círculos','','#f1b734','circle'),item('triângulo','triângulos','','#f4756d','triangle'),
        item('quadrado','quadrados','','#5bbbd0','square'),item('estrela','estrelas','','#a987e5','star'),
        item('porca','porcas','🔩','#aeb7d8'),item('bloco','blocos','🧱','#e4a075')
      ],
      vehicle:item('trem de brinquedo','trens de brinquedo','🚂','#efb16e'),
      friend:item('robô','robôs','🤖','#8cd5e5'),
      scene:['Porta da oficina','Encontro com as invenções']
    },
    {
      place:'Pista dos amigos', setting:'Na pista dos amigos', decor:'race',
      items:[
        item('cenoura','cenouras','🥕','#fda96f'),item('flor','flores','🌼','#f6d56b'),
        item('bandeirinha','bandeirinhas','🚩','#f3918c'),item('folha','folhas','🍃','#8bc680'),
        item('Tartuga','tartarugas','🐢','#82d496'),item('medalha','medalhas','🏅','#ffc44d')
      ],
      vehicle:item('carrinho de corrida','carrinhos de corrida','🏎️','#f3a891'),
      friend:item('Ligeirinha','lebres','🐇','#f8c2a6'),
      scene:['Largada dos amigos','Chegada dos amigos']
    },
    {
      place:'Base espacial', setting:'Na base espacial', decor:'space',
      items:[
        item('estrela','estrelas','⭐','#ffcf57'),item('Lua','luas','🌙','#d7c9fa'),
        item('Terra','planetas Terra','🌍','#8edbc8'),item('cometa','cometas','☄️','#f8a3a4'),
        item('peça de foguete','peças de foguete','🛰️','#a5d9ee'),item('anel de Saturno','anéis de Saturno','🪐','#e6acdd')
      ],
      vehicle:item('foguete','foguetes','🚀','#f8a3a4'),
      friend:item('astronauta','astronautas','🧑‍🚀','#8ebaf4'),
      scene:['Decolagem espacial','Passeio entre os astros']
    }
  ];

  themes.forEach(t => {
    t.palette = [t.items[0].color,t.items[1].color,t.items[2].color,t.items[3].color,t.items[4].color];
  });
  window.STELLA_THEMES = themes;

  const scaled = (piece, size, degree) => ({...piece,size,art:piece.label,label:`${piece.label} (tamanho ${degree})`});
  const colorBins = [
    item('caixa rosa','caixas rosas','','#ed89b8','square'),
    item('caixa azul','caixas azuis','','#76bfec','square')
  ];
  const water = item('regador','regadores','💧','#6fcfc8');
  const draw = item('pincel de tinta','pincéis de tinta','🎨','#f48ebc');
  const bag = item('cesta','cestas','🧺','#e9b17b');

  function identify(roundItems) {
    return roundItems.map((opts, i) => ({
      prompt:`Encontre este desenho: ${opts[i].label}.`, opts, answer:i
    }));
  }

  function compare(roundItems) {
    return roundItems.map((piece,i) => {
      const opts = [scaled(piece,.64,'pequeno'),scaled(piece,1.24,'grande')];
      return {prompt:i%2?'Qual tem o menor tamanho?':'Qual tem o maior tamanho?',opts,answer:i%2?0:1};
    });
  }

  function lights(items, order, messages, startIndex) {
    return {items,rounds:order.map(i=>items[i].label),prompts:order.map(i=>messages[i]),startIndex};
  }

  function games(t) {
    const [a,b,c,d,e,f] = t.items;
    const {friend,vehicle,place,setting,decor,palette,scene} = t;
    const few = [a,b,c];
    const more = [c,d,e,f];
    const shortPath = [[14,66],[37,30],[62,65],[85,28]];
    const longPath = [[13,28],[31,63],[49,29],[68,62],[86,30]];
    const ofPlace = setting.replace(/^No /, 'do ').replace(/^Na /, 'da ');
    const flowerColors = [a.color,b.color,c.color];
    const garden = [d,e,f,friend];

    return {
      match:[
        {title:`Encaixes ${ofPlace}`,prompt:`${setting}, leve cada figura até seu par.`,items:few},
        {title:'Quatro peças e seus pares',prompt:`${setting}, encaixe os quatro desenhos nos pares iguais.`,items:more}
      ],
      memory:[
        {title:'Três pares escondidos',prompt:`${setting}, vire as cartas e encontre três pares.`,items:few,pairs:3},
        {title:'Quatro pares na memória',prompt:`${setting}, memorize onde estão os quatro pares.`,items:more,pairs:4}
      ],
      collect:[
        {title:`Caça a ${a.plural}`,prompt:`Toque nos três desenhos de ${a.label}.`,target:a,others:[b,c,d],count:3,distractors:3},
        {title:`Cesta de ${d.plural}`,prompt:`Encontre os cinco desenhos de ${d.label} entre as outras figuras.`,target:d,others:[a,c,e,f,friend],count:5,distractors:5}
      ],
      choice:[
        {title:`Achados ${ofPlace}`,prompt:`${setting}, escolha a figura que você ouvir.`,rounds:identify([[a,b,c],[b,d,e],[c,d,f]])},
        {title:`Tamanhos ${setting.toLowerCase()}`,prompt:`${setting}, compare o tamanho dos desenhos.`,rounds:compare([d,e,friend,f])}
      ],
      count:[
        {title:`Contagem de ${b.plural}`,prompt:`Conte quantos desenhos de ${b.label} você vê.`,token:b,values:[1,2,3]},
        {title:`Contagem de ${e.plural}`,prompt:`Conte todos os desenhos de ${e.label} e toque no número certo.`,token:e,values:[3,4,5,6]}
      ],
      pattern:[
        {title:'Fila que alterna',prompt:`${setting}, descubra qual desenho continua a fila de dois desenhos alternados.`,items:[a,b,c],sequence:[0,1],lengths:[4,5,4,5]},
        {title:'Dois iguais e um diferente',prompt:`${setting}, descubra qual desenho vem depois de dois iguais e um diferente.`,items:[d,e,f],sequence:[0,0,1],lengths:[4,5,6,7]}
      ],
      puzzle:[
        {title:scene[0],prompt:`Encontre as duas peças que faltam na imagem ${ofPlace}.`,page:1,missing:[0,3]},
        {title:scene[1],prompt:'Complete a segunda imagem. Procure uma peça diferente a cada rodada.',page:2,missing:[0,1,2,3]}
      ],
      decorate:[
        {title:`Enfeites ${ofPlace}`,prompt:`${setting}, toque nos três objetos para preparar o cenário.`,items:few,theme:decor},
        {title:`Cantinho de ${friend.label}`,prompt:`Coloque os quatro enfeites no cantinho de ${friend.label}.`,items:more,theme:decor}
      ],
      trail:[
        {title:`Passeio de ${friend.label}`,prompt:`Siga quatro marcas brilhantes com ${friend.label}.`,token:friend,goal:a,theme:decor,count:4,points:shortPath},
        {title:`Rota de ${vehicle.label}`,prompt:`Toque nas cinco marcas do caminho de ${vehicle.label}.`,token:vehicle,goal:f,theme:decor,count:5,points:longPath}
      ],
      bubble:[
        {title:`Bolhas ${ofPlace}`,prompt:`Estoure as quatro bolhas para revelar as figuras ${ofPlace}.`,items:[a,b,c,friend],count:4},
        {title:'Chuva de bolhas',prompt:`${setting}, estoure as seis bolhas para libertar todos os desenhos.`,items:[d,e,f,vehicle,friend,bag],count:6}
      ],
      toggle:[
        {title:`${place} de dia e de noite`,prompt:'Escolha Sol ou Lua para mudar o céu.',stageLabel:place,...lights(
          [item('dia','dias','☀️','#ffda79'),item('noite','noites','🌙','#b0aae9')],[0,1,0],
          [`${setting}, toque no Sol para amanhecer.`,`${setting}, toque na Lua para anoitecer.`],1
        )},
        {title:`Troca de figuras ${setting.toLowerCase()}`,prompt:'Toque na figura pedida para mudar a cena.',stageLabel:place,...lights(
          [b,f],[1,0,1,0,1],[`Mostre o desenho de ${b.label}.`,`Mostre o desenho de ${f.label}.`],0
        )}
      ],
      paint:[
        {title:`Carimbos ${ofPlace}`,prompt:`${setting}, escolha cores e dê quatro toques para fazer carimbos.`,token:draw,palette:palette.slice(0,3),brush:'stamp',count:4},
        {title:`Trilhas de tinta de ${vehicle.label}`,prompt:`Pinte seis caminhos de ${vehicle.label}. Escolha uma cor e deslize o dedo.`,token:draw,palette:palette.slice(2).concat(['#fbcb68','#7e9be4']),brush:'line',count:6}
      ],
      dig:[
        {title:`Achados na areia ${ofPlace}`,prompt:`${setting}, passe o dedo na areia para revelar dois desenhos.`,token:bag,items:[a,b],depth:2},
        {title:'Tesouros bem escondidos',prompt:`${setting}, escave mais fundo para encontrar quatro tesouros.`,token:bag,items:[c,d,e,f],depth:3}
      ],
      order:[
        {title:`Tamanhos de ${a.label}`,prompt:`Coloque as figuras de ${a.label} da menor para a maior.`,theme:'size',items:[
          scaled(a,.58,'pequeno'),scaled(a,.92,'médio'),scaled(a,1.27,'grande')
        ]},
        {title:`Torre de ${d.label}`,prompt:`Monte a torre de ${d.label} usando a maior figura primeiro.`,theme:'stack',items:[
          scaled(d,1.24,'gigante'),scaled(d,1.02,'grande'),scaled(d,.80,'médio'),scaled(d,.59,'pequeno')
        ]}
      ],
      grow:[
        {title:`Flores ${ofPlace}`,prompt:`${setting}, regue três vasos para fazer as flores crescerem.`,token:water,colors:flowerColors,waterings:2},
        {title:`Jardim surpresa de ${friend.label}`,prompt:`Regue os quatro vasos de ${friend.label} até revelar as surpresas.`,token:water,colors:garden.map(v=>v.color),plants:garden,waterings:3}
      ],
      sort:[
        {title:`Cestas ${ofPlace}`,prompt:`Coloque as figuras de ${a.label} e ${b.label} nas cestas com o mesmo desenho.`,token:bag,sortBy:'picture',bins:[a,b],items:[a,b,a,b].map((v,i)=>({...v,bin:i%2}))},
        {title:'Grupos com a mesma cor',prompt:`${setting}, separe os desenhos pela cor do fundo de cada caixa.`,token:bag,sortBy:'color',bins:colorBins,items:[a,b,c,d,e,f].map((v,i)=>({...v,color:colorBins[i%2].color,bin:i%2}))}
      ],
      navigate:[
        {title:`Atalho de ${friend.label}`,prompt:`Leve ${friend.label} até o desenho de ${a.label} pelas casas brilhantes.`,token:friend,goal:a,route:[1,4,5],blocked:[2,3,6,7,8]},
        {title:`Passeio de ${vehicle.label}`,prompt:`Guie ${vehicle.label} até o desenho de ${f.label} pelo mapa, tocando nas casas ou nas setas.`,token:vehicle,goal:f,route:[3,6,7,4,5,8],blocked:[2]}
      ],
      trace:[
        {title:`Caminho desenhado de ${friend.label}`,prompt:`Deslize pelas quatro marcas para levar ${friend.label} até ${b.label}.`,token:friend,goal:b,marker:a,count:4,points:shortPath,caption:`Até ${b.label}!`},
        {title:`Curvas de ${vehicle.label}`,prompt:`Deslize pelas cinco marcas até encontrar ${e.label} com ${vehicle.label}.`,token:vehicle,goal:e,marker:d,count:5,points:longPath,caption:`Até ${e.label}!`}
      ]
    };
  }

  window.WORLDS.forEach((world, index) => {
    const existing = new Map(world.games.map(game=>[game.mode,game]));
    world.games = world.games.map((game, position)=>({
      ...game,variant:1,progressId:`${world.id}-${position}`
    }));
    Object.entries(games(themes[index])).forEach(([mode, variants]) => {
      const legacy = existing.get(mode);
      const firstIsDifferent = ['puzzle','paint','trail'].includes(mode) || legacy?.theme==='stack';
      const additions = legacy ? [variants[firstIsDifferent?0:1]] : variants;
      additions.forEach((config, index) => {
        const variant = legacy ? 2 : index + 1;
        world.games.push({...config,mode,variant,progressId:`${world.id}-${mode}-${variant}`});
      });
    });
  });
})();
