// Keep the full visual directions. Give the listener a single action at a time.
(() => {
  'use strict';
  const first = {
    '1-collect-1': 'Quem escondeu as xícaras? Toca nas três!',
    '1-order-1': 'Qual é a menor xícara? Vamos começar por ela!',
    '1-trail-1': 'Um pulinho de cada vez! Segue as luzinhas!',
    '1-3': 'Que mesa bonita! Vamos pôr os enfeites?',
    '1-bubble-1': 'Poc, poc! Estoura as bolhas do jardim!',
    '2-0': 'Tem ovinhos no ninho! Toca em cada um!',
    '2-choice-2': 'Olha só! Qual é o maior?',
    '2-3': 'Tum, tum! Vamos seguir as pegadas do dino?',
    '2-decorate-2': 'O dino tá com sono. Vamos enfeitar o cantinho dele?',
    '2-instruments-1': 'Vamos tocar? Qual deles faz tum, tum?',
    '3-collect-1': 'O ursinho perdeu as bolas! Toca nas que você achar!',
    '3-0': 'Qual é o maior?',
    '3-trail-2': 'Lá vai o ônibus! Toca nas luzinhas!',
    '3-3': 'Bom dia, ursinho! Cadê o sol?',
    '3-instruments-1': 'A Lua chegou! Vamos tocar bem baixinho?',
    '4-collect-1': 'Quantas coroas! Toca em cada uma!',
    '4-sort-1': 'Coroas e sapatinhos! Cada um na sua cestinha!',
    '4-trail-2': 'Vamos pro baile? Toca nas luzinhas do caminho!',
    '4-3': 'Tem festa no castelo! Vamos enfeitar?',
    '4-instruments-1': 'Vamos tocar pro passarinho dançar?',
    '5-1': 'Olha os bichinhos do mar! Cadê o par igualzinho?',
    '5-choice-2': 'Olha só! Qual é o maior?',
    '5-trail-1': 'Vem nadar com o golfinho! Segue as luzinhas!',
    '5-decorate-2': 'Vamos enfeitar a casinha do golfinho?',
    '5-3': 'Bolhas no mar! Vamos estourar?',
    '6-collect-1': 'Cadê as peças redondinhas? Toca nelas!',
    '6-sort-1': 'Põe cada pecinha na cesta com o desenho igual!',
    '6-trail-2': 'Piuí! Toca nas luzinhas pro trem andar!',
    '6-3': 'Vamos montar o robô? Toca nas pecinhas!',
    '6-instruments-1': 'Vamos tocar? Será que o robô vai dançar?',
    '7-0': 'Cadê as cenouras? Toca em cada uma!',
    '7-sort-1': 'Flores e cenouras! Cada uma na sua cesta!',
    '7-3': 'Devagarinho... Toca no caminho da Tartuga!',
    '7-cook-1': 'Que sede! Vamos fazer suco? Toca na laranja!',
    '7-instruments-1': 'Vamos tocar pra turma da corrida?',
    '8-0': 'Olha o céu! Toca nas estrelinhas!',
    '8-sort-1': 'Uma cesta pra Lua, outra pras estrelas. Vamos guardar?',
    '8-4': 'Três, dois, um! Segue as estrelas até a Lua!',
    '8-decorate-2': 'Vamos enfeitar a casa do astronauta?',
    '8-bubble-1': 'A Lua mandou bolhinhas! Vamos estourar?',
    '1-0': 'Olha o bolinho! Cadê o prato da mesma cor?',
    '5-0': 'Vamos limpar o mar? Toca nas caixinhas!',
    '5-4': 'Bichinhos no mar, caixinhas na lixeira!',
    '6-0': 'Qual pecinha cabe aqui? Procura a forma igual!'
  };
  const short = {
    match:'Cadê o par igualzinho?',
    memory:'Vira duas cartinhas. Será que combinam?',
    puzzle:'Qual pedacinho tá faltando aqui?',
    pattern:'Olha a fila! Qual vem agora?',
    count:'Vamos contar? Depois toca no número!',
    decorate:'Vamos enfeitar? Escolhe um enfeite!',
    trail:'Toca nas luzinhas do caminho!',
    bubble:'Poc! Vamos estourar as bolhinhas?',
    dig:'Passa o dedinho na areia. O que será que tem aí?',
    grow:'Um pouquinho de água em cada vasinho!',
    navigate:'Vamos passear? Segue o caminho que brilha!',
    trace:'Passa o dedinho de um pontinho pro outro!',
    shadow:'De quem é essa sombra?',
    assemble:'Onde será que essa peça encaixa?',
    write:'Segue a linha com o dedinho!'
  };
  const questions = {
    'Qual tem o maior tamanho?':'Qual é o maior?',
    'Qual tem o menor tamanho?':'E o menor, cadê?',
    'Vamos fazer o dia chegar!':'Cadê o sol?',
    'Vamos fazer a noite chegar!':'Agora é noite! Cadê a Lua?',
    'Toque no ingrediente que aparece na receita.':'Olha a receita! Toca no ingrediente igual.',
    'Escolha o ingrediente da próxima camada. Arraste-o para a taça ou toque em Colocar.':'Viu o ingrediente da vez? Arrasta pra taça!',
    'Mexa a mistura três vezes.':'Vamos mexer três vezes?',
    'Olhe de perto para descobrir uma pista.':'Olha bem de pertinho! Tem uma pista!'
  };
  function instruction(state,visual) {
    const g=state.game;
    if(!state.done && !state.round && first[g.progressId])return first[g.progressId];
    if(questions[visual])return questions[visual];
    switch(g.mode){
      case 'collect': return g.target.plural ? 'Vamos procurar? Toca em cada desenho de '+g.target.label+'!' : visual;
      case 'choice': return visual.replace(/^Encontre este desenho: (.+)\.$/,'Mostra pra mim o desenho de $1?');
      case 'paint': return g.brush==='stamp'?'Escolhe uma cor e faz um carimbo!':'Escolhe uma cor e pinta com o dedinho!';
      case 'order': return g.theme==='stack'?'Vamos fazer uma torre? A maior vai primeiro!':'Começa pela menor e vai aumentando!';
      case 'sort': return g.sortBy==='color'?'Cada cor na sua caixinha!':g.sortBy==='picture'?'Procura a cesta com o mesmo desenho!':visual;
      case 'odd': return g.variant===1?'Qual desenho é diferente?':'Qual cartinha tem outra cor de fundo?';
      case 'hidden': return g.variant===1?'Cadê os três tesouros da lista?':visual;
      case 'wash': return !state.washTool && visual===g.prompt?'Vamos dar um banho? Passa a esponja nas manchinhas!':visual;
      case 'sound': return 'Escuta bem! Qual desenho combina com esse som?';
      case 'instruments': return g.variant===1?'Como será que eles tocam? Experimenta um por um!':'Toca o instrumento que o maestro mostrou!';
      case 'obstacle': return g.variant===1?'Vamos por onde o caminho tá livre!':'Usa as setas pra ficar na frente da figura. Agora vai!';
      // Do not lose the current clue, choice or requested object in multi-step play.
      default: return short[g.mode] || visual;
    }
  }
  window.STELLA_NARRATION={instruction};
})();
