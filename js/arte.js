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
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) R(g, cor, cx + x, cy + y);
  }
  function elipse(g, cx, cy, rx, ry, cor) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) R(g, cor, cx + x, cy + y);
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
    ' ': ['00', '00', '00', '00', '00', '00'],
  };
  // escreve centrado em cx, com o topo em y
  function textoPixel(g, txt, cx, y, cor) {
    const gl = [...txt.toUpperCase()].map((ch) => LETRAS[ch] || LETRAS[' ']);
    const larg = gl.reduce((s, l) => s + l[0].length + 1, -1);
    let x = Math.round(cx - larg / 2);
    g.fillStyle = cor;
    for (const l of gl) {
      l.forEach((linha, dy) => { for (let dx = 0; dx < linha.length; dx++) if (linha[dx] === '1') g.fillRect(x + dx, y + dy, 1, 1); });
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
    Object.assign(objetos, desenharTroy()); // o Troy novo substitui o antigo (troy_0/troy_1)
    const chars = {};
    for (const k in VA.PERSONAGENS) chars[k] = VA.folhasExternas[k] || gerarPersonagem(VA.PERSONAGENS[k]);
    VA.arte = { tiles: gerarTileset(), objetos, chars, luz: luz(), particula: particula() };
    return VA.arte;
  };

  // ---------- sprites do PixelLab (js/sprites.js, gerado por gerar-sprites.ps1) ----------
  // Cada personagem externo vira uma folha no MESMO formato dos gerados por código:
  // 4 linhas (baixo, esquerda, direita, cima) × quadros (0 parado, 1 passo, 2 passo, 3 ataque, 4 pulo).
  // altura desejada no mundo, em pixels (os gerados por código têm ~21). A arte é reduzida
  // por um fator INTEIRO (2×, 3×...) o mais perto disso, para continuar nítida no grid do jogo.
  VA.ALTURA_SPRITE = 23;
  // medidas de cada folha: fw/fh = tamanho do quadro, pes = linha logo abaixo dos pés, esc = escala no mundo
  VA.DIMS = {};
  VA.dims = (k) => VA.DIMS[k] || { fw: 16, fh: 24, pes: 24, esc: 1, ext: false };
  const carregarImg = (src) => new Promise((res) => {
    if (!src) return res(null);
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
  // caixa dos pixels visíveis de uma imagem
  function caixaVisivel(img) {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return x1 < 0 ? null : { x0, y0, x1, y1 };
  }
  // reduz pixel art por um fator inteiro sem borrar: cada bloco f×f vira 1 pixel com a cor
  // mais frequente do bloco (empate: a mais perto da média do bloco).
  // O contorno escuro original é tirado antes (na metade do tamanho ele vira ruído) e o
  // contorno do jogo é aplicado depois, igual ao dos personagens gerados por código.
  function reduzirPixelArt(src, f) {
    if (f <= 1) return src;
    const W = src.width, Hh = src.height, w = W / f, h = Hh / f;
    const d = src.getContext('2d').getImageData(0, 0, W, Hh).data;
    const lumi = (p) => d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11;
    const tirar = [];
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const p = (y * W + x) * 4;
      if (d[p + 3] < 128 || lumi(p) > 60) continue;
      const vazio = (xx, yy) => xx < 0 || yy < 0 || xx >= W || yy >= Hh || d[(yy * W + xx) * 4 + 3] < 128;
      if (vazio(x - 1, y) || vazio(x + 1, y) || vazio(x, y - 1) || vazio(x, y + 1)) tirar.push(p);
    }
    for (const p of tirar) d[p + 3] = 0;
    const out = document.createElement('canvas');
    out.width = w; out.height = h;
    const og = out.getContext('2d');
    const od = og.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const cont = new Map();
      let opacos = 0, mr = 0, mg = 0, mb = 0;
      for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) {
        const p = ((y * f + j) * W + (x * f + i)) * 4;
        if (d[p + 3] < 128) continue;
        opacos++;
        mr += d[p]; mg += d[p + 1]; mb += d[p + 2];
        const chave = (d[p] << 16) | (d[p + 1] << 8) | d[p + 2];
        cont.set(chave, (cont.get(chave) || 0) + 1);
      }
      if (opacos * 2 < f * f) continue; // bloco mais vazio que cheio = transparente
      mr /= opacos; mg /= opacos; mb /= opacos;
      let melhor = 0, n = -1, dist = 1e9;
      for (const [c, q] of cont) {
        const dd = (((c >> 16) & 255) - mr) ** 2 + (((c >> 8) & 255) - mg) ** 2 + ((c & 255) - mb) ** 2;
        if (q > n || (q === n && dd < dist)) { melhor = c; n = q; dist = dd; }
      }
      const o = (y * w + x) * 4;
      od.data[o] = (melhor >> 16) & 255; od.data[o + 1] = (melhor >> 8) & 255; od.data[o + 2] = melhor & 255; od.data[o + 3] = 255;
    }
    og.putImageData(od, 0, 0);
    return out;
  }
  VA.folhasExternas = {};
  // reduz e contorna uma folha montada e registra as medidas
  function finalizarFolha(k, folha, fator, fw, fh, pes, alturaParado, cols, extra) {
    const final = reduzirPixelArt(folha, fator);
    const cw = fw / fator, ch = fh / fator;
    if (fator > 1) for (let lin = 0; lin < 4; lin++) for (let col = 0; col < cols; col++) contorno(final, col * cw, lin * ch, cw, ch, CONTORNO);
    VA.folhasExternas[k] = final;
    VA.DIMS[k] = Object.assign({ fw: cw, fh: ch, pes: pes / fator, esc: 1, alt: Math.round(alturaParado / fator), ext: true, pulo: true }, extra);
    if (VA.arte) VA.arte.chars[k] = final; // arte já montada antes: troca a folha
  }

  // Folha do gerador LPC, já recortada por gerar-sprites.ps1: quadros 64×64,
  // linhas 0-3 andar (9 quadros: 0 parado, 1-8 passos), 4-7 golpe (6), 8-11 pulo (5),
  // 12-15 sentar (não usado) e 16 ferido (quadro 5 = deitado).
  // Em cada grupo as direções vêm na ordem cima, esquerda, baixo, direita.
  // O AGACHAR (estilo Minecraft) não existe no LPC: é montado a partir do parado e da
  // caminhada, tirando uma fatia das coxas (o corpo desce, os pés ficam no lugar).
  const LPC_DIR = { up: 0, left: 1, down: 2, right: 3 };
  const LPC_PASSOS = [1, 2, 3, 4, 5, 6, 7, 8];
  const COL_AGACHAR = 5 + LPC_PASSOS.length, COL_DEITADO = COL_AGACHAR + 1, COL_AG_ANDAR = COL_DEITADO + 1;
  async function montarLpc(k, src) {
    const im = await carregarImg(src);
    if (!im) return;
    const T = 64;
    const temPoses = im.height >= 17 * T; // folhas antigas (sem agachar/deitar) continuam funcionando
    const cel = (grupo, d, f) => ({ x: f * T, y: (grupo * 4 + LPC_DIR[d]) * T });
    const deitado = { x: 5 * T, y: 16 * T };
    // colunas da folha do jogo: 0 parado, 1-2 passos (para as prévias), 3 golpe, 4 pulo, 5-12 andar,
    // 13 agachado parado, 14 deitado, 15-22 andando agachado (13 e 15-22 são refeitas depois)
    const plano = (d) => [cel(0, d, 0), cel(0, d, 2), cel(0, d, 6), cel(1, d, 4), cel(2, d, 2), ...LPC_PASSOS.map((f) => cel(0, d, f)),
      cel(0, d, 0), ...(temPoses ? [deitado] : [])];
    const tmp = document.createElement('canvas');
    tmp.width = T; tmp.height = T;
    const tg = tmp.getContext('2d');
    const caixaCel = (c) => { tg.clearRect(0, 0, T, T); tg.drawImage(im, c.x, c.y, T, T, 0, 0, T, T); return caixaVisivel(tmp); };
    let X0 = T, X1 = -1, Y0 = T, Y1 = -1;
    for (const d in LPC_DIR) plano(d).forEach((c, i) => {
      const b = caixaCel(c);
      if (!b || i === COL_DEITADO) return; // deitado é largo e baixo: desenhado centralizado à parte
      X0 = Math.min(X0, b.x0); X1 = Math.max(X1, b.x1);
      if (i !== 4) { Y0 = Math.min(Y0, b.y0); Y1 = Math.max(Y1, b.y1); } // o pulo é assentado à parte
    });
    if (X1 < 0) return;
    const bParado = caixaCel(cel(0, 'down', 0));
    const alturaParado = bParado ? bParado.y1 - bParado.y0 + 1 : Y1 - Y0 + 1;
    const fator = Math.max(1, Math.round(alturaParado / VA.ALTURA_SPRITE));
    const pad = fator;
    const fw = Math.ceil((X1 - X0 + 1 + pad * 2) / fator) * fator;
    const fh = Math.ceil((Y1 - Y0 + 1 + pad * 2) / fator) * fator;
    const pes = fh - pad;
    const cols = COL_AG_ANDAR + LPC_PASSOS.length;
    const folha = document.createElement('canvas');
    folha.width = fw * cols; folha.height = fh * 4;
    const g = folha.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (const d in DIRS) {
      const lin = DIRS[d];
      plano(d).forEach((c, col) => {
        let base = Y1, dx = pad - X0;
        if (col === 4) { const b = caixaCel(c); if (b) base = b.y1; } // pés na mesma linha
        if (col === COL_DEITADO) { const b = caixaCel(c); if (b) { base = b.y1; dx = Math.round((fw - (b.x1 - b.x0 + 1)) / 2) - b.x0; } }
        g.save();
        g.beginPath(); g.rect(col * fw, lin * fh, fw, fh); g.clip();
        g.drawImage(im, c.x, c.y, T, T, col * fw + dx, lin * fh + (pes - 1 - base), T, T);
        g.restore();
      });
    }
    // agachar estilo Minecraft: corta uma fatia na altura das coxas, o tronco desce
    // e inclina um pouquinho para a frente nas vistas de lado
    const quadril = pes - Math.round(alturaParado * 0.36);
    const desce = 3 * fator;
    const agachar = (lin, src, dst, incl) => {
      const sx = src * fw, dx = dst * fw, y0 = lin * fh;
      g.clearRect(dx, y0, fw, fh);
      g.drawImage(folha, sx, y0 + quadril + desce, fw, fh - quadril - desce, dx, y0 + quadril + desce, fw, fh - quadril - desce);
      g.save();
      g.beginPath(); g.rect(dx, y0, fw, fh); g.clip();
      g.drawImage(folha, sx, y0, fw, quadril, dx + incl, y0 + desce, fw, quadril);
      g.restore();
    };
    for (const d in DIRS) {
      const lin = DIRS[d], incl = d === 'left' ? -fator : d === 'right' ? fator : 0;
      agachar(lin, 0, COL_AGACHAR, incl);
      LPC_PASSOS.forEach((_, i) => agachar(lin, 5 + i, COL_AG_ANDAR + i, incl));
    }
    finalizarFolha(k, folha, fator, fw, fh, pes, alturaParado, cols,
      { andar: LPC_PASSOS.length, colAndar: 5, colAgachar: COL_AGACHAR, colAgAndar: COL_AG_ANDAR, ...(temPoses ? { colDeitado: COL_DEITADO } : {}) });
  }

  VA.carregarExternos = async function () {
    const ext = VA.SPRITES_EXTERNOS || {};
    const NOMES = { down: 'south', left: 'west', right: 'east', up: 'north' };
    for (const k in ext) {
      if (ext[k].lpc) { await montarLpc(k, ext[k].lpc); continue; }
      // carrega todas as poses × direções
      const img = {};
      for (const pose in ext[k]) {
        img[pose] = {};
        for (const d in ext[k][pose]) img[pose][d] = await carregarImg(ext[k][pose][d]);
      }
      if (!img.parado) continue;
      const pega = (pose, d) => (img[pose] && img[pose][NOMES[d]]) || img.parado[NOMES[d]] || img.parado.south;
      // caixas: cada pose é "assentada" na mesma linha dos pés, mantendo o x original
      const todas = [];
      for (const pose in img) for (const d in img[pose]) if (img[pose][d]) todas.push({ im: img[pose][d], cx: caixaVisivel(img[pose][d]) });
      const validas = todas.filter((t) => t.cx);
      const alturaParado = Math.max(...Object.values(img.parado).filter(Boolean).map((im) => { const c = caixaVisivel(im); return c ? c.y1 - c.y0 + 1 : 0; }));
      const fator = Math.max(1, Math.round(alturaParado / VA.ALTURA_SPRITE));
      const X0 = Math.min(...validas.map((t) => t.cx.x0)), X1 = Math.max(...validas.map((t) => t.cx.x1));
      const H = Math.max(...validas.map((t) => t.cx.y1 - t.cx.y0 + 1));
      const pad = fator; // margem; quadros com medidas múltiplas do fator
      const fw = Math.ceil((X1 - X0 + 1 + pad * 2) / fator) * fator;
      const fh = Math.ceil((H + pad * 2) / fator) * fator;
      const pes = fh - pad; // linha logo abaixo dos pés
      const folha = document.createElement('canvas');
      folha.width = fw * 5; folha.height = fh * 4;
      const g = folha.getContext('2d');
      g.imageSmoothingEnabled = false;
      const desenhar = (im, col, lin, espelhar) => {
        const cx = caixaVisivel(im);
        if (!cx) return;
        const cel = document.createElement('canvas');
        cel.width = fw; cel.height = fh;
        cel.getContext('2d').drawImage(im, pad - X0, pes - 1 - cx.y1); // assenta os pés
        g.save();
        if (espelhar) { g.translate((col + 1) * fw, lin * fh); g.scale(-1, 1); g.drawImage(cel, 0, 0); }
        else g.drawImage(cel, col * fw, lin * fh);
        g.restore();
      };
      for (const d in DIRS) {
        const lin = DIRS[d];
        const frente = d === 'down' || d === 'up';
        desenhar(pega('parado', d), 0, lin);
        desenhar(pega('andar', d), 1, lin);
        // de frente/costas, o segundo passo é o primeiro espelhado (troca a perna)
        desenhar(pega('andar', d), 2, lin, frente && !!(img.andar));
        desenhar(pega('ataque', d), 3, lin);
        desenhar(img.pulo ? pega('pulo', d) : pega('andar', d), 4, lin);
      }
      finalizarFolha(k, folha, fator, fw, fh, pes, alturaParado, 5);
    }
    await montarLobos();
    await montarTaverna();
    await montarTreino();
    await montarTroy();
    await montarSalao();
    await montarQuartos();
    if (VA.quartosRetos && VA.arte) Object.assign(VA.arte.objetos, VA.quartosRetos()); // js/quartos-retos.js
  };

  // ---------- fachada da Taverna do Youssef (js/taverna-dados.js, gerada no PixelLab) ----------
  // Imagem de 136×112 com a porta no centro. Aqui ela é cortada na borda, a placa é alargada para caber
  // "YOUSSEF" e os estandartes ganham a espada do VANAE. Sem o arquivo, fica a fachada desenhada por código.
  // ---------- móveis do salão (js/salao-dados.js, gerados no PixelLab) ----------
  // Cada folha traz vários móveis; aqui cada um é recortado [folha, x, y, largura, altura].
  // Barril, caixa e vaso também aparecem em Tryburg, na estrada e nos quartos.
  const MOVEIS_SALAO = {
    lareira: [1, 5, 41, 46, 51], prateleira: [1, 105, 43, 32, 48],
    mesa_dados: [2, 7, 7, 30, 26], vaso: [2, 47, 40, 24, 26],
    mesa: [3, 7, 3, 50, 24], barril: [3, 7, 30, 14, 19], caixa: [3, 24, 31, 18, 18], banquinho: [3, 45, 35, 12, 13],
  };
  async function montarSalao() {
    if (!VA.arte) return;
    const folhas = [null];
    for (let i = 1; i <= 3; i++) folhas[i] = await carregarImg(VA['SALAO_' + i + '_PNG']);
    if (!folhas[1] || !folhas[2] || !folhas[3]) return;
    const o = VA.arte.objetos;
    for (const k in MOVEIS_SALAO) {
      const [f, x, y, w, h] = MOVEIS_SALAO[k];
      o[k] = obj(w, h, (g) => g.drawImage(folhas[f], x, y, w, h, 0, 0, w, h), true);
    }
    // balcão: 22 px do meio saem para caber entre o salão e os barris
    o.balcao = obj(104, 34, (g) => {
      g.drawImage(folhas[1], 9, 3, 60, 34, 0, 0, 60, 34);
      g.drawImage(folhas[1], 91, 3, 44, 34, 60, 0, 44, 34);
    }, true);
    // estandarte com o triângulo e a espada do VANAE
    o.estandarte_salao = obj(25, 27, (g) => {
      g.drawImage(folhas[2], 81, 39, 25, 27, 0, 0, 25, 27);
      const W = '#e8e4f0';
      linha(g, 12, 9, 8, 19, W); linha(g, 12, 9, 16, 19, W); linha(g, 8, 19, 16, 19, W);
      R(g, W, 12, 11, 1, 10); R(g, W, 11, 13, 3, 1);
    }, true);
  }
  // ---------- móveis dos quartos (js/quartos-dados.js, gerados no PixelLab) ----------
  const MOVEIS_QUARTOS = {
    guarda_roupa: [1, 39, 5, 22, 35], penteadeira: [1, 68, 6, 24, 34], escrivaninha: [1, 4, 41, 28, 35],
    bau: [1, 38, 49, 26, 26], mesinha: [1, 71, 50, 19, 24],
    armadura: [2, 7, 2, 19, 28], cabeca_dragao: [2, 37, 2, 21, 28], altar: [2, 4, 34, 25, 26],
    bau_tesouro: [2, 37, 33, 24, 27], carrinho: [2, 67, 39, 25, 21], bigorna: [2, 3, 65, 24, 24],
    cama_troy: [2, 36, 70, 25, 18], navio_garrafa: [2, 70, 64, 19, 26],
  };
  // a IA desenha a sombra do chão em cinza chapado: aqui ela vira uma sombra transparente
  function sombraSuave(g, w, h) {
    const im = g.getImageData(0, 0, w, h), d = im.data;
    for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) {
      const i = (y * w + x) * 4;
      if (!d[i + 3]) continue;
      if (d[i] !== 62 || d[i + 1] !== 62 || d[i + 2] !== 63) break;
      d[i] = 16; d[i + 1] = 6; d[i + 2] = 14; d[i + 3] = 90;
    }
    g.putImageData(im, 0, 0);
  }
  async function montarQuartos() {
    if (!VA.arte) return;
    const folhas = [null, await carregarImg(VA.QUARTOS_1_PNG), await carregarImg(VA.QUARTOS_2_PNG)];
    if (!folhas[1] || !folhas[2]) return;
    const o = VA.arte.objetos;
    // ESPELHADOS: na folha eles olham para o lado errado do quarto
    const ESPELHADOS = [MOVEIS_QUARTOS.bau, MOVEIS_QUARTOS.escrivaninha, MOVEIS_QUARTOS.mesinha];
    const recorte = ([f, x, y, w, h], extra) => obj(w, h, (g) => {
      g.save();
      if (ESPELHADOS.some((m) => m[0] === f && m[1] === x && m[2] === y)) { g.translate(w, 0); g.scale(-1, 1); }
      g.drawImage(folhas[f], x, y, w, h, 0, 0, w, h);
      g.restore();
      sombraSuave(g, w, h);
      if (extra) extra(g);
    }, true);
    for (const k in MOVEIS_QUARTOS) o[k] = recorte(MOVEIS_QUARTOS[k]);
    // o baú do Youssef é de madeira mais escura
    o.bau_escuro = recorte(MOVEIS_QUARTOS.bau, (g) => {
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(24,8,20,0.35)'; g.fillRect(0, 0, 26, 26);
      g.globalCompositeOperation = 'source-over';
    });
    // o navio do pirata, dentro da garrafa
    o.navio_garrafa = recorte(MOVEIS_QUARTOS.navio_garrafa, (g) => {
      R(g, '#9ad0e0', 6, 9, 7, 8); R(g, '#3a78b0', 6, 16, 7, 2);
      R(g, '#5a3018', 6, 14, 7, 1); R(g, '#5a3018', 7, 15, 5, 1);
      R(g, '#3a2012', 9, 8, 1, 6); R(g, '#f4f0e8', 7, 10, 2, 3); R(g, '#f4f0e8', 10, 9, 2, 4);
    });
    // camas: a coberta azul da folha troca de cor para cada dono; "coberta_" cobre quem está deitado
    const AZUIS = { '66,175,223': 1.18, '48,147,193': 1, '36,116,155': 0.82, '14,81,121': 0.62 };
    for (const dono in VA.CORES_CAMA || {}) {
      const [cor, faixa] = VA.CORES_CAMA[dono];
      const leito = recorte([1, 8, 5, 20, 35], (g) => {
        const im = g.getImageData(0, 0, 20, 35), d = im.data;
        for (let i = 0; i < d.length; i += 4) {
          const f = AZUIS[d[i] + ',' + d[i + 1] + ',' + d[i + 2]];
          if (!f) continue;
          const y = Math.floor(i / 80);
          const rgb = hexRgb(tom(y === 20 || y === 21 ? faixa : cor, f));
          d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2];
        }
        g.putImageData(im, 0, 0);
      });
      o['cama_' + dono] = leito;
      o['coberta_' + dono] = obj(20, 35, (g) => g.drawImage(leito, 0, 16, 20, 19, 0, 16, 20, 19), true);
    }
  }
  // entrada do campo de treinamento (js/treino-dados.js): sem o arquivo, fica a desenhada em moveis.js
  async function montarTreino() {
    const img = VA.TREINO_PNG && VA.arte ? await carregarImg(VA.TREINO_PNG) : null;
    if (!img) return;
    VA.arte.objetos.portao_treino = obj(96, 77, (g) => {
      g.drawImage(img, 0, -4);
      textoPixel(g, 'TREINO', 49, 25, '#2a1208'); // sombra
      textoPixel(g, 'TREINO', 48, 24, '#ffe08a');
    }, true);
  }
  async function montarTaverna() {
    if (!VA.TAVERNA_PNG || !VA.arte) return;
    const img = await carregarImg(VA.TAVERNA_PNG);
    if (!img) return;
    const X0 = 15, Y0 = 1;
    VA.arte.objetos.guilda = obj(106, 110, (g) => {
      g.drawImage(img, -X0, -Y0);
      // placa (x 51–83 na imagem): cada metade vai 5 px para fora e o meio repete a madeira
      const copia = (sx, sw, dx) => g.drawImage(img, sx, 64, sw, 13, dx - X0, 64 - Y0, sw, 13);
      copia(51, 16, 46); copia(67, 17, 72); copia(62, 10, 62);
      textoPixel(g, 'YOUSSEF', 68 - X0, 69 - Y0, '#2a1208'); // sombra
      textoPixel(g, 'YOUSSEF', 67 - X0, 68 - Y0, '#ffe08a');
      // espada nos estandartes
      [35, 98].forEach((x) => {
        R(g, '#e8e4f0', x - X0, 67 - Y0, 2, 10); R(g, '#e8e4f0', x - 1 - X0, 69 - Y0, 4, 1);
      });
    }, true);
  }

  // ---------- lobos LPC (js/lobo-lpc-dados.js: folha do Redshrike, CC-BY/GPL) ----------
  // A folha tem: à esquerda, quadros de cima (32×64), de frente (colunas 0-4) e de costas (5-9);
  // à direita, quadros de lado (64×32), olhando para a direita (linhas 0-5) e para a esquerda (6-11).
  // Cada quadro vira uma textura 'lobo|<dir>|<anim>|<i>' (dir: b baixo, c cima, e esquerda, d direita),
  // reduzida 2× (mesmo fator dos personagens LPC) e recolorida para a névoa.
  const LOBO_ANIMS = {
    // [linha de cima, quadros]  /  [linha de lado, quadros]
    cima: { andar: [3, 5], correr: [3, 5], morder: [4, 5], uivar: [2, 4], cair: [1, 4] },
    lado: { cair: [0, 4], uivar: [2, 4], andar: [3, 5], correr: [4, 5], morder: [5, 5] },
  };
  const LOBO_CORES = {
    // cinza-azulado da matilha / quase preto arroxeado do Alfa; os olhos brilham roxo
    lobo: { m: [1.3, 1.3, 1.4], s: [16, 18, 30], olho: [200, 150, 255] },
    // o Alfa é quase preto, com o contorno escuro normal: sólido e bem marcado no chão cinza da Toca
    // (k = contraste: sombras mais escuras e o brilho do pelo mais claro, para não virar uma mancha)
    lobo_alfa: { m: [0.5, 0.44, 0.62], s: [0, 0, 6], k: 1.6, olho: [255, 120, 255] },
    // o Troy (cachorro da Celeste) usa a mesma base, caramelo com olhos escuros, e aparece menor no jogo
  };

  // ---------- Troy: cachorrinho desenhado à mão no estilo LPC (cabeça grande, olhões, orelhas caídas) ----------
  // O contorno, olhos com brilho, focinho, língua e coleira são pixel a pixel; as patas são animadas por código.
  const TROY_COR = {
    O: '#2a1810', B: '#c8863e', D: '#8a5426', L: '#e8b070', C: '#f6e2c0',
    E: '#1a1014', W: '#ffffff', N: '#1a1014', T: '#e86a7a', R: '#c83a3a', G: '#f0c040',
  };
  // de lado, olhando para a direita (a esquerda é espelhada); linhas 0-12 = corpo, as patas vêm depois
  const TROY_LADO = [
    '......................',
    '.............OOOOO....',
    '............OBBBBBO...',
    '..OO.......OBBBBLLLO..',
    '.OBO......ODBBBLWELO..',
    '.OBO......ODDBBLEELCOO',
    '..OBO.....ODDBBLLLCCNO',
    '..OBOOOOOOODDBBBLCCTCO',
    '...OBBBBBBBRRGBBBOOOO.',
    '...OBBBBBBBBRRBBBO....',
    '...OBBBBBBBBBBBBCO....',
    '...ODBBBBBBBBBBCCO....',
    '...ODDBBBBBBBBCCO.....',
  ];
  const TROY_FRENTE = [
    '................',
    '..OO........OO..',
    '.ODDO......ODDO.',
    '.ODDOOOOOOOODDO.',
    '.ODDBBBBBBBBDDO.',
    '.ODBBBBBBBBBBDO.',
    '.ODBWEBLLBWEBDO.',
    '.ODBEEBLLBEEBDO.',
    '..OBBLCCCCLBBO..',
    '...OBCCNNCCBO...',
    '...OBCCTTCCBO...',
    '...ORRRGGRRRO...',
    '...OBBCCCCBBO...',
    '...OBBCCCCBBO...',
  ];
  const TROY_COSTAS = [
    '................',
    '..OO........OO..',
    '.ODDO......ODDO.',
    '.ODDOOOOOOOODDO.',
    '.ODDBBBBBBBBDDO.',
    '.ODBBBBBBBBBBDO.',
    '.ODBBBBBBBBBBDO.',
    '.ODBBBBBBBBBBDO.',
    '..OBBBBBBBBBBO..',
    '...ORRRRRRRRO...',
    '...OBBBBBBBBO...',
    '...OBBBOOBBBO...',
    '...OBBOLLOBBO...',
    '...ODBOLLOBDO...',
  ];
  function desenharTroy() {
    const px = (g, x, y, k) => { if (k && k !== '.') { g.fillStyle = TROY_COR[k]; g.fillRect(x, y, 1, 1); } };
    const mapa = (g, linhas, espelhar, w) => linhas.forEach((l, y) => [...l].forEach((k, x) => px(g, espelhar ? w - 1 - x : x, y, k)));
    const quadros = {};
    for (let i = 0; i < 5; i++) {
      const o = Math.round(Math.sin((i / 5) * Math.PI * 2)); // passo: -1, 0 ou 1
      // de lado: 22×16; patas (x de cada uma, cor) com par diagonal andando junto
      for (const dir of ['d', 'e']) {
        const { c, g } = tela(22, 16);
        const esp = dir === 'e';
        [[4, 'D', o], [8, 'B', -o], [12, 'D', -o], [15, 'C', o]].forEach(([x, cor, d]) => {
          const lx = x + d;
          for (let y = 13; y <= 14; y++) { px(g, esp ? 21 - lx : lx, y, cor); px(g, esp ? 21 - (lx - 1) : lx - 1, y, 'O'); px(g, esp ? 21 - (lx + 1) : lx + 1, y, 'O'); }
          for (let dx = -1; dx <= 1; dx++) px(g, esp ? 21 - (lx + dx) : lx + dx, 15, 'O');
        });
        mapa(g, TROY_LADO, esp, 22);
        quadros[`troy|${dir}|andar|${i}`] = c;
      }
      // de frente e de costas: 16×17; uma pata sobe de cada vez
      for (const [dir, linhas, pata] of [['b', TROY_FRENTE, 'C'], ['c', TROY_COSTAS, 'B']]) {
        const { c, g } = tela(16, 17);
        mapa(g, linhas, false, 16);
        [[3, o > 0 ? 1 : 0], [9, o < 0 ? 1 : 0]].forEach(([x, sobe]) => {
          for (let y = 14; y <= 15 - sobe; y++) { px(g, x, y, 'O'); px(g, x + 1, y, pata); px(g, x + 2, y, pata); px(g, x + 3, y, 'O'); }
          for (let dx = 0; dx < 4; dx++) px(g, x + dx, 16 - sobe, 'O');
        });
        quadros[`troy|${dir}|andar|${i}`] = c;
      }
    }
    for (const k in quadros) if (k.includes('|andar|')) quadros[k.replace('|andar|', '|correr|')] = quadros[k];
    quadros.troy_0 = quadros['troy|d|andar|0'];
    quadros.troy_1 = quadros['troy|d|andar|1'];
    return quadros;
  }
  // Troy do PixelLab (js/troy-dados.js): troca os quadros desenhados acima. A esquerda é o lado espelhado.
  async function montarTroy() {
    const img = VA.TROY_PNG && VA.arte ? await carregarImg(VA.TROY_PNG) : null;
    if (!img) return;
    const o = VA.arte.objetos;
    const quadro = (lin, col, esp) => obj(24, 18, (g) => {
      if (esp) { g.translate(24, 0); g.scale(-1, 1); }
      g.drawImage(img, col * 24, lin * 18, 24, 18, 0, 0, 24, 18);
    }, true);
    for (const [dir, lin, esp] of [['d', 0], ['e', 0, true], ['b', 1], ['c', 2]]) {
      o[`troy|${dir}|parado|0`] = quadro(lin, 0, esp);
      for (let i = 0; i < 8; i++) o[`troy|${dir}|andar|${i}`] = o[`troy|${dir}|correr|${i}`] = quadro(lin, i + 1, esp);
    }
    o.troy_0 = o['troy|d|parado|0'];
    o.troy_1 = o['troy|d|andar|2'];
    VA.TROY_QUADROS = 8;
  }
  async function montarLobos() {
    if (!VA.LOBO_LPC_PNG || !VA.arte) return;
    const img = await carregarImg(VA.LOBO_LPC_PNG);
    if (!img) return;
    for (const tex in LOBO_CORES) {
      const cor = LOBO_CORES[tex];
      const base = document.createElement('canvas');
      base.width = img.width; base.height = img.height;
      const bg = base.getContext('2d');
      bg.drawImage(img, 0, 0);
      const dados = bg.getImageData(0, 0, base.width, base.height), d = dados.data;
      for (let p = 0; p < d.length; p += 4) {
        if (d[p + 3] < 20) continue;
        const r = d[p], g = d[p + 1], b = d[p + 2];
        if (b > r + 50 && g > r + 30) { d[p] = cor.olho[0]; d[p + 1] = cor.olho[1]; d[p + 2] = cor.olho[2]; continue; }
        let L = r * 0.3 + g * 0.59 + b * 0.11;
        if (cor.k) L = Math.max(0, (L - 128) * cor.k + 128);
        for (let c = 0; c < 3; c++) d[p + c] = Math.min(255, Math.round(L * cor.m[c] + cor.s[c]));
      }
      bg.putImageData(dados, 0, 0);
      const f = cor.f || 2;
      const cortar = (x, y, w, h) => {
        const c = document.createElement('canvas');
        c.width = Math.ceil(w / f) * f; c.height = Math.ceil(h / f) * f;
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = false;
        g.drawImage(base, x, y, w, h, 0, c.height - h, w, h); // sobra (se houver) fica em cima: pés no chão
        // onde estão os olhos (na redução, 1 pixel de olho some; aqui ele é garantido)
        const dd = g.getImageData(0, 0, c.width, c.height).data, olhos = [];
        for (let p = 0; p < dd.length; p += 4) {
          if (dd[p + 3] > 20 && dd[p] === cor.olho[0] && dd[p + 1] === cor.olho[1] && dd[p + 2] === cor.olho[2]) {
            const px = (p / 4) % c.width, py = Math.floor(p / 4 / c.width);
            olhos.push([Math.floor(px / f), Math.floor(py / f)]);
          }
        }
        const final = reduzirPixelArt(c, f);
        const fg = final.getContext('2d');
        const [or, og, ob] = cor.olho;
        for (const [ex, ey] of olhos) {
          fg.fillStyle = `rgb(${or},${og},${ob})`; fg.fillRect(ex, ey, 1, 1);
        }
        contorno(final, 0, 0, final.width, final.height, cor.contorno || CONTORNO);
        return final;
      };
      const obj = VA.arte.objetos;
      for (const anim in LOBO_ANIMS.cima) {
        const [lin, n] = LOBO_ANIMS.cima[anim];
        for (let i = 0; i < n; i++) {
          obj[`${tex}|b|${anim}|${i}`] = cortar(i * 32, lin * 64, 32, 64);
          obj[`${tex}|c|${anim}|${i}`] = cortar((5 + i) * 32, lin * 64, 32, 64);
        }
      }
      for (const anim in LOBO_ANIMS.lado) {
        const [lin, n] = LOBO_ANIMS.lado[anim];
        for (let i = 0; i < n; i++) {
          obj[`${tex}|d|${anim}|${i}`] = cortar(320 + i * 64, lin * 32, 64, 32);
          obj[`${tex}|e|${anim}|${i}`] = cortar(320 + i * 64, (lin + 6) * 32, 64, 32);
        }
      }
      // nomes antigos (cenas, emboscada, fuga): de lado, olhando para a direita
      obj[tex + '_0'] = obj[`${tex}|d|andar|0`];
      obj[tex + '_1'] = obj[`${tex}|d|andar|2`];
    }
    VA.loboLpc = true;
  }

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
      if (m.colDeitado !== undefined) tex.add('deitado', 0, m.colDeitado * m.fw, 0, m.fw, m.fh);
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
