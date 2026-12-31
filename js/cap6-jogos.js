// VANAE — o minigame do Ato II, Capítulo 6, em tela cheia.
//   escava: tirar a terra, achar os pedaços e girar cada um até o objeto ficar inteiro (três níveis)
// Usam js/enigmas.js: teclado, mouse, toque e controle já funcionam. Depois de três tentativas dá para pedir ajuda (js/cap6-cenas.js).
(function () {
  const VA = window.VA, K = VA.enigmas.kit, D = VA.desenho, A = VA.arte34, { R, tela } = D, { bloco, MAD, OURO } = A, { letra, cheia, lim } = VA.jogoKit, { COISAS } = A.k6, J = ((VA.c6 = VA.c6 || {}).jogos = {});
  const TERRA = ['#3c2a24', '#543c30', '#6e5040', '#8a6850', '#a88668'], ruido = VA.pintor.ruido;
  const chao = (W, H, p, s) => { const q = tela(W, H), g = q.g, r = VA.rng(s); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) R(g, p[ruido(x >> 2, y >> 2, s, 5) > 0.55 ? 2 : 1], x, y); for (let i = 0; i < (W * H) / 260; i++) { const x = (r() * W) | 0, y = (r() * H) | 0; R(g, p[r() < 0.5 ? 3 : 0], x, y, 2 + ((r() * 3) | 0), 1); } return q.c; };
  const relogio = (g, W, k) => { const w = Math.min(150, W - 130); if (w < 40) return; const x = (W - w) >> 1, y = W < 300 ? 46 : 8; bloco(g, x - 2, y - 2, w + 4, 9, MAD); R(g, '#1a1220', x, y, w, 5); R(g, k > 0.3 ? '#5cc0ac' : '#e8643c', x, y, Math.round(w * lim(k, 0, 1)), 5); };
  const mover = (pr, sel, cols, n) => { let c = sel % cols, l = (sel / cols) | 0; const L = Math.ceil(n / cols); if (pr.esq) c = (c + cols - 1) % cols; if (pr.dir) c = (c + 1) % cols; if (pr.cima) l = (l + L - 1) % L; if (pr.baixo) l = (l + 1) % L; const i = l * cols + c; if (i !== sel) VA.sfx('passar'); return Math.min(n - 1, i); };

  // ==================== Escavar e montar ====================
  J.escava = function ({ qual = 'estrela', nivel = 0 } = {}) {
    const COLS = 6, LINS = 4, N = nivel > 1 ? 3 : 2, PED = N * N, TEMPO = 100000, r = VA.rng(Date.now() % 9999 + 1), Z = N === 3 ? 12 : 18; let W, H, fundo, t = 0, resta = TEMPO, fase = 0, sel = 8, msg = null, x0, y0, cel, area, treme = 0, poeira = [], passa = 0, fim = 0;
    // a arte do objeto, em 36 x 36, cortada em pedaços
    const cv = tela(36, 36); COISAS[qual](cv.g); const achar = Math.min(4, PED), casas = Array.from({ length: COLS * LINS }, () => ({ v: 1 + ((r() * 2) | 0), ped: false })), ordem = casas.map((_, i) => i).sort(() => r() - 0.5); ordem.slice(0, achar).forEach((i) => { casas[i].ped = true; casas[i].v = 2; });
    // um pedaço vazio (ou igual de qualquer lado) já começa certo: ninguém ia saber que ele estava torto
    const vira = (i, v) => { const q = tela(Z, Z); q.g.translate(Z / 2, Z / 2); q.g.rotate(v * Math.PI / 2); q.g.drawImage(cv.c, (i % N) * Z, ((i / N) | 0) * Z, Z, Z, -Z / 2, -Z / 2, Z, Z); return q.g.getImageData(0, 0, Z, Z).data; };
    const igual = (i) => { const a = vira(i, 0); return [1, 2, 3].some((v) => { const b = vira(i, v); let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k + 3] - b[k + 3]) > 90 || (a[k + 3] && Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 60)) n++; return n < Z * Z * 0.2; }); };
    const giros = Array.from({ length: PED }, (_, i) => (igual(i) ? 0 : 1 + ((r() * 3) | 0))), visual = giros.map((g) => g), diz = (s, c) => (msg = { s, c, t: 1200 }), certos = () => giros.filter((g) => g % 4 === 0).length;
    const cava = (i) => { const c = casas[i]; if (!c || c.v <= 0) return; sel = i; c.v--; treme = 120; VA.sfx('pesado', { vol: 0.25 }); const cx = x0 + (i % COLS) * cel + cel / 2, cy = y0 + ((i / COLS) | 0) * cel + cel / 2; for (let k = 0; k < 8; k++) poeira.push({ x: cx, y: cy, vx: (r() - 0.5) * 0.14, vy: -0.05 - r() * 0.08, t: 420 }); if (!c.v && c.ped) { VA.sfx('item'); diz('ACHOU UM PEDAÇO!', '#c8f0a0'); if (casas.every((q) => !q.ped || !q.v)) { passa = 900; } } };
    const gira = (i) => { if (i < 0 || i >= PED || fim) return; sel = i; if (giros[i] % 4 === 0) { VA.sfx('passar'); return diz('ESSE JÁ ESTÁ CERTO', '#ffe8b0'); } giros[i]++; VA.sfx('passar'); if (giros[i] % 4 === 0) { VA.sfx('acerto'); if (certos() === PED) { fim = 1; VA.sfx('brilho'); VA.sfx('sino', { f: 523, vol: 0.6 }); K.venceu(j, 2300); } } };
    const j = {
      ambiente: true, titulo: 'Escavar e montar', sub: 'Tire a terra e ache os pedaços. Depois gire cada um até ficar igual ao modelo.', sair: 'Parar', estado: () => ({ fase, casas, giros, sel, COLS, PED, resta, W, H, x0, y0, cel, area }),
      medir(a, b) { W = a; H = b; fundo = chao(W, H, TERRA, 9); cel = Math.min(34, Math.floor((W - 20) / COLS), Math.floor((H - 96) / LINS)); x0 = Math.round((W - cel * COLS) / 2); y0 = Math.round((H - cel * LINS) / 2) + 4; const e = Math.max(2, Math.min(4, Math.floor(Math.min(W - 24, H - 96) / 36))); area = { e, x: Math.round(W / 2 - 18 * e), y: Math.round(H / 2 - 18 * e) + 2, l: Z * e }; },
      ini() { VA.sfx('pesado', { vol: 0.4 }); },
      quadro(dt, pr, seg, pt) {
        t += dt; treme = Math.max(0, treme - dt); if (msg && (msg.t -= dt) < 0) msg = null; poeira = poeira.filter((p) => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += dt * 0.0004; return p.t > 0; }); if (fim) return;
        resta -= dt; if (resta <= 0) { diz('A TERRA CAIU POR CIMA', '#ff9a8c'); return K.perdeu(j, 1300); }
        if (passa) { passa -= dt; if (passa <= 0) { passa = 0; fase = 1; sel = 0; VA.sfx('pagina'); } return; }
        if (!fase) { sel = mover(pr, sel, COLS, COLS * LINS); if (pr.ok) cava(sel); if (pt && pt.novo) { const c = Math.floor((pt.x - x0) / cel), l = Math.floor((pt.y - y0) / cel); if (c >= 0 && c < COLS && l >= 0 && l < LINS) cava(l * COLS + c); } } else { sel = mover(pr, sel, N, PED); if (pr.ok) gira(sel); if (pt && pt.novo) { const c = Math.floor((pt.x - area.x) / area.l), l = Math.floor((pt.y - area.y) / area.l); if (c >= 0 && c < N && l >= 0 && l < N) gira(l * N + c); } }
        K.placar((fase ? `Pedaços certos: ${certos()} de ${PED}` : `Pedaços achados: ${casas.filter((c) => c.ped && !c.v).length} de ${achar}`) + `. Tempo: ${Math.max(0, Math.ceil(resta / 1000))}`);
      },
      pinta(g, dt) { // o giro termina aqui: depois da vitória o jogo só pinta, e a última peça parava torta
        giros.forEach((q, i) => { visual[i] += (q - visual[i]) * Math.min(1, (dt || 16) / 70); }); if (fim) { fim += dt || 16; t += dt || 16; }
        g.drawImage(fundo, 0, 0); relogio(g, W, resta / TEMPO); g.imageSmoothingEnabled = false;
        if (!fase) {
          bloco(g, x0 - 5, y0 - 5, cel * COLS + 10, cel * LINS + 10, MAD); R(g, '#241814', x0, y0, cel * COLS, cel * LINS); let n = 0;
          casas.forEach((c, i) => {
            const x = x0 + (i % COLS) * cel, y = y0 + ((i / COLS) | 0) * cel, mexe = treme && i === sel ? ((t / 30) | 0) % 2 : 0, k = c.ped ? n++ : -1;
            if (!c.v) { R(g, '#33231d', x + 1, y + 1, cel - 2, cel - 2); for (let q = 0; q < 4; q++) R(g, '#4a342a', x + 4 + ((i * 7 + q * 9) % (cel - 8)), y + 5 + ((i * 5 + q * 7) % (cel - 9)), 3, 1); if (c.ped) { const l = 18, s = cel - 8; g.drawImage(cv.c, (k % 2) * l, (k >> 1) * l, l, l, x + 4, y + 4 + Math.round(Math.sin(t / 260 + k) * 1), s, s); } return; }
            const p = c.v > 1 ? TERRA : ['#543c30', '#6e5040', '#8a6850', '#a88668', '#c4a484']; for (let q = 0; q < cel; q++) for (let u = 0; u < cel; u += 2) R(g, p[q < 2 || u < 2 ? 3 : q > cel - 3 || u > cel - 4 ? 0 : ruido(x + u, y + q, 4, 3) > 0.6 ? 2 : 1], x + u + mexe, y + q, 2, 1);
            if (c.ped && ((t / 140 + i * 3) | 0) % 14 < 3) { const X = x + (cel >> 1), Y = y + (cel >> 1); R(g, OURO[4], X - 3, Y, 7, 1); R(g, OURO[4], X, Y - 3, 1, 7); }
          });
          K.cursor(g, x0 + (sel % COLS) * cel, y0 + ((sel / COLS) | 0) * cel, cel, cel); letra(g, 'O BRILHO MOSTRA ONDE TEM PEDAÇO', W >> 1, y0 - 18, '#ffe8b0');
        } else {
          const { x, y, l, e } = area, S = 36 * e; bloco(g, x - 8, y - 8, S + 16, S + 16, MAD); R(g, '#e8dcc0', x - 3, y - 3, S + 6, S + 6); if (!fim) for (let i = 1; i < N; i++) { R(g, '#c4b494', x + i * l, y - 3, 1, S + 6); R(g, '#c4b494', x - 3, y + i * l, S + 6, 1); }
          giros.forEach((v, i) => { const c = i % N, q = (i / N) | 0, X = x + c * l + l / 2, Y = y + q * l + l / 2; if (!fim) R(g, v % 4 === 0 ? 'rgba(140,220,120,.28)' : 'rgba(120,80,50,.16)', x + c * l + 1, y + q * l + 1, l - 2, l - 2); g.save(); g.translate(X, Y); g.rotate(visual[i] * Math.PI / 2); g.drawImage(cv.c, c * Z, q * Z, Z, Z, -l / 2, -l / 2, l, l); g.restore(); });
          if (fim) { const k = Math.min(1, fim / 700); for (let i = 0; i < 12; i++) { const a = i * 0.524 + t / 900, d = S * 0.62 * k; R(g, i & 1 ? OURO[4] : '#ffffff', Math.round(x + S / 2 + Math.cos(a) * d), Math.round(y + S / 2 + Math.sin(a) * d), 2, 2); } letra(g, 'INTEIRO DE NOVO', W >> 1, y - 22, '#ffe08a'); } else { K.cursor(g, x + (sel % N) * l, y + ((sel / N) | 0) * l, l, l); letra(g, 'GIRE ATÉ FICAR IGUAL AO MODELO', W >> 1, y - 22, '#ffe8b0'); const m = x - 66 >= 4 ? 44 : 0; if (m) { bloco(g, x - 66, y + 10, m, m, MAD); R(g, '#e8dcc0', x - 63, y + 13, m - 6, m - 6); g.drawImage(cv.c, x - 62, y + 14); letra(g, 'MODELO', x - 44, y, '#ffe8b0'); } }
        }
        poeira.forEach((p) => R(g, TERRA[3], Math.round(p.x), Math.round(p.y), 2, 2)); if (msg) letra(g, msg.s, W >> 1, H - 34, msg.c);
      },
    }; return cheia(j);
  };
})();
