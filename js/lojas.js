// VANAE — lojas por dentro: ferraria, padaria, mercearia (empório), loja de roupa e peixaria.
// Cada loja é uma sala de 22 x 15 blocos: o vendedor fica atrás do balcão e a conversa de compra é a de sempre (js/comercio.js).
// Loja nova por dentro: 1) móveis em MOVEIS; 2) sala em SALAS; 3) fachada e porta em PORTAS; 4) js/mapa.js, js/som.js e a lista "dentro" de js/cenas.js.
(function () {
  const VA = window.VA, A = VA.arte34, H = VA.historia, F = H.F, T = VA.T;
  const { R, linha, elipse, circulo, tela, textoPixel } = VA.desenho;
  const { bola, bloco, sombra, tom, solto, PEN, MAD, OURO, VERDE, VERD2 } = A, ruido = VA.pintor.ruido;
  const ACO = ['#3c4460', '#5e6a86', '#8a98b4', '#b8c6d8', '#eef6ff'], PAO = ['#8a4a20', '#b87430', '#d89a4c', '#ecbe78', '#fbe2ac'], BARRO = ['#6e3422', '#93492c', '#b4633c', '#d08455', '#ecac7c'];
  const PANO = ['#a88c70', '#ccb494', '#e8d8b8', '#f8eed6', '#ffffff'], GELO = ['#8ab4d0', '#aed0e4', '#cce6f2', '#e6f6fc', '#ffffff'], VERM = ['#6a1e30', '#94283a', '#c23c44', '#e0645a', '#f8a088'], TIJ = ['#4a2430', '#74383a', '#944c44', '#b06450', '#cc8668'];
  const PEIXE = [['#3c5a7a', '#5c86a8', '#8ab8d8', '#bcdcf0', '#f0fcff'], ['#8a4434', '#bc6a4c', '#e89a7c', '#f8c4a8', '#ffeadc'], ['#6e5a2c', '#9a803c', '#c8a85c', '#e6cc88', '#fcf0c4']];

  // um ponto de folga em volta: o contorno fecha inteiro, mesmo no móvel que ocupa o desenho todo
  const obj = (w, h, fn, borda) => A.obj(w + 2, h + 2, (g, c) => { g.save(); g.translate(1, 1); fn(g, c); g.restore(); }, borda);
  // ---------- peças que se repetem ----------
  function tampo(g, x, y, w, h, p) { p = p || MAD; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const t = (b / 5) | 0; R(g, tom(p, 0.72 - (b % 5 === 4 ? 0.3 : 0) + (ruido(a * 0.25 + t * 30, b * 1.4, 4, 7) - 0.5) * 0.35, a, b), x + a, y + b); } R(g, p[4], x, y, w, 1); R(g, p[1], x, y + h, w, 3); R(g, p[0], x, y + h + 3, w, 1); }
  const tabuas = (g, x, y, w, h, p, larg) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const u = a % larg; R(g, tom(p, 0.55 - (u === larg - 1 ? 0.4 : u === 0 ? -0.2 : 0) + (ruido(a + x, b * 0.3, 4, 5) - 0.5) * 0.3, a, b), x + a, y + b); } };
  const tijolos = (g, x, y, w, h, p, dentro) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { if (dentro && !dentro(x + a, y + b)) continue; const l = (b / 6) | 0, v = b % 6, u = (a + (l % 2) * 6) % 12, k = ruido(((a + (l % 2) * 6) / 12 | 0) * 13 + l * 7, l * 11, 3, 8); R(g, v === 5 || u === 11 ? p[0] : v === 0 ? p[Math.min(4, 3 + (k > 0.6))] : p[k < 0.35 ? 1 : k < 0.7 ? 2 : 3], x + a, y + b); } };
  const vela = (g, x, y) => { R(g, OURO[1], x - 2, y + 5, 5, 2); R(g, '#f8ecd0', x, y, 2, 5); R(g, '#ffb84c', x, y - 3, 2, 3); R(g, '#fff4c0', x, y - 2, 1, 2); };
  const pao = (g, x, y, s) => { bola(g, x, y, s || 5, (s || 5) * 0.65, PAO); [-2, 1].forEach((d) => R(g, PAO[0], x + d, y - 2, 1, 2)); };
  const baguete = (g, x, y, h) => { R(g, PAO[2], x, y, 3, h); R(g, PAO[4], x, y, 1, h); R(g, PAO[1], x + 2, y + 1, 1, h - 1); for (let k = 3; k < h - 1; k += 4) R(g, PAO[0], x + 1, y + k, 2, 1); };
  const bolo = (g, x, y, c) => { R(g, '#f8ecd8', x - 6, y - 4, 13, 7); R(g, c, x - 6, y - 5, 13, 3); [-5, -1, 3].forEach((d) => R(g, c, x + d, y - 2, 2, 2)); R(g, '#c8303c', x - 1, y - 8, 3, 3); R(g, '#ff9a94', x - 1, y - 8); R(g, '#d8b894', x - 6, y + 2, 13, 1); };
  const vidro = (g, x, y, c, h) => { h = h || 8; R(g, c, x, y - h + 2, 6, h - 2); R(g, 'rgba(255,255,255,0.45)', x + 1, y - h + 3, 1, h - 4); R(g, '#e8f4f8', x, y - h, 6, 2); R(g, MAD[3], x + 1, y - h - 2, 4, 2); };
  const garrafa = (g, x, y, c) => { R(g, c, x, y - 7, 4, 7); R(g, c, x + 1, y - 11, 2, 4); R(g, 'rgba(255,255,255,0.5)', x, y - 6, 1, 4); R(g, '#f4e6c0', x, y - 4, 4, 2); R(g, MAD[3], x + 1, y - 12, 2, 1); };
  const queijo = (g, x, y) => { elipse(g, x, y - 1, 7, 3, '#c88a24'); R(g, '#e8b43c', x - 7, y - 5, 15, 4); elipse(g, x, y - 5, 7, 2, '#fbe28a'); R(g, '#c88a24', x - 3, y - 3, 2, 1); R(g, '#c88a24', x + 3, y - 2, 1, 1); };
  // peixe deitado de lado, com barriga clara, escama, barbatana e olho
  const peixe = (g, x, y, p, s) => { const r = s || 7; bola(g, x, y, r, r * 0.42, p); for (let k = 0; k < 4; k++) R(g, p[k < 2 ? 1 : 2], x + r - 1 + k, y - 1 - k, 1, 3 + k * 2); R(g, p[1], x - 1, y - Math.round(r * 0.42) - 1, 4, 1); R(g, '#ffffff', x - r + 2, y - 1, 2, 2); R(g, '#141828', x - r + 2, y - 1); R(g, p[1], x - r + 5, y - 1, 1, 3); [0, 3].forEach((d) => R(g, p[4], x + d, y - 1)); };
  const saco = (g, x, y, c, cheio) => { bola(g, x, y - 7, 9, 8, PANO); R(g, PANO[1], x - 7, y - 1, 15, 1); elipse(g, x, y - 13, 7, 3, PANO[1]); elipse(g, x, y - 14, 6, 2, cheio || PANO[3]); if (c) R(g, c, x - 3, y - 7, 7, 3); };
  const caixote = (g, x, y, w, h) => { R(g, MAD[0], x, y, w, h); for (let k = 0; k < h; k += 5) { R(g, MAD[2], x, y + k, w, 4); R(g, MAD[3], x, y + k, w, 1); } [x, x + w - 3].forEach((a) => { R(g, MAD[3], a, y, 3, h); R(g, MAD[4], a, y, 1, h); [2, h - 3].forEach((b) => R(g, MAD[0], a + 1, y + b)); }); };
  const barrica = (g, x, y, w, h, topo) => { for (let b = 0; b < h; b++) { const l = Math.round(w / 2 - 2 + Math.sin((b / h) * Math.PI) * 2); for (let a = -l; a <= l; a++) R(g, b === 4 || b === h - 5 ? PEN[a < 0 ? 3 : 1] : tom(MAD, 0.7 - (a + l) / (l * 2.6) - ((a + 40) % 5 === 0 ? 0.2 : 0), a + 40, b), x + a, y - h + b); } elipse(g, x, y - h, (w >> 1) - 2, 3, MAD[1]); elipse(g, x, y - h, (w >> 1) - 4, 2, topo || MAD[3]); };

  // balcão: 46 de altura, tampo a partir de y = 10. tipo da frente e o que fica em cima mudam em cada loja
  const balcao = (w, p, frente, cima) => obj(w, 46, (g) => {
    sombra(g, w / 2, 43, w / 2 - 2, 2); tabuas(g, 3, 20, w - 6, 22, p, 20); R(g, p[0], 3, 40, w - 6, 2); R(g, p[3], 3, 38, w - 6, 1);
    if (frente) frente(g, w); tampo(g, 0, 10, w, 10); solto(g, (q) => cima(q, w));
  });

  // panos: cinco tons de cada cor
  const TEC = { vinho: VERM, azul: ['#1e3060', '#304a86', '#4668b0', '#6a90d8', '#b0ccf8'], verde: ['#1e4a34', '#2c6a48', '#3c8a5c', '#64b07c', '#a8dca8'], ouro: OURO, roxo: ['#3a2450', '#56367a', '#7650a0', '#9c78c8', '#ccb0ec'], rosa: ['#7a3a5c', '#a4527a', '#c8749a', '#e8a4c0', '#fbd8e6'], palha: ['#74521c', '#a87c30', '#dcb050', '#f8dc88', '#fff0b8'] };
  // roupa no cabide: x = meio, y = ombro, h = altura, w = meia largura embaixo
  const veste = (q, x, y, p, h, w) => { R(q, ACO[3], x, y - 5, 1, 4); R(q, MAD[3], x - 3, y - 1, 7, 1); for (let b = 0; b < h; b++) { const l = b < 2 ? 3 : Math.round(3 + ((w - 3) * b) / h); for (let a = -l; a <= l; a++) R(q, tom(p, 0.8 - (a + l) / (l * 2.5) - ((a + 20) % 4 === 0 ? 0.18 : 0), a + 20, b), x + a, y + b); } R(q, p[4], x - 1, y, 3, 1); R(q, p[0], x - w + 1, y + h - 2, w * 2 - 1, 1); };
  // manequim de madeira com vestido e faixa
  const manequim = (p, faixa) => obj(30, 58, (g) => { sombra(g, 15, 55, 10, 2); R(g, MAD[1], 14, 40, 3, 14); bloco(g, 7, 52, 17, 3, MAD); bola(g, 15, 6, 4, 5, ['#8a6a48', '#b08c64', '#d0ae84', '#e8cca8', '#fbe8cc']); R(g, '#b08c64', 14, 11, 3, 3); for (let y = 13; y < 46; y++) { const l = y < 16 ? 6 + y - 13 : y < 25 ? 7 - ((y - 16) >> 2) : 5 + Math.round((y - 25) * 0.36); for (let a = -l; a <= l; a++) R(g, tom(p, 0.78 - (a + l) / (l * 2.5) - ((a + 40) % 5 === 0 && y > 25 ? 0.2 : 0), a + 40, y), 15 + a, y); } R(g, faixa[2], 10, 24, 11, 3); R(g, faixa[4], 10, 24, 11, 1); R(g, faixa[3], 3, 43, 25, 2); R(g, faixa[3], 11, 13, 9, 1); });

  // ---------- móveis ----------
  const MOVEIS = {
    // ===== ferraria =====
    lf_forja: () => obj(88, 104, (g) => {
      sombra(g, 44, 100, 42, 3); tijolos(g, 26, 0, 36, 34, PEN); for (let y = 24; y < 44; y++) { const l = 18 + Math.round((y - 24) * 1.1); tijolos(g, 44 - l, y, l * 2, 1, PEN); R(g, PEN[(y - 24) % 6 < 1 ? 0 : (y - 24) % 6 === 1 ? 4 : 2], 44 - l, y, l * 2, 1); } // coifa
      bloco(g, 1, 43, 86, 6, PEN); tijolos(g, 4, 49, 80, 50, PEN); // corpo
      for (let y = 50; y < 74; y++) { const l = y < 58 ? Math.round(28 * Math.sqrt(1 - ((58 - y) / 8.6) ** 2)) : 28; R(g, y > 68 ? '#4a1a14' : '#1a0e16', 44 - l, y, l * 2, 1); }
      for (let x = 18; x < 71; x += 5) bola(g, x, 73 - (x % 3), 4, 3, x % 2 ? ['#2a1418', '#4a1c1a', '#8a2c1c', '#e0602c', '#ffc45c'] : ['#1c141c', '#2c2028', '#463440', '#64505c', '#8a7480']); // brasas
      bloco(g, 0, 76, 88, 7, PEN); [12, 70].forEach((x) => { R(g, ACO[0], x, 84, 7, 9); R(g, ACO[2], x, 84, 7, 1); }); R(g, '#1a0e16', 32, 88, 24, 11); R(g, '#3a2430', 34, 90, 20, 9); [36, 42, 48].forEach((x) => bola(g, x, 97, 4, 3, ['#120d14', '#1e1620', '#30242e', '#4a3a46', '#6e5c68'])); // carvão embaixo
      solto(g, (q) => { linha(q, 60, 74, 82, 64, ACO[2]); linha(q, 60, 75, 82, 65, ACO[0]); R(q, '#ffb04c', 56, 73, 7, 3); R(q, '#fff0a8', 56, 73, 4, 1); }); // ferro em brasa
    }),
    lf_fole: () => obj(34, 34, (g) => { sombra(g, 17, 31, 14, 2); R(g, MAD[1], 6, 22, 4, 10); R(g, MAD[1], 24, 22, 4, 10); for (let k = 0; k < 12; k++) { const l = 14 - Math.abs(k - 5); R(g, k % 3 === 0 ? '#5a3424' : k % 3 === 1 ? '#a06844' : '#80502f', 17 - l, 10 + k, l * 2, 1); } bloco(g, 2, 7, 29, 4, MAD); bloco(g, 2, 21, 29, 4, MAD); R(g, ACO[1], 0, 15, 4, 3); R(g, MAD[3], 28, 2, 3, 7); circulo(g, 29, 2, 2, OURO[3]); }),
    lf_bigorna: () => obj(38, 34, (g) => { sombra(g, 19, 31, 15, 2); for (let y = 18; y < 31; y++) for (let x = 8; x < 30; x++) R(g, tom(MAD, 0.75 - (x - 8) / 34 - (x % 6 === 0 ? 0.15 : 0), x, y), x, y); elipse(g, 19, 18, 11, 3, MAD[4]); R(g, ACO[0], 8, 27, 22, 2); R(g, ACO[2], 8, 27, 22, 1); solto(g, (q) => { bloco(q, 13, 14, 13, 4, ACO); R(q, ACO[1], 15, 10, 9, 4); R(q, ACO[2], 15, 10, 4, 4); bloco(q, 9, 5, 23, 6, ACO); for (let k = 0; k < 7; k++) R(q, ACO[k < 3 ? 3 : 2], 8 - k, 5 + (k >> 1), 1, 5 - (k >> 1) * 1.3); R(q, ACO[4], 9, 5, 22, 1); }); }),
    lf_tina: () => obj(30, 32, (g) => { sombra(g, 15, 29, 12, 2); barrica(g, 15, 30, 26, 21, '#3c7a9c'); elipse(g, 15, 8, 9, 2, '#5cacc8'); R(g, '#c8f0f8', 9, 7, 5, 1); solto(g, (q) => { linha(q, 20, 9, 25, 0, ACO[3]); linha(q, 21, 9, 26, 0, ACO[1]); }); }),
    lf_painel: () => obj(104, 52, (g) => { // armas penduradas na parede
      bloco(g, 0, 0, 104, 50, MAD); tabuas(g, 3, 3, 98, 44, ['#3a2030', '#54303a', '#6e4244', '#865650', '#a4705e'], 12);
      solto(g, (q) => {
        [[12, '#8a2f3c'], [24, '#345a8e'], [36, '#3c8a62']].forEach(([x, c]) => { R(q, ACO[3], x, 6, 2, 25); R(q, ACO[1], x + 2, 7, 1, 24); R(q, ACO[4], x, 6, 1, 24); R(q, OURO[3], x - 3, 31, 9, 2); R(q, c, x, 33, 3, 7); circulo(q, x + 1, 41, 1, OURO[3]); });
        bola(q, 56, 25, 12, 13, VERM); for (let k = 0; k < 70; k++) { const n = k * 0.09; R(q, ACO[k % 7 ? 2 : 4], 56 + Math.cos(n) * 12, 25 + Math.sin(n) * 13); } R(q, OURO[3], 55, 14, 3, 23); R(q, OURO[3], 46, 24, 21, 3); bola(q, 56, 25, 4, 4, OURO); // escudo
        [76, 92].forEach((x, i) => { R(q, MAD[3], x, 7, 2, 36); R(q, MAD[1], x + 1, 7, 1, 36); if (i) { bloco(q, x - 6, 8, 14, 8, ACO); } else for (let k = 0; k < 13; k++) { const l = 9 - Math.abs(k - 6) * 0.55; R(q, ACO[k < 5 ? 3 : 2], x - l, 8 + k, l - 0, 1); R(q, ACO[4], x - l, 8 + k); } });
      });
    }),
    lf_balcao: () => balcao(104, MAD, (g, w) => { [14, 38, 62, 86].forEach((x) => { R(g, ACO[0], x - 5, 25, 13, 12); R(g, ACO[1], x - 5, 25, 12, 11); R(g, ACO[3], x - 5, 25, 12, 1); [[-4, 27], [5, 27], [-4, 34], [5, 34]].forEach(([a, b]) => R(g, ACO[4], x + a, b)); }); }, (q) => {
      R(q, MAD[1], 6, 11, 30, 6); R(q, VERM[1], 7, 11, 28, 5); [[9, 0], [18, 1], [27, 2]].forEach(([x, i]) => { R(q, ACO[4], x, 8, 1, 6); R(q, ACO[2], x + 1, 8, 1, 6); R(q, OURO[3], x - 1, 14, 4, 1); R(q, ['#345a8e', '#3c8a62', '#8a2f3c'][i], x, 15, 2, 2); }); // facas no pano
      bola(q, 69, 11, 7, 7, ACO, 0, (x, y) => y > 14); R(q, '#1a1826', 65, 11, 9, 2); R(q, OURO[3], 68, 5, 3, 8); R(q, ACO[1], 62, 14, 15, 2); // elmo
      [[83, 15], [88, 15], [85, 12]].forEach(([x, y]) => { R(q, OURO[2], x - 2, y, 5, 2); R(q, OURO[4], x - 2, y, 5, 1); }); vela(q, 97, 7);
    }),
    lf_bancada: () => obj(60, 50, (g) => { // aqui a Brida melhora os baús
      sombra(g, 30, 47, 27, 2); [4, 51].forEach((x) => { R(g, MAD[1], x, 32, 5, 15); R(g, MAD[3], x, 32, 1, 15); }); R(g, MAD[1], 6, 40, 48, 3); tampo(g, 0, 23, 60, 9);
      const b = MOVEIS.bau; if (b) g.drawImage(b, 8, 4); solto(g, (q) => { linha(q, 40, 27, 50, 21, MAD[3]); linha(q, 40, 28, 50, 22, MAD[1]); bloco(q, 49, 16, 7, 8, ACO); [[38, 23], [42, 21]].forEach(([x, y]) => { R(q, ACO[3], x, y, 4, 2); R(q, ACO[1], x, y + 2, 4, 1); }); });
    }),
    lf_lingotes: () => obj(38, 28, (g) => { sombra(g, 19, 25, 16, 2); bloco(g, 2, 21, 34, 4, MAD); [[4, 15, ACO], [15, 15, ACO], [26, 15, OURO], [9, 9, ACO], [20, 9, BARRO], [15, 3, ACO]].forEach(([x, y, p]) => { R(g, p[1], x - 1, y + 2, 11, 4); R(g, p[3], x, y, 9, 2); R(g, p[4], x, y, 9, 1); R(g, p[2], x - 1, y + 2, 11, 2); R(g, p[0], x + 9, y + 2, 1, 4); }); }),
    lf_carvao: () => obj(38, 26, (g) => { sombra(g, 19, 23, 17, 2); const p = ['#120d14', '#1e1620', '#30242e', '#4e3e4a', '#7a6874']; [[8, 18, 6], [19, 18, 7], [30, 18, 6], [13, 12, 6], [24, 12, 6], [19, 6, 5]].forEach(([x, y, r]) => bola(g, x, y, r, r * 0.8, p, 3)); solto(g, (q) => { linha(q, 28, 16, 35, 1, MAD[3]); linha(q, 29, 16, 36, 1, MAD[1]); R(q, ACO[2], 24, 15, 6, 6); R(q, ACO[4], 24, 15, 6, 1); }); }),
    lf_rebolo: () => obj(38, 36, (g) => { sombra(g, 19, 33, 15, 2); [[8, 14], [28, 24]].forEach(([a, b]) => { linha(g, a, 32, b, 14, MAD[3]); linha(g, a + 1, 32, b + 1, 14, MAD[2]); linha(g, a + 2, 32, b + 2, 14, MAD[1]); }); bloco(g, 8, 27, 24, 3, MAD); circulo(g, 19, 14, 12, PEN[0]); bola(g, 19, 14, 11, 11, PEN, 3); circulo(g, 19, 14, 3, MAD[1]); circulo(g, 19, 14, 2, OURO[3]); R(g, ACO[2], 21, 13, 11, 2); R(g, MAD[3], 31, 9, 3, 6); }),
    // ===== padaria =====
    lp_forno: () => obj(92, 104, (g) => {
      sombra(g, 46, 100, 43, 3); tijolos(g, 34, 0, 24, 34, BARRO); R(g, BARRO[4], 32, 0, 28, 3);
      const cup = (x, y) => ((x - 46) / 44) ** 2 + ((y - 62) / 42) ** 2 < 1 && y < 74; for (let y = 20; y < 74; y++) for (let x = 2; x < 90; x++) if (cup(x, y)) R(g, tom(PANO, 0.92 - ((x - 2) / 88) * 0.45 - Math.max(0, (y - 50) / 90) + (ruido(x, y, 7, 3) - 0.5) * 0.3, x, y), x, y);
      for (let k = 0; k <= 14; k++) { const a = Math.PI * (k / 14); bloco(g, Math.round(46 - Math.cos(a) * 25) - 4, Math.round(64 - Math.sin(a) * 23) - 3, 8, 7, BARRO); }
      for (let y = 44; y < 74; y++) { const l = y < 64 ? Math.round(21 * Math.sqrt(Math.max(0, 1 - ((64 - y) / 20.5) ** 2))) : 21; R(g, y > 68 ? '#5a2014' : '#1e0f14', 46 - l, y, l * 2, 1); }
      bloco(g, 0, 73, 92, 7, BARRO); tijolos(g, 3, 80, 86, 19, BARRO); R(g, '#1e0f14', 32, 83, 28, 16); [[36, 95], [44, 95], [52, 95], [40, 89], [48, 89]].forEach(([x, y]) => { circulo(g, x + 1, y, 3, MAD[1]); circulo(g, x + 1, y, 2, MAD[4]); }); // lenha embaixo
      solto(g, (q) => { [32, 60].forEach((x) => pao(q, x, 70, 5)); pao(q, 82, 70, 5); });
    }),
    lp_estante: () => obj(72, 72, (g) => { sombra(g, 36, 69, 33, 2); bloco(g, 0, 0, 72, 69, MAD); [4, 26, 48].forEach((y) => { R(g, '#3a1e1e', 4, y, 64, 18); R(g, '#54302a', 4, y, 64, 4); }); solto(g, (q) => { [12, 26, 40, 58].forEach((x, i) => pao(q, x, 17, i % 2 ? 6 : 5)); [8, 13, 18, 23, 28].forEach((x, i) => baguete(q, x, 28 + (i % 2), 14)); [42, 58].forEach((x) => { circulo(q, x, 37, 6, PAO[1]); circulo(q, x, 36, 6, PAO[3]); circulo(q, x, 36, 2, '#3a1e1e'); }); [12, 28].forEach((x) => bola(q, x, 60, 7, 5, PAO)); bolo(q, 48, 62, '#e87a94'); vidro(q, 60, 65, '#e8a43c', 10); }, '#2e1418'); [22, 44, 66].forEach((y) => { R(g, MAD[4], 2, y, 68, 1); R(g, MAD[2], 2, y + 1, 68, 2); }); }),
    lp_balcao: () => balcao(120, ['#5a3424', '#86563a', '#b07c50', '#d0a070', '#ecc898'], (g) => { // vitrine de vidro
      R(g, MAD[0], 8, 22, 68, 17); R(g, '#5a3a3c', 9, 23, 66, 15); R(g, '#fff0c0', 9, 23, 66, 2); solto(g, (q) => { [[16, '#e87a94'], [32, '#8a5030'], [48, '#f0c454']].forEach(([x, c]) => bolo(q, x, 35, c)); [60, 69].forEach((x) => { R(q, '#c88a4c', x - 3, 33, 7, 4); R(q, '#f8b8c8', x - 3, 30, 7, 3); R(q, '#ffffff', x, 28, 2, 2); }); }, '#2e1418'); g.fillStyle = 'rgba(220,244,255,0.16)'; g.fillRect(9, 23, 66, 15); R(g, 'rgba(255,255,255,0.45)', 13, 24, 1, 12); R(g, 'rgba(255,255,255,0.3)', 15, 24, 1, 12);
    }, (q) => { bola(q, 20, 15, 12, 4, ['#7a4a24', '#9c6834', '#c08c50', '#dcb078', '#f4d8a8']); [12, 20, 28].forEach((x) => pao(q, x, 11, 5)); // cesto
      R(q, '#d8e4ec', 77, 16, 22, 2); bolo(q, 88, 13, '#e87a94'); vela(q, 110, 7); }),
    lp_mesa: () => obj(74, 46, (g) => { sombra(g, 37, 43, 32, 2); [6, 63].forEach((x) => { R(g, MAD[1], x, 26, 5, 16); R(g, MAD[3], x, 26, 1, 16); }); R(g, MAD[1], 8, 36, 56, 3); tampo(g, 0, 10, 74, 16, ['#6a4430', '#96684a', '#bc8c64', '#d8b088', '#f0d4b0']); const r = VA.rng(4); for (let k = 0; k < 120; k++) R(g, '#fffaf0', 14 + ((r() * 46) | 0), 12 + ((r() * 12) | 0)); solto(g, (q) => { bola(q, 26, 17, 10, 6, ['#c8a87c', '#e0c49c', '#f0dcb8', '#faeed4', '#ffffff']); [46, 54, 62].forEach((x, i) => bola(q, x, 14 + (i % 2) * 6, 4, 3, ['#c8a87c', '#e0c49c', '#f0dcb8', '#faeed4', '#ffffff'])); R(q, MAD[4], 4, 20, 4, 2); R(q, MAD[3], 38, 21, 12, 3); R(q, MAD[4], 38, 21, 12, 1); R(q, VERM[2], 36, 22, 2, 1); R(q, VERM[2], 50, 22, 2, 1); bola(q, 9, 14, 6, 4, ['#7a8aa0', '#a0b0c4', '#c8d4e0', '#e8f0f6', '#ffffff']); R(q, '#fffaf0', 6, 11, 7, 2); }); }),
    lp_sacos: () => obj(46, 34, (g) => { sombra(g, 23, 31, 20, 2); saco(g, 12, 30, '#c8843c'); saco(g, 32, 31, '#c8843c', '#fffaf0'); saco(g, 22, 22, '#c8843c', '#fffaf0'); }),
    lp_grade: () => obj(40, 60, (g) => { sombra(g, 20, 57, 16, 2); [3, 34].forEach((x) => { R(g, ACO[1], x, 2, 3, 53); R(g, ACO[3], x, 2, 1, 53); }); [13, 28, 43].forEach((y, i) => { R(g, ACO[3], 3, y, 34, 1); R(g, ACO[1], 3, y + 1, 34, 2); solto(g, (q) => { if (i === 1) [9, 15, 21, 27].forEach((x) => { circulo(q, x + 2, y - 3, 2, PAO[1]); circulo(q, x + 2, y - 4, 2, PAO[3]); }); else [11, 21, 31].forEach((x) => pao(q, x - 1, y - 3, 4)); }); }); [5, 33].forEach((x) => circulo(g, x + 1, 56, 1, '#241a2c')); }),
    lp_cesto: () => obj(28, 36, (g) => { sombra(g, 14, 33, 11, 2); [6, 10, 14, 18].forEach((x, i) => baguete(g, x, 2 + (i % 2) * 3, 20)); for (let y = 18; y < 33; y++) { const l = 11 - ((y - 18) >> 3); for (let a = -l; a <= l; a++) R(g, ['#8a5a2c', '#b07c40', '#d0a060'][(((a + 40) >> 1) + (y >> 1)) % 3], 14 + a, y); } R(g, '#e8c07c', 2, 17, 24, 2); }),
    lp_mesinha: () => obj(42, 34, (g) => { sombra(g, 21, 31, 13, 2); R(g, MAD[1], 19, 16, 5, 14); R(g, MAD[3], 19, 16, 1, 14); bloco(g, 13, 28, 17, 3, MAD); elipse(g, 21, 13, 19, 9, MAD[0]); elipse(g, 21, 11, 19, 9, '#e0e8f0'); elipse(g, 21, 11, 17, 8, '#ffffff'); for (let k = 0; k < 18; k += 1) { const n = k * 0.35; R(g, '#e87a94', 21 + Math.cos(n) * 18, 11 + Math.sin(n) * 8, 2, 1); } solto(g, (q) => { bolo(q, 14, 12, '#8a5030'); R(q, '#fdf6dc', 27, 9, 6, 5); R(q, '#8a4a20', 28, 9, 4, 1); R(q, '#d8c8a8', 33, 10, 2, 2); R(q, '#6aa0c8', 20, 2, 3, 6); circulo(q, 21, 1, 1, '#f08aa4'); }); }),
    // ===== mercearia =====
    le_estante0: () => obj(76, 74, (g) => { sombra(g, 38, 71, 35, 2); bloco(g, 0, 0, 76, 71, MAD); [4, 27, 50].forEach((y) => { R(g, '#2e2422', 4, y, 68, 18); R(g, '#443630', 4, y, 68, 4); }); solto(g, (q) => { ['#c8445a', '#e8a43c', '#6cba52', '#8a5ab8', '#d8843c', '#4a9ad8', '#c8445a'].forEach((c, i) => vidro(q, 7 + i * 9, 22, c, i % 2 ? 11 : 9)); ['#3c6a3c', '#6a2a4a', '#c89a3c', '#3c6a3c', '#345a8e', '#6a2a4a', '#8a3a2c', '#c89a3c'].forEach((c, i) => garrafa(q, 7 + i * 8, 45, c)); [16, 38].forEach((x) => queijo(q, x, 68)); [[52, '#c8445a'], [60, '#4a78aa']].forEach(([x, c]) => { R(q, c, x, 58, 7, 10); R(q, '#f4e6c0', x, 61, 7, 4); R(q, ACO[3], x, 57, 7, 1); }); }, '#1e1616'); [22, 45, 68].forEach((y) => { R(g, MAD[4], 2, y, 72, 1); R(g, MAD[2], 2, y + 1, 72, 2); }); }),
    le_estante1: () => obj(76, 74, (g) => { sombra(g, 38, 71, 35, 2); bloco(g, 0, 0, 76, 71, MAD); [4, 27].forEach((y) => { R(g, '#2e2422', 4, y, 68, 18); R(g, '#443630', 4, y, 68, 4); }); solto(g, (q) => { [['#a84a5a', 8], ['#4a78aa', 21], ['#6a9a5a', 34], ['#c89a3c', 47], ['#8a6ab8', 60]].forEach(([c, x]) => { R(q, c, x - 3, 13, 12, 8); R(q, 'rgba(255,255,255,0.3)', x - 3, 13, 12, 2); circulo(q, x + 3, 11, 4, c); circulo(q, x + 3, 11, 1, '#f4e6c0'); }); [8, 24].forEach((x) => { R(q, PANO[2], x, 33, 12, 12); R(q, PANO[0], x + 2, 37, 8, 4); }); [44, 52, 60].forEach((x) => { R(q, OURO[2], x, 38, 6, 7); R(q, '#f4e6c0', x, 35, 6, 3); R(q, '#ffffff', x + 2, 32, 2, 3); }); }, '#1e1616'); [22, 45].forEach((y) => { R(g, MAD[4], 2, y, 72, 1); R(g, MAD[2], 2, y + 1, 72, 2); }); [4, 28, 52].forEach((x) => { bloco(g, x, 50, 20, 17, MAD); circulo(g, x + 10, 58, 1, OURO[4]); R(g, '#f4e6c0', x + 5, 53, 10, 3); }); }),
    le_varal: () => obj(104, 30, (g) => { bloco(g, 0, 0, 104, 4, MAD); solto(g, (q) => { [8, 20, 32].forEach((x, i) => { R(q, PANO[1], x + 1, 3, 1, 4); bola(q, x + 1, 14, 4, 8, [['#5a1c20', '#7a2c2c', '#9c4038', '#c06a54', '#e8a48c'], ['#6a3018', '#8a4824', '#ac6838', '#cc8c58', '#ecc090'], ['#5a1c20', '#7a2c2c', '#9c4038', '#c06a54', '#e8a48c']][i]); }); [46, 56].forEach((x) => { R(q, PANO[1], x, 3, 1, 5); for (let k = 0; k < 5; k++) bola(q, x + (k % 2 ? 2 : -2), 10 + k * 3, 3, 3, PANO); }); [70, 80].forEach((x) => { R(q, PANO[1], x, 3, 1, 4); for (let k = 0; k < 6; k++) { R(q, VERM[2 + (k % 2)], x + (k % 2 ? 1 : -3), 8 + k * 3, 3, 4); } }); bola(q, 94, 15, 7, 9, ['#8a4a34', '#b46a48', '#d88c60', '#ecb088', '#fcd8bc']); R(q, '#f4e6c0', 93, 4, 2, 4); }); }),
    le_balcao: () => balcao(112, ['#2c4434', '#3c5e44', '#527a56', '#74986c', '#a4c08c'], (g) => { [18, 46, 74, 100].forEach((x, i) => { if (i < 3) { circulo(g, x, 30, 6, OURO[1]); circulo(g, x, 30, 5, '#f4e6c0'); R(g, ['#c8445a', '#e8a43c', '#6a9a5a'][i], x - 2, 28, 5, 5); R(g, VERDE[2], x, 26, 2, 2); } }); }, (q) => { // balança, potes e caixa
      R(q, OURO[1], 22, 4, 2, 11); R(q, OURO[1], 17, 15, 12, 2); R(q, OURO[3], 11, 4, 24, 1); [11, 34].forEach((x, i) => { linha(q, x, 5, x - 4, 10 + i, OURO[2]); linha(q, x, 5, x + 4, 10 + i, OURO[2]); R(q, OURO[3], x - 5, 10 + i, 11, 2); }); circulo(q, 11, 8, 2, '#c8445a'); circulo(q, 23, 3, 1, OURO[4]);
      vidro(q, 70, 17, '#e85a7a', 11); vidro(q, 79, 17, '#f0c83c', 11); vidro(q, 88, 17, '#7ac86c', 11); vela(q, 103, 7); }),
    le_legumes: () => obj(100, 54, (g) => { // banca em degraus com caixas de verduras
      sombra(g, 50, 51, 46, 2); [[2, 6], [2, 28]].forEach(([x, y]) => [0, 32, 64].forEach((d) => { caixote(g, x + d, y + 6, 32, 15); R(g, '#2a1a1c', x + d + 2, y + 4, 28, 5); }));
      solto(g, (q) => { const linhaDe = (x, y, faz) => { for (let k = 0; k < 5; k++) faz(x + 5 + k * 5, y + (k % 2)); };
        linhaDe(2, 9, (x, y) => { R(q, VERDE[3], x - 1, y - 6, 3, 4); R(q, '#e87830', x - 1, y - 3, 3, 6); R(q, '#ffa860', x - 1, y - 3, 1, 5); }); linhaDe(34, 9, (x, y) => bola(q, x, y - 1, 3, 3, VERM)); linhaDe(66, 9, (x, y) => { bola(q, x, y - 1, 4, 4, VERD2); R(q, VERD2[4], x, y - 3, 1, 4); });
        linhaDe(2, 31, (x, y) => bola(q, x, y - 1, 4, 3, ['#6a4a28', '#8c683c', '#b08a54', '#cca874', '#e8cc9c'])); linhaDe(34, 31, (x, y) => { bola(q, x, y - 1, 3, 3, ['#8a4a5c', '#b06a78', '#d090a0', '#ecb8c0', '#ffe4e8']); R(q, '#e8d8b8', x, y - 5, 1, 2); }); linhaDe(66, 31, (x, y) => { bola(q, x, y - 1, 3, 3, ['#8a7a1c', '#b8a02c', '#e0c844', '#f4e47c', '#fffac0']); R(q, VERDE[2], x, y - 5, 2, 2); }); });
      [8, 40, 72].forEach((x) => { R(g, '#f4e6c0', x + 4, 39, 12, 6); R(g, '#6a4a3a', x + 6, 41, 8, 1); R(g, '#c8445a', x + 6, 43, 4, 1); });
    }),
    le_sacos: () => obj(56, 34, (g) => { sombra(g, 28, 31, 25, 2); saco(g, 11, 31, '#6a9a5a', '#e8c868'); saco(g, 29, 31, '#4a78aa', '#8a5030'); saco(g, 46, 31, '#c8445a', '#d8d8c0'); solto(g, (q) => { linha(q, 30, 17, 36, 8, MAD[4]); R(q, MAD[3], 26, 16, 5, 3); }); }),
    le_barris: () => obj(56, 38, (g) => { sombra(g, 28, 35, 25, 2); barrica(g, 14, 36, 26, 24, '#6cba52'); [[9, 11], [15, 12], [19, 11]].forEach(([x, y]) => elipse(g, x, y, 2, 1, '#2f7a42')); barrica(g, 42, 36, 26, 24, '#c8343c'); [[37, 11], [42, 12], [47, 11], [42, 9]].forEach(([x, y]) => bola(g, x, y - 1, 3, 3, VERM)); }),
    le_escada: () => obj(26, 64, (g) => { sombra(g, 13, 61, 10, 1); [[5, 2], [17, 20]].forEach(([a, b]) => { for (let k = 0; k < 3; k++) linha(g, a + k + (a > 10 ? -1 : 2), 2, b + k, 60, MAD[3 - k]); }); [10, 20, 30, 40, 50].forEach((y) => { R(g, MAD[4], 5, y, 15, 1); R(g, MAD[2], 5, y + 1, 15, 2); }); }),
    le_pocoes: () => obj(50, 42, (g) => { // o cantinho da Iara: poções e ervas
      sombra(g, 25, 39, 22, 2); tabuas(g, 3, 20, 44, 18, ['#1e4a40', '#2c6656', '#3c8a72', '#5cac90', '#a0dcc0'], 11); R(g, '#1e4a40', 3, 36, 44, 2); circulo(g, 25, 28, 5, OURO[1]); circulo(g, 25, 28, 4, '#f4e6c0'); R(g, '#3c8a72', 24, 25, 3, 7); R(g, '#3c8a72', 22, 27, 7, 3); tampo(g, 0, 12, 50, 8);
      solto(g, (q) => { [['#e8485a', 8], ['#4a9ad8', 18], ['#9a68dc', 28]].forEach(([c, x]) => { circulo(q, x, 11, 4, c); R(q, 'rgba(255,255,255,0.55)', x - 2, 9, 2, 2); R(q, '#d8ecf4', x - 1, 4, 3, 4); R(q, MAD[3], x - 1, 2, 3, 2); }); bola(q, 41, 8, 6, 5, VERD2, 3); R(q, BARRO[2], 37, 12, 9, 5); R(q, BARRO[3], 37, 12, 9, 1); }); }),
    // ===== loja de roupa =====
    lr_provador: () => obj(64, 88, (g) => { // cabine com espelho e cortina aberta
      sombra(g, 32, 85, 29, 2); R(g, '#33202e', 5, 9, 54, 70); for (let y = 9; y < 79; y++) for (let x = 5; x < 59; x++) if ((x - 5) % 9 === 8) R(g, '#241620', x, y); tabuas(g, 5, 72, 54, 12, MAD, 14);
      R(g, OURO[1], 20, 17, 24, 53); R(g, OURO[3], 20, 17, 23, 1); R(g, OURO[3], 20, 17, 1, 52); for (let y = 19; y < 68; y++) for (let x = 22; x < 42; x++) R(g, tom(['#5a88a8', '#7cacc8', '#a4cce0', '#cce6f0', '#f4fcff'], 0.75 - (y - 19) / 90 + ((x + y) % 23 < 5 ? 0.25 : 0), x, y), x, y);
      [[5, 1], [58, -1]].forEach(([x0, s]) => { for (let y = 9; y < 80; y++) { const l = y < 48 ? 15 - Math.round((y - 9) * 0.18) : y < 52 ? 7 : 8 + Math.round((y - 52) * 0.12); for (let a = 0; a < l; a++) R(g, y >= 48 && y < 52 ? OURO[a < 3 ? 3 : 2] : tom(VERM, 0.62 + Math.sin(a * 1.5 + y * 0.03) * 0.28, a, y), x0 + a * s, y); } });
      bloco(g, 0, 6, 5, 80, MAD); bloco(g, 59, 6, 5, 80, MAD); bloco(g, 0, 0, 64, 9, MAD); R(g, OURO[2], 26, 2, 12, 5); R(g, OURO[4], 26, 2, 12, 1); R(g, MAD[0], 30, 4, 4, 2);
    }),
    lr_espelho: () => obj(32, 58, (g) => { sombra(g, 16, 55, 12, 2); linha(g, 7, 54, 12, 40, MAD[2]); linha(g, 24, 54, 19, 40, MAD[1]); elipse(g, 16, 25, 14, 24, OURO[1]); elipse(g, 16, 25, 13, 23, OURO[3]); elipse(g, 16, 25, 11, 21, '#7cacc8'); for (let y = 6; y < 45; y++) for (let x = 6; x < 27; x++) if (((x - 16) / 10.5) ** 2 + ((y - 25) / 20.5) ** 2 < 1) R(g, tom(['#5a88a8', '#7cacc8', '#a4cce0', '#cce6f0', '#f4fcff'], 0.72 - (y - 6) / 80 + ((x + y) % 21 < 5 ? 0.28 : 0), x, y), x, y); circulo(g, 16, 2, 2, OURO[4]); }),
    lr_estante: () => obj(76, 72, (g) => { sombra(g, 38, 69, 35, 2); bloco(g, 0, 0, 76, 69, MAD); [4, 26, 48].forEach((y) => { R(g, '#38222e', 4, y, 68, 18); R(g, '#4e303e', 4, y, 68, 4); });
      solto(g, (q) => { // rolos de pano, panos dobrados e novelos
        [VERM, TEC.azul, TEC.ouro, TEC.verde, TEC.roxo].forEach((p, i) => { const x = 11 + i * 13; bola(q, x, 14, 6, 7, p); circulo(q, x, 14, 2, p[0]); R(q, PANO[3], x, 13, 1, 2); });
        [[TEC.rosa, TEC.azul, PANO], [TEC.verde, VERM], [TEC.roxo, PANO, TEC.ouro]].forEach((m, i) => m.forEach((p, k) => { const x = 7 + i * 22, y = 40 - k * 4; R(q, p[2], x, y, 18, 4); R(q, p[3], x, y, 18, 1); R(q, p[1], x, y + 3, 18, 1); R(q, p[1], x + 15, y, 3, 4); }));
        [TEC.rosa, TEC.verde, VERM, TEC.azul, TEC.ouro, TEC.roxo].forEach((p, i) => { const x = 10 + i * 11; bola(q, x, 61, 5, 5, p); linha(q, x - 3, 59, x + 2, 64, p[1]); linha(q, x - 1, 57, x + 4, 61, p[4]); }); }, '#24141e');
      [22, 44, 66].forEach((y) => { R(g, MAD[4], 2, y, 72, 1); R(g, MAD[2], 2, y + 1, 72, 2); }); }),
    lr_chapeus: () => obj(72, 34, (g) => { solto(g, (q) => { // prateleira de chapéus
        [[13, TEC.palha], [36, ['#1a1620', '#2c2634', '#403848', '#5c5266', '#8a8094']], [59, VERM]].forEach(([x, p], i) => { R(q, p[2], x - 5, 14, 11, 8); R(q, p[3], x - 5, 14, 4, 8); R(q, p[1], x + 3, 14, 3, 8); elipse(q, x, 14, 5, 2, p[3]); R(q, i === 1 ? OURO[3] : i ? OURO[2] : VERM[2], x - 5, 20, 11, 2); elipse(q, x, 23, 10, 2, p[2]); R(q, p[3], x - 9, 22, 12, 1); }); linha(q, 63, 19, 67, 6, '#f8eed6'); linha(q, 64, 19, 69, 8, '#e8d8b8'); }); bloco(g, 0, 26, 72, 4, MAD); [8, 60].forEach((x) => { R(g, MAD[1], x, 30, 4, 3); }); }),
    lr_arara: () => obj(88, 54, (g) => { sombra(g, 44, 51, 40, 2); [3, 81].forEach((x) => { bloco(g, x, 3, 4, 47, MAD); bloco(g, x - 3, 48, 10, 3, MAD); }); bloco(g, 0, 4, 88, 4, MAD);
      solto(g, (q) => [[VERM, 34], [TEC.azul, 30], [PANO, 36], [TEC.verde, 28], [TEC.roxo, 34], [TEC.ouro, 30], [TEC.rosa, 35]].forEach(([p, h], i) => veste(q, 14 + i * 10, 11, p, h, 5))); }),
    lr_manequim0: () => manequim(TEC.azul, OURO), lr_manequim1: () => manequim(VERM, ['#5a8a4a', '#7aac5c', '#9ccc74', '#c0e498', '#e4f8c4']),
    lr_balcao: () => balcao(104, ['#5a2c4a', '#7c4064', '#a05c82', '#c484a4', '#e8b8cc'], (g) => { for (let x = 6; x < 98; x += 12) { circulo(g, x + 6, 26, 4, '#f8e4ec'); circulo(g, x + 6, 24, 4, '#a05c82'); } R(g, OURO[2], 3, 22, 98, 1); }, (q) => {
      [[TEC.verde, 0], [TEC.rosa, 1], [PANO, 2]].forEach(([p, k]) => { R(q, p[2], 6, 13 - k * 4, 24, 4); R(q, p[3], 6, 13 - k * 4, 24, 1); R(q, p[1], 27, 13 - k * 4, 3, 4); }); // panos dobrados
      for (let k = 0; k < 26; k++) { const y = 15 + Math.round(Math.sin(k * 0.4) * 2); R(q, '#f8dc78', 38 + k, y, 1, 3); if (k % 3 === 0) R(q, '#6a4a28', 38 + k, y, 1, 2); } // fita de medir
      linha(q, 70, 10, 77, 17, ACO[3]); linha(q, 77, 10, 70, 17, ACO[4]); [69, 78].forEach((x) => { circulo(q, x, 18, 2, VERM[2]); }); bola(q, 86, 12, 5, 4, VERM); [[84, 5], [87, 4], [89, 6]].forEach(([x, y], i) => { R(q, ACO[4], x, y, 1, 6); R(q, ['#f0c83c', '#6cba52', '#4a9ad8'][i], x, y - 1, 2, 2); }); vela(q, 98, 7); }),
    lr_mesa: () => obj(66, 46, (g) => { sombra(g, 33, 43, 29, 2); [5, 56].forEach((x) => { R(g, MAD[1], x, 27, 5, 15); R(g, MAD[3], x, 27, 1, 15); }); tampo(g, 0, 12, 66, 14); solto(g, (q) => { for (let b = 0; b < 12; b++) for (let a = 0; a < 34; a++) R(q, tom(TEC.roxo, 0.55 + Math.sin(a * 0.5 + b * 0.3) * 0.2, a, b), 8 + a + (b >> 2), 12 + b); for (let k = 0; k < 28; k += 4) R(q, '#ffffff', 12 + k, 18, 2, 1); for (let y = 24; y < 36; y++) R(q, tom(TEC.roxo, 0.45 + Math.sin(y) * 0.1, 1, y), 12, y, 20 - ((y - 24) >> 1), 1); [[50, VERM], [57, TEC.verde]].forEach(([x, p]) => { R(q, MAD[4], x - 2, 9, 6, 2); R(q, p[2], x - 1, 11, 4, 6); R(q, p[3], x - 1, 11, 1, 6); R(q, MAD[2], x - 2, 17, 6, 2); }); linha(q, 44, 22, 52, 20, ACO[4]); }); }),
    lr_novelos: () => obj(36, 30, (g) => { sombra(g, 18, 27, 14, 2); solto(g, (q) => [[10, 11, VERM], [19, 8, TEC.azul], [27, 11, TEC.ouro], [15, 13, TEC.rosa], [23, 14, TEC.verde]].forEach(([x, y, p]) => { bola(q, x, y, 6, 6, p); linha(q, x - 4, y - 2, x + 3, y + 3, p[1]); linha(q, x - 2, y - 4, x + 4, y, p[4]); })); for (let y = 15; y < 28; y++) { const l = 15 - ((y - 15) >> 2); for (let a = -l; a <= l; a++) R(g, ['#8a5a2c', '#b07c40', '#d0a060'][(((a + 40) >> 1) + (y >> 1)) % 3], 18 + a, y); } R(g, '#e8c07c', 2, 14, 32, 2); }),
    lr_tear: () => obj(56, 58, (g) => { sombra(g, 28, 55, 25, 2); [2, 49].forEach((x) => bloco(g, x, 2, 5, 52, MAD)); bloco(g, 0, 0, 56, 5, MAD); for (let x = 9; x < 47; x += 2) { R(g, PANO[2], x, 5, 1, 22); R(g, PANO[0], x + 1, 5, 1, 22); } bloco(g, 5, 24, 46, 4, MAD); for (let y = 28; y < 46; y++) for (let x = 8; x < 48; x++) { const u = Math.abs(((x - 8) % 14) - 7) + Math.abs(((y - 28) % 12) - 6); R(g, tom(u < 3 ? TEC.ouro : y % 12 === 0 ? PANO : TEC.vinho, 0.6 + ((x + y) % 2) * 0.12, x, y), x, y); } bloco(g, 4, 46, 48, 5, MAD); R(g, TEC.azul[3], 30, 21, 9, 3); }),
    // ===== peixaria =====
    lx_gelo: () => balcao(120, ['#2c4a5c', '#3c6478', '#548298', '#7ca6b8', '#b0d0dc'], (g) => { for (let x = 6; x < 114; x += 12) { circulo(g, x + 6, 28, 4, '#d8ecf4'); circulo(g, x + 6, 30, 4, '#548298'); } }, (q) => {
      R(q, '#7aa0b4', 4, 6, 88, 12); R(q, '#e6f6fc', 5, 7, 86, 10); const r = VA.rng(9); for (let k = 0; k < 110; k++) R(q, GELO[(r() * 5) | 0], 5 + ((r() * 84) | 0), 7 + ((r() * 9) | 0), 2, 1); [[16, 11, 0], [34, 12, 1], [52, 11, 2], [70, 12, 0], [84, 11, 1]].forEach(([x, y, i]) => peixe(q, x, y, PEIXE[i], 7)); R(q, ACO[1], 100, 14, 13, 3); R(q, ACO[3], 99, 11, 15, 3); R(q, ACO[4], 99, 11, 15, 1); }),
    lx_tanque: () => obj(100, 76, (g) => { sombra(g, 50, 73, 46, 2); tabuas(g, 3, 56, 94, 17, MAD, 14); bloco(g, 0, 52, 100, 6, MAD); for (let y = 6; y < 52; y++) for (let x = 3; x < 97; x++) R(g, tom(['#1c4a6a', '#24648a', '#3484a8', '#58acc4', '#94dce0'], 0.78 - (y - 6) / 62 + (ruido(x, y * 0.5, 9, 4) - 0.5) * 0.25, x, y), x, y); R(g, '#d8fcfc', 3, 7, 94, 1);
      for (let x = 4; x < 96; x++) { const h = 4 + Math.round(ruido(x, 1, 7, 2) * 4); R(g, '#c8a868', x, 52 - h, 1, h); R(g, '#ecd498', x, 52 - h); } [[14, 13], [20, 18], [80, 20], [86, 14]].forEach(([x, h]) => { for (let k = 0; k < h; k++) R(g, VERD2[k % 4 < 2 ? 2 : 3], x + Math.round(Math.sin(k * 0.6) * 2), 46 - k, 2, 1); }); bola(g, 52, 46, 9, 5, PEN, 3); bola(g, 62, 47, 5, 3, PEN); R(g, '#e8647a', 33, 44, 3, 4); R(g, '#e8647a', 30, 42, 2, 4); R(g, '#e8647a', 37, 41, 2, 5); // coral
      bloco(g, 0, 0, 100, 6, MAD); [0, 96].forEach((x) => bloco(g, x, 4, 4, 50, MAD)); g.fillStyle = 'rgba(255,255,255,0.2)'; for (let k = 0; k < 24; k++) g.fillRect(14 - (k >> 1) + 10, 10 + k, 5, 1); }),
    lx_peixinho0: () => obj(15, 9, (g) => peixe(g, 6, 4, ['#a84a1c', '#d86c24', '#f89440', '#ffc07c', '#fff0d0'], 5), '#17405c'), lx_peixinho1: () => obj(15, 9, (g) => peixe(g, 6, 4, PEIXE[0], 5), '#17405c'), lx_peixinho2: () => obj(15, 9, (g) => peixe(g, 6, 4, ['#8a7a1c', '#c0a42c', '#ecd040', '#fcec80', '#fffcd8'], 5), '#17405c'),
    lx_rede: () => obj(96, 46, (g) => { bloco(g, 0, 0, 96, 4, MAD); for (let x = 2; x < 94; x++) { const f = 26 + Math.sin((x / 96) * Math.PI) * 14; for (let y = 4; y < f; y++) if ((x + y) % 7 === 0 || (x - y + 70) % 7 === 0) R(g, (x + y) % 14 === 0 ? '#e8d4a4' : '#c0a474', x, y); R(g, '#a8875c', x, Math.round(f)); } solto(g, (q) => { [[12, 31], [30, 37], [66, 37], [84, 31]].forEach(([x, y], i) => bola(q, x, y, 4, 4, i % 2 ? VERM : ['#a88c70', '#d0c0a4', '#f0e8d4', '#ffffff', '#ffffff'])); peixe(q, 48, 22, PEIXE[1], 9); }); }, false),
    lx_varal: () => obj(76, 32, (g) => { bloco(g, 0, 0, 76, 4, MAD); solto(g, (q) => [9, 24, 38, 52, 66].forEach((x, i) => { const p = PEIXE[i % 3]; R(q, PANO[1], x, 3, 1, 4); for (let k = 0; k < 4; k++) R(q, p[1], x - k, 7 + k, k * 2 + 1, 1); bola(q, x, 18, 4, 8, p); R(q, '#ffffff', x - 2, 23, 2, 2); R(q, '#141828', x - 2, 24); })); }),
    lx_trofeu: () => obj(64, 32, (g) => { bola(g, 32, 16, 31, 14, MAD, 4); elipse(g, 32, 16, 27, 11, MAD[1]); solto(g, (q) => peixe(q, 29, 15, PEIXE[0], 18)); R(g, OURO[3], 24, 26, 16, 4); R(g, OURO[1], 26, 28, 12, 1); }),
    lx_barril: () => obj(32, 38, (g) => { sombra(g, 16, 35, 13, 2); solto(g, (q) => { [[9, 0], [16, 1], [23, 2]].forEach(([x, i]) => { const p = PEIXE[i]; bola(q, x, 11, 3, 7, p); for (let k = 0; k < 4; k++) R(q, p[1], x - 3 + k, 1 + k, 7 - k * 2, 1); }); }); barrica(g, 16, 36, 28, 21, '#cce6f2'); solto(g, (q) => [[9, 0], [16, 1], [23, 2]].forEach(([x, i]) => { const p = PEIXE[i]; R(q, p[2], x - 2, 8, 5, 7); R(q, p[4], x - 2, 8, 1, 7); for (let k = 0; k < 4; k++) R(q, p[1], x - 3 + (k >> 1), 3 + k, 7 - (k >> 1) * 2, 1); })); }),
    lx_caixas: () => obj(56, 42, (g) => { sombra(g, 28, 39, 25, 2); caixote(g, 2, 22, 27, 17); caixote(g, 29, 22, 25, 17); caixote(g, 14, 6, 28, 16); R(g, '#e6f6fc', 17, 3, 22, 5); solto(g, (q) => peixe(q, 27, 5, PEIXE[2], 8)); R(g, '#e6f6fc', 32, 20, 9, 3); }),
    lx_varas: () => obj(34, 58, (g) => { sombra(g, 17, 55, 13, 2); [[7, 2], [14, 12], [20, 21], [27, 31]].forEach(([a, b], i) => { linha(g, a, 50, b, 2, MAD[i % 2 ? 4 : 3]); linha(g, a + 1, 50, b + 1, 6, MAD[1]); circulo(g, Math.round(a + (b - a) * 0.3), 36, 2, ACO[2]); R(g, VERM[3], b - 1, 1, 3, 2); }); bloco(g, 2, 42, 30, 12, MAD); R(g, MAD[4], 3, 42, 28, 1); R(g, MAD[0], 4, 47, 26, 1); }),
    lx_mesa: () => obj(64, 44, (g) => { sombra(g, 32, 41, 28, 2); [5, 54].forEach((x) => { R(g, MAD[1], x, 26, 5, 14); R(g, MAD[3], x, 26, 1, 14); }); tampo(g, 0, 11, 64, 14, ['#50606a', '#74868e', '#98a8ac', '#bccaca', '#e4ecea']); solto(g, (q) => { R(q, MAD[4], 8, 11, 32, 11); R(q, MAD[2], 8, 21, 32, 2); peixe(q, 23, 16, PEIXE[1], 10); bloco(q, 46, 9, 11, 7, ACO); R(q, MAD[2], 50, 16, 3, 7); }); }),
    lx_balde: () => obj(28, 28, (g) => { sombra(g, 14, 25, 10, 2); solto(g, (q) => { bola(q, 14, 9, 7, 4, ['#7a1c1c', '#a83028', '#d84c38', '#f07858', '#ffb498']); [[6, 5], [21, 5]].forEach(([x, y]) => { circulo(q, x, y, 2, '#d84c38'); R(q, '#ffb498', x - 1, y - 2); }); [11, 16].forEach((x) => { R(q, '#d84c38', x, 3, 1, 3); R(q, '#141828', x, 2, 1, 1); }); }); for (let y = 11; y < 26; y++) { const l = 10 - ((y - 11) >> 3); for (let a = -l; a <= l; a++) R(g, tom(ACO, 0.8 - (a + l) / (l * 2.4), a + 20, y), 14 + a, y); } R(g, ACO[4], 4, 11, 21, 1); R(g, ACO[0], 5, 19, 19, 1); }),
  };

  // ---------- chão e paredes ----------
  const L = 22, C = 15, FUNDO = 80; // o piso vai de y = 80 a 224; a saída fica embaixo, no meio (x = 176)
  const planta = () => { const m = Array.from({ length: C }, () => Array(L).fill(T.VAZIO)); for (let x = 1; x < L - 1; x++) { for (let y = 0; y < 4; y++) m[y][x] = T.PAREDE; m[4][x] = T.PAREDE_BASE; for (let y = 5; y < C - 1; y++) m[y][x] = T.MADEIRA; } m[C - 1][10] = m[C - 1][11] = T.MADEIRA; return m; };
  const perto = (y) => (y < FUNDO + 4 ? 0.6 : y < FUNDO + 8 ? 0.78 : 1);
  const lajes = (g, p, x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const l = (y / 14) | 0, dx = Math.floor(ruido(l * 9, 3, 3, 2) * 24), u = (x + dx) % 26, v = y % 14, k = ruido((((x + dx) / 26) | 0) * 11, l * 7, 3, 6), c = u === 0 || v === 0 ? p[0] : u === 1 || v === 1 ? p[4] : tom(p, 0.36 + k * 0.4 + (ruido(x, y, 4, 9) - 0.5) * 0.25, x, y); R(g, perto(y) < 1 ? VA.desenho.tom(c, perto(y)) : c, x, y); } };
  const xadrez = (g, a, b, x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = ((x >> 4) + (y >> 4)) % 2 ? a : b, u = x & 15, v = y & 15; let k = u === 15 || v === 15 ? c[0] : u === 0 || v === 0 ? c[2] : ruido(x, y, 5, 3) > 0.66 ? c[2] : c[1]; if (perto(y) < 1) k = VA.desenho.tom(k, perto(y)); R(g, k, x, y); } };
  const tapete = (g, x, y, w, h, p) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const d = Math.min(a, w - 1 - a, b, h - 1 - b), los = Math.abs((a % 20) - 10) + Math.abs((b % 16) - 8); R(g, d === 0 ? p[0] : d < 3 ? p[3] : d === 3 ? p[0] : los < 3 ? p[4] : los < 5 ? p[3] : p[los % 2 ? 1 : 2], x + a, y + b); } for (let b = 1; b < h; b += 3) [x - 2, x + w].forEach((a) => R(g, p[3], a, y + b, 2, 1)); };
  const muro = (g, p, h) => { tijolos(g, 16, 4, L * 16 - 32, (h || 74) - 4, p); R(g, MAD[1], 16, 0, L * 16 - 32, 4); R(g, MAD[3], 16, 0, L * 16 - 32, 1); };

  // ---------- as salas ----------
  // enfeite: [desenho, x, y, opções]. gente: [id, boneco, x, y, para onde olha, fala, opções]
  const SAIDA = [176, 222];
  const SALAS = {
    ferraria: { nome: 'Ferraria da Brida', pal: { TAB: MAD, PAPEL: ['#2c2434', '#3a3044', '#42384c', '#54485e', '#6a5c70'] },
      pinta: (g) => { muro(g, ['#2a2432', '#3c3444', '#483e50', '#564a5c', '#6c5e70'], 80); lajes(g, ['#322c3c', '#4a4252', '#5c5262', '#6e6472', '#867a86'], 16, 80, 336, 224); lajes(g, ['#322c3c', '#4a4252', '#5c5262', '#6e6472', '#867a86'], 160, 224, 192, 240); const r = VA.rng(12); for (let k = 0; k < 150; k++) { const x = 24 + r() * 110, y = 116 + r() * 60; R(g, r() < 0.5 ? 'rgba(16,10,18,0.4)' : 'rgba(255,150,70,0.3)', x, y, 1 + (r() * 2 | 0), 1); } },
      moveis: [['lf_forja', 66, 126, { solido: [84, 34], luzes: [[44, 66, 150]], acao: 'lf_forja', ay: 130, raio: 26, rotulo: 'Olhar' }], ['lf_fole', 128, 118, { solido: [28, 10] }], ['lf_painel', 196, 64, { plano: true, acao: 'lf_armas', ay: 92, raio: 24, rotulo: 'Olhar' }],
        ['lf_balcao', 266, 152, { solido: [102, 26], luzes: [[97, 6, 74]] }], ['g_armadura', 318, 106, { solido: [14, 5], acao: 'lf_armadura', raio: 18, rotulo: 'Olhar' }], ['g_armadura', 218, 106, { solido: [14, 5] }],
        ['lf_bigorna', 112, 176, { solido: [28, 10], acao: 'lf_bigorna', raio: 16, rotulo: 'Olhar' }], ['lf_tina', 152, 162, { solido: [24, 8], acao: 'lf_tina', raio: 16, rotulo: 'Olhar' }], ['lf_carvao', 38, 162, { solido: [34, 10] }], ['lf_rebolo', 42, 212, { solido: [30, 8], acao: 'lf_rebolo', raio: 18, rotulo: 'Olhar' }],
        ['lf_bancada', 288, 214, { solido: [56, 16], acao: 'lf_bancada', ay: 206, raio: 32, rotulo: 'Melhorar', luzes: [[30, 14, 60]] }], ['lf_lingotes', 232, 212, { solido: [34, 8], acao: 'lf_lingotes', raio: 18, rotulo: 'Olhar' }]],
      gente: [['lj_ferraria', 'armeira', 262, 124, 'down', 'loja_ferraria', { raio: 42 }], ['lf_aprendiz', 'aprendiz', 90, 178, 'right', 'lf_aprendiz', { tarefa: 'martelar', raio: 18 }]] },

    padaria: { nome: 'Padaria da Dona Rute', pal: { TAB: ['#6e4228', '#a86e42', '#c48a54', '#d8a66a', '#eac490'], PAPEL: ['#d8b088', '#f4dcb4', '#fae8c8', '#eec094', '#d88a5c'] }, janelas: [276, 318],
      pinta: (g) => { xadrez(g, ['#8a4a34', '#b46a48', '#c87e58'], ['#c8a07c', '#ecd0a8', '#f8e4c4'], 16, 80, 144, 144); R(g, '#6e4228', 144, 80, 2, 64); R(g, '#6e4228', 16, 144, 130, 2); tapete(g, 146, 180, 60, 36, ['#6a2a34', '#a8404c', '#bc5058', '#f0cc80', '#fff0c8']); },
      moveis: [['lp_forno', 66, 126, { solido: [88, 34], luzes: [[46, 60, 130]], acao: 'lp_forno', ay: 130, raio: 26, rotulo: 'Olhar' }], ['lp_estante', 166, 98, { solido: [70, 8], acao: 'lp_estante', ay: 100, raio: 22, rotulo: 'Olhar' }],
        ['lp_balcao', 262, 154, { solido: [118, 26], luzes: [[110, 6, 74]] }], ['lp_mesa', 70, 178, { solido: [70, 18], acao: 'lp_mesa', raio: 24, rotulo: 'Olhar' }], ['lp_sacos', 42, 214, { solido: [40, 10], acao: 'lp_sacos', raio: 18, rotulo: 'Olhar' }], ['lp_grade', 222, 100, { solido: [34, 6] }],
        ['lp_cesto', 186, 152, { solido: [20, 6] }], ['lp_mesinha', 290, 206, { solido: [30, 12], acao: 'lp_mesinha', raio: 16, rotulo: 'Olhar' }], ['vaso', 324, 216, { solido: [10, 5] }]],
      gente: [['lj_padaria', 'padeira', 262, 124, 'down', 'loja_padaria', { raio: 44 }], ['lp_fregues', 'dama', 262, 204, 'right', 'lp_fregues', {}], ['lp_crianca', 'crianca2', 118, 204, 'left', 'lp_crianca', { tarefa: 'varrer', mini: true, rota: [[118, 204, 3000], [92, 206, 2600]], vel: 18 }]] },

    emporio: { nome: 'Mercearia do Seu Anselmo', pal: { TAB: ['#4e3022', '#7a4e34', '#94643e', '#ac7c50', '#c89a6a'], PAPEL: ['#5c7a58', '#8cac7c', '#9cba88', '#c0d0a0', '#e8dca8'] }, janelas: [318],
      pinta: (g) => { tapete(g, 134, 170, 84, 44, ['#24402c', '#3c6a44', '#4a7a50', '#d8b868', '#f8ecc0']); },
      moveis: [['le_estante0', 56, 100, { solido: [74, 8], acao: 'le_potes', ay: 102, raio: 24, rotulo: 'Olhar' }], ['le_escada', 107, 104, { solido: [16, 6] }], ['le_estante1', 160, 100, { solido: [74, 8], acao: 'le_tecidos', ay: 102, raio: 24, rotulo: 'Olhar' }], ['le_varal', 256, 38, { plano: true, acao: 'le_varal', ay: 84, raio: 18, rotulo: 'Olhar' }],
        ['le_balcao', 266, 154, { solido: [110, 26], luzes: [[103, 6, 74]] }], ['le_legumes', 72, 164, { solido: [96, 26], acao: 'le_legumes', ay: 166, raio: 32, rotulo: 'Olhar', luzes: [[50, 10, 50]] }], ['le_sacos', 48, 214, { solido: [50, 8], acao: 'le_sacos', raio: 20, rotulo: 'Olhar' }],
        ['le_barris', 300, 214, { solido: [50, 10], acao: 'le_barris', raio: 22, rotulo: 'Olhar' }], ['le_pocoes', 246, 212, { solido: [46, 14], acao: 'loja_boticario', ay: 214, raio: 24, rotulo: 'Comprar' }]],
      gente: [['lj_emporio', 'merceeiro', 262, 124, 'down', 'loja_emporio', { raio: 42 }], ['lj_boticario', 'boticaria', 246, 194, 'down', 'loja_boticario', { raio: 26 }], ['le_fregues', 'aldeao4', 92, 186, 'up', 'le_fregues', {}]] },

    roupas: { nome: 'Loja de Roupa da Zulmira', pal: { TAB: ['#5a3a3a', '#8a5c50', '#a87464', '#c49480', '#dcb8a0'], PAPEL: ['#9c6880', '#dcb0bc', '#ecc8cc', '#f4dcd8', '#b87894'] }, janelas: [322],
      pinta: (g) => { tapete(g, 122, 172, 108, 44, ['#5a2448', '#8a3f6c', '#a4527f', '#f0cc80', '#fff0c8']); },
      moveis: [['lr_provador', 50, 106, { solido: [62, 16], acao: 'lr_provador', ay: 108, raio: 30, rotulo: 'Provar roupas', luzes: [[32, 40, 60]] }], ['lr_espelho', 100, 104, { solido: [24, 6], acao: 'lr_espelho', raio: 16, rotulo: 'Olhar' }], ['lr_estante', 160, 100, { solido: [74, 8], acao: 'lr_estante', ay: 102, raio: 24, rotulo: 'Olhar' }],
        ['lr_chapeus', 256, 58, { plano: true }], ['lr_balcao', 266, 154, { solido: [102, 26], luzes: [[98, 6, 74]] }], ['lr_manequim0', 212, 108, { solido: [16, 6], acao: 'lr_manequim', raio: 16, rotulo: 'Olhar' }], ['lr_manequim1', 320, 108, { solido: [16, 6] }],
        ['lr_arara', 66, 168, { solido: [82, 10], acao: 'lr_arara', ay: 170, raio: 28, rotulo: 'Olhar' }], ['lr_tear', 306, 216, { solido: [50, 10], acao: 'lr_tear', raio: 20, rotulo: 'Olhar' }], ['lr_novelos', 104, 216, { solido: [30, 8] }], ['lr_mesa', 52, 216, { solido: [60, 16], acao: 'lr_mesa', raio: 26, rotulo: 'Olhar' }]],
      gente: [['lj_roupas', 'costureira', 262, 124, 'down', 'loja_roupas', { raio: 42 }], ['lr_fregues', 'cavaleira', 118, 170, 'left', 'lr_fregues', {}]] },

    peixaria: { nome: 'Peixaria do Remo', fora: 'riverwood', pal: { TAB: ['#3a4650', '#5c6e78', '#70848c', '#8a9ea2', '#aabcba'], PAPEL: ['#4c7488', '#6c98a8', '#7aa6b4', '#a4c8cc', '#e0ecdc'] }, janelas: [318],
      pinta: (g) => { xadrez(g, ['#4a7080', '#7098a4', '#84acb4'], ['#90acb0', '#bcd4d2', '#d4e6e0'], 192, 80, 336, 176); R(g, '#3a4650', 190, 80, 2, 98); R(g, '#3a4650', 190, 176, 146, 2); const r = VA.rng(7); for (let k = 0; k < 7; k++) { const x = 40 + r() * 270, y = 180 + r() * 34; g.fillStyle = 'rgba(190,232,244,0.28)'; g.beginPath(); g.ellipse(x, y, 9 + r() * 6, 3 + r() * 2, 0, 0, 7); g.fill(); R(g, 'rgba(255,255,255,0.5)', x - 4, y - 1, 5, 1); } },
      moveis: [['lx_tanque', 72, 108, { solido: [96, 12], acao: 'lx_tanque', ay: 110, raio: 32, rotulo: 'Olhar', id: 'tanque', luzes: [[50, 30, 90]] }], ['lx_rede', 178, 56, { plano: true }], ['lx_varal', 264, 38, { plano: true }],
        ['lx_gelo', 262, 154, { solido: [118, 26], luzes: [[60, 10, 80]] }], ['lx_varas', 142, 104, { solido: [28, 8], acao: 'lx_varas', raio: 18, rotulo: 'Olhar' }], ['lx_barril', 182, 104, { solido: [24, 8] }], ['lx_mesa', 60, 168, { solido: [58, 16], acao: 'lx_mesa', raio: 24, rotulo: 'Olhar' }],
        ['lx_balde', 112, 166, { solido: [20, 7], acao: 'lx_balde', raio: 16, rotulo: 'Olhar' }], ['lx_caixas', 302, 214, { solido: [50, 12], acao: 'lx_caixas', raio: 22, rotulo: 'Olhar' }], ['c4_rede', 40, 212, { solido: [26, 4] }]],
      gente: [['lj_peixaria', 'peixeiro', 262, 124, 'down', 'loja_peixaria', { raio: 44 }], ['lx_barco', 'barco', 86, 202, 'down', 'lx_barco', {}]] },
  };
  Object.assign(VA.FOGO, { lf_forja: [[30, 74, 'm', 'fogo'], [46, 75, 'l', 'fogo']], lp_forno: [[46, 73, 'l', 'fogo']] });
  Object.assign(VA.PERSONAGENS, { aprendiz: { pele: '#e8c0a0', cabelo: '#c8562a', estilo: 'curto', roupa: '#8a5c38', avental: true, calca: '#3a3648' }, barco: { pele: '#c08a60', cabelo: '#1c1826', estilo: 'curto', barba: '#1c1826', roupa: '#c89a3c', calca: '#42505c' } });

  const construir = VA.construirArte;
  VA.construirArte = function () {
    if (VA.arte) return VA.arte; const o = construir().objetos; MOVEIS.bau = null;
    for (const k in MOVEIS) if (typeof MOVEIS[k] === 'function') o[k] = MOVEIS[k]();
    return VA.arte;
  };
  // o baú da bancada só existe depois dos móveis da taverna (js/moveis-casa.js)
  const externos = VA.carregarExternos;
  VA.carregarExternos = async function () { await externos.apply(this, arguments); MOVEIS.bau = VA.arte.objetos.bau_n1; VA.arte.objetos.lf_bancada = MOVEIS.lf_bancada(); };

  Object.entries(SALAS).forEach(([id, S]) => {
    let pronta = null;
    VA.mapas[id] = (est) => {
      const m = planta(), O = ([tex, x, y, ex]) => Object.assign({ tex, x, y }, ex);
      const objetos = [...S.moveis.map(O), ...(S.janelas || []).map((x, i) => ({ tex: 'janela', x, y: 44, plano: true, janela: 'parede', semAstro: i > 0, luzes: [[12, 12, 22]] })), { tex: 'tapete_porta', x: SAIDA[0], y: 236, plano: true, luzes: [[17, 2, 52]] }];
      return { nome: S.nome, w: L, h: C, chao: m, objetos, npcs: S.gente.map(([k, char, x, y, dir, fala, ex]) => Object.assign({ id: k, char, x, y, dir, fala }, ex)), escuro: 'interno', semTroy: est.classe !== 'paladina',
        pintura: { id: 'loja_' + id, tela: () => { if (!pronta) { pronta = A.dentroDeCasa(m, true, S.pal); const g = pronta.getContext('2d'), mg = VA.pintor.MARGEM * 16; g.save(); g.translate(mg, mg); S.pinta(g); g.restore(); } return pronta; } },
        gatilhos: [{ tipo: 'saida', x: 158, y: 230, w: 36, h: 12, alvo: [S.fora || 'tryburg', 'loja_' + id] }], spawns: { porta: { x: SAIDA[0], y: 212, dir: 'up' } } };
    };
  });

  // ---------- por fora: a porta da fachada leva para dentro, e o vendedor não fica mais na calçada ----------
  const PORTAS = { tryburg: ['emporio', 'padaria', 'ferraria', 'roupas'], riverwood: ['peixaria'] };
  Object.entries(PORTAS).forEach(([cidade, ids]) => {
    const velho = VA.mapas[cidade];
    VA.mapas[cidade] = (est) => {
      const d = velho(est);
      ids.forEach((id) => {
        const o = d.objetos.find((q) => q.tex === 'loja_' + id); if (!o) return;
        const x = o.x + 27; Object.assign(o, { acao: 'entrar_' + id, ax: x, ay: o.y + 2, raio: 22, rotulo: 'Entrar' });
        d.npcs = d.npcs.filter((n) => n.id !== 'lj_' + id); d.spawns['loja_' + id] = { x, y: o.y + 16, dir: 'down' };
        if (!VA.lojaFechada(cidade)) d.gatilhos.push({ tipo: 'porta', x: x - 8, y: o.y - 6, w: 16, h: 14, alvo: [id, 'porta'] });
      });
      return d;
    };
    ids.forEach((id) => { H.falas['entrar_' + id] = (cena) => { cena = cena || VA.cena; return VA.lojaFechada(cidade) ? VA.ui.falar(['Fechado. Alguém trancou tudo com pressa: ainda tem luz lá dentro.']) : cena.irPara(id, 'porta'); }; });
  });

  // ---------- conversas ----------
  const diz = (...l) => () => VA.ui.falar(l), um = (l) => l[(Math.random() * l.length) | 0], conversa = (quem, nome, l) => () => VA.ui.falar([F(quem, nome, um(l))]);
  Object.assign(H.falas, {
    lf_forja: diz('A forja da Brida. O calor chega antes de você.'), lf_armas: diz('Espadas, um escudo, um machado e um martelo. Tudo limpo e afiado.', 'Um bilhete embaixo: "Balançou, comprou."'), lf_armadura: diz('Uma armadura quase pronta. Falta a manga de um braço só.'),
    lf_bigorna: diz('A bigorna está cheia de marcas. Cada uma foi um golpe.'), lf_tina: diz('Água para esfriar o ferro. Ainda sai um fiapo de vapor.'), lf_rebolo: diz('Uma pedra de afiar. Ela gira quando você empurra a manivela.'), lf_lingotes: diz('Barras de ferro, de cobre e uma de ouro. A de ouro é para os cantos dos baús.'),
    lf_bancada: async () => {
      if (!VA.estado.flags.prologo) return VA.bauMelhoria.abrir();
      const v = await VA.ui.falar([{ t: 'A bancada da Brida. O que você quer melhorar?', op: [{ t: 'Uma arma', v: 1 }, { t: 'O meu baú', v: 2 }, { t: 'Nada', v: 0 }] }]);
      return v === 1 ? VA.bauMelhoria.abrirArma() : v === 2 ? VA.bauMelhoria.abrir() : null;
    },
    lf_aprendiz: conversa('aprendiz', 'Aprendiz', ['A Brida diz que eu bato forte demais. E depois diz que eu bato fraco demais.', 'Hoje eu fiz sete pregos. Um deles ficou reto!', 'Esses baús que ela reforça não quebram nunca. Eu já tentei.']),
    lp_forno: diz('O forno de barro. Tem pão lá dentro, e o cheiro toma a rua inteira.'), lp_estante: diz('Pão redondo, pão comprido, rosca e um pote de mel.'), lp_mesa: diz('Massa descansando na farinha. Alguém deixou a marca de um dedo nela.'), lp_sacos: diz('Sacos de farinha. O chão em volta está branco.'), lp_mesinha: diz('Uma mesinha com bolo de chocolate e chá. A cadeira já tem dona.'),
    lp_fregues: conversa('dama', 'Freguesa', ['Eu só vim comprar um pão. Isso foi há três fatias de bolo.', 'A torta de maçã acaba cedo. Se ainda tiver, leva.']), lp_crianca: conversa('crianca2', 'Criança', ['Quem varre ganha a ponta do pão. Eu já varri quatro vezes!', 'A Dona Rute disse que eu posso abrir uma padaria quando eu crescer.']),
    le_potes: diz('Potes de geleia, garrafas de azeite e dois queijos inteiros.'), le_tecidos: diz('Rolos de tecido, sacos de sal e velas. As gavetas têm etiqueta: "botões", "agulhas" e "não sei".'), le_varal: diz('Salame, alho, pimenta e um presunto enorme, pendurados no teto.'), le_legumes: diz('Cenoura, tomate, repolho, batata, cebola e limão, cada um na sua caixa. Tudo colhido hoje.'), le_sacos: diz('Milho, feijão e arroz. A colher de medir é de madeira.'), le_barris: diz('Um barril de pepino em conserva e um de maçã.'),
    le_fregues: conversa('aldeao4', 'Freguesa', ['Estou escolhendo um repolho. É uma decisão séria.', 'O Seu Anselmo pesa tudo duas vezes. Sempre dá certo.']),
    lr_provador: () => VA.visual.abrir(true), lr_espelho: diz('Um espelho grande. Você arruma a roupa e faz cara de herói.'), lr_estante: diz('Rolos de pano, roupas dobradas e lã de toda cor.'), lr_manequim: diz('Um vestido azul com faixa dourada. A etiqueta diz: "vendido".'),
    lr_arara: diz('Sete roupas no cabide. Todas têm bolso. A Zulmira faz questão.'), lr_tear: diz('Um tear. O pano vai crescendo, fio por fio.'), lr_mesa: diz('Um pano roxo pela metade, com a agulha ainda presa.'),
    lr_fregues: conversa('cavaleira', 'Freguesa', ['Quero uma capa que não prenda na espada. É mais difícil do que parece.', 'Se eu ficar olhando, será que ela faz desconto?', 'O provador é ali no canto. Eu já fui três vezes hoje.']),
    lx_tanque: diz('Um tanque com peixes vivos. Um deles segue você com o olho.'), lx_varas: diz('Varas de pescar. Cada uma tem um nome escrito no cabo.'), lx_mesa: diz('A mesa onde o Remo limpa os peixes. Está mais limpa que muita cozinha.'), lx_balde: diz('Um caranguejo num balde. Ele levanta as garras quando você chega perto.'), lx_caixas: diz('Caixas com gelo e peixe, prontas para viajar.'),
    lx_barco: conversa('barco', 'Barco', ['Eu sou o Barco, irmão do Remo. Pode rir, todo mundo ri.', 'O Remo vende, eu pesco. Ele fala, eu escuto os peixes.', 'O rio está bom hoje. De noite fica melhor ainda.']),
  });

  // ---------- o que se mexe: peixes e bolhas no tanque, vapor do forno e da água ----------
  VA.lojas = { SALAS, iniciar(cena) {
    const id = cena.mapaId; if (!SALAS[id]) return;
    const fumaca = (x, y, prof, cor, ms) => cena.add.particles(x, y, 'particula', { lifespan: 1500, frequency: ms, speedY: { min: -16, max: -8 }, speedX: { min: -4, max: 4 }, scale: { start: 0.6, end: 1.5 }, alpha: { start: 0.3, end: 0 }, tint: cor }).setDepth(prof);
    if (id === 'padaria') { fumaca(230, 116, 156, 0xffffff, 520); fumaca(66, 26, 127, 0xe8d8d0, 380); }
    if (id === 'ferraria') { fumaca(152, 138, 163, 0xe0f0ff, 420); cena.add.particles(66, 92, 'particula', { lifespan: 900, frequency: 260, speedY: { min: -34, max: -14 }, speedX: { min: -12, max: 12 }, scale: { start: 0.5, end: 0 }, tint: [0xffd060, 0xff8a3c] }).setDepth(127); }
    if (id === 'peixaria') {
      const [x0, y0] = [72 - 50, 108 - 76];
      [[0, 24, 2600], [1, 34, 3700], [2, 18, 3100]].forEach(([k, y, ms], i) => { const s = cena.add.image(x0 + 18, y0 + y, 'lx_peixinho' + k).setDepth(108.1).setFlipX(true).setAlpha(0.95); cena.tweens.add({ targets: s, x: x0 + 82, duration: ms, delay: i * 500, yoyo: true, repeat: -1, hold: 260, repeatDelay: 260, ease: 'Sine.easeInOut', onYoyo: () => s.setFlipX(false), onRepeat: () => s.setFlipX(true) }); cena.tweens.add({ targets: s, y: s.y + 4, duration: 900 + i * 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
      cena.add.particles(x0 + 62, y0 + 42, 'particula', { lifespan: 1300, frequency: 420, speedY: { min: -26, max: -20 }, speedX: { min: -2, max: 2 }, scale: { start: 0.35, end: 0.5 }, alpha: { start: 0.8, end: 0.2 }, tint: 0xd8fcfc }).setDepth(108.2);
    }
  } };
})();
