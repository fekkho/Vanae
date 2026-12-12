// VANAE — história do Prólogo: "O Grito".
// Baseado nas anotações da campanha (Vanae.docx).
(function () {
  const VA = window.VA;
  const H = (VA.historia = {});
  const F = (c, n, t, op) => ({ c, n, t, op });
  const fl = () => VA.estado.flags;
  const sorteio = (lista) => lista[(Math.random() * lista.length) | 0];

  const OBJ = {
    inicio: 'Converse com o pessoal da Guilda Speratum',
    praca: 'Siga a multidão até a praça de Tryburg',
    fim: 'Explore Tryburg — o Capítulo I chega em breve',
  };
  function objetivoAtual() {
    const f = fl();
    if (f.grito) return OBJ.fim;
    if (f.tremor) return OBJ.praca;
    return OBJ.inicio;
  }

  H.falas = {
    // ---------- Guilda ----------
    kreve: async () => {
      const f = fl();
      if (f.grito) return VA.ui.falar([F('kreve', 'Kreve', 'Eu servi a primeira cerveja do Jack nesse balcão.'), F('kreve', 'Kreve', 'Vai descansar, {nome}. Amanhã é o funeral.')]);
      if (f.tremor) return VA.ui.falar([F('kreve', 'Kreve', 'Vai logo! Eu cuido do balcão.')]);
      if (f.falouKreve) return VA.ui.falar([F('kreve', 'Kreve', sorteio(['A cerveja hoje é por conta da casa. Só não quebra nada.', 'Quer o pano de novo? Esse eu vou cobrar.', 'Os quadros dos fundadores? Pode olhar, mas não encosta.']))]);
      await VA.ui.falar([
        F('kreve', 'Kreve', 'Bem-vindo à Guilda Speratum, {nome}! Antiga taverna do Youssef, hoje a maior guilda de Tryburg.'),
        F('kreve', 'Kreve', 'Ragnar, Jack e Maria fundaram esse lugar em memória dos que caíram na última batalha. Os quadros deles tão ali na parede.'),
        F('kreve', 'Kreve', 'O Jack comprou um navio e vive no mar. A Maria virou guarda-costas do novo rei. E o Ragnar... sumiu numa peregrinação. Ninguém sabe pra onde.'),
        F('kreve', 'Kreve', 'Aqui, toma um pano. Você tá parecendo que rolou num chiqueiro.'),
      ]);
      f.falouKreve = true;
    },
    dupla: async () => {
      const f = fl();
      if (f.falouDupla) {
        const extra = {
          dragao: [F('breno', 'Breno', 'Um dragão... Tá bom. E eu sou o rei de Tryburg.')],
          galinha: [F('giovanni', 'Giovanni', 'A galinha, {nome}! Conta de novo a parte da galinha!')],
          humilde: [F('breno', 'Breno', 'Humildade não paga cerveja, {nome}.')],
        }[f.respostaFera] || [F('giovanni', 'Giovanni', 'E aí, {nome}?')];
        return VA.ui.falar(extra);
      }
      const v = await VA.ui.falar([
        F('giovanni', 'Giovanni', '...e aí o troll de pedra veio pra cima de mim, e eu derrubei ele com UMA mão.'),
        F('breno', 'Breno', 'Troll? Eu matei uma serpente do mar que tinha engolido um navio inteiro. Com a tripulação dentro.'),
        F('giovanni', 'Giovanni', 'Mentira! Ô, você aí! {nome}, né? Desempata pra gente: qual foi a maior fera que você já abateu?', [
          { t: 'Um dragão. Óbvio.', v: 'dragao' },
          { t: 'Uma galinha. Ela lutou bem.', v: 'galinha' },
          { t: 'Prefiro não me gabar.', v: 'humilde' },
        ]),
      ]);
      f.respostaFera = v;
      const resp = {
        dragao: [F('breno', 'Breno', 'Um dragão. Claro. E cadê a cabeça dele?'), F('giovanni', 'Giovanni', 'Gostei de você. Mente melhor que o Breno.')],
        galinha: [F('giovanni', 'Giovanni', 'HAHAHA! Finalmente alguém honesto nessa guilda!'), F('breno', 'Breno', 'Galinha brava é coisa séria. Respeito.')],
        humilde: [F('breno', 'Breno', 'Hmm. Os quietos são os mais perigosos.'), F('giovanni', 'Giovanni', 'Ou os que nunca mataram nada.')],
      }[v];
      await VA.ui.falar(resp);
      f.falouDupla = true;
    },
    maria: async () => {
      const f = fl();
      if (f.falouMaria) return VA.ui.falar([F('maria', '???', '...')]);
      await VA.ui.falar([
        'Todos os olhares se voltam para a figura encapuzada no balcão. Incomum, num lugar repleto de cavaleiros.',
        'Ela não encara nenhum olhar de volta. Apenas pede uma cerveja. Impossível ver seu rosto.',
        F('maria', '???', '...'),
        F('maria', '???', 'Se veio puxar conversa, escolheu a noite errada.'),
      ]);
      f.falouMaria = true;
    },
    leo: async () => {
      const f = fl();
      if (f.falouLeo) return VA.ui.falar([F('leo', 'Léo', 'O Kreve ainda não me deu o pano. Acho que ele tá me ignorando.')]);
      await VA.ui.falar([
        F('leo', 'Léo', 'Opa! Foi mal, esbarrei em você. Derramei cerveja em nós dois.'),
        F('leo', 'Léo', 'Também veio pedir um pano pro Kreve? Sou o Léo, aliás. Primeira semana na guilda.'),
      ]);
      f.falouLeo = true;
    },
    patrono: () => VA.ui.falar([F(null, 'Aventureiro', sorteio([
      'Um dia o MEU retrato vai estar naquela parede.',
      'Dizem que o Jack volta do mar uma vez por ano e paga uma rodada pra todo mundo.',
      'Kreve! Mais uma! ...Kreve?',
      'Tô esperando uma missão faz três semanas. Três!',
    ]))]),
    quadro_jack: () => VA.ui.falar(['Jack Pardal, o Pirata. Fundador da Guilda Speratum.', 'Dizem que ele nunca perdeu uma batalha no mar.']),
    quadro_ragnar: () => VA.ui.falar(['Ragnar de Valhalla, o Bárbaro. Fundador da Guilda Speratum.', 'Sobreviveu à última batalha do grupo. Hoje, ninguém sabe onde ele está.']),
    quadro_maria: () => VA.ui.falar(['Maria. Fundadora da Guilda Speratum.', 'Hoje é guarda-costas pessoal do novo rei de Tryburg.']),
    quadro_grupo: () => VA.ui.falar(['Uma pintura antiga: Jack, Ragnar, Laysa, Ruby, Tokinho e Thomas, bebendo com o velho Youssef.', 'Todos parecem felizes.']),
    lareira: () => VA.ui.falar(['O fogo crepita. Por um instante, você jura ter ouvido um sussurro nas chamas.']),
    barril: () => VA.ui.falar(['Um barril de cerveja. Cheira a hidromel barato.']),
    caixa: () => VA.ui.falar(['Uma caixa pregada. Está escrito "NÃO ABRIR — KREVE".']),

    // ---------- Tryburg ----------
    aldeao: () => VA.ui.falar([F(null, 'Morador', fl().grito ? sorteio([
      'Vanae... o que significa isso?',
      'Eu vi. Eu vi os olhos dele. Nunca mais vou dormir.',
      'O rei mandou dobrar a guarda. Ninguém sai da cidade sem ser visto.',
    ]) : sorteio([
      'Dizem que o Ragnar sumiu numa peregrinação. Ninguém sabe pra onde.',
      'O novo rei é filho do antigo. A Maria não sai do lado dele.',
      'Faz meses que o navio do Jack não aparece no porto.',
      'Riverwood fica a leste, depois da ponte. Ouvi falar de lobos estranhos por lá.',
      'Nothingland? Nem pensar. Forasteiro lá é tratado como bicho.',
    ]))]),
    guarda: () => VA.ui.falar([F('guarda', 'Guarda', fl().grito ? 'Ninguém se aproxima do mastro. Ordens do rei.' : fl().tremor ? 'Pra trás! Pra trás! Ninguém chega perto daquilo!' : 'Tryburg está em paz. O novo rei garante isso.')]),
    multidao: () => VA.ui.falar([F(null, 'Morador', sorteio(['É o Jack... é o Jack!', 'Ninguém consegue chegar perto!', 'Que aura é essa?', 'Chamem o rei! Chamem alguém!']))]),
    dupla_praca: () => VA.ui.falar([F('giovanni', 'Giovanni', 'Isso não é fera pra contar vantagem, {nome}...')]),
    leo_praca: () => VA.ui.falar([F('leo', 'Léo', 'Eu... eu acho que vou vomitar.')]),
    maria_praca: () => VA.ui.falar([F('maria', '???', 'Não chegue perto daquela aura.')]),
    mastro: () => VA.ui.falar([fl().grito ? 'O mastro destruído do navio de Jack. Ainda cheira a graxa... e a algo pior.' : 'Uma aura negra impede qualquer um de chegar perto.']),
    placa: () => VA.ui.falar(['↑ Guilda Speratum   ·   ← Estrada do Oeste   ·   Ponte para Riverwood →']),
    casa: () => VA.ui.falar(['A porta está trancada.']),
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
    if (cena.mapaId === 'guilda' && !f.tremor && f.falouKreve && f.falouDupla && f.falouMaria) await H.tremor(cena);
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
    if (cena.mapaId === 'guilda' && !f.intro) {
      f.intro = true;
      cena.travado = true;
      await VA.esperar(600);
      await VA.ui.falar([
        'Tryburg. Guilda Speratum, onde um dia foi a taverna do velho Youssef.',
        'Milhares de aventureiros passam por aqui, esperando uma chance de ter o renome que os fundadores tiveram um dia.',
        'Você, {nome}, é um deles.',
      ]);
      cena.travado = false;
      VA.salvar();
    }
  };

  H.evento = function (cena, id) {
    if (id === 'grito') H.grito(cena);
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
