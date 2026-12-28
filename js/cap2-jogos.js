// VANAE — os quatro minigames do Ato I, Capítulo 2, em tela cheia.
//   colheita: cortar o trigo no ritmo · engrenagens: montar o caminho da força, com poucas peças · alvo: arco com vento · justa: escolher a altura e segurar na batida
// Todos usam js/enigmas.js: teclado, mouse, toque e controle já funcionam. Depois de três tentativas, um amigo ajuda (js/cap2-cenas.js).
(function () {
  const VA = window.VA, K = VA.enigmas.kit, D = VA.desenho, A = VA.arte34, { R, linha, circulo, elipse, tela } = D, { bloco, MAD, OURO } = A, { ceu, morros, peca, pessoa, letra, cheia, lim } = VA.jogoKit, { engrenagem, cavalo, PALHA, AZUL, ACO } = A.c2;
  const J = (VA.c2.jogos = {}), larg = (n) => (VA.arte.objetos[n] || { width: 30 }).width;
  const nuvem = (g, x, y, k, c, l) => { [[0, 0, k, 6], [k * 0.5, -5, k * 0.55, 6], [-k * 0.5, 2, k * 0.5, 5]].forEach(([u, v, r, s]) => elipse(g, Math.round(x + u), Math.round(y + v), Math.round(r), s, c)); elipse(g, Math.round(x - 2), Math.round(y - 3), Math.round(k * 0.7), 3, l); };
  const tubo = (g, x0, y0, x1, y1, e, cores) => { for (let i = 0; i < e; i++) linha(g, Math.round(x0), Math.round(y0) + i, Math.round(x1), Math.round(y1) + i, cores[i === 0 ? 0 : i === e - 1 ? 0 : i === 1 ? 2 : 1]); };
  const barra = (g, x, y, w, k, cor) => { bloco(g, x - 2, y - 2, w + 4, 9, MAD); R(g, '#1a1220', x, y, w, 5); R(g, cor, x, y, Math.round(w * lim(k, 0, 1)), 5); R(g, 'rgba(255,255,255,.45)', x, y, Math.round(w * lim(k, 0, 1)), 1); };

  // ==================== colheita: a foice canta e o trigo cai ====================
  // Cada moita chega na linha de corte junto com uma nota da música. Coelhos passam no meio: neles não se corta.
  J.colheita = function () {
    const BAT = 600, VEL = 0.1, NOTAS = [523, 659, 784, 659, 587, 698, 880, 784];
    let W, H, fundo, chao, t = -2600, moitas = [], voam = [], golpe = 0, msg = null, certos = 0, total = 0, feixes = 0, seq = 0, fim = 0;
    const DES = 'x.x.x.x.x.x.xxx.x.x.xxx.x.c.x.x.xxx.x.xxxx.c.x.xxx.x.xxxx.xxxx'.split(''), px = () => Math.round(W * 0.27), corte = () => px() + 26, sol = () => H - 58, X = (m) => corte() + (m.t - t) * VEL;
    DES.forEach((c, i) => { if (c !== '.') { moitas.push({ t: i * (BAT / 2) + 600, coelho: c === 'c', n: i, fase: i % 3 }); if (c === 'x') total++; } }); const META = Math.ceil(total * 0.65), DUR = DES.length * (BAT / 2) + 1500;
    const diz = (s, c) => { msg = { s, c, t: 520 }; };
    const j = {
      titulo: 'A colheita', sub: 'Corte quando o trigo chegar na foice. Não corte os coelhos.', sair: 'Parar', estado: () => ({ certos, total, META, t, prox: moitas.find((m) => !m.ok && !m.foi && !m.coelho) }),
      medir(a, b) {
        W = a; H = b; let q = tela(W, H), g = q.g; fundo = q.c; ceu(g, W, 0, sol(), ['#6a9ad0', '#86b2da', '#a8cade', '#cfdccc', '#f0dca4', '#f6cc84']); morros(g, W, H, sol() - 34, 20, 0.016, '#8ba06a', '#b0be80', 2); morros(g, W, H, sol() - 14, 9, 0.03, '#b08e3c', '#d6b45a', 5);
        peca(g, 'c2_moinho', W * 0.78, sol() - 14); peca(g, 'c2_celeiro', W * 0.1, sol() - 2);
        q = tela(W + 64, H - sol()); g = q.g; chao = q.c; R(g, '#7a5a2c', 0, 0, W + 64, H); R(g, '#d6b45a', 0, 0, W + 64, 1); R(g, '#a07c3a', 0, 1, W + 64, 4); for (let x = 0; x < W + 64; x++) { const s = (x % 64) * 7919; for (let k = 0; k < 3; k++) if ((s >> (k * 3)) % 5 === 0) R(g, ['#8c6a34', '#64481e', '#b08c46'][k], x, 6 + ((s >> k) % (H - sol() - 8)), 3, 1); }
      },
      ini() { VA.sfx('vento', { vol: 0.4 }); },
      quadro(dt, pr, seg, pt) {
        const antes = t; t += dt; golpe = Math.max(0, golpe - dt); if (msg && (msg.t -= dt) < 0) msg = null;
        if (Math.floor(antes / BAT) !== Math.floor(t / BAT) && t < DUR - 1200) VA.sfx('passo', { vol: 0.5 });
        if (golpe < 90 && (pr.ok || pr.cima || pr.baixo || pr.dir || pr.esq || pt.novo)) {
          golpe = 190; VA.sfx('corte', { vol: 0.5 }); const m = moitas.filter((q) => !q.ok && !q.foi).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0], e = m ? Math.abs(m.t - t) : 999;
          if (e < 165) {
            if (m.coelho) { m.foi = true; m.pulo = 1; certos = Math.max(0, certos - 1); diz('COELHO!', '#ff8a7c'); VA.sfx('negado'); } else { m.ok = true; certos++; feixes++; seq++; VA.sfx('sino', { f: NOTAS[seq % NOTAS.length], vol: 0.55 }); diz(e < 70 ? 'PERFEITO!' : 'BOM!', e < 70 ? '#ffe08a' : '#c8f0a0'); for (let i = 0; i < 9; i++) voam.push({ x: X(m) + (Math.random() - 0.5) * 20, y: sol() - 6 - Math.random() * 14, vx: -0.03 - Math.random() * 0.07, vy: -0.08 - Math.random() * 0.1, t: 0 }); voam.push({ f: true, x: X(m), y: sol() - 8, vx: -0.17, vy: -0.2, t: 0 }); }
          }
        }
        moitas.forEach((m) => { if (!m.ok && !m.foi && t - m.t > 165) { m.foi = true; if (!m.coelho) { seq = 0; diz('PASSOU', '#d8c8d8'); } } }); voam = voam.filter((v) => { v.t += dt; v.x += v.vx * dt; v.y += v.vy * dt; v.vy += 0.00055 * dt; return v.t < (v.f ? 760 : 700); });
        K.placar(`Trigo colhido: ${certos}. Precisa de ${META}`); if (t > DUR && !fim) { fim = 1; if (certos >= META) { VA.sfx('trovao', { vol: 0.5 }); K.venceu(j, 1600); } else { diz('CHUVA!', '#a8c8ec'); VA.sfx('trovao'); K.perdeu(j, 1700); } }
      },
      pinta(g, dt) {
        if (j.pronto) t += dt || 16; const k = lim(t / DUR, 0, 1), an = Math.max(0, t); g.drawImage(fundo, 0, 0); // as nuvens de chuva vão fechando o céu
        for (let i = 0; i < 9; i++) nuvem(g, W * 1.15 - k * W * 1.1 + i * W * 0.13 + (i % 2) * 14, 14 + (i % 3) * 13, 34 + (i % 4) * 7, k > 0.55 ? '#5a6480' : '#7c88a2', k > 0.55 ? '#7a86a2' : '#a2aec4'); g.fillStyle = `rgba(34,40,78,${0.34 * k})`; g.fillRect(0, 0, W, H);
        const rol = Math.round(t * VEL); g.drawImage(chao, -(((rol % 64) + 64) % 64), sol()); for (let x = -((((rol * 0.6) % 34) + 34) % 34) - 34, i = 0; x < W + 40; x += 34, i++) peca(g, 'c2_trigo' + (i % 2) + ['', '_1', '_2', '_1'][((t / 260) | 0) % 4], x, sol() + 2);
        moitas.forEach((m) => { const x = X(m); if (x < -40 || x > W + 40) return; if (m.coelho) { const y = sol() + 16 - Math.abs(Math.sin(t / 130 + m.n)) * 9 - (m.pulo ? 14 : 0); [[-6, -9, 13, 8, '#f0e4d4'], [4, -15, 8, 8, '#fff6e8'], [5, -23, 2, 9, '#f0e4d4'], [9, -23, 2, 9, '#f0e4d4'], [9, -12, 1, 2, '#2a1a22'], [-9, -8, 4, 4, '#ffffff'], [-5, -2, 4, 2, '#d8c4b0'], [4, -2, 4, 2, '#d8c4b0']].forEach(([a, b, w, h, c]) => { R(g, '#4a3428', x + a - 1, y + b - 1, w + 2, h + 2); }); [[-6, -9, 13, 8, '#f0e4d4'], [4, -15, 8, 8, '#fff6e8'], [5, -23, 2, 9, '#f0e4d4'], [9, -23, 2, 9, '#f0e4d4'], [-9, -8, 4, 4, '#ffffff'], [-5, -2, 4, 2, '#d8c4b0'], [4, -2, 4, 2, '#d8c4b0'], [9, -12, 1, 2, '#2a1a22']].forEach(([a, b, w, h, c]) => R(g, c, x + a, y + b, w, h)); return; } if (m.ok) peca(g, 'c2_toco', x, sol() + 18); else { peca(g, 'c2_trigo' + (m.n % 2) + ['', '_1', '_2'][(((t / 240) | 0) + m.fase) % 3], x, sol() + 19); peca(g, 'c2_trigo' + ((m.n + 1) % 2), x + 5, sol() + 22); } });
        // linha de corte: uma argola que fecha quando a próxima moita chega
        const c = corte(), y = sol() + 10, pr = moitas.find((m) => !m.ok && !m.foi && !m.coelho), a = pr ? lim((pr.t - t) / 900, 0, 1) : 1; elipse(g, c, y + 9, 20, 5, 'rgba(255,224,138,.35)'); if (pr && a < 1 && !j.pronto) { g.strokeStyle = `rgba(255,240,190,${1 - a})`; g.lineWidth = 1; g.beginPath(); g.ellipse(c, y + 9, 20 + a * 30, 5 + a * 8, 0, 0, 6.3); g.stroke(); }
        // Juca vai atrás, juntando os feixes
        pessoa(g, 'juca', 2, j.pronto ? 0 : 1 + (((an / 90) | 0) % 7), px() - 62, sol() + 21); for (let i = 0; i < Math.min(4, feixes); i++) peca(g, 'c2_feixe', px() - 62 + (i % 2 ? 5 : -5), sol() + 2 - (i >> 1) * 8 - Math.abs(Math.sin(an / 180)) * 2);
        pessoa(g, VA.estado.classe, 2, j.pronto ? 0 : 1 + (((an / 90) | 0) % 7), px(), sol() + 22); const ang = golpe ? -1.5 + (1 - golpe / 190) * 2.7 : -1.5, hx = px() + 7, hy = sol() + 7, bx = hx + Math.cos(ang) * 22, by = hy + Math.sin(ang) * 15; tubo(g, hx, hy, bx, by, 4, ['#2c1a1e', '#8a6034', '#c89858']); for (let i = 0; i < 13; i++) { const q = ang + 0.2 + i * 0.09, r = 23 - i * 0.5; circulo(g, Math.round(hx + Math.cos(q) * r), Math.round(hy + Math.sin(q) * r * 0.7), 2, '#2a2a3a'); } for (let i = 0; i < 13; i++) { const q = ang + 0.2 + i * 0.09, r = 23 - i * 0.5; R(g, i > 8 ? '#ffffff' : '#c4d0e4', hx + Math.cos(q) * r, hy + Math.sin(q) * r * 0.7, 2, 2); }
        voam.forEach((v) => { if (v.f) peca(g, 'c2_feixe', v.x, v.y); else R(g, PALHA[3], v.x, v.y, 3, 1); }); if (msg) letra(g, msg.s, c, sol() - 38 - Math.round((520 - msg.t) / 40), msg.c); if (t < 0) letra(g, 'PREPARE A FOICE', W / 2, H * 0.34, '#ffe08a'); if (k > 0.72) { const n = (k - 0.72) * 260; for (let i = 0; i < n; i++) { const x = ((i * 97 + t * 0.05) % W + W) % W, q = (i * 53 + t * 0.34) % H; linha(g, x | 0, q | 0, (x - 2) | 0, (q + 6) | 0, '#b8d4f0'); } }
        barra(g, W / 2 - 60, 8, 120, certos / META, certos >= META ? '#a0d870' : '#ffce5a');
      },
    };
    return cheia(j);
  };

  // ==================== engrenagens: monte o caminho e puxe a alavanca ====================
  // Quatro tamanhos de peça e poucas de cada. Peça grande bate nos pregos; alguns pinos não servem para nada; o moinho tem lado certo para girar.
  // Nada avisa se está certo: só puxando a alavanca, e cada puxada errada gasta óleo. Toda fase tem uma única solução (conferida por programa).
  // m = motor [x, y, tamanho] · s = rodas do moinho [x, y, tamanho, lado] · p = pinos · x = pregos · e = quantas peças de cada tamanho
  const FASES = [
    { m: [28, 84, 2], s: [[240, 117, 2, 1]], p: [[76, 34], [91, 96], [146, 88], [194, 85]], x: [], e: [1, 1, 1, 1], r: [-1, 3, 1, 2] },
    { m: [12, 44, 0], s: [[223, 26, 1, -1]], p: [[52, 122], [58, 58], [116, 31], [125, 84], [164, 29], [194, 40]], x: [[199, 58], [215, 60]], e: [1, 2, 1, 1], r: [-1, 3, 2, -1, 1, 0], aviso: 'PEÇA GRANDE BATE NO PREGO' },
    { m: [12, 36, 0], s: [[264, 108, 1, 1]], p: [[32, 23], [75, 45], [119, 102], [147, 41], [177, 98], [197, 46], [224, 107], [227, 73]], x: [[247, 51], [101, 82]], e: [2, 2, 1, 2], r: [0, 3, -1, 3, 2, -1, 1, -1], aviso: 'OLHE O LADO DA SETA' },
    { m: [12, 84, 0], s: [[185, 66, 1, 1], [246, 104, 2, -1]], p: [[46, 42], [58, 97], [104, 41], [122, 101], [155, 78], [164, 124], [204, 128]], x: [[124, 57], [148, 146]], e: [2, 2, 1, 1], r: [-1, 3, -1, 2, 0, 1, 1], aviso: 'AGORA SÃO DUAS RODAS' },
    { m: [28, 112, 2], s: [[196, 24, 1, -1], [244, 105, 0, 1]], p: [[46, 51], [90, 97], [112, 51], [138, 103], [158, 37], [172, 83], [197, 124], [218, 68], [221, 100]], x: [[63, 23], [175, 8], [216, 149]], e: [3, 2, 1, 1], r: [-1, 3, -1, 0, 1, 2, -1, 1, 0] },
    { m: [28, 61, 2], s: [[283, 79, 0, 1], [232, 12, 0, -1]], p: [[69, 112], [92, 61], [108, 40], [137, 27], [144, 98], [164, 55], [169, 28], [206, 42], [206, 112], [259, 130], [271, 100]], x: [[127, 127], [42, 124], [62, 132]], e: [3, 2, 2, 3], r: [-1, 3, -1, 1, 2, -1, 0, 2, 3, 1, 0], aviso: 'A ÚLTIMA PARTE' },
  ];
  const PASSO = [12, 20, 28, 36], TAM_E = [[10, 6], [18, 10], [25, 14], [33, 18]], MET = [['#4a2a14', '#7a4a20', '#a86c30', '#d09448', '#f0c478'], ACO, ['#3a2410', '#6a4418', '#9a6c24', '#cc9a3a', '#f4d070']], cacheE = {}, QF = 4;
  const quadroE = (tam, pal, q) => { const k = tam + '_' + pal + '_' + q; if (!cacheE[k]) { const [r, n] = TAM_E[tam], { c, g: h } = tela(96, 96); engrenagem(h, 48, 48, r, n, q / QF, MET[pal]); D.contorno(c, 0, 0, 96, 96, '#1c1218'); cacheE[k] = c; } return cacheE[k]; };
  const giroE = (tam) => (TAM_E[tam][1] % 4 ? TAM_E[tam][1] / 2 : TAM_E[tam][1] / 4) * QF; // depois disto o desenho se repete
  const roda = (g, x, y, tam, fase, pal) => { const P = giroE(tam); g.drawImage(quadroE(tam, pal, ((Math.round(fase * QF) % P) + P) % P), Math.round(x) - 48, Math.round(y) - 48); };
  const toca = (a, b) => { const d = Math.hypot(a.x - b.x, a.y - b.y), s = PASSO[a.tam] + PASSO[b.tam]; return Math.abs(d - s) < 1.3 ? 1 : d < s ? -1 : 0; }; // 1 = os dentes encaixam · -1 = uma em cima da outra
  J.engrenagens = function () {
    const fl = VA.estado.flags, OLEO = 5; let W, H, fundo, ox = 0, oy = 0, et = Math.min(FASES.length - 1, fl.a2eng || 0), pinos = [], motor, fins, sel = 0, t = 0, gira = 0, oleo = OLEO, liga = null, msg = null, tranco = 0, est = [], espera = 0; const fila = []; for (let k = 0; k < 4; k++) for (const p of [0, 2]) for (let q = 0; q < giroE(k); q++) fila.push([k, p, q]); for (let k = 0; k < 3; k++) for (let q = 0; q < giroE(k); q++) fila.push([k, 1, q]);
    const F = () => FASES[et], diz = (s, c, ms) => { msg = { s, c, t: ms || 1700 }; }, todas = () => [motor, ...fins, ...pinos.filter((p) => p.tam >= 0)];
    const monta = () => { const f = F(); motor = { x: f.m[0], y: f.m[1], tam: f.m[2] }; fins = f.s.map(([x, y, tam, d]) => ({ x, y, tam, lado: d, fim: true })); pinos = f.p.map(([x, y]) => ({ x, y, tam: -1, cai: 0 })); est = f.e.slice(); sel = 0; oleo = OLEO; liga = null; if (f.aviso) diz(f.aviso, '#ffe08a', 2600); };
    const cabe = (p, k) => { const q = { x: p.x, y: p.y, tam: k }; return F().x.every(([x, y]) => Math.hypot(p.x - x, p.y - y) >= PASSO[k] + 4) && todas().every((o) => o === p || toca(q, o) >= 0); };
    // troca a peça do pino pela próxima que existe na caixa e cabe ali; depois da maior, o pino fica vazio
    const muda = (i, d) => { const p = pinos[i]; if (!p || liga || espera) return; sel = i; const antes = p.tam; if (antes >= 0) est[antes]++; let k = antes; for (let n = 0; n < 5; n++) { k += d; if (k > 3) k = -1; if (k < -1) k = 3; if (k < 0 || (est[k] > 0 && cabe(p, k))) break; } p.tam = k; if (k >= 0) { est[k]--; p.cai = 160; VA.sfx('pino'); } else VA.sfx(antes < 0 ? 'negado' : 'voltar'); if (antes < 0 && k < 0) diz('NADA CABE AQUI', '#ff9a8c', 900); };
    const puxa = () => {
      if (liga || espera) return; const l = todas(); l.forEach((r) => { r.pai = null; r.dir = 0; r.nivel = -1; }); motor.dir = 1; motor.nivel = 0; const q = [motor]; let preso = null, fundoN = 0;
      while (q.length) { const a = q.shift(); l.forEach((b) => { if (b === a || toca(a, b) !== 1) return; if (!b.dir) { b.dir = -a.dir; b.pai = a; b.nivel = a.nivel + 1; fundoN = Math.max(fundoN, b.nivel); q.push(b); } else if (b.dir === a.dir && !preso) preso = [a, b]; }); }
      const certo = !preso && fins.every((f) => f.dir === f.lado); liga = { t: 0, preso, certo, fim: 380 + fundoN * 170 + (certo ? 1300 : 700), n: -1 }; VA.sfx('alavanca'); VA.sfx('rangido', { vol: 0.5 });
    };
    const naAlav = (x, y) => x > W - 58 && y > H - 62, alvos = () => [...pinos.map((p) => [p.x + ox, p.y + oy]), [W - 30, H - 32]];
    const anda = (dx, dy) => { const l = alvos(), [x, y] = l[sel]; let m = null; l.forEach(([a, b], i) => { if (i === sel) return; const f = (a - x) * dx + (b - y) * dy, s = Math.abs((a - x) * dy) + Math.abs((b - y) * dx); if (f < 4) return; const n = f + s * 1.8; if (!m || n < m.n) m = { i, n }; }); if (m) { sel = m.i; VA.sfx('passar'); } };
    const j = {
      titulo: 'As engrenagens do moinho', mesa: true, sub: 'Leve a força do motor até o moinho. Depois, puxe a alavanca.', sair: 'Parar', estado: () => ({ et, pinos, est, oleo, liga, muda, puxa, fase: F(), fases: FASES.length }),
      medir(a, b) {
        W = a; H = b; ox = Math.round((W - 296) / 2); oy = Math.max(20, Math.round((H - 206) / 2)); const q = tela(W, H), g = q.g; fundo = q.c; for (let y = 0, i = 0; y < H; y += 18, i++) { bloco(g, -6, y, W + 12, 18, ['#1c1016', '#3a2420', '#4a3028', '#5a3c30', '#6c4a3a']); for (let x = (i * 53) % 90; x < W; x += 90) { R(g, '#1c1016', x, y, 1, 18); R(g, '#8a94ac', x + 4, y + 4); R(g, '#8a94ac', x - 5, y + 12); } }
        const l = g.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.5, W * 0.6); l.addColorStop(0, 'rgba(255,196,110,.24)'); l.addColorStop(1, 'rgba(12,4,18,.5)'); g.fillStyle = l; g.fillRect(0, 0, W, H); bloco(g, -2, H - 46, W + 4, 48, MAD); R(g, '#2a1a1c', 0, H - 47, W, 1); for (let x = 12; x < W; x += 60) circulo(g, x, H - 41, 1, '#8a94ac');
      },
      ini() { monta(); VA.sfx('rangido', { vol: 0.4 }); },
      quadro(dt, pr, seg, pt) {
        t += dt; tranco = Math.max(0, tranco - dt); if (msg && (msg.t -= dt) < 0) msg = null; pinos.forEach((p) => { p.cai = Math.max(0, p.cai - dt); }); for (let k = 0; k < 2 && fila.length; k++) quadroE(...fila.shift()); // os quadros das rodas são feitos aos poucos, sem engasgar
        if (liga) {
          liga.t += dt; if (!(liga.preso && liga.t > 380 + Math.max(liga.preso[0].nivel, liga.preso[1].nivel) * 170)) gira += dt * 0.006; else if (!liga.bateu) { liga.bateu = true; tranco = 500; VA.sfx('ranger'); VA.sfx('baque'); }
          const n = Math.floor((liga.t - 200) / 170); if (n > liga.n && n <= Math.max(...todas().map((r) => r.nivel))) { liga.n = n; VA.sfx('pino', { vol: 0.6 }); }
          if (liga.t > liga.fim) {
            if (liga.certo) { espera = 700; liga = null; VA.sfx('acerto'); diz('FUNCIONOU', '#c8f0a0', 700); fl.a2eng = et + 1; } else {
              oleo--; const pr2 = liga.preso, longe = fins.some((f) => !f.dir); liga = null; VA.sfx('errou'); diz(pr2 ? 'TRAVOU. DUAS GIRAM PARA O MESMO LADO' : longe ? 'A FORÇA NÃO CHEGOU' : 'GIROU PARA O LADO ERRADO', '#ff9a8c', 2200); if (oleo <= 0) { diz('ACABOU O ÓLEO', '#ff9a8c', 2200); K.perdeu(j, 1700); }
            }
          }
        } else if (espera) { espera -= dt; if (espera <= 0) { espera = 0; if (et < FASES.length - 1) { et++; monta(); VA.sfx('pedra_chega', { vol: 0.5 }); } else { delete fl.a2eng; diz('O MOINHO ACORDOU', '#ffe08a', 1600); liga = null; K.venceu(j, 1600); } } } else {
          if (pr.dir) anda(1, 0); if (pr.esq) anda(-1, 0); if (pr.cima) anda(0, -1); if (pr.baixo) anda(0, 1); if (pr.ok) { if (sel === pinos.length) puxa(); else muda(sel, 1); }
          if (pt.novo) { if (naAlav(pt.x, pt.y)) { sel = pinos.length; puxa(); } else { let m = null; pinos.forEach((p, i) => { const d = Math.hypot(p.x + ox - pt.x, p.y + oy - pt.y); if (d < (p.tam < 0 ? 17 : PASSO[p.tam] + 3) && (!m || d < m.d)) m = { i, d }; }); if (m) muda(m.i, 1); } }
        }
        K.placar(`Parte ${et + 1} de ${FASES.length} · Óleo: ${oleo}`);
      },
      pinta(g) {
        if (j.pronto) gira += 0.05; g.drawImage(fundo, 0, 0); const tr = tranco ? (((t / 30) | 0) % 2 ? 1 : -1) : 0, roda1 = (r) => (liga ? liga.t > 200 + r.nivel * 170 && r.dir : j.pronto || espera ? r.dir : r === motor && 0);
        F().x.forEach(([x, y]) => { x += ox; y += oy; circulo(g, x, y, 5, '#1c1016'); circulo(g, x, y, 4, '#7a3a34'); circulo(g, x - 1, y - 1, 2, '#d8705c'); R(g, '#ffd8c0', x - 2, y - 2); });
        pinos.forEach((p) => { const x = p.x + ox, y = p.y + oy; circulo(g, x, y, 6, '#1c1016'); circulo(g, x, y, 5, '#525e80'); circulo(g, x - 1, y - 1, 3, '#a8b4cc'); });
        // a fase de cada roda sai da anterior, para os dentes se encaixarem
        const fase = (r) => { if (r === motor) return gira * (motor.dir && (liga || espera || j.pronto) ? 1 : 0); if (!r.pai || !roda1(r)) return 0; const q = Math.atan2(r.y - r.pai.y, r.x - r.pai.x), n = TAM_E[r.tam][1]; return (q * TAM_E[r.pai.tam][1]) / 6.28318 - fase(r.pai) + ((q + Math.PI) * n) / 6.28318 - 0.5; };
        [motor, ...fins, ...pinos].forEach((r) => { if (r.tam < 0) return; const viva = roda1(r), ruim = liga && liga.bateu && liga.preso.includes(r); roda(g, r.x + ox + (ruim ? tr : 0), r.y + oy - Math.round((r.cai || 0) / 16), r.tam, fase(r), viva ? 2 : r === motor || r.fim ? 1 : 0); if (ruim) letra(g, 'X', r.x + ox, r.y + oy - 3, '#ff6a5a'); });
        // a seta de cada roda do moinho mostra para que lado ela precisa girar
        fins.forEach((f, k) => { const x = f.x + ox, y = f.y + oy, r = PASSO[f.tam] + 7, d = f.lado, ok = roda1(f) && f.dir === d, c = ok ? '#c8f0a0' : '#ffe08a'; for (let a = -2.5; a <= -0.62; a += 0.05) { R(g, '#1c1016', Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 4, 4); } for (let a = -2.5; a <= -0.62; a += 0.05) R(g, c, Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); const pa = d > 0 ? -0.62 : -2.5, px = Math.round(x + Math.cos(pa) * r), py = Math.round(y + Math.sin(pa) * r); for (let i = 0; i < 5; i++) R(g, c, px - 4 + i - (d > 0 ? 0 : 0), py + 1 + i, 9 - i * 2, 1); const baixo = !pinos.some((p) => Math.abs(p.x - f.x) < 24 && p.y > f.y && p.y - f.y < PASSO[f.tam] + 20); letra(g, k ? 'ESTEIRA' : 'MOINHO', f.y < 40 ? x + PASSO[f.tam] + 30 : Math.min(W - 24, x), f.y < 40 ? y - 3 : baixo ? y + PASSO[f.tam] + 6 : y - PASSO[f.tam] - 18, c); });
        letra(g, 'MOTOR', Math.max(18, motor.x + ox), motor.y + oy + PASSO[motor.tam] + 6, '#c8f0a0');
        // embaixo: a caixa de peças, o óleo e a alavanca
        [0, 1, 2, 3].forEach((k) => { const x = 14 + k * 46, y = H - 38, n = est[k], on = pinos[sel] && pinos[sel].tam === k; bloco(g, x, y, 42, 34, ['#1c1016', '#2a1a1c', on ? '#6a4430' : '#3a2620', '#5a3c30', '#7a5440']); g.globalAlpha = n ? 1 : 0.3; const s = quadroE(k, 0, 0), z = [24, 30, 36, 40][k] * (k === 3 ? 0.75 : 0.8) | 0; g.drawImage(s, 48 - (PASSO[k] + 5), 48 - (PASSO[k] + 5), (PASSO[k] + 5) * 2, (PASSO[k] + 5) * 2, x + 2, y + 17 - (z >> 1), z, z); g.globalAlpha = 1; letra(g, 'X' + n, x + 35, y + 24, n ? '#ffe08a' : '#a08878'); });
        for (let i = 0; i < OLEO; i++) { const x = 208 + i * 11, y = H - 26; if (x > W - 72) break; circulo(g, x, y + 3, 4, '#1c1016'); R(g, '#1c1016', x - 1, y - 4, 3, 5); circulo(g, x, y + 3, 3, i < oleo ? '#e0a030' : '#4a3a34'); R(g, i < oleo ? '#e0a030' : '#4a3a34', x, y - 3, 1, 4); if (i < oleo) R(g, '#fff0b0', x - 1, y + 2, 1, 2); }
        const ax = W - 30, ay = H - 14, on = !!liga; bloco(g, ax - 18, ay - 8, 36, 14, ['#1c1016', '#525e80', '#8490b0', '#bcc8dc', '#f0f6ff']); tubo(g, ax, ay - 6, ax + (on ? 12 : -12), ay - 28, 4, ['#1c1016', '#8490b0', '#e8f0ff']); circulo(g, ax + (on ? 13 : -11), ay - 29, 5, '#1c1016'); circulo(g, ax + (on ? 13 : -11), ay - 29, 4, on ? '#5cb35e' : '#d8544c'); R(g, '#ffffff', ax + (on ? 11 : -13), ay - 31, 2, 2); letra(g, 'LIGAR', ax, ay - 4, '#ffe08a');
        if (!liga && !espera && !j.pronto) { const [x, y] = alvos()[sel], r = sel === pinos.length ? 21 : (pinos[sel].tam < 0 ? 9 : PASSO[pinos[sel].tam]) + 4 + (((t / 260) | 0) % 2); K.cursor(g, x - r, y - r, r * 2, r * 2); }
        for (let i = 0; i < 22; i++) R(g, 'rgba(255,226,160,.4)', ((i * 71 + Math.sin(t / 900 + i) * 9 + W) % W) | 0, ((i * 47 + t * 0.012) % (H - 48)) | 0); if (msg) letra(g, msg.s, W / 2, 9, msg.c);
      },
    };
    return cheia(j);
  };
  // ==================== tiro ao alvo: três rodadas, três flechas ====================
  // A mira balanca com a respiração e o vento empurra a flecha. A bandeirinha mostra para onde.
  J.alvo = function () {
    const ROD = [{ v: 0, alvos: [[0.5, 0, 0]] }, { v: 0.5, alvos: [[0.5, 0.16, 0.0011]] }, { v: -1, alvos: [[0.5, 0.24, 0.0015]] }], META = 50; let W, H, fundo, mx, my, t = 0, rod = 0, tiros = 0, soma = 0, flecha = null, presas = [], msg = null, espera = 600, puxou = false, usouPt = 0;
    const ax = () => { const [x, a, v] = ROD[Math.min(2, rod)].alvos[0]; return W * x + Math.sin(t * v) * W * a; }, ay = () => H * 0.44, RA = () => 34, vento = () => ROD[Math.min(2, rod)].v * 24, bal = () => [Math.sin(t / 620) * 9 + Math.sin(t / 270) * 3, Math.cos(t / 480) * 7];
    const j = {
      titulo: 'Tiro ao alvo', sub: 'Mire, espere a mão firmar e solte a flecha.', sair: 'Parar', estado: () => ({ soma, rod, tiros, ax: ax(), ay: ay(), vento: vento(), espera, flecha: !!flecha, mira: (x, y) => { mx = x; my = y; }, bal: bal(), preve: (ms) => { const [x, a, v] = ROD[Math.min(2, rod)].alvos[0]; return W * x + Math.sin((t + ms) * v) * W * a; } }),
      medir(a, b) {
        W = a; H = b; mx = mx || W / 2; my = my || H * 0.6; const q = tela(W, H), g = q.g; fundo = q.c; const c = Math.round(H * 0.5); ceu(g, W, 0, c, ['#4a86c8', '#68a0d6', '#8abce0', '#b0d4e6', '#d8e8e4']); [[0.15, 24, 28], [0.7, 18, 34], [0.9, 44, 20]].forEach(([x, y, k]) => nuvem(g, x * W, y, k, '#dceaf2', '#ffffff')); morros(g, W, H, c - 14, 12, 0.02, '#6a9a72', '#8cb888', 1);
        peca(g, 'c2_casteloL', W * 0.5, c + 34); [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) peca(g, 'c2_tenda' + ((i + (s > 0 ? 2 : 0)) % 4), W / 2 + s * (W * 0.2 + i * 62), c + 14); });
        for (let y = c + 4; y < H; y++) { const k = (y - c) / (H - c); R(g, k < 0.12 ? '#7ab058' : k < 0.4 ? '#6ca24e' : '#5c9244', 0, y, W, 1); } const r = VA.rng(5); for (let i = 0; i < 260; i++) { const y = c + 6 + r() * (H - c); R(g, r() > 0.5 ? '#86bc62' : '#4e8038', (r() * W) | 0, y | 0, 1 + ((y - c) / 40 | 0), 1 + ((y - c) / 60 | 0)); }
        for (let y = c + 12; y < H; y++) { const k = (y - c - 12) / (H - c - 12), m = 26 + k * W * 0.32; R(g, '#cdb27c', Math.round(W / 2 - m), y, Math.round(m * 2), 1); R(g, '#a58a54', Math.round(W / 2 - m) - 1, y, 2, 1); R(g, '#a58a54', Math.round(W / 2 + m), y, 2, 1); }
        for (let i = 0; i < Math.ceil(W / 24) + 1; i++) { const x = i * 24, d = Math.abs(x - W / 2); if (d > W * 0.3) { const id = ['fazendeira', 'aldea', 'aldeao', 'florista', 'mercador', 'crianca1'].filter((n) => VA.arte.chars[n]); if (id.length) pessoa(g, id[i % id.length], 0, 0, x, c + 40 + (i % 2) * 7); } } for (let x = 0; x < W; x += 1) if (Math.abs(x - W / 2) > W * 0.27) { R(g, '#7a4a2c', x, c + 44, 1, 3); if (x % 26 < 4) R(g, x % 26 === 0 ? '#3a2018' : '#94603a', x, c + 38, 1, 18); }
      },
      ini() { VA.sfx('canecas', { vol: 0.4 }); },
      quadro(dt, pr, seg, pt) {
        t += dt; espera = Math.max(0, espera - dt); if (msg && (msg.t -= dt) < 0) msg = null; const v = 0.13 * dt; if (seg.esq) mx -= v; if (seg.dir) mx += v; if (seg.cima) my -= v; if (seg.baixo) my += v; if (pt.x > 0 && (pt.baixo || Math.hypot(pt.x - usouPt.x, pt.y - usouPt.y) > 0.5)) { mx = pt.x; my = pt.y; usouPt = { x: pt.x, y: pt.y }; } mx = lim(mx, 10, W - 10); my = lim(my, 14, H - 20); if (pt.novo) puxou = true;
        if (flecha) { flecha.t += dt; if (flecha.t >= 460) { const x = flecha.x + vento(), y = flecha.y, d = Math.hypot(x - ax(), y - ay()), p = d < 6 ? 10 : d < 13 ? 8 : d < 20 ? 6 : d < 27 ? 4 : d < RA() ? 2 : 0; if (p) presas.push([x - ax(), y - ay()]); soma += p; tiros++; msg = { s: p === 10 ? 'NA MOSCA! 10' : p ? '+' + p : 'PASSOU LONGE', c: p > 7 ? '#ffe08a' : p ? '#c8f0a0' : '#ff9a8c', t: 900 }; VA.sfx(p ? 'baque' : 'errou'); if (p > 7) { VA.sfx('acerto'); VA.sfx('canecas', { vol: 0.4 }); } flecha = null; espera = 650; if (tiros >= 3) { espera = 1300; } } } else if (tiros >= 3 && !espera) { tiros = 0; rod++; presas = []; if (rod >= 3) { rod = 2; if (soma >= META) K.venceu(j, 1500); else { msg = { s: 'FALTOU POUCO', c: '#ff9a8c', t: 2000 }; K.perdeu(j, 1700); } } else { msg = { s: rod === 1 ? 'AGORA ELE ANDA' : 'MAIS VENTO!', c: '#ffe08a', t: 1200 }; VA.sfx('missao', { vol: 0.5 }); espera = 700; } } else if (!espera && tiros < 3 && (pr.ok || (pt.solto && puxou))) { const b = bal(); flecha = { x: mx + b[0], y: my + b[1], x0: W / 2 + (mx - W / 2) * 0.4, t: 0 }; puxou = false; VA.sfx('flecha'); }
        K.placar(`Rodada ${rod + 1} de 3 · Pontos: ${soma} (precisa de ${META})`);
      },
      pinta(g) {
        g.drawImage(fundo, 0, 0); const x = Math.round(ax()), y = Math.round(ay()), s = RA(); // trilho, pernas e alvo
        if (rod) { bloco(g, Math.round(W * 0.5 - W * 0.27), y + 58, Math.round(W * 0.54), 5, MAD); } elipse(g, x, y + 62, 30, 4, 'rgba(30,40,20,.35)'); [[-20, -8], [20, 8]].forEach(([a, b]) => tubo(g, x + b, y + 6, x + a, y + 60, 5, ['#3a2018', '#8c5a34', '#b8804c'])); circulo(g, x, y, s + 4, '#3a2410'); circulo(g, x, y, s + 3, PALHA[1]); circulo(g, x - 1, y - 1, s + 1, PALHA[3]); [[s, '#f8f0e0'], [27, '#3c6cb4'], [20, '#f8f0e0'], [13, '#c8443c'], [6, '#ffd45c']].forEach(([r, c]) => { circulo(g, x, y, r, '#4a3428'); circulo(g, x, y, r - 1, c); }); presas.forEach(([a, b]) => { tubo(g, x + a, y + b, x + a + 5, y + b + 10, 3, ['#3a2018', '#c89858', '#e8c890']); R(g, '#c8443c', x + a + 3, y + b + 9, 5, 4); R(g, '#ffffff', x + a + 4, y + b + 9, 1, 4); });
        // bandeirinha do vento: comprimento e lado mudam com a força
        const v = ROD[Math.min(2, rod)].v, bx = Math.round(W * 0.15), by = H - 40; bloco(g, bx, by - 62, 3, 64, MAD); const n = v ? 14 + Math.abs(v) * 16 : 5; for (let i = 0; i < n; i++) { const k = v ? Math.sin(t / 110 - i * 0.4) * 2.4 * (i / n) : i * 1.6, px = bx + 1 + (v < 0 ? -i : i + 1), h = 14 - Math.round((i / n) * 5); R(g, '#1c2850', px, by - 61 + k, 1, h + 2); R(g, i % 8 < 4 ? '#e8b84c' : '#3c6cb4', px, by - 60 + k, 1, h); } letra(g, !v ? 'SEM VENTO' : v < 0 ? '< VENTO' : 'VENTO >', bx, by + 8, '#ffffff');
        if (flecha) { const k = flecha.t / 460, e = 1 - Math.pow(1 - k, 1.6), px = flecha.x0 + (flecha.x + vento() * k * k - flecha.x0) * e, py = H - 44 + (flecha.y - H + 44) * e - Math.sin(k * 3.14) * 18, z = 26 * (1 - k * 0.75); tubo(g, px, py, px + (flecha.x0 - flecha.x) * 0.1, py + z, Math.max(3, Math.round(5 - k * 3)), ['#3a2018', '#c89858', '#f0d8a8']); R(g, '#e8f0ff', px - 1, py - 3, 3, 4); R(g, '#c8443c', px - 3 + (flecha.x0 - flecha.x) * 0.1, py + z - 3, 7, 5); }
        const b = bal(), ix = Math.round(mx + b[0]), iy = Math.round(my + b[1]); if (!j.pronto && !flecha && tiros < 3) { [[-12, 0, 7, 1], [6, 0, 7, 1], [0, -12, 1, 7], [0, 6, 1, 7]].forEach(([a, c, w, h]) => { R(g, '#1a1220', ix + a - 1, iy + c - 1, w + 2, h + 2); }); [[-12, 0, 7, 1], [6, 0, 7, 1], [0, -12, 1, 7], [0, 6, 1, 7]].forEach(([a, c, w, h]) => R(g, '#fff6d0', ix + a, iy + c, w, h)); R(g, '#ff6a5a', ix, iy); }
        // o arco, na frente, acompanhando a mira
        const ox = Math.round(W / 2 + (mx - W / 2) * 0.4), oy = H - 28, tens = flecha || espera ? 0 : 1; for (let i = -46; i <= 46; i++) { const h = Math.round(Math.pow(Math.abs(i) / 46, 2) * 20) - (Math.abs(i) > 41 ? 3 : 0); R(g, '#2c1a1e', ox + i, oy - 24 + h, 1, 7); R(g, i % 9 ? '#a06c3c' : '#e8b84c', ox + i, oy - 23 + h, 1, 5); R(g, '#d09c60', ox + i, oy - 23 + h, 1, 1); } linha(g, ox - 45, oy - 3, ox, oy - 3 + tens * 12, '#f0e8d8'); linha(g, ox + 45, oy - 3, ox, oy - 3 + tens * 12, '#f0e8d8'); if (tens && tiros < 3 && !j.pronto) { tubo(g, ox, oy - 42, ox, oy + 8, 3, ['#3a2018', '#c89858', '#f0d8a8']); R(g, '#3a2018', ox - 1, oy - 42, 4, 50); R(g, '#d8b070', ox, oy - 42, 2, 50); [[0, 1], [-1, 2], [-2, 3], [-3, 4]].forEach(([a, c], i) => R(g, '#e8f0ff', ox + a, oy - 50 + i * 2, c + 1 + i, 2)); }
        for (let i = 0; i < 3 - tiros; i++) { const q = W - 24 - i * 9, z = H - 74; R(g, '#3a2018', q - 1, z - 1, 4, 32); R(g, '#e8c890', q, z, 2, 30); R(g, '#e8f0ff', q - 1, z - 3, 4, 4); R(g, '#c8443c', q - 1, z + 23, 4, 7); } if (msg) letra(g, msg.s, W / 2, 18, msg.c);
      },
    };
    return cheia(j);
  };

  // ==================== justa: a altura certa e a mão firme ====================
  // Durante o galope o escudo do rival muda de altura e deixa uma parte aberta. Escolha a altura e segure firme quando as lanças se encontrarem.
  J.justa = function () {
    const RIV = [{ id: 'godo', n: 'SIR GODOFREDO', pts: 1, muda: 1, dur: 5200, jan: 190, pelo: null, manta: ['#4a1c10', '#8a3a18', '#c8642c', '#e88c48', '#ffc080'] }, { id: 'isolda', n: 'DAMA ISOLDA', pts: 2, muda: 2, dur: 4700, jan: 165, pelo: ['#6a6478', '#8a8494', '#c8c4ce', '#e4e0ea', '#ffffff'], manta: ['#14402c', '#1e6044', '#3c9468', '#68c090', '#b0e8c4'] }, { id: 'calado', n: 'CAVALEIRO CALADO', pts: 2, muda: 3, dur: 4300, jan: 145, pelo: ['#14101c', '#241e30', '#383048', '#524866', '#786c90'], manta: ['#24183c', '#3c2a60', '#5c4490', '#8468bc', '#b8a0e8'] }];
    const ALT = ['ALTO', 'MEIO', 'BAIXO']; let W, H, fundo, publico, riv = 0, pts = 0, vidas = 3, t = 0, fase = 'pronto', esc = 1, aberto = 0, trocas = [], bateu = null, cacos = [], msg = null, cam = 0, treme = 0;
    const r = () => RIV[riv], sol = () => H - 48, nova = () => { fase = 'pronto'; t = 0; bateu = null; aberto = (Math.random() * 3) | 0; trocas = []; for (let i = 1; i <= r().muda; i++) trocas.push(r().dur * (0.12 + (i / r().muda) * 0.52)); }, px = () => Math.round(W * 0.3), lanca = 62;
    const rx = () => { const k = (r().dur - t) * 0.17; return px() + lanca * 1.55 + k; }, falta = () => r().dur - t;
    const golpe = (bom, por) => {
      bateu = { bom, t: 0, por }; fase = 'bateu'; treme = 260; VA.sfx('escudo'); VA.sfx('quebrar'); VA.sfx('pesado'); for (let i = 0; i < 20; i++) cacos.push({ x: px() + lanca + 6, y: sol() - 40 + (esc - 1) * 9, vx: (Math.random() - 0.5) * 0.24, vy: -0.05 - Math.random() * 0.18, w: 3 + Math.random() * 6, t: 0 });
      if (bom) { pts++; msg = { s: pts >= r().pts ? 'DERRUBOU!' : 'ACERTOU!', c: '#ffe08a', t: 1500 }; VA.sfx('canecas'); } else { vidas--; msg = { s: por, c: '#ff9a8c', t: 1500 }; }
    };
    const j = {
      titulo: 'A justa', sub: 'Escolha a parte sem proteção. Aperte na hora da batida.', sair: 'Parar', estado: () => ({ riv, pts, vidas, t, fase, aberto, falta: falta(), esc, poe: (e) => { esc = e; }, trocas: trocas.length }),
      medir(a, b) {
        W = a; H = b; let q = tela(W, H), g = q.g; fundo = q.c; const c = sol() - 54; ceu(g, W, 0, c, ['#4a86c8', '#74a8da', '#a4cce4', '#dce4d0', '#f8dca8']); [[0.2, 20, 26], [0.66, 30, 36]].forEach(([x, y, k]) => nuvem(g, x * W, y, k, '#e4ecf0', '#ffffff')); morros(g, W, H, c - 4, 10, 0.02, '#6a9a72', '#8cb888', 2); peca(g, 'c2_casteloL', W * 0.52, c + 36);
        q = tela(384, 74); g = q.g; publico = q.c; bloco(g, -4, 14, 392, 60, MAD); const gente = ['fazendeira', 'aldea', 'aldeao', 'florista', 'mercador', 'crianca1', 'menestrel', 'guarda', 'arqueira', 'crianca2'].filter((n) => VA.arte.chars[n]); [0, 1].forEach((l) => { for (let i = 0; i < 16; i++) if (gente.length) pessoa(g, gente[(i * 3 + l * 5) % gente.length], 0, 0, 12 + i * 24 + l * 10, 40 + l * 16); bloco(g, -4, 41 + l * 17, 392, 6, MAD); }); for (let x = 0; x < 384; x += 48) { R(g, '#1c2850', x, 57, 48, 17); for (let i = 0; i < 48; i++) R(g, (x / 48) % 2 ? '#e8b84c' : '#3c64b0', x + i, 58, 1, 10 + Math.round(Math.sin((i / 48) * 3.14) * 5)); }
      },
      ini() { nova(); VA.sfx('missao', { vol: 0.6 }); },
      quadro(dt, pr, seg, pt) {
        treme = Math.max(0, treme - dt); if (msg && (msg.t -= dt) < 0) msg = null; cacos = cacos.filter((c) => { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 0.0005 * dt; return c.t < 1100; }); if (pr.cima && esc > 0) { esc--; VA.sfx('passar'); } if (pr.baixo && esc < 2) { esc++; VA.sfx('passar'); }
        // no toque: encostar na placa da altura escolhe; encostar no resto da tela é segurar firme
        let bate = pr.ok; if (pt.novo) { const i = pt.x < 62 ? Math.floor((pt.y - (H / 2 - 48)) / 26) : -1; if (i >= 0 && i < 3) { esc = i; VA.sfx('passar'); } else bate = true; }
        if (fase === 'pronto') { t += dt; if (t > 1300) { t = 0; fase = 'corre'; VA.sfx('missao', { vol: 0.4 }); } } else if (fase === 'corre') {
          const a = t; t += dt; cam += dt * 0.15; if (Math.floor(a / 170) !== Math.floor(t / 170)) VA.sfx('passo', { vol: 0.8 }); while (trocas.length && t > trocas[0]) { trocas.shift(); aberto = (aberto + 1 + ((Math.random() * 2) | 0)) % 3; VA.sfx('escudo', { vol: 0.35 }); }
          const e = Math.abs(falta()); if (bate && falta() < 900) { if (e < r().jan) golpe(esc === aberto, 'BATEU NO ESCUDO'); else golpe(false, 'CEDO DEMAIS'); } else if (falta() < -r().jan) golpe(false, 'SEGURE FIRME!');
        } else { bateu.t += dt; cam += dt * 0.15 * Math.max(0, 1 - bateu.t / 1500); if (bateu.t > 1750) { if (vidas <= 0) K.perdeu(j, 900); else if (pts >= r().pts) { if (riv === RIV.length - 1) K.venceu(j, 1500); else { riv++; pts = 0; vidas = Math.min(3, vidas + 1); nova(); } } else nova(); } }
        K.placar(`${r().n} · Acertos: ${pts} de ${r().pts}`);
      },
      pinta(g) {
        const s = treme ? ((treme / 30) | 0) % 2 : 0, y = sol(), corre = fase === 'corre' || (bateu && bateu.t < 1100), k = corre ? ((performance.now() / 95) | 0) % 4 : 4; g.drawImage(fundo, 0, s); for (let x = -(Math.round(cam * 0.55) % 384); x < W; x += 384) g.drawImage(publico, x, y - 88 + s); for (let i = -1; i < W / 120 + 1; i++) peca(g, 'c2_band' + ['', '_1', '_2', '_3'][((performance.now() / 160) | 0) % 4], i * 120 + 60 - (Math.round(cam * 0.55) % 120), y - 26 + s);
        R(g, '#c8aa70', 0, y - 14 + s, W, H); R(g, '#e4cc94', 0, y - 14 + s, W, 1); for (let i = 0; i < 70; i++) { const q = 0.7 + (i % 5) * 0.12, x = (((i * 61 - cam * q) % W) + W) % W; R(g, i % 3 ? '#a88a54' : '#e0c68c', x | 0, y - 10 + ((i * 17) % 54), 3 + (i % 3), 1); }
        const monta = (id, x, y0, esq, pelo, manta, cai, abre) => { // o cavalo, quem monta (com a perna por cima da sela) e o escudo
          const pulo = corre ? [0, -2, -3, -1][k % 4] : 0; g.save(); g.translate(Math.round(x), y0); if (esq) g.scale(-1, 1); elipse(g, 4, 0, 30, 4, 'rgba(60,40,20,.35)'); const m = VA.dims(id), ch = VA.arte.chars[id], cor = VA.arte.chars[id] && D.tom ? manta : manta; void cor;
          cavalo(g, 0, 0, k, pelo, manta); g.save(); if (cai) { g.translate(-cai * 34, -Math.sin(Math.min(1, cai) * 3.14) * 26 + Math.min(1, cai) * 30); g.rotate(-Math.min(1, cai) * 1.5); } if (ch) { const alt = m.pes - 4; g.drawImage(ch, 0, 2 * m.fh, m.fw, alt, Math.round(-m.fw / 2) + 1, -36 + pulo - alt, m.fw, alt); } if (!cai) { bloco(g, -1, -35 + pulo, 6, 13, abre === undefined ? ['#1c1218', '#3c3448', '#5c546c', '#7e768e', '#a8a0b4'] : ACO); bloco(g, -1, -23 + pulo, 9, 5, ['#1c1218', '#3a2a28', '#5a4238', '#7a5c48', '#a08468']); } g.restore(); g.restore();
        };
        const ry = y - 2, hx = px(), alvoY = (e) => -58 + e * 12, L2 = (x, y0, yp, esq, quebrada) => { const d = esq ? -1 : 1, a = [x + d * 4, y0 - 39], c = quebrada ? 26 : lanca; tubo(g, a[0] - d * 14, a[1] + 2, a[0] + d * c, quebrada ? a[1] + (yp - a[1]) * 0.4 : yp, 5, ['#2c1a1e', '#c8443c', '#fff0d8']); for (let i = 8; i < c; i += 14) { const f = i / c; R(g, '#fff0d8', a[0] + d * i, a[1] + (yp - a[1]) * f * (quebrada ? 0.4 : 1) + 1, 6, 3); } if (!quebrada) { R(g, '#2a2a3a', x + d * (c + 2) - 3, yp - 1, 7, 7); R(g, '#e8f0ff', x + d * (c + 2) - 2, yp, 5, 5); } bloco(g, a[0] - 2, a[1], 5, 5, ACO); };
        // rival atrás da cerca, você na frente dela
        const fx = fase === 'pronto' ? W + 60 : bateu ? rx() - bateu.t * 0.17 * Math.max(0.2, 1 - bateu.t / 3400) - 0 : rx(), venceuR = bateu && bateu.bom && pts >= r().pts, cai = venceuR ? Math.min(1, bateu.t / 520) : 0;
        if (fx > -70 && fx < W + 70) { monta(r().id, fx, ry - 12 + s, true, r().pelo, r().manta, cai, aberto); if (!cai) { L2(fx, ry - 12 + s, y - 14 + s, true, !!bateu); [0, 1, 2].forEach((e) => { const yy = ry - 12 + s + alvoY(e); if (e !== aberto) { if (e === 0) { bloco(g, fx - 9, yy - 8, 18, 14, ACO); R(g, '#1a1220', fx - 9, yy - 2, 12, 2); } else if (e === 1) { bloco(g, fx - 13, yy - 3, 11, 13, r().manta); R(g, OURO[3], fx - 9, yy + 1, 3, 5); } else bloco(g, fx - 9, yy, 13, 9, ACO); } else if (((performance.now() / 180) | 0) % 2) circulo(g, Math.round(fx - 11), yy + 2, 4, '#ffe08a'); }); } }
        for (let x = -(Math.round(cam) % 40) - 40; x < W + 40; x += 40) { bloco(g, x, y - 20 + s, 5, 24, MAD); } for (let x = -(Math.round(cam) % 40) - 40, i = Math.floor(cam / 40); x < W + 40; x += 40, i++) { bloco(g, x, y - 17 + s, 40, 12, i % 2 ? ['#1c2850', '#2c4484', '#3c64b0', '#6490d4', '#a4c4f0'] : ['#6a5a48', '#b4a488', '#e0d4b8', '#f4ecd4', '#ffffff']); }
        const cv = bateu && !bateu.bom && vidas <= 0 ? Math.min(1, bateu.t / 520) : 0; monta(VA.estado.classe, hx, y + 24 + s, false, null, AZUL, cv); if (!cv) L2(hx, y + 24 + s, ry - 12 + s + alvoY(esc), false, !!bateu);
        cacos.forEach((c) => { R(g, '#3a2018', c.x - 1, c.y - 1, c.w + 2, 4); R(g, '#e8c890', c.x, c.y, c.w, 2); }); if (corre) for (let i = 0; i < 9; i++) { const q = (performance.now() / 460 + i / 9) % 1; g.globalAlpha = 0.5 * (1 - q); circulo(g, Math.round(hx - 20 - q * 42), Math.round(y + 22 - q * 9 + (i % 3) * 2), 2 + Math.round(q * 4), '#ecd8a8'); } g.globalAlpha = 1;
        // placas de altura (à esquerda) e o rival de perto (à direita), com a parte aberta brilhando
        [0, 1, 2].forEach((i) => { const yy = H / 2 - 48 + i * 26 | 0; bloco(g, 5, yy, 54, 22, MAD); if (i === esc) { R(g, OURO[2], 7, yy + 2, 50, 18); R(g, '#6a4430', 8, yy + 3, 48, 16); } letra(g, ALT[i], 32, yy + 8, i === esc ? '#ffe08a' : '#c8b49c'); });
        const zx = W - 74, zy = 36; bloco(g, zx - 4, zy - 4, 72, 92, MAD); R(g, '#2a3454', zx, zy, 64, 84); const ch = VA.arte.chars[r().id], m = VA.dims(r().id); if (ch) { g.save(); g.beginPath(); g.rect(zx, zy, 64, 84); g.clip(); g.drawImage(ch, 0, 0, m.fw, m.fh, Math.round(zx + 32 - m.fw * 1.5), Math.round(zy + 90 - m.pes * 3), m.fw * 3, m.fh * 3); g.restore(); } [0, 1, 2].forEach((e) => { const yy = zy + 2 + e * 27; if (e !== aberto) { if (e === 0) { bloco(g, zx + 9, yy, 46, 26, ACO); R(g, '#1a1220', zx + 13, yy + 11, 38, 4); [0, 1, 2, 3, 4].forEach((q) => R(g, '#1a1220', zx + 20 + q * 6, yy + 18, 2, 4)); R(g, OURO[3], zx + 30, yy, 4, 26); } else if (e === 1) { bloco(g, zx + 12, yy + 1, 40, 25, r().manta); R(g, OURO[1], zx + 28, yy + 6, 8, 14); R(g, OURO[3], zx + 29, yy + 7, 5, 11); } else [0, 1].forEach((q) => { bloco(g, zx + 11 + q * 22, yy + 1, 20, 24, ACO); R(g, OURO[2], zx + 19 + q * 22, yy + 10, 5, 5); }); } else if (fase !== 'bateu') { K.cursor(g, zx + 10, yy + 1 + (((performance.now() / 220) | 0) % 2), 44, 24); } });
        for (let i = 0; i < 3; i++) { const x = 5 + i * 20; peca(g, 'c2_elmo', x + 8, H - 8); if (i >= vidas) { g.globalAlpha = 0.72; R(g, '#2a1c2c', x - 1, H - 30, 17, 23); g.globalAlpha = 1; } }
        // régua do galope: a marca chega no meio dourado na hora da batida
        const bx = W / 2 - 80, hy = 14; bloco(g, bx - 3, hy - 3, 166, 12, MAD); R(g, '#1a1220', bx, hy, 160, 6); const jz = Math.round((r().jan / 2400) * 160); R(g, OURO[2], bx + 132 - jz, hy, jz * 2, 6); R(g, '#ffffff', bx + 132, hy, 1, 6); if (fase === 'corre') { const q = bx + 132 - (falta() / 2400) * 132; if (q > bx) { R(g, '#1a1220', q - 2, hy - 4, 5, 14); R(g, '#fff6d0', q - 1, hy - 3, 3, 12); } if (Math.abs(falta()) < r().jan) letra(g, 'AGORA!', W / 2 + 52, 30, '#ffe08a'); }
        if (fase === 'pronto') letra(g, r().n, W / 2, H * 0.3, '#ffe08a'); if (msg) letra(g, msg.s, W / 2, H * 0.3, msg.c);
      },
    };
    void larg; return cheia(j);
  };
})();
