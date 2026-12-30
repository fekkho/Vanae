// VANAE — Capítulo 4: Porto Cinza (com o castelo do Imperador), observatório, sala do trono,
// Cais Velho e o interior dos faróis.
(function () {
  const VA = window.VA, P = VA.pintor, PAL = P.PAL;
  const { grupo, espalhar, fechar, salas } = VA.mapas34;

  // ---------- paletas dos interiores ----------
  PAL.observatorio = Object.assign({}, PAL.neve, { m: ['#3a2438', '#50324a', '#6a445a', '#85586a', '#a87684'], mb: '#26182a', p: ['#241f48', '#2f2a5c', '#3c3672', '#4e4888', '#6c66a8'], pb: '#1a1636',
    parede: ['#1c2148', '#262c5e', '#323a76', '#424c90', '#6a76b8'], topo: ['#0e1028', '#14183a', '#2c3468'], t: ['#1c2658', '#26347a', '#34469a', '#c8a050', '#f0d080'] });
  PAL.trono = Object.assign({}, PAL.neve, { p: ['#5e6680', '#747d98', '#8b94ae', '#a4acc2', '#c8cedc'], pb: '#4a5068', t: ['#5c1424', '#821e30', '#a42c3c', '#d49a34', '#f0c454'], parede: ['#2c3350', '#3e4664', '#525c7c', '#6c7694', '#98a2b8'], topo: ['#161a30', '#1e2440', '#3e4664'] });
  PAL.farol = Object.assign({}, PAL.cais, { p: ['#4a4a62', '#5e5f78', '#74768e', '#8c90a4', '#b0b4c2'], pb: '#383a52', m: ['#4a3024', '#64422e', '#80583c', '#9c7250', '#bc9470'], mb: '#33201a', parede: ['#6c6a7c', '#8a8896', '#a8a6ac', '#c4c0be', '#e4dfd4'], topo: ['#1c1c34', '#262846', '#4a4a68'] });

  // ==================== Porto Cinza ====================
  VA.mapas.nothing = function (est) {
    const f = est.flags, W = 74, H = 84, m = P.grade(W, H, 'n');
    if (!f.noth2) { f.noth2 = true; if (est.mapa === 'nothing') est.y += 416; } // a cidade cresceu para o norte: ajusta quem salvou lá
    P.caixa(m, 0, 0, W - 1, 3, 'P'); P.caixa(m, 0, 0, 1, 69, 'P'); P.caixa(m, 58, 0, 59, 24, 'P'); P.caixa(m, 0, 67, W - 1, 69, 'P');
    P.caixa(m, 60, 0, W - 1, 72, 'w'); P.bola(m, 68, 78, 9, 8, 'w'); P.caixa(m, 57, 32, 59, 68, 'k'); // mar e beira do porto
    P.caixa(m, 2, 26, 60, 28, 'w'); // canal do castelo
    P.caixa(m, 35, 67, 36, 69, 'k'); // passagem do portão
    P.caixa(m, 22, 21, 49, 25, 'k'); P.bola(m, 35.5, 49, 14, 9.5, 'k'); // pátio e praça
    const rua = (pts, l) => P.trilha(m, pts, l, 'k', 'n');
    P.caixa(m, 34, 72, 37, H - 1, 'd'); P.caixa(m, 35, 70, 36, 71, 'd'); rua([[36, 66], [36, 54]], 4); P.trilha(m, [[36, 41], [36, 21]], 4, 'k');
    rua([[48, 50], [58, 50]], 4); rua([[23, 50], [6, 51]], 3); rua([[12, 51], [12, 60], [34, 61]], 2); rua([[34, 39], [5, 39]], 2); rua([[36, 39], [57, 39]], 2); rua([[42, 53], [40, 57], [41, 62], [46, 62]], 2); rua([[57, 57], [53, 57]], 2); rua([[12, 58], [6, 58]], 2);
    rua([[12, 39], [12, 23], [24, 23]], 2); rua([[48, 23], [54, 23], [54, 12], [48, 9]], 2); P.caixa(m, 11, 26, 12, 28, 'm'); // caminho do jardim, com ponte de madeira
    P.caixa(m, 60, 53, 69, 55, 'm'); P.caixa(m, 60, 38, 66, 39, 'm');
    P.bola(m, 22, 64.5, 5, 1.6, 'i'); P.bola(m, 52, 62, 4.6, 2.8, 'i'); P.bola(m, 8, 14, 4.6, 3, 'i');
    const r = VA.rng(31), objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex)), vago = (x, y, larg, alto) => objetos.push({ gente: true, x, y, larg: larg || 22, alto });

    // --- castelo e pátio ---
    O('c4_castelo', 576, 344, { solido: [396, 64], larg: 215, alto: 270, luzes: [[202, 176, 60], [202, 240, 70], [30, 150, 34], [374, 150, 34], [202, 100, 40], [62, 194, 46], [330, 194, 46]], acao: 'castelo_porta', ay: 346, raio: 26, rotulo: 'Entrar' });
    [[516, 356], [636, 356], [536, 480], [616, 480]].forEach(([x, y]) => O('c4_braseiro', x, y, { solido: [16, 6], larg: 22, luzes: [[14, 10, 80]] }));
    [[440, 392], [712, 392]].forEach(([x, y], i) => O('c4_estatua', x, y, { solido: [26, 10], larg: 30, acao: 'estatua', raio: 24, rotulo: 'Olhar' }));
    [[480, 366], [672, 366], [400, 372], [752, 372], [530, 560], [622, 560], [530, 632], [622, 632]].forEach(([x, y]) => O('c4_bandeira', x, y, { solido: [8, 4], larg: 18, alto: 40 }));
    O('c4_poco', 860, 180, { solido: [26, 10], larg: 26 }); O('c4_lenha', 170, 380, { solido: [26, 6], larg: 24 });

    // --- portão da cidade ---
    O('c4_portao', 576, 1120, { solidos: [[0, 30, 66, 64], [110, 30, 66, 64]], larg: 96, alto: 110, luzes: [[20, 42, 40], [156, 42, 40]] });
    O('placa', 640, 1238, { solido: [8, 4], acao: 'placa_porto', raio: 18, rotulo: 'Ler' }); [[470, 1176, 0], [656, 1180, 1], [512, 1248, 2]].forEach(([x, y, i]) => O('c4_edito', x, y, { id: 'edito' + i, solido: [18, 4], acao: 'edito_' + i, raio: 20, rotulo: 'Ler', larg: 30, alto: 30 }));

    // --- sobrados ---
    const casa = (k, x, y, ac) => O('c4_casa' + k, x, y, { solido: [64, 34], larg: 58, alto: 138, luzes: [[20, 74, 28], [64, 74, 28], [42, 50, 24], [k % 2 ? 55 : 27, 112, 34]], acao: ac, ax: x + (k % 2 ? -14 : 14), ay: y - 2, raio: 16, rotulo: ac && 'Bater' });
    casa(0, 80, 784, 'casa_0'); casa(1, 186, 782, 'casa_1'); casa(2, 292, 778, 'casa_2'); casa(3, 100, 916, 'casa_3'); casa(1, 292, 946, 'casa_4'); casa(0, 400, 962, 'casa_5'); casa(2, 800, 766, 'casa_6'); casa(3, 886, 766, 'casa_7'); casa(0, 748, 974, 'casa_8'); casa(1, 860, 896, 'casa_9');
    casa(3, 70, 608); casa(1, 156, 600); casa(0, 242, 608); casa(2, 330, 598); casa(3, 432, 606); casa(1, 716, 606);
    O('c4_observatorio', 820, 612, { solido: [84, 46], larg: 90, alto: 150, luzes: [[31, 92, 40], [83, 92, 40]], acao: 'observatorio', ay: 608, raio: 22, rotulo: 'Entrar' });

    // --- praça, mercado e oficina ---
    O('c4_fonte', 576, 808, { solido: [46, 14], larg: 40, acao: 'fonte_gelo', raio: 30, rotulo: 'Olhar' });
    O('c4_banca0', 446, 788, { solido: [48, 12], larg: 40, acao: 'banca_olga', raio: 30, ay: 792 }); O('c4_banca2', 452, 862, { solido: [48, 12], larg: 40 }); O('c4_banca1', 710, 848, { solido: [48, 12], larg: 40 });
    O('c4_braseiro', 508, 770, { solido: [16, 6], larg: 22, luzes: [[14, 10, 70]] }); O('c4_braseiro', 676, 744, { solido: [16, 6], larg: 22, luzes: [[14, 10, 70]] });
    O('c4_forja', 200, 912, { solidos: [[4, 34, 64, 24]], larg: 48, alto: 70, luzes: [[36, 48, 90]] }); O('c4_lenha', 154, 914, { solido: [26, 6], larg: 20 });
    O('c4_poco', 364, 838, { solido: [26, 10], larg: 26 }); O('c4_varal', 210, 1010, { solidos: [[2, 28, 4, 4], [50, 28, 4, 4]], larg: 34 }); O('c4_treno', 340, 900, { solido: [32, 6], larg: 26 }); O('c4_treno', 700, 930, { solido: [32, 6], larg: 26 });
    [[528, 1056], [624, 1056], [528, 986], [624, 986], [400, 700], [752, 700], [500, 660], [652, 660], [900, 640], [930, 746], [930, 916], [240, 792], [130, 792], [220, 964], [206, 616], [380, 616], [190, 420], [866, 330]].forEach(([x, y]) => O('c4_poste', x, y, { solido: [6, 4], luzes: [[8, 10, 72]] }));

    // --- porto ---
    O('c4_navio_rubra', 1060, 808, { larg: 110, alto: 160, id: 'rubra', luzes: [[140, 90, 60]] }); if (!(f.c4 > 5) || f.prologo) O('c4_navio', 1090, 604, { larg: 110, alto: 160, luzes: [[140, 90, 50]] }); // do cap. 4 até o fim do prólogo, o navio está em Tryburg
    O('c4_caixas', 936, 836, { solido: [36, 12], larg: 34 }); O('barril', 948, 940, { solido: [12, 6] }); O('barril', 928, 948, { solido: [12, 6] }); O('c4_rede', 940, 666, { solido: [28, 4] }); O('c4_caixas', 936, 1020, { solido: [36, 12], larg: 34 }); O('c4_caixas', 1030, 890, { solido: [30, 8], larg: 34 });

    // --- boneco de neve da Mila ---
    O('c4_boneco' + (f.bonecoFeito ? 3 : Math.min(3, (f.bonecoPecas || []).length)), 760, 1022, { id: 'boneco', solido: [16, 5], acao: 'boneco', raio: 20, rotulo: 'Olhar', larg: 30 });
    if (f.c4 >= 2 && f.bonecoMissao && !f.bonecoFeito) VA.BONECO.forEach(([x, y], i) => { if (!(f.bonecoPecas || []).includes(i)) O('c4_monte' + i, x, y, { id: 'peca' + i, acao: 'peca_' + i, raio: 24, rotulo: 'Cavar', brilho: true }); });

    [[576, 1138], [842, 640], [790, 1012], [760, 1040], [576, 1296], [576, 900]].forEach(([x, y]) => vago(x, y)); vago(640, 1238, 40, 30); vago(640, 1270, 34, 20); [[508, 1136], [644, 1136]].forEach(([x, y]) => { vago(x, y, 46, 40); vago(x, y + 40, 40, 20); }); VA.BONECO.forEach(([x, y]) => vago(x, y, 34, 30)); // guardas do portão e partes do boneco sempre à vista
    const pinho = (x, y, q) => { const v = q(); return { tex: 'c4_pinho' + (v < 0.45 ? 0 : v < 0.8 ? 1 : 2), x, y, solido: [8, 5], larg: 21, alto: 24 }; };
    espalhar(m, objetos, r, 260, 'n', 1, pinho, [0, 71, 60, 83]); espalhar(m, objetos, r, 110, 'n', 1, pinho, [2, 30, 58, 66]); espalhar(m, objetos, r, 210, 'n', 1, pinho, [2, 5, 57, 25]);
    espalhar(m, objetos, r, 100, 'n', 0, (x, y, q) => (q() < 0.6 ? { tex: 'c4_moita', x, y, solido: [18, 4] } : { tex: 'c4_pedra', x, y, solido: [18, 5] }));

    // --- gente: cada um com seu afazer (js/moradores.js) ---
    const N = (id, char, x, y, dir, fala, ex) => Object.assign({ id, char, x, y, dir, fala }, ex), V = (id, char, x, y, dir, fala, ex) => N(id, char, x, y, dir, fala, Object.assign({ civil: true }, ex));
    const npcs = [
      f.c4 >= 2 ? N('vera', 'vera', 540, 1136, 'down', 'vera') : N('vera', 'vera', 576, 1138, 'down', 'vera'),
      N('g1', 'imperial', 508, 1132, 'down', 'imperial'), N('g2', 'imperial', 644, 1132, 'down', 'imperial'), N('g3', 'imperial', 540, 362, 'down', 'imperial'), N('g4', 'imperial', 612, 362, 'down', 'imperial'),
      N('ivo', 'ivo', 452, 840, 'up', 'ivo'), N('olga', 'olga', 446, 768, 'down', 'olga', { raio: 34 }), N('mila', 'mila', 790, 1012, 'left', 'mila'),
      V('pt1', 'imperial', 440, 412, 'right', 'imperial', { rota: [[440, 412, 1600], [712, 412, 1600]], vel: 26 }), V('pt2', 'imperial', 552, 690, 'up', 'imperial', { rota: [[552, 690, 900], [552, 430, 1400]], vel: 28 }),
      V('nt1', 'nortenho1', 330, 822, 'left', 'nortenho1', { rota: [[330, 822, 1200], [130, 830, 2200], [208, 822, 400], [208, 636, 1500], [208, 822, 200]], vel: 30, leva: 'saco' }),
      V('nt2', 'nortenho2', 528, 778, 'left', 'nortenho2', { tarefa: 'aquecer' }), V('nt6', 'dama', 490, 782, 'right', 'dama', { tarefa: 'aquecer' }),
      V('nt3', 'nortenho3', 398, 726, 'right', 'nortenho3', { tarefa: 'varrer', rota: [[398, 726, 2600], [430, 716, 2600], [420, 740, 2600]], vel: 18 }),
      V('nt4', 'nortenho1', 1080, 872, 'left', 'nortenho4', { rota: [[1080, 872, 1100], [940, 872, 100], [940, 984, 1500], [940, 872, 100]], vel: 34, leva: 'caixa' }), V('nt7', 'mercador', 724, 822, 'down', 'mercador'),
      V('nt8', 'pescadora', 1108, 884, 'right', 'pescadora', { tarefa: 'pescar' }), V('nt9', 'ferreiro', 234, 922, 'left', 'ferreiro', { tarefa: 'martelar' }), V('nt10', 'menestrel', 640, 740, 'down', 'menestrel', { tarefa: 'tocar' }),
      V('kd1', 'crianca1', 800, 1000, 'right', 'crianca', { rota: [[884, 992, 0], [840, 1018, 0], [800, 992, 0], [840, 970, 0]], vel: 62, mini: true }), V('kd2', 'crianca2', 860, 980, 'right', 'crianca', { rota: [[840, 970, 0], [884, 992, 0], [840, 1018, 0], [800, 992, 0]], vel: 58, mini: true }),
      V('kd3', 'crianca3', 316, 1036, 'right', 'crianca', { tarefa: 'bola', alvo: 'kd4', mini: true }), V('kd4', 'crianca2', 392, 1036, 'left', 'crianca', { tarefa: 'bola', alvo: 'kd3', mini: true }),
      V('cv1', 'dama', 690, 712, 'right', 'conversa', { tarefa: 'conversar' }), V('cv2', 'nortenho2', 712, 712, 'left', 'conversa', { tarefa: 'conversar' }), V('nt5', 'nortenho3', 540, 760, 'down', 'nortenho2'),
      V('nt11', 'nortenho1', 130, 656, 'right', 'nortenho1', { rota: [[130, 640, 1500], [470, 640, 1800], [300, 636, 700]], vel: 27 }), V('nt12', 'mercador', 880, 660, 'left', 'mercador', { rota: [[880, 640, 900], [640, 640, 1700]], vel: 29, leva: 'saco' }),
    ].filter((n) => !(n.civil && f.c4 === 4));
    if (f.prologo || f.c4 >= 5) npcs.push(V('nt13', 'nortenho3', 620, 900, 'up', 'nortenho3', { tarefa: 'varrer' }));
    const spawns = { portao: { x: 576, y: 1296, dir: 'up' }, praca: { x: 576, y: 886, dir: 'up' }, observatorio: { x: 820, y: 624, dir: 'down' }, castelo: { x: 576, y: 362, dir: 'down' }, porto: { x: 1040, y: 876, dir: 'left' }, pier: { x: 1000, y: 632, dir: 'left' } };
    npcs.push(...grupo(est, spawns.portao));
    return fechar('nothing', { nome: 'Porto Cinza', m, objetos, npcs, spawns, escuro: 'externo', clima: 'neve', gatilhos: [
      { tipo: 'evento', id: 'sair_nothing', x: 520, y: H * 16 - 10, w: 112, h: 10 }, { tipo: 'evento', id: 'portao_nothing', x: 548, y: 1142, w: 60, h: 14 }, { tipo: 'evento', id: 'pista0', x: 420, y: 800, w: 70, h: 80 }, { tipo: 'evento', id: 'pista1', x: 520, y: 812, w: 120, h: 40 }, { tipo: 'evento', id: 'pista2', x: 920, y: 836, w: 60, h: 80 }] }, 'neve',
    (g, D) => { // parapeitos da ponte grande
      const C = VA.arte34.PC; [542, 606].forEach((x) => { D.R(g, 'rgba(10,14,40,0.35)', x + 5, 412, 3, 58); D.R(g, C[1], x, 408, 5, 62); D.R(g, C[3], x, 408, 2, 62); D.R(g, '#ffffff', x, 408, 5, 1); for (let y = 412; y < 468; y += 9) D.R(g, C[0], x, y, 5, 1); });
      for (let y = 416; y < 464; y += 1) if (y > 456) D.R(g, 'rgba(10,14,40,0.25)', 547, y, 59, 1);
    });
  };
  VA.BONECO = [[1040, 630], [300, 1040], [262, 1092 - 40]]; // onde estão as três partes do boneco

  // ==================== Observatório por dentro ====================
  VA.mapas.observatorio = function (est) {
    const W = 24, H = 20, m = P.grade(W, H, 'P'), objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex));
    P.caixa(m, 2, 6, 21, 17, 'm'); P.caixa(m, 11, 18, 12, 19, 'm');
    O('ob_vidraca', 192, 95, { luzes: [[98, 50, 120], [150, 34, 70]], id: 'vidraca' }); O('ob_carta0', 58, 88, {}); O('ob_carta1', 326, 88, {});
    O('ob_estante0', 58, 122, { solido: [46, 12], larg: 30, acao: 'ob_livros', raio: 26, rotulo: 'Ler' }); O('ob_estante1', 326, 122, { solido: [46, 12], acao: 'ob_livros', raio: 26, rotulo: 'Ler' });
    O('ob_tapete', 192, 246, { plano: true }); O('ob_luneta', 214, 186, { solido: [58, 14], acao: 'telescopio', ax: 166, ay: 180, raio: 26, rotulo: 'Observar', luzes: [[62, 60, 60]] });
    O('ob_planetario', 74, 214, { solido: [24, 8], id: 'planetario', acao: 'ob_planetas', raio: 26, rotulo: 'Olhar', luzes: [[32, 32, 90]] });
    O('ob_espiral', 318, 236, { solido: [46, 10], acao: 'ob_escada', raio: 26, rotulo: 'Olhar' }); O('ob_mesa', 300, 278, { solido: [70, 12], acao: 'ob_mapa', raio: 30, rotulo: 'Olhar', luzes: [[70, 4, 80]] });
    O('ob_globo', 56, 272, { solido: [16, 6], acao: 'ob_globo', raio: 22, rotulo: 'Girar' }); O('ob_estante2', 110, 118, { solido: [46, 12], acao: 'ob_livros', raio: 26, rotulo: 'Ler' }); O('ob_gato0', 128, 262, { id: 'gato', acao: 'ob_gato', raio: 20, rotulo: 'Fazer carinho' });
    const f = est.flags, spawns = { porta: { x: 192, y: 292, dir: 'up' } };
    const npcs = [{ id: 'eloi', char: 'eloi', x: 230, y: 214, dir: 'down', fala: 'eloi', raio: 26, rota: f.c4 === 3 ? null : [[230, 214, 3200], [262, 262, 2600], [120, 214, 2200], [120, 146, 2400], [120, 214, 300]], vel: 26, tarefa: 'ler' }, ...grupo(est, spawns.porta)];
    return fechar('observatorio', { nome: 'Observatório de Porto Cinza', m, objetos, npcs, spawns, escuro: 'interno', semTroy: false, gatilhos: [{ tipo: 'saida', x: 176, y: 308, w: 32, h: 12, alvo: ['nothing', 'observatorio'] }] }, 'observatorio');
  };

  // ==================== Sala do trono ====================
  VA.mapas.castelo = function (est) {
    const W = 32, H = 32, m = P.grade(W, H, 'P'), objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex));
    P.caixa(m, 3, 7, 28, 29, 'p'); P.caixa(m, 14, 30, 17, 31, 'p'); P.caixa(m, 14, 9, 17, 31, 't'); P.caixa(m, 11, 8, 20, 11, 't');
    [[82, 104, 0], [146, 104, 1], [366, 104, 0], [430, 104, 1]].forEach(([x, y, k]) => O('tr_vitral' + k, x, y, { luzes: [[17, 30, 70]] })); [[196, 104], [316, 104]].forEach(([x, y]) => O('tr_bandeira', x, y, {}));
    O('tr_trono', 256, 160, { solido: [62, 22], luzes: [[36, 40, 100]] });
    [220, 340, 460].forEach((y) => [112, 400].forEach((x) => O('tr_coluna', x, y, { solido: [24, 8] })));
    [[200, 176], [312, 176], [176, 300], [336, 300], [176, 420], [336, 420]].forEach(([x, y]) => O('c4_braseiro', x, y, { solido: [16, 6], luzes: [[14, 10, 110]] }));
    const spawns = { porta: { x: 256, y: 466, dir: 'up' } }, N = (id, char, x, y, dir, fala, ex) => Object.assign({ id, char, x, y, dir, fala }, ex);
    const npcs = [N('aldric', 'aldric', 256, 176, 'down', 'aldric', { raio: 34 }), N('tg1', 'imperial', 216, 200, 'right', 'imperial'), N('tg2', 'imperial', 296, 200, 'left', 'imperial'), N('tg3', 'imperial', 208, 440, 'down', 'imperial'), N('tg4', 'imperial', 304, 440, 'down', 'imperial'),
      N('tn1', 'dama', 92, 250, 'right', 'nobre', { tarefa: 'conversar' }), N('tn2', 'mercador', 114, 250, 'left', 'nobre', { tarefa: 'conversar' }), N('tn3', 'dama', 430, 230, 'down', 'nobre', { rota: [[430, 230, 2400], [430, 400, 2400]], vel: 24 }), N('tn4', 'nortenho3', 80, 400, 'down', 'nobre', { tarefa: 'varrer', rota: [[80, 400, 3000], [84, 340, 3000]], vel: 18 }), ...grupo(est, spawns.porta)];
    return fechar('castelo', { nome: 'Castelo de Nothingland', m, objetos, npcs, spawns, escuro: 'interno', gatilhos: [{ tipo: 'saida', x: 224, y: 500, w: 64, h: 12, alvo: ['nothing', 'castelo'] }] }, 'trono');
  };

  // ==================== Cais Velho ====================
  VA.mapas.cais = function (est) {
    const f = est.flags, W = 56, H = 42, m = P.grade(W, H, 'w');
    P.caixa(m, 0, 0, W - 1, 5, 'g'); P.caixa(m, 0, 6, W - 1, 25, 'k'); P.caixa(m, 0, 6, 3, 25, 'g'); P.caixa(m, 52, 6, W - 1, 25, 'g');
    [5, 50].forEach((x) => { P.bola(m, x, 31, 8.4, 6.6, 's'); P.bola(m, x, 31, 6.6, 5, 'g'); P.trilha(m, [[x, 24], [x, 33]], 3, 'd', 'gs'); P.bola(m, x, 33, 3.4, 1.8, 'k'); }); // pontas de terra dos faróis
    P.bola(m, 28, 12.6, 6.4, 2.6, 'g'); P.trilha(m, [[28, 13], [28, 18]], 2, 'k'); P.trilha(m, [[50, 19], [56, 19]], 3, 'd', 'g'); // à direita, a estrada que vem de Tryburg
    P.caixa(m, 17, 26, 19, 34, 'm'); P.caixa(m, 27, 26, 29, 38, 'm'); P.caixa(m, 37, 26, 39, 34, 'm');
    const objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex)), r = VA.rng(9);
    [[120, 130], [250, 126], [650, 126], [780, 130]].forEach(([x, y]) => O('c4_armazem', x, y, { solido: [92, 40], larg: 70, alto: 90, luzes: [[52, 24, 30]] }));
    VA.FAROIS.forEach(([x, y], i) => { const on = (f.farois || []).includes(i) || f.c4 >= 7; O(on ? 'c4_farol_on' : 'c4_farol', x, y, { id: 'farol' + i, solido: [56, 20], acao: 'farol_' + i, ay: y + 2, raio: 24, rotulo: 'Entrar', larg: 44, alto: 190, luzes: on ? [[48, 38, 190], [48, 184, 50]] : [[48, 184, 26]] }); });
    [[190, 180], [700, 184], [330, 130], [570, 132], [196, 400], [700, 400]].forEach(([x, y], i) => O(i % 2 ? 'c4_caixas' : 'c4_rede', x, y, { solido: [30, 8], larg: 34 }));
    [[220, 190], [676, 196], [336, 400], [560, 400], [288, 520], [600, 520]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 6] }));
    [[300, 210], [596, 210], [300, 404], [596, 404]].forEach(([x, y]) => O('poste', x, y, { solido: [6, 4], luzes: [[6, 8, 60]] }));
    O('c4_navio', 560, 652, { larg: 100, alto: 150, luzes: [[140, 90, 50]] }); O('c3_barco', 232, 490, {}); O('c3_barco', 676, 480, {}); O('c3_barco', 392, 540, {});
    [[30, 540], [140, 470], [752, 470], [864, 544], [40, 440], [850, 440]].forEach(([x, y], i) => O(i % 2 ? 'c3_pedra' : 'c3_moita', x, y, { solido: [16, 4], larg: 20 }));
    espalhar(m, objetos, r, 120, 'g', 0, (x, y, q) => ({ tex: 'c3_arvore' + (q() < 0.5 ? 0 : 1), x, y, solido: [9, 5], larg: 24, alto: 22 }), [0, 1, W - 1, 24]);
    const spawns = { navio: { x: 456, y: 590, dir: 'up' }, cidade: { x: 456, y: 250, dir: 'down' }, leste: { x: 868, y: 306, dir: 'left' }, arena: { x: 456, y: 390, dir: 'up' } }; VA.FAROIS.forEach(([x, y], i) => { spawns['farol' + i] = { x, y: y + 16, dir: 'down' }; });
    return fechar('cais', { nome: 'Cais Velho de Tryburg', m, objetos, npcs: grupo(est, spawns.navio), spawns, escuro: 'externo', clima: 'nevoa', gatilhos: [{ tipo: 'evento', id: 'sair_cais', x: 0, y: 200, w: 8, h: 200 }, { tipo: 'evento', id: 'sair_cais', x: W * 16 - 8, y: 200, w: 8, h: 200 }] }, 'cais');
  };
  VA.FAROIS = [[88, 540], [808, 540], [456, 214]];

  // ==================== dentro de um farol ====================
  // embaixo a casa do faroleiro, no meio a escada, em cima a sala da lâmpada (onde os afogados aparecem)
  VA.mapas.farol = function (est) {
    const f = est.flags, i = f.farolAtual || 0, on = (f.farois || []).includes(i) || f.c4 >= 7, W = 24, H = 44, m = P.grade(W, H, 'v'), objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex));
    P.caixa(m, 5, 32, 18, 40, 'm'); P.caixa(m, 11, 41, 12, 42, 'm'); P.caixa(m, 10, 20, 13, 31, 'p'); P.caixa(m, 2, 7, 21, 18, 'p'); P.caixa(m, 10, 19, 13, 19, 'p'); [[2, 7], [21, 7], [2, 18], [21, 18]].forEach(([x, y]) => { m[y][x] = 'v'; }); salas(m); P.caixa(m, 11, 41, 12, 43, 'm');
    O('fa_escada', 192, 516, { plano: true });
    [[84, 106], [150, 106], [234, 106], [300, 106]].forEach(([x, y]) => O('fa_vidro', x, y, {}));
    O(on ? 'fa_lampada_on' : 'fa_lampada', 192, 196, { id: 'lampada', solido: [52, 18], acao: 'farol_lampada', ay: 200, raio: 34, rotulo: on ? 'Olhar' : 'Acender', luzes: on ? [[36, 48, 260]] : [] });
    [[62, 160], [322, 160], [62, 282], [322, 282]].forEach(([x, y]) => O('c4_poste', x, y, { solido: [6, 4], luzes: [[8, 10, 90]] }));
    O('fa_oleo', 110, 140, { solido: [14, 6] }); O('fa_oleo', 128, 136, { solido: [14, 6] }); O('fa_cordas', 280, 140, { solido: [24, 6] });
    O('fa_cama', 106, 566, { solido: [30, 36], luzes: [] }); O('mesa', 252, 560, { solido: [40, 14], luzes: [[38, 7, 90]] });
    if (i === 0) { O('fa_cordas', 268, 636, { solido: [24, 6] }); O('fa_oleo', 104, 640, { solido: [14, 6] }); } else if (i === 1) { O('c4_rede', 262, 640, { solido: [26, 4] }); O('barril', 104, 636, { solido: [12, 6] }); O('barril', 120, 642, { solido: [12, 6] }); } else { O('ob_estante0', 266, 548 - 6, { solido: [46, 12] }); O('ob_globo', 104, 640, { solido: [16, 6] }); }
    O('c3_pagina', 214, 548, { acao: 'farol_diario', raio: 20, rotulo: 'Ler' });
    const spawns = { porta: { x: 192, y: 650, dir: 'up' }, lampada: { x: 192, y: 262, dir: 'up' } };
    return fechar('farol', { nome: ['Farol do Oeste', 'Farol do Leste', 'Farol do Morro'][i], m, objetos, npcs: grupo(est, spawns.porta), spawns, escuro: 'interno', gatilhos: [{ tipo: 'saida', x: 176, y: 676, w: 32, h: 12, alvo: ['cais', 'farol' + i] }] }, 'farol');
  };
})();
