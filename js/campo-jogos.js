// VANAE — os quatro minigames da missão do Mestre Hálvar (js/campo.js), em tela cheia.
//   serrar: puxar a serra na hora certa · forjar: manter o ferro no calor certo · cristais: pegar o que cai na caverna · runas: alinhar as rodas
// Todos usam js/enigmas.js: teclado, mouse, toque e controle já funcionam. Depois de três tentativas, um amigo ajuda (js/campo.js).
(function () {
  const VA = window.VA, K = VA.enigmas.kit, D = VA.desenho, A = VA.arte34, { R, linha, circulo, elipse, tela } = D, { bloco, bola, MAD, OURO, PEN } = A;
  const { ceu, morros, peca, pessoa, letra, cheia, lim } = VA.jogoKit, J = (VA.jogosCampo = {});
  const ACO = ['#3c4460', '#5e6a86', '#8a98b4', '#b8c6d8', '#eef6ff'], CASCA = ['#3a2218', '#5a3622', '#7a4c2e', '#96643c', '#b48250'], MIOLO = ['#a8743c', '#c89454', '#e0b070', '#f0cc90', '#fbe4b4'];
  const barra = (g, x, y, w, k, cor) => { bloco(g, x - 2, y - 2, w + 4, 9, MAD); R(g, '#1a1220', x, y, w, 5); const c = Math.round(w * lim(k, 0, 1)); R(g, cor, x, y, c, 5); R(g, 'rgba(255,255,255,.4)', x, y, c, 1); };
  const vidas = (g, x, y, n, total) => { for (let i = 0; i < total; i++) { const c = i < n ? '#e8505c' : '#4a3440', a = x + i * 11; R(g, '#1a1220', a - 1, y - 1, 9, 8); R(g, c, a, y, 3, 3); R(g, c, a + 4, y, 3, 3); R(g, c, a, y + 2, 7, 2); R(g, c, a + 1, y + 4, 5, 1); R(g, c, a + 2, y + 5, 3, 1); if (i < n) R(g, '#ffb4b0', a + 1, y, 1, 1); } };
  const solta = (l, x, y, n, cor, f) => { for (let i = 0; i < n; i++) l.push({ x, y, vx: (Math.random() - 0.5) * 0.16 * f, vy: -0.04 - Math.random() * 0.12 * f, c: cor[(Math.random() * cor.length) | 0], t: 0, v: 420 + Math.random() * 380 }); };
  const mexe = (l, dt) => l.filter((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.0004 * dt; return p.t < p.v; });
  const mostra = (g, l) => l.forEach((p) => R(g, p.c, p.x | 0, p.y | 0, 2, p.t < p.v * 0.5 ? 2 : 1));

  // ==================== serrar: a serra vai e volta; puxe quando ela estiver do seu lado ====================
  J.serrar = function () {
    const TORAS = 3, PUXA = 5, VIDAS = 5; let W, H, fundo, fase = Math.PI / 2, tora = 0, corte = 0, erros = 0, usou = false, msg = null, po = [], cai = 0, trava = 0, t = 0, ir = 0;
    const chao = () => H - 40, cx = () => Math.round(W / 2), vai = () => Math.sin(fase), diz = (s, c) => { msg = { s, c, t: 620 }; };
    const j = {
      titulo: 'A serra de dois', sub: 'Aperte quando a serra chegar no seu lado.', sair: 'Parar', estado: () => ({ vai: vai(), usou, trava, tora, corte, erros }),
      medir(a, b) {
        W = a; H = b; const q = tela(W, H), g = q.g; fundo = q.c; ceu(g, W, 0, chao(), ['#5a94c8', '#7aaed4', '#9cc6d8', '#c4dcc8', '#e4e8b4']); morros(g, W, H, chao() - 62, 22, 0.02, '#3c7058', '#5c9068', 2); morros(g, W, H, chao() - 30, 12, 0.03, '#2f6a44', '#4a8c50', 5);
        for (let x = 6, i = 0; x < W + 30; x += 34, i++) if (Math.abs(x - W / 2) > 70) peca(g, 'v_pinho' + (i % 3), x, chao() + (i % 2) * 5 - 2);
        R(g, '#4a8a44', 0, chao(), W, H); R(g, '#7cba5a', 0, chao(), W, 1); const r = VA.rng(5); for (let i = 0; i < 150; i++) R(g, ['#3c7a3e', '#64a650', '#e8d898'][(r() * 3) | 0], (r() * W) | 0, chao() + 3 + ((r() * 36) | 0), 2, 1); peca(g, 'v_lenha', W * 0.12, chao() + 16); peca(g, 'v_cepo', W * 0.88, chao() + 18);
      },
      ini() { VA.sfx('passarinho', { vol: 0.5 }); },
      quadro(dt, pr, seg, pt) {
        t += dt; if (msg && (msg.t -= dt) < 0) msg = null; po = mexe(po, dt); if (cai) { cai += dt; if (cai > 1000) { cai = 0; corte = 0; } return; }
        if (trava > 0) { trava -= dt; return; }
        const antes = vai(); fase += dt * (0.0034 + tora * 0.0007); const v = vai(); if (v > 0.2) usou = false; // cada ida e volta vale uma puxada
        if (Math.sign(Math.cos(fase)) !== Math.sign(Math.cos(fase - dt * 0.0034))) VA.sfx('gazua', { vol: 0.35 }); if (Math.abs(v - antes) > 0.02 && Math.random() < 0.35) solta(po, cx() + v * 5, chao() - 18, 1, MIOLO, 0.7);
        if (pr.ok || pr.esq || pt.novo) {
          if (v < -0.62 && !usou) { usou = true; corte++; ir = 200; VA.sfx('corte', { vol: 0.6 }); solta(po, cx(), chao() - 16, 14, MIOLO, 1.2); diz(v < -0.9 ? 'ISSO' : 'BOM', v < -0.9 ? '#ffe08a' : '#c8f0a0'); if (corte >= PUXA) { tora++; cai = 1; VA.sfx('quebrar'); VA.sfx('pesado', { vol: 0.7 }); if (tora >= TORAS) K.venceu(j, 1500); } }
          else if (!usou) { erros++; trava = 520; VA.sfx('negado'); diz('PRENDEU', '#ff9a8c'); if (erros >= VIDAS) K.perdeu(j, 1300); }
        }
        ir = Math.max(0, ir - dt); K.placar(`Toras: ${tora} de ${TORAS}`);
      },
      pinta(g, dt) {
        if (j.pronto) { po = mexe(po, dt || 16); if (cai) cai += dt || 16; } g.drawImage(fundo, 0, 0); const c = cx(), b = chao(), v = vai(), des = Math.round(v * 13), k = Math.min(1, cai / 500), some = tora >= TORAS && cai > 900;
        [[-34, 1], [30, -1]].forEach(([d]) => { linha(g, c + d - 8, b + 4, c + d + 6, b - 6, MAD[0]); linha(g, c + d - 7, b + 4, c + d + 7, b - 6, MAD[3]); linha(g, c + d + 9, b + 4, c + d - 5, b - 6, MAD[0]); linha(g, c + d + 8, b + 4, c + d - 6, b - 6, MAD[2]); });
        const fatia = (x0, w, dy, ponta) => { for (let y = 0; y < 24; y++) R(g, CASCA[y < 2 ? 4 : y < 7 ? 3 : y < 14 ? 2 : y < 20 ? 1 : 0], x0, b - 28 + y + dy, w, 1); for (let x = 5; x < w; x += 9) R(g, CASCA[0], x0 + x, b - 22 + ((x * 7) % 13) + dy, 4, 1); if (ponta) { elipse(g, x0 + w, b - 16 + dy, 6, 12, '#2c1a1e'); elipse(g, x0 + w, b - 16 + dy, 5, 11, MIOLO[3]); elipse(g, x0 + w, b - 16 + dy, 3, 7, MIOLO[1]); elipse(g, x0 + w, b - 16 + dy, 2, 4, MIOLO[3]); } R(g, '#2c1a1e', x0, b - 29 + dy, w, 1); R(g, '#2c1a1e', x0, b - 4 + dy, w, 1); };
        if (!some) { fatia(c - 66, 65, 0, k > 0); fatia(c + 1, 60, Math.round(k * k * 26), true); if (!k) { R(g, '#1c1014', c - 1, b - 29, 3, Math.round((corte / PUXA) * 24)); R(g, MIOLO[2], c - 2, b - 29, 1, Math.round((corte / PUXA) * 24)); } }
        // as pessoas: o herói à esquerda, o lenhador à direita, cada um puxando na sua vez
        pessoa(g, VA.estado.classe, 2, 0, c - 92 + Math.round(des * 0.5), b + 3); pessoa(g, 'nortenho2', 1, 0, c + 92 + Math.round(des * 0.5), b + 3);
        const y = b - 30 + (k ? 0 : Math.round((corte / PUXA) * 24)) - (k ? 6 : 0), x0 = c - 76 + des, x1 = c + 76 + des; R(g, '#1c1826', x0, y - 1, x1 - x0, 7); R(g, ACO[3], x0, y, x1 - x0, 4); R(g, ACO[4], x0, y, x1 - x0, 1); for (let x = x0; x < x1; x += 4) { R(g, ACO[2], x, y + 4, 3, 1); R(g, ACO[1], x + 1, y + 5, 1, 1); } [x0 - 3, x1].forEach((x) => { R(g, '#2c1a1e', x - 1, y - 9, 5, 16); R(g, MAD[3], x, y - 8, 3, 14); R(g, MAD[4], x, y - 8, 1, 14); });
        mostra(g, po); if (msg) letra(g, msg.s, c, b - 78 - Math.round((620 - msg.t) / 50), msg.c);
        // a régua: a parte dourada é o seu lado
        const L = 120, rx = c - 60, ry = 30; bloco(g, rx - 3, ry - 3, L + 6, 12, MAD); R(g, '#1a1220', rx, ry, L, 6); R(g, usou ? '#6a5a30' : '#f0c454', rx, ry, Math.round(L * 0.19), 6); R(g, usou ? '#6a5a30' : '#fdeaa0', rx, ry, Math.round(L * 0.05), 6); const m = Math.round(rx + ((v + 1) / 2) * (L - 3)); R(g, '#ffffff', m, ry - 3, 3, 12); R(g, '#1a1220', m - 1, ry - 3, 1, 12); R(g, '#1a1220', m + 3, ry - 3, 1, 12);
        barra(g, c - 50, 10, 100, (tora * PUXA + (cai ? 0 : corte)) / (TORAS * PUXA), '#a0d870'); vidas(g, c + 62, 9, VIDAS - erros, VIDAS);
      },
    };
    return cheia(j);
  };

  // ==================== forjar: segure o fole para esquentar, solte para esfriar ====================
  J.forjar = function () {
    const META = 9, BATIDAS = 15, INT = 1150; let W, H, fundo, t = 0, calor = 20, ate = 2200, bat = 0, bons = 0, martelo = 0, fa = [], msg = null, sopro = 0, som = 0, quente = false;
    const zona = () => { const m = 58 + Math.sin(t / 3100) * 16; return [m - 12, m + 12]; }, chao = () => H - 40, cx = () => Math.round(W / 2), diz = (s, c) => { msg = { s, c, t: 700 }; };
    const j = {
      titulo: 'Ferro quente', sub: 'Segure para soprar o fogo. Deixe o calor na faixa dourada.', sair: 'Parar', estado: () => ({ calor, zona: zona(), bat, bons }),
      medir(a, b) {
        W = a; H = b; const q = tela(W, H), g = q.g; fundo = q.c; for (let y = 0, i = 0; y < chao(); y += 13, i++) for (let x = -((i % 2) * 14); x < W; x += 28) bloco(g, x, y, 28, 13, ['#1e1826', '#2c2434', '#382e42', '#443850', '#54485e']);
        R(g, '#3a2c34', 0, chao(), W, H); R(g, '#5c4650', 0, chao(), W, 1); const r = VA.rng(3); for (let i = 0; i < 90; i++) R(g, ['#2c2028', '#4a3842'][(r() * 2) | 0], (r() * W) | 0, chao() + 3 + ((r() * 36) | 0), 3, 1);
        const c = Math.round(W * 0.24), h = chao(); for (let y = h - 74; y < h; y += 9) for (let x = c - 40 + (((y - h) / 9) % 2 ? 0 : -6); x < c + 40; x += 13) bloco(g, Math.max(c - 40, x), y, Math.min(13, c + 40 - x), 9, PEN); R(g, '#160c14', c - 26, h - 52, 52, 36); bloco(g, c - 46, h - 80, 92, 8, PEN); for (let y = h - 91, i = 0; y > -11; y -= 11, i++) for (let x = c - 22 - (i % 2) * 7; x < c + 22; x += 15) { const a = Math.max(c - 22, x); bloco(g, a, y, Math.min(x + 15, c + 22) - a, 11, PEN); }
        [[0.56, 'martelo'], [0.62], [0.68]].forEach(([x], i) => { const X = Math.round(W * x); R(g, MAD[1], X - 9, 50, 60, 3); linha(g, X, 53, X, 78, MAD[3]); linha(g, X + 1, 53, X + 1, 78, MAD[1]); R(g, ACO[1 + (i % 2)], X - 4, 76, 10, 5); R(g, ACO[3], X - 4, 76, 10, 1); });
      },
      ini() { VA.sfx('fogo', { vol: 0.6 }); },
      quadro(dt, pr, seg, pt) {
        t += dt; if (msg && (msg.t -= dt) < 0) msg = null; martelo = Math.max(0, martelo - dt); fa = mexe(fa, dt); quente = !!(seg.ok || seg.cima || pt.baixo); sopro += ((quente ? 1 : 0) - sopro) * Math.min(1, dt / 120); calor = lim(calor + (quente ? 0.036 : -0.022) * dt, 0, 100);
        if (quente && (som -= dt) < 0) { som = 420; VA.sfx('vento', { vol: 0.3 }); solta(fa, W * 0.24, chao() - 34, 3, ['#ffb84c', '#ff7a3c'], 1); }
        if ((ate -= dt) <= 0) {
          ate = INT; bat++; martelo = 240; const [a, b] = zona(), e = [cx() + 24, chao() - 40]; VA.sfx('martelo');
          if (calor >= a && calor <= b) { bons++; diz('BOA', '#ffe08a'); solta(fa, ...e, 18, ['#fff0b8', '#ffb84c', '#ff7a3c'], 1.6); VA.sfx('pino', { vol: 0.8 }); } else { diz(calor > b ? 'QUEIMOU' : 'FRIO DEMAIS', calor > b ? '#ff9a8c' : '#a8d0ff'); solta(fa, ...e, 5, ['#8a98b4'], 0.8); }
          if (bons >= META) K.venceu(j, 1500); else if (BATIDAS - bat < META - bons) K.perdeu(j, 1500);
        }
        K.placar(`Pregos: ${bons} de ${META}. Faltam ${BATIDAS - bat} batidas`);
      },
      pinta(g, dt) {
        if (j.pronto) { fa = mexe(fa, dt || 16); martelo = Math.max(0, martelo - (dt || 16)); t += dt || 16; } g.drawImage(fundo, 0, 0); const b = chao(), f = Math.round(W * 0.24), c = cx() + 24, q = calor / 100;
        // o fogo cresce com o calor
        for (let i = 0; i < 13; i++) { const h = 8 + q * 20 + Math.sin(t / 90 + i * 1.7) * 5, x = f - 24 + i * 4; R(g, '#d8442c', x, b - 17 - h, 4, h); R(g, '#ff8a3c', x, b - 17 - h * 0.7, 4, h * 0.7); if (i > 2 && i < 10) R(g, '#ffe08a', x, b - 17 - h * 0.38, 4, h * 0.38); } g.fillStyle = `rgba(255,140,60,${0.06 + q * 0.14})`; g.fillRect(0, 0, W, b); R(g, '#1a1016', f - 26, b - 17, 52, 3);
        // fole e herói
        const ab = Math.round(9 - sopro * 6 + Math.sin(t / 110) * sopro * 2), px = f - 74; R(g, '#2c1a1e', px + 8, b - 25 - ab, 28, 4 + ab * 2); R(g, '#7a4a30', px + 9, b - 24 - ab, 26, 2 + ab * 2); for (let k = 0; k < 4; k++) R(g, '#4a2a1e', px + 12 + k * 6, b - 23 - ab, 1, ab * 2); [b - 27 - ab, b - 22 + ab].forEach((y) => { R(g, '#2c1a1e', px + 6, y - 1, 32, 5); R(g, MAD[3], px + 7, y, 30, 3); R(g, MAD[4], px + 7, y, 30, 1); }); R(g, ACO[1], px + 37, b - 25, 14, 4); pessoa(g, VA.estado.classe, 2, 0, px - 4, b + 8 + Math.round(sopro * 2));
        // bigorna, ferro e Brida
        R(g, '#1c1826', c - 17, b - 34, 36, 9); R(g, ACO[1], c - 16, b - 33, 34, 7); R(g, ACO[3], c - 16, b - 33, 34, 1); R(g, '#1c1826', c - 9, b - 26, 20, 14); R(g, ACO[0], c - 8, b - 26, 18, 13); R(g, '#1c1826', c - 14, b - 13, 30, 17); R(g, MAD[2], c - 13, b - 12, 28, 15); R(g, MAD[4], c - 13, b - 12, 28, 1);
        const cor = q < 0.3 ? '#7a5a5c' : q < 0.46 ? '#c8503c' : q < 0.72 ? '#ff9a3c' : q < 0.86 ? '#ffd870' : '#fffbe0'; R(g, '#1c1826', c - 24, b - 38, 38, 6); R(g, cor, c - 23, b - 37, 36, 4); R(g, 'rgba(255,255,255,.4)', c - 23, b - 37, 36, 1);
        pessoa(g, 'armeira', 1, 0, c + 42, b + 6); const an = martelo ? 0.2 + (1 - martelo / 240) * -1.1 : -0.9 - Math.max(0, 1 - ate / 500) * 0.5, hx = c + 33, hy = b - 20, mx = Math.round(hx - Math.cos(an) * 26), my = Math.round(hy + Math.sin(an) * 26); for (let k = 0; k < 3; k++) linha(g, hx, hy + k, mx, my + k, [MAD[0], MAD[3], MAD[1]][k]); bloco(g, mx - 6, my - 6, 12, 14, ACO);
        bloco(g, c + 60, b - 14, 40, 18, MAD); for (let i = 0; i < bons; i++) { const x = c + 64 + (i % 5) * 7, y = b - 15 - ((i / 5) | 0) * 9; R(g, '#1c1826', x - 2, y - 9, 6, 11); R(g, ACO[3], x - 1, y - 8, 4, 2); R(g, ACO[2], x, y - 6, 2, 7); }
        mostra(g, fa); if (msg) letra(g, msg.s, c, b - 82 - Math.round((700 - msg.t) / 60), msg.c);
        // o medidor de calor
        const L = Math.min(190, W - 110), x0 = Math.round(W / 2 - L / 2), y = 30, [a, z] = zona(); bloco(g, x0 - 3, y - 3, L + 6, 13, MAD); ['#4a78aa', '#7a5a8a', '#c8503c', '#ff7a3c', '#fff0b8'].forEach((k, i) => R(g, k, x0 + Math.round((i * L) / 5), y, Math.ceil(L / 5), 7)); g.fillStyle = 'rgba(20,10,24,.62)'; g.fillRect(x0, y, Math.round((a / 100) * L), 7); g.fillRect(x0 + Math.round((z / 100) * L), y, L - Math.round((z / 100) * L), 7); R(g, '#f0c454', x0 + Math.round((a / 100) * L), y - 1, Math.round(((z - a) / 100) * L), 1); R(g, '#f0c454', x0 + Math.round((a / 100) * L), y + 7, Math.round(((z - a) / 100) * L), 1);
        const m = x0 + Math.round(q * (L - 3)); R(g, '#1a1220', m - 1, y - 5, 5, 16); R(g, '#ffffff', m, y - 4, 3, 14); barra(g, cx() - 50, 10, 100, bons / META, '#ffce5a');
      },
    };
    return cheia(j);
  };

  // ==================== cristais: a caverna solta cristais e pedras; a cesta pega ====================
  J.cristais = function () {
    const META = 14, VIDAS = 3; let W, H, fundo, x, alvo = null, cai = [], ate = 900, n = 0, erros = 0, t = 0, fa = [], msg = null, dir = 2, anda = 0, treme = 0, dor = 0; const chao = () => H - 34, diz = (s, c) => { msg = { s, c, t: 560 }; };
    const cristal = (g, x, y, k) => { const c = [['#5a3c98', '#8460c8', '#b494ec', '#f0e4ff'], ['#2a5a9c', '#4a90d8', '#8accf8', '#eefaff']][k]; [[0, -7, 1], [-1, -6, 3], [-2, -4, 5], [-3, -2, 7], [-3, 0, 7], [-2, 2, 5], [-1, 4, 3], [0, 6, 1]].forEach(([a, b, w]) => { R(g, '#1c1430', x + a - 1, y + b, w + 2, 2); }); [[0, -7, 1], [-1, -6, 3], [-2, -4, 5], [-3, -2, 7], [-3, 0, 7], [-2, 2, 5], [-1, 4, 3]].forEach(([a, b, w]) => { R(g, c[1], x + a, y + b, w, 2); R(g, c[2], x + a, y + b, Math.ceil(w / 2), 2); R(g, c[0], x + a + w - 1, y + b, 1, 2); }); R(g, c[3], x - 1, y - 4, 1, 4); };
    const j = {
      titulo: 'Chuva de cristais', sub: 'Ande para os lados e pegue os cristais. Fuja das pedras.', sair: 'Sair daqui', estado: () => ({ x, n, erros, cai, W }),
      medir(a, b) {
        const k = W ? x / W : 0.5; W = a; H = b; x = k * W; const q = tela(W, H), g = q.g; fundo = q.c; R(g, '#17122a', 0, 0, W, H); const r = VA.rng(12);
        for (let i = 0; i < 260; i++) R(g, ['#1f1938', '#261f42', '#120e22'][(r() * 3) | 0], (r() * W) | 0, (r() * H) | 0, 4 + ((r() * 12) | 0), 2 + ((r() * 3) | 0)); for (let X = 0; X < W; X++) { const h = 14 + Math.round(Math.sin(X * 0.05) * 6 + Math.sin(X * 0.17) * 4); R(g, '#0e0a1c', X, 0, 1, h); R(g, '#3a3060', X, h, 1, 2); }
        for (let i = 0; i < 9; i++) { const X = Math.round(((i + 0.5) * W) / 9 + r() * 14 - 7), h = 14 + ((r() * 14) | 0); for (let y = 0; y < h; y++) { const w = Math.max(1, Math.round((1 - y / h) * 7)); R(g, '#0e0a1c', X - w, 12 + y, w * 2, 1); R(g, '#3a3060', X - w, 12 + y, 1, 1); } if (i % 2) cristal(g, X, 24 + h, (i >> 1) % 2); }
        for (let X = 14, i = 0; X < W; X += 58, i++) if (i % 2) peca(g, 'cristal_nevoa', X, chao() - 1); else peca(g, 'cogumelos_luz', X, chao()); R(g, '#2c2440', 0, chao(), W, H); R(g, '#54487c', 0, chao(), W, 1); for (let i = 0; i < 100; i++) R(g, ['#211a34', '#3c3258'][(r() * 2) | 0], (r() * W) | 0, chao() + 3 + ((r() * 30) | 0), 3, 1);
      },
      ini() { VA.sfx('brilho'); },
      quadro(dt, pr, seg, pt) {
        t += dt; dor = Math.max(0, dor - dt); treme = Math.max(0, treme - dt); if (msg && (msg.t -= dt) < 0) msg = null; fa = mexe(fa, dt); if (pt.novo || pt.baixo) alvo = pt.x; let v = seg.esq ? -1 : seg.dir ? 1 : 0; if (v) alvo = null; else if (alvo !== null) { if (Math.abs(alvo - x) > 3) v = Math.sign(alvo - x); else alvo = null; }
        x = lim(x + v * 0.17 * dt, 16, W - 16); if (v) { dir = v < 0 ? 1 : 2; anda += dt; } else anda = 0;
        if ((ate -= dt) <= 0) { const pedra = cai.length && Math.random() < 0.34 + n * 0.012; ate = 780 - n * 22; cai.push({ x: lim(pedra ? x + (Math.random() - 0.5) * 120 : x + (Math.random() - 0.5) * 340, 18, W - 18), y: 22, v: 0.045 + n * 0.0022 + Math.random() * 0.02, pedra, k: (Math.random() * 2) | 0, a: 420 }); }
        cai = cai.filter((c) => {
          if (c.a > 0) { c.a -= dt; return true; } c.y += c.v * dt; const topo = chao() - 30;
          if (!c.fora && c.y > topo && c.y < topo + 16 && Math.abs(c.x - x) < (c.pedra ? 11 : 15)) { if (c.pedra) { erros++; dor = 500; treme = 260; VA.sfx('ferido'); VA.sfx('baque'); diz('AI', '#ff9a8c'); solta(fa, c.x, c.y, 8, ['#8f98ac', '#5a6478'], 1); if (erros >= VIDAS) K.perdeu(j, 1200); } else { n++; VA.sfx('sino', { f: 620 + n * 34, vol: 0.5 }); solta(fa, c.x, c.y, 9, ['#c8a0ff', '#8accf8', '#ffffff'], 1); if (n >= META) K.venceu(j, 1400); } return false; }
          if (c.y > chao() - 2) { VA.sfx(c.pedra ? 'pesado' : 'gelo', { vol: 0.3 }); solta(fa, c.x, chao() - 3, 6, c.pedra ? ['#8f98ac', '#5a6478'] : ['#8accf8', '#c8a0ff'], 0.8); return false; } return true;
        }); K.placar(`Cristais: ${n} de ${META}`);
      },
      pinta(g, dt) {
        if (j.pronto) fa = mexe(fa, dt || 16); const s = treme ? Math.round(Math.sin(t / 16) * 2) : 0; g.drawImage(fundo, s, 0); if (s) { R(g, '#17122a', s > 0 ? 0 : W + s, 0, Math.abs(s), H); }
        cai.forEach((c) => { const y = Math.round(c.y + (c.a > 0 ? Math.sin(t / 22) : 0)), X = Math.round(c.x + (c.a > 0 ? Math.sin(t / 17) : 0)); g.fillStyle = 'rgba(8,4,20,.45)'; const w = 3 + Math.round((c.y / H) * 6); g.fillRect(X - w, chao() + 4, w * 2, 2); if (c.pedra) { bola(g, X, y, 7, 6, ['#30384a', '#4c5468', '#6c7488', '#8f98ac', '#b4bccc']); } else { circulo(g, X, y, 10, 'rgba(190,150,255,.12)'); circulo(g, X, y, 7, 'rgba(190,150,255,.14)'); cristal(g, X, y, c.k); } });
        pessoa(g, VA.estado.classe, dir, anda ? 1 + (((anda / 90) | 0) % 7) : 0, x, chao() + 10); if (dor && ((t / 70) | 0) % 2) { g.fillStyle = 'rgba(255,90,90,.22)'; g.fillRect(x - 12, chao() - 26, 24, 36); }
        const X = Math.round(x), y = chao() - 26; [-7, 6].forEach((a) => { R(g, '#2c1a1e', X + a - 1, y + 8, 4, 14); R(g, '#e8b48c', X + a, y + 8, 2, 13); }); R(g, '#2c1a1e', X - 15, y, 30, 9); for (let a = 0; a < 28; a++) for (let b = 0; b < 7; b++) R(g, (((a >> 1) + b) % 2 ? MAD[3] : MAD[2]), X - 14 + a, y + 1 + b); R(g, MAD[4], X - 15, y, 30, 2); for (let i = 0; i < Math.min(5, n); i++) cristal(g, X - 10 + i * 5, y - 3 - (i % 2), i % 2);
        mostra(g, fa); if (msg) letra(g, msg.s, X, y - 22, msg.c); barra(g, W / 2 - 50, 10, 100, n / META, '#b494ec'); vidas(g, Math.round(W / 2) + 62, 9, VIDAS - erros, VIDAS);
      },
    };
    return cheia(j);
  };

  // ==================== runas: girar uma roda também gira a de fora, para o outro lado ====================
  J.runas = function () {
    const N = 12, RAIO = [22, 38, 54, 70], PAL = [['#5a3c98', '#8460c8', '#c8a0ff'], ['#2a5a9c', '#4a90d8', '#a8dcff'], ['#1c6a54', '#2ea878', '#9cf0c4'], ['#8a5a1c', '#d49a34', '#fdeaa0']];
    const pos = [0, 0, 0, 0], gira = [0, 0, 0, 0], arte = []; let W, H, fundo, sel = 0, t = 0, giros = 0, luz = 0, mexeu = false; const cx = () => Math.round(W / 2), cy = () => Math.round(H / 2) + 8;
    const vira = (i, d, quieto) => { pos[i] = (pos[i] + d + N) % N; if (!quieto) gira[i] -= d; if (i < 3) { pos[i + 1] = (pos[i + 1] - d + N) % N; if (!quieto) gira[i + 1] += d; } };
    const certo = () => pos.every((p) => p === 0), abertas = () => { let k = 0; while (k < 4 && pos[k] === 0) k++; return k; };
    const roda = (i) => { // uma argola com runas e uma única abertura, no alto
      const q = tela(160, 160), g = q.g, [a, b, c] = PAL[i], r0 = RAIO[i] - 6, r1 = RAIO[i] + 6; for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) { const dx = x - 79.5, dy = y - 79.5, d = Math.hypot(dx, dy); if (d < r0 || d > r1) continue; if (dy < 0 && Math.abs(dx) < 6) continue; R(g, d < r0 + 1.4 || d > r1 - 1.4 || (dy < 0 && Math.abs(dx) < 8) ? c : (dx + dy < 0 ? b : a), x, y); }
      for (let k = 1; k < N; k++) { const n = (k / N) * Math.PI * 2 - Math.PI / 2, x = Math.round(80 + Math.cos(n) * RAIO[i]), y = Math.round(80 + Math.sin(n) * RAIO[i]); [[0, -2], [0, -1], [0, 0], [0, 1], [k % 2 ? 1 : -1, -1], [k % 3 ? -1 : 1, 1], [k % 4 ? 1 : 0, 0]].forEach(([u, v]) => R(g, '#fff6d8', x + u, y + v)); } return q.c;
    };
    const j = {
      titulo: 'A tinta das runas', sub: 'Ponha a abertura das quatro rodas no alto. Comece pela roda do meio.', sair: 'Parar', estado: () => ({ pos, sel, vira }),
      medir(a, b) {
        W = a; H = b; const q = tela(W, H), g = q.g; fundo = q.c; for (let y = 0; y < H; y += 16) bloco(g, -4, y, W + 8, 16, ['#1a1330', '#241b40', '#2c224c', '#352a5a', '#40346a']); const l = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.55); l.addColorStop(0, 'rgba(160,120,255,.28)'); l.addColorStop(1, 'rgba(8,4,20,.6)'); g.fillStyle = l; g.fillRect(0, 0, W, H);
        elipse(g, cx(), cy() + 3, 84, 82, '#0e0a1e'); circulo(g, cx(), cy(), 82, '#5a3a24'); circulo(g, cx(), cy(), 80, '#8c5a34'); circulo(g, cx(), cy(), 78, '#120c24'); R(g, '#8c5a34', cx() - 7, cy() - 84, 14, 10); R(g, '#f0c454', cx() - 5, cy() - 84, 10, 2); [[0.1, 0.8, '#c8a0ff'], [0.88, 0.3, '#5cd09c'], [0.12, 0.28, '#f0c454'], [0.9, 0.78, '#4a90d8']].forEach(([x, y, c]) => { const X = Math.round(W * x), Y = Math.round(H * y); if (Math.abs(X - cx()) < 96) return; R(g, '#0e0a1e', X - 8, Y - 13, 17, 20); R(g, '#7a8ab0', X - 7, Y - 8, 15, 14); R(g, c, X - 6, Y - 2, 13, 7); R(g, '#ffffff', X - 5, Y - 7, 2, 9); R(g, MAD[3], X - 3, Y - 13, 7, 5); });
        if (!arte.length) for (let i = 0; i < 4; i++) arte.push(roda(i));
      },
      ini() { do { for (let k = 0; k < 14; k++) vira((Math.random() * 4) | 0, Math.random() < 0.5 ? 1 : -1, true); } while (pos.filter((p) => p !== 0).length < 3); VA.sfx('magia'); },
      quadro(dt, pr, seg, pt) {
        t += dt; for (let i = 0; i < 4; i++) gira[i] *= Math.pow(0.988, dt); const k = abertas(); luz += (k - luz) * Math.min(1, dt / 160); let d = pr.dir || pr.ok ? 1 : pr.esq ? -1 : 0;
        if (pr.cima && sel < 3) { sel++; VA.sfx('passar'); } if (pr.baixo && sel > 0) { sel--; VA.sfx('passar'); }
        if (pt.novo) { const r = Math.hypot(pt.x - cx(), pt.y - cy()), i = RAIO.findIndex((q) => Math.abs(q - r) <= 8); if (i >= 0) { sel = i; d = pt.x < cx() ? -1 : 1; } }
        if (d) { const antes = abertas(); vira(sel, d); giros++; mexeu = true; VA.sfx('pino'); if (abertas() > antes) VA.sfx('sino', { f: 520 + abertas() * 130, vol: 0.5 }); if (certo()) { VA.sfx('magia'); K.venceu(j, 1900); } } K.placar(`Rodas certas: ${abertas()} de 4 · giros: ${giros}`);
      },
      pinta(g, dt) {
        if (j.pronto) { t += dt || 16; luz += (5.4 - luz) * 0.05; for (let i = 0; i < 4; i++) gira[i] *= 0.85; } g.drawImage(fundo, 0, 0); const X = cx(), Y = cy(), topo = luz < 0.05 ? 14 : luz >= 4 ? 84 + (luz - 4) * 70 : 14 + luz * 17;
        for (let i = 3; i >= 0; i--) { g.save(); g.translate(X, Y); g.rotate(((pos[i] + gira[i]) / N) * Math.PI * 2); g.drawImage(arte[i], -80, -80); g.restore(); if (i === sel && !j.pronto) { g.strokeStyle = `rgba(255,240,190,${0.65 + Math.sin(t / 160) * 0.3})`; g.lineWidth = 1; [RAIO[i] - 8, RAIO[i] + 8].forEach((r) => { g.beginPath(); g.arc(X, Y, r, 0, 6.3); g.stroke(); }); } }
        [[7, 0.18], [4, 0.4], [2, 0.9]].forEach(([w, a]) => { g.fillStyle = `rgba(255,236,170,${a})`; g.fillRect(X - w, Math.round(Y - topo), w * 2, Math.round(topo)); }); circulo(g, X, Y, 13, '#1a1030'); circulo(g, X, Y, 12, '#8460c8'); circulo(g, X, Y, 9 + Math.round(Math.sin(t / 220)), '#ffe08a'); circulo(g, X - 2, Y - 2, 4, '#ffffff');
        if (!mexeu) letra(g, 'GIRAR UMA MEXE NA VIZINHA', X, 6, '#ffe08a'); else if (j.pronto) letra(g, 'A LUZ PASSOU', X, 6, '#ffe08a');
      },
    };
    return cheia(j);
  };
})();
