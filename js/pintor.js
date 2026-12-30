// VANAE — pintor de chão dos Capítulos 3 e 4.
// Em vez de quadradinhos repetidos, o chão inteiro do mapa é pintado uma vez, pixel por pixel:
// beiradas tortas, barranco na água, tufos, flores, pedras do calçamento e paredes de tijolo.
// O mapa de blocos continua existindo por baixo, invisível, só para a colisão.
(function () {
  const VA = window.VA;
  const P = (VA.pintor = {});

  // tipos de terreno (uma letra por bloco)
  // g grama · d terra · s areia · r água rasa · w água funda · n neve · i gelo · k calçamento
  // p piso do templo · t tapete · m tábuas · P parede · v vazio
  const SOLIDOS = 'wPv';
  const SOLTOS = 'gdsrwni'; // terreno natural: a beirada entorta
  P.solido = (c) => SOLIDOS.includes(c);

  // ---------- grade ----------
  P.grade = (w, h, c) => Array.from({ length: h }, () => new Array(w).fill(c));
  P.caixa = (m, x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y] && m[y][x] !== undefined) m[y][x] = c; };
  P.bola = (m, cx, cy, rx, ry, c) => {
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m[0].length; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) m[y][x] = c;
  };
  // caminho de pontos ligados, com a largura dada
  P.trilha = (m, pts, larg, c, so) => {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) || 1;
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + ((x1 - x0) * k) / n), y = Math.round(y0 + ((y1 - y0) * k) / n);
        for (let a = 0; a < larg; a++) for (let b = 0; b < larg; b++) {
          const yy = y + a - (larg >> 1), xx = x + b - (larg >> 1);
          if (m[yy] && m[yy][xx] !== undefined && (!so || so.includes(m[yy][xx]))) m[yy][xx] = c;
        }
      }
    }
  };
  // colisão: os códigos antigos do jogo (0 livre, 14 rocha)
  P.colisao = (m) => m.map((l) => l.map((c) => (SOLIDOS.includes(c) ? 14 : 0)));

  // ---------- ruído ----------
  const tab = new Float32Array(65536);
  { const r = VA.rng(4242); for (let i = 0; i < 65536; i++) tab[i] = r(); }
  const N0 = (x, y, s) => tab[((x * 73 + s * 151) & 255) << 8 | ((y * 37 + x * 7 + s * 29) & 255)];
  function ruido(x, y, esc, s) {
    const u = x / esc, v = y / esc, xi = Math.floor(u), yi = Math.floor(v);
    let a = u - xi, b = v - yi; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    return (N0(xi, yi, s) * (1 - a) + N0(xi + 1, yi, s) * a) * (1 - b) + (N0(xi, yi + 1, s) * (1 - a) + N0(xi + 1, yi + 1, s) * a) * b;
  }
  P.ruido = ruido;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

  // ---------- paletas: do escuro para o claro ----------
  const PAL = {
    lago: {
      g: ['#2f7440', '#3f8f45', '#55a84c', '#74c057', '#a2da6c'], gb: '#235a38',
      d: ['#7d5233', '#9a6a40', '#b58350', '#cb9d66', '#dfb981'],
      s: ['#c39a5e', '#d8b673', '#e8cc8c', '#f4dfa8', '#fdf0c8'],
      w: ['#1f5796', '#2a6cae', '#3484c2', '#4a9fd4', '#9ce0f0'],
      r: ['#3f97bd', '#52aecb', '#6cc3d6', '#8fd8e2', '#c8f4f2'],
      margem: ['#4a2f24', '#6b4530', '#8a5d3c', '#a87848'],
      k: ['#4b5563', '#657083', '#7f8b9c', '#9ba6b3', '#bcc6cd'], kb: '#39414f',
      p: ['#3b646c', '#4b7a80', '#5c8f92', '#74a7a5', '#9cc8bf'], pb: '#2a4a55',
      parede: ['#1f3644', '#2c4c5a', '#3b6470', '#4e7d85', '#70a09f'], topo: ['#14222e', '#1b2f3c', '#35566a'],
      m: ['#5c3822', '#7e5030', '#9c6a3e', '#b9854f', '#d6a56a'], mb: '#432718',
      t: ['#5b1f3a', '#7a2a48', '#983a56', '#c8a050', '#f0d080'],
      flores: ['#f6f2e4', '#f08aa4', '#f6d85c', '#9a8af0'],
    },
    neve: {
      g: ['#a8bcd8', '#c4d4ea', '#dce8f6', '#eef5fd', '#ffffff'], gb: '#8aa0c4',
      n: ['#a8bede', '#c6d6ee', '#dfe9f8', '#f0f6fe', '#ffffff'],
      d: ['#5e4c4c', '#776160', '#917a74', '#ab948a', '#c6b2a6'],
      s: ['#8f98ac', '#a8b0c0', '#c0c7d3', '#d8dde6', '#f0f3f8'],
      w: ['#1a3a68', '#234c80', '#2f6298', '#4680b2', '#a4d4ec'],
      r: ['#5a92ba', '#74aacb', '#90c2da', '#b0d9e8', '#e0f6fc'],
      i: ['#7fb2d6', '#98c8e4', '#b2dcf0', '#ccecf8', '#f4fdff'],
      margem: ['#39404f', '#525c70', '#6e7a90', '#94a2b8'],
      k: ['#515a72', '#69748c', '#828da4', '#9ca8bb', '#c2ccd9'], kb: '#3e465c',
      p: ['#4a4a6a', '#5f6084', '#767a9c', '#9196b4', '#b6bcd2'], pb: '#363552',
      parede: ['#363e58', '#48536e', '#5d6a86', '#76859f', '#9dacc0'], topo: ['#c6d6ee', '#e8f1fb', '#ffffff'],
      m: ['#4e3426', '#6c4a34', '#8a6446', '#a6805c', '#c8a47e'], mb: '#38241a',
      t: ['#2a2458', '#38327a', '#4a4698', '#c8a050', '#f0d080'],
      flores: ['#c6d6ee'],
    },
  };
  PAL.lago.n = PAL.neve.n; PAL.lago.i = PAL.neve.i;
  PAL.templo = Object.assign({}, PAL.lago);
  PAL.cais = Object.assign({}, PAL.lago, {
    g: ['#2a5a4a', '#376e50', '#478358', '#5e9a62', '#86b878'], gb: '#1e4440',
    k: ['#474a66', '#5b5f7c', '#717692', '#8a90a6', '#aeb4c2'], kb: '#343652',
    w: ['#182e58', '#1f3c6c', '#294e82', '#3a689c', '#86b8d4'],
    s: ['#8f8470', '#a89a80', '#beb094', '#d2c6aa', '#e8dfc6'],
    margem: ['#2a2434', '#3e3848', '#565062', '#706a7c'],
    parede: ['#362f46', '#4a4258', '#60586c', '#7a7284', '#9c96a2'], topo: ['#241f34', '#332c46', '#5a5270'],
  });
  P.PAL = PAL;

  const rgb = {};
  const cor32 = (h) => rgb[h] !== undefined ? rgb[h] : (rgb[h] = (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0);

  // ---------- pintura ----------
  const guardadas = {};
  // Todo chão é pintado com uma sobra em volta (P.MARGEM blocos), para a câmera nunca mostrar o fim do mapa.
  P.MARGEM = 6;
  P.margem = (m, c) => { // repete a beirada (ou preenche com "c")
    const M = P.MARGEM, H = m.length, W = m[0].length;
    return Array.from({ length: H + M * 2 }, (_, y) => Array.from({ length: W + M * 2 }, (__, x) => {
      const a = x - M, b = y - M; if (c !== undefined && (a < 0 || b < 0 || a >= W || b >= H)) return c;
      return m[Math.max(0, Math.min(H - 1, b))][Math.max(0, Math.min(W - 1, a))];
    }));
  };
  P.pintar = function (id, m0, tema, extra) {
    if (guardadas[id]) return guardadas[id];
    const m = P.margem(m0), MP = P.MARGEM * 16;
    const H = m.length, W = m[0].length, LW = W * 16, LH = H * 16;
    const pal = PAL[tema], c32 = {};
    for (const k in pal) c32[k] = Array.isArray(pal[k]) ? pal[k].map(cor32) : cor32(pal[k]);
    const c = document.createElement('canvas'); c.width = LW; c.height = LH;
    const g = c.getContext('2d');
    const im = g.createImageData(LW, LH), px = new Uint32Array(im.data.buffer);
    const em = (x, y) => m[y < 0 ? 0 : y >= H ? H - 1 : y][x < 0 ? 0 : x >= W ? W - 1 : x];

    // 1) que terreno é cada pixel (beirada torta só entre terrenos naturais)
    const tipo = new Uint8Array(LW * LH); // código da letra
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const tx = x >> 4, ty = y >> 4, dele = m[ty][tx];
      let fica = dele;
      if (SOLTOS.includes(dele)) {
        const ax = x + (ruido(x, y, 11, 1) - 0.5) * 9 - 8, ay = y + (ruido(x, y, 11, 2) - 0.5) * 9 - 8;
        const xi = Math.floor(ax / 16), yi = Math.floor(ay / 16), a = ax / 16 - xi, b = ay / 16 - yi;
        const k0 = em(xi, yi), k1 = em(xi + 1, yi), k2 = em(xi, yi + 1), k3 = em(xi + 1, yi + 1);
        if (!(k0 === k1 && k1 === k2 && k2 === k3 && k0 === dele)) {
          const p0 = (1 - a) * (1 - b), p1 = a * (1 - b), p2 = (1 - a) * b, p3 = a * b;
          let melhor = -1;
          for (const [k] of [[k0], [k1], [k2], [k3]]) {
            if (!SOLTOS.includes(k)) continue;
            const s = (k0 === k ? p0 : 0) + (k1 === k ? p1 : 0) + (k2 === k ? p2 : 0) + (k3 === k ? p3 : 0);
            if (s > melhor) { melhor = s; fica = k; }
          }
        }
      }
      tipo[y * LW + x] = fica.charCodeAt(0);
    }
    const C = (s) => s.charCodeAt(0);

    // 1b) calçamento que se desfaz na grama: perto da beirada faltam pedras, e algumas aparecem soltas no mato
    if (m.some((l) => l.includes('k'))) {
      const RAIO = 17, NAT = 'gdns', pedras = new Map();
      const pedra = (lin, col, dx) => {
        const chave = lin * 4096 + col; let p = pedras.get(chave); if (p !== undefined) return p;
        const cx = col * 10 - dx + 4.5, cy = lin * 7 + 3, soma = { g: 0, d: 0, n: 0, s: 0 }; let k = 0, n = 0;
        for (let ty = Math.floor((cy - RAIO) / 16); ty <= Math.floor((cy + RAIO) / 16); ty++) for (let tx = Math.floor((cx - RAIO) / 16); tx <= Math.floor((cx + RAIO) / 16); tx++) {
          const a = (Math.min(cx + RAIO, tx * 16 + 16) - Math.max(cx - RAIO, tx * 16)) * (Math.min(cy + RAIO, ty * 16 + 16) - Math.max(cy - RAIO, ty * 16)), t = em(tx, ty);
          if (t === 'k') k += a; else if (NAT.includes(t)) { n += a; soma[t] += a; }
        }
        if (!k) p = null; else if (!n) p = 'k'; else {
          const f = k / (k + n) + (ruido(cx, cy, 20, 14) - 0.5) * 0.3, v = Math.max(0, Math.min(1, (f - 0.2) / 0.62));
          p = N0(col, lin, 23) < v * v * (3 - 2 * v) ? (f > 0.72 ? 'k' : 'K') : 'gdns'.split('').reduce((a, b) => (soma[b] > soma[a] ? b : a));
        }
        pedras.set(chave, p); return p;
      };
      const novo = tipo.slice(), ck0 = C('k');
      for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
        const i = y * LW + x, t = tipo[i], ehK = t === ck0; if (!ehK && !NAT.includes(String.fromCharCode(t))) continue;
        const lin = Math.floor(y / 7), dx = (lin % 2) * 5 + ((N0(lin, 3, 1) * 4) | 0), col = Math.floor((x + dx) / 10), p = pedra(lin, col, dx); if (p === null) continue;
        const u = x + dx - col * 10, v = y - lin * 7, junta = u === 9 || v === 6 || ((u < 1 || u > 7) && (v < 1 || v > 4));
        if (p === 'k') { novo[i] = ck0; continue; }
        if (p === 'K') { // pedra solta: a junta em volta é de terreno
          if (!junta) { novo[i] = ck0; continue; }
          if (!ehK) continue;
          const ty = y >> 4, tx = x >> 4; let nat = 'g'; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const q = em(tx + a, ty + b); if (NAT.includes(q)) { nat = q; break; } }
          novo[i] = C(nat);
        } else if (ehK) novo[i] = C(p);
      }
      tipo.set(novo);
    }
    const cg = C('g'), cd = C('d'), cs = C('s'), cr = C('r'), cw = C('w'), cn = C('n'), ci = C('i'), ck = C('k'), cp = C('p'), ct = C('t'), cm = C('m'), cP = C('P'), cv = C('v');
    const agua = (t) => t === cw || t === cr;
    const alto = (t) => t === cg || t === cn; // cobre o vizinho com tufos
    const musgo = ['#3a7460', '#468666', '#5a9c68'].map(cor32);
    const T = (x, y) => tipo[(y < 0 ? 0 : y >= LH ? LH - 1 : y) * LW + (x < 0 ? 0 : x >= LW ? LW - 1 : x)];

    // tom de 0 a 4 com pontilhado
    const nivel = (v, x, y, forca) => { const q = v * 4 + BAYER[(y & 3) << 2 | (x & 3)] * (forca || 0.9); return q < 0 ? 0 : q > 4 ? 4 : Math.round(q); };

    // píeres: tábua sobre a água, ao ar livre. Dentro de casa e de navio nada muda
    const piers = !pal.casco && m.some((l) => l.includes('m')) && m.some((l) => l.includes('w')), emPe = new Uint8Array(W * H);
    if (piers) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y][x] === 'm') { let a = 1, b = 1; for (let k = 1; em(x, y - k) === 'm' && k < 30; k++) a++; for (let k = 1; em(x, y + k) === 'm' && k < 30; k++) a++; for (let k = 1; em(x - k, y) === 'm' && k < 60; k++) b++; for (let k = 1; em(x + k, y) === 'm' && k < 60; k++) b++; if (a <= 6 && b >= a * 1.6) emPe[y * W + x] = 1; }
    const viva = new Uint8Array(LW * LH); let temAgua = false; // água que se mexe
    const caiu = new Int16Array(LW); // há quantos pixels esta coluna entrou na água
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const i = y * LW + x, t = tipo[i];
      caiu[x] = agua(t) ? caiu[x] + 1 : 0;
      let cor;
      if (t === cg || t === cn) {
        const pl = t === cg ? c32.g : c32.n;
        const v = 0.42 + (ruido(x, y, 46, 3) - 0.5) * 0.62 + (ruido(x, y, 13, 4) - 0.5) * 0.3 + (tema === 'evergard' ? (((x + y) >> 5) & 1 ? 0.1 : -0.1) : 0); // em Evergard a grama é aparada em faixas
        cor = pl[Math.min(3, Math.max(1, nivel(v, x, y, 0.8)))];
        const baixo = T(x, y + 1), cima = T(x, y - 1), e = T(x - 1, y), d = T(x + 1, y);
        if (!alto(baixo) && baixo !== cP) cor = c32.gb;
        else if (!alto(T(x, y + 2)) && T(x, y + 2) !== cP) cor = pl[0];
        else if (!alto(cima) && cima !== cP) cor = pl[4];
        else if ((!alto(e) || !alto(d)) && e !== cP && d !== cP) cor = pl[0];
      } else if (t === cd || t === cs) {
        const pl = t === cd ? c32.d : c32.s;
        const v = 0.48 + (ruido(x, y, 30, 5) - 0.5) * 0.5 + (ruido(x, y, 7, 6) - 0.5) * 0.35;
        cor = pl[Math.min(3, Math.max(1, nivel(v, x, y)))];
        if (alto(T(x, y - 1)) || alto(T(x, y - 2)) || T(x, y - 1) === cm) cor = pl[0];
        else if (agua(T(x, y + 1))) cor = pl[4];
      } else if (agua(t)) {
        const pl = t === cw ? c32.w : c32.r, k = caiu[x];
        const terraAcima = k <= y; // a coluna começou em terra
        const fundo = t === cw ? 10 : 4;
        const tb = T(x, y - k);
        const doca = terraAcima && (tb === cm);
        if (doca && k <= 15) { // a frente do píer: viga grossa em cima, estacas que entram na água e sombra entre elas
          const u = x % 32, est = u >= 12 && u < 19, m5 = c32.m;
          if (k <= 5) cor = k === 1 ? m5[3] : k === 5 ? c32.mb : (x % 64 === 40) ? c32.mb : est && k > 1 && k < 5 && (u === 15 || u === 16) && k === 3 ? c32.mb : m5[k < 4 ? 1 : 0];
          else if (est && k <= 13) cor = u === 12 || u === 18 ? c32.mb : k > 11 ? m5[0] : m5[u === 13 ? 3 : u < 16 ? 2 : 1];
          else if (k >= 13 && u >= 10 && u < 21) cor = pl[4]; else cor = k < 9 ? c32.margem[0] : k === 15 ? pl[1] : pl[0];
        }
        else if (terraAcima && k <= fundo - 4 && tb !== cr && tb !== cw) cor = c32.margem[k <= 1 ? 0 : (x + (y >> 1)) % 5 === 0 ? 0 : k < 4 ? 3 : 2 - ((x >> 1) + y) % 2];
        else if (terraAcima && k <= fundo - 3) cor = c32.margem[0];
        else if (terraAcima && k <= fundo - 1) cor = pl[4];
        else {
          const onda = ruido(x * 0.45, y * 1.5, 9, 7), v = 0.36 + (ruido(x, y, 60, 8) - 0.5) * 0.7 + (onda - 0.5) * 0.3;
          cor = pl[Math.min(3, nivel(v, x, y, 0.7))];
          if (onda > 0.88) cor = pl[3]; // os brilhos que andam ficam por conta de js/vivo.js
          const l = T(x - 1, y), d = T(x + 1, y), b = T(x, y + 1);
          viva[i] = 1; temAgua = true;
          if (!agua(l) || !agua(d) || !agua(b)) { cor = pl[4]; viva[i] = 0; }
          else if (t === cw && (l === cr || d === cr || b === cr || T(x, y - 1) === cr)) cor = pl[3];
        }
      } else if (t === ci) {
        const v = 0.5 + (ruido(x, y, 26, 5) - 0.5) * 0.8;
        cor = c32.i[Math.min(3, nivel(v, x, y, 0.6))];
        if ((x + y * 2 + ((ruido(x, y, 30, 3) * 20) | 0)) % 37 < 2 && ruido(x, y, 9, 9) > 0.55) cor = c32.i[4];
        if (alto(T(x, y - 1))) cor = c32.n[0];
      } else if (t === ck) {
        // pedras arredondadas, em fileiras desencontradas
        const lin = Math.floor(y / 7), dx = (lin % 2) * 5 + ((N0(lin, 3, 1) * 4) | 0), col = Math.floor((x + dx) / 10);
        const u = (x + dx) - col * 10, v = y - lin * 7;
        const canto = (u < 1 || u > 8) && (v < 1 || v > 5);
        const s = N0(col, lin, 5);
        if (u === 9 || v === 6 || canto) cor = c32.kb;
        else { let q = s < 0.2 ? 1 : s < 0.75 ? 2 : 3; if (v === 0 || (u === 0 && v < 4)) q++; if (v === 5 || u === 8) q--; cor = c32.k[Math.max(0, Math.min(4, q))]; }
        if (alto(T(x, y - 1)) || alto(T(x, y - 2))) cor = c32.kb;
        if (agua(T(x, y + 1)) || agua(T(x, y + 2))) cor = c32.k[4];
      } else if (t === cp) {
        const u = x & 15, v = y & 15, tx = x >> 4, ty = y >> 4, s = N0(tx, ty, 6);
        let q = 2 + (s < 0.18 ? -1 : s > 0.86 ? 1 : 0);
        if (tema === 'evergard') { // mármore da cidade real: xadrez claro, guia branca, fio de ouro e estrelas
          let b = 9; for (let k = 1; k < 9; k++) if (T(x - k, y) !== cp || T(x + k, y) !== cp || T(x, y - k) !== cp || T(x, y + k) !== cp) { b = k; break; }
          const a = Math.abs(u - 7.5), c = Math.abs(v - 7.5), estrela = tx % 4 === 1 && ty % 4 === 1;
          if (b === 1) cor = c32.pb; else if (b < 5) cor = c32.p[b === 2 ? 4 : b === 4 ? 1 : 3]; else if (b < 7) cor = c32.ouro[b === 5 ? 1 : 0];
          else if (estrela && a + c < 7) cor = a + c < 2.5 ? c32.ouro[2] : a < 1 || c < 1 ? c32.ouro[1] : c32.azul[u + v < 15 ? 1 : 0];
          else if (u === 15 || v === 15) cor = c32.p[0]; else { let k = (tx + ty) & 1 ? 3 : 2; if (u === 0 || v === 0) k++; else if (ruido(x + tx * 40, y * 0.6 + ty * 30, 6, 11) > 0.74) k--; cor = c32.p[k]; }
        } else if (u === 15 || v === 15) cor = c32.pb;
        else {
          if (u === 0 || v === 0) q++;
          if (u === 14 || v === 14) q--;
          if (ruido(x, y, 9, 11) > 0.78) q--;
          if (s > 0.6 && s < 0.68 && Math.abs(u - 4 - ((v * 0.6) | 0) - ((N0(v >> 2, tx, 2) * 2) | 0)) < 1) cor = c32.pb;
          else cor = c32.p[Math.max(0, Math.min(4, q))];
          // musgo que entra pelas beiradas
          if (tema === 'templo') { const mu = ruido(x, y, 19, 12) + (ruido(x, y, 5, 13) - 0.5) * 0.3; if (mu > 0.84) cor = musgo[mu > 0.93 ? 2 : (x + y) % 2 ? 1 : 0]; else if (mu > 0.79 && (x + y) % 2) cor = musgo[0]; }
        }
      } else if (t === ct) {
        const l = T(x - 3, y) !== ct || T(x + 3, y) !== ct || T(x, y - 3) !== ct || T(x, y + 3) !== ct;
        const f = T(x - 1, y) !== ct || T(x + 1, y) !== ct || T(x, y - 1) !== ct || T(x, y + 1) !== ct;
        cor = f ? c32.t[0] : l ? c32.t[3] : c32.t[((x >> 2) + (y >> 2)) % 4 === 0 ? 2 : 1];
      } else if (t === cm) {
        const X = emPe[(y >> 4) * W + (x >> 4)] ? y : x, Y = X === y && emPe[(y >> 4) * W + (x >> 4)] ? x : y; // píer deitado: as tábuas ficam em pé
        const lin = Math.floor(Y / 6), v = Y - lin * 6, dx = (N0(lin, 2, 8) * 26) | 0, col = Math.floor((X + dx) / 26), u = (X + dx) - col * 26;
        const s = N0(col, lin, 9);
        let q = s < 0.3 ? 1 : s < 0.8 ? 2 : 3;
        if (v === 5 || u === 25) cor = c32.mb;
        else { if (v === 0) q++; if (v === 4) q--; if (ruido(x * 0.3, y * 2, 3, 4) > 0.8) q--; cor = c32.m[Math.max(0, Math.min(4, q))]; if ((u === 1 || u === 23) && v === 2) cor = c32.mb; }
        if (piers) { // beirada: uma viga em volta, com um fio claro por dentro
          let b = 0; for (let k = 1; k <= 5 && !b; k++) if (agua(T(x - k, y)) || agua(T(x + k, y)) || agua(T(x, y + k)) || agua(T(x, y - k))) b = k;
          if (b) { const topo = agua(T(x, y - b)), dir = agua(T(x + b, y)); cor = b === 1 ? c32.mb : b === 5 ? c32.mb : c32.m[b === 2 ? (topo ? 4 : dir ? 1 : 3) : b === 3 ? (dir ? 2 : 3) : dir ? 3 : 2]; if (b > 1 && b < 5 && (x + y) % 46 === 0) cor = c32.mb; }
        } else if (agua(T(x, y + 1))) cor = c32.mb; else if (agua(T(x, y + 2)) || agua(T(x, y + 3))) cor = c32.m[0];
      } else if (t === cP) {
        const tx = x >> 4, ty = y >> 4;
        const livre = (yy) => yy < H && !'Pv'.includes(m[yy][tx]);
        const alt = livre(ty + 1) ? 15 - (y & 15) : livre(ty + 2) ? 31 - (y & 15) : -1; // altura até o chão
        if (alt >= 0 && pal.casco) { // por dentro de um navio: tábuas deitadas e as costelas do casco
          const pl = c32.parede, u = (x + 8) % 48, v = alt % 8, junta = (x + ((alt / 8) | 0) * 37) % 71;
          if (alt >= 30) cor = pl[4]; else if (alt === 29) cor = pl[0]; else if (alt < 3) cor = pl[alt === 2 ? 4 : alt ? 2 : 0];
          else if (u < 7) cor = pl[u === 0 ? 0 : u === 1 ? 4 : u < 5 ? 3 : u === 5 ? 2 : 0]; else if (u === 7) cor = pl[0];
          else cor = pl[v === 0 || junta === 0 ? 0 : v === 7 ? 3 : ruido(x * 0.4, y * 2, 5, 4) > 0.72 ? 1 : 2];
          if (alt > 25 && alt < 29) cor = pl[u < 7 ? 1 : 0];
        } else if (alt >= 0) {
          const pl = c32.parede, lin = Math.floor(alt / 8), v = 7 - (alt - lin * 8), dx = (lin % 2) * 8, col = Math.floor((x + dx) / 16), u = (x + dx) - col * 16;
          const s = N0(col, lin + ty * 3, 7);
          if (alt >= 30) cor = pl[4]; else if (alt === 29) cor = pl[0];
          else if (alt < 3) cor = pl[alt === 2 ? 3 : 0];
          else if (u === 15 || v === 7) cor = pl[0];
          else { let q = s < 0.25 ? 1 : 2; if (v === 0 || u === 0) q++; if (v === 6) q--; cor = pl[q]; if (alt > 22) cor = pl[Math.max(0, q - 1)]; }
          if (tema === 'templo' && ruido(x, y, 14, 12) > 0.62 + (alt / 31) * -0.12 && (alt > 16 || alt < 8)) cor = musgo[(x * 3 + y) % 4 ? 0 : 2];
        } else {
          const perto = [[-2, 0], [2, 0], [0, -2], [0, 2]].some(([a, b]) => { const k = T(x + a, y + b); return k !== cP && k !== cv; });
          cor = perto ? c32.topo[2] : c32.topo[(ruido(x, y, 12, 3) > 0.55) ? 1 : 0];
        }
      } else cor = cor32(tema === 'neve' ? '#1a2036' : '#0c1420');
      // sombra da parede no chão
      if (t !== cP && t !== cv) {
        for (let k = 1; k <= 5; k++) if (T(x, y - k) === cP) { const f = k <= 3 ? 0.68 : 0.82; cor = (255 << 24 | ((cor >> 16 & 255) * f) << 16 | ((cor >> 8 & 255) * f) << 8 | (cor & 255) * f) >>> 0; break; }
      }
      px[i] = cor;
    }
    g.putImageData(im, 0, 0);

    // 2) enfeites pequenos: tufos, flores, seixos, conchas, nenúfares
    const r = VA.rng(id.length * 31 + W + H), R = VA.desenho.R;
    const livrePx = (x, y, w, h, k) => { for (let b = 0; b <= h; b += h || 1) for (let a = 0; a <= w; a += w || 1) if (T(x + a, y + b) !== k) return false; return true; };
    const G = pal.g, n = W * H;
    for (let i = 0; i < n * 1.1; i++) {
      const x = (r() * LW) | 0, y = (r() * LH) | 0, t = T(x, y);
      if (t === cg && livrePx(x - 3, y - 4, 8, 7, cg)) {
        const q = r();
        if (q < 0.72) { // tufo em V
          const a = G[r() < 0.5 ? 4 : 3], b = G[0];
          R(g, b, x, y, 1, 2); R(g, a, x - 1, y - 1, 1, 2); R(g, a, x + 1, y - 2, 1, 3); R(g, b, x + 2, y, 1, 1);
          if (q < 0.3) { R(g, a, x + 3, y - 1, 1, 2); R(g, b, x - 2, y + 1); }
        } else if (q < 0.9 && tema !== 'neve') { // flor
          const f = pal.flores[(r() * pal.flores.length) | 0];
          R(g, G[0], x, y + 1, 1, 2); R(g, f, x - 1, y, 3, 1); R(g, f, x, y - 1, 1, 3); R(g, f === '#f6d85c' ? '#c87a2a' : '#f6c83c', x, y);
        } else { R(g, pal.k[1], x - 1, y, 4, 2); R(g, pal.k[3], x - 1, y - 1, 3, 1); R(g, pal.gb, x - 1, y + 2, 4, 1); }
      } else if (t === cn && r() < 0.55 && livrePx(x - 3, y - 3, 7, 6, cn)) {
        const q = r();
        if (q < 0.6) { R(g, pal.n[0], x - 2, y, 4, 1); R(g, pal.n[4], x - 2, y - 1, 3, 1); }
        else if (q < 0.8) { R(g, '#7d8f6a', x, y - 2, 1, 3); R(g, '#94a67a', x + 1, y - 3, 1, 3); R(g, '#66785a', x - 1, y - 1, 1, 2); }
        else { R(g, '#ffffff', x, y); R(g, pal.i ? pal.i[1] : '#98c8e4', x + 1, y + 1); }
      } else if ((t === cd || t === cs) && r() < 0.5 && livrePx(x - 3, y - 3, 6, 6, t)) {
        const pl = t === cd ? pal.d : pal.s;
        if (r() < 0.8) { R(g, pl[0], x - 1, y + 1, 3, 1); R(g, pl[4], x - 1, y, 2, 1); R(g, pl[1], x + 1, y); }
        else if (t === cs) { R(g, '#f6c8c0', x, y, 2, 2); R(g, '#d88a8a', x, y + 2, 2, 1); }
      } else if (t === cw && tema === 'lago' && r() < 0.05 && livrePx(x - 7, y - 14, 14, 20, cw)) { // nenúfar
        VA.desenho.elipse(g, x, y + 1, 5, 3, '#1c4f86'); VA.desenho.elipse(g, x, y, 5, 3, '#2c7a48'); VA.desenho.elipse(g, x, y - 1, 4, 2, '#4a9c52'); R(g, '#3484c2', x + 2, y - 1, 4, 1);
        if (r() < 0.45) { R(g, '#f4a8c4', x - 2, y - 3, 4, 2); R(g, '#fbdbe6', x - 1, y - 4, 2, 2); }
      }
    }
    if (piers) { // postes baixos com corda na beirada dos píeres, e um pneu de corda aqui e ali
      const agT = (x, y) => 'wr'.includes(em(x, y)), poste = (x, y) => { R(g, 'rgba(16,14,44,.3)', x - 3, y + 1, 8, 2); R(g, pal.mb, x - 3, y - 9, 7, 11); R(g, pal.m[2], x - 2, y - 8, 5, 9); R(g, pal.m[4], x - 2, y - 8, 5, 2); R(g, pal.m[1], x + 2, y - 6, 1, 7); R(g, '#c8ac78', x - 3, y - 4, 7, 2); R(g, '#8a7048', x - 3, y - 2, 7, 1); };
      const corda = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const f = i / n, s = Math.round(Math.sin(f * Math.PI) * (x0 === x1 ? 0 : 4)), l = x0 === x1 ? Math.round(Math.sin(f * Math.PI) * 2) : 0; R(g, '#5c4630', Math.round(x0 + (x1 - x0) * f) + l, Math.round(y0 + (y1 - y0) * f) + s + 1, 1, 1); R(g, i % 4 < 2 ? '#e0c890' : '#b89868', Math.round(x0 + (x1 - x0) * f) + l, Math.round(y0 + (y1 - y0) * f) + s, 1, 1); } };
      const fila = []; for (let x = 0; x < W; x++) [-1, 1].forEach((d) => { let y0 = -1; for (let y = 0; y <= H; y++) { const e = y < H && m[y][x] === 'm' && agT(x + d, y); if (e && y0 < 0) y0 = y; if (!e && y0 >= 0) { fila.push([x * 16 + (d < 0 ? 4 : 12), y0 * 16 + 12, y * 16 - 3]); y0 = -1; } } });
      fila.forEach(([x, a, b]) => { if (b - a < 20) return; const n = Math.max(1, Math.round((b - a) / 44)); let ant = null; for (let i = 0; i <= n; i++) { const y = Math.round(a + ((b - a) * i) / n); if (ant !== null) corda(x, ant - 5, x, y - 5); ant = y; } for (let i = 0; i <= n; i++) poste(x, Math.round(a + ((b - a) * i) / n)); });
    }
    if (extra) { g.save(); g.translate(MP, MP); extra(g, VA.desenho, r, T); g.restore(); }
    if (temAgua) { // cópia do chão com a água vazada: os brilhos passam por baixo dela
      const t = document.createElement('canvas'); t.width = LW; t.height = LH; const tg = t.getContext('2d', { willReadFrequently: true }); tg.drawImage(c, 0, 0);
      const fim = tg.getImageData(0, 0, LW, LH), q = new Uint32Array(fim.data.buffer); for (let i = 0; i < q.length; i++) if (viva[i] && q[i] === px[i]) q[i] = 0;
      tg.putImageData(fim, 0, 0); c.terra = t; c.cores = pal.w;
    }
    guardadas[id] = c;
    return c;
  };
})();
