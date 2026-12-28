/* Original activities, based on the supplied second collection. */
(() => {
  const item = (label, emoji, color, shape = '') => ({ label, emoji, color, shape });
  const colors = [item('rosa','🧁','#f36ba7'),item('azul','🧁','#2fadd8'),item('amarelo','🧁','#f9c43a'),item('verde','🧁','#78c45b')];
  const shapes = [item('círculo','','#f1b734','circle'),item('triângulo','','#f4756d','triangle'),item('quadrado','','#5bbbd0','square'),item('estrela','','#a987e5','star')];
  const tea = [item('xícara','☕','#ffb572'),item('bule','🫖','#80d9c8'),item('bolinho','🧁','#f9a9cb'),item('biscoito','🍪','#dca467')];
  const dinos = [item('dinossauro','🦕','#7acb84'),item('tiranossauro','🦖','#e3bb63'),item('ovo','🥚','#f3ace2'),item('folha','🍃','#9cda72')];
  const sea = [item('peixe','🐠','#ffbf64'),item('polvo','🐙','#ee82a7'),item('tartaruga','🐢','#81cb8a'),item('baleia','🐳','#7cc9f8')];
  const castle = [item('coroa','👑','#f4bd3d'),item('sapatinho','🥿','#83d7e9'),item('vestido','👗','#e9a8e4'),item('flor','🌸','#f1a7bc')];
  const space = [item('estrela','⭐','#ffcf57'),item('Lua','🌙','#d7c9fa'),item('Terra','🌍','#8edbc8'),item('foguete','🚀','#f8a3a4')];
  const track = [item('Ligeirinha','🐇','#f8c2a6'),item('Tartuga','🐢','#82d496'),item('cenoura','🥕','#fda96f'),item('flor','🌼','#f6d56b')];
  const collect = (target, others, title, prompt, count=4) => ({mode:'collect',title,prompt,target,others,count});
  const match = (items,title,prompt) => ({mode:'match',title,prompt,items});
  const memory = (items,title,prompt) => ({mode:'memory',title,prompt,items});
  const pattern = (items,title,prompt) => ({mode:'pattern',title,prompt,items});
  const count = (token,title,prompt) => ({mode:'count',title,prompt,token});
  const choices = (rounds,title,prompt) => ({mode:'choice',title,prompt,rounds});
  const decorate = (items,title,prompt,theme) => ({mode:'decorate',title,prompt,items,theme});
  const trail = (token,title,prompt,theme) => ({mode:'trail',title,prompt,token,theme,count:5});
  const bubble = (items,title,prompt) => ({mode:'bubble',title,prompt,items,count:6});
  const toggle = {mode:'toggle',title:'A cidade acorda',prompt:'Vamos fazer o dia chegar!',rounds:['dia','noite','dia','noite'],items:[item('dia','☀️','#ffda79'),item('noite','🌙','#b0aae9')]};
  const puzzle = {mode:'puzzle',title:'Monte a cena',prompt:'Encontre o pedacinho que completa a figura.'};
  window.WORLDS = [
    {id:1,title:'País das maravilhas',short:'Maravilhas',icon:'🫖',color:'#f4a0c7',bg:'#fff0f5',description:'Entre no jardim do chá com Stella e Capi.', games:[
      match(colors,'Cupcakes coloridos','Coloque o bolinho na cor igual.'), memory(tea,'Festa do chá','Encontre dois objetos iguais.') ,puzzle,decorate(tea,'Prepare a mesa do chá','Toque nos objetos para preparar a mesa.','tea')]},
    {id:2,title:'Vale dos dinossauros',short:'Dinossauros',icon:'🦕',color:'#9acb73',bg:'#f1f9e2',description:'Explore o vale dos grandes amigos.',games:[
      collect(dinos[2],[dinos[0],dinos[1],dinos[3]],'Ovinhos perdidos','Toque em todos os ovinhos.'),count(item('fóssil','🦴','#eacba8'),'Conte os fósseis','Quantos fósseis você encontrou?'),puzzle,trail(dinos[0],'Caminho dos dinossauros','Siga as pegadas brilhantes.','dino')]},
    {id:3,title:'Cidade dos contrários',short:'Contrários',icon:'🔄',color:'#b7a2ec',bg:'#f1edff',description:'Descubra tamanhos, posições e os opostos.',games:[
      choices([{prompt:'Qual é o maior?',opts:[{...item('bola pequena','⚽','#fbc980'),size:.6}, {...item('bola grande','⚽','#fbc980'),size:1.3}],answer:1},{prompt:'Qual é o menor?',opts:[{...item('urso grande','🧸','#e9b37e'),size:1.3},{...item('urso pequeno','🧸','#e9b37e'),size:.6}],answer:1},{prompt:'Onde está o dia?',opts:[item('dia','☀️','#ffda79'),item('noite','🌙','#b0aae9')],answer:0},{prompt:'Onde está a noite?',opts:[item('dia','☀️','#ffda79'),item('noite','🌙','#b0aae9')],answer:1}], 'O jogo dos opostos','Toque na resposta certa.'),pattern([item('Sol','☀️','#ffd170'),item('Lua','🌙','#baaaf0'),item('nuvem','☁️','#9ed8ef')],'Dia e noite','Escolha o próximo desenho.'),puzzle,toggle]},
    {id:4,title:'Reino encantado',short:'Reino',icon:'👑',color:'#f1b9e5',bg:'#fdf0fa',description:'Prepare uma festa no castelo de Cinderela.',games:[
      memory(castle,'Objetos do baile','Ache os pares do baile.'),pattern(castle,'Enfeites do castelo','Complete a fileira de enfeites.'),puzzle,decorate(castle,'Prepare o baile','Toque nos enfeites para preparar a festa.','castle')]},
    {id:5,title:'Fundo do mar',short:'Oceano',icon:'🐠',color:'#80d6df',bg:'#e7faff',description:'Mergulhe com os amigos do oceano.',games:[
      collect(item('lixo','🧃','#f1ab8a'),sea,'Mar limpinho','Toque nas caixinhas para limpar o mar.'),match(sea,'Amigos marinhos','Encontre o animal igual.'),puzzle,bubble(sea,'Bolhas do recife','Toque nas bolhas para libertar os amigos.') ]},
    {id:6,title:'Fábrica de brinquedos',short:'Fábrica',icon:'🤖',color:'#ffbd5d',bg:'#fff3dc',description:'Ajude Bip-Bop a criar novas invenções.',games:[
      match(shapes,'Peças de Bip-Bop','Encaixe a peça na forma igual.'),pattern(shapes,'Máquina de formas','Qual é a próxima forma?'),puzzle,decorate(shapes,'Monte o robô','Toque nas formas para completar o robô.','robot')]},
    {id:7,title:'Corrida dos amigos',short:'Corrida',icon:'🐢',color:'#c0d981',bg:'#f4f9df',description:'Brinque com Ligeirinha e Tartuga.',games:[
      collect(track[2],[track[0],track[1],track[3]],'Trilha de cenouras','Toque nas cenouras pelo caminho.'),count(item('flor','🌼','#f8d875'),'Flores da chegada','Quantas flores estão na chegada?'),puzzle,trail(track[1],'Tartuga até a chegada','Siga o caminho de Tartuga.','race')]},
    {id:8,title:'Aventura no espaço',short:'Espaço',icon:'🚀',color:'#a3bdfa',bg:'#edf1ff',description:'Visite a Lua e os planetas com Stella e Capi.',games:[
      collect(space[0],space.slice(1),'Caça às estrelas','Toque nas estrelas brilhantes.'),memory(space,'Memória espacial','Encontre pares entre as estrelas.'),puzzle,trail(space[0],'Constelação mágica','Toque nas estrelas na ordem que brilham.','space')]}
  ];
  window.GAME_ICONS={collect:'✦',match:'🧩',memory:'🃏',pattern:'🔮',choice:'↔',count:'🔢',puzzle:'🖼️',decorate:'🎨',trail:'👣',bubble:'🫧',toggle:'☀️'};
  // Append new activities instead of renumbering existing ones: existing progress is retained.
  WORLDS[0].games.push({mode:'paint',title:'Pinte o jardim',prompt:'Escolha uma cor e desenhe com o dedo!',token:item('pincel de tinta','🎨','#f48ebc'),palette:['#ef5c96','#ffc746','#4db7d8','#72c86c','#a283da'],count:6});
  WORLDS[1].games.push({mode:'dig',title:'Pequenos arqueólogos',prompt:'Passe o dedo na areia para descobrir os tesouros.',token:item('pincel de escavação','🖌️','#69b8e2'),items:[item('fóssil','🦴','#f2c688'),item('folha fóssil','🍂','#dca762'),item('âmbar','🟠','#ffba48'),item('pedra','🪨','#d5a780')]});
  WORLDS[2].games.push({mode:'order',theme:'size',title:'Pequeno, médio e grande',prompt:'Coloque os ursinhos do menor ao maior.',items:[{...item('ursinho pequeno','🧸','#f1bc88'),size:.63},{...item('ursinho médio','🧸','#f1bc88'),size:.96},{...item('ursinho grande','🧸','#f1bc88'),size:1.23}]});
  WORLDS[3].games.push({mode:'grow',title:'Jardim de Cinderela',prompt:'Toque nos vasinhos para regar e fazer as flores crescerem.',token:item('regador','💧','#6fcfc8'),colors:['#f274a9','#ffc94c','#a68ce3','#74cbe6']});
  WORLDS[4].games.push({mode:'sort',title:'Cada um no seu lugar',prompt:'Leve as caixinhas para a lixeira e os animais para o mar.',token:item('reciclagem','♻️','#6fc7e4'),bins:[item('reciclagem','♻️','#6fc7e4'),item('oceano','🌊','#95d5ef')],items:[{...item('lixo','🧃','#f0af8a'),bin:0},{...sea[0],bin:1},{...item('lixo','🧃','#f0af8a'),bin:0},{...sea[1],bin:1},{...sea[2],bin:1},{...item('lixo','🧃','#f0af8a'),bin:0}]});
  WORLDS[5].games.push({mode:'order',theme:'stack',title:'Torre de formas',prompt:'Monte a torre da peça maior para a menor.',token:item('robô','🤖','#8cd5e5'),items:[{...item('quadrado maior','','#f1ba46','square'),size:1.22},{...item('quadrado grande','','#65b7d0','square'),size:1.03},{...item('quadrado médio','','#7fc879','square'),size:.82},{...item('quadrado pequeno','','#e889b3','square'),size:.61}]});
  WORLDS[6].games.push({mode:'navigate',title:'O caminho de Ligeirinha',prompt:'Ajude Ligeirinha a chegar até Tartuga pelo caminho brilhante.',token:track[0],goal:track[1],route:[1,4,5,8],blocked:[2,3,6,7]});
  WORLDS[7].games.push({mode:'trace',title:'Pouso na Lua',prompt:'Deslize o dedo pelas estrelas para levar o foguete à Lua.',token:space[3],goal:space[1],count:5});
  Object.assign(window.GAME_ICONS,{paint:'🎨',dig:'🔎',order:'↗',grow:'🌱',sort:'♻️',navigate:'🐇',trace:'🚀'});
})();
