// VANAE — Ato II, Capítulo 5: os cenários. njark5 (a estrada do litoral), abadir5 (a vila pintada), galeria5 (o Estúdio),
// quadro5a, quadro5b e quadro5c (por dentro dos três quadros), quadro5d (o Retrato Final, a luta) e bosque5 (o acampamento no fim da estrada).
// flags.a5 = passo do capítulo (a lista está no topo de js/ato2-cap5.js). Depois do fim (a5fim) os lugares continuam abertos, menos o quadro da luta.
(function () {
  const VA = window.VA, P = VA.pintor, M34 = VA.mapas34, C5 = (VA.c5 = VA.c5 || {});
  const passo = (est) => (est.flags.a5fim ? 99 : est.flags.a5 || 0), livreVila = (f) => !!f.a5vila;
  function nova(W, H, letra) { const q = VA.mapaKit.nova('c5', W, H, letra); q.a = (n) => (/^(heroi_|loja_)/.test(n) ? n : 'a5_' + n); const O = q.O; q.O = (tex, x, y, ex) => { const o = O(tex, x, y, ex); if (o.anima) { o.id = o.id || 'an_' + q.objetos.length; o.ritmo = Math.max(1, Math.round((o.ritmo || 180) / 90)); } return o; }; return q; }
  const amigos = (q, est, l) => Object.entries(l).forEach(([c, [x, y, dir]]) => { if (c !== est.classe) q.N(c, x, y, dir, 'heroi_' + c); });
  const fechar = (id, est, nome, q, tema, spawns, ex, extra) => {
    const d = M34.fechar(id, Object.assign({ nome, m: q.m, objetos: q.objetos, npcs: q.npcs, spawns, escuro: 'externo' }, ex), tema, extra);
    d.grupo = false; d.semTroy = !(est.classe === 'paladina' || q.npcs.some((n) => n.id === 'paladina')) || /^quadro5[abc]$/.test(id); return d;
  };
  const evento = (id, x, y, w, h) => ({ tipo: 'evento', id: 'a5_' + id, x, y, w, h });
  const POSTE = (q, l) => l.forEach(([x, y]) => q.O('k5_poste', x, y, { solido: [8, 4], larg: 22, luzes: [[12, 11, 96]] }));
  // de quem é cada quadro: os quatro amigos do herói, sempre na mesma ordem
  C5.presos = (est) => { const l = ['barbaro', 'anao', 'paladina', 'pirata', 'templario'].filter((c) => c !== est.classe); return [[l[0]], [l[1]], [l[2], l[3]]]; };
  const mata = (q, n, k = 80) => {
    q.beira('g', (x, y, i) => ({ tex: 'k5_arvore' + (i % 2), x, y, solido: [22, 7], larg: 27, alto: 26 }), q.lados || 'edbc'); M34.espalhar(q.m, q.objetos, q.r, n, 'g', 1, (x, y, r) => ({ tex: 'k5_arvore' + ((r() * 2) | 0), x, y, solido: [9, 5], larg: 27, alto: 26 }));
    M34.espalhar(q.m, q.objetos, q.r, k, 'g', 0, (x, y, r) => { const v = r(); return { tex: v < 0.35 ? 'k5_moita' : v < 0.62 ? 'k5_moitaf' : v < 0.8 ? 'c3_pedra' : 'c3_pedrinha', x, y, solido: v < 0.62 ? undefined : [12, 4], larg: 20 }; });
  };

  // ==================== a praia, agora com a estrada aberta ====================
  // flags.a5c = o acampamento, antes de seguir viagem: 0 = decidir · 1 = juntar pano, madeira e lenha (a5mat) · 2 = pescar três peixes (a5pesca) · 3 = assar · 4 = o corvo voltou
  C5.PRAIA0 = { templario: [588, 434, 'right'], barbaro: [698, 440, 'left'], anao: [592, 392, 'right'], paladina: [690, 392, 'left'], pirata: [560, 700, 'left'] };
  C5.PRAIA1 = { templario: [800, 436, 'right'], barbaro: [900, 452, 'left'], anao: [838, 420, 'up'], paladina: [776, 470, 'right'], pirata: [560, 760, 'left'] };
  C5.BARRACA = { tex: 'hp_barracavela', x: 588, y: 330, id: 'barracap', solido: [72, 12], acao: 'a5_barracap', ay: 338, raio: 40, rotulo: 'Olhar' };
  C5.MATS = [{ tex: 'k5_lona', x: 636, y: 226 }, { tex: 'k4_destroco', x: 612, y: 562, plano: true }, { tex: 'hp_lenha', x: 730, y: 540 }].map((o, i) => ({ ...o, id: 'mat' + i, acao: 'a5_mat' + i, raio: 34, rotulo: 'Pegar', brilho: true }));
  C5.VARAS = [[524, 508], [520, 566], [524, 644]]; C5.vara = (i, usada) => ({ tex: usada ? 'k5_vara1' : 'k5_vara', x: C5.VARAS[i][0], y: C5.VARAS[i][1], id: 'vara' + i, solido: undefined, ...(usada ? {} : { acao: 'a5_vara' + i, ax: C5.VARAS[i][0] + 26, ay: C5.VARAS[i][1], raio: 32, rotulo: 'Pescar', brilho: true }) });
  C5.ROT_FOGO = { 0: 'Falar com o grupo', 3: 'Assar os peixes', 4: 'Falar com o grupo' };
  const acampa = (d, f, p) => {
    const c = p ? 9 : f.a5c || 0, no = (o, t, x, y) => o.tex === t && Math.abs(o.x - x) < 3 && Math.abs(o.y - y) < 3;
    d.objetos = d.objetos.filter((o) => !no(o, 'k4_destroco', 610, 560) && !no(o, 'k4_destroco', 560, 360) && !no(o, 'k4_destroco', 470, 480) && !no(o, 'k4_caixote', 600, 330));
    d.objetos.forEach((o) => { if (o.tex === 'k4_cabres0') Object.assign(o, { x: 704, y: 626 }); else if (no(o, 'k4_caixote', 630, 340)) Object.assign(o, { x: 668, y: 334 }); else if (no(o, 'k4_barril', 540, 580)) Object.assign(o, { x: 612, y: 640 }); else if (o.tex === 'hp_fogo1') Object.assign(o, { id: 'fogop', acao: 'a5_fogop', raio: 40, rotulo: C5.ROT_FOGO[c] || 'Olhar' }); });
    d.objetos.push({ tex: c ? 'k5_gaiola1' : 'k5_gaiola', x: 556, y: 404, id: 'gaiola', solido: [22, 6], acao: 'a5_gaiola', raio: 28, rotulo: 'Olhar' });
    if (c < 2) C5.MATS.forEach((o, i) => { if (c === 1 && (f.a5mat || []).includes(i)) return; d.objetos.push(c ? { ...o } : { ...o, acao: undefined, brilho: undefined, rotulo: undefined }); }); else d.objetos.push({ ...C5.BARRACA, rotulo: p ? 'Descansar' : 'Olhar' });
    if (c === 2 || c === 3) [0, 1, 2].forEach((i) => d.objetos.push(C5.vara(i, (f.a5pesca || []).includes(i))));
  };
  const praiaAntes = VA.mapas.praia4;
  VA.mapas.praia4 = function (est) {
    const d = praiaAntes(est), f = est.flags, p = passo(est); if (f.a4fim) acampa(d, f, p);
    if (f.a4fim && p <= 1) Object.entries(p ? C5.PRAIA1 : C5.PRAIA0).forEach(([c, [x, y, dir]]) => { if (c !== est.classe) d.npcs.push({ id: c, char: c, x, y, dir, fala: 'heroi_' + c }); });
    if (d.npcs.some((n) => n.id === 'paladina')) d.semTroy = false; d.spawns.leste = { x: 1090, y: 424, dir: 'left' }; return d;
  };

  // ==================== O LITORAL DE NJARK ====================
  C5.CARRO = [676, 312];
  VA.mapas.njark5 = function (est) {
    const f = est.flags, p = passo(est), q = nova(110, 50, 'g'), { m, O, N } = q; P.caixa(m, 0, 40, 109, 49, 'w'); P.trilha(m, [[0, 38], [30, 39], [60, 37], [90, 39], [109, 38]], 4, 'r'); P.trilha(m, [[0, 35], [30, 36], [60, 34], [90, 36], [109, 35]], 5, 's', 'g');
    P.trilha(m, [[0, 22], [14, 21], [26, 25], [40, 20], [58, 23], [74, 20], [90, 22], [98, 16], [100, 0]], 4, 'd', 'g'); P.trilha(m, [[58, 23], [57, 33]], 2, 's', 'g');
    for (let y = 37; y < 40; y++) for (let x = 0; x < 110; x++) if (m[y][x] === 'g') m[y][x] = 'r';
    [[300, 318], [820, 312], [1230, 286], [1500, 300]].forEach(([x, y], i) => { if (i < 3) O('k5_sinal' + i, x, y, { id: 'sinal' + i, solido: [44, 8], larg: 60, alto: 50, acao: 'sinal' + i, ay: y + 6, raio: 34, rotulo: 'Olhar' }); });
    const [cx, cy] = C5.CARRO; if (f.a5carro) { O('k5_carroca', cx, cy, { id: 'carro', solido: [70, 14], larg: 80, alto: 40, acao: 'carro', raio: 40, rotulo: 'Olhar' }); if (!f.a5roda) O('k5_roda', cx + 62, cy + 30, { id: 'roda5', plano: true }); N('tadeu', cx - 62, cy + 4, 'right', 'tadeu'); } else q.livre([cx, cy, 110, 60]);
    if (!(f.a5bau || []).includes(0)) O('hp_bauja', 890, 560, { id: 'bau0', solido: [34, 10], larg: 50, acao: 'bau0', raio: 26, rotulo: 'Abrir', brilho: true });
    [[420, 586], [700, 566], [1180, 580], [1420, 590]].forEach(([x, y]) => O('hp_concha', x, y, { plano: true })); [[220, 720, 1], [610, 740, 0], [1090, 730, 2], [1500, 744, 1]].forEach(([x, y, k]) => O('hp_rochedo' + k, x, y)); O('k4_destroco', 480, 566, { plano: true, larg: 50 });
    if (p === 1) amigos(q, est, { templario: [1170, 336, 'right'], barbaro: [1290, 350, 'left'], anao: [1200, 316, 'right'], paladina: [1318, 318, 'left'], pirata: [1262, 372, 'up'] });
    q.livre([50, 390, 130, 90], [300, 330, 60, 60], [820, 330, 60, 60], [1230, 310, 110, 80], [1000, 360, 130, 70], [890, 550, 50, 50]); q.lados = 'edc'; mata(q, 330, 120);
    return fechar('njark5', est, 'Litoral de Njark', q, 'njark5', { oeste: { x: 40, y: 360, dir: 'right' }, norte: { x: 1606, y: 60, dir: 'down' }, placa: { x: 1230, y: 330, dir: 'up' } }, { clima: 'folhas', gatilhos: [evento('oestenj', 2, 290, 12, 130), evento('nortenj', 1550, 4, 116, 16), evento('carro', 520, 290, 30, 130), evento('luta1', 950, 280, 30, 170), evento('placa3', 1140, 260, 30, 140)] });
  };

  // ==================== ABADIR ====================
  C5.DORMEM = [['bras', 'bras', 372, 432, 'left'], ['bia', 'bia', 446, 506, 'left'], ['pepa', 'pepa', 392, 584, 'left']]; // quem posou e não acordou
  C5.GATOS = [[790, 300], [326, 300], [994, 300], [412, 302]]; // as quatro paredes por onde o gato passa
  VA.mapas.abadir5 = function (est) {
    const f = est.flags, p = passo(est), q = nova(78, 62, 'g'), { m, O, N } = q, bem = livreVila(f), porta = p < 3 ? 0 : p === 3 ? 1 : 2;
    P.caixa(m, 15, 17, 62, 47, 'p'); P.trilha(m, [[39, 47], [39, 61]], 4, 'd', 'g'); P.trilha(m, [[62, 34], [70, 33], [77, 34]], 4, 'd', 'g'); P.bola(m, 20, 41.5, 2.6, 1.8, 'g'); P.bola(m, 58, 41, 2.6, 1.8, 'g'); [[325, 684], [936, 676]].forEach(([x, y], i) => O('k5_arvore' + i, x, y, { solido: [12, 6], larg: 40 }));
    [[300, 0, 108], [434, 1, 100], [824, 2, 120], [964, 3, 102]].forEach(([x, i, w]) => O('k5_casa' + i, x, 304, { id: 'casa' + i, solido: [w, 42], larg: 80, alto: 100, acao: 'casa' + i, ax: x + [-24, 20, 0, -22][i], ay: 310, raio: 22, rotulo: i === 2 ? 'Entrar' : 'Bater', luzes: [[40, 50, 40], [94, 50, 40]] }));
    [[290, 4, 102], [436, 5, 110], [812, 0, 108], [956, 1, 100]].forEach(([x, i, w], k) => O('k5_casa' + i, x, 800, { solido: [w, 42], larg: 80, alto: 110, acao: 'casa' + (4 + k), ax: x + [23, -26, -24, 20][k], ay: 806, raio: 22, rotulo: 'Bater', luzes: [[40, 50, 40], [94, 50, 40]] }));
    O('k5_praca' + porta, 624, 300, { id: 'praca', solido: porta === 2 ? undefined : [228, 18], solidos: porta === 2 ? [[4, 122, 98, 18], [138, 122, 94, 18]] : undefined, larg: 130, alto: 120, acao: 'praca', ax: 626, ay: 306, raio: 40, rotulo: porta === 2 ? 'Entrar' : 'Olhar', luzes: porta ? [[120, 110, 80]] : [] });
    O('k5_fonte', 624, 526, { id: 'fonte', solido: [98, 30], larg: 90, alto: 70, anima: ['k5_fonte', 'k5_fonte_1', 'k5_fonte_2', 'k5_fonte_3'], ritmo: 180, acao: 'fonte', ay: 524, raio: 58, rotulo: 'Olhar' });
    O('k5_portal', 624, 880, { solidos: [[4, 108, 34, 14], [138, 108, 34, 14]], larg: 100, alto: 90 }); O('k5_banca0', 816, 462, { solido: [84, 26], larg: 60, acao: 'loja0', ay: 470, raio: 34, rotulo: 'Comprar' }); O('k5_banca1', 936, 462, { solido: [84, 26], larg: 60, acao: 'loja1', ay: 470, raio: 34, rotulo: 'Comprar' }); N('cida', 874, 464, 'down', 'loja0'); N('olavo', 994, 464, 'down', 'loja1');
    // quem posou: cavalete na frente, gente dormindo atrás
    [[334, 430, bem ? 0 : 2], [408, 504, 1], [354, 582, bem ? 0 : 3]].forEach(([x, y, k], i) => O('k5_cavalete' + k, x, y, { solido: [30, 6], larg: 40, acao: 'cavalete' + i, raio: 24, rotulo: 'Olhar' })); C5.DORMEM.forEach(([id, c, x, y, dir], i) => N(c, x, y, bem ? 'down' : dir, bem ? 'acordou' + i : 'dorme' + i, { id, raio: 18 }));
    N('nino', 480, 512, 'left', 'nino'); N('amalia', 760, 344, 'down', 'amalia'); O('k5_potes', 286, 436, { solido: [40, 8], larg: 40 }); O('k5_potes1', 520, 330, { solido: [32, 8], larg: 30 }); O('k5_varal', 470, 672, { solidos: [[4, 56, 6, 5], [114, 56, 6, 5]], larg: 70, alto: 50, acao: 'varal', raio: 34, rotulo: 'Olhar' }); O('k5_cavalete3', 780, 620, { solido: [30, 6], larg: 40, acao: 'branco', raio: 24, rotulo: 'Olhar' }); O('k5_mesat', 860, 640, { solido: [72, 10], larg: 60 });
    [[540, 610], [708, 610]].forEach(([x, y]) => O('k5_banco', x, y, { solido: [40, 8], larg: 40 })); POSTE(q, [[500, 380], [722, 392], [520, 700], [728, 700], [262, 380], [990, 560]]); [[556, 330], [694, 330], [264, 610], [1000, 640], [570, 800], [678, 800]].forEach(([x, y]) => O('k5_vaso', x, y, { solido: [16, 6], larg: 26 }));
    if (f.q_gato5 === 1) { const k = f.a5gato || 0, [x, y] = C5.GATOS[k]; O('k5_gato', x, y, { id: 'gato', prof: 806, anima: ['k5_gato', 'k5_gato_1'], ritmo: 420, acao: 'gato', ay: y + 18, raio: 30, rotulo: 'Chamar' }); }
    if (p === 2 || p === 3) amigos(q, est, { templario: [540, 446, 'left'], barbaro: [846, 520, 'up'], anao: [580, 346, 'up'], paladina: [700, 460, 'left'], pirata: [560, 640, 'right'] }); if (p === 8) amigos(q, est, { templario: [560, 400, 'right'], barbaro: [690, 420, 'left'], anao: [580, 440, 'right'], paladina: [668, 380, 'left'], pirata: [640, 450, 'up'] });
    q.livre([624, 930, 90, 90], [1120, 540, 120, 60], [624, 350, 130, 60]); mata(q, 260, 90);
    return fechar('abadir5', est, 'Abadir', q, 'abadir5', { sul: { x: 624, y: 940, dir: 'up' }, estudio: { x: 624, y: 336, dir: 'down' }, leste: { x: 1200, y: 548, dir: 'left' }, praca: { x: 624, y: 420, dir: 'down' } }, { clima: 'folhas', gatilhos: [evento('sulab', 560, 976, 130, 12), evento('lesteab', 1230, 490, 14, 110)] });
  };

  // ==================== O ESTÚDIO ====================
  C5.QUADROS = [[180, 240], [292, 240], [606, 240]]; C5.CADEIRAS = [[336, 380], [392, 380], [448, 380], [504, 380], [560, 380]];
  VA.mapas.galeria5 = function (est) {
    const f = est.flags, p = passo(est), q = nova(56, 44, 'v'), { m, O, N } = q; P.caixa(m, 8, 13, 47, 35, 'm'); P.caixa(m, 26, 36, 29, 41, 'm'); M34.salas(m); P.caixa(m, 26, 26, 29, 41, 't');
    C5.QUADROS.forEach(([x, y], i) => { const e = (f.a5q || []).includes(i) ? 2 : (f.a5ab || []).includes(i) ? 1 : 0, t = `k5_quadro${i}${e}`; O(t, x, y, { id: 'quadro' + i, solido: [88, 14], larg: 70, alto: 90, acao: 'quadro' + i, ay: y + 6, raio: 36, rotulo: e === 1 ? 'Entrar' : 'Olhar', luzes: [[48, 60, e ? 100 : 60]], ...(e === 1 ? { anima: [t, t + '_1', t + '_2'], ritmo: 220 } : {}) }); });
    const n = p >= 7 ? 2 : p === 6 ? 1 : 0; O('k5_telona' + n, 448, 246, { id: 'telona', solido: [176, 14], larg: 110, alto: 120, acao: 'telona', ay: 252, raio: 46, rotulo: n === 1 ? 'Entrar' : 'Olhar', luzes: [[95, 80, n ? 170 : 90]], ...(n === 1 ? { anima: ['k5_telona1', 'k5_telona1_1', 'k5_telona1_2'], ritmo: 200 } : {}) });
    O('k5_mesat', 710, 246, { solido: [72, 10], larg: 60, acao: 'tintas', ay: 252, raio: 30, rotulo: 'Olhar' }); C5.CADEIRAS.forEach(([x, y]) => O('k5_cadeira', x, y, { solido: [24, 6], larg: 26, acao: 'cadeira', raio: 20, rotulo: 'Olhar' })); O('k5_cavalete3', 448, 498, { id: 'cavz', solido: [30, 6], larg: 40, acao: 'cavz', raio: 26, rotulo: 'Olhar' });
    [[150, 540], [746, 540], [150, 330], [746, 330], [372, 560], [526, 560]].forEach(([x, y], i) => O('k5_castical', x, y, { solido: [12, 4], larg: 26, luzes: [[19, 16, 150]], anima: i & 1 ? ['k5_castical_1', 'k5_castical'] : ['k5_castical', 'k5_castical_1'], ritmo: 200 }));
    [[190, 470, 0], [250, 540, 1], [650, 470, 1], [690, 540, 0]].forEach(([x, y, k]) => O('k5_cavalete' + k, x, y, { solido: [30, 6], larg: 40, acao: 'obra', raio: 24, rotulo: 'Olhar' })); O('k5_potes', 620, 400, { solido: [40, 8] }); O('k5_potes1', 250, 400, { solido: [32, 8] }); O('k5_paleta', 310, 480, { plano: true });
    if (p === 4 || p >= 7) N('zared', 448, 526, 'up', 'zared'); if (p === 4) amigos(q, est, { templario: [408, 556, 'up'], barbaro: [488, 556, 'up'], anao: [416, 574, 'up'], paladina: [480, 574, 'up'], pirata: [510, 570, 'up'] }); if (p >= 6 && p < 9 && !(p === 8 && f.a5foi)) amigos(q, est, { templario: [380, 330, 'right'], barbaro: [530, 330, 'left'], anao: [400, 450, 'up'], paladina: [560, 450, 'up'], pirata: [330, 450, 'up'] });
    // as marcas de tinta no assoalho
    const sujo = (g) => { const { elipse } = VA.desenho, T = VA.arte34.k5.TINTA, r = VA.rng(5); for (let i = 0; i < 34; i++) { const x = 140 + r() * 610, y = 270 + r() * 290; if (Math.abs(x - 448) < 44) continue; const c = T['rybgpo'[(r() * 6) | 0]][2]; elipse(g, x | 0, y | 0, 2 + ((r() * 5) | 0), 1 + ((r() * 3) | 0), c); } };
    return fechar('galeria5', est, 'O Estúdio', q, 'estudio5', { porta: { x: 448, y: 620, dir: 'up' }, quadro0: { x: 180, y: 272, dir: 'down' }, quadro1: { x: 292, y: 272, dir: 'down' }, quadro2: { x: 606, y: 272, dir: 'down' }, telona: { x: 448, y: 290, dir: 'down' } }, { escuro: 'interno', clima: 'poeira', gatilhos: [evento('saigal', 416, 656, 64, 12)] }, sujo);
  };

  // ==================== QUADRO 1: O CAMPO SEM COR ====================
  // Só existe o que tem cor. Cada ponte é um rascunho até alguém pintar. t = pedaço do mapa que ela abre
  C5.PONTES = [{ k: 'r', d: 'h', x: 336, y: 466, t: [18, 26, 23, 28], s: [264, 412] }, { k: 'g', d: 'h', x: 720, y: 466, t: [42, 26, 47, 28], s: [648, 412] }, { k: 'p', d: 'v', x: 936, y: 328, t: [57, 14, 59, 19], s: [880, 354] }, { k: 'o', d: 'v', x: 936, y: 680, t: [57, 36, 59, 41], s: [880, 566] }];
  C5.TINAS = [['r', 160, 470], ['y', 470, 372], ['b', 470, 536], ['r', 820, 486], ['b', 1040, 486]];
  VA.mapas.quadro5a = function (est) {
    const f = est.flags, q = nova(74, 52, 'w'), { m, O, N } = q, feitas = f.a5pontes || []; P.caixa(m, 4, 20, 17, 34, 'g'); P.caixa(m, 24, 18, 41, 36, 'g'); P.caixa(m, 48, 20, 67, 35, 'g'); P.caixa(m, 50, 4, 66, 13, 'g'); P.caixa(m, 52, 42, 64, 48, 'g'); P.trilha(m, [[8, 27], [17, 27]], 3, 'd', 'g'); P.trilha(m, [[24, 27], [41, 27]], 3, 'd', 'g'); P.trilha(m, [[48, 27], [58, 27]], 3, 'd', 'g'); P.trilha(m, [[58, 20], [58, 35]], 3, 'd', 'g');
    C5.PONTES.forEach((b, i) => { const on = feitas.includes(i); O(`k5_ponte_${b.d}${on ? '_' + b.k : ''}`, b.x, b.y, { id: 'ponte' + i, plano: true, larg: 60 }); if (!on) O('k5_pede_' + b.k, b.s[0], b.s[1], { id: 'pede' + i, solido: [10, 4], larg: 30, acao: 'pede' + i, raio: 28, rotulo: 'Pintar' }); });
    C5.TINAS.forEach(([k, x, y], i) => O('k5_balde_' + k, x, y, { id: 'tina' + i, solido: [28, 8], larg: 40, acao: 'tina' + i, raio: 28, rotulo: 'Molhar a arma' }));
    [[108, 386, 'k5_lcasa', 74], [216, 372, 'k5_larvore', 10], [104, 540, 'k5_lpinho', 8], [236, 542, 'k5_larvore', 10], [600, 352, 'k5_lcasa', 74], [408, 340, 'k5_lpinho', 8], [420, 578, 'k5_larvore', 10], [640, 572, 'k5_lpinho', 8], [560, 580, 'k5_larvore', 10], [1050, 390, 'k5_lcasa', 74], [800, 372, 'k5_larvore', 10], [1060, 566, 'k5_lpinho', 8], [800, 566, 'k5_larvore', 10], [820, 120, 'k5_larvore', 10], [1050, 130, 'k5_lpinho', 8], [850, 770, 'k5_lpinho', 8], [1020, 768, 'k5_larvore', 10]].forEach(([x, y, k, w], i) => O(k, x, y, { id: 'risco' + i, solido: [w, 8], larg: w + 14, alto: 50 }));
    [[150, 420], [230, 480], [120, 480], [520, 400], [560, 500], [400, 500], [860, 420], [980, 540], [1010, 410], [900, 90], [1000, 200], [900, 740]].forEach(([x, y], i) => O(i % 4 === 3 ? 'k5_lpedra' : 'k5_lflor', x, y, { id: 'flor' + i })); [[330, 210, 0], [720, 170, 0], [300, 730, 0], [660, 760, 0], [1130, 250, 0]].forEach(([x, y], i) => O('k5_lnuvem', x, y, { id: 'nuvem' + i })); O('k5_lsol', 540, 210, { id: 'sol' });
    if (!(f.a5bau || []).includes(1)) O('hp_bauja', 936, 758, { id: 'bau1', solido: [34, 10], acao: 'bau1', raio: 28, rotulo: 'Abrir', brilho: true }); O('k5_saidaq', 936, 132, { id: 'saida', solido: [54, 10], larg: 60, luzes: [[32, 40, 90]], acao: 'saida', raio: 34, rotulo: 'Sair do quadro' });
    if (!(f.a5q || []).includes(0)) { C5.presos(est)[0].forEach((c) => N(c, 890, 170, 'down', 'solto')); N('bia', 990, 172, 'down', 'solto'); }
    const d = fechar('quadro5a', est, 'O Campo sem Cor', q, 'lapis5', { inicio: { x: 110, y: 440, dir: 'right' } }, { gatilhos: [evento('lutaa', 520, 380, 30, 120)] }); const c = q.m.map((l) => l.slice()); feitas.forEach((i) => { const [a, b, e, g] = C5.PONTES[i].t; for (let y = b; y <= g; y++) for (let x = a; x <= e; x++) c[y][x] = 'g'; }); d.m = c; d.chao = P.colisao(c); return d;
  };

  // ==================== QUADRO 2: A SALA DOS RETRATOS ====================
  // Eles só andam quando você não olha. casa = onde moram; longe = até onde vão atrás
  C5.NOBRES = [{ x: 480, y: 470 }, { x: 180, y: 500 }, { x: 120, y: 620 }, { x: 790, y: 500 }, { x: 850, y: 620 }, { x: 250, y: 190 }, { x: 480, y: 250 }, { x: 700, y: 190 }]; C5.SELOS = [[106, 512], [866, 512], [180, 290]];
  VA.mapas.quadro5b = function (est) {
    const f = est.flags, q = nova(60, 58, 'v'), { m, O, N } = q, s = f.a5selos || []; P.caixa(m, 25, 46, 34, 54, 'm'); P.caixa(m, 20, 28, 39, 45, 'm'); P.caixa(m, 5, 30, 17, 42, 'm'); P.caixa(m, 18, 35, 19, 38, 'm'); P.caixa(m, 42, 30, 54, 42, 'm'); P.caixa(m, 40, 35, 41, 38, 'm'); P.caixa(m, 28, 21, 31, 27, 'm'); P.caixa(m, 10, 9, 49, 20, 'm'); M34.salas(m); P.caixa(m, 28, 21, 31, 54, 't'); P.caixa(m, 5, 36, 54, 37, 't');
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m[0].length; x++) if (m[y][x] === 't' && ((x > 17 && x < 20) || (x > 39 && x < 42)) && (y < 35 || y > 38)) m[y][x] = 'v';
    O('k5_portar' + (s.length >= 3 ? 1 : 0), 480, 154, { id: 'porta', solido: [92, 14], larg: 80, acao: 'portar', ay: 162, raio: 38, rotulo: s.length >= 3 ? 'Passar' : 'Olhar', luzes: [[48, 60, 110]] });
    C5.SELOS.forEach(([x, y], i) => { if (!s.includes(i)) O('k5_selo' + i, x, y, { id: 'selo' + i, acao: 'selo' + i, raio: 26, rotulo: 'Pegar', brilho: true, luzes: [[13, 13, 60]] }); });
    [[420, 780], [540, 780], [340, 480], [620, 480], [340, 700], [620, 700], [106, 660], [270, 660], [690, 660], [856, 660], [106, 500], [856, 500], [190, 170], [340, 170], [620, 170], [770, 170], [330, 320], [630, 320]].forEach(([x, y], i) => { if (i === 10 || i === 11) return; O('k5_castical', x, y, { solido: [12, 4], larg: 26, luzes: [[19, 16, 175]], anima: i & 1 ? ['k5_castical_1', 'k5_castical'] : ['k5_castical', 'k5_castical_1'], ritmo: 200 }); });
    [[400, 570], [560, 570], [190, 560], [770, 560], [330, 250], [630, 250]].forEach(([x, y]) => O('k5_corda', x, y, { solido: [66, 6], larg: 60 })); if (!(f.a5bau || []).includes(2)) O('hp_bauja', 760, 300, { id: 'bau2', solido: [34, 10], acao: 'bau2', raio: 28, rotulo: 'Abrir', brilho: true });
    void N; const paredes = (g) => { const { R, circulo } = VA.desenho, { bloco, OURO } = VA.arte34, q5 = (x, y, w, h, k) => { bloco(g, x, y, w, h, OURO); R(g, '#1c1018', x + 3, y + 3, w - 6, h - 6); circulo(g, x + (w >> 1), y + (h >> 1) - 2, 4, ['#d8b898', '#b8946c', '#e0c4a0'][k % 3]); R(g, ['#7a2c3c', '#2c4c78', '#2c5c3c', '#5c3c74'][k % 4], x + (w >> 1) - 6, y + (h >> 1) + 3, 12, Math.max(3, (h >> 1) - 7)); R(g, '#1c1018', x + (w >> 1) - 2, y + (h >> 1) - 3); R(g, '#1c1018', x + (w >> 1) + 1, y + (h >> 1) - 3); }; [[200, 108], [270, 110], [340, 107], [400, 109], [545, 109], [610, 107], [680, 110], [740, 108]].forEach(([x, y], i) => q5(x, y, 26, 30, i)); [[104, 444], [160, 446], [220, 443], [700, 444], [760, 446], [820, 443], [350, 412], [400, 410], [540, 410], [590, 412]].forEach(([x, y], i) => q5(x, y, 24, 28, i + 1)); };
    return fechar('quadro5b', est, 'A Sala dos Retratos', q, 'retrato5', { inicio: { x: 480, y: 830, dir: 'up' }, hall: { x: 480, y: 690, dir: 'up' } }, { escuro: 'interno', clima: 'poeira' }, paredes);
  };

  // ==================== QUADRO 3: A NOITE QUE PINGA ====================
  // Cada pincelada de luz some depois da pisada. o = luz · # = firme, não some · * = luz com uma estrela · . = nada
  C5.CEU = [
    { x: 176, y: 256, l: ['.o*o.', 'oo.oo', 'oo.oo', '.ooo.'] },
    { x: 528, y: 236, l: ['.ooo..', 'ooo*o.', 'o.o.oo', 'oo#oo.', '.*o.o.'] },
    { x: 928, y: 236, l: ['o*oo.*o', 'oo.o.oo', '.o.#ooo', 'oo.o.oo', 'o*oo.o.'] },
  ]; C5.CW = 48; C5.CH = 40;
  VA.mapas.quadro5c = function (est) {
    const f = est.flags, q = nova(94, 44, 'w'), { m, O, N } = q; [[3, 10], [26, 32], [51, 57], [79, 89]].forEach(([a, b]) => { P.caixa(m, a, 15, b, 27, 's'); }); P.bola(m, 5, 21, 4, 7.4, 's'); P.bola(m, 86, 21, 6, 8, 's');
    O('k5_lua', 1130, 150, { prof: 0.4, luzes: [[55, 50, 260]] }); [[250, 170], [660, 160], [900, 640], [420, 660], [1300, 650]].forEach(([x, y], i) => { const l = [0, 1, 2, 3].map((t) => 'k5_espiral' + ((t + i) % 4 ? '_' + ((t + i) % 4) : '')); O(l[0], x, y, { prof: 0.4, anima: l, ritmo: 260 }); }); [[60, 640], [180, 690], [740, 680], [1180, 690], [1450, 660]].forEach(([x, y]) => O('k5_cipn', x, y));
    O('k5_estrela', 470, 250, { luzes: [[15, 15, 120]] }); O('k5_estrela', 868, 250, { luzes: [[15, 15, 120]] }); O('k5_saidaq', 1370, 286, { id: 'saida', solido: [54, 10], luzes: [[32, 40, 130]], acao: 'saida', raio: 34, rotulo: 'Sair do quadro' });
    if (!(f.a5bau || []).includes(3)) O('hp_bauja', 1420, 420, { id: 'bau3', solido: [34, 10], acao: 'bau3', raio: 28, rotulo: 'Abrir', brilho: true }); if (!(f.a5q || []).includes(2)) { const [a, b] = C5.presos(est)[2]; N(a, 1320, 330, 'left', 'solto'); N(b, 1410, 336, 'left', 'solto'); N('bras', 1366, 390, 'left', 'solto'); }
    const d = fechar('quadro5c', est, 'A Noite que Pinga', q, 'noite5', { inicio: { x: 90, y: 340, dir: 'right' }, ilha1: { x: 470, y: 340, dir: 'right' }, ilha2: { x: 868, y: 340, dir: 'right' } }, { escuro: undefined, clima: 'vagalume' });
    // no céu dá para andar (e cair): quem manda é js/cap5-cenas.js
    const c = q.m.map((l) => l.slice()); C5.CEU.forEach((s) => { for (let y = 15; y <= 28; y++) for (let x = s.x >> 4; x < (s.x + s.l[0].length * 48) >> 4; x++) if (c[y][x] === 'w') c[y][x] = 'r'; }); d.m = c; d.chao = P.colisao(c); return d;
  };

  // ==================== O RETRATO FINAL ====================
  C5.BALDES = [{ k: 'r', x: 216, y: 268 }, { k: 'b', x: 600, y: 268 }, { k: 'y', x: 408, y: 496 }]; C5.PALCO = [150, 186, 666, 500];
  VA.mapas.quadro5d = function (est) {
    const q = nova(51, 44, 'w'), { m, O } = q; P.caixa(m, 9, 10, 41, 31, 's'); P.bola(m, 25, 21, 18, 13, 's'); P.bola(m, 25, 21, 15, 10.5, 's');
    C5.BALDES.forEach((b, i) => O('k5_balde_' + b.k, b.x, b.y, { id: 'tina' + i, solido: [28, 8], acao: 'balde' + i, raio: 32, rotulo: 'Molhar a arma', luzes: [[20, 24, 60]] })); [[180, 180], [620, 190], [130, 420], [690, 430], [400, 560]].forEach(([x, y]) => O('k5_mancha', x, y, { plano: true })); [[80, 150], [720, 160], [60, 520], [740, 540]].forEach(([x, y], i) => O('k5_paleta', x, y, { id: 'pal' + i }));
    amigos(q, est, { templario: [340, 440, 'up'], barbaro: [470, 440, 'up'], anao: [370, 466, 'up'], paladina: [440, 466, 'up'], pirata: [510, 460, 'up'] });
    return fechar('quadro5d', est, 'O Retrato Final', q, 'final5', { inicio: { x: 408, y: 420, dir: 'up' } }, { escuro: undefined });
  };

  // ==================== O BOSQUE DEPOIS DE ABADIR ====================
  C5.BOSQUE9 = { templario: [608, 474, 'left'], barbaro: [546, 488, 'up'], anao: [396, 452, 'right'], paladina: [664, 462, 'left'], pirata: [496, 396, 'right'] };
  VA.mapas.bosque5 = function (est) {
    const f = est.flags, p = passo(est), q = nova(62, 48, 'g'), { m, O, N } = q; P.trilha(m, [[0, 26], [12, 25], [24, 27]], 3, 'd', 'g'); P.bola(m, 31, 27, 9.5, 6, 'd'); P.trilha(m, [[38, 26], [48, 24], [61, 25]], 3, 'd', 'g'); P.trilha(m, [[33, 22], [35, 14], [34, 6]], 2, 'd', 'g');
    O('hp_fogo1', 540, 440, { id: 'fogo', solido: [40, 10], larg: 60, luzes: [[24, 24, 230]], acao: 'fogob', raio: 36, rotulo: 'Olhar' }); O(f.a5mesa ? 'k5_mesaq' : 'k5_mesaf', 440, 440, { id: 'mesab', solido: [66, 12], larg: 70, acao: 'mesab', raio: 40, rotulo: 'Olhar' }); [[392, 466], [430, 474], [474, 470], [580, 470]].forEach(([x, y]) => O('k5_toco', x, y, { solido: [16, 5], larg: 26 })); [[352, 390, 0], [410, 372, 1], [600, 380, 2], [648, 430, 3], [640, 500, 4]].forEach(([x, y, k]) => O('c3_barraca' + k, x, y, { solido: [34, 10], larg: 50, alto: 50 }));
    O('k5_cavalete3', 800, 398, { id: 'cavb', solido: [30, 6], larg: 50, acao: 'cavb', raio: 28, rotulo: 'Olhar' }); if (p === 8) amigos(q, est, { templario: [500, 480, 'up'], barbaro: [436, 412, 'down'], anao: [396, 450, 'right'], paladina: [590, 446, 'left'], pirata: [540, 400, 'down'] });
    if (p === 99) { amigos(q, est, C5.BOSQUE9); N('rubina', 620, 398, 'down', 'rubina', { raio: 24 }); } // o grupo espera aqui pelo próximo capítulo
    q.livre([60, 450, 140, 90], [640, 530, 90, 70], [500, 440, 200, 110], [800, 400, 60, 60], [540, 250, 40, 120]); mata(q, 230, 90);
    return fechar('bosque5', est, 'Bosque de Njark', q, 'njark5', { oeste: { x: 50, y: 420, dir: 'right' }, fogo: { x: 510, y: 466, dir: 'up' } }, { clima: 'vagalume', gatilhos: [evento('oestebo', 2, 360, 12, 120), evento('lestebo', 968, 360, 16, 90)] });
  };
})();
