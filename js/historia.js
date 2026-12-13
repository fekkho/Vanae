// VANAE — história.
// Começa na Taverna do Youssef, com o grupo original da mesa (O RPG.pptx).
// As cenas da morte do Jack (tremor/grito, do Vanae.docx) ficam guardadas mais abaixo
// para quando a história chegar nessa época; hoje nada dispara elas.
(function () {
  const VA = window.VA;
  const H = (VA.historia = {});
  const F = (c, n, t, op) => ({ c, n, t, op });
  const fl = () => VA.estado.flags;
  const sorteio = (lista) => lista[(Math.random() * lista.length) | 0];

  // Época: antes da Guilda Speratum. O grupo (Thomas, Celeste, Ragnar, Jack e Tokinho)
  // ainda se encontra na taverna do velho Youssef, em Tryburg.
  const OBJ = {
    inicio: 'Converse com o grupo na Taverna do Youssef',
    sair: 'Saia da taverna para tomar um ar',
    nevoa: 'Investigue a névoa perto da ponte',
    medalhao: 'Mostre o medalhão ao Youssef',
    fim: 'Descanse — Prólogo: Capítulo 2 chega em breve',
  };
  // personagens que estão na taverna = heróis que o jogador não escolheu
  const companheiros = () => Object.keys(VA.CLASSES).filter((c) => c !== VA.estado.classe);
  function objetivoAtual() {
    const f = fl();
    if (f.cap1) return OBJ.fim;
    if (f.sombras) return OBJ.medalhao;
    if (f.nevoa) return OBJ.nevoa;
    if (f.noiteNaTaverna) return OBJ.sair;
    return OBJ.inicio;
  }
  // depois da luta na ponte, o grupo comenta a noite
  const POS_NEVOA = {
    templario: ['Aquela névoa é igual à do meu livro. As que falam. Eu achava que era lenda.', 'Vou rezar por essa cidade hoje. Talvez duas vezes.'],
    paladina: ['Meu bracelete não para de brilhar desde a ponte. Isso não era coisa viva.', 'O Troy rosnou pro rio a noite inteira.'],
    barbaro: ['Era isso? Eu nem tinha aquecido o machado!', 'Fumaça que bate... Da próxima vez, eu bato primeiro.'],
    pirata: ['Névoa que sobe do rio contra o vento... marinheiro velho tem nome pra isso. Nenhum nome bom.', 'Se isso veio do mar, o mar tá doente.'],
    anao: ['Fumaça que bate? Agora eu já vi de tudo.', 'Amanhã eu afio o martelo. Hoje eu bebo.'],
  };
  // fala de um herói do grupo: primeira conversa e depois frases soltas
  const heroi = (classe, primeira, depois) => async () => {
    const f = fl();
    const c = VA.CLASSES[classe];
    const chave = 'falou_' + classe;
    if (f.sombras) return VA.ui.falar([F(classe, c.curto, sorteio(POS_NEVOA[classe]))]);
    if (f[chave]) return VA.ui.falar([F(classe, c.curto, sorteio(depois))]);
    await VA.ui.falar(primeira.map((t) => (typeof t === 'string' ? F(classe, c.curto, t) : t)));
    f[chave] = true;
  };

  H.falas = {
    // ---------- Taverna do Youssef ----------
    youssef: async () => {
      const f = fl();
      if (f.sombras && !f.cap1) return H.revelacao();
      if (f.cap1) return VA.ui.falar([F('youssef', 'Youssef', sorteio([
        'Vai dormir, {nome}. Riverwood é longe, e a Laysa não gosta de visita cansada.',
        'Guarda esse medalhão bem guardado. E não mostra pra ninguém.',
        'Trinta anos sem ver aquele símbolo... e ele volta logo na minha taverna.',
      ]))]);
      if (f.nevoa) return VA.ui.falar([F('youssef', 'Youssef', 'Névoa no rio? Eu fecho as janelas. Vocês vão lá ver. Esse é o combinado.')]);
      if (f.falouYoussef) return VA.ui.falar([F('youssef', 'Youssef', sorteio([
        'A primeira rodada é por conta da casa. A última, vocês pagam.',
        'Se for quebrar alguma coisa, quebra lá fora.',
        'Essa parede vazia? Tô guardando pra quem fizer história aqui dentro.',
      ]))]);
      await VA.ui.falar([
        F('youssef', 'Youssef', 'Olha só quem apareceu! {nome}! Senta, senta.'),
        F('youssef', 'Youssef', 'O resto do grupo já tá aí faz tempo. Bebendo mais do que pagando, como sempre.'),
        F('youssef', 'Youssef', 'Fala com eles. Eu levo a cerveja.'),
      ]);
      f.falouYoussef = true;
    },
    heroi_templario: heroi('templario', [
      'Que bom que chegou, {nome}. Eu já tava rezando pra você não se perder no caminho.',
      'Já é a terceira vez que o Youssef pergunta se eu quero vinho. Eu já disse que tô em serviço.',
      'Mas... um copo não ofende ninguém. Não conta pra ninguém.',
    ], [
      'Que a luz nos guie. E que a cerveja do Youssef não nos derrube.',
      'Esse livro sobre névoas? Comprei de um velho na estrada. Ainda não entendi metade.',
      'Guarda bem esse rubi, ele vale mais que essa taverna inteira.',
    ]),
    heroi_paladina: heroi('paladina', [
      'Até que enfim, {nome}! O Troy ficou lá fora. Ele não aguenta o cheiro de rum do Jack.',
      'Se alguém aqui se machucar hoje, eu curo. Mas só se não for briga de bêbado.',
    ], [
      'Meu bracelete não brilhou a noite toda. Bom sinal.',
      'Quem trouxe o salame? Aposto que foi o Ragnar.',
      'O Troy sente o perigo antes de mim. Hoje ele tá tranquilo.',
    ]),
    heroi_barbaro: heroi('barbaro', [
      '{nome}! HAHA! Senta aí. Hoje o hidromel é por minha conta.',
      'Ô, lê pra mim o que tá escrito naquela placa? ...Não que eu não saiba ler. É que tá escuro.',
    ], [
      'Já te contei da vez que eu matei um dragão? Tenho a cabeça dele pra provar.',
      'Mais hidromel! YOUSSEF!',
      'Lutar de barriga vazia é coisa de elfo.',
    ]),
    heroi_pirata: heroi('pirata', [
      'CAPITÃO Jack Pardal, {nome}. Capitão. Não esquece.',
      'Essa taverna balança mais que o meu navio. Ou será que é o rum?',
    ], [
      'Um dia eu ainda compro um navio de verdade. Grande, com uma caveira vermelha do lado.',
      'Quer rum? Eu sempre tenho uma garrafa no bolso.',
      'Mar calmo nunca fez bom marinheiro.',
    ]),
    heroi_anao: heroi('anao', [
      '{nome}! Chegou bem na hora. Tava explicando pro pessoal por que eu sou o mais forte do grupo.',
      'Ninguém concordou. Mas eu tenho o martelo, então eu ganhei.',
    ], [
      'Esse berrante? Se eu tocar, o grupo inteiro aparece. Ou o grupo inteiro foge.',
      'Pedra boa essa da lareira. Alvenaria de respeito.',
      'Cerveja de anão é mais forte. Mas essa serve.',
    ]),
    patrono: () => VA.ui.falar([F(null, 'Freguês', sorteio([
      'Um dia ainda vou ter uma mesa só minha aqui.',
      'Aquele grandalhão ali é o Ragnar? Dizem que ele matou um dragão.',
      'Youssef! Mais uma! ...Youssef?',
      'Tô esperando trabalho faz três semanas. Três!',
    ]))]),
    quadro_jack: () => VA.ui.falar(['Um navio enfrentando uma tempestade.', 'Alguém riscou no canto: "J.P. esteve aqui".']),
    quadro_ragnar: () => VA.ui.falar(['O velho Youssef, bem mais jovem. E com bem mais cabelo.']),
    quadro_maria: () => VA.ui.falar(['Uma dama de vermelho. O Youssef nunca diz quem ela é.']),
    quadro_grupo: () => VA.ui.falar(['Uma moldura vazia.', 'O Youssef diz que está guardando o espaço pra quem fizer história nesta taverna.']),
    lareira: () => VA.ui.falar(['O fogo crepita. Por um instante, você jura ter ouvido um sussurro nas chamas.']),
    barril: () => VA.ui.falar(['Um barril de cerveja. Cheira a hidromel barato.']),
    caixa: () => VA.ui.falar(['Uma caixa pregada. Está escrito "NÃO ABRIR — YOUSSEF".']),

    // ---------- Tryburg ----------
    aldeao: () => VA.ui.falar([F(null, 'Morador', sorteio([
      'A taverna do Youssef é a melhor de Tryburg. E a única que ainda tá de pé.',
      'Aquele pirata, o tal Jack Pardal, de novo na cidade? Esconde as galinhas.',
      'O rei anda preocupado. Dizem que tem coisa estranha vindo do mar.',
      'Riverwood fica a leste, depois da ponte. Ouvi falar de lobos estranhos por lá.',
      'Nothingland? Nem pensar. Forasteiro lá é tratado como bicho.',
    ]))]),
    guarda: () => VA.ui.falar([F('guarda', 'Guarda', fl().sombras
      ? 'Obrigado pela ajuda na ponte. O capitão nunca vai acreditar no meu relatório.'
      : 'Tryburg está em paz. Vamos manter assim, certo?')]),
    guarda_ponte: () => VA.ui.falar([F('guarda', 'Guarda', sorteio([
      'Eu não chego perto daquilo nem por um salário dobrado. Vai você.',
      'A névoa tá vindo da ponte. E ela... sussurra.',
      'Eu vi umas formas lá dentro. Formas com olhos.',
    ]))]),
    multidao: () => VA.ui.falar([F(null, 'Morador', sorteio(['É o Jack... é o Jack!', 'Ninguém consegue chegar perto!', 'Que aura é essa?', 'Chamem o rei! Chamem alguém!']))]),
    dupla_praca: () => VA.ui.falar([F('giovanni', 'Giovanni', 'Isso não é fera pra contar vantagem, {nome}...')]),
    leo_praca: () => VA.ui.falar([F('leo', 'Léo', 'Eu... eu acho que vou vomitar.')]),
    maria_praca: () => VA.ui.falar([F('maria', '???', 'Não chegue perto daquela aura.')]),
    mastro: () => VA.ui.falar([fl().grito ? 'O mastro destruído do navio de Jack. Ainda cheira a graxa... e a algo pior.' : 'Uma aura negra impede qualquer um de chegar perto.']),
    placa: () => VA.ui.falar(['↑ Taverna do Youssef   ·   ← Estrada do Oeste   ·   Ponte para Riverwood →']),
    casa: () => VA.ui.falar(['A porta está trancada.']),
    espantalho: () => VA.ui.falar(['Um espantalho de treino. Alguém desenhou um alvo no peito dele.', 'Escolha uma arma na barra (1-8) e ataque com o clique do mouse.']),
    placa_treino: () => VA.ui.falar(['CAMPO DE TREINO', '"Quebrou o espantalho? Remenda." — Youssef']),
    fonte: async () => {
      const f = fl();
      if (f.moedaFonte) return VA.ui.falar(['Você já pegou uma moeda. Melhor não abusar da sorte.']);
      const v = await VA.ui.falar([{ t: 'Uma fonte antiga. Algumas moedas brilham no fundo.', op: [{ t: 'Pegar uma moeda', v: 1 }, { t: 'Deixar lá', v: 0 }] }]);
      if (v === 1) {
        f.moedaFonte = true;
        VA.estado.ouro += 1;
        VA.ui.atualizarHud(VA.estado, VA.cena.def.nome);
        await VA.ui.falar(['Você pegou 1 peça de ouro. Ninguém viu. Provavelmente.']);
      }
    },
  };

  H.interagir = async function (cena, chave) {
    const fn = H.falas[chave];
    if (!fn) return;
    cena.travado = true;
    try {
      await fn(cena);
      await H.verificar(cena);
    } finally {
      if (!cena.emCena) cena.travado = false;
    }
    VA.salvar();
  };

  H.verificar = async function (cena) {
    const f = fl();
    if (cena.mapaId !== 'guilda' || f.noiteNaTaverna) return;
    if (!f.falouYoussef || !companheiros().every((c) => f['falou_' + c])) return;
    // todo mundo conversou: fecha a cena de abertura
    f.noiteNaTaverna = true;
    await VA.ui.falar([
      'A noite segue entre risadas, canecas vazias e histórias que crescem a cada rodada.',
      'Por um momento, Tryburg parece o lugar mais seguro do mundo.',
      F('youssef', 'Youssef', 'Vão tomar um ar, vocês. Amanhã eu quero essas mesas inteiras.'),
    ]);
    VA.ui.objetivo(OBJ.sair);
  };

  // ================= CAPÍTULO I — A NÉVOA SOBRE TRYBURG =================
  const PONTE = { x: 784, y: 376 };

  function nevoaVisual(cena) {
    cena.nevoaFx = cena.add.particles(PONTE.x, PONTE.y, 'particula', {
      speed: { min: 3, max: 12 }, angle: { min: 160, max: 200 },
      lifespan: { min: 2500, max: 4200 }, scale: { start: 2.4, end: 3.4 }, alpha: { start: 0.35, end: 0 },
      tint: [0x6a3a9a, 0x4a2a70, 0x8a6ab0], frequency: 40,
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-60, -70, 90, 140) },
    }).setDepth(899000);
  }

  // saiu da taverna: a névoa sobe do rio
  H.chegaNevoa = async function (cena) {
    const f = fl();
    cena.emCena = true;
    cena.travado = true;
    VA.estado.min = 22 * 60;
    VA.ui.atualizarHud(VA.estado, cena.def.nome);
    cena.desenharNoite(true);
    await VA.ui.cartao('Prólogo: Capítulo 1', 'A Névoa sobre Tryburg');
    nevoaVisual(cena);
    await VA.ui.falar(['O ar da noite está gelado. Gelado demais para esta época do ano.']);
    const cam = cena.cameras.main;
    cam.stopFollow();
    cam.pan(PONTE.x - 30, PONTE.y, 1600, 'Sine.easeInOut');
    await VA.esperar(1700);
    await VA.ui.falar([
      'Do rio, sobe uma névoa roxa. Ela não se move com o vento. Ela se move CONTRA ele.',
      F('guarda', 'Guarda', 'Ei! Vocês aí da taverna! Tem alguma coisa saindo do rio!'),
      'Por um instante, você jura ouvir um sussurro vindo da névoa. Uma única palavra, numa língua que você não conhece.',
    ]);
    cam.pan(cena.player.x, cena.player.y - 12, 900, 'Sine.easeInOut');
    await VA.esperar(950);
    cam.startFollow(cena.player, true, 0.15, 0.15);
    const c = companheiros().map((k) => VA.CLASSES[k].curto);
    await VA.ui.falar([`Atrás de você, ${c.slice(0, -1).join(', ')} e ${c[c.length - 1]} ainda estão pagando a conta. Alguém precisa ver isso agora.`]);
    f.nevoa = true;
    VA.ui.objetivo(OBJ.nevoa);
    cena.emCena = false;
    cena.travado = false;
    VA.salvar();
  };

  // chegou na ponte: as sombras tomam forma
  H.lutaPonte = async function (cena) {
    if (cena.lutando || cena.emCena) return;
    cena.lutando = true;
    cena.travado = true;
    cena.parar(cena.player);
    await VA.ui.falar(['A névoa se contorce... e toma forma.', 'Quatro vultos de fumaça, com olhos de brasa roxa, flutuam na sua direção!']);
    const p = cena.player;
    [[46, -30], [60, 8], [40, 40], [80, -6]].forEach(([dx, dy], i) => {
      const s = VA.combate.criarSombra(cena, Math.min(PONTE.x + 30, p.x + dx), p.y + dy, { pv: 12 + i * 2, vel: 22 + i * 3 });
      s.proximoGolpe = cena.time.now + 1200;
    });
    VA.combate.log('Ataque com o clique do mouse. Itens de cura: 1-8.');
    cena.travado = false;
  };

  H.inimigoDerrotado = function (cena) {
    if (!cena.lutando) return;
    if (cena.alvos.some((a) => a.inimigo && !a.quebrado)) return;
    cena.lutando = false;
    H.fimLuta(cena);
  };

  const REACAO = {
    barbaro: 'Era isso? Eu nem aqueci o machado ainda!',
    pirata: 'Névoa que sai do rio... marinheiro velho tem nome pra isso. Nenhum nome bom.',
    paladina: 'Meu bracelete... tá brilhando. Isso não era coisa viva, {nome}.',
    templario: 'Essa névoa... é igual à descrita no meu livro. As névoas que falam.',
    anao: 'Fumaça que bate? Agora eu já vi de tudo.',
  };

  H.fimLuta = async function (cena) {
    const f = fl();
    cena.emCena = true;
    cena.travado = true;
    await VA.esperar(900);
    if (cena.nevoaFx) { cena.nevoaFx.stop(); }
    await VA.ui.falar(['A última sombra se desfaz. A névoa recua para o rio, como se nunca tivesse existido.']);
    // o grupo chega correndo da taverna
    const p = cena.player;
    const grupo = companheiros().map((k, i) => {
      const n = cena.criarNpc({ id: k, char: k, x: 448 + (i - 1.5) * 12, y: 276, dir: 'down' });
      return n;
    });
    await Promise.all(grupo.map((n, i) => VA.esperar(i * 180).then(() =>
      cena.andarAte(n, p.x - 28 + (i % 2) * 10, p.y - 24 + i * 14, 95))));
    grupo.forEach((n) => { n.dir = 'right'; cena.parar(n); });
    const falas = companheiros().slice(0, 3).map((k) => F(k, VA.CLASSES[k].curto, REACAO[k]));
    await VA.ui.falar(falas);
    VA.inv.dar('medalhao');
    await VA.ui.falar([
      'Onde a última sombra se desfez, algo de metal brilha no chão.',
      'Um medalhão de ferro, com uma mão negra gravada. Está gelado, mesmo na sua mão quente.',
      '(Medalhão da Mão Negra foi para o inventário.)',
      F(companheiros()[0], VA.CLASSES[companheiros()[0]].curto, 'O Youssef conhece todo mundo nessa cidade. Se alguém sabe o que é isso, é ele.'),
    ]);
    f.sombras = true;
    VA.ui.objetivo(OBJ.medalhao);
    await Promise.all(grupo.map((n, i) => VA.esperar(i * 150)
      .then(() => cena.andarAte(n, 448, 280, 90))
      .then(() => cena.removerNpc(n))));
    cena.emCena = false;
    cena.travado = false;
    VA.salvar();
  };

  // Youssef reconhece o símbolo
  H.revelacao = async function () {
    const f = fl();
    await VA.ui.falar([
      F('youssef', 'Youssef', 'Sombras? Na ponte? Deixa eu ver isso aí...'),
      'Quando você mostra o medalhão, o rosto do velho fica branco.',
      F('youssef', 'Youssef', 'A Mão Negra. Fazia trinta anos que eu não via esse símbolo.'),
      F('youssef', 'Youssef', 'Quando eu era moço, uma ordem de fanáticos jurava que o mundo foi construído em cima de uma coisa mais velha. Uma coisa que dorme.'),
      F('youssef', 'Youssef', 'Eles chamavam essa coisa de... Vanae.'),
    ]);
    const souThomas = VA.estado.classe === 'templario';
    const v = await VA.ui.falar([F('youssef', 'Youssef', 'E eles queriam acordar ela. Pra isso, precisavam de três coisas: uma névoa que fala, uma joia de sangue e o coração do mar.', [
      { t: souThomas ? 'Joia de sangue? Tipo o meu rubi?' : 'Joia de sangue? Tipo o rubi do Thomas?', v: 'rubi' },
      { t: 'O que é o coração do mar?', v: 'mar' },
      { t: 'Isso é história pra assustar criança.', v: 'lenda' },
    ])]);
    const resp = {
      rubi: [F('youssef', 'Youssef', souThomas
        ? 'Você tem um rubi? ...Então dorme de olho aberto, {nome}. Joias assim não aparecem por acaso.'
        : 'O Thomas tem um rubi? ...Então ele que durma de olho aberto. Joias assim não aparecem por acaso.')],
      mar: [F('youssef', 'Youssef', 'Ninguém sabe. Uns dizem que é uma pérola. Outros, que é o coração de um marinheiro que o mar não quis levar.'),
        VA.estado.classe === 'pirata' ? 'Por algum motivo, todo mundo olha para você.' : 'Por algum motivo, todo mundo olha para o Jack.'],
      lenda: [F('youssef', 'Youssef', 'Também achava. Até hoje à noite. Lenda não deixa medalhão no chão.')],
    }[v];
    await VA.ui.falar(resp);
    await VA.ui.falar([
      F('youssef', 'Youssef', 'Tem uma mulher em Riverwood, a Laysa. Estudou essas coisas mais do que ninguém. Se a Mão Negra voltou, ela vai saber.'),
      F('youssef', 'Youssef', 'Descansem. Ao amanhecer, vocês partem. E {nome}... cuidado com o que a névoa sussurra.'),
    ]);
    f.cap1 = true;
    VA.ui.objetivo(OBJ.fim);
    VA.salvar();
    await VA.ui.cartao('Fim do Capítulo 1', 'Prólogo: Capítulo 2 — Os Lobos de Riverwood · em breve');
  };

  // PV chegou a zero: acorda na taverna
  H.desmaio = async function (cena) {
    if (cena.desmaiando) return;
    cena.desmaiando = true;
    cena.lutando = false;
    cena.travado = true;
    const est = VA.estado;
    est.pv = Math.ceil(est.pvMax / 2);
    est.flags.desmaiou = true;
    cena.cameras.main.flash(300, 120, 0, 40);
    await VA.esperar(500);
    cena.irPara('guilda', 'inicio');
  };

  H.aoEntrar = async function (cena) {
    const f = fl();
    VA.ui.objetivo(objetivoAtual());
    if (cena.mapaId === 'tryburg' && f.tremor && !f.grito) {
      // o corpo de Jack no mastro + aura do vazio
      cena.jack = cena.add.image(541, 320, 'char_jack', 0).setOrigin(0.5, 1).setTint(0xb8a0c8).setDepth(345);
      cena.jack.angle = 6;
      cena.aura = cena.add.particles(542, 306, 'particula', {
        speed: { min: 4, max: 18 },
        angle: { min: 240, max: 300 },
        lifespan: { min: 900, max: 1700 },
        scale: { start: 1.4, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0x12001c, 0x3a0a5a, 0x6a20a0],
        frequency: 50,
        emitZone: { type: 'random', source: new Phaser.Geom.Circle(0, 0, 16) },
      }).setDepth(346);
    }
    if (cena.mapaId === 'tryburg' && f.noiteNaTaverna && !f.nevoa) { await H.chegaNevoa(cena); return; }
    if (cena.mapaId === 'tryburg' && f.nevoa && !f.sombras) nevoaVisual(cena);
    if (cena.mapaId === 'guilda' && f.desmaiou) {
      delete f.desmaiou;
      cena.travado = true;
      await VA.esperar(500);
      VA.inv.dar('pocao_cura');
      await VA.ui.falar([
        'Você acorda no chão da taverna, com um pano molhado na testa.',
        F('youssef', 'Youssef', 'Te acharam caído perto da ponte. Essa névoa não é brincadeira, {nome}.'),
        F('youssef', 'Youssef', 'Toma, uma poção. Por conta da casa. Só dessa vez.'),
      ]);
      cena.travado = false;
      VA.ui.atualizarHud(VA.estado, cena.def.nome);
      VA.salvar();
      return;
    }
    if (cena.mapaId === 'guilda' && !f.intro) {
      f.intro = true;
      cena.travado = true;
      await VA.esperar(600);
      await VA.ui.falar([
        'Tryburg. A taverna do velho Youssef.',
        'Mesas tortas, cerveja quente e o fogo que nunca apaga. É aqui que o grupo sempre se encontra.',
        'Esta noite, {nome}, todos estão aqui.',
      ]);
      cena.travado = false;
      VA.salvar();
    }
  };

  H.evento = function (cena, id) {
    if (id === 'grito') H.grito(cena);
    if (id === 'ponte' && !fl().sombras) H.lutaPonte(cena);
  };

  // ---------- Cutscene: o chão treme ----------
  H.tremor = async function (cena) {
    cena.emCena = true;
    cena.travado = true;
    const cam = cena.cameras.main;
    await VA.esperar(400);
    cam.shake(1600, 0.006);
    await VA.ui.falar(['No meio da conversa, com um clima bem descontraído, vocês sentem o chão tremer. São passos. Muitos passos.']);
    cam.shake(900, 0.004);
    await VA.ui.falar([
      'Como num passe de mágica, a guilda inteira começa a esvaziar em direção à praça principal da cidade.',
      'Alguns murmúrios podem ser ouvidos...',
      F('aldeao2', 'Aventureiro', 'É o navio... é o navio do Jack!'),
    ]);
    const saem = cena.npcs.filter((n) => n.dados.id !== 'kreve');
    await Promise.all(saem.map((n, i) =>
      VA.esperar(i * 220)
        .then(() => cena.andarAte(n, 176 + ((i % 3) - 1) * 10, 226, 70))
        .then(() => cena.andarAte(n, 176, 262, 70))
        .then(() => cena.removerNpc(n))));
    fl().tremor = true;
    await VA.ui.falar([F('kreve', 'Kreve', '{nome}! Vai ver o que tá acontecendo lá fora. Eu fico de olho no balcão.')]);
    VA.ui.objetivo(OBJ.praca);
    cena.emCena = false;
    cena.travado = false;
    VA.salvar();
  };

  // ---------- Cutscene: o grito de Vanae ----------
  H.grito = async function (cena) {
    const f = fl();
    if (f.grito || cena.emCena) return;
    cena.emCena = true;
    cena.travado = true;
    const cam = cena.cameras.main;
    cam.stopFollow();
    cam.pan(544, 318, 1400, 'Sine.easeInOut');
    await VA.esperar(1500);
    await VA.ui.falar([
      'Chegando na praça, a cena é aterrorizante e inconfundível.',
      'Nos quadros da guilda estavam todos os fundadores. E bem diante de você, pendurado no mastro destruído do próprio navio...',
      'Está Jack Pardal. Sem vida, dilacerado, mas ainda reconhecível.',
      'Uma aura negra impede que qualquer um chegue perto. Muitos olham e choram de longe.',
      F('giovanni', 'Giovanni', 'Esse... esse é o Jack? O Jack dos quadros?'),
    ]);
    if (cena.aura) cena.aura.frequency = 12;
    cam.shake(700, 0.008);
    await VA.ui.falar([
      'De repente, Jack GRITA. Um grito desesperado, que faz você questionar a própria sanidade.',
      'Seus olhos, negros e brilhantes, suplicam por clemência.',
      'O que sai da boca dele não são palavras. É um barulho ensurdecedor, que parece repetir uma única palavra...',
    ]);
    await VA.ui.grito((i) => {
      cam.shake(480, 0.008 + i * 0.002);
      cam.flash(160, 90, 10, 140);
    });
    // cinzas
    if (cena.jack) {
      const cinzas = cena.add.particles(541, 308, 'particula', {
        speed: { min: 15, max: 60 },
        angle: { min: 200, max: 340 },
        gravityY: -18,
        lifespan: { min: 1400, max: 2600 },
        scale: { start: 1.1, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0x6a6a6a, 0x3a3a3a, 0x9a9a9a, 0x2a1a3a],
        emitting: false,
      }).setDepth(347);
      cinzas.explode(110);
      cena.jack.destroy();
      cena.jack = null;
    }
    if (cena.aura) { cena.aura.stop(); }
    await VA.esperar(1200);
    await VA.ui.falar([
      'Depois do sétimo grito, Jack dá seu último suspiro de desespero.',
      'E o corpo dele vira cinzas.',
      F('maria', '???', '...Jack.'),
    ]);
    f.grito = true;
    VA.salvar();
    await VA.ui.cartao('Fim do Prólogo', 'Capítulo I — O Funeral · em breve', async () => {
      cena.reiniciarNoLugar();
      await VA.esperar(300);
    });
  };
})();
