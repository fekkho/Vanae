// VANAE — arte em pixel gerada por código (sem arquivos de imagem).
// Tudo aqui é desenhado em <canvas> e depois registrado como textura no Phaser.
(function () {
  const VA = (window.VA = window.VA || {});

  VA.rng = function (seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  };

  // ---------- utilitários de desenho ----------
  function tela(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return { c, g };
  }
  function R(g, cor, x, y, w, h) {
    g.fillStyle = cor;
    g.fillRect(x, y, w === undefined ? 1 : w, h === undefined ? 1 : h);
  }
  function pontos(g, x0, y0, w, h, cores, n, r) {
    for (let i = 0; i < n; i++) R(g, cores[(r() * cores.length) | 0], x0 + ((r() * w) | 0), y0 + ((r() * h) | 0));
  }
  function circulo(g, cx, cy, r, cor) {
    // uma pincelada por fileira: o mesmo desenho, dezenas de vezes mais rápido
    for (let y = -r; y <= r; y++) for (let x = -r; x <= 0; x++) if (x * x + y * y <= r * r + r * 0.6) { let f = x; while (f + 1 <= r && (f + 1) * (f + 1) + y * y <= r * r + r * 0.6) f++; R(g, cor, cx + x, cy + y, f - x + 1, 1); break; }
  }
  function elipse(g, cx, cy, rx, ry, cor) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) { let f = x; while (f + 1 <= rx && ((f + 1) * (f + 1)) / (rx * rx) + (y * y) / (ry * ry) <= 1) f++; R(g, cor, cx + x, cy + y, f - x + 1, 1); break; }
  }
  function linha(g, x0, y0, x1, y1, cor) {
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (;;) {
      R(g, cor, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function hexRgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function tom(h, f) {
    const [r, g, b] = hexRgb(h);
    const c = (v) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  }
  VA.tom = tom;
  // contorno escuro de 1px em volta de tudo que for opaco (dá o "look" pixel art)
  function contorno(c, x0, y0, w, h, cor) {
    const g = c.getContext('2d');
    const img = g.getImageData(x0, y0, w, h);
    const d = img.data;
    const out = new Uint8ClampedArray(d);
    const [cr, cg, cb] = hexRgb(cor);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] > 0) continue;
      let viz = false;
      if (x > 0 && d[i - 4 + 3] > 200) viz = true;
      else if (x < w - 1 && d[i + 4 + 3] > 200) viz = true;
      else if (y > 0 && d[i - w * 4 + 3] > 200) viz = true;
      else if (y < h - 1 && d[i + w * 4 + 3] > 200) viz = true;
      if (viz) { out[i] = cr; out[i + 1] = cg; out[i + 2] = cb; out[i + 3] = 255; }
    }
    img.data.set(out);
    g.putImageData(img, x0, y0);
  }
  const CONTORNO = '#1a1220';
  function obj(w, h, fn, semContorno) {
    const { c, g } = tela(w, h);
    fn(g, c);
    if (!semContorno) contorno(c, 0, 0, w, h, CONTORNO);
    return c;
  }
  // letras em pixel art (6 px de altura) para placas: a fonte do navegador fica borrada em 6–7 px
  const LETRAS = {
    A: ['0110', '1001', '1001', '1111', '1001', '1001'], B: ['1110', '1001', '1110', '1001', '1001', '1110'],
    C: ['0111', '1000', '1000', '1000', '1000', '0111'], D: ['1110', '1001', '1001', '1001', '1001', '1110'],
    E: ['1111', '1000', '1110', '1000', '1000', '1111'], F: ['1111', '1000', '1110', '1000', '1000', '1000'],
    G: ['0111', '1000', '1011', '1001', '1001', '0111'], H: ['1001', '1001', '1111', '1001', '1001', '1001'],
    I: ['111', '010', '010', '010', '010', '111'], L: ['1000', '1000', '1000', '1000', '1000', '1111'],
    M: ['10001', '11011', '10101', '10001', '10001', '10001'], N: ['1001', '1101', '1101', '1011', '1011', '1001'],
    O: ['0110', '1001', '1001', '1001', '1001', '0110'], P: ['1110', '1001', '1001', '1110', '1000', '1000'],
    R: ['1110', '1001', '1001', '1110', '1010', '1001'], S: ['0111', '1000', '0110', '0001', '0001', '1110'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100'], U: ['1001', '1001', '1001', '1001', '1001', '0110'],
    V: ['10001', '10001', '10001', '01010', '01010', '00100'], Y: ['10001', '10001', '01010', '00100', '00100', '00100'],
    W: ['10001', '10001', '10001', '10101', '11011', '10001'], K: ['1001', '1010', '1100', '1010', '1001', '1001'],
    '>': ['100', '010', '001', '001', '010', '100'], '<': ['001', '010', '100', '100', '010', '001'],
    J: ['0011', '0001', '0001', '0001', '1001', '0110'], Q: ['0110', '1001', '1001', '1001', '0110', '0011'], X: ['1001', '1001', '0110', '0110', '1001', '1001'],
    Z: ['1111', '0001', '0010', '0100', '1000', '1111'],
    0: ['0110', '1001', '1001', '1001', '1001', '0110'], 1: ['010', '110', '010', '010', '010', '111'], 2: ['1110', '0001', '0001', '0110', '1000', '1111'], 3: ['1110', '0001', '0110', '0001', '0001', '1110'],
    4: ['1001', '1001', '1111', '0001', '0001', '0001'], 5: ['1111', '1000', '1110', '0001', '0001', '1110'], 6: ['0110', '1000', '1110', '1001', '1001', '0110'], 7: ['1111', '0001', '0010', '0010', '0100', '0100'], 8: ['0110', '1001', '0110', '1001', '1001', '0110'], 9: ['0110', '1001', '1001', '0111', '0001', '0110'],
    ' ': ['00', '00', '00', '00', '00', '00'],
  };
  // escreve centrado em cx, com o topo em y
  function textoPixel(g, txt, cx, y, cor) {
    const gl = [...txt.toUpperCase()].map((ch) => { const [base, sinal] = ch.normalize('NFD'), l = LETRAS[base] || LETRAS[' ']; return Object.assign([...l], { sinal }); });
    const larg = gl.reduce((s, l) => s + l[0].length + 1, -1);
    let x = Math.round(cx - larg / 2);
    g.fillStyle = cor;
    for (const l of gl) {
      l.forEach((linha, dy) => { for (let dx = 0; dx < linha.length; dx++) if (linha[dx] === '1') g.fillRect(x + dx, y + dy, 1, 1); });
      const m = l[0].length >> 1; // acento agudo e til, um pixel acima da letra
      if (l.sinal === '\u0301') g.fillRect(x + m, y - 2, 2, 1);
      if (l.sinal === '\u0302') [[0, 2], [1, 3], [2, 3], [3, 2]].forEach(([dx, dy]) => g.fillRect(x + dx, y - dy, 1, 1));
      if (l.sinal === '\u0327') { g.fillRect(x + m, y + 6, 1, 1); g.fillRect(x + m - 1, y + 7, 2, 1); } // o rabinho do c
      if (l.sinal === '\u0303') [[0, 2], [1, 3], [2, 2], [3, 3]].forEach(([dx, dy]) => g.fillRect(x + dx, y - dy, 1, 1));
      x += l[0].length + 1;
    }
  }
  // ferramentas de desenho para outros arquivos (itens.js)
  VA.desenho = { tela, R, pontos, circulo, elipse, linha, contorno, tom, obj, CONTORNO, textoPixel };

  // ---------- tileset (16x16) ----------
  const T = (VA.T = { GRAMA: 0, GRAMA2: 1, FLOR: 2, TERRA: 3, PEDRA: 4, AGUA: 5, MADEIRA: 6, PAREDE: 7, PAREDE_BASE: 8, VAZIO: 9, TAPETE: 10, DOCA: 11, MATO: 12, CAVERNA: 13, ROCHA: 14, CAVERNA2: 15, CAVERNA3: 16, ROCHA_FACE: 17 });
  VA.TILES_SOLIDOS = [T.AGUA, T.PAREDE, T.PAREDE_BASE, T.VAZIO, T.ROCHA, T.ROCHA_FACE];

  function gerarTileset() {
    const N = 18;
    const { c, g } = tela(N * 16, 16);
    const r = VA.rng(7);
    const grama = (ox) => {
      R(g, '#5d9e3f', ox, 0, 16, 16);
      pontos(g, ox, 0, 16, 16, ['#4f8c36', '#538f38'], 34, r);
      pontos(g, ox, 0, 16, 16, ['#72b84c'], 12, r);
      for (let i = 0; i < 4; i++) R(g, '#467f30', ox + ((r() * 15) | 0), (r() * 14) | 0, 1, 2);
    };
    grama(0);
    grama(16);
    for (let i = 0; i < 3; i++) R(g, '#7cc455', 16 + ((r() * 14) | 0), (r() * 14) | 0, 2, 1);
    grama(32);
    [['#f2f2f2', 36, 4], ['#f6d84a', 43, 10], ['#e86a9a', 38, 12], ['#b8a0f0', 44, 3]].forEach(([cor, x, y]) => {
      R(g, cor, x - 1, y); R(g, cor, x + 1, y); R(g, cor, x, y - 1); R(g, cor, x, y + 1); R(g, '#f6c43a', x, y);
    });
    // terra
    R(g, '#a8814f', 48, 0, 16, 16);
    pontos(g, 48, 0, 16, 16, ['#96713f', '#b8915f'], 40, r);
    pontos(g, 48, 0, 16, 16, ['#7e6038'], 6, r);
    // pedra (calçamento)
    R(g, '#5e5c66', 64, 0, 16, 16);
    for (let row = 0; row < 4; row++) {
      const off = row % 2 ? 4 : 0;
      for (let k = -1; k < 2; k++) {
        const x = 64 + off + k * 8, y = row * 4;
        const cor = ['#8e8c96', '#86848e', '#96949e'][(r() * 3) | 0];
        const x1 = Math.max(64, x + 1), x2 = Math.min(80, x + 8);
        if (x2 > x1) { R(g, cor, x1, y + 1, x2 - x1, 3); R(g, tom(cor, 1.12), x1, y + 1, x2 - x1, 1); }
      }
    }
    // água
    R(g, '#3b6fb3', 80, 0, 16, 16);
    pontos(g, 80, 0, 16, 16, ['#4378bc'], 30, r);
    for (let i = 0; i < 3; i++) R(g, '#7aa8e0', 80 + ((r() * 12) | 0), (r() * 15) | 0, 3, 1);
    // madeira (piso)
    [['#7c4c2a', 4], ['#85532f', 12]].forEach(([cor, emenda], i) => {
      const y = i * 8;
      R(g, cor, 96, y, 16, 8);
      R(g, tom(cor, 1.13), 96, y, 16, 1);
      [[1, 3, 5], [8, 2, 6], [6, 5, 7], [0, 6, 3]].forEach(([x, dy, w]) => R(g, tom(cor, 0.88), 96 + x, y + dy, w, 1));
      R(g, '#5a351d', 96, y + 7, 16, 1);
      R(g, '#68401f', 96 + emenda, y, 1, 7);
    });
    // parede (papel de parede roxo)
    R(g, '#3a2038', 112, 0, 16, 16);
    [[4, 4], [12, 12]].forEach(([x, y]) => {
      R(g, '#54305a', 112 + x, y - 2, 1, 5); R(g, '#54305a', 112 + x - 2, y, 5, 1); R(g, '#54305a', 112 + x - 1, y - 1, 3, 3);
      R(g, '#8a6a9a', 112 + x, y);
    });
    [[12, 4], [4, 12]].forEach(([x, y]) => R(g, '#482a4c', 112 + x, y));
    // parede base (lambri)
    R(g, '#3a2038', 128, 0, 16, 6);
    R(g, '#c8a050', 128, 6, 16, 1);
    R(g, '#4a2c1c', 128, 7, 16, 9);
    R(g, '#6e4022', 128, 7, 16, 1);
    for (let x = 0; x < 16; x += 8) {
      R(g, '#2e180e', 128 + x, 8, 1, 7); R(g, '#5c3820', 128 + x + 2, 9, 5, 5); R(g, '#3a2014', 128 + x + 3, 10, 4, 4);
    }
    R(g, '#2a160e', 128, 15, 16, 1);
    // vazio
    R(g, '#0d0912', 144, 0, 16, 16);
    // tapete
    R(g, '#7a1e2e', 160, 0, 16, 16);
    for (let i = 0; i < 16; i++) { R(g, '#8e2a3a', 160 + i, (i + 8) % 16); R(g, '#8e2a3a', 160 + 15 - i, (i + 8) % 16); }
    R(g, '#c8a050', 167, 7, 2, 2);
    // doca / ponte
    for (let col = 0; col < 4; col++) {
      R(g, col % 2 ? '#8a6a42' : '#94744a', 176 + col * 4, 0, 4, 16);
      R(g, '#5e4428', 176 + col * 4 + 3, 0, 1, 16);
    }
    R(g, '#5e4428', 176, 0, 16, 1); R(g, '#5e4428', 176, 15, 16, 1);
    // mato
    R(g, '#4b8a34', 192, 0, 16, 16);
    pontos(g, 192, 0, 16, 16, ['#3f7a2c'], 30, r);
    for (let i = 0; i < 10; i++) {
      const x = 192 + ((r() * 15) | 0), y = ((r() * 13) | 0) + 2;
      R(g, '#5aa040', x, y - 2, 1, 3); R(g, '#3a7028', Math.min(207, x + 1), y - 1, 1, 2);
    }
    // chão de caverna (pedra escura, com cascalho)
    R(g, '#6a6070', 208, 0, 16, 16);
    pontos(g, 208, 0, 16, 16, ['#62586a', '#726878'], 40, r);
    pontos(g, 208, 0, 16, 16, ['#8a8094'], 7, r);
    R(g, '#544a5a', 208 + 3, 9, 5, 1); R(g, '#544a5a', 208 + 10, 4, 4, 1);
    // parede de rocha (sólida)
    R(g, '#141018', 224, 0, 16, 16);
    for (let i = 0; i < 5; i++) { const x = 224 + ((r() * 12) | 0), y = (r() * 12) | 0; R(g, '#221c28', x, y, 4, 3); R(g, '#2e2836', x, y, 4, 1); }
    pontos(g, 224, 0, 16, 16, ['#0a080c'], 14, r);
    // chão de caverna 2: lajes rachadas
    R(g, '#665c6c', 240, 0, 16, 16);
    pontos(g, 240, 0, 16, 16, ['#5e5466', '#6e6476'], 34, r);
    [[1, 5, 7], [9, 2, 6], [4, 11, 8]].forEach(([x, y, w]) => { R(g, '#4a4050', 240 + x, y, w, 1); R(g, '#7e7488', 240 + x, y + 1, w, 1); });
    R(g, '#4a4050', 240 + 8, 5, 1, 6);
    // chão de caverna 3: musgo roxo-azulado e cascalho
    R(g, '#62586a', 256, 0, 16, 16);
    pontos(g, 256, 0, 16, 16, ['#5a5064', '#6a6072'], 30, r);
    for (let i = 0; i < 9; i++) { const x = 256 + ((r() * 13) | 0), y = (r() * 13) | 0; R(g, '#4e5a6e', x, y, 3, 2); R(g, '#6a7a90', x + 1, y, 1, 1); }
    pontos(g, 256, 0, 16, 16, ['#9a90a6'], 5, r);
    // face da parede de rocha (sólida): topo escuro e a pedra iluminada embaixo, com rachaduras
    R(g, '#141018', 272, 0, 16, 5);
    R(g, '#2e2836', 272, 5, 16, 11);
    R(g, '#3c3446', 272, 6, 16, 3);
    R(g, '#4a4254', 272, 6, 16, 1);
    pontos(g, 272, 9, 16, 6, ['#262030', '#363040'], 18, r);
    R(g, '#1c1622', 272 + 4, 7, 1, 7); R(g, '#1c1622', 272 + 11, 9, 1, 5); R(g, '#1c1622', 272 + 5, 10, 3, 1);
    R(g, '#0e0a12', 272, 15, 16, 1);
    return c;
  }

  // ---------- objetos ----------
  function arvore(v) {
    return obj(34, 46, (g) => {
      R(g, '#5a3a22', 14, 30, 6, 14); R(g, '#70482a', 15, 30, 2, 14); R(g, '#5a3a22', 12, 42, 10, 2);
      const base = ['#2c5e26', '#2a5a30', '#335e22'][v];
      const meio = ['#3a7a30', '#36763c', '#447a2c'][v];
      const luzc = ['#468c38', '#428a48', '#548c36'][v];
      circulo(g, 17, 17, 14, base);
      circulo(g, 13, 15, 10, meio);
      circulo(g, 21, 18, 10, meio);
      circulo(g, 17, 11, 8, luzc);
      circulo(g, 13, 10, 4, '#5aa648');
      circulo(g, 22, 14, 3, '#5aa648');
      if (v === 2) { [[9, 18], [24, 22], [16, 7], [20, 25]].forEach(([x, y]) => { R(g, '#d84a4a', x, y, 2, 2); }); }
    });
  }
  VA.CORES_CASAS = ['#9a3a2a', '#3a4a8a', '#3a7a4a', '#7a5a3a', '#8a3a3a', '#5a3a6a'];
  function casa(telhado) {
    return obj(66, 62, (g) => {
      const ox = 1;
      R(g, '#7a6a60', ox + 46, 2, 6, 12); R(g, '#5a4a42', ox + 46, 2, 6, 2);
      for (let y = 4; y <= 28; y++) {
        const t = (y - 4) / 24;
        const l = Math.round(18 * (1 - t));
        R(g, y % 3 === 0 ? tom(telhado, 0.78) : telhado, ox + l, y, 64 - 2 * l, 1);
      }
      R(g, tom(telhado, 0.6), ox + 18, 4, 28, 1);
      R(g, '#d9c9a3', ox + 4, 29, 56, 30);
      R(g, '#5a3a22', ox + 4, 29, 56, 2);
      [4, 20, 42, 58].forEach((x) => R(g, '#5a3a22', ox + x, 29, 2, 30));
      R(g, '#8a8478', ox + 4, 55, 56, 4);
      R(g, '#4a2e1a', ox + 25, 39, 14, 20); R(g, '#7a4e2c', ox + 27, 41, 10, 18); R(g, '#e0c060', ox + 35, 50);
      [9, 45].forEach((x) => {
        R(g, '#3a2a1a', ox + x, 35, 10, 10); R(g, '#f2d27a', ox + x + 1, 36, 8, 8);
        R(g, '#3a2a1a', ox + x + 4, 36, 2, 8); R(g, '#3a2a1a', ox + x + 1, 39, 8, 2);
      });
    });
  }
  function guilda() {
    return obj(130, 104, (g) => {
      const ox = 1;
      for (let y = 2; y <= 40; y++) {
        const t = (y - 2) / 38;
        const l = Math.round(30 * (1 - t));
        R(g, y % 3 === 0 ? '#2a1a3c' : '#3e2a52', ox + l, y, 128 - 2 * l, 1);
      }
      R(g, '#1e1230', ox + 30, 2, 68, 1);
      // emblema VANAE no telhado: triângulo + espada
      const W = '#e8e4f0';
      linha(g, ox + 64, 8, ox + 54, 28, W); linha(g, ox + 64, 8, ox + 74, 28, W); linha(g, ox + 54, 28, ox + 74, 28, W);
      R(g, W, ox + 64, 13, 1, 13); R(g, W, ox + 61, 16, 7, 1); R(g, W, ox + 63, 11, 3, 2);
      // andar de cima
      R(g, '#8a5a34', ox + 6, 41, 116, 20);
      for (let x = 6; x < 122; x += 6) R(g, '#6e4426', ox + x, 41, 1, 20);
      R(g, '#4a2c18', ox + 6, 41, 116, 2); R(g, '#4a2c18', ox + 6, 60, 116, 2);
      [14, 34, 84, 104].forEach((x) => {
        R(g, '#2a1a10', ox + x, 45, 10, 11); R(g, '#f2c86a', ox + x + 1, 46, 8, 9); R(g, '#2a1a10', ox + x + 4, 46, 2, 9);
      });
      // base de pedra
      R(g, '#5e5c66', ox + 6, 62, 116, 38);
      for (let row = 0; row < 9; row++) {
        const off = row % 2 ? 5 : 0;
        for (let x = -5; x < 116; x += 10) {
          const x1 = Math.max(6, 6 + x + off + 1), x2 = Math.min(122, 6 + x + off + 10);
          if (x2 > x1) R(g, row % 3 === 1 ? '#86848e' : '#7a7882', ox + x1, 62 + row * 4 + 1, x2 - x1, 3);
        }
      }
      // portas
      R(g, '#2a160c', ox + 50, 70, 28, 30);
      R(g, '#6a4224', ox + 52, 73, 11, 27); R(g, '#6a4224', ox + 65, 73, 11, 27);
      R(g, '#e0c060', ox + 61, 86); R(g, '#e0c060', ox + 66, 86);
      // placa
      R(g, '#2a1810', ox + 38, 62, 52, 8);
      textoPixel(g, 'YOUSSEF', ox + 64, 63, '#ffe08a');
      // estandartes
      [24, 96].forEach((x) => {
        R(g, '#2a1a3a', ox + x, 66, 10, 24); R(g, '#2a1a3a', ox + x, 90, 3, 3); R(g, '#2a1a3a', ox + x + 7, 90, 3, 3);
        R(g, W, ox + x + 4, 70, 2, 14); R(g, W, ox + x + 2, 73, 6, 1);
      });
      // tochas
      [44, 82].forEach((x) => { R(g, '#3a2a1a', ox + x, 76, 2, 6); R(g, '#ffb040', ox + x, 72, 2, 4); R(g, '#fff080', ox + x, 73, 1, 2); });
    });
  }
  function fonte() {
    return obj(46, 36, (g) => {
      elipse(g, 23, 24, 21, 10, '#8e8c96');
      elipse(g, 23, 23, 21, 9, '#a09ea8');
      elipse(g, 23, 23, 17, 6, '#3b6fb3');
      elipse(g, 23, 22, 12, 4, '#4b80c4');
      R(g, '#8e8c96', 20, 6, 6, 17);
      R(g, '#a09ea8', 15, 6, 16, 3);
      R(g, '#3b6fb3', 17, 6, 12, 1);
      R(g, '#9ad0ff', 16, 9, 1, 4); R(g, '#9ad0ff', 29, 9, 1, 4);
      R(g, '#9ad0ff', 22, 2, 2, 4); R(g, '#a09ea8', 21, 4, 4, 2);
      R(g, '#e8c870', 14, 24); R(g, '#e8c870', 31, 21); R(g, '#e8c870', 26, 26);
    });
  }
  const barril = () => obj(14, 18, (g) => {
    R(g, '#7a4a26', 2, 2, 10, 14); R(g, '#8a5a30', 3, 1, 8, 2); R(g, '#4a4a52', 2, 4, 10, 1); R(g, '#4a4a52', 2, 12, 10, 1); R(g, '#9a6a3a', 4, 5, 2, 7);
  });
  const caixa = () => obj(16, 16, (g) => {
    R(g, '#9a6a3a', 1, 1, 14, 14); R(g, '#6a4422', 1, 1, 14, 2); R(g, '#6a4422', 1, 13, 14, 2);
    linha(g, 2, 3, 13, 12, '#6a4422'); linha(g, 13, 3, 2, 12, '#6a4422');
  });
  const mesa = () => obj(34, 22, (g) => {
    R(g, '#7a4a2a', 1, 1, 32, 12); R(g, '#8e5a34', 2, 2, 30, 2);
    R(g, '#5a3418', 3, 13, 3, 7); R(g, '#5a3418', 28, 13, 3, 7);
    R(g, '#c8b070', 7, 4, 3, 4); R(g, '#ffffff', 7, 3, 3, 1);
    R(g, '#c8b070', 22, 5, 3, 4); R(g, '#ffffff', 22, 4, 3, 1);
    R(g, '#e8e0c0', 15, 4, 2, 4); R(g, '#ffd070', 15, 2, 2, 2);
  });
  const balcao = () => obj(100, 26, (g) => {
    R(g, '#5e3a20', 1, 1, 98, 23); R(g, '#8a5a34', 1, 1, 98, 6); R(g, '#a06a3e', 1, 1, 98, 1);
    for (let x = 1; x < 99; x += 14) R(g, '#4a2c16', x, 8, 1, 16);
    R(g, '#c8b070', 30, -1 + 2, 3, 4); R(g, '#c8b070', 70, 2, 3, 4);
  });
  const prateleira = () => obj(34, 32, (g) => {
    R(g, '#4a2c18', 1, 1, 32, 30);
    [10, 20, 29].forEach((y) => R(g, '#6a4224', 2, y, 30, 2));
    const r = VA.rng(5);
    [2, 12, 22].forEach((y) => {
      for (let x = 3; x < 31; x += 4) {
        const cor = ['#3a8a4a', '#8a2a2a', '#c8a040', '#4a4a9a', '#7a3a7a'][(r() * 5) | 0];
        R(g, cor, x, y + 3, 3, 5); R(g, tom(cor, 1.3), x + 1, y + 1, 1, 2);
      }
    });
  });
  const lareira = () => obj(34, 34, (g) => {
    R(g, '#6e6a72', 1, 1, 32, 32); R(g, '#86848e', 1, 1, 32, 3);
    for (let y = 6; y < 32; y += 5) R(g, '#5e5c66', 1, y, 32, 1);
    R(g, '#1a1010', 7, 13, 20, 20);
    R(g, '#ff7a20', 10, 24, 14, 9); R(g, '#ffb040', 12, 21, 10, 10); R(g, '#fff080', 15, 25, 4, 6);
    R(g, '#5a3418', 9, 30, 16, 3);
  });
  function quadro(fundo, pele, cabelo, roupa) {
    return obj(18, 16, (g) => {
      R(g, '#c8a040', 1, 1, 16, 14); R(g, '#8a6a20', 1, 14, 16, 1);
      R(g, fundo, 3, 3, 12, 10);
      R(g, roupa, 5, 10, 8, 3);
      R(g, pele, 7, 5, 4, 5);
      R(g, cabelo, 7, 4, 4, 2);
    });
  }
  const quadroGrupo = () => obj(34, 18, (g) => {
    R(g, '#c8a040', 1, 1, 32, 16); R(g, '#2a2030', 3, 3, 28, 12);
    const p = [['#c8a080', '#1a1010', '#6a1a1a'], ['#d89868', '#d0a040', '#7a5a3a'], ['#e8c0a0', '#3a1a10', '#2a1a3a'], ['#e0a878', '#8a4a1a', '#8a8e98'], ['#e8b890', '#5a3a1a', '#e8e8e8'], ['#d8a070', '#3a2a1a', '#6a8a5a']];
    p.forEach(([pe, ca, ro], i) => { const x = 4 + i * 4 + (i > 2 ? 1 : 0); R(g, ro, x, 10, 3, 4); R(g, pe, x, 7, 3, 3); R(g, ca, x, 6, 3, 1); });
  });
  const banquinho = () => obj(10, 10, (g) => { R(g, '#7a4a2a', 1, 1, 8, 3); R(g, '#5a3418', 2, 4, 2, 5); R(g, '#5a3418', 6, 4, 2, 5); });
  const poste = () => obj(12, 36, (g) => {
    R(g, '#2a2a32', 5, 9, 2, 26); R(g, '#2a2a32', 3, 33, 6, 2);
    R(g, '#2a2a32', 2, 2, 8, 8); R(g, '#ffd070', 3, 3, 6, 6); R(g, '#fff4c0', 5, 4, 2, 3); R(g, '#2a2a32', 5, 1, 2, 1);
  });
  const placa = () => obj(18, 22, (g) => {
    R(g, '#5a3a22', 8, 9, 2, 12); R(g, '#8a5a34', 1, 1, 16, 9); R(g, '#a06a3e', 1, 1, 16, 1);
    R(g, '#3a2414', 3, 4, 8, 1); R(g, '#3a2414', 3, 6, 11, 1);
  });
  const mastro = () => obj(30, 64, (g) => {
    R(g, '#4a2e1a', 13, 6, 5, 57); R(g, '#6a4426', 14, 6, 2, 57);
    R(g, '#4a2e1a', 12, 3, 2, 4); R(g, '#4a2e1a', 16, 1, 2, 6);
    R(g, '#4a2e1a', 2, 14, 26, 3);
    R(g, '#c8c0b0', 4, 17, 8, 12); R(g, '#c8c0b0', 19, 17, 7, 8); R(g, '#a8a090', 5, 24, 3, 7); R(g, '#a8a090', 22, 22, 2, 5);
    R(g, '#8a2020', 6, 20, 3, 3); R(g, '#1a1010', 7, 21);
    R(g, '#3a2a1a', 8, 56, 15, 7); R(g, '#5a3a22', 4, 59, 6, 3); R(g, '#5a3a22', 20, 58, 7, 4);
  });
  function luz() {
    const { c, g } = tela(96, 96);
    const gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, 'rgba(255,255,255,0.75)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 96, 96);
    return c;
  }
  function particula() { const { c, g } = tela(3, 3); R(g, '#ffffff', 0, 0, 3, 3); return c; }

  // ---------- personagens (16x24, 4 direções x 3 quadros) ----------
  const DIRS = (VA.DIRS = { down: 0, left: 1, right: 2, up: 3 });

  function desenharPersonagem(g, ox, oy, dir, f, p) {
    const Q = (x, y, w, h, cor) => R(g, cor, ox + x, oy + y, w, h);
    const lado = dir === 1;
    const sombraRoupa = tom(p.roupa, 0.75);
    const bota = p.bota || '#3a2416';
    const cinto = p.cinto || '#3a2416';
    if (p.capa && dir !== 3) Q(lado ? 7 : 3, 11, lado ? 5 : 10, 9, tom(p.capa, 0.8));
    // pernas
    if (!lado) {
      const l1 = f === 1 ? 3 : 4, l2 = f === 2 ? 3 : 4;
      Q(5, 18, 2, l1, p.calca); Q(9, 18, 2, l2, p.calca);
      Q(5, 17 + l1, 2, 1, bota); Q(9, 17 + l2, 2, 1, bota);
    } else {
      const a = f === 1 ? -1 : f === 2 ? 1 : 0;
      Q(6 + a, 18, 2, 4, tom(p.calca, 0.8)); Q(8 - a, 18, 2, 4, p.calca);
      Q(6 + a, 21, 2, 1, bota); Q(8 - a, 21, 2, 1, bota);
    }
    // escudo (braço esquerdo): frente branca com cruz vermelha, costas de madeira
    const escudo = (x, y, costas) => {
      const aro = '#9aa0aa';
      if (costas) {
        Q(x, y, 5, 6, '#6a4224'); Q(x + 1, y + 6, 3, 1, '#6a4224'); Q(x + 2, y + 7, 1, 1, '#6a4224');
        Q(x + 2, y + 1, 1, 4, '#3a2414'); Q(x, y, 5, 1, aro);
        return;
      }
      Q(x, y, 5, 6, aro); Q(x + 1, y + 1, 3, 5, '#ecebe6'); Q(x + 1, y + 6, 3, 1, aro); Q(x + 2, y + 7, 1, 1, aro);
      Q(x + 2, y + 1, 1, 5, '#b02020'); Q(x + 1, y + 3, 3, 1, '#b02020');
    };
    // tronco + braços (f === 3 é o quadro de ataque)
    const ataque = f === 3;
    if (!lado) {
      Q(4, 11, 8, 7, p.roupa);
      if (p.roupa2) { Q(4, 11, 2, 5, p.roupa2); Q(10, 11, 2, 5, p.roupa2); }
      if (p.avental && dir === 0) Q(5, 13, 6, 5, '#e8e0d0');
      if (p.cruz) { Q(7, 12, 2, 5, '#b02020'); Q(5, 13, 6, 1, '#b02020'); }
      Q(4, 16, 8, 1, cinto);
      if (ataque && dir === 0) {
        // braços para a frente segurando a arma
        Q(3, 11, 1, 3, sombraRoupa); Q(12, 11, 1, 3, sombraRoupa);
        Q(4, 14, 2, 1, sombraRoupa); Q(10, 14, 2, 1, sombraRoupa);
        Q(6, 14, 4, 2, p.pele);
      } else if (ataque && dir === 3) {
        // braços erguidos
        Q(3, 7, 1, 6, sombraRoupa); Q(12, 7, 1, 6, sombraRoupa);
        Q(3, 6, 1, 1, p.pele); Q(12, 6, 1, 1, p.pele);
      } else {
        const s1 = f === 1 ? -1 : 0, s2 = f === 2 ? -1 : 0;
        Q(3, 11, 1, 5 + s1, sombraRoupa); Q(12, 11, 1, 5 + s2, sombraRoupa);
        Q(3, 16 + s1, 1, 1, p.pele); Q(12, 16 + s2, 1, 1, p.pele);
      }
      if (p.escudo && dir === 0) escudo(11, 11 + (f === 2 ? -1 : 0));
    } else {
      Q(5, 11, 6, 7, p.roupa);
      if (p.roupa2) Q(5, 11, 2, 5, p.roupa2);
      Q(5, 16, 6, 1, cinto);
      if (p.escudo) escudo(ataque ? 6 : 3, 11);
      if (ataque) {
        // braço estendido para a frente
        Q(2, 13, 6, 2, sombraRoupa); Q(1, 13, 1, 2, p.pele);
      } else {
        const a = f === 1 ? -1 : f === 2 ? 1 : 0;
        Q(7 + a, 12, 2, 4, sombraRoupa); Q(7 + a, 16, 2, 1, p.pele);
      }
    }
    if (p.capa && dir === 3) { Q(3, 11, 10, 9, p.capa); if (p.cruz) { Q(7, 12, 2, 6, '#b02020'); Q(5, 14, 6, 1, '#b02020'); } }
    if (p.escudo && dir === 3) escudo(1, 11 + (f === 1 ? -1 : 0), true);
    // cabeça
    const olho = '#1a1018';
    Q(4, 3, 8, 8, p.pele);
    if (dir === 0) { Q(6, 7, 1, 2, olho); Q(9, 7, 1, 2, olho); Q(5, 9, 1, 1, tom(p.pele, 0.9)); Q(10, 9, 1, 1, tom(p.pele, 0.9)); }
    if (lado) { Q(5, 7, 1, 2, olho); Q(3, 8, 1, 1, p.pele); }
    const c = p.cabelo, est = p.estilo || 'curto';
    if (est !== 'careca' && !p.capuz) {
      if (dir === 0) {
        Q(4, 2, 8, 3, c); Q(4, 5, 1, 2, c); Q(11, 5, 1, 2, c);
        if (est === 'longo') { Q(3, 4, 1, 8, c); Q(12, 4, 1, 8, c); }
      } else if (dir === 3) {
        Q(4, 2, 8, est === 'longo' ? 11 : 7, c);
        if (est === 'longo') { Q(3, 4, 1, 8, c); Q(12, 4, 1, 8, c); }
      } else {
        Q(4, 2, 8, 3, c); Q(9, 4, 3, est === 'longo' ? 9 : 4, c);
      }
    }
    if (est === 'careca' && !p.capuz && dir !== 3) Q(6, 3, 2, 1, tom(p.pele, 1.15));
    if (est === 'careca' && dir === 3) Q(4, 8, 8, 2, tom(p.pele, 0.85));
    if (p.barba) {
      if (dir === 0) { Q(4, 8, 8, 4, p.barba); Q(6, 9, 4, 1, tom(p.barba, 0.7)); Q(6, 7, 1, 1, olho); Q(9, 7, 1, 1, olho); }
      else if (lado) Q(4, 8, 5, 4, p.barba);
    }
    if (p.bigode && dir === 0) Q(5, 9, 6, 1, p.bigode);
    if (p.capuz) {
      const h = p.capuz;
      if (dir === 0) { Q(3, 2, 10, 4, h); Q(3, 6, 2, 7, h); Q(11, 6, 2, 7, h); Q(5, 6, 6, 1, tom(p.pele, 0.55)); }
      else if (dir === 3) Q(3, 2, 10, 11, h);
      else { Q(3, 2, 10, 4, h); Q(8, 6, 5, 7, h); Q(4, 6, 4, 1, tom(p.pele, 0.55)); }
    }
    if (p.chapeu) { Q(2, 2, 12, 2, p.chapeu); Q(4, 0, 8, 2, p.chapeu); Q(4, 1, 8, 1, tom(p.chapeu, 1.6)); }
    if (p.elmo) { Q(4, 2, 8, 4, p.elmo); Q(4, 5, 8, 1, tom(p.elmo, 0.7)); if (dir === 0) Q(7, 2, 2, 2, tom(p.elmo, 1.25)); }
  }

  const QUADROS = (VA.QUADROS = 4); // parado, passo 1, passo 2, ataque
  function gerarPersonagem(p) {
    const { c, g } = tela(16 * QUADROS, 96);
    for (const dir of [0, 1, 3]) for (let f = 0; f < QUADROS; f++) desenharPersonagem(g, f * 16, dir * 24, dir, f, p);
    for (let f = 0; f < QUADROS; f++) {
      g.save();
      g.translate(f * 16 + 16, 48);
      g.scale(-1, 1);
      g.drawImage(c, f * 16, 24, 16, 24, 0, 0, 16, 24);
      g.restore();
    }
    for (let d = 0; d < 4; d++) for (let f = 0; f < QUADROS; f++) contorno(c, f * 16, d * 24, 16, 24, CONTORNO);
    g.globalCompositeOperation = 'destination-over';
    for (let d = 0; d < 4; d++) for (let f = 0; f < QUADROS; f++) R(g, 'rgba(0,0,0,0.28)', f * 16 + 3, d * 24 + 22, 10, 2);
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  VA.PERSONAGENS = {
    // classes jogáveis (baseadas nas fichas do RPG)
    anao: { pele: '#e0a878', cabelo: '#8a4a1a', estilo: 'careca', barba: '#9a5a22', roupa: '#8a8e98', roupa2: '#6a4a2a', calca: '#4a3020' },
    barbaro: { pele: '#d89868', cabelo: '#d0a040', estilo: 'longo', barba: '#c09030', roupa: '#7a5a3a', roupa2: '#a08060', calca: '#3a2a1a', capa: '#5a4030' },
    paladina: { pele: '#f0c8a0', cabelo: '#e8d070', estilo: 'longo', roupa: '#c0c8d8', calca: '#6a6a7a', capa: '#2a4a8a', bota: '#5a5a6a' },
    pirata: { pele: '#d8a070', cabelo: '#2a1a10', estilo: 'longo', chapeu: '#2a2020', roupa: '#e8e0d0', roupa2: '#8a2a2a', calca: '#2a2a4a' },
    templario: { pele: '#e8b890', cabelo: '#5a3a1a', estilo: 'curto', roupa: '#e8e8e8', cruz: true, escudo: true, calca: '#7a7a82', capa: '#d8d8d8' },
    // NPCs
    jack: { pele: '#c8a080', cabelo: '#1a1010', estilo: 'longo', chapeu: '#1a1414', roupa: '#5a5050', roupa2: '#6a1a1a', calca: '#2a2a3a' },
    kreve: { pele: '#d8a070', cabelo: '#3a2a1a', estilo: 'careca', bigode: '#3a2a1a', roupa: '#6a8a5a', avental: true, calca: '#3a3a3a' },
    youssef: { pele: '#c89068', cabelo: '#d8d8d8', estilo: 'careca', bigode: '#d8d8d8', roupa: '#8a5a3a', avental: true, calca: '#3a3a3a' },
    maria: { pele: '#e8c0a0', cabelo: '#3a1a10', capuz: '#2a1a3a', roupa: '#2a1a3a', calca: '#1a1220', capa: '#2a1a3a' },
    giovanni: { pele: '#e0b088', cabelo: '#2a1a10', estilo: 'curto', roupa: '#3a6a9a', roupa2: '#2a4a6a', calca: '#4a3a2a' },
    breno: { pele: '#c88a5a', cabelo: '#1a1010', estilo: 'curto', barba: '#1a1010', roupa: '#9a4a2a', calca: '#3a3a2a' },
    leo: { pele: '#f0c8a0', cabelo: '#c87a3a', estilo: 'curto', roupa: '#4a7a3a', roupa2: '#6a5a2a', calca: '#5a4a3a' },
    guarda: { pele: '#e0b088', cabelo: '#3a2a1a', estilo: 'curto', elmo: '#9aa0aa', roupa: '#7a7a8a', roupa2: '#8a2a2a', calca: '#4a4a5a' },
    aldeao1: { pele: '#e8c0a0', cabelo: '#6a3a1a', estilo: 'longo', roupa: '#a85a6a', calca: '#5a3a3a' },
    aldeao2: { pele: '#b87a4a', cabelo: '#1a1010', estilo: 'curto', roupa: '#6a6a3a', roupa2: '#4a4a2a', calca: '#3a3020' },
    aldeao3: { pele: '#f0d0b0', cabelo: '#c8c8c8', estilo: 'careca', barba: '#d8d8d8', roupa: '#4a5a7a', calca: '#3a3a4a' },
    aldeao4: { pele: '#d8a878', cabelo: '#e0b050', estilo: 'longo', roupa: '#5a8a8a', calca: '#4a4a3a' },
    // Capítulo 2: Riverwood
    laysa: { pele: '#c88a5a', cabelo: '#1a1010', estilo: 'longo', roupa: '#2a5a5a', roupa2: '#d8b048', calca: '#1a2a2a', capa: '#1a3a4a' },
    nana: { pele: '#d8a878', cabelo: '#e8e8e8', estilo: 'longo', roupa: '#6a4a7a', avental: true, calca: '#3a2a3a' },
    pipo: { pele: '#f0c8a0', cabelo: '#8a5a2a', estilo: 'curto', roupa: '#c8a050', calca: '#5a4a3a' },
  };

  VA.construirArte = function () {
    if (VA.arte) return VA.arte;
    const objetos = {
      arvore0: arvore(0), arvore1: arvore(1), arvore2: arvore(2),
      guilda: guilda(), fonte: fonte(), barril: barril(), caixa: caixa(), mesa: mesa(), balcao: balcao(),
      prateleira: prateleira(), lareira: lareira(), banquinho: banquinho(), poste: poste(), placa: placa(), mastro: mastro(),
      quadro_jack: quadro('#2a3a5a', '#c8a080', '#1a1010', '#6a1a1a'),
      quadro_ragnar: quadro('#4a2a1a', '#d89868', '#d0a040', '#7a5a3a'),
      quadro_maria: quadro('#3a1a3a', '#e8c0a0', '#3a1a10', '#2a1a3a'),
      quadro_grupo: quadroGrupo(),
      // salão: viga do teto com postes, mais a sombra da parede no chão
      viga_salao: obj(384, 56, (g) => {
        R(g, '#4a2818', 0, 0, 384, 5); R(g, '#7a4a28', 0, 1, 384, 1); R(g, '#24120a', 0, 5, 384, 1);
        [0, 378].forEach((x) => { R(g, '#4a2818', x, 0, 6, 48); R(g, '#7a4a28', x + 1, 0, 1, 48); R(g, '#24120a', x ? x - 1 : x + 6, 6, 1, 42); });
        g.fillStyle = 'rgba(20,8,16,0.38)'; g.fillRect(0, 48, 384, 3);
        g.fillStyle = 'rgba(20,8,16,0.2)'; g.fillRect(0, 51, 384, 3);
      }, true),
      // barra dourada em volta do tapete do salão
      franja_tapete: obj(112, 80, (g) => {
        const q = (cor, d, e) => { R(g, cor, d, d, 112 - 2 * d, e); R(g, cor, d, 80 - d - e, 112 - 2 * d, e); R(g, cor, d, d, e, 80 - 2 * d); R(g, cor, 112 - d - e, d, e, 80 - 2 * d); };
        q('#3e0e1a', 0, 1); q('#5c1422', 1, 3); q('#c8a050', 4, 1);
        for (let x = 4; x < 108; x += 4) { R(g, '#c8a050', x, 2); R(g, '#c8a050', x, 77); }
        for (let y = 6; y < 76; y += 4) { R(g, '#c8a050', 2, y); R(g, '#c8a050', 109, y); }
      }, true),
    };
    VA.CORES_CASAS.forEach((cor, i) => { objetos['casa' + i] = casa(cor); });
    if (VA.moveis) Object.assign(objetos, VA.moveis()); // js/moveis.js
    const chars = {};
    for (const k in VA.PERSONAGENS) chars[k] = VA.folhasExternas[k] || gerarPersonagem(VA.PERSONAGENS[k]);
    VA.arte = { tiles: gerarTileset(), objetos, chars, luz: luz(), particula: particula() };
    return VA.arte;
  };

  // ---------- medidas dos personagens (as folhas vêm de js/bonecos.js) ----------
  VA.ALTURA_SPRITE = 23;
  // medidas de cada folha: fw/fh = tamanho do quadro, pes = linha logo abaixo dos pés, esc = escala no mundo
  VA.DIMS = {};
  VA.dims = (k) => VA.DIMS[k] || { fw: 16, fh: 24, pes: 24, esc: 1, ext: false };
  VA.folhasExternas = {};
  // completa a arte antes de abrir o jogo: lobos, Troy e os móveis da taverna e dos quartos
  VA.carregarExternos = async function () {
    if (VA.bichos.lobos(VA.arte.objetos)) VA.loboLpc = true; // lobos com quadros nas quatro direções (js/bichos.js)
    VA.bichos.troy(VA.arte.objetos);
    Object.assign(VA.arte.objetos, VA.moveisCasa()); // js/moveis-casa.js
    if (VA.quartosRetos && VA.arte) Object.assign(VA.arte.objetos, VA.quartosRetos()); // js/quartos-retos.js
  };

  // registra tudo no Phaser (chamado pela cena Boot)
  VA.registrarTexturas = function (scene) {
    const a = VA.construirArte();
    scene.textures.addCanvas('tiles', a.tiles);
    scene.textures.addCanvas('luz', a.luz);
    scene.textures.addCanvas('particula', a.particula);
    for (const k in a.objetos) scene.textures.addCanvas(k, a.objetos[k]);
    for (const k in a.chars) {
      const m = VA.dims(k);
      const tex = scene.textures.addCanvas('char_' + k, a.chars[k]);
      for (let d = 0; d < 4; d++) {
        for (let f = 0; f < QUADROS; f++) tex.add(d * QUADROS + f, 0, f * m.fw, d * m.fh, m.fw, m.fh);
        tex.add('pulo' + d, 0, (m.ext ? 4 : 1) * m.fw, d * m.fh, m.fw, m.fh);
        for (let i = 0; i < (m.andar || 0); i++) tex.add('a' + d + '_' + i, 0, (m.colAndar + i) * m.fw, d * m.fh, m.fw, m.fh);
        // sem pose própria, agachar usa o quadro parado
        tex.add('agachar' + d, 0, (m.colAgachar !== undefined ? m.colAgachar : 0) * m.fw, d * m.fh, m.fw, m.fh);
        if (m.colAgAndar !== undefined) for (let i = 0; i < m.andar; i++) tex.add('ag' + d + '_' + i, 0, (m.colAgAndar + i) * m.fw, d * m.fh, m.fw, m.fh);
      }
      // andando agachado
      if (m.colAgAndar !== undefined) for (const nome in DIRS) {
        const d = DIRS[nome];
        scene.anims.create({ key: k + '_ag_' + nome, frames: Array.from({ length: m.andar }, (_, i) => ({ key: 'char_' + k, frame: 'ag' + d + '_' + i })), frameRate: 9, repeat: -1 });
      }
      if (m.colPedra !== undefined) for (let i = 0; i < 3; i++) tex.add('pedra' + i, 0, (m.colPedra + i) * m.fw, 0, m.fw, m.fh); // js/pedra.js
      if (m.colDeitado !== undefined) tex.add('deitado', 0, m.colDeitado * m.fw, 0, m.fw, m.fh);
      for (let d = 0; d < 4; d++) for (let i = 0; i < (m.golpes || 0); i++) tex.add('g' + d + '_' + i, 0, (m.colGolpe + i) * m.fw, d * m.fh, m.fw, m.fh);
      // parado, mas vivo: respira devagar e pisca de vez em quando
      if (m.colRespira !== undefined) for (const nome in DIRS) {
        const d = DIRS[nome], qd = (frame, duration) => ({ key: 'char_' + k, frame, duration });
        tex.add('r' + d, 0, m.colRespira * m.fw, d * m.fh, m.fw, m.fh); tex.add('p' + d, 0, m.colPisca * m.fw, d * m.fh, m.fw, m.fh);
        const a = d * QUADROS;
        scene.anims.create({ key: k + '_quieto_' + nome, frames: [qd(a, 900), qd('r' + d, 700), qd(a, 900), qd('r' + d, 700), qd(a, 500), qd('p' + d, 110), qd(a, 400), qd('r' + d, 700)], frameRate: 20, repeat: -1 });
      }
      for (const nome in DIRS) {
        const d = DIRS[nome];
        // folhas com caminhada completa (LPC) usam todos os passos; as outras, 2 passos
        const frames = m.andar
          ? Array.from({ length: m.andar }, (_, i) => ({ key: 'char_' + k, frame: 'a' + d + '_' + i }))
          : [1, 0, 2, 0].map((f) => ({ key: 'char_' + k, frame: d * QUADROS + f }));
        scene.anims.create({ key: k + '_' + nome, frames, frameRate: m.andar ? 14 : 8, repeat: -1 });
      }
    }
  };
})();
