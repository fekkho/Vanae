// VANAE — os dois minigames de tela cheia do Capítulo 4:
// as estrelas vistas pela luneta do Elói e a travessia de navio de Porto Cinza até Tryburg.
(function () {
  const VA = window.VA, E = VA.enigmas, K = E.kit, A = VA.arte34;
  const { R, linha, circulo, elipse, tela } = VA.desenho;
  const { bola, bloco, obj, tom, capsula, PEN, MAD, OURO, NEVE } = A;
  const ruido = VA.pintor.ruido, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mistura = (a, b, k) => a + (b - a) * k;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const entre = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mistura(v, y[i], k))).join(',')})`; };

  // céu pontilhado com nuvens (pintado uma vez)
  function pintaCeu(w, h, p, nuvem, semente, corte) {
    const { c, g } = tela(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = ruido(x + semente * 40, y * 2.3, 46, semente) * 0.6 + ruido(x, y * 2.6, 17, semente + 1) * 0.4, k = y / h;
      R(g, n > corte ? tom(nuvem, (n - corte) * 2.6 + k * 0.35, x, y) : tom(p, k * 0.9 + (n - 0.5) * 0.12, x, y), x, y);
    }
    return c;
  }

  // ==================== As estrelas do Elói ====================
  const dentroPoli = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
  function vulto(qual) { // o desenho que aparece quando a constelação fica pronta
    const { c, g } = tela(212, 140), eli = (x, y, cx, cy, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1;
    const F = {
      peixe: (x, y) => eli(x, y, 120, 70, 54, 30) || dentroPoli([[74, 70], [32, 32], [46, 70], [32, 108]], x, y) || dentroPoli([[100, 44], [124, 24], [140, 46]], x, y),
      navio: (x, y) => dentroPoli([[38, 84], [176, 84], [148, 118], [62, 118]], x, y) || dentroPoli([[100, 18], [100, 78], [52, 78]], x, y) || dentroPoli([[108, 18], [152, 76], [108, 78]], x, y) || (x > 101 && x < 107 && y > 14 && y < 86),
      coracao: (x, y) => eli(x, y, 74, 50, 36, 30) || eli(x, y, 138, 50, 36, 30) || dentroPoli([[42, 62], [170, 62], [106, 126]], x, y),
    }[qual];
    for (let y = 0; y < 140; y++) for (let x = 0; x < 212; x++) if (F(x, y)) { const borda = !F(x - 2, y) || !F(x + 2, y) || !F(x, y - 2) || !F(x, y + 2); g.fillStyle = borda ? 'rgba(200,226,255,0.75)' : `rgba(110,150,236,${0.16 + ruido(x, y, 12, 4) * 0.22})`; g.fillRect(x, y, 1, 1); }
    if (qual === 'peixe') { circulo(g, 152, 62, 4, '#fff4c0'); circulo(g, 153, 62, 2, '#24346e'); }
    return c;
  }
  E.constelacao = function (qual) {
    const F = E.FIG[qual], r = VA.rng(qual.length * 7), fig = vulto(qual);
    let W = 480, H = 260, k = 1.4, ox = 0, oy = 0, fundo = null, estrelas = [], feito = [], no = -1, cur = 0, t = 0, falha = 0, trav = 0, brilho = 0, cad = null;
    const usada = (a, b) => feito.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), liga = (a, b) => F.l.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    const pt = (i) => [Math.round(ox + F.n[i][0] * k), Math.round(oy + F.n[i][1] * k)];
    function escolhe(q, arrasta) {
      if (no < 0) { no = q; VA.sfx('sino', { f: 520, vol: 0.5 }); return; }
      if (q === no) { if (!arrasta && !feito.length) no = -1; return; }
      if (!liga(no, q) || usada(no, q)) { if (!arrasta) VA.sfx('negado'); return; }
      feito.push([no, q]); no = q; VA.sfx('sino', { f: 440 + feito.length * 48, vol: 0.7 });
      if (feito.length === F.l.length) return K.venceu(j, 2600);
      if (!F.l.some(([a, b]) => (a === q || b === q) && !usada(a, b))) { falha++; trav = 900; VA.sfx('errou'); }
    }
    // telhados de Porto Cinza, o castelo ao longe e a varanda de latão da cúpula
    function cenario() {
      fundo = pintaCeu(W, H, ['#070a22', '#0d1338', '#18215a', '#2a3a86', '#4c60ae'], ['#141b4a', '#202b68', '#324088', '#4c5ca8', '#7a88cc'], 3, 0.6); const g = fundo.getContext('2d');
      for (let i = 0; i < W * 0.9; i++) { const x = r() * W, y = (0.12 + r() * 0.3) * H + x * 0.22 - W * 0.04; R(g, ['#8a9ae0', '#c8d4ff', '#5a6abc'][i % 3], x, y); } // via láctea
      const lx = Math.round(W * 0.88), ly = Math.round(H * 0.2); bola(g, lx, ly, 17, 17, ['#a8a0b8', '#ccc4cc', '#e8e0d4', '#f8f2e0', '#ffffff'], 6); [[-6, -4, 3], [4, 5, 4], [6, -6, 2]].forEach(([a, b, q]) => circulo(g, lx + a, ly + b, q, '#d4ccc8'));
      const B = H - 14; for (let x = 0; x < W; x++) { const h = 20 + ruido(x, 1, 34, 7) * 26; R(g, '#10173c', x, B - h, 1, h + 14); R(g, '#7488c4', x, B - h, 1, 1 + (x % 3 ? 1 : 0)); } // morros
      const casas = (yb, cor, neve, s) => { const q = VA.rng(s); for (let x = -8; x < W;) { const w = 16 + (q() * 14 | 0), h = 16 + (q() * 16 | 0); R(g, cor, x, yb - h, w, h + 20); for (let i = 0; i < 4; i++) { const l = w - i * 5; R(g, cor, x + ((w - l) >> 1), yb - h - 3 - i * 3, l, 3); R(g, neve, x + ((w - l) >> 1), yb - h - 4 - i * 3, 3, 1); R(g, neve, x + ((w + l) >> 1) - 3, yb - h - 4 - i * 3, 3, 1); } if (q() < 0.8) R(g, '#ffb84c', x + 4, yb - h + 5, 3, 4); if (q() < 0.5) R(g, '#ffd070', x + w - 7, yb - h + 5, 3, 4); x += w + 1; } };
      const cx = Math.round(W * 0.2); [[0, 62, 11], [-24, 48, 8], [24, 48, 8], [-42, 38, 7], [42, 38, 7]].forEach(([d, h, l]) => { R(g, '#1a2350', cx + d - l, B - h, l * 2, h + 10); for (let i = 0; i < l * 2.2; i++) { const s = Math.round(i / 2.2) + 1; R(g, '#26326c', cx + d - s, B - h - l * 2.2 + i, s * 2, 1); if (i > 3) R(g, '#c8d8f4', cx + d - s, B - h - l * 2.2 + i, Math.max(1, s >> 1), 1); } R(g, '#ffc45c', cx + d - 1, B - h + 7, 3, 5); });
      casas(B + 2, '#141c46', '#c8d8f4', 4); casas(B + 14, '#0c1230', '#93a6d8', 9);
      for (let x = 0; x < W; x++) { R(g, '#5a3416', x, H - 9, 1, 9); R(g, '#e6b64c', x, H - 9); R(g, '#8a5820', x, H - 8, 1, 2); if (x % 26 === 6) { bola(g, x, H - 13, 3, 3, A.LAT); } } // parapeito
    }
    const j = { cheia: true, w: W, h: H, titulo: F.nome, sub: 'Ligue todas as estrelas num traço só, sem passar duas vezes na mesma linha.', sair: 'Largar a luneta', escolhe,
      medir(w, h) { W = w; H = h; k = Math.min((W - 24) / 212, (H - 66) / 140); ox = Math.round((W - 212 * k) / 2); oy = Math.round((H - 40 - 140 * k) / 2 + 8); cenario(); estrelas = Array.from({ length: Math.round(W / 4) }, () => [(r() * W) | 0, (r() * H * 0.8) | 0, r(), r() * 6]); },
      ini() { VA.sfx('pagina'); },
      quadro(dt, p, s, m) {
        t += dt; if (trav > 0) { trav -= dt; if (trav <= 0) { feito = []; no = -1; } return; }
        const d = p.esq ? [-1, 0] : p.dir ? [1, 0] : p.cima ? [0, -1] : p.baixo ? [0, 1] : null;
        if (d) { let mel = -1, md = 1e9; F.n.forEach(([x, y], i) => { if (i === cur) return; const dx = x - F.n[cur][0], dy = y - F.n[cur][1], a = dx * d[0] + dy * d[1], b = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if (a > 4 && a + b * 1.6 < md) { md = a + b * 1.6; mel = i; } }); if (mel >= 0) { cur = mel; VA.sfx('passar'); } }
        if (p.ok) escolhe(cur);
        if (m.baixo || m.novo) { const q = F.n.findIndex((_, i) => { const [x, y] = pt(i); return Math.hypot(m.x - x, m.y - y) < 11 * k; }); if (q >= 0 && (m.novo || q !== no)) { cur = q; escolhe(q, !m.novo); } }
        K.placar(`Linhas: ${feito.length}/${F.l.length}` + (falha > 1 ? ' · Dica: comece por uma estrela com número ímpar de linhas' : ''));
      },
      pinta(g, dt) {
        if (j.pronto) { t += dt; brilho = Math.min(1, brilho + dt / 900); }
        g.drawImage(fundo, 0, 0);
        estrelas.forEach(([x, y, q, f]) => { const v = Math.sin(t / 500 + f); if (q > 0.94) { R(g, '#ffffff', x - 1, y, 3, 1); R(g, '#ffffff', x, y - 1, 1, 3); if (v > 0.4) { R(g, '#a8c0ff', x - 2, y, 5, 1); R(g, '#a8c0ff', x, y - 2, 1, 5); } } else if (v > -0.7 + q) R(g, q > 0.6 ? '#dbe4ff' : '#7f8fd0', x, y); });
        if (!cad && Math.random() < dt / 5000) cad = { x: Math.random() * W * 0.7, y: 10 + Math.random() * H * 0.25, v: 0 };
        if (cad) { cad.v += dt / 700; for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,255,255,${(1 - i / 14) * (1 - cad.v)})`; g.fillRect(Math.round(cad.x + cad.v * 90 - i * 2), Math.round(cad.y + cad.v * 34 - i * 0.8), 2, 1); } if (cad.v >= 1) cad = null; }
        if (brilho) { g.globalAlpha = brilho * (0.75 + Math.sin(t / 240) * 0.2); g.drawImage(fig, ox, oy, Math.round(212 * k), Math.round(140 * k)); g.globalAlpha = 1; }
        F.l.forEach(([a, b]) => { const [x0, y0] = pt(a), [x1, y1] = pt(b), u = usada(a, b), n = Math.round(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i += u ? 1 : 5) { const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n); if (u) R(g, trav > 0 ? '#a83a4a' : '#3a64d0', x - 2, y - 2, 5, 5); else R(g, '#7484c8', x, y, 2, 1); } if (u) { linha(g, x0, y0, x1, y1, trav > 0 ? '#ff9a8a' : j.pronto ? '#ffe9a0' : '#e4f4ff'); linha(g, x0, y0 + 1, x1, y1 + 1, trav > 0 ? '#ff9a8a' : j.pronto ? '#ffc85c' : '#a8ccff'); const q = ((t / 700 + a * 0.3) % 1); R(g, '#ffffff', x0 + (x1 - x0) * q - 1, y0 + (y1 - y0) * q - 1, 3, 3); } });
        F.n.forEach((_, i) => { const [x, y] = pt(i), s = i === no ? 7 : 5, p = Math.sin(t / 260 + i) > 0.2 ? 2 : 0; for (const [q, al] of [[s + 6, 0.12], [s + 3, 0.2]]) { g.fillStyle = i === no ? `rgba(255,216,110,${al})` : `rgba(120,160,255,${al})`; for (let b = -q; b <= q; b++) { const l = Math.round(Math.sqrt(q * q - b * b)); g.fillRect(x - l, y + b, l * 2 + 1, 1); } } circulo(g, x, y, s - 2, i === no ? '#ffe08a' : '#cfe0ff'); R(g, '#ffffff', x, y - s - p, 1, (s + p) * 2 + 1); R(g, '#ffffff', x - s - p, y, (s + p) * 2 + 1, 1); circulo(g, x, y, 1, '#ffffff'); });
        if (!j.pronto) { const [x, y] = pt(cur); K.cursor(g, x - 10, y - 10, 21, 21); }
      } };
    return K.abrir(j);
  };

  // ==================== A travessia ====================
  const HEROIS = { templario: ['#c0c8d8', '#5a3a2a', '#a02c3a'], paladina: ['#e8e4f0', '#e8d070', '#c8a050'], barbaro: ['#7a5a3a', '#e0a040', '#8a6440'], pirata: ['#d8d0c0', '#241a1c', '#7a2440'], anao: ['#6a7490', '#a8482a', '#c8a050'] };
  function navioMar(f, classe) { // visto de lado, proa para a direita; velas em 3 poses de vento
    return obj(124, 108, (g) => {
      const M = ['#3e2218', '#5e3824', '#824f30', '#a86c40', '#d29a5c'], vela = ['#a08c70', '#c4b290', '#e2d6ba', '#f4ecd8', '#fffdf4'];
      [[44, 6], [78, 12]].forEach(([x, y]) => { R(g, M[0], x, y, 4, 76 - y); R(g, M[3], x + 1, y, 1, 76 - y); });
      linha(g, 104, 70, 122, 56, M[3]); linha(g, 104, 71, 122, 57, M[1]); linha(g, 80, 14, 118, 58, '#7a6a58'); linha(g, 46, 8, 12, 66, '#7a6a58'); linha(g, 46, 8, 80, 14, '#7a6a58');
      const pano = (x, y, l, h, b) => { for (let j = 0; j < h; j++) { const inch = Math.sin((j / h) * 3.14) * b, l2 = Math.round(l - j * 0.08); for (let i = -l2; i < l2; i++) { const u = (i + l2) / (2 * l2), px = Math.round(x + i + inch * (0.4 + u)); R(g, tom(vela, 0.34 + u * 0.5 + Math.sin((j / h) * 3.14) * 0.16 - (Math.round(i) % 9 === 0 ? 0.18 : 0), px, y + j), px, y + j, 2, 1); } } R(g, M[1], x - l - 2, y - 2, l * 2 + 4, 2); };
      pano(46, 12, 15, 16, 4 + f * 2); pano(46, 32, 20, 26, 6 + f * 2); pano(80, 18, 13, 14, 4 + f * 2); pano(80, 36, 17, 22, 5 + f * 2);
      const cx = 52 + 6 + f * 2; circulo(g, cx, 44, 5, OURO[2]); R(g, OURO[4], cx - 2, 41, 2, 2); // sol do correio na vela
      for (let i = 0; i < 12; i++) R(g, ['#d03a44', '#a82c38'][(i >> 2) % 2], 46 - i, 3 + Math.round(Math.sin(i / 2 + f * 2) * 1.4), 1, 5); // flâmula
      Object.keys(HEROIS).forEach((h, i) => { const [r, c, p] = HEROIS[h], x = h === classe ? 14 : 30 + i * 15, y = h === classe ? 48 : 60; bloco(g, x, y + 6, 7, 9, [p, p, r, r, '#ffffff']); R(g, '#e8bc98', x + 1, y + 1, 6, 6); R(g, c, x, y - 1, 7, 3); R(g, c, x, y, 2, 5); R(g, '#241a2c', x + 5, y + 3); });
      bola(g, 98, 69, 4, 3, ['#6a3a1a', '#8a5226', '#b87434', '#d8964c', '#f0b870']); circulo(g, 101, 65, 2, '#d8964c'); R(g, '#241a2c', 102, 64);
      for (let y = 0; y < 30; y++) { const e = Math.round(6 + y * 0.35 + (y > 20 ? (y - 20) ** 1.4 * 0.5 : 0)), d = Math.round(110 - y * 0.8 - (y > 18 ? (y - 18) ** 1.3 * 0.6 : 0)); for (let x = e; x < d; x++) R(g, tom(M, 0.62 - y / 62 - (y % 6 === 5 ? 0.22 : 0) + (x < e + 5 ? -0.12 : 0) + (ruido(x * 0.4, y * 2, 4, 3) > 0.75 ? 0.1 : 0), x, y), x, 72 + y); }
      R(g, M[4], 5, 71, 106, 2); R(g, OURO[2], 9, 78, 94, 2); R(g, OURO[4], 9, 78, 94, 1); for (let x = 30; x < 92; x += 14) { bloco(g, x, 83, 8, 7, M); R(g, '#1a1018', x + 1, 84, 6, 5); R(g, PEN[2], x + 2, 86, 5, 2); }
      bloco(g, 4, 62, 24, 18, M); [8, 17].forEach((x) => { R(g, OURO[1], x, 67, 7, 8); R(g, '#ffd070', x + 1, 68, 5, 6); R(g, '#fff4c8', x + 1, 68, 2, 3); }); R(g, M[4], 3, 61, 26, 2); R(g, '#2a1a18', 3, 52, 1, 9); circulo(g, 3, 50, 2, '#ffd070');
    }, '#1c1220');
  }
  function sprites(classe) {
    const s = { navio: [0, 1, 2].map((f) => navioMar(f, classe)) };
    const PD = ['#1c2038', '#323a58', '#4e5a7c', '#7886a4', '#b4c0d2'], GE = ['#5a8cc0', '#84b4dc', '#aed6f0', '#d6f0fc', '#ffffff'];
    s.pedra = [[50, 40], [40, 52], [62, 34]].map(([w, h], i) => obj(w + 6, h + 6, (g) => { bola(g, w * 0.5 + 3, h * 0.62 + 4, w * 0.48, h * 0.4, PD, 6); bola(g, w * (i % 2 ? 0.58 : 0.4) + 3, h * 0.42 + 3, w * 0.28, h * 0.4, PD, 5); bola(g, w * 0.72 + 3, h * 0.66 + 4, w * 0.2, h * 0.3, PD, 4); for (let x = 6; x < w; x += 2) if (ruido(x, i, 6, 3) > 0.5) R(g, '#4c7a5a', x, h * 0.86 + 2, 2, 2); }, '#12142a'));
    s.gelo = [[58, 56], [44, 42]].map(([w, h], i) => obj(w + 6, h + 6, (g) => { const P = [[4, h], [w * 0.16, h * 0.52], [w * 0.3, h * 0.6], [w * 0.48, 4], [w * 0.66, h * 0.36], [w * 0.8, h * 0.3], [w, h]]; for (let y = 0; y <= h; y++) for (let x = 0; x <= w + 3; x++) if (dentroPoli(P, x, y)) { const dir = x > w * 0.5 + (y - 4) * 0.12; R(g, tom(GE, (dir ? 0.34 : 0.8) - y / h * 0.25 + (ruido(x, y, 9, i + 2) - 0.5) * 0.4, x, y), x, y + 3); } }, '#2a5a8c'));
    s.gelo.push(s.pedra[0]);
    s.barril = obj(22, 22, (g) => { bloco(g, 4, 2, 14, 17, MAD); R(g, OURO[3], 4, 5, 14, 2); R(g, OURO[3], 4, 13, 14, 2); R(g, '#ffffff', 9, 8, 4, 4); R(g, '#d03a44', 10, 8, 2, 4); R(g, '#d03a44', 9, 9, 4, 2); });
    s.tabua = obj(46, 18, (g) => { capsula(g, 5, 12, 40, 7, 3, 3, MAD); capsula(g, 12, 6, 32, 13, 2.4, 2.4, MAD); R(g, PEN[3], 20, 8, 2, 2); });
    const T = ['#3a1c4a', '#5c2c64', '#84407e', '#b0609a', '#e09cc0'];
    s.tent = [0, 1, 2, 3].map((f) => obj(50, 78, (g) => { const h = [22, 44, 66, 66][f], cv = [0, 0.4, 1, -0.8][f]; let ax = 25, ay = 76; for (let i = 0; i <= h; i += 2) { const k = i / 66, x = 25 + Math.sin(k * 3.6) * 9 * cv + k * k * 13 * cv, y = 76 - i, r = 8.4 * (1 - k * 0.72); capsula(g, ax, ay, x, y, r, r, T); if (i % 6 === 0 && i > 4) circulo(g, Math.round(x - r * 0.55 * Math.sign(cv || 1)), y, Math.max(1, Math.round(r * 0.3)), '#f4c8dc'); ax = x; ay = y; } }, '#1e0e2c'));
    return s;
  }
  const FASES = [
    { nome: 'O mar de neve', ceu: ['#4a3a72', '#7a5488', '#b8768c', '#e8a48c', '#ffd4a0'], nuv: ['#3c3464', '#5c4a7c', '#86648e', '#b88a9c', '#e8b8ac'], corte: 0.56, mar: ['#24487e', '#2f5c96', '#3f76ae', '#6aa6d0', '#d4f0fa'] },
    { nome: 'A tempestade', ceu: ['#10142c', '#1a2142', '#283258', '#3c4870', '#586690'], nuv: ['#0c0f22', '#171c36', '#262e4c', '#3a4462', '#56617e'], corte: 0.4, mar: ['#101e42', '#182c58', '#233f72', '#3c6494', '#a8cce4'] },
    { nome: 'O olho lá embaixo', ceu: ['#0c0820', '#1a1036', '#2e1a52', '#4a2c70', '#6e4a94'], nuv: ['#0a0618', '#180e2e', '#2a1a46', '#422c62', '#64488a'], corte: 0.45, mar: ['#120e38', '#1e184e', '#302468', '#544094', '#b8a4ec'] },
  ];
  const FALAS = [[600, 'Proa para Tryburg! Cuidado com o gelo!'], [9000, 'Os barris com cruz vermelha consertam o casco.'], [21500, 'Tempestade! Quando a água brilhar, saia de perto: vai cair raio!'], [31000, 'Redemoinho! Não deixe ele puxar o navio!'], [42500, 'A água ficou roxa... Tem alguma coisa embaixo da gente.'], [52500, 'Luzes! É TRYBURG! Aguenta firme!']];

  E.travessia = function (o = {}) {
    const META = o.tempo || 62000, S = sprites(VA.estado.classe);
    let W = 480, H = 250, hz = 86, ceus = [], serra = null, costa = null, x = 110, y = 170, vx = 0, vy = 0, casco = 5, t = 0, rel = 0, marco = 0, inv = 1500, prox = 1500, seres = [], pingos = [], treme = 0, clarao = 0, dist = 0, sons = {}, ondas = [], falaAte = 0, iFala = 0, espuma = [], bateu = 0;
    const faseDe = () => Math.min(2, Math.floor((t / META) * 3)), larg = () => 30; // meia largura do casco na água
    const veloc = () => 92 + (t / META) * 62;
    const poe = (k, ex) => { const m = Object.assign({ k, x: W + 50, y: hz + 26 + Math.random() * (H - hz - 40), i: (Math.random() * 3) | 0, id: 0 }, ex); seres.push(m); return m; };
    function cria() {
      const f = faseDe(), q = Math.random(), mira = Math.random() < 0.45 ? lim(y + (Math.random() * 40 - 20), hz + 26, H - 12) : undefined, em = mira === undefined ? {} : { y: mira };
      if (q > 0.9) return poe('barril');
      if (f === 0) { if (q < 0.52) poe('gelo', em); else if (q < 0.74) poe('pedra', em); else poe('tabua', em); }
      else if (f === 1) { if (q < 0.34) poe('pedra', em); else if (q < 0.62) poe('raio', { x: lim(x + 20 + Math.random() * 90, 60, W - 30), y: lim(y + Math.random() * 50 - 25, hz + 26, H - 12) }); else if (q < 0.82) poe('redem'); else poe('tabua', em); }
      else if (q < 0.5) poe('tent', em); else if (q < 0.7) poe('pedra', em); else if (q < 0.84) poe('redem'); else poe('raio', { x: lim(x + 20 + Math.random() * 90, 60, W - 30), y: lim(y + Math.random() * 50 - 25, hz + 26, H - 12) });
    }
    function dano(n) { if (inv > 0) return; casco -= n || 1; inv = 1700; treme = 420; bateu = 260; VA.sfx('baque'); VA.sfx('ranger'); for (let i = 0; i < 16; i++) espuma.push({ x: x + (Math.random() * 50 - 20), y: y - 4, vx: Math.random() * 90 - 45, vy: -40 - Math.random() * 60, v: 700, c: i % 3 ? '#a86c40' : '#ffffff' }); if (casco <= 0) { t = marco; casco = 5; seres = []; inv = 2600; prox = 1500; clarao = 300; VA.sfx('errou'); fala('Quase! O navio recua um pouco e volta para a briga.'); } }
    const fala = (s) => { document.getElementById('eni-sub').textContent = s; falaAte = rel + 4600; };
    const bat = (n, ms, vol, pv) => { if (rel > (sons[n] || 0)) { sons[n] = rel + ms * (0.8 + Math.random() * 0.5); VA.sfx(pv || n, { vol }); } };

    const j = { cheia: true, w: W, h: H, titulo: 'A travessia', sub: 'Setas ou WASD para navegar. No toque, arraste o dedo.', sair: 'Voltar ao porto', estado: () => ({ t, casco, seres, x, y }), pular() { t = META; },
      medir(w, h) {
        const novo = w !== W || h !== H || !ceus.length; W = w; H = h; hz = Math.round(H * 0.34); if (!novo) return;
        ceus = FASES.map((f, i) => pintaCeu(W, hz + 2, f.ceu, f.nuv, i * 3 + 2, f.corte)); x = lim(x, 50, W * 0.55); y = lim(y, hz + 30, H - 12);
        const faixa = (alt, cor, neve, s) => { const { c, g } = tela(W * 2, 70); for (let a = 0; a < W * 2; a++) { const k = a / (W * 2), v = ruido(a, 0, 44, s) * (1 - k) + ruido(a - W * 2, 0, 44, s) * k, h2 = Math.round(8 + v * alt); for (let b = 0; b < h2; b++) R(g, b < 5 + (a % 3) && neve ? neve : cor, a, 70 - h2 + b); } return c; };
        serra = faixa(56, '#3c3a6c', '#dfe6fa', 5);
        { const { c, g } = tela(300, 80); for (let a = 0; a < 300; a++) { const h2 = Math.round(10 + ruido(a, 0, 30, 9) * 18 * Math.min(1, a / 60)); R(g, '#141030', a, 80 - h2, 1, h2); } const q = VA.rng(6); for (let a = 50; a < 290; a += 13) { const h2 = 16 + (q() * 14 | 0); R(g, '#1a1440', a, 80 - h2, 12, h2); for (let i = 0; i < 6; i++) R(g, '#241c52', a - 1 + i, 80 - h2 - i, 14 - i * 2, 1); R(g, '#ffc45c', a + 3, 80 - h2 + 5, 2, 3); if (q() > 0.4) R(g, '#ffd98a', a + 8, 80 - h2 + 9, 2, 3); } [70, 150, 230].forEach((a) => { R(g, '#2c2250', a, 26, 8, 54); R(g, '#4a3a70', a, 26, 2, 54); R(g, '#141030', a - 2, 22, 12, 5); }); costa = c; }
        ondas = Array.from({ length: Math.round(W * 0.42) }, () => { const p = Math.random(); return { x: Math.random() * W, p, y: hz + 3 + p * p * (H - hz - 3), l: 5 + p * 22, f: Math.random() * 6 }; }).sort((a, b) => a.y - b.y);
        pingos = Array.from({ length: Math.round(W / 4) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 0.7 + Math.random() * 0.6 }));
      },
      ini() { VA.sfx('sinoNavio'); VA.sfx('vento'); },
      quadro(dt, p, s, m) {
        const q = dt / 1000, f0 = faseDe(); t += dt; rel += dt; inv -= dt; prox -= dt; dist += veloc() * q; bateu = Math.max(0, bateu - dt);
        while (iFala < FALAS.length && t >= FALAS[iFala][0] * (META / 62000)) { fala(FALAS[iFala][1]); iFala++; } if (rel > falaAte && falaAte) { falaAte = 0; document.getElementById('eni-sub').textContent = ''; }
        if (prox <= 0 && t < META - 3600) { cria(); prox = (1050 - (t / META) * 430) * (0.75 + Math.random() * 0.5); }
        const f = faseDe(); if (f !== f0) { VA.sfx('avancar'); VA.sfx('trovao'); clarao = 420; } const nm = Math.floor(t / (META / 3)) * (META / 3); if (nm > marco && t < META) { marco = nm; casco = Math.min(5, casco + 1); }
        bat('onda', 1900, 0.42); bat('vento', 3600, f ? 0.7 : 0.4); bat('ranger', 5200, 0.6); if (f) { bat('chuva', 1300, 0.5); if (rel > (sons.tr || 0)) { sons.tr = rel + 5200 + Math.random() * 5200; clarao = 260; setTimeout(() => K.atual() === j && VA.sfx('trovao', { vol: 0.55 }), 420); } }
        let ax = (s.dir ? 1 : 0) - (s.esq ? 1 : 0), ay = (s.baixo ? 1 : 0) - (s.cima ? 1 : 0); if (m.baixo) { ax = lim((m.x - x) / 26, -1, 1); ay = lim((m.y - y) / 18, -1, 1); }
        vx += (ax * 118 - vx) * Math.min(1, q * 4); vy += (ay * 104 - vy) * Math.min(1, q * 5); x = lim(x + vx * q, 46, W * 0.72); y = lim(y + vy * q, hz + 24, H - 8);
        const v = veloc();
        seres = seres.filter((o) => {
          o.id += dt; if (o.k !== 'raio') o.x -= v * q; const dx = o.x - x, dy = o.y - y, bate = (a, b) => Math.abs(dx) < a + larg() && Math.abs(dy) < b + 5;
          if (o.k === 'gelo' || o.k === 'pedra') { if (bate(o.k === 'gelo' ? 20 : 19, 5)) dano(); }
          else if (o.k === 'tabua') { if (bate(13, 3)) { dano(); return false; } }
          else if (o.k === 'barril') { if (bate(12, 9)) { casco = Math.min(5, casco + 1); VA.sfx('cura'); for (let i = 0; i < 10; i++) espuma.push({ x: o.x, y: o.y - 8, vx: Math.random() * 60 - 30, vy: -30 - Math.random() * 40, v: 600, c: '#8affa0' }); return false; } }
          else if (o.k === 'redem') { const d = Math.hypot(dx, dy * 1.8); if (d < 92) { x += (dx / (d || 1)) * 30 * q; y += (dy / (d || 1)) * 40 * q; if (!o.som) { o.som = 1; VA.sfx('onda'); } } if (d < 24) dano(); }
          else if (o.k === 'tent') { if (o.sobe === undefined && o.x < W * 0.86) { o.sobe = 0; VA.sfx('onda'); } if (o.sobe !== undefined) { o.sobe += dt; if (o.sobe > 700 && !o.som) { o.som = 1; VA.sfx('rosnado', { vol: 0.5 }); } if (o.sobe > 720 && bate(11, 6)) dano(); } }
          else if (o.k === 'raio') { if (o.id > 1050 && !o.caiu) { o.caiu = 1; clarao = 300; treme = Math.max(treme, 220); VA.sfx('trovao'); if (Math.abs(dx) < 24 + larg() * 0.7 && Math.abs(dy) < 13) dano(); } return o.id < 1500; }
          return o.x > -70;
        });
        if (espuma.length < 90) { espuma.push({ x: x + 44 + Math.random() * 6, y: y + Math.random() * 4 - 3, vx: -v * 0.7 - Math.random() * 40, vy: -16 - Math.random() * 22, v: 420, c: '#ffffff' }); espuma.push({ x: x - 40, y: y + Math.random() * 6 - 4, vx: -v * 0.9, vy: 0, v: 900, c: '#cfe8f6', r: 1 }); }
        if (t >= META) { VA.sfx('sinoNavio'); K.venceu(j, 2400); }
        K.placar(FASES[f].nome);
      },
      pinta(g, dt) {
        if (j.pronto) { rel += dt; dist += 50 * dt / 1000; x += 26 * dt / 1000; }
        const fr = lim((t / META) * 3, 0, 2.999), f = Math.floor(fr), pas = f > 0 ? lim((fr - f) * 5, 0, 1) : 1, a = FASES[f], b = FASES[Math.max(0, f - 1)], C = a.mar.map((c, i) => (pas < 1 ? entre(b.mar[i], c, pas) : c));
        treme = Math.max(0, treme - dt); clarao = Math.max(0, clarao - dt); const sx = treme ? Math.round((Math.random() - 0.5) * treme / 70) : 0, sy = treme ? Math.round((Math.random() - 0.5) * treme / 70) : 0;
        g.save(); g.translate(sx, sy);
        if (pas < 1) { g.drawImage(ceus[f - 1], 0, 0); g.globalAlpha = pas; } g.drawImage(ceus[f], 0, 0); g.globalAlpha = 1;
        if (f === 0 && fr < 1.2) { circulo(g, Math.round(W * 0.74), hz - 12, 15, '#ffe6b0'); circulo(g, Math.round(W * 0.74), hz - 12, 12, '#fff6d8'); }
        const som = (n) => ((n % (W * 2)) + W * 2) % (W * 2), s1 = Math.round(som(dist * 0.12)); g.globalAlpha = f === 0 ? 1 : f === 1 ? 1 - pas * 0.65 : 0.35 * (1 - pas); g.drawImage(serra, -s1, hz - 68); g.drawImage(serra, W * 2 - s1, hz - 68); g.globalAlpha = 1;
        const cx = Math.round(W * 0.16 - dist * 0.05); if (cx > -90) { const q = '#2c2a58'; [[0, 46, 8], [-18, 34, 6], [18, 34, 6], [-32, 26, 5], [32, 26, 5]].forEach(([d, h, l]) => { R(g, q, cx + d - l, hz - h, l * 2, h); for (let i = 0; i < l * 2; i++) { R(g, '#3c4c8c', cx + d - (i >> 1) - 1, hz - h - l * 2 + i, (i >> 1) * 2 + 2, 1); R(g, '#e4ecfc', cx + d - (i >> 1) - 1, hz - h - l * 2 + i, 1 + (i >> 2), 1); } R(g, '#ffc45c', cx + d - 1, hz - h + 5, 2, 4); }); } // o castelo fica para trás
        const chega = lim((fr - 2.45) / 0.55, 0, 1); if (chega > 0) { const X = Math.round(W - 270 * chega + (1 - chega) * 40); g.drawImage(costa, X, hz - 78); }
        // relâmpago ao longe
        if (clarao > 150 && f) { let lx = (Math.sin(rel) * 0.4 + 0.5) * W, ly = 0; g.fillStyle = '#eef4ff'; while (ly < hz) { const nx = lx + Math.random() * 14 - 7; linha(g, Math.round(lx), ly, Math.round(nx), ly + 8, '#eef4ff'); lx = nx; ly += 8; } }
        // mar
        for (let k = 0; k < 9; k++) { const y0 = Math.round(hz + (k / 9) ** 1.5 * (H - hz)), y1 = Math.round(hz + ((k + 1) / 9) ** 1.5 * (H - hz)); R(g, k < 2 ? C[2] : k < 5 ? C[1] : C[0], -6, y0, W + 12, y1 - y0 + 8); for (let i = -6; i < W + 6; i += 4) if ((i + k * 7) % 3) R(g, k < 2 ? C[1] : C[0], i + ((k * 3) % 4), y1 - 1, 2, 1); }
        R(g, C[3], -6, hz, W + 12, 1);
        if (f === 2) { // o olho enorme embaixo d'água
          const ex = Math.round(W * 0.58), ey = Math.round(hz + (H - hz) * 0.55), al = 0.22 * pas * (0.8 + Math.sin(rel / 700) * 0.2), ab = lim(Math.abs(Math.sin(rel / 2600)) * 1.6, 0.05, 1); const el = (rx, ry, c) => { g.fillStyle = c; for (let q = -ry; q <= ry; q++) { const l = Math.round(rx * Math.sqrt(1 - (q / ry) ** 2)); g.fillRect(ex - l, ey + q, l * 2, 1); } };
          el(118, Math.max(2, Math.round(40 * ab)), `rgba(190,150,255,${al})`); el(46, Math.max(2, Math.round(36 * ab)), `rgba(255,214,120,${al * 1.5})`); el(13, Math.max(1, Math.round(32 * ab)), `rgba(16,6,40,${al * 3})`);
        }
        for (const o of ondas) { const v2 = (0.25 + o.p) * dist; let X = o.x - (v2 % (W + 40)); if (X < -40) X += W + 40; const alt = Math.sin(rel / 420 + o.f) * (0.6 + o.p * 1.6); const Y = Math.round(o.y + alt), l = Math.round(o.l); R(g, C[3], X, Y, l, 1); if (o.p > 0.5) { R(g, C[2], X + 2, Y + 1, l - 3, 2); if (alt < -0.9) R(g, C[4], X + 3, Y - 1, l >> 1, 1); } }
        // tudo que está na água, do fundo para a frente
        const lista = seres.map((o) => [o.y - (o.k === 'redem' ? 30 : 0), () => desenha(g, o, C)]); lista.push([y, () => barco(g, C)]); lista.sort((p, q) => p[0] - q[0]).forEach((q) => q[1]());
        espuma = espuma.filter((e) => { e.v -= dt; e.x += e.vx * dt / 1000; e.y += e.vy * dt / 1000; if (!e.r) e.vy += 130 * dt / 1000; g.globalAlpha = lim(e.v / 400, 0, 1); R(g, e.c, e.x, e.y, e.r ? 3 : 2, e.r ? 1 : 2); g.globalAlpha = 1; return e.v > 0; });
        // neve, depois chuva
        pingos.forEach((c) => { if (f === 0) { c.y += dt * 0.034 * c.v; c.x -= dt * 0.05 * c.v; if (c.y > H) c.y = -3; if (c.x < 0) c.x = W; R(g, '#ffffff', c.x + Math.sin(rel / 500 + c.v * 9) * 3, c.y, c.v > 1 ? 2 : 1, c.v > 1 ? 2 : 1); } else { c.y += dt * 0.5 * c.v; c.x -= dt * 0.2 * c.v; if (c.y > H) { c.y = -8; c.x = Math.random() * (W + 80); } g.fillStyle = f === 2 ? 'rgba(206,190,255,0.5)' : 'rgba(190,216,248,0.5)'; g.fillRect(Math.round(c.x), Math.round(c.y), 1, 6); g.fillRect(Math.round(c.x) - 1, Math.round(c.y) + 5, 1, 3); } });
        if (clarao > 0) { g.fillStyle = `rgba(236,242,255,${Math.min(0.42, clarao / 700)})`; g.fillRect(-6, -6, W + 12, H + 12); }
        g.restore();
        // casco e caminho
        const bw = Math.min(220, W - 150), bx = Math.round((W - bw) / 2); R(g, '#1c1220', bx - 2, 7, bw + 4, 9); R(g, '#4a3a5a', bx, 9, bw, 5); R(g, OURO[2], bx, 9, bw * lim(t / META, 0, 1), 5); R(g, OURO[4], bx, 9, bw * lim(t / META, 0, 1), 1); [1, 2].forEach((k) => { R(g, '#ffffff', bx + Math.round((bw * k) / 3), 7, 2, 9); }); const px = bx + Math.round(bw * lim(t / META, 0, 1)); R(g, '#6b4028', px - 5, 12, 11, 4); R(g, '#fffaf0', px - 3, 4, 6, 7); R(g, '#6b4028', px - 1, 3, 1, 9);
        for (let i = 0; i < 5; i++) { const X = bx + Math.round(bw / 2) - 40 + i * 16, on = i < casco; R(g, '#1c1220', X, 20, 14, 8); R(g, on ? (casco < 2 ? '#d85a44' : MAD[3]) : '#3a3048', X + 1, 21, 12, 6); if (on) { R(g, MAD[4], X + 1, 21, 12, 1); R(g, MAD[1], X + 1, 25, 12, 1); } }
      } };
    function barco(g, C) {
      const Y = y + Math.sin(rel / 380) * 2.2, inc = Math.round(vy / 40 + Math.sin(rel / 520) * 1.2), im = S.navio[Math.floor(rel / 260) % 3 === 1 ? 1 : Math.floor(rel / 260) % 3 === 2 ? 2 : 0];
      g.fillStyle = 'rgba(8,10,34,0.35)'; for (let b = -5; b <= 5; b++) { const l = Math.round(56 * Math.sqrt(1 - (b / 5.5) ** 2)); g.fillRect(Math.round(x - l), Math.round(y + b), l * 2, 1); }
      if (!(inv > 0 && inv < 1690 && ((inv / 80) | 0) % 2)) for (let i = 0; i < 124; i += 4) { const d = Math.round(((i - 62) / 62) * inc * 1.4); g.drawImage(im, i, 0, 4, 100, Math.round(x - 60 + i), Math.round(Y - 98 + d), 4, 100); } // fatias: o navio aderna sem borrar
      for (let i = -52; i < 50; i++) { const o = Math.sin(i * 0.21 + rel / 130) + Math.sin(i * 0.47 - rel / 210) * 0.7, h = o > 0.9 ? 3 : o > -0.2 ? 2 : o > -1 ? 1 : 0; if (h) R(g, h > 1 ? '#ffffff' : C[4], x + i, y + 1 - (h >> 1), 1, h); } for (let k = 0; k < 7; k++) R(g, '#ffffff', x + 44 + k, y - 2 - ((k * 3 + (rel / 60 | 0)) % 9), 2, 2);
      g.globalAlpha = 0.25; const l = g.createRadialGradient(x - 57, y - 48, 1, x - 57, y - 48, 30); l.addColorStop(0, '#ffd070'); l.addColorStop(1, 'rgba(255,208,112,0)'); g.fillStyle = l; g.fillRect(x - 90, y - 80, 66, 64); g.globalAlpha = 1;
    }
    function espumaEm(g, X, Y, l, C) { for (let i = -l; i < l; i += 3) { const k = Math.sin(i * 0.4 + rel / 160); R(g, k > 0 ? '#ffffff' : C[4], X + i, Y + Math.round(k * 1.5), 3, 2); } R(g, C[3], X - l - 8, Y + 3, l, 1); R(g, C[3], X + 4, Y + 4, l, 1); }
    function desenha(g, o, C) {
      const X = Math.round(o.x), Y = Math.round(o.y);
      if (o.k === 'gelo' || o.k === 'pedra') { const im = S[o.k][o.k === 'gelo' ? o.i % 2 : o.i]; g.drawImage(im, X - (im.width >> 1), Y - im.height + 6); espumaEm(g, X, Y + 1, (im.width >> 1) - 2, C); }
      else if (o.k === 'tabua') { g.drawImage(S.tabua, X - 23, Y - 13 + Math.round(Math.sin(rel / 300 + o.i) * 1.5)); espumaEm(g, X, Y + 3, 18, C); }
      else if (o.k === 'barril') { const b = Math.round(Math.sin(rel / 260 + o.i) * 2); g.drawImage(S.barril, X - 11, Y - 18 + b); espumaEm(g, X, Y + 1, 10, C); if (((rel / 240) | 0) % 2) { R(g, '#ffffff', X + 9, Y - 21, 1, 5); R(g, '#ffffff', X + 7, Y - 19, 5, 1); } }
      else if (o.k === 'redem') { for (let a = 0; a < 150; a++) { const an = a * 0.21 - rel / 170, q = a * 0.27; R(g, a % 6 < 2 ? C[4] : a % 6 < 4 ? C[3] : C[0], X + Math.cos(an) * q, Y + Math.sin(an) * q * 0.44, 3, 2); } elipse(g, X, Y, 8, 4, '#070a20'); }
      else if (o.k === 'tent') { if (o.sobe === undefined || o.sobe < 420) { for (let i = 0; i < 7; i++) { const q = (rel / 500 + i * 0.31) % 1; circulo(g, X - 12 + i * 4, Math.round(Y - q * 7), q < 0.6 ? 2 : 1, C[4]); } espumaEm(g, X, Y, 14, C); } else { const k = o.sobe < 560 ? 0 : o.sobe < 700 ? 1 : Math.floor(rel / 420) % 2 ? 2 : 3, im = S.tent[k]; g.drawImage(im, X - 25, Y - 74); espumaEm(g, X, Y, 14, C); } }
      else if (o.k === 'raio') { const k = Math.min(1, o.id / 1050), el = (rx, ry, c) => { g.fillStyle = c; for (let q = -ry; q <= ry; q++) { const l = Math.round(rx * Math.sqrt(1 - (q / (ry + 0.5)) ** 2)); g.fillRect(X - l, Y + q, l * 2, 1); } }; if (!o.caiu) { el(34, 11, 'rgba(255,240,150,0.22)'); el(Math.round(34 * k), Math.round(11 * k), 'rgba(255,244,170,0.45)'); for (let i = 0; i < 4; i++) R(g, '#fffbe0', X + Math.sin(rel / 40 + i * 2) * 26, Y + Math.cos(rel / 50 + i) * 7, 2, 2); } else if (o.id < 1260) { let ly = Y, lx = X; while (ly > 0) { const nx = X + (Math.random() * 22 - 11), ny = ly - 14; for (const [d, c] of [[-2, '#8ab4ff'], [2, '#8ab4ff'], [0, '#ffffff'], [1, '#ffffff']]) linha(g, Math.round(lx + d), Math.round(ly), Math.round(nx + d), Math.round(ny), c); lx = nx; ly = ny; } el(30, 9, 'rgba(255,255,255,0.8)'); } }
    }
    return K.abrir(j);
  };
})();
