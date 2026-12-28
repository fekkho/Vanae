// VANAE — a ala nova da Guilda Speratum (depois do prólogo), à esquerda do salão:
//   em cima, a sala de descanso, colada na recepção da Dalila (lareira, sofás e as camas onde dormem os que não acordam)
//   embaixo, o restaurante do Bastião, com o palco do bardo, a cozinha e o alçapão do porão
// O salão antigo (js/guilda.js) continua igual: aqui ele só é empurrado DX pixels para a direita.
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, T = VA.TILES || VA.T, D = VA.desenho, A = VA.arte34;
  const { R, linha, circulo, elipse, textoPixel, tela } = D, { bola, bloco, sombra, tom, MAD, PEN, OURO } = A, ruido = VA.pintor.ruido;
  const DX = 368, LARG = 61, ALT = 33, BORDA = '#2a1822', CREME = ['#a89cb0', '#c4bac8', '#dcd4e0', '#eee8f0', '#ffffff'];
  const VINHO = ['#4a1a30', '#6e2a42', '#963e54', '#b85c68', '#dc8e8c'], ROXO = ['#2e1c48', '#46306e', '#624690', '#8060ae', '#b498dc'];
  const TIJ = ['#5a2e28', '#7e4434', '#a05c42', '#bc7852', '#d89c70'];
  VA.alaGuilda = { DX, CAMAS: [[44, 132], [104, 132], [164, 132]], ALCAPAO: [184, 274], MESAS: [[98, 394], [244, 394], [98, 466], [244, 466]], MEIO: 171 }; // lugares usados pela história (js/ato1.js)

  // ==================== desenhos ====================
  // um pixel de folga em volta: assim o contorno escuro sai inteiro, também dos lados
  const obj = (w, h, fn, borda) => A.obj(w + 2, h + 2, (g) => { g.save(); g.translate(1, 1); fn(g); g.restore(); }, borda);
  const almofada = (g, x, y, p) => { bola(g, x, y, 6, 5, p); R(g, p[4], x - 3, y - 3, 3, 1); };
  const sofa = (p, q) => obj(70, 38, (g) => {
    sombra(g, 35, 35, 31, 2); [8, 58].forEach((x) => R(g, MAD[0], x, 32, 4, 4));
    for (let y = 2; y < 20; y++) for (let x = 6; x < 64; x++) { const c = y < 4 && (x < 8 || x > 61); if (!c) R(g, tom(p, 0.72 - y / 40 - (x % 19 === 6 ? 0.2 : 0), x, y), x, y); } R(g, p[4], 8, 2, 54, 1); // encosto
    [[12, 9], [31, 9], [50, 9]].forEach(([x, y]) => { R(g, p[0], x + 3, y); R(g, OURO[3], x + 3, y); });
    [9, 35].forEach((x) => { for (let y = 19; y < 28; y++) for (let a = 0; a < 26; a++) R(g, tom(p, 0.82 - (y - 19) / 16 - (a === 0 || a === 25 ? 0.3 : 0), x + a, y), x + a, y); R(g, p[4], x + 1, 19, 24, 1); });
    R(g, p[1], 6, 28, 58, 5); R(g, p[0], 6, 32, 58, 1); [2, 60].forEach((x) => { bloco(g, x, 12, 8, 21, p); R(g, p[4], x + 1, 12, 6, 2); }); almofada(g, 17, 17, q); almofada(g, 53, 17, OURO);
  }, BORDA);
  const sofaCostas = (p) => obj(70, 30, (g) => { sombra(g, 35, 27, 31, 2); [6, 60].forEach((x) => R(g, MAD[0], x, 24, 4, 4)); for (let y = 3; y < 25; y++) for (let x = 3; x < 67; x++) R(g, tom(p, 0.66 - y / 46 - (x % 16 === 3 ? 0.2 : 0), x, y), x, y); R(g, p[4], 4, 3, 62, 2); R(g, OURO[2], 3, 22, 64, 1); [11, 27, 43, 59].forEach((x) => R(g, OURO[3], x, 12, 1, 1)); }, BORDA);
  const poltrona = (p) => obj(34, 38, (g) => { sombra(g, 17, 35, 13, 2); [6, 24].forEach((x) => R(g, MAD[0], x, 32, 4, 4)); bola(g, 17, 12, 12, 11, p); R(g, OURO[3], 13, 9, 1, 1); R(g, OURO[3], 21, 9, 1, 1); for (let y = 18; y < 28; y++) for (let x = 7; x < 27; x++) R(g, tom(p, 0.84 - (y - 18) / 18, x, y), x, y); R(g, p[4], 8, 18, 18, 1); R(g, p[1], 6, 28, 22, 5); [2, 25].forEach((x) => { bloco(g, x, 14, 7, 19, p); R(g, p[4], x + 1, 14, 5, 2); }); }, BORDA);
  // cama de solteiro vista de cima: cabeceira de madeira na parede, travesseiro, manta dobrada e pé da cama
  const cama = (p) => obj(34, 64, (g) => {
    sombra(g, 17, 61, 15, 2); for (let y = 3; y < 16; y++) for (let x = 1; x < 33; x++) { if (y < 6 && (x < 4 || x > 29)) continue; R(g, tom(MAD, 0.72 - (y > 12 ? 0.3 : 0) - (x % 8 === 0 ? 0.24 : 0), x, y), x, y); } R(g, MAD[4], 4, 3, 26, 1); [1, 29].forEach((x) => { bloco(g, x, 4, 4, 56, MAD); circulo(g, x + 1, 3, 2, OURO[2]); R(g, OURO[4], x + 1, 2); }); circulo(g, 17, 9, 3, p[1]); circulo(g, 17, 9, 2, p[3]);
    for (let y = 14; y < 57; y++) for (let x = 5; x < 29; x++) R(g, tom(CREME, 0.66 - (ruido(x, y, 6, 3) - 0.5) * 0.3 - (x > 26 ? 0.2 : 0), x, y), x, y);
    for (let y = 17; y < 29; y++) for (let x = 6; x < 28; x++) { if ((y < 18 || y > 27) && (x < 8 || x > 25)) continue; R(g, y === 28 ? CREME[0] : tom(CREME, 1 - (y - 17) / 26 - Math.abs(x - 16) / 60, x, y), x, y); } for (let y = 42; y < 57; y++) for (let x = 5; x < 29; x++) R(g, tom(p, 0.72 - (y - 42) / 40 - (x % 6 === 2 ? 0.12 : 0), x, y), x, y); R(g, p[0], 5, 41, 24, 1); R(g, '#f0e4cc', 5, 45, 24, 1); bloco(g, 1, 56, 32, 5, MAD);
  }, BORDA);
  // biombo de três folhas, entre as camas e os sofás
  const biombo = obj(50, 50, (g) => { sombra(g, 25, 47, 22, 2); [[1, 4], [17, 1], [33, 4]].forEach(([x, y], i) => { bloco(g, x, y, 16, 44, MAD); for (let b = y + 3; b < y + 39; b++) for (let a = x + 2; a < x + 14; a++) R(g, tom(CREME, 0.7 - (i === 1 ? 0 : 0.2) - (b - y) / 130, a, b), a, b); linha(g, x + 8, y + 36, x + 7, y + 14, '#7a5a8a'); [[7, 13], [10, 18], [5, 21], [9, 26]].forEach(([a, b], k) => { circulo(g, x + a, y + b, 2, ROXO[2 + (k % 2)]); R(g, ROXO[4], x + a, y + b - 1); }); R(g, MAD[1], x + 2, y + 39, 12, 1); }); }, BORDA);
  // tapetes compridos
  const passadeira = (w, h, p) => { const { c, g } = tela(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const b = Math.min(x - 3, y, w - 4 - x, h - 1 - y); if (b < 0 && y % 3 === 2) continue; const l = Math.abs((x % 20) - 10) + Math.abs(y - (h >> 1)); R(g, b < 0 ? CREME[1] : b < 2 ? p[0] : b < 4 ? OURO[2] : l < 3 ? OURO[3] : l < 6 ? p[3] : p[2 - ((x >> 1) + y) % 2 * 0], x, y); } return c; };
  // coluna de madeira que separa os ambientes, com pé de pedra
  const pilar = obj(26, 102, (g) => { sombra(g, 13, 98, 11, 2); for (let y = 8; y < 88; y++) for (let x = 5; x < 21; x++) R(g, tom(MAD, 0.86 - Math.abs(x - 10) / 15 + (ruido(x * 1.4, y * 0.2, 4, 7) - 0.5) * 0.34, x, y), x, y); bloco(g, 1, 0, 24, 6, MAD); bloco(g, 3, 6, 20, 5, MAD); [22, 70].forEach((y) => { R(g, OURO[1], 4, y, 18, 4); R(g, OURO[3], 4, y, 18, 1); }); for (let y = 30; y < 62; y++) { const l = y > 54 ? 6 - (y - 54) : 6; for (let x = 13 - l; x < 13 + l; x++) R(g, tom(ROXO, 0.6 - (x - 8) / 40, x, y), x, y); } R(g, OURO[3], 7, 30, 12, 1); circulo(g, 13, 41, 3, OURO[3]); circulo(g, 13, 41, 1, ROXO[1]); bloco(g, 3, 86, 20, 6, PEN); bloco(g, 1, 91, 24, 8, PEN); }, BORDA);
  // palco com cortina, tablado e luzinhas
  const palco = obj(112, 92, (g) => {
    for (let y = 8; y < 56; y++) for (let x = 6; x < 106; x++) R(g, tom(VINHO, 0.42 + Math.sin(x * 0.62) * 0.24 - (y - 8) / 150, x, y), x, y);
    A.solto(g, (g) => { circulo(g, 56, 33, 12, OURO[1]); circulo(g, 56, 33, 11, OURO[3]); circulo(g, 56, 33, 9, VINHO[1]); R(g, OURO[4], 59, 26, 2, 13); R(g, OURO[4], 60, 26, 4, 2); R(g, OURO[4], 63, 28, 2, 3); circulo(g, 57, 39, 2, OURO[4]); });
    for (let y = 55; y < 76; y++) for (let x = 4; x < 108; x++) { const u = Math.round((x - 56) * (1 - (y - 55) / 110) + 200) % 10, luz = Math.max(0, 1 - Math.hypot((x - 56) / 34, (y - 66) / 11)); R(g, tom(MAD, 0.62 + luz * 0.34 - (u === 0 ? 0.3 : 0) + (ruido(x, y * 0.4, 5, 9) - 0.5) * 0.2 - (y < 58 ? 0.25 : 0), x, y), x, y); }
    A.solto(g, (g) => { [[6, 1], [92, -1]].forEach(([x0, s]) => { for (let y = 10; y < 70; y++) { const w = y < 44 ? 14 - ((y - 10) >> 2) : y < 48 ? 5 : 6 + ((y - 48) >> 2), a = s > 0 ? x0 : 106 - w; for (let x = a; x < a + w; x++) R(g, tom(VINHO, 0.66 + Math.sin(x * 1.1) * 0.24 - y / 300, x, y), x, y); if (y > 43 && y < 48) R(g, OURO[y === 44 ? 4 : 2], a, y, w, 1); } }); });
    A.solto(g, (g) => { for (let x = 4; x < 108; x++) { const f = Math.abs(((x - 4) % 13) - 6), h = 14 - f; for (let y = 3; y < 3 + h; y++) R(g, tom(VINHO, 0.86 - f / 11 - (y - 3) / 60, x, y), x, y); R(g, OURO[3], x, 3 + h, 1, 2); } });
    [0, 104].forEach((x) => { bloco(g, x, 2, 8, 78, MAD); circulo(g, x + 4, 3, 3, OURO[2]); circulo(g, x + 3, 2, 1, OURO[4]); R(g, OURO[2], x, 14, 8, 2); R(g, OURO[2], x, 66, 8, 2); });
    for (let y = 76; y < 90; y++) for (let x = 0; x < 112; x++) R(g, tom(MAD, 0.4 - (x % 14 === 0 ? 0.3 : 0) - (y > 86 ? 0.2 : 0), x, y), x, y); R(g, MAD[4], 0, 75, 112, 1); R(g, OURO[2], 0, 77, 112, 1); for (let x = 8; x < 112; x += 12) { circulo(g, x, 82, 3, 'rgba(255,220,130,0.35)'); circulo(g, x, 82, 2, OURO[3]); R(g, '#fffbe0', x - 1, 81); }
  }, BORDA);
  // alçapão pequeno: fechado e aberto, do mesmo tamanho
  const tampa = obj(30, 18, (g) => { bloco(g, 0, 0, 30, 18, PEN); for (let y = 2; y < 16; y++) for (let x = 2; x < 28; x++) { const u = (x - 2) % 7; R(g, tom(MAD, 0.64 - (u === 6 ? 0.36 : u === 0 ? -0.16 : 0) + (ruido(x, y * 0.3, 4, 5) - 0.5) * 0.3, x, y), x, y); } [4, 11].forEach((y) => { R(g, '#3c3a4a', 2, y, 26, 2); R(g, '#7a88a2', 2, y, 26, 1); [5, 12, 18, 25].forEach((x) => R(g, '#c8d4de', x, y)); }); circulo(g, 15, 9, 2, OURO[1]); circulo(g, 15, 8, 2, OURO[3]); R(g, MAD[1], 15, 8); }, BORDA);
  const aberto = obj(30, 18, (g) => { bloco(g, 0, 0, 30, 18, PEN); R(g, '#120a12', 2, 2, 26, 14); for (let k = 0; k < 4; k++) R(g, MAD[Math.max(0, 3 - k)], 5 + k, 3 + k * 3, 20 - k * 2, 2); }, BORDA);
  const mesinhaCha = obj(46, 28, (g) => { sombra(g, 23, 25, 19, 2); [6, 37].forEach((x) => R(g, MAD[1], x, 14, 3, 11)); elipse(g, 23, 13, 21, 8, MAD[1]); elipse(g, 23, 11, 21, 8, MAD[3]); elipse(g, 23, 11, 18, 6, MAD[2]); A.solto(g, (g) => { bola(g, 18, 8, 5, 4, ['#3a6aa8', '#5a8cc8', '#8ab4e0', '#b8d8f0', '#f0faff']); R(g, '#8ab4e0', 23, 6, 3, 1); R(g, '#f0faff', 17, 3, 2, 1); [[30, 12], [12, 14]].forEach(([x, y]) => { R(g, '#f4ecf0', x, y, 5, 3); R(g, '#9a5a30', x + 1, y, 3, 1); }); }); }, BORDA);
  const tapeteSala = (() => { const w = 132, h = 72, { c, g } = tela(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const b = Math.min(x, y, w - 1 - x, h - 1 - y); if ((x < 2 || x > w - 3) && y % 4 > 1) continue; const l = Math.abs((x % 22) - 11) + Math.abs((y % 18) - 9); R(g, b < 3 ? VINHO[0] : b < 5 ? OURO[2] : b < 8 ? VINHO[1] : l < 2 ? OURO[3] : l < 5 ? VINHO[3] : l === 9 ? VINHO[1] : VINHO[2], x, y); } return c; })();
  const placa = (txt, w) => obj(w, 20, (g) => { [6, w - 8].forEach((x) => R(g, OURO[1], x, 0, 2, 5)); bloco(g, 0, 4, w, 15, MAD); R(g, MAD[0], 2, 6, w - 4, 11); textoPixel(g, txt, w >> 1, 9, OURO[4]); }, BORDA);
  const vasoAlto = obj(26, 46, (g) => { sombra(g, 13, 43, 9, 2); [[13, 4], [6, 10], [20, 11], [9, 18], [18, 19], [13, 14]].forEach(([x, y], i) => { linha(g, 13, 32, x, y, '#3c6a34'); bola(g, x, y, 5, 4, ['#1f5034', '#2f7440', '#469a48', '#6cba52', '#a0d870'], i); }); bloco(g, 6, 30, 14, 5, TIJ); bloco(g, 8, 34, 10, 9, TIJ); }, BORDA);
  // fogão de tijolo com coifa, panelão e a boca do fogo
  const fogao = obj(76, 84, (g) => {
    sombra(g, 38, 81, 35, 2); for (let y = 0; y < 34; y++) { const l = 16 + Math.round(y * 0.55); for (let x = 38 - l; x < 38 + l; x++) R(g, tom(TIJ, 0.7 - (x - 38) / 90 - (y % 6 === 5 || (x + ((y / 6) | 0) * 5) % 10 === 0 ? 0.3 : 0), x, y), x, y); } bloco(g, 2, 33, 72, 6, MAD); R(g, OURO[2], 3, 38, 70, 1);
    R(g, '#2a1620', 8, 39, 60, 14); for (let y = 53; y < 80; y++) for (let x = 3; x < 73; x++) R(g, tom(TIJ, 0.56 - (y % 7 === 6 || (x + ((y / 7) | 0) * 6) % 12 === 0 ? 0.3 : 0) + (ruido(x, y, 5, 3) - 0.5) * 0.2, x, y), x, y); bloco(g, 0, 50, 76, 6, PEN);
    for (let y = 60; y < 79; y++) { const l = y < 68 ? Math.round(14 * Math.sqrt(1 - ((68 - y) / 8.4) ** 2)) : 14; R(g, '#180c12', 38 - l, y, l * 2, 1); } R(g, '#5a1c14', 26, 75, 24, 4);
    A.solto(g, (g) => { bola(g, 26, 45, 12, 8, PEN); R(g, PEN[1], 14, 40, 25, 3); R(g, PEN[4], 15, 40, 23, 1); elipse(g, 26, 40, 10, 1, '#c86a30'); bola(g, 54, 47, 8, 5, ['#6a3418', '#94501f', '#bc7430', '#dc9c4c', '#f4c87c']); R(g, '#3c3a4a', 61, 45, 9, 2); });
  }, BORDA);
  const armario = obj(66, 60, (g) => { sombra(g, 33, 57, 29, 2); bloco(g, 2, 2, 62, 54, MAD); R(g, MAD[0], 5, 5, 56, 28); [18, 32].forEach((y) => { R(g, MAD[3], 5, y, 56, 2); }); [[11, '#f4ecf0'], [22, '#8ab4e0'], [33, '#f4ecf0'], [44, '#e8a0a0'], [55, '#f4ecf0']].forEach(([x, c]) => { circulo(g, x, 12, 5, D.tom(c, 0.75)); circulo(g, x, 12, 4, c); circulo(g, x, 12, 2, D.tom(c, 0.88)); }); [[9, '#c85a3c'], [19, '#f0c454'], [29, '#5cb04c'], [39, '#8a5c38'], [49, '#e8e0f0']].forEach(([x, c]) => { R(g, '#a8ccd8', x, 23, 8, 9); R(g, c, x + 1, 26, 6, 6); R(g, MAD[2], x, 21, 8, 2); }); [[6, 36], [34, 36]].forEach(([x, y]) => { bloco(g, x, y, 26, 17, MAD); R(g, OURO[3], x === 6 ? x + 21 : x + 3, y + 8, 2, 3); }); }, BORDA);
  const balcaoCoz = obj(126, 44, (g) => {
    sombra(g, 63, 41, 60, 2); for (let y = 18; y < 40; y++) for (let x = 3; x < 123; x++) { const u = x % 20; R(g, tom(MAD, 0.5 - (u === 0 ? 0.3 : u === 1 ? -0.22 : 0) - (y < 21 ? 0.2 : 0) - (y > 36 ? 0.2 : 0), x, y), x, y); } for (let x = 13; x < 120; x += 20) { circulo(g, x, 29, 4, '#7a3428'); circulo(g, x, 29, 3, '#b8543c'); R(g, '#fdeaa0', x - 1, 27, 2, 5); }
    for (let y = 8; y < 18; y++) for (let x = 0; x < 126; x++) R(g, tom(PEN, 0.7 - (y - 8) / 26 + (ruido(x, y, 8, 5) - 0.5) * 0.3, x, y), x, y); R(g, PEN[4], 0, 8, 126, 1); R(g, PEN[0], 0, 17, 126, 1);
    A.solto(g, (g) => { bloco(g, 10, 9, 26, 6, MAD); [[15, '#f08a34'], [20, '#f08a34'], [25, '#5cb04c'], [30, '#f0d070']].forEach(([x, c]) => R(g, c, x, 8, 4, 3)); R(g, '#dce4f0', 40, 6, 3, 9); R(g, MAD[1], 40, 2, 3, 5); [[56, 11], [70, 11], [84, 11]].forEach(([x, y]) => { bola(g, x, y, 6, 4, ['#7a4a30', '#a0683c', '#c48a50', '#e0b070', '#f8dca0']); elipse(g, x, y - 2, 5, 1, '#c8602c'); R(g, '#f0a050', x - 2, y - 3, 2, 1); R(g, '#6cb848', x + 1, y - 2, 2, 1); }); circulo(g, 108, 10, 5, OURO[1]); circulo(g, 108, 9, 4, OURO[3]); R(g, OURO[4], 107, 4, 2, 2); });
  }, BORDA);
  const tigela = obj(14, 9, (g) => { bola(g, 7, 4, 6, 4, ['#7a4a30', '#a0683c', '#c48a50', '#e0b070', '#f8dca0']); elipse(g, 7, 2, 5, 1, '#c8602c'); R(g, '#f0a050', 4, 1, 2, 1); R(g, '#6cb848', 8, 2, 2, 1); }, BORDA);
  const lousa = obj(34, 40, (g) => { bloco(g, 0, 0, 34, 38, MAD); R(g, '#22303a', 3, 3, 28, 32); textoPixel(g, 'HOJE', 17, 6, OURO[4]); [16, 21, 26].forEach((y, i) => { R(g, ['#f0a050', '#8ab4e0', '#a0d870'][i], 6, y, 3, 3); R(g, '#c8d4d0', 12, y + 1, [15, 12, 14][i], 1); }); }, BORDA);

  const construir = VA.construirArte;
  VA.construirArte = function () {
    if (VA.arte) return VA.arte; const a = construir();
    Object.assign(a.objetos, { gl_sofa: sofa(VINHO, ROXO), gl_sofac: sofaCostas(VINHO), gl_poltrona: poltrona(ROXO), gl_cama0: cama(VINHO), gl_cama1: cama(ROXO), gl_cama2: cama(['#1c4038', '#2c5e4c', '#428266', '#66a684', '#a4d4b0']), gl_biombo: biombo, gl_pass0: passadeira(126, 26, VINHO), gl_pass1: passadeira(170, 28, ROXO), gl_pilar: pilar, gl_palco: palco, gl_aberto: aberto, gl_mesinha: mesinhaCha, gl_tapete: tapeteSala, gl_placad: placa('DESCANSO', 58), gl_placar: placa('RESTAURANTE', 74), gl_vaso: vasoAlto, gl_fogao: fogao, gl_armario: armario, gl_balcao: balcaoCoz, gl_tampa: tampa, gl_tigela: tigela, gl_lousa: lousa });
    return a;
  };
  Object.assign(VA.FOGO, { gl_fogao: [[38, 78, 'm', 'fogo']] });

  // ==================== mapa ====================
  const antes = VA.mapas.guilda;
  VA.mapas.guilda = function (est) {
    const d = antes(est), f = est.flags; if (!(f && f.prologo)) return d;
    if (f.ala !== 2) { f.ala = 2; if (est.mapa === 'guilda') { est.x = 304 + DX; est.y = 330; } } // a guilda mudou de tamanho: quem salvou lá dentro volta para a entrada
    // --- o salão antigo, empurrado para a direita ---
    d.objetos.forEach((o) => { o.x += DX; if (o.ax !== undefined) o.ax += DX; });
    d.npcs.forEach((n) => { n.x += DX; if (n.rota) n.rota = n.rota.map(([x, y, p]) => [x + DX, y, p]); });
    d.gatilhos.forEach((g) => { g.x += DX; }); for (const k in d.spawns) d.spawns[k].x += DX;
    const m = Array.from({ length: ALT }, () => Array(LARG).fill(T.VAZIO)), k0 = DX / 16;
    d.chao.forEach((l, y) => l.forEach((t, x) => { m[y][x + k0] = t; }));
    // --- a ala nova: descanso (linhas 5 a 11) e restaurante (16 a 30), abertos para o salão ---
    for (let x = 1; x <= k0; x++) { for (let y = 0; y < 4; y++) m[y][x] = T.PAREDE; m[4][x] = T.PAREDE_BASE; for (let y = 5; y < 12; y++) m[y][x] = T.MADEIRA; m[13][x] = m[14][x] = T.PAREDE; m[15][x] = T.PAREDE_BASE; for (let y = 16; y < 31; y++) if (x < k0 || y < 23) m[y][x] = T.MADEIRA; }
    d.w = LARG; d.h = ALT; d.chao = m; d.pintura = { id: 'g_salao_ala2', tela: () => A.dentroDeCasa(m, true, A.CASA_GUILDA) };
    const O = (tex, x, y, ex) => d.objetos.push(Object.assign({ tex, x, y }, ex)), N = (id, char, x, y, dir, fala, ex) => { if (VA.PERSONAGENS[char]) d.npcs.push(Object.assign({ id, char, x, y, dir, fala }, ex)); };

    // --- sala de descanso: camas com a cabeceira na parede, biombo e o canto da lareira ---
    O('gl_placad', 104, 34, { plano: true }); [44, 164].forEach((x) => O('janela', x, 50, { plano: true, janela: 'parede', luzes: [[12, 12, 22]] }));
    VA.alaGuilda.CAMAS.forEach(([x, y], i) => O('gl_cama' + i, x, y + 8, { plano: true, solido: [30, 58], acao: 'g_cama', ay: y - 2, raio: 20, rotulo: 'Olhar' }));
    [74, 134].forEach((x) => O('mesinha', x, 100, { solido: [18, 18], luzes: [[10, 5, 44]] })); O('gl_pass0', 104, 172, { plano: true });
    O('gl_biombo', 212, 144, { solido: [46, 8] }); O('ob_estante1', 218, 84, { solido: [46, 8], acao: 'g_livros', ay: 92, raio: 18 });
    O('g_lareira', 296, 90, { solido: [74, 12], luzes: [[38, 60, 120]], acao: 'lareira', ay: 98, raio: 22 });
    O('gl_tapete', 296, 190, { plano: true }); [250, 342].forEach((x) => O('gl_poltrona', x, 148, { solido: [30, 26], acao: 'g_sofa', raio: 22, rotulo: 'Olhar' }));
    O('gl_mesinha', 296, 150, { solido: [42, 18], acao: 'g_cha', raio: 20, rotulo: 'Olhar' }); O('gl_sofac', 296, 190, { solido: [66, 20] });
    [[26, 188], [192, 190]].forEach(([x, y]) => O('gl_vaso', x, y, { solido: [14, 8] }));
    N('g_desc', 'aldeao1', 250, 150, 'down', 'g_desc', { tarefa: 'ler' });
    // pilares: separam o descanso da recepção, e o restaurante do salão
    [[376, 96], [376, 264]].forEach(([x, y]) => O('gl_pilar', x, y, { solido: [20, 12] }));

    // --- restaurante ---
    O('gl_placar', 203, 240, { plano: true });
    O('gl_fogao', 56, 280, { solido: [72, 26], luzes: [[38, 68, 100]], acao: 'g_fogao', ay: 288, raio: 18, rotulo: 'Olhar' }); O('gl_armario', 130, 272, { solido: [62, 18] });
    O('gl_balcao', 80, 336, { solido: [122, 32], luzes: [[108, 6, 50]] }); O('gl_lousa', 166, 338, { solido: [30, 10], acao: 'g_cardapio', raio: 20, rotulo: 'Ler' });
    { const [x, y] = VA.alaGuilda.ALCAPAO; O('gl_tampa', x, y, { plano: true, id: 'alcapao', acao: 'alcapao', ay: y - 4, raio: 18, rotulo: 'Descer' }); d.spawns.alcapao = { x, y: y + 12, dir: 'down' }; }
    O('gl_palco', 307, 300, { plano: true, solido: [112, 40], luzes: [[57, 60, 90], [20, 80, 30], [94, 80, 30]] });
    VA.alaGuilda.MESAS.forEach(([x, y]) => O('g_mesa', x, y, { luzes: [[46, 12, 66]] }));
    [[30, 382], [350, 398], [30, 488]].forEach(([x, y]) => O('gl_vaso', x, y, { solido: [14, 8] })); [[350, 486], [336, 490]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 8], acao: 'barril', raio: 14 }));
    [98, 184, 270].forEach((x, i) => O('janela_chao', x, 512, { plano: true, janela: 'chao', espelhar: i > 1, luzes: [[16, 0, 24]] }));
    const acha = (id) => d.npcs.find((n) => n.id === id), coz = acha('g_coz'), men = acha('g_men');
    if (coz) Object.assign(coz, { x: 84, y: 298, raio: 40, rota: [[84, 298, 3600], [46, 298, 2400], [118, 298, 2000]] }); if (men) Object.assign(men, { x: 306, y: 280, raio: 34 });
    const [m1, m2] = VA.alaGuilda.MESAS; N('g_r1', 'aldeao4', m1[0] - 26, 354, 'down', 'patrono', { tarefa: 'beber' }); N('g_r2', 'nortenho2', m2[0] + 26, 426, 'down', 'patrono', { tarefa: 'conversar' }); N('g_r3', 'pescadora', m2[0] - 26, 426, 'down', 'patrono', { tarefa: 'beber' });
    return d;
  };

  // ==================== conversas ====================
  Object.assign(H.falas, {
    g_cama: () => VA.ui.falar(['Uma cama com travesseiro macio. "Para quem chega de longe", diz a etiqueta.']),
    g_sofa: () => VA.ui.falar(['Uma poltrona funda. Quem senta nela esquece o que ia fazer.']),
    g_cha: () => VA.ui.falar(['Chá de ervas de Riverwood, ainda quente. Um bilhete: "Sirva-se. Lave a xícara. D."']),
    g_livros: () => VA.ui.falar(['Livros emprestados pela Isadora. Todos com o mesmo aviso: "Eu sei quantas páginas tem."']),
    g_desc: () => VA.ui.falar([F('aldeao1', 'Aventureiro', VA.estado.flags.a1 >= 2 ? 'Eu vim ler um pouco. Mas fico olhando para eles. Será que estão sonhando?' : 'Sentei aqui para descansar cinco minutos. Que dia é hoje?')]),
    g_fogao: () => VA.ui.falar(['O fogão do Bastião. Uma panela maior que o Tokinho borbulha devagar.']),
    g_cardapio: () => VA.ui.falar(['O cardápio de hoje: ensopado, ensopado com pão e ensopado sem pão.', VA.estado.flags.a1janta ? 'Embaixo, em letra grande: "PRECISO DE AJUDANTE. PAGO POR ESTRELA. FALE COMIGO. BASTIÃO".' : null].filter(Boolean)),
  });
  // o Youssef também apresenta a ala nova
  VA.apresentarAla = async (vai, Y) => {
    await vai(190, 140); await VA.ui.falar([Y('Aqui é a sala de descanso. Tem lareira, sofá e cama. Botas para fora do tapete, por favor.'), Y('A moça da bola de cristal é a Selka. Ela diz que vê a força das pessoas. Vale uma conversa.')]);
    await vai(190, 350); await VA.ui.falar([Y('E o restaurante. O Bastião cozinha, vocês comem, e ninguém mexe no alçapão do meu porão.')]);
  };
})();
