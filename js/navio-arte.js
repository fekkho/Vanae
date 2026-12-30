// VANAE — o navio do Jack por dentro e por fora: convés, mastros, porão com a cozinha, e os pedaços da Mão do Mar que caem no convés.
// O mesmo desenho serve para o Capítulo 4 (conves, porao4) e para a história do Jack (hp_rubra). Mudou aqui, muda nos dois.
// Como era um navio de verdade: na popa, a cabine do capitão e o leme, um degrau acima; no meio, os mastros, a grade e o bote;
// na proa, outro degrau, a âncora e o gurupés. A cozinha fica embaixo do convés, com fogão de tijolo e chaminé que sai em cima.
(function () {
  const VA = window.VA, D = VA.desenho, A = VA.arte34;
  const { R, linha, circulo, elipse, tela } = D, { bola, bloco, sombra, PEN, MAD, OURO } = A, { obj, FERRO, CAL } = A.kit;
  const OS = {}, ESC = '#1c1220', MAR = ['#12305c', '#1f5a94', '#3484c2', '#6cc0e4', '#d8f6ff'];
  const RUBRO = ['#3a1024', '#64182c', '#942434', '#c43c40', '#ec7460'], CASCO = ['#241a2c', '#3a2a38', '#543e48', '#745a5c', '#9c8078'];
  const VELA = ['#a08c84', '#c4b4a4', '#e0d4be', '#f2e8d4', '#fffaee'], TIJ = ['#4a2c28', '#7a463a', '#a4644c', '#c88a68', '#e8b894'], PANO = ['#7a5424', '#a8804c', '#ccac74', '#e8d09c', '#f8eccc'];
  const CHAO = ['#5a3626', '#7c4e32', '#9c6a42', '#b48454', '#cfa470'], ALTO = ['#4c2a26', '#6e4030', '#8e5a3e', '#a8734c', '#c49264']; // o meio do navio e os dois degraus de cima

  // ==================== O CONVÉS, visto de cima ====================
  const meio = 140, larg = (x) => (x < 16 ? 96 + x * 0.6 : x < 480 ? 106 : 108 * Math.sqrt(Math.max(0, 1 - ((x - 480) / 116) ** 2)));
  const POPA = 150, PROA = 520; // onde ficam os dois degraus
  OS.hp_conves = (() => {
    const { c, g } = tela(660, 330), r = VA.rng(11), junta = {};
    // o casco, embaixo: tábuas, faixa vermelha, fio de ouro, janelas redondas e espuma
    for (let x = 0; x < 596; x++) {
      const y0 = Math.round(meio + larg(x)), fundo = x < 500 ? 56 : 56 - Math.round(((x - 500) / 96) ** 2 * 34);
      for (let j = 0; j < fundo; j++) { const t = j % 9; let k = t === 8 ? 0 : t === 0 ? 3 : 2; if (x > 520) k = Math.max(0, k - 1); if ((x + ((j / 9) | 0) * 31) % 84 === 0) k = 0; R(g, j > 11 && j < 19 ? RUBRO[j === 12 ? 4 : j === 18 ? 1 : 3] : j > 19 && j < 22 ? OURO[2] : CASCO[k], x, y0 + j); }
      R(g, x % 14 < 7 ? '#eefaff' : '#a8d4ec', x, y0 + fundo - 1 + Math.round(Math.sin(x / 9) * 2), 1, 4);
    }
    for (let x = 40; x < 500; x += 62) { circulo(g, x, 285, 8, ESC); circulo(g, x, 285, 7, OURO[2]); circulo(g, x, 285, 5, '#ffd880'); circulo(g, x - 1, 284, 2, '#fff4c8'); R(g, OURO[1], x, 280, 1, 11); }
    // o chão: tábuas compridas, com pregos nas pontas. Na beirada, uma tábua escura acompanha a curva
    for (let x = 0; x < 596; x++) {
      const h = larg(x), pal = x < POPA || x > PROA ? ALTO : CHAO;
      for (let y = Math.round(meio - h); y <= meio + h; y++) {
        const borda = h - Math.abs(y - meio), l = Math.floor(y / 9), t = y % 9; junta[l] = junta[l] || ((r() * 80) | 0); const u = (x + junta[l] + l * 29) % 96, tom = ((l * 7 + Math.floor((x + junta[l] + l * 29) / 96) * 3) % 5);
        let k = t === 8 ? 0 : t === 0 ? 4 : tom === 1 ? 2 : 3; if (u === 0 && t !== 8) k = 0; if ((u === 3 || u === 92) && (t === 2 || t === 6)) k = 1; if (borda < 17) k = t === 8 ? 0 : borda > 14 ? 0 : t === 0 ? 3 : 2;
        R(g, pal[k], x, y);
      }
    }
    // os degraus: o de trás leva ao leme, o da frente leva à proa. O lado mais alto joga sombra no mais baixo
    const degrau = (x0, d) => { for (let i = 0; i < 14; i++) { const x = x0 + d * i, h = larg(x); for (let y = Math.round(meio - h) + 12; y <= meio + h - 12; y++) R(g, i < 2 ? ALTO[4] : i < 6 ? ALTO[2] : i === 6 ? ALTO[0] : i < 9 ? ALTO[3] : i < 12 ? ALTO[1] : ALTO[0], x, y); } for (let i = 14; i < 24; i++) { const x = x0 + d * i, h = larg(x); R(g, `rgba(30,14,34,${(0.3 * (24 - i)) / 10})`, x, Math.round(meio - h) + 12, 1, Math.round(h * 2) - 24); } for (let y = 52; y < 232; y += 30) R(g, OURO[3], x0 + (d > 0 ? 0 : -1), y, 2, 4); };
    degrau(POPA, 1); degrau(PROA, -1);
    // a moldura vermelha e dourada
    for (let x = 0; x < 596; x++) { const h = larg(x), a = Math.round(meio - h), b = Math.round(meio + h), n = Math.max(1, Math.round(x < 480 ? 1 : Math.abs(larg(x) - larg(x - 1)))); R(g, 'rgba(40,20,40,0.28)', x, a + 6, 1, 7); R(g, RUBRO[1], x, a - 2, 1, 8 + n); R(g, RUBRO[3], x, a - 2, 1, 5 + n); R(g, RUBRO[4], x, a - 2, 1, 1); R(g, OURO[3], x, a + 4 + n, 1, 1); R(g, RUBRO[1], x, b - 5 - n, 1, 7 + n); R(g, RUBRO[3], x, b - 5 - n, 1, 4 + n); R(g, RUBRO[4], x, b - 5 - n, 1, 1); }
    for (let y = meio - 96; y < meio + 97; y++) { R(g, RUBRO[y % 16 === 0 ? 1 : 3], 0, y, 6, 1); R(g, OURO[3], 6, y, 1, 1); }
    // o gurupés (a ponta comprida) e a caveira na frente
    for (let k = 0; k < 66; k++) { const y = meio - Math.round(k * 0.34); R(g, MAD[4], 584 + k, y - 3, 1, 1); R(g, MAD[3], 584 + k, y - 2, 1, 3); R(g, MAD[1], 584 + k, y + 1, 1, 2); } [600, 620, 640].forEach((x) => R(g, OURO[3], x, meio - Math.round((x - 584) * 0.34) - 4, 3, 8));
    circulo(g, 592, meio + 2, 11, ESC); circulo(g, 592, meio + 1, 10, RUBRO[3]); circulo(g, 590, meio - 1, 7, RUBRO[4]); circulo(g, 589, meio, 2, ESC); circulo(g, 596, meio, 2, ESC); R(g, ESC, 588, meio + 6, 9, 1); [589, 592, 595].forEach((x) => R(g, '#fff0e0', x, meio + 7, 2, 3));
    // a grade do porão de carga, entre os dois mastros
    bloco(g, 344, 142, 84, 52, MAD); R(g, MAD[0], 349, 147, 74, 42); for (let x = 351; x < 421; x += 9) for (let y = 149; y < 187; y += 9) { R(g, '#160e1e', x, y, 6, 6); R(g, '#2e2238', x + 1, y + 1, 5, 2); } for (let x = 349; x < 423; x += 9) R(g, MAD[3], x, 147, 1, 42); [[346, 144], [424, 144], [346, 190], [424, 190]].forEach(([x, y]) => R(g, OURO[3], x, y, 2, 2));
    // a rosa dos ventos, no chão, ao lado do leme
    circulo(g, 104, 202, 21, ALTO[0]); circulo(g, 104, 202, 19, ALTO[3]); circulo(g, 104, 202, 16, ALTO[2]); for (let i = 0; i < 8; i++) { const a = i * 0.785, l = i % 2 ? 10 : 17; linha(g, 104, 202, Math.round(104 + Math.cos(a) * l), Math.round(202 + Math.sin(a) * l), i % 2 ? OURO[1] : i === 6 ? RUBRO[4] : OURO[3]); } circulo(g, 104, 202, 3, OURO[4]);
    return c;
  })();

  // ==================== OS DOIS MASTROS ====================
  // cada mastro tem duas velas: a grande embaixo e a pequena em cima
  const pano = (g, cx, y, w, h, s) => { for (let j = 0; j < h; j++) { const f = j / h, b = Math.round(Math.sin(f * Math.PI) * 5), W = Math.round(w - 3 + f * 4 - b * 0.4); for (let i = -W; i <= W; i++) { const barra = Math.round((1 - (i / W) ** 2) * 6); if (j > h - 7 + barra - 1) continue; const luz = 2.7 - (i / W) * 0.9 + Math.sin((i / W) * 3 + f * 2 + s) * 0.7 - (f > 0.82 ? 0.9 : 0); let k = Math.max(0, Math.min(4, Math.round(luz))); if ((i + 200) % 22 === 0) k = Math.max(0, k - 1); R(g, VELA[k], cx + i, y + j); } } for (let i = -w + 4; i <= w - 4; i += 13) R(g, CAL[1], cx + i, y - 1, 2, 4); };
  const verga = (g, cx, y, w) => { bloco(g, cx - w, y, w * 2 + 1, 5, MAD); [-w, w - 3].forEach((d) => R(g, OURO[3], cx + d, y, 4, 5)); };
  const poste = (g, cx, y0, y1) => { bloco(g, cx - 5, y0, 11, y1 - y0, MAD); for (let y = y0 + 24; y < y1 - 6; y += 34) { R(g, CAL[3], cx - 6, y, 13, 2); R(g, CAL[1], cx - 6, y + 2, 13, 1); } R(g, OURO[2], cx - 6, y1 - 10, 13, 3); };
  const caveira = (g, x, y) => { const v = '#c02c34', e = '#8c1c28', o = VELA[3]; circulo(g, x, y, 17, e); circulo(g, x, y - 1, 16, v); bloco(g, x - 10, y + 12, 21, 10, [e, e, v, '#d8484c', '#f07870']); circulo(g, x - 6, y, 5, o); circulo(g, x + 7, y, 5, o); R(g, o, x - 1, y + 7, 3, 4); [-7, -3, 1, 5].forEach((d) => R(g, o, x + d, y + 15, 2, 7)); [[-1, 0], [1, 0]].forEach(([d]) => { for (let i = 0; i < 40; i++) { const X = x + d * (i - 20), Y = y + 26 + Math.round(i * 0.24); R(g, v, X, Y, 2, 3); } }); };
  const mastro = (alt, w, simbolo, cesto) => obj(w * 2 + 14, alt, (g) => {
    const cx = w + 7; sombra(g, cx, alt - 3, 13, 2); poste(g, cx, 14, alt - 4); if (cesto) { bloco(g, cx - 13, 26, 27, 11, MAD); for (let i = -10; i < 12; i += 5) R(g, MAD[1], cx + i, 28, 1, 8); }
    const y1 = cesto ? 42 : 30, h1 = 38, y2 = y1 + h1 + 10; pano(g, cx, y1 + 4, Math.round(w * 0.66), h1, 0); verga(g, cx, y1, Math.round(w * 0.72)); pano(g, cx, y2 + 4, w - 4, 76, 1); verga(g, cx, y2, w); if (simbolo) caveira(g, cx, y2 + 34);
    R(g, '#c02c34', cx + 1, 3, 17, 4); R(g, '#c02c34', cx + 1, 7, 12, 3); R(g, '#ec7460', cx + 1, 3, 17, 1); bloco(g, cx - 1, 1, 3, 15, MAD);
  });
  OS.hp_mastro = mastro(214, 64, true, true); OS.k4_mastro2 = mastro(196, 54, false, false);
  // de noite, com as velas enroladas no mastro. Assim dá para ver o céu, e o que vier dele
  const recolhido = (alt, cesto) => obj(50, alt, (g) => { const cx = 25; sombra(g, cx, alt - 3, 13, 2); poste(g, cx, 14, alt - 4); if (cesto) { bloco(g, cx - 13, 26, 27, 11, MAD); for (let i = -10; i < 12; i += 5) R(g, MAD[1], cx + i, 28, 1, 8); } for (let j = 0; j < 84; j++) { const w = 7 + Math.round(Math.sin((j / 83) * Math.PI) * 4) - (j % 17 < 3 ? 3 : 0); for (let i = -w; i <= w; i++) R(g, j % 17 < 3 ? CAL[i < 0 ? 3 : 1] : VELA[Math.max(0, Math.min(4, Math.round(2.4 - (i / w) * 1.5 - ((i + j) % 6 === 0 ? 0.8 : 0))))], cx + i, 52 + j); } R(g, '#c02c34', cx + 1, 3, 17, 4); R(g, '#c02c34', cx + 1, 7, 12, 3); bloco(g, cx - 1, 1, 3, 15, MAD); });
  OS.k4_mastrof = recolhido(214, true); OS.k4_mastrof2 = recolhido(196, false);
  // a escada de corda que vai da beirada até o alto do mastro
  OS.k4_enxarcia = obj(74, 116, (g) => { for (let k = -3; k <= 3; k++) linha(g, 37 + k, 3, 37 + k * 11, 112, CAL[k % 2 ? 1 : 2]); for (let y = 12; y < 112; y += 9) { const w = Math.round(3 + ((y - 3) / 109) * 30); R(g, CAL[3], 37 - w, y, w * 2 + 1, 1); } });

  // ==================== O QUE FICA NO CONVÉS ====================
  // canhão virado para fora: visto de frente (lado de baixo) e de trás (lado de cima)
  const canhao = (frente) => obj(36, 36, (g) => { sombra(g, 18, 33, 14, 1); bloco(g, 6, 19, 24, 11, MAD); [6, 25].forEach((x) => { bloco(g, x - 1, 23, 6, 10, MAD); R(g, FERRO[3], x + 1, 27, 2, 2); }); for (let j = 0; j < 20; j++) { const w = frente ? 6 + (j >> 3) : 9 - (j >> 3); for (let i = -w; i <= w; i++) R(g, FERRO[Math.max(0, Math.min(4, Math.round(2.2 - (i / w) * 1.7)))], 18 + i, 5 + j); if (j === 6 || j === 13) R(g, OURO[3], 18 - w, 5 + j, w * 2 + 1, 2); } if (frente) { circulo(g, 18, 25, 9, FERRO[1]); circulo(g, 18, 25, 8, FERRO[3]); circulo(g, 18, 25, 5, '#0c0814'); R(g, FERRO[4], 13, 19, 4, 1); } else { circulo(g, 18, 25, 8, FERRO[2]); circulo(g, 17, 24, 5, FERRO[3]); circulo(g, 18, 29, 3, OURO[2]); } });
  OS.k4_canhaos = canhao(true); OS.k4_canhaon = canhao(false);
  // a escotilha: a boca da escada que desce para a cozinha. f = fechada
  const escotilha = (f) => obj(62, 46, (g) => { bloco(g, 4, 10, 54, 32, MAD); if (f) { for (let x = 8; x < 54; x += 9) { bloco(g, x, 13, 8, 26, MAD); } R(g, FERRO[1], 8, 19, 45, 3); R(g, FERRO[3], 8, 19, 45, 1); R(g, FERRO[1], 8, 32, 45, 3); R(g, FERRO[3], 8, 32, 45, 1); circulo(g, 31, 27, 3, FERRO[4]); circulo(g, 31, 27, 1, MAD[1]); return; } R(g, '#120a18', 9, 15, 44, 23); [[9, 5], [15, 4], [21, 3], [27, 2], [33, 1]].forEach(([d, k]) => { R(g, MAD[Math.min(4, k)], 9 + d, 16, 6, 21); R(g, '#1c1020', 14 + d, 16, 1, 21); }); R(g, 'rgba(255,190,90,0.28)', 40, 16, 12, 21); bloco(g, 9, 1, 44, 11, MAD); [16, 28, 40].forEach((x) => R(g, MAD[1], x, 2, 1, 9)); [12, 46].forEach((x) => R(g, FERRO[3], x, 8, 4, 4)); });
  OS.k4_escotilha = escotilha(false); OS.k4_escotilhaf = escotilha(true);
  OS.k4_chamine = obj(24, 44, (g) => { sombra(g, 12, 41, 8, 1); bloco(g, 4, 33, 16, 8, TIJ); for (let j = 0; j < 24; j++) for (let i = -4; i <= 4; i++) R(g, FERRO[Math.max(0, Math.min(4, Math.round(2.1 - i * 0.36)))], 12 + i, 10 + j); R(g, OURO[2], 7, 26, 11, 2); for (let j = 0; j < 6; j++) R(g, FERRO[j < 2 ? 4 : 2], 12 - 3 - j, 3 + j, 7 + j * 2, 1); });
  // o bote do navio, virado de barriga para cima e amarrado
  OS.k4_boteconves = obj(92, 44, (g) => { sombra(g, 46, 40, 40, 2); [18, 68].forEach((x) => bloco(g, x, 32, 8, 8, MAD)); for (let i = -42; i <= 42; i++) { const h = Math.round(Math.sqrt(1 - (i / 43) ** 2) * 25); for (let j = 0; j < h; j++) { const f = j / h; R(g, j % 7 === 6 ? ['#24505a'][0] : ['#8cd4c4', '#5cb0a4', '#3c8c88', '#2c6c70'][Math.min(3, (f * 4) | 0)], 46 + i, 35 - h + j); } R(g, VELA[3], 46 + i, 33, 1, 2); R(g, MAD[1], 46 + i, 35, 1, 1); } R(g, MAD[3], 8, 9, 76, 2); [24, 66].forEach((x) => { for (let y = 8; y < 38; y++) R(g, CAL[y % 4 < 2 ? 3 : 1], x, y, 3, 1); }); for (let i = 0; i < 60; i++) R(g, MAD[4], 14 + i, 38 - (i >> 5), 1, 2); });
  // a Teimosa, pendurada na proa por uma viga e uma corrente
  const TF = ['#1c2430', '#34425a', '#566a86', '#8298b0', '#c0d0dc'];
  OS.k4_teimosa = obj(112, 178, (g) => {
    bloco(g, 6, 4, 62, 10, MAD); [10, 58].forEach((x) => R(g, FERRO[3], x, 4, 4, 10)); circulo(g, 58, 16, 5, FERRO[1]); circulo(g, 58, 16, 2, FERRO[4]); for (let i = 0; i < 5; i++) { circulo(g, 58 + (i & 1 ? 1 : -1), 23 + i * 6, 4, TF[i & 1 ? 1 : 2]); circulo(g, 58 + (i & 1 ? 1 : -1), 23 + i * 6, 1, ESC); }
    circulo(g, 58, 57, 10, TF[1]); circulo(g, 57, 56, 8, TF[3]); circulo(g, 58, 57, 5, '#141a28'); bloco(g, 52, 66, 12, 92, TF); bloco(g, 32, 72, 52, 9, TF); [32, 83].forEach((x) => { circulo(g, x, 76, 6, TF[1]); circulo(g, x - 1, 75, 4, TF[3]); });
    for (let i = -44; i <= 44; i++) { const y = 164 - Math.round((i / 44) ** 2 * 38), h = 14 - Math.round(Math.abs(i) / 6); for (let j = 0; j < h; j++) R(g, TF[j < 2 ? 4 : j < h * 0.5 ? 3 : j < h - 2 ? 2 : 1], 58 + i, y - h + 6 + j); } [-1, 1].forEach((d) => { for (let j = 0; j < 18; j++) R(g, TF[d < 0 ? 3 : 2], 58 + d * 44 - (d < 0 ? 3 + (j >> 1) : 9 - (j >> 1)), 112 + j, 12, 1); });
    [[53, 92], [58, 112], [54, 134]].forEach(([x, y]) => { R(g, '#6cf0e0', x, y, 6, 2); R(g, '#d8fffa', x + 2, y - 2, 2, 6); }); for (let i = 0; i < 4; i++) R(g, CAL[i & 1 ? 1 : 3], 50, 84 + i * 3, 16, 2);
  });

  // ==================== A COZINHA, EMBAIXO DO CONVÉS ====================
  // fogão de tijolo do tamanho certo: bate na cintura, panela pequena e um cano que sobe até o convés
  OS.k4_fogao = obj(56, 92, (g) => {
    sombra(g, 28, 89, 24, 2); for (let y = 0; y < 52; y++) for (let i = -4; i <= 4; i++) R(g, FERRO[Math.max(0, Math.min(4, Math.round(2 - i * 0.36)))], 45 + i, y); [10, 34].forEach((y) => R(g, OURO[1], 40, y, 11, 2));
    bloco(g, 4, 56, 48, 32, TIJ); for (let y = 62; y < 88; y += 6) { R(g, TIJ[1], 5, y, 46, 1); for (let x = 9 + ((y / 6) & 1) * 5; x < 51; x += 11) R(g, TIJ[1], x, y - 5, 1, 5); } bloco(g, 2, 51, 52, 6, PEN);
    R(g, '#170c14', 12, 66, 24, 20); R(g, TIJ[4], 11, 64, 26, 2); [[15, 8], [21, 12], [27, 9]].forEach(([x, h]) => { R(g, '#e8602c', x, 84 - h, 5, h); R(g, '#ffc050', x + 1, 86 - h, 3, h - 3); }); R(g, MAD[1], 13, 84, 22, 2);
    for (let j = 0; j < 13; j++) { const w = 12 - Math.round((j / 13) ** 3 * 4); for (let i = -w; i <= w; i++) R(g, FERRO[Math.max(0, Math.min(4, Math.round(2 - (i / w) * 1.6)))], 22 + i, 39 + j); } elipse(g, 22, 39, 12, 3, FERRO[4]); elipse(g, 22, 39, 10, 2, '#c8703c'); [[17, 38], [23, 39], [27, 38]].forEach(([x, y], i) => R(g, ['#f0d060', '#8cc04c', '#f4e8d0'][i], x, y, 2, 1)); linha(g, 28, 37, 34, 24, MAD[3]); linha(g, 29, 37, 35, 24, MAD[1]);
  });
  Object.assign(VA.FOGO, { k4_fogao: [[24, 80, 'm', 'fogo']] });
  OS.k4_bancada = obj(78, 52, (g) => { sombra(g, 39, 49, 34, 2); [6, 66].forEach((x) => bloco(g, x, 28, 6, 20, MAD)); bloco(g, 10, 38, 58, 4, MAD); bloco(g, 2, 18, 74, 12, MAD); R(g, MAD[4], 3, 18, 72, 1); A.solto(g, (q) => { bloco(q, 8, 13, 24, 8, CHAO); elipse(q, 20, 14, 9, 3, '#5c8cb4'); elipse(q, 19, 13, 7, 1, '#c4e0ee'); R(q, '#5c8cb4', 28, 11, 3, 6); [[42, 15], [48, 14], [45, 11]].forEach(([x, y]) => circulo(q, x, y, 3, '#d8b070')); R(q, '#f0883c', 55, 15, 11, 3); R(q, '#6cb048', 65, 12, 4, 4); R(q, '#e8ecf4', 34, 8, 2, 9); R(q, MAD[1], 34, 5, 2, 4); }); [[14, 37], [27, 36], [54, 37]].forEach(([x, y], i) => circulo(g, x, y, 4, i === 1 ? TIJ[3] : FERRO[2])); });
  OS.k4_mesona = obj(112, 56, (g) => { sombra(g, 56, 52, 50, 2); [14, 92].forEach((x) => bloco(g, x, 26, 7, 18, MAD)); bloco(g, 5, 14, 102, 16, MAD); R(g, MAD[4], 6, 14, 100, 1); for (let x = 20; x < 104; x += 26) R(g, MAD[1], x, 15, 1, 14); A.solto(g, (q) => { [[18, 21], [40, 20], [66, 21], [88, 20]].forEach(([x, y]) => { elipse(q, x, y, 7, 3, PEN[3]); elipse(q, x, y - 1, 5, 2, '#d08a48'); }); bloco(q, 51, 9, 7, 10, MAD); R(q, OURO[3], 51, 12, 7, 1); bloco(q, 76, 14, 5, 6, MAD); elipse(q, 29, 23, 5, 2, '#c8904c'); R(q, '#e8c080', 26, 21, 5, 1); }); [22, 78].forEach((x) => bloco(g, x, 46, 5, 7, MAD)); bloco(g, 10, 42, 92, 6, MAD); });
  OS.k4_escada = obj(52, 88, (g) => { sombra(g, 26, 85, 20, 1); R(g, '#8cc4e4', 8, 0, 36, 18); R(g, '#d8f0fa', 8, 0, 36, 6); for (let i = 0; i < 9; i++) { const y = 10 + i * 8; R(g, '#1a1020', 9, y, 34, 8); bloco(g, 9, y, 34, 5, MAD); } [4, 43].forEach((x) => { bloco(g, x, 2, 5, 84, MAD); R(g, OURO[3], x, 80, 5, 2); }); });
  OS.k4_sacos = obj(56, 42, (g) => { sombra(g, 28, 39, 24, 2); [[14, 28, 11, 11], [41, 28, 12, 11], [28, 18, 12, 12]].forEach(([x, y, a, b]) => { bola(g, x, y, a, b, PANO, 5); R(g, CAL[1], x - 3, y - b + 1, 7, 2); R(g, PANO[3], x - 4, y - b - 3, 9, 4); }); circulo(g, 26, 20, 2, '#a86c34'); });
  OS.k4_mastrop = obj(34, 164, (g) => { sombra(g, 17, 160, 14, 2); bloco(g, 10, 0, 14, 158, MAD); [30, 74, 118].forEach((y) => { R(g, FERRO[3], 9, y, 16, 3); R(g, FERRO[1], 9, y + 3, 16, 1); }); bloco(g, 5, 150, 24, 9, MAD); }); // o pé do mastro atravessa o andar de baixo
  OS.k4_redep = obj(92, 52, (g) => { [4, 83].forEach((x) => { bloco(g, x, 0, 5, 48, MAD); R(g, CAL[3], x - 1, 14, 7, 3); }); for (let i = 0; i <= 74; i++) { const f = Math.sin((i / 74) * Math.PI), y = 15 + Math.round(f * 14), h = 2 + Math.round(f * 11); for (let j = 0; j < h; j++) R(g, j === 0 ? VELA[4] : (i >> 3) & 1 ? ['#5c84b4', '#46689c'][+(j > h * 0.6)] : VELA[j > h * 0.6 ? 1 : 3], 9 + i, y + j); } elipse(g, 25, 24, 8, 3, VELA[4]); });
  OS.k4_mastrop2 = obj(34, 124, (g) => { sombra(g, 17, 120, 14, 2); bloco(g, 10, 0, 14, 118, MAD); [30, 74].forEach((y) => { R(g, FERRO[3], 9, y, 16, 3); R(g, FERRO[1], 9, y + 3, 16, 1); }); bloco(g, 5, 110, 24, 9, MAD); });
  // parede do porão: vigias (janelas redondas), prateleira, panelas penduradas e as costelas do navio
  A.navio = {
    vigia(g, x, y) { circulo(g, x, y, 10, ESC); circulo(g, x, y, 9, OURO[2]); circulo(g, x, y, 7, '#5ca4d4'); for (let i = -6; i <= 6; i++) { const w = Math.floor(Math.sqrt(49 - i * i)); void w; R(g, '#2f70b0', x + i, y + 1 + Math.round(Math.sin(i / 2)), 1, Math.max(0, Math.floor(Math.sqrt(48 - i * i)) - 1)); } R(g, '#d8f2fc', x - 4, y - 4, 4, 1); [[-9, 0], [9, 0], [0, -9], [0, 9]].forEach(([a, b]) => R(g, OURO[4], x + a, y + b, 1, 1)); },
    prateleira(g, x, y, w) { bloco(g, x, y, w, 4, MAD); R(g, 'rgba(20,10,20,.4)', x, y + 4, w, 3); for (let i = 5, k = 0; i < w - 6; i += 11, k++) { if (k % 3 === 0) { circulo(g, x + i, y - 5, 4, PEN[3]); circulo(g, x + i, y - 5, 2, PEN[4]); } else if (k % 3 === 1) { bloco(g, x + i - 3, y - 8, 7, 8, TIJ); R(g, CAL[3], x + i - 2, y - 9, 5, 1); } else { bloco(g, x + i - 2, y - 10, 5, 10, ['#24483e', '#346454', '#4c866c', '#70a888', '#a4d0ac']); R(g, CAL[2], x + i - 1, y - 12, 3, 2); } } },
    panelas(g, x, y) { R(g, FERRO[1], x, y, 44, 2); [6, 20, 35].forEach((d, i) => { R(g, FERRO[3], x + d, y + 2, 1, 5); circulo(g, x + d, y + 11 + (i & 1), 5 - (i & 1), FERRO[1]); circulo(g, x + d, y + 11 + (i & 1), 4 - (i & 1), i === 1 ? OURO[2] : FERRO[3]); R(g, FERRO[4], x + d - 2, y + 9, 2, 1); }); },
  };

  // ==================== O MERCADO: postes de verdade para as bandeirinhas ====================
  OS.k4_postef = obj(26, 92, (g) => { sombra(g, 13, 89, 9, 1); bloco(g, 10, 18, 6, 68, MAD); bloco(g, 6, 82, 14, 7, MAD); R(g, CAL[3], 9, 24, 8, 3); R(g, CAL[1], 9, 27, 8, 1); circulo(g, 13, 10, 7, OURO[1]); circulo(g, 13, 10, 5, '#ffc860'); circulo(g, 12, 9, 2, '#fff6cc'); R(g, OURO[2], 9, 2, 9, 2); bloco(g, 11, 15, 5, 4, OURO); });

  // ==================== A MÃO DO MAR, quando cai no convés ====================
  // o braço é uma fila de bolas de água; na ponta vai a palma (batendo) ou a garra (segurando o navio)
  [15, 18, 21, 24].forEach((r, i) => { const s = r * 2 + 6, c = tela(s, s); circulo(c.g, r + 3, r + 3, r + 2, '#0c1c3c'); OS['k4_gomoe' + i] = c.c; const q = tela(s, s); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (x * x + y * y > r * r) continue; const f = Math.sin(x * 0.42 + y * 0.2 + i); R(q.g, MAR[Math.max(0, Math.min(4, Math.round(1.9 - (x / r) * 1.1 - (y / r) * 0.3 + (f > 0.8 ? 1.3 : f < -0.8 ? -0.7 : 0))))], r + 3 + x, r + 3 + y); } OS['k4_gomo' + i] = q.c; });
  const palma = (fecha) => obj(132, 118, (g) => {
    const dedo = (x0, y0, a0, comp, r) => { let x = x0, y = y0, a = a0; const pts = []; for (let j = 0; j < 3; j++) { const l = comp * [0.42, 0.34, 0.24][j]; for (let i = 0; i <= 8; i++) pts.push([x + (Math.sin(a) * l * i) / 8, y + (Math.cos(a) * l * i) / 8, r - j * 1.7]); x += Math.sin(a) * l; y += Math.cos(a) * l; a *= fecha ? 0.35 : 1.05; } pts.forEach(([X, Y, q]) => circulo(g, Math.round(X), Math.round(Y), Math.round(q + 1), MAR[0])); pts.forEach(([X, Y, q]) => circulo(g, Math.round(X), Math.round(Y), Math.round(q - 1), MAR[2])); pts.forEach(([X, Y, q], i) => circulo(g, Math.round(X - q * 0.4), Math.round(Y - 1), Math.max(1, Math.round(q * 0.3)), MAR[i % 6 === 0 ? 4 : 3])); circulo(g, Math.round(x), Math.round(y), 4, '#eefaff'); };
    const L = fecha ? 0.72 : 1; [[42, 46, -0.62, 58, 10], [57, 54, -0.2, 66, 11], [75, 54, 0.18, 64, 11], [90, 47, 0.58, 54, 10]].forEach(([x, y, a, c, r]) => dedo(x, y, a * (fecha ? 1.15 : 1), c * L, r)); dedo(98, 34, 1.35, 40 * L, 11);
    bola(g, 66, 38, 36, 30, MAR, 9); circulo(g, 66, 38, 17, MAR[0]); for (let i = 0; i < 64; i++) { const a = i * 0.26, r = 16 - i * 0.24; R(g, i % 9 < 5 ? '#a8e4f8' : MAR[3], Math.round(66 + Math.cos(a) * r), Math.round(38 + Math.sin(a) * r), 2, 2); } circulo(g, 66, 38, 5, '#8a1c3c'); circulo(g, 65, 37, 3, '#ff7a6a');
    if (fecha) [[24, 88], [52, 100], [82, 100], [108, 86]].forEach(([x, y]) => { [[-8, 0, 7], [2, 3, 9]].forEach(([d, e, w]) => { R(g, MAD[4], x + d, y + e, w, 2); R(g, MAD[1], x + d, y + e + 2, w, 1); }); });
  }, '#0c1c3c');
  OS.k4_palma = palma(false); OS.k4_garra = palma(true);
  OS.k4_gota = obj(20, 28, (g) => { for (let j = 0; j < 24; j++) { const w = j < 12 ? Math.round(j * 0.55) : Math.round(Math.sqrt(Math.max(0, 1 - ((j - 14) / 10) ** 2)) * 8); for (let i = -w; i <= w; i++) R(g, MAR[i < -w * 0.4 ? 4 : i < w * 0.4 ? 3 : 2], 10 + i, 2 + j); } }, '#0c1c3c');
  OS.k4_vagalhao = obj(64, 62, (g) => { for (let x = 0; x < 58; x++) { const h = Math.round(12 + Math.pow(x / 57, 1.6) * 40), y0 = 58 - h; for (let j = 0; j < h; j++) R(g, j < 3 ? '#eefaff' : MAR[Math.max(0, Math.min(4, Math.round(3.2 - (j / h) * 2.4 + Math.sin(x / 5 + j / 6) * 0.7)))], 3 + x, y0 + j); } [[56, 10, 7], [60, 17, 4], [50, 6, 5], [44, 10, 4]].forEach(([x, y, r]) => { circulo(g, x - 2, y, r, '#eefaff'); circulo(g, x - 1, y + 2, Math.max(1, r - 3), MAR[3]); }); }, '#0c1c3c');
  // marca de pancada: tábuas quebradas e água no chão
  OS.k4_rachado = (() => { const { c, g } = tela(84, 50); elipse(g, 42, 26, 36, 20, 'rgba(60,140,200,.35)'); elipse(g, 40, 24, 28, 14, 'rgba(140,210,240,.4)'); for (let i = 0; i < 9; i++) { const a = i * 0.7; let x = 42, y = 25; for (let k = 0; k < 9; k++) { x += Math.cos(a) * 3.4 + ((k * 7 + i) % 3) - 1; y += Math.sin(a) * 2 + ((k * 5 + i) % 2) - 0.5; R(g, '#2a141c', Math.round(x), Math.round(y), 3, 2); if (k % 3 === 0) R(g, '#e0bc8c', Math.round(x), Math.round(y) - 1, 2, 1); } } return c; })();

  // ==================== a gaivota do Almirante, parada: respira, olha e coça ====================
  const gaivota = (q) => obj(34, 30, (g) => { const h = q === 1 ? 1 : 0, vx = q === 2 ? -3 : 0; [13, 19].forEach((x) => R(g, '#f0a030', x, 23, 1, 5)); elipse(g, 15, 18, 10, 6, '#c8d2e4'); elipse(g, 14, 17, 9, 5, '#ffffff'); elipse(g, 11, 18 - (q === 2 ? 2 : 0), 7, 3, '#8a96b0'); R(g, '#3a4258', 2, 17 - (q === 2 ? 3 : 0), 5, 2); g.save(); g.translate(vx, h); circulo(g, 23, 12, 5, '#ffffff'); if (q === 2) R(g, '#1c1626', 24, 12, 2, 1); else R(g, '#1c1626', 24, 11, 2, 2); R(g, '#f0a030', 27, 12, 5, 2); R(g, '#c87020', 27, 14, 4, 1); R(g, '#24386c', 17, 6, 13, 3); R(g, '#34508c', 19, 2, 9, 5); R(g, OURO[3], 18, 6, 11, 1); circulo(g, 23, 4, 1, '#fff0e0'); g.restore(); });
  OS.hp_gaivota = gaivota(0); OS.hp_gaivota_1 = gaivota(1); OS.hp_gaivota_2 = gaivota(2);

  const construir = VA.construirArte;
  VA.construirArte = function () { if (VA.arte) return VA.arte; const a = construir(); Object.assign(a.objetos, OS); return a; };
})();
