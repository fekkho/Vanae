// VANAE — Ato I, Capítulo 1: a Adega Funda, embaixo da Guilda Speratum.
// Desenhos, mapa (porão, sala das pipas, despensa e ninho), os Ratos da Névoa e o chefe, o Rei dos Ratos.
// A história fica em js/ato1.js. flags usadas aqui: a1 (parte da história), a1pipas (grade aberta), a1queijo (despensa).
(function () {
  const VA = window.VA, D = VA.desenho, A = VA.arte34, L = VA.lutas34, C = VA.combate, P = VA.pintor;
  const { R, linha, circulo, elipse, tela } = D, { obj, bola, bloco, sombra, MAD, PEN, OURO } = A;
  const BORDA = '#2a1822';

  // ==================== desenhos ====================
  const PELO = ['#3a2c3c', '#54404e', '#705664', '#8c7078', '#b0949a'], PELO2 = ['#2e2836', '#443c4e', '#5c5266', '#786c80', '#9a8ea0'];
  const ROSA = '#e89aa4', ROSA2 = '#b8646e', SONO = '#d8b0ff'; // os olhos ficam sempre fechados: eles brigam dormindo

  // folha de 21 quadros: 7 de frente, 7 de lado (para a direita) e 7 de costas. 0 parado · 1-4 anda · 5 prepara · 6 golpe
  function folha(w, h, fn, borda) {
    const { c, g } = tela(w * 21, h);
    for (let i = 0; i < 21; i++) { const q = i % 7, anda = q >= 1 && q <= 4; g.drawImage(obj(w, h, (t) => fn(t, 'flc'[(i / 7) | 0], q, anda ? [0, 1, 0, -1][q - 1] : 0, anda && q % 2 === 0 ? 1 : 0, VA.poseFixa(q)), borda || '#1e1424'), i * w, 0); }
    return c;
  }
  const orelha = (g, x, y, r, p) => { circulo(g, x, y, r, p[1]); circulo(g, x, y, r - 1, p[3]); circulo(g, x, y, Math.max(1, r - 2), ROSA2); };
  const olhoFechado = (g, x, y) => { R(g, '#1a1020', x, y, 3, 1); R(g, SONO, x, y + 1, 3, 1); };

  // ---------- Rato da Névoa (34 x 26, chão em y = 23) ----------
  const RW = 34, RH = 26;
  const rato = () => folha(RW, RH, (g, v, q, s, p) => {
    const prep = q === 5, bate = q === 6, P1 = PELO;
    if (v === 'l') {
      const dx = prep ? -2 : bate ? 3 : 0, y = -p + (prep ? 1 : 0);
      linha(g, 7 + dx, 18 + y, 3, 15 - s, ROSA2); linha(g, 3, 15 - s, 1, 9 + s, ROSA); linha(g, 7 + dx, 17 + y, 3, 14 - s, ROSA);
      R(g, PELO[0], 9 - s + dx, 20, 3, 3); R(g, PELO[0], 20 + s + dx, 20, 3, 3); // pernas do lado de lá
      bola(g, 12 + dx, 16 + y, 7, 6, P1, 3); bola(g, 18 + dx, 16 + y, 6, 5, P1, 3);
      R(g, PELO[1], 11 + s + dx, 20, 4, 2); R(g, ROSA, 11 + s + dx, 22, 5, 1); R(g, PELO[1], 18 - s + dx, 20, 3, 2); R(g, ROSA, 18 - s + dx, 22, 4, 1);
      const hx = 24 + dx, hy = 14 + y + (bate ? 1 : 0); orelha(g, hx - 3, hy - 6, 3, PELO); bola(g, hx, hy, 5, 4, P1, 3);
      R(g, PELO[2], hx + 4, hy, 3, 3); R(g, PELO[3], hx + 4, hy, 3, 1); R(g, ROSA, hx + 6, hy, 2, 2); olhoFechado(g, hx, hy - 1);
      if (bate) { R(g, '#5a1c2c', hx + 2, hy + 3, 4, 3); R(g, '#fff6e0', hx + 4, hy + 3, 1, 3); } else R(g, '#fff6e0', hx + 5, hy + 3, 1, 1);
      return;
    }
    const y = -p + (prep ? 2 : bate ? 1 : 0);
    if (v === 'c') {
      bola(g, 17, 11 + y, 5, 4, P1, 3); orelha(g, 12, 8 + y, 3, PELO); orelha(g, 22, 8 + y, 3, PELO); bola(g, 17, 16 + y, 7, 6, P1, 3);
      linha(g, 17, 18 + y, 20 + s, 21, ROSA); linha(g, 20 + s, 21, 26, 22, ROSA2); R(g, ROSA, 11, 22 - (s > 0 ? 1 : 0), 4, 1); R(g, ROSA, 19, 22 - (s < 0 ? 1 : 0), 4, 1); return;
    }
    linha(g, 24, 18 + y, 28 + s, 15, ROSA); linha(g, 28 + s, 15, 29, 10, ROSA2); bola(g, 17, 15 + y, 7, 6, P1, 3);
    R(g, ROSA, 11, 22 - (s > 0 ? 1 : 0), 4, 1); R(g, ROSA, 19, 22 - (s < 0 ? 1 : 0), 4, 1);
    orelha(g, 11, 8 + y, 3, PELO); orelha(g, 23, 8 + y, 3, PELO); bola(g, 17, 13 + y, 6, 5, P1, 3);
    olhoFechado(g, 12, 12 + y); olhoFechado(g, 19, 12 + y); R(g, PELO[4], 15, 14 + y, 4, 3); R(g, ROSA, 16, 14 + y, 2, 1);
    if (bate) { R(g, '#5a1c2c', 15, 17 + y, 4, 3); R(g, '#fff6e0', 16, 17 + y, 2, 2); } else R(g, '#fff6e0', 16, 17 + y, 2, 1);
  });

  // ---------- Rei dos Ratos (88 x 74): uma ninhada inteira enrolada na névoa ----------
  const KW = 88, KH = 74;
  const cabeca = (g, x, y, p, lado) => { // cabecinha de rato: lado -1, 0 (frente) ou 1
    orelha(g, x - 5 - lado, y - 5, 3, p); orelha(g, x + 5 - lado, y - 5, 3, p); bola(g, x, y, 6, 5, p, 3);
    if (lado) { const k = lado > 0 ? 1 : -1; R(g, p[3], x + (k > 0 ? 4 : -7), y, 4, 3); R(g, ROSA, x + (k > 0 ? 7 : -8), y, 2, 2); olhoFechado(g, x + (k > 0 ? 0 : -3), y - 2); } else { olhoFechado(g, x - 5, y - 2); olhoFechado(g, x + 2, y - 2); R(g, p[4], x - 2, y + 1, 4, 3); R(g, ROSA, x - 1, y + 1, 2, 1); R(g, '#fff6e0', x - 1, y + 4, 2, 1); }
  };
  const coroa = (g, x, y) => { R(g, OURO[1], x - 7, y, 15, 4); R(g, OURO[3], x - 7, y, 15, 1); [-7, -2, 3, 7].forEach((d, i) => { R(g, OURO[2], x + d, y - 4 + (i % 2), 2, 4); R(g, OURO[4], x + d, y - 4 + (i % 2)); }); R(g, '#c83a4a', x, y + 1, 2, 2); };
  const desRei = (g, v, q, s, p, I) => {
    const y = I(0, -8, 6, { m: -4, r: 2, t: 5 }) - p, ab = I(0, -3, 5, { m: 3, r: 7, t: 4 }), k = v === 'l' ? 1 : 0;
    // rolando, as cabeças giram em volta do meio da ninhada; nas outras poses, cada uma se mexe um pouco
    const giro = (x, b, i) => { if (!I.rot) return [x, b + (I.fase ? Math.round(Math.sin(I.fase * 1.4 + i * 2) * 1.3) : 0)]; const c = Math.cos(I.rot), n = Math.sin(I.rot), u = x - 44, w = (b - 42) * 1.2; return [Math.round(44 + u * c - w * n), Math.round(42 + (u * n + w * c) / 1.2)]; }, cab = (x, b, i, pe, l) => { const [a, c] = giro(x, b, i); cabeca(g, a, c + y, pe, l); };
    [[20 - ab, 62, 12, 7], [68 + ab, 62, 12, 7], [44, 64, 26, 7], [14 - ab, 50, 8, 7], [75 + ab, 48, 8, 8]].forEach(([x, b, rx, ry], i) => { elipse(g, x + s * (i % 2 ? 1 : -1), b, rx, ry, '#4a2c7e'); elipse(g, x - 2 + s, b - 2, rx - 4, ry - 3, '#7a54bc'); });
    [[6, 58, -1], [82, 56, 1]].forEach(([x, b, d]) => { linha(g, 44 + d * 22, 58, x, b - s * 2, ROSA2); linha(g, x, b - s * 2, x + d * 3, b - 12 + s, ROSA); }); // rabos
    bola(g, 44, 48 + y, 29 + ab, I(20, 21, 17), PELO2, 4); bola(g, 44 + k * 3, 34 + y, 20, 17, PELO, 4);
    for (let i = 0; i < 9; i++) { const a = i * 2.4; linha(g, Math.round(44 + Math.cos(a) * 14), Math.round(46 + y + Math.sin(a) * 9), Math.round(44 + Math.cos(a + 0.7) * 25), Math.round(48 + y + Math.sin(a + 0.7) * 14), i % 2 ? ROSA2 : '#7a54bc'); }
    if (v === 'c') { // de costas: só lombos, orelhas e rabos
      [[24, 44], [62, 42], [43, 52]].forEach(([x, b], i) => { bola(g, x, b + y, 10, 8, i % 2 ? PELO : PELO2, 3); linha(g, x, b + y + 4, x + (i % 2 ? 9 : -9), b + y + 14, ROSA); }); bola(g, 44, 22 + y, 9, 8, PELO, 3); orelha(g, 36, 15 + y, 4, PELO); orelha(g, 52, 15 + y, 4, PELO); coroa(g, 44, 13 + y);
    } else {
      cab(20 - ab + k * 4, 42, 1, PELO2, k ? 0 : -1); cab(68 + ab, 41, 2, PELO, 1); cab(33 + k * 4, 53, 3, PELO, k); cab(56 + k * 5, 54, 4, PELO2, k); cab(45 + k * 7, 40, 5, PELO, k);
      const [x, hy] = giro(44 + k * 8, 23, 0), y1 = y; { const y = y1 + hy - 23; orelha(g, x - 9, 14 + y, 5, PELO); orelha(g, x + 9 - k * 6, 13 + y, 5, PELO); bola(g, x, 23 + y, 11, 9, PELO, 3); // o maior, com um aro de barril na cabeça
      if (k) { R(g, PELO[3], x + 8, 23 + y, 7, 5); R(g, ROSA, x + 13, 23 + y, 3, 3); olhoFechado(g, x + 3, 21 + y); R(g, SONO, x + 2, 22 + y, 5, 1); if (q >= 5) { R(g, '#5a1c2c', x + 6, 28 + y, 7, 5); R(g, '#fff6e0', x + 10, 28 + y, 2, 4); } else R(g, '#fff6e0', x + 10, 28 + y, 2, 2); }
      else { [x - 7, x + 3].forEach((e) => { R(g, '#1a1020', e, 21 + y, 5, 1); R(g, SONO, e, 22 + y, 5, 1); }); R(g, PELO[4], x - 3, 25 + y, 7, 4); R(g, ROSA, x - 1, 25 + y, 3, 2); if (q >= 5) { R(g, '#5a1c2c', x - 4, 29 + y, 9, 5); R(g, '#fff6e0', x - 1, 29 + y, 3, 3); } else R(g, '#fff6e0', x - 1, 29 + y, 3, 2); }
      coroa(g, x, 13 + y); }
    }
    [[26, 66], [60, 67], [44, 69]].forEach(([x, b], i) => { elipse(g, x + s * (i % 2 ? 2 : -2), b, 9, 3, '#8c68d0'); elipse(g, x - 2, b - 1, 5, 1, '#c0a4f4'); });
  };
  const rei = () => folha(KW, KH, desRei);
  A.chefes = Object.assign(A.chefes || {}, { a1_rei: { pes: 0.93, w: KW, h: KH, borda: '#1e1424', des: (g, v, q, b, s, I) => desRei(g, v, q, s, -b, I), corre: true, rola: true }, c3_guardiao: { pes: 0.94, w: 84, h: 88, borda: false, des: (g, v, q, b, s, I) => VA.bichos.desGuardiao(g, v, q, s, -b, I), ponta: (v, b, s, I) => (v === 'l' ? [[I(35, 29, 66, { m: 56, r: 62 }) + Math.round(I.arc * 16), I(70, 8, 70, { m: 29, r: 59 }), 7]] : [[13, -1], [71, 1]].map(([x, d]) => [x + d * Math.round(I.arc * 10), I(70, 8, 74, { m: 35, r: 63 }), 6])), risco: ['#ffffff', '#8ff4f0'], jeito: 0.7 } });
  Object.assign(A.tiras, { a1_rato: [rato(), RW, RH, 21], a1_rei: [rei(), KW, KH, 21] });
  const pose = (img, v, q, esq) => { if (!img.active) return; const f = 'flc'.indexOf(v || 'f') * 7 + q; if (img.frame.name !== f) img.setFrame(f); img.setFlipX(v === 'l' && !!esq); };
  const poseAntes = VA.bichos.pose; // o cenário de teste e os outros inimigos usam a mesma porta
  VA.bichos.pose = (img, v, q, esq) => (img.active && /^a1_/.test(img.texture.key) ? pose(img, v, q, esq) : poseAntes(img, v, q, esq));

  // ---------- a ninhada dormindo ----------
  const enrolado = (g, x, y, p, vira) => { // um rato enrolado, 22 x 13; x e y = meio do chão
    const k = vira ? -1 : 1; elipse(g, x, y - 1, 10, 2, '#1e1424'); bola(g, x + 2 * k, y - 6, 8, 5, p, 3); bola(g, x - 5 * k, y - 4, 4, 3, p, 3);
    orelha(g, x - 4 * k, y - 8, 2, p); R(g, ROSA, x - 9 * k, y - 4, 1, 2); R(g, '#1a1020', x - 7 * k - (vira ? 1 : 0), y - 5, 2, 1);
    linha(g, x + 9 * k, y - 3, x + 5 * k, y - 1, ROSA); linha(g, x + 5 * k, y - 1, x - 5 * k, y - 1, ROSA2);
  };
  Object.assign(A.extras, {
    a1_dorme0: obj(26, 18, (g) => enrolado(g, 13, 16, PELO), '#1e1424'), a1_dorme1: obj(26, 18, (g) => enrolado(g, 13, 16, PELO2, true), '#1e1424'),
    a1_dorme2: obj(26, 18, (g) => enrolado(g, 13, 16, ['#4a3830', '#6a5244', '#8a6e5a', '#a88c74', '#c8ae94']), '#1e1424'),
    a1_aro: obj(19, 12, (g) => coroa(g, 8, 6), BORDA),
    // o monte: ratos empilhados, com os rabos num nó de névoa
    a1_monte: obj(84, 50, (g) => {
      [[20, 44, 16, 4], [62, 44, 17, 4], [42, 46, 24, 3]].forEach(([x, y, a, b]) => elipse(g, x, y, a, b, '#4a2c7e'));
      [[16, 40, 0], [66, 40, 1], [30, 34, 1], [54, 34, 0], [42, 44, 0], [26, 46, 1], [58, 47, 0]].forEach(([x, y, k], i) => enrolado(g, x, y, i % 2 ? PELO2 : PELO, k));
      enrolado(g, 36, 25, PELO2, false); enrolado(g, 51, 25, PELO, true); bola(g, 44, 16, 10, 7, PELO, 3); orelha(g, 36, 10, 3, PELO); orelha(g, 52, 10, 3, PELO); olhoFechado(g, 38, 16); olhoFechado(g, 47, 16); R(g, PELO[4], 42, 18, 4, 3); R(g, ROSA, 43, 18, 2, 1);
      [[22, 38], [64, 38], [34, 24], [54, 24], [30, 46], [58, 46]].forEach(([x, y], i) => { linha(g, x, y, 43, 34, i % 2 ? ROSA : ROSA2); }); bola(g, 43, 34, 5, 4, ['#4a2c7e', '#7a54bc', '#9a74d8', '#c0a4f4', '#f0e4ff'], 4);
      coroa(g, 44, 8);
    }, '#1e1424'),
  });
  // onde cada rato fica dormindo depois da luta
  VA.ninhada = [[300, 152], [336, 122], [396, 120], [438, 156], [250, 226], [488, 226], [368, 240], [264, 180], [474, 186]];

  // ---------- objetos ----------
  const TIJ = ['#3a2a30', '#54404a', '#705a5e', '#8e7672', '#b49c90'];
  // pipa grande deitada, de frente, com quantos invernos ela tem escritos num papel
  const NUM = { 0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'] };
  const pipa = (n, aberta) => obj(46, 50, (g) => {
    sombra(g, 23, 47, 20, 2); bloco(g, 5, 41, 7, 6, MAD); bloco(g, 34, 41, 7, 6, MAD);
    circulo(g, 23, 23, 21, MAD[0]); circulo(g, 23, 23, 19, MAD[2]);
    for (let y = 4; y <= 42; y++) { const l = Math.floor(Math.sqrt(Math.max(0, 361 - (y - 23) ** 2))); for (let x = -l; x <= l; x++) { const u = (x + 40) % 8; R(g, MAD[u === 0 ? 0 : u < 3 && y < 26 ? 3 : 2 - (y > 34 ? 1 : 0)], 23 + x, y); } }
    for (let a = 0; a < 360; a += 2) for (const [r, c] of [[20, a > 160 && a < 300 ? PEN[4] : PEN[1]], [19, PEN[2]]]) R(g, c, Math.round(23 + Math.cos(a * 0.01745) * r), Math.round(23 + Math.sin(a * 0.01745) * r));
    bloco(g, 4, 21, 38, 4, MAD); R(g, '#f4e6c0', 13, 10, 20, 11); R(g, '#d8c090', 13, 20, 20, 1); String(n).split('').forEach((d, i) => NUM[d].forEach((l, y) => [...l].forEach((ch, x) => { if (ch === '#') R(g, '#5a2a30', (n > 9 ? 19 : 22) + i * 4 + x, 13 + y); })));
    R(g, OURO[1], 20, 30, 6, 5); R(g, OURO[3], 20, 30, 6, 1); R(g, OURO[2], 22, 27, 2, 3); R(g, OURO[3], 20, 26, 6, 1); R(g, OURO[0], 21, 35, 4, 2);
    if (aberta) { R(g, '#c83a5a', 22, 37, 2, 8); R(g, '#f08aa0', 22, 37, 1, 8); elipse(g, 23, 46, 6, 1, '#a02a48'); }
  }, BORDA);
  const garrafeira = (s) => obj(50, 48, (g) => { // estante de garrafas: cada uma com uma arrumação
    sombra(g, 25, 45, 22, 2); bloco(g, 2, 3, 46, 42, MAD); const r = VA.rng(40 + s), COR = ['#3c7a4a', '#7a2a44', '#2c5a7a', '#8a6a2a'];
    for (let l = 0; l < 3; l++) { const y = 7 + l * 12; R(g, '#2a1822', 5, y, 40, 9); R(g, MAD[3], 5, y + 9, 40, 1); for (let i = 0; i < 6; i++) { if (r() < 0.18) continue; const x = 8 + i * 6, c = COR[(r() * 4) | 0]; circulo(g, x + 1, y + 5, 2, c); R(g, D.tom(c, 1.5), x, y + 4); R(g, '#d8b080', x + 1, y + 5); } }
    R(g, '#c8bcc8', 3, 4, 7, 1); R(g, '#c8bcc8', 3, 5, 1, 5); linha(g, 4, 9, 9, 5, '#a89cac'); // teia
  }, BORDA);
  const saco = (rasgado) => obj(22, 24, (g) => { sombra(g, 11, 21, 9, 2); const S = ['#8a6a44', '#a8845a', '#c4a274', '#dcc094', '#f0dcb4']; bola(g, 11, 14, 9, 8, S, 4); R(g, S[1], 8, 4, 6, 4); R(g, S[3], 8, 3, 6, 1); R(g, '#8a3a34', 7, 7, 8, 2); if (rasgado) { linha(g, 14, 12, 17, 17, '#5a3a24'); [[17, 19], [19, 21], [15, 21], [20, 20], [13, 22]].forEach(([x, y]) => R(g, '#f0d070', x, y, 1, 1)); } }, BORDA);
  Object.assign(A.extras, {
    ...Object.fromEntries(['#8a3a4c', '#3c6a8a', '#4a7a4c'].map((c, i) => ['a1_manta' + i, obj(24, 24, (g) => { R(g, c, 1, 2, 22, 21); R(g, D.tom(c, 1.35), 1, 2, 22, 3); R(g, '#f0e4cc', 1, 5, 22, 1); for (let k = 0; k < 4; k++) R(g, D.tom(c, 0.8), 4 + k * 5, 9 + (k % 2) * 3, 1, 12 - (k % 2) * 3); R(g, D.tom(c, 0.7), 1, 21, 22, 2); }, BORDA)])),
    a1_entulho: obj(46, 34, (g) => { sombra(g, 23, 31, 21, 2); [[9, 24, 9, 7], [36, 23, 9, 8], [22, 24, 10, 8], [15, 14, 9, 7], [31, 13, 9, 7], [23, 8, 7, 5]].forEach(([x, y, a, b], i) => bola(g, x, y, a, b, i % 2 ? TIJ : PEN, 4)); linha(g, 4, 18, 28, 5, MAD[2]); linha(g, 4, 19, 28, 6, MAD[1]); linha(g, 16, 28, 42, 15, MAD[3]); linha(g, 16, 29, 42, 16, MAD[1]); }, BORDA),
    a1_grade: obj(38, 46, (g) => { g.translate(1, 1); bloco(g, 0, 0, 36, 5, PEN); bloco(g, 0, 37, 36, 5, PEN); for (let x = 2; x < 34; x += 6) bloco(g, x, 4, 3, 34, PEN); bloco(g, 0, 19, 36, 4, PEN); circulo(g, 18, 21, 5, OURO[1]); circulo(g, 18, 21, 4, OURO[2]); R(g, '#3a1c1c', 17, 19, 2, 4); }, BORDA),
    a1_garrafas0: garrafeira(1), a1_garrafas1: garrafeira(5), a1_garrafas2: garrafeira(9),
    a1_saco: saco(false), a1_saco_r: saco(true),
    a1_barrilvela: obj(22, 32, (g) => { sombra(g, 11, 29, 9, 2); bloco(g, 3, 10, 16, 18, MAD); [6, 10, 14].forEach((x) => R(g, MAD[1], x, 11, 1, 16)); R(g, PEN[1], 2, 13, 18, 2); R(g, PEN[3], 2, 13, 18, 1); R(g, PEN[1], 2, 23, 18, 2); R(g, PEN[3], 2, 23, 18, 1); [[7, 5], [12, 7]].forEach(([x, y]) => { R(g, '#f4e8c8', x, y, 3, 11 - y); R(g, '#d0b88c', x + 2, y, 1, 11 - y); }); }, BORDA),
    a1_queijos: obj(48, 42, (g) => { sombra(g, 24, 39, 21, 2); bloco(g, 2, 4, 44, 4, MAD); bloco(g, 2, 20, 44, 4, MAD); bloco(g, 2, 34, 44, 4, MAD); bloco(g, 2, 4, 3, 34, MAD); bloco(g, 43, 4, 3, 34, MAD); [[13, 16, '#f0c050'], [31, 15, '#e09a3c'], [12, 30, '#f4dc90'], [26, 30, '#d8603c'], [37, 31, '#f0c050']].forEach(([x, y, c]) => { elipse(g, x, y, 6, 4, D.tom(c, 0.75)); elipse(g, x, y - 1, 6, 3, c); R(g, D.tom(c, 1.2), x - 3, y - 3, 4, 1); R(g, D.tom(c, 0.7), x + 2, y - 1, 2, 1); }); }, BORDA),
    a1_placa: obj(24, 28, (g) => { g.translate(1, 1); bloco(g, 0, 0, 22, 26, MAD); R(g, '#f4e6c0', 3, 3, 16, 20); [6, 9, 12, 15, 18].forEach((y, i) => R(g, '#8a5a50', 5, y, [12, 10, 12, 8, 11][i], 1)); }, BORDA),
    a1_ninho: obj(64, 22, (g) => { for (let i = 0; i < 90; i++) { const a = i * 2.399, r = Math.sqrt(i / 90); const x = 32 + Math.cos(a) * r * 28, y = 12 + Math.sin(a) * r * 8; linha(g, x | 0, y | 0, (x + Math.cos(a * 3) * 5) | 0, (y + Math.sin(a * 3) * 2) | 0, ['#c8a050', '#a87c38', '#e4c478', '#7a5a34'][i % 4]); } }, BORDA),
  });
  [[3, 0], [7, 1], [12, 2], [30, 3]].forEach(([n, i]) => { A.extras['a1_pipa' + i] = pipa(n, false); A.extras['a1_pipa' + i + '_on'] = pipa(n, true); });
  Object.assign(VA.FOGO, { a1_barrilvela: [[8, 6, 'p', 'fogo'], [13, 8, 'p', 'fogo']] });
  const construir = VA.construirArte;
  VA.construirArte = function () { if (VA.arte) return VA.arte; const a = construir(); for (const k in A.extras) if (/^a1_/.test(k)) a.objetos[k] = A.extras[k]; return a; };

  // ==================== mapa ====================
  P.PAL.adega = Object.assign({}, P.PAL.lago, {
    p: ['#5a4448', '#6e5654', '#846a60', '#9c8270', '#bea48a'], pb: '#3c2c36',
    d: ['#4c3634', '#604640', '#76584c', '#8c6c58', '#a88a6c'],
    parede: ['#33242e', '#4a363e', '#64504e', '#80695e', '#a48c76'], topo: ['#1c1420', '#271c2a', '#4a3a42'],
  });
  const px = (t) => t * 16 + 8, base = (t) => t * 16 + 15;
  VA.mapas.adega = function (est) {
    const f = est.flags, W = 46, H = 56, m = P.grade(W, H, 'v'), cx = 368;
    P.caixa(m, 12, 4, 33, 17, 'd'); P.caixa(m, 22, 18, 23, 22, 'd'); // ninho
    P.caixa(m, 13, 23, 32, 33, 'p'); P.caixa(m, 33, 29, 35, 30, 'd'); P.caixa(m, 36, 27, 42, 32, 'p'); // sala das pipas e despensa
    P.caixa(m, 22, 34, 23, 38, 'd'); P.caixa(m, 12, 39, 33, 51, 'p'); P.caixa(m, 22, 52, 23, 54, 'p'); // porão e escada
    VA.mapas34.salas(m); P.bola(m, 22.5, 10, 9, 5, 'd'); [[14, 5], [31, 15], [13, 16], [32, 6]].forEach(([x, y]) => P.bola(m, x, y, 1.4, 1.2, 'r'));
    const objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex));
    const vela = (x, y) => O('a1_barrilvela', x, y, { solido: [14, 6], luzes: [[11, 6, 92]] });
    // porão
    [[206, 659, 206], [530, 664, 90], [520, 780, 90], [204, 820, 110], [cx - 34, 838, 90], [cx + 34, 838, 90]].forEach(([x, y]) => vela(x, y));
    [[250, 0], [304, 1], [434, 2], [492, 0]].forEach(([x, k]) => O('a1_garrafas' + k, x, 640, { solido: [46, 8], acao: 'a1_garrafas', raio: 18, rotulo: 'Olhar' }));
    [[216, 720], [236, 732], [214, 742], [524, 700]].forEach(([x, y], i) => O(i % 2 ? 'a1_saco_r' : 'a1_saco', x, y, { solido: [14, 5], acao: 'a1_sacos', raio: 16, rotulo: 'Olhar' }));
    [[512, 724], [530, 736], [498, 822], [516, 828]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 6] }));
    if (!(f.a1 >= 7)) O('a1_entulho', cx, 622, { id: 'entulho', solido: [34, 12], acao: 'a1_entulho', raio: 22, rotulo: 'Olhar' });
    // sala das pipas: quatro pipas com a idade no papel
    [242, 299, 437, 494].forEach((x, i) => { const k = [2, 0, 3, 1][i], on = f.a1pipas || (f.a1ordem || []).includes(k); O('a1_pipa' + k + (on ? '_on' : ''), x, 406, { id: 'pipa' + k, solido: [40, 10], acao: 'a1_pipa_' + k, raio: 20, rotulo: 'Abrir' }); });
    O('a1_placa', 337, 366, { plano: true, acao: 'a1_placa', ay: 388, raio: 16, rotulo: 'Ler', luzes: [[11, 12, 40]] });
    if (!f.a1pipas) O('a1_grade', cx, 371, { id: 'grade', solido: [34, 12], acao: 'a1_grade', raio: 20, rotulo: 'Olhar' });
    [[222, 440], [516, 440], [222, 530], [500, 536], [400, 372], [600, 448], [676, 500]].forEach(([x, y]) => vela(x, y));
    [[270, 532], [452, 534], [240, 524]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 6] }));
    O('a1_queijos', 636, 446, { solido: [44, 8], acao: 'a1_queijos', raio: 24, rotulo: f.a1queijo ? 'Olhar' : 'Abrir' }); [[660, 520], [676, 528]].forEach(([x, y], i) => O(i ? 'a1_saco' : 'a1_saco_r', x, y, { solido: [14, 5] }));
    // ninho
    O('a1_ninho', cx, 128, { plano: true, luzes: [[32, -8, 130]] }); if (f.a1 >= 7 && !f.a1rei) O('a1_monte', cx, 134, { id: 'monte' });
    if (f.a1rei) VA.ninhada.forEach(([x, y], i) => O('a1_dorme' + (i % 3), x, y, { acao: 'a1_ninhada', raio: 14, rotulo: 'Olhar' })); [[214, 100], [522, 100], [210, 250], [524, 246], [300, 72], [436, 72], [334, 276], [402, 276]].forEach(([x, y]) => vela(x, y));
    [[240, 92], [504, 270], [236, 276]].forEach(([x, y], i) => O(i === 1 ? 'a1_saco' : 'a1_saco_r', x, y, { solido: [14, 5] }));
    O('tapete_porta', cx, 880, { plano: true, luzes: [[17, 2, 60]] });
    const spawns = { entrada: { x: cx, y: 838, dir: 'up' }, pipas: { x: cx, y: 520, dir: 'up' }, ninho: { x: cx, y: 330, dir: 'up' } };
    const gatilhos = [{ tipo: 'saida', x: cx - 16, y: 868, w: 32, h: 12, alvo: ['guilda', 'alcapao'] }, { tipo: 'evento', id: 'a1_porao', x: 192, y: 624, w: 352, h: 158 }, { tipo: 'evento', id: 'a1_salapipas', x: 208, y: 368, w: 320, h: 174 }, { tipo: 'evento', id: 'a1_ninho', x: 192, y: 64, w: 352, h: 232 }]; // cada gatilho cobre a sala inteira: não dá para passar pelo lado
    const d = VA.mapas34.fechar('adega', { nome: f.a1 >= 7 ? 'Adega Funda' : 'Porão da Guilda', m, objetos, npcs: [], gatilhos, spawns, escuro: 'caverna' }, 'adega');
    d.grupo = false; d.semTroy = VA.estado.classe !== 'paladina'; return d;
  };
  // o alçapão que desce para cá fica no restaurante da guilda (js/ala-guilda.js)

  // ==================== lutas ====================
  VA.historia.MAPAS34.push('adega');
  // luta destas fora dos mapas novos (na Estrada da Floresta): mesma regra
  const H = VA.historia, caiuAntes = H.inimigoDerrotadoCap2, desmaioAntes = H.desmaioCap2;
  H.inimigoDerrotadoCap2 = (cena, a) => { if (cena.luta34) { L.derrotado(cena); return true; } return caiuAntes(cena, a); };
  H.desmaioCap2 = (cena) => { if (cena.luta34) { L.desmaio(cena); return true; } return desmaioAntes(cena); };

  const { novo, anda, por, cabe, ir, poeira, agoraDe, sorte } = L.kit, acertar = L.acertar, aviso = L.aviso;
  const NEVOA = [0x7a54bc, 0x4a2c7e, 0xc0a4f4];
  const vira = (a, dx, dy) => { [a.vis, a.esq] = A.vistaDe(dx, dy); }, faz = (a, q) => (a.chefe ? VA.chefes.faz(a, q) : pose(a.img, a.vis, q, a.esq));

  // Rato da Névoa: chega em zigue-zague e salta numa mordida curta
  L.rato = (cena, x, y, opc = {}) => novo(cena, 'a1_rato', x, y, Object.assign({ nome: 'Rato da Névoa', pv: 24, meio: 9, raio: 9, xp: 12, vel: 62, dano: 4.5, morte: 'Fugiu!', pes: 0.9, poeira: NEVOA,
    mover(c, a, dt, livre) {
      a.fase += dt; por(a); if (!livre) return; const p = c.player, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy); a.t -= dt; a.jeito = a.jeito || sorte(-1, 1);
      if (a.est === 'anda') {
        const z = Math.sin(a.fase / 340 + a.jeito * 5) * Math.min(0.9, d / 90); vira(a, dx, dy); faz(a, d > 26 ? 1 + (Math.floor(a.fase / 85) % 4) : 0);
        if (d > 26) anda(c, a, dx - dy * z, dy + dx * z, dt); else if (agoraDe(c) > a.prox) {
          const ang = Math.atan2(dy, dx); ir(a, 'prep', 9999); faz(a, 5);
          aviso(c, { dono: a, x: a.x, y: a.y - 2, ang, comp: 40, larg: 14, ms: 520, fim: (pegou) => { faz(a, 6); VA.sfx('mordida', { vol: 0.5 }); const nx = a.x + Math.cos(ang) * 16, ny = a.y + Math.sin(ang) * 16; if (cabe(c, nx, ny)) { a.x = nx; a.y = ny; } if (pegou) acertar(c, a); ir(a, 'pausa', 460); } });
        }
      } else if (a.est === 'pausa' && a.t <= 0) { ir(a, 'anda', 0); a.prox = agoraDe(c) + sorte(600, 1300); }
    } }, opc));

  // Rei dos Ratos: rola em linha reta (e fica tonto), cai de barriga e chama a ninhada.
  // Aos dois terços e a um terço da vida, a ninhada se espalha: enquanto houver rato solto, ele se protege.
  L.reiDosRatos = (cena, x, y, opc = {}) => novo(cena, 'a1_rei', x, y, Object.assign({ nome: 'Rei dos Ratos', chefe: true, pv: 330, meio: 30, raio: 22, xp: 140, vel: 40, dano: 7.5, morte: 'A ninhada se soltou!', pes: 0.93, poeira: NEVOA,
    mover(c, a, dt, livre) {
      a.fase += dt; por(a, a.est === 'rola' ? -Math.abs(Math.sin(a.fase / 70)) * 5 : 0); if (!livre) return;
      const p = c.player, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy); a.t -= dt; a.parte = a.parte || 0;
      const soltos = c.alvos.some((b) => b.cria && !b.quebrado); if (a.guarda !== soltos) { a.guarda = soltos; a.img.setTint(soltos ? 0xc8a8ff : 0xffffff); if (!soltos) a.img.clearTint(); }
      a.casca = a.est === 'tonto' ? 1.3 : soltos ? 0.35 : 1; // tonto dói mais; com a guarda, quase nada passa
      if (a.est === 'anda' && a.parte < 2 && a.pv <= a.pvMax * (a.parte ? 0.33 : 0.66)) {
        a.parte++; a.vel += 7; ir(a, 'grito', 1300); a.golpeTipo = 'magia'; faz(a, 5); VA.sfx('furia'); C.flutuar(c, a.x, a.cy - 40, 'A ninhada se espalha!', '#d8b0ff', true); c.cameras.main.shake(400, 0.004);
        const n = a.parte + (c.npcs.some((q) => q.grupo) ? 3 : 2); for (let i = 0; i < n; i++) { const g = (i / n) * Math.PI * 2 + 0.6; let rx = a.x + Math.cos(g) * 54, ry = a.y + Math.sin(g) * 36; if (!cabe(c, rx, ry)) { rx = a.x; ry = a.y + 6; } L.rato(c, rx, ry, { pv: 15 }).cria = true; } return;
      }
      if (a.est === 'anda') {
        vira(a, dx, dy); faz(a, 1 + (Math.floor(a.fase / 140) % 4)); if (d > 38) anda(c, a, dx, dy, dt); if (agoraDe(c) < a.prox) return;
        if (d > 78 || a.ultimo === 'cai') { // rola
          a.ultimo = 'rola'; a.golpeTipo = 'corre'; a.ang = Math.atan2(dy, dx); a.resta = 190; const ms = a.parte ? 760 : 950; ir(a, 'prep', 9999); faz(a, 5); VA.sfx('rosnado', { vol: 0.5 });
          aviso(c, { dono: a, x: a.x, y: a.y - 4, ang: a.ang, comp: 200, larg: 40, ms, fim: () => { ir(a, 'rola', 1000); a.bateu = false; VA.sfx('tremor', { vol: 0.3 }); } });
        } else { // cai de barriga
          a.ultimo = 'cai'; a.golpeTipo = 'forte'; ir(a, 'prep', 9999); faz(a, 5); VA.sfx('pesado', { vol: 0.5 });
          aviso(c, { dono: a, x: a.x, y: a.y, r: 58, ms: a.parte ? 760 : 920, fim: (pegou, o) => { faz(a, 6); VA.sfx('tremor', { vol: 0.5 }); c.cameras.main.shake(240, 0.005); poeira(c, o.x, o.y, o.r); if (pegou) acertar(c, a, 8.5); ir(a, 'pausa', 900); } });
        }
      } else if (a.est === 'rola') {
        const s = 0.25 * dt, nx = a.x + Math.cos(a.ang) * s, ny = a.y + Math.sin(a.ang) * s; a.resta -= s;
        if (!a.bateu && Math.hypot(p.x - a.x, (p.y - a.y) * 1.3) < 30 && !(p.altura > 4)) { a.bateu = true; acertar(c, a, 8.5); }
        const parede = !cabe(c, nx, ny); if (!parede) { a.x = nx; a.y = ny; }
        if (parede || a.resta <= 0) { ir(a, 'tonto', parede ? 2300 : 1600); faz(a, 6); C.flutuar(c, a.x, a.cy - 40, 'Tonto!', '#8ff4f0', true); if (parede) { VA.sfx('pesado'); c.cameras.main.shake(260, 0.006); poeira(c, a.x, a.y, 24); } }
      } else if (a.t <= 0 && a.est !== 'prep') { ir(a, 'anda', 0); a.prox = agoraDe(c) + (a.parte ? 750 : 1200); }
    } }, opc));
})();
