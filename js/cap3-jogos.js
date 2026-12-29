// VANAE — os dois minigames do Ato I, Capítulo 3, em tela cheia.
//   ponteiros: a mesma sala em dois tempos, com um passo só para os dois lados (difícil) · navio: soltar cada peça no lugar, com o guindaste (fácil)
// Todos usam js/enigmas.js: teclado, mouse, toque e controle já funcionam. Depois de três tentativas, um amigo ajuda (js/cap3-cenas.js).
(function () {
  const VA = window.VA, K = VA.enigmas.kit, D = VA.desenho, A = VA.arte34, { R, linha, circulo, elipse, tela } = D, { bloco, MAD, OURO } = A, { ceu, morros, peca, estrelas, letra, cheia, lim } = VA.jogoKit, { engrenagem, ACO } = A.c2, { TABUA, CASCA } = A.k3;
  const J = (VA.c3.jogos = {});
  const barra = (g, x, y, w, k, cor) => { bloco(g, x - 2, y - 2, w + 4, 9, MAD); R(g, '#1a1220', x, y, w, 5); R(g, cor, x, y, Math.round(w * lim(k, 0, 1)), 5); R(g, 'rgba(255,255,255,.45)', x, y, Math.round(w * lim(k, 0, 1)), 1); };

  // ==================== os dois ponteiros: passado de um lado, presente do outro ====================
  // Um passo move os dois. Pedra só se empurra no passado, e ela aparece no mesmo lugar do presente. Em cima de um buraco do presente, a pedra vira chão.
  // Os dois precisam parar na estrela ao mesmo tempo. Cada passo gasta corda. Toda fase foi conferida por programa: tem solução e não dá para passar sem pedra.
  // p = passado, n = presente. # parede · o buraco (só no presente) · S pedra (só no passado) · @ começo · * estrela
  const FASES = [
    { c: 24, aviso: 'EMPURRE A PEDRA NO PASSADO', p: ['........', '.#......', '.#....#.', '........', '.@S.....', '.....*##'], n: ['....o...', '....o...', '.@..o...', '..#.o...', '....o.#*', '..###...'] },
    { c: 32, p: ['........', '..#.#...', '........', '.S.#.#.#', '..S@....', '...##*..'], n: ['....#o..', '...#.o..', '.....o*.', '#..@.o#.', '.....o..', '##...o..'] },
    { c: 42, p: ['.#......', '#..S##..', '..@#.#*#', '.S......', '#.......', '........'], n: ['.....o#.', '.....o*.', '....#o..', '@..#.o..', '.....o.#', '..##.#.#'] },
    { c: 64, aviso: 'A ÚLTIMA PARTE', p: ['........', '#SS...@.', '...#.#..', '.*...#..', '#..#.S..', '..#..##.'], n: ['..##....', '........', '....*..#', 'ooooooo#', '.#..#...', '....#@#.'] },
  ];
  const LW = 8, LH = 6, DX = [0, 0, -1, 1], DY = [-1, 1, 0, 0];
  const regra = (J.regra = {
    LW, LH,
    abre(F) { const l = (s) => s.join('').split(''), a = l(F.p), b = l(F.n), pos = (v, c) => v.indexOf(c); return { a: a.map((c) => c === '#'), b: b.map((c) => c === '#'), furo: b.map((c) => c === 'o'), gp: pos(a, '*'), gn: pos(b, '*'), ini: { p: pos(a, '@'), n: pos(b, '@'), s: a.map((c, i) => (c === 'S' ? i : -1)).filter((i) => i >= 0) } }; },
    // devolve o novo estado, ou null se ninguém saiu do lugar
    passo(M, e, d) {
      const vai = (i) => { const x = (i % LW) + DX[d], y = ((i / LW) | 0) + DY[d]; return x < 0 || y < 0 || x >= LW || y >= LH ? -1 : y * LW + x; }; let p = e.p, n = e.n, s = e.s; const t = vai(p);
      if (t >= 0 && !M.a[t]) { const k = s.indexOf(t); if (k < 0) p = t; else { const u = vai(t); if (u >= 0 && !M.a[u] && !M.b[u] && !s.includes(u) && u !== n) { s = s.slice(); s[k] = u; p = t; } } }
      const w = vai(n); if (w >= 0 && !M.b[w] && (M.furo[w] ? s.includes(w) : !s.includes(w))) n = w; return p === e.p && n === e.n ? null : { p, n, s };
    },
    // o caminho mais curto (lista de direções). semPedra = proíbe empurrar
    resolve(M, semPedra, max) {
      const ch = (e) => e.p + ',' + e.n + ',' + e.s.slice().sort((x, y) => x - y).join('.'), vis = new Map([[ch(M.ini), null]]); let fila = [M.ini];
      while (fila.length && vis.size < (max || 90000)) { const prox = []; for (const e of fila) for (let d = 0; d < 4; d++) { const q = regra.passo(M, e, d); if (!q || (semPedra && q.s !== e.s)) continue; const k = ch(q); if (vis.has(k)) continue; vis.set(k, [e, d]); if (q.p === M.gp && q.n === M.gn) { const r = []; let c = k; for (;;) { const v = vis.get(c); if (!v) break; r.unshift(v[1]); c = ch(v[0]); } return r; } prox.push(q); } fila = prox; } return null;
    },
  });
  J.FASES = FASES;
  J.ponteiros = function () {
    const fl = VA.estado.flags, T = 20; let W, H, fundo, et = Math.min(FASES.length - 1, fl.a3pont || 0), M, e, hist = [], corda = 0, total = 1, chaves = 3, t = 0, msg = null, ox = [0, 0], oy = 0, an = 1, de = null, treme = [0, 0], livre = 0, dirs = 1;
    const diz = (s, c, ms) => { msg = { s, c, t: ms || 1700 }; }, monta = () => { const F = FASES[et]; M = regra.abre(F); e = M.ini; hist = []; total = corda = F.c; de = null; an = 1; if (F.aviso) diz(F.aviso, '#ffe08a', 2800); };
    const anda = (d) => {
      if (livre > 0 || j.pronto) return; dirs = d; const q = regra.passo(M, e, d); if (!q) { VA.sfx('negado', { vol: 0.5 }); treme = [140, 140]; return; } if (q.p === e.p) treme[0] = 120; if (q.n === e.n) treme[1] = 120; VA.sfx(q.s !== e.s ? 'pedra_vai' : 'passo', { vol: 0.6 }); if (q.s !== e.s && q.s.some((c, i) => c !== e.s[i] && M.furo[c])) { VA.sfx('pedra_chega'); diz('A PEDRA TAPOU O BURACO', '#a8ecff', 1300); }
      hist.push(e); de = e; e = q; an = 0; corda--; if (corda % 2 === 0) VA.sfx('pino', { vol: 0.25 });
      if (e.p === M.gp && e.n === M.gn) { livre = 1300; VA.sfx('sino', { f: 660 + et * 110 }); VA.sfx('brilho', { vol: 0.6 }); diz('NA MESMA HORA', '#ffe08a', 1200); return; }
      if (corda <= 0) { livre = -1300; chaves--; VA.sfx('quebrar', { vol: 0.5 }); diz('A CORDA ACABOU', '#ff9a8c', 1300); }
    };
    const volta = () => { if (livre || !hist.length || j.pronto) return; de = e; e = hist.pop(); an = 0; VA.sfx('voltar'); };
    const j = {
      titulo: 'Os dois ponteiros', sub: 'Um passo move os dois. Parem na estrela na mesma hora. Ação: desfazer.', sair: 'Parar', estado: () => ({ et, M, e, corda, chaves, livre, anda, volta, fases: FASES.length }),
      medir(a, b) {
        W = a; H = b; const q = tela(W, H), g = q.g, bw = LW * T; fundo = q.c; const vao = Math.max(16, Math.min(40, W - bw * 2 - 20)); ox = [Math.round(W / 2 - vao / 2 - bw), Math.round(W / 2 + vao / 2)]; oy = Math.max(52, Math.round((H - LH * T) / 2) + 4);
        for (let y = 0; y < H; y += 16) bloco(g, -4, y, W + 8, 16, ['#14142a', '#1e2040', '#262a50', '#303662', '#3c4474']); [[24, H - 30, 40, 16], [W - 26, 40, 44, 18], [W * 0.5, H + 6, 34, 14], [W - 70, H - 8, 26, 12], [40, 30, 24, 10]].forEach(([x, y, r, n], i) => engrenagem(g, x | 0, y | 0, r, n, i * 0.3, ['#181a34', '#20244a', '#2a2f5a', '#343b6a', '#40487c']));
        [0, 1].forEach((k) => { const x = ox[k], c = k ? ['#4a5cae', '#8ec8ff'] : ['#a86c30', '#ffcf78']; R(g, '#0e0c1c', x - 8, oy - 8, bw + 16, LH * T + 16); R(g, OURO[1], x - 7, oy - 7, bw + 14, LH * T + 14); R(g, OURO[3], x - 7, oy - 7, bw + 14, 1); R(g, c[0], x - 4, oy - 4, bw + 8, LH * T + 8); [[-6, -6], [bw + 4, -6], [-6, LH * T + 4], [bw + 4, LH * T + 4]].forEach(([a2, b2]) => circulo(g, x + a2 + 1, oy + b2 + 1, 2, OURO[4])); letra(g, k ? 'PRESENTE' : 'PASSADO', x + bw / 2, oy - 21, c[1]); });
      },
      ini() { monta(); VA.sfx('pino'); },
      quadro(dt, pr, seg, pt) {
        t += dt; an = Math.min(1, an + dt / 130); treme = treme.map((v) => Math.max(0, v - dt)); if (msg && (msg.t -= dt) < 0) msg = null;
        if (livre > 0) { livre -= dt; if (livre <= 0) { livre = 0; et++; fl.a3pont = Math.max(fl.a3pont || 0, Math.min(et, FASES.length - 1)); VA.salvar(); if (et >= FASES.length) { et = FASES.length - 1; livre = 1e9; K.venceu(j, 1500); } else monta(); } }
        else if (livre < 0) { livre += dt; if (livre >= 0) { livre = 0; if (chaves <= 0) { livre = -1e9; K.perdeu(j, 1200); } else monta(); } }
        else if (pr.cima) anda(0); else if (pr.baixo) anda(1); else if (pr.esq) anda(2); else if (pr.dir) anda(3); else if (pr.ok && !pt.novo) volta();
        else if (pt.novo) { // toque: na direção do boneco daquele lado, ou no botão de desfazer
          if (Math.abs(pt.x - W / 2) < 46 && pt.y > oy + LH * T + 12 && pt.y < oy + LH * T + 32) volta(); else { const k = pt.x < W / 2 ? 0 : 1, c = k ? e.n : e.p, dx = pt.x - (ox[k] + (c % LW + 0.5) * T), dy = pt.y - (oy + (((c / LW) | 0) + 0.5) * T); if (Math.hypot(dx, dy) > 7) anda(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 0 : 1); }
        }
        K.placar(`Parte ${et + 1} de ${FASES.length}. Corda: ${Math.max(0, corda)}. Chaves: ${chaves}`);
      },
      pinta(g) {
        g.drawImage(fundo, 0, 0); const xy = (i, k) => [ox[k] + (i % LW) * T, oy + ((i / LW) | 0) * T];
        const PIS = [['#c89a68', '#b48658', '#e0b684'], ['#8690b4', '#7681a6', '#a2accc']], PAR = [['#4a2a26', '#7a4a3a', '#a06a4c', '#c89068', '#e8b888'], ['#22264a', '#3a4270', '#525c92', '#7480b4', '#a0acd8']];
        [0, 1].forEach((k) => {
          for (let i = 0; i < LW * LH; i++) { const [x, y] = xy(i, k), par = (k ? M.b : M.a)[i]; if (par) { bloco(g, x, y, T, T, PAR[k]); R(g, PAR[k][1], x + 3, y + 10, 14, 1); R(g, PAR[k][1], x + 9, y + 3, 1, 7); continue; } const c = PIS[k]; R(g, c[(i + ((i / LW) | 0)) % 2], x, y, T, T); R(g, c[2], x, y, T, 1); if (k && M.furo[i]) { const cheio = e.s.includes(i); if (cheio) { bloco(g, x + 1, y + 1, 18, 18, ['#3c4060', '#5a6084', '#767ca0', '#949abc', '#b8bed8']); R(g, '#5a6084', x + 5, y + 9, 10, 1); } else { R(g, '#0c0a18', x + 1, y + 1, 18, 18); R(g, '#1c1a34', x + 1, y + 1, 18, 4); [[4, 14], [11, 11], [14, 16]].forEach(([a, b]) => R(g, '#2c2a50', x + a, y + b, 2, 1)); } } }
          { const [x, y] = xy(k ? M.gn : M.gp, k), b = 0.5 + Math.sin(t / 260) * 0.5; g.fillStyle = `rgba(255,224,138,${0.2 + b * 0.25})`; g.fillRect(x + 1, y + 1, T - 2, T - 2); for (let q = 0; q < 5; q++) { const a = (q / 5) * 6.283 - 1.57; linha(g, x + 10, y + 10, Math.round(x + 10 + Math.cos(a) * 7), Math.round(y + 10 + Math.sin(a) * 7), '#fff6cc'); } circulo(g, x + 10, y + 10, 3, '#f0c454'); }
          const sr = (c, i) => { const a = de && de.s[i] !== undefined ? de.s[i] : c, [x0, y0] = xy(a, k), [x1, y1] = xy(c, k); return [Math.round(x0 + (x1 - x0) * an), Math.round(y0 + (y1 - y0) * an)]; };
          e.s.forEach((c, i) => { if (k && M.furo[c] && an >= 1) return; const [x, y] = sr(c, i); g.globalAlpha = k ? 0.94 : 1; bloco(g, x + 2, y + 1, 16, 17, k ? ['#3c4060', '#5a6084', '#767ca0', '#949abc', '#b8bed8'] : ['#4e3a34', '#7a5e50', '#a08270', '#c0a48e', '#e0c8b0']); engrenagem(g, x + 10, y + 9, 5, 6, 0.2, k ? ACO : OURO); if (k) { R(g, '#5a7e3c', x + 3, y + 14, 5, 2); R(g, '#84a44c', x + 12, y + 3, 3, 2); } g.globalAlpha = 1; });
          { const c = k ? e.n : e.p, a = de ? (k ? de.n : de.p) : c, [x0, y0] = xy(a, k), [x1, y1] = xy(c, k), s = treme[k] ? Math.round(Math.sin(t / 14) * 1.5) : 0, x = Math.round(x0 + (x1 - x0) * an) + s, y = Math.round(y0 + (y1 - y0) * an), v = [3, 0, 2, 2][dirs]; void v; elipse(g, x + 10, y + 17, 7, 2, 'rgba(12,8,24,.4)'); const im = VA.arte.chars[VA.estado.classe], m = VA.dims(VA.estado.classe), lin = VA.DIRS[['up', 'down', 'left', 'right'][dirs]], qd = an < 1 ? 1 + (((t / 80) | 0) % 2) : 0, n = lin * VA.QUADROS + qd, col = Math.max(1, Math.floor(im.width / m.fw)); g.drawImage(im, (n % col) * m.fw, ((n / col) | 0) * m.fh, m.fw, m.fh, x + 10 - Math.round(m.fw / 2), y + 17 - m.pes, m.fw, m.fh); }
        });
        // a corda no meio: ela gasta a cada passo
        barra(g, W / 2 - 60, 12, 120, corda / total, corda / total > 0.35 ? '#ffce5a' : '#ff7a5c'); for (let i = 0; i < 3; i++) { const x = W / 2 - 14 + i * 14; circulo(g, x, 27, 4, i < chaves ? OURO[1] : '#2a2848'); circulo(g, x, 27, 2, i < chaves ? OURO[4] : '#1a1830'); R(g, i < chaves ? OURO[2] : '#2a2848', x, 30, 2, 5); }
        const by = oy + LH * T + 13; if (by + 16 < H - 20) { bloco(g, W / 2 - 40, by, 80, 16, MAD); letra(g, 'DESFAZER', W / 2, by + 4, hist.length && !livre ? '#ffe9c0' : '#a08468'); } if (msg) { letra(g, msg.s, W / 2, oy - 34, msg.c); }
      },
    };
    return cheia(j);
  };

  // ==================== montar o navio: o guindaste balança, você solta a peça ====================
  const PEC = [
    { n: 'A QUILHA', w: 150, h: 10, y: 0, d: (g, x, y) => { for (let i = 0; i < 150; i++) { const u = Math.abs(i - 75) / 75, s = Math.round(u * u * u * 16); R(g, CASCA[0], x + i, y - s - 1, 1, 11); R(g, CASCA[3], x + i, y - s, 1, 3); R(g, CASCA[2], x + i, y - s + 3, 1, 4); R(g, CASCA[1], x + i, y - s + 7, 1, 2); } } },
    ...[104, 124, 140, 150].map((w, i) => ({ n: ['A PRIMEIRA FILEIRA', 'A SEGUNDA FILEIRA', 'A TERCEIRA FILEIRA', 'A ÚLTIMA FILEIRA'][i], w, h: 10, y: -10 - i * 10, d: (g, x, y) => { bloco(g, x, y, w, 10, [['#2c1820', '#4e303a', '#5e3c44', '#76504e', '#9a6c60'], ['#2c1820', '#4e303a', '#5e3c44', '#76504e', '#9a6c60'], ['#2c1820', '#4e303a', '#5e3c44', '#76504e', '#9a6c60'], ['#5c1c22', '#8a2c30', '#b04440', '#d06a58', '#eca088']][i]); for (let k = 14 + i * 5; k < w; k += 32) { R(g, i === 3 ? '#5c1c22' : '#2c1820', x + k, y + 1, 1, 8); R(g, '#e8dcc0', x + k - 3, y + 3); R(g, '#e8dcc0', x + k + 3, y + 6); } if (i === 2) [34, 70, 106].forEach((k) => { circulo(g, x + k, y + 5, 4, OURO[1]); circulo(g, x + k, y + 5, 3, '#241a2c'); circulo(g, x + k - 1, y + 4, 1, '#8ec8ff'); }); } })),
    { n: 'O CONVÉS', w: 156, h: 16, y: -56, d: (g, x, y) => { bloco(g, x, y + 10, 156, 6, TABUA); R(g, MAD[1], x + 2, y + 1, 152, 2); R(g, MAD[4], x + 2, y, 152, 1); for (let k = 4; k < 154; k += 12) { R(g, MAD[1], x + k, y + 2, 3, 8); R(g, MAD[3], x + k, y + 2, 1, 8); } } },
    { n: 'O MASTRO', w: 74, h: 86, y: -138, d: (g, x, y) => { bloco(g, x + 34, y, 6, 86, MAD); bloco(g, x, y + 10, 74, 4, MAD); circulo(g, x + 37, y - 1, 3, OURO[2]); circulo(g, x + 36, y - 2, 1, OURO[4]); } },
    { n: 'A VELA', w: 70, h: 52, y: -124, d: (g, x, y) => { for (let j = 0; j < 52; j++) { const w = 35 - Math.round(Math.sin((j / 52) * 3.14) * 3), b = Math.round(Math.sin((j / 52) * 3.14) * 4); R(g, '#1e1a2a', x + 35 - w - 1, y + j, w * 2 + 2, 1); R(g, j % 13 === 12 ? '#3e384c' : '#5c5470', x + 35 - w, y + j, w * 2, 1); R(g, '#453e56', x + 35 + w - 6 - b, y + j, 6 + b, 1); } const c = '#d43a44'; circulo(g, x + 34, y + 21, 11, c); R(g, c, x + 28, y + 30, 13, 7); [[29, 21], [39, 21]].forEach(([a, b]) => circulo(g, x + a, y + b, 3, '#241f30')); R(g, '#241f30', x + 34, y + 26, 2, 3); [31, 34, 37].forEach((a) => R(g, '#241f30', x + a, y + 32, 1, 5)); } },
    { n: 'A BANDEIRA', w: 30, h: 16, y: -156, d: (g, x, y, t) => { for (let i = 0; i < 28; i++) { const s = Math.round(Math.sin(i / 4 + (t || 0) / 160) * 1.6); R(g, '#1c4a44', x + 15 + i, y + s, 1, 13 - (i > 20 ? i - 20 : 0)); R(g, '#3c9a80', x + 15 + i, y + s + 1, 1, 11 - (i > 20 ? i - 20 : 0)); } circulo(g, x + 26, y + 6, 3, '#f0d070'); } },
  ];
  J.navio = function () {
    let W, H, fundo, t = 0, n = 0, postas = [], cai = null, agua = [], reserva = 4, msg = null, fim = 0, fagulha = [], sol = 0; const casco = () => H - 46, cx = () => W / 2, amp = () => Math.min(W / 2 - 46, 130), gx = () => cx() + Math.sin(t * (0.0011 + n * 0.00008)) * amp(), diz = (s, c) => { msg = { s, c, t: 900 }; };
    const j = {
      titulo: 'Montar o navio', sub: 'Solte cada peça quando ela estiver em cima da sombra.', sair: 'Parar', estado: () => ({ n, total: PEC.length, dx: gx() - cx(), cai, reserva }),
      medir(a, b) { W = a; H = b; const q = tela(W, H), g = q.g; fundo = q.c; ceu(g, W, 0, H, ['#7cb4dc', '#98c8e0', '#b8dce0', '#dcead0', '#f4ecc0']); morros(g, W, H, H - 92, 22, 0.012, '#5a9070', '#7cae80', 4); for (let x = -10; x < W + 40; x += 62) peca(g, 'k3_arv' + ((x / 62 | 0) % 3 + 3) % 3, x + 14, H - 54); morros(g, W, H, H - 58, 5, 0.03, '#a08c6c', '#c4ae88', 7); R(g, '#8a7458', 0, H - 50, W, 50); },
      ini() { VA.sfx('gazua'); },
      quadro(dt, pr, seg, pt) {
        t += dt; if (msg && (msg.t -= dt) < 0) msg = null; agua = agua.filter((q) => (q.t += dt) < 1300); fagulha = fagulha.filter((q) => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 0.0006 * dt; return q.t < 520; }); if (fim) { sol += dt; return; }
        if (cai) { cai.v += 0.0011 * dt; cai.y += cai.v * dt; const alvo = casco() + PEC[n].y; if (cai.y >= alvo) { const e = Math.abs(cai.x - cx()); if (e <= 17) { postas.push(n); VA.sfx('pesado', { vol: 0.5 }); VA.sfx('sino', { f: 440 + n * 55, vol: 0.5 }); diz(e <= 5 ? 'PERFEITO' : 'ENCAIXOU', e <= 5 ? '#ffe08a' : '#c8f0a0'); for (let i = 0; i < 18; i++) fagulha.push({ x: cx() + (Math.random() - 0.5) * PEC[n].w, y: alvo + PEC[n].h, vx: (Math.random() - 0.5) * 0.12, vy: -0.05 - Math.random() * 0.12, t: 0 }); n++; if (n >= PEC.length) { fim = 1; VA.sfx('canecas'); VA.sfx('brilho'); K.venceu(j, 2600); } } else { reserva--; VA.sfx('quebrar', { vol: 0.5 }); agua.push({ x: cai.x, t: 0 }); diz('FORA DO LUGAR', '#ff9a8c'); if (reserva < 0) { fim = 2; K.perdeu(j, 1300); } } cai = null; } }
        else if (pr.ok || pr.baixo || pt.novo) { cai = { x: gx(), y: 46, v: 0.05 }; VA.sfx('gazua', { vol: 0.5 }); }
        K.placar(n < PEC.length ? `Peça ${n + 1} de ${PEC.length}. Madeira de reserva: ${Math.max(0, reserva)}` : 'O navio está inteiro');
      },
      pinta(g) {
        g.drawImage(fundo, 0, 0); if (j.pronto && fim !== 1) t += 0; const b = casco(), ex = fim === 1 ? Math.round(Math.pow(Math.min(1, sol / 2400), 2) * -W * 0.2) : 0, bal = fim === 1 ? Math.round(Math.sin(sol / 260) * 2) : 0;
        [[cx() - 58, b + 2], [cx() - 4, b + 6], [cx() + 50, b + 2]].forEach(([x, y]) => bloco(g, x | 0, y, 9, b + 31 - y, CASCA)); bloco(g, cx() - 92, b + 30, 184, 6, TABUA); R(g, 'rgba(22,16,30,0.62)', 0, 0, W, 26); R(g, 'rgba(22,16,30,0.5)', 0, H - 18, W, 18);
        postas.forEach((i) => PEC[i].d(g, Math.round(cx() - PEC[i].w / 2) + ex, b + PEC[i].y + bal, t)); const P = PEC[n];
        if (P && !fim) { // a sombra mostra onde a peça vai ficar
          g.globalAlpha = 0.3 + Math.sin(t / 220) * 0.1; P.d(g, Math.round(cx() - P.w / 2), b + P.y, 0); g.globalAlpha = 1; const x = cai ? cai.x : gx(), y = cai ? cai.y : 46; bloco(g, 0, 26, W, 6, MAD); const px = Math.round(gx()); bloco(g, px - 9, 23, 18, 12, ['#23262e', '#3c4250', '#5a6274', '#808a9e', '#b0b8c8']); if (!cai) { linha(g, px, 35, px - 14, 45, '#c8b48c'); linha(g, px, 35, px + 14, 45, '#c8b48c'); } else linha(g, px, 35, px, 42, '#c8b48c'); P.d(g, Math.round(x - P.w / 2), Math.round(y + (P.h > 40 ? 0 : 0)), t); letra(g, P.n, W / 2, 10, '#fff2cc');
        }
        agua.forEach((q) => { const k = q.t / 1300; for (let i = 0; i < 6; i++) R(g, TABUA[2 + (i % 2)], Math.round(q.x + (i - 3) * (6 + k * 16)), Math.round(b + 26 - Math.sin(k * 3.1) * (14 + i * 3)), 7, 2); }); fagulha.forEach((q) => R(g, q.t < 200 ? '#fff6cc' : '#e0b870', q.x | 0, q.y | 0, 2, 2)); if (msg) letra(g, msg.s, W / 2, 44 + (n > 5 ? 0 : 20), msg.c);
      },
    };
    return cheia(j);
  };
})();
