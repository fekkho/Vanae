// VANAE — arte de Porto Cinza e do Cais Velho: castelo do Imperador, sobrados de pedra, faróis,
// montes de neve, e os móveis do observatório, da sala do trono e de dentro do farol.
(function () {
  const VA = window.VA, A = VA.arte34;
  const { R, linha, elipse, circulo, tela } = VA.desenho;
  const { bola, bloco, obj, sombra, tom, capsula, PED, PEN, MAD, OURO, NEVE } = A;
  const ruido = VA.pintor.ruido;
  const PC = ['#2c3350', '#46506e', '#66718e', '#8b97b0', '#c0cad9']; // pedra do Império
  const TEL = ['#18204a', '#263466', '#364a86', '#4f66a6', '#8299cc']; // telha azul de ardósia
  const VERM = ['#4a1020', '#741c2e', '#a02c3a', '#c8444a', '#ea7a68'];
  const LAT = ['#5a3416', '#8a5820', '#bd8430', '#e6b64c', '#fbe39a']; // latão
  Object.assign(A, { PC, TEL, VERM, LAT });

  // ---------- peças de construção ----------
  const tijolo = (x, y, l) => { const f = Math.floor(y / 6), d = (f % 2) * 6, u = (x + d + 600) % 12; return y % 6 === 5 || u === 11 ? l - 0.24 : ruido(Math.floor((x + d) / 12) * 9, f * 13, 5, 31) > 0.62 ? l + 0.1 : l; };
  function cilindro(g, cx, y0, y1, r, p) { for (let y = y0; y < y1; y++) for (let x = -r; x <= r; x++) { const u = x / r; R(g, tom(p || PC, tijolo(Math.round(Math.asin(Math.max(-1, Math.min(1, u))) * r) + 100, y, 0.6 - u * 0.36 - (Math.abs(u) > 0.86 ? 0.14 : 0) - (y - y0 < 5 ? 0.2 : 0)), x, y), cx + x, y); } }
  function muro(g, x0, y0, w, h, p) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) R(g, tom(p || PC, tijolo(x, y, 0.56 - (y - y0 < 4 ? 0.16 : 0) - ((x - x0) / w) * 0.1), x, y), x, y); }
  function ameias(g, x0, y, w, p) { p = p || PC; R(g, p[1], x0 - 2, y, w + 4, 4); R(g, p[3], x0 - 2, y, w + 4, 1); for (let x = x0 - 2; x < x0 + w - 3; x += 10) { bloco(g, x, y - 6, 6, 7, p); R(g, NEVE[4], x, y - 8, 6, 2); R(g, NEVE[1], x + 1, y - 6, 4, 1); } }
  function cone(g, cx, yb, r, h, p) {
    p = p || TEL;
    for (let i = 0; i < h; i++) { const k = i / h, l = Math.round(k ** 0.86 * (r + 5)), y = yb - h + i; for (let x = -l; x <= l; x++) { const u = x / (l || 1), f = (i + Math.abs(x) * 0.25) % 6 < 1; const nev = u < -0.1 && ruido(x + cx, y, 7, 12) + k * 0.25 > 0.62; R(g, nev ? NEVE[u < -0.6 ? 3 : 4] : tom(p, 0.58 - u * 0.4 - (f ? 0.2 : 0), x, y), cx + x, y); } }
    R(g, p[0], cx - r - 5, yb, r * 2 + 11, 2); for (let x = -r - 4; x < r + 4; x += 4) R(g, NEVE[2], cx + x, yb + 1, 1, 2 + ((x * 7) & 3)); // pingentes de gelo
    R(g, OURO[2], cx - 1, yb - h - 5, 2, 6); circulo(g, cx, yb - h - 6, 2, OURO[3]);
  }
  function janela(g, x, y, w, h, acesa) { // arco pontudo com vidro, igual dos dois lados
    const p = acesa === false ? ['#1a2444', '#2c3e6c', '#4a68a0'] : ['#d87a2c', '#ffb84c', '#ffe9a4'], arco = Math.round(w * 0.7), meio = w % 2 ? 1 : 2;
    for (let j = -1; j < h; j++) { const s = j < 0 ? (w >> 1) - 1 : j < arco ? Math.round((w / 2 - 1) * (1 - Math.sqrt(1 - ((arco - j) / arco) ** 2 * 0.98)) * 1) : 0, a = Math.min((w >> 1) - 1, Math.max(0, s)), l = w - a * 2; R(g, PC[0], x + a - 1, y + j, l + 2, 1); if (j >= 0) R(g, p[j < h * 0.4 ? 2 : j < h * 0.75 ? 1 : 0], x + a, y + j, l, 1); }
    R(g, PC[0], x + ((w - meio) >> 1), y, meio, h); if (h > 9) R(g, PC[0], x, y + (h >> 1) + 1, w, 1); R(g, PC[4], x - 2, y + h, w + 4, 1); R(g, NEVE[4], x - 2, y + h - 1, w + 4, 1);
  }
  function quadrada(g, x, y, w, h, acesa, larga) { // janela de caixilho, simétrica
    const p = acesa ? ['#d87a2c', '#ffb84c', '#ffe9a4'] : ['#1a2444', '#2c3e6c', '#4a68a0'];
    R(g, '#24140f', x - 1, y - 1, w + 2, h + 2); for (let j = 0; j < h; j++) R(g, p[j < h * 0.4 ? 2 : j < h * 0.75 ? 1 : 0], x, y + j, w, 1);
    R(g, '#3a2219', x + (w >> 1) - 1, y, 2, h); R(g, '#3a2219', x, y + (h >> 1) - 1, w, 1); if (larga) [4, w - 5].forEach((d) => R(g, '#3a2219', x + d, y, 1, h));
    R(g, PEN[3], x - 2, y + h + 1, w + 4, 1); R(g, NEVE[4], x - 2, y + h, w + 4, 1);
  }
  const coroa = (g, x, y, c) => { R(g, c, x - 4, y + 2, 9, 3); [-4, 0, 4].forEach((a) => R(g, c, x + a, y - 1, 1, 3)); R(g, c, x - 2, y + 1, 5, 1); };
  function estandarte(g, x, y, w, h) { // pano vermelho com a coroa do Império
    for (let j = 0; j < h; j++) { const onda = Math.sin(j / 5) * 0.8, corta = j > h - 6 ? Math.abs(j - h + 6) : 0; for (let i = 0; i < w; i++) { if (corta && Math.abs(i - w / 2) < corta * 0.9) continue; R(g, i === 0 || i === w - 1 ? OURO[2] : VERM[Math.max(0, Math.min(4, 2 + (i < w * 0.3 ? 1 : 0) - (Math.sin((i + onda) * 0.9) < -0.5 ? 1 : 0)))], x + i, y + j); } }
    R(g, OURO[1], x - 2, y - 2, w + 4, 2); R(g, OURO[3], x - 2, y - 2, w + 4, 1); coroa(g, x + (w >> 1), y + (h >> 1) - 3, OURO[4]);
  }

  // ---------- castelo do Imperador ----------
  function castelo() {
    return obj(404, 286, (g) => {
      const B = 276; sombra(g, 202, B, 196, 5);
      cilindro(g, 202, 74, 170, 30); cone(g, 202, 76, 30, 58); janela(g, 196, 92, 12, 22); janela(g, 180, 100, 6, 12); janela(g, 218, 100, 6, 12); // torre-mestra
      [[132, 92, 19, 46], [272, 92, 19, 46]].forEach(([x, y, r, h]) => { cilindro(g, x, y, 190, r); cone(g, x, y + 2, r, h); janela(g, x - 3, y + 14, 7, 13); });
      for (let i = 0; i < 40; i++) { const l = 72 + i; for (let x = -l; x < l; x++) { const nev = ruido(x, i * 2, 14, 5) > 0.6; R(g, nev ? NEVE[i % 6 ? 4 : 2] : i % 5 === 4 ? TEL[0] : (x + 200 + (i / 5 | 0) * 4) % 8 === 0 ? TEL[1] : x < 0 ? TEL[3] : TEL[2], 202 + x, 112 + i); } } // telhado do salão
      [[28, 0], [292, 1]].forEach(([x]) => { muro(g, x, 172, 86, B - 172); ameias(g, x, 170, 86); for (let k = 0; k < 4; k++) janela(g, x + 9 + k * 20, 186, 8, 15); for (let k = 0; k < 2; k++) janela(g, x + 16 + k * 44, 226, 10, 20, k ? false : undefined); estandarte(g, x + 33, 214, 18, 44); });
      muro(g, 108, 150, 188, B - 150); ameias(g, 108, 148, 188);
      circulo(g, 202, 178, 19, PC[0]); circulo(g, 202, 178, 17, PC[4]); circulo(g, 202, 178, 15, '#241a3c'); // rosácea
      for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x, y); if (d > 14 || d < 3 || Math.abs(d - 8) < 0.7) continue; const a = Math.floor(((Math.atan2(y, x) + 3.1416) / 6.2832) * (d < 8 ? 8 : 16)); R(g, ['#ffd060', '#e0504c', '#5aa0e8', '#ffb040'][a % 4], 202 + x, 178 + y); } circulo(g, 202, 178, 2, '#fff4c0');
      [142, 246].forEach((x) => estandarte(g, x, 200, 15, 46)); [124, 268].forEach((x) => janela(g, x, 176, 10, 24));
      [[30, 128, 25, 62], [374, 128, 25, 62], [164, 134, 0, 0]].forEach(([x, y, r, h]) => { if (!r) return; cilindro(g, x, y, B, r); cone(g, x, y + 2, r, h); janela(g, x - 4, y + 18, 9, 17); janela(g, x - 4, y + 62, 9, 17, false); R(g, PC[1], x - r - 2, B - 10, r * 2 + 5, 10); R(g, PC[3], x - r - 2, B - 10, r * 2 + 5, 1); });
      [168, 236].forEach((x) => { cilindro(g, x, 190, B, 9); cone(g, x, 192, 9, 26); }); // torrinhas do portão
      for (let y = 0; y < 58; y++) { const l = y < 22 ? Math.round(24 * Math.sqrt(1 - ((22 - y) / 22) ** 2)) : 24; R(g, PC[0], 202 - l - 3, 216 + y, l * 2 + 7, 1); R(g, PC[4], 202 - l - 1, 216 + y, l * 2 + 3, 1); R(g, '#1a1226', 202 - l, 216 + y, l * 2 + 1, 1); }
      for (let y = 6; y < 58; y++) { const l = y < 22 ? Math.round(21 * Math.sqrt(1 - ((22 - y) / 22) ** 2)) : 21; for (let x = -l; x <= l; x++) R(g, x === 0 ? '#1a1018' : Math.abs(x) % 6 === 0 ? MAD[0] : y % 17 === 0 || y % 17 === 1 ? '#565e78' : x < 0 ? MAD[2] : MAD[1], 202 + x, 217 + y); } // portão de madeira e ferro
      circulo(g, 197, 250, 2, OURO[3]); circulo(g, 207, 250, 2, OURO[3]); bloco(g, 192, 204, 21, 12, OURO); coroa(g, 202, 207, VERM[1]);
      for (let k = 0; k < 4; k++) { const w = 62 + k * 8; R(g, PC[4], 202 - (w >> 1), B - 8 + k * 2 + 4, w, 1); R(g, PC[2], 202 - (w >> 1), B - 7 + k * 2 + 4, w, 1); }
      for (let x = 8; x < 396; x += 1) if (Math.abs(x - 202) > 38 && ruido(x, 9, 9, 3) > 0.32) R(g, NEVE[x % 9 ? 4 : 2], x, B - 1 - Math.round(ruido(x, 2, 12, 7) * 5), 1, 6); // neve encostada na base
    }, '#141830');
  }

  // ---------- casas germânicas: enxaimel, andar de cima avançado e telhado íngreme com neve ----------
  // tudo é desenhado em espelho pelo eixo do meio (41,5), então portas à parte nada sai torto
  const CORES = [ // [reboco, telha, venezianas]
    [['#a8906c', '#cdb48c', '#e8d4ac', '#f6e8c8', '#fffaec'], ['#4e1c22', '#742c30', '#9c4238', '#c05e48', '#e08c68'], VERM], // creme e telha vermelha
    [['#7488a8', '#94a8c6', '#b4c6de', '#d0def0', '#eef6ff'], TEL, TEL], // azul-gelo e ardósia
    [['#7a9a8c', '#9cbcaa', '#bcd6c2', '#d8ead8', '#f2fcf0'], ['#17383e', '#235058', '#346c70', '#4c8a88', '#80b4ac'], ['#123038', '#1e4a4e', '#2e6664', '#46847c', '#78ac9c']], // verde-água
    [['#a87c44', '#c89a58', '#e2b874', '#f2d298', '#fdeac4'], ['#3a241e', '#583a2c', '#78523c', '#987052', '#c09a74'], MAD]]; // ocre e telha marrom
  const VIGA = ['#24140f', '#3a2219', '#523224', '#6e4632', '#8e6448'];
  const viga = (g, x, y, w, h) => { R(g, VIGA[1], x, y, w, h); R(g, VIGA[3], x, y, w > h ? w : 1, w > h ? 1 : h); };
  const telhaN = (g, p, x, y, k) => { const f = Math.floor(y / 4), v = y & 3, u = (x + (f & 1) * 3 + 600) % 6; R(g, v === 3 ? p[0] : u === 5 ? p[1] : p[Math.max(1, Math.min(4, (v === 0 ? 3 : 2) + (ruido(Math.floor((x + (f & 1) * 3) / 6) * 7, f * 11, 4, 40 + k) > 0.66 ? 1 : 0)))], x, y); };
  const sobrado = (k) => obj(84, 138, (g) => {
    const [RB, TL, VZ] = CORES[k], B = 132, ESP = (x, w) => 84 - x - w, par = (x, w, fn) => { fn(x); fn(ESP(x, w)); }; sombra(g, 42, B, 36, 3);
    const reboco = (x, y) => R(g, tom(RB, 0.62 - (x / 84) * 0.18 + (ruido(x, y, 6, k + 3) - 0.5) * 0.22, x, y), x, y);
    // térreo de pedra
    muro(g, 12, 96, 60, 36, PEN); R(g, PEN[1], 12, 128, 60, 4); R(g, PEN[4], 12, 127, 60, 1);
    // andar de cima
    for (let y = 60; y < 94; y++) for (let x = 9; x < 75; x++) reboco(x, y);
    par(9, 3, (x) => viga(g, x, 60, 3, 34)); par(29, 3, (x) => viga(g, x, 60, 3, 34));
    [[12, 29], [32, 52], [55, 72]].forEach(([a, b]) => { for (let i = 0; i < 7; i++) { const d = Math.round((i / 6) * (b - a - 3)); R(g, VIGA[2], a + d, 86 + i, 3, 1); R(g, VIGA[2], b - 3 - d, 86 + i, 3, 1); } }); // cruzes de madeira
    viga(g, 9, 83, 66, 3); viga(g, 7, 92, 70, 4); par(13, 4, (x) => { bloco(g, x, 96, 4, 4, VIGA); }); par(38, 3, (x) => bloco(g, x, 96, 3, 3, VIGA));
    [[15, 0], [37, 1], [59, 2]].forEach(([x, i]) => { quadrada(g, x, 67, 10, 14, (k + i) % 4 !== 0); [-3, 10].forEach((d) => { R(g, VZ[2], x + d, 66, 3, 16); R(g, d < 0 ? VZ[3] : VZ[1], x + d, 66, 1, 16); R(g, VZ[0], x + d, 73, 3, 1); }); });
    if (k % 2) { // telhado de frente, com água-furtada no meio
      bloco(g, 60, 6, 9, 22, PEN); R(g, NEVE[4], 59, 4, 11, 3);
      for (let y = 14; y < 62; y++) { const l = 27 + Math.round((y - 14) * 0.31); for (let x = 42 - l; x < 42 + l; x++) { const d = y - 14, nv = d < 3 + ruido(x, k, 7, 9) * 9 || (y > 53 && ruido(x, 40, 8, 5) + (y - 53) * 0.05 > 0.72); if (nv) R(g, NEVE[x < 34 ? 4 : 3], x, y); else telhaN(g, TL, x, y, k); } R(g, TL[4], 42 - l, y, 1, 1); R(g, TL[0], 41 + l, y, 1, 1); }
      for (let y = 34; y < 60; y++) for (let x = 31; x < 53; x++) reboco(x, y);
      par(31, 2, (x) => viga(g, x, 34, 2, 26)); viga(g, 31, 57, 22, 3); quadrada(g, 37, 42, 10, 12, true);
      for (let y = 20; y < 42; y++) { const l = Math.round((y - 20) * 0.72) + 1; for (let x = 42 - l; x < 42 + l; x++) if (y < 36 || Math.abs(x - 41.5) > l - 5) { if (Math.abs(x - 41.5) > l - 5) telhaN(g, TL, x, y, k); else if (y < 40) reboco(x, y); } par(42 - l - 1, 2, (x) => R(g, NEVE[4], x, y - 1, 2, 2)); }
      viga(g, 36, 34, 12, 2);
    } else { // empena de frente, com a pontinha do telhado caída
      for (let y = 5; y < 62; y++) { const l = Math.max(2, Math.round((y - 5) * 0.7) + 2); for (let x = 42 - l; x < 42 + l; x++) { const e = l - Math.abs(x - 41.5); if (e < 7 || y < 24) telhaN(g, TL, x, y, k); else reboco(x, y); } }
      viga(g, 29, 24, 26, 2); viga(g, 20, 40, 44, 3); viga(g, 41, 26, 2, 14); par(20, 2, (x) => viga(g, x, 43, 2, 17)); par(31, 2, (x) => viga(g, x, 43, 2, 17)); for (let i = 0; i < 12; i++) par(29 + i, 2, (x) => R(g, VIGA[2], x, 39 - i, 2, 1));
      quadrada(g, 37, 45, 10, 12, true); viga(g, 11, 58, 62, 3);
      for (let y = 5; y < 62; y++) { const l = Math.max(2, Math.round((y - 5) * 0.7) + 2); par(42 - l - 2, 3, (x) => R(g, NEVE[x < 42 ? 4 : 2], x, y - 1, 3, 2)); }
      for (let x = 34; x < 50; x++) { const a = Math.abs(x - 41.5); R(g, NEVE[4], x, 6 + Math.round(a * 1.1), 1, 4 + Math.round(ruido(x, k, 4, 2) * 4)); }
      R(g, OURO[2], 41, 0, 2, 6); R(g, OURO[4], 41, 0, 1, 3);
    }
    for (let x = 6; x < 78; x += 5) if (x < 36 || x > 47) R(g, NEVE[3], x, 62, 1, 2 + ((x * 7 + k) % 4)); // pingentes
    // porta de um lado, vitrine do outro
    const px = k % 2 ? 19 : 47, jx = k % 2 ? 45 : 17;
    bloco(g, px - 3, 101, 24, 31, PEN); for (let y = 0; y < 27; y++) { const l = y < 7 ? Math.round(9 * Math.sqrt(1 - ((7 - y) / 7.6) ** 2)) : 9; for (let a = -l; a < l; a++) R(g, a === -1 || a === 0 ? VZ[0] : VZ[(a + 60) % 3 === 0 ? 1 : 2], px + 9 + a, 104 + y); }
    [111, 124].forEach((y) => { R(g, '#2a2c44', px + 1, y, 6, 1); R(g, '#2a2c44', px + 11, y, 6, 1); }); R(g, OURO[4], px + 11, 118, 2, 2); bloco(g, px - 4, 130, 26, 4, PEN); R(g, NEVE[4], px - 4, 99, 26, 3); R(g, NEVE[2], px - 3, 102, 24, 1);
    quadrada(g, jx, 104, 20, 16, true, true); bloco(g, jx - 2, 122, 24, 5, MAD); for (let d = 0; d < 6; d++) circulo(g, jx + d * 4, 121, 1, d % 2 ? '#e0605a' : '#6cba52');
    const tx = k % 2 ? 72 : 3; R(g, '#2a2c44', tx, 99, 9, 1); bloco(g, tx, 101, 9, 9, OURO); A.glifo(g, ['folha', 'peixe', 'estrela', 'lua'][k], tx + 1, 102, MAD[0]); // placa
    for (let x = 12; x < 72; x++) if (Math.abs(x - px - 9) > 14) { const a = Math.round(ruido(x, k, 9, 6) * 4); R(g, NEVE[4], x, B - 1 - a, 1, a + 2); }
  }, ['#24120f', '#121836', '#0f262a', '#22130c'][k]);

  // ---------- peças da rua ----------
  const bandeira = obj(24, 76, (g) => { sombra(g, 12, 73, 6, 1); bloco(g, 7, 68, 10, 5, PC); R(g, PC[0], 11, 4, 2, 66); R(g, PC[3], 11, 4, 1, 66); circulo(g, 12, 3, 2, OURO[3]); estandarte(g, 5, 12, 15, 40); }, '#141830');
  const treno = obj(40, 26, (g) => { sombra(g, 20, 23, 17, 1); linha(g, 3, 21, 36, 21, PEN[1]); linha(g, 36, 21, 39, 16, PEN[1]); [8, 20, 32].forEach((x) => R(g, MAD[1], x, 15, 2, 6)); bloco(g, 4, 12, 32, 4, MAD); bola(g, 13, 8, 8, 6, ['#6a4a30', '#8a6440', '#aa8252', '#c8a06a', '#e4c494'], 3); bola(g, 26, 9, 7, 5, ['#6a4a30', '#8a6440', '#aa8252', '#c8a06a', '#e4c494'], 3); R(g, MAD[0], 12, 1, 3, 2); R(g, NEVE[4], 22, 4, 7, 1); });
  const forja = obj(72, 62, (g) => {
    sombra(g, 36, 58, 32, 3); [5, 62].forEach((x) => { R(g, MAD[1], x, 20, 5, 38); R(g, MAD[3], x, 20, 1, 38); });
    muro(g, 22, 24, 28, 34); for (let y = 0; y < 14; y++) R(g, '#1c1018', 27, 40 + y, 18, 1); bola(g, 36, 51, 8, 4, ['#8a2a1a', '#d85a24', '#ff9a3c', '#ffd060', '#fff4b0']);
    for (let i = 0; i < 14; i++) { const l = 22 + i; for (let x = -l; x < l; x++) R(g, i < 5 && ruido(x, i, 6, 2) > 0.35 ? NEVE[4] : i % 5 === 4 ? TEL[0] : x < 0 ? TEL[3] : TEL[2], 36 + x, 8 + i); } muro(g, 32, 0, 9, 10); R(g, NEVE[4], 31, 0, 11, 2);
    bloco(g, 51, 48, 6, 10, MAD); R(g, PEN[1], 48, 44, 13, 4); R(g, PEN[4], 48, 44, 13, 1); R(g, PEN[2], 46, 45, 2, 2); // bigorna
  }, '#141830');
  const braseiroF = obj(28, 34, (g) => { sombra(g, 14, 31, 9, 2); [7, 20].forEach((x) => linha(g, 14, 18, x, 31, '#2a2c44')); R(g, '#2a2c44', 13, 16, 3, 15); bola(g, 14, 12, 10, 6, ['#1e2038', '#303450', '#484e6e', '#666e90', '#98a2be'], 3); R(g, '#1e2038', 4, 8, 21, 3); R(g, '#666e90', 4, 8, 21, 1); R(g, '#ff8a3c', 7, 9, 15, 1); [8, 13, 18].forEach((x) => R(g, OURO[2], x, 13, 2, 2)); }, '#141830');
  const lenha = obj(30, 22, (g) => { sombra(g, 15, 19, 13, 1); [[2, 11], [10, 11], [18, 11], [6, 4], [14, 4]].forEach(([x, y]) => { bola(g, x + 4, y + 4, 4, 4, MAD); circulo(g, x + 4, y + 4, 2, MAD[4]); R(g, MAD[1], x + 4, y + 4); }); R(g, NEVE[4], 7, 3, 14, 2); });
  const poco = obj(36, 48, (g) => { sombra(g, 18, 44, 15, 2); cilindro(g, 18, 30, 44, 13, PEN); elipse(g, 18, 30, 13, 5, PEN[4]); elipse(g, 18, 30, 10, 3, '#16284a'); [5, 29].forEach((x) => R(g, MAD[1], x, 10, 3, 21)); for (let i = 0; i < 9; i++) R(g, i < 4 ? NEVE[4] : TEL[2], 18 - 6 - i * 1.2, 3 + i, 12 + i * 2.4, 1); R(g, MAD[3], 8, 16, 21, 2); R(g, '#c8a47e', 18, 18, 1, 8); bloco(g, 15, 24, 7, 6, MAD); });
  const varal = obj(56, 34, (g) => { [3, 51].forEach((x) => R(g, MAD[1], x, 4, 2, 28)); linha(g, 4, 6, 28, 9, '#c8c0b0'); linha(g, 28, 9, 52, 6, '#c8c0b0'); [[9, 8, '#c8445a', 10], [21, 9, '#e8e4da', 13], [33, 9, '#4a78aa', 9], [43, 8, '#e0a84c', 11]].forEach(([x, y, c, h]) => { R(g, c, x, y, 8, h); R(g, 'rgba(0,0,0,0.18)', x + 5, y, 3, h); R(g, NEVE[4], x, y, 8, 1); }); });

  // ---------- montes de neve do boneco: a ponta do que está enterrado aparece ----------
  const monte = (k) => obj(38, 32, (g) => {
    sombra(g, 19, 29, 17, 2);
    if (k === 0) { capsula(g, 20, 18, 28, 5, 4, 1.2, ['#a84818', '#d0662a', '#f08a3c', '#ffac5c', '#ffd09a']); R(g, '#a84818', 24, 10, 3, 1); R(g, '#4f9a4a', 15, 13, 2, 5); }
    if (k === 1) { capsula(g, 14, 18, 26, 8, 4, 4, VERM); capsula(g, 26, 8, 34, 16, 3.4, 3, VERM); [[17, 15], [22, 11], [29, 10]].forEach(([x, y]) => R(g, '#fbe6d8', x, y - 3, 2, 6)); [0, 2, 4].forEach((d) => R(g, VERM[3], 32 + d, 18, 1, 5)); }
    if (k === 2) { bloco(g, 13, 2, 14, 15, ['#14121e', '#221e30', '#342e46', '#4c4462', '#746a8c']); R(g, VERM[2], 13, 12, 14, 3); elipse(g, 20, 17, 12, 3, '#221e30'); elipse(g, 20, 16, 12, 2, '#342e46'); }
    bola(g, 19, 25, 16, 7, NEVE, 6); bola(g, 11, 22, 7, 5, NEVE, 4); bola(g, 26, 22, 8, 5, NEVE, 4); R(g, NEVE[0], 8, 28, 22, 1); [[8, 26], [16, 23], [29, 25]].forEach(([x, y]) => R(g, NEVE[1], x, y, 3, 1)); // pazadas
  }, '#5a76a8');

  // ---------- farol grande ----------
  const farol = (aceso) => obj(96, 206, (g) => {
    const C = 48, B = 198; sombra(g, C, B, 38, 4);
    [[14, 190, 13, 8], [80, 191, 13, 8], [30, 195, 12, 7], [66, 196, 13, 6]].forEach(([x, y, a, b]) => bola(g, x, y, a, b, PEN, 6)); // rocha
    for (let y = 58; y < B - 2; y++) { const r = 15 + (y - 58) * 0.088; for (let x = -Math.round(r); x <= r; x++) { const u = x / r, faixa = Math.floor((y - 58 + x * 0.35) / 27) % 2 === 0; R(g, tom(faixa ? ['#6a1c28', '#96303a', '#c0474a', '#dc6a60', '#f49a84'] : ['#7c7a8c', '#a4a2ac', '#cac6c4', '#e6e2d8', '#fbf8ee'], tijolo(Math.round(Math.asin(Math.max(-1, Math.min(1, u))) * r) + 90, y, 0.62 - u * 0.4), x, y), C + x, y); } }
    [[-2, 80], [3, 112], [-3, 142]].forEach(([x, y]) => janela(g, C + x - 3, y, 7, 13, aceso ? undefined : false));
    bloco(g, C - 12, 170, 24, 28, PEN); for (let y = 0; y < 25; y++) { const l = y < 8 ? Math.round(9 * Math.sqrt(1 - ((8 - y) / 8) ** 2)) : 9; for (let x = -l; x <= l; x++) R(g, x % 5 === 0 ? MAD[0] : x < 0 ? MAD[3] : MAD[2], C + x, 173 + y); } circulo(g, C + 5, 187, 1, OURO[3]); bloco(g, C - 16, 197, 32, 4, PEN);
    bloco(g, C - 23, 52, 46, 6, PEN); for (let x = -22; x <= 22; x += 5) R(g, '#2a2c44', C + x, 40, 1, 12); R(g, '#3c4060', C - 23, 40, 47, 2); // varanda
    R(g, aceso ? '#ffb84c' : '#22304c', C - 13, 24, 27, 28); R(g, aceso ? '#ffe08a' : '#30466a', C - 10, 26, 21, 24); if (aceso) { elipse(g, C, 38, 8, 10, '#fff4c0'); elipse(g, C, 38, 4, 7, '#ffffff'); } else { elipse(g, C, 39, 5, 8, '#4a6488'); R(g, '#7a94b4', C - 3, 34, 1, 7); } [-13, -5, 4, 12].forEach((x) => R(g, '#1e2038', C + x, 24, 2, 28));
    for (let i = 0; i < 17; i++) { const l = Math.round(3 + (i / 16) ** 0.7 * 15); for (let x = -l; x <= l; x++) R(g, tom(['#5a1822', '#862836', '#b03c44', '#d05c58', '#ee8c78'], 0.56 - (x / l) * 0.4, x, i), C + x, 7 + i); } R(g, '#3c1018', C - 19, 23, 39, 2); R(g, '#2a2c44', C, 0, 1, 8); circulo(g, C, 6, 2, OURO[3]);
  }, '#1a1a34');

  // ---------- observatório por dentro ----------
  const NOITE = ['#0e1230', '#161c46', '#202a62', '#30408a', '#5a74c0'];
  const vidraca = () => obj(196, 92, (g) => { // janelão em arco com o céu (as estrelas que piscam entram por cima)
    for (let y = 0; y < 92; y++) for (let x = 0; x < 196; x++) { const u = (x - 98) / 97, topo = 44 - Math.sqrt(Math.max(0, 1 - u * u)) * 43; if (y < topo) continue; const borda = y < topo + 5 || x < 4 || x > 191 || y > 86; R(g, borda ? tom(LAT, 0.6 - u * 0.2 - (y > 86 ? 0.2 : 0), x, y) : tom(['#0c1030', '#141a48', '#222c6c', '#3a4896', '#6a78c0'], 0.12 + (y / 92) * 0.55 + (ruido(x, y, 22, 4) - 0.5) * 0.4, x, y), x, y); }
    const r = VA.rng(8); for (let i = 0; i < 110; i++) { const x = 8 + r() * 180, y = 12 + r() * 66, u = (x - 98) / 97; if (y < 44 - Math.sqrt(1 - u * u) * 43 + 8) continue; R(g, i % 6 ? '#8fa4e0' : '#ffffff', x, y); }
    bola(g, 150, 34, 11, 11, ['#a8a0b8', '#ccc4cc', '#e8e0d4', '#f8f2e0', '#ffffff'], 5); [[146, 30], [154, 37], [149, 40]].forEach(([x, y]) => circulo(g, x, y, 1, '#c4bcc4'));
    for (let x = 4; x < 192; x++) { const h = 9 + ruido(x, 3, 20, 5) * 16; R(g, '#0c1030', x, 87 - h, 1, h); if (ruido(x, 3, 20, 5) > 0.5) R(g, '#c4d4ea', x, 87 - h, 1, 1); } // telhados lá fora
    [50, 98, 146].forEach((x) => { R(g, LAT[1], x - 1, 5, 3, 82); R(g, LAT[3], x - 1, 5, 1, 82); }); R(g, LAT[1], 4, 47, 188, 2); R(g, LAT[3], 4, 47, 188, 1);
  }, '#120e24');
  const luneta = obj(132, 112, (g) => {
    sombra(g, 62, 107, 40, 4); [[36, 104], [62, 108], [90, 104]].forEach(([x, y]) => { capsula(g, 62, 66, x, y - 2, 3, 2.4, MAD); bola(g, x, y - 1, 4, 3, LAT); });
    bola(g, 62, 66, 10, 10, LAT); circulo(g, 62, 66, 4, LAT[0]); circulo(g, 62, 66, 2, LAT[4]);
    capsula(g, 26, 84, 70, 54, 7, 9, LAT); capsula(g, 70, 54, 112, 25, 11, 12, LAT); capsula(g, 14, 92, 28, 83, 4, 5, ['#1e1a2c', '#322a40', '#4a3c52', '#665468', '#8a7484']);
    [[40, 75, 8], [70, 54, 12], [92, 39, 13], [112, 25, 15]].forEach(([x, y, r]) => { for (let t = -r; t <= r; t++) { const px = Math.round(x + t * 0.56), py = Math.round(y + t * 0.82); R(g, t < 0 ? LAT[4] : LAT[1], px, py, 2, 2); } });
    elipse(g, 117, 21, 9, 13, '#16224c'); elipse(g, 116, 20, 6, 10, '#3a5cae'); R(g, '#c8e4ff', 112, 13, 2, 6); // lente
    circulo(g, 50, 88, 6, LAT[1]); circulo(g, 50, 88, 5, LAT[3]); circulo(g, 50, 88, 2, LAT[0]); R(g, LAT[4], 46, 87, 9, 1); // manivela
  }, '#2a1420');
  const estante = (s) => obj(48, 66, (g) => { bloco(g, 0, 2, 48, 62, MAD); for (let p = 0; p < 4; p++) { R(g, '#24141a', 4, 7 + p * 14, 40, 11); let x = 5; const r = VA.rng(s * 7 + p); while (x < 42) { if (r() < 0.12) { bola(g, x + 3, 14 + p * 14, 3, 3, LAT); x += 8; continue; } const w = 2 + (r() * 3 | 0), h = 7 + (r() * 4 | 0), c = ['#a8404a', '#3a6aa8', '#3c8a62', '#c89a3c', '#7a4a9a', '#c8b89a'][(r() * 6) | 0]; if (x + w > 43) break; R(g, c, x, 18 + p * 14 - h, w, h); R(g, 'rgba(255,255,255,0.3)', x, 18 + p * 14 - h, 1, h); R(g, OURO[3], x, 20 + p * 14 - h, w, 1); x += w + (r() < 0.2 ? 2 : 0); } R(g, MAD[4], 3, 18 + p * 14, 42, 1); } bloco(g, -1, 0, 50, 4, MAD); });
  const globo = obj(28, 40, (g) => { sombra(g, 14, 37, 10, 1); R(g, MAD[1], 12, 28, 4, 8); bloco(g, 7, 34, 14, 3, MAD); bola(g, 14, 16, 11, 11, NOITE); [[8, 12], [13, 8], [18, 14], [12, 20], [20, 20], [9, 18]].forEach(([x, y]) => R(g, '#fff4c0', x, y)); linha(g, 8, 12, 13, 8, '#8fa4e0'); linha(g, 13, 8, 18, 14, '#8fa4e0'); for (let a = -1.9; a < 1.9; a += 0.06) R(g, LAT[3], 14 + Math.sin(a) * 13, 16 - Math.cos(a) * 13); });
  const mesaMapa = obj(76, 46, (g) => { sombra(g, 38, 42, 34, 2); [6, 64].forEach((x) => bloco(g, x, 22, 6, 20, MAD)); bloco(g, 1, 10, 74, 16, MAD); A.solto(g, (g) => { R(g, '#e8d8a8', 8, 6, 44, 15); R(g, '#f8ecc4', 8, 6, 44, 2); R(g, '#c8b47c', 8, 20, 44, 1); [[14, 10], [22, 14], [30, 9], [38, 15], [45, 11]].forEach(([x, y], i, a) => { if (i) linha(g, a[i - 1][0], a[i - 1][1], x, y, '#8a6ab0'); }); [[14, 10], [22, 14], [30, 9], [38, 15], [45, 11]].forEach(([x, y]) => circulo(g, x, y, 1, '#4a2a7a')); R(g, '#4a78aa', 56, 11, 5, 5); R(g, '#1a2036', 57, 12, 3, 2); linha(g, 60, 11, 66, 3, '#f0f0f8'); R(g, '#f8f0d8', 69, 6, 3, 8); R(g, '#ffd060', 70, 3, 1, 3); R(g, '#a8404a', 54, 18, 14, 3); }); });
  const planetario = obj(64, 80, (g) => { sombra(g, 32, 76, 16, 2); bloco(g, 20, 66, 24, 9, MAD); capsula(g, 32, 66, 32, 34, 2, 2, LAT); [[26, 9], [18, 6]].forEach(([a, b]) => { for (let t = 0; t < 6.28; t += 0.03) R(g, Math.sin(t) > 0 ? LAT[3] : LAT[1], 32 + Math.cos(t) * a, 34 + Math.sin(t) * b); }); bola(g, 32, 32, 7, 7, ['#c86a1c', '#f0983a', '#ffc45c', '#ffe08a', '#fff8d0']); });
  const espiral = obj(70, 108, (g) => { sombra(g, 35, 104, 28, 3); R(g, PEN[2], 32, 0, 6, 104); R(g, PEN[4], 32, 0, 2, 104); for (let i = 0; i < 15; i++) { const a = i * 0.62, l = Math.cos(a) * 29, y = 100 - i * 7; const x0 = Math.min(35, 35 + l), w = Math.max(6, Math.abs(l)); R(g, Math.sin(a) > 0 ? MAD[3] : MAD[1], x0, y - 3, w, 4); R(g, MAD[4], x0, y - 3, w, 1); R(g, '#2a2c44', Math.round(35 + l), y - 15, 1, 13); } });
  const gato = (f) => obj(20, 16, (g) => { const P = ['#1c1826', '#2c2638', '#40384e', '#5c526a', '#8a7e96']; sombra(g, 10, 14, 8, 1); bola(g, 11, 9 + f, 7, 5 - f, P, 2); bola(g, 5, 8 + f, 4, 4, P, 2); R(g, P[2], 2, 3 + f, 2, 3); R(g, P[2], 6, 3 + f, 2, 3); capsula(g, 17, 10, 13, 13, 1.6, 1.4, P); R(g, '#8a7e96', 3, 9 + f, 2, 1); });
  const tapeteCeu = () => { const { c, g } = tela(150, 86); for (let y = 0; y < 86; y++) for (let x = 0; x < 150; x++) { const d = Math.hypot((x - 75) / 75, (y - 43) / 43); if (d > 1) continue; R(g, d > 0.95 ? LAT[1] : d > 0.9 ? LAT[3] : d > 0.86 ? NOITE[0] : tom(NOITE, 0.4 + (ruido(x, y, 9, 3) - 0.5) * 0.3, x, y), x, y); } for (let k = 0; k < 8; k++) { const a = k * 0.785; for (let t = 0; t < 1; t += 0.02) { const l = k % 2 ? 0.45 : 0.72, w = (1 - t) * 5; for (let s = -w; s <= w; s++) R(g, s < 0 ? LAT[4] : LAT[2], 75 + Math.cos(a) * t * l * 75 - Math.sin(a) * s, 43 + Math.sin(a) * t * l * 43 + Math.cos(a) * s * 0.6); } } for (let k = 0; k < 24; k++) R(g, '#fff4c0', 75 + Math.cos(k * 0.262) * 60, 43 + Math.sin(k * 0.262) * 34, 2, 1); return c; };
  const carta = (k) => obj(30, 38, (g) => { R(g, MAD[2], 0, 0, 30, 3); R(g, MAD[4], 0, 0, 30, 1); R(g, '#1c2658', 2, 3, 26, 31); R(g, '#26347a', 2, 3, 26, 12); R(g, MAD[2], 0, 34, 30, 3); const P = [[[8, 24], [12, 14], [21, 18], [16, 28]], [[7, 10], [15, 8], [22, 14], [15, 22], [9, 28]], [[8, 12], [22, 10], [20, 26], [9, 25]]][k]; P.forEach(([x, y], i) => { const q = P[(i + 1) % P.length]; linha(g, x, y, q[0], q[1], '#6a80c8'); }); P.forEach(([x, y]) => { R(g, '#fff4c0', x - 1, y, 3, 1); R(g, '#fff4c0', x, y - 1, 1, 3); }); });

  // ---------- sala do trono ----------
  const trono = obj(72, 96, (g) => { sombra(g, 36, 91, 32, 3); bloco(g, 2, 82, 68, 10, PC); bloco(g, 8, 74, 56, 9, PC); for (let y = 6; y < 74; y++) { const l = y < 26 ? 12 + Math.round(Math.sqrt(y - 6) * 1.6) : 20; for (let x = -l; x <= l; x++) R(g, Math.abs(x) > l - 4 ? tom(OURO, 0.55 - (x / l) * 0.35, x, y) : (x + 60) % 7 === 0 && y % 7 === 3 ? OURO[3] : tom(VERM, 0.5 - (x / l) * 0.3, x, y), 36 + x, y); } [-1, 1].forEach((s) => { capsula(g, 36 + s * 21, 52, 36 + s * 21, 73, 4, 4.5, OURO); bola(g, 36 + s * 21, 49, 5, 5, OURO); }); bloco(g, 18, 58, 37, 16, VERM); R(g, OURO[3], 18, 58, 37, 2); coroa(g, 36, 6, OURO[4]); circulo(g, 36, 16, 3, '#5aa0e8'); R(g, '#ffffff', 35, 15); }, '#2a1020');
  const colunaT = obj(30, 104, (g) => { sombra(g, 15, 100, 13, 2); bloco(g, 2, 90, 26, 10, PC); for (let y = 12; y < 90; y++) for (let x = -9; x <= 9; x++) R(g, tom(PC, 0.62 - (x / 9) * 0.38 - (Math.abs(x) % 4 === 3 ? 0.16 : 0), x, y), 15 + x, y); bloco(g, 2, 4, 26, 9, PC); R(g, OURO[3], 2, 13, 26, 2); R(g, OURO[3], 4, 87, 22, 2); }, '#141830');
  const vitral = (k) => obj(34, 60, (g) => { for (let y = 0; y < 60; y++) { const l = y < 18 ? Math.round(16 * Math.sqrt(1 - ((18 - y) / 18) ** 2)) : 16; for (let x = -l; x <= l; x++) { const b = Math.abs(x) > l - 2 || y > 56 || y < 2; const c = ['#4a90e0', '#e05a4c', '#f0c04a', '#4ab088', '#8a5ad0'][(Math.floor((x + 40) / 7) + Math.floor((y + x * (k ? 0.4 : -0.4)) / 9) * 2 + k + 50) % 5]; R(g, b ? PC[0] : (x + 40) % 7 === 0 || Math.floor(y + x * (k ? 0.4 : -0.4) + 90) % 9 === 0 ? '#1a1a34' : c, 17 + x, y); } } }, '#141830');

  // ---------- farol por dentro ----------
  const escadaF = obj(64, 216, (g) => { // um lance só, com degraus sempre da mesma largura
    for (let y = 0; y < 216; y += 8) { R(g, PEN[4], 6, y, 52, 1); R(g, PEN[3], 6, y + 1, 52, 2); R(g, PEN[2], 6, y + 3, 52, 3); R(g, PEN[1], 6, y + 6, 52, 1); R(g, PEN[0], 6, y + 7, 52, 1); for (let x = 6; x < 58; x++) if (ruido(x, y, 5, 12) > 0.7) R(g, PEN[2], x, y + 1); }
    [2, 59].forEach((x) => { R(g, MAD[0], x - 1, 0, 5, 216); R(g, MAD[1], x, 0, 3, 216); R(g, MAD[3], x, 0, 1, 216); for (let y = 6; y < 216; y += 24) bola(g, x + 1, y, 3, 3, LAT); }); });
  const lampada = (on) => obj(72, 112, (g) => {
    sombra(g, 36, 107, 28, 4); bloco(g, 10, 92, 52, 14, PEN); bloco(g, 16, 84, 40, 9, LAT); for (let i = 0; i < 12; i++) R(g, i % 2 ? LAT[1] : LAT[3], 18 + i * 3, 86, 2, 5);
    for (let y = 14; y < 84; y++) { const v = (y - 49) / 35, l = Math.round(23 * Math.sqrt(1 - v * v * 0.62)); for (let x = -l; x <= l; x++) { const an = Math.abs((y - 49) % 8) < 1, u = x / l; R(g, an ? (on ? '#ffd070' : '#7a9cc0') : on ? ['#ff9c34', '#ffbe50', '#ffde82', '#fff2bc', '#ffffff'][Math.max(0, Math.min(4, Math.round((1 - Math.hypot(u, v)) * 5)))] : tom(['#1c3050', '#2a4a70', '#3e6a94', '#6294b8', '#a8d0e4'], 0.5 - u * 0.4 - v * 0.2, x, y), 36 + x, y); } }
    [-24, 24].forEach((x) => { R(g, LAT[1], 35 + x, 12, 3, 73); R(g, LAT[3], 35 + x, 12, 1, 73); }); bloco(g, 8, 6, 57, 8, LAT); R(g, LAT[4], 12, 6, 20, 1); bola(g, 36, 5, 7, 5, LAT); if (!on) { R(g, '#2a1a18', 34, 60, 4, 10); }
  }, '#1a1a34');
  const vidroF = obj(56, 58, (g) => { for (let y = 0; y < 58; y++) for (let x = 0; x < 56; x++) { const b = x < 3 || x > 52 || y < 3 || y > 53 || x === 27 || x === 28 || y === 27; R(g, b ? '#3c4060' : tom(['#0a1026', '#101a38', '#182648', '#26385e', '#4a628c'], 0.2 + (y / 58) * 0.5 + (ruido(x, y, 14, 9) - 0.5) * 0.5, x, y), x, y); } R(g, '#7a94b4', 6, 6, 1, 14); R(g, '#7a94b4', 8, 6, 1, 8); }, '#12142a');
  const camaF = obj(34, 52, (g) => { bloco(g, 1, 4, 32, 46, MAD); R(g, '#e8e0d0', 4, 8, 26, 12); R(g, '#c8c0b8', 4, 18, 26, 2); for (let y = 20; y < 44; y++) R(g, (y >> 2) % 2 ? '#3a5a8a' : '#4a72a8', 3, y, 28, 1); R(g, '#7a9cc8', 3, 20, 28, 2); bloco(g, 0, 0, 34, 6, MAD); });
  const cordas = obj(30, 26, (g) => { sombra(g, 15, 23, 13, 1); [[15, 18, 12, 5], [15, 14, 10, 4], [15, 10, 8, 4]].forEach(([x, y, a, b]) => { elipse(g, x, y, a, b, '#6a4a30'); elipse(g, x, y - 1, a, b, '#b8935c'); elipse(g, x, y - 1, a - 3, b - 2, '#5a3c28'); }); });
  const barrilOleo = obj(20, 28, (g) => { sombra(g, 10, 25, 8, 1); for (let y = 4; y < 25; y++) { const l = 7 + Math.round(Math.sin(((y - 4) / 21) * 3.14) * 1.6); for (let x = -l; x <= l; x++) R(g, y === 8 || y === 20 ? PEN[2] : tom(['#1c2c3c', '#2a4456', '#3c6072', '#5a8290', '#8eb0b4'], 0.56 - (x / l) * 0.38, x, y), 10 + x, y); } elipse(g, 10, 4, 7, 2, '#5a8290'); R(g, OURO[3], 7, 12, 6, 5); });

  // ---------- ferramentas dos moradores ----------
  // caneca de madeira com aro de ferro, asa e espuma (6 x 6, do tamanho da mão)
  const canequinha = A.canequinha = (g, x, y) => { R(g, MAD[3], x, y, 4, 5); R(g, MAD[4], x, y + 1, 1, 4); R(g, MAD[1], x + 3, y, 1, 5); R(g, PEN[3], x, y + 3, 4, 1); R(g, PEN[1], x + 3, y + 3); R(g, MAD[2], x + 4, y + 1); R(g, MAD[1], x + 5, y + 2); R(g, MAD[1], x + 4, y + 3); R(g, '#fffaf0', x, y - 1, 3, 1); R(g, '#f0e0c0', x, y, 4, 1); R(g, '#fffaf0', x + 1, y); };
  const F = {
    vassoura: obj(12, 26, (g) => { linha(g, 6, 0, 6, 17, MAD[3]); for (let y = 0; y < 8; y++) R(g, y % 2 ? '#d8a84c' : '#b07c2c', 5 - (y >> 1), 16 + y, 3 + (y >> 1) * 2, 1); }),
    martelo: obj(12, 14, (g) => { R(g, MAD[3], 5, 4, 2, 9); bloco(g, 1, 1, 10, 5, PEN); }),
    vara: obj(34, 28, (g) => { linha(g, 1, 24, 30, 2, MAD[3]); linha(g, 1, 25, 30, 3, MAD[1]); }, '#2a1a18'),
    caixa: obj(18, 15, (g) => { bloco(g, 1, 1, 16, 13, MAD); R(g, MAD[1], 4, 4, 10, 7); linha(g, 4, 4, 13, 10, MAD[4]); }),
    saco: obj(16, 16, (g) => { bola(g, 8, 9, 7, 6, ['#6a4a30', '#8a6440', '#aa8252', '#c8a06a', '#e4c494'], 3); R(g, '#6a4a30', 6, 1, 4, 3); }),
    alaude: obj(20, 14, (g) => { bola(g, 7, 8, 6, 5, MAD); circulo(g, 7, 8, 2, '#24141a'); R(g, MAD[1], 12, 6, 7, 2); }),
    caneca: obj(8, 8, (g) => canequinha(g, 1, 2)),
    bandeja: obj(18, 10, (g) => { elipse(g, 8, 7, 7, 1, '#5e6a86'); R(g, '#c8d4de', 1, 6, 15, 1); R(g, '#8c9ab0', 2, 7, 13, 1); canequinha(g, 2, 2); canequinha(g, 9, 2); }),
    espada: obj(8, 26, (g) => { R(g, PEN[4], 3, 1, 2, 17); R(g, PEN[2], 4, 1, 1, 17); R(g, OURO[3], 0, 18, 8, 2); R(g, MAD[2], 3, 20, 2, 5); }),
    pano: obj(8, 7, (g) => { R(g, '#f4ecdc', 2, 1, 4, 1); R(g, '#e8dcc8', 1, 2, 6, 2); R(g, '#c8b8a8', 1, 4, 5, 1); R(g, '#c8b8a8', 4, 3, 2, 1); R(g, '#5a7ac0', 1, 5, 3, 1); }),
    livro: obj(14, 11, (g) => { R(g, '#a8404a', 1, 2, 12, 8); R(g, '#f8f0d8', 2, 1, 5, 7); R(g, '#e8dcc0', 7, 1, 5, 7); }),
    bola: obj(6, 6, (g) => bola(g, 3, 3, 2.4, 2.4, NEVE), '#6a84b0'),
  };

  Object.assign(VA.PERSONAGENS, {
    aldric: { pele: '#e8c8b0', cabelo: '#c8ccd8', estilo: 'longo', barba: '#d8dce4', roupa: '#7a2440', roupa2: '#d4a038', calca: '#38263e', capa: '#a02c3a', cinto: '#f0c454' },
    ferreiro: { pele: '#b87c54', cabelo: '#2a1a18', estilo: 'careca', barba: '#3a241c', roupa: '#6a4a3a', avental: true, calca: '#3a3a4a' },
    crianca1: { pele: '#f0d0b8', cabelo: '#c86a2a', estilo: 'curto', roupa: '#d8a83c', calca: '#4a3a5a' },
    crianca2: { pele: '#c08a60', cabelo: '#2a1a18', estilo: 'longo', roupa: '#c8445a', calca: '#38406a' },
    crianca3: { pele: '#e8c0a0', cabelo: '#e8c060', estilo: 'curto', capuz: '#3c8a62', roupa: '#3c8a62', calca: '#4a3a3a' },
    mercador: { pele: '#d8a070', cabelo: '#4a3020', estilo: 'curto', bigode: '#4a3020', chapeu: '#7a2440', roupa: '#4a5a80', roupa2: '#d4a038', calca: '#30384e' },
    pescadora: { pele: '#a87048', cabelo: '#1c1826', estilo: 'longo', chapeu: '#d8a83c', roupa: '#d8a83c', calca: '#3a5a7a' },
    menestrel: { pele: '#f0c8a8', cabelo: '#8a4a2a', estilo: 'longo', chapeu: '#3c8a62', roupa: '#3c8a62', roupa2: '#f0c454', calca: '#7a2440', capa: '#7a2440' },
    padeira: { pele: '#c89060', cabelo: '#4a3020', estilo: 'curto', chapeu: '#fdf6dc', roupa: '#d08a4c', avental: true, calca: '#5a4038' },
    boticaria: { pele: '#7a5034', cabelo: '#1c1826', estilo: 'curto', roupa: '#3c8a72', roupa2: '#f0c454', calca: '#24563e' },
    costureira: { pele: '#d8a070', cabelo: '#9c7088', estilo: 'coque', roupa: '#8a3f74', avental: true, calca: '#5a2448' },
    merceeiro: { pele: '#e8c0a0', cabelo: '#9a9aa4', estilo: 'careca', bigode: '#9a9aa4', roupa: '#4a78aa', avental: true, calca: '#4a4450' },
    armeira: { pele: '#f0c8a8', cabelo: '#c8562a', estilo: 'longo', roupa: '#5a5470', avental: true, calca: '#3a3648' },
    florista: { pele: '#e0b080', cabelo: '#4a3020', estilo: 'longo', chapeu: '#d8a83c', roupa: '#9a5aa0', calca: '#5a3a60' },
    peixeiro: { pele: '#c08a60', cabelo: '#1c1826', estilo: 'curto', barba: '#1c1826', chapeu: '#d8a83c', roupa: '#3c8a9a', avental: true, calca: '#42505c' },
    armazeneiro: { pele: '#d8a070', cabelo: '#4a3020', estilo: 'curto', barba: '#4a3020', chapeu: '#7a5a3a', roupa: '#7a4a34', calca: '#4e4638' },
    chazeira: { pele: '#f0d0b8', cabelo: '#1c1826', estilo: 'longo', roupa: '#7a5aa0', roupa2: '#e8a4c0', calca: '#4a3468' },
    dama: { pele: '#f0d0b8', cabelo: '#5a2a2a', estilo: 'longo', roupa: '#5a7ac0', roupa2: '#e8ecf6', calca: '#3a4a80', capa: '#e8ecf6' },
  });

  A.extras.push(() => {
    const o = { c4_castelo: castelo(), c4_bandeira: bandeira, c4_treno: treno, c4_forja: forja, c4_braseiro: braseiroF, c4_lenha: lenha, c4_poco: poco, c4_varal: varal, c4_farol: farol(false), c4_farol_on: farol(true),
      ob_vidraca: vidraca(), ob_luneta: luneta, ob_estante0: estante(1), ob_estante1: estante(2), ob_estante2: estante(5), ob_globo: globo, ob_mesa: mesaMapa, ob_planetario: planetario, ob_espiral: espiral, ob_gato0: gato(0), ob_gato1: gato(1), ob_tapete: tapeteCeu(), ob_carta0: carta(0), ob_carta1: carta(1), ob_carta2: carta(2),
      tr_trono: trono, tr_coluna: colunaT, tr_vitral0: vitral(0), tr_vitral1: vitral(1), tr_bandeira: obj(26, 62, (g) => estandarte(g, 4, 4, 18, 54), '#2a1020'),
      fa_escada: escadaF, fa_lampada: lampada(false), fa_lampada_on: lampada(true), fa_vidro: vidroF, fa_cama: camaF, fa_cordas: cordas, fa_oleo: barrilOleo };
    [0, 1, 2, 3].forEach((k) => { o['c4_casa' + k] = sobrado(k); }); [0, 1, 2].forEach((k) => { o['c4_monte' + k] = monte(k); });
    for (const k in F) o['fer_' + k] = F[k];
    return o;
  });
})();
