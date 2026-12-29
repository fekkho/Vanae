// VANAE — Ato I, Capítulo 2: os cenários. serpiah (a vila e o trigal), moinho e moinho2 (os dois andares), evergard (a cidade e o torneio).
// flags.a2 = passo do capítulo (a lista está no topo de js/ato1-cap2.js). Depois do fim (a2fim) os lugares continuam abertos.
(function () {
  const VA = window.VA, P = VA.pintor, M34 = VA.mapas34, C2 = (VA.c2 = VA.c2 || {});
  const passo = (est) => (est.flags.a2fim ? 99 : est.flags.a2 || 0);
  function nova(W, H, letra) { const q = VA.mapaKit.nova('c2', W, H, letra); q.a = (n) => (/^heroi_/.test(n) ? n : 'a2_' + n); const O = q.O; q.O = (tex, x, y, ex) => { const o = O(tex, x, y, ex); if (o.anima) { o.id = o.id || 'an_' + q.objetos.length; o.ritmo = Math.max(1, Math.round((o.ritmo || 180) / 90)); } return o; }; return q; } // ritmo em milésimos aqui; o jogo conta de 90 em 90
  // os quatro amigos, cada um no seu lugar. Quem você joga não aparece duas vezes
  const amigos = (q, est, l) => Object.entries(l).forEach(([c, [x, y, dir]]) => { if (c !== est.classe) q.N(c, x, y, dir, 'heroi_' + c); });
  const fechar = (id, est, nome, q, tema, spawns, ex, extra) => {
    const d = M34.fechar(id, Object.assign({ nome, m: q.m, objetos: q.objetos, npcs: q.npcs, spawns, escuro: 'externo' }, ex), tema, extra);
    d.grupo = false; d.semTroy = !(est.classe === 'paladina' || q.npcs.some((n) => n.id === 'paladina')); return d;
  };

  // ==================== SERPIAH ====================
  C2.CAMPO = [704, 470, 1010, 730]; // onde o Espantalho pode andar
  C2.POSTOS_ESP = [[760, 520], [950, 520], [760, 690], [950, 690], [856, 600]];
  C2.DORMEM = [ // [id, char, x, y, lado, x da cama, y da cama]: em pé no começo; depois, deitados na palha
    ['cota', 'cota', 470, 420, 'down', 396, 640], ['ceifeira', 'ceifeira', 690, 612, 'right', 440, 640], ['lavrador', 'lavrador', 596, 548, 'left', 484, 640],
    ['vovo', 'vovo2', 378, 574, 'right', 396, 702], ['moca', 'aldeao4', 300, 452, 'down', 440, 702], ['homem', 'aldeao2', 640, 420, 'down', 484, 702],
  ];
  VA.mapas.serpiah = function (est) {
    const p = passo(est), f = est.flags, q = nova(78, 60, 'g'), { m, O, N } = q, cortado = p >= 3, girando = p >= 6, noCama = p >= 4, acordou = !!f.a3fim || f.a3 >= 8; // no Capítulo 3 a quarta nota acorda todo mundo
    P.trilha(m, [[0, 36], [12, 35], [24, 34], [34, 33], [43, 34]], 3, 'd', 'g'); P.bola(m, 27, 34, 7, 4.4, 'd'); P.trilha(m, [[27, 31], [21, 27], [19, 26]], 2, 'd', 'g'); P.trilha(m, [[27, 31], [29, 27]], 2, 'd', 'g'); P.trilha(m, [[34, 33], [38, 29], [40, 26]], 2, 'd', 'g');
    P.trilha(m, [[41, 33], [48, 27], [54, 23], [56, 21]], 2, 'd', 'g'); P.caixa(m, 44, 29, 63, 46, 'd'); P.trilha(m, [[27, 37], [26, 47], [18, 49]], 2, 'd', 'g'); P.bola(m, 27, 42, 6, 4, 'd');
    // casas: as portas dão para os caminhos
    O('c2_casa0', 312, 418, { solido: [76, 40], larg: 60, alto: 80, acao: 'casa', ax: 312, ay: 424, raio: 18, rotulo: 'Bater', fumaca: noCama ? null : undefined });
    O('c2_padaria', 470, 402, { id: 'padaria', solido: [106, 44], larg: 74, alto: 86, acao: 'padaria', ax: 508, ay: 408, raio: 22, rotulo: 'Olhar' });
    O('c2_casa1', 644, 396, { solido: [76, 40], larg: 60, alto: 80, acao: 'casa', ay: 402, raio: 18, rotulo: 'Bater' });
    O('c2_casa2', 262, 786, { solido: [76, 40], larg: 60, alto: 80, acao: 'casa', ay: 792, raio: 18, rotulo: 'Bater' });
    O('c2_celeiro', 590, 812, { solido: [128, 50], larg: 86, alto: 96, acao: 'celeiro', ay: 818, raio: 26, rotulo: 'Olhar' });
    // o moinho no alto do morro: as pás ficam na frente da torre
    O('c2_moinho', 904, 356, { id: 'moinho', solido: [74, 40], larg: 80, alto: 140, acao: 'moinho', ay: 362, raio: 24, rotulo: 'Entrar', luzes: girando ? [[60, 85, 60]] : [] });
    O('c2_pas', 904, 307, Object.assign({ id: 'pas', prof: 357 }, girando ? { anima: ['c2_pas', 'c2_pas_1', 'c2_pas_2', 'c2_pas_3', 'c2_pas_4', 'c2_pas_5', 'c2_pas_6', 'c2_pas_7'], ritmo: 120 } : {}));
    O('hp_poco', 428, 548, { id: 'poco', solido: [36, 12], larg: 40, acao: 'poco', raio: 24, rotulo: 'Olhar' });
    O('c2_placa', 150, 532, { solido: [14, 5], acao: 'placa', raio: 22, rotulo: 'Ler' });
    O('carroca', 218, 590, { id: 'carroca', solido: [40, 8], acao: 'carroca', raio: 28, rotulo: 'Olhar', larg: 50 });
    // o toldo onde a Laysa cuida de quem dorme
    if (noCama) { O('c2_toldo', 440, 640, { solidos: [[6, 66, 4, 6], [122, 66, 4, 6]], larg: 80, alto: 60 }); C2.DORMEM.forEach(([, , , , , x, y], i) => O('c2_cama', x, y + 3, { solido: [26, 8], acao: 'cama' + i, raio: 20, rotulo: 'Olhar' })); }
    // trigal: antes, alto e dourado; depois da colheita, só os tocos e os feixes
    for (let y = 490; y <= 738; y += 15) for (let x = 716; x <= 1008; x += 33) {
      const xx = x + ((y / 15) & 1 ? 13 : 0), centro = Math.hypot((xx - 856) / 40, (y - 604) / 22) < 1, k = ((x * 7 + y) >> 3) & 1; if (centro) continue;
      if (cortado) O('c2_toco', xx, y, { plano: true, larg: 30, alto: 10 }); else O('c2_trigo' + k, xx, y, { id: 'trigo_' + xx + '_' + y, anima: [`c2_trigo${k}`, `c2_trigo${k}_1`, `c2_trigo${k}`, `c2_trigo${k}_2`], ritmo: 340 + ((x + y) % 5) * 30, larg: 30, alto: 16 });
    }
    if (p < 4 || p === 99) O('c2_espantalho', 856, 610, { id: 'espantalho', solido: [10, 5], larg: 30, acao: p !== 3 ? 'espantalho' : undefined, raio: 22, rotulo: 'Olhar' });
    if (cortado) [[690, 480], [1022, 484], [1026, 620], [690, 744], [1016, 748], [846, 760]].forEach(([x, y], i) => O(i % 3 === 2 ? 'c2_medas' : 'c2_feixe', x, y, { solido: [i % 3 === 2 ? 44 : 16, 8], larg: 30 }));
    [[700, 806], [740, 822]].forEach(([x, y]) => O('c2_medas', x, y, { solido: [46, 12], larg: 40, alto: 40 })); O('c2_barris', 700, 398, { solido: [40, 9], larg: 34 }); [[554, 398], [576, 404]].forEach(([x, y], i) => O(i ? 'a1_saco' : 'a1_saco_r', x, y, { solido: [14, 5] }));
    [[238, 432], [570, 446], [330, 800], [190, 800]].forEach(([x, y]) => O('hp_girassol', x, y, { solido: [6, 4] })); [[972, 440], [1040, 440]].forEach(([x, y]) => O('hp_horta', x, y, { solido: [50, 6], larg: 50 }));
    [[352, 500], [508, 500], [360, 594], [612, 500], [820, 392]].forEach(([x, y]) => O('cv_palha' + (p >= 4 ? 1 : 0), x, y, { solido: [8, 4], luzes: p >= 4 ? [[19, 25, 90]] : [] }));
    if (noCama) [[350, 700], [530, 700]].forEach(([x, y]) => O('cv_palha1', x, y, { solido: [8, 4], luzes: [[19, 25, 100]] }));
    // a cultura do trigo: arco na entrada, cata-ventos e o pomar
    O('cv_arco', 866, 480, { id: 'arco', solidos: [[4, 92, 16, 8], [72, 92, 16, 8]], larg: 60, alto: 90 }); [[286, 500], [536, 454], [690, 452], [1046, 560], [150, 640]].forEach(([x, y], i) => { const t = 'cv_cata'; O(t, x, y, { solido: [6, 4], larg: 24, anima: [0, 1, 2, 3].map((k) => t + ((k + i) % 4 ? '_' + ((k + i) % 4) : '')), ritmo: 150 }); });
    [[380, 836], [440, 852], [500, 836], [410, 894], [474, 900]].forEach(([x, y], i) => O('cv_macieira' + (i % 2), x, y, { solido: [10, 5], larg: 32, alto: 30 }));
    // gente
    if (!noCama || acordou) C2.DORMEM.forEach(([id, char, x, y, dir]) => N(char, x, y, acordou ? 'down' : dir, (acordou ? 'acorda_' : 'dorme_') + id, { id: (acordou ? 'w_' : 'z_') + id }));
    if (p >= 2) N('juca', noCama ? 540 : p === 2 ? 676 : 664, noCama ? 660 : 560, noCama ? 'left' : 'down', 'juca');
    if (p >= 1 && p < 99) N('laysa', noCama ? 440 : 392, noCama ? 668 : 588, noCama ? 'up' : 'up', 'laysa2');
    if (p >= 1 && p < 9) amigos(q, est, noCama ? { templario: [340, 660, 'right'], barbaro: [622, 566, 'down'], pirata: [262, 566, 'down'], anao: [842, 402, 'right'] } : { templario: [330, 470, 'left'], barbaro: [560, 580, 'right'], pirata: [250, 560, 'right'], anao: [470, 580, 'up'] });
    q.livre([856, 392, 60, 30], [470, 440, 90, 40], [170, 560, 160, 60], [90, 560, 100, 50], [600, 850, 110, 34], [262, 820, 60, 30], [860, 600, 200, 160]);
    q.mata(['cv_macieira0', 'cv_macieira1', 'cv_choupo'], 380, ['c3_moita', 'c3_moita_f']);
    const spawns = { oeste: { x: 118, y: 574, dir: 'right' }, moinho: { x: 904, y: 384, dir: 'down' }, campo: { x: 694, y: 560, dir: 'right' }, praca: { x: 440, y: 590, dir: 'down' }, carroca: { x: 230, y: 612, dir: 'up' } };
    return fechar('serpiah' + (cortado ? 1 : 0), est, 'Serpiah', q, 'trigal', spawns, { clima: p >= 1 && p < 8 ? 'nevoa' : 'folhas', gatilhos: [{ tipo: 'evento', id: 'a2_oeste', x: 96, y: 500, w: 12, h: 150 }, { tipo: 'evento', id: 'a2_campo', x: 704, y: 470, w: 306, h: 262 }] });
  };

  // ==================== MOINHO VELHO: embaixo ====================
  C2.ESTEIRAS = { moinho: [], moinho2: [] };
  VA.mapas.moinho = function (est) {
    const p = passo(est), f = est.flags, q = nova(46, 42, 'v'), { m, O } = q, liga = p >= 6;
    P.caixa(m, 11, 9, 34, 31, 'm'); P.caixa(m, 20, 32, 25, 34, 'm'); P.caixa(m, 22, 35, 23, 36, 'm'); M34.salas(m); P.bola(m, 22.5, 20, 6, 4.6, 'k');
    O('cv_maquinas', 368, 100, { id: 'maquinas', prof: 90 }); // a parede de tábuas onde as engrenagens ficam presas
    // a mó no centro, com o eixo grande atrás
    O('c2_mo', 368, 352, Object.assign({ id: 'mo', solido: [78, 26], larg: 80, alto: 60, acao: 'mo', raio: 34, rotulo: 'Olhar' }, liga ? { anima: ['c2_mo', 'c2_mo_1', 'c2_mo_2', 'c2_mo_3'], ritmo: 150 } : {}));
    const gira = (r, x, y, ms) => O('c2_eng' + r, x, y, Object.assign({ id: 'eng_' + x, prof: 151 }, liga ? { anima: [0, 1, 2, 3].map((i) => `c2_eng${r}` + (i ? '_' + i : '')), ritmo: ms } : {}));
    gira(34, 240, 150, 170); gira(22, 299, 134, 110); gira(14, 336, 146, 70); gira(22, 437, 134, 110); gira(14, 400, 146, 70);
    O('c2_painel', 368, 184, { id: 'painel', solido: [68, 10], acao: 'painel', ay: 190, raio: 26, rotulo: liga ? 'Olhar' : 'Mexer', luzes: [[37, 26, 90]] });
    O('c2_escada', 512, 170, { id: 'escada', solido: [46, 12], acao: 'subir', ay: 178, raio: 24, rotulo: 'Subir', luzes: [[32, 14, 70]] });
    // esteiras que levam os sacos: ligam junto com as engrenagens
    const est_ = C2.ESTEIRAS.moinho = []; const faixa = (dir, x, y, n) => { for (let i = 0; i < n; i++) { const vert = dir === 'c' || dir === 'b', X = x + (vert ? 0 : i * 64), Y = y + (vert ? i * 64 : 0), t = 'c2_est' + dir; O(t, X, Y, Object.assign({ plano: true, larg: 40, alto: 30, id: `est_${X}_${Y}` }, liga ? { anima: [t, t + '_1', t + '_2', t + '_3'], ritmo: 90 } : {})); const im = vert ? [17, 64] : [32, 30]; est_.push([X - im[0], Y - im[1] + (vert ? 0 : 3), im[0] * 2, im[1] - (vert ? 0 : 6), dir === 'd' ? 1 : dir === 'e' ? -1 : 0, dir === 'b' ? 1 : dir === 'c' ? -1 : 0]); } };
    faixa('c', 206, 344, 3); faixa('b', 532, 344, 3); [206, 532].forEach((x) => [288, 480].forEach((y) => O('c2_rolov', x, y, { plano: true })));
    [[196, 208], [222, 202]].forEach(([x, y], i) => O(i ? 'a1_saco' : 'a1_saco_r', x, y, { solido: [14, 5] })); [[270, 214], [440, 208]].forEach(([x, y]) => O('c2_barris', x, y, { solido: [40, 9] })); [[246, 480], [274, 490], [260, 500]].forEach(([x, y], i) => O(i % 2 ? 'a1_saco' : 'a1_saco_r', x, y, { solido: [14, 5] }));
    O('c2_silo0', 470, 480, { solido: [74, 16], larg: 60, alto: 60, acao: 'silo', raio: 34, rotulo: 'Olhar' }); [[284, 400], [452, 300], [284, 290], [410, 404]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 120]] }));
    if (p >= 6 && p < 8) { /* nada mais aqui: o caminho é para cima */ }
    const spawns = { porta: { x: 368, y: 556, dir: 'up' }, escada: { x: 512, y: 204, dir: 'down' } };
    return fechar('moinho', est, 'Moinho Velho', q, 'moinho', spawns, { escuro: 'interno', clima: 'poeira', gatilhos: [{ tipo: 'saida', x: 344, y: 582, w: 48, h: 12, alvo: ['serpiah', 'moinho'] }] });
  };

  // ==================== MOINHO VELHO: em cima. Três pontes redondas que giram ====================
  C2.GIROS = [[320, 792], [320, 552], [320, 312]]; // centro de cada ponte
  C2.giroDe = (f) => (f.a2giros = f.a2giros || [0, 1, 0]); // 0 = deitada (fechada para quem sobe) · 1 = em pé (dá para passar)
  VA.mapas.moinho2 = function (est) {
    const p = passo(est), q = nova(40, 64, 'v'), { m, O, N } = q, g = C2.giroDe(est.flags);
    P.caixa(m, 11, 53, 28, 58, 'm'); P.caixa(m, 11, 38, 28, 45, 'm'); P.caixa(m, 11, 23, 28, 30, 'm'); P.caixa(m, 8, 7, 31, 15, 'm'); // quatro salas, de baixo para cima
    C2.GIROS.forEach(([x, y]) => P.caixa(m, (x >> 4) - 4, (y >> 4) - 4, (x >> 4) + 3, (y >> 4) + 3, 'm')); M34.salas(m);
    O('cv_maquinas', 320, 68, { prof: 60 });
    C2.GIROS.forEach(([x, y], i) => O('c2_giro' + (g[i] ? 6 : 0), x, y + 58, { id: 'giro' + i, plano: true }));
    O('c2_descida', 222, 916, { solidos: [[2, 4, 62, 8], [2, 4, 6, 52], [58, 4, 6, 52]], acao: 'descer', ay: 924, raio: 26, rotulo: 'Descer' });
    [[416, 900], [416, 680], [224, 440]].forEach(([x, y], i) => O('c2_alavanca0', x, y, { id: 'alav' + i, solido: [16, 6], acao: 'alavanca' + i, raio: 24, rotulo: 'Puxar', luzes: [[13, 10, 70]] }));
    const est_ = C2.ESTEIRAS.moinho2 = []; const faixa = (dir, x, y, n) => { for (let i = 0; i < n; i++) { const X = x + i * 64, t = 'c2_est' + dir; O(t, X, y, { plano: true, anima: [t, t + '_1', t + '_2', t + '_3'], ritmo: 90, larg: 40, alto: 30 }); est_.push([X - 32, y - 27, 64, 24, dir === 'd' ? 1 : -1, 0]); } };
    faixa('e', 224, 700, 3); faixa('d', 224, 424, 4); if (p !== 99 && p < 8) faixa('e', 224, 474, 3);
    [[196, 640], [214, 632], [436, 640], [196, 404]].forEach(([x, y], i) => O(i % 2 ? 'a1_saco' : 'a1_saco_r', x, y, { solido: [14, 5] })); [[430, 404], [430, 872]].forEach(([x, y]) => O('c2_barris', x, y, { solido: [40, 9] }));
    [[272, 868], [368, 868], [272, 628], [368, 628], [272, 388], [368, 388]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 110]] }));
    O('c2_silo' + (p < 8 ? 1 : 0), 320, 176, { id: 'silo', solido: [78, 18], acao: p < 7 || p === 7 ? 'silo2' : 'silo', raio: 34, rotulo: 'Olhar', luzes: p < 8 ? [[48, 14, 130]] : [] });
    [[434, 158], [460, 164], [446, 176], [474, 178]].forEach(([x, y]) => O('c2_sacorei', x, y, { solido: [20, 6], acao: 'sacorei', raio: 22, rotulo: 'Olhar' })); [[170, 160], [470, 236]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 130]] }));
    if (p < 8) O('c2_cama', 200, 224, { id: 'cama_abel', solido: [26, 8], acao: 'abel', raio: 24, rotulo: 'Olhar' });
    const spawns = { escada: { x: 222, y: 934, dir: 'down' }, silo: { x: 320, y: 236, dir: 'up' } };
    const vazio = (gr) => C2.GIROS.forEach(([x, y]) => { gr.fillStyle = '#0e0a14'; gr.fillRect(x - 64, y - 60, 128, 120); const E = VA.arte34.c2.engrenagem, esc = ['#1c1420', '#261a28', '#302232', '#3a2a3a', '#443244']; E(gr, x - 34, y - 26, 30, 14, 0.2, esc); E(gr, x + 30, y + 30, 26, 12, 0.6, esc); });
    return fechar('moinho2', est, 'Moinho Velho, em cima', q, 'moinho', spawns, { escuro: 'interno', clima: 'poeira', gatilhos: [1, 2, 3].map((i) => ({ tipo: 'evento', id: 'a2_sala' + i, x: i === 3 ? 144 : 184, y: [0, 612, 372, 124][i], w: i === 3 ? 352 : 272, h: [0, 116, 116, 116][i] })) }, vazio);
  };

  // ==================== EVERGARD ====================
  C2.LICA = [400, 650, 1000, 806]; // onde o Cavaleiro Oco pode andar
  VA.mapas.evergard = function (est) {
    const p = passo(est), q = nova(88, 72, 'g'), { m, O, N } = q, noite = p === 13 || p === 14;
    // ruas retas de mármore: a avenida que vem do oeste, a praça do palácio e as passagens para a arena
    P.caixa(m, 0, 55, 20, 58, 'p'); P.caixa(m, 17, 28, 20, 58, 'p'); P.caixa(m, 14, 25, 74, 33, 'p'); P.caixa(m, 42, 24, 45, 25, 'p'); P.caixa(m, 23, 40, 65, 51, 'd'); P.caixa(m, 20, 44, 22, 47, 'p'); P.caixa(m, 35, 33, 37, 39, 'p'); P.caixa(m, 50, 33, 52, 39, 'p');
    P.trilha(m, [[44, 52], [44, 60]], 3, 'd', 'g'); P.caixa(m, 28, 58, 61, 63, 'd'); P.trilha(m, [[65, 46], [70, 47]], 3, 'd', 'g'); P.caixa(m, 69, 38, 78, 56, 'd'); P.caixa(m, 71, 33, 74, 37, 'p');
    // atrás da muralha a cidade continua: duas fileiras de casas ricas
    [[318, 40], [212, 90]].forEach(([y, x0], f) => { for (let x = x0, i = f; x < 1408; x += 112, i++) if (Math.abs(x - 700) > 250) O('c2_casae' + (i * 2 + f) % 3, x, y, { solido: [86, 30], larg: 62, alto: 110 }); }); [470, 930].forEach((x) => O('c2_arvr2', x, 322, { solido: [9, 5], larg: 20, alto: 40 }));
    // o palácio e a muralha fecham o norte inteiro
    O('c2_castelo', 700, 400, { id: 'castelo', solido: [404, 40], larg: 240, alto: 300, acao: 'castelo', ay: 408, raio: 30, rotulo: 'Olhar' }); O('c2_tapete', 700, 456, { plano: true });
    [246, 1154].forEach((x) => O('c2_muralha', x, 392, { solido: [520, 26], larg: 280, alto: 70 })); [186, 446, 954, 1214].forEach((x) => O('c2_torre', x, 397, { solido: [46, 28], larg: 40, alto: 140 }));
    [530, 870].forEach((x, i) => O('c2_fonte', x, 514, { id: 'fonte' + i, solido: [100, 26], larg: 70, acao: 'fonte', raio: 46, rotulo: 'Olhar', anima: ['c2_fonte', 'c2_fonte_1', 'c2_fonte_2'], ritmo: 180 + i * 14 })); // uma de cada lado, para o palanque do rei não tapar
    // casas na frente da muralha, com a porta para a praça
    [[262, 'c2_casae0'], [366, 'c2_casae1'], [1034, 'c2_casae2'], [1138, 'c2_casae0']].forEach(([x, t]) => O(t, x, 418, { solido: [86, 34], larg: 62, alto: 130, acao: 'casae', ax: x - 19, ay: 424, raio: 18, rotulo: 'Bater' }));
    // a feira fica na beira de baixo da praça, longe das bandeiras
    [[306, 'c2_banca0'], [392, 'c2_banca1'], [1008, 'c2_banca2'], [1094, 'c2_banca0']].forEach(([x, t]) => O(t, x, 518, { solido: [66, 12], larg: 50, acao: 'banca', raio: 30, rotulo: 'Olhar' }));
    // jardins aparados e estátuas entre a praça e a arena
    [[606, 446, 0], [794, 446, 0], [500, 588, 1], [900, 588, 1]].forEach(([x, y, t]) => O('c2_estatua' + t, x, y, { solido: [32, 12], larg: 30 })); [384, 440, 652, 748, 960, 1016, 1072].forEach((x) => O('c2_sebe', x, 574, { solido: [66, 10], larg: 44 })); [[534, 424, 0], [866, 424, 0], [700, 578, 1], [544, 584, 0], [856, 584, 0], [1120, 584, 1], [352, 584, 1]].forEach(([x, y, t]) => O('c2_topia' + t, x, y, { solido: [16, 6], larg: 22 }));
    for (let y = 610; y <= 850; y += 80) O('c2_arvr' + (y % 160 ? 0 : 1), 248, y, { solido: [9, 5], larg: 30 }); [[360, 640]].forEach(([x, y]) => O('c2_arvr0', x, y, { solido: [9, 5], larg: 26 })); [[60, 860], [130, 860], [200, 860]].forEach(([x, y]) => O('c2_topia0', x, y, { solido: [16, 6], larg: 22 }));
    // a arena: arquibancadas e palanque atrás, a cerca do meio e as cercas de fora
    O('c2_arq', 474, 632, { solido: [162, 40], larg: 96, alto: 70, anima: ['c2_arq', 'c2_arq_1'], ritmo: 420 }); O('c2_arq', 926, 632, { solido: [156, 40], larg: 96, alto: 70, anima: ['c2_arq_1', 'c2_arq'], ritmo: 460 });
    O('c2_palanque', 700, 632, { id: 'palanque', solido: [162, 26], larg: 100, alto: 150, prof: 600 });
    for (let x = 396; x <= 1004; x += 64) { if (x > 560 && x < 840) continue; O('c2_lica', x, 652, { solido: [66, 6] }); } for (let x = 396; x <= 1004; x += 64) { if (x > 660 && x < 740) continue; O('c2_lica', x, 836, { solido: [66, 6] }); }
    if (p < 13) for (let x = 508; x <= 892; x += 64) O('c2_lica', x, 744, { id: 'meio_' + x, solido: [66, 6] });
    [[368, 660], [1034, 660], [368, 838], [1034, 838]].forEach(([x, y], i) => O('c2_band', x, y, { solido: [6, 4], anima: [0, 1, 2, 3].map((k) => 'c2_band' + ((k + i) % 4 ? '_' + ((k + i) % 4) : '')), ritmo: 150 })); [[570, 416], [818, 416]].forEach(([x, y], i) => O('c2_band', x, y, { solido: [6, 4], anima: [0, 1, 2, 3].map((k) => 'c2_band' + ((k + i) % 4 ? '_' + ((k + i) % 4) : '')), ritmo: 160 }));
    O('c2_mesataca', 700, 676, { id: 'mesataca', solido: [42, 8] }); if (p < 13) O('c2_taca', 700, 652, { id: 'taca', prof: 677 });
    // as tendas dos cavaleiros, ao sul
    [[486, 952, 0], [582, 962, 2], [818, 962, 1], [914, 952, 3]].forEach(([x, y, t]) => O('c2_tenda' + t, x, y, { solido: [62, 20], larg: 50, alto: 66, acao: 'tenda' + t, raio: 30, rotulo: 'Olhar' })); O('c2_armas', 654, 926, { solido: [44, 8] }); O('c2_armas', 752, 926, { solido: [44, 8] });
    O('c2_cavalo0', 420, 990, { solido: [44, 8], larg: 44, acao: 'cavalo', raio: 30, rotulo: 'Olhar' }); O('c2_cavalo1', 984, 990, { solido: [44, 8], larg: 44, acao: 'cavalo', raio: 30, rotulo: 'Olhar' }); [[372, 978], [1030, 984]].forEach(([x, y]) => O('c2_medas', x, y, { solido: [46, 12], larg: 40, alto: 40 }));
    // o campo de tiro, a leste
    [[1140, 636], [1186, 632], [1232, 636]].forEach(([x, y]) => O('c2_alvo', x, y, { solido: [22, 6] })); O('c2_armas', 1112, 872, { solido: [44, 8] });
    [[238, 536], [452, 440], [948, 440], [1180, 536], [452, 536], [948, 536], [622, 520], [778, 520], [258, 572], [350, 720], [590, 876], [812, 876], [1096, 700]].forEach(([x, y]) => O('c2_poste' + (noite ? 1 : 0), x, y, { solido: [12, 5], luzes: noite ? [[17, 16, 130]] : [] }));
    O('carroca', 214, 902, { id: 'carroca', solido: [40, 8], acao: 'carroca2', raio: 28, rotulo: 'Olhar', larg: 50 });
    // gente: o rei e a Celeste no palanque; o arauto na entrada da arena
    N('otto', 700, 604, 'down', 'otto', { fixo: true }); q.npcs[q.npcs.length - 1].palco = true; if (est.classe !== 'paladina') N('paladina', 664, 690, 'down', 'heroi_paladina'); N('bastos', 736, 690, 'down', 'bastos');
    if (p < 13 || p === 99) { N('arauto', 640, 864, 'right', 'arauto'); }
    if (p < 13) N('calado', 936, 976, 'down', 'calado'); N('isolda', 560, 984, 'right', 'isolda'); N('godo', 836, 986, 'left', 'godo');
    amigos(q, est, { templario: [452, 1000, 'left'], barbaro: [656, 960, 'up'], pirata: [608, 458, 'up'], anao: [760, 964, 'up'] });
    // a cidade viva: gente que passeia, crianças, um menestrel
    N('mercador', 846, 452, 'up', 'povo0', { id: 'pv0', rota: [[846, 452, 2600], [932, 456, 3000], [780, 470, 1800]], vel: 26 }); N('dama', 420, 456, 'right', 'povo1', { id: 'pv1', rota: [[420, 456, 1500], [540, 470, 2200], [330, 462, 2600]], vel: 24 }); N('crianca1', 610, 540, 'right', 'povo2', { id: 'pv2', mini: true, rota: [[610, 540, 300], [790, 540, 300], [800, 470, 300], [610, 476, 300]], vel: 52 }); N('crianca2', 650, 548, 'right', 'povo2', { id: 'pv3', mini: true, rota: [[650, 548, 300], [800, 534, 300], [786, 470, 300], [600, 482, 300]], vel: 50 });
    N('menestrel', 648, 500, 'down', 'povo3', { id: 'pv4', tarefa: 'tocar' }); N('guarda', 648, 424, 'down', 'guarda', { id: 'gd0' }); N('guarda', 752, 424, 'down', 'guarda', { id: 'gd1' }); N('florista', 1051, 532, 'down', 'povo4', { id: 'pv5' }); N('arqueira', 1112, 836, 'up', 'povo5', { id: 'pv6' }); N('aldeao1', 1060, 456, 'left', 'povo1', { id: 'pv7', rota: [[1060, 456, 2200], [1180, 462, 2200]], vel: 24 });
    q.livre([700, 880, 350, 70], [700, 440, 130, 40], [700, 740, 330, 100], [700, 972, 330, 76], [540, 1020, 130, 60], [700, 1030, 120, 60], [860, 1020, 130, 60], [1190, 750, 90, 140], [160, 880, 160, 60], [80, 910, 100, 50], [320, 740, 60, 60], [300, 600, 40, 60]);
    q.mata(['c2_arvr0', 'c2_arvr1', 'c2_arvr2'], 260, ['c3_moita_f', 'c3_moita_f']);
    const spawns = { oeste: { x: 118, y: 908, dir: 'right' }, arena: { x: 700, y: 880, dir: 'up' }, campo: { x: 700, y: 724, dir: 'up' }, praca: { x: 700, y: 540, dir: 'down' }, tiro: { x: 1186, y: 820, dir: 'up' } };
    return fechar('evergard' + (noite ? 1 : 0), est, 'Evergard', q, 'evergard', spawns, { clima: noite ? 'vagalume' : 'folhas', gatilhos: [{ tipo: 'evento', id: 'a2_oeste2', x: 96, y: 840, w: 12, h: 150 }] });
  };
})();
