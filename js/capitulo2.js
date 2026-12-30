// VANAE — Prólogo: Capítulo 2 — Os Lobos de Riverwood.
// Etapa 1: o amanhecer, a história de antes (contada pelo Youssef), a lojinha, o Troy e a partida.
// Estado em VA.estado.flags:
//   capitulo2  — o capítulo começou (destrava o nível até 6)
//   c2acordou  — já viu o texto do amanhecer
//   c2         — 1: ouviu a história (prepara a viagem) · 2: partiu pela estrada leste
//   troy       — o Troy anda junto com o grupo
(function () {
  const VA = window.VA;
  const H = VA.historia;
  const F = H.F;
  const fl = () => VA.estado.flags;
  const sorteio = (l) => l[(Math.random() * l.length) | 0];
  const curto = (c) => VA.CLASSES[c].curto;
  const souClasse = (c) => VA.estado.classe === c;

  const OBJ2 = {
    descer: 'Desça para o salão: o Youssef chamou o grupo',
    preparar: 'Compre suprimentos com o Youssef e encontre o grupo na estrada leste, depois da ponte',
    estrada: 'Siga a estrada da floresta para o leste',
    clareira: 'Siga até a clareira depois do riacho e monte acampamento',
    fogueira: 'Ouça as histórias do grupo na fogueira',
    dormir: 'Durma na sua barraca, de frente para a fogueira',
    noite: 'Defenda o acampamento! Fique perto da fogueira: o grupo ajuda',
    riverwood: 'Siga para Riverwood (fim da estrada, a leste)',
    laysa: 'Encontre a Laysa na torre de pedra, perto do rio',
    toca: 'Siga a trilha ao norte até a Toca do Alfa (opcional: ajude os moradores)',
  };
  const QUANTOS = () => H.companheiros().length;
  H.objetivoCap2 = function () {
    const f = fl();
    if (!f.c2) return VA.cena && VA.cena.mapaId === 'guilda' ? 'Vá até o grupo, em volta do balcão do Youssef' : OBJ2.descer;
    if (f.c2 === 1) return OBJ2.preparar;
    if (f.c2 === 2) return OBJ2.estrada;
    if (f.c2 === 3) return OBJ2.clareira;
    if (f.c2 === 4) {
      if (f.c2dormiu) return OBJ2.noite;
      const n = (f.memorias || []).length;
      if (n < QUANTOS()) return `${OBJ2.fogueira} (${n}/${QUANTOS()})`;
      return OBJ2.dormir;
    }
    if (f.c2 === 5) return OBJ2.riverwood;
    if (f.c2 === 6) return OBJ2.laysa;
    return OBJ2.toca;
  };

  // ---------- a noite antes da viagem: deitar na cama começa o capítulo ----------
  H.aoDeitar = async function (cena) {
    const f = fl();
    if (cena.mapaId !== 'quartos' || !f.cap1 || !f.tutorialFeito || f.capitulo2 || cena.emCena) return;
    cena.emCena = true;
    cena.travado = true;
    await VA.esperar(1400);
    await VA.ui.falar([
      'Você fecha os olhos. Lá embaixo, o Youssef ainda arrasta cadeiras e apaga as velas, uma por uma.',
      'Pela primeira vez em muito tempo, ele não está cantarolando.',
    ]);
    const cam = cena.cameras.main;
    await new Promise((r) => { cam.once('camerafadeoutcomplete', r); cam.fade(1600, 0, 0, 0, true); });
    const est = VA.estado;
    f.capitulo2 = true;
    est.dia++;
    est.min = 6 * 60 + 30;
    est.pv = est.pvMax;
    if (VA.xp) VA.xp.hud();
    VA.salvar();
    await VA.ui.cartao('Prólogo: Capítulo 2', 'Os Lobos de Riverwood', async () => {
      cena.levantar();
      cena.scene.restart({ mapa: 'quartos', spawn: 'quarto_' + est.classe });
      await VA.esperar(300);
    });
  };

  // ---------- entrar num mapa durante o capítulo 2 ----------
  // devolve true quando tratou a entrada (para o historia.js não rodar o resto)
  H.aoEntrarCap2 = async function (cena) {
    const f = fl();
    if (cena.mapaId === 'quartos' && !f.c2acordou) {
      f.c2acordou = true;
      cena.travado = true;
      await VA.esperar(900);
      await VA.ui.falar([
        'Amanhece em Tryburg. A névoa da noite foi embora, mas deixou o rio com uma cor estranha.',
        'Alguém bate na sua porta. Três batidas, depois mais duas: o jeito do Youssef.',
        F('youssef', 'Youssef', '{nome}! Desce. Todo mundo no salão. Tem uma coisa que eu devia ter contado faz tempo.'),
      ]);
      cena.travado = false;
      VA.ui.objetivo(H.objetivoAtual());
      VA.salvar();
      return true;
    }
    // a conversa só começa quando você chega perto do grupo (gatilho no balcão, ou falando com alguém)
    if (cena.mapaId === 'guilda' && !f.c2) { cena.aberturaRodando = false; return true; }
    if (cena.mapaId === 'estrada') { await H.entrarEstrada(cena); return true; }
    if (cena.mapaId === 'riverwood' && H.entrarRiverwood) { await H.entrarRiverwood(cena); return true; }
    return false;
  };

  // ---------- Parte 0: "O que veio antes", contado pelo Youssef ----------
  async function abertura(cena) {
    const f = fl();
    if (f.c2 || cena.aberturaRodando) return;
    cena.aberturaRodando = true;
    cena.emCena = true;
    cena.travado = true;
    await VA.esperar(700);
    const grupo = H.companheiros();
    const fala = (c, t) => F(c, curto(c), t);
    const ragnar = grupo.includes('barbaro'), thomas = grupo.includes('templario');
    await VA.ui.falar([
      'O salão está vazio de clientes. As cadeiras ainda estão em cima das mesas, e o grupo inteiro está em volta do balcão.',
      F('youssef', 'Youssef', 'Sentem. Não, sério, sentem. Isso vai demorar.'),
      F('youssef', 'Youssef', 'Ontem eu falei da Mão Negra como quem conta história de taverna. Não é história. E vocês vão pra Riverwood sem saber com o que estão mexendo.'),
      F('youssef', 'Youssef', 'Então escutem. Começa muito antes de mim. Antes desta cidade.'),
    ]);
    await VA.lore.narrar(['panteao', 'hugnir'], 'O Youssef conta');
    await VA.ui.falar([
      ragnar ? fala('barbaro', 'Os deuses do norte... O meu povo ainda reza pra Freya. Ela nunca respondeu.') : F('barbaro', 'Você', 'Os deuses do norte... o seu povo ainda reza pra Freya. Ela nunca respondeu.'),
      F('youssef', 'Youssef', 'Talvez ela não possa, garoto. Talvez esteja dormindo. Guarda isso.'),
    ].map((x) => (souClasse('barbaro') && x.c === 'barbaro' ? 'Você pensa na sua tribo, que ainda reza pra Freya. Ela nunca respondeu.' : x)));
    await VA.lore.narrar(['corte', 'vanae'], 'O Youssef conta');
    const v = await VA.ui.falar([
      thomas ? fala('templario', 'Uma névoa que fala, uma joia de sangue e o coração do mar. A névoa a gente já conheceu ontem.') : 'Uma névoa que fala, uma joia de sangue e o coração do mar. A névoa vocês já conheceram ontem.',
      F('youssef', 'Youssef', 'Já. E eu já tinha conhecido antes. Faz trinta anos.', [
        { t: 'A dama de vermelho do quadro... foi aí, não foi?', v: 'dama' },
        { t: 'Por que você nunca contou isso?', v: 'porque' },
      ]),
    ]);
    if (v === 'porque') await VA.ui.falar([F('youssef', 'Youssef', 'Porque quem conta isso em voz alta costuma sumir. E porque doía. Agora deixa eu terminar.')]);
    else await VA.ui.falar([F('youssef', 'Youssef', 'Você presta atenção, {nome}. Foi. O nome dela era Isadora.')]);
    await VA.lore.narrar(['youssef'], 'O Youssef conta');
    await VA.ui.falar([
      'Ninguém fala nada por um tempo. O Youssef limpa o mesmo copo pela terceira vez.',
      F('youssef', 'Youssef', 'Aquele medalhão que vocês trouxeram... é igual ao que os da Corte usavam naquela noite.'),
      F('youssef', 'Youssef', 'A Laysa, em Riverwood, estudou a Mão Negra a vida toda. Ela pode ler o que tem nele. Eu não consigo.'),
      F('youssef', 'Youssef', 'E dizem que tem lobos de olhos roxos rondando a estrada. Não é coincidência. O medalhão chama essas coisas.'),
    ]);
    // o Troy entra no grupo
    if (souClasse('paladina')) {
      await VA.ui.falar([
        'Uma coisa peluda passa correndo entre as cadeiras e se senta no seu pé: o Troy.',
        'Ele já está com a coleira na boca. Não tem como deixar ele em casa.',
      ]);
    } else {
      await VA.ui.falar([
        'Uma coisa peluda passa correndo entre as cadeiras e se senta no seu pé: o Troy, o cachorro da Celeste.',
        F('paladina', 'Celeste', 'Ele vai junto. Fareja a névoa antes de todo mundo, e ontem rosnou pro rio a noite inteira.'),
        F('paladina', 'Celeste', '...E pelo visto ele escolheu andar do seu lado, {nome}. Traidor.'),
      ]);
    }
    f.troy = true;
    cena.criarTroy(cena.player.x - 14, cena.player.y + 4);
    VA.ui.aviso('O Troy entrou no grupo!');
    await VA.ui.falar([
      F('youssef', 'Youssef', 'Antes de sair, passa no balcão. Tenho poção e comida pra estrada. Com preço de amigo.'),
      F('youssef', 'Youssef', 'O resto do grupo espera vocês na estrada leste, depois da ponte. Vai com cuidado.'),
    ]);
    f.c2 = 1;
    VA.salvar();
    // o grupo sai da taverna (eles esperam na estrada)
    const saem = cena.npcs.filter((n) => grupo.includes(n.dados.id));
    await Promise.all(saem.map((n, i) =>
      VA.esperar(i * 260)
        .then(() => cena.andarAte(n, 176 + ((i % 3) - 1) * 10, 226, 70))
        .then(() => cena.andarAte(n, 176, 262, 70))
        .then(() => cena.removerNpc(n))));
    cena.emCena = false;
    cena.travado = false;
    VA.ui.objetivo(H.objetivoAtual());
    VA.salvar();
  }

  // ---------- Youssef no capítulo 2: lojinha e conversa ----------
  const LOJA = [
    { id: 'pocao_cura', preco: 60 },
    { id: 'pao', preco: 6 },
    { id: 'carne', preco: 12 },
    { id: 'hidromel', preco: 15 },
  ];
  async function loja() {
    const est = VA.estado;
    let primeira = true;
    for (;;) {
      const op = LOJA.map((l) => ({ t: `${VA.ITENS[l.id].nome} · ${l.preco} ouro`, v: l.id }));
      if (VA.venda.pode()) op.push({ t: 'Vender comida e poções', v: 'vender' });
      op.push({ t: 'Pronto, é isso', v: 'sair' });
      const v = await VA.ui.falar([F('youssef', 'Youssef', primeira ? `Vê aí. Você tem ${est.ouro} de ouro.` : `Mais alguma coisa? Sobrou ${est.ouro} de ouro.`, op)]);
      primeira = false;
      if (v === 'sair' || !v) break;
      if (v === 'vender') { await VA.venda.abrir({ nome: 'Youssef', tipo: 'consumivel' }); continue; }
      const item = LOJA.find((l) => l.id === v);
      if (est.ouro < item.preco) { await VA.ui.falar([F('youssef', 'Youssef', 'Fiado eu só faço pro Jack. E olha no que deu: ele nunca pagou.')]); continue; }
      if (VA.inv.dar(item.id) === false) { await VA.ui.falar([F('youssef', 'Youssef', 'Sua mochila tá cheia. Larga alguma coisa antes.')]); continue; }
      est.ouro -= item.preco;
      VA.ui.atualizarHud(est, VA.cena.def.nome);
      VA.ui.aviso('Comprou: ' + VA.ITENS[item.id].nome);
      VA.salvar();
    }
    await VA.ui.falar([F('youssef', 'Youssef', 'Volta com vida. É a única coisa que eu cobro de verdade.')]);
  }
  H.youssefCap2 = async function (cena) {
    const f = fl();
    if (!f.c2) return abertura(cena || VA.cena);
    const v = await VA.ui.falar([F('youssef', 'Youssef', sorteio(['E aí, vamos pra estrada?', 'Esqueceu alguma coisa?', 'Os outros já estão lá fora, na estrada leste.']), [
      { t: 'Ver os suprimentos', v: 'loja' },
      { t: 'Me conta mais sobre a Isadora', v: 'isadora' },
      { t: 'O que você sabe da Laysa?', v: 'laysa' },
      { t: 'Até mais, Youssef', v: 'tchau' },
    ])]);
    if (v === 'loja') return loja();
    if (v === 'isadora') return VA.ui.falar([
      F('youssef', 'Youssef', 'Ela desenhava mapas de todo lugar por onde passava. Dizia que um dia alguém ia precisar deles.'),
      F('youssef', 'Youssef', 'O mapa do salão, aquele na parede, foi ela que fez. Repara no canto de baixo: tem um "I" pequenininho.'),
    ]);
    if (v === 'laysa') return VA.ui.falar([
      F('youssef', 'Youssef', 'Mora na casa da torre, em Riverwood. Aprendeu tudo com a Isadora: mapas, runas e estrelas.'),
      F('youssef', 'Youssef', 'Fala que fui eu que mandei vocês. Ela me deve um favor, ou eu devo pra ela. Nunca lembro.'),
    ]);
    return VA.ui.falar([F('youssef', 'Youssef', 'Vai com cuidado, {nome}.')]);
  };

  // ---------- falas dos heróis durante o capítulo 2 ----------
  const FALAS2 = {
    templario: ['Rezei a noite inteira. Pela Isadora, pelo Youssef e pela gente.', 'Se a joia de sangue for o que eu acho... melhor não pensar nisso ainda.'],
    paladina: ['O Troy tá agitado. Ele sente o cheiro da névoa antes da gente.', 'Meu bracelete brilha mais forte quando olho pra floresta.'],
    barbaro: ['Lobo de olho roxo? Melhor. Mais fácil de mirar.', 'Se a Freya estiver dormindo, eu acordo ela no grito.'],
    pirata: ['O coração do mar... o Youssef olhou pra mim quando falou isso. Eu vi.', 'Estrada por terra. Que tédio. Cadê um barco quando a gente precisa?'],
    anao: ['Trouxe o berrante. Se a coisa apertar, vocês vão ouvir.', 'Floresta é só uma mina sem teto. Eu me viro.'],
  };
  H.falaCap2 = function (classe) {
    const f = fl();
    if (VA.cena && VA.cena.mapaId === 'estrada' && H.falaFogueira) return H.falaFogueira(VA.cena, classe);
    if (VA.cena && VA.cena.mapaId === 'riverwood' && H.falaRiverwood) return H.falaRiverwood(classe);
    if (!f.c2 && VA.cena && VA.cena.mapaId === 'guilda') return abertura(VA.cena);
    if (f.c2 === 1) return VA.ui.falar([F(classe, curto(classe), sorteio(FALAS2[classe])), 'Quando estiver pronto, é só seguir pela estrada para o leste.']);
    return VA.ui.falar([F(classe, curto(classe), sorteio(FALAS2[classe]))]);
  };

  // ---------- eventos do mapa ----------
  H.eventoCap2 = function (cena, id) {
    if (id === 'partida') { partida(cena); return true; }
    if (id === 'abertura') { abertura(cena); return true; }
    if (H.eventoEstrada && H.eventoEstrada(cena, id)) return true;
    if (H.eventoRiverwood && H.eventoRiverwood(cena, id)) return true;
    return false;
  };
  async function partida(cena) {
    const f = fl();
    if (cena.emCena || f.c2 !== 1) return;
    cena.emCena = true;
    cena.travado = true;
    cena.parar(cena.player);
    const v = await VA.ui.falar([
      'A estrada leste some entre as árvores. Daqui em diante, não tem mais muro, nem guarda, nem taverna.',
      { t: 'Partir para a Estrada da Floresta?', op: [{ t: 'Partir agora', v: 'sim' }, { t: 'Ainda não (voltar para a cidade)', v: 'nao' }] },
    ]);
    if (v !== 'sim') {
      // dá uns passos para trás, para não disparar de novo na hora
      await cena.andarAte(cena.player, cena.player.x - 34, cena.player.y, 90);
      cena.emCena = false;
      cena.travado = false;
      return;
    }
    const grupo = H.companheiros();
    const linhas = [
      grupo.includes('anao') && F('anao', 'Tokinho', 'Finalmente! Mais um dia nessa cidade e eu criava raiz.'),
      grupo.includes('barbaro') && F('barbaro', 'Ragnar', 'Lobos, cuidado! O Ragnar tá chegando!'),
      grupo.includes('pirata') && F('pirata', 'Jack', 'Riverwood tem rio. Rio tem barco. Já tô mais feliz.'),
      grupo.includes('paladina') && F('paladina', 'Celeste', 'Troy, junto. ...Junto do {nome}, pelo visto.'),
      grupo.includes('templario') && F('templario', 'Thomas', 'Que a luz vá na frente. A gente vai logo atrás.'),
    ].filter(Boolean);
    await VA.ui.falar(linhas);
    f.c2 = 2;
    VA.salvar();
    const cam = cena.cameras.main;
    await new Promise((r) => { cam.once('camerafadeoutcomplete', r); cam.fade(1000, 0, 0, 0, true); });
    VA.estado.min = Math.max(VA.estado.min, 8 * 60 + 30);
    await VA.ui.cartao('Parte 2', 'A Estrada da Floresta', async () => {
      VA.estado.mapa = 'estrada';
      cena.scene.restart({ mapa: 'estrada', spawn: 'oeste' });
      await VA.esperar(300);
    });
  }
})();
