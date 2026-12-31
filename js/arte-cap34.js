// VANAE — arte dos Capítulos 3 e 4, toda desenhada por código.
// Mesmo jeito do menu: contorno colorido (nunca preto puro), volumes redondos, cor viva e pontilhado.
(function () {
  const VA = window.VA;
  const D = VA.desenho, { R, linha, elipse, circulo, tela, contorno, textoPixel } = D;
  const A = (VA.arte34 = {});
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
  const ruido = VA.pintor.ruido;

  const obj = (w, h, fn, borda) => { const { c, g } = tela(w, h); fn(g, c); if (borda !== false) contorno(c, 0, 0, w, h, borda || '#241a2c'); return c; };
  // coisas soltas em cima de uma mesa ou balcão: desenha à parte, contorna e só então coloca no lugar
  A.solto = (g, fn, cor) => { const { c, g: q } = tela(g.canvas.width, g.canvas.height); fn(q); contorno(c, 0, 0, c.width, c.height, cor || '#2e1a24'); g.drawImage(c, 0, 0); };
  // bola com volume: p = 5 tons do escuro ao claro; luz de cima, pela esquerda
  function bola(g, cx, cy, rx, ry, p, textura, corte) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1 || (corte && corte(x, y))) continue;
      let l = 0.52 - u * 0.3 - v * 0.46 - (d > 0.75 ? 0.12 : 0) + BAYER[(y & 3) << 2 | (x & 3)] * 0.14;
      if (textura) l += (ruido(x + cx * 3, y + cy * 5, textura, 21) - 0.5) * 0.55;
      R(g, p[Math.max(0, Math.min(4, Math.round(l * 4)))], x, y);
    }
  }
  // caixa com luz em cima e sombra embaixo e à direita
  function bloco(g, x, y, w, h, p) {
    R(g, p[2], x, y, w, h); R(g, p[3], x, y, w, 1); R(g, p[3], x, y, 1, h); R(g, p[4], x, y, Math.max(1, w >> 2), 1);
    R(g, p[1], x + w - 1, y + 1, 1, h - 1); R(g, p[1], x, y + h - 1, w, 1); R(g, p[0], x + w - 1, y + h - 1);
  }
  const sombra = (g, cx, y, rx, ry) => { g.fillStyle = 'rgba(16,14,44,0.26)'; for (let b = -ry; b <= ry; b++) { const w = Math.round(rx * Math.sqrt(1 - (b * b) / ((ry + 0.5) ** 2))); g.fillRect(cx - w, y + b, w * 2 + 1, 1); } };
  const PED = ['#36565f', '#48707a', '#5f8b90', '#7fa9a6', '#acd0c4'];
  const PEN = ['#46506a', '#5e6a86', '#7a88a2', '#9caabd', '#c8d4de'];
  const MAD = ['#4a2a1e', '#6b4028', '#8c5a34', '#ad7a46', '#d2a262'];
  const OURO = ['#7a4a1c', '#a86a24', '#d49a34', '#f0c454', '#fdeaa0'];
  const VERDE = ['#24603c', '#2f7a42', '#469a48', '#6cba52', '#a4dc68'];
  const VERD2 = ['#1f5a48', '#2a7452', '#3c9358', '#5cb35e', '#94d676'];
  const ROSA = ['#8a3a5c', '#b4527a', '#d87a9a', '#f0a4b8', '#fbd2da'];
  const NEVE = ['#9ab2d4', '#bccfe8', '#dbe7f6', '#f0f6fe', '#ffffff'];
  Object.assign(A, { bola, bloco, obj, sombra, PED, PEN, MAD, OURO, NEVE, VERDE, VERD2 });

  // ---------- natureza ----------
  function arvore(pal, borda, s) {
    return obj(60, 62, (g) => { // a folha sobra dos lados: a copa nunca fica cortada
      const { c, g: q } = tela(60, 62); q.translate(4, 0);
      for (let y = 34; y < 58; y++) { // tronco com raízes
        const ab = y > 52 ? (y - 52) >> 1 : y < 38 ? 1 : 0;
        for (let x = 22 - ab; x < 30 + ab; x++) R(q, MAD[x < 24 ? 3 : x < 27 ? 2 : 1], x, y);
        if (y % 5 === s % 5) R(q, MAD[0], 24 + (y % 3), y, 2, 1);
      }
      R(q, MAD[0], 22, 38, 8, 3);
      const B = [[26, 33, 17, 11], [12, 27, 11, 10], [40, 27, 11, 10], [18, 18, 13, 11], [34, 17, 13, 11], [26, 11, 12, 10], [27, 24, 13, 10]];
      for (const [x, y, a, b] of B) { elipse(q, x + (s % 3) - 1, y + 1, a, b, pal[0]); bola(q, x + (s % 3) - 1, y, a, b, pal, 4); }
      contorno(c, 0, 0, 60, 62, borda);
      g.drawImage(c, 0, 0);
    }, false);
  }
  const semSombra = (c, rx) => { const { c: o, g } = tela(c.width, c.height + 2); sombra(g, c.width >> 1, c.height - 3, rx, 3); g.drawImage(c, 0, 0); return o; };

  function pinheiroNeve(alt, s) {
    const M = VA.menu && VA.menu.pintar;
    return obj(Math.round(alt * 0.6) + 12, alt + 6, (g, c) => {
      if (M) M.pinheiroPixel(g, c.width >> 1, alt + 2, alt, { borda: '#234a5c', sombra: '#2f6468', corpo: '#4a8a80', luz: '#d6e6f6', lua: '#ffffff', tr: ['#38241f', '#5a3c2c', '#7a5640'] }, VA.rng(s));
      const im = g.getImageData(0, 0, c.width, c.height), d = im.data, W = c.width; // neve em cima de cada andar
      for (let y = 1; y < c.height - 8; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (d[i + 3] && !d[i - W * 4 + 3]) R(g, '#f4f9ff', x, y, 1, 2); }
    }, '#1d3a52');
  }
  const moita = (pal, borda, fruta) => obj(30, 22, (g) => {
    sombra(g, 15, 19, 12, 2);
    for (const [x, y, a, b] of [[8, 14, 7, 6], [22, 14, 7, 6], [15, 10, 9, 8]]) bola(g, x, y, a, b, pal, 3);
    if (fruta) [[8, 12], [14, 7], [20, 11], [17, 14], [11, 16]].forEach(([x, y]) => { R(g, fruta, x, y, 2, 2); R(g, '#ffffff', x, y); });
  }, borda);
  const pedra = (w, h, pal, neve) => obj(w + 4, h + 5, (g) => {
    sombra(g, (w >> 1) + 2, h + 1, (w >> 1), 2);
    bola(g, w / 2 + 1.5, h / 2 + 2, w / 2, h / 2, pal, 6); bola(g, w * 0.36 + 1, h * 0.62 + 2, w * 0.3, h * 0.34, pal, 5);
    if (neve) for (let x = 2; x < w; x++) { const y = Math.round(h / 2 + 2 - Math.sqrt(Math.max(0, 1 - ((x - w / 2 - 1) / (w / 2)) ** 2)) * h / 2); R(g, NEVE[4], x, y, 1, 2 + (x % 3 ? 1 : 0)); R(g, NEVE[1], x, y + 3); }
  });
  const juncos = obj(20, 24, (g) => {
    [[3, 9], [6, 4], [9, 7], [12, 2], [15, 6], [17, 11]].forEach(([x, y], i) => { linha(g, x, 22, x + (i % 2 ? 1 : -1), y + 4, i % 2 ? '#4f9a4a' : '#378048'); if (i % 2) { R(g, '#6b4028', x, y, 2, 6); R(g, '#8c5a34', x, y, 1, 5); } });
  }, '#1f4a3c');
  const cristal = (A.cristal = (pal, w, h, borda) => obj(w + 4, h + 4, (g) => {
    sombra(g, (w >> 1) + 2, h + 1, w >> 1, 2);
    const pt = (cx, y0, y1, l) => { for (let y = y0; y <= y1; y++) { const k = Math.min(l, y - y0 + 0.5, (y1 - y) * 0.6 + l * 0.6) | 0; R(g, pal[3], cx - k, y, k, 1); R(g, pal[1], cx, y, k + 1, 1); R(g, pal[4], cx - k, y, 1, 1); if (y % 5 === 0) R(g, pal[2], cx, y, k, 1); } };
    pt(w * 0.25 + 1 | 0, h * 0.45 | 0, h, 3); pt(w * 0.8 + 1 | 0, h * 0.55 | 0, h, 2); pt((w >> 1) + 1, 2, h + 1, Math.max(3, w * 0.24 | 0));
  }, borda || '#1d3a62'));
  const CIANO = ['#1c6a9a', '#2e93bf', '#58c0dc', '#96e4ee', '#e6fdfc'];

  // ---------- lago e templo ----------
  const GLIFO = {
    lua: ['..###..', '.##....', '##.....', '##.....', '##.....', '.##....', '..###..'],
    peixe: ['.......', '..##..#', '.#####.', '######.', '.#####.', '..##..#', '.......'],
    folha: ['.....##', '...####', '..#####', '.#####.', '.####..', '.##....', '#......'],
    estrela: ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
    olho: ['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......'],
    onda: ['.......', '.##....', '#..#..#', '....##.', '.##....', '#..#..#', '....##.'],
  };
  A.glifo = (g, nome, x, y, cor) => GLIFO[nome].forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '#') R(g, cor, x + i, y + j); }));
  const pedraSino = (gl, aceso) => obj(24, 36, (g) => { // menir com um sino pendurado
    sombra(g, 12, 32, 10, 3);
    for (let y = 3; y < 33; y++) { const l = y < 7 ? 5 + (y - 3) : 9 + (y > 28 ? 1 : 0); for (let x = 12 - l; x < 12 + l; x++) { const n = ruido(x, y, 4, 9) > 0.6 ? 1 : 0; R(g, PED[x < 12 - l + 2 ? 3 : x > 12 + l - 4 ? 1 : 2 - n + (y < 7 ? 1 : 0)], x, y); } }
    R(g, PED[0], 6, 7, 12, 11); R(g, '#1f3a44', 7, 7, 10, 10);
    R(g, OURO[1], 11, 6, 2, 3); for (let y = 0; y < 6; y++) { const l = [2, 2, 3, 3, 3, 4][y]; R(g, OURO[2], 12 - l, 9 + y, l * 2, 1); R(g, OURO[4], 12 - l + 1, 9 + y, 1, 1); R(g, OURO[1], 12 + l - 2, 9 + y, 2, 1); } R(g, OURO[0], 11, 15, 2, 2);
    if (aceso) { g.fillStyle = 'rgba(120,240,240,0.35)'; g.fillRect(6, 19, 12, 11); }
    A.glifo(g, gl, 9, 21, aceso ? '#dffffb' : '#2f4f58');
    R(g, VERDE[2], 3, 29, 5, 2); R(g, VERDE[3], 3, 28, 3, 1); R(g, VERDE[2], 16, 31, 5, 1); R(g, VERDE[3], 4, 9, 2, 3);
  }, aceso ? '#1c6a8a' : '#22404a');

  const coluna = (quebrada, pal, neve) => obj(22, quebrada ? 28 : 54, (g, c) => {
    const h = c.height; sombra(g, 11, h - 3, 9, 2);
    bloco(g, 2, h - 8, 18, 5, pal); bloco(g, 4, h - 11, 14, 3, pal);
    for (let y = quebrada ? 5 : 9; y < h - 11; y++) for (let x = 5; x < 17; x++) { if (quebrada && y < 5 + Math.abs((x * 7) % 6)) continue; const k = (x - 5) % 4; R(g, pal[k === 3 ? 0 : x < 8 ? 4 - k : x < 13 ? 2 + (k === 0 ? 1 : 0) : 1], x, y); }
    if (!quebrada) { bloco(g, 4, 6, 14, 3, pal); bloco(g, 2, 2, 18, 4, pal); }
    if (neve) { R(g, NEVE[4], 2, 1, 18, 2); R(g, NEVE[2], 2, 3, 18, 1); } else { R(g, VERDE[2], 5, h - 20, 2, 9); R(g, VERDE[3], 5, h - 18, 1, 6); R(g, VERDE[1], 14, h - 13, 3, 3); }
  }, '#20363f');

  // fachada do templo, meio afundada
  const fachada = () => obj(144, 104, (g) => {
    for (let k = 0; k < 5; k++) bloco(g, 38 - k * 3, 84 + k * 4, 68 + k * 6, 4, PED); // escada
    bloco(g, 6, 34, 132, 50, PED);
    for (let y = 36; y < 82; y += 8) { R(g, PED[1], 7, y + 7, 130, 1); for (let x = (y >> 3) % 2 ? 14 : 6; x < 138; x += 16) R(g, PED[1], x, y, 1, 7); }
    for (let i = 0; i < 26; i++) { const y = 33 - i; bloco(g, 4 + i * 2.6 | 0, y, 136 - ((i * 2.6) | 0) * 2, 1, PED); }
    for (let i = 0; i < 20; i++) R(g, PED[1], 18 + i * 2.7 | 0, 30 - i, 108 - ((i * 2.7) | 0) * 2, 1);
    R(g, PED[3], 2, 33, 140, 3); R(g, PED[0], 2, 36, 140, 1);
    // olho no alto
    elipse(g, 72, 22, 13, 6, PED[0]); elipse(g, 72, 22, 11, 5, '#143440'); elipse(g, 72, 22, 5, 4, '#3cc4cc'); elipse(g, 72, 22, 2, 3, '#e8ffff');
    [14, 34, 98, 118].forEach((x) => { for (let y = 40; y < 84; y++) { R(g, PED[4], x, y, 2, 1); R(g, PED[3], x + 2, y, 4, 1); R(g, PED[2], x + 6, y, 3, 1); R(g, PED[1], x + 9, y, 3, 1); if (y % 1 === 0) R(g, PED[1], x + 4, y); } bloco(g, x - 2, 37, 16, 4, PED); bloco(g, x - 2, 80, 16, 4, PED); });
    // porta
    R(g, PED[0], 54, 44, 36, 40); for (let y = 46; y < 84; y++) R(g, y < 52 ? '#0e2430' : '#0a1a26', 57 + Math.max(0, 50 - y), y, 30 - Math.max(0, 50 - y) * 2, 1);
    R(g, '#1c5a6a', 60, 80, 24, 4); R(g, '#3a96a4', 64, 82, 16, 2);
    for (let i = 0; i < 260; i++) { const x = 6 + (i * 47) % 132, t = ruido(x, 1, 9, 3); if (t > 0.45) R(g, VERDE[1 + (i % 3)], x, 36 + (i * 13) % Math.max(1, ((t - 0.4) * 70) | 0), 1, 2); }
    [[20, 34], [60, 33], [110, 34], [92, 14]].forEach(([x, y]) => { bola(g, x, y, 9, 3, VERDE, 3); });
  }, '#1c343e');

  const ESP = { '/': [[3, 17], [17, 3]], '\\': [[3, 3], [17, 17]] };
  const espelho = (ori) => obj(26, 32, (g) => { // visto de cima: um vidro na diagonal, num pedestal
    sombra(g, 13, 28, 9, 2); bloco(g, 7, 22, 12, 6, PED); bloco(g, 9, 19, 8, 3, PED);
    const [[x0, y0], [x1, y1]] = ESP[ori];
    for (let k = -3; k <= 3; k++) linha(g, x0 + 3, y0 + 1 + k, x1 + 3, y1 + 1 + k, Math.abs(k) === 3 ? OURO[2] : k < 0 ? '#e8fdff' : k === 0 ? '#a8e6f0' : '#5cb0cc');
    circulo(g, x0 + 3, y0 + 1, 2, OURO[3]); circulo(g, x1 + 3, y1 + 1, 2, OURO[1]);
  }, '#2a3040');
  const cristalLuz = (aceso) => obj(24, 34, (g) => {
    sombra(g, 12, 30, 9, 2); bloco(g, 5, 23, 14, 7, PED); bloco(g, 7, 20, 10, 3, PED);
    const p = aceso ? ['#d49a34', '#f0c454', '#fdeaa0', '#fffbe0', '#ffffff'] : ['#29485a', '#3a6276', '#4f7f90', '#74a5ae', '#a8ccd0'];
    for (let y = 2; y < 21; y++) { const k = Math.min(y - 1, 5, 21 - y); R(g, p[3], 12 - k, y, k, 1); R(g, p[1], 12, y, k, 1); R(g, p[4], 12 - k, y); if (y > 5 && y < 16) R(g, p[2], 11, y, 2, 1); }
  }, aceso ? '#8a5a1c' : '#1c343e');
  const emissor = obj(24, 34, (g) => {
    sombra(g, 12, 30, 10, 2); bloco(g, 3, 22, 18, 8, PED); bloco(g, 5, 8, 14, 14, PED);
    circulo(g, 12, 15, 5, OURO[1]); circulo(g, 12, 15, 4, OURO[3]); circulo(g, 12, 15, 2, '#ffffff'); bloco(g, 7, 4, 10, 4, PED); R(g, VERDE[2], 4, 26, 4, 3);
  }, '#1c343e');
  const painel = (aceso) => obj(42, 44, (g) => { // comporta com volante
    sombra(g, 21, 40, 18, 2); bloco(g, 2, 8, 38, 32, PED); R(g, PED[0], 6, 12, 30, 24); R(g, aceso ? '#2a8ab0' : '#16303c', 7, 13, 28, 22);
    if (aceso) for (let y = 14; y < 34; y += 4) R(g, '#8fe4f0', 9 + (y % 8), y, 14, 1);
    circulo(g, 21, 24, 8, OURO[0]); circulo(g, 21, 24, 7, OURO[2]); circulo(g, 21, 24, 5, aceso ? '#2a8ab0' : '#16303c'); R(g, OURO[3], 20, 17, 2, 15); R(g, OURO[3], 14, 23, 15, 2); circulo(g, 21, 24, 2, OURO[4]);
    bloco(g, 0, 4, 42, 4, PED); R(g, VERDE[2], 3, 8, 7, 3); R(g, VERDE[3], 30, 8, 5, 6);
  }, '#1c343e');
  const porta = obj(36, 48, (g) => {
    bloco(g, 0, 0, 36, 48, PED); R(g, PED[0], 17, 2, 2, 46); for (let y = 8; y < 48; y += 10) R(g, PED[1], 2, y, 32, 1);
    circulo(g, 18, 22, 10, PED[0]); circulo(g, 18, 22, 9, '#1c5a6a'); circulo(g, 18, 22, 7, PED[1]); A.glifo(g, 'olho', 15, 19, '#8ff4f0'); R(g, VERDE[2], 1, 36, 5, 10); R(g, VERDE[3], 1, 38, 2, 7);
  }, '#1c343e');
  const selo = (aceso) => obj(16, 18, (g) => { bloco(g, 1, 1, 14, 16, PED); circulo(g, 8, 9, 5, aceso ? '#2a9ab0' : '#1c343e'); if (aceso) circulo(g, 8, 9, 3, '#dffffb'); }, '#1c343e');
  const braseiro = obj(18, 28, (g) => {
    sombra(g, 9, 25, 7, 2); R(g, PED[1], 7, 14, 4, 10); R(g, PED[3], 7, 14, 1, 10); bloco(g, 4, 22, 10, 3, PED); bloco(g, 2, 11, 14, 4, OURO);
    R(g, '#5cd0ea', 4, 11, 10, 1); // a chama é animada (js/vivo.js)
  }, '#1d3048');
  const mural = (qual) => obj(52, 38, (g) => {
    bloco(g, 0, 0, 52, 38, PED); R(g, PED[0], 3, 3, 46, 32); R(g, '#1a3c4c', 4, 4, 44, 30);
    if (qual === 0) { // a chuva de sinos e a gigante que dorme
      elipse(g, 26, 26, 18, 6, '#3c7c84'); elipse(g, 14, 23, 5, 4, '#4f979a'); R(g, '#9adcd0', 12, 23, 3, 1); elipse(g, 30, 22, 9, 4, '#4f979a'); for (let i = 0; i < 6; i++) { const x = 9 + i * 7, y = 7 + (i % 2) * 4; R(g, OURO[3], x, y, 3, 2); R(g, OURO[1], x, y + 2, 3, 1); }
    } else if (qual === 1) { // cinco mãos e cinco sinos
      circulo(g, 26, 19, 11, OURO[1]); circulo(g, 26, 19, 10, '#1a3c4c'); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57, x = Math.round(26 + Math.cos(a) * 11), y = Math.round(19 + Math.sin(a) * 11); circulo(g, x, y, 3, ['#d8503c', '#e8a03c', '#f4e4a0', '#4cbcc0', '#a8c4f4'][i]); } A.glifo(g, 'olho', 23, 16, '#dffffb');
    } else if (qual === 2) { // o navio da caveira vermelha
      R(g, '#2a6a90', 4, 27, 44, 7); for (let x = 5; x < 46; x += 6) R(g, '#7ac8dc', x, 28, 3, 1); for (let y = 0; y < 6; y++) R(g, MAD[1], 13 + y, 22 + y, 27 - y * 2, 1); R(g, MAD[3], 13, 22, 27, 1); R(g, MAD[2], 26, 6, 1, 16); R(g, '#d8d4c4', 18, 7, 17, 12); circulo(g, 26, 12, 3, '#c83a3a'); R(g, '#c83a3a', 25, 15, 3, 2); R(g, '#d8d4c4', 25, 12); R(g, '#d8d4c4', 27, 12);
    } else { // o homem que deu o coração ao mar
      R(g, '#2a6a90', 4, 24, 44, 10); R(g, '#7ac8dc', 6, 24, 40, 1); R(g, '#c8a080', 24, 9, 5, 5); R(g, '#2a2020', 22, 7, 9, 2); R(g, '#5a5050', 23, 14, 7, 9); R(g, '#c8a080', 30, 16, 6, 2); circulo(g, 38, 14, 3, '#d83c4c'); R(g, '#ffb0b0', 37, 12); linha(g, 38, 18, 38, 24, '#f08a94');
    }
    R(g, VERDE[2], 1, 30, 4, 7); R(g, VERDE[3], 45, 1, 6, 3);
  }, '#1c343e');
  const sinoGrande = obj(60, 74, (g) => {
    sombra(g, 30, 70, 26, 3); [3, 51].forEach((x) => { bloco(g, x, 8, 6, 60, PED); bloco(g, x - 2, 66, 10, 5, PED); }); bloco(g, 0, 3, 60, 7, PED); R(g, OURO[0], 28, 10, 4, 6);
    for (let y = 0; y < 36; y++) { const l = Math.round(y < 6 ? 6 + y * 1.1 : y < 28 ? 12 + (y - 6) * 0.22 : 17 + (y - 28) * 0.55); for (let x = -l; x <= l; x++) { const u = x / l; R(g, OURO[u < -0.7 ? 2 : u < -0.35 ? 4 : u < 0.1 ? 3 : u < 0.6 ? 2 : 1], 30 + x, 16 + y); } }
    R(g, OURO[0], 14, 45, 33, 1); R(g, OURO[1], 18, 24, 25, 1); A.glifo(g, 'olho', 27, 31, OURO[0]); circulo(g, 30, 54, 3, OURO[1]);
  }, '#4a2c18');
  const adormecida = obj(96, 58, (g) => { // estátua da Vanae dormindo
    sombra(g, 48, 54, 44, 3); bloco(g, 2, 40, 92, 14, PED); R(g, PED[0], 4, 50, 88, 1);
    bola(g, 60, 30, 28, 13, PED, 8); bola(g, 38, 31, 17, 12, PED, 8); bola(g, 22, 27, 12, 11, PED, 9); bola(g, 80, 33, 12, 8, PED, 8);
    for (let i = 0; i < 9; i++) linha(g, 14 + i * 2, 18 + (i % 3), 6 + i * 2, 40, i % 2 ? PED[1] : PED[3]); R(g, PED[0], 20, 28, 4, 1); R(g, PED[0], 27, 28, 3, 1); R(g, PED[1], 24, 32, 3, 1); bola(g, 34, 36, 8, 4, PED);
    [[52, 19], [70, 23], [12, 38]].forEach(([x, y]) => bola(g, x, y, 7, 3, VERDE, 3));
  }, '#1c343e');
  const vasoT = obj(14, 18, (g) => { bola(g, 7, 10, 5, 6, ['#6a3a34', '#8e5244', '#b46c50', '#d08c64', '#ecb488']); R(g, '#d08c64', 4, 2, 6, 2); R(g, '#6a3a34', 5, 4, 4, 1); R(g, '#3a8a94', 3, 9, 9, 1); });

  const lanterna = (aceso) => obj(14, 32, (g) => {
    sombra(g, 7, 29, 5, 1); R(g, MAD[1], 6, 12, 2, 17); R(g, MAD[3], 6, 12, 1, 17); bloco(g, 2, 3, 10, 9, MAD); R(g, aceso ? '#ffc858' : '#26343c', 4, 5, 6, 5); if (aceso) { R(g, '#fff2b8', 6, 6, 2, 3); } R(g, MAD[4], 2, 2, 10, 1); R(g, MAD[2], 5, 0, 4, 2);
  });
  const barcoB = obj(58, 30, (g) => {
    g.fillStyle = 'rgba(16,40,80,0.35)'; g.fillRect(4, 24, 50, 4);
    for (let y = 0; y < 14; y++) { const l = Math.round(27 - y * y * 0.07); R(g, y < 2 ? MAD[4] : y % 4 === 0 ? MAD[1] : MAD[2], 29 - l, 10 + y, l * 2, 1); }
    elipse(g, 29, 11, 23, 3, MAD[0]); R(g, MAD[3], 16, 9, 4, 5); R(g, MAD[3], 36, 9, 4, 5); linha(g, 10, 4, 34, 14, MAD[4]); R(g, MAD[3], 6, 2, 5, 3); R(g, '#c8503c', 4, 14, 50, 1);
  }, '#2a1a24');
  const casebre = obj(76, 74, (g) => { // a casa do pescador
    sombra(g, 38, 70, 34, 3); bloco(g, 8, 34, 60, 36, MAD); for (let y = 38; y < 70; y += 5) R(g, MAD[1], 9, y, 58, 1); for (let x = 14; x < 66; x += 11) R(g, MAD[1], x, 35, 1, 34);
    for (let i = 0; i < 26; i++) { const x = 2 + Math.max(0, i < 20 ? (20 - i) * 0.9 : 0) | 0; for (let a = x; a < 76 - x; a++) { const t = ((a + ((i >> 2) % 2) * 3) % 6); R(g, i % 4 === 3 ? '#2f5f74' : t === 0 ? '#2f5f74' : t < 3 ? '#5aa0ac' : '#467f92', a, 10 + i); } }
    R(g, '#8cc8cc', 22, 10, 34, 1); bloco(g, 52, 2, 8, 14, PEN);
    R(g, MAD[0], 30, 44, 16, 26); bloco(g, 32, 46, 12, 24, ['#3a2420', '#54342a', '#6e4634', '#8a5c42', '#a87a58']); R(g, OURO[3], 41, 58, 2, 2);
    [[13, 46], [52, 46]].forEach(([x, y]) => { R(g, MAD[4], x, y, 12, 11); R(g, '#ffd878', x + 1, y + 1, 10, 9); R(g, '#fff2c0', x + 2, y + 2, 3, 3); R(g, MAD[1], x + 6, y, 1, 11); R(g, MAD[1], x, y + 5, 12, 1); });
    linha(g, 8, 40, 26, 42, '#d8ccb0'); [[11, 41], [16, 42], [21, 42]].forEach(([x, y]) => { R(g, '#a8c4d0', x, y, 2, 5); R(g, '#6a8c9c', x, y + 5, 2, 1); });
  }, '#2a1a24');
  const barracaL = (p, borda) => obj(54, 44, (g) => { // barraca de lona, aberta na frente
    sombra(g, 27, 40, 25, 2);
    for (let y = 4; y < 40; y++) { const l = Math.round(3 + (y - 4) * 0.62 + Math.max(0, y - 30) * 0.25); for (let x = -l; x <= l; x++) { const u = x / l; R(g, p[u < -0.8 ? 4 : u < -0.35 ? 3 : u < 0.45 ? 2 : u < 0.8 ? 1 : 0], 27 + x, y); } if (y % 9 === 0) R(g, p[1], 27 - l + 2, y, l * 2 - 4, 1); }
    for (let y = 14; y < 40; y++) { const l = Math.round((y - 14) * 0.38); R(g, '#2a1a28', 27 - l, y, l * 2 + 1, 1); if (l > 2) { R(g, p[4], 27 - l - 1, y, 2, 1); R(g, p[0], 27 + l, y, 2, 1); } } R(g, '#5a3a34', 22, 36, 11, 3); R(g, '#c8505a', 23, 35, 9, 2);
    R(g, MAD[3], 26, 1, 2, 6); linha(g, 5, 38, 1, 41, MAD[4]); linha(g, 49, 38, 52, 41, MAD[4]);
  }, borda);
  const paginaChao = obj(12, 10, (g) => { R(g, '#f2e4c0', 1, 2, 9, 6); R(g, '#d8c090', 2, 8, 8, 1); [3, 5].forEach((y) => R(g, '#8a6a4a', 3, y, 5, 1)); }, '#5a4028');

  // ---------- Porto Cinza ----------
  const CORES_N = [['#5a2a44', '#7e3a54', '#a24e62', '#c06c74', '#e09a94'], ['#26406e', '#345a8e', '#4a78aa', '#6a9ac4', '#9cc4dc'], ['#2f5a56', '#40766c', '#589484', '#7cb09a', '#acd0b4'], ['#5a4030', '#7a5a3e', '#9a7850', '#b8966a', '#d8bc90']];
  const casaNeve = (k) => { const T = CORES_N[k]; return obj(84, 100, (g) => {
    sombra(g, 42, 96, 38, 3); bloco(g, 8, 54, 68, 42, PEN); for (let y = 56; y < 94; y += 6) { R(g, PEN[1], 9, y + 5, 66, 1); for (let x = (y / 6 | 0) % 2 ? 14 : 20; x < 76; x += 12) R(g, PEN[1], x, y, 1, 5); }
    R(g, MAD[1], 8, 54, 68, 4); R(g, MAD[3], 8, 54, 68, 1); [8, 40, 72].forEach((x) => { R(g, MAD[1], x, 56, 4, 14); R(g, MAD[3], x, 56, 1, 14); });
    for (let i = 0; i < 48; i++) { const l = Math.round(6 + i * 0.72); R(g, T[i % 6 === 5 ? 0 : 2], 42 - l, 10 + i, l * 2, 1); for (let a = -l; a < l; a++) { if ((a + 60 + ((i / 6 | 0) % 2) * 4) % 8 === 0) R(g, T[1], 42 + a, 10 + i); else if (i % 6 === 0) R(g, T[3], 42 + a, 10 + i); } }
    for (let i = 0; i < 48; i++) { const l = Math.round(6 + i * 0.72); if (i < 20 + (k * 3) % 7) { const s = i < 8 ? l : Math.max(3, l - ((ruido(i, k * 9, 4, 5) * 7) | 0) - (i - 8)); R(g, NEVE[4], 42 - l, 10 + i, s, 1); R(g, NEVE[2], 42 + l - s, 10 + i, s, 1); } else { R(g, NEVE[4], 42 - l, 10 + i, 3, 1); R(g, NEVE[2], 42 + l - 3, 10 + i, 3, 1); } }
    for (let x = 2; x < 82; x++) R(g, NEVE[x % 5 ? 3 : 1], x, 57, 1, 2 + ((ruido(x, k, 5, 2) * 5) | 0));
    bloco(g, 58, 4, 9, 22, PEN); R(g, NEVE[4], 57, 2, 11, 3);
    elipse(g, 42, 42, 6, 7, MAD[0]); elipse(g, 42, 42, 5, 6, '#ffd070'); R(g, MAD[1], 42, 36, 1, 13); R(g, MAD[1], 37, 42, 11, 1);
    R(g, MAD[0], 33, 68, 18, 28); elipse(g, 42, 70, 8, 6, MAD[0]); bloco(g, 35, 70, 14, 26, T); R(g, T[0], 41, 70, 1, 26); R(g, OURO[3], 46, 82, 2, 2);
    [[14, 70], [56, 70]].forEach(([x, y]) => { R(g, MAD[1], x - 1, y - 1, 16, 15); R(g, '#ffca68', x, y, 14, 13); R(g, '#fff0b8', x + 1, y + 1, 5, 4); R(g, MAD[1], x + 7, y, 1, 13); R(g, MAD[1], x, y + 6, 14, 1); R(g, NEVE[4], x - 2, y + 13, 18, 2); });
  }, '#262640'); };
  const muralha = obj(176, 96, (g) => { // portão da cidade
    const torre = (x) => { bloco(g, x, 16, 40, 78, PEN); for (let y = 20; y < 92; y += 8) { R(g, PEN[1], x + 1, y + 7, 38, 1); for (let a = (y >> 3) % 2 ? 6 : 12; a < 38; a += 12) R(g, PEN[1], x + a, y, 1, 7); } for (let a = 0; a < 40; a += 10) { bloco(g, x + a, 8, 7, 9, PEN); R(g, NEVE[4], x + a, 6, 7, 3); } R(g, '#20243c', x + 17, 34, 6, 14); R(g, '#ffd070', x + 18, 36, 4, 11); R(g, '#7a2440', x + 12, 54, 16, 26); R(g, '#a23a54', x + 13, 54, 12, 24); A.glifo(g, 'estrela', x + 16, 60, OURO[3]); R(g, OURO[2], x + 11, 53, 18, 2); };
    bloco(g, 38, 26, 100, 68, PEN); for (let y = 30; y < 92; y += 8) R(g, PEN[1], 39, y + 7, 98, 1); for (let a = 42; a < 136; a += 12) { bloco(g, a, 18, 8, 9, PEN); R(g, NEVE[4], a, 16, 8, 3); }
    torre(0); torre(136); elipse(g, 88, 58, 24, 16, PEN[0]); R(g, PEN[0], 64, 58, 49, 36); elipse(g, 88, 58, 21, 13, '#2a3250'); R(g, '#2a3250', 67, 58, 43, 36); R(g, NEVE[2], 67, 88, 43, 6);
    textoPixel(g, 'PORTO CINZA', 88, 32, OURO[4]);
  }, '#262640');
  const observatorio = obj(112, 142, (g) => {
    sombra(g, 56, 137, 50, 4); bloco(g, 14, 66, 84, 72, PEN); for (let y = 70; y < 136; y += 8) { R(g, PEN[1], 15, y + 7, 82, 1); for (let a = (y >> 3) % 2 ? 20 : 28; a < 96; a += 16) R(g, PEN[1], a, y, 1, 7); }
    const V = ['#26406e', '#345a8e', '#4a78aa', '#6a9ac4', '#9cc4dc']; bola(g, 56, 58, 46, 44, V, 0, (x, y) => y > 62); for (let k = -30; k <= 30; k += 15) for (let y = 16; y < 62; y++) { const x = Math.round(56 + k * Math.sqrt(1 - ((y - 58) / 46) ** 2)); R(g, V[1], x, y); }
    for (let x = 14; x < 90; x++) { const y = Math.round(58 - 44 * Math.sqrt(Math.max(0, 1 - ((x - 56) / 46) ** 2))); if (x > 22) R(g, NEVE[x < 60 ? 4 : 2], x, y, 1, 4 + ((ruido(x, 2, 6, 6) * 9) | 0)); }
    R(g, '#141c38', 60, 14, 12, 46); R(g, OURO[2], 58, 14, 2, 46); R(g, OURO[1], 72, 16, 2, 44); // fenda e luneta
    for (let k = 0; k < 40; k++) { const x = 62 + k * 0.85 | 0, y = 42 - k * 0.95 | 0; if (y > 2) { R(g, OURO[1], x, y, 9, 4); R(g, OURO[4], x, y, 2, 3); R(g, OURO[3], x + 2, y, 3, 3); } } R(g, OURO[3], 92, 2, 12, 3);
    bloco(g, 10, 62, 92, 6, OURO); R(g, NEVE[4], 10, 60, 92, 2); R(g, MAD[0], 44, 100, 24, 38); elipse(g, 56, 102, 11, 9, MAD[0]); bloco(g, 47, 102, 18, 36, V); A.glifo(g, 'estrela', 53, 108, OURO[4]); R(g, V[0], 55, 118, 1, 20);
    [[24, 84], [76, 84]].forEach(([x, y]) => { elipse(g, x + 6, y + 6, 8, 9, MAD[0]); elipse(g, x + 6, y + 6, 6, 7, '#ffca68'); R(g, MAD[0], x + 6, y - 2, 1, 16); R(g, MAD[0], x, y + 6, 13, 1); R(g, '#fff0b8', x + 2, y + 2, 3, 3); });
  }, '#20243e');
  const banca = (cor, itens) => obj(54, 50, (g) => {
    sombra(g, 27, 46, 24, 2); [4, 48].forEach((x) => R(g, MAD[1], x, 14, 3, 32)); bloco(g, 2, 30, 50, 15, MAD); for (let x = 10; x < 50; x += 9) R(g, MAD[1], x, 31, 1, 13);
    A.solto(g, itens); for (let x = 1; x < 53; x++) { const l = ((x + 3) / 6 | 0) % 2; const d = [0, 1, 2, 2, 1, 0][(x + 3) % 6]; R(g, l ? '#f4eee0' : cor, x, 4, 1, 12 + d); R(g, l ? '#cfc6ba' : VA.tom(cor, 0.72), x, 13, 1, 3 + d); } R(g, NEVE[4], 2, 2, 50, 3); for (let x = 1; x < 53; x++) if (ruido(x, 7, 4, 1) > 0.5) R(g, NEVE[2], x, 5, 1, 2);
  }, '#2a2238');
  const posteN = obj(16, 42, (g) => { sombra(g, 8, 39, 5, 1); R(g, '#38405e', 7, 14, 2, 25); R(g, '#6a7698', 7, 14, 1, 25); bloco(g, 5, 36, 6, 3, PEN); R(g, '#38405e', 3, 5, 10, 10); R(g, '#ffd070', 5, 7, 6, 7); R(g, '#fff4c8', 6, 8, 2, 4); R(g, NEVE[4], 3, 3, 10, 2); R(g, NEVE[4], 6, 1, 4, 2); }, '#20243e');
  const fonteN = obj(56, 46, (g) => { sombra(g, 28, 42, 25, 3); elipse(g, 28, 32, 26, 11, PEN[1]); elipse(g, 28, 30, 26, 11, PEN[3]); elipse(g, 28, 30, 22, 8, '#5a92ba'); elipse(g, 28, 30, 21, 7, '#b2dcf0'); linha(g, 14, 28, 26, 33, '#ffffff'); linha(g, 34, 26, 44, 31, '#ffffff'); bloco(g, 25, 10, 6, 20, PEN); elipse(g, 28, 12, 10, 4, PEN[3]); elipse(g, 28, 10, 9, 3, NEVE[4]); [20, 24, 32, 36].forEach((x, i) => R(g, '#ccecf8', x, 14, 2, 6 + (i % 2) * 5)); R(g, NEVE[4], 3, 25, 6, 3); R(g, NEVE[4], 45, 24, 7, 3); }, '#262640');
  const estatuaI = obj(34, 66, (g) => { sombra(g, 17, 62, 14, 2); bloco(g, 3, 46, 28, 16, PEN); R(g, OURO[2], 10, 51, 14, 6); R(g, OURO[0], 12, 53, 10, 1); bola(g, 17, 32, 9, 15, PEN, 7); bola(g, 17, 14, 5, 6, PEN); R(g, OURO[3], 12, 7, 11, 2); [12, 17, 22].forEach((x) => R(g, OURO[3], x, 4, 1, 3)); R(g, PEN[3], 27, 14, 2, 32); R(g, OURO[3], 25, 12, 6, 3); R(g, NEVE[4], 9, 20, 6, 3); R(g, NEVE[4], 20, 21, 5, 2); }, '#262640');
  const edito = obj(24, 34, (g) => { sombra(g, 12, 31, 9, 1); R(g, MAD[1], 4, 6, 3, 25); R(g, MAD[1], 17, 6, 3, 25); bloco(g, 1, 6, 22, 18, MAD); R(g, '#f2e4c0', 4, 8, 16, 13); [10, 12, 14, 16].forEach((y, i) => R(g, '#8a6a4a', 6, y, i === 3 ? 7 : 12, 1)); circulo(g, 16, 18, 2, '#b83a44'); R(g, NEVE[4], 1, 4, 22, 2); });
  const boneco = (fase) => obj(28, 40, (g) => { sombra(g, 14, 36, 10, 2); bola(g, 14, 29, 10, 8, NEVE); bola(g, 14, 18, 7, 6, NEVE); bola(g, 14, 9, 5, 5, NEVE); if (fase > 0) { R(g, '#1a2036', 12, 8); R(g, '#1a2036', 16, 8); R(g, '#f08a3c', 14, 10, 4, 1); } if (fase > 1) { R(g, '#c8445a', 9, 13, 11, 2); R(g, '#c8445a', 17, 15, 2, 5); linha(g, 6, 19, 1, 14, MAD[1]); linha(g, 22, 19, 26, 13, MAD[1]); } if (fase > 2) { R(g, '#26304e', 8, 5, 13, 1); R(g, '#26304e', 10, 1, 9, 4); R(g, '#c8a050', 10, 4, 9, 1); } }, '#5a74a4');
  // navio de casco escuro; tipo 'rubra' leva a caveira vermelha na vela
  const navio = (tipo) => obj(172, 150, (g) => {
    const cor = tipo === 'rubra' ? ['#241a26', '#382632', '#4e343c', '#6c4a4a', '#94685c'] : MAD;
    const vela = tipo === 'rubra' ? ['#2a2434', '#3c3448', '#50465c', '#6a5e74', '#8c8094'] : ['#a8987c', '#c8b898', '#e0d4b8', '#f0e8d4', '#fffaf0'];
    g.fillStyle = 'rgba(14,30,66,0.4)'; g.fillRect(16, 138, 142, 8);
    [48, 100].forEach((x, i) => { R(g, MAD[1], x, 8 + i * 6, 4, 100); R(g, MAD[3], x, 8 + i * 6, 1, 100); R(g, MAD[2], x - 22, 16 + i * 6, 48, 3); R(g, MAD[1], x - 24, 60, 52, 3); });
    [[50, 19, 24], [102, 25, 24]].forEach(([cx, y0, l], i) => { for (let y = 0; y < 42 - i * 6; y++) { const o = Math.round(Math.sin((y / 42) * 3.14) * 4); for (let x = -l; x < l; x++) { const q = (x + l) % 12 === 0 ? 1 : x < -l * 0.4 ? 3 : x > l * 0.5 ? 1 : 2; R(g, vela[y < 2 ? 1 : q], cx + x + o, y0 + y); } } });
    if (tipo === 'rubra') { const x = 54, y = 34; circulo(g, x, y, 8, '#d03a44'); R(g, '#d03a44', x - 5, y + 7, 11, 6); circulo(g, x - 3, y, 2, vela[0]); circulo(g, x + 4, y, 2, vela[0]); R(g, vela[0], x, y + 5, 2, 2); [-3, 0, 3].forEach((k) => R(g, vela[0], x + k, y + 9, 1, 4)); linha(g, x - 13, y + 8, x + 13, y + 18, '#a02a38'); linha(g, x + 13, y + 8, x - 13, y + 18, '#a02a38'); }
    linha(g, 50, 10, 10, 100, '#8a7a68'); linha(g, 102, 16, 150, 92, '#8a7a68'); linha(g, 52, 12, 100, 18, '#8a7a68');
    for (let y = 0; y < 42; y++) { const e = Math.round(8 + y * 0.42 + (y > 28 ? (y - 28) ** 1.35 * 0.55 : 0)), d = Math.round(162 - y * 0.55 - (y > 28 ? (y - 28) ** 1.35 * 0.5 : 0)); const q = y < 3 ? 4 : y % 7 === 0 ? 0 : y > 30 ? 1 : 2; R(g, cor[q], e, 100 + y, d - e, 1); R(g, cor[Math.min(4, q + 1)], e, 100 + y, 6, 1); }
    bloco(g, 122, 82, 42, 20, cor); R(g, tipo === 'rubra' ? '#d03a44' : OURO[2], 10, 106, 148, 2); for (let x = 128; x < 158; x += 10) { R(g, OURO[1], x, 87, 7, 8); R(g, '#ffd070', x + 1, 88, 5, 6); }
    for (let x = 34; x < 120; x += 17) { R(g, cor[0], x, 113, 9, 7); R(g, '#14101c', x + 1, 114, 7, 5); R(g, PEN[1], x + 2, 115, 5, 3); }
    linha(g, 12, 100, -2, 84, MAD[3]); linha(g, 13, 101, 0, 86, MAD[1]);
  }, '#191426');

  // ---------- Cais Velho ----------
  const farolM = (aceso) => obj(30, 58, (g) => { sombra(g, 15, 54, 12, 2); for (let y = 20; y < 54; y++) { const l = 6 + ((y - 20) / 9 | 0); for (let x = -l; x <= l; x++) R(g, (y / 8 | 0) % 2 ? (x < 0 ? '#c84a4c' : '#92323e') : (x < 0 ? '#ece4d4' : '#b8b0ac'), 15 + x, y); } bloco(g, 6, 18, 19, 3, PEN); R(g, '#2a2c44', 9, 7, 13, 11); R(g, aceso ? '#ffd870' : '#1c2c3c', 10, 8, 11, 9); if (aceso) elipse(g, 15, 12, 3, 4, '#ffffff'); R(g, '#2a2c44', 15, 7, 1, 11); for (let y = 0; y < 6; y++) R(g, y < 5 ? '#c84a4c' : '#92323e', 15 - y - 1, 1 + y, y * 2 + 3, 1); }, '#201a34');
  const armazem = obj(104, 84, (g) => { sombra(g, 52, 80, 48, 3); bloco(g, 6, 34, 92, 46, MAD); for (let x = 12; x < 98; x += 8) R(g, MAD[1], x, 35, 1, 44); for (let i = 0; i < 28; i++) { const l = 32 + i * 0.75 | 0; for (let a = -l; a < l; a++) R(g, i % 5 === 4 ? '#2c2f4c' : (a + 60 + ((i / 5 | 0) % 2) * 4) % 8 === 0 ? '#363a5a' : '#4a5074', 52 + a, 8 + i); R(g, '#6a7298', 52 - l, 8 + i, 2, 1); } bloco(g, 34, 48, 36, 32, ['#38241f', '#50342a', '#6a4636', '#845a44', '#a07658']); R(g, MAD[0], 51, 48, 2, 32); linha(g, 36, 50, 49, 77, MAD[3]); linha(g, 66, 50, 54, 77, MAD[3]); circulo(g, 52, 24, 6, MAD[0]); circulo(g, 52, 24, 5, '#ffca68'); R(g, MAD[0], 52, 18, 1, 13); });
  const pilhaCaixas = obj(40, 38, (g) => { sombra(g, 20, 34, 18, 2); [[1, 18], [20, 18], [10, 2]].forEach(([x, y]) => { bloco(g, x, y, 18, 16, MAD); R(g, MAD[1], x + 3, y + 3, 12, 10); linha(g, x + 3, y + 3, x + 14, y + 12, MAD[3]); }); });
  const rede = obj(34, 26, (g) => { [2, 30].forEach((x) => { R(g, MAD[1], x, 2, 2, 23); R(g, MAD[3], x, 2, 1, 23); }); R(g, MAD[2], 1, 3, 32, 2); for (let y = 5; y < 20; y++) for (let x = 4; x < 30; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) R(g, '#b8b090', x, y + Math.round(Math.sin(x / 8) * 2)); circulo(g, 9, 21, 2, '#d85a44'); circulo(g, 24, 22, 2, '#d85a44'); });

  // ---------- inimigos: tiras de 4 quadros (parado, passo, preparando, golpe) ----------
  const tira = (n, w, h, fn, borda) => { const { c, g } = tela(w * n, h); for (let f = 0; f < n; f++) { const o = obj(w, h, (q) => fn(q, f), borda); g.drawImage(o, w * f, 0); } return c; };
  const vigia = tira(4, 30, 38, (g, f) => {
    sombra(g, 15, 34, 9, 2); const p = f === 1 ? 1 : 0; bloco(g, 9, 27, 5, 7 - p, PED); bloco(g, 16, 27, 5, 6 + p, PED);
    bola(g, 15, 22, 8, 8, PED, 5); bola(g, 15, 11, 7, 7, PED, 5); R(g, '#16303c', 10, 10, 10, 4); R(g, f >= 2 ? '#ff7a5c' : '#5cf0ec', 11, 11, 3, 2); R(g, f >= 2 ? '#ff7a5c' : '#5cf0ec', 17, 11, 3, 2); R(g, PED[4], 11, 5, 4, 1); R(g, VERDE[2], 17, 4, 5, 2); R(g, VERDE[3], 6, 16, 4, 3);
    if (f === 3) { R(g, MAD[2], 1, 24, 24, 2); R(g, CIANO[3], 0, 22, 4, 6); bloco(g, 4, 20, 5, 6, PED); bloco(g, 20, 20, 5, 6, PED); } else { const y = f === 2 ? -4 : 0; R(g, MAD[2], 25, 5 + y, 2, 28); R(g, CIANO[3], 24, 1 + Math.max(0, y + 4), 4, 6); R(g, CIANO[4], 25, 2 + Math.max(0, y + 4), 1, 4); bloco(g, 22, 17 + y, 5, 7, PED); bloco(g, 3, 18, 5, 8, PED); }
  }, '#1c343e');
  const guardiao = tira(4, 84, 88, (g, f) => {
    sombra(g, 42, 82, 30, 4); const b = f === 3 ? 12 : f === 1 ? 1 : 0, olho = f >= 2 ? '#ff9a4c' : '#5cf0ec';
    bola(g, 29, 74, 10, 10 - (b > 6 ? 3 : 0), PED, 6); bola(g, 55, 74, 10, 10 - (b > 6 ? 3 : 0), PED, 6);
    bola(g, 42, 48 + b, 25, 22, PED, 9); bola(g, 42, 44 + b, 17, 14, PED, 7); circulo(g, 42, 48 + b, 7, '#16303c'); circulo(g, 42, 48 + b, 5, olho); circulo(g, 42, 48 + b, 2, '#ffffff'); [[30, 40], [54, 41], [33, 58], [52, 58]].forEach(([x, y]) => { R(g, olho, x, y + b, 3, 1); R(g, olho, x + 1, y + b, 1, 4); });
    bola(g, 42, 20 + b, 13, 12, PED, 6); R(g, PED[4], 34, 10 + b, 9, 2); R(g, '#16303c', 32, 19 + b, 20, 6); R(g, olho, 34, 20 + b, 5, 3); R(g, olho, 45, 20 + b, 5, 3); R(g, '#ffffff', 35, 20 + b, 2, 1); R(g, '#ffffff', 46, 20 + b, 2, 1); R(g, PED[0], 38, 28 + b, 8, 1);
    [[13, 1], [71, -1]].forEach(([x]) => { bola(g, x, 36 + b, 11, 11, PED, 6); if (f === 2) { bola(g, x, 18, 8, 12, PED, 6); bola(g, x, 8, 10, 8, PED, 5); } else { bola(g, x, 52 + b, 8, 13, PED, 6); bola(g, x, 68 + (b >> 1), 10, 9, PED, 5); } });
    [[20, 28], [58, 30], [40, 9], [30, 64]].forEach(([x, y]) => bola(g, x, y + b, 8, 4, VERDE, 3)); R(g, '#f08aa4', 38, 7 + b, 2, 2); R(g, '#f6d85c', 60, 28 + b, 2, 2);
  }, '#1a303a');
  const COU = ['#1e1a2c', '#322a40', '#4a3c52', '#665468', '#8a7484'];
  const carrasco = tira(4, 60, 58, (g, f) => {
    sombra(g, 28, 53, 15, 3); const p = f === 1 ? 2 : 0; bloco(g, 19, 40, 8, 13 - p, COU); bloco(g, 31, 40, 8, 11 + p, COU); R(g, '#17131f', 18, 51 - p, 10, 3); R(g, '#17131f', 30, 49 + p, 10, 3);
    bola(g, 29, 31, 14, 14, ['#5a2a34', '#7c3a40', '#a45450', '#c07464', '#dc9c84'], 9); R(g, COU[1], 17, 22, 5, 20); R(g, COU[1], 36, 22, 5, 20); bloco(g, 17, 38, 24, 5, COU); R(g, OURO[3], 27, 38, 5, 5); circulo(g, 29, 29, 3, '#d03a44');
    bola(g, 29, 14, 10, 11, COU, 8); R(g, COU[0], 21, 13, 16, 6); R(g, f >= 2 ? '#ff5a4c' : '#f4d070', 23, 15, 4, 2); R(g, f >= 2 ? '#ff5a4c' : '#f4d070', 31, 15, 4, 2);
    const mach = (x, y, d) => { linha(g, x, y, x + d * 4, y + 34, MAD[2]); linha(g, x + 1, y, x + 1 + d * 4, y + 34, MAD[1]); for (let k = 0; k < 13; k++) { const l = 10 - Math.round(Math.abs(k - 6) ** 1.6 * 0.28); R(g, PEN[2], x + 2, y - 2 + k, l, 1); R(g, PEN[4], x + 1 + l, y - 2 + k, 2, 1); R(g, PEN[1], x - 5, y + 2 + (k >> 1), 5, 1); } };
    if (f === 3) { bola(g, 14, 40, 6, 6, COU); for (let k = 0; k < 24; k++) R(g, MAD[k % 5 ? 2 : 1], 14 - (k >> 1) + 2, 34 + (k >> 1), 3, 2); for (let k = 0; k < 14; k++) { const l = 10 - Math.round(Math.abs(k - 7) ** 1.6 * 0.24); R(g, PEN[2], 1 + k, 48 - 6 + (k >> 2), 1, l); R(g, PEN[4], 1 + k, 48 - 6 + l + (k >> 2), 1, 2); } bola(g, 42, 30, 5, 8, COU); }
    else if (f === 2) { mach(42, 3, -1); bola(g, 40, 18, 6, 7, COU); bola(g, 16, 20, 6, 7, COU); }
    else { mach(46, 10, 0); bola(g, 44, 31, 6, 8, COU); bola(g, 13, 32, 6, 9, COU); }
  }, '#1c1424');
  const espectro = tira(2, 26, 32, (g, f) => { // afogado de névoa
    for (let y = 3; y < 29; y++) { const l = y < 12 ? Math.sqrt(64 - (y - 11) ** 2 * 0.9) : 8 - (y > 22 ? Math.abs(Math.sin(y + f * 2)) * 4 : 0); g.fillStyle = `rgba(${150 - y * 2},${206 - y * 2},232,${0.92 - y * 0.018})`; const o = Math.round(Math.sin(y / 4 + f * 1.6) * 1.5); g.fillRect(Math.round(13 - l + o), y, Math.round(l * 2), 1); }
    R(g, '#1c3058', 8, 10, 4, 4); R(g, '#1c3058', 15, 10, 4, 4); R(g, '#e8ffff', 9, 11, 2, 2); R(g, '#e8ffff', 16, 11, 2, 2); elipse(g, 13, 19, 2, 2, '#1c3058');
  }, '#3a5a8a');

  const isadoraGrande = () => { const { c, g } = tela(64, 80); // a moça do espelho
    elipse(g, 32, 40, 30, 38, OURO[0]); elipse(g, 32, 40, 29, 37, OURO[2]); elipse(g, 32, 40, 27, 35, OURO[4]); elipse(g, 32, 40, 26, 34, '#123a58'); const dentro = (x, y) => ((x - 32) / 26) ** 2 + ((y - 40) / 34) ** 2 > 1;
    for (let y = 8; y < 74; y += 5) R(g, '#1c5474', 14 + (y % 9), y, 18, 1);
    bola(g, 32, 76, 22, 20, ['#1c4a6a', '#2a6a8a', '#3c8aa4', '#66b0c0', '#a4dcdc'], 0, dentro); elipse(g, 32, 34, 15, 18, '#3a2438'); R(g, '#3a2438', 17, 34, 30, 24); R(g, '#e8bfae', 28, 48, 8, 10); bola(g, 32, 36, 10, 12, ['#b07a80', '#d09a94', '#ecc0b0', '#f8d8c8', '#fff0e4']); for (let k = 0; k < 13; k++) R(g, '#4e3048', 21 + k, 26 - (k >> 2) + 1, 1, 6 - (k >> 1) + 3); R(g, '#4e3048', 34, 23, 8, 6);
    [27, 36].forEach((x) => { R(g, '#3a2438', x - 1, 34, 4, 1); R(g, '#ffffff', x - 1, 35, 4, 3); R(g, '#2a9ab0', x, 35, 2, 3); }); R(g, '#b85a68', 30, 43, 5, 1); R(g, '#d88a90', 31, 44, 3, 1); R(g, '#d8f4f4', 40, 18, 2, 8); R(g, '#d8f4f4', 43, 22, 1, 6); [[14, 16], [48, 54], [18, 60]].forEach(([x, y]) => R(g, '#a4ecf0', x, y, 2, 2)); return c; };

  // retrato do grupo que enche a moldura vazia da taverna
  const retratoGrupo = () => { const { c, g } = tela(34, 18);
    R(g, OURO[1], 0, 0, 34, 18); R(g, OURO[3], 0, 0, 34, 1); R(g, OURO[0], 0, 17, 34, 1); R(g, '#3a2030', 2, 2, 30, 14); R(g, '#5a3040', 3, 3, 28, 8); R(g, '#ffb45c', 4, 4, 3, 4);
    [['#e0a878', '#8a4a1a', '#8a8e98', 1], ['#d89868', '#d0a040', '#7a5a3a', 0], ['#f0c8a0', '#e8d070', '#c0c8d8', 0], ['#d8a070', '#2a1a10', '#e8e0d0', 0], ['#e8b890', '#5a3a1a', '#e8e8e8', 0]].forEach(([p, cb, r, b], i) => { const x = 6 + i * 5; R(g, r, x, 11 + b, 4, 5 - b); R(g, p, x, 7 + b, 4, 4); R(g, cb, x, 6 + b, 4, 2); R(g, '#241a2c', x + 1, 9 + b); R(g, '#241a2c', x + 3, 9 + b); }); R(g, '#7a5a3a', 14, 14, 5, 2); return c; };

  // ---------- junta tudo ----------
  A.objetos = () => {
    const o = {};
    [0, 1, 2].forEach((k) => { o['c3_arvore' + k] = semSombra(arvore([VERDE, VERD2, ROSA][k], ['#1b4634', '#17423c', '#6a2a50'][k], k + 1), 15); });
    o.c3_moita = moita(VERDE, '#1b4634'); o.c3_moita_f = moita(VERD2, '#17423c', '#e85a6a'); o.c3_pedra = pedra(22, 15, PEN); o.c3_pedrinha = pedra(12, 9, PEN); o.c3_juncos = juncos;
    o.c3_cristal = cristal(CIANO, 20, 24);
    for (const k of ['lua', 'peixe', 'folha', 'estrela']) { o['c3_sino_' + k] = pedraSino(k, false); o['c3_sino_' + k + '_on'] = pedraSino(k, true); }
    o.c3_coluna = coluna(false, PED); o.c3_coluna_q = coluna(true, PED); o.c3_fachada = fachada(); o.c3_espelho_a = espelho('/'); o.c3_espelho_b = espelho('\\');
    o.c3_cristal_off = cristalLuz(false); o.c3_cristal_on = cristalLuz(true); o.c3_emissor = emissor; o.c3_painel = painel(false); o.c3_painel_on = painel(true); o.c3_porta = porta; o.c3_selo = selo(false); o.c3_selo_on = selo(true);
    o.c3_braseiro = braseiro; [0, 1, 2, 3].forEach((k) => { o['c3_mural' + k] = mural(k); }); o.c3_sino = sinoGrande; o.c3_adormecida = adormecida; o.c3_vaso = vasoT;
    o.c3_lanterna = lanterna(false); o.c3_lanterna_on = lanterna(true); o.c3_barco = barcoB; o.c3_barraca0 = barracaL(['#8a5a3a', '#b07c4c', '#d0a064', '#e8c488', '#f8e4b4'], '#4a2a24'); o.c3_barraca1 = barracaL(['#2a5a5c', '#3a7a74', '#4f9a88', '#74b89c', '#aad8b4'], '#1c3a44'); o.c3_barraca2 = barracaL(['#26406e', '#345a8e', '#4a78aa', '#6a9ac4', '#a8d0e4'], '#1a2444'); o.c3_barraca3 = barracaL(['#6e2a2c', '#96403a', '#bc5a46', '#d87c58', '#f4b48a'], '#3a1a22'); o.c3_barraca4 = barracaL(['#46306e', '#624690', '#8060ae', '#a084c8', '#d0bce8'], '#281a40'); o.c3_casebre = casebre; o.c3_pagina = paginaChao; o.c3_isadora = isadoraGrande();
    o.c4_pinho0 = pinheiroNeve(58, 3); o.c4_pinho1 = pinheiroNeve(46, 8); o.c4_pinho2 = pinheiroNeve(34, 5); o.c4_pedra = pedra(24, 16, PEN, true); o.c4_moita = moita(NEVE, '#6a84b0');
    [0, 1, 2, 3].forEach((k) => { o['c4_casa' + k] = casaNeve(k); }); o.c4_portao = muralha; o.c4_observatorio = observatorio; o.c4_poste = posteN; o.c4_fonte = fonteN; o.c4_estatua = estatuaI; o.c4_edito = edito;
    o.c4_banca0 = banca('#c8445a', (g) => { [[8, '#d85a44'], [15, '#f0a03c'], [22, '#d85a44'], [31, '#8ab84c'], [38, '#f0c83c'], [44, '#8ab84c']].forEach(([x, k]) => { circulo(g, x, 28, 3, k); R(g, '#ffffff', x - 1, 26); }); });
    o.c4_banca1 = banca('#3a6ab0', (g) => { [8, 20, 32, 43].forEach((x) => { elipse(g, x, 28, 5, 2, '#9ab8c8'); R(g, '#5a7a90', x + 5, 26, 2, 5); R(g, '#1a2036', x - 3, 28); }); });
    o.c4_banca2 = banca('#8a5ab8', (g) => { [[8, OURO[3]], [18, '#5cd0d8'], [28, '#d85a7a'], [40, OURO[3]]].forEach(([x, k]) => { R(g, k, x - 2, 24, 5, 6); R(g, '#ffffff', x - 1, 25); R(g, MAD[4], x - 3, 29, 7, 1); }); });
    [0, 1, 2, 3].forEach((k) => { o['c4_boneco' + k] = boneco(k); }); o.c4_navio_rubra = navio('rubra'); o.c4_navio = navio('comum'); o.c4_coluna = coluna(false, PEN, true);
    o.c4_farol = farolM(false); o.c4_farol_on = farolM(true); o.c4_armazem = armazem; o.c4_caixas = pilhaCaixas; o.c4_rede = rede;
    o.c4_retrato = retratoGrupo();
    return o;
  };
  A.tiras = { c3_vigia: [vigia, 30, 38, 4], c3_guardiao: [guardiao, 84, 88, 4], c4_carrasco: [carrasco, 60, 58, 4], c4_espectro: [espectro, 26, 32, 2] };
  VA.bichos.tiras(A.tiras); // desenhos novos dos inimigos: js/bichos.js

  // gente nova
  const gente = {
    encapuzado: { pele: '#8a7aa0', cabelo: '#1a1428', capuz: '#2c2448', roupa: '#2c2448', roupa2: '#443868', calca: '#1a1428', capa: '#3a2f5e', cinto: '#8a6ac8' },
    pai: { pele: '#e0b890', cabelo: '#8a8478', estilo: 'curto', barba: '#a8a090', roupa: '#443868', roupa2: '#2c2448', calca: '#2a2438', capa: '#3a2f5e' },
    bento: { pele: '#c08a60', cabelo: '#e8e8e0', estilo: 'careca', barba: '#ecece4', roupa: '#d8a83c', roupa2: '#b07c24', calca: '#3a5a7a', chapeu: '#c89a30', bota: '#2a3a4a' },
    lia: { pele: '#e0a880', cabelo: '#a83a2a', estilo: 'longo', roupa: '#4a9a8a', avental: true, calca: '#3a5a5a' },
    vera: { pele: '#b87c54', cabelo: '#1c1826', estilo: 'longo', roupa: '#8a94b0', roupa2: '#a23a54', calca: '#38405e', capa: '#7a2440', cinto: '#d4a038' },
    imperial: { pele: '#e0b890', cabelo: '#3a2a1a', estilo: 'curto', elmo: '#8a96b4', roupa: '#6a7698', roupa2: '#7a2440', calca: '#38405e', capa: '#5a1c34' },
    ivo: { pele: '#e8c0a0', cabelo: '#c86a2a', estilo: 'curto', bigode: '#c86a2a', roupa: '#6a4a8a', roupa2: '#4a3268', calca: '#3a3048' },
    olga: { pele: '#f0c8a8', cabelo: '#dcd8d8', estilo: 'longo', roupa: '#b04a5a', avental: true, calca: '#5a2a3a' },
    mila: { pele: '#f4d0b0', cabelo: '#e8c060', estilo: 'longo', roupa: '#4a8ac8', roupa2: '#f0f0f8', calca: '#38507a' },
    eloi: { pele: '#7a4e34', cabelo: '#c8c8d4', estilo: 'curto', barba: '#d8d8e0', roupa: '#2a4078', roupa2: '#d4a038', calca: '#1c2a50', capa: '#1c2a50' },
    nortenho1: { pele: '#e8c0a0', cabelo: '#6a4a2a', estilo: 'longo', roupa: '#5a7a6a', roupa2: '#d8d0c0', calca: '#3a3a4a' },
    nortenho2: { pele: '#a87048', cabelo: '#2a1a18', estilo: 'curto', barba: '#2a1a18', roupa: '#8a5a4a', roupa2: '#c8c0b8', calca: '#3a3a4a' },
    nortenho3: { pele: '#f0d0b8', cabelo: '#b8b8c0', estilo: 'curto', capuz: '#4a5a80', roupa: '#4a5a80', calca: '#30384e' },
  };
  Object.assign(VA.PERSONAGENS, gente);

  // entra na mesma lista de artes do jogo
  const construir = VA.construirArte;
  VA.construirArte = function () {
    if (VA.arte) return VA.arte;
    const a = construir();
    Object.assign(a.objetos, A.objetos());
    return a;
  };
  const registrar = VA.registrarTexturas;
  VA.registrarTexturas = function (scene) {
    registrar(scene);
    for (const k in A.tiras) { const [c, w, h, n] = A.tiras[k]; const t = scene.textures.addCanvas(k, c); for (let f = 0; f < n; f++) t.add(f, 0, f * w, 0, w, h); }
  };
})();
