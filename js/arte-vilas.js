// VANAE — arte nova dos cenários antigos: Tryburg, campo de treino, Estrada da Floresta, Riverwood,
// Toca do Alfa e o interior da taverna. Mesmo jeito dos Capítulos 3 e 4 (js/arte-cap34.js).
// Quem tem o mesmo nome de antes substitui o desenho velho; os 'v_' são trocados em js/cenarios.js.
(function () {
  const VA = window.VA, D = VA.desenho, { R, linha, elipse, circulo, tela, textoPixel, tom } = D;
  const A = VA.arte34, { bola, bloco, obj, sombra, PEN, MAD, OURO, VERDE, VERD2 } = A;
  const ruido = VA.pintor.ruido;
  const BORDA = '#2a1a24', BPEDRA = '#262640';

  // tons de telhado, do escuro ao claro
  const TELHA = [
    ['#6e2a2c', '#96403a', '#bc5a46', '#d87c58', '#f0a878'], // vermelho
    ['#26406e', '#345a8e', '#4a78aa', '#6a9ac4', '#9cc4dc'], // azul
    ['#24564e', '#327264', '#46907a', '#68ae90', '#a0d0ae'], // verde
    ['#5e3c26', '#80563a', '#a27450', '#c0946a', '#deba8e'], // palha queimada
    ['#7a2f4a', '#a04660', '#c26478', '#dc8890', '#f2b4b0'], // rosa
    ['#46306e', '#624690', '#8060ae', '#a084c8', '#c8b0e0'], // roxo
  ];
  const REBOCO = ['#b89a78', '#d4b890', '#ead4aa', '#f6e6c2', '#fdf6dc'];
  const TORA = ['#4e2e20', '#74482e', '#96623c', '#b57e4e', '#d4a26c'];
  const LUZJ = ['#ffca68', '#fff0b8'];

  // telha por telha: fileiras de 5 px com a pontinha escura
  function telhado(g, cx, y0, n, larg, p, sem) {
    for (let i = 0; i < n; i++) {
      const l = larg(i), lin = (i / 5) | 0, v = i % 5;
      for (let a = -l; a < l; a++) {
        const u = (a + 200 + (lin % 2) * 4) % 8, s = ruido(lin * 9 + ((a + 200 + (lin % 2) * 4) >> 3) * 5, sem * 13, 3, 6);
        let q = s < 0.35 ? 1 : s > 0.72 ? 3 : 2;
        if (v === 4) q = 0; else if (u === 7) q = Math.max(0, q - 1); else if (v === 0) q++;
        if ((v === 3) && (u === 0 || u === 6)) q = 0;
        if (a < -l * 0.55 && q > 0 && q < 4 && v < 2) q++;
        R(g, p[Math.min(4, q)], cx + a, y0 + i);
      }
      R(g, p[4], cx - l, y0 + i, 2, 1); R(g, p[0], cx + l - 2, y0 + i, 2, 1);
    }
  }
  const beiral = (g, x, y, w) => { R(g, MAD[3], x, y, w, 1); R(g, MAD[1], x, y + 1, w, 2); g.fillStyle = 'rgba(30,14,34,0.38)'; g.fillRect(x + 4, y + 3, w - 8, 3); };
  function parede(g, x, y, w, h, tipo) {
    if (tipo === 'tora') {
      for (let k = 0; k < h; k++) { const v = k % 6; R(g, TORA[v === 0 ? 3 : v === 5 ? 0 : v === 4 ? 1 : 2], x, y + k, w, 1); if (v === 1) for (let a = 0; a < w; a += 3) if (ruido(x + a, y + k, 4, 2) > 0.55) R(g, TORA[3], x + a, y + k, 3, 1); }
      for (let k = 2; k < h; k += 6) [x, x + w - 3].forEach((a) => { R(g, TORA[4], a, y + k - 1, 3, 3); R(g, TORA[1], a + 1, y + k); });
      return;
    }
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const n = ruido(x + a, y + b, 7, 5) + (b / h) * -0.25 + 0.1 + (((a + b) % 2) * 0.05); R(g, REBOCO[n > 0.62 ? 3 : n > 0.3 ? 2 : 1], x + a, y + b); }
    [x, x + w - 3].forEach((a) => { R(g, MAD[1], a, y, 3, h); R(g, MAD[3], a, y, 1, h); }); R(g, MAD[1], x, y, w, 2);
  }
  function alicerce(g, x, y, w, h) {
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const lin = (b / 4) | 0, u = (a + (lin % 2) * 4) % 8, v = b % 4; R(g, PEN[v === 3 || u === 7 ? 0 : v === 0 ? 3 : ruido(((a + (lin % 2) * 4) >> 3) * 7, lin * 9 + y, 3, 4) > 0.5 ? 2 : 1], x + a, y + b); }
  }
  // janela acesa com venezianas e floreira
  function janelaV(g, x, y, w, h, cor, flor) {
    R(g, MAD[0], x - 1, y - 1, w + 2, h + 2); R(g, LUZJ[0], x, y, w, h); R(g, LUZJ[1], x + 1, y + 1, (w >> 1) - 1, (h >> 1) - 1); R(g, '#e8a04c', x, y + h - 2, w, 2);
    R(g, MAD[2], x + (w >> 1), y, 1, h); R(g, MAD[2], x, y + (h >> 1), w, 1);
    if (cor) [x - 5, x + w + 1].forEach((a) => { R(g, cor[1], a, y - 1, 4, h + 2); R(g, cor[3], a, y - 1, 1, h + 2); for (let k = 1; k < h; k += 3) R(g, cor[0], a + 1, y + k, 2, 1); });
    if (flor) { bloco(g, x - 3, y + h + 1, w + 6, 4, MAD); for (let k = 0; k < w + 4; k += 2) { R(g, VERDE[2 + (k % 3 ? 0 : 1)], x - 2 + k, y + h - 1 + (k % 4 ? 0 : 1), 2, 2); if (k % 4 === 0) R(g, flor[(k >> 2) % flor.length], x - 1 + k, y + h - 2, 2, 2); } }
  }
  function portaV(g, cx, base, w, h, cor) {
    elipse(g, cx, base - h + 3, (w >> 1) + 2, 6, MAD[0]); R(g, MAD[0], cx - (w >> 1) - 2, base - h + 3, w + 4, h - 3);
    for (let y = 0; y < h; y++) { const l = y < 5 ? Math.round((w / 2) * Math.sqrt(1 - ((5 - y) / 5.6) ** 2)) : w >> 1; for (let a = -l; a < l; a++) R(g, cor[(a + 40) % 4 === 0 ? 0 : (a + 40) % 4 === 1 ? 3 : 2], cx + a, base - h + y); }
    R(g, '#3c3a4a', cx - (w >> 1), base - h + 7, 5, 1); R(g, '#3c3a4a', cx - (w >> 1), base - 5, 5, 1); R(g, OURO[4], cx + (w >> 1) - 3, base - (h >> 1), 2, 2); R(g, OURO[1], cx + (w >> 1) - 3, base - (h >> 1) + 2, 2, 1);
    bloco(g, cx - (w >> 1) - 3, base - 1, w + 6, 3, PEN);
  }
  function hera(g, x, y, w, h, s) { for (let i = 0; i < w * h * 0.5; i++) { const a = (i * 7) % w, b = (i * 13 + s) % h; if (ruido(x + a, y + b, 5, s) > 0.42 + (b / h) * 0.25) { R(g, VERDE[1 + ((a + b) % 3)], x + a, y + b, 2, 2); if (i % 9 === 0) R(g, VERDE[4], x + a, y + b); } } }
  function chamine(g, x, y, h) { alicerce(g, x, y, 10, h); bloco(g, x - 1, y - 3, 12, 4, PEN); R(g, '#241a2c', x + 2, y - 3, 6, 1); }
  const lampiao = (g, x, y) => { R(g, '#3c3a4a', x, y, 4, 1); R(g, '#3c3a4a', x, y + 1, 4, 6); R(g, '#ffd070', x + 1, y + 2, 2, 4); R(g, '#fff4c8', x + 1, y + 2, 1, 2); };

  A.pecas = { TELHA, telhado, beiral, parede, alicerce, janelaV, portaV, hera, chamine, lampiao };

  // ---------- casas ----------
  // forma 0: telhado largo com uma água-furtada no meio; forma 1: frente em triângulo
  A.casaVila = (cor, tipo, forma, s) => obj(92, 102, (g) => {
    const p = TELHA[cor], v = TELHA[(cor + 2 + s) % 6], FL = [['#f08aa4', '#fdeaa0'], ['#f6f2e4', '#9a8af0'], ['#f6d85c', '#e85a6a']][s % 3], cx = 46;
    sombra(g, cx, 97, 42, 3);
    parede(g, 10, 56, 72, 40, tipo); alicerce(g, 9, 88, 74, 9);
    if (tipo === 'reboco') { [[30, 58], [60, 58]].forEach(([x]) => { R(g, MAD[1], x, 58, 3, 30); R(g, MAD[3], x, 58, 1, 30); }); if (s % 2) hera(g, 11, 62, 14, 28, s + 3); }
    chamine(g, s % 2 ? 16 : 66, forma ? 14 : 8, 26);
    if (forma) {
      telhado(g, cx, 6, 54, (i) => Math.round(5 + i * 0.72), p, s + cor);
      for (let i = 0; i < 54; i++) { const l = Math.round(5 + i * 0.72); R(g, MAD[3], cx - l - 1, 6 + i, 3, 1); R(g, MAD[1], cx + l - 2, 6 + i, 3, 1); }
      elipse(g, cx, 40, 8, 9, MAD[0]); elipse(g, cx, 40, 6, 7, LUZJ[0]); elipse(g, cx - 2, 37, 2, 3, LUZJ[1]); R(g, MAD[2], cx, 33, 1, 14); R(g, MAD[2], cx - 6, 40, 13, 1);
      beiral(g, 5, 59, 82);
    } else {
      telhado(g, cx, 14, 44, (i) => Math.round(30 + i * 0.34), p, s + cor); R(g, p[4], cx - 30, 13, 60, 2); R(g, p[1], cx - 30, 15, 60, 1);
      beiral(g, 2, 57, 88);
      // água-furtada em cima da porta
      parede(g, cx - 13, 40, 26, 22, tipo === 'tora' ? 'tora' : 'reboco');
      for (let i = 0; i < 18; i++) { const l = 2 + i; for (let a = -l; a <= l; a++) if (i < 5 || Math.abs(a) > l - 5) R(g, p[Math.abs(a) > l - 1 ? (a < 0 ? 4 : 0) : i % 5 === 4 ? 0 : a < 0 ? 3 : 2], cx + a, 26 + i); else R(g, tipo === 'tora' ? TORA[2 - (i % 4 === 0 ? 1 : 0)] : REBOCO[2], cx + a, 26 + i); }
      janelaV(g, cx - 6, 43, 12, 12, null, null); R(g, MAD[1], cx - 14, 60, 28, 2);
    }
    portaV(g, cx, 96, 16, 27, v); lampiao(g, cx + 12, 71);
    janelaV(g, 18, 68, 12, 12, tipo === 'tora' ? null : v, FL); janelaV(g, 62, 68, 12, 12, tipo === 'tora' ? null : v, FL);
    [[9, 93], [16, 95], [72, 95], [79, 93]].forEach(([x, y], i) => { bola(g, x + 2, y, 5, 4, i % 2 ? VERD2 : VERDE, 3); R(g, FL[i % 2], x + 1, y - 2, 2, 2); R(g, FL[(i + 1) % 2], x + 4, y, 1, 1); });
  }, BORDA);

  // ---------- Taverna do Youssef (depois do prólogo, a placa muda) ----------
  const taverna = (nome) => obj(150, 156, (g) => {
    const p = TELHA[5], cx = 75;
    sombra(g, cx, 151, 72, 3);
    alicerce(g, 9, 92, 132, 58); R(g, MAD[1], 9, 92, 4, 58); R(g, MAD[1], 137, 92, 4, 58); R(g, MAD[3], 9, 92, 1, 58); R(g, MAD[3], 137, 92, 1, 58);
    parede(g, 4, 62, 142, 32, 'reboco'); for (let x = 32; x < 130; x += 28) { R(g, MAD[1], x, 64, 3, 28); R(g, MAD[3], x, 64, 1, 28); } [[7, 1], [35, 0], [94, 1], [122, 0]].forEach(([x, d]) => { for (let k = 0; k < 20; k++) R(g, MAD[1], x + (d ? k : 19 - k), 90 - k, 2, 2); });
    chamine(g, 112, 2, 34); chamine(g, 24, 8, 30);
    telhado(g, cx, 10, 52, (i) => Math.round(46 + i * 0.52), p, 3); R(g, p[4], cx - 46, 9, 92, 2); R(g, p[1], cx - 46, 11, 92, 1); beiral(g, 1, 61, 148);
    // janelas de cima e floreiras
    [16, 123].forEach((x, i) => janelaV(g, x, 70, 13, 13, null, i % 2 ? ['#f08aa4', '#fdeaa0'] : ['#f6d85c', '#e85a6a']));
    // frontão com o emblema: triângulo e espada
    for (let i = 0; i < 40; i++) { const l = 3 + (i * 0.72 | 0); for (let a = -l; a <= l; a++) R(g, Math.abs(a) > l - 4 ? p[Math.abs(a) > l - 1 ? (a < 0 ? 4 : 0) : a < 0 ? 3 : 1] : TORA[(a + 60) % 6 === 0 ? 1 : 2], cx + a, 24 + i); }
    parede(g, cx - 28, 64, 57, 29, 'reboco'); R(g, MAD[1], cx - 31, 63, 63, 3); R(g, MAD[3], cx - 31, 63, 63, 1);
    const W = '#fdf6dc'; circulo(g, cx, 49, 11, '#3a2458'); linha(g, cx, 39, cx - 9, 56, W); linha(g, cx, 39, cx + 9, 56, W); linha(g, cx - 9, 56, cx + 9, 56, W); R(g, W, cx, 43, 1, 12); R(g, W, cx - 3, 46, 7, 1); R(g, OURO[3], cx, 41, 1, 2);
    [cx - 20, cx + 8].forEach((x) => janelaV(g, x, 70, 13, 13, null, ['#f6f2e4', '#9a8af0']));
    R(g, MAD[3], 4, 92, 142, 1); R(g, MAD[1], 4, 93, 142, 4); g.fillStyle = 'rgba(30,14,34,0.4)'; g.fillRect(9, 97, 132, 4);
    // portas duplas em arco de pedra
    elipse(g, cx, 122, 21, 18, PEN[0]); R(g, PEN[0], cx - 21, 122, 43, 28); for (let k = 0; k < 11; k++) { const a = Math.PI * (k / 10); bloco(g, Math.round(cx - Math.cos(a) * 19) - 3, Math.round(121 - Math.sin(a) * 16) - 3, 6, 6, PEN); }
    [128, 135, 142].forEach((y) => { bloco(g, cx - 21, y, 5, 6, PEN); bloco(g, cx + 17, y, 5, 6, PEN); });
    elipse(g, cx, 123, 15, 13, MAD[0]); R(g, MAD[0], cx - 15, 123, 31, 27);
    for (let y = 112; y < 150; y++) { const l = y < 123 ? Math.round(14 * Math.sqrt(Math.max(0, 1 - ((123 - y) / 12) ** 2))) : 14; for (let a = -l; a <= l; a++) if (a) R(g, MAD[(a + 60) % 5 === 0 ? 1 : (a + 60) % 5 === 1 ? 4 : 3], cx + a, y); }
    [cx - 9, cx + 5].forEach((x) => { R(g, MAD[0], x - 1, 121, 7, 9); R(g, LUZJ[0], x, 122, 5, 7); R(g, LUZJ[1], x, 122, 2, 3); R(g, MAD[0], x + 2, 122, 1, 7); }); [118, 142].forEach((y) => { R(g, '#3c3a4a', cx - 13, y, 9, 2); R(g, '#3c3a4a', cx + 5, y, 9, 2); }); R(g, OURO[4], cx - 3, 134, 2, 3); R(g, OURO[4], cx + 2, 134, 2, 3);
    bloco(g, cx - 24, 149, 49, 4, PEN);
    // placa pendurada
    const lp = nome.length > 7 ? 60 : 52; R(g, '#3c3a4a', cx - 18, 95, 1, 4); R(g, '#3c3a4a', cx + 18, 95, 1, 4); bloco(g, cx - (lp >> 1), 98, lp, 13, MAD); R(g, MAD[0], cx - (lp >> 1) + 2, 100, lp - 4, 9); textoPixel(g, nome, cx, 102, OURO[4]);
    // janelas de baixo, estandartes e lampiões
    [18, 118].forEach((x) => janelaV(g, x, 116, 15, 15, TELHA[0], ['#e85a6a', '#fdeaa0']));
    [41, 100].forEach((x) => { R(g, OURO[2], x - 1, 104, 12, 2); R(g, '#3a2458', x, 106, 10, 28); R(g, p[1], x + 1, 106, 8, 27); R(g, p[2], x + 1, 106, 2, 27); R(g, '#3a2458', x + 4, 131, 2, 3); R(g, W, x + 5, 110, 1, 16); R(g, W, x + 3, 113, 5, 1); R(g, OURO[3], x + 5, 109); });
    lampiao(g, cx - 29, 116); lampiao(g, cx + 26, 116);
    // barris, banco e trepadeira
    hera(g, 10, 98, 9, 50, 4); hera(g, 131, 96, 9, 46, 8);
    [[16, 142], [26, 145]].forEach(([x, y]) => { bola(g, x, y, 6, 7, MAD, 5); R(g, '#5e6a86', x - 6, y - 3, 12, 1); R(g, '#5e6a86', x - 6, y + 3, 12, 1); }); R(g, MAD[3], 112, 141, 24, 3); R(g, MAD[1], 112, 144, 24, 1); R(g, MAD[1], 114, 145, 3, 6); R(g, MAD[1], 131, 145, 3, 6);
  }, BORDA);

  const portaoT = obj(96, 77, (g) => {
    R(g, '#55a84c', 30, 42, 36, 34); for (let y = 42; y < 77; y++) { const l = 6 + ((y - 42) >> 2); R(g, (y % 3) ? '#b58350' : '#cb9d66', 48 - l, y, l * 2, 1); } R(g, '#2f7440', 30, 42, 36, 3);
    for (const [a, b] of [[0, 28], [68, 96]]) for (let x = a; x < b; x += 6) { const h = 36 + ((x * 5) % 4); for (let k = 0; k < 6; k++) R(g, MAD[[1, 3, 3, 2, 2, 0][k]], x + k, 77 - h, 1, h); R(g, MAD[4], x + 1, 76 - h, 3, 1); R(g, MAD[3], x + 2, 75 - h, 1, 1); }
    [[0, 28], [68, 28]].forEach(([x, w]) => [50, 66].forEach((y) => { R(g, MAD[1], x, y, w, 3); R(g, MAD[3], x, y, w, 1); }));
    [18, 66].forEach((x) => { for (let k = 0; k < 12; k++) R(g, MAD[[1, 3, 4, 3, 3, 2, 2, 2, 1, 1, 1, 0][k]], x + k, 16, 1, 60); [26, 48, 66].forEach((y) => { R(g, '#5e6a86', x, y, 12, 2); R(g, '#9caabd', x + 1, y, 4, 1); }); bloco(g, x - 2, 71, 16, 6, PEN); });
    bloco(g, 10, 17, 76, 7, MAD); bloco(g, 23, 21, 50, 14, MAD); R(g, MAD[0], 25, 23, 46, 10); textoPixel(g, 'TREINO', 48, 25, OURO[4]);
    linha(g, 40, 2, 56, 15, '#c8d4de'); linha(g, 41, 2, 57, 15, '#7a88a2'); linha(g, 56, 2, 40, 15, '#c8d4de'); linha(g, 55, 2, 39, 15, '#7a88a2'); circulo(g, 48, 9, 5, '#8a2f3c'); circulo(g, 48, 9, 3, '#c8505a'); R(g, OURO[3], 47, 6, 2, 6); R(g, OURO[3], 45, 8, 6, 2);
    [22, 73].forEach((x) => { bloco(g, x - 4, 13, 10, 3, PEN); });
  }, BORDA);

  // ---------- praça ----------
  const fonte = (f) => obj(72, 66, (g) => { // f = quadro da água (0 a 3)
    sombra(g, 36, 61, 33, 3); elipse(g, 36, 48, 33, 14, PEN[0]); elipse(g, 36, 45, 33, 14, PEN[2]); elipse(g, 36, 44, 32, 13, PEN[3]);
    for (let k = 0; k < 44; k++) { const a = (k / 44) * 6.283; R(g, PEN[1], Math.round(36 + Math.cos(a) * 30), Math.round(44 + Math.sin(a) * 12), 1, 2); } for (let k = 4; k < 68; k += 9) R(g, PEN[0], k, 47 + Math.round(Math.sqrt(1 - ((k - 36) / 33) ** 2) * 6), 1, 5);
    elipse(g, 36, 44, 27, 10, '#2a6cae'); elipse(g, 36, 44, 26, 9, '#3484c2'); elipse(g, 34, 42, 20, 6, '#4a9fd4'); [[20, 41], [44, 48], [50, 41], [26, 49]].forEach(([x, y], i) => R(g, '#9ce0f0', x + [0, 1, 2, 1][(f + i) % 4] - 1, y, 4 + (f + i) % 3, 1)); [[24, 45], [47, 45], [40, 50]].forEach(([x, y]) => R(g, OURO[3], x, y, 2, 1));
    bloco(g, 32, 20, 8, 24, PEN); bloco(g, 30, 38, 12, 6, PEN); elipse(g, 36, 22, 16, 5, PEN[1]); elipse(g, 36, 20, 16, 5, PEN[3]); elipse(g, 36, 20, 13, 3, '#4a9fd4');
    bloco(g, 33, 9, 6, 11, PEN); bola(g, 36, 7, 4, 4, PEN);
    [[21, 22, 18], [50, 22, 18], [28, 24, 17], [44, 24, 17]].forEach(([x, y, h], i) => { for (let k = 0; k < h; k++) { R(g, (k + 4 - f) % 4 === i % 4 ? '#ffffff' : '#9ce0f0', x, y + k); R(g, '#6cc3d6', x + 1, y + k); } R(g, '#e6fdfc', x - 2 - (f + i) % 2, y + h, 6 + ((f + i) % 2) * 2, 1); R(g, '#c8f4f2', x - 3 + ((f + i) % 4) * 2, y + h - 2 - (f + i) % 2); });
    [[31, 6], [41, 6], [29, 9], [43, 9]].forEach(([x, y]) => R(g, '#c8f4f2', x, y, 1, 3));
  }, BPEDRA);
  const poste = obj(16, 46, (g) => { sombra(g, 8, 43, 5, 1); R(g, '#3a3f5c', 7, 15, 3, 27); R(g, '#7a86a8', 7, 15, 1, 27); bloco(g, 4, 39, 9, 4, PEN); R(g, '#3a3f5c', 6, 24, 5, 2); R(g, '#3a3f5c', 3, 5, 11, 11); R(g, '#ffd070', 5, 7, 7, 7); R(g, '#fff4c8', 6, 8, 3, 4); R(g, '#3a3f5c', 2, 4, 13, 2); R(g, '#7a86a8', 3, 4, 6, 1); R(g, '#3a3f5c', 5, 2, 7, 2); R(g, OURO[3], 8, 0, 1, 2); [[2, 26], [12, 26]].forEach(([x, y]) => { bola(g, x + 1, y, 3, 2, VERDE); R(g, '#f08aa4', x, y - 2, 2, 2); }); }, BPEDRA);
  const placaM = obj(26, 30, (g) => { sombra(g, 13, 27, 8, 1); R(g, MAD[1], 11, 14, 4, 14); R(g, MAD[3], 11, 14, 1, 14); bloco(g, 1, 3, 24, 13, MAD); R(g, MAD[4], 3, 5, 20, 9); [7, 9, 11].forEach((y, i) => R(g, MAD[1], 5, y, i === 2 ? 10 : 16, 1)); [[2, 4], [23, 4], [2, 14], [23, 14]].forEach(([x, y]) => R(g, OURO[1], x, y)); bola(g, 8, 27, 4, 2, VERDE); }, BORDA);
  const placaE = (txt, seta) => obj(58, 34, (g) => {
    sombra(g, 29, 31, 8, 1); R(g, MAD[1], 27, 16, 5, 16); R(g, MAD[3], 27, 16, 1, 16);
    for (let y = 0; y < 15; y++) { const k = Math.round(6 - Math.abs(y - 7) * 0.85), x = seta === '>' ? 3 : 6 - k, w = seta === '>' ? 48 + k : 48 + k; const q = y === 0 ? 4 : y === 14 ? 0 : y === 7 ? 1 : y < 7 ? 3 : 2; R(g, MAD[q], x, 2 + y, w, 1); }
    textoPixel(g, txt, seta === '>' ? 28 : 31, 7, MAD[0]); textoPixel(g, txt, seta === '>' ? 27 : 30, 6, '#fdeaa0'); bola(g, 23, 31, 5, 2, VERDE); R(g, VERDE[3], seta === '>' ? 3 : 46, 2, 7, 2);
  }, BORDA);
  const mastro = obj(48, 78, (g) => {
    sombra(g, 24, 74, 16, 2); for (let k = 0; k < 6; k++) R(g, MAD[[0, 3, 3, 2, 1, 0][k]], 21 + k, 8 + (k * 5) % 7, 1, 66); [[21, 24], [23, 40], [22, 58]].forEach(([x, y]) => R(g, MAD[0], x, y, 3, 1)); R(g, MAD[4], 22, 4, 1, 6); R(g, MAD[2], 24, 2, 1, 6);
    bloco(g, 3, 28, 42, 4, MAD); [8, 19, 28, 38].forEach((x) => { R(g, '#d8ccb0', x, 27, 2, 6); });
    for (let y = 0; y < 22; y++) for (let x = 5; x < 20; x++) if (y < 16 + (x * 7) % 6) R(g, ['#a8987c', '#c8b898', '#e0d4b8'][ruido(x, y, 4, 2) > 0.6 ? 0 : x % 6 < 2 ? 1 : 2], x, 32 + y); for (let y = 0; y < 14; y++) for (let x = 28; x < 43; x++) if (y < 8 + (x * 5) % 6) R(g, ['#a8987c', '#c8b898', '#e0d4b8'][x % 5 < 2 ? 1 : 2], x, 32 + y);
    circulo(g, 11, 39, 3, '#b8323e'); R(g, '#b8323e', 9, 42, 5, 2); R(g, '#e0d4b8', 10, 39); R(g, '#e0d4b8', 12, 39); linha(g, 24, 8, 4, 28, '#8a7a68'); linha(g, 25, 8, 44, 28, '#8a7a68');
    [[14, 71, 11, 5], [33, 72, 10, 4], [24, 73, 13, 4]].forEach(([x, y, a, b]) => bola(g, x, y, a, b, MAD, 5)); R(g, MAD[4], 8, 68, 9, 2); R(g, MAD[3], 30, 69, 10, 2);
  }, BORDA);

  // ---------- vila: enfeites ----------
  const canteiro = (w, cores) => obj(w, 20, (g) => { bloco(g, 0, 10, w, 9, PEN); R(g, '#7d5233', 2, 10, w - 4, 5); for (let x = 3; x < w - 3; x += 4) { bola(g, x + 1, 10, 3, 4, (x >> 2) % 2 ? VERDE : VERD2, 3); const c = cores[(x >> 2) % cores.length]; R(g, c, x, 5 + (x % 3), 3, 2); R(g, c, x + 1, 4 + (x % 3), 1, 4); R(g, '#fdeaa0', x + 1, 5 + (x % 3)); } }, BPEDRA);
  const banco = obj(38, 22, (g) => { sombra(g, 19, 19, 17, 1); [5, 30].forEach((x) => { R(g, '#3a3f5c', x, 6, 3, 14); R(g, '#7a86a8', x, 6, 1, 14); }); bloco(g, 2, 3, 34, 3, MAD); bloco(g, 2, 7, 34, 3, MAD); bloco(g, 1, 12, 36, 4, MAD); }, BORDA);
  const varal = obj(64, 34, (g) => { sombra(g, 5, 31, 4, 1); sombra(g, 59, 31, 4, 1); [4, 58].forEach((x) => { R(g, MAD[1], x, 4, 3, 28); R(g, MAD[3], x, 4, 1, 28); }); for (let x = 6; x < 60; x++) R(g, '#e8dcc0', x, 7 + Math.round(Math.sin(((x - 6) / 54) * 3.14) * 3)); [[11, 10, '#e8f0f6', '#b8c8d8', 14], [22, 9, '#e07a7a', '#b0505a', 11], [32, 11, '#6a9ac4', '#4a78aa', 15], [45, 8, '#f0d890', '#c8a858', 12]].forEach(([x, w, a, b, h]) => { R(g, a, x, 10, w, h); R(g, b, x + w - 2, 10, 2, h); R(g, b, x, 9 + h, w, 1); R(g, MAD[4], x + 1, 8, 1, 3); R(g, MAD[4], x + w - 2, 8, 1, 3); }); }, BORDA);
  const banca = (cor, frutas) => obj(58, 52, (g) => { sombra(g, 29, 48, 26, 2); [4, 51].forEach((x) => { R(g, MAD[1], x, 14, 3, 34); R(g, MAD[3], x, 14, 1, 34); }); bloco(g, 2, 32, 54, 15, MAD); for (let x = 10; x < 54; x += 9) R(g, MAD[1], x, 33, 1, 13); A.solto(g, (q) => [6, 23, 40].forEach((x, i) => { bloco(q, x, 27, 13, 7, MAD); if (typeof frutas[i] === 'function') { frutas[i](q, x, 27); return; } for (let k = 0; k < 4; k++) { circulo(q, x + 2 + k * 3, 27 - (k % 2), 2, frutas[i]); R(q, '#ffffff', x + 1 + k * 3, 26 - (k % 2)); } })); for (let x = 1; x < 57; x++) { const l = ((x - 1) / 8 | 0) % 2, d = [0, 1, 2, 2, 2, 2, 1, 0][(x - 1) % 8]; R(g, l ? '#fdf6e4' : cor, x, 3, 1, 13 + d); R(g, l ? '#d8ccb8' : tom(cor, 0.72), x, 12, 1, 4 + d); R(g, l ? '#ffffff' : tom(cor, 1.22), x, 3, 1, 2); } }, BORDA);
  A.bancaVila = banca;
  const feno = obj(34, 26, (g) => { sombra(g, 17, 23, 15, 2); const F = ['#a87828', '#c89a3c', '#e0b850', '#f0d478', '#fdeea8']; bola(g, 17, 14, 15, 10, F, 3); for (let i = 0; i < 40; i++) R(g, F[(i * 3) % 5], 4 + (i * 11) % 27, 6 + (i * 7) % 16, 2, 1); [10, 23].forEach((x) => R(g, '#8a4a3c', x, 5, 1, 18)); }, '#5a3a1c');
  const lenha = obj(42, 28, (g) => { sombra(g, 21, 25, 19, 2); [[8, 20], [17, 20], [26, 20], [34, 20], [12, 13], [21, 13], [30, 13], [17, 6], [26, 6]].forEach(([x, y]) => { circulo(g, x, y, 4, MAD[1]); circulo(g, x, y, 3, MAD[4]); circulo(g, x, y, 1, MAD[2]); }); }, BORDA);
  const cepo = obj(30, 30, (g) => { sombra(g, 14, 27, 12, 1); R(g, MAD[1], 4, 14, 19, 12); R(g, MAD[2], 5, 14, 6, 12); elipse(g, 13, 14, 9, 4, MAD[4]); elipse(g, 13, 14, 6, 2, MAD[3]); linha(g, 15, 13, 26, 3, MAD[2]); linha(g, 16, 13, 27, 3, MAD[1]); bloco(g, 10, 9, 8, 6, PEN); }, BORDA);
  const horta = (fruta) => { const { c, g } = tela(66, 44); const T = ['#5e3a24', '#7d5233', '#9a6a40']; for (let y = 0; y < 44; y++) for (let x = 0; x < 66; x++) { if ((x < 2 || x > 63) && (y < 2 || y > 41)) continue; const v = y % 11; R(g, T[v < 2 ? 0 : v < 5 ? 2 : 1], x, y); if (ruido(x, y, 3, 2) > 0.75) R(g, T[0], x, y); } for (let y = 6; y < 44; y += 11) for (let x = 6; x < 64; x += 10) { bola(g, x, y, 4, 3, (x + y) % 2 ? VERDE : VERD2, 3); R(g, '#1b4634', x - 3, y + 3, 7, 1); if (fruta) { R(g, fruta, x - 2, y - 1, 2, 2); R(g, fruta, x + 2, y, 2, 2); R(g, '#ffffff', x - 2, y - 1); } } return c; };
  const carrinho = obj(48, 34, (g) => { sombra(g, 24, 31, 20, 2); bloco(g, 4, 12, 32, 12, MAD); R(g, MAD[1], 14, 13, 1, 10); R(g, MAD[1], 25, 13, 1, 10); linha(g, 36, 14, 46, 9, MAD[2]); linha(g, 36, 15, 46, 10, MAD[1]); [[9, 10, '#e07a3c'], [16, 8, '#f0a04c'], [23, 10, '#e07a3c'], [30, 9, '#f0a04c']].forEach(([x, y, k]) => { bola(g, x, y, 5, 4, [tom(k, 0.6), tom(k, 0.8), k, tom(k, 1.15), '#fde0b0']); R(g, VERDE[2], x, y - 5, 2, 2); }); circulo(g, 20, 25, 6, MAD[0]); circulo(g, 20, 25, 5, MAD[3]); circulo(g, 20, 25, 3, MAD[1]); R(g, MAD[4], 19, 20, 2, 11); R(g, MAD[4], 15, 24, 11, 2); }, BORDA);
  const cercaVila = obj(18, 18, (g) => { [1, 13].forEach((x) => { R(g, MAD[1], x, 3, 4, 14); R(g, MAD[3], x, 3, 1, 14); R(g, MAD[4], x, 2, 4, 1); }); [6, 11].forEach((y) => { R(g, MAD[3], 0, y, 18, 1); R(g, MAD[2], 0, y + 1, 18, 1); R(g, MAD[1], 0, y + 2, 18, 1); }); }, BORDA);

  // ---------- estrada ----------
  const fogueira = (on) => obj(38, 36, (g) => {
    sombra(g, 19, 31, 16, 2); if (on) { elipse(g, 19, 27, 11, 4, '#8a3a2a'); } linha(g, 9, 29, 27, 21, MAD[1]); linha(g, 9, 30, 27, 22, MAD[0]); linha(g, 10, 21, 28, 29, MAD[2]); linha(g, 10, 22, 28, 30, MAD[1]); R(g, MAD[4], 8, 28, 2, 3); R(g, MAD[4], 28, 28, 2, 3);
    if (on) { elipse(g, 19, 27, 7, 2, '#f0843c'); elipse(g, 19, 27, 4, 1, '#f8d070'); } else { elipse(g, 19, 26, 7, 3, '#3a343c'); R(g, '#6a6470', 15, 25, 5, 1); }
    [[5, 25], [9, 31], [16, 32], [23, 32], [29, 31], [33, 25]].forEach(([x, y]) => bola(g, x, y, 4, 3, PEN));
  }, BORDA);
  const tronco = obj(38, 18, (g) => { sombra(g, 19, 15, 17, 1); for (let y = 3; y < 15; y++) R(g, MAD[y < 5 ? 3 : y < 10 ? 2 : y < 13 ? 1 : 0], 4, y, 31, 1); [[12, 7], [22, 10], [27, 6]].forEach(([x, y]) => R(g, MAD[1], x, y, 5, 1)); elipse(g, 5, 9, 3, 6, MAD[4]); elipse(g, 5, 9, 2, 4, MAD[3]); elipse(g, 5, 9, 1, 2, MAD[1]); R(g, VERDE[2], 14, 2, 9, 2); R(g, VERDE[3], 15, 2, 5, 1); }, BORDA);
  // troncos do acampamento: cada um de um jeito
  const BET = ['#6a6258', '#9c9484', '#c8c0ac', '#e4dcc8', '#f8f2e2'];
  const tora = (g, x0, x1, y0, y1, p) => { for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0); R(g, p[t < 0.18 ? 4 : t < 0.42 ? 3 : t < 0.72 ? 2 : t < 0.9 ? 1 : 0], x0, y, x1 - x0, 1); } };
  const corte = (g, x, y, h, p) => { elipse(g, x, y, 3, h, p[4]); elipse(g, x, y, 2, h - 2, p[3]); elipse(g, x, y, 1, h - 4, p[1]); };
  const tronco1 = obj(42, 24, (g) => { // comprido, com galho quebrado e o corte à direita
    sombra(g, 21, 21, 18, 1); linha(g, 13, 10, 9, 3, MAD[1]); linha(g, 14, 10, 10, 3, MAD[3]); R(g, MAD[4], 8, 2, 2, 2); tora(g, 3, 36, 8, 21, MAD); [[7, 12, 7], [18, 15, 9], [24, 11, 5], [9, 17, 6]].forEach(([x, y, w]) => R(g, MAD[1], x, y, w, 1)); R(g, MAD[0], 2, 10, 1, 9); circulo(g, 21, 13, 2, MAD[0]); circulo(g, 21, 13, 1, MAD[1]); corte(g, 36, 14, 6, MAD); [[4, 8, 5], [27, 7, 6]].forEach(([x, y, w]) => { R(g, VERDE[2], x, y, w, 2); R(g, VERDE[4], x + 1, y, 2, 1); });
  }, BORDA);
  const tronco2 = obj(36, 20, (g) => { // bétula clara, mais curta
    sombra(g, 18, 17, 15, 1); tora(g, 4, 32, 5, 17, BET); [[8, 7, 4], [15, 10, 5], [23, 8, 4], [11, 13, 5], [26, 13, 3], [19, 14, 3]].forEach(([x, y, w]) => { R(g, '#4a4440', x, y, w, 1); R(g, '#4a4440', x + 1, y + 1, 1, 1); }); corte(g, 4, 11, 5, MAD); R(g, BET[1], 32, 6, 1, 10);
  }, BORDA);
  const tronco3 = obj(40, 26, (g) => { // velho, rachado, com cogumelos
    const V = ['#3a2a2a', '#54403a', '#70584c', '#8e7462', '#b09680']; sombra(g, 20, 23, 17, 1); tora(g, 5, 35, 9, 23, V); R(g, V[0], 14, 14, 18, 1); R(g, V[0], 18, 15, 9, 1); R(g, V[4], 15, 13, 14, 1); corte(g, 5, 16, 6, V); R(g, V[0], 34, 10, 1, 12); R(g, V[3], 35, 12, 2, 3); R(g, V[2], 35, 17, 3, 3);
    [[24, 8, 4], [30, 7, 3], [11, 9, 3]].forEach(([x, y, w]) => { R(g, '#f0e4cc', x, y - 1, 2, 3); R(g, '#d0703c', x - (w >> 1), y - 3, w + 1, 2); R(g, '#f0a868', x - (w >> 1) + 1, y - 3, 2, 1); }); R(g, VERD2[2], 16, 8, 6, 2); R(g, VERD2[3], 17, 8, 3, 1);
  }, BORDA);
  const troncop = obj(20, 38, (g) => { // em pé no desenho: visto de cima, apontando para o fundo
    sombra(g, 10, 35, 8, 1); for (let x = 3; x < 17; x++) { const t = (x - 3) / 14; R(g, MAD[t < 0.15 ? 3 : t < 0.35 ? 4 : t < 0.6 ? 3 : t < 0.85 ? 2 : 1], x, 4, 1, 24); } [[6, 7, 6], [11, 12, 7], [8, 18, 5], [13, 6, 4]].forEach(([x, y, h]) => R(g, MAD[1], x, y, 1, h)); elipse(g, 10, 4, 7, 2, MAD[3]); R(g, MAD[1], 3, 28, 14, 1); elipse(g, 10, 29, 7, 5, MAD[1]); elipse(g, 10, 29, 6, 4, MAD[4]); elipse(g, 10, 29, 4, 3, MAD[3]); elipse(g, 10, 29, 2, 1, MAD[2]); [[3, 14], [13, 20]].forEach(([x, y]) => { R(g, VERDE[2], x, y, 4, 3); R(g, VERDE[4], x + 1, y, 1, 1); });
  }, BORDA);
  const carroca = obj(76, 52, (g) => {
    sombra(g, 36, 47, 32, 2); [[14, 13, 9, 9], [28, 11, 9, 9]].forEach(([x, y, a, b]) => bola(g, x, y + 3, a, b, ['#8e6c44', '#ae8c5c', '#ccae7c', '#e2caa0', '#f6e6c4'], 5)); R(g, '#a23a54', 10, 8, 8, 2); R(g, '#a23a54', 24, 6, 8, 2); bola(g, 46, 15, 10, 7, MAD, 3);
    bloco(g, 4, 20, 54, 17, MAD); for (let x = 12; x < 56; x += 8) { R(g, MAD[1], x, 21, 1, 15); R(g, MAD[3], x + 1, 21, 1, 15); } R(g, MAD[4], 4, 20, 54, 1); R(g, MAD[0], 4, 28, 54, 1); [[20, 23], [38, 26], [46, 22]].forEach(([x, y]) => { for (let k = 0; k < 3; k++) linha(g, x + k * 3, y, x + k * 3 + 3, y + 9, MAD[4]); });
    linha(g, 57, 33, 72, 43, MAD[2]); linha(g, 57, 34, 72, 44, MAD[0]);
    circulo(g, 17, 38, 9, MAD[0]); circulo(g, 17, 38, 8, MAD[3]); circulo(g, 17, 38, 6, '#5a4030'); R(g, MAD[3], 16, 30, 2, 16); R(g, MAD[3], 9, 37, 16, 2); linha(g, 12, 33, 22, 43, MAD[3]); linha(g, 22, 33, 12, 43, MAD[3]); circulo(g, 17, 38, 2, MAD[4]);
    elipse(g, 48, 45, 11, 4, MAD[0]); elipse(g, 48, 44, 10, 3, MAD[3]); elipse(g, 48, 44, 7, 2, '#5a8a48'); R(g, MAD[4], 39, 44, 18, 1);
  }, BORDA);
  const saco = (p) => obj(20, 32, (g) => { bloco(g, 2, 3, 16, 28, p); for (let y = 14; y < 29; y += 5) R(g, p[1], 3, y, 14, 1); R(g, p[4], 3, 11, 14, 2); bloco(g, 4, 4, 12, 7, ['#b8a888', '#d0c4a8', '#e8dfc8', '#f6f0e0', '#ffffff']); }, BORDA);
  const pinho = (alt, s) => obj(Math.round(alt * 0.6) + 12, alt + 8, (g, c) => { sombra(g, c.width >> 1, alt + 4, Math.round(alt * 0.2), 2); VA.menu.pintar.pinheiroPixel(g, c.width >> 1, alt + 4, alt, s % 2 ? { borda: '#1a4a40', sombra: '#236050', corpo: '#348064', luz: '#58a678', lua: '#94d094', tr: ['#4a2a1e', '#6b4028', '#8c5a34'] } : { borda: '#1b4634', sombra: '#26643c', corpo: '#3a8848', luz: '#64ae56', lua: '#a4dc74', tr: ['#4a2a1e', '#6b4028', '#8c5a34'] }, VA.rng(s)); }, '#173c36');
  const cogumelo = (cor) => obj(16, 14, (g) => { [[5, 6, 4], [11, 9, 3]].forEach(([x, y, r]) => { R(g, '#f0e4cc', x - 1, y, 3, 12 - y); R(g, '#c8b498', x + 1, y, 1, 12 - y); for (let k = 0; k < r; k++) R(g, k === 0 ? tom(cor, 1.3) : cor, x - k - 1, y - r + 1 + k, k * 2 + 3, 1); R(g, '#fff6e4', x - 1, y - 2, 1, 1); R(g, '#fff6e4', x + 2, y - 1, 1, 1); }); }, BORDA);

  // ---------- Riverwood ----------
  const torre = obj(80, 148, (g) => {
    sombra(g, 40, 143, 30, 4); for (let y = 52; y < 142; y++) { const l = 21 + (y > 128 ? (y - 128) * 0.35 | 0 : 0); for (let a = -l; a <= l; a++) { const lin = (y / 6) | 0, u = (a + 60 + (lin % 2) * 5) % 10, v = y % 6; let q = a < -l * 0.6 ? 3 : a < l * 0.25 ? 2 : a < l * 0.7 ? 1 : 0; if (v === 5 || u === 9) q = Math.max(0, q - 1); else if (v === 0) q = Math.min(4, q + 1); if (ruido(((a + 60 + (lin % 2) * 5) / 10 | 0) * 8, lin * 9, 3, 3) > 0.7) q = Math.min(4, q + 1); R(g, PEN[q], 40 + a, y); } }
    // varandinha de madeira e telhado em cone
    bloco(g, 14, 50, 52, 7, MAD); for (let x = 16; x < 64; x += 6) R(g, MAD[1], x, 57, 2, 4);
    parede(g, 20, 36, 40, 15, 'reboco'); telhado(g, 40, 4, 34, (i) => Math.round(2 + i * 0.86 + (i > 26 ? (i - 26) * 0.5 : 0)), TELHA[1], 5); beiral(g, 6, 37, 68); R(g, OURO[2], 39, 0, 2, 6); circulo(g, 40, 2, 2, OURO[3]);
    janelaV(g, 34, 41, 12, 8, null, null); linha(g, 46, 45, 66, 33, OURO[2]); linha(g, 46, 46, 66, 34, OURO[1]); linha(g, 46, 44, 66, 32, OURO[4]); bloco(g, 64, 29, 7, 7, OURO); R(g, '#9ce0f0', 69, 30, 2, 5);
    [[27, 72], [44, 88]].forEach(([x, y]) => { elipse(g, x + 5, y + 1, 7, 6, PEN[4]); R(g, PEN[4], x - 2, y, 15, 13); elipse(g, x + 5, y + 2, 5, 5, LUZJ[0]); R(g, LUZJ[0], x, y + 2, 11, 10); R(g, LUZJ[1], x + 1, y + 1, 4, 4); R(g, MAD[1], x + 5, y - 3, 1, 15); R(g, MAD[1], x, y + 5, 11, 1); });
    portaV(g, 40, 142, 18, 30, TELHA[1]); A.glifo(g, 'lua', 37, 121, '#c8f4f2'); [[24, 118], [54, 118], [24, 130], [54, 130]].forEach(([x, y]) => { R(g, '#5cf0ec', x, y, 1, 5); R(g, '#5cf0ec', x - 1, y + 2, 3, 1); R(g, '#e8ffff', x, y + 2); });
    hera(g, 19, 84, 12, 56, 6); hera(g, 52, 62, 9, 34, 9); [[18, 140], [25, 142], [56, 142], [62, 140]].forEach(([x, y], i) => { bola(g, x, y, 6, 4, i % 2 ? VERD2 : VERDE, 3); R(g, ['#9a8af0', '#f6f2e4'][i % 2], x - 1, y - 2, 2, 2); });
  }, BPEDRA);
  const poco = obj(48, 58, (g) => { sombra(g, 24, 54, 20, 2); [8, 36].forEach((x) => { R(g, MAD[1], x, 14, 4, 30); R(g, MAD[3], x, 14, 1, 30); }); R(g, MAD[2], 10, 22, 28, 3); R(g, MAD[4], 10, 22, 28, 1); R(g, '#e8dcc0', 24, 24, 1, 11); bloco(g, 20, 33, 9, 7, MAD); R(g, '#5e6a86', 20, 35, 9, 1); telhado(g, 24, 3, 14, (i) => Math.round(11 + i * 0.86), TELHA[0], 2); elipse(g, 24, 42, 19, 6, PEN[3]); elipse(g, 24, 42, 15, 4, '#1f3a5a'); R(g, '#4a9fd4', 16, 42, 8, 1); for (let y = 43; y < 54; y++) { const l = Math.round(19 * Math.sqrt(1 - Math.max(0, (y - 48) / 9) ** 2)); for (let a = -l; a < l; a++) { const lin = (y - 43) >> 2, u = (a + 40 + (lin % 2) * 4) % 8, dentro = y > 43 + Math.sqrt(Math.max(0, 1 - (a / 19) ** 2)) * 5 - 2; if (dentro) R(g, PEN[(y - 43) % 4 === 3 || u === 7 ? 0 : a < -9 ? 3 : a < 8 ? 2 : 1], 24 + a, y); } } bola(g, 7, 52, 5, 3, VERDE, 3); bola(g, 42, 53, 4, 2, VERD2, 3); }, BPEDRA);
  const erva = obj(20, 22, (g) => { [[5, 19, 4, 7], [10, 20, 10, 4], [15, 19, 17, 8]].forEach(([a, b, c, d]) => { linha(g, a, b, c, d, VERD2[2]); }); R(g, VERD2[3], 3, 14, 4, 2); R(g, VERD2[3], 13, 14, 4, 2); [[4, 6], [10, 3], [17, 7]].forEach(([x, y]) => { circulo(g, x, y, 2, '#8fe4f8'); R(g, '#dffffb', x - 2, y - 2); R(g, '#dffffb', x + 2, y - 2); R(g, '#ffffff', x, y, 1, 2); }); bola(g, 10, 19, 7, 2, VERD2, 3); }, '#17423c');

  // ---------- campo de treino ----------
  const estaca = (g, x, y, h, s) => { [0, 3, 4, 3, 2, 2, 1, 0].forEach((q, k) => R(g, MAD[q], x + k, y + (k < 2 ? 2 - k : k > 5 ? k - 5 : 0), 1, h)); if (s % 3 === 0) R(g, MAD[1], x + 3, y + 9, 2, 3); };
  const palicadaH = obj(16, 38, (g) => { estaca(g, 0, 2, 36, 0); estaca(g, 8, 1, 37, 1); [13, 28].forEach((y) => { R(g, MAD[3], 0, y, 16, 1); R(g, MAD[1], 0, y + 1, 16, 2); R(g, MAD[0], 0, y + 3, 16, 1); }); R(g, '#c8b080', 7, 12, 2, 6); R(g, VERDE[2], 0, 35, 5, 3); R(g, VERDE[3], 9, 36, 4, 2); }, false);
  const palicadaB = (() => { const { c, g } = tela(16, 26); g.drawImage(palicadaH, 0, 0, 16, 22, 0, 0, 16, 22); g.drawImage(palicadaH, 0, 34, 16, 4, 0, 22, 16, 4); return c; })();
  const palicadaV = obj(8, 18, (g) => { [0, 8].forEach((y) => { bola(g, 3.5, y + 4, 4, 4, MAD, 0); }); R(g, MAD[1], 0, 1, 1, 17); R(g, MAD[0], 7, 0, 1, 18); }, false);
  const cercaV = obj(8, 22, (g) => { R(g, MAD[1], 2, 1, 4, 20); R(g, MAD[3], 2, 1, 1, 20); R(g, MAD[4], 2, 0, 4, 2); R(g, MAD[0], 2, 12, 4, 1); }, BORDA);
  const tocha = obj(14, 40, (g) => { sombra(g, 7, 37, 5, 1); R(g, MAD[1], 6, 14, 3, 23); R(g, MAD[3], 6, 14, 1, 23); bloco(g, 3, 11, 8, 4, ['#3a2a2c', '#4e3a38', '#6a4e44', '#8a6852', '#b08a68']); }, BORDA);
  function circuloMagico(w, h, cor, estrela) { const { c, g } = tela(w, h), cx = w >> 1, cy = h >> 1; elipse(g, cx, cy, cx - 1, cy - 1, cor[0]); elipse(g, cx, cy, cx - 2, cy - 2, cor[3]); elipse(g, cx, cy, cx - 3, cy - 3, cor[1]); elipse(g, cx, cy, cx - 10, cy - 7, cor[3]); elipse(g, cx, cy, cx - 11, cy - 8, cor[0]); elipse(g, cx, cy, cx - 13, cy - 9, cor[1]);
    ['lua', 'olho', 'estrela', 'onda', 'folha', 'olho', 'estrela', 'lua'].forEach((n, i) => { const a = (i * Math.PI) / 4; R(g, cor[4], Math.round(cx + Math.cos(a) * (cx - 6)) - 1, Math.round(cy + Math.sin(a) * (cy - 5)) - 1, 3, 2); });
    const N = estrela ? 5 : 4, salto = estrela ? 2 : 1, P = Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 + (i * salto * 2 * Math.PI) / N; return [Math.round(cx + Math.cos(a) * (cx - 14)), Math.round(cy + Math.sin(a) * (cy - 10))]; }); P.forEach((p, i) => { const q = P[(i + 1) % N]; linha(g, p[0], p[1], q[0], q[1], cor[3]); linha(g, p[0], p[1] + 1, q[0], q[1] + 1, cor[2]); }); circulo(g, cx, cy, 2, cor[4]); return c; }
  const cristalCura = obj(32, 50, (g) => { sombra(g, 16, 46, 13, 2); bloco(g, 4, 37, 24, 9, PEN); bloco(g, 7, 32, 18, 6, PEN); const V = ['#1c7a5c', '#2ea878', '#5cd09c', '#a4f0c8', '#f0fff8']; for (let y = 2; y < 33; y++) { const k = Math.round(Math.min(y * 0.55, 8, (33 - y) * 0.7)); R(g, V[3], 16 - k, y, Math.max(1, k >> 1), 1); R(g, V[2], 16 - k + (k >> 1), y, k - (k >> 1), 1); R(g, V[1], 16, y, k, 1); R(g, V[4], 16 - k, y); if (y % 7 === 0) R(g, V[0], 16, y, k, 1); } R(g, '#ffffff', 12, 9, 2, 7); [[6, 31, 4], [25, 30, 5]].forEach(([x, y, h]) => { R(g, V[2], x - 1, y - h, 3, h); R(g, V[4], x - 1, y - h, 1, h); }); A.glifo(g, 'folha', 13, 38, '#a4f0c8'); }, '#16483e');
  const suporte = obj(40, 38, (g) => { // cavalete com espada, lança e espada curta, uma ao lado da outra
    sombra(g, 20, 35, 17, 1); const E = ['#4a566e', '#7a88a2', '#a8b6c8', '#d4e0ea', '#ffffff'];
    [3, 33].forEach((x) => { R(g, MAD[1], x, 13, 4, 22); R(g, MAD[3], x, 13, 1, 22); R(g, MAD[4], x, 12, 4, 1); R(g, MAD[1], x - 1, 33, 6, 2); }); bloco(g, 2, 27, 36, 4, MAD); bloco(g, 2, 15, 36, 3, MAD);
    const espada = (x, y0, punho) => { R(g, E[3], x, y0 + 1, 1, 27 - y0 - 1); R(g, E[1], x + 1, y0 + 1, 1, 27 - y0 - 1); R(g, E[4], x, y0, 1, 3); R(g, OURO[3], x - 2, 21, 6, 2); R(g, OURO[1], x - 2, 22, 6, 1); R(g, punho, x, 23, 2, 4); R(g, OURO[4], x, 27, 2, 2); };
    espada(11, 3, '#8a2f3c'); espada(27, 8, '#345a8e'); R(g, MAD[3], 19, 6, 1, 23); R(g, MAD[1], 20, 6, 1, 23); [[19, 0, 2], [18, 1, 4], [18, 2, 4], [18, 3, 4], [19, 4, 2]].forEach(([x, y, w]) => { R(g, E[3], x, y, w >> 1, 1); R(g, E[1], x + (w >> 1), y, w >> 1, 1); }); R(g, '#c8445a', 18, 6, 4, 2);
    R(g, MAD[3], 2, 15, 36, 1); R(g, MAD[2], 2, 16, 36, 1); R(g, MAD[1], 2, 17, 36, 1);
  }, BORDA);
  const alvo = obj(32, 38, (g) => { sombra(g, 16, 35, 11, 1); [[8, 5], [23, 26]].forEach(([a, b]) => { linha(g, a, 20, b, 35, MAD[2]); linha(g, a + 1, 20, b + 1, 35, MAD[1]); }); [[13, '#a87828'], [12, '#f4e8cc'], [9, '#c8445a'], [6, '#f4e8cc'], [3, '#c8445a']].forEach(([r, k]) => circulo(g, 16, 16, r, k)); R(g, '#f0c454', 15, 15, 3, 3); R(g, '#ffffff', 9, 9, 3, 1);
    [[16, 16, 23, 8, '#e85a6a'], [12, 20, 5, 13, '#f6f2e4']].forEach(([x, y, a, b, k]) => { linha(g, x, y, a, b, MAD[1]); const d = a > x ? 1 : -1; linha(g, a - d, b - 1, a + d, b - 3, k); linha(g, a + d, b + 1, a + d * 3, b - 1, k); }); }, BORDA);
  const atril = obj(28, 38, (g) => { sombra(g, 14, 35, 9, 1); R(g, MAD[1], 12, 18, 5, 16); R(g, MAD[3], 12, 18, 1, 16); bloco(g, 6, 32, 17, 4, MAD); bloco(g, 3, 14, 23, 5, MAD); R(g, '#46306e', 3, 4, 23, 12); R(g, '#f6ecd0', 4, 4, 10, 10); R(g, '#e0d0a8', 15, 4, 10, 10); R(g, '#c8b080', 13, 4, 2, 11); [6, 8, 10, 12].forEach((y) => { R(g, '#8060ae', 6, y, 6, 1); R(g, '#8060ae', 17, y, y === 12 ? 4 : 6, 1); }); [[8, 1], [20, 0], [14, 2]].forEach(([x, y]) => R(g, '#c8b0f8', x, y, 2, 2)); }, BORDA);

  // ---------- Toca do Alfa ----------
  const ROC = ['#2e2840', '#443c5a', '#5e5478', '#7e7298', '#aaa0c0'], ROXO = ['#3e2478', '#6440ac', '#9268dc', '#c4a0f8', '#f4e8ff'], OSSO = ['#8a7a74', '#b4a698', '#d8ccb8', '#f0e8d4', '#ffffff'];
  const estalag = (w, h) => obj(w + 4, h + 4, (g) => { const cx = (w >> 1) + 2; sombra(g, cx, h + 1, w >> 1, 2); const ponta = (x, y0, y1, l) => { for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0), k = Math.max(1, Math.round(l * (t * 0.75 + t * t * 0.25))); for (let a = -k; a < k; a++) { const u = a / k; R(g, ROC[(u < -0.6 ? 4 : u < -0.1 ? 3 : u < 0.4 ? 2 : 1) - ((y + (a >> 1)) % 6 === 0 ? 1 : 0)], x + a, y); } } }; ponta(cx + (w * 0.3 | 0), h * 0.5 | 0, h + 1, w * 0.22 | 0); ponta(cx - (w * 0.3 | 0), h * 0.6 | 0, h + 1, w * 0.2 | 0); ponta(cx, 2, h + 1, w * 0.3 | 0); }, '#1c1830');
  const cristalN = A.cristal(ROXO, 20, 26, '#2a1a58');
  const vela = (on) => obj(44, 50, (g) => { sombra(g, 22, 46, 19, 2); bloco(g, 3, 36, 38, 10, ROC); bloco(g, 7, 27, 30, 10, ROC); R(g, ROC[0], 9, 34, 26, 1); A.glifo(g, 'olho', 19, 37, on ? '#c4a0f8' : ROC[0]); [[9, 38], [30, 39]].forEach(([x, y]) => { R(g, '#1c1424', x, y, 4, 4); [0, 2, 4].forEach((k) => R(g, '#1c1424', x + k - 1, y - 2, 1, 3)); }); [[12, 24, 4], [30, 25, 3]].forEach(([x, y, h]) => { R(g, '#e8dcc8', x, y, 3, h); if (on) R(g, ROXO[3], x + 1, y - 2, 1, 2); });
    for (let y = 13; y < 29; y++) { R(g, '#1c1626', 18, y, 9, 1); R(g, '#40364e', 19, y, 2, 1); } R(g, '#1c1626', 16, 26, 13, 3); R(g, '#40364e', 17, 15, 1, 6); R(g, '#1c1626', 27, 14, 1, 9);
    if (!on) { R(g, '#7a7488', 22, 8, 1, 5); R(g, '#a8a2b4', 23, 4, 1, 5); R(g, '#8a8498', 22, 1, 1, 4); } }, '#15101f');
  const cogLuz = obj(24, 20, (g) => { [[6, 9, 5], [14, 5, 6], [20, 12, 3]].forEach(([x, y, r]) => { R(g, '#d8f4ec', x - 1, y, 3, 18 - y); R(g, '#8cc8c4', x + 1, y, 1, 18 - y); for (let k = 0; k < r; k++) { const l = Math.round(r * Math.sqrt(1 - ((r - 1 - k) / r) ** 2)); R(g, ['#c8fff0', '#7cecd8', '#48c8bc', '#2e9ca0'][Math.min(3, k >> (r > 4 ? 1 : 0))], x - l, y - r + 1 + k, l * 2 + 1, 1); } R(g, '#ffffff', x - 2, y - r + 2, 2, 1); }); R(g, '#3c6a78', 3, 18, 19, 1); }, '#143c4c');
  const poca = obj(46, 22, (g) => { elipse(g, 23, 11, 22, 10, ROC[1]); elipse(g, 23, 11, 20, 8, ROC[0]); elipse(g, 23, 11, 19, 7, '#26386a'); elipse(g, 21, 10, 14, 5, '#34508a'); R(g, '#9ab8e8', 12, 8, 7, 1); R(g, '#6a90cc', 26, 13, 8, 1); R(g, '#e0ecff', 14, 8, 2, 1); R(g, ROXO[2], 30, 8, 5, 1); }, false);
  const pedreg = obj(34, 22, (g) => { sombra(g, 17, 18, 14, 2); bola(g, 9, 13, 7, 6, ROC, 5); bola(g, 25, 14, 7, 5, ROC, 5); bola(g, 17, 10, 9, 8, ROC, 5); }, '#1c1830');
  const garra = (() => { const { c, g } = tela(24, 16); [2, 8, 14].forEach((x, i) => { for (let k = 0; k < 13; k++) { const a = x + (k * 0.55 | 0), w = k > 2 && k < 10 ? 2 : 1; R(g, ROC[0], a, 1 + (i === 1 ? 0 : 1) + k, w, 1); R(g, ROC[4], a + w, 1 + (i === 1 ? 0 : 1) + k); } }); return c; })();
  const cranio = (g, x, y) => { bola(g, x, y, 5, 4, OSSO); R(g, OSSO[2], x + 3, y, 6, 4); R(g, OSSO[3], x + 3, y, 6, 1); R(g, '#2e2434', x - 1, y - 1, 2, 2); R(g, '#2e2434', x + 7, y + 1); R(g, '#2e2434', x + 4, y + 3, 1, 1); };
  const osso = (g, a, b, c, d) => { linha(g, a, b, c, d, OSSO[2]); linha(g, a, b + 1, c, d + 1, OSSO[1]); [[a, b], [c, d]].forEach(([x, y]) => { R(g, OSSO[3], x - 1, y - 1, 2, 2); R(g, OSSO[3], x, y + 1, 2, 2); }); };
  const montO = obj(38, 24, (g) => { sombra(g, 19, 20, 16, 2); osso(g, 3, 18, 20, 13); osso(g, 14, 19, 33, 15); osso(g, 9, 11, 24, 17); osso(g, 26, 10, 34, 18); cranio(g, 17, 9); linha(g, 13, 6, 9, 1, OSSO[1]); linha(g, 18, 5, 21, 0, OSSO[1]); }, '#3a2c3c');
  const ossosS = obj(26, 14, (g) => { osso(g, 2, 10, 14, 4); cranio(g, 17, 9); }, '#3a2c3c');
  const teiaN = (() => { const { c, g } = tela(24, 24), C = 'rgba(226,222,246,0.6)'; [[23, 0], [23, 9], [18, 18], [9, 23], [0, 23]].forEach(([x, y]) => linha(g, 0, 0, x, y, C)); [6, 12, 18].forEach((k) => { linha(g, k, 0, (k * 0.86) | 0, (k * 0.4) | 0, C); linha(g, (k * 0.86) | 0, (k * 0.4) | 0, (k * 0.62) | 0, (k * 0.62) | 0, C); linha(g, (k * 0.62) | 0, (k * 0.62) | 0, (k * 0.4) | 0, (k * 0.86) | 0, C); linha(g, (k * 0.4) | 0, (k * 0.86) | 0, 0, k, C); }); return c; })();
  const mochila = obj(24, 22, (g) => { sombra(g, 12, 19, 9, 1); bola(g, 12, 12, 9, 8, ['#5a3424', '#7e4e30', '#a06c40', '#c08c56', '#e0b47c'], 5); R(g, '#7e4e30', 5, 8, 14, 5); R(g, '#c08c56', 5, 8, 14, 1); R(g, OURO[3], 11, 11, 3, 3); R(g, '#a23a54', 5, 2, 14, 4); R(g, '#c8606c', 5, 2, 14, 1); R(g, '#2e1c24', 15, 14, 4, 3); R(g, '#fdeaa0', 16, 15, 2, 1); }, BORDA);

  // ---------- interior da taverna e dos quartos ----------
  const CEU = { noite: ['#1c2658', '#2c3c7a', '#46589a'], dia: ['#58a8e0', '#8accf0', '#c8ecfa'], tarde: ['#6a4488', '#d87a70', '#f8b870'] };
  const janela = (h, astro) => obj(24, 26, (g) => {
    bloco(g, 0, 0, 24, 23, MAD); const c = CEU[h]; for (let y = 3; y < 20; y++) for (let x = 3; x < 21; x++) R(g, c[Math.max(0, Math.min(2, Math.round(((y - 3) / 16) * 2 + (((x + y) % 2) * 0.3 - 0.15))))], x, y);
    if (h === 'noite') { [[5, 5], [9, 9], [18, 14], [6, 15], [16, 5]].forEach(([x, y], i) => { if (!astro || i < 4) R(g, i % 2 ? '#ffffff' : '#c8d4ff', x, y); }); if (astro) { circulo(g, 16, 7, 3, '#f4ecc8'); circulo(g, 17, 6, 2, c[0]); } }
    else if (h === 'dia') { if (astro) { circulo(g, 16, 7, 3, '#fff0a0'); R(g, '#ffffff', 15, 5, 2, 2); } else { R(g, '#ffffff', 13, 6, 6, 2); R(g, '#ffffff', 14, 5, 3, 1); } R(g, '#ffffff', 4, 9, 6, 2); R(g, '#ffffff', 5, 8, 3, 1); R(g, '#6cba52', 3, 18, 18, 2); R(g, '#469a48', 5, 17, 6, 1); }
    else { if (astro) { circulo(g, 8, 15, 3, '#fff0a8'); } R(g, '#fbd8a0', 13, 7, 6, 1); R(g, '#4a3468', 3, 18, 18, 2); R(g, '#4a3468', 12, 17, 6, 1); }
    R(g, MAD[3], 11, 3, 2, 17); R(g, MAD[1], 13, 3, 1, 17); R(g, MAD[3], 3, 10, 18, 2); R(g, MAD[1], 3, 12, 18, 1); bloco(g, 0, 22, 24, 4, MAD);
    for (let x = 0; x < 6; x++) { const y1 = 14 - x * 2; R(g, x % 2 ? '#a23a54' : '#c8606c', 3 + x, 2, 1, y1); R(g, x % 2 ? '#a23a54' : '#c8606c', 20 - x, 2, 1, y1); } R(g, OURO[3], 2, 1, 20, 1);
  }, BORDA);
  const janelaC = (h) => obj(32, 10, (g) => { const c = CEU[h]; bloco(g, 0, 0, 32, 10, MAD); R(g, c[1], 2, 2, 28, 5); R(g, c[2], 3, 2, 9, 1); R(g, c[2], 18, 4, 7, 1); R(g, MAD[1], 15, 2, 2, 5); }, false);
  const viga = (() => { const { c, g } = tela(384, 56); R(g, MAD[2], 0, 0, 384, 6); R(g, MAD[4], 0, 0, 384, 1); R(g, MAD[1], 0, 4, 384, 1); R(g, MAD[0], 0, 6, 384, 1); for (let x = 0; x < 384; x += 24) R(g, MAD[1], x + (x * 7) % 11, 2, 9, 1);
    [0, 376].forEach((x) => { R(g, MAD[2], x, 0, 8, 48); R(g, MAD[4], x + 1, 0, 1, 48); R(g, MAD[0], x + 7, 0, 1, 48); }); return c; })();
  // tapetes com borda bordada, losangos e franja
  function tapeteN(w, h, p, ouro) { const { c, g } = tela(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.min(x, y, w - 1 - x, h - 1 - y); let k; if (d < 1) k = p[0]; else if (d < 3) k = ouro[1]; else if (d === 3) k = p[0]; else if (d < 7) k = (x + y) % 6 < 2 ? ouro[2] : p[1]; else if (d === 7) k = ouro[1]; else { const u = Math.abs(((x - w / 2 + 800) % 16) - 8) + Math.abs(((y - h / 2 + 800) % 16) - 8); k = u < 2 ? ouro[2] : u < 4 ? p[3] : Math.abs(u - 8) < 1 ? p[1] : p[2]; } R(g, k, x, y); } for (let x = 1; x < w; x += 3) { R(g, ouro[2], x, 0); R(g, ouro[2], x, h - 1); } return c; }
  const O1 = ['#8a5a24', '#c8964c', '#f0cc80'], TAP = { vermelho: ['#5b1f3a', '#7a2a48', '#983a56', '#b85a6c'], azul: ['#26305e', '#344684', '#4a62a4', '#7090c4'], roxo: ['#362258', '#4c3478', '#664a98', '#8a6cb8'], marrom: ['#4a2c20', '#6a4430', '#8a6044', '#ac8260'], creme: ['#a08058', '#c4a478', '#e0c89c', '#f4e4c0'], verde: ['#24463c', '#33604e', '#487e62', '#6ea282'] };
  const urso = obj(58, 44, (g) => { const P = ['#5a3826', '#7a5036', '#9a6a48', '#b88860', '#d8ac84']; [[10, 12, 7, 5], [48, 12, 7, 5], [10, 34, 7, 5], [48, 34, 7, 5]].forEach(([x, y, a, b]) => bola(g, x, y, a, b, P, 3)); bola(g, 29, 25, 21, 14, P, 4); bola(g, 29, 9, 10, 8, P, 3); [[21, 4], [37, 4]].forEach(([x, y]) => { circulo(g, x, y, 3, P[1]); R(g, P[4], x, y, 2, 2); }); R(g, '#2a1a20', 25, 8, 2, 2); R(g, '#2a1a20', 32, 8, 2, 2); bola(g, 29.5, 13, 4, 3, ['#c8a078', '#d8b48c', '#e8c8a4', '#f4dcc0', '#fff0dc']); R(g, '#2a1a20', 28, 11, 3, 2); [[5, 15], [53, 15], [5, 37], [53, 37]].forEach(([x, y]) => [-2, 0, 2].forEach((k) => R(g, '#f6ecd8', x + k, y, 1, 2))); }, '#3a2218');
  const gente = (g, x, y, pele, cab, roupa, longo) => { R(g, roupa, x - 1, y + 8, 8, 5); R(g, tom(roupa, 1.2), x - 1, y + 8, 2, 5); R(g, pele, x, y + 2, 6, 6); R(g, cab, x - 1, y, 8, 3); if (longo) { R(g, cab, x - 1, y + 2, 1, 7); R(g, cab, x + 6, y + 2, 1, 7); } R(g, '#241a2c', x + 1, y + 4, 1, 2); R(g, '#241a2c', x + 4, y + 4, 1, 2); R(g, tom(pele, 0.8), x + 2, y + 7, 2, 1); };
  const quadro = (fundo, pele, cab, roupa, longo) => obj(20, 22, (g) => { bloco(g, 0, 0, 20, 21, OURO); R(g, fundo, 3, 3, 14, 15); R(g, tom(fundo, 1.3), 3, 3, 14, 5); g.save(); g.beginPath(); g.rect(3, 3, 14, 15); g.clip(); gente(g, 7, 5, pele, cab, roupa, longo); g.restore(); R(g, OURO[4], 2, 2, 3, 1); }, BORDA);
  const quadroG = obj(38, 22, (g) => { bloco(g, 0, 0, 38, 21, OURO); R(g, '#4a3054', 3, 3, 32, 15); R(g, '#6a4668', 3, 3, 32, 5); g.save(); g.beginPath(); g.rect(3, 3, 32, 15); g.clip(); [['#c8a080', '#2a1c20', '#8a2a34', 1], ['#d89868', '#d8a848', '#8a6a48', 1], ['#e8c0a0', '#4a2418', '#46306e', 1], ['#d8a070', '#3a2a1a', '#6a9a5a', 0]].forEach(([p, c, r, l], i) => gente(g, 4 + i * 8, 6 + (i % 2), p, c, r, l)); g.restore(); }, BORDA);
  const quadroD = obj(26, 32, (g) => { bloco(g, 0, 0, 26, 31, OURO); R(g, '#3a2038', 3, 3, 20, 25); R(g, '#5a3050', 3, 3, 20, 7); for (let y = 0; y < 13; y++) { const l = 4 + (y >> 1); R(g, '#c8445a', 13 - l, 15 + y, l * 2, 1); R(g, '#e8788a', 13 - l, 15 + y, 2, 1); R(g, '#8a2a44', 13 + l - 2, 15 + y, 2, 1); } bola(g, 13, 10, 4, 5, ['#c89078', '#e0b094', '#f0ccb0', '#fbe0cc', '#fff0e4']); R(g, '#4a2024', 8, 4, 10, 4); R(g, '#4a2024', 8, 6, 2, 11); R(g, '#4a2024', 16, 6, 2, 11); R(g, '#241a2c', 11, 10); R(g, '#241a2c', 14, 10); R(g, '#c8445a', 12, 13, 2, 1); R(g, OURO[3], 11, 16, 4, 1); }, BORDA);
  const mapaP = obj(32, 24, (g) => { bloco(g, 0, 0, 32, 24, ['#a8804c', '#c8a068', '#e0c08c', '#f0d8ac', '#fdf0d0']); R(g, '#4a9fd4', 3, 3, 26, 18); R(g, '#6cc3d6', 3, 3, 26, 2); bola(g, 11, 10, 7, 5, VERDE, 4); bola(g, 22, 15, 6, 4, VERD2, 4); bola(g, 24, 6, 4, 2, A.NEVE); bola(g, 7, 18, 3, 2, ['#c39a5e', '#d8b673', '#e8cc8c', '#f4dfa8', '#fdf0c8']); for (let k = 0; k < 6; k++) R(g, '#8a2a34', 12 + k * 2, 10 + k); R(g, '#e8505a', 10, 9, 3, 3); R(g, '#e8505a', 23, 15, 2, 2); }, BORDA);
  const escadaD = obj(48, 44, (g) => { bloco(g, 0, 0, 48, 44, MAD); R(g, '#1a1020', 4, 4, 40, 36); for (let i = 0; i < 8; i++) { const x = 39 - i * 5, f = 1.12 - i * 0.12; R(g, tom(MAD[3], f), x, 4, 5, 36); R(g, tom(MAD[4], f), x + 3, 4, 2, 36); R(g, tom(MAD[0], f), x, 4, 1, 36); R(g, tom('#983a56', f), x + 1, 15, 4, 14); R(g, tom('#c8964c', f), x + 1, 14, 4, 1); R(g, tom('#c8964c', f), x + 1, 29, 4, 1); } for (let x = 5; x < 46; x += 9) { circulo(g, x, 2, 1, OURO[3]); circulo(g, x, 41, 1, OURO[3]); } }, BORDA);
  const capacho = (() => { const { c, g } = tela(34, 12); R(g, '#5b1f3a', 1, 0, 32, 12); R(g, '#983a56', 2, 1, 30, 10); R(g, '#c8964c', 3, 2, 11, 1); R(g, '#c8964c', 21, 2, 10, 1); R(g, '#c8964c', 3, 9, 28, 1); textoPixel(g, 'SAÍDA', 17, 3, '#fdeaa0'); for (let y = 0; y < 12; y += 2) { R(g, '#f0cc80', 0, y); R(g, '#f0cc80', 33, y); } return c; })();

  const flamula = obj(18, 22, (g) => { R(g, MAD[3], 1, 1, 16, 2); R(g, MAD[1], 1, 2, 16, 1); for (let y = 3; y < 21; y++) { const l = y < 15 ? 6 : 6 - (y - 14); if (l > 0) { R(g, '#46306e', 9 - l, y, l * 2, 1); R(g, '#624690', 9 - l, y, 2, 1); R(g, OURO[2], 9 - l, y); R(g, OURO[1], 8 + l, y); } } const W = '#fdf6dc'; linha(g, 9, 5, 5, 13, W); linha(g, 9, 5, 13, 13, W); linha(g, 5, 13, 13, 13, W); R(g, W, 9, 7, 1, 9); R(g, W, 7, 9, 5, 1); }, BORDA);
  A.vilas = () => {
    const o = { v_guilda: taverna('YOUSSEF'), v_speratum: taverna('SPERATUM'), v_treino: portaoT, v_tronco: tronco, v_pinho0: pinho(66, 2), v_pinho1: pinho(58, 5), v_pinho2: pinho(48, 7), v_canteiro: canteiro(44, ['#e85a6a', '#f6d85c', '#f6f2e4']), v_canteiro2: canteiro(44, ['#9a8af0', '#f08aa4', '#f6f2e4']), v_banco: banco, v_varal: varal,
      v_banca0: banca('#c8505a', ['#e0503c', '#f0a03c', '#8ab84c']), v_banca1: banca('#4a78aa', ['#d8a85c', '#c88a4c', '#f0d490']), v_feno: feno, v_lenha: lenha, v_cepo: cepo, v_horta0: horta('#e0503c'), v_horta1: horta(null), v_carrinho: carrinho, v_cerca: cercaVila, v_palicada_b: palicadaB, v_flamula: flamula, v_cog0: cogumelo('#d0444c'), v_cog1: cogumelo('#b07848'),
      fonte: fonte(0), fonte_1: fonte(1), fonte_2: fonte(2), fonte_3: fonte(3), v_tronco1: tronco1, v_tronco2: tronco2, v_tronco3: tronco3, v_troncop: troncop, poste, placa: placaM, mastro, fogueira: fogueira(true), fogueira_apagada: fogueira(false), carroca, saco_vermelho: saco(['#5b1f2a', '#84303a', '#b04a4c', '#cc6c64', '#e89c88']), saco_azul: saco(TELHA[1]), torre_laysa: torre, poco, erva_lua: erva, mochila,
      placa_riverwood: placaE('RIVERWOOD', '>'), placa_tryburg: placaE('TRYBURG', '<'), placa_cais: placaE('CAIS', '<'), placa_toca: placaE('TOCA', '>'), palicada_h: palicadaH, palicada_v: palicadaV, cerca_h: cercaVila, cerca_v: cercaV, tocha_pe: tocha,
      circulo_runico: circuloMagico(72, 44, ['#46306e', '#221838', '#6440ac', '#9268dc', '#f4e8ff'], true), circulo_cura: circuloMagico(56, 34, ['#1c6a54', '#143830', '#2ea878', '#5cd09c', '#f0fff8'], false), cristal_cura: cristalCura, suporte_armas: suporte, alvo_arco: alvo, atril,
      estalagmite0: estalag(16, 26), estalagmite1: estalag(20, 36), cristal_nevoa: cristalN, vela_negra: vela(true), vela_apagada: vela(false), cogumelos_luz: cogLuz, poca_caverna: poca, pedregulho: pedreg, garras: garra, monte_ossos: montO, ossos: ossosS, teia: teiaN,
      janela: janela('noite', true), janela_dia: janela('dia', true), janela_tarde: janela('tarde', true), janela_sem: janela('noite'), janela_sem_dia: janela('dia'), janela_sem_tarde: janela('tarde'), janela_chao: janelaC('noite'), janela_chao_dia: janelaC('dia'), janela_chao_tarde: janelaC('tarde'),
      viga_salao: viga, franja_tapete: tapeteN(112, 80, TAP.vermelho, O1), tapete_urso: urso, tapete_porta: capacho, escada_desce: escadaD, mapa_parede: mapaP, quadro_dama: quadroD, quadro_grupo: quadroG,
      quadro_jack: quadro('#345a8e', '#c8a080', '#2a1c20', '#8a2a34', true), quadro_ragnar: quadro('#7a4a34', '#d89868', '#d8a848', '#8a6a48', true), quadro_maria: quadro('#6a3a60', '#e8c0a0', '#4a2418', '#46306e', true) };
    [[0, 'reboco', 0], [1, 'reboco', 1], [2, 'reboco', 0], [3, 'reboco', 1], [4, 'reboco', 0], [5, 'reboco', 1]].forEach(([c, t, f], i) => { o['v_casa' + i] = A.casaVila(c, t, f, i); o['v_cabana' + i] = A.casaVila([2, 3, 1, 0, 3, 2][i], 'tora', (i + 1) % 2, i + 1); });
    for (const k in TAP) o['tapete_' + k] = tapeteN(64, 40, TAP[k], O1);
    return o;
  };

  const construir = VA.construirArte;
  VA.construirArte = function () { if (VA.arte) return VA.arte; const a = construir(); Object.assign(a.objetos, A.vilas()); return a; };
})();
