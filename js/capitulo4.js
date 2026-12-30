// VANAE — Prólogo: Capítulo 4, O Coração do Mar, e o fim do prólogo.
// flags.capitulo4 e flags.c4: 1 = portão de Porto Cinza · 2 = faro do Troy (3 pistas) · 3 = observatório
//   4 = o Carrasco na praça · 5 = zarpar do porto · 6 = Cais Velho (três faróis) · 7 = o Encapuzado
//   8 = o olho aberto (a canção) · 9 = epílogo na taverna · 10 = fim (cap4, prologo)
// flags.rep: fama do grupo em Porto Cinza (respostas certas, favores): baixa preços e traz ajuda.
(function () {
  const VA = window.VA, H = VA.historia, F = H.F;
  const { fl, curto, tem, sou, travar, objetivo, heroi, fala, recompensa, npc, camera, camVolta, acender, sumir, irMapa, curar, LAYSA } = VA.cap34;
  const VERA = (t, op) => F('vera', 'Capitã Vera', t, op), IVO = (t, op) => F('ivo', 'Ivo', t, op), ELOI = (t, op) => F('eloi', 'Elói', t, op), OLGA = (t, op) => F('olga', 'Dona Olga', t, op), MILA = (t, op) => F('mila', 'Mila', t, op);
  const CAR = (t) => ({ n: 'O Carrasco', t }), ENC = (t) => F('encapuzado', '???', t), PAI = (t) => F('aldeao3', 'O Pai', t), YOU = (t, op) => F('youssef', 'Youssef', t, op);
  const rep = (n) => { const f = fl(); f.rep = (f.rep || 0) + n; if (n > 0) VA.ui.aviso('A cidade gostou disso'); };
  const jack = () => curto('pirata');
  const apagar = (cena, ms, r, g, b) => new Promise((ok) => { const c = cena.cameras.main; c.once('camerafadeoutcomplete', ok); c.fade(ms, r || 0, g || 0, b || 0, true); });

  // ---------- objetivos ----------
  const objAntes = H.objetivoCap2;
  H.objetivoCap2 = function () {
    const f = fl(), m = VA.cena && VA.cena.mapaId;
    if (!f.capitulo4) return objAntes();
    if (f.prologo) return 'Aguardando missões da Guilda Speratum';
    if (f.c4 <= 5 && !['nothing', 'observatorio', 'castelo'].includes(m)) return 'Volte para Porto Cinza, em Nothingland (use o mapa)';
    if (f.c4 >= 6 && f.c4 <= 8 && m !== 'cais' && m !== 'farol') return 'Volte para o Cais Velho de Tryburg (use o mapa)';
    if (f.c4 === 1) { const n = (f.editos || []).length; return n < 3 ? `Leia os três avisos do portão (${n}/3)` : 'Responda às perguntas da Capitã Vera, no portão'; }
    if (f.c4 === 2) return ['Siga o faro do Troy: as pegadas levam ao mercado da praça', 'As pegadas seguem para a fonte da praça', 'As pegadas descem para o porto, a leste'][f.pistas || 0];
    if (f.c4 === 3) return m === 'observatorio' ? (f.eloiOk ? 'Olhe pelo telescópio e ligue as estrelas' : 'Fale com o Elói') : 'Fale com o Elói no observatório, a nordeste da praça';
    if (f.c4 === 4) return 'Derrote o Carrasco';
    if (f.c4 === 5) return 'Embarque no navio do correio, no píer norte do porto';
    if (f.c4 === 6 && m === 'farol') return (f.farois || []).includes(f.farolAtual || 0) ? 'Este farol já está aceso. Volte para o cais' : 'Suba a escada e acenda a lâmpada do farol';
    if (f.c4 === 6) return `Entre nos três faróis do Cais Velho e acenda cada um (${(f.farois || []).length}/3)`;
    if (f.c4 === 7) return 'Derrote o Encapuzado';
    if (f.c4 === 8) return 'Faça a que dorme voltar a dormir';
    return null;
  };

  // ---------- partida ----------
  H.partirNothing = async function (cena) {
    const f = fl();
    if (f.capitulo4) {
      const v = await VA.ui.falar([LAYSA('Porto Cinza fica do outro lado da baía. O primo do Bento está com o barco na praia, ao norte do lago.', [{ t: 'Ir de barco para Porto Cinza', v: 'ir' }, { t: 'Agora não', v: 'nao' }])]);
      return v === 'ir' ? cena.irPara('nothing', 'portao') : null;
    }
    const v = await fala([LAYSA('O Bento tem um primo com um barco, na praia ao norte do lago. Ele atravessa a baía e deixa vocês numa praia ao sul de Porto Cinza, a capital de Nothingland.'), LAYSA('Eu fico. Alguém tem que vigiar o lago e contar ao Youssef que a Isadora está viva.'), LAYSA('Procurem o Elói, no observatório de Porto Cinza. E cuidado: lá tem lei para tudo, e eles levam as leis muito a sério.', [{ t: 'Partir para Nothingland', v: 'ir' }, { t: 'Ainda não', v: 'nao' }])]);
    if (v !== 'ir') return null;
    f.capitulo4 = true; f.c4 = 1; f.rep = 0; curar(); VA.estado.min = 10 * 60; VA.estado.dia += 2; VA.salvar(); travar(cena, true); await apagar(cena, 900);
    await VA.ui.cartao('Prólogo: Capítulo 4', 'O Coração do Mar', async () => { irMapa('nothing', 'portao'); await VA.esperar(800); }); return null;
  };

  // ---------- entrar ----------
  const entrarAntes = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    const f = fl(), id = cena.mapaId;
    if (id === 'guilda' && f.c4 === 9) { await epilogo(cena); return true; }
    if (!['nothing', 'cais', 'observatorio', 'castelo', 'farol'].includes(id)) return entrarAntes(cena);
    VA.ui.chefe(null); cena.lutando = false; cena.luta34 = null; cena.levantando34 = false; cena.avisos34 = []; cena.orbes34 = []; cena.protegido34 = 0; objetivo();
    if (id === 'nothing') {
      if (f.c4 === 1) { const z = cena.add.zone(576, 1116, 44, 12); cena.physics.add.existing(z, true); cena.solidos.push(z); cena.portao34 = z; }
      if (f.c4 === 2) pegadas(cena);
      cena.interativos.push({ x: 1036, y: 622, raio: 26, acao: 'zarpar', topo: 612, rotulo: f.c4 > 5 && !f.prologo ? 'Olhar' : 'Embarcar' });
      if (f.c4 === 1 && !f.c4chegou) await chegadaN(cena); else if (f.c4 === 4) await carrasco(cena);
      return true;
    }
    if (id === 'observatorio') { interiorObs(cena); if (f.c4 === 3 && !f.eloiOk) await observatorio(cena); return true; }
    if (id === 'castelo') return true;
    if (id === 'farol') { VA.estado.min = f.prologo ? VA.estado.min : 22 * 60; cena.desenharNoite(true); if (f.c4 === 6 && !f.farolVisto) { f.farolVisto = true; travar(cena, true); await VA.esperar(500); await fala(['Por dentro, o farol cheira a óleo e sal. A cama do faroleiro ainda está feita. A escada sobe para o escuro.', heroi('anao', 'Escada. Sempre tem escada.', null)]); travar(cena, false); } return true; }
    if (f.prologo) cena.interativos.push({ x: 474, y: 612, raio: 20, acao: 'zarpar', topo: 602, rotulo: 'Embarcar' });
    if (f.c4 >= 6 && f.c4 <= 8) { VA.estado.min = 22 * 60; cena.desenharNoite(true); clarear(cena); }
    if (f.c4 === 6 && !f.c4cais) await chegadaCais(cena); else if (f.c4 === 7) await encapuzado(cena); else if (f.c4 === 8) await olho(cena);
    return true;
  };
  const eventoAntes = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    const f = fl();
    if (id === 'portao_nothing') return true;
    if (id === 'sair_nothing' || id === 'sair_cais') { sair(cena, id); return true; }
    if (/^pista\d$/.test(id)) { if (f.c4 === 2 && (f.pistas || 0) === +id[5]) pista(cena, +id[5]); return true; }
    return eventoAntes(cena, id);
  };
  async function sair(cena, id) {
    if (cena.emCena) return; const f = fl(); travar(cena, true);
    if (id === 'sair_nothing') {
      const v = await VA.ui.falar(['A estrada de neve desce para o sul até a praia, onde o barco espera.', { t: 'Voltar de barco para o Lago Espelho?', op: [{ t: 'Ficar em Porto Cinza', v: 'nao' }, { t: 'Voltar ao lago', v: 'sim' }] }]); if (v === 'sim') { cena.emCena = false; return cena.irPara('lago', 'acampamento'); }
      await cena.andarAte(cena.player, cena.player.x, cena.player.y - 34, 90);
    } else if (f.prologo) { cena.emCena = false; return cena.irPara('tryburg', 'oeste'); } else { await VA.ui.falar(['A névoa é uma parede. Não dá para passar enquanto os faróis estiverem apagados.']); await cena.andarAte(cena.player, cena.player.x < 400 ? 40 : cena.W - 40, cena.player.y, 90); }
    travar(cena, false);
  }

  // ---------- 1: o portão ----------
  async function chegadaN(cena) {
    const f = fl(); travar(cena, true); await VA.esperar(800); await camera(cena, 576, 1106, 1700);
    await fala(['Da praia do lago, dois dias de barco pela baía. Depois, uma estrada de neve. No fim dela, a muralha de Porto Cinza.', VERA('Parem aí. Vocês cinco e o cachorro.'), heroi('pirata', 'Ué. Isso aqui não era um porto? Cadê o mar?', 'Uma cidade chamada Porto Cinza, e nem sinal do mar.'), VERA('O porto fica do outro lado da cidade, a leste. Este é o portão da estrada. E o cinza é da pedra: a muralha, o cais, as casas. Tudo cinza.'), VERA('Sou a Capitã Vera, da guarda. Para entrar, leiam os três avisos da estrada. São as leis da cidade.'), VERA('Depois eu faço três perguntas. Quem leu, entra.'), heroi('barbaro', 'Prova? PROVA? Eu preferia a espada.', null)]);
    await camera(cena, cena.player.x, cena.player.y - 12, 1100); camVolta(cena); f.c4chegou = true; f.editos = []; VA.lore.liberar('nothingland'); VA.salvar(); travar(cena, false); objetivo();
  }
  const EDITOS = ['"POR ORDEM DO IMPERADOR ALDRIC: os portões fecham às NOVE da noite, quando o sino toca nove vezes. Quem ficar para fora, dorme na neve."', '"POR ORDEM DO IMPERADOR ALDRIC: dentro da cidade, espadas e lanças ficam com a ponta PARA BAIXO."', '"POR ORDEM DO IMPERADOR ALDRIC: é proibido gritar o nome dos deuses na praça. Castigo: VARRER NEVE até a primavera."'];
  async function edito(cena, i) { const f = fl(); await VA.ui.falar([EDITOS[i]]); if (f.c4 === 1 && !(f.editos = f.editos || []).includes(i)) { f.editos.push(i); VA.sfx('pagina'); VA.ui.aviso(`Avisos lidos: ${f.editos.length}/3`); objetivo(); } }
  async function vera(cena) {
    const f = fl();
    if (f.c4 !== 1) return VA.ui.falar([VERA(f.c4 >= 5 ? 'Vocês enfrentaram o Carrasco no meio da minha praça. A cidade inteira agradece. E eu também.' : (f.rep || 0) >= 3 ? 'O povo gosta de vocês. Se precisarem da guarda, é só chamar.' : 'Podem passar. E a ponta da espada para baixo.')]);
    if ((f.editos || []).length < 3) return VA.ui.falar([VERA(`São três avisos, e vocês leram ${(f.editos || []).length}. Olhem dos dois lados da estrada.`)]);
    let certas = 0; const P = [['A que horas os portões fecham?', ['Às sete da noite', 'Às nove da noite', 'À meia-noite'], 1], ['Como se anda com espada ou lança na cidade?', ['Com a ponta para baixo', 'Enrolada num pano', 'Só com autorização'], 0], ['E o castigo para quem grita o nome dos deuses na praça?', ['Uma noite na cela', 'Cem moedas', 'Varrer neve até a primavera'], 2]];
    for (const [q, ops, ok] of P) { const v = await VA.ui.falar([VERA(q, ops.map((t, i) => ({ t, v: i })))]); if (+v === ok) certas++; await VA.ui.falar([VERA(+v === ok ? ['Certo.', 'Correto.', 'Isso.'][certas - 1] || 'Certo.' : 'Errado. Vou fingir que não ouvi.')]); }
    await fala([certas === 3 ? VERA('Três de três. Eu tenho soldado que não acerta uma. Sejam bem-vindos a Porto Cinza.') : VERA('Podem entrar. Mas eu vou ficar de olho em vocês.'), 'O Troy enfia o focinho na neve do portão. As orelhas sobem.', heroi('paladina', 'Ele achou alguma coisa. É o cheiro do homem do capuz! Vai, garoto!', 'Ele reconheceu um cheiro: cinza e cerveja. O homem do capuz passou por aqui.')]);
    rep(certas); f.c4 = 2; f.pistas = 0; const z = cena.portao34; if (z) { cena.solidos.splice(cena.solidos.indexOf(z), 1); z.destroy(); cena.portao34 = null; } VA.sfx('porta');
    const v = npc(cena, 'vera'); if (v) cena.andarAte(v, 540, 1136, 60); pegadas(cena); VA.salvar(); objetivo(); return null;
  }

  // ---------- 2: o faro do Troy ----------
  const RASTRO = [[[576, 1106], [576, 976], [540, 896], [452, 890]], [[470, 886], [520, 846], [576, 840]], [[590, 836], [720, 810], [900, 812], [944, 866]]];
  function pegadas(cena) {
    if (!cena.textures.exists('pata34')) { const { c, g } = VA.desenho.tela(9, 9); const q = (x, y, w, h) => VA.desenho.R(g, '#7a5ce0', x, y, w, h); q(3, 5, 4, 3); q(1, 3, 2, 2); q(3, 1, 2, 2); q(6, 1, 2, 2); q(7, 4, 2, 2); cena.textures.addCanvas('pata34', c); }
    cena.patas34 = []; RASTRO.forEach((t, etapa) => { for (let i = 1; i < t.length; i++) { const [x0, y0] = t[i - 1], [x1, y1] = t[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 13)); for (let k = 0; k < n; k++) { const s = k % 2 ? 4 : -4, d = Math.hypot(x1 - x0, y1 - y0); const im = cena.add.image(x0 + ((x1 - x0) * k) / n - ((y1 - y0) / d) * s, y0 + ((y1 - y0) * k) / n + ((x1 - x0) / d) * s, 'pata34').setDepth(1).setAlpha(0).setRotation(Math.atan2(y1 - y0, x1 - x0) + 1.57); im.etapa = etapa; cena.patas34.push(im); } } });
  }
  H.quadroCap4 = function (cena) {
    if (!cena.patas34) return; const f = fl(), p = cena.player, t = cena.time.now;
    for (const i of cena.patas34) { const d = Math.hypot(i.x - p.x, i.y - p.y); i.setAlpha(f.c4 !== 2 || i.etapa !== (f.pistas || 0) || d > 130 ? 0 : (1 - d / 130) * (0.75 + Math.sin(t / 220 - d / 18) * 0.25)); }
  };
  async function pista(cena, i) {
    const f = fl(); if (cena.emCena) return; travar(cena, true); VA.sfx('latido'); VA.combate.flutuar(cena, cena.player.x, cena.player.y - 30, 'AU!', '#ffe08a', true);
    if (i === 0) await fala(['O Troy para na frente de uma banca de vidros coloridos e senta. Trabalho feito.', IVO('Bom cachorro! Bonito cachorro! Ele vai comprar alguma coisa?'), heroi('paladina', 'Um homem de capuz. Passou por aqui?', 'Você pergunta sobre um homem de capuz.'), IVO('Passou, passou. Educado. Comprou uma concha vazia, das grandes, e pagou com moeda velha. De Tryburg. Trinta anos, pelo menos.'), IVO('Disse que ia guardar um som dentro dela. Achei estranho.'), 'O Troy já está puxando para a fonte.']);
    else if (i === 1) {
      await camera(cena, 576, 816, 700);
      const v = await fala(['Em volta da fonte, as pessoas param. Olham. Um velho tira o gorro.', F('nortenho2', 'Homem da praça', 'O cabelo de ouro. A barba. O machado. É ele, é o homem da profecia! O enviado de Valhalla!'), heroi('barbaro', 'Quem, eu? ...Eu? EU!', 'Todos os olhos estão em você.'), 'A praça inteira está cochichando. A guarda, na esquina, já ouviu a palavra "Valhalla".',
        { t: 'O que fazer?', op: [{ t: 'Acalmar todo mundo: "é só um viajante"', v: 'calma' }, { t: tem('barbaro') ? `Deixar o ${curto('barbaro')} discursar` : 'Subir na fonte e discursar', v: 'fala' }, { t: 'Pagar uma rodada de pão para a praça (30 de ouro)', v: 'pao' }] }]);
      if (v === 'calma') { rep(1); await fala([F('nortenho2', 'Homem da praça', 'Só um viajante. Sei. É isso que um enviado diria.'), 'Mas ele fala baixo, e a guarda relaxa.']); }
      else if (v === 'pao' && VA.estado.ouro >= 30) { VA.estado.ouro -= 30; rep(2); VA.ui.atualizarHud(VA.estado, cena.def.nome); await fala(['Pão quente resolve quase tudo. Em cinco minutos ninguém mais lembra de profecia nenhuma.', F('nortenho2', 'Homem da praça', 'O enviado trouxe pão!', null)]); }
      else await fala([v === 'pao' ? 'Você procura as moedas e não acha trinta. Enquanto isso, o discurso começa sozinho.' : null, heroi('barbaro', 'POVO DO NORTE! Eu bebi com reis! Eu dormi em cima de um urso! E eu digo: o inverno tem medo de VOCÊS!', 'Você fala do inverno, de ursos e de coragem. Não faz muito sentido. Funciona muito bem.'), 'A praça ruge. O guarda da esquina anota alguma coisa num caderninho e começa a sorrir, escondido.']);
      f.profeta = v; await fala(['No meio da confusão, o Troy espirra e aponta o focinho para o porto.']); camVolta(cena);
    } else {
      await camera(cena, 1030, 776, 1100);
      await fala(['No porto, entre navios cobertos de neve, um deles não tem neve nenhuma. Casco preto. Vela cinza. Uma caveira vermelha.', heroi('pirata', 'Eu nunca vi esse navio na vida. Então por que parece que ele é meu?', 'Você nunca viu esse navio. E sabe, sem saber como, onde fica cada corda dele.'), F('nortenho3', 'Trabalhador do porto', 'É o Caveira Rubra. Apareceu aí sozinho, há anos, sem ninguém dentro. De noite dá pra ouvir ele batendo, igual coração. Tum. Tum.'), 'O rastro termina ali, na beira da água. O homem do capuz olhou o navio e foi embora.', heroi('templario', 'O Elói. A Isadora disse: no observatório.', 'A Isadora falou do Elói, no observatório. É hora de falar com ele.')]);
      await camera(cena, cena.player.x, cena.player.y - 12, 800); camVolta(cena);
    }
    f.pistas = i + 1; if (f.pistas >= 3) f.c4 = 3; VA.salvar(); travar(cena, false); objetivo();
  }

  // ---------- 3: observatório ----------
  const portaObs = (cena) => (fl().c4 < 3 ? VA.ui.falar(['Trancado. Um bilhete na porta: "Estou contando estrelas. Volte mais tarde. — Elói"']) : cena.irPara('observatorio', 'porta'));
  // o que se mexe lá dentro: estrelas piscando na janela, planetas girando, o gato respirando
  function interiorObs(cena) {
    const r = VA.rng(5), brilho = []; for (let i = 0; i < 26; i++) { const x = 104 + r() * 176, y = 18 + r() * 52, u = (x - 192) / 97; if (y < 48 - Math.sqrt(Math.max(0, 1 - u * u)) * 43 + 8) continue; brilho.push([cena.add.image(x, y, 'particula').setScale(0.4 + r() * 0.5).setDepth(96).setTint([0xffffff, 0xbcd0ff, 0xfff0b0][i % 3]), r() * 6]); }
    const P = [[26, 9, 0xe0605a, 900, 0.9], [26, 9, 0x5aa0e8, 1500, 1.1], [18, 6, 0x6cc890, 620, 0.7]].map(([a, b, cor, v, e], i) => ({ im: cena.add.image(0, 0, 'particula').setTint(cor).setScale(e), a, b, v, i }));
    const cad = { t: 0, prox: 3000 };
    const tique = (tt, dt) => {
      if (!cena.player || !cena.player.active) return; cad.t += dt; brilho.forEach(([im, f]) => im.setAlpha(0.35 + 0.65 * Math.abs(Math.sin(cad.t / 900 + f))));
      P.forEach((p) => { const a = cad.t / p.v + p.i * 2; p.im.setPosition(74 + Math.cos(a) * p.a, 168 + Math.sin(a) * p.b).setDepth(214 + (Math.sin(a) > 0 ? 1 : -1)); });
      const g = cena.objs.gato; if (g) g.setTexture('ob_gato' + (Math.floor(cad.t / 900) % 2));
      if (cad.t > cad.prox) { cad.prox = cad.t + 5000 + Math.random() * 6000; const x = 120 + Math.random() * 90, l = cena.add.graphics().setDepth(97), k = { v: 0 }; cena.tweens.add({ targets: k, v: 1, duration: 520, onUpdate: () => l.clear().lineStyle(1, 0xffffff, 1 - k.v).lineBetween(x + k.v * 46, 26 + k.v * 20, x + k.v * 46 - 14, 20 + k.v * 20), onComplete: () => l.destroy() }); }
    };
    cena.events.on('update', tique); cena.events.once('shutdown', () => cena.events.off('update', tique));
  }
  async function observatorio(cena) { // a conversa com o Elói
    const f = fl();
    if (f.c4 !== 3) return VA.ui.falar([ELOI(['Entre, entre! Não encoste no telescópio. Nem no gato.', 'A Isadora sempre achava o norte antes da bússola. Tragam ela de volta um dia, sim?', 'O Carrasco, na minha praça... Eu vi tudo daqui de cima. Vi vocês vencerem.', 'Se quiser olhar o céu de novo, a luneta é sua.'][(Math.random() * 4) | 0])]);
    travar(cena, true); const e = npc(cena, 'eloi');
    if (!f.eloiOk) {
      await VA.esperar(350); await camera(cena, 192, 200, 900);
      await fala(['Por dentro, o observatório é uma janela enorme, mapas até o teto e uma luneta do tamanho de um barco.', ELOI('Está fechado! Voltem na primavera!'), 'Vocês dizem o nome da Isadora. O velho deixa cair a caneca.', ELOI('Isadora? Vocês falaram com a Isadora?')]);
      if (e) await cena.andarAte(e, 206, 240, 60); if (e) { e.dir = 'down'; cena.parar(e); }
      await fala([ELOI('Trinta anos atrás, ela escondeu um segredo em três desenhos do céu. E disse: "só mostre para quem vier em meu nome".'), ELOI('É assim: ligue todas as estrelas num traço só, sem passar duas vezes na mesma linha.'), ELOI('A luneta já está no lugar certo. Pode olhar.')]);
      f.eloiOk = true; f.ceus = f.ceus || []; VA.salvar(); camVolta(cena); travar(cena, false); objetivo(); return null;
    }
    travar(cena, false); return VA.ui.falar([ELOI(`Faltam ${3 - (f.ceus || []).length} constelações. Ali, na luneta.`)]);
  }
  const CEUS = [['peixe', 'O Peixe: "o mar tinha fome, e um homem tinha medo de morrer."'], ['navio', 'O Navio: "então o mar propôs um trato, e deu a ele um navio que nunca afunda."'], ['coracao', 'O Coração: "e trocou o coração do homem pelo seu. O mar bate no peito dele. O mar sempre cobra."']];
  async function telescopio(cena) {
    const f = fl();
    if (f.c4 === 3 && !f.eloiOk) return observatorio(cena);
    if (f.c4 > 3) { const v = await VA.ui.falar([{ t: 'A luneta dorme apontada para o norte. Qual desenho você quer ver de novo?', op: [{ t: 'O Peixe', v: 'peixe' }, { t: 'O Navio', v: 'navio' }, { t: 'O Coração', v: 'coracao' }, { t: 'Nenhum', v: 'n' }] }]); if (!v || v === 'n') return null; await VA.enigmas.constelacao(v); return null; }
    travar(cena, true); const p = cena.player; await cena.andarAte(p, 164, 190, 80); p.dir = 'up'; cena.parar(p);
    for (const [k, t] of CEUS) { if ((f.ceus = f.ceus || []).includes(k)) continue; if (!await VA.enigmas.constelacao(k)) { travar(cena, false); return VA.ui.falar([ELOI('Descansa os olhos e volta. As estrelas não vão sair dali.')]); } f.ceus.push(k); VA.salvar(); await VA.ui.falar([ELOI(t)]); }
    await VA.lore.narrar(['pacto'], 'Elói'); VA.lore.liberar('pacto', true);
    await fala([
      ELOI('Então é isso que ela descobriu. O coração do mar não está num templo, nem num baú. Está no peito de um homem que o mar não deixou morrer.'),
      sou('pirata') ? 'O seu primeiro navio. A tempestade. O olho no fundo do mar. A praia. Você põe a mão no peito e ouve as ondas.' : heroi('pirata', 'O meu primeiro navio. Eu afundei. Eu vi o olho. E acordei na praia, sem um arranhão. ...Ah.', null),
      heroi('anao', 'Você tá dizendo que o ' + jack() + ' tem o mar no peito? Isso explica o cheiro.', null), heroi('paladina', 'Então é ele que a Corte quer. Não um objeto. Ele.', 'É por isso que a Corte vem. Não atrás de um objeto. De uma pessoa.'),
    ]);
    VA.sfx('sino', { f: 330 }); cena.cameras.main.shake(700, 0.003); await VA.esperar(700); VA.sfx('sino', { f: 262 }); await VA.esperar(500);
    await fala(['Lá embaixo, na praça, os sinos começam a tocar todos ao mesmo tempo. Depois param, todos ao mesmo tempo.', ELOI('...Não é hora de sino nenhum.'), heroi('barbaro', 'Pra praça! TODO MUNDO!', 'Vocês descem correndo para a praça.')]);
    f.c4 = 4; VA.salvar(); cena.emCena = false; irMapa('nothing', 'praca'); return null;
  }
  const tira1 = (l) => VA.ui.falar([l[(Math.random() * l.length) | 0]]);
  Object.assign(H.falas, {
    telescopio, ob_livros: () => tira1(['"Marés e Luas, volume 41." Alguém sublinhou: "o mar respira. MEDIR."', '"Como falar com nuvens." Metade das páginas está em branco. A outra metade está molhada.', 'Um caderno com a letra da Isadora. Na última página: "Elói, dorme. O céu vai estar aí amanhã."']),
    ob_planetas: () => VA.ui.falar(['Um modelo dos planetas, feito de metal. Eles giram sozinhos.']), ob_escada: () => VA.ui.falar(['A escada em espiral leva para a cúpula. O Elói pendurou uma placa: "SÓ EU E O GATO".']),
    ob_mapa: () => VA.ui.falar(['Um mapa do céu, ainda com tinta fresca. Entre duas estrelas, bem pequeno: "Speratum".']), ob_globo: () => { VA.sfx('gazua', { vol: 0.4 }); return VA.ui.falar(['O globo gira devagar e para sempre no mesmo lugar: um ponto azul no meio do mar.']); },
    ob_gato: () => VA.ui.falar([['O gato abre um olho, avalia você, e fecha. Aprovado.', 'Ronrom. O Troy finge que não viu.', 'O gato se chama Eclipse. Está na coleira.'][(Math.random() * 3) | 0]]),
  });

  // ---------- o castelo ----------
  const ALD = (t, op) => F('aldric', 'Imperador Aldric', t, op);
  async function portaCastelo(cena) {
    const f = fl();
    if (f.c4 === 4) return null;
    if (f.c4 < 5 && (f.rep || 0) < 3) return VA.ui.falar([F('imperial', 'Guarda do castelo', 'Só fala com o Imperador quem a cidade conhece. É a lei.'), 'Ajude o povo de Porto Cinza e a guarda abre o portão.']);
    if (!f.castelo) { f.castelo = true; await VA.ui.falar([F('imperial', 'Guarda do castelo', f.c4 >= 5 ? 'São os que derrubaram o Carrasco? Podem entrar. Limpem os pés.' : 'O povo falou bem de vocês. Podem entrar. Limpem os pés.')]); }
    return cena.irPara('castelo', 'porta');
  }
  async function aldric() {
    const f = fl();
    if (!f.aldricOk) {
      f.aldricOk = true; VA.salvar();
      return fala([ALD('Eu sou Aldric. Eu trouxe a ordem para esta terra. O frio já estava aqui.'), heroi('paladina', 'Majestade.', null), heroi('barbaro', 'Cadeira grande.', null), ALD('Vocês leram as minhas leis. Sabem por que são tantas? Quando eu era menino, a névoa entrou na minha casa, às nove da noite. A porta estava aberta.'), ALD('Por isso os portões fecham às nove. Podem rir da lei. Mas perguntem quantos eu perdi para a névoa desde então.', [{ t: 'Quantos?', v: 'q' }, { t: 'E quem passa fome no inverno?', v: 'p' }])]).then((v) => VA.ui.falar(v === 'p' ? [ALD('A Dona Olga dá pão escondido. Eu sei. Eu finjo que não vejo, e a guarda também.')] : [ALD('Nenhum. Mas agora a Corte da Mão Negra está aqui, e lei nenhuma segura essa gente. Encontrem o homem do capuz.')])).then(() => { rep(1); });
    }
    return VA.ui.falar([ALD(f.prologo ? ['Tryburg tem uma guilda agora. Mandei uma carta de parabéns. Foi a primeira que escrevi.', 'O homem que vocês chamam de Pai sentou nesta sala, uma vez. Pediu para eu abrir as portas da cidade à noite. Eu disse não.'][(Math.random() * 2) | 0] : f.c4 >= 5 ? 'Vocês defenderam a minha praça sem eu pedir. O Império não esquece.' : 'Os portões fecham às nove. Sejam rápidos.')]);
  }
  // ---------- 4: o Carrasco ----------
  async function carrasco(cena) {
    const f = fl(); travar(cena, true); const p = cena.player; p.setPosition(520, 872); p.body.reset(520, 872); p.dir = 'right'; cena.parar(p); VA.grupo.seguirTodos(cena);
    VA.estado.min = 18 * 60 + 30; cena.desenharNoite(true); const cam = cena.cameras.main; cam.stopFollow(); cam.centerOn(590, 800); await VA.esperar(700);
    // ele surge da névoa, na avenida, e desce arrastando o machado
    const ator = VA.lutas34.atorCarrasco(cena, 590, 700); ator.img.setAlpha(0); VA.sfx('sombrio');
    const nev = cena.add.particles(590, 690, 'particula', { speed: { min: 6, max: 34 }, lifespan: 1300, scale: { start: 2.2, end: 0 }, alpha: { start: 0.7, end: 0 }, tint: [0x4a3c52, 0x8a2a34, 0x9aa8c8], frequency: 22 }).setDepth(720);
    cena.tweens.add({ targets: ator.img, alpha: 1, duration: 900 }); await VA.esperar(900); cam.pan(600, 830, 2600, 'Sine.easeInOut');
    const risco = cena.add.graphics().setDepth(0.7); let ux = 604, uy = 702; const risca = () => { if (!ator.img.active) return; const x = ator.img.x + 14, y = ator.img.y + 1; if (Math.hypot(x - ux, y - uy) > 3) { risco.lineStyle(2, 0x3a3450, 0.55).lineBetween(ux, uy, x, y); ux = x; uy = y; } }; cena.events.on('update', risca);
    await ator.andar(640, 760, 46); nev.stop(); await ator.andar(640, 872, 46); cena.events.off('update', risca); ator.pose(null, 'l', true); await VA.esperar(300);
    if (!f.c4carrasco) {
      f.c4carrasco = true;
      await fala(['A praça esvaziou. No meio da neve, um homem enorme, de capuz de couro, arrasta um machado que deixa um risco no calçamento.', CAR('Porto Cinza. Eu já cortei cabeças aqui, quando esta praça era de terra.'), CAR(`Não vim por todos. Vim por um. ${jack()}. O mar te emprestou um coração. Eu vim buscar.`), sou('pirata') ? 'O seu coração bate uma vez, forte, e as poças da fonte tremem juntas.' : heroi('pirata', 'Eu sabia que esse coração ia dar problema.', null), heroi('barbaro', 'Ele fica com a gente. Vai ter que passar por mim.', 'O grupo fica junto. Ninguém entrega ninguém.')]);
      if ((f.rep || 0) >= 4) await VA.ui.falar([VERA('Guarda! Ao lado dos estrangeiros! PONTA PARA CIMA!'), 'A guarda imperial ataca primeiro e abre caminho. O Carrasco começa a luta ferido.']);
      ator.pose(6, 'l', true); await VA.esperar(260); ator.pose(7); VA.sfx('furia'); await VA.esperar(420); ator.pose(8); await VA.esperar(80); ator.pose(9); VA.sfx('pesado'); cam.shake(260, 0.006); await VA.esperar(520); ator.pose(null);
    }
    await VA.ui.falar(['A linha amarela é a corrente dele: saia do caminho ou pule. No círculo vermelho cai o machado. Se ele saltar, corra para longe do círculo.']); camVolta(cena); travar(cena, false); objetivo(); risco.destroy();
    await VA.lutas34.lutar(cena, (c) => { const a = VA.lutas34.carrasco(c, 640, 872); ator.img.destroy(); if ((f.rep || 0) >= 4) a.pv = Math.round(a.pvMax * 0.8); }, { volta: { x: 496, y: 872 } });
    travar(cena, true); curar(); p.setPosition(546, 872); p.body.reset(546, 872); p.dir = 'right'; cena.parar(p); const fim = VA.lutas34.atorCarrasco(cena, 628, 872), im = fim.img; fim.pose(11, 'l', true); await camera(cena, 586, 850, 700);
    await fala(['O Carrasco cai de joelhos. E começa a rir.', CAR('Eu não precisava ganhar. Precisava chegar perto.'), `Ele abre a mão. Nela, uma concha grande, vazia. Ele encosta a concha no peito ${sou('pirata') ? 'e você sente uma batida a menos' : 'do ' + jack() + ', e todo mundo ouve uma batida a menos'}.`]);
    VA.sfx('coracao'); cena.cameras.main.flash(500, 40, 120, 200); await VA.esperar(600);
    fim.pose(0, 'l', true); await fala([CAR('Uma batida. Basta uma. O resto o mar cobra depois. O mar sempre cobra o resto.'), 'A névoa sobe do chão e leva o Carrasco e a concha.']);
    cena.tweens.add({ targets: im, alpha: 0, duration: 900, onComplete: () => im.destroy() }); VA.sfx('sombrio'); await VA.esperar(1000);
    await fala([sou('pirata') ? 'Você está de pé. Está vivo. Mas o mar, dentro do peito, ficou um pouquinho mais longe.' : heroi('pirata', 'Tô inteiro. Acho. Só... mais quieto por dentro.', null), heroi('templario', 'A névoa, o rubi e a batida. O homem do capuz agora tem as três chaves. Para onde ele vai?', 'A névoa, o rubi e a batida. O homem do capuz agora tem as três chaves.'), heroi('anao', 'Moeda velha de Tryburg. Cheiro de cerveja. Ele sabia nosso nome...', 'Moeda velha de Tryburg. Cheiro de cerveja. Ele sabia o nome de todos.'), heroi('paladina', 'Ele vai pra casa. Pra NOSSA casa.', 'Tryburg. Ele vai para Tryburg.'), VERA('O navio do correio sai do píer norte. É o mais rápido do Império, e hoje ele é de vocês. Vão!')]);
    f.c4 = 5; VA.lore.liberar('carrasco'); VA.salvar(); camVolta(cena); travar(cena, false); objetivo();
  }

  // Depois do prólogo o navio do correio faz a linha entre Porto Cinza e o Cais Velho.
  async function linhaDoCorreio(cena) {
    const volta = cena.mapaId === 'cais', destino = volta ? 'Porto Cinza' : 'Tryburg';
    const v = await VA.ui.falar(['O navio do correio voltou a fazer a linha entre Porto Cinza e Tryburg. Para vocês, a passagem é de graça.', { t: `Zarpar para ${destino}?`, op: [{ t: 'Zarpar!', v: 's' }, { t: 'Ainda não', v: 'n' }] }]); if (v !== 's') return null;
    travar(cena, true); await apagar(cena, 900); VA.estado.min = Math.max(VA.estado.min, Math.min(VA.estado.min + 120, 23 * 60));
    await VA.ui.cartao(destino, volta ? 'O porto do Império' : 'O Cais Velho', async () => { irMapa(volta ? 'nothing' : 'cais', volta ? 'pier' : 'navio'); await VA.esperar(800); }); return null;
  }

  // ---------- 5: travessia ----------
  async function zarpar(cena) {
    const f = fl(); if (f.c4 < 5) return VA.ui.falar(['O navio do correio imperial. "Não aceitamos passageiros, cabras nem poetas."']);
    if (f.prologo) return linhaDoCorreio(cena);
    if (f.c4 > 5) return VA.ui.falar(['O píer está vazio. O navio do correio ainda está em Tryburg.']);
    const v = await fala([{ t: 'O navio está pronto e o céu está fechando. Zarpar para Tryburg?', op: [{ t: 'Zarpar!', v: 's' }, { t: 'Ainda não', v: 'n' }] }]); if (v !== 's') return null;
    await fala([sou('pirata') ? 'Você assume o leme. Faz anos. As mãos lembram.' : heroi('pirata', 'Sai da frente, correio. Esse leme é meu.', null), 'No meio da baía, a tempestade chega de uma vez. É igual à do primeiro naufrágio: apareceu do nada.']);
    let ok = false; while (!ok) { ok = await VA.enigmas.travessia(); if (!ok) { const q = await VA.ui.falar([{ t: 'O navio se esconde atrás de uma pedra grande e espera.', op: [{ t: 'Tentar de novo', v: 's' }, { t: 'Voltar para o porto', v: 'n' }] }]); if (q !== 's') return null; } }
    f.c4 = 6; f.farois = []; curar(); VA.estado.min = 22 * 60; VA.salvar(); travar(cena, true); await apagar(cena, 900);
    await VA.ui.cartao('Tryburg', 'O Cais Velho, na mesma noite', async () => { irMapa('cais', 'navio'); await VA.esperar(800); }); return null;
  }

  // ---------- 6: Cais Velho ----------
  const clarear = (cena) => { const n = (fl().farois || []).length, a = fl().c4 >= 7 ? 0.12 : [1, 0.7, 0.4, 0.12][n]; (cena.nevoa34 || []).forEach((i) => cena.tweens.add({ targets: i, alpha: a, duration: 900 })); };
  async function chegadaCais(cena) {
    const f = fl(); travar(cena, true); await VA.esperar(900);
    await fala(['O Cais Velho de Tryburg, abandonado desde a última cheia. A névoa está tão grossa que o mar some a dois passos.', heroi('anao', 'Não dá pra ver nem a minha barba.', 'Não se vê um palmo à frente.'), heroi('pirata', 'Tem três faróis nesse cais: um em cada ponta de terra e um no morro, lá em cima. Com os três acesos, névoa nenhuma aguenta.', 'Há três faróis neste cais: um em cada ponta de terra e um no morro. Acesos, eles cortam qualquer névoa.'), 'No meio do branco, coisas se mexem. Têm forma de gente e pés de água.', heroi('templario', 'Marinheiros. Os que ele afogou. Vamos dar descanso a eles.', 'São os afogados. Precisam de descanso.')]);
    f.c4cais = true; VA.salvar(); travar(cena, false); objetivo();
  }
  // a luta acontece lá em cima, em volta da lâmpada; cada farol tem a sua turma
  const ONDAS = [[[110, 200], [270, 200]], [[96, 190], [288, 190], [192, 270]], [[100, 180], [284, 180], [110, 270], [274, 270]]];
  async function farol(cena, i) { // a porta, vista do cais
    const f = fl(); if (f.c4 < 6) return VA.ui.falar(['A porta do farol está travada pela ferrugem.']); if (cena.luta34 || cena.emCena) return null;
    f.farolAtual = i; VA.salvar(); return cena.irPara('farol', 'porta');
  }
  async function lampada(cena) { // a lâmpada, lá em cima
    const f = fl(), i = f.farolAtual || 0; f.farois = f.farois || [];
    if (f.farois.includes(i) || f.c4 !== 6) return VA.ui.falar(['A lente gira devagar. Lá fora, um braço de luz varre o mar.']); if (cena.luta34 || cena.emCena) return null;
    const p = cena.player; travar(cena, true); await cena.andarAte(p, 192, 218, 70); p.dir = 'up'; cena.parar(p); VA.grupo.seguirTodos(cena); await camera(cena, 192, 170, 700);
    VA.sfx('gazua'); await VA.esperar(350); VA.sfx('gazua'); await VA.esperar(350);
    const luz = cena.add.image(192, 146, 'luz').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffb84c).setScale(0.5).setAlpha(0.6).setDepth(900001); cena.tweens.add({ targets: luz, scale: 1.3, alpha: 0.25, duration: 300, yoyo: true, repeat: 3 });
    await fala([['Você tenta acender a lâmpada. A névoa se junta em volta da faísca, com raiva.', 'O óleo pega fogo. Alguma coisa encosta o rosto no vidro. Do lado de fora. Lá no alto.', 'O último farol. A névoa não espera: ela já está lá dentro.'][f.farois.length] || 'A névoa entra pelas frestas.']);
    VA.sfx('sombrio'); cena.cameras.main.shake(400, 0.004); luz.destroy(); ONDAS[i].forEach(([x, y]) => { const q = cena.add.particles(x, y - 14, 'particula', { speed: { min: 20, max: 70 }, lifespan: 700, scale: { start: 1.8, end: 0 }, tint: [0xb8d8f0, 0x6a9ac8], emitting: false }).setDepth(y); q.explode(26); cena.time.delayedCall(1000, () => q.destroy()); });
    const fecha = cena.add.zone(192, 312, 64, 10); cena.physics.add.existing(fecha, true); cena.solidos.push(fecha); const nev = cena.add.particles(192, 312, 'particula', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-32, -6, 64, 10) }, lifespan: 900, frequency: 24, speedY: { min: -20, max: -6 }, scale: { start: 1.6, end: 0 }, alpha: { start: 0.8, end: 0 }, tint: [0x9ab8d8, 0x6a88b0] }).setDepth(330); // a névoa fecha a escada
    camVolta(cena); travar(cena, false);
    await VA.lutas34.lutar(cena, (c) => ONDAS[i].forEach(([x, y]) => VA.lutas34.espectro(c, x, y)), { volta: { x: 192, y: 262 } });
    cena.solidos.splice(cena.solidos.indexOf(fecha), 1); fecha.destroy(); nev.destroy(); travar(cena, true); await camera(cena, 192, 170, 600);
    f.farois.push(i); acender(cena, 'lampada', 'fa_lampada_on', 260); VA.sfx('fogo'); VA.sfx('brilho'); cena.cameras.main.flash(700, 255, 230, 160); await VA.esperar(800); VA.sfx('sinoNavio');
    VA.ui.aviso(`Faróis acesos: ${f.farois.length}/3`); VA.salvar(); const falta = 3 - f.farois.length;
    await fala([falta ? [heroi('barbaro', 'Fantasma se bate com força. Anotado.', null), 'O feixe corta a névoa como uma faca. Lá embaixo, um pedaço do cais reaparece.'][+!tem('barbaro')] : 'O terceiro feixe cruza com os outros dois. A névoa do cais se abre como uma cortina, e no meio dela tem alguém parado.', falta ? `Falta${falta > 1 ? 'm' : ''} ${falta === 1 ? 'um farol' : 'dois faróis'}.` : heroi('templario', 'É ele. Desçam. Agora.', 'É ele.')]);
    if (!falta) { f.c4 = 7; VA.salvar(); cena.emCena = false; irMapa('cais', 'arena'); return null; }
    camVolta(cena); travar(cena, false); objetivo(); return null;
  }
  // ---------- 7: o Encapuzado ----------
  async function encapuzado(cena) {
    const f = fl(); if (cena.emCena || cena.luta34 || !cena.player.active) return; travar(cena, true); clarear(cena); const p = cena.player; await apagar(cena, 500);
    p.setPosition(456, 360); p.body.reset(456, 360); p.dir = 'up'; cena.parar(p); VA.grupo.seguirTodos(cena); const e = cena.criarNpc({ id: 'enc', char: 'encapuzado', x: 456, y: 256, dir: 'down' }); cena.cameras.main.stopFollow(); cena.cameras.main.centerOn(456, 290); cena.cameras.main.fadeIn(700); await VA.esperar(900);
    if (!f.c4enc) {
      f.c4enc = true;
      await fala(['Três luzes cruzam o cais. A névoa se abre como cortina, e no meio dela está ele, de costas, olhando a cidade.', ENC('Tryburg. Há trinta anos eu venho aqui toda semana. Eu gosto daqui. Da comida, principalmente.'), 'Na mão esquerda, o rubi. Na direita, uma concha que bate. E na mochila de vocês, o medalhão começa a queimar.', ENC('A névoa, a joia e o coração. Eu nem preciso do templo. Vanae está dormindo bem aqui, debaixo de Tryburg.'), heroi('templario', 'Você matou um mosteiro por essa pedra.', 'Um mosteiro queimou por essa pedra.'), ENC('Eu também perdi muita coisa. Quando ela acordar, o mundo começa de novo. Sem dor.')]);
    }
    await fala(['Ele some e reaparece. Quando ele se dividir, escute o Troy: ele só late para o de verdade.']); cena.removerNpc(e); camVolta(cena); travar(cena, false); objetivo();
    await VA.lutas34.lutar(cena, (c) => VA.lutas34.encapuzado(c, 456, 256), { volta: { x: 456, y: 380 } }); await revelacao(cena);
  }
  async function revelacao(cena) {
    const f = fl(); travar(cena, true); curar(); const p = cena.player; p.setPosition(456, 330); p.body.reset(456, 330); p.dir = 'up'; cena.parar(p); await camera(cena, 456, 280, 700);
    const h = cena.criarNpc({ id: 'pai', char: 'aldeao3', x: 456, y: 270, dir: 'down' }); VA.sfx('susto'); await VA.esperar(500);
    await fala([
      'O capuz se rasga. Embaixo dele não tem monstro nenhum. Tem um velho de barba branca, cansado, com os olhos gentis.', heroi('barbaro', '...Eu conheço ele.', 'Você conhece esse rosto.'), 'Todo mundo conhece. É o freguês da mesa do canto. O que ria das histórias. O que toda noite levantava a caneca e gritava:', PAI('"Youssef! Mais uma!"'),
      heroi('paladina', 'Você me ensinou a jogar dados. Você dava linguiça pro Troy!', 'Ele pagou a sua primeira cerveja. Ele perguntou da sua família.'), PAI('E eu gostava mesmo de vocês. Ninguém acredita, mas é verdade.'), PAI('A Corte me chama de Pai. Há seis anos eu escolhi vocês cinco. Eu precisava de alguém forte para encontrar as chaves por mim.'),
      heroi('anao', 'Eu te emprestei dinheiro, desgraçado!', null), PAI('Eu não queria que fosse hoje. Mas a canção já está falhando há trinta anos. Ela ia acordar de qualquer jeito.'), 'Ele solta a concha, o rubi e um punhado de névoa na água, tudo de uma vez.',
    ]);
    VA.sfx('coracao'); cena.cameras.main.shake(2200, 0.008); VA.sfx('tremor'); h.setVelocity(0, 0); cena.tweens.add({ targets: h, alpha: 0, duration: 1500 }); const fm = cena.add.particles(h.x, h.y - 10, 'particula', { speed: { min: 8, max: 40 }, lifespan: 1100, scale: { start: 1.7, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0x1a1428, 0x443868, 0x7a5ce0], frequency: 18 }).setDepth(900); await VA.esperar(1700); fm.stop(); cena.removerNpc(h);
    await fala([PAI('Durmam bem, crianças. Se ainda der.'), 'Ele some. O mar inteiro recua, como se prendesse a respiração.']); f.paiRevelado = true; f.c4 = 8; VA.lore.liberar('pai', true); VA.salvar(); await olho(cena);
  }

  // ---------- 8: o olho e a canção ----------
  async function olho(cena) {
    const f = fl(); travar(cena, true); VA.ui.objetivo(null); VA.sfx('tremor'); await VA.esperar(500); await VA.lore.narrar(['olho'], ''); VA.lore.liberar('olho', true);
    await fala(['O chão de Tryburg sobe e desce, uma vez. É Vanae respirando.', heroi('pirata', 'É ele. É o olho. Ele tá olhando pra mim de novo.', 'É o mesmo olho do naufrágio. Ele reconhece você.'), heroi('anao', 'Os murais! "Quando a canção falhar, cinco cantam no lugar dela." CINCO! A gente é CINCO!', 'Os murais: "Quando a canção falhar, cinco cantam no lugar dela." Vocês são cinco.'), heroi('barbaro', 'Eu não sei cantar!', null), heroi('paladina', 'NINGUÉM sabe! CANTA!', 'Ninguém ali sabe cantar. Vocês cantam mesmo assim.')]);
    let ok = false; while (!ok) { ok = await VA.enigmas.coro({ etapas: [4, 5, 6], olho: true, titulo: 'A canção de ninar', sub: 'Cinco vozes, quatro notas. Repita a melodia e feche o olho.' }); if (!ok) await VA.ui.falar(['O olho começa a abrir de novo. Não dá para parar agora. Respire e cante.']); }
    VA.sfx('sino', { f: 262 }); cena.cameras.main.flash(1400, 200, 180, 255); await VA.esperar(700);
    await fala(['A cidade acorda com a música. Uma janela se abre, depois outra. Um guarda, uma padeira, um menino. Um por um, eles cantam junto, sem saber por quê.', 'O olho fica pesado. Pisca. E fecha.', 'O mar volta devagar, encosta no cais e deixa uma coisa na areia: o rubi, frio e sem brilho.', heroi('templario', 'Ela dormiu. ...Deixa eu ficar com ele. Só pra lembrar.', 'Você guarda o rubi no bolso. Ele voltou a ser só uma pedra.')]);
    if (sou('templario')) VA.inv.receber('joia_rubi'); f.rubiRoubado = false; f.c4 = 9; curar(); VA.estado.min = 19 * 60 + 30; VA.estado.dia += 7; VA.salvar(); await apagar(cena, 1600);
    await VA.ui.cartao('Epílogo', 'Taverna do Youssef, uma semana depois', async () => { irMapa('guilda', 'porta'); await VA.esperar(700); });
  }

  // ---------- 9: epílogo ----------
  async function epilogo(cena) {
    const f = fl(), est = VA.estado; travar(cena, true); VA.ui.objetivo(null); cena.cameras.main.stopFollow(); cena.cameras.main.centerOn(230, 120); cena.player.setPosition(264, 134); cena.player.body.reset(264, 134); cena.player.dir = 'up'; cena.parar(cena.player); await VA.esperar(900);
    await fala([
      'A taverna está cheia. Na mesa do canto, uma cadeira vazia. Ninguém senta nela.', YOU('Trinta anos servindo cerveja pro líder da Corte. "Youssef! Mais uma!" E eu ria com ele.'), YOU('A Laysa me contou que a Isadora está viva. Ela disse mesmo que não se arrepende de ter me empurrado pro barco?'), heroi('templario', 'Com essas palavras.', 'Você confirma. Com essas palavras.'),
      'O Youssef limpa o balcão por muito tempo. O balcão já estava limpo.', YOU('Então chega de ficar triste. Um dia a gente traz ela de volta. Venham cá, os cinco. Fiquem aí parados. Mais perto. ' + curto('barbaro') + ', se mexer eu desconto da conta.'),
    ]);
    cena.cameras.main.pan(200, 90, 900, 'Sine.easeInOut'); await VA.esperar(1000); cena.cameras.main.flash(500, 255, 240, 200); VA.sfx('brilho'); cena.children.list.filter((o) => o.texture && o.texture.key === 'quadro_grupo').forEach((o) => cena.tweens.add({ targets: o, alpha: 0, duration: 900 })); const q = cena.add.image(195, 37, 'c4_retrato').setOrigin(0.5, 1).setDepth(3).setAlpha(0); cena.tweens.add({ targets: q, alpha: 1, duration: 900 }); await VA.esperar(1100);
    await fala(['A moldura vazia da parede, guardada para quem fizesse história, ganha um retrato: cinco heróis e um cachorro.', YOU('Eu disse que era pra quem fizesse história aqui dentro. Vocês fizeram.'), YOU('E tem mais. O Pai fugiu, e a Corte vai voltar. Isto aqui precisa ser mais do que uma taverna. Precisa ser um lugar onde qualquer um possa pedir ajuda.'), YOU('Uma guilda. Eu já tenho até o nome. A Isadora escrevia em todo mapa, no cantinho: Speratum. "O que se espera."')]);
    VA.sfx('capitulo'); await VA.lore.narrar(['speratum', 'destinos'], 'Youssef'); ['speratum', 'destinos', 'cronologia'].forEach((i) => VA.lore.liberar(i, true));
    f.c4 = 10; f.cap4 = true; f.prologo = true; VA.xp.ganhar(80, cena); est.ouro += 200; VA.salvar(); await apagar(cena, 1500); await VA.ui.cartao('Fim do Prólogo', 'VANAE', async () => { await VA.esperar(500); });
    await VA.lore.narrar(['volta'], ''); VA.lore.liberar('volta', true);
    await VA.ui.cartao('De volta a hoje', 'Três semanas depois da festa. Obrigado por jogar o prólogo!', async () => { est.min = 9 * 60; est.dia += 21; est.x = 368; est.y = 420; est.dir = 'up'; cena.scene.restart({ mapa: 'guilda', spawn: 'inicio' }); await VA.esperar(700); });
    await VA.estreiaGuilda(VA.cena); VA.ui.aviso('A linha do tempo de VANAE está no Diário, na aba História');
  }

  // ---------- missões secundárias e gente da cidade ----------
  const CASAS = { 3: ['Obrigada! Diga pra Olga que o meu menino já levantou da cama.', 'Uma mulher abre só uma fresta, e depois a porta inteira.'], 0: ['Pão da Olga? Ainda quente? ...Entra um pouco. Não? Então leva este cachecol pra alguém que precise.', 'Um velho soldado, sem uma perna, faz questão de bater continência.'], 4: ['São três crianças e um pão. Elas dividem melhor que a gente grande.', 'Três cabeças aparecem na janela, uma em cima da outra.'] };
  async function casa(cena, i) {
    const f = fl(); if (f.q_pao === 1 && CASAS[i] && !(f.paes = f.paes || []).includes(i)) { f.paes.push(i); VA.sfx('porta'); await fala([CASAS[i][1], F('nortenho1', 'Morador', CASAS[i][0])]); VA.ui.aviso(f.paes.length >= 3 ? 'Pães entregues: volte até a Dona Olga' : `Pães entregues: ${f.paes.length}/3`); VA.salvar(); return null; }
    return VA.ui.falar([['Ninguém atende. Tem cheiro de sopa.', 'Uma cortina se mexe. "Não quero comprar nada!"', 'Do lado de dentro, alguém toca flauta, mal.'][i % 3]]);
  }
  async function olga(cena) {
    const f = fl();
    if (f.q_pao === 1) { if ((f.paes || []).length < 3) return VA.ui.falar([OLGA('Os pães são para a rua de baixo: a casa marrom no canto oeste, a vermelha lá de cima e a azul perto do lago congelado.')]); f.q_pao = 2; rep(1); await VA.ui.falar([OLGA('Os três? E o velho Anders bateu continência? Ele só faz isso pra general!'), OLGA('Fiz sopa pra vocês. Comam! Estão todos magros! Até o cachorro tá magro!')]); return recompensa(cena, 80, 60, [['caldo_mar', 3]]); }
    if (!f.q_pao && f.c4 >= 2) { const v = await VA.ui.falar([OLGA('Maçã, laranja, pão! A lei não deixa vender fiado, sabia? E tem gente aqui sem nenhuma moeda.'), OLGA('Então eu não vendo. Eu dou. Mas meu joelho dói e eu não consigo andar até lá. Leva três pães pra mim?', [{ t: 'Levo, claro', v: 's' }, { t: 'Agora não posso', v: 'n' }])]); if (v !== 's') return null; f.q_pao = 1; f.paes = []; VA.salvar(); VA.ui.aviso('Missão: O pão da Dona Olga'); return VA.ui.falar([OLGA('A casa marrom no canto oeste, a vermelha lá de cima e a azul perto do lago congelado. E não come no caminho!')]); }
    return VA.ui.falar([OLGA('Leva uma maçã! E não precisa me pagar.')]);
  }
  const PECAS = [[0, 0, 'uma cenoura perfeita, caída de um caixote'], [0, 0, 'um cachecol vermelho, preso no gelo'], [0, 0, 'uma cartola amassada, com um passarinho dentro. O passarinho vai embora ofendido']];
  async function mila(cena) {
    const f = fl(); if (f.c4 < 2) return null;
    if (f.bonecoFeito) return VA.ui.falar([MILA('O nome dele é General Nariz. Ele já prendeu dois meninos.')]);
    if (f.bonecoMissao && (f.bonecoPecas || []).length >= 3) { f.bonecoFeito = true; rep(1); const o = cena.objs.boneco; if (o) o.setTexture('c4_boneco3'); await VA.ui.falar(['Cenoura, cachecol, cartola. A Mila dá dois passos para trás e avalia, séria.', MILA('Ficou lindo. Ele vai cuidar da cidade quando a guarda estiver dormindo.'), MILA('Isso é meu tesouro. Pode ficar. Eu acho outro.')]); return recompensa(cena, 60, 50, [['pocao_forte', 1]]); }
    if (f.bonecoMissao) return VA.ui.falar([MILA('Falta coisa! Procura montinho de neve com uma pontinha pra fora. Tem um no píer norte do porto e dois no lago de gelo, do outro lado da cidade.')]);
    const v = await VA.ui.falar([MILA('Você sabe fazer boneco de neve? O meu tá careca, com frio e sem nariz.'), MILA('Me ajuda a achar as partes dele?', [{ t: 'Ajudo!', v: 's' }, { t: 'Depois', v: 'n' }])]); if (v !== 's') return VA.ui.falar([MILA('Tá. Ele espera. Ele é de neve.')]);
    f.bonecoMissao = true; f.bonecoPecas = []; VA.BONECO.forEach(([x, y], i) => cena.criarObjeto({ tex: 'c4_monte' + i, x, y, id: 'peca' + i, acao: 'peca_' + i, raio: 24, rotulo: 'Cavar', brilho: true })); VA.salvar(); VA.ui.aviso('Missão: Um boneco sem nariz'); return VA.ui.falar([MILA('São três montinhos de neve com uma pontinha pra fora: um no píer norte do porto, um no lago de gelo do outro lado, e um ali embaixo, perto do gelo também. Eles brilham!')]);
  }
  async function peca(cena, i) { const f = fl(); f.bonecoPecas = f.bonecoPecas || []; if (f.bonecoPecas.includes(i)) return; f.bonecoPecas.push(i); sumir(cena, 'peca' + i, 'peca_' + i); VA.sfx('item'); VA.combate.flutuar(cena, cena.player.x, cena.player.y - 30, 'Achou!', '#ffe08a', true); await VA.ui.falar([`Embaixo da neve: ${PECAS[i][2]}.`]); const o = cena.objs.boneco; if (o) o.setTexture('c4_boneco' + Math.min(2, f.bonecoPecas.length)); VA.ui.aviso(f.bonecoPecas.length >= 3 ? 'Leve tudo para a Mila' : `Partes do boneco: ${f.bonecoPecas.length}/3`); VA.salvar(); }
  async function ivo(cena) {
    const f = fl(), bom = (f.rep || 0) >= 4, p = VA.premios.preco('pocao_forte', bom ? 40 : 60), q = bom ? 25 : 35;
    const v = await VA.ui.falar([IVO(bom ? 'Os amigos da cidade! Pra vocês, preço de amigo.' : 'Poções! Sopas! Vidros coloridos! Tudo do bom!', [{ t: `Poção Forte (${p} de ouro)`, v: 'pocao_forte' }, { t: `Caldo do Mar (${q} de ouro)`, v: 'caldo_mar' }, ...(VA.venda.pode() ? [{ t: 'Vender comida e poções', v: 'vender' }] : []), { t: 'Só olhando', v: 'n' }])]); if (v === 'vender') { await VA.venda.abrir({ nome: 'Ivo', tipo: 'consumivel' }); return null; } if (v !== 'pocao_forte' && v !== 'caldo_mar') return null;
    const custo = v === 'pocao_forte' ? p : q; if (VA.estado.ouro < custo) { VA.sfx('negado'); return VA.ui.falar([IVO('Falta ouro aí. Volta quando tiver mais.')]); }
    if (!VA.inv.dar(v)) return VA.ui.falar([IVO('Sua mochila está mais cheia que a minha banca!')]); VA.estado.ouro -= custo; VA.sfx('moeda'); VA.ui.atualizarHud(VA.estado, cena.def.nome); VA.ui.aviso('Comprou: ' + VA.ITENS[v].nome); return null;
  }
  const solta = (n, l) => async () => VA.ui.falar([F(n[0], n[1], l[(Math.random() * l.length) | 0])]);
  Object.assign(H.falas, {
    vera, observatorio: portaObs, castelo_porta: portaCastelo, aldric, zarpar, olga, mila, ivo, eloi: observatorio,
    crianca: solta(['crianca1', 'Criança'], ['Tô no pique! Não posso falar!', 'O General Nariz é o chefe da gente!', 'Aposto que você não corre mais que eu.']), pescadora: solta(['pescadora', 'Pescadora'], ['Shhh. Peixe do norte tem ouvido fino.', 'Pesquei uma bota ontem. Do pé esquerdo. Semana passada foi a do direito.']), ferreiro: solta(['ferreiro', 'Ferreiro'], ['Ferro frio não perdoa, ferro quente não espera.', 'Trinta ferraduras por dia. E aqui quase não tem cavalo. Não pergunta.']), menestrel: solta(['menestrel', 'Menestrel'], ['Essa é a balada do homem que discutiu com o inverno. Ele perde no final.', 'Aceito moedas, pão quente ou aplausos. Nessa ordem.']), dama: solta(['dama', 'Moradora'], ['Dizem que o Imperador usa luva até pra dormir. Até ele sente frio.', 'O baile de inverno foi proibido. Todo mundo dançou em casa.']), mercador: solta(['mercador', 'Mercador'], ['Peixe fresco! Fresco não, congelado. Mas congelado hoje!', 'Tryburg? Boa praça. Vendi um urso empalhado lá. Pro mesmo homem, duas vezes.']), conversa: solta(['nortenho2', 'Morador'], ['Dizem que a Olga dá pão escondido. Eu não ouvi nada.', 'A gente estava falando de você. Bem! Quase tudo bem.']), nobre: solta(['dama', 'Nobre'], ['Nunca vi o Imperador rir. Nem uma vez.', 'Esse tapete tem três quilômetros se você contar as voltas. Eu contei.']),
    banca_olga: olga, boneco: () => VA.ui.falar([fl().bonecoFeito ? 'O General Nariz encara o horizonte, vigilante.' : 'Um boneco de neve sem nariz, sem cachecol e sem chapéu. Que tristeza.']), fonte_gelo: () => VA.ui.falar(['A fonte congelou no meio de um pulo de água. Tem moedas presas no gelo, e um peixe, que parece bem.']),
    placa_porto: () => VA.ui.falar(['"PORTO CINZA, capital de Nothingland."', 'Em frente: praça, observatório e castelo. À direita da praça: o porto.']), estatua: () => VA.ui.falar(['"ALDRIC, IMPERADOR DE NOTHINGLAND. Trouxe a ordem." Alguém escreveu embaixo, com carvão: "e o frio".']),
    imperial: solta(['imperial', 'Guarda imperial'], ['A ponta da espada para baixo, por favor.', 'Às nove da noite o sino toca e o portão fecha.', 'Eu não sinto os pés desde outubro.']), nortenho1: solta(['nortenho1', 'Moradora'], ['Dizem que o navio da caveira bate de noite. Tum. Tum. Meu marido diz que é o casco. Meu marido é surdo.', 'Bom frio pra você!']), nortenho2: solta(['nortenho2', 'Morador'], ['Hoje tá quente. Dá até pra sentir o nariz.', 'O Elói não sai daquela torre há trinta anos. Está esperando visita.']), nortenho3: solta(['nortenho3', 'Vigia da rua'], ['A Dona Olga dá pão escondido. Eu? Eu não vi nada. Tava com a boca cheia.', 'Já varri neve até a primavera uma vez. Gritei o nome errado.']), nortenho4: solta(['nortenho1', 'Marinheira'], ['Mar fechado. Quem sair hoje, sai pra brigar com ele.', 'Aquele navio da caveira espera alguém. Navio sabe esperar.']),
  });
  for (let i = 0; i < 3; i++) { H.falas['edito_' + i] = (c) => edito(c, i); H.falas['farol_' + i] = (c) => farol(c, i); H.falas.farol_lampada = lampada; H.falas.farol_diario = () => VA.ui.falar([['Diário do faroleiro: "Noite 1. A névoa bateu na porta. Bateu mesmo. Três vezes. Educada."', 'Diário do faroleiro: "Noite 9. Os homens que o mar levou sobem a escada. Não querem briga. Querem luz."', 'Diário do faroleiro: "Noite 30. O freguês da mesa do canto veio me visitar. Perguntou como se apaga um farol. Rimos muito."'][fl().farolAtual || 0]]); H.falas['peca_' + i] = (c) => peca(c, i); } for (let i = 0; i < 10; i++) H.falas['casa_' + i] = (c) => casa(c, i);

  // ---------- falas do grupo e do Youssef ----------
  const falaAntes = H.falaCap2;
  H.falaCap2 = function (c) {
    const f = fl(), m = VA.cena && VA.cena.mapaId; let L = null;
    if (f.prologo && (m === 'guilda' || m === 'tryburg')) L = { templario: 'Eu achei um mapa do meu velho mosteiro. Vou voltar lá e reconstruir uma parede por vez.', paladina: 'O rei me chamou pra guarda dele. Eu disse que o Troy vem junto. Ele aceitou.', barbaro: 'Tem uma praça inteira no norte me esperando. Vou andar até lá. A pé. É assim que profeta faz.', pirata: 'Comprei um navio. Barato demais. Tem uma caveira vermelha na vela. ...Não faz essa cara.', anao: 'Vou abrir a mina do meu clã. Devagar. E cantando.' };
    else if (m === 'nothing') L = f.c4 >= 5 ? { templario: 'Ele tem as três chaves. Rápido, para o píer.', paladina: 'Aguenta, Tryburg.', barbaro: 'Eu devia ter acertado o joelho dele.', pirata: 'Mais quieto por dentro. É isso. Que esquisito.', anao: 'Barco. Claro. Tinha que ser barco.' } : { templario: 'Leis até para respirar. O mosteiro era mais animado.', paladina: 'O Troy está seguindo o cheiro. Olha as pegadas na neve.', barbaro: 'Eles me olham estranho. Eu gosto.', pirata: 'Porto bonito. Triste, mas bonito.', anao: 'Muralha bem feita. Neve demais. Nota sete.' };
    else if (m === 'cais') L = { templario: 'Três faróis. Três luzes. Vamos.', paladina: 'Fica perto do Troy. Ele não erra.', barbaro: 'Fantasma se bate como? Com força?', pirata: 'Eu conheço esse cais. Aprendi a nadar aqui. Empurrado.', anao: 'Se eu cair na água, ninguém conta pro meu clã.' };
    return L ? VA.ui.falar([F(c, curto(c), L[c])]) : falaAntes(c);
  };
  const youAntes = H.youssefCap2;
  H.youssefCap2 = function (cena) { if (!fl().prologo) return youAntes(cena); return VA.ui.falar([YOU(['Guilda Speratum. Ainda erro quando atendo a porta. "Taverna do... guilda! Guilda!"', 'O retrato ficou bom. O anão piscou, mas ficou bom.', 'Eles ainda ficam uns dias. Aproveita. Depois, cada um tem uma estrada.'][(Math.random() * 3) | 0])]); };
  const quadroAntes = H.falas.quadro_grupo; H.falas.quadro_grupo = function (cena) { return fl().prologo ? VA.ui.falar(['Cinco heróis e um cachorro. No cantinho, em tinta dourada: "Speratum".']) : quadroAntes(cena); };

  VA.missoesSecundarias.push((f) => { const l = []; if (f.q_pao === 1) l.push({ nome: 'O pão da Dona Olga', passo: (f.paes || []).length >= 3 ? 'Volte até a Dona Olga, no mercado.' : 'Bata na casa marrom do canto oeste, na vermelha lá de cima e na azul perto do lago congelado.', prog: `${(f.paes || []).length}/3` }); if (f.bonecoMissao && !f.bonecoFeito) l.push({ nome: 'Um boneco sem nariz', passo: (f.bonecoPecas || []).length >= 3 ? 'Leve tudo para a Mila.' : 'Procure montinhos de neve que brilham: um no píer norte do porto e dois no lago de gelo, a sudoeste.', prog: `${(f.bonecoPecas || []).length}/3` }); return l; });
})();
