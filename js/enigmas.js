// VANAE — enigmas e minigames dos Capítulos 3 e 4, numa janela só (#enigma):
// comportas (canos), coro dos sinos (memória), constelações (um traço só), pescaria e travessia de navio.
// Funcionam com teclado, mouse, toque e controle.
(function () {
  const VA = window.VA;
  const E = (VA.enigmas = {});
  const D = VA.desenho, { R, linha, circulo, elipse, tela } = D;
  const A = VA.arte34;
  const CIMA = 1, DIR = 2, BAIXO = 4, ESQ = 8;
  let el, cv, g, atual = null, raf = 0;
  const ent = { press: {}, seg: {}, ponto: { x: -99, y: -99, baixo: false, novo: false, solto: false } };
  let ctl = {}; // o que o controle está segurando

  // ---------- janela ----------
  function montar() {
    if (el) return;
    el = document.createElement('div'); el.id = 'enigma'; el.className = 'oculto';
    el.innerHTML = '<div class="eni-janela inv-janela"><h3 id="eni-titulo"></h3><p id="eni-sub"></p><canvas id="eni-tela"></canvas><div class="cad-rodape"><span id="eni-placar"></span><button id="eni-sair">Desistir</button></div></div>';
    document.body.appendChild(el); cv = document.getElementById('eni-tela');
    document.getElementById('eni-sair').addEventListener('click', () => { if (atual) fim(false); });
    const pos = (e) => { const r = cv.getBoundingClientRect(); ent.ponto.x = ((e.clientX - r.left) / r.width) * cv.width; ent.ponto.y = ((e.clientY - r.top) / r.height) * cv.height; };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); pos(e); ent.ponto.baixo = true; ent.ponto.novo = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* sem captura */ } });
    cv.addEventListener('pointermove', pos);
    const solta = () => { if (ent.ponto.baixo) { ent.ponto.baixo = false; ent.ponto.solto = true; } };
    cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
    window.addEventListener('resize', ajustar);
  }
  function ajustar() {
    if (!atual) return;
    if (atual.cheia) { // tela inteira: pixels grandes, sempre com uns 250 de altura
      const z = Math.max(1, Math.round(Math.min(innerHeight / 250, innerWidth / 300) * 2) / 2), w = Math.ceil(innerWidth / z), h = Math.ceil(innerHeight / z);
      if (cv.width !== w || cv.height !== h || !atual.medido) { cv.width = w; cv.height = h; if (g) g.imageSmoothingEnabled = false; atual.medido = true; atual.medir(w, h); }
      cv.style.width = w * z + 'px'; cv.style.height = h * z + 'px'; return;
    }
    const z = Math.max(1, Math.floor(Math.min((innerWidth - 44) / cv.width, (innerHeight - (innerHeight < 500 ? 128 : 210)) / cv.height) * 4) / 4);
    cv.style.width = Math.min(z, 5) * cv.width + 'px'; cv.style.height = Math.min(z, 5) * cv.height + 'px';
  }
  const TECLAS = { ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', Space: 'ok', Enter: 'ok', KeyF: 'ok', KeyE: 'ok' };
  window.addEventListener('keydown', (e) => {
    if (!atual) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) fim(false); return; }
    const k = TECLAS[e.code]; if (!k) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) ent.press[k] = true; ent.seg[k] = true;
  }, true);
  window.addEventListener('keyup', (e) => { const k = TECLAS[e.code]; if (k) ent.seg[k] = false; }, true);
  // controles.js chama a cada leitura do controle
  E.controle = function (e, d) {
    if (d) ent.press[d] = true;
    if (e.novo.Y || e.novo.X) ent.press.ok = true;
    if (e.novo.B) { fim(false); return; }
    ctl = { ok: e.Y || e.X, esq: e.x < -0.35, dir: e.x > 0.35, cima: e.y < -0.35, baixo: e.y > 0.35 };
  };
  E.aberto = () => !!atual;

  // com o minigame em tela cheia, o mapa atrás dele não é pintado: sobra velocidade para o jogo
  const mundo = (ve) => { const c = VA.cena; if (c && c.cameras && c.cameras.main) c.cameras.main.setVisible(ve); };
  function abrir(j) {
    montar();
    if (atual) fim(false);
    return new Promise((res) => {
      atual = j; j.res = res; j.pronto = false; ctl = {}; ent.press = {}; ent.seg = {}; ent.ponto.novo = ent.ponto.solto = ent.ponto.baixo = false;
      cv.width = j.w; cv.height = j.h; g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      document.getElementById('eni-titulo').textContent = j.titulo; document.getElementById('eni-sub').textContent = j.sub;
      document.getElementById('eni-sair').textContent = j.sair || 'Desistir'; placar('');
      el.classList.remove('oculto'); el.classList.remove('ok'); el.classList.toggle('cheia', !!j.cheia); el.classList.toggle('mesa', !!j.mesa); VA.ui.ocupado = true; VA.sfx('abrir'); ajustar(); mundo(!j.cheia); j.ini();
      let ult = performance.now();
      const passo = (t) => {
        if (atual !== j) return;
        const dt = Math.max(0, Math.min(50, t - ult)); ult = t;
        const seg = {}; for (const k of ['cima', 'baixo', 'esq', 'dir', 'ok']) seg[k] = ent.seg[k] || ctl[k];
        if (!j.pronto) j.quadro(dt, ent.press, seg, ent.ponto);
        if (atual === j) j.pinta(g, dt);
        ent.press = {}; ent.ponto.novo = false; ent.ponto.solto = false;
        raf = requestAnimationFrame(passo);
      };
      raf = requestAnimationFrame(passo);
    });
  }
  E.atual = () => atual; // usado pelos testes
  const placar = (t) => { document.getElementById('eni-placar').textContent = t; };
  function fim(ok) {
    const j = atual; if (!j) return;
    atual = null; cancelAnimationFrame(raf); el.classList.add('oculto'); mundo(true);
    VA.ui.ocupado = false; VA.ui.fechouEm = performance.now(); if (!ok) VA.sfx('voltar'); j.res(ok);
  }
  function venceu(j, ms) { if (j.pronto) return; j.pronto = true; el.classList.add('ok'); VA.sfx('brilho'); setTimeout(() => { if (atual === j) fim(true); }, ms || 1100); }

  // perder também termina sozinho: a tela mostra o que houve e depois fecha
  function perdeu(j, ms) { if (j.pronto) return; j.pronto = true; VA.sfx('errou'); setTimeout(() => { if (atual === j) fim(false); }, ms || 1100); }

  const moldura = (g, w, h, a, b, c) => { R(g, a, 0, 0, w, h); R(g, b, 2, 2, w - 4, h - 4); R(g, c, 4, 4, w - 8, h - 8); };
  const cursor = (g, x, y, w, h) => { const c = '#ffe08a'; [[x - 1, y - 1, 5, 1], [x - 1, y - 1, 1, 5], [x + w - 4, y - 1, 5, 1], [x + w, y - 1, 1, 5], [x - 1, y + h, 5, 1], [x - 1, y + h - 4, 1, 5], [x + w - 4, y + h, 5, 1], [x + w, y + h - 4, 1, 5]].forEach((q) => R(g, c, ...q)); };

  // ==================== Comportas: girar os canos ====================
  E.comportas = function () {
    const W = 7, H = 5, L = 22, OX = 24, OY = 16, cel = [], r = Math.random;
    const vira = (m) => ((m << 1) & 15) | (m >> 3);
    let cur = { x: 0, y: 2 }, cheio = new Set(), entrada = 2, saida = 2, t = 0;
    const V = { [CIMA]: [0, -1, BAIXO], [DIR]: [1, 0, ESQ], [BAIXO]: [0, 1, CIMA], [ESQ]: [-1, 0, DIR] };
    function caminho() { // passeio ao acaso da esquerda para a direita, sem repetir casa
      for (let tenta = 0; tenta < 400; tenta++) {
        const v = Array(W * H).fill(0); let x = 0, y = (r() * H) | 0; entrada = y; let de = ESQ; const visto = new Set();
        for (let k = 0; k < 40; k++) {
          visto.add(y * W + x);
          const ops = [DIR, DIR, CIMA, BAIXO, ESQ].filter((d) => { if (d === de) return false; const [a, b] = V[d]; const nx = x + a, ny = y + b; if (nx === W && d === DIR) return true; return nx >= 0 && nx < W && ny >= 0 && ny < H && !visto.has(ny * W + nx); });
          if (!ops.length) break;
          const d = ops[(r() * ops.length) | 0]; v[y * W + x] = de | d; const [a, b, volta] = V[d]; x += a; y += b; de = volta;
          if (x === W) { if (visto.size >= 13) { saida = y; return v; } break; }
        }
      }
      return null;
    }
    function agua() {
      cheio = new Set(); const f = []; if (cel[entrada * W] & ESQ) { f.push(entrada * W); cheio.add(entrada * W); }
      while (f.length) { const i = f.pop(), x = i % W, y = (i / W) | 0; for (const d of [CIMA, DIR, BAIXO, ESQ]) { if (!(cel[i] & d)) continue; const [a, b, volta] = V[d], nx = x + a, ny = y + b; if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue; const n = ny * W + nx; if (!cheio.has(n) && cel[n] & volta) { cheio.add(n); f.push(n); } } }
      return cheio.has(saida * W + W - 1) && !!(cel[saida * W + W - 1] & DIR);
    }
    const j = { w: W * L + 48, h: H * L + 32, titulo: 'As comportas', sub: 'Gire os canos para levar a água da esquerda até o cristal. Setas e Espaço, ou clique no cano.',
      ini() {
        const c = caminho() || Array(W * H).fill(ESQ | DIR);
        for (let i = 0; i < W * H; i++) { cel[i] = c[i] || [DIR | ESQ, CIMA | DIR, CIMA | DIR | BAIXO][(r() * 3) | 0]; }
        j.solucao = c.slice();
        do for (let i = 0; i < W * H; i++) { let n = (r() * 4) | 0; while (n--) cel[i] = vira(cel[i]); } while (agua());
        j.cel = cel; j.vira = vira; j.agua = agua;
      },
      quadro(dt, p, s, m) {
        t += dt; let gira = p.ok;
        if (p.esq) cur.x = (cur.x + W - 1) % W; if (p.dir) cur.x = (cur.x + 1) % W; if (p.cima) cur.y = (cur.y + H - 1) % H; if (p.baixo) cur.y = (cur.y + 1) % H;
        if (p.esq || p.dir || p.cima || p.baixo) VA.sfx('passar');
        if (m.novo) { const x = Math.floor((m.x - OX) / L), y = Math.floor((m.y - OY) / L); if (x >= 0 && y >= 0 && x < W && y < H) { cur = { x, y }; gira = true; } }
        if (gira) { const i = cur.y * W + cur.x; cel[i] = vira(cel[i]); VA.sfx('pino'); const antes = cheio.size; if (agua()) { VA.sfx('agua'); venceu(j, 1300); } else if (cheio.size > antes) VA.sfx('agua', { vol: 0.35 }); }
        placar(`Canos com água: ${cheio.size}`);
      },
      pinta(g) {
        moldura(g, j.w, j.h, '#1c343e', '#5f8b90', '#1f3a44');
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const X = OX + x * L, Y = OY + y * L, i = y * W + x, tem = cheio.has(i), m = cel[i];
          A.bloco(g, X, Y, L - 1, L - 1, ['#1f3d48', '#27505c', '#2f5f6b', '#3d7480', '#5a949a']); const c = tem ? '#3cb8e0' : '#22303c', o = '#c98a34', l = '#f0c454';
          const M = X + 7, N = Y + 7; for (const [d, a, b, w, h] of [[CIMA, M, Y, 7, 8], [BAIXO, M, N + 6, 7, 8], [ESQ, X, N, 8, 7], [DIR, M + 6, N, 8, 7]]) if (m & d) { R(g, o, a, b, w, h); }
          R(g, o, M, N, 7, 7); for (const [d, a, b, w, h] of [[CIMA, M + 2, Y, 3, 9], [BAIXO, M + 2, N + 4, 3, 10], [ESQ, X, N + 2, 9, 3], [DIR, M + 4, N + 2, 10, 3]]) if (m & d) { R(g, c, a, b, w, h); if (d & (CIMA | BAIXO)) R(g, l, M, b, 1, h - 1); else R(g, l, a, N, w - 1, 1); }
          R(g, c, M + 2, N + 2, 3, 3); if (tem) { const k = ((t / 90) | 0) % 6; R(g, '#c8f6ff', M + 2 + (k % 3), N + 2 + (k >> 1), 1, 1); }
        }
        const Ye = OY + entrada * L + 7, Ys = OY + saida * L + 7; R(g, '#c98a34', 4, Ye, 20, 7); R(g, '#3cb8e0', 4, Ye + 2, 20, 3); R(g, '#f0c454', 4, Ye, 20, 1);
        R(g, '#c98a34', OX + W * L, Ys, 9, 7); circulo(g, OX + W * L + 12, Ys + 3, 6, j.pronto ? '#fdeaa0' : '#29485a'); circulo(g, OX + W * L + 12, Ys + 3, 3, j.pronto ? '#ffffff' : '#4f7f90');
        cursor(g, OX + cur.x * L, OY + cur.y * L, L - 1, L - 1);
      } };
    return abrir(j);
  };

  // ==================== Coro dos sinos: repetir a melodia ====================
  const SINOS = [{ k: 'esq', n: 'lua', f: 392, cor: '#a8c4ff' }, { k: 'cima', n: 'peixe', f: 494, cor: '#5ce0e8' }, { k: 'baixo', n: 'folha', f: 587, cor: '#8ae070' }, { k: 'dir', n: 'estrela', f: 784, cor: '#ffe08a' }];
  E.SINOS = SINOS;
  E.coro = function (o = {}) {
    const etapas = o.etapas || [3, 4, 5], W = 236, H = 132, P = [[44, 66], [118, 38], [118, 96], [192, 66]];
    let et = 0, seq = [], pos = 0, modo = 'ouvir', t = -500, i = 0, brilho = [0, 0, 0, 0], erros = 0, tempo = 0;
    const nova = () => { const n = etapas[et]; seq = []; while (seq.length < n) { const v = (Math.random() * 4) | 0; if (seq.length > 1 && seq[seq.length - 1] === v && seq[seq.length - 2] === v) continue; seq.push(v); } j.seq = seq; };
    const toca = (n) => { brilho[n] = 380; VA.sfx('sino', { f: SINOS[n].f }); };
    const j = { w: W, h: H, titulo: o.titulo || 'O coro dos sinos', sub: o.sub || 'Ouça e repita a melodia: setas, ou clique nos sinos.', sair: 'Parar',
      ini() { nova(); }, estado: () => modo,
      quadro(dt, p, s, m) {
        tempo += dt; for (let k = 0; k < 4; k++) brilho[k] = Math.max(0, brilho[k] - dt);
        if (modo === 'ouvir') { t += dt; if (t > 620 - et * 40) { t = 0; if (i < seq.length) toca(seq[i++]); else { modo = 'repetir'; pos = 0; } } }
        else if (modo === 'espera') { t += dt; if (t > 900) { modo = 'ouvir'; t = 0; i = 0; } }
        else {
          let n = SINOS.findIndex((q) => p[q.k]); if (m.novo) P.forEach(([x, y], k) => { if (Math.hypot(m.x - x, m.y - y) < 25) n = k; });
          if (n >= 0) {
            toca(n);
            if (n !== seq[pos]) { erros++; modo = 'espera'; t = 0; VA.sfx('errou'); el.classList.add('errou'); setTimeout(() => el.classList.remove('errou'), 320); }
            else if (++pos === seq.length) { if (++et === etapas.length) { venceu(j, 1200); } else { nova(); modo = 'espera'; t = 0; } }
          }
        }
        placar(modo === 'repetir' ? `Sua vez: ${pos}/${seq.length}` : modo === 'espera' ? (erros && pos < seq.length ? 'Quase! Ouça de novo.' : 'Isso! Mais uma.') : `Ouça... (${Math.min(et + 1, etapas.length)}/${etapas.length})`);
      },
      pinta(g) {
        const no = o.olho; moldura(g, W, H, '#1c1a34', '#5f8b90', no ? '#161030' : '#143040');
        for (let k = 0; k < 40; k++) R(g, no ? '#3a2f6e' : '#1f4a5c', 6 + ((k * 53) % (W - 12)), 6 + ((k * 29) % (H - 12)), 2, 1);
        if (no) { const ab = j.pronto ? 0 : Math.max(2, Math.round(26 * (1 - (et + pos / Math.max(1, seq.length)) / etapas.length))); elipse(g, 118, 66, 100, Math.max(1, ab + 6), '#3a2f7e'); elipse(g, 118, 66, 92, Math.max(1, ab), '#c8b0ff'); if (ab > 4) { circulo(g, 118, 66, Math.min(ab - 1, 18), '#5a3cc0'); R(g, '#120a26', 116, 66 - Math.min(ab - 2, 16), 5, Math.min(ab - 2, 16) * 2); } }
        P.forEach(([x, y], k) => {
          const b = brilho[k] / 380, q = SINOS[k], inc = Math.round(Math.sin(brilho[k] / 38) * 3 * b);
          if (b > 0) { circulo(g, x, y, 24 + Math.round((1 - b) * 5), '#2a5a74'); circulo(g, x, y, 22, q.cor); } circulo(g, x, y, 20, '#0f2434'); circulo(g, x, y, 19, '#1d4254');
          for (let a = 0; a < 20; a++) { const l = a < 4 ? 4 + a : a < 14 ? 8 + ((a - 4) >> 2) : 11 + (a - 14 >> 1); for (let c = -l; c <= l; c++) { const u = c / l; R(g, b > 0.3 ? (u < 0 ? '#fff6c8' : '#fdeaa0') : ['#d49a34', '#f0c454', '#fdeaa0', '#d49a34', '#a86a24'][Math.floor((u + 1) * 2.49)], x + c + (a < 8 ? 0 : inc), y - 12 + a); } }
          circulo(g, x - inc, y + 10, 2, '#7a4a1c'); A.glifo(g, q.n, x - 3 + (inc >> 1), y - 5, b > 0.3 ? '#c86a24' : '#6a3c14');
          const s = { esq: '◄', dir: '►' }[q.k]; R(g, '#ffe08a', x - 1, y + 15, 3, 1); if (q.k === 'cima') R(g, '#ffe08a', x, y + 14); else if (q.k === 'baixo') R(g, '#ffe08a', x, y + 16); else R(g, '#ffe08a', s === '◄' ? x - 2 : x + 2, y + 15);
        });
      } };
    return abrir(j);
  };

  // ==================== Constelações: um traço só ====================
  const FIG = {
    peixe: { nome: 'O Peixe', n: [[40, 40], [40, 100], [70, 70], [118, 42], [170, 70], [118, 98]], l: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 2]] },
    navio: { nome: 'O Navio', n: [[44, 86], [66, 114], [146, 114], [170, 86], [104, 86], [104, 24], [146, 74]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [6, 4], [5, 0]] },
    coracao: { nome: 'O Coração do Mar', n: [[106, 48], [72, 26], [42, 54], [106, 120], [170, 54], [140, 26], [74, 76], [138, 76]], l: [[0, 1], [1, 2], [2, 6], [6, 3], [3, 7], [7, 4], [4, 5], [5, 0], [0, 6], [6, 7], [7, 0], [0, 3]] },
  };
  E.FIG = FIG;
  // ==================== Pescaria: segurar puxa, soltar descansa ====================
  // de dia, na praia: céu claro, mar aberto e areia no lugar do cais
  const praia = (g, t, W, H) => {
    for (let y = 0; y < 46; y += 2) R(g, ['#6cb8e4', '#84c8ea', '#a0d6ee', '#c0e4ee', '#e4f0e0'][Math.min(4, (y / 10) | 0)], 0, y, W, 2); circulo(g, 150, 17, 9, '#fff4c0'); circulo(g, 150, 17, 7, '#ffe27a');
    [[40, 14], [98, 24], [178, 9]].forEach(([x, y], i) => { const X = Math.round((x + t / (120 + i * 40)) % (W + 40)) - 20; elipse(g, X, y, 13, 3, '#ffffff'); elipse(g, X + 5, y - 3, 7, 3, '#ffffff'); });
    R(g, '#2f8cb8', 0, 46, W, H - 46); R(g, '#bfeaf0', 0, 46, W, 1); for (let y = 62; y < H; y += 2) R(g, y > 100 ? '#58b8c8' : '#3c9cc0', 0, y, W, 1); for (let k = 0; k < 46; k++) { const y = 50 + ((k * 17) % 78), x = (k * 61 + t / (30 + (k % 5) * 8)) % W; R(g, k % 3 ? '#74cce0' : '#e4fbff', x | 0, y, 5 + (k % 4) * 2, 1); }
    for (let y = 80; y < H; y++) { const w = 48 + Math.round((y - 80) * 0.5 + Math.sin(y / 6 + t / 700) * 2); R(g, '#ffffff', 0, y, w + 2, 1); R(g, '#c8a878', 0, y, w, 1); R(g, y < 83 ? '#fbe8bc' : '#ecd09c', 0, y, w - 5, 1); } [[8, 104], [26, 112], [40, 96], [15, 122]].forEach(([x, y]) => R(g, '#fff4d4', x, y, 2, 1));
  };
  E.pesca = function (o = {}) {
    const W = 220, H = 130, dif = o.dif || 1; let dist = 70, ten = 25, puxa = 0, tp = 1400, t = 0, fx = 150, fy = 92, res = 0;
    const j = { w: W, h: H, titulo: 'Pescaria', sub: 'Segure Espaço (ou o botão do mouse) para puxar. Quando o peixe der tranco, solte!', sair: 'Recolher',
      ini() { VA.sfx('agua', { vol: 0.5 }); }, estado: () => ({ dist, ten, puxa }),
      quadro(dt, p, s, m) {
        const q = dt / 1000, seg = s.ok || m.baixo; t += dt; tp -= dt;
        if (tp <= 0) { puxa = puxa ? 0 : 1; tp = puxa ? 800 + Math.random() * 500 * dif : 1300 + Math.random() * 1300; if (puxa) VA.sfx('agua', { vol: 0.5 }); }
        ten += (seg ? (puxa ? 88 * dif : 21) : -44) * q; dist += (seg ? (puxa ? -3 : -15.5) : puxa ? 11 : 3) * q; ten = Math.max(0, ten); dist = Math.min(100, dist);
        if (seg && Math.floor(t / 170) !== Math.floor((t - dt) / 170)) VA.sfx('gazua', { vol: 0.25 });
        fx = 60 + dist * 1.35 + Math.sin(t / (puxa ? 90 : 420)) * (puxa ? 7 : 5); fy = 92 + Math.sin(t / 510) * 9;
        if (ten >= 100) { VA.sfx('estocada'); placar('A linha arrebentou!'); j.pronto = true; setTimeout(() => atual === j && fim(false), 900); return; }
        if (dist <= 0) { res = 1; VA.sfx('agua'); venceu(j, 1000); }
        placar(puxa ? 'TRANCO! Solte a linha!' : seg ? 'Puxando...' : 'Segure para puxar');
      },
      pinta(g) {
        if (o.dia) praia(g, t, W, H); else { R(g, '#1a2a5a', 0, 0, W, H); for (let y = 0; y < 46; y += 2) R(g, ['#28386e', '#33467e', '#40568e', '#53709e', '#6c8cae'][Math.min(4, (y / 10) | 0)], 0, y, W, 2); circulo(g, 178, 18, 9, '#f4f0d8'); circulo(g, 175, 16, 2, '#d8d2b4');
        for (let x = 0; x < W; x++) { const h = 6 + Math.round(Math.sin(x / 13) * 3 + Math.sin(x / 5) * 2); R(g, '#1c3a4a', x, 46 - h, 1, h); } R(g, '#2a6cae', 0, 46, W, H - 46); for (let k = 0; k < 46; k++) { const y = 50 + ((k * 17) % 78), x = (k * 61 + t / (30 + (k % 5) * 8)) % W; R(g, k % 3 ? '#3484c2' : '#9ce0f0', x | 0, y, 5 + (k % 4) * 2, 1); } for (let k = 0; k < 7; k++) R(g, '#e8f4d8', 172 + ((k * 5) % 13) - 3, 50 + k * 5, 8 - (k % 3) * 2, 1);
        R(g, '#6b4028', 0, 84, 44, 6); R(g, '#8c5a34', 0, 82, 44, 3); R(g, '#d2a262', 0, 82, 44, 1); R(g, '#4a2a1e', 8, 90, 4, 40); R(g, '#4a2a1e', 34, 90, 4, 40); }
        const ch = VA.arte && VA.arte.chars[VA.estado.classe], m = VA.dims(VA.estado.classe); if (ch) g.drawImage(ch, 0, 2 * m.fh, m.fw, m.fh, Math.round(26 - (m.fw * m.esc) / 2), Math.round(84 - m.pes * m.esc), m.fw * m.esc, m.fh * m.esc);
        const env = Math.round(ten / 12); linha(g, 32, 72, 58, 48 + env, '#8c5a34'); linha(g, 32, 73, 58, 49 + env, '#4a2a1e'); linha(g, 58, 48 + env, Math.round(fx), Math.round(fy), ten > 75 ? '#ff8a7a' : '#e8f0f8');
        const X = Math.round(fx), Y = Math.round(fy); if (j.pronto && res) { circulo(g, X, Y, 12, '#9ce0f0'); } elipse(g, X, Y, 9, 5, puxa ? '#c8e8ff' : '#7ab0dc'); elipse(g, X, Y - 1, 7, 3, puxa ? '#ffffff' : '#a8d4f0'); for (let k = 0; k < 5; k++) R(g, '#7ab0dc', X + 8 + k, Y - k, 1, k * 2 + 1); R(g, '#1a2a5a', X - 6, Y - 1, 1, 2); circulo(g, X + 1, Y, 1, '#f4f0d8');
        if (puxa) { D.textoPixel(g, 'SOLTE', X, Y - 20, '#ffe08a'); }
        const bar = (x, v, c, n) => { R(g, '#1a1220', x, 8, 10, 74); R(g, '#3a2a34', x + 1, 9, 8, 72); const h = Math.round(0.7 * v); R(g, c, x + 2, 80 - h, 6, h); A.glifo(g, n, x + 1, 85, '#f4e8c8'); }; bar(204, ten, ten > 75 ? '#ff5a4c' : ten > 45 ? '#f0c454' : '#7dd86a', 'onda'); bar(190, 100 - dist, '#5cc8f0', 'peixe');
      } };
    return abrir(j);
  };

  // As estrelas do Elói e a travessia de navio (tela cheia) ficam em js/travessia.js
  E.kit = { abrir, venceu, perdeu, placar, cursor, atual: () => atual };
})();
