// VANAE — Ato II, Capítulo 6: tudo que é desenhado na terra sem nome. A Estrada Velha, a vila queimada, a casa pequena e a clareira.
// A vila pegou fogo faz muito tempo: pedra preta embaixo, hera por cima, e a flor-do-fogo, que só nasce onde já queimou.
// Objetos começam com k6_. Inimigos começam com hp_ (mesma folha de quadros das histórias, js/historias-arte.js). A luta está em js/cap6-luta.js.
(function () {
  const VA = window.VA, D = VA.desenho, A = VA.arte34, L = VA.lutas34, P = VA.pintor;
  const { R, linha, circulo, elipse, tela } = D, { bola, bloco, sombra, MAD, OURO } = A;
  const { obj, folha, braco, tingir, sinoD, FERRO } = A.kit;
  const OS = {}, sorteio = VA.rng, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const PEDRA = ['#38323e', '#54505a', '#76727a', '#9a969a', '#c0bcb8'], CARVAO = ['#16121a', '#241e28', '#383038', '#50464c', '#6e6264'], HERA = ['#1c4430', '#2c6440', '#448c50', '#70b464', '#b0dc8c'];
  const FOGO6 = ['#6c1c4c', '#a42c6c', '#dc4c90', '#f884b4', '#ffc8dc'], NEV = ['#1c1636', '#342a5c', '#544888', '#8078b8', '#b8b0e0'], ROSTO = ['#6c6494', '#9890bc', '#c4bedc', '#e4e0f0', '#ffffff'], MEL = ['#7a4218', '#b8702c', '#e0a04c', '#f4cc80', '#fff0c0'];
  const PELE = ['#8a5838', '#b88058', '#dcac80', '#f0cca4', '#fce4c8'], PANO = ['#7a2438', '#a83848', '#d05860', '#ec8c84', '#fcc4b4'];
  A.k6 = { FOGO6, HERA, NEV, PEDRA, CARVAO, PANO, PELE }; // js/cap6-ruinas.js usa as mesmas cores e peças

  // ==================== plantas ====================
  const cacho = (g, x, y, n, s, p) => { const r = sorteio(s); for (let i = 0; i < n; i++) { const X = Math.round(x + (r() - 0.5) * 16), Y = Math.round(y + (r() - 0.5) * 20); circulo(g, X, Y, 2, (p || HERA)[1]); circulo(g, X, Y - 1, 1, (p || HERA)[2 + ((r() * 2) | 0)]); } };
  // flor-do-fogo: hastes altas com a ponta cor-de-rosa
  const haste = (g, x, base, h, s) => { linha(g, x, base, x + (s & 1 ? 1 : -1), base - h, HERA[2]); for (let i = 0; i < h * 0.55; i++) { const w = i < 2 ? 0 : 1 + (i > h * 0.3 ? 1 : 0), Y = base - h + i; for (let k = -w; k <= w; k++) if ((k + i) % 2 === 0) R(g, FOGO6[k < 0 ? 3 : i & 1 ? 2 : 1], x + (s & 1 ? 1 : -1) + k, Y); } [3, 6].forEach((d) => { R(g, HERA[3], x - 2, base - d, 2, 1); R(g, HERA[2], x + 1, base - d - 1, 2, 1); }); };
  const flores = (w, h, l) => obj(w, h, (g) => l.forEach(([x, a], i) => haste(g, x, h - 2 - (i % 3), a, i)));
  OS.k6_flor0 = flores(26, 28, [[6, 18], [12, 24], [18, 20], [22, 14]]); OS.k6_flor1 = flores(18, 22, [[5, 14], [9, 19], [14, 15]]); OS.k6_flor2 = flores(34, 32, [[5, 16], [10, 24], [16, 28], [22, 22], [28, 18], [31, 12]]);

  // ==================== as casas queimadas ====================
  // parede de pedra quebrada em cima; o = { w, h, tw, topo: altura da parede em cada pedaço, por, jan, viga, s }
  const parede = (g, cx, base, tw, topo, s) => {
    const n = topo.length, r = sorteio(s), alto = (x) => { const u = ((x + tw) / (tw * 2)) * (n - 1), i = Math.min(n - 2, u | 0), k = u - i; return Math.round(topo[i] + (topo[i + 1] - topo[i]) * k + ((x * 7 + s) % 5) - 2); };
    for (let x = -tw; x < tw; x++) { const h = alto(x); for (let y = 0; y < h; y++) { const fil = (y / 7) | 0, junta = y % 7 === 0 || (x + (fil & 1) * 6 + 240) % 12 === 0, fumo = y > h - 9 - ((x * 13 + 90) % 7); let l = 2.3 - (x / tw) * 0.9 + (junta ? -1.3 : 0) + (y === h - 1 ? 1.2 : 0); R(g, (fumo ? CARVAO : PEDRA)[lim(Math.round(l + (fumo ? 0.6 : 0)), 0, 4)], cx + x, base - 1 - y); } }
    for (let i = 0; i < 16; i++) { const x = ((r() - 0.5) * tw * 1.8) | 0, h = alto(x), y = (r() * (h - 8)) | 0; R(g, PEDRA[3], cx + x, base - 5 - y, 4, 2); } return alto;
  };
  const buraco = (g, x, base, w, h, arco) => { for (let i = -w; i <= w; i++) { const t = arco ? Math.round((i / w) ** 2 * 5) : 0; R(g, '#1c1622', x + i, base - h + t, 1, h - t); if (t < h) R(g, PEDRA[3], x + i, base - h + t - 1, 1, 2); } R(g, '#100c16', x - w + 2, base - h + 7, w * 2 - 3, h - 7); };
  const viga = (g, x0, y0, x1, y1) => { [-1, 0, 1, 2].forEach((d) => linha(g, x0, y0 + d, x1, y1 + d, CARVAO[d < 0 ? 4 : d < 1 ? 3 : d < 2 ? 2 : 0])); };
  const entulho = (g, x, y, n, s) => { const r = sorteio(s); for (let i = 0; i < n; i++) { const w = 4 + ((r() * 7) | 0), h = 3 + ((r() * 4) | 0), X = Math.round(x + (r() - 0.5) * n * 7), Y = Math.round(y - r() * n * 0.7); bloco(g, X, Y - h, w, h, r() < 0.35 ? CARVAO : PEDRA); } };
  const ruina = (o) => obj(o.w, o.h, (g) => {
    const cx = o.w >> 1, base = o.h - 5; sombra(g, cx, base + 1, o.tw + 8, 3); (o.vigas || []).forEach((v) => viga(g, ...v)); if (o.atras) o.atras(g, cx, base); parede(g, cx, base, o.tw, o.topo, o.s);
    if (o.por !== undefined) buraco(g, cx + o.por, base, 10, 32, true); (o.jan || []).forEach(([x, y]) => { buraco(g, cx + x, base - y, 6, 14); R(g, PEDRA[4], cx + x - 8, base - y, 17, 2); });
    (o.hera || []).forEach(([x, y, n], i) => { cacho(g, cx + x, base - y, n, o.s + i); for (let k = 0; k < 12; k++) R(g, HERA[1 + (k % 3)], cx + x + Math.round(Math.sin(k * 0.9) * 2), base - y + 8 + k, 1, 1); }); if (o.frente) o.frente(g, cx, base); (o.monte || []).forEach(([x, n], i) => entulho(g, cx + x, base + 2, n, o.s * 3 + i)); (o.flor || []).forEach(([x, h], i) => haste(g, cx + x, base + 2, h, i));
  });
  Object.assign(A.k6, { parede, buraco, viga, entulho, ruina, cacho, haste });
  // a padaria: sobrou o forno, a chaminé e a pá
  OS.k6_padaria = ruina({ w: 148, h: 112, tw: 60, s: 11, topo: [54, 40, 58, 60, 34, 24, 40, 44], por: 28, jan: [[-2, 22]], hera: [[-52, 36, 12], [48, 26, 9]], vigas: [[52, 50, 132, 64]], monte: [[56, 6]], flor: [[-64, 18], [-60, 24], [66, 16]],
    atras: (g, cx) => { bloco(g, cx - 46, 4, 18, 74, PEDRA); bloco(g, cx - 49, 2, 24, 6, CARVAO); }, frente: (g, cx, base) => { const X = cx - 34; for (let j = 0; j < 30; j++) { const w = Math.round(Math.sqrt(1 - ((j - 30) / 30) ** 2) * 21); for (let i = -w; i <= w; i++) R(g, ['#5c2c24', '#84443a', '#a8604c', '#c88468', '#e8b090'][lim(Math.round(2.6 - (i / (w + 1)) * 1.5 - ((i + j * 2) % 9 === 0 ? 1 : 0)), 0, 4)], X + i, base - 31 + j); } elipse(g, X, base - 9, 9, 7, '#1c1016'); R(g, '#1c1016', X - 9, base - 9, 19, 8); bloco(g, X - 14, base - 3, 29, 4, PEDRA); linha(g, X + 19, base - 34, X + 25, base - 2, MAD[3]); linha(g, X + 20, base - 34, X + 26, base - 2, MAD[1]); elipse(g, X + 18, base - 38, 4, 6, MAD[2]); } });
  // a escola: paredes baixas, três janelas iguais
  OS.k6_escola = ruina({ w: 152, h: 100, tw: 64, s: 23, topo: [30, 52, 46, 62, 58, 44, 50, 26], por: 0, jan: [[-42, 18], [-24, 18], [28, 18], [46, 16]], hera: [[58, 30, 11], [-60, 20, 8]], vigas: [[76, 16, 76, 40], [30, 46, 76, 16], [76, 16, 118, 48]], monte: [[-58, 5], [60, 4]], flor: [[62, 20], [66, 15]],
    frente: (g, cx, base) => { bloco(g, cx - 15, base - 48, 31, 10, MAD); D.textoPixel(g, 'ABC', cx, base - 46, '#e8d8b0'); } });
  // a ferraria: aberta de um lado, com a bigorna ainda no lugar
  OS.k6_ferraria = ruina({ w: 146, h: 108, tw: 58, s: 37, topo: [60, 66, 50, 38, 22, 12, 8, 6], jan: [[-34, 24]], hera: [[-52, 44, 13], [-14, 34, 7]], vigas: [[34, 40, 124, 48], [120, 48, 122, 102]], monte: [[50, 5]], flor: [[-62, 20], [-66, 26]],
    frente: (g, cx, base) => { const X = cx + 18; bloco(g, X - 6, base - 12, 12, 12, MAD); bloco(g, X - 5, base - 17, 10, 6, FERRO); bloco(g, X - 13, base - 24, 26, 8, FERRO); for (let i = 0; i < 9; i++) R(g, FERRO[2], X + 12 + i, base - 23 + (i >> 2), 1, 5 - (i >> 1)); R(g, FERRO[4], X - 12, base - 24, 24, 1); bloco(g, cx - 52, base - 20, 20, 19, CARVAO); elipse(g, cx - 42, base - 20, 9, 3, '#100c14'); } });
  // a casa da florista: canteiros que ninguém plantou, e que mesmo assim deram flor
  OS.k6_florista = ruina({ w: 140, h: 104, tw: 54, s: 41, topo: [22, 34, 56, 64, 62, 48, 28, 30], por: -14, jan: [[20, 22]], hera: [[-48, 20, 9], [44, 24, 12], [4, 52, 9]], vigas: [[78, 20, 78, 44], [40, 52, 78, 20], [78, 20, 94, 32]], monte: [[-50, 4]], flor: [[-62, 22]],
    frente: (g, cx, base) => { [[24, 26]].forEach(([x, w]) => { bloco(g, cx + x, base - 9, w, 9, MAD); for (let i = 0; i < 6; i++) haste(g, cx + x + 3 + i * 4, base - 8, 11 + ((i * 5) % 7), i); }); } });
  // a casa da avó: a varanda aguentou
  const avo = (caiu) => ruina({ w: 156, h: 112, tw: 60, s: 53, topo: caiu ? [58, 52, 30, 12, 6, 8, 5, 4] : [58, 52, 62, 56, 64, 48, 60, 54], por: -20, jan: caiu ? [] : [[20, 22], [42, 22]], hera: caiu ? [[-54, 34, 11]] : [[-54, 34, 11], [50, 36, 11]], vigas: caiu ? [[40, 62, 118, 100]] : [[78, 24, 78, 52], [34, 54, 78, 24], [78, 24, 124, 56]], monte: caiu ? [[30, 11], [48, 9], [10, 7]] : [[62, 4]], flor: [[-66, 16]] });
  OS.k6_avo = avo(false); OS.k6_avo1 = avo(true);
  // a casa pequena, um pouco longe das outras: o fogo passou, mas ela ficou de pé
  OS.k6_casinha = obj(96, 100, (g) => {
    const cx = 48, base = 95; sombra(g, cx, 96, 42, 3); for (let j = 0; j < 30; j++) { const w = Math.round(10 + j * 1.05); for (let x = -w; x <= w; x++) { const f = (j / 6) | 0, u = (x + (f & 1) * 4 + 200) % 8, fura = Math.hypot((x - 17) / 9, (j - 15) / 7) < 1; let l = 2.2 - (x / w) * 1 + (u < 2 ? 0.8 : u > 5 ? -0.8 : 0) - (j % 6 > 4 ? 1.3 : 0); R(g, fura ? '#1a141e' : (x > 4 && j < 24 ? CARVAO : ['#4a2c28', '#6c4234', '#8c5a44', '#ac785c', '#cca484'])[lim(Math.round(l), 0, 4)], cx + x, 18 + j); } } viga(g, cx + 10, 30, cx + 26, 36);
    parede(g, cx, base, 32, [46, 47, 46, 47, 46], 61); R(g, CARVAO[0], cx - 40, 48, 81, 2); buraco(g, cx - 6, base, 9, 28, true); for (let i = -8; i <= 8; i++) R(g, MAD[i % 4 === 0 ? 0 : 2], cx - 6 + i, base - 27 + Math.round((i / 8) ** 2 * 4), 1, 27 - Math.round((i / 8) ** 2 * 4)); circulo(g, cx - 1, base - 12, 1, OURO[3]); buraco(g, cx + 18, base - 18, 6, 13); R(g, PEDRA[4], cx + 10, base - 18, 17, 2);
    cacho(g, cx - 28, base - 30, 12, 5); cacho(g, cx + 30, base - 14, 8, 9); [[-36, 18], [-40, 12], [36, 20], [40, 14]].forEach(([x, h], i) => haste(g, cx + x, base + 1, h, i)); [[-22, 3], [-19, 6], [-24, 7]].forEach(([x, y]) => R(g, '#e8d8b0', cx + x, base - 20 + y, 2, 1)); // três riscos na parede: alguém media o tamanho de uma criança
  });

  // ==================== coisas da vila ====================
  // o sino da escola, num poste. k = para que lado ele balança
  const sino = (k) => obj(54, 86, (g) => { sombra(g, 27, 82, 20, 2); bloco(g, 5, 14, 6, 68, CARVAO); bloco(g, 43, 14, 6, 68, MAD); bloco(g, 1, 9, 52, 7, MAD); R(g, CARVAO[1], 1, 9, 16, 7); viga(g, 11, 28, 20, 16); viga(g, 42, 28, 34, 16); g.save(); g.translate(27, 17); g.rotate(k * 0.3); sinoD(g, 0, 0, 13, OURO); linha(g, 5, 7, 2, 12, '#3a2410'); linha(g, 2, 12, 6, 17, '#3a2410'); g.restore(); linha(g, 27 + k * 6, 40, 27 + k * 9, 60, '#c8a468'); cacho(g, 8, 62, 7, 3); });
  OS.k6_sino = sino(0); OS.k6_sino_1 = sino(1); OS.k6_sino_2 = sino(0); OS.k6_sino_3 = sino(-1);
  // árvores que queimaram e brotaram de novo
  const seca = (s, balanco) => obj(balanco === undefined ? 94 : 124, 124, (g) => { // a folha do desenho sobra dos lados e em cima: a copa nunca fica cortada
    g.translate(10, 14); const x = 34, r = sorteio(s); sombra(g, x, 106, 16, 3); for (let y = 30; y < 106; y++) { const w = Math.round(4 + ((y - 30) / 76) ** 3 * 6 + (y > 100 ? 2 : 0)), d = Math.round(Math.sin(y / 17 + s) * 3); for (let i = -w; i <= w; i++) R(g, (i > 1 && y > 52 && y < 92 ? CARVAO : ['#2c1e24', '#4a3230', '#6a4a40', '#8c6854', '#b0907a'])[lim(Math.round(2.4 - (i / w) * 1.6), 0, 4)], x + i + d, y); }
    const galho = (x0, y0, x1, y1, w) => { for (let k = 0; k <= 30; k++) circulo(g, Math.round(x0 + (x1 - x0) * (k / 30)), Math.round(y0 + (y1 - y0) * (k / 30) - Math.sin((k / 30) * 3) * 4), Math.max(1, Math.round(w * (1 - k / 45))), k & 1 ? '#4a3230' : '#6a4a40'); };
    galho(x, 44, 10, 24, 3); galho(x, 36, 34, 8, 3); if (balanco === undefined) galho(x, 48, 62, 28, 3); else galho(x, 46, 94, 32, 4);
    [[10, 22], [20, 14], [34, 8], [46, 14], [58, 24], ...(balanco === undefined ? [[64, 32]] : [[74, 26], [90, 28]])].forEach(([a, b], i) => { const n = 5 + ((r() * 4) | 0); for (let q = 0; q < n; q++) { const X = Math.round(a + (r() - 0.5) * 18), Y = Math.round(b + (r() - 0.5) * 13), z = 4 + ((r() * 3) | 0); circulo(g, X, Y, z, HERA[1]); circulo(g, X - 1, Y - 1, z - 1, HERA[2]); circulo(g, X - 2, Y - 2, Math.max(1, z - 3), HERA[(i + q) % 3 ? 3 : 4]); } });
    if (balanco !== undefined) { const b = balanco, y1 = 88 - Math.abs(b), X = 78 + b * 3; [-7, 7].forEach((d) => { linha(g, 78 + d, 36, X + d, y1, '#c8a468'); linha(g, 79 + d, 36, X + d + 1, y1, '#8a6438'); }); g.save(); g.translate(X, y1); g.rotate(-b * 0.05); bloco(g, -11, 0, 22, 4, MAD); g.restore(); elipse(g, 78, 106, 12, 2, 'rgba(12,8,20,.3)'); }
  });
  OS.k6_seca0 = seca(3); OS.k6_seca1 = seca(8); OS.k6_balanco = seca(5, 0); [2, 3, 2, 0, -2, -3, -2].forEach((b, i) => { OS['k6_balanco_' + (i + 1)] = seca(5, b); });
  // a placa da estrada: o nome foi raspado
  OS.k6_placa = obj(66, 56, (g) => { sombra(g, 33, 52, 14, 2); bloco(g, 30, 22, 6, 30, CARVAO); bloco(g, 3, 6, 58, 19, MAD); for (let i = 0; i < 9; i++) R(g, CARVAO[3], 61, 8 + i, 1 + Math.min(i, 8 - i), 1); for (let i = 0; i < 20; i++) linha(g, 9 + i * 2, 11 + ((i * 5) % 4), 13 + i * 2, 19 - ((i * 3) % 4), i % 3 ? '#d8b078' : MAD[0]); for (let x = 3; x < 24; x++) for (let y = 6; y < 25; y++) if ((x - 3) + (24 - y) < 13 + ((x * y) % 4)) R(g, CARVAO[(x + y) % 3], x, y); cacho(g, 33, 46, 6, 2); });
  OS.k6_cova = obj(38, 20, (g) => { elipse(g, 19, 13, 17, 6, '#3c2a24'); elipse(g, 19, 11, 16, 6, '#6a4a38'); elipse(g, 17, 9, 11, 4, '#8a644a'); [[8, 10], [15, 6], [24, 9], [28, 12], [20, 13]].forEach(([x, y]) => R(g, '#a88464', x, y, 3, 1)); R(g, OURO[3], 21, 5, 4, 2); R(g, OURO[4], 22, 4, 2, 1); });
  OS.k6_cova1 = obj(38, 18, (g) => { elipse(g, 19, 10, 17, 6, '#8a644a'); elipse(g, 19, 10, 15, 5, '#4a3228'); elipse(g, 20, 11, 11, 3, '#2c1c1a'); [[4, 6], [30, 5], [32, 13]].forEach(([x, y]) => circulo(g, x, y, 2, '#8a644a')); });
  OS.k6_banco = obj(50, 26, (g) => { sombra(g, 25, 23, 21, 2); [8, 38].forEach((x) => bloco(g, x, 12, 5, 11, CARVAO)); bloco(g, 2, 7, 46, 6, MAD); R(g, CARVAO[2], 34, 7, 14, 6); cacho(g, 5, 16, 4, 6); });
  OS.k6_cadeira = obj(32, 38, (g) => { sombra(g, 16, 35, 13, 1); for (let i = 0; i < 25; i++) R(g, MAD[1], 3 + i, 33 - Math.round((1 - ((i - 12) / 12) ** 2) * -2) - Math.round(((i - 12) / 12) ** 2 * 3), 1, 2); bloco(g, 7, 20, 18, 4, MAD); [[8, 4, 16], [21, 4, 16], [8, 24, 9], [22, 24, 9]].forEach(([x, y, h]) => bloco(g, x, y, 3, h, MAD)); [6, 11, 15].forEach((y) => R(g, MAD[3], 11, y, 10, 2)); });
  OS.k6_cerca = obj(48, 26, (g) => { sombra(g, 24, 23, 20, 1); [4, 16, 29, 40].forEach((x, i) => { const h = [18, 13, 19, 9][i]; bloco(g, x, 23 - h, 5, h, i & 1 ? CARVAO : MAD); }); viga(g, 4, 13, 34, 14); });
  OS.k6_poco = obj(48, 54, (g) => { sombra(g, 24, 50, 20, 2); elipse(g, 24, 40, 20, 10, PEDRA[1]); elipse(g, 24, 36, 20, 9, PEDRA[3]); elipse(g, 24, 36, 14, 6, '#141c34'); elipse(g, 22, 37, 7, 2, '#3c6890'); for (let i = 0; i < 9; i++) R(g, PEDRA[0], 5 + i * 5, 41 + Math.round(Math.sin(i / 2.6) * 4), 1, 5); bloco(g, 5, 8, 5, 28, CARVAO); bloco(g, 38, 16, 5, 20, CARVAO); viga(g, 5, 9, 40, 17); cacho(g, 40, 38, 8, 7); });
  // a pedra que o grupo põe no meio da praça (0 = lisa · 1 = escrita, com flores)
  const lapide = (k) => obj(64, 62, (g) => { sombra(g, 32, 58, 25, 3); for (let y = 0; y < 44; y++) { const w = Math.round(20 - Math.max(0, 9 - y) ** 2 * 0.17 + (y > 38 ? 2 : 0)); for (let x = -w; x <= w; x++) R(g, PEDRA[lim(Math.round(2.9 - (x / w) * 1.2 - (y / 44) * 0.8 + ((x * 5 + y * 3) % 17 === 0 ? -0.9 : 0)), 0, 4)], 32 + x, 12 + y); } if (k) { [18, 24, 30, 36, 42].forEach((y, i) => { const w = [16, 22, 18, 22, 12][i]; for (let x = 0; x < w; x++) if ((x * 7 + i * 3) % 5) R(g, '#3a3442', 32 - (w >> 1) + x, y + (x % 3 === 1 ? 1 : 0), 1, 2); }); [[4, 20], [8, 26], [12, 18], [52, 22], [56, 28], [60, 17]].forEach(([x, h], i) => haste(g, x, 59, h, i)); } });
  OS.k6_pedra = lapide(0); OS.k6_pedra1 = lapide(1);
  OS.k6_muda = obj(22, 14, (g) => { elipse(g, 11, 9, 10, 4, '#4a3228'); elipse(g, 11, 8, 8, 3, '#7a563e'); });
  OS.k6_muda1 = obj(26, 34, (g) => { elipse(g, 13, 30, 11, 3, '#4a3228'); elipse(g, 13, 29, 9, 2, '#7a563e'); [[8, 18, 0], [13, 25, 1], [18, 20, 0]].forEach(([x, h, s]) => haste(g, x, 29, h, s)); });
  OS.k6_sementes = obj(24, 24, (g) => { sombra(g, 12, 21, 9, 1); bola(g, 12, 14, 8, 8, ['#6a4a2c', '#946c40', '#bc9460', '#dcbc88', '#f4e0b8'], 1); bloco(g, 8, 3, 8, 5, ['#6a4a2c', '#946c40', '#bc9460', '#dcbc88', '#f4e0b8']); R(g, FOGO6[2], 7, 7, 10, 2); haste(g, 12, 19, 9, 0); });
  // a clareira: a pedra grande e o que sobrou do muro
  OS.k6_pedrona = obj(86, 58, (g) => { sombra(g, 43, 54, 38, 3); bola(g, 43, 33, 38, 22, PEDRA, 2); bola(g, 26, 24, 17, 12, PEDRA, 5); for (let i = 0; i < 5; i++) linha(g, 50 + i * 4, 18 + i * 3, 56 + i * 3, 30 + i * 3, PEDRA[1]); [[14, 18], [30, 12], [58, 20]].forEach(([x, y], i) => { elipse(g, x, y, 9, 3, HERA[2]); elipse(g, x - 2, y - 1, 6, 2, HERA[3]); cacho(g, x + 4, y + 5, 3, i); }); });
  // um baú pequeno de criança, dentro da casa, e as outras coisas do quarto
  OS.k6_cama = obj(48, 58, (g) => { sombra(g, 24, 54, 21, 2); bloco(g, 4, 8, 40, 12, MAD); bloco(g, 5, 20, 38, 30, ['#8a7c84', '#b0a2a4', '#d0c4c0', '#e8ded4', '#fbf4ea']); bloco(g, 9, 19, 30, 10, ['#a89ca0', '#c8bcbc', '#e4dad4', '#f4ece4', '#ffffff']); for (let y = 31; y < 50; y++) for (let x = 5; x < 43; x++) R(g, PANO[((x >> 2) + (y >> 2)) & 1 ? 2 : 3], x, y); R(g, PANO[4], 5, 31, 38, 1); [[34, 44, 6], [38, 48, 5]].forEach(([x, y, r]) => circulo(g, x, y, r, CARVAO[2])); bloco(g, 4, 50, 40, 5, MAD); });
  OS.k6_desenhos = obj(64, 30, (g) => { [[2, 4, '#7cb0d8'], [23, 2, '#e8c45c'], [44, 5, '#d87c90']].forEach(([x, y, c], i) => { bloco(g, x, y, 18, 21, ['#a89c88', '#d0c4b0', '#ece2cc', '#f8f0dc', '#ffffff']); if (i === 0) { circulo(g, x + 6, y + 8, 3, c); R(g, c, x + 5, y + 11, 3, 6); circulo(g, x + 12, y + 10, 2, '#d85868'); R(g, '#d85868', x + 11, y + 12, 3, 5); } else if (i === 1) { circulo(g, x + 9, y + 9, 5, c); for (let k = 0; k < 8; k++) R(g, c, Math.round(x + 9 + Math.cos(k * 0.785) * 7), Math.round(y + 9 + Math.sin(k * 0.785) * 7), 1, 1); } else { R(g, c, x + 5, y + 9, 9, 8); for (let k = 0; k < 6; k++) R(g, '#8a4a34', x + 4 + k, y + 8 - k, 11 - k * 2, 1); } for (let k = 0; k < 6; k++) R(g, CARVAO[1], x + 13 + k, y + 15 + ((k * 5) % 6), 5 - Math.min(4, k), 2); }); });
  OS.k6_baunzinho = obj(36, 28, (g) => { sombra(g, 18, 25, 15, 1); bloco(g, 3, 10, 30, 15, MAD); for (let j = 0; j < 7; j++) R(g, MAD[j < 2 ? 4 : 3], 3 + (j < 2 ? 2 - j : 0), 4 + j, 30 - (j < 2 ? (2 - j) * 2 : 0), 1); R(g, OURO[2], 3, 11, 30, 2); circulo(g, 18, 14, 2, OURO[3]); R(g, CARVAO[1], 25, 6, 8, 12); });

  // ==================== as coisas dos moradores ====================
  // cada uma é desenhada uma vez em 36 x 36: serve para o chão, para o minigame (js/cap6-jogos.js) e para o balão da luta
  const COISAS = {
    estrela: (g) => { const ponta = (r, l, c, dy) => { for (let a = 0; a < 5; a++) { const w = a * 1.2566 - 1.5708; for (let k = 0; k <= l; k++) circulo(g, Math.round(18 + Math.cos(w) * k), Math.round(19 + dy + Math.sin(w) * k), Math.max(0, Math.round(r * (1 - k / (l + 3)))), c); } }; ponta(8, 15, FERRO[1], 1); ponta(8, 15, FERRO[4], -1); ponta(7, 14, FERRO[3], 0); ponta(5, 11, '#3a2018', 0); ponta(4, 10, '#5c3424', 1); R(g, '#ffffff', 17, 3, 1, 4); R(g, '#ffffff', 5, 14, 4, 1); [[14, 20], [21, 17], [18, 25]].forEach(([x, y]) => R(g, '#c8925c', x, y, 2, 1)); }, // a fôrma do pão em estrela
    sineta: (g) => { bloco(g, 15, 1, 6, 13, MAD); R(g, OURO[2], 14, 13, 8, 2); sinoD(g, 18, 14, 11, OURO); [[12, 25], [18, 27], [24, 25]].forEach(([x, y]) => circulo(g, x, y, 1, OURO[1])); },
    ferradura: (g) => { for (let a = -40; a <= 220; a += 2) { const w = a * 0.01745, x = 18 + Math.cos(w) * 12, y = 20 - Math.sin(w) * 13; circulo(g, Math.round(x), Math.round(y), 4, FERRO[1]); } for (let a = -40; a <= 220; a += 2) { const w = a * 0.01745, x = 17.4 + Math.cos(w) * 12, y = 19.4 - Math.sin(w) * 13; circulo(g, Math.round(x), Math.round(y), 2, FERRO[a > 90 ? 4 : 3]); } [-10, 30, 65, 115, 150, 190].forEach((a) => { const w = a * 0.01745; R(g, FERRO[0], Math.round(17 + Math.cos(w) * 12), Math.round(19 - Math.sin(w) * 13), 2, 2); }); },
    piao: (g) => { for (let j = 0; j < 22; j++) { const w = Math.round(j < 6 ? 6 + j * 1.2 : 13 * (1 - (j - 6) / 17) + 1), c = j % 8 < 3 ? PANO : j % 8 < 5 ? OURO : ['#1c3c6c', '#2c5c9c', '#4484c4', '#74b0e0', '#c0e0f8']; for (let x = -w; x <= w; x++) R(g, c[lim(Math.round(2.6 - (x / (w + 1)) * 1.7), 0, 4)], 18 + x, 8 + j); } bloco(g, 16, 1, 4, 8, MAD); R(g, FERRO[3], 17, 30, 2, 4); },
    flauta: (g) => { for (let i = 0; i < 28; i++) { const x = 4 + i, y = 30 - i; circulo(g, x, y, 3, MAD[1]); circulo(g, x - 1, y - 1, 2, MAD[3]); R(g, MAD[4], x - 2, y - 2, 1, 1); } [10, 14, 18, 23].forEach((i) => circulo(g, 4 + i, 29 - i, 1, '#1c1016')); [[7, 27], [27, 7]].forEach(([x, y]) => { circulo(g, x, y, 4, OURO[1]); circulo(g, x - 1, y - 1, 3, OURO[3]); }); },
    novelo: (g) => { const p = ['#1c4c54', '#2c7074', '#44989a', '#78c4bc', '#c0ece0']; bola(g, 17, 20, 13, 12, p, 1); for (let i = -9; i <= 9; i += 3) for (let k = 0; k < 14; k++) R(g, p[(k + i) & 1 ? 4 : 1], 10 + k + (i > 0 ? 1 : 0), Math.round(20 + i * 0.8 - Math.sin(k / 4.5) * 4)); linha(g, 24, 29, 33, 33, p[3]); [[4, 4, 27, 29], [31, 3, 9, 30]].forEach(([a, b, c, d]) => { linha(g, a, b, c, d, FERRO[1]); linha(g, a + 1, b, c + 1, d, FERRO[4]); }); circulo(g, 4, 4, 2, PANO[2]); circulo(g, 31, 3, 2, PANO[2]); },
    boneca: (g) => { R(g, '#5a3420', 10, 3, 16, 12); circulo(g, 18, 9, 8, '#5a3420'); [[8, 12], [28, 12]].forEach(([x, y]) => { circulo(g, x, y, 3, '#7a4a2c'); circulo(g, x, y + 5, 2, '#5a3420'); R(g, PANO[2], x - 1, y + 2, 3, 1); }); circulo(g, 18, 11, 6, PELE[2]); circulo(g, 17, 10, 5, PELE[3]); R(g, '#7a4a2c', 11, 4, 14, 4); R(g, '#9a6440', 12, 4, 8, 1); [15, 20].forEach((x) => { circulo(g, x, 11, 1, '#241820'); }); R(g, PANO[3], 13, 14, 2, 1); R(g, PANO[3], 21, 14, 2, 1); R(g, PANO[1], 17, 15, 3, 1); for (let j = 0; j < 13; j++) { const w = 4 + ((j * 0.55) | 0); for (let x = -w; x <= w; x++) R(g, (j > 10 ? ['#b0a49c', '#d0c4b8', '#ece2d4', '#fbf4ea', '#ffffff'] : PANO)[lim(Math.round(2.5 - (x / w) * 1.6), 0, 4)], 18 + x, 18 + j); } [[9, 21], [26, 21]].forEach(([x, y]) => { R(g, PELE[2], x, y, 3, 5); R(g, PANO[2], x, y - 2, 3, 3); }); [14, 20].forEach((x) => { R(g, PELE[2], x, 31, 2, 2); R(g, '#3a2430', x - 1, 33, 4, 2); }); R(g, CARVAO[2], 23, 27, 3, 4); },
  };
  A.k6.COISAS = COISAS; for (const k in COISAS) OS['k6_' + k] = obj(38, 38, (g) => { g.translate(1, 1); COISAS[k](g); });
  // as versões pequenas, para o chão e para a mão das pessoas (k6_estrelac, k6_bonecac...), estão em js/cap6-ruinas.js
  // a mão de névoa que sai do chão (quatro quadros)
  [10, 22, 34, 38].forEach((h, q) => { OS['k6_mao' + (q ? '_' + q : '')] = obj(34, 46, (g) => { elipse(g, 17, 42, 14, 3, NEV[0]); for (let j = 0; j < h - 8; j++) { const w = 4 + (j < 4 ? 2 : 0); for (let x = -w; x <= w; x++) R(g, NEV[lim(Math.round(2.6 - (x / w) * 1.5), 0, 4)], 17 + x + Math.round(Math.sin(j / 5 + q) * 1.5), 42 - j); } const y = 42 - h + 8; if (h > 12) { circulo(g, 17, y, 6, NEV[2]); circulo(g, 16, y - 1, 4, NEV[3]); [[-7, -5], [-4, -10], [1, -11], [6, -8]].forEach(([a, b], i) => { const f = q === 3 ? 0.6 : 1; for (let k = 0; k < 8; k++) circulo(g, Math.round(17 + a * f * (k / 7) + a * 0.3), Math.round(y + b * f * (k / 7)), 1, NEV[i < 2 ? 4 : 3]); }); } }, '#100c22'); });
  // o balão de pensamento
  OS.k6_balao = obj(38, 40, (g) => { bloco(g, 2, 1, 33, 30, ['#c8b8a0', '#e4d8c4', '#f8f0e0', '#fffaf0', '#ffffff']); circulo(g, 18, 34, 2, '#f8f0e0'); circulo(g, 18, 38, 1, '#f8f0e0'); }, '#2a1c30');

  // ==================== os inimigos ====================
  // Fiapo: um pedaço de névoa solta, com um olho só. A névoa se bate; as pessoas, não.
  const fiapo = folha(44, 46, (g, v, q, b, s) => {
    const cx = 21, cy = 21 + b * 2 + [0, -1, 0, 1, 0, -4, 3][q], t = q; elipse(g, cx, 43, 9, 2, 'rgba(12,8,20,.35)'); for (let j = 0; j < 18; j++) { const w = Math.round(9 * (1 - j / 18) ** 0.8), d = Math.round(Math.sin(j / 3 + t * 1.4) * (1 + j / 6)) + (v === 'l' ? -Math.round(j / 4) : 0); for (let x = -w; x <= w; x++) R(g, NEV[lim(Math.round(2.4 - (x / (w + 1)) * 1.3 - j / 16), 0, 4)], cx + x + d, cy + 6 + j); }
    bola(g, cx, cy, 11, 10, NEV, 0); [[-9, -7], [0, -11], [9, -7]].forEach(([x, y], i) => { const k = ((t + i) % 3) - 1; circulo(g, cx + x, cy + y - k, 3, NEV[2]); circulo(g, cx + x - 1, cy + y - 1 - k, 1, NEV[4]); }); if (v === 'c') return;
    const e = v === 'l' ? 5 : 0; elipse(g, cx + e, cy - 1, 5, q === 6 ? 2 : 5, '#0c0818'); circulo(g, cx + e, cy - 1, q >= 5 ? 3 : 2, q >= 5 ? '#ffb0d0' : '#fff0b8'); R(g, '#ffffff', cx + e - 1, cy - 2); if (q >= 5) { elipse(g, cx + e, cy + 7, 5, 3, '#0c0818'); R(g, '#ffffff', cx + e - 3, cy + 5, 1, 2); R(g, '#ffffff', cx + e + 2, cy + 5, 1, 2); }
  }, '#0c0818');
  L.novosPequenos.fiapo = ['hp_fiapo', 'Fiapo de Névoa', 22, 12, 58, 'Sumiu no vento!', [0x342a5c, 0x8078b8, 0xb8b0e0]];

  // Os Que Ficaram: um monte de gente dentro de uma névoa só. Rostos tristes, não bravos.
  // poucos rostos, grandes e simples, em cores chapadas: o mesmo traço dos outros chefes
  const GENTE6 = [[-36, 26, 12], [34, 24, 12], [-1, 6, 14], [-17, 50, 11], [19, 52, 11]];
  const cabeca = (g, x, y, r, boca) => {
    circulo(g, x, y, r + 3, NEV[0]); circulo(g, x, y, r + 2, NEV[2]); circulo(g, x - 2, y - 2, r, NEV[3]); elipse(g, x, y + 2, r - 2, r - 1, NEV[1]); elipse(g, x, y + 2, r - 3, r - 2, ROSTO[2]); elipse(g, x + 3, y + 4, r - 7, r - 5, ROSTO[1]);
    [-4, 4].forEach((o) => { R(g, '#181030', x + o - 1, y - 1, 3, 4); R(g, '#fff0c0', x + o - 1, y - 1, 1, 1); R(g, NEV[1], x + o - (o < 0 ? 2 : 1), y - 4, 4, 1); R(g, NEV[1], x + o + (o < 0 ? -3 : 3), y - 3, 1, 1); R(g, '#a8dcf8', x + o, y + 4, 1, 3); });
    if (boca) { R(g, '#181030', x - 2, y + 6, 5, 5); R(g, '#4c2850', x - 1, y + 9, 3, 1); } else R(g, '#181030', x - 1, y + 8, 3, 1);
  };
  function multidao(g, v, q, b, s, I) {
    v = 'f'; // a multidão olha sempre para a frente
    const cx = 104, base = 151, sobe = I(0, 12, -8, { m: 16, r: 6 }), larg = I(0, -4, 10, { m: 2, r: 8 }), boca = q >= 5, F = I.fase || 0; elipse(g, cx, base + 1, 66 + larg, 5, 'rgba(12,8,24,.4)');
    // o corpo é um rolo de névoa: bolas grandes, três tons, sem miudeza
    const alt = 100 + sobe, rolos = []; for (let i = 0; i < 7; i++) { const k = i / 6, w = (60 + larg) * Math.sqrt(1 - (1 - k * 0.94 - 0.06) ** 2); [-1, 1].forEach((l) => rolos.push([cx + l * w * 0.8 + Math.sin(F + i * 1.4 + l) * 2, base - alt + 14 + k * (alt - 22), 15 + k * 3])); }
    [[4, 0, 0], [1, 0, 1], [-3, -3, 2]].forEach(([mais, dx, tom]) => { rolos.forEach(([x, y, r]) => circulo(g, Math.round(x + dx), Math.round(y + dx), Math.max(2, Math.round(r + mais - tom * 2)), NEV[tom])); for (let j = 8; j < alt; j++) { const k = j / alt, w = Math.round((52 + larg - tom * 3 + mais) * Math.sqrt(1 - (1 - k) ** 2.2)); R(g, NEV[tom === 2 && k > 0.72 ? 1 : tom], cx - w + dx, base - alt + j, w * 2 + 1, 1); } });
    for (let i = 0; i < 9; i++) { const x = cx - 66 + i * 16.5, h = 8 + Math.round(2 * Math.sin(F * 1.4 + i * 1.7)); circulo(g, Math.round(x), base - 3, h, NEV[1]); circulo(g, Math.round(x) - 2, base - 6, h - 4, NEV[2]); } // a barra de névoa
    // braços que pedem, não que batem
    const ax = I(50, 58, 66, { m: 44, r: 72 }), ay = I(78, 34, 128, { m: 26, r: 60 }); [[-1, 0], [1, 6]].forEach(([l, d]) => { braco(g, cx + l * 38, base - 52, cx + l * ax, ay + d, 6, NEV); const X = cx + l * ax, Y = ay + d; circulo(g, X, Y, 6, NEV[3]); [-0.9, -0.3, 0.3, 0.9].forEach((w) => { const a = (ay > 100 ? 1.57 : -1.57) + w; for (let n = 4; n < 13; n++) circulo(g, Math.round(X + Math.cos(a) * n), Math.round(Y + Math.sin(a) * n), 1, NEV[4]); }); });
    GENTE6.forEach(([x, y, r], i) => cabeca(g, cx + x + Math.round(Math.sin(F + i * 1.3) * 2), 66 - (sobe >> 1) + y + Math.round(Math.sin(F * 0.8 + i * 2) * 2) + b, r, boca));
  }
  const ficaram = folha(208, 160, multidao, '#0c0820');
  Object.assign(A.chefes, { hp_ficaram: { jeito: 0.25 } });
  Object.assign(A.tiras, { hp_fiapo: fiapo, hp_ficaram: ficaram });

  // ---------- paletas de chão ----------
  const VELHA = { g: ['#4c6048', '#60784e', '#7c945a', '#9cb070', '#c4d098'], gb: '#364838', d: ['#645048', '#7c645a', '#988070', '#b49c88', '#d4c0a8'], p: ['#5c5860', '#74707a', '#8e8a90', '#aaa6a6', '#cac6c0'], pb: '#403c48', k: ['#5c5864', '#76727e', '#929096', '#b0aeb0', '#d2d0cc'], kb: '#444050', flores: [FOGO6[2], FOGO6[3], '#ffffff', FOGO6[2]] };
  P.PAL.velha6 = Object.assign({}, P.PAL.lago, VELHA); P.PAL.vila6 = Object.assign({}, P.PAL.velha6, { d: ['#584a48', '#6e5e5a', '#88766e', '#a49286', '#c8b8a8'] });
  P.PAL.casinha6 = Object.assign({}, P.PAL.adega, { m: ['#4c342c', '#684a3c', '#84624e', '#a07c64', '#c0a084'], mb: '#34221e', parede: ['#3c343c', '#544a50', '#706468', '#908488', '#b8acac'], topo: ['#141018', '#1e1822', '#3a303c'], t: ['#5c2434', '#7c3444', '#9c4c58', '#c88c5c', '#ecc890'] });

  // ---------- coisas para guardar ----------
  Object.assign(VA.ITENS, { k6_boneca: { nome: 'Boneca de pano', tipo: 'item', icone: 'k6_boneca', desc: 'Tranças castanhas, vestido vermelho e uma manga queimada. É do tamanho certo para uma menina.' } });
  Object.assign(VA.iconesArte, { k6_boneca: (g) => { R(g, '#5a3420', 4, 1, 8, 6); circulo(g, 8, 5, 3, PELE[3]); R(g, '#7a4a2c', 5, 1, 6, 2); R(g, '#7a4a2c', 3, 5, 2, 4); R(g, '#7a4a2c', 11, 5, 2, 4); R(g, '#241820', 6, 5); R(g, '#241820', 9, 5); for (let j = 0; j < 6; j++) { const w = 2 + (j >> 1); R(g, PANO[2], 8 - w, 8 + j, w * 2, 1); R(g, PANO[3], 8 - w, 8 + j); } R(g, '#fbf4ea', 4, 13, 8, 1); R(g, PELE[2], 6, 14); R(g, PELE[2], 9, 14); R(g, CARVAO[2], 10, 11, 2, 2); } });

  // ---------- desenhos que saem de outros ----------
  const MATA = [['#24403c', '#34584a', '#4c7858', '#749c6c', '#a8c490'], ['#34483c', '#4a6448', '#688656', '#90a86c', '#bccc94']], construir = VA.construirArte;
  VA.construirArte = function () {
    if (VA.arte) return VA.arte; const a = construir(), o = a.objetos; Object.assign(o, OS);
    [0, 1].forEach((i) => { o['k6_arvore' + i] = tingir(o['c3_arvore' + i], MATA[i]); }); o.k6_moita = tingir(o.c3_moita, MATA[1]); return a;
  };
  ['v_padeira', 'v_profa', 'v_ferreiro', 'v_avo', 'v_musico', 'v_crianca', 'v_mae'].forEach((id) => { VA.PERSONAGENS[id] = VA.PERSONAGENS[id] || { pele: '#e0b890', cabelo: '#3a2a1a', estilo: 'curto', roupa: '#6a5a4c', calca: '#3a3648' }; });
})();
