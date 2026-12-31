// VANAE — o Livro das Criaturas, no campo de treino da guilda. Chama cópias de quem o herói já enfrentou.
// As cópias não dão XP nem ouro, e o grupo não ajuda (js/combate.js: C.noTreino).
// A janela é #livro (index.html, estilo no fim de menu.css). Os desenhos e as animações vêm da lista INIMIGOS, em js/cenario-teste.js.
//
// CRIATURA NOVA: uma linha em LISTA, com o mesmo id usado em INIMIGOS.
//   chefe: um de cada vez · art: "o " ou "a " · pv e dano: os mesmos da luta na história (a dificuldade e o ponto da história entram depois)
//   libera: quando a página aparece · onde: a parte da história em que ela aparece · texto e dica: o que está escrito na página
(function () {
  const VA = window.VA, $ = (id) => document.getElementById(id);
  const LV = (VA.livro = { aberto: false });
  const L = () => VA.lutas34, H = () => VA.historia, C = () => VA.combate;
  const hist = (id) => () => VA.historias.feita(id);
  const peq = (tipo) => (c, x, y, o) => L().pequeno(c, tipo, x, y, o);
  const postos = () => { const q = H().areaTreino, k = H().circuloTreino, l = (q.x1 - q.x0) / 2; return [{ x: k.x - l * 0.74, y: k.y - 14 }, { x: k.x + l * 0.74, y: k.y - 14 }, { x: k.x, y: q.y1 - 12 }]; }; // onde a Velha do Fundo e o Espantalho voltam

  const nosTreino = () => { const q = H().areaTreino, k = H().circuloTreino, l = (q.x1 - q.x0) / 2, a = q.y1 - q.y0; return [[-0.72, 0.3], [0.72, 0.3], [-0.6, 0.72], [0.6, 0.72], [-0.3, 0.85], [0.3, 0.85]].map(([x, y]) => [k.x + l * x, q.y0 + a * y]); };
  // a Mão do Mar precisa de três rodas de corda; elas somem quando a luta acaba
  const maoNoTreino = (c, x, y) => {
    const q = H().areaTreino, k = H().circuloTreino, l = (q.x1 - q.x0) / 2, a = q.y1 - q.y0, ims = [], its = []; const rodas = [[-0.68, 0.62], [0, 0.9], [0.68, 0.62]].map(([u, v], i) => { const X = Math.round(k.x + l * u), Y = Math.round(q.y0 + a * v), im = c.add.image(X, Y, 'k4_cabres0').setOrigin(0.5, 1).setDepth(Y), it = { x: X, y: Y, raio: 32, acao: 'a4_roda' + i, topo: Y - 40, rotulo: 'Puxar' }; ims.push(im); its.push(it); c.interativos.push(it); return { x: X, y: Y, img: im }; });
    const m = L().maoDoMar(c, x, y, rodas, [q.x0 + 10, y - 6, q.x1 - 10, q.y1 - 6]), ev = c.time.addEvent({ delay: 300, loop: true, callback: () => { if (!m.quebrado && c.alvos.includes(m)) return; ev.remove(); ims.forEach((i) => i.destroy()); c.interativos = c.interativos.filter((i) => !its.includes(i)); } }); return m;
  };
  // o Zared precisa dos três baldes de tinta; eles também somem no fim
  const zaredNoTreino = (c, x, y) => {
    const q = H().areaTreino, k = H().circuloTreino, l = (q.x1 - q.x0) / 2, a = q.y1 - q.y0, its = []; const baldes = [[-0.7, 0.55, 'r'], [0, 0.9, 'y'], [0.7, 0.55, 'b']].map(([u, v, cor], i) => { const X = Math.round(k.x + l * u), Y = Math.round(q.y0 + a * v), img = c.add.image(X, Y, 'k5_balde_' + cor).setOrigin(0.5, 1).setDepth(Y), it = { x: X, y: Y, raio: 32, acao: 'a5_balde' + i, topo: Y - 34, rotulo: 'Molhar' }; its.push(it); c.interativos.push(it); return { x: X, y: Y, k: cor, img }; });
    const m = L().zared(c, x, y, baldes, [q.x0 + 10, y - 6, q.x1 - 10, q.y1 - 6]), ev = c.time.addEvent({ delay: 300, loop: true, callback: () => { if (!m.quebrado && c.alvos.includes(m)) return; ev.remove(); baldes.forEach((b) => b.img.destroy()); c.interativos = c.interativos.filter((i) => !its.includes(i)); } }); return m;
  };
  // Os Que Ficaram: as coisas dos moradores ficam em volta do gramado
  const ficaramNoTreino = (c, x, y) => { const q = H().areaTreino, k = H().circuloTreino, l = (q.x1 - q.x0) / 2, a = q.y1 - q.y0; return L().ficaram(c, x, y, { objs: [['sineta', -0.72, 0.42], ['ferradura', 0.72, 0.42], ['piao', -0.6, 0.86], ['novelo', 0.6, 0.86], ['flauta', 0, 0.94]].map(([n, u, v]) => ({ k: n, x: Math.round(k.x + l * u), y: Math.round(q.y0 + a * v) })), palco: [q.x0 + 10, y - 6, q.x1 - 10, q.y1 - 6], calmos: [['padeira', Math.round(k.x + l * 0.3), Math.round(q.y0 + a * 0.7)]] }); };
  const LISTA = (LV.LISTA = [
    // ---------- criaturas ----------
    { id: 'sombra', nome: 'Sombra da Névoa', art: 'a ', pv: 14, dano: 2.5, libera: (f) => f.sombras, onde: 'Prólogo, Capítulo 1', texto: 'Um pedaço de névoa que aprendeu a andar. Não fala, não dorme e não cansa.', dica: 'Chega reto e bate de perto. Dê um golpe e saia da frente.',
      criar: (c, x, y, o) => C().criarSombra(c, x, y, Object.assign({ alerta: 520, vel: 26 }, o)) },
    { id: 'lobo', nome: 'Lobo da Névoa', art: 'o ', pv: 16, dano: 3.5, libera: (f) => f.cap2 || f.c2 >= 5, onde: 'Prólogo, Capítulo 2', texto: 'Um lobo comum, preso dentro da névoa. Quando a névoa sai, ele volta a ser só um bicho com medo.', dica: 'Ele abaixa o corpo antes de pular. Ande para o lado nessa hora.',
      criar: (c, x, y, o) => C().criarLobo(c, x, y, Object.assign({ alerta: 520 }, o)) },
    { id: 'vigia', nome: 'Vigia de Pedra', art: 'o ', pv: 34, dano: 4.5, libera: (f) => f.cap3 || f.c3 >= 6, onde: 'Prólogo, Capítulo 3', texto: 'Uma estátua do templo que acorda quando alguém chega perto.', dica: 'A lança só acerta em linha reta. Espere o golpe e entre pelo lado.', criar: (c, x, y, o) => L().vigia(c, x, y, o) },
    { id: 'afogado', nome: 'Afogado', art: 'o ', pv: 30, dano: 5.5, libera: (f) => f.cap4 || f.c4 >= 7, onde: 'Prólogo, Capítulo 4', texto: 'Quem o mar levou e a névoa trouxe de volta. Procura uma luz que já se apagou.', dica: 'Atira de longe. Não pare de andar e chegue perto entre um tiro e outro.', criar: (c, x, y, o) => L().espectro(c, x, y, o) },
    { id: 'rato', nome: 'Rato da Névoa', art: 'o ', pv: 24, dano: 4.5, libera: (f) => f.a1rei || f.a1fim || f.a1 >= 6, onde: 'Ato I, Capítulo 1', texto: 'Luta dormindo e canta baixinho. Anda sempre com os primos.', dica: 'Corre em zigue-zague. Deixe ele vir até você.', criar: (c, x, y, o) => L().rato(c, x, y, o) },
    { id: 'corvo', nome: 'Corvo de Palha', art: 'o ', pv: 26, dano: 4.5, libera: (f) => f.a2fim || f.a2 >= 4, onde: 'Ato I, Capítulo 2', texto: 'Palha velha com forma de corvo. O Espantalho fez um bando deles para ter companhia.', dica: 'É rápido e fraco. Um golpe firme quase resolve.', criar: peq('corvo') },
    { id: 'saco', nome: 'Saco de Névoa', art: 'o ', pv: 26, dano: 4.5, libera: (f) => f.a2fim || f.a2 >= 7, onde: 'Ato I, Capítulo 2', texto: 'Um saco de farinha do Moinho Velho. O que tem dentro dele não é farinha.', dica: 'É lento. Bata, dê um passo para trás e bata de novo.', criar: peq('saco') },
    { id: 'ponteiro', nome: 'Ponteiro Solto', art: 'o ', pv: 26, dano: 5, libera: (f) => f.a3fim || f.a3 >= 7, onde: 'Ato I, Capítulo 3', texto: 'Caiu de um relógio da torre e não achou o caminho de volta.', dica: 'Ele aponta antes de avançar. Dê um passo para o lado.', criar: peq('ponteiro') },
    { id: 'cuco', nome: 'Cuco de Névoa', art: 'o ', pv: 26, dano: 5, libera: (f) => f.a3fim || f.a3 >= 7, onde: 'Ato I, Capítulo 3', texto: 'Passou trinta anos esperando a hora de cantar. Agora canta fora de hora.', dica: 'Voa em volta de você e desce rápido. Espere ele chegar perto.', criar: peq('cuco') },
    { id: 'toco', nome: 'Toco Rabugento', art: 'o ', pv: 28, dano: 5, libera: (f) => f.a3fim || f.a3 >= 12, onde: 'Ato I, Capítulo 3', texto: 'Um toco de Yorland que a névoa acordou de mau humor.', dica: 'É lento e aguenta bastante. Bata e recue.', criar: peq('toco') },
    { id: 'marujo', nome: 'Marujo Afundado', art: 'o ', pv: 30, dano: 5.5, libera: (f) => f.a4fim || (f.a4luta || []).length, onde: 'Ato II, Capítulo 4', texto: 'Um marinheiro feito de água e alga. Ainda acha que está de serviço.', dica: 'Ele ergue a âncora antes de bater. Saia da frente e volte.', criar: peq('marujo') },
    { id: 'aguav', nome: 'Água-viva de Névoa', art: 'a ', pv: 28, dano: 5.5, libera: (f) => f.a4fim || (f.a4luta || []).length, onde: 'Ato II, Capítulo 4', texto: 'Saiu da água atrás de uma luz e gostou do ar. Brilha bonito e queima bastante.', dica: 'Ela atira de longe. Chegue perto entre um tiro e outro.', criar: peq('aguav') },
    { id: 'mordedor', nome: 'Baú Mordedor', art: 'o ', pv: 32, dano: 6, libera: (f) => f.a4fim || (f.a4corr || []).length >= 3 || (f.a4bau || []).includes(1), onde: 'Ato II, Capítulo 4', texto: 'Um baú que cansou de ser aberto. Agora quem abre a boca é ele.', dica: 'Ele treme antes de pular. Ande para o lado nessa hora.', criar: peq('mordedor') },
    { id: 'fiapo', nome: 'Fiapo de Névoa', art: 'o ', pv: 36, dano: 6.5, libera: (f) => f.a6fim || f.a6placa, onde: 'Ato II, Capítulo 6', texto: 'Um pedaço de névoa com um olho só. Anda onde alguém ficou esperando.', dica: 'Ele sobe um pouco antes de atacar. Bata e saia de perto.', criar: peq('fiapo') },
    { id: 'borrao', nome: 'Borrão', art: 'o ', pv: 32, dano: 6, libera: (f) => f.a5fim || (f.a5luta || []).length, onde: 'Ato II, Capítulo 5', texto: 'Tinta que escorreu de um quadro e gostou de andar. Deixa pegada colorida.', dica: 'Ele se achata antes de pular. Dê um passo para o lado.', criar: peq('borrao') },
    { id: 'rabisco', nome: 'Rabisco', art: 'o ', pv: 32, dano: 6, libera: (f) => f.a5fim || (f.a5luta || []).length > 1 || (f.a5 || 0) >= 6, onde: 'Ato II, Capítulo 5', texto: 'Um bicho desenhado com pressa. Ninguém terminou as pernas, e ele corre mesmo assim.', dica: 'Corre rápido e em linha reta. Espere ele chegar e bata.', criar: peq('rabisco') },
    { id: 'moldura', nome: 'Moldura Faminta', art: 'a ', pv: 38, dano: 6.5, libera: (f) => f.a5fim || (f.a5 || 0) >= 6, onde: 'Ato II, Capítulo 5', texto: 'Uma moldura vazia que procura alguém para pôr dentro.', dica: 'Ela abre bem a boca antes de morder. É a hora de recuar.', criar: peq('moldura') },
    { id: 'cinza', nome: 'Noviço de Cinza', art: 'o ', pv: 26, dano: 4.5, libera: hist('templario'), onde: 'História do Thomas', texto: 'A lembrança de um aluno do mosteiro, feita de cinza ainda quente.', dica: 'Eles vêm em grupo. Não deixe que cerquem você.', criar: peq('cinza') },
    { id: 'boca', nome: 'Boca da Névoa', art: 'a ', pv: 26, dano: 4.5, libera: (f) => f.a2fim || f.a2 >= 14 || VA.historias.feita('paladina'), onde: 'História da Celeste ou Ato I, Capítulo 2', texto: 'Só boca e fome. Ela flutua e segue qualquer luz acesa.', dica: 'Cospe de longe. Pule a bola roxa ou saia da frente.', criar: peq('boca') },
    { id: 'siri', nome: 'Siri de Casco Duro', art: 'o ', pv: 26, dano: 4.5, libera: hist('pirata'), onde: 'História do Jack', texto: 'Subiu no navio pela corrente da âncora e achou que o navio era dele.', dica: 'A garra demora a descer. Bata logo depois.', criar: peq('siri') },
    { id: 'aranha', nome: 'Aranha de Cristal', art: 'a ', pv: 26, dano: 4.5, libera: hist('anao'), onde: 'História do Tokinho', texto: 'Mora no fundo da mina e come pedra. As patas fazem barulho de copo.', dica: 'É rápida. Use o cercado para não ter que olhar para trás.', criar: peq('aranha') },
    // ---------- chefes ----------
    { id: 'lobo_alfa', nome: 'Lobo-Alfa', art: 'o ', chefe: true, pv: 190, dano: 5.5, libera: (f) => f.cap2 || f.c2 >= 9, onde: 'Prólogo, Capítulo 2', texto: 'O maior lobo da matilha. Os outros só atacam quando ele uiva.', dica: 'A linha vermelha mostra o pulo. Saia dela e bata enquanto ele descansa.',
      criar: (c, x, y, o) => C().criarLobo(c, x, y, Object.assign({
        alfa: true, chefe: true, escala: 1.25, vel: 60, alerta: 520, tPrep: 720, tBote: 420, velBote: 290, nome: 'Lobo-Alfa',
        // uiva e chama um lobo de fumaça, no máximo dois de cada vez
        aoUivar: (b) => {
          if (b.alvos.filter((q) => q.inimigo && !q.quebrado && !q.chefe).length >= 2) return;
          const k = H().circuloTreino; C().criarLobo(b, k.x + (Math.random() < 0.5 ? -50 : 50), k.y + 20, { pv: 12, alerta: 520 }).invocado = true;
        },
      }, o)) },
    { id: 'guardiao', nome: 'Guardião de Pedra', art: 'o ', chefe: true, pv: 190, dano: 7.5, libera: (f) => f.cap3 || f.c3 >= 7, onde: 'Prólogo, Capítulo 3', texto: 'Guarda o templo do lago há mais tempo do que alguém lembra.', dica: 'O círculo no chão avisa a pancada. Saia dele e volte correndo.', criar: (c, x, y, o) => L().guardiao(c, x, y + 12, Object.assign({ semAjuda: true }, o)) },
    { id: 'carrasco', nome: 'Carrasco', art: 'o ', chefe: true, pv: 400, dano: 7.5, libera: (f) => f.cap4 || f.c4 >= 5, onde: 'Prólogo, Capítulo 4', texto: 'Machado, corrente e uma promessa que ele não consegue largar.', dica: 'A corrente puxa quem fica longe. Lute de perto, sempre do lado do braço livre.', criar: (c, x, y, o) => L().carrasco(c, x, y, o) },
    { id: 'rei_ratos', nome: 'Rei dos Ratos', art: 'o ', chefe: true, pv: 330, dano: 7.5, libera: (f) => f.a1rei || f.a1fim, onde: 'Ato I, Capítulo 1', texto: 'Vinte ratos presos pelo rabo, que lutam como um bicho só. A coroa é um aro de barril.', dica: 'Quando ele rola e para, fica tonto. É a sua hora. Com ratinhos soltos, derrote eles primeiro.', criar: (c, x, y, o) => L().reiDosRatos(c, x, y, o) },
    { id: 'espantalho', nome: 'O Espantalho', art: '', chefe: true, pv: 310, dano: 7.5, libera: (f) => f.a2fim || f.a2 >= 4, onde: 'Ato I, Capítulo 2', texto: 'Cuidou do trigal de Serpiah por tanto tempo que passou a achar que era o dono.', dica: 'A foice pega de lado a lado. Fique atrás dele ou bem longe.', criar: (c, x, y) => L().espantalho(c, x, y, postos()) },
    { id: 'oco', nome: 'Cavaleiro Oco', art: 'o ', chefe: true, pv: 525, dano: 7.5, forte: 1.15, libera: (f) => f.a2fim || f.a2 >= 14, onde: 'Ato I, Capítulo 2', texto: 'Uma armadura do torneio de Evergard. Não tem ninguém dentro.', dica: 'Quando ele correr, saia da frente. Se bater na cerca, fica tonto.', criar: (c, x, y) => L().oco(c, x, y) },
    { id: 'relojoeiro', nome: 'O Relojoeiro', art: '', chefe: true, pv: 680, dano: 8, forte: 1.4, libera: (f) => f.a3fim || f.a3 >= 7, onde: 'Ato I, Capítulo 3', texto: 'O Mestre Quirino parou o tempo para salvar uma amiga. A névoa cuidou do resto.', dica: 'Quando ele der corda, bata só com o ponteiro na parte dourada. Bater fora da hora tira um acerto. Se a corda terminar, a vida dele volta.', criar: (c, x, y) => L().relojoeiro(c, x, y) },
    { id: 'dama', nome: 'A Dama na Árvore', art: '', chefe: true, pv: 700, dano: 8, forte: 1.35, libera: (f) => f.a3fim || f.a3 >= 12, onde: 'Ato I, Capítulo 3', texto: 'A Dama não tem corpo. Desta vez ela pegou uma árvore de mil anos.', dica: 'Quebre os três nós de névoa. Só depois a casca se abre.', criar: (c, x, y) => L().damaArvore(c, x, y, nosTreino()) },
    { id: 'mao', nome: 'A Mão do Mar', art: '', chefe: true, pv: 540, dano: 9, forte: 1.5, libera: (f) => f.a4fim || f.a4 >= 8, onde: 'Ato II, Capítulo 4', texto: 'O próprio mar, cobrando o que é dele. É feita de água, e água não sente golpe.', dica: 'Espere ela agarrar e puxe a corda que brilha. Só amarrada ela sente os golpes.', criar: (c, x, y) => maoNoTreino(c, x, y) },
    { id: 'os_que_ficaram', nome: 'Os Que Ficaram', art: '', chefe: true, pv: 720, dano: 10, forte: 1.72, libera: (f) => f.a6fim || f.a6 >= 8, onde: 'Ato II, Capítulo 6', texto: 'Gente que ainda espera, dentro da mesma névoa. A barra mostra a dor deles, não a vida.', dica: 'Não bata. Escute quem sai da névoa e entregue a coisa que a pessoa perdeu. Na hora do grito, corra para um círculo de luz.', criar: (c, x, y) => ficaramNoTreino(c, x, y) },
    { id: 'zared_pintor', nome: 'Zared, o Pintor', art: '', chefe: true, pv: 640, dano: 9.5, forte: 1.6, libera: (f) => f.a5fim || f.a5 >= 7, onde: 'Ato II, Capítulo 5', texto: 'Ele viu um amanhã ruim e quis guardar todo mundo dentro de um quadro.', dica: 'Olhe a cor da capa. Molhe a arma nos baldes até ficar da mesma cor. Só assim a capa rasga.', criar: (c, x, y) => zaredNoTreino(c, x, y) },
    { id: 'sineiro', nome: 'Sineiro de Cinza', art: 'o ', chefe: true, pv: 300, dano: 7.5, libera: hist('templario'), onde: 'História do Thomas', texto: 'Tocava o sino do mosteiro. Continuou tocando depois do fogo.', dica: 'As pedras caem onde você está. Ande sempre, sem parar.', criar: (c, x, y) => L().sineiro(c, x, y) },
    { id: 'fome', nome: 'Fome da Névoa', art: 'a ', chefe: true, pv: 290, dano: 7.5, libera: hist('paladina'), onde: 'História da Celeste', texto: 'A névoa que engoliu a luz de uma vila inteira e continuou com fome.', dica: 'Quando ela puxar você, corra para o outro lado ou pule.', criar: (c, x, y) => L().fome(c, x, y) },
    { id: 'drengr', nome: 'Drengr, o Guardião', art: '', chefe: true, pv: 330, dano: 7.5, libera: hist('barbaro'), onde: 'História do Ragnar', texto: 'Um urso antigo, coberto de gelo. Um dia ele protegeu o povo do norte.', dica: 'Corre em linha reta. Deixe ele bater na cerca e aproveite.', criar: (c, x, y) => L().drengr(c, x, y) },
    { id: 'lula', nome: 'Velha do Fundo', art: 'a ', chefe: true, pv: 300, dano: 7.5, libera: hist('pirata'), onde: 'História do Jack', texto: 'Mais velha que qualquer mapa. Aqui ela sai de uma poça de magia, e não do mar.', dica: 'Ela não anda, mas some e volta em outro lugar. Os braços batem em linha.', criar: (c, x, y) => L().lula(c, x, y, postos()) },
    { id: 'eco', nome: 'Eco', art: 'o ', chefe: true, pv: 310, dano: 7.5, libera: hist('anao'), onde: 'História do Tokinho', texto: 'O som que ficou preso na mina. Repete tudo o que ouve, até os golpes.', dica: 'Todo golpe acontece duas vezes no mesmo lugar. Não volte logo para lá.', criar: (c, x, y) => L().eco(c, x, y) },
  ].map((d) => { // toda cópia nasce com a força que está escrita na página
    const criar = d.criar, forca = { pv: d.pv, dano: d.dano };
    d.criar = (c, x, y) => {
      const a = criar(c, x, y, Object.assign({}, forca));
      a.pv = a.pvMax = C().vidaInimigo(c, d.pv, d.chefe); a.dano = d.dano;
      return a;
    };
    return d;
  }));

  const livre = (d) => { const f = (VA.estado && VA.estado.flags) || {}; return !!d.libera(f); };
  const desenho = (d) => VA.cenarioTeste.INIMIGOS.find((i) => i.id === d.id);
  const MAX = 6; // criaturas ao mesmo tempo no cercado

  // ---------- desenho das criaturas em <canvas> ----------
  // pinta um objeto de imagem do Phaser com os pés em (x, y)
  function carimbar(g, img, x, y, s) {
    const f = img.frame, w = f.cutWidth * s, h = f.cutHeight * s;
    g.save(); g.translate(Math.round(x), Math.round(y)); if (img.flipX) g.scale(-1, 1);
    g.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, Math.round(((f.x || 0) - f.realWidth * img.originX) * s), Math.round(((f.y || 0) - f.realHeight * img.originY) * s), w, h);
    g.restore();
  }
  function modelo(cena, i) {
    const pes = typeof i.pes === 'function' ? i.pes() : i.pes || 1;
    return (i.quadro ? cena.make.image({ x: 0, y: 0, key: i.tex, frame: 0, add: false }) : cena.make.image({ x: 0, y: 0, key: i.tex, add: false })).setOrigin(0.5, pes);
  }
  const tamanho = (i, cabe) => (i.larg * 2 <= cabe ? 2 : 1);
  function miniatura(cv, d, cena) {
    const g = cv.getContext('2d'), i = desenho(d); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
    if (!i || !cena.textures.exists(i.tex)) return;
    const img = modelo(cena, i), s = tamanho(i, 122);
    carimbar(g, img, cv.width / 2, cv.height - 2, s);
    img.destroy();
    if (!livre(d)) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#a58a5e'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; }
  }

  // ---------- a página da direita ----------
  const SEQ = [['parado', 'down', 1900], ['andar', 'right', 1700], ['atacar', 'down', 2000], ['corte', 'right', 1700], ['girar', 'down', 1300], ['magia', 'down', 1800], ['uivar', 'right', 1700]];
  let cena = null, sel = null, aba = 'comum', qtd = 1, ator = null, quadros = [], passo = 0, tempo = 0, antes = 0, aoFechar = null, faiscas = [];

  function palco(g, w, h, t, chefe) {
    g.fillStyle = '#241a30'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f2340'; g.fillRect(0, h - 44, w, 44); g.fillStyle = '#3c2d50'; g.fillRect(0, h - 44, w, 1);
    // o círculo de runas do cercado
    const cy = h - 20, rx = chefe ? 74 : 56, ry = chefe ? 15 : 12, brilho = 0.55 + Math.sin(t / 500) * 0.2;
    g.lineWidth = 1; g.strokeStyle = `rgba(180, 140, 240, ${brilho})`;
    [0, 5].forEach((q) => { g.beginPath(); g.ellipse(w / 2, cy, rx - q, ry - q * 0.4, 0, 0, 7); g.stroke(); });
    if (faiscas.length < 14 && Math.random() < 0.25) faiscas.push({ x: w / 2 + (Math.random() - 0.5) * rx * 1.9, y: cy, v: 0.2 + Math.random() * 0.3, n: 60 + Math.random() * 60 });
    faiscas = faiscas.filter((p) => (p.y -= p.v, --p.n > 0));
    faiscas.forEach((p) => { g.fillStyle = `rgba(200, 160, 255, ${Math.min(0.8, p.n / 60)})`; g.fillRect(p.x | 0, p.y | 0, 1, 1); });
  }
  // só o contorno cheio, numa cor (sem ctx.filter, que não existe no iPhone)
  let vulto = null, vultoDe = null;
  function sombraDe(img, cv, s) {
    if (vultoDe === img) return vulto;
    vulto = document.createElement('canvas'); vulto.width = cv.width; vulto.height = cv.height; vultoDe = img;
    const g = vulto.getContext('2d'); g.imageSmoothingEnabled = false; carimbar(g, img, cv.width / 2, cv.height - 18, s);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0c0812'; g.fillRect(0, 0, cv.width, cv.height); return vulto;
  }
  function laco(agora) {
    if (!LV.aberto) return;
    requestAnimationFrame(laco);
    const dt = Math.min(60, agora - antes); if (dt < 15) return; antes = agora;
    const cv = $('lv-cena'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; palco(g, cv.width, cv.height, agora, sel && sel.chefe);
    if (!ator || !quadros.length) { // página em branco: a silhueta
      if (ator) { const s = tamanho(ator.i, 150); const u = sombraDe(ator.img, cv, s); g.drawImage(u, 0, 0); }
      return;
    }
    tempo += dt; if (tempo > quadros[passo][2]) { tempo = 0; passo = (passo + 1) % quadros.length; ator.dir = quadros[passo][1]; ator.img.y = 0; }
    ator.i.faz[quadros[passo][0]](ator, tempo);
    carimbar(g, ator.img, cv.width / 2, cv.height - 18 + ator.img.y, tamanho(ator.i, 150));
  }
  function largar() { if (ator) { ator.img.destroy(); ator = null; } }

  function mostrar(d) {
    sel = d; largar(); quadros = []; passo = 0; tempo = 0;
    const i = desenho(d), ok = livre(d);
    if (i && cena.textures.exists(i.tex)) { ator = { i, id: i.id, cena, img: modelo(cena, i), x: 0, y: 0, dir: 'down' }; if (ok) quadros = SEQ.filter(([k]) => i.faz[k]); }
    document.querySelectorAll('.lv-carta').forEach((b) => { const s = b.dataset.id === d.id; b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); });
    $('lv-nome').textContent = ok ? d.nome : 'Página em branco';
    $('lv-onde').textContent = (ok ? 'Você enfrentou em: ' : 'Aparece em: ') + d.onde;
    $('lv-texto').textContent = ok ? d.texto : 'A tinta só aparece depois que você enfrentar esta criatura na história.';
    $('lv-dica').textContent = ok ? d.dica : ''; $('lv-dica').classList.toggle('oculto', !ok); $('lv-ficha').classList.toggle('oculto', !ok);
    if (ok) {
      const c = C(), vida = c.vidaInimigo(cena, d.pv, d.chefe), golpe = Math.max(1, Math.round(d.dano * (d.forte || 1) * c.dificuldade().dano * VA.hab.fase()[1] * (d.chefe ? 0.95 : 1.1) * 0.88));
      $('lv-vida').textContent = vida; $('lv-golpe').textContent = golpe;
    }
    const tem = ok && d.chefe && VA.premios.CHEFES[d.id], rec = tem && VA.premios.recebido(d.id), pr = $('lv-premio');
    pr.classList.toggle('oculto', !tem); if (tem) { pr.querySelector('span').textContent = rec ? 'Deixou para você: ' + VA.premios.nome(d.id) : 'Deixou um prêmio. Procure no quadro da guilda.'; const g = pr.querySelector('canvas').getContext('2d'); g.clearRect(0, 0, 16, 16); if (rec) g.drawImage(VA.premios.figura(tem.rel || tem.arma), 0, 0); pr.querySelector('canvas').classList.toggle('oculto', !rec); }
    rodape();
  }
  function rodape(aviso) {
    const ok = sel && livre(sel), n = H().vivosNoTreino(cena).length, pend = cena.invocacaoPendente;
    const cheio = n + (sel && !sel.chefe ? qtd : 1) > MAX, pequeno = ok && sel.chefe && VA.campo.motivo(), doisChefes = sel && sel.chefe && H().vivosNoTreino(cena).some((a) => a.chefe);
    $('lv-qtd').classList.toggle('oculto', !ok || !!sel.chefe);
    $('lv-qtd').querySelectorAll('button').forEach((b) => b.classList.toggle('ativa', +b.dataset.n === qtd));
    $('lv-chamar').classList.toggle('oculto', !ok); $('lv-chamar').disabled = !!pequeno || cheio || doisChefes;
    $('lv-embora').classList.toggle('oculto', !n && !pend); $('lv-embora').textContent = n ? 'Mandar todas embora' : 'Desistir de chamar';
    $('lv-estado').textContent = aviso || (pequeno ? pequeno : doisChefes ? 'Já tem um chefe no cercado. Um de cada vez!' : ok && cheio ? 'O cercado está cheio. Mande as criaturas embora antes.' : n ? `${n} ${n > 1 ? 'criaturas' : 'criatura'} no cercado agora.` : pend ? 'O círculo já está brilhando. Entre no cercado.' : 'É só treino: não dá experiência nem ouro, e o grupo não ajuda.');
  }
  function lista() {
    const el = $('lv-lista'); el.textContent = '';
    document.querySelectorAll('#lv-abas button').forEach((b) => { const s = b.dataset.a === aba; b.classList.toggle('ativa', s); b.setAttribute('aria-selected', s); });
    const daAba = LISTA.filter((d) => !!d.chefe === (aba === 'chefe'));
    daAba.forEach((d) => {
      const b = document.createElement('button'), cv = document.createElement('canvas'), n = document.createElement('span'), ok = livre(d);
      cv.width = 128; cv.height = 102; miniatura(cv, d, cena);
      b.className = 'lv-carta' + (ok ? '' : ' falta'); b.dataset.id = d.id; n.textContent = ok ? d.nome : '???'; if (!ok) b.setAttribute('aria-label', 'Página em branco. Aparece em: ' + d.onde);
      b.append(cv, n); b.onclick = () => { if (sel !== d) { mostrar(d); VA.sfx('slot'); } };
      el.appendChild(b);
    });
    el.scrollTop = 0;
    mostrar(sel && daAba.includes(sel) ? sel : daAba.find(livre) || daAba[0]);
  }

  // ---------- chamar e mandar embora ----------
  function chamar() {
    if (!sel || !livre(sel) || $('lv-chamar').disabled) return;
    const n = sel.chefe ? 1 : qtd, d = sel;
    H().prepararInvocacao(cena, d, n); LV.fechar(); VA.sfx('brilho');
    VA.ui.aviso(`Entre no cercado para chamar ${n > 1 ? n + '× ' : d.art}${d.nome}`);
  }
  function embora() { const n = H().vivosNoTreino(cena).length; H().dissiparTreino(cena); rodape(n ? 'As criaturas viraram fumaça.' : 'O círculo se apagou.'); VA.controles.refocar(document.querySelector('.lv-carta.sel')); }

  LV.abrir = (c) => new Promise((res) => {
    cena = c; aoFechar = res; LV.aberto = true; VA.ui.ocupado = true; faiscas = []; antes = performance.now();
    $('livro').classList.remove('oculto'); VA.sfx('pagina');
    $('lv-conta').textContent = `${LISTA.filter(livre).length} de ${LISTA.length} páginas escritas`;
    lista(); requestAnimationFrame(laco);
  });
  LV.fechar = function () {
    if (!LV.aberto) return;
    LV.aberto = false; largar(); $('livro').classList.add('oculto'); VA.sfx('voltar');
    VA.ui.ocupado = false; VA.ui.fechouEm = performance.now();
    const r = aoFechar; aoFechar = null; if (r) r();
  };

  window.addEventListener('keydown', (e) => {
    if (!LV.aberto) return;
    const k = e.key.toLowerCase(); e.preventDefault(); if (e.repeat && k === 'enter') return;
    if (k === 'escape' || k === 'e' || k === 'tab') LV.fechar(); else VA.controles.teclaJanela('livro', k);
  });
  window.addEventListener('DOMContentLoaded', () => {
    $('lv-fechar').onclick = LV.fechar; $('lv-chamar').onclick = chamar; $('lv-embora').onclick = embora;
    $('lv-abas').querySelectorAll('button').forEach((b) => { b.onclick = () => { if (aba === b.dataset.a) return; aba = b.dataset.a; VA.sfx('pagina'); lista(); }; });
    $('lv-qtd').querySelectorAll('button').forEach((b) => { b.onclick = () => { qtd = +b.dataset.n; VA.sfx('slot'); rodape(); }; });
    $('livro').addEventListener('mousedown', (e) => { if (e.target.id === 'livro') LV.fechar(); });
  });
})();
