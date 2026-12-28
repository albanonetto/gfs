/* Original recipes, stories and interactions for the eight Stella worlds. */
(() => {
  'use strict';

  const item = (label, emoji, color = '#f7d68d') => ({ label, emoji, color });
  const symbols = {
    rain: item('Chuva', '🌧️', '#b9d6ef'), bell: item('Sino', '🔔'),
    drum: item('Tambor', '🥁', '#f6aa98'), bird: item('Pássaro', '🐦', '#a2d9cf'),
    waves: item('Ondas', '🌊', '#9bd6ec'), wind: item('Vento', '💨', '#cee2ee'),
    piano: item('Piano', '🎹', '#c8b4ef'), flute: item('Flauta', '🪈', '#acd9c0'),
    xylophone: item('Xilofone', '🎼', '#f5bea3'), shaker: item('Chocalho', '🪇', '#facfa4')
  };
  const soundArt = { bird:'passarinho do castelo', drum:'Tambor', xylophone:'Xilofone' };
  for (const [key,art] of Object.entries(soundArt)) symbols[key].art=art;

  const produce = {
    apple: item('maçã', '🍎', '#f6afa7'), banana: item('banana', '🍌'),
    berry: item('morango', '🍓', '#f4a9c2'), blueberries: item('mirtilos', '🫐', '#bdd2ef'),
    lemon: item('limão', '🍋', '#f9e590'), orange: item('laranja', '🍊', '#ffd0a1'),
    pear: item('pera', '🍐', '#d5e594'), kiwi: item('kiwi', '🥝', '#c5db91'),
    mango: item('manga', '🥭', '#ffd19e'), grape: item('uva', '🍇', '#d6bced'),
    yogurt: item('iogurte', '🥛', '#dae8f8'), milk: item('leite', '🥛', '#fee9f2'),
    water: item('água', '💧', '#a2dcef'), oats: item('aveia', '🌾', '#f5d8ab'),
    carrot: item('cenoura', '🥕', '#ffbc98'), lettuce: item('alface', '🥬', '#a9dbaf'),
    cucumber: item('pepino', '🥒', '#bade9a'), tomato: item('tomate', '🍅', '#ffb5a8'),
    bread: item('pão', '🍞', '#ffdaaf'), cheese: item('queijo', '🧀', '#fbe292'),
    melon: item('melão', '🍈', '#cfe2a8'), pineapple: item('abacaxi', '🍍', '#f6d781'),
    corn: item('milho', '🌽', '#f7e181'), watermelon: item('melancia', '🍉', '#f8b3b8')
  };

  const recipes = [
    [['Limonada do chá', '🍋', ['water','lemon','berry']], ['Torrada do jardim', '🍞', ['bread','cheese','cucumber']]],
    [['Salada do vale', '🥗', ['lettuce','carrot','corn']], ['Copo de frutas do ninho', '🥣', ['yogurt','mango','blueberries']]],
    [['Vitamina em duas cores', '🥤', ['milk','banana','blueberries']], ['Sanduíche alto', '🥪', ['bread','tomato','lettuce']]],
    [['Refresco do baile', '🍹', ['water','orange','grape']], ['Taça do castelo', '🍨', ['yogurt','pear','berry']]],
    [['Salada do recife', '🥗', ['cucumber','lettuce','tomato']], ['Camadas da maré', '🥣', ['yogurt','pineapple','melon']]],
    [['Vitamina da oficina', '🥤', ['milk','mango','oats']], ['Sanduíche de três andares', '🥪', ['bread','cheese','carrot']]],
    [['Suco da chegada', '🧃', ['orange','carrot','apple']], ['Copo do piquenique', '🥣', ['yogurt','banana','kiwi']]],
    [['Vitamina lunar', '🥤', ['milk','melon','banana']], ['Frutas em órbita', '🍧', ['watermelon','grape','blueberries']]]
  ];

  const dressings = [
    [[['Chapéu','🎩','Cartola','👒','Chapéu de jardim'],['Enfeite','🎀','Laço','🌸','Flor']], [['Bolsa','👜','Bolsa de passeio','🎒','Mochila'],['Companhia','🧸','Ursinho','🪁','Pipa']]],
    [[['Chapéu','🧢','Boné','👒','Chapéu de palha'],['Enfeite','🌿','Ramo','🌼','Margarida']], [['Equipamento','🔍','Lupa','🔦','Lanterna'],['Bolsa','🎒','Mochila','🧺','Cesta de campo']]],
    [[['Chapéu','🎩','Cartola alta','🧢','Boné baixo'],['Enfeite','🎀','Laço comprido','🔴','Botão redondo']], [['Roupa','🧥','Casaco','👕','Camiseta'],['Bolsa','🎒','Mochila','👝','Pochete']]],
    [[['Chapéu','👑','Coroa','🎩','Cartola'],['Enfeite','🎀','Laço','🌸','Flor']], [['Roupa','👗','Roupa do baile','🧥','Casaco do jardim'],['Acessório','🪭','Leque','👜','Bolsa']]],
    [[['Chapéu','👒','Chapéu de praia','🧢','Boné listrado'],['Enfeite','🐚','Concha','🪸','Coral de brinquedo']], [['Equipamento','🤿','Máscara','🥽','Óculos de água'],['Boia','🛟','Boia redonda','🏄','Prancha']]],
    [[['Cabeça','📡','Antena','🧢','Boné de oficina'],['Enfeite','🟡','Botão amarelo','🔵','Botão azul']], [['Ferramenta','🔧','Chave','🪛','Chave de fenda'],['Bolsa','🧰','Caixa de ferramentas','🎒','Mochila de peças']]],
    [[['Chapéu','🧢','Boné da pista','👒','Chapéu do passeio'],['Enfeite','🎀','Laço','🏅','Medalha']], [['Roupa','👕','Camiseta','🧥','Casaco leve'],['Equipamento','🥤','Garrafinha','🧺','Cesta']]],
    [[['Chapéu','🪖','Capacete','🧢','Boné de astronauta'],['Enfeite','⭐','Estrela','🌙','Lua']], [['Equipamento','🔭','Telescópio','📻','Rádio'],['Bolsa','🎒','Mochila de missão','🧰','Maleta espacial']]]
  ];

  const audio = [
    [['bird','bell','rain'],['flute','shaker','xylophone']],
    [['wind','rain','bird'],['drum','flute','shaker']],
    [['bell','wind','rain'],['xylophone','piano','drum']],
    [['bell','bird','wind'],['piano','flute','xylophone']],
    [['waves','wind','rain'],['shaker','flute','drum']],
    [['drum','bell','wind'],['xylophone','shaker','piano']],
    [['bird','rain','bell'],['drum','shaker','xylophone']],
    [['wind','bell','drum'],['flute','piano','shaker']]
  ];

  const handwriting = [
    [['Onda do chá', 'Siga a linha ondulada do jardim.', [[20,105],[70,65],[135,120],[200,65],[255,108],[300,83]]], ['Janelinha do jardim', 'Feche o retângulo da janela.', [[74,36],[160,36],[245,36],[245,136],[160,136],[74,136],[74,36]]]],
    [['Montanhas do vale', 'Suba e desça o traço das montanhas.', [[24,135],[76,54],[128,130],[195,39],[247,126],[298,77]]], ['Contorno do ovo', 'Dê uma volta no contorno do ovo.', [[160,28],[99,52],[73,112],[122,151],[198,151],[247,112],[221,52],[160,28]]]],
    [['Escadinha da cidade', 'Desenhe os degraus de baixo para cima.', [[23,141],[90,141],[90,91],[165,91],[165,45],[237,45],[293,45]]], ['Diamante da praça', 'Dê a volta no diamante da praça.', [[159,27],[230,88],[159,151],[87,88],[159,27]]]],
    [['Arco do castelo', 'Trace o arco da entrada.', [[34,139],[54,89],[101,46],[160,28],[219,46],[265,89],[286,139]]], ['Bandeira do castelo', 'Contorne o triângulo da bandeira.', [[82,28],[173,56],[255,90],[173,123],[82,151],[82,88],[82,28]]]],
    [['Onda do recife', 'Faça a onda do mar com o dedo.', [[20,119],[67,106],[114,49],[163,34],[211,82],[257,126],[299,118]]], ['Bolha do recife', 'Faça uma volta inteira na bolha.', [[112,36],[160,26],[211,41],[239,93],[194,145],[126,145],[82,95],[112,36]]]],
    [['Esteira da fábrica', 'Siga a linha em zigue-zague da esteira.', [[25,88],[80,46],[130,136],[180,46],[231,136],[294,88]]], ['Caixa de peças', 'Feche o contorno da caixa.', [[83,42],[160,42],[235,42],[235,137],[160,137],[83,137],[83,42]]]],
    [['Curva da corrida', 'Trace a curva entre a largada e a chegada.', [[25,130],[74,90],[127,59],[185,59],[244,87],[296,134]]], ['Pista circular', 'Faça uma volta completa na pista.', [[84,64],[136,36],[201,39],[259,83],[207,132],[141,144],[85,116],[84,64]]]],
    [['Rastro do cometa', 'Trace o rastro do cometa em subida.', [[25,134],[72,124],[121,110],[169,92],[224,66],[295,40]]], ['Órbita da Lua', 'Contorne a órbita e volte ao começo.', [[160,28],[229,40],[274,90],[229,137],[160,151],[90,137],[44,90],[90,40],[160,28]]]]
  ];

  // Each scene offers a place or action and one small task with a visible clue.
  const narratives = [
    [[ 'Um convite para o chá', 'Stella e Capi encontraram dois convites. Por onde vão começar?',
      [['🫖','Mesa do chá','A xícara da Stella está vazia. Pegue o bule.','🫖','Bule','🥄','Colher','A mesa está pronta para receber os amigos.'], ['🌷','Canteiro','Uma flor pediu água. Pegue o regador.','🚿','Regador','🎩','Cartola','A flor se abriu bem perto da mesa do chá.']]],
    [ 'Uma fita no jardim', 'Uma fita caiu perto do jardim. Onde Stella e Capi vão olhar primeiro?',
      [['🪴','Vaso','A fita está pendurada atrás do vaso. Vire o vaso vazio.','🪴','Vaso vazio','🪑','Banco','Stella devolveu a fita ao coelho do jardim.'], ['🪑','Banco','A fita está debaixo do banco. Olhe sob o assento.','🪑','Olhar sob o banco','🚪','Abrir a porta','Capi achou a fita e enfeitou a cesta do jardim.']]]],
    [[ 'Descobertas no vale', 'O vento descobriu dois cantinhos de terra. Qual Stella e Capi visitam?',
      [['🍃','Bosque','Uma folha antiga aparece na areia. Escolha um pincel para limpá-la.','🖌️','Pincel','🥄','Colher','As nervuras da folha ficaram à vista.'], ['🪺','Ninho','Um ovo está fora do ninho. Abra espaço no ninho.','🪺','Abrir espaço','🥁','Bater o tambor','O ovo voltou ao ninho macio.']]],
    [ 'A sombra do dinossauro', 'O dinossauro pequeno quer descansar. Onde Stella e Capi procuram sombra?',
      [['🌳','Árvore','Uma folha seca está no lugar da soneca. Tire a folha.','🍂','Tirar a folha','📣','Chamar alto','O dinossauro descansou sob a árvore.'], ['🪨','Pedra','O chão está duro. Forre o cantinho com grama macia.','🌿','Grama macia','🪨','Outra pedra','O dinossauro se acomodou na grama.']]]],
    [[ 'As janelas da praça', 'A praça tem uma janela alta e uma baixa. Qual Stella e Capi visitam?',
      [['🪟','Janela alta','A janela alta só abre com a chave grande. Pegue a chave grande.','🔑','Chave grande','🗝️','Chave pequena','A luz entrou pela janela alta.'], ['🏠','Janela baixa','Uma planta cresceu sob a janela baixa. Afaste o vasinho.','🪴','Afastar o vasinho','🕰️','Acertar o relógio','O vasinho ganhou um lugar junto à calçada.']]],
    [ 'Passeio de dia e de noite', 'Stella e Capi vão passear. Eles podem sair cedo ou esperar anoitecer.',
      [['☀️','Sair de dia','O Sol está forte. Escolha o chapéu para fazer sombra.','👒','Chapéu','🔦','Lanterna','Os dois fizeram um passeio à sombra.'], ['🌙','Sair à noite','O caminho escureceu. Pegue a lanterna.','🔦','Lanterna','🕶️','Óculos escuros','A lanterna iluminou o caminho até a praça.']]]],
    [[ 'Antes do baile', 'Stella e Capi chegaram cedo ao castelo. Onde podem ajudar?',
      [['💐','Jardim do salão','As flores querem ficar em um vaso. Escolha o vaso.','🏺','Vaso','🥾','Bota','O buquê deixou o salão perfumado.'], ['💎','Entrada do salão','O sapatinho de festa está no corredor. Leve-o para o banquinho.','🪑','Banquinho','🍽️','Prato','A entrada ficou livre para o primeiro convidado.']]],
    [ 'O lampião do castelo', 'O céu escureceu. Stella e Capi podem iluminar o jardim ou a entrada.',
      [['🌷','Iluminar o jardim','Os canteiros têm ganchos baixos. Escolha o lampião.','🏮','Lampião','🎀','Fita','O caminho entre as flores brilhou.'], ['🏰','Iluminar a entrada','O castelo tem velas elétricas. Aperte o botão para acendê-las.','🔘','Botão das velas','🎺','Trompete','A entrada do castelo se iluminou.']]]],
    [[ 'Vizinhos do recife', 'Capi avistou dois amigos no recife. Quem recebe a primeira visita?',
      [['🐢','Tartaruga','Uma caixinha está na frente da tartaruga. Leve-a para a lixeira.','♻️','Lixeira','🌊','Correnteza','A tartaruga nadou com espaço de sobra.'], ['🐙','Polvo','O polvo se escondeu perto da concha. Acene de longe.','👋','Acenar','📣','Gritar','O polvo saiu um pouquinho e acenou de volta.']]],
    [ 'Achados da maré', 'A maré baixou. Stella e Capi podem olhar as pedras ou a areia.',
      [['🪨','Pedras','O caranguejo está perto da sua toca. Abra espaço entre os seixos.','🪨','Afastar um seixo','🧺','Pegar o caranguejo','O caranguejo voltou à toca.'], ['🏖️','Areia','O baldinho de brinquedo ficou na praia. Leve-o para a cesta.','🧺','Cesta','🌊','Ondas','O baldinho voltou para o piquenique.']]]],
    [[ 'Um dia na oficina', 'Bip-Bop pediu ajuda. Em qual bancada Stella e Capi trabalham?',
      [['🛞','Bancada de rodas','Falta uma roda redonda no carrinho. Encontre o círculo.','🟡','Círculo','🟪','Quadrado','O carrinho saiu rolando pela oficina.'], ['🤖','Bancada de robôs','Falta um botão quadrado no painel. Pegue o quadrado.','🟪','Quadrado','🟡','Círculo','O botão quadrado acendeu o painel.']]],
    [ 'A encomenda de Bip-Bop', 'Há duas caixas na bancada. Qual Stella e Capi preparam primeiro?',
      [['🧩','Caixa das peças','As peças pequenas estão soltas. Coloque-as em uma divisória.','🗃️','Divisória','🎈','Balão','As peças ficaram juntas na caixa.'], ['🪁','Caixa da pipa','A pipa precisa de uma linha para voar. Encontre o carretel.','🧵','Carretel','🧱','Tijolo','Bip-Bop levou a pipa para testar no jardim.']]]],
    [[ 'Um encontro na chegada', 'Stella e Capi podem ajudar Tartuga ou Ligeirinha na chegada.',
      [['🐢','Tartuga','Tartuga quer descansar. Prepare um lugar macio.','🧺','Cesta com almofada','🥁','Tambor','Tartuga descansou e viu os amigos chegarem.'], ['🐇','Ligeirinha','Ligeirinha quer um gole de água. Pegue a garrafinha.','💧','Garrafinha de água','🎀','Laço','Ligeirinha bebeu e voltou para a turma.']]],
    [ 'A placa da corrida', 'A placa caiu. Stella e Capi podem procurar na curva ou no jardim.',
      [['↪️','Curva','A placa está virada para o chão. Coloque a seta de volta para cima.','⬆️','Levantar a placa','🌼','Colher uma flor','Todos já podem ver a seta da curva.'], ['🌼','Jardim','A placa ficou atrás das flores. Tire a placa com cuidado.','🪧','Tirar a placa','🥕','Puxar a cenoura','Stella levou a placa de volta ao caminho.']]]],
    [[ 'Perto das estrelas', 'Stella e Capi chegaram à estação. Querem olhar a Lua ou conversar com a Terra?',
      [['🌙','Observar a Lua','A Lua está longe. Pegue o telescópio.','🔭','Telescópio','🔑','Chave','O telescópio mostrou as crateras da Lua.'], ['🌎','Conversar com a Terra','Os amigos da Terra esperam um alô. Ligue o rádio.','📻','Rádio','🪣','Balde','O rádio trouxe um alô de volta.']]],
    [ 'Encontrando o foguete', 'A estação tem uma janela grande e outra redonda. Por qual Stella e Capi vão olhar?',
      [['🪟','Janela grande','O foguete aparece perto da Lua. Aponte para a Lua.','🌙','Lua','☀️','Sol','Capi viu o foguete passar perto da Lua.'], ['⭕','Janela redonda','O foguete passou perto da Terra. Aponte para a Terra.','🌎','Terra','⭐','Estrela','Stella viu o foguete passar perto da Terra.']]]]
  ];

  const modes = new Set(['cook','dress','sound','instruments','write','obstacle','story']);
  const hintText = {
    cook: 'Siga o desenho do próximo passo da receita.',
    dress: 'Experimente os acessórios e veja como ficam no personagem.',
    sound: 'Você pode ouvir de novo ou abrir a pista visual.',
    instruments: 'Toque nos instrumentos para ouvir um timbre de cada vez.',
    write: 'Comece no ponto brilhante. Deslize ou toque nos pontos em ordem.',
    obstacle: 'Olhe a faixa à sua frente antes de avançar.',
    story: 'Toque no desenho para escolher o que acontece.'
  };
  const decorNames = ['do chá','do vale','da praça','do castelo','do recife','da oficina','da corrida','da estação'];
  const obstacleTokens = [['Vaso','🪴'],['Pedra','🪨'],['Placa','🪧'],['Muro','🧱'],['Coral','🪸'],['Caixa','📦'],['Cone','🚧'],['Rocha espacial','🪨']].map(([label,emoji])=>item(label,emoji));
  const treasureSlots = [[0,1,2],[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0],[0,1,0],[2,1,2]];
  const laneNames = ['Esquerda','Meio','Direita'];
  const writingFrame = {x:-20,y:-10,width:360,height:200};
  const storyChoice = (path,index) => item(path[1],path[0],['#fde4b1','#bddced'][index]);
  const storyTask = (path,index) => item(path[index*2+4],path[index*2+3],['#d3e8ae','#ffdfbd'][index]);
  const dressOption = (slot,index) => item(slot[index*2+2],slot[index*2+1],['#f6daee','#c7e8ef'][index]);
  const worldScene = (s,variant=2) => `<img class="b-scene-image" src="assets/world-${s.world.id}-${variant}.png" alt="" draggable="false">`;
  const actor = (role, style='') => `<span class="b-scene-actor b-actor-${role}" ${style?`style="${style}"`:''} aria-hidden="true"></span>`;
  const soundWave = '<span class="b-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  const gleam = '<span class="b-gleam" aria-hidden="true">✦</span>';

  function appendActivities() {
    WORLDS.forEach((world,index) => {
      const theme = STELLA_THEMES[index];
      const suffix = decorNames[index];
      const add = (mode,variant,title,prompt,token,data={}) => world.games.push({
        mode,variant,title,prompt,token,progressId:`${world.id}-${mode}-${variant}`,...data
      });
      for (let offset=0;offset<2;offset++) {
        const variant = offset+1;
        const [recipeName,recipeEmoji,ingredients] = recipes[index][offset];
        const [writeName,writePrompt,points] = handwriting[index][offset];
        const [storyName,setup,paths] = narratives[index][offset];
        const tracks = audio[index][offset];
        const leftovers = recipes[index][1-offset][2].filter(key=>!ingredients.includes(key));
        const recipeIcon = item(recipeName,recipeEmoji,world.color);
        const firstBlock = index%3;
        add('cook',variant,recipeName,'Prepare os ingredientes da receita.',recipeIcon,{ingredients,leftovers});
        add('dress',variant,offset?`Equipamento ${suffix}`:`Acessórios ${suffix}`,`Escolha o que ${theme.friend.label} pode usar.`,theme.friend,{slots:dressings[index][offset]});
        add('sound',variant,offset?`Sons em pares ${suffix}`:`Escute os sons ${suffix}`,offset?'Ouça o som surpresa e compare com as opções.':'Ouça o som e toque na figura que combina.',symbols[tracks[0]],{tracks});
        const instruments = offset ? [...audio[index][1]].reverse() : audio[index][1];
        add('instruments',variant,offset?`Maestro ${suffix}`:`Instrumentos ${suffix}`,offset?'Escolha o instrumento que o maestro mostra.':'Experimente todos os instrumentos.',symbols[instruments[0]],{tracks:instruments});
        add('write',variant,writeName,writePrompt,item('Traço','✏️',world.color),{points});
        const targets = treasureSlots[index];
        const course = offset ? targets.map((lane,row)=>({lane,blocked:[(lane+1+(row%2))%3],pickup:theme.items[(index+row)%theme.items.length]})) :
          [[firstBlock],[(firstBlock+1)%3],[(firstBlock+2)%3],[(firstBlock+1)%3]].map(blocked=>({blocked}));
        add('obstacle',variant,offset?`Busca na pista ${suffix}`:`Desvio ${suffix}`,offset?'Alinhe o veículo com a figura e avance para buscá-la.':'Avance pelas faixas livres até a chegada.',theme.vehicle,{course,barrier:obstacleTokens[index]});
        add('story',variant,storyName,setup,item(storyName,'📖',world.color),{setup,paths});
      }
    });
    Object.assign(GAME_ICONS,{cook:'🥣',dress:'🎀',sound:'🔊',instruments:'🥁',write:'✏️',obstacle:'🚧',story:'📖'});
  }

  function init(s,shuffle) {
    const g = s.game;
    if (!modes.has(g.mode)) return false;
    const b = s.mvpB = {};
    switch (g.mode) {
      case 'cook':
        s.total = g.ingredients.length + (g.variant===1 ? 2 : 1);
        b.orders = g.ingredients.map((key,i)=>shuffle([key,g.leftovers[i%g.leftovers.length],g.leftovers[(i+1)%g.leftovers.length]]));
        b.selected = null;
        b.stirs = 0;
        break;
      case 'dress':
        s.total = g.slots.length + 1;
        b.slot = 0;
        b.outfit = g.slots.map(()=>null);
        break;
      case 'sound':
        s.total = g.tracks.length;
        b.soundRounds = shuffle(g.tracks);
        b.orders = g.tracks.map(()=>shuffle(g.tracks));
        b.listened = false;
        b.clue = false;
        b.selected = null;
        break;
      case 'instruments':
        s.total = g.variant===1 ? 1 : g.tracks.length;
        b.instrumentOrder = shuffle(g.tracks);
        b.heard = [];
        b.selected = null;
        break;
      case 'write':
        s.total = g.points.length;
        break;
      case 'obstacle':
        s.total = g.course.length;
        b.lane = 1;
        break;
      case 'story':
        s.total = g.variant===1 ? 3 : 4;
        b.branch = null;
        b.storyOrder = shuffle([0,1]);
        break;
    }
    return true;
  }

  function prompt(s) {
    const g=s.game,b=s.mvpB;
    if (!b) return null;
    switch (g.mode) {
      case 'cook':
        if (s.done<g.ingredients.length) {
          return g.variant===1 ? 'Toque no ingrediente que aparece na receita.' : 'Escolha o ingrediente da próxima camada. Arraste-o para a taça ou toque em Colocar.';
        }
        if (s.done===s.total) return 'Receita pronta!';
        return g.variant===2 ? 'Leve as camadas prontas para a mesa.' : s.done===g.ingredients.length ? 'Mexa a mistura três vezes.' : 'Sirva a receita para Stella e Capi.';
      case 'dress':
        return s.done===s.total ? 'Tudo pronto para o passeio!' : `Escolha ${g.slots[b.slot][0].toLowerCase()} para ${g.token.label}.`;
      case 'instruments':
        if (s.done===s.total) return 'Você experimentou os instrumentos!';
        return g.prompt;
      case 'obstacle':
        return s.done===s.total ? 'Você chegou!' : g.variant===2 ? 'Use as setas ou deslize na pista para alinhar. Depois avance para pegar a figura.' : g.prompt;
      case 'story': {
        const phase = storyPhase(s);
        if (phase==='decide') return g.setup;
        if (phase==='search') return 'Olhe de perto para descobrir uma pista.';
        return g.paths[b.branch][phase==='help'?2:7];
      }
      default:
        return g.prompt;
    }
  }

  function storyPhase(s) {
    return (s.game.variant===1?['decide','help','end']:['decide','search','help','end'])[s.done] || 'end';
  }

  function button(label,icon,attrs,{disabled=false,pressed,primary=false}={}) {
    return `<button type="button" class="b-action ${primary?'b-primary':''}" ${attrs} ${disabled?'disabled':''} ${pressed!==undefined?`aria-pressed="${pressed}"`:''}><span aria-hidden="true">${icon}</span>${label}</button>`;
  }

  function badge(value,{token,esc}) {
    return `<span class="b-badge">${token(value)}<span>${esc(value.label)}</span></span>`;
  }

  function cookBoard(s,helpers) {
    const g=s.game,b=s.mvpB,{tile,token,esc}=helpers;
    const ingredient = g.ingredients[s.done];
    const ready = s.done>g.ingredients.length || (g.variant===2&&s.done>=g.ingredients.length);
    const arranged = g.ingredients.slice(0,s.done);
    const portions = g.ingredients.map((key,i)=>{
      const filled = i<arranged.length;
      const status = filled ? `is-added${i===arranged.length-1?' is-fresh':''}` : i===arranged.length ? 'is-pending' : '';
      return `<span class="b-portion ${status}" style="--ingredient-color:${produce[key].color}" ${filled?`title="${esc(produce[key].label)}"`:'aria-hidden="true"'}>${filled?token(produce[key]):''}</span>`;
    }).join('');
    const action = s.done===s.total?'is-served':ready?'is-ready':b.stirs?'is-stirred':arranged.length?'has-ingredient':'';
    const vessel = `<div class="b-vessel ${g.variant===2?'b-layered':''} ${action}" ${g.variant===2&&ingredient?'data-b-drop':''} aria-label="${esc(g.token.label)}"><span class="b-countertop" aria-hidden="true"></span>${actor('cook')}<div class="b-dish">${gleam}<div class="b-ingredients" aria-label="${arranged.length} de ${g.ingredients.length} ingredientes colocados">${portions}</div><span class="b-dish-rim" aria-hidden="true"></span><span class="b-dish-spoon" aria-hidden="true">🥄</span></div><strong>${esc(g.token.label)}</strong></div>`;
    let controls;
    if (ingredient) {
      const choices = b.orders[s.done].map(key=>tile(produce[key],`data-b-ingredient="${key}" ${g.variant===2?`aria-pressed="${b.selected===key}"`:''}`,b.selected===key?'is-chosen':'')).join('');
      controls = `<div class="b-cook-tools"><div class="b-recipe-card"><span>${g.variant===2?'Próxima camada':'Ingrediente'} ${s.done+1}/${g.ingredients.length}</span>${badge(produce[ingredient],helpers)}</div><div class="b-choices">${choices}</div>${g.variant===2 ? button('Colocar na taça','➕','data-b-layer',{disabled:!b.selected,primary:!!b.selected}) : ''}</div>`;
    } else if (!ready) {
      controls = `<div class="b-cook-tools"><div class="b-stirs" role="status">${b.stirs} de 3 mexidas <span aria-hidden="true">${Array.from({length:3},(_,i)=>i<b.stirs?'●':'○').join(' ')}</span></div>${button('Mexer','🥄','data-b-stir',{primary:true})}</div>`;
    } else {
      controls = `<div class="b-cook-tools">${button(g.variant===1?'Servir':'Levar à mesa','🍽️','data-b-serve',{disabled:s.busy,primary:true})}</div>`;
    }
    return `<div class="b-board b-split b-cook">${vessel}${controls}</div>`;
  }

  function dressBoard(s,{token,tile,esc}) {
    const g=s.game,b=s.mvpB;
    const slot = g.slots[b.slot];
    const accessory = (i) => b.outfit[i]===null ? null : dressOption(g.slots[i],b.outfit[i]);
    const wear = (i,anchor) => {
      const value = accessory(i);
      return `<div class="b-wear-${anchor} ${value?'is-worn':''} ${b.lastSlot===i?'is-fitted':''}" data-b-wear-slot="${i}" ${value?`role="img" aria-label="${esc(value.label)}"`:'aria-hidden="true"'}>${value?token(value):''}</div>`;
    };
    const top = /chapéu|cabeça/i.test(g.slots[0][0]) ? 'top' : 'front';
    return `<div class="b-board b-split b-dress"><div class="b-portrait ${s.done===s.total?'is-posing':''}">${worldScene(s)}${actor('fitting')}${wear(0,top)}<div class="b-friend">${token(g.token)}</div>${wear(1,'side')}${gleam}<strong>${esc(g.token.label)}</strong></div><div class="b-dress-tools"><div class="b-slot-list" aria-label="Partes para personalizar">${g.slots.map(([name],i)=>button(esc(name),accessory(i)?'✓':'○',`data-b-slot="${i}"`,{pressed:b.slot===i})).join('')}</div><div class="b-choices">${[0,1].map(i=>tile(dressOption(slot,i),`data-b-outfit="${i}" aria-pressed="${i===b.outfit[b.slot]}"`,i===b.outfit[b.slot]?'is-chosen':'')).join('')}</div>${button(g.variant===1?'Mostrar acessórios':'Pronto para sair','✨','data-b-dress-done',{disabled:s.done<g.slots.length||s.busy,primary:true})}</div></div>`;
  }

  function soundBoard(s,helpers) {
    const g=s.game,b=s.mvpB,{tile,esc}=helpers;
    const round = Math.min(s.done,s.total-1);
    const current = b.soundRounds[round];
    const choices = b.orders[round].map(key=>`<div class="b-sound-choice ${b.selected===key?'is-previewing':''}">${tile(symbols[key],`data-b-answer="${key}" ${b.listened&&!s.busy?'':'disabled'}`)}${g.variant===2?button('Ouvir','🔈',`data-b-preview="${key}" aria-label="Ouvir ${esc(symbols[key].label)}"`,{disabled:s.busy,pressed:b.selected===key}):''}</div>`).join('');
    const signal = b.clue ? `<div class="b-sound-clue" aria-live="polite">${badge(symbols[current],helpers)}</div>` : '<span class="b-sound-mystery" aria-hidden="true">?</span>';
    const status = b.listened ? 'Qual figura combina com o som?' : 'Ouça o som ou veja a pista.';
    return `<div class="b-board b-sound"><div class="b-sound-studio">${worldScene(s,1)}<div class="b-listening-row">${actor('listener')}<div class="b-listening-display">${soundWave}${signal}${soundWave}</div></div><div class="b-sound-tools">${button(b.listened?'Ouvir de novo':'Ouvir som surpresa','🔊','data-b-listen',{disabled:s.busy,primary:true})}${button('Pista visual','👁️','data-b-clue',{disabled:s.busy,pressed:b.clue})}</div></div><span class="b-listening-status" role="status">${status}</span><div class="b-choices">${choices}</div></div>`;
  }

  function instrumentsBoard(s,helpers) {
    const g=s.game,b=s.mvpB,{tile}=helpers;
    const isFree = g.variant===1;
    const complete = b.heard.length===g.tracks.length;
    const sample = b.instrumentOrder[Math.min(s.done,s.total-1)];
    const instruction = isFree ? `<span class="b-note-counter" role="status">${b.heard.length} de ${g.tracks.length} instrumentos explorados</span>` : `<div class="b-sound-clue">${badge(symbols[sample],helpers)}</div>`;
    const choices = g.tracks.map(key=>`<div class="b-stage-choice">${tile(symbols[key],`data-b-instrument="${key}" aria-pressed="${key===b.selected}" ${s.busy?'disabled':''}`,`${key===b.selected?'is-chosen':''} ${isFree&&b.heard.includes(key)?'is-heard':''}`)}${soundWave}</div>`).join('');
    const finish = isFree ? button('Concluir','✓','data-b-instruments-done',{disabled:!complete||s.busy,primary:true}) : button('Confirmar instrumento','✓','data-b-instruments-done',{disabled:!b.selected||s.busy,primary:true});
    return `<div class="b-board b-instruments"><div class="b-instrument-stage"><span class="b-curtain" aria-hidden="true"></span><div class="b-band-row">${actor('maestro')}${instruction}</div><div class="b-choices">${choices}</div></div>${finish}</div>`;
  }

  function line(points) {
    return points.map(point=>point.join(',')).join(' ');
  }

  function tracePosition([x]) {
    return (x-writingFrame.x)/writingFrame.width*100;
  }

  function writeBoard(s) {
    const points = s.game.points;
    const {x:left,y:top,width,height}=writingFrame;
    const nodes=points.map(([x,y],i)=>{
      const style=`--x:${(x-left)/width*100}%;--y:${(y-top)/height*100}%`;
      const stage=i<s.done?'is-drawn':i===s.done?'is-next':'';
      const label=i===0?'Início do traço':i===points.length-1?'Fim do traço':`Ponto ${i+1} do traço`;
      return `<button type="button" class="b-write-point ${stage}" data-b-point="${i}" style="${style}" ${i===s.done?'':'disabled'} aria-label="${label}"><span aria-hidden="true"></span></button>`;
    }).join('');
    const position = tracePosition(points[Math.max(0,s.done-1)]);
    return `<div class="b-board b-write"><div class="b-writing-sheet ${s.done===s.total?'is-finished':''}" data-b-write role="group" aria-label="Área para traçar a forma">${actor('scribe',`--trace-x:${position}%`)}<svg class="b-writing-path" viewBox="${left} ${top} ${width} ${height}" preserveAspectRatio="none" aria-hidden="true"><polyline class="b-guide-line" points="${line(points)}"/><polyline class="b-ink-line" points="${line(points.slice(0,s.done))}"/><polyline class="b-pending-line" points=""/></svg>${nodes}</div></div>`;
  }

  function trackContent(g,row,lane,token) {
    if (row.blocked.includes(lane)) return token(g.barrier);
    if (lane===row.lane) return token(row.pickup);
    return '<span class="b-clear-lane" aria-hidden="true">•</span>';
  }

  function obstacleBoard(s,{token,esc}) {
    const g=s.game,b=s.mvpB;
    const steer = g.variant===2;
    const row = g.course[s.done];
    const next = g.course[s.done+1];
    const preview = laneNames.map((_,lane)=>`<span class="b-lane b-look-ahead" aria-hidden="true">${next?trackContent(g,next,lane,token):lane===1?'🏁':''}</span>`).join('');
    const lanes = laneNames.map((name,lane)=>{
      const blocked = row?.blocked.includes(lane);
      const content = row?trackContent(g,row,lane,token):lane===1?'🏁':'';
      const label = blocked?`${name}: ${g.barrier.label}`:row?.lane===lane?`${name}: ${row.pickup.label}`:`${name}: faixa livre`;
      if (steer||!row) return `<span class="b-lane ${blocked?'is-blocked':''} ${row?.lane===lane?'is-target-lane':''}" role="img" aria-label="${esc(label)}">${content}</span>`;
      return `<button type="button" class="b-lane ${blocked?'is-blocked':''}" data-b-lane="${lane}" aria-label="Avançar · ${esc(label)}" ${Math.abs(lane-b.lane)>1?'disabled':''}>${content}</button>`;
    }).join('');
    const vehicle = laneNames.map((name,lane)=>`<span class="b-lane b-vehicle-lane ${b.lane===lane?'is-vehicle':''}" ${b.lane===lane?`role="img" aria-label="${esc(g.token.label)} na faixa ${name.toLowerCase()}"`:''}>${b.lane===lane?`<span class="b-rider ${b.previousLane!==undefined?'is-driving':''}" style="--lane-delta:${(b.previousLane??lane)-lane}">${actor('driver')}${token(g.token)}</span>`:''}</span>`).join('');
    const steering = steer ? `<div class="b-steering">${button('Esquerda','←','data-b-steer="-1"',{disabled:b.lane===0||s.busy})}${button('Avançar','↑','data-b-advance',{primary:true,disabled:s.busy})}${button('Direita','→','data-b-steer="1"',{disabled:b.lane===2||s.busy})}</div>` : '';
    const progress = `<div class="b-route-progress" role="status"><span>${s.done===s.total?'Chegada!':steer?'Figuras recolhidas':'Trechos percorridos'} <b>${s.done}/${s.total}</b></span><div class="b-mileposts" aria-hidden="true">${g.course.map((_,i)=>`<i class="${i<s.done?'is-passed':''}"></i>`).join('')}</div></div>`;
    return `<div class="b-board b-obstacle"><div class="b-road-scene">${worldScene(s)}${progress}<div class="b-track" ${steer?'data-b-swipe':''} role="group" aria-label="Pista de três faixas">${preview}${lanes}${vehicle}</div></div>${steering}</div>`;
  }

  function storyBoard(s,{token,tile,esc}) {
    const g=s.game,b=s.mvpB;
    const phase = storyPhase(s);
    const path = g.paths[b.branch];
    const sceneItem = phase==='end'?storyTask(path,0):path?storyChoice(path,b.branch):null;
    const chapter = path?esc(path[1]):'Escolha onde começar';
    const scene = phase==='search' ? button('Olhar de perto','🔎','data-b-inspect',{primary:true}) : sceneItem ? `<span class="b-story-object">${token(sceneItem)}${gleam}</span>` : '';
    const art = `<div class="b-story-art b-page-${phase}" data-b-story-branch="${b.branch??''}">${worldScene(s,b.branch===1?1:2)}<span class="b-story-place">${chapter}</span><div class="b-story-foreground"><span class="b-story-cast">${actor('story-stella')}${actor('story-capi')}</span>${scene}</div></div>`;
    const options = {
      decide: () => `<div class="b-choices">${g.paths.map((route,i)=>tile(storyChoice(route,i),`data-b-branch="${i}"`)).join('')}</div>`,
      search: () => '',
      help: () => `<div class="b-choices">${b.storyOrder.map(i=>tile(storyTask(path,i),`data-b-task="${i}"`)).join('')}</div>`,
      end: () => button('Fim da história','📖','data-b-story-done',{primary:true,disabled:s.busy})
    };
    return `<div class="b-board b-story">${art}${options[phase]()}</div>`;
  }

  const boards = {cook:cookBoard,dress:dressBoard,sound:soundBoard,instruments:instrumentsBoard,write:writeBoard,obstacle:obstacleBoard,story:storyBoard};

  function board(s,helpers) {
    return modes.has(s.game.mode) ? boards[s.game.mode](s,helpers) : null;
  }

  function focusNext(ctx,selector,wasKeyboard) {
    if (!ctx.state.busy&&selector&&wasKeyboard) ctx.app.querySelector(selector)?.focus();
  }

  function advance(ctx,b,selector='',speak=false,options={}) {
    const wasKeyboard=b?.matches(':focus-visible');
    ctx.step(b,true,options);
    focusNext(ctx,selector,wasKeyboard);
    if (speak&&!ctx.state.busy) ctx.say(prompt(ctx.state));
  }

  function redraw(ctx,b,selector) {
    const wasKeyboard=b.matches(':focus-visible');
    ctx.render();
    focusNext(ctx,selector,wasKeyboard);
  }

  function addIngredient(ctx,b,key) {
    const s=ctx.state,g=s.game;
    if (key!==g.ingredients[s.done]) {
      ctx.wrong(b,'Confira o ingrediente no cartão da receita.');
      return;
    }
    s.mvpB.selected=null;
    advance(ctx,b,'[data-b-ingredient], [data-b-stir], [data-b-serve]',s.done===g.ingredients.length-1,{message:`Você colocou ${produce[key].label}!`,sound:'place'});
    ctx.scene?.('ingredient',b,{key});
  }

  function playSample(ctx,button,key,selector,reaction) {
    ctx.playSignal(key);
    redraw(ctx,button,selector);
    ctx.app.querySelector(reaction)?.classList.add('is-sounding');
  }

  function steerVehicle(ctx,lane,button) {
    const b=ctx.state.mvpB;
    const target = Math.max(0,Math.min(laneNames.length-1,lane));
    if (target===b.lane) return;
    b.previousLane=b.lane;
    b.lane=target;
    ctx.cue?.('slide',{volume:.58});
    redraw(ctx,button,'[data-b-advance]');
    ctx.scene?.('steer',button,{from:b.previousLane,to:target});
  }

  function click(ctx,b,e) {
    const s=ctx.state,g=s.game,d=b.dataset,p=s.mvpB;
    if (!modes.has(g.mode)||s.busy) return false;
    switch (g.mode) {
      case 'cook': {
        if (d.bIngredient!==undefined) {
          if (g.variant===2) {
            p.selected=d.bIngredient;
            ctx.cue?.('tap');
            redraw(ctx,b,'[data-b-layer]');
            ctx.scene?.('ingredient-select',b);
          } else addIngredient(ctx,b,d.bIngredient);
        } else if (d.bLayer!==undefined) {
          addIngredient(ctx,b,p.selected);
        } else if (d.bStir!==undefined) {
          p.stirs++;
          if (p.stirs===3) advance(ctx,b,'[data-b-serve]',true,{message:'A mistura está pronta!',sound:'bubble'});
          else {
            ctx.cue?.('bubble',{volume:.72});
            redraw(ctx,b,'[data-b-stir]');
          }
          ctx.scene?.('mix',b);
        } else if (d.bServe!==undefined) {
          advance(ctx,b,'',false,'Receita servida!');
          ctx.scene?.('serve',b);
        }
        else return false;
        return true;
      }
      case 'dress': {
        if (d.bSlot!==undefined) {
          p.slot=Number(d.bSlot);
          p.lastSlot=null;
          ctx.cue?.('tap');
          redraw(ctx,b,'[data-b-outfit]');
          ctx.scene?.('outfit-slot',b);
        } else if (d.bOutfit!==undefined) {
          const first = p.outfit[p.slot]===null;
          p.outfit[p.slot]=Number(d.bOutfit);
          p.lastSlot=p.slot;
          if (first) {
            const next=p.outfit.indexOf(null);
            if (next!==-1) p.slot=next;
            advance(ctx,b,next===-1?'[data-b-dress-done]':'[data-b-outfit]',false,{message:`${dressOption(g.slots[p.lastSlot],p.outfit[p.lastSlot]).label} no lugar!`,sound:'place'});
          } else {
            ctx.cue?.('place');
            redraw(ctx,b,`[data-b-outfit="${d.bOutfit}"]`);
          }
          ctx.scene?.('fit',b,{slot:p.lastSlot});
        } else if (d.bDressDone!==undefined) {
          advance(ctx,b,'',false,'Tudo pronto para o passeio!');
          ctx.scene?.('show-outfit',b);
        }
        else return false;
        return true;
      }
      case 'sound': {
        if (d.bListen!==undefined) {
          p.listened=true;
          p.selected=null;
          playSample(ctx,b,p.soundRounds[s.done],'[data-b-listen]','.b-sound-studio');
          ctx.scene?.('listen',b);
        } else if (d.bClue!==undefined) {
          p.clue=!p.clue;
          p.listened=true;
          ctx.cue?.('tap');
          redraw(ctx,b,'[data-b-clue]');
          ctx.scene?.('sound-clue',b,{open:p.clue});
        } else if (d.bPreview!==undefined) {
          p.selected=d.bPreview;
          playSample(ctx,b,d.bPreview,`[data-b-preview="${d.bPreview}"]`,'.b-sound-choice.is-previewing');
          ctx.scene?.('sound-preview',b);
        } else if (d.bAnswer!==undefined) {
          if (!p.listened||d.bAnswer!==p.soundRounds[s.done]) ctx.wrong(b,'Ouça o som surpresa de novo ou abra a pista.');
          else {
            p.clue=false;
            p.listened=false;
            p.selected=null;
            advance(ctx,b,'[data-b-listen]',false,`Você reconheceu: ${symbols[d.bAnswer].label}!`);
            ctx.scene?.('recognize',b);
          }
        } else return false;
        return true;
      }
      case 'instruments': {
        if (d.bInstrument!==undefined) {
          const key=d.bInstrument;
          p.selected=key;
          if (!p.heard.includes(key)) p.heard.push(key);
          playSample(ctx,b,key,`[data-b-instrument="${key}"]`,'.b-stage-choice:has(.is-chosen)');
          ctx.scene?.('play-instrument',b,{key});
        } else if (d.bInstrumentsDone!==undefined) {
          if (g.variant===2&&p.selected!==p.instrumentOrder[s.done]) ctx.wrong(b,'Compare o instrumento escolhido com o desenho do maestro.');
          else {
            const message = g.variant===1?'Você ouviu todos os instrumentos!':`${symbols[p.selected].label} encontrado!`;
            p.selected=null;
            advance(ctx,b,'[data-b-instrument]',false,message);
            ctx.scene?.('confirm-instrument',b);
          }
        } else return false;
        return true;
      }
      case 'write': {
        if (d.bPoint===undefined) return false;
        if (e.detail===0&&Number(d.bPoint)===s.done) {
          advance(ctx,b,`[data-b-point="${s.done+1}"]`,false,{message:pointFeedback(s),sound:'slide'});
          traceScene(ctx,b);
        }
        return true;
      }
      case 'obstacle': {
        const row=g.course[s.done];
        if (d.bLane!==undefined) {
          const lane=Number(d.bLane);
          if (row.blocked.includes(lane)) ctx.wrong(b,`Há ${g.barrier.label.toLowerCase()} nessa faixa. Procure uma faixa livre.`);
          else {
            p.previousLane=p.lane;
            p.lane=lane;
            advance(ctx,b,`[data-b-lane="${lane}"]`,false,{message:'Você passou pela faixa livre!',sound:'slide'});
            ctx.scene?.('drive',b,{from:p.previousLane,to:lane});
          }
        } else if (d.bSteer!==undefined) {
          steerVehicle(ctx,p.lane+Number(d.bSteer),b);
        } else if (d.bAdvance!==undefined) {
          p.previousLane=p.lane;
          if (row.lane===p.lane) {
            advance(ctx,b,'[data-b-advance]',false,{message:`Você recolheu ${row.pickup.label}!`,sound:'place'});
            ctx.scene?.('pickup',b,{to:p.lane});
          } else ctx.wrong(b,'Coloque o veículo na faixa da figura antes de avançar.');
        } else return false;
        return true;
      }
      case 'story': {
        if (d.bBranch!==undefined) {
          p.branch=Number(d.bBranch);
          advance(ctx,b,'[data-b-inspect], [data-b-task]',true,{message:`Você escolheu ${g.paths[p.branch][1]}.`,sound:'slide'});
          ctx.scene?.('story-branch',b,{branch:p.branch});
        } else if (d.bInspect!==undefined) {
          advance(ctx,b,'[data-b-task]',true,{message:'Você encontrou uma pista!',sound:'place'});
          ctx.scene?.('story-inspect',b);
        } else if (d.bTask!==undefined) {
          if (Number(d.bTask)===0) {
            advance(ctx,b,'[data-b-story-done]',true,'Stella e Capi agradecem a ajuda!');
            ctx.scene?.('story-help',b);
          } else ctx.wrong(b,'Ouça a pista de novo e escolha o que pode ajudar.');
        } else if (d.bStoryDone!==undefined) {
          advance(ctx,b,'',false,'História concluída!');
          ctx.scene?.('story-end',b);
        }
        else return false;
        return true;
      }
      default:
        return false;
    }
  }

  let gesture=null;

  function pointFeedback(s) {
    return s.done===s.total-1?'Você completou o traço!':`Ponto ${s.done+1} de ${s.total}`;
  }

  function traceScene(ctx,point) {
    const {done,total,game}=ctx.state;
    const position=tracePosition(game.points[done-1]);
    const previous=tracePosition(game.points[Math.max(0,done-2)]);
    ctx.scene?.('trace-point',point,{complete:done===total,position,previous});
  }

  function markPoint(ctx,sheet) {
    const s=ctx.state;
    const point=sheet.querySelector(`[data-b-point="${s.done}"]`);
    const complete = s.done===s.total-1;
    ctx.step(point,false,{message:pointFeedback(s),sound:'slide'});
    point.disabled=true;
    point.classList.remove('is-next');
    point.classList.add('is-drawn');
    const next=sheet.querySelector(`[data-b-point="${s.done}"]`);
    if (next) {
      next.disabled=false;
      next.classList.add('is-next');
    }
    sheet.classList.toggle('is-finished',complete);
    sheet.querySelector('.b-ink-line').setAttribute('points',line(s.game.points.slice(0,s.done)));
    const pill=ctx.app.querySelector('.play-right .pill');
    if (pill) {
      pill.textContent=`⭐ ${s.done}/${s.total}`;
      pill.setAttribute('aria-label',`${s.done} de ${s.total}`);
    }
    ctx.app.querySelectorAll('.play-progress .dot').forEach((dot,i)=>dot.classList.toggle('filled',i<s.done));
    traceScene(ctx,point);
  }

  function writeAt(ctx,x,y) {
    if (ctx.state.busy) return;
    const [px,py]=ctx.state.game.points[ctx.state.done];
    const {sheet,rect}=gesture;
    const offsetX=rect.left+(px-writingFrame.x)/writingFrame.width*rect.width-x;
    const offsetY=rect.top+(py-writingFrame.y)/writingFrame.height*rect.height-y;
    if (Math.hypot(offsetX,offsetY)<=27) markPoint(ctx,sheet);
  }

  function cancelGesture() {
    if (!gesture) return;
    const {element,id,source,ghost}=gesture;
    gesture=null;
    ghost?.remove();
    source?.classList.remove('b-is-dragging');
    element.querySelector('[data-b-drop]')?.classList.remove('is-drop-hover');
    element.querySelector('.b-pending-line')?.setAttribute('points','');
    if (element.hasPointerCapture?.(id)) element.releasePointerCapture(id);
    if (source?.hasPointerCapture?.(id)) source.releasePointerCapture(id);
  }

  function pointerDown(ctx,e) {
    const {game,busy}=ctx.state;
    if (!modes.has(game.mode)||busy||e.button!==0) return false;
    if (gesture) return true;
    const {pointerId:id,clientX:x,clientY:y}=e;
    const ingredient = game.mode==='cook'&&game.variant===2?e.target.closest('[data-b-ingredient]'):null;
    if (ingredient&&!ingredient.disabled) {
      gesture={kind:'cook',element:ctx.app,source:ingredient,id,x,y};
      try { ingredient.setPointerCapture(id); } catch {}
      return true;
    }
    const track = e.target.closest('[data-b-swipe]');
    if (game.mode==='obstacle'&&track) {
      gesture={kind:'steer',element:track,id,x,y};
      try { track.setPointerCapture(id); } catch {}
      return true;
    }
    if (game.mode!=='write') return false;
    const sheet=e.target.closest('[data-b-write]');
    if (!sheet) return false;
    gesture={kind:'write',element:sheet,sheet,rect:sheet.getBoundingClientRect(),id,x,y};
    try { sheet.setPointerCapture(id); } catch {}
    writeAt(ctx,x,y);
    e.preventDefault();
    return true;
  }

  function dropZone(x,y) {
    return document.elementFromPoint(x,y)?.closest('[data-b-drop]');
  }

  function dragIngredient(ctx,e) {
    const {element,source,id,x,y}=gesture;
    if (!gesture.ghost) {
      if (Math.hypot(e.clientX-x,e.clientY-y)<12) return;
      const ghost = document.createElement('div');
      ghost.className='b-cook-ghost';
      ghost.setAttribute('aria-hidden','true');
      ghost.append(source.querySelector('.token').cloneNode(true));
      document.body.append(ghost);
      gesture.ghost=ghost;
      source.classList.add('b-is-dragging');
      try { element.setPointerCapture(id); } catch {}
      ctx.scene?.('ingredient-drag',source);
    }
    gesture.ghost.style.left=`${e.clientX}px`;
    gesture.ghost.style.top=`${e.clientY}px`;
    element.querySelector('[data-b-drop]')?.classList.toggle('is-drop-hover',!!dropZone(e.clientX,e.clientY));
    e.preventDefault();
  }

  function traceTo(s,gesture,x,y) {
    const {sheet,rect}=gesture;
    const pending = sheet.querySelector('.b-pending-line');
    const points = s.game.points;
    if (!s.done||s.done>=points.length) {
      pending.setAttribute('points','');
      return;
    }
    const position = [(x-rect.left)/rect.width*writingFrame.width+writingFrame.x,(y-rect.top)/rect.height*writingFrame.height+writingFrame.y];
    pending.setAttribute('points',line([points[s.done-1],position]));
  }

  function pointerMove(ctx,e) {
    if (!gesture||gesture.id!==e.pointerId) return false;
    if (gesture.kind==='cook') {
      dragIngredient(ctx,e);
      return true;
    }
    if (gesture.kind==='steer') return true;
    const {x,y}=gesture;
    const dx=e.clientX-x,dy=e.clientY-y;
    const steps=Math.min(90,Math.max(1,Math.ceil(Math.hypot(dx,dy)/12)));
    for (let i=1;i<=steps&&!ctx.state.busy;i++) writeAt(ctx,x+dx*i/steps,y+dy*i/steps);
    gesture.x=e.clientX;
    gesture.y=e.clientY;
    traceTo(ctx.state,gesture,e.clientX,e.clientY);
    e.preventDefault();
    return true;
  }

  function pointerUp(ctx,e,cancel=false) {
    if (!gesture||gesture.id!==e.pointerId) return false;
    if (gesture.kind==='cook') {
      const {ghost,source}=gesture;
      const target = ghost&&!cancel?dropZone(e.clientX,e.clientY):null;
      cancelGesture();
      if (ghost) e.preventDefault();
      if (target) addIngredient(ctx,target,source.dataset.bIngredient);
      return true;
    }
    if (gesture.kind==='steer') {
      const {element,x,y}=gesture;
      const dx=e.clientX-x,dy=e.clientY-y;
      cancelGesture();
      if (!cancel&&Math.abs(dx)>=28&&Math.abs(dx)>Math.abs(dy)) {
        steerVehicle(ctx,ctx.state.mvpB.lane+Math.sign(dx),element);
        e.preventDefault();
      }
      return true;
    }
    if (!cancel) pointerMove(ctx,e);
    cancelGesture();
    e.preventDefault();
    return true;
  }

  function guide(s) {
    const g=s.game,b=s.mvpB;
    switch (g.mode) {
      case 'cook': return `[data-b-ingredient="${g.ingredients[s.done]}"]`;
      case 'sound': return b.clue ? `[data-b-answer="${b.soundRounds[s.done]}"]` : '[data-b-clue]';
      case 'instruments': return `[data-b-instrument="${b.instrumentOrder[s.done]}"]`;
      case 'obstacle': {
        const row=g.course[s.done];
        if (!row) return '';
        if (g.variant===2) return row.lane===b.lane?'[data-b-advance]':`[data-b-steer="${Math.sign(row.lane-b.lane)}"]`;
        const lane=laneNames.findIndex((_,i)=>Math.abs(i-b.lane)<=1&&!row.blocked.includes(i));
        return `[data-b-lane="${lane}"]`;
      }
      case 'story': return '[data-b-task="0"]';
      default: return '';
    }
  }

  window.STELLA_MVP_B = {init,board,click,pointerDown,pointerMove,pointerUp,cancelGesture,guide,hintText,prompt};
  appendActivities();
})();
