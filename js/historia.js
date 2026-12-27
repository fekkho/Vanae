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
    inicio: 'Desça para a taverna e converse com o grupo',
    sair: 'Saia da taverna para tomar um ar',
    nevoa: 'Investigue a névoa perto da ponte',
    medalhao: 'Mostre o medalhão ao Youssef',
    tutorial: 'Treine com o Mestre Hálvar no Campo de Treinamento (ao lado da taverna)',
    tutEspantalho: 'Treino: acerte o espantalho do cercado da esquerda 3 vezes',
    tutSombra: 'Treino: entre no cercado da direita e derrote a Sombra',
    fim: 'Durma no seu quarto: ao amanhecer, o grupo parte para Riverwood',
  };
  // personagens que estão na taverna = heróis que o jogador não escolheu
  const companheiros = () => Object.keys(VA.CLASSES).filter((c) => c !== VA.estado.classe);
  function objetivoAtual() {
    const f = fl();
    if (f.capitulo2 && H.objetivoCap2) return H.objetivoCap2();
    // depois do Capítulo 1, o treino de combate é obrigatório
    if (f.cap1 && !f.tutorialFeito) {
      const noTreino = VA.cena && VA.cena.mapaId === 'treino';
      if (noTreino && f.tutPasso === 1) return OBJ.tutEspantalho;
      if (noTreino && f.tutPasso === 2) return OBJ.tutSombra;
      return OBJ.tutorial;
    }
    if (f.cap1) return OBJ.fim;
    if (f.sombras) return OBJ.medalhao;
    if (f.nevoa) return OBJ.nevoa;
    if (f.noiteNaTaverna) return OBJ.sair;
    return OBJ.inicio;
  }
  // depois da luta na ponte, o grupo comenta a noite
  const POS_NEVOA = {
    templario: ['Aquela névoa é igual à do meu livro. As que falam. Eu achava que era lenda.', 'Vou rezar por essa cidade hoje. Duas vezes.'],
    paladina: ['Meu bracelete não para de brilhar desde a ponte. Isso não era coisa viva.', 'O Troy rosnou pro rio a noite inteira.'],
    barbaro: ['Era isso? Eu nem tinha aquecido o machado!', 'Fumaça que bate... Da próxima vez, eu bato primeiro.'],
    pirata: ['Névoa que anda contra o vento... Marinheiro velho tem medo disso. Eu também.', 'Se isso veio do mar, o mar tá doente.'],
    anao: ['Fumaça que bate? Agora eu já vi de tudo.', 'Amanhã eu afio o martelo. Hoje eu bebo.'],
  };
  // fala de um herói do grupo: primeira conversa e depois frases soltas
  const heroi = (classe, primeira, depois) => async () => {
    const f = fl();
    const c = VA.CLASSES[classe];
    const chave = 'falou_' + classe;
    if (f.capitulo2 && H.falaCap2) return H.falaCap2(classe);
    if (f.sombras) return VA.ui.falar([F(classe, c.curto, sorteio(POS_NEVOA[classe]))]);
    if (f[chave]) return VA.ui.falar([F(classe, c.curto, sorteio(depois))]);
    await VA.ui.falar(primeira.map((t) => (typeof t === 'string' ? F(classe, c.curto, t) : t)));
    f[chave] = true;
  };

  // Quartos do andar de cima: cada objeto tem um texto se o quarto é seu e outro se é de alguém do grupo.
  function quartos() {
    const nome = (dono) => (dono === 'youssef' ? 'Youssef' : VA.CLASSES[dono].curto);
    const meu = (dono) => VA.estado.classe === dono;
    const q = (dono, seu, deles) => () => VA.ui.falar((meu(dono) ? seu : deles).map((t) => t.replace(/\{dono\}/g, nome(dono))));
    const f = {
      q_estandarte: q('templario', ['O estandarte da sua ordem. Você trouxe ele de casa, dobrado no fundo da mochila.'], ['O estandarte da ordem do {dono}. Branco, sem uma mancha. Ele lava toda semana.']),
      q_armadura: q('templario', ['Sua armadura reserva. Polida ontem à noite, antes de dormir. Como toda noite.'], ['A armadura reserva do {dono}. Brilha até no escuro.']),
      q_altar: q('templario', ['Seu pequeno altar. As velas nunca apagam: você troca antes de acabar.', 'O livro sobre névoas está aberto numa página marcada.'], ['O altarzinho do {dono}. Tem um livro aberto sobre névoas que falam.', 'Na margem, a letra dele: "Lenda? Verificar."']),
      q_sol: q('paladina', ['O símbolo do sol, presente da sua mãe. Você reza pra ele toda manhã.'], ['Um símbolo do sol, todo dourado. A {dono} diz que foi presente da mãe.']),
      q_penteadeira: q('paladina', ['Sua penteadeira. O espelho é velho, mas é o único que não mente.', 'Tem flores frescas. O Troy sempre derruba o vaso.'], ['A penteadeira da {dono}. Flores frescas e um bracelete de prata guardado num pano.']),
      q_troy: q('paladina', ['A caminha do Troy. Ele roeu o osso até a metade e escondeu a bolinha de novo.'], ['A caminha do Troy, o cachorro da {dono}. Tem um osso roído e uma bolinha vermelha.']),
      q_dragao: q('barbaro', ['A cabeça do dragão. SEU dragão. Ninguém acredita, mas taí a prova.'], ['Uma cabeça de dragão empalhada. O {dono} jura que matou ele sozinho.', 'O Youssef jura que ele comprou de um vendedor de rua.']),
      q_machados: q('barbaro', ['Seus machados de reserva e o escudo do clã. Um guerreiro nunca tem machados demais.'], ['Dois machados cruzados e um escudo redondo. O {dono} chama eles de "os gêmeos".']),
      q_hidromel: q('barbaro', ['Seu estoque particular de hidromel. O Youssef finge que não sabe.'], ['Um barril de hidromel escondido no quarto do {dono}. O Youssef finge que não sabe.']),
      q_mapa: q('pirata', ['Seu mapa do tesouro. O X tá certo. Você só não sabe ainda de qual ilha.'], ['Um mapa do tesouro, cheio de setas e um X vermelho. O {dono} diz que é "quase certeza".']),
      q_leme: q('pirata', ['O leme do seu primeiro barco. O barco afundou. O leme, não.'], ['Um leme de navio pendurado na parede. O {dono} não tem navio. Ainda.']),
      q_tesouro: q('pirata', ['Seu baú do tesouro. Tem mais moeda falsa do que verdadeira, mas brilha bonito.'], ['Um baú aberto, cheio de moedas. Metade parece falsa.', 'Melhor não mexer nas coisas do {dono}.']),
      q_navio: q('pirata', ['Um navio na garrafa. Você montou ele numa noite sem vento, há muitos anos.'], ['Um navio dentro de uma garrafa. A vela tem uma caveira pintada.']),
      q_picaretas: q('anao', ['Suas picaretas de mina. A de cabo dourado era do seu avô.'], ['Duas picaretas cruzadas na parede do {dono}. Uma tem cabo dourado.']),
      q_bigorna: q('anao', ['Sua bigorna. Você subiu ela pela escada sozinho. O Youssef ainda não perdoou o degrau quebrado.'], ['Uma bigorna no meio do quarto. Ninguém sabe como o {dono} subiu isso pela escada.']),
      q_carrinho: q('anao', ['Seu carrinho de minério. Umas pedras ali valem mais que a taverna. Não conta pro Jack.'], ['Um carrinho de mina cheio de pedras. Algumas brilham demais pra serem só pedra.']),
      q_dama: () => VA.ui.falar(['Um retrato grande da dama de vermelho, o mesmo do salão, só que maior.', 'Embaixo, escrito à mão: "Para sempre. — Y."']),
      q_escrivaninha: () => VA.ui.falar(['O livro-caixa do Youssef. A coluna "fiado" ocupa três páginas.', 'O nome do Jack aparece em quase todas as linhas.']),
      q_guarda_roupa: () => VA.ui.falar(['O guarda-roupa do Youssef. Seis aventais iguais e um casaco de viagem coberto de poeira.']),
    };
    for (const dono in VA.QUARTOS) {
      f['porta_' + dono] = () => VA.ui.falar([meu(dono) ? 'Seu quarto. Sua plaquinha, com seu nome gravado.' : dono === 'youssef' ? 'Quarto do Youssef. "Bata antes. Duas vezes."' : `Quarto de ${VA.CLASSES[dono].heroi}.`]);
      // armário: o seu abre a personalização
      if (dono !== 'youssef') f['q_armario_' + dono] = () => (meu(dono) ? VA.visual.abrir() : VA.ui.falar([`O armário ${dono === 'paladina' ? 'da' : 'do'} ${nome(dono)}. Melhor não mexer nas roupas dos outros.`]));
      // baú: o seu abre direto; o dos outros só forçando o cadeado (minigame)
      f['q_bau_' + dono] = async () => {
        const est = VA.estado;
        if (meu(dono) || (est.bausForcados || {})[dono]) return VA.bau.abrir(dono);
        const youssef = dono === 'youssef';
        const espera = VA.bau.espera(dono);
        if (espera > 0) {
          const min = Math.floor(espera / 60000), seg = Math.ceil((espera % 60000) / 1000);
          return VA.ui.falar([`Seu grampo ainda está torto da última tentativa. Desentortar leva tempo.`,
            `Tente de novo em ${min ? min + ' min ' : ''}${seg} s.`]);
        }
        const v = await VA.ui.falar([{ t: youssef ? 'O baú do Youssef. Três cadeados, um em cima do outro.' : `O baú de ${nome(dono)}. Está trancado com um cadeado.`,
          op: [{ t: 'Tentar forçar o cadeado', v: 1 }, { t: 'Deixar quieto', v: 0 }] }]);
        if (v !== 1) return;
        const ok = await VA.bau.forcar(dono);
        if (!ok) return VA.ui.falar(VA.bau.espera(dono) > 0
          ? ['O grampo escorrega e entorta de vez. Vai levar uns minutos até dar pra tentar de novo.']
          : ['Você guarda o grampo antes que alguém apareça.']);
        est.bausForcados = est.bausForcados || {};
        est.bausForcados[dono] = true;
        await VA.ui.falar([youssef ? 'Clique. Clique. Clique. Os três cadeados se abrem.' : 'Clique. O cadeado se abre.',
          youssef ? 'Se o Youssef descobrir, a sua próxima cerveja vai ter gosto de vinagre.' : `Se ${nome(dono)} descobrir, você vai ouvir sobre isso por uma semana.`]);
        return VA.bau.abrir(dono);
      };
    }
    return f;
  }

  // o que se vê pela janela, conforme a hora
  function vistaJanela(lugar) {
    const h = VA.estado.min / 60;
    if (h >= 5 && h < 7) return `O sol nasce devagar atrás dos morros. Lá embaixo, ${lugar} começa a acordar.`;
    if (h >= 7 && h < 12) return `O sol gostoso da manhã entra pela janela. Lá fora, ${lugar} já está cheia de gente.`;
    if (h >= 12 && h < 17) return `O sol da tarde esquenta o parapeito. Dá pra ouvir o movimento d${lugar === 'Tryburg' ? 'e' : 'a'} ${lugar}.`;
    if (h >= 17 && h < 19.5) return 'O céu está laranja e roxo. Os lampiões da rua começam a ser acesos.';
    return `Lá fora, ${lugar === 'Tryburg' ? 'Tryburg dorme' : 'a praça está vazia'}. A lua se reflete no rio.`;
  }

  // ---------- Campo de Treinamento ----------
  // Criaturas que o livro de invocação pode chamar: só as que você já enfrentou na história.
  const INVOCAVEIS = [
    { id: 'sombra', nome: 'Sombra da Névoa', libera: (f) => f.sombras, criar: (cena, x, y) => VA.combate.criarSombra(cena, x, y, { pv: 14, alerta: 520, vel: 26, xp: 4 }) },
    // lobos: liberados depois do ataque da matilha na estrada (Capítulo 2); o Alfa, depois de vencê-lo na Toca
    { id: 'lobo', nome: 'Lobo da Névoa', art: 'o ', libera: (f) => f.cap2 || f.c2 >= 5, onde: 'Prólogo: Capítulo 2',
      criar: (cena, x, y) => VA.combate.criarLobo(cena, x, y, { pv: 16, alerta: 520, xp: 6 }) },
    { id: 'alfa', nome: 'Lobo-Alfa', art: 'o ', unico: true, libera: (f) => f.cap2 || f.c2 >= 9, onde: 'Prólogo: Capítulo 2',
      criar: (cena, x, y) => VA.combate.criarLobo(cena, x, y, {
        alfa: true, chefe: true, escala: 1.25, pv: 120, ca: 13, dano: '1d8+1', bonus: 4, xp: 30, vel: 60, alerta: 520,
        tPrep: 720, tBote: 420, velBote: 290, nome: 'Lobo-Alfa (invocação)',
        // uiva e chama um lobo de fumaça, no máximo dois de cada vez
        aoUivar: (c) => {
          if (c.alvos.filter((b) => b.inimigo && !b.quebrado && !b.chefe).length >= 2) return;
          const l = VA.combate.criarLobo(c, CIRCULO.x + (Math.random() < 0.5 ? -50 : 50), CIRCULO.y + 20, { pv: 12, alerta: 520, xp: 3 });
          l.invocado = true;
        },
      }) },
    { id: 'guardiao', nome: 'Guardião de Pedra', art: 'o ', unico: true, libera: (f) => f.c3 >= 7 || f.cap3, onde: 'Prólogo: Capítulo 3', criar: (cena, x, y) => VA.lutas34.guardiao(cena, x, y + 12, { nome: 'Guardião (invocação)', pv: 150, xp: 30, semAjuda: true }) },
    { id: 'carrasco', nome: 'Carrasco', art: 'o ', unico: true, libera: (f) => f.c4 >= 5 || f.cap4, onde: 'Prólogo: Capítulo 4', criar: (cena, x, y) => VA.lutas34.carrasco(cena, x, y, { nome: 'Carrasco (invocação)', pv: 160, xp: 35 }) },
  ];
  const CIRCULO = { x: 344, y: 150 };
  const INSTRUTOR = 'Mestre Hálvar';
  const TUTORIAL = [
    'Bem-vindo ao Campo de Treinamento, {nome}. Aqui ninguém morre. No máximo, sai com dor nas costas.',
    'Escolha uma arma na barra {itens}. {ataque}.',
    'Cada golpe joga um dado de 20 lados. Número alto acerta, número baixo erra. Tirou 20? Golpe crítico, dói em dobro. Tirou 1? ...Acontece.',
    'Bater, correr e pular cansam. Olha a barra amarela, em cima dos seus itens. Acabou? Respira um pouco que ela volta.',
    'Agora a defesa: aperte {agachar} para se abaixar. Assim, os inimigos erram bem mais. Quando errarem, vai aparecer "Esquivou".',
    'Só que ninguém ataca abaixado. Abaixe, espere o golpe passar, levante com {agachar} e bata. É assim que se vence uma luta.',
    'Poções e comida também ficam na barra. Quando a vida estiver baixa, escolha uma e {usar}.',
    'À esquerda ficam os espantalhos, pra treinar à vontade. À direita, o livro mágico: ele chama cópias das criaturas que vocês já enfrentaram.',
    'E se apanhar demais, fica um pouco perto do cristal verde, lá no fundo. Ele cura.',
  ];
  const vivos = (cena) => cena.alvos.filter((a) => a.inimigo && !a.quebrado);
  function dissipar(cena) {
    cena.invocacaoPendente = null;
    if (cena.brilhoInvocacao) { cena.brilhoInvocacao.destroy(); cena.brilhoInvocacao = null; }
    if (vivos(cena).length) VA.sfx('dissipar');
    vivos(cena).forEach((a) => {
      a.quebrado = true;
      a.palha.explode(20, a.x, a.cy);
      a.barra.setVisible(false);
      if (a.mira) a.mira.destroy(); // linha de aviso do bote do Alfa
      cena.tweens.add({ targets: a.img, alpha: 0, duration: 300, onComplete: () => a.img.destroy() });
    });
  }
  async function invocar(cena, inim, qtd) {
    VA.sfx('invocar');
    // magia: faíscas saem do livro e vão até o círculo, que brilha e solta as criaturas
    const raio = cena.add.particles(300, 228, 'particula', {
      speed: { min: 30, max: 80 }, lifespan: 600, scale: { start: 1.2, end: 0 }, alpha: { start: 1, end: 0 },
      tint: [0x8a50c0, 0xc8a0ff, 0xffffff], frequency: 15, blendMode: 'ADD',
    }).setDepth(950000);
    cena.tweens.add({ targets: raio, x: CIRCULO.x, y: CIRCULO.y, duration: 650, ease: 'Sine.easeInOut' });
    await VA.esperar(700);
    raio.stop();
    cena.time.delayedCall(700, () => raio.destroy());
    const flash = cena.add.particles(CIRCULO.x, CIRCULO.y, 'particula', {
      speed: { min: 40, max: 130 }, lifespan: { min: 400, max: 900 }, scale: { start: 1.6, end: 0 }, alpha: { start: 1, end: 0 },
      tint: [0x4a2470, 0x8a50c0, 0xc8a0ff], emitting: false, blendMode: 'ADD',
    }).setDepth(950000);
    flash.explode(60);
    VA.sfx('surgir');
    cena.cameras.main.flash(220, 90, 40, 140);
    cena.time.delayedCall(1000, () => flash.destroy());
    for (let i = 0; i < qtd; i++) {
      const ang = (i / qtd) * Math.PI * 2;
      const s = inim.criar(cena, Math.round(CIRCULO.x + Math.cos(ang) * (qtd > 1 ? 18 : 0)), Math.round(CIRCULO.y + Math.sin(ang) * (qtd > 1 ? 10 : 0)));
      s.proximoGolpe = cena.time.now + 1200;
      s.invocado = true;
    }
    VA.combate.log(`Invocação: ${qtd}× ${inim.nome}.`);
  }
  function prepararInvocacao(cena, inim, qtd) {
    if (cena.brilhoInvocacao) cena.brilhoInvocacao.destroy();
    cena.invocacaoPendente = { inim, qtd };
    // o círculo fica soltando faíscas roxas enquanto espera o herói entrar
    cena.brilhoInvocacao = cena.add.particles(CIRCULO.x, CIRCULO.y + 8, 'particula', {
      speedY: { min: -30, max: -12 }, speedX: { min: -6, max: 6 }, lifespan: 900, scale: { start: 1, end: 0 },
      alpha: { start: 0.8, end: 0 }, tint: [0x8a50c0, 0xc8a0ff], frequency: 60, blendMode: 'ADD',
      emitZone: { type: 'random', source: new Phaser.Geom.Ellipse(0, 0, 60, 30) },
    }).setDepth(2);
  }
  H.campoInvocacao = function (cena) {
    const pend = cena.invocacaoPendente;
    if (!pend || cena.invocando) return;
    cena.invocacaoPendente = null;
    cena.invocando = true;
    if (cena.brilhoInvocacao) { cena.brilhoInvocacao.destroy(); cena.brilhoInvocacao = null; }
    invocar(cena, pend.inim, pend.qtd).then(() => { cena.invocando = false; });
  };
  H.cura = function (cena) {
    // círculo de cura: 2 PV a cada meio segundo, com faíscas verdes
    const est = VA.estado, p = cena.player;
    if (cena.time.now < (cena.proximaCura || 0)) return;
    cena.proximaCura = cena.time.now + 500;
    if (!cena.fxCura) {
      cena.fxCura = cena.add.particles(0, 0, 'particula', {
        speedY: { min: -40, max: -20 }, speedX: { min: -8, max: 8 }, lifespan: 700, scale: { start: 1, end: 0 },
        alpha: { start: 0.9, end: 0 }, tint: [0x5ad890, 0x9affc8, 0xffffff], emitting: false, blendMode: 'ADD',
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-7, -20, 14, 20) },
      }).setDepth(950000);
    }
    est.estamina = 100;
    if (est.pv >= est.pvMax) return;
    const ganho = Math.min(2, est.pvMax - est.pv);
    est.pv += ganho;
    cena.fxCura.explode(10, p.x, p.y);
    VA.sfx('cura');
    VA.combate.flutuar(cena, p.x, p.y - 26, '+' + ganho, '#7dff8a');
    VA.ui.atualizarHud(est, cena.def.nome);
  };
  H.desmaioTreino = async function (cena) {
    if (cena.desmaiando) return;
    cena.desmaiando = true;
    const est = VA.estado;
    est.pv = Math.ceil(est.pvMax / 2);
    cena.cameras.main.flash(300, 120, 0, 40);
    dissipar(cena);
    cena.parar(cena.player);
    VA.ui.atualizarHud(est, cena.def.nome);
    await H.interagir(cena, 'instrutor_resgate');
    cena.desmaiando = false;
    // no meio do treino obrigatório: o Hálvar prepara outra Sombra
    const f = fl();
    if (f.cap1 && !f.tutorialFeito && f.tutPasso === 2) prepararInvocacao(cena, INVOCAVEIS[0], 1);
  };

  H.falas = {
    // ---------- Taverna do Youssef ----------
    youssef: async (cena) => {
      const f = fl();
      if (f.capitulo2 && H.youssefCap2) return H.youssefCap2(cena);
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
      'Mas... um copinho não faz mal. Só não conta pros outros.',
    ], [
      'Que a luz nos guie. E que a cerveja do Youssef não nos derrube.',
      'Esse livro sobre névoas? Comprei de um velho na estrada. Ainda não entendi metade.',
      'Sabe o meu rubi? Vale mais que essa taverna inteira. Não conta pro Jack.',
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
      'Pedra boa essa da lareira. Quem fez, sabia fazer.',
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
    mapa_parede: () => { VA.ui.alternarMapa(true); },
    janela: () => VA.ui.falar([vistaJanela('Tryburg')]),
    q_janela: () => VA.ui.falar([vistaJanela('a praça')]),
    mesa_dados: () => VA.ui.falar([
      'Uma mesa de jogo, com fichas de personagem rabiscadas e um dado de vinte lados vermelho.',
      'Alguém deixou anotado num canto: "Ragnar — 3 críticos seguidos. ROUBOU."',
    ]),

    // ---------- Andar de cima: os quartos ----------
    ...quartos(),

    // ---------- Campo de Treinamento ----------
    instrutor: async () => {
      const ft = fl();
      if (ft.cap1 && !ft.tutorialFeito && ft.tutPasso) return VA.ui.falar([F('guarda', INSTRUTOR, ft.tutPasso === 1
        ? 'Conversa depois! Primeiro, acerte três golpes no espantalho da esquerda.'
        : 'A Sombra te espera no cercado da direita. Entra lá e mostra o que aprendeu.')]);
      const v = await VA.ui.falar([F('guarda', INSTRUTOR, 'Precisa de alguma coisa, {nome}?', [
        { t: 'Me explica o combate de novo', v: 'tut' },
        { t: 'Como funciona o livro mágico?', v: 'livro' },
        { t: 'Nada, só treinando', v: 0 },
      ])]);
      if (v === 'tut') return VA.ui.falar(TUTORIAL.map((t) => F('guarda', INSTRUTOR, t)));
      if (v === 'livro') return VA.ui.falar([
        F('guarda', INSTRUTOR, 'Aquele livro foi presente de uma maga que passou por aqui. Ele lembra de toda criatura que vocês enfrentaram.'),
        F('guarda', INSTRUTOR, 'Escolha uma página e o círculo acende. Quando você pisar dentro do cercado, a criatura aparece. É uma cópia de fumaça: bate igual, mas não é de verdade.'),
        F('guarda', INSTRUTOR, 'Ainda tem páginas em branco. Cada criatura nova que vocês enfrentarem aparece numa delas.'),
      ]);
      return VA.ui.falar([F('guarda', INSTRUTOR, 'Então vai lá. E segura a arma direito.')]);
    },
    instrutor_resgate: () => VA.ui.falar([
      'Antes de você cair, uma mão forte te puxa pela gola para fora do círculo.',
      F('guarda', INSTRUTOR, 'Chega por hoje! Eu mandei as criaturas embora. Vai pro cristal e descansa.'),
    ]),
    livro_invocar: async (cena) => {
      const f = fl();
      const ativos = vivos(cena).length;
      const op = [];
      INVOCAVEIS.forEach((inim) => {
        if (inim.libera(f)) { op.push({ t: `Invocar ${inim.nome}`, v: inim.id + ':1' }); if (!inim.unico) op.push({ t: `Invocar 3× ${inim.nome}`, v: inim.id + ':3' }); }
        else op.push({ t: `??? — página em branco (${inim.onde || 'continue a história'})`, v: 'bloq' });
      });
      if (ativos) op.push({ t: `Mandar as criaturas embora (${ativos})`, v: 'dissipar' });
      else if (cena.invocacaoPendente) op.push({ t: 'Desistir de chamar a criatura', v: 'dissipar' });
      op.push({ t: 'Fechar o livro', v: 0 });
      const v = await VA.ui.falar([{ t: 'O Livro das Criaturas. As páginas brilham com um roxo fraco.', op }]);
      if (!v) return;
      if (v === 'bloq') return VA.ui.falar(['A página está em branco. Ela só aparece depois que você enfrentar essa criatura na história.']);
      if (v === 'dissipar') { dissipar(cena); return VA.ui.falar(['Você fecha o livro com força. As criaturas se desfazem em fumaça.']); }
      const [id, q] = v.split(':');
      const inim = INVOCAVEIS.find((i) => i.id === id);
      if (ativos + +q > 6) return VA.ui.falar(['O círculo já está cheio demais. Derrote as criaturas ou mande elas embora antes.']);
      if (inim.unico && vivos(cena).some((a) => a.chefe)) return VA.ui.falar(['Já tem um chefe no círculo. Um de cada vez!']);
      // o livro só prepara a magia: as criaturas aparecem quando você pisar dentro da baia
      prepararInvocacao(cena, inim, +q);
      await VA.ui.falar([`O círculo de runas começa a brilhar. Entre no cercado para chamar ${+q > 1 ? q + '× ' : inim.art || 'a '}${inim.nome}.`]);
    },
    cristal_cura: () => VA.ui.falar(['Um cristal verde, morno ao toque. Fique dentro do círculo em volta dele para se curar.']),
    placa_espantalho: () => VA.ui.falar(['ESPANTALHOS', 'Bata à vontade. Eles se remendam sozinhos.', '"Quebrou? Remenda." — Youssef']),
    placa_invocar: () => VA.ui.falar(['O LIVRO MÁGICO', 'Use o livro para chamar criaturas que você já enfrentou.', 'Só entre no cercado com uma arma na mão e poções na barra.']),
    suporte_armas: () => VA.ui.falar(['Um suporte com armas de treino. As lâminas não cortam, de propósito.']),

    // ---------- Tryburg ----------
    aldeao: () => VA.ui.falar([F(null, 'Morador', sorteio([
      'A taverna do Youssef é a melhor de Tryburg. E a única que ainda tá de pé.',
      'Aquele pirata, o Jack Pardal, passou por aqui hoje? Vou contar minhas galinhas.',
      'O rei anda preocupado. Dizem que tem coisa estranha vindo do mar.',
      'Riverwood fica a leste, depois da ponte. Ouvi falar de lobos estranhos por lá.',
      'Nothingland? Nem pensar. Lá só tem neve, e uma lei pra cada coisa.',
    ]))]),
    guarda: () => VA.ui.falar([F('guarda', 'Guarda', fl().sombras
      ? 'Obrigado pela ajuda na ponte. O capitão nunca vai acreditar no meu relatório.'
      : 'Tryburg está em paz. Vamos manter assim, certo?')]),
    guarda_ponte: () => VA.ui.falar([F('guarda', 'Guarda', sorteio([
      'Eu não chego perto daquilo nem por um salário dobrado. Vai você.',
      'A névoa tá vindo da ponte. E ela... fala baixinho.',
      'Eu vi umas formas lá dentro. Formas com olhos.',
    ]))]),
    multidao: () => VA.ui.falar([F(null, 'Morador', sorteio(['É o Jack... é o Jack!', 'Ninguém consegue chegar perto!', 'Que sombra é essa?', 'Chamem o rei! Chamem alguém!']))]),
    dupla_praca: () => VA.ui.falar([F('giovanni', 'Giovanni', 'Isso não é fera pra contar vantagem, {nome}...')]),
    leo_praca: () => VA.ui.falar([F('leo', 'Léo', 'Eu... eu acho que vou vomitar.')]),
    maria_praca: () => VA.ui.falar([F('maria', '???', 'Não chegue perto daquela aura.')]),
    mastro: () => VA.ui.falar([fl().grito ? 'O mastro destruído do navio de Jack. Ainda cheira a graxa... e a algo pior.' : 'Uma aura negra impede qualquer um de chegar perto.']),
    placa: () => VA.ui.falar(['↑ Taverna do Youssef   ·   ← Estrada do Oeste   ·   Ponte para Riverwood →']),
    casa: () => VA.ui.falar(['A porta está trancada.']),
    espantalho: () => VA.ui.falar(['Um espantalho de treino. Alguém desenhou um alvo no peito dele.', 'Escolha uma arma na barra {itens}, e ataque com {atacar}.']),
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
      F('youssef', 'Youssef', 'Vão tomar um ar, vocês. Eu quero essas mesas inteiras amanhã.'),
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
    await VA.ui.falar(['O ar da noite está gelado. Gelado demais.']);
    const cam = cena.cameras.main;
    cam.stopFollow();
    cam.pan(PONTE.x - 30, PONTE.y, 1600, 'Sine.easeInOut');
    await VA.esperar(1700);
    await VA.ui.falar([
      'Do rio, sobe uma névoa roxa. O vento sopra para um lado. Ela anda para o outro.',
      F('guarda', 'Guarda', 'Ei! Vocês aí da taverna! Tem alguma coisa saindo do rio!'),
      'Por um instante, a névoa parece falar. Uma palavra só, numa língua que você não conhece.',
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
    await VA.ui.falar(['A névoa se mexe... e ganha forma.', 'Quatro sombras de fumaça, com olhos roxos, vêm na sua direção!']);
    const p = cena.player;
    [[46, -30], [60, 8], [40, 40], [80, -6]].forEach(([dx, dy], i) => {
      const s = VA.combate.criarSombra(cena, Math.min(PONTE.x + 30, p.x + dx), p.y + dy, { pv: 12 + i * 2, vel: 22 + i * 3 });
      s.proximoGolpe = cena.time.now + 1200;
    });
    VA.combate.log(VA.controles.texto('Ataque com {atacar}. Itens de cura: na barra.'));
    cena.travado = false;
  };

  // ---------- treino de combate obrigatório (depois do Capítulo 1) ----------
  const emTutorial = () => { const f = fl(); return f.cap1 && !f.tutorialFeito; };
  async function tutorialPratico(cena) {
    const f = fl();
    cena.travado = true;
    await VA.esperar(500);
    if (!f.tutPasso) {
      const abertura = f.tutorialTreino
        ? [F('guarda', INSTRUTOR, 'Voltou, {nome}! O Youssef me contou da ponte. Antes de ir pra Riverwood, quero ver você lutar de perto.')]
        : [F('guarda', INSTRUTOR, 'Olha só, {nome}! Seis anos morando aqui do lado e nunca veio treinar. Eu sou o Hálvar, cuido deste campo.'),
          F('guarda', INSTRUTOR, 'O Youssef me mandou recado: vocês vão pra Riverwood. Ninguém sai daqui sem treinar.'),
          ...TUTORIAL.map((t) => F('guarda', INSTRUTOR, t))];
      await VA.ui.falar([...abertura, F('guarda', INSTRUTOR, 'Primeiro: acerte três golpes no espantalho da esquerda. Vai!')]);
      f.tutorialTreino = true;
      f.tutPasso = 1;
      f.tutAcertos = 0;
    } else {
      await VA.ui.falar([F('guarda', INSTRUTOR, f.tutPasso === 1
        ? 'De volta ao treino! Três golpes no espantalho da esquerda.'
        : 'De volta! A Sombra te espera no cercado da direita.')]);
    }
    if (f.tutPasso === 2) prepararInvocacao(cena, INVOCAVEIS[0], 1);
    cena.travado = false;
    VA.ui.objetivo(objetivoAtual());
    VA.salvar();
  }
  // acertou um golpe (chamado pelo combate)
  H.acertou = async function (cena, a) {
    const f = fl();
    if (cena.mapaId !== 'treino' || a.inimigo || !emTutorial() || f.tutPasso !== 1) return;
    f.tutAcertos = (f.tutAcertos || 0) + 1;
    VA.combate.flutuar(cena, a.x, a.cy - 26, `Treino ${Math.min(3, f.tutAcertos)}/3`, '#e8c860');
    if (f.tutAcertos < 3) return;
    f.tutPasso = 2;
    VA.salvar();
    await VA.esperar(500);
    await VA.ui.falar([
      F('guarda', INSTRUTOR, 'Isso! Espantalho não revida, mas a névoa sim.'),
      F('guarda', INSTRUTOR, 'Preparei uma cópia da Sombra da Névoa no cercado da direita. Entra quando quiser. Se apanhar demais, o cristal verde cura.'),
    ]);
    prepararInvocacao(cena, INVOCAVEIS[0], 1);
    VA.ui.objetivo(objetivoAtual());
  };
  async function fimTutorial(cena) {
    const f = fl();
    if (f.tutPasso !== 2 || vivos(cena).length || cena.invocacaoPendente || cena.invocando) return;
    f.tutorialFeito = true;
    delete f.tutPasso; delete f.tutAcertos;
    VA.salvar();
    await VA.esperar(900);
    await VA.ui.falar([
      F('guarda', INSTRUTOR, 'Muito bem, {nome}! Golpe firme, pé no chão. Agora sim, pode ir pra estrada.'),
      F('guarda', INSTRUTOR, 'O campo fica aberto. Volta quando quiser treinar: o livro chama as criaturas que vocês já enfrentaram.'),
    ]);
    VA.ui.objetivo(objetivoAtual());
    VA.salvar();
  }

  H.inimigoDerrotado = function (cena, a) {
    if (H.inimigoDerrotadoCap2 && H.inimigoDerrotadoCap2(cena, a)) return;
    if (cena.mapaId === 'treino') { if (emTutorial()) fimTutorial(cena); return; }
    if (!cena.lutando) return;
    if (cena.alvos.some((a) => a.inimigo && !a.quebrado)) return;
    cena.lutando = false;
    H.fimLuta(cena);
  };

  const REACAO = {
    barbaro: 'Era isso? Eu nem aqueci o machado ainda!',
    pirata: 'Névoa que anda contra o vento... Isso não é coisa de rio. Isso é coisa do mar.',
    paladina: 'Meu bracelete... tá brilhando. Isso não era coisa viva, {nome}.',
    templario: 'Essa névoa... é igual à do meu livro. As névoas que falam.',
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
      F('youssef', 'Youssef', 'Quando eu era moço, um grupo de gente ruim jurava que tem uma coisa enorme dormindo debaixo do mundo.'),
      F('youssef', 'Youssef', 'Eles chamavam essa coisa de Vanae. Igual ao nome do continente.'),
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
      mar: [F('youssef', 'Youssef', 'Ninguém sabe. Uns dizem que é uma pérola. Outros, que bate dentro de um marinheiro que o mar não quis levar.'),
        VA.estado.classe === 'pirata' ? 'Por algum motivo, todo mundo olha para você.' : 'Por algum motivo, todo mundo olha para o Jack.'],
      lenda: [F('youssef', 'Youssef', 'Também achava. Até hoje à noite. Lenda não deixa medalhão no chão.')],
    }[v];
    await VA.ui.falar(resp);
    await VA.ui.falar([
      F('youssef', 'Youssef', 'Tem uma mulher em Riverwood, a Laysa. Estudou essas coisas mais do que ninguém. Se a Mão Negra voltou, ela vai saber.'),
      F('youssef', 'Youssef', 'Descansem. Ao amanhecer, vocês partem. E {nome}... se a névoa falar com você, não responda.'),
    ]);
    await VA.ui.falar([
      F('youssef', 'Youssef', 'Ah, e leva isto. Era de uma amiga que viajava comigo. Chama Pedra da Volta.'),
      'É uma pedra roxa e morna. Ela brilha na sua mão, como se reconhecesse você.',
      F('youssef', 'Youssef', 'Olha o mapa, pensa num lugar que você já conhece e ergue a pedra. Mas tem que estar com ela. Se deixar no baú, vai a pé.'),
    ]);
    f.cap1 = true;
    VA.pedraVolta.garantir();
    f.avisoTreino = true; // ao voltar do escuro, o Youssef manda treinar
    VA.salvar();
    // a tela escurece devagar, o cartão aparece no escuro e o salão volta ao normal:
    // cada um na sua mesa de sempre
    const cena = VA.cena;
    cena.emCena = true;
    cena.travado = true;
    cena.parar(cena.player);
    const cam = cena.cameras.main;
    await new Promise((r) => { cam.once('camerafadeoutcomplete', r); cam.fade(1200, 0, 0, 0, true); });
    await VA.esperar(400);
    await VA.ui.cartao('Fim do Capítulo 1', 'A seguir: Os Lobos de Riverwood');
    cena.reiniciarNoLugar();
  };

  // PV chegou a zero: acorda na taverna
  H.desmaio = async function (cena) {
    if (cena.mapaId === 'treino') return H.desmaioTreino(cena);
    if (H.desmaioCap2 && H.desmaioCap2(cena)) return;
    if (cena.desmaiando) return;
    cena.desmaiando = true;
    cena.lutando = false;
    cena.travado = true;
    const est = VA.estado;
    est.pv = Math.ceil(est.pvMax / 2);
    est.flags.desmaiou = true;
    cena.cameras.main.flash(300, 120, 0, 40);
    await VA.esperar(500);
    cena.irPara('quartos', 'quarto_' + est.classe);
  };

  H.aoEntrar = async function (cena) {
    const f = fl();
    VA.ui.objetivo(objetivoAtual());
    if (f.capitulo2 && H.aoEntrarCap2 && await H.aoEntrarCap2(cena)) return;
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
    if ((cena.mapaId === 'quartos' || cena.mapaId === 'guilda') && f.desmaiou) {
      delete f.desmaiou;
      cena.travado = true;
      await VA.esperar(500);
      VA.inv.dar('pocao_cura');
      await VA.ui.falar([
        'Você acorda na sua cama, com um pano molhado na testa.',
        'Na mesinha, um bilhete com a letra torta do Youssef:',
        F('youssef', 'Youssef', '"Te acharam no chão, perto da ponte. Essa névoa não é brincadeira, {nome}."'),
        F('youssef', 'Youssef', '"Deixei uma poção. Por conta da casa. Só dessa vez."'),
      ]);
      cena.travado = false;
      VA.ui.atualizarHud(VA.estado, cena.def.nome);
      VA.salvar();
      return;
    }
    // fim do Capítulo 1: o salão volta do escuro e o Youssef manda treinar antes da viagem
    if (cena.mapaId === 'guilda' && f.avisoTreino) {
      delete f.avisoTreino;
      cena.travado = true;
      await VA.esperar(1200);
      await VA.ui.falar([
        'O salão volta ao normal: canecas, risadas baixas e cada um na sua mesa de sempre.',
        F('youssef', 'Youssef', 'Antes de partir pra Riverwood, passa no Campo de Treinamento, aqui do lado da taverna.'),
        F('youssef', 'Youssef', 'O Hálvar é meu amigo. Ele não deixa ninguém sair da cidade sem saber segurar uma arma.'),
      ]);
      cena.travado = false;
      VA.ui.objetivo(objetivoAtual());
      VA.salvar();
      return;
    }
    // depois do Capítulo 1: treino de combate obrigatório, com passos
    if (cena.mapaId === 'treino' && f.cap1 && !f.tutorialFeito) { await tutorialPratico(cena); return; }
    // primeira vez no Campo de Treinamento: o instrutor dá o tutorial de combate
    if (cena.mapaId === 'treino' && !f.tutorialTreino) {
      f.tutorialTreino = true;
      cena.travado = true;
      await VA.esperar(500);
      await VA.ui.falar([F('guarda', INSTRUTOR, 'Olha só, {nome}! Seis anos morando aqui do lado e nunca veio treinar. Eu sou o Hálvar, cuido deste campo.'), ...TUTORIAL.map((t) => F('guarda', INSTRUTOR, t))]);
      cena.travado = false;
      VA.salvar();
      return;
    }
    // começo do jogo: acorda no próprio quarto, no andar de cima da taverna
    if (cena.mapaId === 'quartos' && !f.intro) {
      f.intro = true;
      cena.travado = true;
      await VA.esperar(600);
      await VA.ui.falar([
        'Tryburg. O andar de cima da taverna do velho Youssef.',
        'Faz anos que este quarto é seu. O grupo inteiro mora aqui: um quarto pra cada um, e o do Youssef no meio.',
        'Lá embaixo, dá pra ouvir risadas e canecas batendo. Todos já estão lá, {nome}.',
      ]);
      cena.travado = false;
      VA.salvar();
      return;
    }
    if (cena.mapaId === 'guilda' && !f.desceu) {
      f.desceu = true;
      if (f.intro) return VA.salvar(); // save antigo: já viu a abertura
      f.intro = true;
      cena.travado = true;
      await VA.esperar(600);
      await VA.ui.falar(['Mesas tortas, cerveja quente e o fogo que nunca apaga. É aqui que o grupo sempre se encontra.']);
      cena.travado = false;
      VA.salvar();
    }
  };

  // ferramentas para o capítulo 2 (capitulo2.js)
  H.F = F;
  H.companheiros = companheiros;
  H.objetivoAtual = objetivoAtual;
  H.INSTRUTOR = INSTRUTOR;

  H.evento = function (cena, id) {
    if (H.eventoCap2 && H.eventoCap2(cena, id)) return;
    if (id === 'cura') return H.cura(cena);
    if (id === 'campo_invocacao') return H.campoInvocacao(cena);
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
    VA.sfx('tremor', { vol: 0.6 });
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
      VA.sfx('cinzas');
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
