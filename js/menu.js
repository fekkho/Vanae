// VANAE — tela inicial viva e escolha de herói.
// Fundo: o acampamento da Estrada da Floresta à noite, com os cinco heróis em volta da fogueira,
// desenhado com as mesmas artes do jogo (heróis, Troy, fogueira, pinheiros e barracas).
// Passar o mouse num herói mostra o nome; clicar faz ele atacar, pular e dizer uma fala da fogueira.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const M = (VA.menu = {});

  // cor, fala (as mesmas da fogueira, em js/estrada.js) e sons de cada herói
  const HEROIS = {
    anao: { cor: '#f0a848', rgb: [255, 176, 80], fala: 'Eu durmo de capacete. Não perguntem.', ataque: 'pesado', chega: 'pesado' },
    barbaro: { cor: '#f0604a', rgb: [255, 96, 64], fala: 'Primeiro turno de vigia é meu. E o segundo também.', ataque: 'balanco', chega: 'furia' },
    paladina: { cor: '#f6e08e', rgb: [255, 232, 150], fala: 'Minha mãe dizia que fogueira afasta o que não tem alma. Espero que ela esteja certa.', ataque: 'estocada', chega: 'brilho' },
    pirata: { cor: '#58c8c8', rgb: [96, 220, 220], fala: 'Céu limpo. Bom pra navegar. Pena que não tem mar.', ataque: 'balanco', chega: 'esquiva' },
    templario: { cor: '#b0caf6', rgb: [176, 204, 255], fala: 'Que a luz guarde este fogo até de manhã.', ataque: 'balanco', chega: 'cura' },
  };
  M.HEROIS = HEROIS;
  const ORDEM = () => Object.keys(VA.CLASSES);

  // quadro de um herói: dir 0 baixo, 1 esquerda, 2 direita, 3 cima · col 0 parado, 3 ataque, 4 pulo, 5 a 12 andando
  function desenharHeroi(g, id, dir, col, x, y) { // x = meio, y = linha dos pés
    const src = VA.arte && VA.arte.chars[id];
    if (!src) return;
    const m = VA.dims(id);
    const c = Math.min(col, Math.floor(src.width / m.fw) - 1);
    g.drawImage(src, c * m.fw, dir * m.fh, m.fw, m.fh, Math.round(x - m.fw / 2), Math.round(y - m.pes), m.fw, m.fh);
  }
  // contorno de 1 pixel em volta do quadro (herói sob o mouse)
  const tinta = document.createElement('canvas');
  function contorno(g, id, dir, col, x, y, cor) {
    const m = VA.dims(id);
    tinta.width = m.fw + 2; tinta.height = m.fh + 2;
    const t = tinta.getContext('2d');
    desenharHeroi(t, id, dir, col, m.fw / 2 + 1, m.pes + 1);
    t.globalCompositeOperation = 'source-in';
    t.fillStyle = cor; t.fillRect(0, 0, tinta.width, tinta.height);
    const ox = Math.round(x - m.fw / 2) - 1, oy = Math.round(y - m.pes) - 1;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => g.drawImage(tinta, ox + dx, oy + dy));
  }

  // números "aleatórios" fixos: o cenário não muda de lugar ao redimensionar a janela
  function semente(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  // =====================================================================
  // CENÁRIO DA TELA INICIAL
  // =====================================================================
  const C = { S: 3, W: 0, H: 0, hz: 0, fx: 0, fy: 0, largo: false, mx: 0.5, my: 0.5, px: 0, py: 0 };
  let cv, g, luz, lg, ceu, mata, frente;
  let estrelas = [], faiscas = [], fumaca = [], vagalumes = [], cadente = null;
  let capim = [], coruja = null, coelho = null, proxCoelho = 6; // vegetação que balança e os bichos da mata
  let nuvens = [], tendaE, tendaD, fogoTras, fogoFrente; // peças prontas do acampamento, desenhadas uma vez em montar()
  let reforco = 0, sobre = null, t0 = performance.now(), proxEstalo = 0;
  // os cinco em volta do fogo (posição em pixels do cenário, a partir da fogueira)
  const roda = [
    { id: 'paladina', dx: -27, dy: -15, dir: 0 },
    { id: 'anao', dx: 1, dy: -21, dir: 0 },
    { id: 'templario', dx: 28, dy: -15, dir: 0 },
    { id: 'barbaro', dx: -41, dy: 5, dir: 2 },
    { id: 'pirata', dx: 42, dy: 6, dir: 1 },
  ].map((h) => Object.assign(h, { base: h.dir, col: 0, pulo: 0, acao: null, ate: 0, olhar: 2 + Math.random() * 5 }));
  const troy = { dx: 20, dy: 23, lado: 'b', pulo: 0, olhar: 4 };

  function camada(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function montar() {
    const S = Math.max(2, Math.min(6, Math.round(Math.min(innerWidth / 300, innerHeight / 172))));
    C.S = S;
    C.W = Math.ceil(innerWidth / S); C.H = Math.ceil(innerHeight / S);
    C.largo = matchMedia('(min-width: 640px) and (min-aspect-ratio: 6/5)').matches; // mesma regra do estilo.css
    C.hz = Math.round(C.H * (C.largo ? 0.56 : 0.66));
    C.fx = Math.round(C.W * (C.largo ? 0.7 : 0.5));
    // tela estreita: o menu ocupa o meio, então a roda desce para a beira de baixo
    C.fy = C.largo ? Math.max(C.hz + 46, Math.round(C.H * 0.8)) : C.H - 22;
    if (C.fy + 22 > C.H) C.fy = C.H - 22;
    cv.width = C.W; cv.height = C.H;
    cv.style.width = C.W * S + 'px'; cv.style.height = C.H * S + 'px';
    luz.width = C.W; luz.height = C.H;
    g.imageSmoothingEnabled = false;
    const M2 = 12; // sobra dos lados para o efeito de profundidade
    ceu = desenharCeu(C.W + M2 * 2, C.H, M2);
    mata = desenharMata(C.W + M2 * 2, C.H, M2);
    frente = desenharFrente(C.W + M2 * 4, C.H, M2 * 2);
    // lona: contorno, sombra, corpo, luz, brilho e a cor da barra
    tendaE = barraca(['#17302a', '#2f6040', '#437f4a', '#62a058', '#93c66e', '#e2b654'], true);
    tendaD = barraca(['#432a28', '#9a7050', '#c69e6c', '#e4c88e', '#f8eabc', '#c0503e'], false);
    fogoTras = pedrasDoFogo(false); fogoFrente = pedrasDoFogo(true);
    const r = semente(7);
    nuvens = Array.from({ length: Math.max(3, Math.round(C.W / 80)) }, (_, i, n = Math.max(3, Math.round(C.W / 80))) => {
      const larg = 26 + Math.floor(r() * 26);
      return { img: nuvem(larg, r), x: ((i + r() * 0.6) / n) * (C.W + 80), y: Math.round(C.lua.y + 13 + r() * C.hz * 0.2), v: 0.7 + r() * 0.9 };
    });
    // estrelas: fora da lua e acima das colinas
    estrelas = Array.from({ length: Math.round((C.W * C.hz) / 230) }, () => ({ x: r() * C.W, y: r() * C.hz * 0.62, f: r() * 6, v: 0.5 + r() * 2, b: r() < 0.14 }))
      .filter((s) => Math.hypot(s.x - C.lua.x, s.y - C.lua.y) > 15);
    vagalumes = Array.from({ length: Math.round(C.W / 40) + 3 }, () => ({ x: r() * C.W, y: C.hz - 6 + r() * (C.H - C.hz), f: r() * 6, v: 0.3 + r() * 0.6, pouso: null }));
  }

  // ruído suave de 0 a 1: manchas do gramado e beirada da terra
  function ruido(x, y, s) {
    const h = (a, b) => { let n = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + s * 9176) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v);
    return (h(i, j) * (1 - p) + h(i + 1, j) * p) * (1 - q) + (h(i, j + 1) * (1 - p) + h(i + 1, j + 1) * p) * q;
  }

  // céu: faixas largas de azul e lilás, lua cheia e colinas ao longe (as nuvens passam por cima, em quadro())
  function desenharCeu(w, h, m) {
    const c = camada(w, h), x = c.getContext('2d'), alt = C.hz + 4;
    const cores = ['#0e1236', '#131a46', '#1a2657', '#243367', '#334076', '#4a4b85', '#665892'];
    for (let y = 0; y < alt; y++) {
      const t = Math.pow(y / alt, 1.1) * cores.length, k = Math.min(cores.length - 1, Math.floor(t));
      x.fillStyle = cores[k]; x.fillRect(0, y, w, 1);
      // pontilhado só na emenda de uma faixa com a outra
      const falta = ((k + 1 - t) * alt) / cores.length;
      if (k < cores.length - 1 && falta < 3) { x.fillStyle = cores[k + 1]; for (let xx = y % 2; xx < w; xx += falta < 1.5 ? 2 : 4) x.fillRect(xx, y, 1, 1); }
    }
    // lua cheia, com halo em degraus, sombra de um lado e crateras
    const lx = Math.round(m + C.W * (C.largo ? 0.88 : 0.9)), ly = Math.round(C.hz * (C.largo ? 0.26 : 0.5));
    C.lua = { x: lx - m, y: ly };
    [[24, 0.05], [18, 0.07], [14, 0.1]].forEach(([r, a]) => { x.fillStyle = `rgba(190,205,255,${a})`; disco(x, lx, ly, r); });
    x.fillStyle = '#d9b978'; disco(x, lx, ly, 10);
    x.fillStyle = '#f3dc9c'; disco(x, lx - 1, ly - 1, 9);
    x.fillStyle = '#fdf1c4'; disco(x, lx - 2, ly - 2, 6);
    x.fillStyle = '#e2c587'; [[-4, 1, 2], [3, -4, 1], [3, 4, 2], [-1, -6, 1]].forEach(([a, b, r]) => disco(x, lx + a, ly + b, r));
    x.fillStyle = '#c9a767'; [[-5, 0], [-4, -1], [3, -5], [2, 3], [3, 2], [-1, -7]].forEach(([a, b]) => x.fillRect(lx + a, ly + b, 1, 1));
    // colinas redondas, com a beirada clareada pela lua
    const r = semente(11);
    [['#28305f', '#3a4478', 0.66, 26, 0.02], ['#1b2450', '#293365', 0.84, 16, 0.034]].forEach(([cor, luzCor, base, amp, f]) => {
      const fase = r() * 100;
      for (let xx = 0; xx < w; xx++) {
        const v = Math.sin(xx * f + fase) * 0.6 + Math.sin(xx * f * 2.1 + fase * 2) * 0.3;
        const topo = Math.round(C.hz * base - v * amp * (C.H / 180));
        x.fillStyle = cor; x.fillRect(xx, topo, 1, alt - topo);
        x.fillStyle = luzCor; x.fillRect(xx, topo, 1, 1);
      }
    });
    return c;
  }

  // nuvem fofa: bolas juntas de tamanhos diferentes, clara em cima e escura embaixo
  function nuvem(larg, r) {
    const alt = Math.round(larg * 0.36), c = camada(larg, alt), x = c.getContext('2d'), n = 7, bolas = [], pico = 2 + r() * 2;
    for (let i = 0; i < n; i++) {
      const meio = Math.max(0, 1 - Math.abs(i - pico) / 4), raio = Math.max(2, alt * (0.17 + 0.3 * meio + r() * 0.07));
      bolas.push([raio + ((larg - 1 - raio * 2) * i) / (n - 1), alt - 1.5 - raio, raio]);
    }
    const tem = (px, py) => py >= 0 && py < alt - 1 && bolas.some(([bx, by, br]) => (px - bx) ** 2 + (py - by) ** 2 <= br * br);
    for (let py = 0; py < alt; py++) for (let px = 0; px < larg; px++) {
      if (!tem(px, py)) continue;
      x.fillStyle = !tem(px, py - 1) || !tem(px + 1, py - 1) ? '#8e96c8' : !tem(px, py - 3) ? '#6d77ae' : py > alt * 0.72 ? '#3d4880' : '#525d97';
      x.fillRect(px, py, 1, 1);
    }
    return c;
  }

  function disco(x, cx, cy, r) {
    for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); x.fillRect(cx - w, cy + yy, w * 2 + 1, 1); }
  }

  // paletas dos pinheiros (estilo Stardew: contorno colorido, não preto; verdes vivos puxados para o azul da noite)
  // borda, sombra, corpo, luz, brilho da lua; tronco: escuro, meio, claro
  const PAL_PINHO = {
    longe: { borda: '#0c0f24', sombra: '#141a36', corpo: '#1a2242', luz: '#212b4e', lua: '#2a375c', tr: ['#0c0c1c', '#141326', '#1b192f'] },
    meio: { borda: '#0a1716', sombra: '#12271f', corpo: '#173426', luz: '#1f4430', lua: '#2b5a3c', tr: ['#1a100e', '#281912', '#352217'] },
    perto: { borda: '#0b1c16', sombra: '#163626', corpo: '#1e4a2e', luz: '#2a623a', lua: '#3f7f4a', tr: ['#24150e', '#3a2416', '#523420'] },
  };
  // pinheiro em andares redondinhos: cada andar de cima cai por cima do de baixo com uma franja,
  // contorno em toda a volta, luz da lua no lado direito e tronco com raízes, ligado à copa
  function pinheiroPixel(x, cx, base, alt, p, r) {
    const tronco = Math.max(3, Math.round(alt * 0.14));
    const copa = alt - tronco, larg = Math.max(5, Math.round(alt * 0.3));
    const andares = Math.max(3, Math.round(copa / 10)), topo = base - alt;
    const altA = copa / (0.62 * (andares - 1) + 1); // o último andar termina em cima do tronco
    const L = larg + 3, Wd = L * 2 + 1, Hd = alt + 3;
    const andar = new Int8Array(Wd * Hd).fill(-1), rel = new Float32Array(Wd * Hd), dentro = new Float32Array(Wd * Hd);
    const fase = r() * 6;
    // de baixo para cima: o andar de cima se sobrepõe ao de baixo
    for (let a = andares - 1; a >= 0; a--) {
      const y0 = a * altA * 0.62, y1 = y0 + altA;
      const wMax = larg * (0.4 + 0.6 * ((a + 1) / andares)), wMin = a === 0 ? 0 : wMax * 0.3;
      for (let gx = -L; gx <= L; gx++) {
        // franja de baixo: ondinhas, mais compridas nas pontas
        const fr = Math.round(1.2 + Math.sin(gx * 1.25 + fase + a * 2) * 1.1);
        for (let gy = Math.floor(y0); gy <= Math.ceil(y1) + fr; gy++) {
          const t = Math.min(1, Math.max(0, (gy - y0) / (y1 - y0)));
          const hw = wMin + (wMax - wMin) * Math.sqrt(t) + (gy > y1 ? 0 : 0.5);
          if (Math.abs(gx) > hw || gy < 0 || gy >= Hd) continue;
          if (gy > y1 && Math.abs(gx) > hw - 1 - (gy - y1)) continue;
          const i = gy * Wd + gx + L;
          andar[i] = a; rel[i] = gx / Math.max(1, hw); dentro[i] = (gy - y0) / (y1 - y0 + fr);
        }
      }
    }
    // tronco: entra por baixo da copa e abre em raízes no chão
    const tw = alt > 34 ? 3 : 2, ty0 = Math.round(copa - 3);
    for (let y = ty0; y <= alt; y++) {
      const raiz = y >= alt - 1 ? 1 : 0;
      for (let k = -raiz; k < tw + raiz; k++) {
        const px = cx - (tw >> 1) + k, py = topo + y;
        x.fillStyle = k <= 0 ? p.tr[0] : k === tw - 1 ? p.tr[2] : p.tr[1];
        if (raiz && (k < 0 || k >= tw)) x.fillStyle = p.tr[0];
        x.fillRect(px, py, 1, 1);
      }
    }
    // pinta a copa
    const em = (gx, gy) => (gx < -L || gx > L || gy < 0 || gy >= Hd) ? -1 : andar[gy * Wd + gx + L];
    for (let gy = 0; gy < Hd; gy++) for (let gx = -L; gx <= L; gx++) {
      const a = em(gx, gy); if (a < 0) continue;
      const i = gy * Wd + gx + L, rx = rel[i], d = dentro[i];
      let cor;
      if (em(gx - 1, gy) < 0 || em(gx + 1, gy) < 0 || em(gx, gy - 1) < 0 || em(gx, gy + 1) < 0) cor = (rx > 0.4 && em(gx, gy - 1) < 0) ? p.luz : p.borda;
      else if (em(gx, gy + 1) > a) cor = p.borda; // franja por cima do andar de baixo
      else if (em(gx, gy - 1) < a || em(gx, gy - 2) < a) cor = p.sombra; // sombra que o andar de cima joga
      else if (rx < -0.25) cor = (gx + gy) % 2 && rx > -0.45 ? p.corpo : p.sombra;
      else if (rx > 0.4 && d < 0.75) cor = (rx > 0.62 && d < 0.5) ? p.lua : p.luz;
      else if (rx > 0.15 && d < 0.4 && (gx + gy) % 2) cor = p.luz;
      else cor = p.corpo;
      x.fillStyle = cor; x.fillRect(cx + gx, topo + gy, 1, 1);
    }
    // tufinhos de brilho (agulhas pegando luz)
    for (let k = 0; k < copa / 6; k++) {
      const gy = Math.floor(r() * copa), gx = Math.round(r() * larg * 0.8);
      if (em(gx, gy) >= 0 && em(gx, gy - 1) >= 0 && em(gx + 1, gy) >= 0) { x.fillStyle = p.lua; x.fillRect(cx + gx, topo + gy, 1, 1); }
    }
  }

  // moita redonda (três bolas juntas), com contorno, luz por cima e algumas frutinhas
  function moita(x, cx, base, raio, r) {
    const bolas = [[0, -raio, raio], [-raio * 0.9, -raio * 0.65, raio * 0.75], [raio * 0.95, -raio * 0.6, raio * 0.7]];
    const den = (px, py) => bolas.some(([bx, by, br]) => (px - bx) ** 2 + (py - by) ** 2 <= br * br);
    const L = Math.ceil(raio * 2), T = Math.ceil(raio * 2.1);
    for (let py = -T; py <= 0; py++) for (let px = -L; px <= L; px++) {
      if (!den(px, py)) continue;
      let cor;
      if (!den(px - 1, py) || !den(px + 1, py) || !den(px, py - 1) || !den(px, py + 1)) cor = (!den(px, py - 1) && px > 0) ? '#2f5c38' : '#0c1c14';
      else if (py > -raio * 0.45) cor = '#163423';
      else if (px > -raio * 0.2 && py < -raio * 1.1) cor = (px + py) % 2 ? '#2a5634' : '#23482d';
      else cor = '#1c3f28';
      x.fillStyle = cor; x.fillRect(cx + px, base + py, 1, 1);
    }
    if (r() < 0.35) { x.fillStyle = r() < 0.5 ? '#c8445a' : '#e8d07a'; for (let k = 0; k < 3; k++) { const px = Math.round((r() - 0.5) * raio * 2), py = -Math.round(raio * (0.5 + r() * 0.9)); if (den(px, py) && den(px, py - 1)) x.fillRect(cx + px, base + py, 1, 1); } }
  }
  // samambaia: folhas em arco saindo do chão
  function samambaia(x, cx, base, tam, r) {
    [-1, -0.45, 0.45, 1].forEach((lado, i) => {
      for (let k = 0; k <= tam; k++) {
        const px = Math.round(lado * k * 0.9), py = -Math.round(Math.sin((k / tam) * Math.PI * 0.75) * tam * 0.8);
        x.fillStyle = k === tam ? '#3d7347' : i % 2 ? '#24502f' : '#2d5e38';
        x.fillRect(cx + px, base + py, 1, 1);
        if (k > 0 && k < tam && k % 2) { x.fillStyle = '#1b3d25'; x.fillRect(cx + px, base + py + 1, 1, 1); }
      }
    });
  }
  // cogumelo de chapéu vermelho com pintinhas (ou marrom)
  function cogumelo(x, cx, base, vermelho) {
    x.fillStyle = '#d8ccb4'; x.fillRect(cx, base - 2, 1, 2);
    x.fillStyle = vermelho ? '#b8323a' : '#8a5a3a'; x.fillRect(cx - 1, base - 3, 3, 1); x.fillRect(cx, base - 4, 1, 1);
    x.fillStyle = vermelho ? '#f2e6da' : '#b47e52'; x.fillRect(cx + 1, base - 3, 1, 1);
  }

  M.pintar = { ruido, disco, pinheiroPixel, moita, samambaia, cogumelo }; // usado por arte-cap34.js

  // pinheiros em três fileiras e o chão da clareira
  function desenharMata(w, h, m) {
    const c = camada(w, h), x = c.getContext('2d');
    const ob = VA.arte.objetos, r = semente(23);
    // gramado: verde cheio com manchas macias e marquinhas de capim em "v"
    const altChao = h - C.hz, TONS = ['#234c30', '#2a5a35', '#33683b'];
    for (let yy = C.hz; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const n = ruido(xx / 19, yy / 9, 3) * 0.7 + ruido(xx / 7, yy / 4, 8) * 0.3;
      x.fillStyle = TONS[n < 0.4 ? 0 : n < 0.62 ? 1 : 2]; x.fillRect(xx, yy, 1, 1);
    }
    for (let i = 0; i < (w * altChao) / 45; i++) {
      const px = Math.floor(r() * w), py = C.hz + 2 + Math.floor(r() * (altChao - 2));
      x.fillStyle = r() < 0.55 ? '#40794490' : '#1d422b';
      x.fillRect(px, py - 1, 1, 1); x.fillRect(px + 1, py, 1, 1); x.fillRect(px + 2, py - 1, 1, 1);
    }
    const fx = C.fx + m, fy = C.fy;
    const naClareira = (px, py, folga) => ((px - fx) / (62 + folga)) ** 2 + ((py - fy + 4) / (16 + folga * 0.4)) ** 2 < 1;
    // lugar das barracas e dos troncos: nenhuma planta nasce ali
    const OCUPADO = [[-92, -36, -54, -8], [36, 92, -54, -8], [-60, -28, -4, 19], [26, 60, -4, 19]];
    const semPlanta = (px, py, folga) => naClareira(px, py, folga) || OCUPADO.some(([a, b, c1, d]) => px > fx + a && px < fx + b && py > fy + c1 && py < fy + d);
    // capim que balança: guardado para ser desenhado a cada quadro (quadro())
    capim = [];
    for (let i = 0; i < w / 4; i++) {
      const tx = Math.floor(r() * w), ty = C.hz + 10 + Math.floor(r() * (h - C.hz - 10));
      if (semPlanta(tx, ty, 4)) continue;
      capim.push({ x: tx, y: ty, a: 2 + Math.floor(r() * 3), f: r() * 6, c: r() < 0.5 ? 0 : 1 });
    }
    // clareira de terra batida: beirada torta, com a grama fazendo degrau em volta
    const terra = (px, py) => ((px - fx) / 64) ** 2 + ((py - fy + 4) / 18) ** 2 < 0.8 + ruido(px / 6, py / 4, 21) * 0.36;
    for (let yy = fy - 26; yy <= Math.min(h - 1, fy + 18); yy++) for (let xx = fx - 74; xx <= fx + 74; xx++) {
      if (!terra(xx, yy)) continue;
      const n = ruido(xx / 9, yy / 4, 31);
      let cor = n < 0.36 ? '#54392c' : n < 0.68 ? '#644634' : '#75543d';
      if (!terra(xx, yy - 1) || !terra(xx, yy - 2)) cor = '#3f2a26'; // sombra do degrau de grama
      else if (!terra(xx, yy + 1) || !terra(xx - 1, yy) || !terra(xx + 1, yy)) cor = '#4a3228';
      x.fillStyle = cor; x.fillRect(xx, yy, 1, 1);
    }
    // pedrinhas e riscos na terra
    for (let i = 0; i < 46; i++) {
      const px = fx + Math.round((r() - 0.5) * 116), py = fy - 4 + Math.round((r() - 0.5) * 28);
      if (!naClareira(px, py, -7)) continue;
      if (i % 4) { x.fillStyle = i % 2 ? '#83614799' : '#46302799'; x.fillRect(px, py, 2 + (i % 2), 1); }
      else { x.fillStyle = '#3a2a2a'; x.fillRect(px, py + 1, 3, 1); x.fillStyle = '#8b8078'; x.fillRect(px, py, 2, 1); x.fillStyle = '#b4a898'; x.fillRect(px, py - 1, 1, 1); }
    }
    // três fileiras de pinheiros desenhados pixel a pixel (nítidos), a de trás mais azulada e apagada
    const alvoCoruja = m + C.W * (C.largo ? 0.9 : 0.82);
    coruja = null;
    const fileira = (base, pal, passo, alt, poleiro) => {
      for (let xx = -14; xx < w + 14; xx += passo + Math.floor(r() * passo * 0.7)) {
        const b = base + Math.floor(r() * 4), a = Math.round(alt * (0.8 + r() * 0.45));
        pinheiroPixel(x, xx, b, a, pal, r);
        // a coruja escolhe o pinheiro da frente mais perto do canto direito
        if (poleiro && (!coruja || Math.abs(xx - alvoCoruja) < Math.abs(coruja.x - alvoCoruja))) coruja = { x: xx + 1, y: b - Math.round(a * 0.62) };
      }
    };
    const esc = C.H / 172;
    fileira(C.hz - 1, PAL_PINHO.longe, 9, 30 * esc);
    fileira(C.hz + 4, PAL_PINHO.meio, 13, 42 * esc);
    fileira(C.hz + 11, PAL_PINHO.perto, 19, 52 * esc, true);
    if (coruja) Object.assign(coruja, { pisca: 3, olho: 0, vira: 5 });
    // moitas redondas no pé das árvores, samambaias, flores e cogumelos
    for (let xx = -6; xx < w + 6; xx += 7 + Math.floor(r() * 14)) {
      const by = C.hz + 13 + Math.floor(r() * 5);
      if (naClareira(xx, by, 14)) continue;
      moita(x, xx, by, 3 + Math.floor(r() * 4 * Math.max(1, esc * 0.8)), r);
    }
    for (let i = 0; i < w / 14; i++) {
      const sx = Math.floor(r() * w), sy = C.hz + 16 + Math.floor(r() * (h - C.hz - 16));
      if (semPlanta(sx, sy, 10)) continue;
      samambaia(x, sx, sy, 4 + Math.floor(r() * 3), r);
    }
    const CORES_FLOR = ['#e8cf6a', '#d77fb4', '#9fb6ee', '#efe6d4', '#e0874f'];
    for (let i = 0; i < w / 6; i++) {
      const sx = Math.floor(r() * w), sy = C.hz + 14 + Math.floor(r() * (h - C.hz - 14));
      if (semPlanta(sx, sy, 5)) continue;
      x.fillStyle = '#2a4a2c'; x.fillRect(sx, sy - 1, 1, 2);
      x.fillStyle = CORES_FLOR[Math.floor(r() * CORES_FLOR.length)]; x.fillRect(sx, sy - 2, 1, 1);
      if (r() < 0.4) { x.fillRect(sx - 1, sy - 2, 1, 1); x.fillRect(sx + 1, sy - 2, 1, 1); x.fillRect(sx, sy - 3, 1, 1); x.fillStyle = '#f6e27a'; x.fillRect(sx, sy - 2, 1, 1); }
    }
    for (let i = 0; i < w / 40; i++) {
      const sx = Math.floor(r() * w), sy = C.hz + 15 + Math.floor(r() * (h - C.hz - 18));
      if (semPlanta(sx, sy, 6)) continue;
      cogumelo(x, sx, sy, r() < 0.6);
      if (r() < 0.5) cogumelo(x, sx + 3, sy + 1, false);
    }
    // chão amassado e sombra embaixo das barracas; elas são desenhadas em quadro(), por cima do capim e do coelho
    for (const lado of [-1, 1]) { x.fillStyle = '#16302480'; for (let yy = -3; yy <= 3; yy++) { const mw = Math.round(Math.sqrt(1 - (yy / 3.6) ** 2) * 26); x.fillRect(fx + lado * 63 - mw, fy - 18 + yy, mw * 2, 1); } }
    x.drawImage(ob.tronco, fx - 56, fy + 1); x.drawImage(ob.tronco, fx + 30, fy + 2);
    return c;
  }

  // barraca de lona vista meio de lado: frente aberta com cama e lampião, lateral com costuras, varas e cordas
  function barraca(p, espelho) {
    const LW = 50, LH = 38, c = camada(LW, LH), x = c.getContext('2d'), pt = (cor, a, b, w = 1, h = 1) => { x.fillStyle = cor; x.fillRect(a, b, w, h); };
    if (espelho) { x.translate(LW, 0); x.scale(-1, 1); }
    const AX = 17, TOPO = 5, BASE = 35;
    const meia = (y) => { const t = (y - TOPO) / (BASE - TOPO); return Math.round(15 * (t * 0.82 + t * t * 0.18)); };
    const frente = (a, y) => y >= TOPO && y <= BASE && Math.abs(a - AX) <= meia(y);
    const lateral = (a, y) => a > AX && !frente(a, y) && y >= TOPO + Math.round(((a - AX) * 2) / 18 + Math.sin(Math.min(1, (a - AX) / 18) * Math.PI) * 1.2)
      && a <= 35 + Math.round(((y - 7) / 25) * 11) && y <= BASE - Math.round(Math.max(0, a - 32) * 0.22);
    // cordas e estacas
    for (let i = 0; i < 10; i += 1) { pt('#8d7a5c', 36 + i, 8 + Math.round(i * 2.6)); pt('#8d7a5c', 36 + i, 9 + Math.round(i * 2.6)); }
    pt('#3a2418', 46, 33, 2, 3); pt('#7a5232', 46, 32, 1, 3);
    // varas cruzadas saindo no topo
    [[AX - 2, 1], [AX - 1, 3], [AX + 2, 1], [AX + 1, 3], [35, 4], [36, 5]].forEach(([a, b]) => { pt('#3a2418', a, b, 1, 2); pt('#8a5e38', a, b); });
    for (let y = 0; y < LH; y++) for (let a = 0; a < LW; a++) {
      if (lateral(a, y)) {
        const fora = !lateral(a + 1, y) || (!lateral(a, y - 1) && !frente(a, y - 1)) || !lateral(a, y + 1);
        const dobra = (a * 3 - y) % 27;
        let cor = y < 13 ? p[3] : y > 27 ? p[1] : p[2];
        if ((y === 13 || y === 27) && a % 2) cor = y === 13 ? p[3] : p[2]; // passagem pontilhada de um tom para o outro
        if (dobra === 0 || dobra === 1) cor = y < 13 ? p[2] : p[1]; // costuras da lona
        if (y >= 30 - Math.round(Math.max(0, a - 32) * 0.22) && y <= 31 - Math.round(Math.max(0, a - 32) * 0.22)) cor = p[5]; // barra colorida
        pt(fora ? p[0] : cor, a, y);
      } else if (frente(a, y)) {
        const d = a - AX, mw = meia(y), aberto = y > 13 ? Math.round((y - 13) * 0.36) : -1;
        let cor = d < 0 ? p[3] : p[2];
        if (Math.abs(d) >= mw - 2) cor = d < 0 ? p[4] : p[3]; // bainha
        if (y > 28 && Math.abs(d) < mw - 2) cor = d < 0 ? p[2] : p[1];
        if (Math.abs(d) <= aberto) cor = Math.abs(d) === aberto ? p[0] : y > 27 ? '#8a4c28' : y > 20 ? '#5c3024' : '#38201f'; // interior quente
        else if (Math.abs(d) <= aberto + 2 && y > 15) cor = p[4]; // abas dobradas para fora
        pt(Math.abs(d) === mw || y === BASE ? p[0] : cor, a, y);
      }
    }
    // lampião pendurado, travesseiro e cobertor lá dentro
    pt('#2a1a16', AX, 18, 1, 2); pt('#ffd36a', AX - 1, 20, 3, 2); pt('#fff2b8', AX, 20); pt('#7a4a28', AX - 1, 22, 3, 1);
    pt('#e8dcc0', AX - 5, 31, 4, 2); pt(p[5], AX - 1, 31, 6, 3); pt('#2a1a16', AX - 6, 34, 13, 1);
    // laços que prendem as abas e um remendo na lateral
    pt(p[5], AX - 7, 25, 2, 1); pt(p[5], AX + 6, 25, 2, 1);
    pt(p[4], 33, 18, 5, 4); pt(p[0], 32, 18); pt(p[0], 38, 21); pt(p[0], 34, 17); pt(p[0], 36, 22);
    return c;
  }

  // fogueira: roda de pedras redondas com lenha cruzada; as pedras da frente ficam à parte, por cima do fogo
  function pedrasDoFogo(daFrente) {
    const c = camada(34, 24), x = c.getContext('2d'), cx = 17, cy = 15;
    if (!daFrente) {
      x.fillStyle = '#2a1a1c'; for (let y = -5; y <= 5; y++) { const w = Math.round(Math.sqrt(1 - (y / 5.5) ** 2) * 11); x.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
      x.fillStyle = '#6a2a1c'; x.fillRect(cx - 7, cy, 15, 3); x.fillStyle = '#d8581e'; [[-6, 1], [-3, 2], [1, 1], [4, 2], [6, 0]].forEach(([a, b]) => x.fillRect(cx + a, cy + b, 2, 1));
    }
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.28, px = Math.round(cx + Math.cos(a) * 12), py = Math.round(cy + Math.sin(a) * 5.5);
      if ((Math.sin(a) > 0.1) !== daFrente) continue;
      const mw = 2 + (i % 2);
      x.fillStyle = '#2c2630'; x.fillRect(px - mw, py - 1, mw * 2 + 1, 4); x.fillRect(px - mw + 1, py - 2, mw * 2 - 1, 6);
      x.fillStyle = '#6f6670'; x.fillRect(px - mw + 1, py - 1, mw * 2 - 1, 4);
      x.fillStyle = '#9a8e90'; x.fillRect(px - mw + 1, py - 1, mw * 2 - 1, 2);
      x.fillStyle = '#d0b9a2'; x.fillRect(px - mw + 1 + (px < cx ? 1 : 0), py - 1, mw, 1);
    }
    if (!daFrente) {
      // três toras apoiadas umas nas outras
      const tora = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const a = Math.round(x0 + ((x1 - x0) * k) / n), b = Math.round(y0 + ((y1 - y0) * k) / n); x.fillStyle = '#2e1a16'; x.fillRect(a - 1, b - 1, 3, 4); x.fillStyle = '#6e4428'; x.fillRect(a, b, 2, 2); x.fillStyle = '#a06a3c'; x.fillRect(a, b, 1, 1); } x.fillStyle = '#d8aa6c'; x.fillRect(x0, y0, 2, 2); };
      tora(8, 16, 21, 9); tora(26, 16, 13, 9); tora(17, 18, 17, 10);
    }
    return c;
  }

  // pinheiros grandes nos cantos de baixo, por cima de tudo (moldura do quadro)
  function desenharFrente(w, h, m) {
    const c = camada(w, h), x = c.getContext('2d'), ob = VA.arte.objetos;
    // só nos cantos da tela estreita; na larga eles cobririam a roda da fogueira
    const pal = { borda: '#020403', sombra: '#040806', corpo: '#060c08', luz: '#09120c', lua: '#112016', tr: ['#050302', '#080504', '#0c0806'] }, r = semente(5);
    if (!C.largo) { pinheiroPixel(x, m - 4, h + 4, Math.round(h * 0.5), pal, r); pinheiroPixel(x, w - m + 4, h + 4, Math.round(h * 0.46), pal, r); }
    return c;
  }

  // fogo em línguas redondas, uma cor dentro da outra; muda 12 vezes por segundo, como animação de sprite
  const LINGUAS = [[0, 19, 5.2, 0], [-4.5, 12, 3.6, 2.1], [4.5, 13, 3.6, 4.2]]; // posição, altura, largura, fase
  const CORES_FOGO = [['#b8301e', 1], ['#ee6a1e', 0.84], ['#fbb030', 0.62], ['#fff0a0', 0.36]];
  function chama(x, y, forca, t) {
    const q = Math.floor(t * 12) / 12;
    for (const [cor, k] of CORES_FOGO) {
      g.fillStyle = cor;
      for (const [px, alt, larg, f] of LINGUAS) {
        const a = alt * k * forca * (0.86 + 0.14 * Math.sin(q * 11 + f) + 0.08 * Math.sin(q * 19 + f * 2));
        for (let yy = 0; yy < a; yy++) {
          const u = yy / a, mw = Math.round(larg * k * Math.pow(1 - u, 0.75) * (0.8 + 1.1 * u * (1 - u) * 2));
          const cx = Math.round(x + px * (1 - u * 0.35) + Math.sin(q * 8 + f - u * 3) * 2 * u);
          g.fillRect(cx - mw, y - yy, mw * 2 + 1, 1);
        }
      }
    }
  }
  function quadro(agora) {
    if ($('titulo').classList.contains('oculto')) return; // o jogo começou: o cenário para de vez
    requestAnimationFrame(quadro);
    const t = (agora - t0) / 1000, dt = Math.min(0.05, t - (C.ult || t)); C.ult = t;
    const fl = 1 + Math.sin(t * 7) * 0.03 + Math.sin(t * 17) * 0.02 + reforco * 0.25;
    reforco = Math.max(0, reforco - dt * 0.9);
    // profundidade: as camadas seguem o mouse devagar
    C.px += ((C.mx - 0.5) - C.px) * 0.06; C.py += ((C.my - 0.5) - C.py) * 0.06;
    const W = C.W, H = C.H, fx = C.fx, fy = C.fy;
    g.globalCompositeOperation = 'source-over';
    g.drawImage(ceu, Math.round(-12 - C.px * 4), 0);
    // estrelas piscando
    for (const s of estrelas) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.v + s.f));
      g.fillStyle = `rgba(255,248,225,${a})`;
      const sx = Math.round(s.x - C.px * 4);
      g.fillRect(sx, Math.round(s.y), 1, 1);
      if (s.b && a > 0.8) { g.fillStyle = `rgba(255,248,225,${(a - 0.8) * 2})`; g.fillRect(sx - 1, s.y, 3, 1); g.fillRect(sx, s.y - 1, 1, 3); }
    }
    // estrela cadente de vez em quando
    if (!cadente && Math.random() < dt * 0.08) cadente = { x: Math.random() * W, y: Math.random() * C.hz * 0.4, v: 0 };
    if (cadente) {
      cadente.v += dt;
      const p = cadente.v / 0.7;
      for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(255,250,230,${(1 - i / 10) * (1 - p)})`; g.fillRect(Math.round(cadente.x + p * 70 - i * 2), Math.round(cadente.y + p * 30 - i), 1, 1); }
      if (p >= 1) cadente = null;
    }
    // nuvens passando devagar, abaixo da lua
    g.globalAlpha = 0.85;
    for (const n of nuvens) g.drawImage(n.img, Math.round(((n.x + t * n.v) % (W + 80)) - 70 - C.px * 6), n.y);
    g.globalAlpha = 1;
    const ox = Math.round(-12 - C.px * 2);
    g.drawImage(mata, ox, 0);
    // capim balançando com o vento (rajadas que passam da esquerda para a direita)
    for (const c of capim) {
      const vento = Math.sin(t * 1.6 - c.x * 0.05) + Math.sin(t * 0.7 + c.f) * 0.5;
      const dx = vento > 0.9 ? 1 : vento < -1.1 ? -1 : 0, X = c.x + ox, Y = c.y;
      g.fillStyle = c.c ? '#3d7a44' : '#32693c';
      g.fillRect(X, Y - 1, 1, 1); g.fillRect(X + 2, Y - 1, 1, 1);
      g.fillRect(X + dx, Y - c.a, 1, c.a - 1); g.fillRect(X + 2 + dx, Y - c.a + 1, 1, c.a - 2);
      g.fillStyle = '#5b9a50'; g.fillRect(X + 1 + dx, Y - c.a - 1, 1, c.a);
    }
    if (coruja) desenharCoruja(t, dt, ox);
    desenharCoelho(t, dt);
    // barracas por cima do capim e do coelho
    g.drawImage(tendaE, fx + ox + 12 - 88, fy - 53); g.drawImage(tendaD, fx + ox + 12 + 38, fy - 53);
    // sombra no pé de cada um
    g.fillStyle = 'rgba(24,12,30,0.32)';
    for (const h of [...roda, troy]) { g.fillRect(fx + h.dx - 7, fy + h.dy - 1, 14, 2); g.fillRect(fx + h.dx - 5, fy + h.dy - 2, 10, 4); }

    // gente e bichos, de trás para frente
    const coisas = roda.map((h) => ({ y: fy + h.dy, f: () => heroi(h, t, dt) }));
    coisas.push({ y: fy + troy.dy, f: () => cachorro(t, dt) });
    coisas.push({ y: fy, f: () => { g.drawImage(fogoTras, fx - 17, fy - 22); g.drawImage(fogoFrente, fx - 17, fy - 22); } });
    coisas.sort((a, b) => a.y - b.y).forEach((c) => c.f());

    // escuridão da noite com o círculo de luz da fogueira
    lg.globalCompositeOperation = 'source-over';
    lg.clearRect(0, 0, W, H);
    const escuro = lg.createLinearGradient(0, 0, 0, H);
    escuro.addColorStop(0, 'rgba(8,6,30,0.05)'); escuro.addColorStop(0.5, 'rgba(8,7,32,0.4)'); escuro.addColorStop(1, 'rgba(8,7,32,0.58)');
    lg.fillStyle = escuro; lg.fillRect(0, 0, W, H);
    lg.globalCompositeOperation = 'destination-out';
    const R = 86 * fl;
    const buraco = lg.createRadialGradient(fx, fy - 8, 2, fx, fy - 8, R);
    buraco.addColorStop(0, 'rgba(0,0,0,1)'); buraco.addColorStop(0.45, 'rgba(0,0,0,0.75)'); buraco.addColorStop(1, 'rgba(0,0,0,0)');
    lg.fillStyle = buraco; lg.fillRect(0, 0, W, H);
    g.drawImage(luz, 0, 0);
    g.globalCompositeOperation = 'lighter';
    const quente = g.createRadialGradient(fx, fy - 8, 0, fx, fy - 8, 70 * fl);
    quente.addColorStop(0, `rgba(255,140,50,${0.3 + reforco * 0.2})`); quente.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = quente; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    chama(fx, fy - 7, fl * (1 + reforco * 0.6), t);
    g.drawImage(fogoFrente, fx - 17, fy - 22); // as pedras da frente ficam na frente do fogo

    // herói sob o mouse: contorno dourado por cima da escuridão
    if (sobre && sobre.id) {
      const h = sobre;
      contorno(g, h.id, h.dir, h.col, fx + h.dx, fy + h.dy - h.pulo, HEROIS[h.id].cor);
      desenharHeroi(g, h.id, h.dir, h.col, fx + h.dx, fy + h.dy - h.pulo);
    }

    // fumaça
    if (Math.random() < dt * 9) fumaca.push({ x: fx + (Math.random() - 0.5) * 4, y: fy - 16, v: 0, d: 2 + Math.random() * 2.5 });
    fumaca = fumaca.filter((p) => (p.v += dt) < p.d);
    for (const p of fumaca) {
      const k = p.v / p.d, s = 1 + Math.floor(k * 3);
      g.fillStyle = `rgba(150,140,150,${0.22 * (1 - k)})`;
      g.fillRect(Math.round(p.x + Math.sin(p.v * 2 + p.d) * 4 * k), Math.round(p.y - p.v * 14), s, s);
    }
    // faíscas
    if (Math.random() < dt * (14 + reforco * 40)) faiscas.push(faisca(fx, fy - 12, 0));
    faiscas = faiscas.filter((p) => (p.v += dt) < p.d);
    for (const p of faiscas) {
      p.vx += Math.sin(t * 3 + p.f) * dt * 6; p.vy -= dt * 4;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = 1 - p.v / p.d;
      g.fillStyle = p.cor ? `rgba(${p.cor},${k})` : `rgba(255,${170 + ((p.f * 30) | 0)},70,${k})`;
      g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
    // vagalumes: voam soltos e, de vez em quando, pousam no capim e ficam piscando devagar
    for (const v of vagalumes) {
      let x = v.x + Math.sin(t * v.v + v.f) * 10 - C.px * 2, y = v.y + Math.cos(t * v.v * 0.7 + v.f) * 5;
      if (!v.pouso && capim.length && Math.random() < dt * 0.04) { const c = capim[Math.floor(Math.random() * capim.length)]; v.pouso = { c, ini: t, d: 4 + Math.random() * 4 }; }
      let a = Math.max(0, Math.sin(t * v.v * 2 + v.f));
      if (v.pouso) {
        const p = (t - v.pouso.ini) / v.pouso.d;
        if (p >= 1) v.pouso = null;
        else {
          const s = Math.min(1, p * 4, (1 - p) * 4), k = s * s * (3 - 2 * s); // vai, fica e volta
          x += (v.pouso.c.x + ox + 1 - x) * k; y += (v.pouso.c.y - v.pouso.c.a - 2 - y) * k;
          if (k > 0.95) a = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + v.f)); // pousado: brilho lento
        }
      }
      if (a < 0.05) continue;
      x = Math.round(x); y = Math.round(y);
      g.fillStyle = `rgba(200,255,120,${a * 0.25})`; g.fillRect(x - 1, y - 1, 3, 3);
      g.fillStyle = `rgba(230,255,160,${a})`; g.fillRect(x, y, 1, 1);
    }
    g.drawImage(frente, Math.round(-24 - C.px * 8), Math.round(-C.py * 3));

    // estalos da fogueira (baixinho), só com o som já liberado
    if (agora > proxEstalo) {
      proxEstalo = agora + 700 + Math.random() * 2600;
      if (!$('tela-menu').classList.contains('oculto') && VA.sfx.acordado && VA.sfx.acordado()) VA.sfx('fogo', { vol: 0.25 });
    }
    posicionarRotulo();
  }

  // ---------- bichos da mata, desenhados por código ----------
  const pixels = (linhas, cores, x0, y0, espelho) => linhas.forEach((l, yy) => {
    for (let xx = 0; xx < l.length; xx++) {
      const ch = l[espelho ? l.length - 1 - xx : xx]; if (ch === '.') continue;
      g.fillStyle = cores[ch]; g.fillRect(x0 + xx, y0 + yy, 1, 1);
    }
  });
  // coruja no pinheiro: pisca e vira a cabeça de vez em quando
  const CORUJA = ['b.....b', 'bbbbbbb', 'bOObOOb', 'bOYbYOb', 'bbbobbb', 'bcbcbcb', '.bcccb.', '..k.k..'];
  function desenharCoruja(t, dt, ox) {
    const c = coruja;
    c.pisca -= dt; c.vira -= dt;
    if (c.pisca < -0.14) c.pisca = 2 + Math.random() * 4;
    if (c.vira < 0) { c.olho = c.olho ? 0 : (Math.random() < 0.5 ? -1 : 1); c.vira = c.olho ? 1 + Math.random() * 1.5 : 4 + Math.random() * 6; }
    const fechado = c.pisca < 0;
    const cores = { b: '#3b2e25', c: '#6e5a44', o: '#d8a040', k: '#d8a040', O: fechado ? '#3b2e25' : '#f2dc8a', Y: fechado ? '#3b2e25' : '#1a120c' };
    const linhas = CORUJA.map((l, i) => (i === 3 && c.olho && !fechado) ? (c.olho < 0 ? 'bYObYOb' : 'bOYbOYb') : l);
    pixels(linhas, cores, c.x + ox - 3, c.y - 7, false);
  }
  // coelho que atravessa a clareira aos pulinhos e para para farejar
  const COELHO = ['.....ww.', '.....wb.', '..bbbbbk', 'wbbbbbbb', '.bbbbbb.', '.bb..bb.'];
  function desenharCoelho(t, dt) {
    if (!coelho) {
      proxCoelho -= dt;
      if (proxCoelho > 0) return;
      const dir = Math.random() < 0.5 ? 1 : -1;
      coelho = { x: dir > 0 ? -10 : C.W + 10, y: C.hz + 18 + Math.floor(Math.random() * Math.max(4, C.fy - C.hz - 40)), dir, para: 0, fase: 0 };
    }
    const k = coelho;
    if (k.para > 0) k.para -= dt;
    else { k.fase += dt * 2.4; k.x += k.dir * dt * 26; if (Math.random() < dt * 0.25) k.para = 0.8 + Math.random() * 1.2; }
    const pulo = k.para > 0 ? 0 : Math.round(Math.abs(Math.sin(k.fase * Math.PI)) * 3);
    const cores = { b: '#7d6c5c', w: '#cfc6b8', k: '#1a1010' };
    pixels(COELHO, cores, Math.round(k.x - C.px * 2), k.y - 6 - pulo, k.dir < 0);
    if (k.x < -14 || k.x > C.W + 14) { coelho = null; proxCoelho = 10 + Math.random() * 15; }
  }

  function faisca(x, y, forte, cor) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * (forte ? 3 : 0.9), v = forte ? 30 + Math.random() * 50 : 8 + Math.random() * 14;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v: 0, d: 0.8 + Math.random() * 1.4, f: Math.random() * 6, cor };
  }

  function heroi(h, t, dt) {
    // de vez em quando olha para o lado
    h.olhar -= dt;
    if (!h.acao && h.olhar <= 0) {
      if (h.dir === h.base) { h.dir = [0, 1, 2].filter((d) => d !== h.base)[Math.floor(Math.random() * 2)]; h.olhar = 0.8 + Math.random() * 1.2; }
      else { h.dir = h.base; h.olhar = 3 + Math.random() * 6; }
    }
    if (h.acao) {
      const p = (t - h.acao) / 1.05;
      if (p < 0.3) { h.col = 3; h.pulo = 0; }
      else if (p < 1) { h.col = 4; h.pulo = Math.round(Math.sin(((p - 0.3) / 0.7) * Math.PI) * 9); }
      else { h.acao = null; h.col = 0; h.pulo = 0; h.dir = h.base; }
    }
    if (sobre === h) { if (!h.acao) h.dir = 0; return; } // desenhado depois, com contorno
    desenharHeroi(g, h.id, h.dir, h.col, C.fx + h.dx, C.fy + h.dy - h.pulo);
  }

  function cachorro(t, dt) {
    troy.olhar -= dt;
    if (troy.olhar <= 0) { troy.lado = troy.lado === 'b' ? (Math.random() < 0.5 ? 'e' : 'd') : 'b'; troy.olhar = troy.lado === 'b' ? 3 + Math.random() * 5 : 1 + Math.random(); }
    if (troy.pulo > 0) troy.pulo = Math.max(0, troy.pulo - dt * 3);
    const img = VA.arte.objetos[`troy|${troy.lado}|parado|0`] || VA.arte.objetos.troy_0;
    if (!img) return;
    const y = Math.round(Math.sin(troy.pulo * Math.PI) * 6);
    g.drawImage(img, Math.round(C.fx + troy.dx - img.width / 2), Math.round(C.fy + troy.dy - img.height - y));
  }

  // ---------- mouse e toque no cenário ----------
  const noCenario = (e) => !$('titulo').classList.contains('na-classe') && !$('tela-menu').classList.contains('oculto')
    && !e.target.closest('button, a, input, nav, aside, footer, .marca, .apoio, #notas, #ajuda-controle, #teclado-nome');
  function alvo(e) {
    const x = e.clientX / C.S, y = e.clientY / C.S;
    for (const h of roda) {
      const hx = C.fx + h.dx, hy = C.fy + h.dy - h.pulo;
      if (x > hx - 8 && x < hx + 8 && y > hy - 26 && y < hy + 1) return h;
    }
    if (x > C.fx + troy.dx - 9 && x < C.fx + troy.dx + 9 && y > C.fy + troy.dy - 15 && y < C.fy + troy.dy + 1) return troy;
    if (x > C.fx - 12 && x < C.fx + 12 && y > C.fy - 24 && y < C.fy + 2) return 'fogo';
    return null;
  }
  function mexer(e) {
    C.mx = e.clientX / innerWidth; C.my = e.clientY / innerHeight;
    const a = noCenario(e) ? alvo(e) : null;
    sobre = a && a.id ? a : null;
    $('titulo').classList.toggle('mao', !!a);
  }
  function clicar(e) {
    if (!noCenario(e)) return;
    const a = alvo(e);
    if (!a) return;
    const agora = (performance.now() - t0) / 1000;
    if (a === 'fogo') {
      reforco = 1;
      for (let i = 0; i < 36; i++) faiscas.push(faisca(C.fx, C.fy - 12, true));
      VA.sfx('fogo'); setTimeout(() => VA.sfx('fogo'), 120); VA.sfx('cinzas', { vol: 0.5 });
    } else if (a === troy) {
      troy.pulo = 1; troy.lado = 'b'; VA.sfx('latido');
      falar('Troy', 'Au! Au!', C.fx + troy.dx, C.fy + troy.dy - 18, '#d9b25a');
    } else if (!a.acao) {
      const H = HEROIS[a.id];
      a.acao = agora; a.dir = 0;
      VA.sfx(H.ataque); setTimeout(() => VA.sfx('pulo'), 320);
      const rgb = H.rgb.join(',');
      for (let i = 0; i < 16; i++) faiscas.push(faisca(C.fx + a.dx, C.fy + a.dy - 12, true, rgb));
      falar(VA.CLASSES[a.id].curto, H.fala, C.fx + a.dx, C.fy + a.dy - 32, H.cor);
    }
  }

  // nome do herói sob o mouse e balão de fala (em HTML, por cima do cenário)
  let rotulo, balao, dica, balaoAte = 0;
  function posicionarRotulo() {
    const h = sobre;
    rotulo.classList.toggle('visivel', !!h && !balaoAte);
    dica.style.left = C.fx * C.S + 'px';
    dica.style.top = (C.fy + 30) * C.S + 'px';
    if (h) {
      const c = VA.CLASSES[h.id];
      const txt = `${c.heroi}<small>${c.nome}</small>`;
      if (rotulo.dataset.id !== h.id) { rotulo.innerHTML = txt; rotulo.dataset.id = h.id; rotulo.style.setProperty('--cor', HEROIS[h.id].cor); }
      rotulo.style.left = (C.fx + h.dx) * C.S + 'px';
      rotulo.style.top = (C.fy + h.dy - 30 - h.pulo) * C.S + 'px';
    }
    if (balaoAte && performance.now() > balaoAte) { balao.classList.remove('visivel'); balaoAte = 0; }
  }
  function falar(quem, texto, x, y, cor) {
    balao.innerHTML = `<b>${quem}</b>${texto}`;
    balao.style.setProperty('--cor', cor);
    balao.style.left = Math.max(120, Math.min(innerWidth - 120, x * C.S)) + 'px';
    balao.style.top = Math.max(60, y * C.S) + 'px';
    balao.classList.remove('visivel'); void balao.offsetWidth; balao.classList.add('visivel');
    balaoAte = performance.now() + 1800 + texto.length * 45;
  }

  M.iniciarCena = function () {
    cv = $('menu-cena');
    if (!cv) return;
    g = cv.getContext('2d');
    luz = camada(1, 1); lg = luz.getContext('2d');
    rotulo = document.createElement('div'); rotulo.className = 'cena-rotulo';
    balao = document.createElement('div'); balao.className = 'cena-fala';
    // convite discreto embaixo da fogueira (só aparece com o acampamento à mostra, em tela larga)
    dica = document.createElement('div'); dica.className = 'cena-dica';
    dica.innerHTML = '<span class="m">Clique</span><span class="t">Toque</span> nos heróis e na fogueira';
    $('titulo').append(rotulo, balao, dica);
    VA.construirArte();
    montar();
    let espera;
    addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(montar, 120); });
    $('titulo').addEventListener('pointermove', mexer);
    $('titulo').addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') mexer(e); });
    $('titulo').addEventListener('click', clicar);
    requestAnimationFrame(quadro);
  };
  // as folhas dos heróis chegam depois: o cenário redesenha as camadas quando estiverem prontas
  M.artePronta = () => { if (cv) montar(); };

  // =====================================================================
  // ESCOLHA DE HERÓI: palco, ficha e retratos
  // =====================================================================
  const P = { id: null, dir: 0, col: 0, pulo: 0, acao: 0, chegou: 0, k: 6, alvoDir: 0 };
  let aoEscolher = () => {};
  let palco, pc, pg;

  M.montarHerois = function (cb) {
    aoEscolher = cb;
    const lista = $('lista-classes');
    lista.innerHTML = '';
    ORDEM().forEach((id) => {
      const c = VA.CLASSES[id];
      const b = document.createElement('button');
      b.className = 'classe';
      b.dataset.id = id;
      b.style.setProperty('--cor', HEROIS[id].cor);
      b.title = `${c.heroi} · ${c.nome}`;
      b.innerHTML = '<span class="cl-retrato"><canvas width="48" height="66"></canvas></span><b></b>';
      b.querySelector('b').textContent = c.nome;
      b.onclick = () => M.escolher(id);
      lista.appendChild(b);
    });
    M.pintarRetratos();
    palco = $('hc-palco'); pc = $('hc-heroi'); pg = pc.getContext('2d');
    $('hc-ant').onclick = () => M.trocarHeroi(-1);
    $('hc-prox').onclick = () => M.trocarHeroi(1);
    // o herói do palco vira para o mouse; clicar nele faz ele atacar
    $('tela-classe').addEventListener('pointermove', (e) => {
      const r = pc.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.55);
      P.alvoDir = Math.abs(dx) < r.width * 0.45 && Math.abs(dy) < r.height * 0.6 ? 0 : Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0;
    });
    $('tela-classe').addEventListener('pointerleave', () => { P.alvoDir = 0; });
    pc.addEventListener('click', () => golpe());
    addEventListener('resize', ajustarPalco);
    addEventListener('keydown', teclas);
    requestAnimationFrame(animarPalco);
  };
  M.pintarRetratos = () => document.querySelectorAll('#lista-classes .classe').forEach((b) => VA.ui.desenharRetrato(b.dataset.id, b.querySelector('canvas')));

  M.trocarHeroi = function (s) {
    const ids = ORDEM(), i = ids.indexOf(P.id);
    M.escolher(ids[(i + s + ids.length) % ids.length]);
  };

  M.escolher = function (id, quieto) {
    const c = VA.CLASSES[id], H = HEROIS[id];
    if (!c) return;
    const mudou = P.id !== id;
    P.id = id;
    document.querySelectorAll('#lista-classes .classe').forEach((b) => b.classList.toggle('sel', b.dataset.id === id));
    const tela = $('tela-classe');
    tela.style.setProperty('--cor', H.cor);
    tela.style.setProperty('--cor-rgb', H.rgb.join(','));
    M.rgbBrasas = H.rgb;
    if (mudou) {
      // ficha
      $('hc-classe').textContent = c.nome;
      $('hc-nome-heroi').textContent = c.heroi;
      $('hc-sub').textContent = c.sub.split(' · ')[0];
      $('hc-fala-txt').textContent = H.fala;
      $('hc-pv').textContent = c.pv;
      $('hc-ouro').textContent = c.ouro;
      $('hc-arma').textContent = c.arma;
      { const d = VA.hab.DOM[id]; $('hc-hab').innerHTML = `<li><b>${d[0]}.</b> ${d[1]}</li>`; }
      $('hc-attrs').innerHTML = VA.hab.LISTA.map((h) => [h.nome, VA.hab.natural(id, h.id)]).map(([k, v]) =>
        `<div class="hc-attr"><small>${k}</small><span class="pips">${'<i></i>'.repeat(5)}</span><b>${v}</b></div>`).join('');
      $('hc-attrs').querySelectorAll('.hc-attr').forEach((el, i) => {
        const v = VA.hab.natural(id, VA.hab.LISTA[i].id);
        el.querySelectorAll('.pips i').forEach((p, j) => { p.classList.toggle('cheio', j < v); p.style.transitionDelay = (i * 40 + j * 35) + 'ms'; });
      });
      const ficha = $('hc-ficha');
      ficha.classList.remove('troca'); void ficha.offsetWidth; ficha.classList.add('troca');
      palco.classList.remove('chega'); void palco.offsetWidth; palco.classList.add('chega');
      // o herói cai no palco
      P.chegou = performance.now(); P.acao = 0; P.dir = 0;
      if (!quieto) VA.sfx(H.chega, { vol: 0.8 });
      ajustarPalco();
    }
    aoEscolher(id);
  };

  function golpe() {
    if (!P.id || P.acao) return;
    P.acao = performance.now();
    VA.sfx(HEROIS[P.id].ataque);
    setTimeout(() => VA.sfx('pulo'), 300);
    palco.classList.remove('golpe'); void palco.offsetWidth; palco.classList.add('golpe');
    const f = $('hc-fala');
    f.textContent = HEROIS[P.id].fala;
    f.classList.remove('visivel'); void f.offsetWidth; f.classList.add('visivel');
  }

  function ajustarPalco() {
    if (!P.id || !pc) return;
    const m = VA.dims(P.id);
    pc.width = m.fw; pc.height = m.fh + 12; // espaço para o pulo
    const alto = palco.clientHeight || 300;
    P.alto = palco.clientHeight;
    P.k = Math.max(3, Math.min(10, Math.floor((alto * 0.78) / (m.fh + 12))));
    pc.style.width = pc.width * P.k + 'px';
    pc.style.height = pc.height * P.k + 'px';
  }

  function animarPalco(agora) {
    requestAnimationFrame(animarPalco);
    if (!P.id || $('tela-classe').classList.contains('oculto')) return;
    if (palco.clientHeight !== P.alto) ajustarPalco(); // a tela abriu ou mudou de tamanho
    const m = VA.dims(P.id);
    pg.imageSmoothingEnabled = false;
    pg.clearRect(0, 0, pc.width, pc.height);
    let col = 0, y = 0, dir = P.alvoDir;
    const c = (agora - P.chegou) / 1000;
    if (c < 0.45) { col = 4; y = Math.round((1 - c / 0.45) * 12); dir = 0; } // pousando
    if (P.acao) {
      const p = (agora - P.acao) / 1000;
      if (p < 0.3) col = m.golpes ? m.colGolpe + Math.min(2, Math.floor(p * 10)) : 3;
      else if (p < 0.9) { col = 4; y = Math.round(Math.sin(((p - 0.3) / 0.6) * Math.PI) * 10); }
      else P.acao = 0;
    } else if (c >= 0.45 && dir !== 0) {
      // virado para o lado: anda no lugar, como quem vai sair andando
      col = 5 + (Math.floor(agora / 110) % 8);
    } else if (c >= 0.45 && m.colRespira !== undefined) { // parado: respira e pisca
      const q = agora % 4300; col = q > 4150 ? m.colPisca : q % 1600 > 900 ? m.colRespira : 0;
    }
    desenharHeroi(pg, P.id, dir, col, m.fw / 2, m.pes + 12 - y);
  }

  function teclas(e) {
    if ($('tela-classe').classList.contains('oculto') || $('titulo').classList.contains('oculto')) return;
    if (!$('teclado-nome').classList.contains('oculto') || !$('pausa').classList.contains('oculto')) return;
    const k = e.key.toLowerCase();
    if (e.target.tagName === 'INPUT') { if (k === 'escape') e.target.blur(); return; }
    if (k === 'arrowleft' || k === 'a') { e.preventDefault(); M.trocarHeroi(-1); }
    else if (k === 'arrowright' || k === 'd') { e.preventDefault(); M.trocarHeroi(1); }
    else if (k === 'escape' || k === 'backspace') { e.preventDefault(); VA.sfx('voltar'); $('btn-voltar').click(); }
    else if ((k === 'enter' || k === ' ') && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) {
      e.preventDefault();
      if (!$('btn-comecar').disabled) $('btn-comecar').click();
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    try { M.iniciarCena(); } catch (e) { console.error(e); }
  });
})();
