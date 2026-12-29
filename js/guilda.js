// VANAE — depois do prólogo: a Taverna do Youssef vira a Guilda Speratum.
// Salão novo (recepção, quadro de missões, bar, mesas compridas, lareira e palco), pátio de treino
// ligado por dentro, quartos reformados e fachada nova em Tryburg.
(function () {
  const VA = window.VA, A = VA.arte34, H = VA.historia, F = H.F, T = VA.TILES || VA.T;
  const { R, linha, elipse, circulo, tela, textoPixel } = VA.desenho;
  const { bola, bloco, obj, sombra, tom, capsula, PEN, MAD, OURO } = A;
  const { TELHA, telhado, beiral, parede, alicerce, janelaV, hera, chamine, lampiao } = A.pecas;
  const ruido = VA.pintor.ruido, CREME = '#fdf6dc', ROXO = ['#2e1c48', '#46306e', '#624690', '#8060ae', '#b498dc'], PAPEIS = ['#c8b088', '#e0cca0', '#f4e6c0'];
  const nova = (est) => !!(est && est.flags && est.flags.prologo);

  // ---------- desenhos ----------
  const emblema = (g, x, y, s, c) => { linha(g, x, y - s, x - s, y + Math.round(s * 0.8), c); linha(g, x, y - s, x + s, y + Math.round(s * 0.8), c); linha(g, x - s, y + Math.round(s * 0.8), x + s, y + Math.round(s * 0.8), c); R(g, c, x, y - Math.round(s * 0.5), 1, Math.round(s * 1.1)); R(g, c, x - 2, y - Math.round(s * 0.2), 5, 1); R(g, OURO[3], x, y - Math.round(s * 0.5) - 2, 1, 2); };
  const caneca = (g, x, y) => A.canequinha(g, x, y);
  const vela = (g, x, y) => { R(g, OURO[1], x - 2, y + 5, 5, 2); R(g, '#f8ecd0', x, y, 2, 5); R(g, '#ffb84c', x, y - 3, 2, 3); R(g, '#fff4c0', x, y - 2, 1, 2); };
  function tampo(g, x, y, w, h) { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const t = (b / 5) | 0; R(g, tom(MAD, 0.72 - (b % 5 === 4 ? 0.3 : 0) + (ruido(a * 0.25 + t * 30, b * 1.4, 4, 7) - 0.5) * 0.35, a, b), x + a, y + b); } R(g, MAD[4], x, y, w, 1); R(g, MAD[1], x, y + h, w, 3); R(g, MAD[0], x, y + h + 3, w, 1); }
  const banner = obj(24, 62, (g) => { R(g, OURO[2], 0, 1, 24, 3); R(g, OURO[4], 0, 1, 24, 1); circulo(g, 0, 2, 2, OURO[3]); circulo(g, 23, 2, 2, OURO[3]); for (let y = 4; y < 60; y++) { const c = y > 48 ? Math.abs(y - 48) : 0; for (let x = 2; x < 22; x++) { if (y > 48 && Math.abs(x - 11.5) < c * 0.85) continue; R(g, x < 4 || x > 19 ? OURO[x < 4 ? 3 : 1] : tom(ROXO, 0.5 + Math.sin(x * 0.7) * 0.14 - y / 260, x, y), x, y); } } emblema(g, 12, 24, 7, CREME); });
  const mural = obj(92, 66, (g) => {
    bloco(g, 0, 8, 92, 56, MAD); for (let y = 12; y < 60; y++) for (let x = 4; x < 88; x++) R(g, tom(['#6a4428', '#8a5c38', '#a8764a', '#c09060', '#d4a878'], 0.5 + (ruido(x, y, 4, 3) - 0.5) * 0.5, x, y), x, y);
    const r = VA.rng(8); [[8, 15, 17, 20], [28, 14, 14, 17], [45, 16, 18, 21], [66, 14, 18, 16], [9, 38, 15, 18], [27, 34, 17, 23], [47, 40, 15, 17], [65, 33, 19, 24]].forEach(([x, y, w, h], i) => { R(g, 'rgba(30,14,20,0.4)', x + 1, y + 2, w, h); R(g, PAPEIS[1 + (i % 2)], x, y, w, h); R(g, PAPEIS[0], x, y + h - 1, w, 1); R(g, PAPEIS[0], x + w - 3, y + h - 3, 3, 3); for (let k = 5; k < h - 3; k += 3) R(g, '#8a6a5a', x + 3, y + k, w - 6 - ((r() * 5) | 0), 1); if (i % 3 === 0) { bola(g, x + w - 5, y + h - 6, 2, 2, ['#5a1420', '#8a2430', '#c03a44', '#e86a64', '#ffb0a0']); } circulo(g, x + (w >> 1), y + 1, 1, ['#e0505a', '#5aa0e0', '#f0c454'][i % 3]); });
    bloco(g, 16, 0, 60, 13, MAD); R(g, MAD[0], 18, 2, 56, 9); textoPixel(g, 'MISSÕES', 46, 5, OURO[4]);
  });
  // um ponto de folga em volta, para o contorno fechar dos lados
const comFolga = (w, h, fn) => obj(w + 2, h + 2, (g, c) => { g.save(); g.translate(1, 1); fn(g, c); g.restore(); });
const balcaoN = (w, tipo) => comFolga(w, 46, (g) => {
    sombra(g, w / 2, 43, w / 2 - 2, 2); for (let y = 20; y < 42; y++) for (let x = 3; x < w - 3; x++) { const u = x % 22; R(g, tom(MAD, 0.5 - (u === 0 || u === 21 ? 0.3 : u === 1 ? -0.24 : 0) - (y < 23 ? 0.2 : 0) + (y % 19 === 5 ? 0.2 : 0) - (y > 38 ? 0.2 : 0), x, y), x, y); }
    for (let x = 14; x < w - 8; x += 22) { circulo(g, x, 31, 4, ROXO[1]); circulo(g, x, 31, 3, ROXO[2]); R(g, OURO[3], x, 28, 1, 6); R(g, OURO[3], x - 2, 30, 5, 1); }
    tampo(g, 0, 10, w, 10); R(g, OURO[2], 0, 20, w, 1);
    A.solto(g, (g) => { if (tipo === 'bar') { [12, 24, 78, 114].forEach((x) => caneca(g, x, 7)); [44, 52, 60].forEach((x) => { R(g, OURO[1], x, 0, 3, 12); R(g, OURO[3], x, 0, 1, 12); R(g, ['#c8445a', '#3c8a62', '#4a78aa'][(x - 44) >> 3], x - 1, -1, 5, 4); R(g, OURO[2], x + 2, 6, 3, 2); }); bola(g, 97, 11, 9, 3, ['#8a8e9c', '#a8b0c0', '#c8d0dc', '#e4eaf2', '#ffffff']); bola(g, 97, 7, 6, 4, ['#6a3418', '#94501f', '#bc7430', '#dc9c4c', '#f4c87c']); vela(g, w - 12, 6); }
    else { R(g, PAPEIS[2], 14, 11, 16, 8); [13, 15, 17].forEach((y) => R(g, '#8a6a5a', 16, y, 11, 1)); R(g, PAPEIS[1], 34, 12, 12, 7); bola(g, 60, 12, 4, 4, OURO); R(g, OURO[1], 55, 15, 11, 2); R(g, OURO[4], 59, 7, 2, 2); ['#a8404a', '#3a6aa8', '#c89a3c'].forEach((c, i) => { R(g, c, 82, 15 - i * 3, 17 - i, 3); R(g, '#f8f0d8', 96 - i, 15 - i * 3, 2, 2); }); R(g, '#241a2c', 110, 11, 6, 6); linha(g, 113, 11, 119, 1, '#f4f4ff'); linha(g, 114, 11, 120, 1, '#c8c8e0'); vela(g, w - 12, 6); } });
  });
  const barris = obj(76, 66, (g) => { bloco(g, 0, 60, 76, 5, MAD); [[13, 48], [38, 48], [63, 48], [25, 25], [51, 25]].forEach(([x, y], i) => { circulo(g, x, y, 12, MAD[1]); for (let b = -10; b <= 10; b++) for (let a = -10; a <= 10; a++) if (a * a + b * b < 106) R(g, tom(MAD, 0.66 - (a + b) / 46 - ((a + 30) % 5 === 0 ? 0.2 : 0), a, b), x + a, y + b); for (let k = 0; k < 40; k++) { const n = k * 0.157; R(g, '#7a88a2', x + Math.cos(n) * 11.4, y + Math.sin(n) * 11.4); } R(g, OURO[2], x - 1, y + 3, 3, 5); R(g, OURO[4], x - 2, y + 3, 5, 1); if (i === 3) textoPixel(g, 'RUM', x, y - 6, OURO[4]); }); });
  const mesaL = obj(96, 48, (g) => { sombra(g, 48, 43, 44, 3); [6, 40].forEach((y) => { R(g, MAD[3], 10, y - 2, 76, 3); R(g, MAD[1], 10, y + 1, 76, 2); }); [6, 84].forEach((x) => { R(g, MAD[1], x, 24, 5, 16); R(g, MAD[3], x, 24, 1, 16); }); tampo(g, 2, 9, 92, 19); A.solto(g, (g) => { [[14, 14], [34, 18], [70, 13], [84, 18]].forEach(([x, y]) => caneca(g, x, y)); bola(g, 54, 19, 9, 4, ['#8a8e9c', '#a8b0c0', '#c8d0dc', '#e4eaf2', '#ffffff']); bola(g, 54, 15, 6, 4, ['#6a3018', '#94481f', '#bc6c30', '#dc944c', '#f4c07c']); R(g, '#fffaf0', 60, 13, 4, 2); vela(g, 46, 13); [[25, 14], [77, 22]].forEach(([x, y]) => { bola(g, x, y, 5, 3, ['#a87c4c', '#c89c64', '#e4c08c', '#f4dcb0', '#fff0d0']); circulo(g, x, y, 2, '#c85a3c'); }); }); });
  const mesaR = obj(64, 46, (g) => { sombra(g, 32, 42, 26, 3); R(g, MAD[1], 28, 26, 8, 14); R(g, MAD[3], 28, 26, 2, 14); bloco(g, 20, 38, 24, 4, MAD); elipse(g, 32, 20, 30, 15, MAD[0]); elipse(g, 32, 18, 30, 15, MAD[2]); elipse(g, 32, 18, 27, 13, ROXO[1]); elipse(g, 32, 17, 27, 12, ROXO[2]); A.solto(g, (g) => { R(g, PAPEIS[2], 20, 12, 20, 11); R(g, PAPEIS[0], 20, 22, 20, 1); [[23, 15, 5], [30, 14, 6], [27, 19, 8]].forEach(([x, y, w]) => R(g, ['#6a9a5a', '#5a8cc0', '#a87c4c'][w - 5 > 2 ? 2 : w - 5], x, y, w, 3)); R(g, '#c8303c', 36, 18, 2, 2); caneca(g, 9, 13); caneca(g, 48, 15); vela(g, 45, 9); bola(g, 14, 23, 2, 2, ['#5a1420', '#8a2430', '#c03a44', '#e86a64', '#ffb0a0']); }); });
  const lareiraG = obj(76, 76, (g) => { alicerce(g, 4, 8, 68, 66); bloco(g, 0, 26, 76, 8, MAD); R(g, OURO[2], 2, 32, 72, 1); alicerce(g, 0, 70, 76, 5); for (let y = 40; y < 71; y++) { const l = y < 50 ? Math.round(22 * Math.sqrt(1 - ((50 - y) / 10.4) ** 2)) : 22; R(g, '#1a0e16', 38 - l, y, l * 2, 1); if (y > 56) R(g, '#4a1a14', 40 - l, y, l * 2 - 4, 1); } capsula(g, 26, 67, 50, 65, 2.6, 2.6, MAD); capsula(g, 28, 64, 48, 68, 2.6, 2.6, MAD); circulo(g, 38, 16, 8, ROXO[1]); circulo(g, 38, 16, 7, ROXO[2]); emblema(g, 38, 16, 5, CREME); [8, 66].forEach((x) => vela(g, x, 20)); });
  const arco = obj(66, 76, (g) => { alicerce(g, 0, 10, 66, 64); for (let y = 22; y < 75; y++) { const l = y < 42 ? Math.round(21 * Math.sqrt(Math.max(0, 1 - ((42 - y) / 20.5) ** 2))) : 21; for (let x = -l; x < l; x++) { const k = x < 0 ? -1 - x : x, v = k % 7; R(g, k === 0 ? MAD[0] : tom(MAD, 0.62 - (v === 0 ? 0.34 : v === 1 ? -0.16 : 0) - (y < 30 ? 0.18 : 0) + (ruido(x + 40, y * 0.25, 4, 6) - 0.5) * 0.3, x + 40, y), 33 + x, y); } }
    [40, 64].forEach((y) => { [15, 34].forEach((x) => { R(g, '#3c3a4a', x, y, 17, 3); R(g, '#6e7288', x, y, 17, 1); [2, 8, 14].forEach((d) => R(g, '#a8b0c4', x + d, y + 1)); }); }); // cintas de ferro
    A.solto(g, (g) => [19, 40].forEach((x) => { R(g, '#8accf0', x, 46, 7, 9); R(g, '#e0f4fc', x, 46, 7, 3); R(g, '#4a9a4a', x, 53, 7, 2); R(g, MAD[1], x + 3, 46, 1, 9); R(g, MAD[1], x, 50, 7, 1); }), MAD[0]); // janelinhas para o pátio
    A.solto(g, (g) => [28, 36].forEach((x) => { R(g, OURO[3], x, 57, 3, 4); R(g, OURO[1], x + 1, 58, 1, 2); }), MAD[0]); // argolas
    for (let k = 0; k <= 12; k++) { const a = Math.PI * (k / 12); bloco(g, Math.round(33 - Math.cos(a) * 24) - 3, Math.round(42 - Math.sin(a) * 22) - 3, 7, 7, PEN); } bloco(g, 7, 0, 52, 13, MAD); R(g, MAD[0], 9, 2, 48, 9); textoPixel(g, 'TREINO', 33, 4, OURO[4]); });
  // coluna de madeira com base estreita de pedra, estandarte e um lampião de cada lado
  const coluna = obj(34, 92, (g) => {
    sombra(g, 17, 89, 11, 2); bloco(g, 7, 84, 20, 5, PEN); bloco(g, 9, 79, 16, 6, PEN);
    for (let y = 10; y < 79; y++) for (let x = 10; x < 24; x++) R(g, tom(MAD, 0.74 - ((x - 10) / 14) * 0.5 - (x % 5 === 0 ? 0.12 : 0) + (ruido(x, y * 0.25, 4, 4) - 0.5) * 0.3, x, y), x, y);
    bloco(g, 6, 4, 22, 7, MAD); R(g, OURO[3], 7, 10, 20, 1); R(g, OURO[1], 10, 74, 14, 3); R(g, OURO[3], 10, 74, 14, 1);
    R(g, ROXO[2], 11, 38, 12, 22); R(g, ROXO[3], 11, 38, 1, 22); for (let k = 0; k < 6; k++) R(g, ROXO[2], 11 + k, 60 + k, 12 - k * 2, 1); R(g, OURO[3], 10, 37, 14, 2); emblema(g, 17, 49, 4, CREME);
    [3, 27].forEach((x, i) => { R(g, '#3c3a4a', i ? 24 : 5, 17, 5, 1); R(g, '#3c3a4a', x + 1, 17, 2, 3); R(g, '#3c3a4a', x, 20, 4, 1); R(g, '#3c3a4a', x, 27, 4, 1); R(g, '#ffb84c', x, 21, 4, 6); R(g, '#fff0b8', x + 1, 22, 2, 4); });
  });
  // armadura no cavalete, com penacho roxo e o emblema da casa
  const ACO = ['#3c4460', '#5e6a86', '#8a98b4', '#b8c6d8', '#eef6ff'];
  const armaduraG = obj(24, 36, (g) => {
    sombra(g, 12, 33, 9, 1); R(g, MAD[1], 11, 24, 3, 9); R(g, MAD[3], 11, 24, 1, 9); R(g, MAD[1], 6, 32, 13, 2); R(g, MAD[3], 6, 32, 13, 1);
    bola(g, 12, 17, 6, 6, ACO); R(g, ACO[1], 8, 21, 9, 3); R(g, ACO[3], 8, 21, 7, 1); R(g, ACO[1], 7, 24, 5, 4); R(g, ACO[2], 7, 24, 4, 3); R(g, ACO[1], 13, 24, 5, 4); R(g, ACO[2], 13, 24, 4, 3); // peito e saiote
    bola(g, 4, 14, 3, 3, ACO); bola(g, 20, 14, 3, 3, ACO); [[2, 17], [19, 17]].forEach(([x, y]) => { R(g, ACO[2], x, y, 3, 7); R(g, ACO[3], x, y, 1, 7); }); // ombros e braços
    emblema(g, 12, 16, 3, OURO[3]); bola(g, 12, 7, 4, 5, ACO); R(g, '#1a1826', 9, 7, 7, 1); R(g, '#1a1826', 12, 8, 1, 3); R(g, ROXO[2], 11, 0, 3, 3); R(g, ROXO[3], 9, 1, 3, 2); R(g, ROXO[1], 8, 3, 2, 2);
  });
  const palco = obj(120, 60, (g) => { for (let y = 0; y < 44; y++) for (let x = 0; x < 120; x++) R(g, tom(MAD, 0.72 - (x % 9 === 8 ? 0.28 : 0) + (ruido(x * 1.2, y * 0.3, 4, 9) - 0.5) * 0.3, x, y), x, y); R(g, MAD[4], 0, 43, 120, 1); for (let x = 0; x < 120; x++) R(g, x % 14 < 1 ? MAD[0] : MAD[1], x, 44, 1, 12); R(g, OURO[2], 0, 46, 120, 1); for (let x = 7; x < 120; x += 15) circulo(g, x, 51, 2, OURO[3]); });
  const tapeteG = (() => { const { c, g } = tela(150, 104); for (let y = 0; y < 104; y++) for (let x = 0; x < 150; x++) { const d = Math.sqrt(((x - 74.5) / 74) ** 2 + ((y - 51.5) / 51) ** 2); if (d > 1) continue; R(g, d > 0.97 ? ROXO[0] : d > 0.9 ? OURO[2] : d > 0.87 ? ROXO[0] : d > 0.72 ? (Math.floor(Math.atan2(y - 52, x - 75) * 9.55 + 60) % 2 ? ROXO[3] : ROXO[1]) : d > 0.69 ? OURO[3] : tom(ROXO, 0.46 + (((x >> 2) + (y >> 2)) % 2) * 0.12, x, y), x, y); } for (const k of [0, 1]) { linha(g, 75, 20 + k, 45, 70 + k, CREME); linha(g, 75, 20 + k, 105, 70 + k, CREME); linha(g, 45, 70 + k, 105, 70 + k, CREME); } R(g, CREME, 74, 32, 3, 48); R(g, OURO[3], 66, 44, 19, 3); R(g, OURO[4], 74, 24, 3, 7); circulo(g, 75, 82, 3, OURO[3]); return c; })();
  const placar = obj(46, 50, (g) => { bloco(g, 0, 0, 46, 48, MAD); R(g, '#22303a', 4, 4, 38, 40); textoPixel(g, 'HERÓIS', 23, 7, OURO[4]); ['#c0c8d8', '#e8d070', '#e08a4a', '#d06a8a', '#8aa0d0'].forEach((c, i) => { R(g, c, 7, 15 + i * 6, 4, 4); R(g, '#c8d4d0', 14, 16 + i * 6, 20 - (i * 5) % 8, 1); circulo(g, 38, 16 + i * 6, 1, OURO[3]); }); });
  const lobo = obj(34, 34, (g) => { bloco(g, 5, 4, 24, 27, MAD); const P = ['#241c34', '#3a3050', '#54486c', '#70648a', '#9c90b4']; [[10, 8], [24, 8]].forEach(([x, y]) => { for (let k = 0; k < 8; k++) R(g, P[1], x - (k >> 1), y - 6 + k, k + 1, 1); }); bola(g, 17, 14, 9, 8, P); bola(g, 17, 22, 5, 5, P); R(g, '#c88aff', 12, 13, 3, 2); R(g, '#c88aff', 20, 13, 3, 2); R(g, '#120a18', 15, 20, 4, 2); [13, 20].forEach((x) => R(g, '#ffffff', x, 25, 1, 3)); });
  // ---------- pátio de treino: galeria coberta no fundo, muros dos lados e o telhado da guilda embaixo ----------
  const PALHA = ['#a87c3c', '#c89c4c', '#e0bc64', '#f0d488', '#fff0b8'], BARRO = ['#8a5c38', '#a87850', '#c39a5e', '#d8b673', '#f0d8a0'];
  const boneco = (g, x, y) => { R(g, MAD[1], x - 1, y - 27, 3, 27); R(g, MAD[3], x - 9, y - 19, 19, 3); bola(g, x, y - 15, 6, 8, PALHA); bola(g, x, y - 28, 5, 5, PALHA); R(g, '#c8445a', x - 5, y - 21, 11, 2); };
  const alvo = (g, x, y) => { linha(g, x - 5, y - 11, x - 9, y, MAD[3]); linha(g, x + 5, y - 11, x + 9, y, MAD[3]); [[10, '#f4ecd8'], [7, '#c8445a'], [4, '#f4ecd8'], [1, '#c8445a']].forEach(([r, c]) => circulo(g, x, y - 19, r, c)); linha(g, x + 2, y - 21, x + 9, y - 27, MAD[4]); };
  const cabide = (g, x, y) => { [y - 26, y - 10].forEach((b) => { R(g, MAD[3], x - 12, b, 25, 2); R(g, MAD[1], x - 12, b + 2, 25, 1); }); [-8, 0, 8].forEach((d, i) => { R(g, PEN[4], x + d, y - 31, 1, 17); R(g, PEN[2], x + d + 1, y - 31, 1, 17); R(g, OURO[3], x + d - 2, y - 14, 6, 1); R(g, ['#c8445a', '#46306e', '#345a8e'][i], x + d, y - 13, 2, 5); }); };
  const feno = (g, x, y) => { [[-7, 0], [5, 0], [-1, -11]].forEach(([d, h]) => { bloco(g, x + d - 6, y + h - 11, 13, 11, PALHA); R(g, '#c8445a', x + d, y + h - 11, 1, 11); }); };
  const galeria = (n = 5) => { const L = n * 80 + 64; return obj(L, 98, (g) => { // n = arcos de cada lado do meio // a mesma pedra, os mesmos arcos e o mesmo telhado da ala que se vê da rua
    const cx = L / 2, topo = 46, b = 93, X = Array.from({ length: n * 2 + 1 }, (_, k) => cx + (k - n) * 40), p = TELHA[5]; sombra(g, cx, b, cx - 2, 2);
    for (let y = topo; y < 74; y++) for (let x = 0; x < L; x++) R(g, tom(MAD, 0.34 - (x % 8 === 7 ? 0.16 : 0) + (ruido(x, y * 0.3, 5, 4) - 0.5) * 0.2, x, y), x, y);
    for (let y = 74; y < b; y++) for (let x = 0; x < L; x++) R(g, tom(BARRO, 0.42 + (ruido(x, y, 5, 3) - 0.5) * 0.4, x, y), x, y);
    X.forEach((x, i) => { const k = Math.abs(i - n); if (k) [cabide, feno, boneco, alvo][(k - 1) % 4](g, x, 88); }); R(g, ROXO[1], cx - 14, topo, 29, 44); for (let x = -14; x < 15; x += 5) R(g, ROXO[0], cx + x, topo, 1, 44); R(g, OURO[2], cx - 14, 88, 29, 2); emblema(g, cx, 72, 8, CREME); emblema(g, cx, 73, 8, CREME);
    { const { c, g: q } = tela(L, 98); alicerce(q, 0, topo, L, b - topo); q.globalCompositeOperation = 'destination-out'; X.forEach((x) => { for (let y = 54; y < b; y++) { const l = y < 68 ? Math.round(15 * Math.sqrt(1 - ((68 - y) / 14.5) ** 2)) : 15; R(q, '#000', x - l, y, l * 2 + 1, 1); } }); q.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0); }
    X.forEach((x) => { for (let k = 0; k <= 10; k++) { const a = Math.PI * (k / 10); bloco(g, Math.round(x - Math.cos(a) * 17) - 2, Math.round(68 - Math.sin(a) * 15) - 2, 5, 5, PEN); } });
    [...X.map((x) => x - 20), L - 12].forEach((x, i) => { bloco(g, x - 3, 68, 7, 4, PEN); bloco(g, x - 4, 88, 9, 6, PEN); if (i % 2) lampiao(g, x - 2, 58); });
    telhado(g, cx, 6, 40, () => cx, p, 5); R(g, p[4], 0, 5, L, 1); beiral(g, 0, 45, L);
    for (let i = 0; i < 30; i++) { const l = Math.round(i * 0.9) + 2; for (let a = -l; a <= l; a++) { const e = l - Math.abs(a); R(g, e < 5 ? p[e === 0 ? 4 : a < 0 ? 3 : 2] : tom(['#b89a78', '#d4b890', '#ead4aa', '#f6e6c2', '#fdf6dc'], 0.58 + (ruido(a + 60, i, 6, 5) - 0.5) * 0.25, a + 60, i), cx + a, 17 + i); } } bloco(g, cx - 27, 45, 55, 5, MAD); circulo(g, cx, 37, 8, OURO[3]); circulo(g, cx, 37, 7, ROXO[1]); emblema(g, cx, 37, 4, CREME); // frontão
  }, false); };
  // muro visto de cima, com as pedras do topo
  const muroL = obj(12, 16, (g) => { [0, 8].forEach((y) => { bloco(g, 0, y, 12, 8, PEN); R(g, PEN[4], 1, y + 1, 8, 1); }); g.fillStyle = 'rgba(20,16,44,0.3)'; g.fillRect(10, 0, 2, 16); }, false);
  // degraus que descem para a porta do salão, com a luz de dentro
  const soleira = obj(38, 34, (g) => { for (let k = 0; k < 4; k++) { bloco(g, 2 + k, k * 6, 34 - k * 2, 6, PEN); if (k) { g.fillStyle = `rgba(20,10,30,${k * 0.13})`; g.fillRect(2 + k, k * 6, 34 - k * 2, 6); } } R(g, '#5a2c1c', 5, 24, 28, 9); for (let k = 0; k < 4; k++) R(g, ['#8a4a24', '#c87c34', '#f0b050', '#ffe0a0'][k], 7 + k * 2, 26 + k, 24 - k * 4, 7 - k); }, false);
  // os fundos da guilda: beirada de pedra e o telhado visto do pátio
  const costas = (L = 660) => obj(L, 118, (g) => { const p = TELHA[5], M = L / 2;
    for (let x = 0; x < L; x += 12) if (x < M - 30 || x > M + 18) { bloco(g, x, 0, 12, 8, PEN); R(g, PEN[4], x + 1, 1, 9, 1); }
    telhado(g, M, 10, 106, () => M - 1, p, 3); R(g, p[4], 0, 9, L, 1); g.fillStyle = 'rgba(24,12,34,0.3)'; g.fillRect(0, 8, L, 1); g.clearRect(M - 19, 0, 38, 34);
    [M - 26, M + 18].forEach((x) => { bloco(g, x, 0, 8, 36, PEN); bloco(g, x - 1, -1, 10, 6, PEN); }); bloco(g, M - 26, 32, 52, 7, MAD); R(g, OURO[3], M - 24, 34, 48, 1);
    [M - 240, M - 120, M + 120, M + 240].forEach((x) => chamine(g, x, 62, 26)); [M - 180, M + 180].forEach((x) => { bloco(g, x - 12, 50, 26, 26, MAD); janelaV(g, x - 6, 56, 14, 14, null, null); }); }, false);

  A.patio = { galeria, costas }; // o campo reformado (js/campo.js) usa os mesmos, mais largos

  // fachada: casa grande de enxaimel com uma empena central (onde fica o emblema) e, encostada nela,
  // a ala de treino: mais baixa, com o mesmo telhado e arcos abertos por onde se vê o pátio
  const viga = (g, x, y, w, h) => { R(g, MAD[1], x, y, w, h); R(g, MAD[3], x, y, w > h ? w : 1, w > h ? 1 : h); };
  const fachada = () => obj(236, 212, (g) => {
    const p = TELHA[5], cx = 78, b = 207, PALHA = ['#a87c3c', '#c89c4c', '#e0bc64', '#f0d488', '#fff0b8']; sombra(g, 117, b, 113, 3);
    // --- ala de treino ---
    for (let y = 156; y < 190; y++) for (let x = 148; x < 226; x++) R(g, tom(MAD, 0.34 - (x % 8 === 7 ? 0.16 : 0) + (ruido(x, y * 0.3, 5, 4) - 0.5) * 0.2, x, y), x, y); // parede do fundo
    for (let y = 190; y < b; y++) for (let x = 148; x < 226; x++) R(g, tom(['#8a5c38', '#a87850', '#c39a5e', '#d8b673', '#f0d8a0'], 0.5 + (ruido(x, y, 5, 3) - 0.5) * 0.4, x, y), x, y);
    { const x = 171; R(g, MAD[1], x - 1, 172, 3, 27); R(g, MAD[3], x - 9, 180, 19, 3); bola(g, x, 184, 6, 8, PALHA); bola(g, x, 171, 5, 5, PALHA); R(g, '#c8445a', x - 5, 178, 11, 2); }
    { const x = 207; linha(g, x - 5, 188, x - 9, 199, MAD[3]); linha(g, x + 5, 188, x + 9, 199, MAD[3]); [[10, '#f4ecd8'], [7, '#c8445a'], [4, '#f4ecd8'], [1, '#c8445a']].forEach(([r, c]) => circulo(g, x, 180, r, c)); linha(g, x + 2, 178, x + 9, 172, MAD[4]); }
    { const { c, g: q } = tela(236, 212); alicerce(q, 148, 152, 80, 55); q.globalCompositeOperation = 'destination-out'; [171, 207].forEach((x) => { for (let y = 162; y < b; y++) { const l = y < 176 ? Math.round(14 * Math.sqrt(1 - ((176 - y) / 14.5) ** 2)) : 14; R(q, '#000', x - l, y, l * 2 + 1, 1); } }); q.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0); }
    [171, 207].forEach((x) => { for (let k = 0; k <= 10; k++) { const a = Math.PI * (k / 10); bloco(g, Math.round(x - Math.cos(a) * 16) - 2, Math.round(176 - Math.sin(a) * 15) - 2, 5, 5, PEN); } }); [[148, 8], [187, 5], [223, 5]].forEach(([x, w]) => { bloco(g, x - 1, 175, w + 2, 4, PEN); bloco(g, x - 1, 203, w + 2, 5, PEN); });
    lampiao(g, 187, 166);
    g.save(); g.beginPath(); g.rect(148, 100, 88, 112); g.clip(); telhado(g, 148, 114, 38, (i) => 70 + Math.round(i * 0.4), p, 5); g.restore(); R(g, p[4], 148, 113, 70, 2); beiral(g, 150, 150, 84); // mesmo telhado, encostado na parede
    g.fillStyle = 'rgba(24,12,34,0.34)'; g.fillRect(155, 154, 5, 53); g.fillRect(152, 113, 6, 39); // sombra da casa na ala
    // --- casa principal ---
    alicerce(g, 9, 150, 140, 57); parede(g, 5, 104, 148, 46, 'reboco'); [28, 126].forEach((x) => viga(g, x, 106, 3, 44)); viga(g, 5, 128, 148, 3);
    [[8, 28], [129, 149]].forEach(([a, z]) => { for (let i = 0; i < 15; i++) { const d = Math.round((i / 14) * (z - a - 3)); R(g, MAD[1], a + d, 131 + i, 3, 1); R(g, MAD[1], z - 3 - d, 131 + i, 3, 1); } });
    chamine(g, 18, 34, 34); chamine(g, 130, 34, 34); telhado(g, 79, 46, 58, (i) => Math.round(56 + i * 0.4), p, 3); R(g, p[4], 23, 45, 112, 2); beiral(g, 0, 103, 158);
    [22, 124].forEach((x) => { for (let i = 0; i < 9; i++) { R(g, p[i % 4 === 3 ? 0 : 3], x + 5 - i, 64 + i, i * 2 + 2, 1); } R(g, '#ead4aa', x - 2, 73, 16, 17); viga(g, x - 2, 73, 2, 17); viga(g, x + 12, 73, 2, 17); janelaV(g, x + 1, 76, 10, 11, null, null); R(g, MAD[1], x - 3, 90, 18, 2); }); // águas-furtadas
    // empena central
    for (let y = 18; y < 106; y++) { const l = Math.round((y - 18) * 0.52) + 2; for (let a = -l; a <= l; a++) { const e = l - Math.abs(a); if (e >= 7 && y > 36) R(g, tom(['#b89a78', '#d4b890', '#ead4aa', '#f6e6c2', '#fdf6dc'], 0.58 - (a / 50) * 0.1 + (ruido(cx + a, y, 6, 5) - 0.5) * 0.25, a + 60, y), cx + a, y); else { const f = y % 5; R(g, p[e === 0 ? (a < 0 ? 4 : 0) : f === 4 ? 0 : (Math.abs(a) + ((y / 5) | 0) * 4) % 8 === 7 ? 1 : a < 0 ? 3 : 2], cx + a, y); } } }
    viga(g, cx - 8, 36, 17, 2); viga(g, cx - 36, 94, 73, 3); viga(g, cx - 1, 38, 3, 12); for (let i = 0; i < 14; i++) [-1, 1].forEach((s) => R(g, MAD[1], cx + s * (18 + i) - 1, 80 + i, 3, 1)); R(g, OURO[2], cx, 9, 2, 10); circulo(g, cx, 9, 2, OURO[4]);
    circulo(g, cx, 70, 17, OURO[1]); circulo(g, cx, 69, 16, OURO[3]); circulo(g, cx, 69, 14, ROXO[0]); circulo(g, cx, 69, 13, ROXO[1]); for (const k of [0, 1]) emblema(g, cx, 69 + k, 10, CREME);
    [[11, 0], [38, 1], [59, 2], [86, 2], [107, 1], [135, 0]].forEach(([x, i]) => janelaV(g, x, 111, 12, 13, null, [['#f6d85c', '#e85a6a'], ['#f08aa4', '#fdeaa0'], ['#f6f2e4', '#9a8af0']][i]));
    R(g, MAD[3], 3, 148, 152, 1); R(g, MAD[1], 3, 149, 152, 4); [14, 42, 110, 138].forEach((x) => bloco(g, x, 153, 5, 5, MAD));
    // entrada em arco, com placa
    elipse(g, cx, 178, 24, 18, PEN[0]); R(g, PEN[0], cx - 24, 178, 49, 29); for (let k = 0; k <= 12; k++) { const a = Math.PI * (k / 12); bloco(g, Math.round(cx - Math.cos(a) * 21) - 3, Math.round(177 - Math.sin(a) * 16) - 3, 7, 7, PEN); } [184, 191, 198].forEach((y) => { bloco(g, cx - 24, y, 6, 7, PEN); bloco(g, cx + 19, y, 6, 7, PEN); });
    for (let y = 165; y < 206; y++) { const l = y < 178 ? Math.round(17 * Math.sqrt(Math.max(0, 1 - ((178 - y) / 13.4) ** 2))) : 17; for (let a = -l; a <= l; a++) R(g, a === 0 ? MAD[0] : MAD[Math.abs(a) % 5 === 0 ? 1 : Math.abs(a) % 5 === 1 ? 4 : 3], cx + a, y); } [cx - 11, cx + 6].forEach((x) => { R(g, MAD[0], x - 1, 176, 8, 11); R(g, '#ffca68', x, 177, 6, 9); R(g, '#fff0b8', x, 177, 2, 4); }); [172, 198].forEach((y) => { R(g, OURO[1], cx - 16, y, 11, 2); R(g, OURO[1], cx + 6, y, 11, 2); }); R(g, OURO[4], cx - 3, 190, 2, 4); R(g, OURO[4], cx + 2, 190, 2, 4); bloco(g, cx - 28, 205, 57, 5, PEN);
    bloco(g, cx - 36, 145, 73, 14, MAD); R(g, MAD[0], cx - 34, 147, 69, 10); textoPixel(g, 'SPERATUM', cx, 149, OURO[4]);
    [16, 124].forEach((x) => janelaV(g, x, 170, 17, 16, ROXO, ['#e85a6a', '#fdeaa0'])); [41, 105].forEach((x) => { R(g, OURO[2], x - 1, 162, 13, 2); for (let y = 164; y < 195; y++) { const d = Math.max(0, y - 189); R(g, ROXO[2], x + d, y, 11 - d * 2, 1); } emblema(g, x + 5, 176, 4, CREME); }); lampiao(g, cx - 32, 172); lampiao(g, cx + 29, 172);
    // cantos de pedra: fecham a parede dos dois lados e escondem a emenda com a ala
    [3, 147].forEach((x) => { for (let k = 0; k < 9; k++) { const w = k % 2 ? 6 : 8, a = x === 3 ? x : x + 8 - w; R(g, PEN[0], x, 153 + k * 6, 8, 6); bloco(g, a, 153 + k * 6, w, 6, PEN); R(g, PEN[4], a, 153 + k * 6, w, 1); } bloco(g, x - 1, 203, 10, 5, PEN); });
    hera(g, 11, 158, 6, 44, 4); [[122, 201], [136, 201]].forEach(([x, y], i) => { bola(g, x, y - 3, 6, 5, ['#1f5034', '#2f7440', '#469a48', '#6cba52', '#a0d870']); R(g, ['#f08aa4', '#f6d85c'][i], x - 3, y - 6, 2, 2); R(g, ['#f6d85c', '#f08aa4'][i], x + 2, y - 4, 2, 2); bloco(g, x - 6, y, 12, 6, MAD); });
  }, '#2a1a2c');

  // moldura vazia e retrato no mesmo tamanho: um entra exatamente no lugar do outro
  const moldura = (dentro) => obj(38, 22, (g) => { bloco(g, 0, 0, 38, 21, OURO); if (dentro) g.drawImage(dentro, 2, 2, 30, 14, 3, 3, 32, 15); else { for (let y = 3; y < 18; y++) for (let x = 3; x < 35; x++) R(g, tom(['#3a2820', '#54402e', '#6a5440', '#7c664e', '#947c60'], 0.4 + (ruido(x, y, 5, 4) - 0.5) * 0.4, x, y), x, y); R(g, 'rgba(20,8,16,0.5)', 3, 3, 32, 2); R(g, 'rgba(20,8,16,0.4)', 3, 3, 2, 15); } R(g, OURO[4], 2, 2, 5, 1); }, '#2c1a24');

  const construir = VA.construirArte;
  VA.construirArte = function () {
    if (VA.arte) return VA.arte; const a = construir(), o = a.objetos;
    Object.assign(o, { g_banner: banner, g_mural: mural, g_recepcao: balcaoN(150, 'guiche'), g_bar: balcaoN(136, 'bar'), g_barris: barris, g_mesa: mesaL, g_mesar: mesaR, g_lareira: lareiraG, g_arco: arco, g_coluna: coluna, g_armadura: armaduraG, g_galeria: galeria(), g_soleira: soleira, g_palco: palco, g_tapete: tapeteG, g_placar: placar, g_lobo: lobo, g_murol: muroL, g_fachada: fachada(), g_costas: costas(), quadro_grupo: moldura(null), c4_retrato: moldura(o.c4_retrato) });
    return a;
  };
  Object.assign(VA.FOGO, { g_lareira: [[38, 68, 'l', 'fogo']] });

  Object.assign(VA.PERSONAGENS, {
    recepcionista: { pele: '#f0d0b8', cabelo: '#e8b84c', estilo: 'longo', roupa: '#624690', roupa2: '#fdf6dc', calca: '#38263e', avental: true },
    cozinheiro: { pele: '#d8a070', cabelo: '#4a3020', estilo: 'curto', bigode: '#4a3020', chapeu: '#fdf6dc', roupa: '#f4ecd8', avental: true, calca: '#4a5068' },
    garcom: { pele: '#c08a60', cabelo: '#7a2a2a', estilo: 'longo', roupa: '#a02c3a', avental: true, calca: '#3a2030' },
    arqueira: { pele: '#e8c0a0', cabelo: '#c8562a', estilo: 'longo', roupa: '#3c8a62', roupa2: '#d4a038', calca: '#5a3a2a', capa: '#24563e' },
    mago: { pele: '#e0c0a8', cabelo: '#d8dce4', estilo: 'longo', barba: '#d8dce4', chapeu: '#345a8e', roupa: '#345a8e', roupa2: '#f0c454', calca: '#26406e' },
    cavaleira: { pele: '#a87048', cabelo: '#1c1826', estilo: 'curto', roupa: '#a8b0c4', roupa2: '#c8445a', calca: '#5e6684', capa: '#a02c3a' },
    ladino: { pele: '#e8c8b0', cabelo: '#2a2436', estilo: 'curto', capuz: '#3a3050', roupa: '#3a3050', calca: '#241c34', cinto: '#8a5c38' },
  });

  // ---------- o salão ----------
  // 38 x 24 blocos. Tudo se alinha pelo meio (x = 304): porta, passadeira, tapete redondo, arco do pátio e colunas
  const LUGAR = [[58, 216, 'right'], [150, 216, 'left'], [88, 180, 'down'], [120, 244, 'up']];
  function salao(est) {
    const W = 38, Hh = 24, X = W * 8, m = Array.from({ length: Hh }, () => Array(W).fill(T.VAZIO)), f = est.flags;
    for (let x = 1; x < W - 1; x++) { for (let y = 0; y < 4; y++) m[y][x] = T.PAREDE; m[4][x] = T.PAREDE_BASE; for (let y = 5; y < Hh - 1; y++) m[y][x] = T.MADEIRA; }
    m[Hh - 1][18] = m[Hh - 1][19] = T.MADEIRA; for (let y = 5; y < Hh - 1; y++) { m[y][18] = T.TAPETE; m[y][19] = T.TAPETE; }
    if (f.salao !== 2) { f.salao = 2; if (est.mapa === 'guilda') { est.x = X; est.y = 330; } } // o salão mudou de tamanho: ajusta quem salvou lá dentro
    const objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex));
    // parede do fundo, da esquerda para a direita
    O('ob_estante0', 48, 84, { solido: [46, 6], acao: 'g_arquivo', ay: 92, raio: 18 }); O('g_placar', 102, 66, { plano: true, acao: 'g_placar', ay: 92, raio: 20 });
    O('g_mural', 180, 78, { plano: true, acao: 'g_mural', ay: 94, raio: 30, rotulo: 'Ler', luzes: [[46, 40, 60]] });
    O('g_banner', X - 54, 68, { plano: true }); O('g_arco', X, 82, { plano: true, luzes: [[22, 50, 46], [43, 50, 46]] }); O('g_banner', X + 54, 68, { plano: true });
    O('g_lobo', 391, 50, { plano: true, acao: 'g_lobo', ay: 100, raio: 14 }); O('g_barris', 428, 88, { solido: [74, 8], acao: 'barril', ay: 96, raio: 16 });
    O('g_lareira', 505, 90, { solido: [74, 12], luzes: [[38, 60, 130]], acao: 'lareira', ay: 98, raio: 24 }); O('c4_retrato', 505, 22, { plano: true, acao: 'quadro_grupo', ay: 110, raio: 14, luzes: [[18, 10, 40]] });
    O('escada', 567, 136, { plano: true, solidos: [[0, 44, 12, 52], [36, 44, 12, 52]], luzes: [[24, 14, 30], [24, 70, 34]] });
    // recepção e bar
    O('g_recepcao', 102, 138, { luzes: [[139, 6, 60]], acao: 'recepcionista', ay: 142, raio: 24 }); O('gl_pass1', 112, 172, { plano: true }); O('g_bar', 428, 164, { solido: [134, 22], luzes: [[124, 6, 60]] });
    [382, 410, 438, 466].forEach((x) => O('banquinho', x, 180, { solido: [8, 4] }));
    // salão: o tapete redondo fica livre, com uma coluna de cada lado
    O('g_tapete', X, 292, { plano: true });
    [-98, 98].forEach((d) => O('g_coluna', X + d, 290, { solido: [20, 8], luzes: [[5, 24, 76], [29, 24, 76]] }));
    O('g_mesar', 104, 222, { solido: [54, 22], luzes: [[45, 8, 60]], acao: 'g_mesa', raio: 22 });
    [[496, 256], [496, 334]].forEach(([x, y]) => O('g_mesa', x, y, { solido: [92, 22], luzes: [[46, 12, 62]] }));
    O('suporte_armas', 540, 366, { solido: [28, 5], acao: 'suporte_armas' }); O('g_armadura', 500, 366, { solido: [14, 5], acao: 'g_armadura' }); O('suporte_armas', 460, 366, { solido: [28, 5], acao: 'suporte_armas' });
    [[36, 198], [580, 196], [X - 34, 364], [X + 34, 364]].forEach(([x, y]) => O('vaso', x, y, { solido: [10, 5] })); [[168, 362], [184, 364]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 6], acao: 'barril', raio: 14 }));
    [98, 190, 418, 510].forEach((x, i) => O('janela_chao', x, 384, { plano: true, janela: 'chao', espelhar: i > 1, luzes: [[16, 0, 24]] })); O('tapete_porta', X, 380, { plano: true, luzes: [[17, 2, 52]] });

    const N = (id, char, x, y, dir, fala, ex) => Object.assign({ id, char, x, y, dir, fala }, ex);
    const npcs = [N('youssef', 'youssef', 428, 136, 'down', 'youssef', { raio: 40, tarefa: 'limpar', limpa: [4, -2, 9, 1, 40] }), N('g_rec', 'recepcionista', 102, 110, 'down', 'recepcionista', { raio: 40, tarefa: 'ler' }),
      N('g_coz', 'cozinheiro', 376, 120, 'down', 'g_coz', { raio: 34, rota: [[376, 120, 3000], [486, 120, 2200]], vel: 26 }), N('g_gar', 'garcom', 556, 200, 'down', 'g_gar', { tarefa: 'servir', vel: 34, rota: [[556, 200, 1200], [432, 200, 1400], [432, 292, 1600], [432, 200, 200]] }),
      N('g_men', 'menestrel', 84, 330, 'down', 'g_men', { tarefa: 'tocar', raio: 30 }), N('g_arq', 'arqueira', 470, 216, 'down', 'g_av', { tarefa: 'beber' }), N('g_mag', 'mago', 522, 216, 'down', 'g_av', { tarefa: 'ler' }), N('g_cav', 'cavaleira', 496, 276, 'up', 'g_av', { tarefa: 'conversar' }),
      N('g_lad', 'ladino', 470, 294, 'down', 'g_av', { tarefa: 'beber' }), N('g_p1', 'aldeao2', 522, 294, 'down', 'patrono', { tarefa: 'beber' }), N('g_p3', 'nortenho1', 560, 326, 'left', 'g_av', { tarefa: 'beber' }),
      N('g_fer', 'ferreiro', 484, 367, 'right', 'g_fer', { tarefa: 'limpar', limpa: [12, -15, 3, 5, 3] }), N('g_nov', 'mercador', 180, 112, 'up', 'g_novato', { rota: [[180, 112, 5200], [196, 190, 600], [150, 190, 1600], [196, 190, 400]], vel: 26 }), N('g_var', 'aldeao', 366, 318, 'left', 'g_var', { tarefa: 'varrer', rota: [[366, 318, 3600], [360, 356, 3600]], vel: 20 })];
    Object.keys(VA.CLASSES).filter((c) => c !== est.classe).forEach((c, i) => { const [x, y, d] = LUGAR[i]; npcs.push(N(c, c, x, y, d, 'heroi_' + c)); });
    return { nome: 'Guilda Speratum', w: W, h: Hh, chao: m, objetos, npcs: npcs.filter((n) => VA.PERSONAGENS[n.char] || VA.CLASSES[n.char]), escuro: 'interno', pintura: { id: 'g_salao', tela: () => A.dentroDeCasa(m, true, A.CASA_GUILDA) },
      gatilhos: [{ tipo: 'saida', x: X - 20, y: 374, w: 40, h: 12, alvo: ['tryburg', 'guilda_porta'] }, { tipo: 'porta', x: 555, y: 84, w: 24, h: 16, alvo: ['quartos', 'escada'] }, { tipo: 'porta', x: X - 14, y: 72, w: 28, h: 16, alvo: ['treino', 'porta'] }],
      spawns: { inicio: { x: X, y: 330, dir: 'up' }, porta: { x: X, y: 356, dir: 'up' }, escada: { x: 567, y: 148, dir: 'down' }, treino: { x: X, y: 108, dir: 'down' } } };
  }
  const troca = (id, faz) => { const velho = VA.mapas[id]; VA.mapas[id] = (est) => (nova(est) ? faz(velho, est) : velho(est)); };
  troca('guilda', (velho, est) => salao(est));
  troca('quartos', (velho, est) => { const d = velho(est), chao = d.chao; d.nome = 'Quartos da Guilda'; d.pintura = { id: 'g_quartos', tela: () => A.dentroDeCasa(chao, true, A.CASA_GUILDA) }; return d; });
  troca('tryburg', (velho, est) => {
    const d = velho(est); d.objetos = d.objetos.filter((o) => o.tex !== 'v_treino');
    const o = d.objetos.find((q) => q.tex === 'v_speratum'); Object.assign(o, { tex: 'g_fachada', x: 488, solido: [226, 42], grande: 100, luzes: [[46, 176, 40], [110, 176, 40], [17, 117, 26], [65, 117, 26], [92, 117, 26], [141, 117, 26], [24, 178, 32], [132, 178, 32], [28, 82, 24], [130, 82, 24], [189, 170, 60], [78, 69, 44]] });
    d.gatilhos = d.gatilhos.filter((g) => !(g.alvo && g.alvo[0] === 'treino')); return d;
  });
  // O pátio: mesmos lugares de treino de antes (espantalhos, círculo de invocação, cristal), agora dentro da guilda.
  troca('treino', (velho, est) => {
    if (VA.campo.pronto(est)) return VA.campo.patio(velho(est));
    const d = velho(est), W = d.w * 16, m = VA.pintor.grade(d.w, d.h, 'g'), caixa = (...a) => VA.pintor.caixa(m, ...a); d.nome = 'Pátio de Treino da Guilda';
    caixa(1, 2, 26, 5, 'k'); caixa(1, 18, 26, 18, 'k'); caixa(11, 5, 16, 19, 'k'); caixa(2, 14, 25, 15, 'k'); caixa(3, 6, 9, 12, 'd'); caixa(18, 6, 24, 12, 'd'); // calçada em cruz e as duas arenas de terra
    const letra = (x, y) => (m[y >> 4] || [])[x >> 4];
    d.objetos = d.objetos.filter((o) => {
      if (/arvore|pinho/.test(o.tex)) return o.y < 330 && (o.x < -6 || o.x > W + 6 || o.y < 0); // a mata fica só do lado de fora
      if (/palicada/.test(o.tex) || (o.tex === 'tocha_pe' && o.y < 100)) return false; // os lampiões da galeria iluminam o fundo
      if (/^(cerca_h|v_cerca)$/.test(o.tex) && o.y < 90) return false; // no fundo, quem fecha as arenas é a galeria
      if (/moita|pedra|pedrinha|v_cog/.test(o.tex)) return o.y > 100 && [[0, 0], [-14, 0], [14, 0], [0, 10], [0, -10]].every(([a, b]) => letra(o.x + a, o.y + b) === 'g');
      return !(o.tex === 'v_feno' || o.tex === 'alvo_arco' || o.y < 60); // feno e alvos agora ficam na galeria
    });
    d.objetos.push({ tex: 'g_galeria', x: W / 2, y: 90, solidos: [[0, 60, 464, 36]], luzes: [[74, 62, 40], [154, 62, 40], [312, 62, 40], [392, 62, 40]] });
    for (let y = 104; y <= 312; y += 16) [2, W - 2].forEach((x) => d.objetos.push({ tex: 'g_murol', x, y, solido: [12, 16] }));
    d.objetos.push({ tex: 'g_soleira', x: W / 2, y: 335, plano: true, luzes: [[19, 28, 60]] }, { tex: 'g_costas', x: W / 2, y: 418, solidos: [[0, 0, 312, 30], [348, 0, 312, 30]] });
    [[190, 304], [258, 304]].forEach(([x, y]) => d.objetos.push({ tex: 'vaso', x, y, solido: [10, 5] }));
    d.npcs.push({ id: 'g_t1', char: 'cavaleira', x: 104, y: 150, dir: 'left', fala: 'g_av', tarefa: 'treinar' }, { id: 'g_t2', char: 'arqueira', x: 160, y: 262, dir: 'right', fala: 'g_av', tarefa: 'conversar' });
    d.letras = m; d.pintura = { id: 'g_treino', tela: () => VA.pintor.pintar('g_treino', m, 'lago') };
    d.gatilhos.forEach((g) => { if (g.alvo && g.alvo[0] === 'tryburg') g.alvo = ['guilda', 'treino']; }); return d;
  });

  // ---------- conversas ----------
  const REC = (t, op) => F('recepcionista', 'Dalila', t, op), um = (L) => L[(Math.random() * L.length) | 0];
  const MISSOES = [
    ['O mosteiro em ruínas', 'templario', 'Um mapa velho, dobrado em quatro. "Preciso de braços, pedra e fé. O sino ainda está lá em cima. Alguém o tocou ontem."'],
    ['A guarda do rei', 'paladina', 'Selo real. "Procura-se cavaleira com cachorro. O cachorro é indispensável."'],
    ['O profeta do norte', 'barbaro', 'Garranchos em carvão. "O povo daqui reza para o gigante de machado que venceu o Carrasco. Venham ver isso."'],
    ['O navio de caveira vermelha', 'pirata', 'O papel cheira a sal. "Visto três noites seguidas, sempre à mesma hora, sempre sem ninguém no leme."'],
    ['A mina que canta', 'anao', 'Talhado numa lasca de pedra. "Os desenhos na parede da mina mudaram, Tokinho. Tem uma sexta figura agora. Volta pra casa."'],
  ];
  Object.assign(H.falas, {
    recepcionista: async () => {
      const v = await VA.ui.falar([REC('Boas-vindas à Guilda Speratum, {nome}! Eu sou a Dalila. Eu cuido das missões, das reclamações e do Youssef.', [{ t: 'O que tem aqui de novo?', v: 1 }, { t: 'Tem missão pra gente?', v: 2 }, { t: 'Só passando', v: 0 }])]);
      if (v === 1) return VA.ui.falar([REC('A porta do meio dá no pátio de treino. O Mestre Hálvar mudou pra cá com espantalho e tudo.'), REC('Aqui do lado fica a sala de descanso. Mais para baixo, junto do palco, tem o restaurante do Bastião.'), REC('O bar é do Youssef, a escada leva aos quartos, e o palco é de quem tiver coragem.'), REC('A cerveja da casa é por conta da casa. A segunda, não.')]);
      if (v === 2) return VA.ui.falar([REC('Missão da guilda, ainda não. A próxima é das grandes, e o Youssef quer ler tudo antes de entregar pra vocês.'), REC('No quadro tem cinco pedidos, um para cada um de vocês. São assuntos particulares. Eu só li por cima.'), REC('Descansem um pouco. Quando chegar a hora, eu chamo.')]);
      return VA.ui.falar([REC('Se precisar, é só tocar o sininho. Uma vez. O Jack tocou quarenta.')]);
    },
    g_mural: async () => {
      const v = await VA.ui.falar([{ c: null, n: 'Quadro de missões', t: 'O espaço da missão principal está vazio: "Aguardem. Assinado, Dalila." Embaixo, cinco papéis, cada um com o nome de um herói.', op: [...MISSOES.map((q, i) => ({ t: q[0], v: i + 1 })), { t: 'Fechar', v: 0 }] }]); if (!v) return null;
      const q = MISSOES[v - 1]; VA.sfx('pagina'); return VA.ui.falar([q[2], `No rodapé: "Aos cuidados de ${VA.CLASSES[q[1]].curto}". Essa história ainda vai começar.`]);
    },
    g_placar: () => VA.ui.falar(['Um quadro-negro com os heróis da casa. Os cinco estão empatados em primeiro.', 'Alguém escreveu "TROY" em sexto, com um coração.']),
    g_arquivo: () => VA.ui.falar(['Fichas de aventureiros, contratos e uma pasta grossa: "Coisas que o Ragnar quebrou".']),
    g_mesa: () => VA.ui.falar(['A mesa do grupo. Um mapa de Vanae aberto, cinco canecas e um lugar que sempre fica vazio.']),
    g_armadura: () => VA.ui.falar(['Armadura da guilda, para empréstimo. "Devolver sem flechas", diz a etiqueta.']),
    g_lobo: () => VA.ui.falar(['Uma máscara do Alfa, talhada em madeira. Os olhos roxos são de vidro. Pelo menos é o que dizem.']),
    g_av: () => VA.ui.falar([F(null, 'Aventureiro', um(['Vocês são os cinco do cais? Eu cantei junto naquela noite. Nem sei por quê.', 'O meu treino é achar um gato perdido. Já faz três semanas. O gato está ganhando.', 'Nome bonito, Speratum. "O que se espera." Eu espero o jantar.', 'Vim de Riverwood só pra me inscrever. A Laysa assinou minha carta.']))]),
    g_coz: () => VA.ui.falar([F('cozinheiro', 'Bastião', um(['Hoje tem ensopado. Amanhã também. É o mesmo ensopado.', 'O cachorro de vocês já comeu três linguiças. Eu dei duas.']))]),
    g_gar: () => VA.ui.falar([F('garcom', 'Tessa', um(['Licença, licença, caneca passando!', 'Mesa quatro pediu silêncio. Mesa três pediu música. Adivinha quem ganhou.']))]),
    g_men: () => VA.ui.falar([F('menestrel', 'Lírio', um(['Vim lá de Porto Cinza! Aqui eu posso cantar alto sem ter que varrer neve.', 'Estou compondo "Os Cinco do Cais". Só falta rimar "Tokinho".']))]),
    g_fer: () => VA.ui.falar([F('ferreiro', 'Ferreiro', 'Eu afio, eu desamasso, eu não pergunto de quem é o sangue.')]),
    g_novato: () => VA.ui.falar([F('mercador', 'Novato', um(['Qual missão é a mais fácil? ...Tem alguma sem monstro? ...Sem escada?', 'Eu leio o quadro todo dia. Um dia eu pego um papel.']))]),
    g_var: () => VA.ui.falar([F('aldeao', 'Morador', 'Varri este chão ontem. Aí o Ragnar entrou.')]),
  });

  // primeira vez no salão novo, logo depois do prólogo
  VA.estreiaGuilda = async function (cena) {
    if (!cena || cena.mapaId !== 'guilda' || !nova(VA.estado) || VA.estado.flags.guildaVista) return; VA.estado.flags.guildaVista = true;
    cena.travado = true; const cam = cena.cameras.main, vai = async (x, y) => { cam.pan(x, y, 1100, 'Sine.easeInOut'); await VA.esperar(1200); }; cam.stopFollow();
    const Y = (t) => F('youssef', 'Youssef', t);
    await VA.ui.falar([Y('Três semanas de martelo, serrote e palavrão. Podem olhar. Olhar é de graça.')]);
    await vai(508, 120); await VA.ui.falar([Y('Ali é a recepção, com a Dalila. E o quadro de missões, que já encheu.')]);
    await vai(672, 110); await VA.ui.falar([Y('O pátio do Hálvar agora é parede com parede. Ouço espada batendo até dormindo.')]);
    await VA.apresentarAla(vai, Y); await vai(808, 140); await VA.ui.falar([Y('E o bar. O bar ninguém mexe. O bar é MEU. Bem-vindos à Guilda Speratum.')]);
    await vai(cena.player.x, cena.player.y); cam.startFollow(cena.player, true, 0.12, 0.12); cena.travado = false; VA.salvar();
  };
})();
