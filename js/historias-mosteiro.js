// VANAE — história do Thomas: a arte do mosteiro, em ruínas e reconstruído. Tudo desenhado por código.
// A torre é feita de peças (VA.arte34.torrePecas): são as mesmas que se empilham no minigame "Pedra sobre pedra".
(function () {
  const VA = window.VA, D = VA.desenho, A = VA.arte34;
  const { R, linha, circulo, elipse, tela } = D, { bola, bloco, obj, sombra, PEN, MAD, OURO } = A, OS = {};
  const CAL = ['#75665f', '#a39184', '#cbb9a4', '#e4d6bf', '#f8f0df'], TEL = ['#4c1f2c', '#7c303a', '#a84848', '#cb6a55', '#eb9c78'], ESC = '#2a1e30', FERRO = ['#23283a', '#3a4258', '#586480', '#8290ac', '#b8c6d8'];
  const FOLHA = ['#24603c', '#2f7a42', '#469a48', '#6cba52', '#a4dc68'], VIDRO = ['#4a86d8', '#e0584c', '#f4c04c', '#58b878'];

  // parede de pedra: fiadas desencontradas, luz da esquerda, sombra na direita. topo(x) = altura extra que caiu naquele ponto
  function parede(g, x, y, w, h, s, cai) {
    const r = VA.rng(s || 1);
    for (let j = 0, f = 0; j < h; j += 6, f++) for (let i = -((r() * 8) | 0); i < w;) {
      const lw = 9 + ((r() * 5) | 0), v = r(), c = v < 0.16 ? 1 : v > 0.76 ? 3 : 2;
      for (let a = Math.max(0, i); a < Math.min(w, i + lw); a++) for (let b = j; b < Math.min(h, j + 6); b++) {
        if (cai && b < cai(a)) continue; const junta = a === i + lw - 1 || b === j + 5, borda = b === j || a === i;
        let k = junta ? 0 : borda ? c + 1 : c; if (a > w * 0.82 && k > 0) k--; if (junta && a <= w * 0.82) k = 1; R(g, CAL[Math.max(0, Math.min(4, k))], x + a, y + b);
      } i += lw;
    }
  }
  const faixa = (g, x, y, w, h) => { bloco(g, x, y, w, h || 5, CAL); R(g, CAL[0], x + 1, y + (h || 5), w - 2, 1); }; // moldura de pedra
  const hera = (g, x, y, n, s, l, a) => { const r = VA.rng(s); for (let i = 0; i < n; i++) circulo(g, (x + (r() - 0.5) * (l || 14)) | 0, (y + r() * (a || 26)) | 0, r() > 0.55 ? 2 : 1, FOLHA[(r() * 4) | 0]); };
  const arco = (g, cx, y, r, h, c) => { for (let j = -r; j <= h; j++) { const w = j < 0 ? Math.round(Math.sqrt(r * r - j * j)) : r; R(g, c, cx - w, y + j, w * 2 + 1, 1); } };
  // vitral aceso, vidro escuro ou só o buraco
  function vitral(g, cx, y, r, h, e) {
    arco(g, cx, y, r + 2, h + 1, CAL[e ? 4 : 1]); arco(g, cx, y, r + 1, h + 1, CAL[1]); arco(g, cx, y, r, h, ESC); if (!e) return;
    for (let j = -r + 1; j < h; j++) { const w = j < 0 ? Math.floor(Math.sqrt(r * r - j * j)) - 1 : r - 1; for (let i = -w; i <= w; i++) { if (i === 0 || (j + 40) % 5 === 0) continue; R(g, VIDRO[(((j + 40) / 5 | 0) + (i > 0 ? 1 : 0)) % 4], cx + i, y + j); if ((i + j * 2) % 7 === 0) R(g, '#fff0c0', cx + i, y + j); } }
  }
  const porta = (g, cx, y, r, h) => { arco(g, cx, y, r + 3, h, CAL[1]); arco(g, cx, y, r + 2, h, CAL[4]); arco(g, cx, y, r, h, ESC); for (let j = -r + 2; j <= h; j++) { const w = j < 0 ? Math.floor(Math.sqrt(r * r - j * j)) - 1 : r - 1; for (let i = -w; i <= w; i++) R(g, (i + 40) % 4 === 0 ? MAD[0] : MAD[i < 0 ? 3 : 2], cx + i, y + j); } [2, h - 6].forEach((j) => R(g, FERRO[2], cx - r + 1, y + j, r * 2 - 1, 2)); R(g, ESC, cx, y - r + 2, 1, h + r - 2); R(g, OURO[3], cx + 2, y + (h >> 1), 2, 2); };
  // telha de barro: linhas de meia-lua. larg(j) devolve [esquerda, direita]; falta(x, j) é o pedaço que caiu
  function telhado(g, y, h, larg, falta) {
    for (let j = 0; j < h; j++) { const [a, b] = larg(j); for (let x = a; x <= b; x++) { if (falta && falta(x, j)) continue; const f = (j / 5) | 0, m = (x + (f % 2) * 3 + 60) % 6, n = j % 5; let k = n === 4 || (n === 3 && (m === 0 || m === 5)) ? 0 : m === 0 ? 1 : n === 0 ? 3 : 2; if (x < a + (b - a) * 0.3 && k > 0) k++; if (x > a + (b - a) * 0.8 && k > 0) k--; R(g, TEL[k], x, y + j); } }
  }
  const sino = (g, x, y, k) => { for (let j = 0; j < k * 1.5; j++) { const w = Math.round(k * (0.42 + (j / (k * 1.5)) ** 2 * 0.5)); for (let i = -w; i <= w; i++) R(g, OURO[Math.max(0, Math.min(4, Math.round(2.4 - (i / w) * 1.8)))], x + i, y + j); } const b = Math.round(y + k * 1.5); R(g, OURO[1], x - k, b, k * 2 + 1, 2); R(g, OURO[4], x - k + 1, b, Math.round(k * 0.8), 1); circulo(g, x, b + 3, Math.max(1, k >> 2), OURO[0]); };

  // ==================== a torre, peça por peça (todas com 72 de largura, centro em 36) ====================
  const PECA = {
    base: [34, (g) => { parede(g, 4, 0, 64, 34, 3); bloco(g, 1, 8, 7, 26, CAL); bloco(g, 64, 8, 7, 26, CAL); porta(g, 36, 15, 9, 19); }],
    parede: [20, (g) => { parede(g, 7, 0, 58, 20, 8); R(g, CAL[4], 33, 4, 7, 12); R(g, ESC, 34, 5, 5, 11); }],
    janela: [26, (g) => { parede(g, 7, 0, 58, 26, 12); faixa(g, 5, 21, 62); vitral(g, 36, 9, 6, 9, true); }],
    rosa: [28, (g) => { parede(g, 7, 0, 58, 28, 21); circulo(g, 36, 13, 12, CAL[1]); circulo(g, 36, 13, 11, CAL[4]); circulo(g, 36, 13, 9, ESC); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; circulo(g, Math.round(36 + Math.cos(a) * 5.5), Math.round(13 + Math.sin(a) * 5.5), 2, VIDRO[i % 4]); } circulo(g, 36, 13, 2, OURO[4]); }],
    campanario: [36, (g) => { parede(g, 9, 0, 54, 36, 30); faixa(g, 5, 30, 62); faixa(g, 7, 0, 58, 4); arco(g, 36, 17, 14, 12, CAL[4]); arco(g, 36, 17, 12, 12, ESC); R(g, MAD[1], 24, 9, 25, 3); R(g, MAD[3], 24, 9, 25, 1); sino(g, 36, 12, 8); }],
    telhado: [42, (g) => { telhado(g, 10, 32, (j) => { const w = Math.round(2 + j * 0.98); return [36 - w, 36 + w]; }); R(g, TEL[0], 3, 40, 67, 2); R(g, OURO[1], 36, 2, 1, 11); R(g, OURO[3], 35, 1, 2, 11); R(g, OURO[4], 32, 4, 8, 2); }],
  };
  const pecas = {}; Object.entries(PECA).forEach(([n, [h, fn]]) => { const { c, g } = tela(72, h); fn(g); pecas[n] = c; });
  const altura = (l) => l.reduce((t, n) => t + pecas[n].height, 0);
  // desenha as peças de baixo para cima; y = chão
  const montar = (g, l, x, y) => l.forEach((n) => { y -= pecas[n].height; g.drawImage(pecas[n], Math.round(x - 36), Math.round(y)); });
  const bordas = {}; Object.entries(pecas).forEach(([n, c]) => { bordas[n] = A.obj(74, c.height + 2, (g) => g.drawImage(c, 1, 1)); }); // a mesma peça com contorno
  A.torrePecas = { pecas, bordas, altura, montar }; const TORRE = ['base', 'janela', 'campanario', 'telhado'];

  // ==================== a igreja do sino: 0 ruína · 1 com andaime · 2 torre nova, igreja sem telhado · 3 pronta ====================
  const igreja = (e) => obj(190, 150, (g) => {
    const B = 146, r = VA.rng(77); sombra(g, 95, B, 88, 3);
    // as duas alas
    [[8, -1], [116, 1]].forEach(([x, d]) => {
      if (e === 3) { parede(g, x, 92, 66, B - 92, 40 + d); telhado(g, 62, 32, (j) => (d < 0 ? [Math.round(x + 14 - j * 0.6), x + 68] : [x - 2, Math.round(x + 52 + j * 0.6)])); R(g, TEL[0], x - 5, 93, 76, 2); } else {
        const f = (a) => { const k = d < 0 ? a : 65 - a; return Math.max(0, [26, 24, 9, 12, 14, 4, 20, 16, 2][Math.min(8, (k / 7.4) | 0)] + ((k * 7) % 3)); }; parede(g, x, 92, 66, B - 92, 40 + d, f);
        [12, 34, 52].forEach((k, i) => { const a = d < 0 ? x + k : x + 65 - k, t = 84 - i * 9; linha(g, a, 112 - i * 6, a - d * 6, t, '#3a2a30'); linha(g, a + 1, 112 - i * 6, a + 1 - d * 6, t, '#5a4038'); }); // vigas queimadas
      }
      [16, 46].forEach((k, i) => { const cx = d < 0 ? x + k : x + 65 - k; if (e === 3) vitral(g, cx, 109, 7, 19, true); else { arco(g, cx, 116, 7, 14, CAL[1]); arco(g, cx, 116, 6, 14, ESC); if (i) { linha(g, cx - 5, 121, cx + 5, 126, MAD[1]); linha(g, cx - 5, 122, cx + 5, 127, MAD[2]); } } });
      [31, 62].forEach((k) => { const cx = d < 0 ? x + k - 31 : x + 65 - k + 31 - 4; if (e === 3 || k === 31) { bloco(g, cx - 3, e === 3 ? 98 : 112, 7, B - (e === 3 ? 98 : 112), CAL); if (e === 3) bloco(g, cx - 4, 96, 9, 4, CAL); } });
      if (e < 3) { hera(g, x + 14, 112, 34, 5 + d, 22, 30); hera(g, x + 50, 118, 26, 11 + d, 20, 26); for (let i = 0; i < 9; i++) bloco(g, x + 4 + ((r() * 56) | 0), B - 5 - ((r() * 3) | 0), 5 + ((r() * 4) | 0), 5, CAL); } else [22, 40, 56].forEach((k, i) => { const cx = d < 0 ? x + k - 10 : x + 65 - k + 10; bola(g, cx, B - 3, 7, 4, FOLHA, 3); [-3, 0, 3].forEach((q, m) => R(g, ['#f6f2e4', '#f08aa4', '#f6d85c'][(i + m) % 3], cx + q, B - 5 + (m & 1), 2, 2)); });
    });
    // a torre do meio
    if (e >= 2) { montar(g, TORRE, 95, B); if (e === 3) [-1, 1].forEach((d) => { const x = 95 + d * 22; R(g, MAD[1], x - 5, 86, 11, 2); for (let j = 0; j < 24; j++) { const w = j > 19 ? 24 - j : 4; R(g, j < 3 || Math.abs(j - 11) < 2 ? OURO[3] : '#a83440', x - w, 88 + j, w * 2 + 1, 1); } R(g, '#fff0c0', x, 94, 1, 7); R(g, '#fff0c0', x - 2, 96, 5, 1); }); } else {
      const cai = (a) => [22, 14, 4, 8, 20, 30, 26, 12, 6, 16][Math.min(9, (a / 6.4) | 0)] + ((a * 5) % 3); parede(g, 63, 62, 64, B - 62, 3, e ? (a) => cai(a) * 0.4 : cai); porta(g, 95, 127, 9, 19); vitral(g, 95, 98, 6, 9, false);
      if (!e) { linha(g, 70, 66, 116, 78, MAD[0]); linha(g, 70, 67, 116, 79, MAD[2]); linha(g, 70, 68, 116, 80, MAD[1]); R(g, FERRO[1], 98, 76, 1, 3); sino(g, 98, 79, 6); hera(g, 72, 86, 40, 4, 16, 44); hera(g, 118, 100, 30, 9, 16, 36); }
      else { [60, 94, 128].forEach((x) => bloco(g, x, 44, 3, B - 44, MAD)); [58, 86, 114].forEach((y) => bloco(g, 57, y, 77, 3, MAD)); linha(g, 62, 112, 92, 90, MAD[3]); linha(g, 97, 84, 126, 62, MAD[3]); bloco(g, 104, 50, 14, 8, CAL); R(g, FERRO[3], 110, 40, 1, 10); bloco(g, 92, 38, 34, 3, MAD); }
    }
  });
  [0, 1, 2, 3].forEach((e) => { OS['hp_igreja' + e] = igreja(e); });

  // ==================== refeitório ====================
  const refeitorio = (ok) => obj(140, 124, (g) => {
    sombra(g, 70, 120, 62, 3); parede(g, 10, 60, 120, 60, 21);
    const buraco = (x, j) => { const u = (x - 92) / 27, v = (j - 25) / 17, k = u * u + v * v + Math.sin(x * 0.9) * 0.12 + Math.sin(j * 1.7) * 0.12; return k < 1; };
    if (ok) { bloco(g, 98, 2, 13, 26, CAL); bloco(g, 96, 1, 17, 4, CAL); }
    if (!ok) { for (let j = 0; j < 46; j++) for (let x = 60; x < 124; x++) if (buraco(x, j)) R(g, '#33242e', x, 14 + j); for (let x = 66; x < 122; x += 9) for (let j = 6; j < 46; j++) if (buraco(x, j)) { R(g, MAD[1], x, 14 + j, 2, 1); R(g, MAD[2], x, 14 + j, 1, 1); } for (let x = 60; x < 124; x++) if (buraco(x, 24)) { R(g, MAD[2], x, 38, 1, 2); R(g, MAD[0], x, 40); } }
    telhado(g, 14, 46, (j) => [Math.round(34 - j * 0.68), Math.round(106 + j * 0.68)], ok ? null : buraco); R(g, TEL[3], 34, 13, 73, 2); bloco(g, 2, 59, 136, 4, MAD);
    [27, 113].forEach((x) => { if (ok) { vitral(g, x, 82, 8, 16, true); bloco(g, x - 10, 100, 21, 5, MAD); for (let i = 0; i < 6; i++) { circulo(g, x - 8 + i * 3, 99, 1, FOLHA[2]); R(g, ['#f08aa4', '#f6f2e4', '#f6d85c'][i % 3], x - 8 + i * 3, 97, 2, 2); } } else { arco(g, x, 82, 9, 17, CAL[1]); arco(g, x, 82, 8, 16, ESC); R(g, '#e8a848', x - 6, 80, 13, 17); R(g, MAD[1], x, 74, 1, 24); R(g, MAD[1], x - 7, 87, 15, 1); } });
    porta(g, 70, 94, 12, 26); if (ok) { bloco(g, 50, 66, 40, 8, MAD); elipse(g, 63, 70, 5, 2, '#f0c878'); elipse(g, 76, 70, 5, 2, '#f0c878'); R(g, '#a86a24', 61, 69, 1, 2); R(g, '#a86a24', 74, 69, 1, 2); } else { hera(g, 18, 92, 40, 5, 16, 28); hera(g, 124, 86, 26, 8, 12, 32); }
  });
  OS.hp_capelinha = refeitorio(false); OS.hp_capelinha1 = refeitorio(true);

  // ==================== claustro: os arcos do lado leste ====================
  const claustro = (ok) => obj(112, 76, (g) => {
    sombra(g, 56, 72, 50, 3); parede(g, 6, 22, 100, 50, 60, ok ? null : (a) => (a > 66 ? 10 + ((a - 66) * 0.9 | 0) + ((a * 3) % 4) : ((a * 3) % 3)));
    [22, 56, 90].forEach((x, i) => { if (!ok && i === 2) return; arco(g, x, 46, 14, 26, CAL[4]); arco(g, x, 46, 12, 26, ESC); R(g, '#4a3a48', x - 11, 66, 23, 6); });
    [6, 38, 72, 102].forEach((x, i) => { if (!ok && i === 3) return; const t = !ok && i === 2 ? 56 : 44; bloco(g, x - 1, t, 7, 72 - t, CAL); if (t < 50) bloco(g, x - 3, t - 3, 11, 4, CAL); bloco(g, x - 3, 69, 11, 4, CAL); });
    if (ok) { telhado(g, 4, 18, (j) => [Math.round(10 - j * 0.4), Math.round(102 + j * 0.4)]); R(g, TEL[0], 2, 22, 108, 2); [22, 90].forEach((x) => { bola(g, x, 66, 6, 6, FOLHA, 3); R(g, '#f08aa4', x - 3, 63, 2, 2); R(g, '#f6f2e4', x + 2, 65, 2, 2); bloco(g, x - 4, 69, 9, 4, ['#6a3020', '#8c4028', '#b05834', '#cc7848', '#e8a070']); }); }
    else { hera(g, 12, 26, 34, 5, 18, 30); hera(g, 56, 24, 18, 7, 20, 14); [[78, 66], [88, 67], [96, 65], [84, 61]].forEach(([x, y]) => bloco(g, x, y, 9, 6, CAL)); }
  });
  OS.hp_claustro0 = claustro(false); OS.hp_claustro1 = claustro(true);

  // ==================== muros: sempre inteiros (a pedra gasta não abre passagem) ====================
  const muro = (w, ok, s) => obj(w, 46, (g) => {
    sombra(g, w >> 1, 43, (w >> 1) - 2, 2); parede(g, 1, 12, w - 2, 31, s); const r = VA.rng(s * 5);
    for (let x = 1; x < w - 1; x += 13) { const l = Math.min(13, w - 1 - x), baixo = ok ? 0 : (r() * 5) | 0; if (l < 3) { bloco(g, x, 8, l, 5, CAL); continue; } if (baixo) g.clearRect(x, 0, l, 8 + baixo); bloco(g, x, 7 + baixo, l, 6, CAL); }
    if (ok) for (let x = 8; x < w - 8; x += 26) { bola(g, x, 41, 6, 4, FOLHA, 3); R(g, ['#f08aa4', '#f6d85c', '#f6f2e4'][(x / 26 | 0) % 3], x - 2, 38, 2, 2); R(g, '#f6f2e4', x + 2, 40, 2, 2); } else { hera(g, w * 0.25, 13, 24, s, 18, 26); hera(g, w * 0.78, 16, 16, s + 3, 16, 22); }
  });
  [0, 1, 2].forEach((i) => { OS['hp_muroa' + i] = muro(92, false, 3 + i * 4); OS['hp_murob' + i] = muro(92, true, 3 + i * 4); }); OS.hp_muroc0 = muro(34, false, 9); OS.hp_muroc1 = muro(34, true, 9);
  // muro visto de lado, descendo na tela: o tampo de pedra e a ponta de baixo
  const lado = (l, ok, s) => obj(22, l + 32, (g) => {
    const b = l + 29; sombra(g, 11, b, 9, 2); parede(g, 2, l - 2, 18, 31, s); for (let y = 2; y < l; y += 12) bloco(g, 1, y, 20, Math.min(12, l - y), CAL); R(g, CAL[1], 16, 3, 3, l - 5); if (!ok) { hera(g, 8, 8, l >> 1, s, 16, l); hera(g, 11, l, 12, s + 2, 14, 24); } else bola(g, 11, b - 2, 7, 4, FOLHA, 3);
  });
  OS.hp_lado0 = lado(58, false, 4); OS.hp_lado1 = lado(58, true, 4); OS.hp_ladog0 = lado(112, false, 7); OS.hp_ladog1 = lado(112, true, 7);
  // tábuas e caixas que as crianças puseram na passagem do lado
  OS.hp_tranca = obj(40, 62, (g) => { sombra(g, 20, 58, 17, 2); bloco(g, 5, 34, 18, 23, MAD); bloco(g, 7, 38, 14, 2, MAD); bloco(g, 18, 40, 17, 17, MAD); [[4, 12, 8], [13, 6, 8], [22, 14, 8], [29, 9, 7]].forEach(([x, y, w]) => bloco(g, x, y, w, 50 - y, MAD)); bloco(g, 2, 22, 36, 5, MAD); bloco(g, 2, 36, 36, 5, MAD); [[5, 24], [33, 24], [5, 38], [33, 38]].forEach(([x, y]) => R(g, FERRO[4], x, y, 2, 1)); });

  // ==================== portão ====================
  const portao = (e) => obj(104, 82, (g) => { // 0 aberto · 1 fechado · 2 aberto e novo
    sombra(g, 52, 78, 48, 2); [[4, 2], [78, 6]].forEach(([x, s]) => { parede(g, x + 2, 16, 18, 62, s); bloco(g, x, 10, 22, 6, CAL); bloco(g, x + 3, 6, 16, 5, CAL); bloco(g, x, 72, 22, 6, CAL); if (e === 2) { bola(g, x + 11, 4, 4, 3, OURO); hera(g, x + 5, 20, 12, s, 6, 34); } else hera(g, x + 5, 28, 14, s, 8, 40); });
    if (e === 1) { for (let i = 0; i < 6; i++) { const t = 24 - [0, 3, 5, 5, 3, 0][i]; bloco(g, 25 + i * 9, t, 9, 77 - t, MAD); } bloco(g, 25, 34, 54, 5, FERRO); bloco(g, 25, 64, 54, 5, FERRO); R(g, ESC, 51, 20, 2, 57); [44, 59].forEach((x) => { circulo(g, x, 52, 3, FERRO[1]); circulo(g, x, 52, 1, FERRO[4]); }); bloco(g, 34, 45, 36, 4, MAD); }
    else [[25, 1], [69, -1]].forEach(([x, d]) => { bloco(g, x, 24, 10, 52, MAD); bloco(g, x, 34, 10, 4, FERRO); bloco(g, x, 62, 10, 4, FERRO); void d; }); // folhas abertas, encostadas
  });
  OS.hp_portao1 = portao(0); OS.hp_portao = portao(1); OS.hp_portao2 = portao(2);

  // ==================== enfeites do pátio pronto, túmulos e cruzes ====================
  OS.hp_canteiro = obj(66, 30, (g) => { sombra(g, 33, 27, 30, 2); bloco(g, 2, 13, 62, 14, CAL); bloco(g, 4, 11, 58, 5, ['#33201c', '#4c3024', '#66442e', '#80593a', '#9c7248']); [9, 21, 33, 45, 57].forEach((x, i) => { bola(g, x, 10, 6, 6, FOLHA, 3); [[-3, 1], [1, -3], [3, 2], [-1, 4]].forEach(([a, b], k) => { const c = ['#f08aa4', '#f6d85c', '#f6f2e4', '#9a8af0'][(i + k) % 4]; R(g, c, x + a, 8 + b, 2, 2); }); }); });
  OS.hp_banco = obj(44, 26, (g) => { sombra(g, 22, 23, 19, 1); bloco(g, 3, 4, 38, 5, MAD); bloco(g, 2, 12, 40, 6, MAD); [5, 35].forEach((x) => { bloco(g, x, 4, 4, 19, MAD); }); });
  OS.hp_varal = obj(74, 46, (g) => { sombra(g, 37, 43, 32, 1); [4, 67].forEach((x) => bloco(g, x, 6, 3, 37, MAD)); linha(g, 6, 9, 37, 12, '#e8dcc0'); linha(g, 37, 12, 68, 9, '#e8dcc0'); [[13, '#e8f0f8', '#b4c4d8'], [29, '#c85a54', '#943c40'], [45, '#f0d080', '#c49c4c'], [57, '#7ab0d8', '#4c7cac']].forEach(([x, c, d], i) => { const h = 16 + (i % 2) * 5; R(g, c, x - 5, 11, 11, h); R(g, d, x + 3, 12, 3, h - 1); R(g, d, x - 5, 10 + h, 11, 1); }); });
  OS.hp_mesao = obj(84, 40, (g) => { sombra(g, 42, 37, 37, 2); bloco(g, 6, 12, 72, 14, MAD); bloco(g, 5, 24, 74, 4, MAD); [9, 71].forEach((x) => bloco(g, x, 26, 5, 11, MAD)); R(g, '#f4ecdc', 28, 12, 28, 14); R(g, '#d8c8b4', 28, 25, 28, 1); [[18, '#f0c878'], [66, '#f0c878']].forEach(([x, c]) => { elipse(g, x, 16, 7, 4, '#a86a24'); elipse(g, x, 15, 6, 3, c); }); bola(g, 42, 15, 7, 5, ['#6a2430', '#943448', '#bc5060', '#dc8080', '#f4b4a8']); R(g, '#fff4e0', 37, 12, 10, 2); [33, 51].forEach((x) => bloco(g, x, 13, 4, 6, FERRO)); });
  // lápide reta: os dois lados iguais, em cima de um degrau
  OS.hp_nome = obj(31, 38, (g) => { sombra(g, 15, 35, 13, 1); bloco(g, 2, 30, 27, 5, PEN); for (let y = 4; y < 31; y++) { const w = y < 14 ? Math.round(Math.sqrt(100 - (14 - y) ** 2)) : 10; R(g, PEN[2], 15 - w, y, w * 2 + 1, 1); R(g, PEN[4], 15 - w, y, 1, 1); R(g, PEN[3], 16 - w, y, 1, 1); R(g, PEN[1], 14 + w, y, 2, 1); } R(g, PEN[4], 11, 4, 9, 1); R(g, OURO[1], 15, 8, 1, 9); R(g, OURO[3], 14, 8, 1, 9); R(g, OURO[3], 16, 8, 1, 9); R(g, OURO[4], 15, 8, 1, 9); R(g, OURO[3], 11, 10, 9, 2); [20, 23, 26].forEach((y, i) => { const w = [6, 5, 3][i]; R(g, PEN[0], 15 - w, y, w * 2 + 1, 1); R(g, PEN[3], 15 - w, y + 1, w * 2 + 1, 1); }); });
  OS.hp_cruz = obj(27, 40, (g) => { sombra(g, 13, 37, 10, 1); elipse(g, 13, 35, 9, 3, '#6b4530'); bloco(g, 11, 4, 5, 31, MAD); bloco(g, 4, 11, 19, 5, MAD); R(g, '#c8a468', 10, 12, 7, 1); R(g, '#c8a468', 10, 14, 7, 1); [[6, 34, '#f08aa4'], [10, 36, '#f6f2e4'], [17, 36, '#f6d85c'], [20, 34, '#9a8af0']].forEach(([x, y, c]) => { circulo(g, x, y, 1, FOLHA[2]); R(g, c, x - 1, y - 3, 3, 2); }); });
  // cinza fria do incêndio: um montinho no chão
  OS.hp_cinzas = obj(64, 24, (g) => { sombra(g, 32, 20, 28, 2); const C = ['#2a2630', '#443e4c', '#625a68', '#867c88', '#b0a6ac']; bola(g, 20, 15, 15, 6, C, 5); bola(g, 45, 15, 15, 6, C, 5); bola(g, 32, 12, 17, 9, C, 6); [[22, 12], [36, 9], [44, 14], [30, 16]].forEach(([x, y], i) => R(g, i % 2 ? '#ff8a3c' : '#c84a24', x, y, 2, 1)); });

  const antes = VA.construirArte;
  VA.construirArte = function () { if (VA.arte) return VA.arte; const a = antes(); Object.assign(a.objetos, OS); return a; };
})();
