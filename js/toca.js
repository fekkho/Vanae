// VANAE — Prólogo: Capítulo 2, Parte 4: a Toca do Alfa e o final do capítulo.
// flags.c2: 7 = a caminho · 8 = luta com o Alfa · 9 = Alfa liberto (apagar a vela) · 10 = vela apagada (voltar)
//           11 = capítulo terminado (cap2)
// outras: c2toca (o grupo entrou junto), c2emboscada (câmara lateral)
(function () {
  const VA = window.VA;
  const H = VA.historia;
  const F = H.F;
  const fl = () => VA.estado.flags;
  const curto = (c) => VA.CLASSES[c].curto;
  const sorteio = (l) => l[(Math.random() * l.length) | 0];
  const tem = (c) => H.companheiros().includes(c);
  const sou = (c) => VA.estado.classe === c;
  const travar = (cena, sim) => { cena.emCena = sim; cena.travado = sim; if (sim) cena.parar(cena.player); };
  const objetivo = () => VA.ui.objetivo(H.objetivoAtual());
  const heroi = (c, t, nar) => (tem(c) ? F(c, curto(c), t) : nar || null);
  const DAMA = (t) => ({ n: 'A Dama', t });
  // lobos da emboscada, deitados parecendo montes de ossos (mapas.js usa as mesmas posições)
  const EMBOSCADA = [[130, 384], [156, 440], [146, 414]];
  VA.EMBOSCADA_TOCA = EMBOSCADA;
  const ENC = (t) => F('encapuzado', '???', t);

  // ---------- objetivos ----------
  const antes = H.objetivoCap2;
  H.objetivoCap2 = function () {
    const f = fl();
    if (f.c2 === 7 && VA.cena && VA.cena.mapaId === 'toca') return 'Atravesse a caverna até o fundo da Toca';
    if (f.c2 === 8) return 'Derrote o Lobo-Alfa';
    if (f.c2 === 9) return 'Apague a vela negra no altar da Toca';
    if (f.c2 === 10) return 'Volte para Riverwood e conte tudo para a Laysa';
    if (f.c2 >= 11) return 'Fale com a Laysa em Riverwood para seguir viagem';
    return antes();
  };

  // ---------- barra de vida do chefe e ajuda do grupo ----------
  const antesAtualizar = H.atualizar;
  H.atualizar = function (cena, dt, livre) {
    if (antesAtualizar) antesAtualizar(cena, dt, livre);
    if (cena.mapaId !== 'toca' && cena.mapaId !== 'treino') return; // no treino, o Alfa invocado também mostra a barra
    const ch =cena.alvos.find((a) => a.chefe && !a.quebrado);
    VA.ui.chefe(ch || null);
  };
  // o Alfa caiu: a barra some (o resto da matilha foge correndo: estrada.js cuida disso)
  const antesDerrotado = H.inimigoDerrotadoCap2;
  H.inimigoDerrotadoCap2 = function (cena, a) {
    if (cena.mapaId === 'toca' && a && a.chefe) VA.ui.chefe(null);
    return antesDerrotado(cena, a);
  };

  // ---------- entrar ----------
  const antesEntrar = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    const f = fl();
    if (cena.mapaId === 'toca') {
      cena.lutaCap2 = null;
      EMBOSCADA.forEach((_, i) => { const img = cena.objs['emb' + i]; if (img) img.setTint(0x8a8494).setScale(1, 0.7).setAlpha(0.92); });
      cena.tocaRodando = false;
      VA.ui.chefe(null);
      objetivo();
      // carregou o jogo no meio da luta: recomeça do encontro
      if (f.c2 === 8) { f.c2 = 7; VA.salvar(); }
      if (!f.c2tocaIntro) {
        f.c2tocaIntro = true;
        travar(cena, true);
        await VA.esperar(700);
        await VA.ui.falar([
          'A Toca do Alfa. Um ar gelado sai da caverna, e a névoa roxa corre pelo chão como água.',
          'O grupo acende tochas e se espalha pelo túnel. O Troy vai na frente, com o pelo todo arrepiado.',
          'Lá do fundo, um rosnado. Grosso demais para ser de lobo comum.',
        ]);
        travar(cena, false);
        objetivo();
        VA.salvar();
      }
      return true;
    }
    if (cena.mapaId === 'riverwood' && f.c2 === 10) { VA.ui.chefe(null); await finalCapitulo(cena); return true; }
    if (cena.mapaId !== 'toca') VA.ui.chefe(null);
    return antesEntrar(cena);
  };

  // ---------- eventos ----------
  const antesEvento = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    if (id === 'emboscada') { emboscada(cena); return true; }
    if (id === 'arena') { arena(cena); return true; }
    if (id === 'trilha_norte' && fl().c2 >= 7) { trilhaNorte(cena); return true; }
    return antesEvento(cena, id);
  };

  async function trilhaNorte(cena) {
    const f = fl();
    if (cena.emCena) return;
    travar(cena, true);
    if (f.c2 >= 11) {
      await VA.ui.falar(['A trilha da Toca. Lá em cima, a névoa sumiu. Agora é só uma caverna vazia.']);
      await cena.andarAte(cena.player, cena.player.x, cena.player.y + 40, 90);
      travar(cena, false);
      return;
    }
    const v = await VA.ui.falar([
      'A trilha sobe para o norte. Lá em cima, entre as copas, uma névoa roxa escorre da montanha como água.',
      { t: 'Seguir para a Toca do Alfa?', op: [{ t: 'Seguir agora', v: 'sim' }, { t: 'Ainda não', v: 'nao' }] },
    ]);
    if (v === 'sim') {
      f.c2toca = true;
      VA.salvar();
      cena.emCena = false;
      cena.irPara('toca', 'entrada');
      return;
    }
    await cena.andarAte(cena.player, cena.player.x, cena.player.y + 40, 90);
    travar(cena, false);
  }

  async function emboscada(cena) {
    const f = fl();
    if (f.c2emboscada || cena.emCena || cena.tocaRodando) return;
    cena.tocaRodando = true;
    travar(cena, true);
    const cam = cena.cameras.main;
    cam.stopFollow();
    cam.pan(160, 410, 700, 'Sine.easeInOut');
    await VA.esperar(750);
    await VA.ui.falar(['Uma câmara lateral, cheia de ossos roídos. No canto, a mochila rasgada de algum caçador.']);
    // os montes de "ossos" levantam: eram lobos deitados no escuro
    EMBOSCADA.forEach(([x, y], i) => {
      const img = cena.objs['emb' + i];
      if (img) cena.tweens.add({ targets: img, scaleY: 1, alpha: 0, duration: 380, delay: i * 120, onComplete: () => img.destroy() });
    });
    await VA.esperar(300);
    cam.shake(200, 0.0015);
    VA.sfx('rosnado');
    await VA.ui.falar(['Os ossos se mexem. Mas não são ossos: são três lobos, que se levantam no escuro.']);
    cam.startFollow(cena.player, true, 0.15, 0.15);
    cam.setFollowOffset(0, 12);
    travar(cena, false);
    await H.lutaLobos(cena, EMBOSCADA.map(([x, y]) => ({ x, y, opc: { pv: 20 } })));
    travar(cena, true);
    await VA.ui.falar(['Na mochila do caçador: uma bolsinha de moedas e uma poção inteira. Ele não vai precisar mais.']);
    if (cena.objs.mochila) cena.tweens.add({ targets: cena.objs.mochila, alpha: 0, duration: 400, onComplete: () => cena.objs.mochila.destroy() });
    VA.estado.ouro += 60;
    VA.inv.receber('pocao_cura');
    VA.ui.atualizarHud(VA.estado, cena.def.nome);
    VA.ui.aviso('Encontrou: 60 de ouro e uma Poção de Cura');
    f.c2emboscada = true;
    cena.tocaRodando = false;
    VA.salvar();
    travar(cena, false);
  }

  // ---------- o Alfa ----------
  async function arena(cena) {
    const f = fl();
    if (f.c2 !== 7 || cena.emCena || cena.tocaRodando) return;
    cena.tocaRodando = true;
    travar(cena, true);
    const cam = cena.cameras.main;
    cam.stopFollow();
    cam.pan(320, 110, 1200, 'Sine.easeInOut');
    await VA.esperar(1300);
    // o Alfa deitado ao lado do altar
    const alfa = cena.add.image(300, 92, 'lobo_alfa_0').setOrigin(0.5, 1).setDepth(92).setScale(1.25).setTint(0xd8b0ff);
    const resp = await VA.ui.falar([
      'O fundo da Toca é um salão redondo. Cristais roxos brilham nas paredes, e no meio, num altar de pedra, queima uma vela negra.',
      'Do lado da vela, deitado, um lobo do tamanho de um cavalo. Os olhos abrem devagar. Roxos.',
      'Quando ele fala, a boca não mexe. A voz é de mulher, e vem de todo lugar ao mesmo tempo.',
      DAMA('Ah. O meu medalhão voltou pra casa. E trouxe o jantar.'),
      DAMA('A Laysa mandou vocês, não foi? A aluna da Isadora. Tão teimosa quanto ela.'),
      heroi('barbaro', 'Lobo que fala. Melhor ainda. Assim ele pede desculpa antes de apanhar.', null),
      DAMA('Me entreguem o medalhão, e eu deixo vocês voltarem pra taverna do velho Youssef. Ele já perdeu a Isadora. Não precisa perder vocês.'),
      { t: 'O que você responde?', op: [{ t: '"Vem buscar."', v: 'luta' }, { t: '"O que você fez com a Isadora?"', v: 'isadora' }] },
    ].filter(Boolean));
    await VA.ui.falar(resp === 'isadora'
      ? [DAMA('A Isadora? A névoa levou, e o que a névoa leva, não volta. Vocês vão ver.'), DAMA('Chega de conversa.')]
      : [DAMA('Com prazer.')]);
    cam.shake(500, 0.002);
    alfa.destroy();
    cam.startFollow(cena.player, true, 0.15, 0.15);
    cam.setFollowOffset(0, 12);
    f.c2 = 8;
    VA.ui.objetivo(H.objetivoAtual());
    travar(cena, false);
    const bordas = [[180, 130], [460, 130], [200, 260], [440, 260], [320, 40]];
    await H.lutaLobos(cena, [{
      x: 300, y: 92,
      opc: {
        alfa: true, chefe: true, escala: 1.25, pv: 190, dano: 6.5, xp: 90, vel: 62, alerta: 900,
        tPrep: 720, tBote: 420, velBote: 300, nome: 'Lobo-Alfa (a Dama)',
        aoUivar: (c) => {
          const vivos = c.alvos.filter((b) => b.inimigo && !b.quebrado && !b.chefe).length;
          if (vivos >= 3) return;
          const s = bordas.sort(() => Math.random() - 0.5).slice(0, 2);
          s.forEach(([x, y]) => VA.combate.criarLobo(c, x, y, { pv: 14, alerta: 900 }));
        },
      },
    }]);
    await revelacao(cena);
  }

  async function revelacao(cena) {
    const f = fl();
    travar(cena, true);
    VA.ui.chefe(null);
    // a névoa sai do Alfa e toma a forma de uma mulher
    const corpo = cena.alvos.find((a) => a.chefe);
    const x = corpo ? corpo.x : 320, y = corpo ? corpo.y : 120;
    // a câmera vai até o corpo do Alfa, para a Dama aparecer no meio da tela
    const cam = cena.cameras.main;
    cam.stopFollow();
    cam.pan(x, y - 20, 700, 'Sine.easeInOut');
    const nevoa = cena.add.particles(x, y - 10, 'particula', {
      speedY: { min: -50, max: -20 }, speedX: { min: -14, max: 14 }, lifespan: { min: 900, max: 1500 },
      scale: { start: 2, end: 0 }, alpha: { start: 0.8, end: 0 }, tint: [0x4a2470, 0x8a50c0, 0xc8a0ff], frequency: 25,
    }).setDepth(y + 40);
    // a Dama: mulher de névoa com a coroa de galhos secos
    const forma = cena.add.image(x, y - 10, 'dama_espirito').setOrigin(0.5, 1).setScale(1.2).setAlpha(0).setDepth(y + 41);
    VA.sfx('surgir');
    cena.tweens.add({ targets: forma, alpha: 0.9, y: y - 22, duration: 1400 });
    cena.tweens.add({ targets: forma, scaleX: 1.26, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    await VA.esperar(1500);
    const rubi = sou('templario') ? 'O rubi no seu bolso queima, de repente.' : tem('templario') ? 'O Thomas solta um grito baixo e leva a mão ao bolso: o rubi está queimando.' : null;
    await VA.ui.falar([
      'O Alfa cai. Do corpo dele sobe uma névoa grossa, que se enrola no ar e toma a forma de uma mulher alta, com uma coroa de galhos secos.',
      DAMA('Vocês quebraram o meu brinquedo.'),
      rubi,
      DAMA('...Oh. Agora eu entendo. Vocês não trouxeram só o medalhão. Trouxeram a joia também.'),
      DAMA('Guardem bem os dois pra mim. Eu volto pra buscar. Eu sempre volto.'),
      'A forma de névoa se desfaz e entra inteira na vela negra. A chama cresce, roxa, até o teto... e se apaga quase toda, ficando só uma brasa.',
    ].filter(Boolean));
    nevoa.stop();
    cena.tweens.add({ targets: forma, alpha: 0, scaleY: 0.3, duration: 700, onComplete: () => forma.destroy() });
    cena.time.delayedCall(1600, () => nevoa.destroy());
    // o Alfa, livre, levanta e vai embora
    const lobo = cena.add.image(x, y, 'lobo_alfa_0').setOrigin(0.5, 1).setDepth(y).setScale(1.25).setTint(0xb8b8c8);
    await VA.esperar(900);
    await VA.ui.falar([
      'O Alfa se levanta, devagar. Os olhos agora são amarelos, de lobo comum. Ele olha para você por um longo momento.',
      'Depois abaixa a cabeça, como quem agradece, e sai pela fresta da parede, para a mata lá fora.',
    ]);
    cena.tweens.add({ targets: lobo, x: x + 140, alpha: 0, duration: 1600, onComplete: () => lobo.destroy() });
    cam.startFollow(cena.player, true, 0.15, 0.15);
    cam.setFollowOffset(0, 12);
    f.c2 = 9;
    VA.lore.liberar('dama');
    VA.salvar();
    cena.tocaRodando = false;
    travar(cena, false);
    objetivo();
    VA.premios.soltar(cena, { id: 'lobo_alfa', x, y }); // o Colar do Alfa
  }

  Object.assign(H.falas, {
    vela_negra: async (cena) => {
      const f = fl();
      if (f.c2 < 9) return VA.ui.falar(['Uma vela negra num altar de pedra. A chama é roxa e não esquenta. Melhor não chegar perto agora.']);
      if (f.c2 > 9) return VA.ui.falar(['A vela negra, apagada. A cera ainda está fria como gelo.']);
      await VA.ui.falar([
        'Você aperta o pavio entre os dedos. A chama queima frio, como neve.',
        'Ela se apaga com um suspiro. Por toda a Toca, os cristais roxos escurecem, um por um.',
        'Lá fora, pela primeira vez em duas semanas, um passarinho canta.',
      ]);
      const img = cena.objs.vela;
      if (img) img.setTexture('vela_apagada');
      cena.luzes = []; // a vela e os cristais apagam juntos
      cena.desenharNoite(true);
      f.c2 = 10;
      VA.salvar();
      objetivo();
    },
  });
  const antesFala = H.falaCap2;
  H.falaCap2 = function (classe) {
    if (VA.cena && VA.cena.mapaId === 'toca') {
      const f = fl();
      const L = f.c2 >= 9 ? {
        templario: 'Meu rubi... Ela percebeu que ele estava aqui. Ela quer ele.', paladina: 'O Troy parou de rosnar. Acabou. Por enquanto.',
        barbaro: 'Ela fugiu! Covarde! Volta aqui, névoa!', pirata: 'Mulher de névoa com coroa de galho. Já vi coisa estranha no mar, mas essa ganhou.',
        anao: 'Essa caverna é boa. Pena que tem cheiro de lobo molhado.',
      } : {
        templario: 'Fiquem perto. A luz vai na frente.', paladina: 'Cuidado com o fundo do salão. O Troy não quer chegar perto.',
        barbaro: 'O Alfa é meu. Já falei.', pirata: 'Odeio cavernas. É um porão sem navio.', anao: 'Caverna! Finalmente, um lugar decente.',
      };
      return VA.ui.falar([F(classe, curto(classe), L[classe])]);
    }
    return antesFala(classe);
  };

  // ---------- final do capítulo, em Riverwood ----------
  async function finalCapitulo(cena) {
    const f = fl();
    travar(cena, true);
    const est = VA.estado;
    est.min = Math.max(est.min, 18 * 60 + 20);
    cena.desenharNoite(true);
    // a Laysa espera no poço, e você chega na praça
    const laysa = cena.npcs.find((n) => n.dados.id === 'laysa');
    if (laysa) { laysa.setPosition(408, 300); laysa.dir = 'down'; cena.parar(laysa); }
    cena.player.setPosition(408, 372); cena.player.body.reset(408, 372); cena.player.dir = 'up'; cena.parar(cena.player);
    cena.cameras.main.centerOn(408, 350);
    // o grupo em volta do poço, durante a conversa (depois do final, cada um volta para o seu canto da vila)
    delete f.ajudante;
    VA.grupo.herois(cena).forEach((n, i) => {
      const [x, y] = [[458, 330], [358, 330], [446, 368], [370, 368]][i % 4];
      n.reuniao = true;
      n.setPosition(x, y); n.body.reset(x, y);
      n.dir = x > 408 ? 'left' : 'right';
      cena.parar(n);
    });
    await VA.esperar(800);
    await VA.ui.falar([
      'Vocês descem a trilha no fim da tarde. Em Riverwood, as janelas estão abertas pela primeira vez.',
      'Alguém viu a névoa sumir da montanha. A vila inteira está na praça, e a Laysa espera vocês perto do poço.',
      F('laysa', 'Laysa', 'Vocês voltaram. Todos. A Isadora dizia que gente teimosa vai longe. Ela estava certa.'),
      'Vocês contam tudo: o Alfa, a voz, a mulher de névoa, a vela negra.',
      F('laysa', 'Laysa', 'Ela disse "a joia também"? ...Me mostrem o medalhão. E quem tiver a joia, chega perto.'),
    ]);
    const quem = sou('templario') ? 'Você tira o rubi do bolso' : tem('templario') ? 'O Thomas tira o rubi do bolso, devagar,' : 'O rubi do Thomas sai do bolso dele';
    cena.cameras.main.flash(500, 180, 20, 40);
    await VA.ui.falar([
      `${quem} e aproxima do medalhão.`,
      'O rubi acende, vermelho como brasa, e o buraco no meio da mão negra brilha junto. Os dois batem no mesmo ritmo. Como um coração.',
      F('laysa', 'Laysa', 'A joia de sangue. Era isso. Esse tempo todo, ela estava na taverna do Youssef, no bolso de um templário.'),
      sou('templario') ? 'O mosteiro queimou por causa desta pedra. Era ela que os homens de mão preta procuravam.' : heroi('templario', 'Os homens de mão pintada de preto queimaram o mosteiro procurando isso. E eu levei embora sem saber.'),
      F('laysa', 'Laysa', 'A Dama vai voltar para buscar os dois. A resposta deve estar no templo do Lago Espelho. Mas não hoje.'),
      F('laysa', 'Laysa', 'Hoje vocês descansam. Riverwood deve a vida a vocês.'),
    ].filter(Boolean));
    // o Encapuzado
    const enc = cena.criarNpc({ id: 'encapuzado', char: 'encapuzado', x: 60, y: 300, dir: 'right', fala: 'encapuzado' });
    enc.setAlpha(0);
    cena.tweens.add({ targets: enc, alpha: 1, duration: 1200 });
    const cam = cena.cameras.main;
    cam.stopFollow();
    cam.pan(90, 300, 1600, 'Sine.easeInOut');
    await VA.esperar(1700);
    await VA.ui.falar([
      tem('paladina') ? F('paladina', 'Celeste', 'Troy? O que foi?') : 'O Troy para de abanar o rabo de repente.',
      'O Troy rosna para a beira da mata. Lá, entre os pinheiros, uma figura de capuz escuro observa a praça.',
      'Não dá para ver o rosto. Só que está olhando para o seu grupo. Para o rubi. Para você.',
      ENC('...Ainda não.'),
    ]);
    cena.tweens.add({ targets: enc, alpha: 0, duration: 900 });
    const fumaca = cena.add.particles(enc.x, enc.y - 10, 'particula', {
      speedY: { min: -30, max: -10 }, speedX: { min: -12, max: 12 }, lifespan: 1200, scale: { start: 1.6, end: 0 },
      alpha: { start: 0.8, end: 0 }, tint: [0x1a0a26, 0x3a1a4a], frequency: 30,
    }).setDepth(enc.y + 1);
    await VA.esperar(1000);
    fumaca.stop();
    cena.removerNpc(enc);
    await VA.ui.falar([
      'Quando vocês chegam na beira da mata, não tem ninguém. Nenhuma pegada. Só um cheiro de cinza.',
      heroi('pirata', 'Alguém mais viu isso, ou eu bebi o rum errado?', 'Todo mundo viu. Ninguém fala nada.'),
      F('laysa', 'Laysa', 'Eu vi. E eu não sei quem é. E isso me assusta mais do que a Dama.'),
    ].filter(Boolean));
    cam.startFollow(cena.player, true, 0.15, 0.15);
    cam.setFollowOffset(0, 12);
    f.c2 = 11;
    f.cap2 = true;
    VA.salvar();
    await new Promise((r) => { cam.once('camerafadeoutcomplete', r); cam.fade(1400, 0, 0, 0, true); });
    await VA.esperar(400);
    await VA.ui.cartao('Fim do Capítulo 2', 'A seguir: O Templo Afundado', async () => {
      cena.reiniciarNoLugar();
      await VA.esperar(300);
    });
  }
  H.falas.encapuzado = () => VA.ui.falar([ENC('...')]);
})();
