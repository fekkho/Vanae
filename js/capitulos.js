// VANAE — telas de capítulo: cada capítulo tem a sua própria pintura, e cada parte do jogo a sua moldura
// (prólogo: ouro velho com brasões; Ato I: prata e lilás, com luas e estrelas).
// Para criar uma tela nova: 1) uma pintura em CENAS; 2) uma linha em TELAS, com o começo do texto do cartão.
(function () {
  const VA = window.VA, C = (VA.capitulos = {}), { tela, R, circulo, elipse, linha, tom } = VA.desenho;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  // ---------- ferramentas ----------
  // céu (ou água) em faixas, com pontilhado na emenda das cores
  function faixas(g, y0, y1, W, cores) {
    const h = y1 - y0, im = g.createImageData(W, h), d = im.data, c = cores.map(rgb);
    for (let y = 0; y < h; y++) {
      const t = (y / Math.max(1, h - 1)) * (c.length - 1), k = Math.min(c.length - 2, t | 0), r = t - k;
      for (let x = 0; x < W; x++) { const q = c[(r - 0.5) * 1.7 + 0.5 > BAYER[(y & 3) << 2 | (x & 3)] ? k + 1 : k], i = (y * W + x) * 4; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; }
    }
    g.putImageData(im, 0, y0);
  }
  const estrelas = (W, h, n, s) => { const r = VA.rng(s); return Array.from({ length: n }, () => [(r() * W) | 0, (r() * h) | 0, r() * 6.28, 0.6 + r() * 1.8, r() < 0.16]); };
  const brilhar = (g, l, t) => l.forEach(([x, y, f, v, b]) => { const k = Math.sin(t * v + f); if (k < -0.7) return; R(g, k > 0.3 ? '#fff8dc' : '#8f98cc', x, y); if (b && k > 0.55) { R(g, '#b8c0ec', x - 1, y, 3, 1); R(g, '#b8c0ec', x, y - 1, 1, 3); R(g, '#ffffff', x, y); } });
  function lua(g, x, y, r, p) {
    p = p || ['#d9b978', '#f3dc9c', '#fdf1c4', '#e2c587'];
    (r > 24 ? [[1.5, 0.05], [1.22, 0.08]] : [[2.3, 0.05], [1.8, 0.06], [1.4, 0.09]]).forEach(([k, a]) => { g.globalAlpha = a; circulo(g, x, y, Math.round(r * k), p[2]); }); g.globalAlpha = 1;
    circulo(g, x, y, r, p[0]); circulo(g, x - (r > 12 ? 2 : 1), y - (r > 12 ? 2 : 1), r - (r > 12 ? 2 : 1), p[1]); circulo(g, x - Math.round(r * 0.2), y - Math.round(r * 0.2), Math.round(r * 0.66), p[2]);
    [[-0.45, 0.15, 0.16], [0.3, -0.42, 0.13], [0.28, 0.42, 0.2], [-0.1, -0.66, 0.09], [0.58, 0.05, 0.1]].forEach(([a, b, c]) => circulo(g, Math.round(x + a * r), Math.round(y + b * r), Math.max(1, Math.round(c * r)), p[3]));
  }
  const luz = (g, x, y, r, cor, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r), c = rgb(cor); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
  // peça do jogo pintada com a cor da hora; o que é luz (janela, lampião) continua aceso
  const guardadas = {};
  function peca(img, cor, a, chave, tudo) {
    if (!cor) return img;
    const k = chave && `${chave}|${cor}|${a}|${tudo || ''}`; if (k && guardadas[k]) return guardadas[k];
    const { c, g } = tela(img.width, img.height); g.drawImage(img, 0, 0);
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data, q = rgb(cor);
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3] || (!tudo && d[i] > 235 && d[i + 1] > 188 && d[i + 2] < 165)) continue; for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - a) + q[j] * a; }
    g.putImageData(im, 0, 0); if (k) guardadas[k] = c; return c;
  }
  // x = meio, y = linha do chão
  function por(g, nome, x, y, cor, a, vira, tudo) {
    const s = VA.arte.objetos[nome]; if (!s) return; const c = peca(s, cor, a, nome, tudo);
    g.save(); g.translate(Math.round(x), Math.round(y)); if (vira) g.scale(-1, 1); g.drawImage(c, -(c.width >> 1), -c.height); g.restore();
  }
  function gente(g, id, dir, col, x, y, cor, a) {
    const s = VA.arte.chars[id]; if (!s) return; const m = VA.dims(id), { c, g: q } = tela(m.fw, m.fh);
    q.drawImage(s, col * m.fw, dir * m.fh, m.fw, m.fh, 0, 0, m.fw, m.fh); g.drawImage(peca(c, cor, a), Math.round(x - m.fw / 2), Math.round(y - m.pes));
  }
  // colina com casas: o morro fica plano embaixo de cada casa e a grama cobre o pe dela, para nada flutuar. casas: [desenho, x, cor da sombra, quanto escurece]
  function morroCasas(g, W, H, base, amp, f, cor, borda, s, casas) {
    const v = (x) => base - (Math.sin(x * f + s) * 0.6 + Math.sin(x * f * 2.3 + s * 2) * 0.3) * amp, meia = (n) => ((VA.arte.objetos[n] || { width: 40 }).width >> 1) - 4;
    const alto = (x) => { let y = v(x); casas.forEach(([n, bx]) => { const d = Math.abs(x - bx) - meia(n), k = d <= 0 ? 1 : d > 40 ? 0 : 1 - d / 40; y += (v(bx) - y) * k * k * (3 - 2 * k); }); return Math.round(y); };
    const pinta = (m) => { for (let x = 0; x < W; x++) { const y = alto(x) + m; R(g, cor, x, y, 1, H - y); R(g, borda, x, y); } };
    pinta(0); casas.forEach(([n, x, c, a]) => por(g, n, x, alto(x) + 5, c, a)); pinta(3);
  }
  function colinas(g, W, H, base, amp, f, cor, borda, s) { for (let x = 0; x < W; x++) { const v = Math.sin(x * f + s) * 0.6 + Math.sin(x * f * 2.3 + s * 2) * 0.3, y = Math.round(base - v * amp); R(g, cor, x, y, 1, H - y); R(g, borda, x, y); } }
  const PINHO = {
    longe: { borda: '#1a2450', sombra: '#1e2a5a', corpo: '#243264', luz: '#2c3c70', lua: '#38497e', tr: ['#141a3a', '#1a2146', '#222a52'] },
    perto: { borda: '#081018', sombra: '#0c1a24', corpo: '#10242e', luz: '#16303a', lua: '#244a50', tr: ['#0c0a10', '#141018', '#1c1620'] },
    roxo: { borda: '#120a24', sombra: '#1a1032', corpo: '#221640', luz: '#2e1e52', lua: '#443070', tr: ['#0c0818', '#140c22', '#1c122e'] },
    dia: { borda: '#1f5a48', sombra: '#2a7452', corpo: '#3c9358', luz: '#5cb35e', lua: '#94d676', tr: ['#4a2a1e', '#6b4028', '#8c5a34'] },
  };
  const pinho = (g, x, y, alt, p, s) => { const m = VA.menu && VA.menu.pintar; if (m) m.pinheiroPixel(g, Math.round(x), Math.round(y), Math.round(alt), PINHO[p], VA.rng(s + 5)); };
  // névoa em camadas que andam devagar e dão a volta na tela
  function nevoa(W, h, cor, a, n, s) {
    const { c, g } = tela(W, h), r = VA.rng(s); g.fillStyle = cor; g.globalAlpha = a;
    for (let i = 0; i < n; i++) { const x = r() * W, y = h * (0.3 + r() * 0.5), rx = 18 + r() * 42, ry = 2 + r() * h * 0.16; for (const o of [-W, 0, W]) for (let k = -ry; k <= ry; k++) { const w = Math.round(rx * Math.sqrt(1 - (k / (ry + 0.5)) ** 2)); g.fillRect(Math.round(x + o - w), Math.round(y + k), w * 2, 1); } }
    return (q, y, t, v) => { const o = Math.round((((t * v) % W) + W) % W); q.drawImage(c, o, Math.round(y)); q.drawImage(c, o - W, Math.round(y)); };
  }
  // pontinhos que caem ou sobem: neve, chuva, folhas, brasas, bolhas
  function graos(W, H, n, s, fn) { const r = VA.rng(s), l = Array.from({ length: n }, () => [r() * W, r() * H, r(), r() * 6.28]); return (g, t) => l.forEach(([x, y, k, f]) => fn(g, x, y, k, f, t)); }
  const volta = (v, m) => ((v % m) + m) % m;
  const neve = (W, H, n) => graos(W, H, n, 31, (g, x, y, k, f, t) => R(g, k > 0.6 ? '#ffffff' : '#b8cbe8', volta(x + Math.sin(t + f) * 5 - t * 6, W) | 0, volta(y + t * (9 + k * 16), H) | 0, k > 0.8 ? 2 : 1, k > 0.8 ? 2 : 1));
  const brasas = (W, H, n, cor) => graos(W, H, n, 17, (g, x, y, k, f, t) => { const yy = volta(y - t * (7 + k * 12), H); g.globalAlpha = Math.min(1, yy / (H * 0.5)); R(g, cor[(k * cor.length) | 0], volta(x + Math.sin(t * 1.3 + f) * 6, W) | 0, yy | 0); g.globalAlpha = 1; });
  const folhas = (W, H, n, cor) => graos(W, H, n, 23, (g, x, y, k, f, t) => R(g, cor[(k * cor.length) | 0], volta(x + t * (10 + k * 14) + Math.sin(t * 2 + f) * 5, W) | 0, volta(y + t * (6 + k * 7), H) | 0, Math.sin(t * 4 + f) > 0 ? 2 : 1, 1));
  // água com o reflexo do que está em cima da linha y0
  function reflexo(g, base, W, H, y0, t, cor, a) {
    for (let y = y0; y < H; y++) { const k = y - y0, o = Math.round(Math.sin(k * 0.55 + t * 2.1) * (0.6 + k * 0.05)); g.drawImage(base, 0, Math.max(0, y0 - 1 - Math.round(k * 1.25)), W, 1, o, y, W, 1); }
    g.fillStyle = cor; g.globalAlpha = a; g.fillRect(0, y0, W, H - y0); g.globalAlpha = 1;
  }
  const cintilar = (g, W, H, y0, t, cor, s) => { const r = VA.rng(s); for (let i = 0; i < 46; i++) { const x = r() * W, y = y0 + 2 + r() * r() * (H - y0), f = r() * 6.28, l = 2 + r() * 8 * (0.4 + (y - y0) / (H - y0)); if (Math.sin(t * 1.4 + f) > 0.2) R(g, cor, (x + Math.sin(t * 0.7 + f) * 3) | 0, y | 0, l | 0, 1); } };
  const onda = (g, W, H, y0, amp, f, v, cor, crista, t) => { for (let x = 0; x < W; x++) { const y = Math.round(y0 + Math.sin(x * f + t * v) * amp + Math.sin(x * f * 2.7 - t * v * 1.4) * amp * 0.35); R(g, cor, x, y, 1, H - y); R(g, crista, x, y, 1, 1); } };
  // fogo vivo: x = meio, y = base
  const FOGO = [[2, 5, 9, 12, 16, 13, 10, 6, 3], [3, 4, 8, 14, 14, 15, 9, 7, 2], [2, 6, 11, 13, 17, 12, 8, 5, 3], [3, 7, 9, 11, 15, 14, 11, 5, 2]];
  const chama = (g, x, y, t, e) => [['#d8442c', 1, 0], ['#f08a2c', 0.85, 1], ['#ffc850', 0.7, 2], ['#fff0b0', 0.5, 3]].forEach(([c, k, f]) => FOGO[Math.floor(t * 8) % 4].forEach((h, i) => { const a = Math.round(h * k * e) - f; if (a > 0 && i >= f && i < 9 - f) R(g, c, x - 9 + i * 2, y - a, 2, a); }));
  const NOITE = ['#070a22', '#0c1232', '#141c48', '#202a60', '#344078', '#565a96'];
  const HEROIS = ['anao', 'barbaro', 'paladina', 'pirata', 'templario'];
  const rua = (g, W, y, casas, cor, a, tudo) => casas.forEach(([n, dx, dy, v]) => por(g, n, W / 2 + dx, y + (dy || 0), cor, a, v, tudo));
  // guarda o céu limpo; depois da pintura pronta, só ficam as estrelas que nada cobriu
  function ceuLivre(g, W, H) { const a = g.getImageData(0, 0, W, H).data; return (l) => { const b = g.getImageData(0, 0, W, H).data; return l.filter(([x, y]) => { const i = (y * W + x) * 4; return a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]; }); }; }

  // ---------- as pinturas ----------
  // cada uma pinta o fundo (g) e devolve o que se mexe por cima
  const CENAS = {
    // ===== histórias de personagem (fim = a versão da despedida) =====
    // Thomas: o mosteiro no alto do morro, com o sino balançando
    hpThomas(g, W, H, fim) {
      const y = Math.round(H * 0.6), cx = W >> 1; let e = estrelas(W, H * 0.35, 50, 14); faixas(g, 0, H, W, fim ? ['#4a78b8', '#8ab4d8', '#e8d8b8', '#fbdc9c', '#c89058', '#7a4a34'] : ['#1c1a44', '#4a2e66', '#94486a', '#dc7a50', '#f8b860', '#5a3040']); const livre = ceuLivre(g, W, H);
      circulo(g, cx - 110, y - 26, 20, fim ? '#fff4c8' : '#ffd890'); colinas(g, W, H, y - 2, 13, 0.02, fim ? '#8a7a94' : '#5a3462', fim ? '#d8b8a8' : '#b86068', 3); const c1 = fim ? '#6a4a3a' : '#341e38', c2 = fim ? '#d89858' : '#d8784c';
      const alto = (d) => Math.round(y + 2 - 24 * (Math.abs(d) < 150 ? 1 : Math.exp(-(((Math.abs(d) - 150) / 46) ** 2))) + Math.sin(d / 11)); for (let x = 0; x < W; x++) { const t = alto(x - cx); R(g, c1, x, t, 1, H - t); R(g, c2, x, t); }
      // cada coisa fica apoiada no chão daquele ponto do morro
      const cor = '#2a1630', a = fim ? 0.05 : 0.42, poe = (n, d, k) => por(g, n, cx + d, alto(d) + (k || 5), cor, a); poe('hp_igreja' + (fim ? 3 : VA.estado && VA.estado.hist && VA.estado.hist.p >= 5 ? 2 : 0), 8); poe('hp_capelinha' + (fim ? 1 : ''), -118, 7); poe('hp_claustro' + (fim ? 1 : 0), 138, 6); [-196, -168, 206, 178, -224, 236].forEach((d, i) => poe('hp_outono' + (i % 3), d, 9 + (i % 2) * 4)); for (let x = 0; x < W; x++) { const t = alto(x - cx) + 4; R(g, c1, x, t, 1, H - t); }
      gente(g, 'templario', 0, 0, cx - 34, alto(-34) + 16, cor, a * 0.6); if (fim) ['ines', 'tico', 'duda'].forEach((c, i) => gente(g, c, 0, 0, cx + 34 + i * 16, alto(34) + 15));
      e = livre(e); const f = folhas(W, H, 34, ['#f0a040', '#d85a34', '#f8d070']), n = nevoa(W, 50, '#d8a090', 0.06, 26, 6); return (q, t) => { if (!fim) brilhar(q, e, t); luz(q, cx - 110, y - 26, 62, '#ffb060', 0.35); if (!fim) luz(q, cx - 96, y - 24, 26 + Math.sin(t * 6), '#ffb050', 0.3); n(q, y - 6, t, 6); f(q, t); };
    },
    // Celeste: o campo de girassóis e a capela do sol
    hpCeleste(g, W, H, fim) {
      const y = Math.round(H * 0.55), cx = W >> 1; faixas(g, 0, H, W, fim ? ['#3a7ac0', '#6aa8dc', '#a8d4ec', '#f0ecc8', '#8cc060', '#4a8a4a'] : ['#2a2c66', '#6a4a8a', '#c06a80', '#f49a60', '#fcd880', '#6a7a4a']);
      circulo(g, cx, y - 34, 40, fim ? '#fff0a8' : '#ffd070'); circulo(g, cx, y - 34, 35, fim ? '#fffbe0' : '#ffeeb0'); colinas(g, W, H, y, 8, 0.03, fim ? '#6cae62' : '#7a5a5a', fim ? '#a8dc80' : '#e89868', 2); const cor = '#4a2450', a = fim ? 0 : 0.36;
      por(g, 'hp_capelasol', cx, y + 12, cor, a); por(g, 'hp_casasul0', cx - 104, y + 14, cor, a); por(g, 'hp_casasul1', cx + 108, y + 14, cor, a); [-168, 170].forEach((d, i) => por(g, 'hp_sulina' + i, cx + d, y + 16, cor, a)); R(g, fim ? '#4c9a4e' : '#4a4048', 0, y + 12, W, H); por(g, 'hp_capelasol', cx, y + 13, cor, a); gente(g, 'paladina', 0, 0, cx - 10, y + 34, cor, a * 0.6); if (fim) gente(g, 'otto', 0, 0, cx + 14, y + 34);
      const r = VA.rng(5); for (let l = 0; l < 4; l++) for (let x = -10 + l * 7; x < W + 10; x += 21) if (Math.abs(x - cx) > 34 - l * 5) por(g, 'hp_girassol', x + r() * 5, y + 34 + l * 13, cor, a * (1 - l * 0.15));
      const p = brasas(W, H, 26, ['#ffe890', '#fff8d0', '#ffc860']); return (q, t) => { for (let i = 0; i < 10; i++) { const an = i * 0.628 + t * 0.08; q.globalAlpha = 0.12; for (let k = 46; k < 130; k += 2) R(q, '#fff0b0', cx + Math.cos(an) * k, y - 34 + Math.sin(an) * k * 0.8, 2, 2); q.globalAlpha = 1; } luz(q, cx, y - 34, 90 + Math.sin(t * 2) * 5, '#ffd070', 0.4); p(q, t); };
    },
    // Ragnar: a aldeia na neve, debaixo da aurora
    hpRagnar(g, W, H, fim) {
      const y = Math.round(H * 0.62), cx = W >> 1; let e = estrelas(W, H * 0.5, 90, 7); faixas(g, 0, y + 4, W, NOITE); const livre = ceuLivre(g, W, H); colinas(g, W, H, H * 0.44, 26, 0.022, '#1c2856', '#6a84c0', 4); colinas(g, W, H, H * 0.53, 10, 0.04, '#24346a', '#8aa4dc', 1);
      const r = VA.rng(4); for (let x = 0; x < W; x += 14) pinho(g, x + r() * 7, y + 2, 26 + r() * 22, 'longe', x); R(g, '#8ea6d4', 0, y, W, H - y); for (let i = 0; i < 120; i++) R(g, i % 3 ? '#a4badf' : '#7c94c6', (r() * W) | 0, y + 1 + ((r() * (H - y)) | 0), 4 + r() * 8, 1); const cor = '#141c48', a = 0.45;
      [[-140, 0], [-66, 1], [74, 2], [146, 3]].forEach(([d, k]) => por(g, 'hp_casanorte' + (k % 3), cx + d, y + 4 + (k % 2) * 3, cor, a)); por(g, 'hp_marco', cx + 40, y + 20, cor, 0.25); por(g, 'hp_fogo' + (fim ? 1 : 0), cx, y + 26, cor, fim ? 0 : 0.35); gente(g, 'barbaro', 0, 0, cx - 32, y + 30, cor, 0.2); gente(g, 'sigrid', 0, 0, cx + 28, y + 32, cor, 0.2); if (fim) por(g, 'hp_ursobom', cx - 104, y + 34, cor, 0.25);
      e = livre(e); const nv = neve(W, H, 70); return (q, t) => { brilhar(q, e, t); for (let k = 0; k < 3; k++) for (let x = 0; x < W; x += 2) { const yy = H * (0.1 + k * 0.05) + Math.sin(x * 0.018 + t * 0.4 + k * 2) * 12 + Math.sin(x * 0.05 - t * 0.3) * 4, a2 = 0.1 + 0.07 * Math.sin(x * 0.03 + t + k); q.globalAlpha = Math.max(0.02, a2); R(q, ['#58e0a8', '#60b8f0', '#b078f0'][k], x, yy | 0, 2, 24 + Math.sin(x * 0.07 + k) * 8); } q.globalAlpha = 1; luz(q, cx + 40, y + 2, 26 + Math.sin(t * 2) * 3, '#ffd060', 0.35); if (fim) { luz(q, cx, y + 8, 80 + Math.sin(t * 7) * 3, '#ff9a3c', 0.5); chama(q, cx, y + 16, t, 1.4); } nv(q, t); };
    },
    // Jack: a Caveira Rubra e a lanterna da ilhota
    hpJack(g, W, H, fim) {
      const y = Math.round(H * 0.64), cx = W >> 1; let e = estrelas(W, H * 0.5, 90, 33); faixas(g, 0, y, W, fim ? ['#28407c', '#6a6aa4', '#c08098', '#f4a878', '#fcd890'] : ['#050a1e', '#0a1634', '#12264c', '#1e3e62', '#3a6478']); const livre = ceuLivre(g, W, H); if (!fim) lua(g, cx + 92, Math.round(H * 0.2), 18);
      elipse(g, cx - 168, y + 2, 46, 9, fim ? '#5c4a60' : '#0c1a2c'); por(g, 'hp_palma0', cx - 188, y - 2, '#0a1626', fim ? 0.4 : 0.7); por(g, 'hp_lanterninha' + (fim ? 1 : 0), cx - 158, y - 3, '#0a1626', fim ? 0.3 : 0.6); por(g, 'hp_navio_dir', cx + 6, y + 14, '#0a1430', fim ? 0.12 : 0.38); const base = tela(W, H); base.g.drawImage(g.canvas, 0, 0);
      e = livre(e); const n = nevoa(W, 54, '#7ab0b8', 0.07, 30, 9); return (q, t) => { if (!fim) brilhar(q, e, t); reflexo(q, base.c, W, H, y + 6, t, fim ? '#5a5a88' : '#081a30', 0.45); cintilar(q, W, H, y + 8, t, fim ? '#fce0a8' : '#6ab0c8', 6); luz(q, cx - 158, y - 74, 34 + Math.sin(t * 3) * 3, fim ? '#ffd880' : '#60c0ff', fim ? 0.5 : 0.25); luz(q, cx + 6, y - 40, 60, '#ff5040', 0.12 + 0.05 * Math.sin(t * 2.4)); if (!fim) { n(q, y - 24, t, 7); n(q, y + 4, t, -5); } };
    },
    // Tokinho: a porta da mina que canta
    hpTokinho(g, W, H, fim) {
      const y = Math.round(H * 0.66), cx = W >> 1, r = VA.rng(19); faixas(g, 0, H, W, ['#0c0a1c', '#181432', '#241e48', '#2e2850', '#1c1830']); for (let i = 0; i < 260; i++) { const x = r() * W, yy = r() * y, w = 6 + r() * 18; R(g, i % 3 ? '#221c40' : '#352c5c', x | 0, yy | 0, w | 0, 1 + ((r() * 3) | 0)); }
      R(g, '#3a3048', 0, y, W, H - y); for (let i = 0; i < 90; i++) R(g, '#4a3e58', (r() * W) | 0, y + 2 + ((r() * (H - y)) | 0), 5, 1); por(g, 'hp_mina' + (fim ? 1 : 0), cx, y + 8); [[-96, 2], [92, 1], [-146, 0], [148, 2], [-196, 1], [200, 0]].forEach(([d, k], i) => por(g, 'hp_cristal' + k, cx + d, y + 6 + (i % 2) * 8, '#1a1438', i > 3 ? 0.3 : 0)); [-66, 66].forEach((d) => por(g, 'hp_lampiao1', cx + d, y + 16)); por(g, 'hp_cadeira', cx - 44, y + 22); gente(g, 'anao', 0, 0, cx + (fim ? -44 : 0), y + (fim ? 19 : 30)); if (fim) ['tika', 'brum'].forEach((c, i) => gente(g, c, 0, 0, cx + 18 + i * 22, y + 28));
      const p = brasas(W, H, 24, ['#8ff4f0', '#c8a8ff', '#ffe890']); return (q, t) => { [[-96, '#60e8f0'], [92, '#b080ff'], [-146, '#60e8f0'], [148, '#ffb0e0']].forEach(([d, c], i) => luz(q, cx + d, y - 14, 38 + Math.sin(t * 2 + i) * 6, c, 0.34)); [-66, 66].forEach((d) => luz(q, cx + d, y - 16, 30 + Math.sin(t * 6 + d) * 2, '#ffb050', 0.4)); for (let i = 0; i < 6; i++) { const k = ((t * 0.22 + i / 6) % 1), x = cx + Math.sin(k * 7 + i * 2) * (20 + k * 70), yy = y - 40 - k * H * 0.44; q.globalAlpha = Math.sin(k * 3.14); R(q, '#ffe8a0', x | 0, yy | 0, 3, 2); R(q, '#ffe8a0', (x + 2) | 0, (yy - 6) | 0, 1, 7); R(q, '#ffe8a0', (x + 3) | 0, (yy - 6) | 0, 2, 1); } q.globalAlpha = 1; p(q, t); };
    },
    // Prólogo, Capítulo 1: a névoa chegando em Tryburg
    nevoa(g, W, H, fim) {
      const y = Math.round(H * 0.63); let e = estrelas(W, H * 0.45, fim ? 20 : 90, 4);
      faixas(g, 0, y, W, fim ? ['#1c2452', '#3a3f7a', '#74608e', '#c08088', '#f0b080', '#fbdc9c'] : NOITE); const livre = ceuLivre(g, W, H); if (!fim) lua(g, Math.round(W / 2 + 126), Math.round(H * 0.15), 17);
      colinas(g, W, H, H * 0.5, 12, 0.02, fim ? '#5c5484' : '#1a2350', fim ? '#e0a088' : '#2f3c74', 1);
      const cor = fim ? '#7a4a6a' : '#141a44', a = fim ? 0.3 : 0.62;
      rua(g, W, y - 5, [['v_casa2', -318], ['v_casa3', -222], ['v_casa1', -126], ['v_casa4', 126], ['v_casa5', 222], ['v_casa3', 318]], cor, a + 0.14); por(g, 'v_guilda', W / 2, y + 2, cor, a - 0.12);
      R(g, fim ? '#4a4660' : '#10163a', 0, y, W, H - y); for (let i = 0; i < 90; i++) R(g, fim ? '#5c5672' : '#182048', (i * 53) % W, y + 2 + ((i * 17) % (H - y - 2)), 5 + (i % 4), 1);
      ['poste', 'poste'].forEach((n, i) => por(g, n, W / 2 + (i ? 82 : -82), y + 8, cor, a - 0.2));
      e = livre(e); const n1 = nevoa(W, 60, fim ? '#f0c8c0' : '#8a90d0', 0.07, 34, 3), n2 = nevoa(W, 74, fim ? '#f8dcc8' : '#a8a4e0', 0.09, 40, 8);
      return (q, t) => { if (!fim) brilhar(q, e, t); luz(q, W / 2 - 82, y - 30, 26 + Math.sin(t * 5), '#ffb050', 0.4); luz(q, W / 2 + 82, y - 30, 26 + Math.sin(t * 5 + 2), '#ffb050', 0.4); if (!fim) luz(q, W / 2, y - 24, 50, '#ff9a3c', 0.22); n1(q, y - 46, t, 5); if (!fim) n1(q, y - 26, t, -4); n2(q, y - 24, t, -9); };
    },
    // Prólogo, Capítulo 2: os lobos de Riverwood
    lobos(g, W, H, fim) {
      let e = estrelas(W, H * 0.4, 50, 9); const y = Math.round(H * 0.6), lx = Math.round(W * 0.5), ly = Math.round(H * 0.31);
      faixas(g, 0, H, W, fim ? ['#22305e', '#4c5a8c', '#8a86a4', '#dcae90', '#f8d8a0', '#7a9a7a'] : ['#0a0a26', '#121238', '#201c50', '#352a6a', '#5a3c84', '#2a1c4a']); const livre = ceuLivre(g, W, H);
      lua(g, lx, ly, Math.round(H * 0.19), fim ? ['#f4c890', '#fde0a8', '#fff4d0', '#f0cc98'] : ['#a890d8', '#c8b4ee', '#e8dcff', '#b49cdc']);
      const p = fim ? 'longe' : 'roxo', r = VA.rng(6); for (let x = -6; x < W; x += 13) { const m = Math.abs(x - lx) / (W / 2); pinho(g, x + r() * 6, y + 12, 20 + m * 34 + r() * 12, p, x); }
      for (let x = 0; x < W; x++) { const k = Math.abs(x - lx), t = Math.round(y + 8 - Math.max(0, 20 - (k * k) / 90) + Math.sin(x / 9)); R(g, '#0d0a1e', x, t, 1, H - t); R(g, fim ? '#c89888' : '#5a4a90', x, t); }
      [10, 34, W - 34, W - 10].forEach((x, i) => pinho(g, x, H * 0.86 + (i % 2) * 6, 78 + (i % 3) * 12, 'perto', i + 40));
      e = livre(e); const olhos = [[0.17, 0.6], [0.25, 0.66], [0.76, 0.63], [0.84, 0.59], [0.67, 0.67]], n = nevoa(W, 60, '#8a5ad0', 0.08, 34, 5), topo = Math.round(y - 11);
      return (q, t) => {
        if (!fim) brilhar(q, e, t);
        const k = fim ? 0 : Math.min(3, Math.floor((t * 2.6) % 9)), s = VA.arte.objetos[fim ? 'lobo|d|parado|0' : `lobo_alfa|d|uivar|${k}`]; if (s) q.drawImage(peca(s, '#0d0a1e', 0.88, 'lobo' + k + fim), lx - (s.width >> 1), topo - s.height + 2);
        if (!fim) { olhos.forEach(([a, b], i) => { if (Math.sin(t * 1.1 + i * 1.9) > -0.6) { const x = Math.round(W * a), yy = Math.round(H * b); luz(q, x + 2, yy, 9, '#b060ff', 0.5); R(q, '#e8b8ff', x, yy, 2, 1); R(q, '#e8b8ff', x + 4, yy, 2, 1); } }); n(q, y - 10, t, 7); }
      };
    },
    // a Estrada da Floresta, de dia
    estrada(g, W, H, cedo) {
      const y = Math.round(H * 0.48), sx = Math.round(W * 0.5), sy = y - 8;
      faixas(g, 0, y + 14, W, cedo ? ['#34407c', '#6a5c94', '#b0708e', '#ec9874', '#fcc87c', '#fff0b8'] : ['#4a86c8', '#6aa4d8', '#90c0e4', '#b8d8ea', '#e0ecdc', '#f8f0cc']);
      if (cedo) { luz(g, sx, sy, 90, '#ffb060', 0.5); circulo(g, sx, sy, 17, '#ffd888'); circulo(g, sx, sy, 14, '#fff2c0'); }
      colinas(g, W, H, y - 4, 15, 0.024, cedo ? '#8a6088' : '#7fae9c', cedo ? '#f0a888' : '#b4d6b4', 2); colinas(g, W, H, y + 5, 8, 0.04, cedo ? '#5e4a70' : '#4e9268', cedo ? '#d08878' : '#8cc87c', 5);
      const r = VA.rng(12); for (let x = 0; x < W; x += 15) if (Math.abs(x - sx) > 40) pinho(g, x + r() * 8, y + 13, 26 + r() * 20, cedo ? 'roxo' : 'dia', x);
      R(g, cedo ? '#3c4a4e' : '#4c9a4e', 0, y + 12, W, H); for (let i = 0; i < 200; i++) R(g, cedo ? '#50605a' : '#6cba52', (r() * W) | 0, y + 13 + ((r() * (H - y - 13)) | 0), 1, 2);
      for (let k = 0; k < H - y - 12; k++) { const w = 7 + k * 0.85, x = sx + Math.sin(k / 14) * 16; R(g, cedo ? '#a07866' : '#d8b478', Math.round(x - w), y + 12 + k, Math.round(w * 2), 1); R(g, cedo ? '#7a5a58' : '#b48c58', Math.round(x - w), y + 12 + k, 2, 1); R(g, cedo ? '#7a5a58' : '#b48c58', Math.round(x + w - 2), y + 12 + k, 2, 1); }
      const cor = '#4a305a', a = cedo ? 0.42 : 0; por(g, 'carroca', W / 2 + 62, y + 36, cedo && cor, a); por(g, 'placa_riverwood', W / 2 - 66, y + 34, cedo && cor, a);
      [16, W - 16].forEach((x, i) => por(g, 'v_pinho0', x, y + 40, cedo && cor, a, i));
      const f = folhas(W, H, 26, cedo ? ['#f8c080', '#e08870', '#ffe0a0'] : ['#f0c454', '#d87a4a', '#a4dc68']);
      return (q, t) => { for (let i = 0; i < 5; i++) { const x = volta(W * 0.2 + i * 13 + t * 9, W + 40) - 20, yy = H * 0.2 + (i % 3) * 5 + Math.sin(t + i) * 2, b = Math.sin(t * 7 + i) > 0 ? 1 : -1; [[-3, -b], [-2, 0], [-1, 0], [0, 1], [1, 0], [2, 0], [3, -b]].forEach(([dx, dy]) => R(q, '#3a3050', (x + dx) | 0, (yy + dy) | 0)); } f(q, t); };
    },
    // o acampamento na clareira
    acampamento(g, W, H) {
      let e = estrelas(W, H * 0.4, 80, 21); const y = Math.round(H * 0.47), cx = W >> 1; faixas(g, 0, y, W, NOITE); const livre = ceuLivre(g, W, H); lua(g, cx - 52, Math.round(H * 0.17), 11);
      const r = VA.rng(8); for (let x = 0; x < W; x += 12) pinho(g, x + r() * 6, y + 3, 34 + r() * 26, 'longe', x); for (let x = -4; x < W + 8; x += 24) if (Math.abs(x - cx) > 70) pinho(g, x, y + 12, 62 + r() * 24, 'perto', x + 3);
      R(g, '#141f34', 0, y, W, H); for (let i = 0; i < 220; i++) R(g, '#1e3040', (r() * W) | 0, y + ((r() * (H - y)) | 0), 1, 2);
      por(g, 'barraca_verde', cx - 86, y + 12, '#1a2048', 0.42); por(g, 'barraca_creme', cx + 86, y + 12, '#1a2048', 0.42);
      e = livre(e); const fy = y + 23, b = brasas(60, 78, 18, ['#ffc850', '#f08a2c', '#fff0b0']);
      return (q, t) => {
        brilhar(q, e, t); const p = Math.sin(t * 9) * 3 + Math.sin(t * 5.3) * 3; luz(q, cx, fy - 8, 92 + p, '#ff8a30', 0.42); luz(q, cx, fy - 8, 40 + p, '#ffc060', 0.45);
        [['paladina', -20, 0, 0], ['templario', 20, 0, 0]].forEach(([i, dx]) => gente(q, i, 0, 0, cx + dx, fy - 9, '#e07030', 0.14)); por(q, 'fogueira', cx, fy + 4);
        gente(q, 'barbaro', 2, 0, cx - 42, fy + 4, '#5a3040', 0.16); gente(q, 'pirata', 1, 0, cx + 42, fy + 4, '#5a3040', 0.16); gente(q, 'anao', 0, 0, cx, fy - 15, '#e07030', 0.14); por(q, 'fogueira', cx, fy + 4); chama(q, cx, fy - 4, t, 1.25);
        const tr = VA.arte.objetos[`troy|e|parado|${Math.floor(t) % 2}`]; if (tr) q.drawImage(tr, cx + 16, fy - 6); q.save(); q.translate(cx - 30, fy - 88); b(q, t); q.restore();
      };
    },
    // a boca da Toca do Alfa
    toca(g, W, H) {
      const y = Math.round(H * 0.66), cx = W >> 1; faixas(g, 0, H, W, ['#0a0818', '#120e2a', '#1e163e', '#2c2054', '#1a1234', '#0c0818']);
      for (let x = 0; x < W; x++) { const h = Math.round(H * 0.1 + (Math.abs(x - cx) / W) * 18 + Math.sin(x / 7) * 4 + Math.sin(x / 17) * 6); R(g, '#2a2246', x, h, 1, H); R(g, '#5a4a86', x, h); if ((x * 7) % 5 === 0) R(g, '#382e5a', x, h + 3 + ((x * 13) % 50), 3, 2); }
      [[46, 0.5, '#1c1534'], [40, 0.46, '#120c26'], [33, 0.41, '#080512']].forEach(([w, h, c]) => { const a = Math.round(H * h); for (let k = 0; k < a; k++) { const l = Math.round(w * Math.sqrt(1 - (1 - k / a) ** 2) + Math.sin(k / 3) * 2); R(g, c, cx - l, y - a + k + 6, l * 2, 1); } });
      R(g, '#1a1432', 0, y + 6, W, H); for (let i = 0; i < 80; i++) R(g, '#2c2350', (i * 47) % W, y + 8 + ((i * 13) % (H - y)), 6, 1);
      [[-74, 'estalagmite1'], [72, 'estalagmite1', 1], [-56, 'estalagmite0'], [96, 'estalagmite0']].forEach(([dx, n, v]) => por(g, n, cx + dx, y + 14, '#2a1c50', 0.35, v)); por(g, 'monte_ossos', cx - 104, y + 18, '#2a1c50', 0.4); por(g, 'cristal_nevoa', cx + 122, y + 16, '#2a1c50', 0.1); por(g, 'cristal_nevoa', cx - 130, y + 12, '#2a1c50', 0.1, true);
      const n = nevoa(W, 70, '#9a5ae8', 0.08, 40, 7), oy = Math.round(y - H * 0.17);
      return (q, t) => { luz(q, cx, y - 14, 60 + Math.sin(t * 1.5) * 5, '#8a40e0', 0.42); if ((t % 4.2) < 3.95) [-9, 6].forEach((d) => { luz(q, cx + d + 2, oy, 12, '#ff40a0', 0.5); R(q, '#ff70c0', cx + d, oy, 4, 2); R(q, '#ffffff', cx + d + 1, oy); }); luz(q, cx + 122, y, 24, '#b070ff', 0.4); luz(q, cx - 130, y - 4, 24, '#b070ff', 0.4); n(q, y - 40, t, 9); n(q, y - 16, t, -12); };
    },
    // Prólogo, Capítulo 3: o Templo Afundado
    templo(g, W, H, fim) {
      let e = estrelas(W, H * 0.45, 90, 14); const y = Math.round(H * 0.6), cx = W >> 1, cor = fim ? '#c07a8a' : '#123a5c', a = fim ? 0.24 : 0.42;
      faixas(g, 0, y, W, fim ? ['#2c3a6c', '#6a6496', '#b0809a', '#eca890', '#fcd8a0'] : ['#04101e', '#082036', '#0c3450', '#145070', '#2c7a90']); const livre = ceuLivre(g, W, H);
      if (!fim) lua(g, cx, Math.round(H * 0.17), Math.round(H * 0.13), ['#7ac0cc', '#a8e0e0', '#e4fcf4', '#90d0d4']);
      colinas(g, W, H, y - 14, 7, 0.028, fim ? '#8a6a90' : '#0c3048', fim ? '#f0b09c' : '#1e5c74', 3); const r = VA.rng(3); for (let x = 0; x < W; x += 12) if (Math.abs(x - cx) > 84) pinho(g, x + r() * 5, y + 1, 22 + r() * 24, fim ? 'roxo' : 'perto', x);
      for (let k = 0; k < 20; k++) R(g, fim ? (k % 7 ? '#5f6a80' : '#86889a') : k % 7 ? '#1f4a60' : '#33687c', cx - 70 - (k > 9 ? 3 : 0), y - 18 + k, 140 + (k > 9 ? 6 : 0), 1); por(g, 'c3_fachada', cx, y + 3, cor, a - 0.12); [[-96, 'c3_coluna'], [96, 'c3_coluna'], [-122, 'c3_coluna_q'], [124, 'c3_coluna_q'], [-180, 'c3_coluna'], [182, 'c3_coluna']].forEach(([d, n]) => por(g, n, cx + d, y + 2, cor, a));
      [[-146, 'lua'], [150, 'estrela']].forEach(([d, k]) => por(g, `c3_sino_${k}_on`, cx + d, y + 2, cor, a * 0.5));
      e = livre(e); const base = tela(W, y); base.g.drawImage(g.canvas, 0, 0); const b = brasas(W, H * 0.62, 26, ['#a8f4f0', '#5fd0d0', '#ffffff']);
      return (q, t) => { if (!fim) brilhar(q, e, t); reflexo(q, base.c, W, H, y, t, fim ? '#7a5a86' : '#06263c', 0.42); cintilar(q, W, H, y, t, fim ? '#fce0b8' : '#7ce0dc', 6); luz(q, cx, y - 26, 54 + Math.sin(t * 1.6) * 5, fim ? '#ffc890' : '#50e0e0', 0.3); if (!fim) b(q, t); };
    },
    // Prólogo, Capítulo 4: a neve, o farol e o coração no fundo do mar
    mar(g, W, H) {
      const y = Math.round(H * 0.61), cx = W >> 1; faixas(g, 0, y + 14, W, ['#0a0e24', '#141a3c', '#242a56', '#3c3c70', '#645480', '#8a6880']);
      const nu = nevoa(W, 60, '#4a4a78', 0.16, 40, 11); colinas(g, W, y + 10, y - 2, 10, 0.03, '#1c2248', '#4a5484', 7);
      for (let k = 0; k < 40; k++) { const w = 34 + k * 0.9 + Math.sin(k / 3) * 3; R(g, k < 4 ? '#dbe7f6' : k % 7 ? '#242a4c' : '#30385e', Math.round(W - w - 34), y + 3 + k, Math.round(w + 38), 1); } por(g, 'c4_farol_on', W - 56, y + 9, '#181c42', 0.4);
      const nv = neve(W, H, 90), barco = VA.arte.objetos.c4_navio_rubra, b = barco && peca(barco, '#141838', 0.4, 'nr');
      return (q, t) => {
        nu(q, 0, t, 6); const fx = W - 56, fy = Math.round(y + 9 - 176), raio = Math.sin(t * 0.5) * 0.3; q.save(); q.globalCompositeOperation = 'lighter'; const gr = q.createLinearGradient(fx, 0, 0, 0); gr.addColorStop(0, 'rgba(255,220,140,0.34)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); q.fillStyle = gr; q.beginPath(); const ly = Math.max(14, fy); q.moveTo(fx, ly); q.lineTo(0, ly + 6 + raio * 70); q.lineTo(0, ly + 46 + raio * 70); q.fill(); q.restore();
        onda(q, W, H, y + 2, 2.4, 0.05, 1.1, '#22305e', '#5a70a8', t);
        const bx = Math.round(cx - W * 0.1), by = Math.round(y + 26 + Math.sin(t * 1.2) * 2.5); if (b) { q.save(); q.translate(bx, by); q.rotate(Math.sin(t * 0.9) * 0.035); q.imageSmoothingEnabled = false; q.drawImage(b, -(b.width >> 1), -b.height); q.restore(); }
        onda(q, W, H, y + 13, 3, 0.042, 1.5, '#182450', '#4a62a0', t + 2); onda(q, W, H, y + 25, 3.4, 0.035, 1.9, '#101a40', '#38508e', t + 5);
        const p = 1 + Math.max(0, Math.sin(t * 3.4)) * 0.22; luz(q, cx, y + 52, 84 * p, '#ff3050', 0.5); luz(q, cx, y + 56, 34 * p, '#ff8090', 0.5); nv(q, t);
      };
    },
    // Porto Cinza, no norte gelado
    porto(g, W, H) {
      const y = Math.round(H * 0.64), cx = W >> 1; faixas(g, 0, y, W, ['#5a78b0', '#7a98c4', '#a0b8d6', '#c4d4e6', '#e4ecf2']); colinas(g, W, H, y - 26, 20, 0.024, '#8ca2c4', '#f4f9ff', 3); R(g, '#dbe7f6', 0, y - 8, W, H);
      rua(g, W, y, [['c4_casa3', -300], ['c4_casa1', -214], ['c4_casa2', -128], ['c4_casa0', -42], ['c4_casa3', 44], ['c4_casa1', 262], ['c4_casa2', 348]]); por(g, 'c4_farol_on', cx + 158, y + 8); por(g, 'c4_caixas', cx - 84, y + 10); por(g, 'c4_poste', cx + 1, y + 12); por(g, 'c4_poste', cx - 171, y + 12);
      const nv = neve(W, H, 120); return (q, t) => { onda(q, W, H, y + 14, 1.6, 0.06, 1.2, '#4a78a8', '#c8e0f0', t); onda(q, W, H, y + 26, 2, 0.05, 1.6, '#34608f', '#90b8d8', t + 3); nv(q, t); };
    },
    // o Cais Velho de Tryburg, de noite
    cais(g, W, H) {
      let e = estrelas(W, H * 0.4, 90, 19); const y = Math.round(H * 0.6), cx = W >> 1; faixas(g, 0, y, W, NOITE); const livre = ceuLivre(g, W, H); lua(g, cx + 176, Math.round(H * 0.15), 15); rua(g, W, y, [['v_casa3', -330], ['v_casa2', -232], ['v_casa0', -134], ['v_casa5', 158], ['v_casa1', 256], ['v_casa4', 352]], '#141a44', 0.68); e = livre(e);
      const barco = VA.arte.objetos.c4_navio, b = barco && peca(barco, '#141a44', 0.45, 'nv'), base = tela(W, y); base.g.drawImage(g.canvas, 0, 0); const n = nevoa(W, 60, '#9a9ad8', 0.08, 36, 9);
      return (q, t) => { brilhar(q, e, t); reflexo(q, base.c, W, H, y, t, '#0a1030', 0.55); if (b) q.drawImage(b, cx + 14 - (b.width >> 1), Math.round(y + 18 + Math.sin(t) * 1.5) - b.height); onda(q, W, H, y + 14, 1.5, 0.05, 1, '#101842', '#42549a', t); cintilar(q, W, H, y + 16, t, '#6a7cc0', 9); luz(q, cx - 134, y - 20, 34, '#ffa040', 0.3); n(q, y - 30, t, 7); n(q, y - 4, t, -8); };
    },
    // o epílogo: a taverna acesa no fim da tarde
    taverna(g, W, H, dia) {
      const y = Math.round(H * 0.63), cx = W >> 1; faixas(g, 0, y, W, dia ? ['#4a8ccc', '#74b0dc', '#a4d0e6', '#d4e8e4', '#f8f0d0'] : ['#28244e', '#4c3868', '#8a4e74', '#d07868', '#f4b070']);
      colinas(g, W, H, y - 24, 14, 0.026, dia ? '#8cbca4' : '#6a4468', dia ? '#bcdcb8' : '#e09078', 4); const cor = '#4a2450', a = dia ? 0 : 0.36, k = dia ? null : cor;
      rua(g, W, y - 4, [['v_casa4', -186], ['v_casa1', 186], ['v_casa3', -284], ['v_casa2', 284]], k, a); [[-108, 'v_pinho0'], [108, 'v_pinho0', 1], [-128, 'v_pinho2'], [130, 'v_pinho1']].forEach(([d, n, v]) => por(g, n, cx + d, y + 2, k, a, v)); por(g, dia ? 'v_speratum' : 'v_guilda', cx, y + 2, k, a * 0.7);
      R(g, dia ? '#5ca852' : '#3c3a50', 0, y, W, H); const r = VA.rng(5); for (let i = 0; i < 160; i++) R(g, dia ? '#7cc45c' : '#4c4a5e', (r() * W) | 0, y + ((r() * (H - y)) | 0), 1, 2); for (let q = 0; q < H - y; q++) R(g, dia ? '#d8b478' : '#7a5a62', Math.round(cx - 12 - q * 0.8), y + q, Math.round(24 + q * 1.6), 1);
      if (dia) HEROIS.forEach((h, i) => gente(g, h, 0, 0, cx + (i - 2) * 27, y + 8 + (i % 2) * 3)); const f = dia ? folhas(W, H, 22, ['#f0c454', '#f0a4b8', '#a4dc68']) : brasas(W, H, 24, ['#ffe08a', '#ffb860']);
      return (q, t) => { if (!dia) { luz(q, cx, y - 20, 66 + Math.sin(t * 4) * 2, '#ff9a40', 0.36); for (let i = 0; i < 6; i++) { const v = (t * 0.22 + i / 6) % 1; q.globalAlpha = 0.34 * (1 - v); circulo(q, Math.round(cx + 38 + v * 16 + Math.sin(t + i) * 2), Math.round(y - 140 - v * 40), Math.round(2 + v * 5), '#e8c8d0'); q.globalAlpha = 1; } } f(q, t); };
    },
    // o fim do prólogo: os cinco e o Troy olhando o sol nascer
    alvorada(g, W, H) {
      const y = Math.round(H * 0.47), cx = W >> 1; faixas(g, 0, y + 14, W, ['#1c2050', '#3c3472', '#7a4a86', '#c86a80', '#f49a6c', '#fcc878', '#fff0b8']); luz(g, cx, y - 8, 120, '#ffb050', 0.45); circulo(g, cx, y - 10, 27, '#ffd488'); circulo(g, cx, y - 10, 23, '#fff0b8'); circulo(g, cx, y - 10, 17, '#fffbe4');
      colinas(g, W, H, y - 1, 9, 0.03, '#a05a80', '#f8a880', 3); colinas(g, W, H, y + 7, 7, 0.022, '#6a4070', '#d87a78', 8);
      for (let x = 0; x < W; x++) { const t = Math.round(y + 21 + ((x - cx) / W) ** 2 * 60 + Math.sin(x / 8)); R(g, '#2a1a3e', x, t, 1, H); R(g, '#a05a68', x, t); if (x % 3 === 0) R(g, '#3c2650', x, t - 2, 1, 3); }
      const f = folhas(W, H * 0.7, 26, ['#ffe0a0', '#f8a078', '#ffc8b0']), l = [-56, -34, -12, 12, 38];
      return (q, t) => { luz(q, cx, y - 10, 70 + Math.sin(t * 1.4) * 5, '#ffd080', 0.25); HEROIS.forEach((h, i) => gente(q, h, 3, 0, cx + l[i], y + 25 + (i === 2 ? -1 : 0), '#4a2a50', 0.4)); const s = VA.arte.objetos[`troy|c|parado|${Math.floor(t * 1.5) % 2}`]; if (s) q.drawImage(peca(s, '#4a2a50', 0.4, 'tr' + (Math.floor(t * 1.5) % 2)), cx + 54, y + 9); f(q, t); };
    },
    // Ato I, Capítulo 1: a cidade dorme e a cantiga passa por cima dela
    sono(g, W, H) {
      let e = estrelas(W, H * 0.55, 150, 33); const y = Math.round(H * 0.64), cx = W >> 1, lx = cx, r0 = Math.round(Math.min(46, (y - 92) * 0.42)), ly = Math.round(y - 96 - r0 * 0.86);
      faixas(g, 0, y, W, ['#100a2c', '#1c1244', '#30205e', '#4c3480', '#7650a0', '#b080c0']); const livre = ceuLivre(g, W, H); lua(g, lx, ly, r0, ['#b8b0dc', '#d8d2f2', '#f6f2ff', '#c4bce6']);
      [[-7, -2], [8, -2]].forEach(([d, k]) => { linha(g, lx + d - 5, ly + k, lx + d - 2, ly + k + 3, '#8478b8'); linha(g, lx + d - 2, ly + k + 3, lx + d + 1, ly + k + 3, '#8478b8'); linha(g, lx + d + 1, ly + k + 3, lx + d + 4, ly + k, '#8478b8'); }); linha(g, lx - 3, ly + 11, lx + 3, ly + 11, '#8478b8'); R(g, '#8478b8', lx - 4, ly + 10); R(g, '#8478b8', lx + 4, ly + 10); // a lua também dorme
      colinas(g, W, H, y - 10, 12, 0.024, '#241a4e', '#5a4488', 6); rua(g, W, y, [['v_casa5', -270], ['v_casa1', 0], ['v_casa3', 98], ['v_casa0', 196], ['v_casa4', 294], ['v_casa2', -366]], '#1c1446', 0.7); por(g, 'v_speratum', cx - 136, y + 3, '#1c1446', 0.58); e = livre(e);
      R(g, '#181038', 0, y, W, H); for (let i = 0; i < 80; i++) R(g, '#241a4c', (i * 53) % W, y + 2 + ((i * 17) % (H - y)), 6, 1);
      const nota = (q, x, yy, k, c) => { R(q, c, x, yy - 7, 1, 8); circulo(q, x - 1, yy, 1, c); if (k === 1) { R(q, c, x + 1, yy - 7, 2, 1); R(q, c, x + 3, yy - 6, 1, 3); } if (k === 2) { R(q, c, x, yy - 8, 7, 2); R(q, c, x + 6, yy - 7, 1, 8); circulo(q, x + 5, yy, 1, c); } };
      const zz = (q, x, yy, s, c) => { R(q, c, x, yy, s, 1); for (let i = 0; i < s; i++) R(q, c, x + s - 1 - i, yy + i); R(q, c, x, yy + s - 1, s, 1); }, n = nevoa(W, 60, '#a078d8', 0.06, 34, 13);
      return (q, t) => {
        brilhar(q, e, t); const pauta = (x, i) => y - 62 + i * 4 + Math.sin(x / 44 - t * 0.9) * 12 + Math.sin(x / 13 - t * 0.6) * 2;
        for (let i = 0; i < 5; i++) for (let x = 0; x < W; x++) { const b = Math.min(1, Math.min(x, W - x) / 50); if (b > BAYER[(i & 3) << 2 | (x & 3)]) { q.globalAlpha = 0.55; R(q, '#d8c0ff', x, Math.round(pauta(x, i))); } } q.globalAlpha = 1;
        for (let i = 0; i < 9; i++) { const x = Math.round(volta(i * (W / 9) + t * 9, W)), yy = Math.round(pauta(x, i % 4)); luz(q, x, yy - 3, 11, '#c890ff', 0.4); nota(q, x, yy, i % 3, '#fff2c8'); }
        [[-160, 0], [98, 0.4], [196, 0.7], [-270, 0.2]].forEach(([d, f]) => { for (let k = 0; k < 2; k++) { const v = (t * 0.2 + f + k / 2) % 1; q.globalAlpha = Math.sin(v * 3.14) * 0.9; zz(q, Math.round(cx + d + 16 + Math.sin(v * 7) * 4), Math.round(y - 98 - (d === -160 ? 44 : 0) - v * 26), 3 + Math.round(v * 4), '#e8e0ff'); q.globalAlpha = 1; } }); n(q, y - 30, t, 5);
      };
    },
    // o jantar dos cinquenta lenhadores
    jantar(g, W, H) {
      const y = Math.round(H * 0.45), cx = W >> 1; for (let x = 0; x < W; x += 12) { R(g, x % 24 ? '#3c2230' : '#442836', x, 0, 12, y); R(g, '#2c1826', x, 0, 1, y); } R(g, '#5c3428', 0, 8, W, 7); R(g, '#7c4a34', 0, 8, W, 1); R(g, '#2a1622', 0, 15, W, 2); R(g, '#4a2c2a', 0, y - 16, W, 16); for (let k = y; k < H; k += 7) { R(g, '#5a3830', 0, k, W, 7); R(g, '#3a2226', 0, k, W, 1); }
      por(g, 'g_lareira', cx, y + 2, '#3a1a30', 0.12); [[-112, 'g_banner'], [112, 'g_banner']].forEach(([d, n]) => por(g, n, cx + d, y - 24, '#3a1a30', 0.25)); [[-66, 'arandela'], [66, 'arandela'], [-154, 'arandela'], [154, 'arandela']].forEach(([d, n]) => por(g, n, cx + d, y - 44));
      const povo = ['nortenho1', 'aldeao3', 'nortenho3', 'aldeao1', 'nortenho2', 'ferreiro', 'aldeao4', 'mercador', 'nortenho1', 'aldeao2', 'nortenho3', 'aldeao1', 'nortenho2', 'ferreiro'], b = brasas(W, H * 0.8, 20, ['#ffc850', '#ff9a40']);
      return (q, t) => { chama(q, cx, y - 5, t, 1); povo.forEach((p, i) => { const x = cx + (i - 6.5) * 34; if (Math.abs(x - cx) > 30) gente(q, p, 0, 0, x, y - (Math.sin(t * 5 + i * 1.7) > 0.4 ? 1 : 0), '#4a2030', 0.16); }); [-240, -144, -48, 48, 144, 240].forEach((d) => { por(q, 'g_mesa', cx + d, y + 38); [-30, -10, 10, 30].forEach((k) => { por(q, 'gl_tigela', cx + d + k, y + 8); const v = (t * 0.5 + (k + d) / 37 + 20) % 1; q.globalAlpha = 0.35 * (1 - v); R(q, '#ffffff', cx + d + k + Math.round(Math.sin(v * 7) * 2), y - 6 - Math.round(v * 12), 1, 3); q.globalAlpha = 1; }); }); const p = Math.sin(t * 8) * 3; luz(q, cx, y - 14, 92 + p, '#ff8a30', 0.42); [-66, 66, -154, 154].forEach((d) => luz(q, cx + d, y - 52, 30 + p / 2, '#ffb050', 0.34)); b(q, t); };
    },
    // o fim do Capítulo 1 do Ato I: a vila que dormiu na colheita
    // Capítulo 2: o trigal de Serpiah de manhã, com a vila dormindo em pé
    serpiah(g, W, H) {
      const y = Math.round(H * 0.58), cx = W >> 1; faixas(g, 0, y + 10, W, ['#3a4a8c', '#6a78b4', '#a8a0c4', '#e8bca4', '#fbdc9c']); luz(g, cx - 150, y - 10, 150, '#fff0b0', 0.55); circulo(g, cx - 150, y - 12, 17, '#fff6d0');
      colinas(g, W, H, y - 14, 18, 0.014, '#7a7ea8', '#b8b0c8', 2); morroCasas(g, W, H, y, 9, 0.022, '#8a7a5c', '#d0b070', 5, [['c2_moinho', cx + 168, '#6a5468', 0.45], ['c2_casa0', cx - 60, '#8a6a5c', 0.3], ['c2_casa1', cx + 44, '#8a6a5c', 0.3]]);
      const r = VA.rng(8), tr = []; for (let l = 0; l < 7; l++) for (let x = -20; x < W + 30; x += 23) tr.push([x + ((r() * 9) | 0), y + 34 + l * 17, l, (r() * 2) | 0, r() * 3]); const G = [['ceifeira', -96, 62, 0], ['cota', -18, 78, 2], ['lavrador', 66, 60, 1], ['aldeao2', 128, 92, 0], ['vovo2', -160, 98, 2]].filter((q) => VA.arte.chars[q[0]]);
      const nv = nevoa(W, 60, '#b8a0f0', 0.09, 34, 6), po = graos(W, H, 26, 5, (q, x, yy, k, f, t) => { q.globalAlpha = 0.4 + Math.sin(t + f) * 0.4; R(q, '#fff4c0', volta(x + t * 7, W) | 0, (yy + Math.sin(t + f) * 6) | 0); q.globalAlpha = 1; });
      return (q, t) => { tr.forEach(([x, yy, l, s, f], i) => { por(q, 'c2_trigo' + s + ['', '_1', '_2', '_1'][((t * 2 + f) | 0) % 4], x, yy); if (i % 1 === 0 && (!tr[i + 1] || tr[i + 1][2] !== l)) G.forEach(([c, dx, dy, d], k) => { if (Math.floor((dy - 34) / 17) === l) { gente(q, c, d, 0, cx + dx + Math.round(Math.sin(t * 1.1 + k)), y + dy - 13); const v = (t * 0.35 + k * 0.23) % 1, zx = Math.round(cx + dx + 9 + v * 7), zy = Math.round(y + dy - 47 - v * 15); q.globalAlpha = Math.sin(v * 3.14); R(q, '#fff0ff', zx, zy, 4, 1); for (let a = 0; a < 4; a++) R(q, '#fff0ff', zx + 3 - a, zy + a); R(q, '#fff0ff', zx, zy + 3, 4, 1); q.globalAlpha = 1; } }); }); nv(q, y + 24, t, 6); po(q, t); };
    },
    // a chuva em Serpiah: o toldo aceso e o moinho no alto
    camas(g, W, H) {
      const y = Math.round(H * 0.67), cx = W >> 1; faixas(g, 0, y, W, ['#141830', '#242c50', '#3a4468', '#5a6280']); for (let i = 0; i < 12; i++) elipse(g, (i * 67) % W, 12 + (i % 3) * 11, 46, 9, i % 2 ? '#2c3456' : '#363f62'); morroCasas(g, W, H, y - 20, 18, 0.012, '#262e4a', '#4a5676', 1, [['c2_moinho', cx + 150, '#2a3050', 0.55]]); colinas(g, W, H, y, 5, 0.02, '#4a4038', '#7a6a50', 3);
      por(g, 'c2_casa2', cx - 180, y + 14, '#2a2c48', 0.4); por(g, 'c2_toldo', cx - 6, y + 46); luz(g, cx - 6, y + 18, 120, '#ffc878', 0.42); [['cota', -52], ['vovo2', -6], ['lavrador', 40]].forEach(([c, dx], i) => { const X = cx + dx, Y = y + 62 + (i % 2) * 6, T = VA.cena && VA.cena.textures, fr = T && T.exists('char_' + c) && T.get('char_' + c).frames.deitado, mt = T && T.exists('a1_manta0') && T.get('a1_manta' + i).getSourceImage(); por(g, 'c2_cama', X, Y); if (fr) { g.save(); g.translate(X, Y - 18 - (VA.dims(c).sobeDeitado || 0)); g.scale(1, -1); g.drawImage(fr.source.image, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, -(fr.cutWidth >> 1), -(fr.cutHeight >> 1), fr.cutWidth, fr.cutHeight); g.restore(); } if (mt) g.drawImage(mt, X - (mt.width >> 1), Y - 1 - mt.height); }); gente(g, 'laysa', 0, 0, cx - 88, y + 66); gente(g, 'juca', 1, 0, cx + 84, y + 66); gente(g, VA.estado ? VA.estado.classe : 'barbaro', 1, 0, cx + 108, y + 74);
      return (q, t) => { luz(q, cx - 6, y + 6, 60 + Math.sin(t * 5) * 3, '#ffd890', 0.22); for (let i = 0; i < 130; i++) { const x = volta(i * 83 - t * 60, W), yy = volta(i * 47 + t * 330, H); linha(q, x | 0, yy | 0, (x - 2) | 0, (yy + 7) | 0, i % 3 ? '#8aa4d0' : '#c4d8f4'); } for (let i = 0; i < 26; i++) { const k = (t * 1.6 + i * 0.37) % 1; q.globalAlpha = 1 - k; elipse(q, (i * 71) % W, y + 26 + ((i * 29) % (H - y)), Math.round(1 + k * 4), 1, '#a8c0e4'); } q.globalAlpha = 1; };
    },
    // a estrada para Evergard, cheia de bandeiras
    evergard(g, W, H) {
      const y = Math.round(H * 0.7), cx = W >> 1; faixas(g, 0, y, W, ['#3a7ac4', '#5c9ad8', '#8cbce6', '#c0dcec', '#f0ead0']); [[0.16, 0.16, 34], [0.8, 0.12, 42], [0.62, 0.28, 24]].forEach(([a, b, k]) => { elipse(g, (a * W) | 0, (b * H) | 0, k, 6, '#dcecf6'); elipse(g, ((a * W) | 0) - 6, ((b * H) | 0) - 4, (k * 0.6) | 0, 6, '#ffffff'); });
      colinas(g, W, H, y - 26, 16, 0.013, '#6a94a8', '#a4c4c8', 2); morroCasas(g, W, H, y + 1, 6, 0.018, '#4e8a48', '#8cc06a', 4, [['c2_casteloL', cx, '#6a94a8', 0.12]]); for (let k = y + 6; k < H; k++) { const u = (k - y) / (H - y), m = 10 + u * u * 120, d = Math.sin(u * 3) * 26; R(g, '#d8bc84', (cx + d - m) | 0, k, (m * 2) | 0, 1); R(g, '#a88850', (cx + d - m) | 0, k, 2, 1); R(g, '#a88850', (cx + d + m) | 0, k, 2, 1); }
      const pet = folhas(W, H, 26, ['#ffffff', '#e8b84c', '#6490d4']); return (q, t) => { const k = ((t * 6) | 0) % 4; [[-60, 14], [70, 16], [-112, 44], [126, 48], [-190, 82], [204, 88]].forEach(([dx, dy], i) => por(q, 'c2_band' + ['', '_1', '_2', '_3'][(k + i) % 4], cx + dx, y + dy)); por(q, 'carroca', cx - 8, y + 92 + (((t * 5) | 0) % 2)); pet(q, t); };
    },
    // a cidade da hora parada: a torre do relógio, sempre às três
    chronos(g, W, H, volta2) {
      const y = Math.round(H * 0.72), cx = W >> 1; let e = estrelas(W, H * 0.7, 110, 63); faixas(g, 0, y, W, ['#080a20', '#101638', '#1e2856', '#3a4478', '#6a6a9c']); const livre = ceuLivre(g, W, H), rr = Math.round(H * (volta2 ? 0.2 : 0.17)), ry = Math.round(H * (volta2 ? 0.27 : 0.44)); luz(g, cx, ry, rr * 2.4, '#ffe0a0', 0.3);
      if (volta2) { colinas(g, W, H, y - 20, 18, 0.014, '#1c2248', '#4a5488', 3); colinas(g, W, H, y + 4, 6, 0.02, '#141632', '#3a4070', 6); }
      else { const casa = (x, w, h, c, b) => { R(g, c, x, y - h, w, h + 40); R(g, b, x, y - h, w, 1); for (let k = 0; k < w / 2 + 3; k++) R(g, c, x - 3 + k, y - h - k, w + 6 - k * 2, 1); for (let a = 6; a < h - 6; a += 13) for (let u = 5; u < w - 6; u += 11) if ((a * 7 + u * 3 + x) % 5 < 2) R(g, '#c89858', x + u, y - h + a, 3, 5); }; const r = VA.rng(77); for (let x = -10; x < W; ) { const w = 26 + ((r() * 24) | 0); casa(x, w, 34 + ((r() * 40) | 0), '#1a1e42', '#4a5488'); x += w + 3; } const tw = Math.round(rr * 1.2); R(g, '#0c0e24', cx - tw - 1, ry - rr - 9, tw * 2 + 2, H); R(g, '#2a305c', cx - tw, ry - rr - 8, tw * 2, H); R(g, '#4a5488', cx - tw, ry - rr - 8, 2, H); for (let k = 0; k < tw + 6; k++) { R(g, '#0c0e24', cx - k - 1, ry - rr - 8 - (tw + 6 - k) - 1, k * 2 + 2, 1); R(g, '#3a4478', cx - k, ry - rr - 8 - (tw + 6 - k), k * 2, 1); } for (let a = ry + rr + 12; a < y; a += 11) for (let u = -tw + 4 + (((a / 11) | 0) % 2) * 6; u < tw - 8; u += 14) R(g, '#232850', cx + u, a, 10, 7); }
      circulo(g, cx, ry, rr + 4, '#140c14'); circulo(g, cx, ry, rr + 3, '#8a5a24'); circulo(g, cx, ry, rr + 1, '#e0aa48'); circulo(g, cx, ry, rr - 2, '#fbf2d8'); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, k = rr - 7; R(g, '#5a4030', Math.round(cx + Math.cos(a) * k) - 1, Math.round(ry + Math.sin(a) * k) - 1, i % 3 ? 2 : 4, i % 3 ? 2 : 4); }
      if (!volta2) { R(g, '#141632', 0, y, W, H - y); R(g, '#4a5488', 0, y, W, 1); for (let i = 0; i < 90; i++) R(g, '#22284e', (i * 53) % W, y + 5 + ((i * 17) % (H - y)), 9, 1); } e = livre(e); const nv = nevoa(W, 54, '#8a80c8', 0.09, 34, 9);
      return (q, t) => { brilhar(q, e, t); const tic = t % 4 < 0.12 ? 1 : 0; for (let i = -1; i < 2; i++) { linha(q, cx, ry + i, cx + Math.round(rr * 0.52), ry + i + tic, '#2a1c2c'); linha(q, cx + i, ry, cx + i + tic, ry - Math.round(rr * 0.74), '#2a1c2c'); } circulo(q, cx, ry, 3, '#c8544c'); if (volta2) { por(q, 'carroca', cx + 4, y + 26 + (((t * 5) | 0) % 2)); } nv(q, y - 8, t, 5); };
    },
    // Capítulo 3: a rua de Chronos, com a torre no fundo e os pombos parados no ar
    horaParada(g, W, H) {
      let e = estrelas(W, H * 0.6, 110, 71); const y = Math.round(H * 0.71), cx = W >> 1; faixas(g, 0, y, W, ['#070a24', '#101840', '#1e2a62', '#3a4684', '#6468a4']); const livre = ceuLivre(g, W, H); lua(g, cx - 150, Math.round(H * 0.17), 17);
      rua(g, W, y - 16, [['k3_casa2', -330], ['k3_casa0', -236], ['k3_casa3', -142], ['k3_casa1', 142], ['k3_casa2', 236], ['k3_casa0', 330]], '#10163c', 0.62); por(g, 'k3_torre0', cx, y + 2, '#10163c', 0.18); rua(g, W, y + 6, [['k3_casa1', -214], ['k3_casa3', 214], ['k3_casa0', -316], ['k3_casa2', 316]], '#10163c', 0.3); e = livre(e);
      R(g, '#232a52', 0, y + 4, W, H - y); for (let i = 0; i < 120; i++) { const yy = y + 7 + ((i * 17) % Math.max(1, H - y - 8)); R(g, i % 3 ? '#2e3664' : '#1a2044', (i * 53) % W, yy, 8, 1); } [[-88, 10], [88, 10], [-176, 20], [176, 20]].forEach(([d, k]) => { por(g, 'k3_poste1', cx + d, y + k); luz(g, cx + d, y + k - 38, 32, '#ffc868', 0.4); });
      const nv = nevoa(W, 50, '#8a90d8', 0.08, 34, 12); return (q, t) => { brilhar(q, e, t); [['', -58, -112], ['_1', -22, -134], ['_2', 34, -122], ['', 74, -96]].forEach(([k, dx, dy], i) => por(q, 'k3_pombo' + k, cx + dx, y + dy + (i > 1 ? 4 : 0), '#1a2050', 0.2, i > 1)); nv(q, y - 18, t, 4); nv(q, y + 4, t, -5); };
    },
    // o minuto: o bote no rio, a vila em chamas do outro lado
    minuto(g, W, H) {
      let e = estrelas(W, H * 0.4, 80, 77); const y = Math.round(H * 0.5), cx = W >> 1; faixas(g, 0, y, W, ['#080a22', '#161238', '#3a1c4c', '#7a3450', '#c8603c']); const livre = ceuLivre(g, W, H); colinas(g, W, H, y - 8, 12, 0.02, '#1c1030', '#5a2c44', 4); e = livre(e); R(g, '#140e26', 0, y, W, H - y);
      const base = tela(W, y); return (q, t) => { brilhar(q, e, t); luz(q, cx + 64, y - 26, 110 + Math.sin(t * 5) * 6, '#ff7a30', 0.4); por(q, 'k3_vilafogo' + ['', '_1', '_2', '_3', '_4', '_5'][((t * 9) | 0) % 6], cx + 64, y + 4); base.g.drawImage(q.canvas, 0, 0); reflexo(q, base.c, W, H, y + 2, t, '#0c1238', 0.5); onda(q, W, H, y + 26, 1.4, 0.05, 1, '#121a4a', '#5a4a80', t); const bx = cx - 74 + Math.round(Math.sin(t * 0.3) * 5), by = y + 42 + Math.round(Math.sin(t * 1.3) * 1.5); gente(q, 'youssefj', 0, 1, bx, by - 6, '#141838', 0.35); por(q, 'k3_bote', bx, by, '#141838', 0.35); onda(q, W, H, y + 41, 1.8, 0.045, 1.4, '#0c1238', '#4a4a8a', t + 2); };
    },
    // a primeira manhã de Chronos em trinta anos
    manha(g, W, H) {
      const y = Math.round(H * 0.71), cx = W >> 1; faixas(g, 0, y, W, ['#4a6cb8', '#8a90c8', '#e0a0a8', '#f8c088', '#fff0b8']); luz(g, cx + 96, y - 60, 170, '#fff0b0', 0.75); circulo(g, cx + 96, y - 60, 22, '#fff8d8'); rua(g, W, y - 16, [['k3_casad2', -330], ['k3_casad0', -236], ['k3_casad3', -142], ['k3_casad1', 142], ['k3_casad2', 236], ['k3_casad0', 330]], '#f0a880', 0.42); por(g, 'k3_torre1', cx, y + 2, '#f8c088', 0.12); rua(g, W, y + 6, [['k3_casad1', -214], ['k3_casad3', 214], ['k3_casad0', -316], ['k3_casad2', 316]], '#f0a880', 0.16);
      R(g, '#c8a888', 0, y + 4, W, H - y); for (let i = 0; i < 120; i++) R(g, i % 3 ? '#dcc0a0' : '#b08c70', (i * 53) % W, y + 7 + ((i * 17) % Math.max(1, H - y - 8)), 8, 1); return (q, t) => { for (let i = 0; i < 7; i++) { const u = volta(t * 0.07 + i * 0.16, 1.2), x = u * (W + 80) - 40, yy = y - 90 - i * 11 - Math.sin(u * 5 + i) * 16; por(q, 'k3_pombo' + ['', '_1', '_2', '_1'][(((t * 9) | 0) + i) % 4], x, yy, '#8a5a68', 0.18); } [['firmina', -52], ['zeca', -20], ['teodoro', 24], ['quirino', 60]].forEach(([c, d], i) => gente(q, c, 0, 1, cx + d, y + 14 + (i % 2) * 5 - (i === 1 ? Math.max(0, Math.round(Math.sin(t * 7) * 6)) : 0))); };
    },
    // Yorland: as árvores gigantes e as casas de casco virado
    yorland(g, W, H) {
      const y = Math.round(H * 0.71), cx = W >> 1; faixas(g, 0, y, W, ['#5a9cc8', '#88c0d8', '#b8dcd4', '#e4eec4']); colinas(g, W, H, y - 46, 16, 0.013, '#7cb0a0', '#a4ccb0', 2); [-320, -240, -166, 150, 226, 306].forEach((d, i) => por(g, 'k3_arv' + (i % 3), cx + d, y - 20, '#8cc0b4', 0.5)); colinas(g, W, H, y - 8, 5, 0.02, '#4c8a50', '#84b864', 5);
      por(g, 'k3_casco1', cx + 96, y + 2); por(g, 'k3_casco0', cx - 86, y + 8); [[-206, 0], [206, 1], [-310, 2], [312, 0]].forEach(([d, k]) => por(g, 'k3_arv' + k, cx + d, y + 22)); R(g, '#a8885c', 0, y + 16, W, H - y); for (let i = 0; i < 100; i++) R(g, i % 3 ? '#bc9c6c' : '#8c7048', (i * 53) % W, y + 18 + ((i * 17) % Math.max(1, H - y - 18)), 7, 1); por(g, 'k3_toras', cx + 166, y + 30); por(g, 'k3_muda', cx - 14, y + 26); por(g, 'k3_muda', cx + 12, y + 30);
      const f = folhas(W, H, 34, ['#a8d070', '#70ac58', '#f0d878']); return (q, t) => { gente(q, 'dagmar', 0, 1, cx + 44, y + 34); gente(q, 'toco', 0, 1 + (((t * 4) | 0) % 2), cx + 68, y + 36); f(q, t); };
    },
    // o navio consertado sai para o mar. fim = no pôr do sol, com a estrela em cima
    zarpar(g, W, H, fim) {
      let e = estrelas(W, H * 0.34, 60, 83); const y = Math.round(H * 0.62), cx = W >> 1; faixas(g, 0, y, W, fim ? ['#241c54', '#5a3474', '#b0547c', '#f08c68', '#ffd88c'] : ['#4a90d0', '#7cb8e0', '#b0d8ea', '#e4f0e0']); const livre = ceuLivre(g, W, H); luz(g, cx + 70, y - 14, fim ? 130 : 90, fim ? '#ffd880' : '#fffbe0', fim ? 0.6 : 0.3); circulo(g, cx + 70, y - 12, 24, fim ? '#ffe8a8' : '#fffbe8'); [[0.14, 0.2, 40], [0.84, 0.14, 34], [0.6, 0.3, 26]].forEach(([a, b, k]) => { elipse(g, (a * W) | 0, (b * H) | 0, k, 5, fim ? '#d87c80' : '#f4fafc'); elipse(g, ((a * W) | 0) + 8, ((b * H) | 0) - 4, (k * 0.55) | 0, 5, fim ? '#f0a088' : '#ffffff'); }); e = livre(e);
      const p = fim ? ['#4a3a78', '#f0a070', '#382c64', '#a86888', '#281f4e', '#6a4a80'] : ['#3a80b0', '#b8e0ee', '#2a689a', '#84bcd8', '#1e5082', '#5a98c0'], im = VA.arte.objetos.k3_navio, b = fim ? peca(im, '#7a3a60', 0.22, 'k3nf') : im; R(g, p[0], 0, y, W, H - y);
      return (q, t) => { if (fim) brilhar(q, e, t); onda(q, W, H, y + 2, 1.6, 0.05, 1, p[0], p[1], t); const bx = Math.round(cx - 50 + Math.sin(t * 0.2) * 8), by = y + 26 + Math.sin(t * 1.2) * 2; q.save(); q.translate(bx, Math.round(by)); q.rotate(Math.sin(t * 0.9) * 0.025); q.imageSmoothingEnabled = false; q.drawImage(b, -(b.width >> 1), -b.height); q.restore(); onda(q, W, H, y + 14, 2.4, 0.042, 1.5, p[2], p[3], t + 2); onda(q, W, H, y + 30, 3, 0.035, 1.9, p[4], p[5], t + 5); };
    },
    // ---------- Ato II, Capítulo 5 ----------
    abadir(g, W, H) { // a vila pintada na encosta, o mar e o barquinho da Filó
      const y = Math.round(H * 0.5), cx = W >> 1; faixas(g, 0, y, W, ['#3c8ccc', '#70b4e0', '#a8d8ec', '#f0ecc8']); ceuLivre(g, W, H); luz(g, cx - 120, 50, 100, '#fffbe0', 0.45); circulo(g, cx - 120, 50, 16, '#fff6cc'); [[-40, 40, 40], [90, 28, 34], [190, 60, 30]].forEach(([dx, cy, k]) => { elipse(g, cx + dx, cy, k, 6, '#dcf0f4'); elipse(g, cx + dx - 6, cy - 4, k * 0.6, 8, '#ffffff'); });
      morroCasas(g, W, H, y - 24, 10, 0.014, '#5c9850', '#9ccc6c', 3, [['k5_casa4', cx - 150, '#8cb4c0', 0.3], ['k5_casa1', cx + 20, '#8cb4c0', 0.3], ['k5_casa5', cx + 190, '#8cb4c0', 0.3]]); morroCasas(g, W, H, y + 18, 6, 0.02, '#4c8a48', '#88c05c', 6, [['k5_casa0', cx - 230, '', 0], ['k5_casa3', cx - 70, '', 0], ['k5_casa2', cx + 104, '', 0], ['k5_casa6', cx + 264, '', 0]]);
      const at = y + 44; R(g, '#e8d4a4', 0, at, W, 12); R(g, '#f8ecc8', 0, at, W, 2); R(g, '#2e7cb4', 0, at + 12, W, H);
      return (q, t) => { onda(q, W, H, at + 11, 1.6, 0.05, 1, '#58a8cc', '#f4fcff', t); onda(q, W, H, at + 24, 2.4, 0.04, 1.4, '#3a88bc', '#a8dcec', t + 2); const by = Math.round(at + 54 + Math.sin(t * 1.2) * 3), bx = Math.round(cx - 20 + Math.sin(t * 0.25) * 14), b = VA.arte.objetos.hp_barco1; gente(q, 'filo', 3, 0, bx - 18, by - 12); if (b) q.drawImage(b, bx - (b.width >> 1), by - b.height); onda(q, W, H, by - 5, 3, 0.03, 1.8, '#2c74ac', '#88c8e4', t + 4); onda(q, W, H, by + 16, 4, 0.024, 2.1, '#20609a', '#68b0d8', t + 6); };
    },
    semCor(g, W, H) { // o desenho a lápis, e a cor que se espalha a partir do herói
      const y = Math.round(H * 0.6), cx = W >> 1; const cena = (q, cor) => { faixas(q, 0, y, W, cor ? ['#58a4dc', '#8cc8ec', '#c4e8f0', '#f4f4dc'] : ['#f0ece2', '#f4f0e8', '#f8f5ee', '#fbf9f4']); if (!cor) por(q, 'k5_lsol', cx - 150, 96); if (cor) { circulo(q, cx - 150, 66, 16, '#ffe08a'); circulo(q, cx - 150, 66, 13, '#fff6cc'); } [[-60, 60], [80, 44], [190, 76]].forEach(([d, h]) => por(q, 'k5_lnuvem', cx + d, h + 16)); colinas(q, W, H, y - 14, 14, 0.018, cor ? '#80bc68' : '#ece7dc', cor ? '#b0dc84' : '#a8a49c', 2); [[-190, 0], [-110, 8], [130, 4], [214, 10]].forEach(([d, k]) => por(q, cor ? 'k5_arvore0' : 'k5_larvore', cx + d, y + 8 + k)); por(q, cor ? 'k5_casa3' : 'k5_lcasa', cx + 40, y + 14); R(q, cor ? '#5c9c4c' : '#f6f2ea', 0, y + 12, W, H - y); for (let i = 0; i < 90; i++) R(q, cor ? (i % 2 ? '#78b85c' : '#488440') : '#d4cfc4', (i * 53) % W, y + 16 + ((i * 17) % Math.max(1, H - y - 16)), 6, 1); [-160, -60, 90, 170].forEach((d) => por(q, 'k5_lflor', cx + d, y + 40)); };
      cena(g, false); const c = tela(W, H); cena(c.g, true); const m = tela(W, H);
      return (q, t) => { const k = Math.min(1, t / 4), r = 26 + (1 - Math.pow(1 - k, 2)) * 120 + Math.sin(t * 1.4) * 3; m.g.globalCompositeOperation = 'source-over'; m.g.clearRect(0, 0, W, H); m.g.drawImage(c.c, 0, 0); m.g.globalCompositeOperation = 'destination-in'; m.g.fillStyle = '#000'; m.g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.1047, R0 = r + Math.sin(i * 1.7) * 7 + Math.sin(i * 0.9 + t) * 4; m.g.lineTo(cx - 40 + Math.cos(a) * R0 * 1.25, y + 6 + Math.sin(a) * R0 * 0.8); } m.g.fill(); q.drawImage(m.c, 0, 0); gente(q, (VA.estado && VA.estado.classe) || 'templario', 0, 0, cx - 40, y + 30); };
    },
    retratos(g, W, H) { // o corredor escuro: os olhos dos quadros andam, e um retrato está fora do lugar
      const y = Math.round(H * 0.66), cx = W >> 1; R(g, '#2a1424', 0, 0, W, H); for (let x = 0; x < W; x += 22) { R(g, '#341a2c', x, 0, 11, y); } R(g, '#5a2c30', 0, y - 14, W, 14); R(g, '#8a4a3c', 0, y - 14, W, 2); R(g, '#1c0e1a', 0, y, W, H - y); R(g, '#6a1c34', cx - 80, y, 160, H - y); R(g, '#d49a34', cx - 80, y, 3, H - y); R(g, '#d49a34', cx + 77, y, 3, H - y);
      const Q = [[-210, 0], [-110, 1], [0, 2], [110, 3], [210, 0]]; Q.forEach(([d, k], i) => { const x = cx + d, w = i === 2 ? 78 : 60, h = i === 2 ? 106 : 84, y0 = y - 34 - h; R(g, '#5a3414', x - w / 2 - 7, y0 - 7, w + 14, h + 14); R(g, '#d49a34', x - w / 2 - 5, y0 - 5, w + 10, h + 10); R(g, '#fdeaa0', x - w / 2 - 5, y0 - 5, w + 10, 2); R(g, '#3a2440', x - w / 2, y0, w, h); if (i !== 1) { const s = VA.arte.objetos['k5_nobre' + k]; if (s) g.drawImage(s, 0, 0, s.width, 50, Math.round(x - s.width / 2), y0 + h - 50, s.width, 50); } }); [-160, 160].forEach((d) => por(g, 'k5_castical', cx + d, y + 26));
      return (q, t) => { [-160, 160].forEach((d) => luz(q, cx + d, y - 22, 80 + Math.sin(t * 7 + d) * 4, '#ffb050', 0.4)); const an = Math.floor(t / 1.6) % 2; por(q, 'k5_nobre1' + (an ? '_1' : ''), cx - 60 + (Math.floor(t / 1.6) % 4) * 9, y + 46); if (Math.floor(t * 0.7) % 3 === 2) { R(q, '#000000', 0, 0, W, 1); } };
    },
    noitePinga(g, W, H) { // pinceladas grossas, estrelas em espiral e a tinta escorrendo
      const cx = W >> 1; faixas(g, 0, H, W, ['#0c1c50', '#143070', '#1c4488', '#2c5c9c', '#3c74a8']); const r = VA.rng(23); for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H * 0.9, a = Math.sin(x * 0.02 + y * 0.03) * 0.7, c = ['#1c4c98', '#2c64b0', '#4c84c4', '#7cacd8', '#10286c'][(r() * 5) | 0]; for (let k = 0; k < 9; k++) R(g, c, Math.round(x + Math.cos(a) * k), Math.round(y + Math.sin(a) * k), 2, 2); } por(g, 'k5_lua', cx + 150, 130);
      const E = [[-150, 108], [-10, 86], [70, 150]], S = [[-210, 60], [-80, 40], [40, 40], [-60, 150], [210, 170], [-200, 170]], P0 = Array.from({ length: 16 }, (_, i) => [(i * 67) % W, 0.3 + ((i * 31) % 10) / 14, i]); const y = Math.round(H * 0.6); for (let k = 0; k < 5; k++) for (let i = 0; i < 74 - k * 6; i++) R(g, ['#fff0b0', '#f4d070', '#e4b04c', '#c88c2c', '#8c5c20'][k], cx - 57 + k * 3 + i, y - 4 + k * 3 + Math.round(Math.sin(i * 0.09) * 2), 1, 3);
      return (q, t) => { E.forEach(([d, h], i) => por(q, 'k5_espiral' + ['', '_1', '_2', '_3'][(((t * 5) | 0) + i) % 4], cx + d, h + 40)); S.forEach(([d, h], i) => { luz(q, cx + d, h, 22 + Math.sin(t * 2 + i) * 4, '#ffe08a', 0.4); por(q, 'k5_estrela', cx + d, h + 15 + Math.sin(t + i) * 2); }); P0.forEach(([x, v, i]) => { const h = ((t * v * 40 + i * 41) % (H + 60)) - 30; R(q, i % 2 ? '#4c84c4' : '#f4d070', x, Math.round(h - 14), 2, 14); circulo(q, x, Math.round(h), 2, i % 2 ? '#7cacd8' : '#fce07c'); }); gente(q, (VA.estado && VA.estado.classe) || 'templario', 0, 0, cx - 20, y + 2); };
    },
    retratoFinal(g, W, H) { // a folha branca, o Zared enorme e os cinco de pé
      const cx = W >> 1, y = Math.round(H * 0.62); R(g, '#f6f1e4', 0, 0, W, H); const r = VA.rng(8), T = ['#d63a42', '#3064c4', '#face3e', '#7c40b4', '#3c9c4c', '#f08430']; for (let i = 0; i < 16; i++) { const x = r() * W, h = r() * H * 0.72, k = 10 + r() * 26, c = T[i % 6]; g.globalAlpha = 0.85; circulo(g, x | 0, h | 0, k | 0, c); for (let j = 0; j < 7; j++) { const a = r() * 6.28, d = k + 4 + r() * 16; circulo(g, Math.round(x + Math.cos(a) * d), Math.round(h + Math.sin(a) * d), 1 + ((r() * 4) | 0), c); } R(g, c, x | 0, h | 0, 3, Math.round(k + 14 + r() * 40)); g.globalAlpha = 1; } luz(g, cx, y - 90, 130, '#ffffff', 0.7); R(g, '#e4dcc8', 0, y + 8, W, H - y); R(g, '#c8bea8', 0, y + 8, W, 1);
      const tx = VA.cena && VA.cena.textures, n = tx && tx.exists('hp_zared') ? tx.get('hp_zared') : null;
      return (q, t) => { if (n) { const fr = n.get(((t * 2) | 0) % 2 ? 5 : 0), e = 1.35; q.imageSmoothingEnabled = false; q.drawImage(fr.source.image, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, Math.round(cx - (fr.cutWidth * e) / 2), Math.round(y - 16 - fr.cutHeight * e + Math.sin(t) * 3), fr.cutWidth * e, fr.cutHeight * e); } [['anao', -92], ['paladina', -46], ['templario', 0], ['barbaro', 48], ['pirata', 94]].forEach(([c, d]) => gente(q, c, 3, 0, cx + d, y + 16)); };
    },
    bosqueRubina(g, W, H) { // o acampamento à noite e alguém saindo do escuro
      let e = estrelas(W, H * 0.4, 90, 37); const y = Math.round(H * 0.54), cx = W >> 1; faixas(g, 0, y, W, ['#080c26', '#101c44', '#1c3058', '#2c4c68']); const livre = ceuLivre(g, W, H); lua(g, cx - 140, 54, 18); colinas(g, W, H, y - 26, 12, 0.02, '#12243c', '#2c4c60', 4); [-280, -214, -150, 120, 176, 236, 300].forEach((d, i) => por(g, 'k5_arvore' + (i % 2), cx + d, y - 2 + (i % 3) * 4, '#101c3c', 0.62)); R(g, '#1c3434', 0, y, W, H - y); for (let i = 0; i < 110; i++) R(g, i % 3 ? '#284444' : '#142828', (i * 53) % W, y + 3 + ((i * 17) % Math.max(1, H - y - 4)), 6, 1); por(g, 'c3_barraca1', cx - 150, y + 24, '#1c2c4c', 0.4); por(g, 'k5_mesaq', cx - 96, y + 52, '#3c2c40', 0.2); e = livre(e); const nv = nevoa(W, 50, '#8a90c8', 0.1, 34, 14);
      return (q, t) => { brilhar(q, e, t); luz(q, cx - 20, y + 20, 120 + Math.sin(t * 6) * 5, '#ff9a40', 0.42); por(q, 'hp_fogo1', cx - 20, y + 40); chama(q, cx - 20, y + 30, t, 1); nv(q, y - 30, t, 6); gente(q, 'rubina', 1, 0, cx + 76, y + 30, '#141c3c', 0.12); nv(q, y + 14, t, -4); };
    },
    // ---------- Capítulo 6: a vila queimada, a multidão na névoa e a fogueira do lado de fora ----------
    semNome(g, W, H) {
      const y = Math.round(H * 0.5), cx = W >> 1; faixas(g, 0, y, W, ['#3c4454', '#545c68', '#70767c', '#8e9090', '#a8a6a0']); ceuLivre(g, W, H); colinas(g, W, H, y - 22, 14, 0.014, '#5c6668', '#7c8482', 2); [-300, -236, 206, 268, 326].forEach((d, i) => por(g, 'k6_morta' + (i % 3), cx + d, y - 4, '#70767c', 0.35)); colinas(g, W, H, y - 2, 4, 0.02, '#475044', '#727a5e', 5);
      [['k6_padaria', -200, 8], ['k6_escola', 30, 2], ['k6_florista', 214, 10]].forEach(([k, d, a]) => por(g, k, cx + d, y + a, '#8c9890', 0.12)); por(g, 'k6_balanco', cx - 84, y + 30); for (let q = 0; q < H - y - 12; q++) R(g, q % 9 ? '#574c4a' : '#443b3c', Math.round(cx - 14 - q * 0.9 + Math.sin(q / 12) * 6), y + 12 + q, Math.round(28 + q * 1.8), 1); [-270, -226, -150, -118, 108, 146, 190, 262, 300].forEach((d, i) => por(g, 'k6_flor' + (i % 3), cx + d, y + 34 + (i % 4) * 9)); const n = nevoa(W, 46, '#d8d4dc', 0.09, 26, 7);
      return (q, t) => { gente(q, 'rubina', 1, 0, cx + 96, y + 46); ['barbaro', 'templario', 'paladina', 'anao', 'pirata'].forEach((c, i) => gente(q, c, 3, 0, cx - 44 + i * 23, y + 52 + (i % 2) * 7)); for (let i = 0; i < 16; i++) { const u = volta(t * 0.05 + i * 0.13, 1.1); R(q, i % 2 ? '#c8c4c4' : '#908c92', Math.round(u * (W + 40) - 20), Math.round(y - 60 + i * 9 + Math.sin(t * 1.4 + i) * 8), 2, 1); } n(q, y - 18, t, 4); n(q, y + 30, t * 1.3, 6); };
    },
    osQueFicaram(g, W, H) {
      let e = estrelas(W, H * 0.4, 80, 41); const y = Math.round(H * 0.52), cx = W >> 1; faixas(g, 0, y, W, ['#070620', '#141038', '#2a2454', '#443c74']); const livre = ceuLivre(g, W, H); lua(g, cx + 170, 52, 16); [['k6_padaria', -190], ['k6_escola', 176]].forEach(([k, d]) => por(g, k, cx + d, y, '#141034', 0.66)); por(g, 'k6_sino', cx + 96, y + 4, '#1c1640', 0.45); R(g, '#1c1a34', 0, y, W, H - y); for (let i = 0; i < 120; i++) R(g, i % 3 ? '#2a2848' : '#121024', (i * 53) % W, y + 4 + ((i * 17) % Math.max(1, H - y - 5)), 7, 1); e = livre(e);
      const tx = VA.cena && VA.cena.textures, n = tx && tx.exists('hp_ficaram') ? tx.get('hp_ficaram') : null, nv = nevoa(W, 60, '#7c70c0', 0.12, 38, 9), B = [['k6_sineta', -104], ['k6_piao', -62], ['k6_flauta', 62], ['k6_novelo', 104]];
      return (q, t) => { brilhar(q, e, t); if (n) { const fr = n.get(((t * 1.4) | 0) % 2 ? 5 : 0); q.imageSmoothingEnabled = false; q.drawImage(fr.source.image, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, Math.round(cx - fr.cutWidth / 2), Math.round(y + 14 - fr.cutHeight + Math.sin(t) * 2), fr.cutWidth, fr.cutHeight); } nv(q, y - 14, t, 6); B.forEach(([k, d], i) => { luz(q, cx + d, y + 30, 26 + Math.sin(t * 2 + i) * 3, '#ffd878', 0.5); por(q, k, cx + d, y + 46 + Math.sin(t * 1.5 + i) * 2); }); gente(q, (VA.estado && VA.estado.classe) || 'templario', 3, 0, cx, y + 56); };
    },
    foraDaVila(g, W, H) {
      let e = estrelas(W, H * 0.42, 100, 53); const y = Math.round(H * 0.47), cx = W >> 1; faixas(g, 0, y, W, ['#0a0e2a', '#1a2450', '#343c70', '#5c5484']); const livre = ceuLivre(g, W, H); lua(g, cx + 150, 48, 17); colinas(g, W, H, y - 20, 10, 0.02, '#16203c', '#34406c', 4); [['k6_casinha', -210], ['k6_ferraria', -96]].forEach(([k, d]) => por(g, k, cx + d, y - 2, '#1c2448', 0.6)); [80, 146, 214, 282].forEach((d, i) => por(g, 'k6_arvore' + (i % 2), cx + d, y + (i % 2) * 5, '#101c3c', 0.6)); R(g, '#22343a', 0, y, W, H - y); for (let i = 0; i < 110; i++) R(g, i % 3 ? '#2e444a' : '#18282e', (i * 53) % W, y + 3 + ((i * 17) % Math.max(1, H - y - 4)), 6, 1); por(g, 'c3_barraca1', cx - 120, y + 32, '#1c2c4c', 0.35); por(g, 'c3_barraca3', cx + 128, y + 30, '#1c2c4c', 0.35); [-250, -190, 200, 256].forEach((d, i) => por(g, 'k6_flor' + (i % 3), cx + d, y + 50 + (i % 2) * 12, '#241c44', 0.3)); e = livre(e);
      return (q, t) => { brilhar(q, e, t); luz(q, cx, y + 26, 126 + Math.sin(t * 6) * 5, '#ff9a40', 0.44); por(q, 'hp_fogo1', cx, y + 46); chama(q, cx, y + 36, t, 1); [['templario', -72, 2], ['anao', -44, 2], ['barbaro', 46, 1], ['rubina_s', 74, 1]].forEach(([c, d, k]) => gente(q, c, k, 0, cx + d, y + 48, '#2c2040', 0.1)); gente(q, 'paladina', 0, 0, cx - 18, y + 26, '#2c2040', 0.15); gente(q, 'pirata', 0, 0, cx + 20, y + 26, '#2c2040', 0.15); };
    },
    // ---------- Ato II ----------
    marAberto(g, W, H) {
      const y = Math.round(H * 0.5), cx = W >> 1; faixas(g, 0, y, W, ['#2f7cc4', '#5aa4dc', '#90c8ec', '#cce8f0', '#f4f4dc']); ceuLivre(g, W, H); luz(g, cx + 96, 44, 96, '#fffbe0', 0.45); circulo(g, cx + 96, 44, 17, '#fff6cc'); circulo(g, cx + 96, 44, 14, '#fffdf0');
      [[-150, 40, 44], [-60, 24, 30], [150, 78, 40], [-190, 92, 34], [30, 86, 24]].forEach(([dx, cy, k]) => { elipse(g, cx + dx, cy, k, 6, '#d8ecf4'); elipse(g, cx + dx - 6, cy - 4, k * 0.6, 8, '#ffffff'); elipse(g, cx + dx + 12, cy - 2, k * 0.5, 6, '#f4fbff'); });
      const im = VA.arte.objetos.k3_navio; R(g, '#2a74b0', 0, y, W, H - y); const gv = [[-104, 0], [-70, 16], [92, 10]];
      return (q, t) => { gv.forEach(([dx, dy], i) => { const n = 'hp_gaivota_' + (1 + (Math.floor(t * 6 + i) % 2)), s = VA.arte.objetos[n]; if (s) q.drawImage(s, Math.round(cx + dx + Math.sin(t * 0.4 + i) * 16), Math.round(H * 0.18 + dy + Math.sin(t * 1.3 + i) * 5)); }); onda(q, W, H, y + 2, 2, 0.045, 1.2, '#3a86c0', '#b8e0ee', t); onda(q, W, H, y + 14, 3, 0.036, 1.5, '#2e74b0', '#8cc4e4', t + 1); const by = y + 40 + Math.sin(t * 1.1) * 4; q.save(); q.translate(cx - 26, Math.round(by)); q.rotate(Math.sin(t * 0.8) * 0.035); q.imageSmoothingEnabled = false; q.drawImage(im, -(im.width >> 1), -im.height); q.restore(); onda(q, W, H, y + 28, 4, 0.03, 1.9, '#2464a0', '#74b4dc', t + 3); for (let i = 0; i < 12; i++) R(q, '#eefaff', Math.round(cx - 96 + i * 12 + Math.sin(t * 3 + i) * 4), Math.round(y + 29 + Math.sin(t * 2 + i * 2) * 2), 7, 2); onda(q, W, H, y + 48, 5, 0.024, 2.3, '#1c5490', '#5a9ccc', t + 5); };
    },
    mercadoMar(g, W, H) {
      let e = estrelas(W, H * 0.4, 70, 19); const y = Math.round(H * 0.56), cx = W >> 1; faixas(g, 0, y, W, ['#1c2460', '#3c3c84', '#7c5490', '#d07c84', '#f8b880']); const livre = ceuLivre(g, W, H); R(g, '#24487c', 0, y, W, H - y); luz(g, cx, y - 20, 120, '#ffc870', 0.3);
      [['k4_casa0', -150, 0], ['k4_casa1', 150, 0], ['k4_casa2', -250, 4], ['k4_casa0', 250, 4]].forEach(([k, dx, dy]) => por(g, k, cx + dx, y + 8 + dy, '#3c3060', 0.34)); por(g, 'k4_mastro', cx, y + 14, '#3c3060', 0.16); e = livre(e);
      const B = [['k4_barca0', -110], ['k4_barca3', 0], ['k4_barca1', 110], ['k4_barca2', -220], ['k4_barca0', 220]];
      return (q, t) => { brilhar(q, e, t); onda(q, W, H, y + 6, 1.6, 0.05, 1.1, '#2c5890', '#8c8cb4', t); B.forEach(([k, dx], i) => { const s = VA.arte.objetos[k]; q.drawImage(s, Math.round(cx + dx - s.width / 2), Math.round(y + 44 + Math.sin(t * 1.3 + i * 1.4) * 2 - s.height)); }); onda(q, W, H, y + 38, 2.4, 0.04, 1.5, '#234a80', '#7480b4', t + 2); [[-110, 0], [0, 1], [110, 2], [-220, 3], [220, 4]].forEach(([dx, i]) => { q.globalAlpha = 0.35 + Math.sin(t * 3 + i) * 0.08; for (let k = 0; k < 7; k++) R(q, '#ffd080', Math.round(cx + dx - 12 + Math.sin(t * 2 + k + i) * 5), y + 46 + k * 5, 24 - k * 2, 1); q.globalAlpha = 1; }); };
    },
    tresSegundos(g, W, H) {
      const y = Math.round(H * 0.55), cx = W >> 1; faixas(g, 0, y, W, ['#3c404c', '#5a5e6c', '#80848e', '#a8acb4', '#c8ccd0']); R(g, '#565c6a', 0, y, W, H - y); luz(g, cx, y - 60, 130, '#e8ecf0', 0.3); const im = VA.arte.objetos.k3_navio; onda(g, W, H, y + 2, 3, 0.04, 0, '#6a7080', '#c4c8d0', 1); g.save(); g.translate(cx - 10, y + 34); g.rotate(-0.09); g.imageSmoothingEnabled = false; const p = peca(im, '#6c7078', 0.72, 'k3cinza'); g.drawImage(p, -(p.width >> 1), -p.height); g.restore(); onda(g, W, H, y + 20, 5, 0.03, 0, '#565c6a', '#a4a8b4', 3); onda(g, W, H, y + 42, 6, 0.022, 0, '#444a58', '#8c92a0', 5);
      const r = VA.rng(12); for (let i = 0; i < 60; i++) { const a = -Math.PI * r(), d = 60 + r() * 100; R(g, '#eef0f4', Math.round(cx + Math.cos(a) * d * 1.2), Math.round(y + 14 + Math.sin(a) * d * 0.7), 2 + (r() * 2 | 0), 2 + (r() * 3 | 0)); }
      return (q, t) => { const k = t % 3.4, f = k < 0.18 || (k > 0.36 && k < 0.54) ? 1 : 0; const l = q.createRadialGradient(cx, y - 24, 2, cx, y - 24, 46); l.addColorStop(0, `rgba(240,70,60,${0.35 + f * 0.5})`); l.addColorStop(1, 'rgba(240,70,60,0)'); q.fillStyle = l; q.fillRect(cx - 50, y - 74, 100, 100); };
    },
    cobranca(g, W, H) {
      let e = estrelas(W, H * 0.46, 110, 31); const y = Math.round(H * 0.6), cx = W >> 1; faixas(g, 0, y, W, ['#060a20', '#0c1434', '#142250', '#1f3870', '#2c5490']); const livre = ceuLivre(g, W, H); lua(g, cx - 130, 48, 20, ['#a8b8d8', '#c8d4ec', '#eef4ff', '#b4c4e0']); e = livre(e); R(g, '#10264c', 0, y, W, H - y);
      const tx = VA.cena && VA.cena.textures, fr = tx && tx.exists('hp_mao') ? tx.get('hp_mao').get(0) : null, im = VA.arte.objetos.k3_navio, nv = peca(im, '#16264c', 0.42, 'k3noite');
      return (q, t) => { brilhar(q, e, t); q.imageSmoothingEnabled = false; if (fr) q.drawImage(fr.source.image, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, Math.round(cx + 36 + Math.sin(t * 0.6) * 5), Math.round(y - 214 + Math.sin(t * 0.9) * 5), fr.cutWidth, fr.cutHeight); onda(q, W, H, y + 6, 2, 0.045, 1.1, '#183664', '#5a8cc0', t); q.save(); q.translate(cx - 80, Math.round(y + 40 + Math.sin(t * 1.1) * 3)); q.rotate(Math.sin(t * 0.8) * 0.04 - 0.04); q.drawImage(nv, -(nv.width >> 1), -nv.height); q.restore(); onda(q, W, H, y + 28, 4, 0.032, 1.6, '#132c56', '#4878ac', t + 2); onda(q, W, H, y + 48, 5, 0.024, 2, '#0c1f42', '#345e94', t + 4); };
    },
    terraFirme(g, W, H, fim) {
      const y = Math.round(H * 0.44), cx = W >> 1; faixas(g, 0, y, W, fim ? ['#4c8ccc', '#7cb4e0', '#b4d8ec', '#f0f0dc'] : ['#48407c', '#a0608c', '#f09080', '#fcd8a0']); ceuLivre(g, W, H); luz(g, cx + 90, y - 8, 120, '#ffe8b0', 0.5); circulo(g, cx + 90, y - 10, 20, '#fff0c0'); R(g, fim ? '#3c84b4' : '#7c6494', 0, y, W, H - y);
      const mar = fim ? ['#4c94bc', '#c4e8f0'] : ['#a47898', '#fcd0a8'], at = Math.round(H * 0.62), s = fim ? ['#d8c49c', '#ecdcb8', '#bca47c'] : ['#c89c80', '#e4bc94', '#a47868'];
      return (q, t) => { onda(q, W, H, y + 3, 1.6, 0.05, 1, mar[0], mar[1], t); onda(q, W, H, y + 18, 2.4, 0.04, 1.3, mar[0], mar[1], t + 2); const r = Math.round(at - 6 + Math.sin(t * 0.8) * 4); onda(q, W, H, r, 3, 0.03, 0.6, '#f4f4ec', '#ffffff', t); R(q, s[0], 0, at + 2, W, H - at); R(q, s[1], 0, at + 2, W, 3); for (let i = 0; i < 40; i++) R(q, i % 2 ? s[1] : s[2], (i * 73) % W, at + 12 + ((i * 29) % Math.max(8, H - at - 14)), 5, 1); const a = VA.arte.objetos.k4_metade0, b = VA.arte.objetos.k4_metade1; q.drawImage(a, cx - 176, at + 30 - a.height); q.drawImage(b, cx + 40, at + 38 - b.height); };
    },
    colheita(g, W, H) {
      let e = estrelas(W, H * 0.4, 80, 27); const y = Math.round(H * 0.47), cx = W >> 1; faixas(g, 0, y + 14, W, ['#1a1040', '#342058', '#643468', '#a85470', '#e08a68', '#f8c880']); const livre = ceuLivre(g, W, H); lua(g, cx + 128, Math.round(H * 0.24), Math.round(H * 0.11), ['#e8a868', '#f8cc88', '#fff0bc', '#ecb878']);
      colinas(g, W, H, y - 6, 12, 0.026, '#58305e', '#c87078', 2); rua(g, W, y + 6, [['v_cabana2', -264], ['v_cabana1', -168], ['v_cabana3', -72], ['v_cabana4', 24], ['v_cabana5', 262]], '#2e1848', 0.66, true); e = livre(e); colinas(g, W, H, y + 9, 4, 0.03, '#6a4048', '#d89060', 5);
      const r = VA.rng(44), tr = []; for (let l = 0; l < (H - y) / 9; l++) for (let x = 0; x < W; x += 3) tr.push([x + ((r() * 3) | 0), y + 14 + l * 9 + ((r() * 5) | 0), 7 + Math.min(l, 6) * 1.5 + ((r() * 3) | 0), l, r()]);
      const f = graos(W, H * 0.8, 20, 51, (q, x, yy, k, fz, t) => { q.globalAlpha = 0.5 + Math.sin(t * 2 + fz) * 0.5; R(q, '#fff0b0', volta(x + t * 5, W) | 0, (yy + Math.sin(t + fz) * 5) | 0); q.globalAlpha = 1; });
      const esp = (q, t) => { const x = cx + 122, b = y + 32; R(q, '#3a2030', x - 1, b - 36, 3, 36); R(q, '#3a2030', x - 15, b - 27, 31, 2); for (let k = 0; k < 13; k++) R(q, k % 4 ? '#7a3a48' : '#8e4a54', x - 6 - (k >> 2), b - 28 + k, 13 + (k >> 1), 1); circulo(q, x + 1, b - 33, 4, '#d8a868'); R(q, '#4a2a3a', x - 6, b - 38, 15, 2); R(q, '#4a2a3a', x - 3, b - 42, 9, 4); R(q, '#3a2030', x - 1, b - 33, 2, 1); R(q, '#3a2030', x + 3, b - 33, 2, 1); const v = (t * 0.3) % 1; q.globalAlpha = Math.sin(v * 3.14); const s = 3 + Math.round(v * 3), zx = x + 11 + Math.round(v * 6), zy = Math.round(b - 42 - v * 14); R(q, '#fff0d0', zx, zy, s, 1); for (let i = 0; i < s; i++) R(q, '#fff0d0', zx + s - 1 - i, zy + i); R(q, '#fff0d0', zx, zy + s - 1, s, 1); q.globalAlpha = 1; }; // o espantalho também cochila
      return (q, t) => { brilhar(q, e, t); tr.forEach(([x, yy, h, l, k], i) => { if (i && l === 1 && tr[i - 1][3] === 0) esp(q, t); const o = Math.round(Math.sin(x / 26 + t * 1.6 + l) * 1.5); R(q, l < 2 ? '#7a4a48' : l < 4 ? '#9a6440' : '#b4803c', x, yy - h + 3, 1, h); R(q, k > 0.5 ? '#f0c05c' : '#d89a48', x + o, yy - h, 1, 4); R(q, k > 0.8 ? '#ffe8a0' : '#e0a850', x + o + (k > 0.5 ? 1 : -1), yy - h + 1, 1, 2); }); f(q, t); };
    },
  };

  // ---------- molduras: o prólogo tem uma, o Ato I tem outra ----------
  const MOLDURAS = {
    prologo(g, W, H) {
      const [e, m, c, b] = ['#3a2210', '#8a6a2a', '#d9b25a', '#fbe6a4'], caixa = (i, cor) => { R(g, cor, i, i, W - i * 2, 1); R(g, cor, i, H - 1 - i, W - i * 2, 1); R(g, cor, i, i, 1, H - i * 2); R(g, cor, W - 1 - i, i, 1, H - i * 2); };
      caixa(4, e); caixa(5, c); caixa(6, m); caixa(7, e); caixa(10, m);
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, d]) => { const P = (x, y, w, h, cor) => R(g, cor, a ? W - x - w : x, d ? H - y - h : y, w, h); P(2, 2, 15, 15, e); P(3, 3, 13, 13, m); P(4, 4, 11, 11, e); P(3, 3, 13, 1, c); P(9, 5, 1, 9, c); P(5, 9, 9, 1, c); P(8, 8, 3, 3, b); P(17, 5, 12, 1, b); P(5, 17, 1, 12, b); P(17, 8, 7, 2, c); P(8, 17, 2, 7, c); P(26, 8, 2, 2, c); P(8, 26, 2, 2, c); });
    },
    // Ato II: uma corda dá a volta na tela e faz um nó em cada canto, com um anel de latão
    ato2(g, W, H) {
      const [e, m, c, b] = ['#0c2030', '#8a6238', '#c89c5c', '#f4dca0'], [te, tb] = ['#1c5864', '#7cdce0'];
      const fio = (x, y, k) => { const q = k % 5; R(g, e, x - 1, y - 1, 3, 3); return q < 1 ? m : q < 3 ? c : b; };
      for (let k = 0, x = 16; x < W - 16; x++, k++) [7, H - 8].forEach((y) => { const o = fio(x, y, k); R(g, e, x, y - 2, 1, 5); R(g, o, x, y - 1 + (k % 5 > 2 ? 1 : 0), 1, 2); R(g, k % 5 ? c : m, x, y, 1, 1); });
      for (let k = 0, y = 16; y < H - 16; y++, k++) [7, W - 8].forEach((x) => { R(g, e, x - 2, y, 5, 1); R(g, k % 5 < 1 ? m : k % 5 < 3 ? c : b, x - 1 + (k % 5 > 2 ? 1 : 0), y, 2, 1); R(g, k % 5 ? c : m, x, y, 1, 1); });
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, d]) => { const X = a ? W - 13 : 12, Y = d ? H - 13 : 12; circulo(g, X, Y, 11, e); circulo(g, X, Y, 10, m); circulo(g, X, Y, 9, c); circulo(g, X - 1, Y - 1, 8, b); circulo(g, X, Y, 7, e); circulo(g, X, Y, 6, te); circulo(g, X - 1, Y - 1, 3, tb); R(g, '#ffffff', X - 3, Y - 3, 2, 1); [[-10, 0], [10, 0], [0, -10], [0, 10]].forEach(([p, q]) => R(g, e, X + p, Y + q, 1, 1)); });
      [7, H - 8].forEach((y) => { const x = W >> 1; for (let k = -10; k <= 10; k++) { const h = 4 - Math.abs(Math.round(k / 3)); R(g, e, x + k, y - h - 1, 1, h * 2 + 3); } for (let k = -8; k <= 8; k++) { const h = 3 - Math.abs(Math.round(k / 3)); R(g, k % 4 === 0 ? m : c, x + k, y - h, 1, h * 2 + 1); R(g, b, x + k, y - h, 1, 1); } });
    },
    ato1(g, W, H) {
      const [e, m, c, b] = ['#1a1238', '#6a5a9c', '#b4a4e0', '#f4eeff']; const l = (i, cor, f) => { R(g, cor, f, i, W - f * 2, 1); R(g, cor, f, H - 1 - i, W - f * 2, 1); R(g, cor, i, f, 1, H - f * 2); R(g, cor, W - 1 - i, f, 1, H - f * 2); };
      l(5, e, 24); l(6, c, 24); l(7, e, 24); l(10, m, 30);
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, d]) => { const X = (x) => (a ? W - 1 - x : x), Y = (y) => (d ? H - 1 - y : y), P = (x, y, cor) => R(g, cor, X(x), Y(y)); // meia-lua no canto, com uma estrela dentro e as pontas da linha enroladas
        for (let y = 2; y < 25; y++) for (let x = 2; x < 25; x++) { const r = Math.hypot(x - 13, y - 13), q = Math.hypot(x - 17, y - 17); if (r < 11.4 && q >= 9.6) P(x, y, r > 10.3 || q < 10.5 ? e : x + y < 15 ? b : c); }
        [[17, 14], [17, 15], [17, 16], [17, 17], [17, 18], [17, 19], [17, 20], [14, 17], [15, 17], [16, 17], [18, 17], [19, 17], [20, 17]].forEach(([x, y]) => P(x, y, b)); [[16, 16], [18, 16], [16, 18], [18, 18]].forEach(([x, y]) => P(x, y, c));
        [[30, 6], [36, 6], [44, 6]].forEach(([k], i) => { for (let z = -1; z < 2; z++) { P(k, 6 + z, i ? c : b); P(k + z, 6, b); P(6 + z, k, i ? c : b); P(6, k + z, b); } }); });
      [[W >> 1, 6], [W >> 1, H - 7]].forEach(([x, y]) => { for (let k = -4; k <= 4; k++) { const w = 4 - Math.abs(k); R(g, e, x - w - 1, y + k, w * 2 + 3, 1); } for (let k = -3; k <= 3; k++) { const w = 3 - Math.abs(k); R(g, b, x - w, y + k, w * 2 + 1, 1); } });
    },
  };

  // o risco embaixo do título, com o brasão do capítulo no meio
  const BRASAO = {
    nevoa: ['#..#.#..#', '####.####', '.#######.', '..#####..', '..##.##..', '..#####..', '..#####..', '.###.###.', '.###.###.'],
    lobo: ['#.......#', '##.....##', '###...###', '#########', '#.#####.#', '#########', '.#######.', '..#####..', '...###...'],
    templo: ['....#....', '..#####..', '#########', '.#.#.#.#.', '.#.#.#.#.', '.#.#.#.#.', '.#.#.#.#.', '#########', '.........'],
    coracao: ['.........', '.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
    estrela: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.........'],
    lua: ['...####..', '.####....', '.###.....', '###......', '###......', '###......', '.###.....', '.####....', '...####..'],
    onda: ['...####..', '..######.', '.###..##.', '.##....#.', '###......', '###......', '####...##', '#########', '#########'],
    casa: ['....#....', '...###...', '..#####..', '.#######.', '#########', '.#######.', '.###.###.', '.###.###.', '.###.###.'],
  };
  function risco(c, nome, ato) {
    c.width = 171; c.height = 13; const g = c.getContext('2d'), [m, k, b] = ato === 'ato2' ? ['#2c7480', '#6cc8d0', '#e8fffa'] : ato === 'ato1' ? ['#6a5a9c', '#b4a4e0', '#f4eeff'] : ['#8a6a2a', '#d9b25a', '#fbe6a4'];
    for (let x = 0; x < 76; x++) { const cor = x < 18 ? m : x < 60 ? k : b; if (x > 10 || x % 2) { R(g, cor, x, 6); R(g, cor, 170 - x, 6); } } [[70, 6], [100, 6], [62, 6], [108, 6]].forEach(([x, y], i) => { R(g, b, x, y - (i < 2 ? 2 : 1), 1, i < 2 ? 5 : 3); R(g, b, x - 1, y - 1, 3, 3); });
    BRASAO[nome].forEach((l, j) => [...l].forEach((q, i) => { if (q === '#') { R(g, 'rgba(10,6,20,0.8)', 82 + i, 3 + j); R(g, j < 3 ? b : k, 81 + i, 2 + j); } }));
  }

  // ---------- qual tela é de qual momento ----------
  // [começo do título, começo do subtítulo, pintura, extra, brasão, parte do jogo, textos (alto, grande, baixo)]
  const DOIS = (t, s) => { const [a, b] = t.split(': '); return [`${a} · ${b}`, s, '']; }, SOB = (t, s) => [t, s, ''], SOBRE = (t, s) => ['', t, s], P = 'prologo', A1 = 'ato1', A2 = 'ato2';
  const HERO = [['Thomas', 'hpThomas', 'templo'], ['Celeste', 'hpCeleste', 'estrela'], ['Ragnar', 'hpRagnar', 'lobo'], ['Jack', 'hpJack', 'lua'], ['Tokinho', 'hpTokinho', 'casa']];
  const TELAS = [
    // histórias de personagem: abertura, partes 2 e 3, despedida
    ...HERO.flatMap(([n, c, b]) => [[new RegExp('^(História de ' + n + '|' + n + ' ·)'), 0, c, 0, b, P, SOB], [new RegExp('^Fim da história de ' + n), 0, c, 1, b, P, SOB]]),
    [/^Prólogo: Capítulo 1/, 0, 'nevoa', 0, 'nevoa', P, DOIS],
    [/^Fim do Capítulo 1/, /Lobos de Riverwood/, 'nevoa', 1, 'nevoa', P, SOBRE],
    [/^Prólogo: Capítulo 2/, 0, 'lobos', 0, 'lobo', P, DOIS],
    [/^Parte 2/, 0, 'estrada', 0, 'lobo', P, (t, s) => ['Capítulo 2 · Parte 2', s, '']],
    [/^Ao anoitecer/, 0, 'acampamento', 0, 'lobo', P, SOB],
    [/^Amanhecer/, 0, 'estrada', 1, 'lobo', P, SOB],
    [/^Parte 4/, 0, 'toca', 0, 'lobo', P, (t, s) => ['Capítulo 2 · Parte 4', t.split(': ')[1], s]],
    [/^Fim do Capítulo 2/, /hora parada/, 'chronos', 0, 'lua', A1, SOBRE],
    [/^Fim do Capítulo 2/, /Templo/, 'lobos', 1, 'lobo', P, SOBRE],
    [/^Prólogo: Capítulo 3/, 0, 'templo', 0, 'templo', P, DOIS],
    [/^Fim do Capítulo 3/, /mar aberto/, 'zarpar', 1, 'estrela', A1, SOBRE],
    [/^Três horas da madrugada/, 0, 'minuto', 0, 'lua', A1, SOB],
    [/^Três horas e um minuto/, 0, 'manha', 0, 'estrela', A1, SOB],
    [/^A floresta dos navios/, 0, 'yorland', 0, 'estrela', A1, SOB],
    [/./, /^A primeira viagem/, 'zarpar', 0, 'estrela', A1, SOB],
    [/^Fim do Capítulo 3/, /Coração/, 'templo', 1, 'templo', P, SOBRE],
    [/^Prólogo: Capítulo 4/, 0, 'mar', 0, 'coracao', P, DOIS],
    [/^Porto Cinza/, 0, 'porto', 0, 'coracao', P, SOBRE],
    [/^Tryburg/, 0, 'cais', 0, 'coracao', P, SOBRE],
    [/^Epílogo/, 0, 'taverna', 0, 'casa', P, SOBRE],
    [/^Fim do Prólogo/, 0, 'alvorada', 0, 'estrela', P, SOB],
    [/^De volta a hoje/, 0, 'taverna', 1, 'casa', A1, SOBRE],
    [/^Ato I:/, /Capítulo 2/, 'serpiah', 0, 'lua', A1, (t, s) => { const [c, n] = s.split(': '); return [`${t} · ${c}`, n, '']; }],
    [/^Ato I:/, /Capítulo 3/, 'horaParada', 0, 'lua', A1, (t, s) => { const [c, n] = s.split(': '); return [`${t} · ${c}`, n, '']; }],
    [/^A chuva cai/, 0, 'camas', 0, 'casa', A1, SOB],
    [/^Siga as bandeiras/, 0, 'evergard', 0, 'estrela', A1, SOB],
    [/^A estrada de volta/, 0, 'chronos', 1, 'lua', A1, SOB],
    [/^Ato I:/, 0, 'sono', 0, 'lua', A1, (t, s) => { const [c, n] = s.split(': '); return [`${t} · ${c}`, n, '']; }],
    [/^Naquela noite/, 0, 'jantar', 0, 'casa', A1, SOB],
    [/^Fim do Capítulo 1/, /colheita/, 'colheita', 0, 'lua', A1, SOBRE],
    [/^Ato II:/, /Capítulo 4/, 'marAberto', 0, 'onda', A2, (t, s) => { const [c, n] = s.split(': '); return [`${t} · ${c}`, n, '']; }],
    [/^Ato II:/, /Capítulo 5/, 'abadir', 0, 'onda', A2, (t, s) => { const [c, n] = s.split(': '); return [`${t} · ${c}`, n, '']; }],
    [/^O Campo sem Cor/, 0, 'semCor', 0, 'estrela', A2, SOB],
    [/^A Sala dos Retratos/, 0, 'retratos', 0, 'casa', A2, SOB],
    [/^A Noite que Pinga/, 0, 'noitePinga', 0, 'lua', A2, SOB],
    [/^O Retrato Final/, 0, 'retratoFinal', 0, 'coracao', A2, SOB],
    [/^Fim do Capítulo 5/, 0, 'bosqueRubina', 0, 'lua', A2, SOBRE],
    [/^Ato II:/, /Capítulo 6/, 'semNome', 0, 'coracao', A2, (t, s) => { const [c, n] = s.split(': '); return [`${t} · ${c}`, n, '']; }],
    [/^Os Que Ficaram/, 0, 'osQueFicaram', 0, 'lua', A2, SOB],
    [/^Fim do Capítulo 6/, 0, 'foraDaVila', 0, 'lua', A2, SOBRE],
    [/^A Ilha do Mercado/, 0, 'mercadoMar', 0, 'onda', A2, SOB],
    [/^Três segundos/, 0, 'tresSegundos', 0, 'coracao', A2, SOB],
    [/^A cobrança/, 0, 'cobranca', 0, 'onda', A2, SOB],
    [/^Terra firme/, 0, 'terraFirme', 0, 'onda', A2, SOB],
    [/^Fim do Capítulo 4/, /tinta/, 'terraFirme', 1, 'onda', A2, SOBRE],
  ];
  // quantos pixels de altura cada pintura precisa, no mínimo (cidades e navios pedem mais espaço)
  const ALTURA = { hpThomas: 250, hpCeleste: 240, hpRagnar: 235, hpJack: 300, hpTokinho: 230, nevoa: 270, templo: 200, mar: 330, porto: 330, cais: 270, taverna: 270, sono: 300, jantar: 215, colheita: 260, serpiah: 272, camas: 276, evergard: 300, chronos: 262, horaParada: 356, minuto: 240, manha: 356, yorland: 300, zarpar: 290, marAberto: 320, mercadoMar: 300, tresSegundos: 330, cobranca: 360, terraFirme: 330, abadir: 330, semCor: 300, retratos: 300, noitePinga: 320, retratoFinal: 330, bosqueRubina: 300, semNome: 320, osQueFicaram: 330, foraDaVila: 300 };
  C.TELAS = TELAS; C.CENAS = CENAS;
  C.achar = (t, s) => TELAS.find(([a, b]) => a.test(t) && (!b || b.test(s || ''))) || null;

  // ---------- mostrar ----------
  let anda = 0;
  C.parar = () => { cancelAnimationFrame(anda); anda = 0; };
  C.montar = function (el, titulo, sub) {
    C.parar();
    const q = C.achar(titulo, sub) || [0, 0, 'alvorada', 0, 'estrela', VA.estado && VA.estado.flags && VA.estado.flags.prologo ? A1 : P, SOBRE], [alto, grande, baixo] = q[6](titulo, sub || '');
    el.innerHTML = '<canvas id="cartao-arte"></canvas><canvas id="cartao-moldura"></canvas><div class="cartao-texto"><p id="cartao-alto"></p><h1 id="cartao-titulo"></h1><canvas id="cartao-risco"></canvas><p id="cartao-sub"></p></div>';
    el.dataset.ato = q[5]; const T = (id, v) => { const n = document.getElementById(id); n.textContent = v; n.hidden = !v; n.classList.toggle('longo', v.length > 21); }; T('cartao-alto', alto); T('cartao-titulo', grande); T('cartao-sub', baixo); risco(document.getElementById('cartao-risco'), q[4], q[5]);
    // pixel sempre inteiro na tela do aparelho, para nada ficar torto
    const dpr = window.devicePixelRatio || 1, medir = (id, alt) => {
      const S = Math.max(1, Math.floor(Math.min(innerHeight / alt, innerWidth / (alt * 1.4)) * dpr)) / dpr, c = document.getElementById(id);
      c.width = Math.ceil(innerWidth / S); c.height = Math.ceil(innerHeight / S); c.style.width = c.width * S + 'px'; c.style.height = c.height * S + 'px'; return c;
    };
    const cv = medir('cartao-arte', ALTURA[q[2]] || 172), g = cv.getContext('2d'), W = cv.width, H = cv.height, mo = medir('cartao-moldura', 172);
    g.imageSmoothingEnabled = false; MOLDURAS[q[5]](mo.getContext('2d'), mo.width, mo.height);
    const fundo = tela(W, H); let mexe = null;
    try { mexe = CENAS[q[2]](fundo.g, W, H, q[3]); } catch (e) { console.error('[VANAE] tela de capítulo', q[2], e); }
    const sombra = fundo.g.createLinearGradient(0, H * 0.56, 0, H * 0.8); const cor = q[5] === A2 ? '4,16,30' : q[5] === A1 ? '14,8,34' : '16,9,8'; sombra.addColorStop(0, `rgba(${cor},0)`); sombra.addColorStop(1, `rgba(${cor},0.86)`);
    const t0 = performance.now(); let ultimo = -99;
    const quadro = (agora) => {
      anda = requestAnimationFrame(quadro); if (agora - ultimo < 66) return; ultimo = agora; // 15 quadros por segundo bastam e poupam o celular
      g.drawImage(fundo.c, 0, 0); try { if (mexe) mexe(g, Math.max(0, agora - t0) / 1000 + 2); } catch (e) { console.error('[VANAE] tela de capítulo', q[2], e); mexe = null; }
      g.globalAlpha = 1; g.fillStyle = sombra; g.fillRect(0, 0, W, H);
    };
    quadro(t0);
  };
})();
