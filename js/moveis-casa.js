// VANAE — móveis da taverna e dos quartos, desenhados por código e vistos de frente, como o resto do jogo.
// Cada desenho guarda o tamanho e o pé do móvel antigo: os mapas não mudam. Chama animada: VA.FOGO (js/vivo.js).
(function () {
  const VA = window.VA, { R, linha, elipse, circulo, tela, contorno, textoPixel } = VA.desenho, A = VA.arte34;
  const { bola, bloco, sombra, solto, MAD, PEN, OURO, VERDE } = A, ruido = VA.pintor.ruido;
  const BORDA = '#2e1a24', ESC = ['#2e1a18', '#4a2a1e', '#6b4028', '#8c5a34', '#ad7a46'];
  const PED = ['#4a4658', '#686478', '#868296', '#a6a2b2', '#cac6d0'], FER = ['#2c3040', '#4a5064', '#6c7388', '#98a0b4', '#d0d6e2'];
  const VERM = ['#6a1e30', '#94283a', '#c23c44', '#e0645a', '#f8a088'], CREME = ['#a88c70', '#ccb494', '#e8d8b8', '#f8eed6', '#ffffff'];
  // sombra do chão por baixo, móvel com contorno por cima
  const movel = (w, h, sx, sy, fn) => { const { c, g } = tela(w, h), t = tela(w, h); fn(t.g); contorno(t.c, 0, 0, w, h, BORDA); if (sx) sombra(g, w >> 1, h - 2, sx, sy); g.drawImage(t.c, 0, 0); return c; };
  // tampo de tábuas visto de cima, com o beiral na frente
  function tampo(g, x, y, w, h, p) {
    p = p || MAD;
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const t = Math.floor(b / 4), v = ruido(a * 0.35 + t * 31, b * 2, 4, 9); R(g, p[b % 4 === 3 && b < h - 1 ? 2 : v > 0.66 ? 4 : v < 0.25 ? 2 : 3], x + a, y + b); }
    R(g, p[4], x + 1, y, w - 2, 1); R(g, p[1], x, y + h, w, 2); R(g, p[2], x, y + h, w, 1);
  }
  const tabuas = (g, x, y, w, h, p, larg) => { for (let a = 0; a < w; a++) { const u = a % larg, i = (a / larg) | 0; for (let b = 0; b < h; b++) R(g, p[u === larg - 1 ? 0 : u === 0 ? 3 : ruido(i * 17 + u, b * 0.5, 3, 4) > 0.68 ? 1 : 2], x + a, y + b); } };
  function tijolos(g, x, y, w, h, dentro) {
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
      if (dentro && !dentro(x + a, y + b)) continue;
      const l = (b / 5) | 0, v = b % 5, dx = l % 2 ? 4 : 0, u = (a + dx) % 9, i = ((a + dx) / 9) | 0, k = ruido(i * 13 + l * 7, l * 11, 3, 8);
      R(g, v === 4 || u === 8 ? PED[0] : v === 0 ? PED[Math.min(4, 3 + (k > 0.55))] : PED[k < 0.36 ? 1 : k < 0.7 ? 2 : 3], x + a, y + b);
    }
  }
  const caneca = (g, x, y) => { R(g, '#fff8e4', x, y, 4, 2); R(g, '#d8943c', x, y + 2, 4, 3); R(g, '#f4bc58', x, y + 2, 1, 3); R(g, FER[3], x + 4, y + 2, 1, 2); };
  const vela = (g, x, y, alt) => { R(g, '#f8ecc8', x, y, 2, alt); R(g, '#d8bc8c', x + 1, y + 1, 1, alt - 1); R(g, OURO[2], x - 1, y + alt, 4, 1); };
  const garrafa = (g, x, y, p, gorda) => { R(g, p[1], x + 1, y, 2, 3); R(g, '#c8945c', x + 1, y - 1, 2, 1); if (gorda) { R(g, p[1], x, y + 3, 5, 6); R(g, p[2], x, y + 4, 2, 4); R(g, p[3], x + 1, y + 4); } else { R(g, p[1], x, y + 3, 4, 6); R(g, p[2], x, y + 3, 2, 6); R(g, p[3], x, y + 3, 1, 3); } R(g, CREME[2], x + 1, y + 5, gorda ? 3 : 2, 2); };
  const VID = [['#1e4a34', '#2f7a4a', '#5cb870', '#c0f0b8'], ['#4a2060', '#7a3c9c', '#b070d0', '#ecc8ff'], ['#7a3414', '#c0642c', '#f0a048', '#ffe8a8'], ['#1c3c74', '#3468b8', '#68a4e8', '#d0ecff'], ['#6a1c34', '#a83050', '#e06078', '#ffc8c8']];

  // ---------- taverna ----------
  const lareira = () => movel(46, 51, 0, 0, (g) => {
    for (let y = 1; y < 15; y++) { const l = 11 + Math.round(y * 0.45); tijolos(g, 23 - l, y, l * 2, 1); }
    tijolos(g, 12, 1, 22, 9); R(g, PED[4], 11, 1, 24, 1); R(g, PED[3], 11, 2, 24, 1); R(g, PED[0], 12, 3, 22, 1);
    const arco = (x, y) => y >= 26 && Math.abs(x - 22.5) <= (y < 32 ? 5 + Math.sqrt(Math.max(0, (y - 25) * 8)) * 0.75 : 10.2);
    tijolos(g, 5, 19, 36, 25, (x, y) => !arco(x, y));
    for (let y = 26; y < 44; y++) for (let x = 11; x < 35; x++) if (arco(x, y)) R(g, y > 39 ? '#4a1c1a' : y > 34 ? '#30141c' : '#1c0e18', x, y);
    [[23, 23], [18, 24], [28, 24], [14, 27], [32, 27]].forEach(([x, y]) => bloco(g, x - 1, y, 3, 3, PED)); // pedras do arco
    R(g, ESC[1], 15, 41, 16, 3); bola(g, 18, 41, 4, 1.6, ESC); bola(g, 27, 41.4, 5, 1.8, MAD); R(g, MAD[4], 31, 41, 1, 1);
    bloco(g, 1, 14, 44, 5, MAD); R(g, MAD[4], 2, 14, 42, 1); R(g, MAD[0], 4, 19, 38, 1); [5, 38].forEach((x) => bloco(g, x, 19, 3, 4, MAD));
    bloco(g, 1, 44, 44, 5, PED); R(g, PED[4], 2, 44, 42, 1); [12, 24, 35].forEach((x) => R(g, PED[0], x, 45, 1, 4));
    solto(g, (q) => { garrafa(q, 7, 6, VID[0]); R(q, OURO[2], 33, 9, 5, 4); R(q, OURO[4], 33, 9, 2, 1); R(q, OURO[1], 35, 13, 1, 1); });
  });
  const prateleira = () => movel(32, 48, 0, 0, (g) => {
    R(g, '#24141e', 3, 3, 26, 42); tabuas(g, 4, 4, 24, 40, ['#2a1620', '#3a2028', '#44262a', '#4e2c2c'], 6);
    [0, 28].forEach((x) => { bloco(g, x + 1, 1, 3, 46, MAD); }); bloco(g, 0, 0, 32, 3, MAD); R(g, MAD[4], 1, 0, 30, 1);
    [15, 29, 43].forEach((y) => { bloco(g, 3, y, 26, 3, MAD); R(g, 'rgba(20,8,16,0.4)', 4, y + 3, 24, 1); });
    solto(g, (q) => { [[5, 0], [11, 1], [17, 2], [23, 4]].forEach(([x, c]) => garrafa(q, x, 6, VID[c])); [[5, 3, 1], [12, 0, 1], [20, 1, 1]].forEach(([x, c, o]) => garrafa(q, x, 20, VID[c], o)); [[5, 4], [11, 3]].forEach(([x, c]) => garrafa(q, x, 34, VID[c])); caneca(q, 17, 38); caneca(q, 23, 38); });
    R(g, MAD[0], 2, 46, 28, 1);
  });
  const mesaDados = () => movel(30, 26, 12, 2, (g) => {
    bloco(g, 12, 16, 6, 6, MAD); bloco(g, 7, 21, 16, 3, MAD);
    elipse(g, 15, 11, 14, 8, MAD[0]); elipse(g, 15, 9, 14, 8, MAD[2]); elipse(g, 15, 8, 14, 7, MAD[3]); elipse(g, 15, 8, 12, 6, '#1f5a48'); elipse(g, 15, 8, 11, 5, '#2f7a5a'); for (let k = 0; k < 14; k++) R(g, '#3c9068', 6 + ((k * 7) % 19), 5 + ((k * 5) % 7));
    R(g, MAD[4], 8, 2, 12, 1);
    solto(g, (q) => { [[8, 6], [11, 5], [13, 7]].forEach(([x, y], i) => { R(q, '#fff8e8', x, y, 3, 4); R(q, i % 2 ? '#2a2438' : '#c23c44', x + 1, y + 1, 1, 2); }); R(q, '#e0645a', 18, 5, 3, 3); R(q, '#ffffff', 19, 6); R(q, '#f8eed6', 21, 9, 3, 3); R(q, '#2a2438', 22, 10); [[16, 11], [18, 11]].forEach(([x, y]) => R(q, OURO[3], x, y, 2, 1)); }, '#17382e');
  });
  const vaso = () => movel(24, 26, 8, 1, (g) => {
    R(g, ESC[1], 8, 15, 8, 2);
    const V = [['#1f5a40', '#2f7a42', '#58a84a'], ['#24603c', '#3c9048', '#7cc85a'], ['#2f7a42', '#58b04c', '#a4dc68']];
    [[2, 9, 0], [22, 9, 0], [4, 14, 0], [20, 14, 0], [4, 4, 1], [20, 4, 1], [9, 2, 1], [15, 2, 1], [7, 8, 2], [17, 8, 2], [12, 4, 2]].forEach(([x, y, t]) => { // folhas em arco, do pé para fora
      const p = V[t]; for (let k = 0; k <= 12; k++) { const u = k / 12, cx = 12 + (x - 12) * u, cy = 15 + (y - 15) * u - Math.sin(u * Math.PI) * 4, l = u < 0.2 || u > 0.88 ? 1 : 2; R(g, p[0], Math.round(cx), Math.round(cy) + 1, l, 1); R(g, p[1], Math.round(cx), Math.round(cy), l, 1); if (u > 0.3 && u < 0.8) R(g, p[2], Math.round(cx), Math.round(cy)); }
    });
    for (let y = 16; y < 24; y++) { const l = y < 18 ? 7 : 6 - Math.round((y - 18) * 0.35); for (let x = -l; x < l; x++) R(g, x < -l + 2 ? '#e89868' : x < 1 ? '#c86c48' : x < l - 2 ? '#a85038' : '#7c3830', 12 + x, y); } R(g, '#f0b888', 6, 16, 8, 1); R(g, '#7c3830', 6, 18, 12, 1); R(g, OURO[3], 9, 20, 6, 1);
  });
  const mesa = () => movel(50, 24, 22, 1, (g) => {
    [[4, 13], [42, 13]].forEach(([x, y]) => bloco(g, x, y, 4, 9, MAD)); R(g, MAD[0], 8, 16, 34, 1); R(g, MAD[1], 8, 17, 34, 1);
    tampo(g, 1, 3, 48, 10); [[2, 12], [47, 12]].forEach(([x, y]) => R(g, OURO[2], x, y));
    solto(g, (q) => { caneca(q, 14, 4); caneca(q, 26, 5); elipse(q, 8, 8, 4, 2, CREME[3]); elipse(q, 8, 7, 2, 1, '#c8843c'); R(q, '#f0bc6c', 7, 6, 2, 1); vela(q, 37, 7, 3); });
  });
  const barril = () => movel(14, 19, 6, 1, (g) => {
    for (let y = 2; y < 18; y++) { const l = y < 4 || y > 15 ? 5 : y < 7 || y > 12 ? 5.6 : 6; const n = Math.round(l), aro = y === 6 || y === 7 || y === 13 || y === 14; for (let x = -n; x < n; x++) { const u = (x + n) / (n * 2), t = u < 0.16 ? 3 : u < 0.36 ? 4 : u < 0.62 ? 3 : u < 0.84 ? 2 : 1; R(g, aro ? FER[u < 0.16 ? 2 : u < 0.4 ? 4 : u < 0.7 ? 2 : 1] : (x + 7) % 3 === 0 ? MAD[Math.max(0, t - 2)] : MAD[t], 7 + x, y); } }
    elipse(g, 7, 3, 5, 2, MAD[0]); elipse(g, 7, 2, 4, 1, MAD[2]); R(g, MAD[4], 4, 2, 4, 1);
  });
  const caixa = () => movel(18, 18, 8, 1, (g) => {
    tampo(g, 1, 1, 16, 5); tabuas(g, 1, 8, 16, 9, MAD, 5); [1, 14].forEach((x) => bloco(g, x, 8, 3, 9, MAD)); R(g, MAD[3], 1, 7, 16, 2); R(g, MAD[1], 1, 15, 16, 2); R(g, MAD[4], 1, 7, 16, 1);
    linha(g, 4, 14, 13, 9, MAD[0]); linha(g, 4, 13, 13, 8, MAD[4]); [[2, 9], [15, 9], [2, 15], [15, 15]].forEach(([x, y]) => R(g, FER[3], x, y));
  });
  const banquinho = () => movel(12, 13, 5, 1, (g) => { [[2, 5], [8, 5]].forEach(([x, y]) => bloco(g, x, y, 2, 7, MAD)); R(g, MAD[1], 3, 8, 6, 1); elipse(g, 6, 4, 5, 2, MAD[0]); elipse(g, 6, 3, 5, 2, MAD[3]); R(g, MAD[4], 3, 2, 5, 1); });
  const balcao = () => movel(104, 34, 0, 0, (g) => {
    for (let k = 0; k < 6; k++) { const x = 3 + k * 17 - (k > 5 ? 1 : 0), w = k === 5 ? 13 : 17; bloco(g, x, 16, w, 14, MAD); R(g, MAD[1], x + 3, 19, w - 6, 8); tabuas(g, x + 3, 19, w - 6, 8, MAD, 4); R(g, MAD[0], x + 3, 19, w - 6, 1); }
    bloco(g, 1, 30, 102, 3, ESC); tampo(g, 0, 6, 104, 9); R(g, OURO[2], 1, 16, 102, 1); R(g, OURO[4], 1, 16, 34, 1);
    solto(g, (q) => {
      caneca(q, 30, 7); caneca(q, 37, 8); caneca(q, 44, 7); R(q, OURO[1], 72, 7, 10, 2); [73, 79].forEach((x) => { R(q, OURO[3], x, 1, 2, 7); R(q, OURO[4], x, 1, 1, 6); R(q, VERM[2], x - 1, 0, 4, 2); R(q, OURO[2], x - 1, 5, 1, 2); });
      elipse(q, 13, 10, 6, 2, CREME[3]); bola(q, 13, 7, 4, 2.6, ['#7a3c1c', '#a85c28', '#d08a3c', '#f0b860', '#ffe0a0']); garrafa(q, 91, 4, VID[1]); R(q, CREME[2], 55, 9, 8, 3); R(q, VERM[2], 55, 11, 8, 1); R(q, CREME[4], 55, 9, 5, 1);
    });
  });
  const estandarte = () => movel(25, 27, 0, 0, (g) => {
    bloco(g, 1, 2, 23, 3, MAD); [0, 23].forEach((x) => R(g, OURO[3], x, 2, 2, 3)); const p = ['#382060', '#503088', '#6c48ac'];
    for (let y = 5; y < 26; y++) { const c = y < 20 ? 0 : (y - 20); for (let x = 3 + c; x < 22 - c; x++) R(g, x < 5 + c || x > 19 - c ? OURO[y % 2 ? 2 : 3] : p[x % 5 === 0 ? 0 : x < 13 ? 2 : 1], x, y); }
    linha(g, 12, 8, 7, 18, CREME[3]); linha(g, 12, 8, 17, 18, CREME[3]); linha(g, 7, 18, 17, 18, CREME[3]); R(g, OURO[3], 12, 10, 1, 11); R(g, OURO[4], 10, 13, 5, 1);
  });

  // ---------- quartos ----------
  const guardaRoupa = () => movel(24, 36, 10, 1, (g) => {
    bloco(g, 2, 4, 20, 29, MAD); bloco(g, 0, 1, 24, 4, MAD); R(g, MAD[4], 1, 1, 22, 1); bloco(g, 1, 31, 22, 3, ESC); R(g, OURO[3], 11, 2, 2, 2);
    [3, 12].forEach((x) => { R(g, MAD[0], x, 6, 9, 25); bloco(g, x, 6, 9, 24, MAD); [[8, 9], [19, 9]].forEach(([y, h]) => { R(g, MAD[1], x + 2, y, 5, h); R(g, MAD[3], x + 3, y + 1, 3, h - 2); R(g, MAD[4], x + 3, y + 1, 1, h - 3); }); }); R(g, MAD[0], 12, 6, 1, 25);
    [[10, 18], [13, 18]].forEach(([x, y]) => { R(g, OURO[3], x, y, 1, 3); R(g, OURO[4], x, y); });
  });
  const penteadeira = () => movel(26, 36, 11, 1, (g) => {
    elipse(g, 13, 10, 8, 9, OURO[1]); elipse(g, 13, 10, 7, 8, OURO[3]); elipse(g, 13, 10, 6, 7, '#5c8cb8'); elipse(g, 13, 9, 5, 6, '#90c4e0'); linha(g, 9, 12, 14, 5, '#e8f8ff'); linha(g, 10, 13, 16, 5, '#c8e8f8'); R(g, OURO[4], 11, 1, 4, 2); R(g, '#e06078', 12, 1, 2, 2);
    [[2, 24], [21, 24]].forEach(([x, y]) => bloco(g, x, y, 3, 10, MAD)); bloco(g, 2, 24, 22, 6, MAD); [[3, 10], [14, 9]].forEach(([x, w]) => { R(g, MAD[1], x, 25, w, 4); R(g, MAD[3], x + 1, 26, w - 2, 2); R(g, OURO[3], x + (w >> 1), 26, 1, 2); });
    tampo(g, 1, 17, 24, 5); solto(g, (q) => { R(q, '#e06078', 4, 15, 3, 4); R(q, '#ffc8c8', 4, 15, 1, 3); R(q, OURO[3], 5, 14, 1, 1); R(q, '#8a5cc0', 20, 16, 3, 3); R(q, CREME[4], 9, 19, 6, 1); });
  });
  const escrivaninha = () => movel(30, 36, 13, 1, (g) => {
    bloco(g, 2, 2, 26, 14, MAD); R(g, MAD[0], 4, 5, 22, 9); bloco(g, 1, 1, 28, 3, MAD); R(g, MAD[4], 2, 1, 26, 1);
    [['#a83050', 3], ['#3468b8', 2], ['#2f7a4a', 3], ['#c0642c', 2], ['#7a3c9c', 3]].reduce((x, [c, w], i) => { R(g, c, x, 6 + (i % 2), w, 8 - (i % 2)); R(g, OURO[3], x, 8, w, 1); return x + w + 1; }, 5); R(g, CREME[3], 21, 9, 4, 5); R(g, CREME[1], 21, 11, 4, 1); R(g, CREME[1], 21, 13, 4, 1);
    [[2, 24], [18, 24]].forEach(([x, y], i) => bloco(g, x, y, i ? 10 : 3, 10, MAD)); [25, 29].forEach((y) => { R(g, MAD[1], 19, y, 8, 3); R(g, OURO[3], 22, y + 1, 2, 1); });
    tampo(g, 0, 15, 30, 7); solto(g, (q) => { R(q, CREME[3], 9, 16, 9, 5); [17, 19].forEach((y) => R(q, CREME[0], 10, y, 6, 1)); R(q, '#2c3040', 21, 16, 3, 3); linha(q, 23, 15, 27, 11, CREME[4]); vela(q, 4, 14, 3); });
    solto(g, (q) => { bloco(q, 6, 27, 9, 2, MAD); [6, 13].forEach((x) => R(q, MAD[1], x, 29, 2, 5)); R(q, VERM[2], 6, 26, 9, 1); });
  });
  // extra: enfeite dos baús melhorados (js/bau-melhoria.js)
  const bau = (p, fe, extra) => movel(26, 24, 12, 1, (g) => {
    for (let y = 1; y < 11; y++) { const l = y < 2 ? 9 : y < 4 ? 11 : 12; for (let x = -l; x < l; x++) R(g, p[y === 1 ? 4 : (x + 24) % 6 === 0 ? 1 : y < 5 ? 3 : 2], 13 + x, y); }
    R(g, '#1c0e18', 1, 11, 24, 1); tabuas(g, 1, 12, 24, 10, p, 6); R(g, p[0], 1, 21, 24, 1);
    [2, 20].forEach((x) => { R(g, fe[2], x, 1, 4, 21); R(g, fe[3], x, 1, 1, 21); R(g, fe[1], x + 3, 1, 1, 21); [3, 8, 14, 19].forEach((y) => R(g, fe[4], x + 1, y)); });
    R(g, fe[2], 1, 10, 24, 1); R(g, fe[3], 1, 9, 24, 1); R(g, fe[1], 1, 12, 24, 1); R(g, fe[1], 1, 20, 24, 2); R(g, fe[3], 1, 20, 24, 1);
    solto(g, (q) => { bloco(q, 10, 8, 6, 7, OURO); R(q, '#2a1620', 12, 11, 2, 2); R(q, '#2a1620', 12, 13, 1, 1); });
    if (extra) extra(g);
  });
  const cantos = (g, f) => [[1, 1], [21, 1], [1, 18], [21, 18]].forEach(([x, y]) => { R(g, f[1], x, y, 4, 4); R(g, f[2], x, y, 4, 3); R(g, f[4], x, y, 3, 1); });
  const CHAPA = ['#363c50', '#525a72', '#6e7892', '#8e98b0', '#c4ccdc'], VINHO = ['#2a1024', '#4a1c3c', '#6c2c54', '#8c4470', '#b86c94'];
  const bauN1 = () => bau(['#3c161c', '#6a2a28', '#8e4034', '#ae5a42', '#d08058'], FER, (g) => { cantos(g, FER); [7, 17].forEach((x) => { R(g, FER[2], x, 13, 2, 8); R(g, FER[4], x, 14); R(g, FER[4], x, 18); }); });
  const bauN2 = () => bau(CHAPA, FER, (g) => { cantos(g, OURO); [[7, 4], [18, 4], [7, 16], [18, 16]].forEach(([x, y]) => { R(g, CHAPA[0], x, y + 1); R(g, CHAPA[4], x, y); }); });
  const bauN3 = () => bau(VINHO, OURO, (g) => { cantos(g, OURO); R(g, OURO[3], 7, 16, 12, 1); R(g, OURO[4], 7, 4, 12, 1); solto(g, (q) => { bola(q, 13, 11, 4, 4, OURO); bola(q, 13, 11, 2, 2, ['#3a2070', '#6040b0', '#8a68dc', '#b49af4', '#f0e4ff']); }); });
  const mesinha = () => movel(19, 24, 8, 1, (g) => {
    bloco(g, 2, 13, 15, 9, MAD); [[3, 14], [3, 18]].forEach(([x, y]) => { R(g, MAD[1], x, y, 13, 3); R(g, MAD[3], x + 1, y, 11, 2); R(g, OURO[3], 9, y + 1, 1, 1); }); R(g, MAD[0], 4, 22, 11, 1); [2, 15].forEach((x) => R(g, MAD[1], x, 22, 2, 1));
    tampo(g, 1, 8, 17, 4); solto(g, (q) => { vela(q, 9, 5, 4); R(q, '#3468b8', 3, 8, 4, 3); R(q, CREME[3], 3, 10, 4, 1); });
  });
  const armadura = () => movel(21, 32, 8, 1, (g) => {
    bloco(g, 3, 27, 15, 4, ESC); R(g, OURO[2], 8, 28, 5, 1);
    bloco(g, 6, 20, 4, 7, FER); bloco(g, 11, 20, 4, 7, FER); [6, 11].forEach((x) => { R(g, FER[1], x, 23, 4, 1); R(g, FER[4], x, 21); });
    bola(g, 10.4, 14, 6, 6, FER); R(g, CREME[3], 7, 12, 7, 8); R(g, CREME[1], 13, 12, 1, 8); R(g, VERM[2], 10, 12, 2, 7); R(g, VERM[2], 8, 14, 6, 2); R(g, FER[1], 6, 19, 9, 1);
    [[4, 12], [16.5, 12]].forEach(([x, y]) => bola(g, x, y, 3, 3, FER)); [3, 15].forEach((x) => { bloco(g, x, 14, 3, 6, FER); R(g, FER[1], x, 17, 3, 1); });
    bola(g, 10.4, 6.5, 4.4, 4.6, FER); R(g, '#1c1826', 7, 6, 7, 1); R(g, '#1c1826', 10, 7, 1, 3); R(g, FER[4], 8, 3, 2, 2); R(g, VERM[2], 9, 1, 3, 2); R(g, VERM[3], 10, 0, 4, 2); R(g, VERM[1], 13, 2, 2, 2);
    solto(g, (q) => { R(q, FER[4], 18, 8, 1, 15); R(q, FER[2], 19, 8, 1, 15); R(q, OURO[2], 16, 19, 5, 1); R(q, OURO[3], 18, 23, 2, 2); });
  });
  const altar = () => movel(27, 28, 11, 1, (g) => {
    bloco(g, 3, 16, 21, 10, PED); [[8, 21], [16, 21]].forEach(([x, y]) => R(g, PED[1], x, y, 1, 5)); bloco(g, 1, 24, 25, 3, PED); tampo(g, 1, 10, 25, 5, PED);
    for (let y = 10; y < 23; y++) R(g, y < 15 ? CREME[3] : y > 20 ? OURO[2] : CREME[2], 8, y, 11, 1); R(g, OURO[3], 8, 15, 11, 1); for (let x = 8; x < 19; x += 2) R(g, OURO[1], x, 22); R(g, VERM[2], 13, 16, 1, 5); R(g, VERM[2], 11, 17, 5, 1);
    solto(g, (q) => { vela(q, 3, 9, 4); vela(q, 22, 9, 4); R(q, OURO[3], 12, 3, 3, 9); R(q, OURO[4], 12, 3, 1, 8); R(q, OURO[3], 9, 5, 9, 2); R(q, OURO[2], 11, 11, 5, 1); R(q, VERM[2], 13, 5, 1, 2); });
  });
  const tesouro = () => movel(26, 28, 12, 1, (g) => {
    for (let y = 1; y < 11; y++) { const l = y < 3 ? 10 : 12; R(g, '#3a1c20', 13 - l, y, l * 2, 1); } bloco(g, 1, 1, 24, 3, MAD); [2, 20].forEach((x) => { R(g, OURO[2], x, 1, 4, 10); R(g, OURO[4], x, 1, 1, 9); }); R(g, '#24101a', 6, 5, 14, 6);
    const P = [[4, 13], [8, 11], [12, 10], [16, 11], [20, 13], [6, 14], [10, 13], [14, 13], [18, 14]]; P.forEach(([x, y], i) => bola(g, x + 1, y, 2.6, 2, i % 3 ? OURO : ['#a86a24', '#d49a34', '#f0c454', '#fdeaa0', '#ffffff']));
    tabuas(g, 1, 16, 24, 9, MAD, 6); [2, 20].forEach((x) => { R(g, OURO[2], x, 16, 4, 9); R(g, OURO[3], x, 16, 1, 9); }); R(g, OURO[3], 1, 15, 24, 2); R(g, OURO[1], 1, 24, 24, 2);
    solto(g, (q) => { bloco(q, 11, 16, 4, 5, OURO); R(q, '#2a1620', 12, 18, 2, 1); R(q, '#e04468', 7, 9, 3, 3); R(q, '#ffc0c8', 7, 9); R(q, '#4ad0a0', 17, 9, 3, 3); R(q, '#d8ffe8', 17, 9); R(q, CREME[4], 11, 13, 1, 1); R(q, CREME[4], 13, 14, 1, 1); });
  });
  const carrinho = () => movel(27, 24, 11, 1, (g) => {
    [[8, 9, 5], [18, 9, 5], [13, 6, 6], [5, 11, 3], [22, 11, 3]].forEach(([x, y, r], i) => bola(g, x, y, r, r * 0.8, i === 2 ? PED : FER, 3)); [[9, 7], [15, 4], [19, 8], [6, 10]].forEach(([x, y], i) => { R(g, i % 2 ? '#5ce0d8' : OURO[3], x, y, 2, 2); R(g, '#ffffff', x, y); });
    for (let y = 11; y < 19; y++) { const l = 12 - Math.floor((y - 11) / 3); R(g, MAD[y % 4 === 2 ? 1 : 2], 13 - l, y, l * 2 + 1, 1); R(g, MAD[4], 13 - l, y); R(g, MAD[0], 13 + l, y); } R(g, FER[3], 1, 11, 25, 2); R(g, FER[4], 1, 11, 25, 1); R(g, FER[1], 13, 13, 1, 6);
    [7, 19].forEach((x) => { circulo(g, x, 19, 3, FER[1]); circulo(g, x, 19, 2, FER[2]); R(g, FER[4], x, 19); });
  });
  const bigorna = () => movel(26, 26, 10, 1, (g) => {
    bola(g, 13, 20, 8, 5, MAD); for (let y = 16; y < 24; y++) for (let x = 5; x < 21; x++) if ((x * 3 + y) % 5 === 0) R(g, MAD[1], x, y); elipse(g, 13, 16, 8, 2, MAD[3]); elipse(g, 13, 16, 5, 1, MAD[1]);
    bloco(g, 8, 13, 10, 3, FER); bloco(g, 10, 10, 6, 4, FER); for (let y = 5; y < 11; y++) { const e = y < 7 ? 1 : (y - 6) * 2; R(g, FER[y === 5 ? 4 : y < 8 ? 3 : 2], e, y, 23 - e - (y > 8 ? 2 : 0), 1); } R(g, FER[1], 8, 10, 13, 1); R(g, '#ffffff', 7, 5, 6, 1);
    solto(g, (q) => { linha(q, 15, 4, 23, 1, MAD[3]); linha(q, 15, 5, 23, 2, MAD[1]); bloco(q, 11, 1, 5, 5, FER); });
  });
  const camaTroy = () => movel(27, 19, 11, 1, (g) => {
    bola(g, 13, 10, 12.4, 7.6, VERM); elipse(g, 13, 9, 9, 5, VERM[0]); elipse(g, 13, 10, 8, 4, CREME[1]); elipse(g, 13, 9, 7, 3, CREME[2]); for (let k = 0; k < 8; k++) R(g, CREME[3], 7 + k * 2, 8 + (k % 3)); [[3, 6], [22, 6], [6, 15], [20, 15]].forEach(([x, y]) => R(g, VERM[4], x, y, 2, 1));
    solto(g, (q) => { elipse(q, 13, 10, 2, 1, VERM[2]); [[10, 7], [12, 6], [14, 6], [16, 7]].forEach(([x, y]) => R(q, VERM[2], x, y, 1, 2)); }, CREME[1]); // patinha bordada
  });
  const navio = () => movel(27, 28, 11, 1, (g) => {
    [[4, 21], [20, 21]].forEach(([x, y]) => bloco(g, x, y, 3, 6, MAD)); bloco(g, 4, 21, 19, 2, MAD); tampo(g, 1, 17, 25, 3);
    solto(g, (q) => {
      [5, 17].forEach((x) => R(q, MAD[2], x, 15, 3, 3)); R(q, '#cfeaf6', 22, 7, 3, 5); R(q, '#c8945c', 24, 7, 2, 5); R(q, CREME[3], 24, 7, 2, 1);
      for (let y = 1; y < 17; y++) { const l = Math.round(10.4 * Math.sqrt(1 - ((y - 8.5) / 8.4) ** 2)); R(q, y > 13 ? '#2f70b0' : y > 12 ? '#8cd0f0' : '#cfeaf6', 12 - l, y, l * 2, 1); if (l > 3) R(q, y > 12 ? '#5a9cd0' : '#a4d0e4', 12 + l - 2, y, 2, 1); }
      R(q, MAD[0], 6, 11, 13, 1); R(q, MAD[2], 7, 12, 11, 1); R(q, MAD[1], 8, 13, 9, 1); R(q, OURO[2], 6, 10, 2, 1); R(q, OURO[2], 17, 10, 2, 1); R(q, MAD[1], 9, 3, 1, 8); R(q, MAD[1], 14, 4, 1, 7);
      [[4, 6], [5, 7], [6, 7], [7, 7], [8, 6]].forEach(([y, w]) => R(q, '#fffaf0', 7, y, w - 1, 1)); [[5, 4], [6, 5], [7, 5], [8, 5], [9, 4]].forEach(([y, w]) => R(q, '#f0dcc0', 13, y, w, 1)); R(q, VERM[2], 10, 2, 3, 1); R(q, VERM[2], 9, 6, 2, 1); R(q, '#ffffff', 5, 4, 1, 4); R(q, '#ffffff', 7, 2, 2, 1);
    }, '#28405c');
  });
  // cama de frente: cabeceira, travesseiro, coberta na cor do dono. "coberta_" fica por cima de quem está deitado
  function cama(cor, faixa, so) {
    const t = VA.tom, p = [t(cor, 0.55), t(cor, 0.78), cor, t(cor, 1.18), t(cor, 1.4)];
    return movel(22, 36, so ? 0 : 9, 1, (g) => {
      const coberta = () => { for (let y = 17; y < 30; y++) for (let x = 2; x < 20; x++) R(g, x < 3 || x > 18 ? p[1] : p[y < 19 ? 3 : (x + (y >> 2)) % 7 === 0 ? 1 : x < 8 ? 3 : 2], x, y); R(g, CREME[3], 2, 16, 18, 2); R(g, CREME[1], 2, 18, 18, 1); R(g, faixa, 2, 22, 18, 2); R(g, t(faixa, 1.25), 2, 22, 10, 1); for (let x = 3; x < 19; x += 3) R(g, p[0], x, 26, 1, 1); };
      if (so) { coberta(); } else {
        bloco(g, 1, 4, 20, 10, MAD); for (let k = 0; k < 3; k++) { R(g, MAD[1], 3 + k * 6, 6, 4, 5); R(g, MAD[3], 4 + k * 6, 7, 2, 3); } for (let x = 1; x < 21; x++) R(g, MAD[4], x, 4 - Math.round(Math.sin(((x - 1) / 19) * Math.PI) * 2)); for (let x = 3; x < 19; x++) { const a = Math.round(Math.sin(((x - 1) / 19) * Math.PI) * 2); if (a) R(g, MAD[3], x, 5 - a, 1, a); }
        R(g, CREME[2], 2, 11, 18, 7); bola(g, 11, 12.6, 6.8, 3, CREME); R(g, CREME[1], 7, 15, 8, 1); coberta(); [0, 19].forEach((x) => { bloco(g, x, 2, 3, 13, MAD); R(g, OURO[3], x + 1, 1, 1, 1); });
      }
      bloco(g, 1, 29, 20, 5, MAD); R(g, MAD[4], 1, 29, 20, 1); [5, 11].forEach((x) => R(g, MAD[1], x, 31, 5, 1)); [0, 19].forEach((x) => { bloco(g, x, 27, 3, 8, MAD); R(g, MAD[4], x, 27, 3, 1); });
    });
  }

  VA.moveisCasa = function () {
    const o = { lareira: lareira(), prateleira: prateleira(), mesa_dados: mesaDados(), vaso: vaso(), mesa: mesa(), barril: barril(), caixa: caixa(), banquinho: banquinho(), balcao: balcao(), estandarte_salao: estandarte(), guarda_roupa: guardaRoupa(), penteadeira: penteadeira(), escrivaninha: escrivaninha(), bau: bau(MAD, FER), bau_escuro: bau(ESC, OURO), bau_n1: bauN1(), bau_n2: bauN2(), bau_n3: bauN3(), mesinha: mesinha(), armadura: armadura(), altar: altar(), bau_tesouro: tesouro(), carrinho: carrinho(), bigorna: bigorna(), cama_troy: camaTroy(), navio_garrafa: navio() };
    for (const dono in VA.CORES_CAMA || {}) { const [cor, faixa] = VA.CORES_CAMA[dono]; o['cama_' + dono] = cama(cor, faixa); o['coberta_' + dono] = cama(cor, faixa, true); }
    Object.assign(VA.FOGO, { mesa: [[38, 7, 'p', 'fogo']], mesinha: [[10, 5, 'p', 'fogo']], altar: [[4, 9, 'p', 'fogo'], [23, 9, 'p', 'fogo']], escrivaninha: [[5, 14, 'p', 'fogo']] });
    return o;
  };
})();
