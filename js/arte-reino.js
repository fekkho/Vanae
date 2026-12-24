// VANAE — arte do Império: o Carrasco animado e as peças novas dos Capítulos 3 e 4.
// Tudo desenhado por código, no mesmo jeito do resto: contorno colorido, volume redondo e pontilhado.
(function () {
  const VA = window.VA, A = VA.arte34;
  const { R, linha, elipse, circulo, tela, contorno } = VA.desenho;
  const { bola, bloco, obj, sombra, PED, PEN, MAD, OURO, NEVE } = A;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
  const tom = (p, l, x, y) => p[Math.max(0, Math.min(4, Math.round((l + BAYER[((y & 3) << 2) | (x & 3)] * 0.16) * 4)))];
  A.tom = tom;

  // braço, perna ou qualquer coisa roliça: grossa em r1, fina em r2, com luz de cima à esquerda
  function capsula(g, x1, y1, x2, y2, r1, r2, p) {
    const dx = x2 - x1, dy = y2 - y1, q = dx * dx + dy * dy || 1, m = Math.max(r1, r2) + 1;
    for (let y = Math.floor(Math.min(y1, y2) - m); y <= Math.max(y1, y2) + m; y++) for (let x = Math.floor(Math.min(x1, x2) - m); x <= Math.max(x1, x2) + m; x++) {
      const k = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / q)), r = r1 + (r2 - r1) * k, u = (x - x1 - dx * k) / r, v = (y - y1 - dy * k) / r, d = u * u + v * v;
      if (d <= 1) R(g, tom(p, 0.52 - u * 0.32 - v * 0.4 - (d > 0.7 ? 0.12 : 0), x, y), x, y);
    }
  }
  A.capsula = capsula;

  // ---------- o Carrasco ----------
  // três vistas (frente, lado, costas) com 13 quadros cada: 0-1 parado, 2-5 andando, 6-7 erguendo o machado,
  // 8 no meio do golpe, 9 cravado, 10 ferido, 11 de joelhos, 12 jogando a corrente
  const W = 124, H = 110, CX = 46, CH = 76, FX = 16, FY = 18; // FX/FY: folga em volta para o machado caber
  const COU = ['#1a1626', '#2c2538', '#43374e', '#5e4e64', '#86728a'];
  const PEL = ['#5e2c34', '#86423f', '#ad5f50', '#c98068', '#e6ae90'];
  const PANO = ['#3c0f20', '#5c1a2a', '#842736', '#ab3a42', '#d2605a'];
  const FER = ['#2c3044', '#474d66', '#6a7490', '#96a4bc', '#d6e2ec'];
  const PELO = ['#3a2c2c', '#5a4640', '#7c6656', '#a08a72', '#c8b498'];
  const RAD = Math.PI / 180;

  function machado(g, hx, hy, graus, lado) {
    const c = Math.cos(graus * RAD), s = Math.sin(graus * RAD);
    for (let y = Math.floor(hy - 46); y < hy + 46; y++) for (let x = Math.floor(hx - 46); x < hx + 46; x++) {
      const dx = x - hx, dy = y - hy, u = dx * c + dy * s, v = (-dx * s + dy * c) * lado;
      if (u > -13 && u < 34 && Math.abs(v) < 1.6) R(g, (Math.round(u) % 6 === 0 && u < 14) ? '#2a1a18' : v < -0.4 ? MAD[3] : MAD[1], x, y);
      const k = u - 25;
      if (v > 0.8) { const fim = 15.5 - (k / 9.5) ** 2 * 4; if (v < fim && Math.abs(k) < 4 + v * 0.5) R(g, v > fim - 2.2 ? FER[4] : v > fim - 4 ? FER[3] : Math.abs(k) < 1.4 && v < 8 ? PANO[2] : (x + y) % 5 === 0 ? FER[1] : FER[2], x, y); }
      if (v < -0.8 && v > -9 && Math.abs(k) < 3.6 + v * 0.36) R(g, k < 0 ? FER[3] : FER[1], x, y);
      if (u > -15 && u < -11 && Math.abs(v) < 2.6) R(g, FER[2], x, y);
    }
  }
  const correnteSolta = (g, x, y, n, f) => { for (let i = 0; i < n; i++) { const px = x + Math.round(Math.sin(i * 0.7 + f) * 1.2); R(g, i % 2 ? FER[3] : FER[1], px, y + i * 2, i % 2 ? 1 : 2, 2); } };

  // p: agacho, incl (para onde o corpo pende), pe (diferença dos pés), maoD/maoE, ang/lado do machado, tras (machado atrás), olho
  function carrasco(g, vista, p) {
    const b = p.agacho || 0, t = p.incl || 0, y0 = CH - 58 + b, olho = p.olho || '#ffb84c', pe = p.pe || 0;
    sombra(g, CX, CH, 19, 3);
    const arma = () => machado(g, p.maoD[0], p.maoD[1], p.ang, p.lado || 1);
    const costas = vista === 'c', lado = vista === 'l', ox = CX + t; // tronco
    const saiote = (dir) => { for (let i = 0; i < 17 - Math.min(9, b); i++) { const l = (lado ? 8 : 12) + (i >> 2), onda = Math.round(Math.sin(i / 4 + (p.f || 0) * 1.5) * 1.4) - (dir || 0) * (i >> 2); for (let x = -l; x <= l; x++) { if (i > 11 && (x * 7 + 40) % 5 < i - 12) continue; R(g, (x + 30) % 6 === 0 ? PANO[0] : x < -l / 3 ? PANO[2] : i > 12 ? PANO[1] : PANO[1 + ((x + i) % 9 === 0 ? 1 : 0)], ox + x + onda, y0 + 38 + i); } } };
    const perna = (x, sobe, frente) => {
      const jy = CH - 13 + Math.min(4, b / 3), py = CH - 4 - sobe;
      capsula(g, ox + x * 0.7, y0 + 40, CX + x + (frente || 0) * 0.5, jy - sobe, 6.5, 5.5, COU); capsula(g, CX + x + (frente || 0) * 0.5, jy - sobe, CX + x + (frente || 0), py - 2, 5.5, 4.6, COU);
      bola(g, CX + x + (frente || 0) * 0.5, jy - sobe, 4.4, 4, FER, 3); // joelheira
      bloco(g, CX + x + (frente || 0) - 6, py - 1, lado ? 14 : 12, 5, ['#120e1a', '#1e1826', '#322a3a', '#4a3e50', '#6a5a6a']); R(g, FER[2], CX + x + (frente || 0) - 5, py + 2, lado ? 12 : 10, 1);
    };
    const braco = (ox2, oy2, m) => { const mx = (ox2 + m[0]) / 2 + (m[2] || 0), my = (oy2 + m[1]) / 2 + 3; capsula(g, ox2, oy2, mx, my, 6.4, 5.4, PEL); capsula(g, mx, my, m[0], m[1], 5.6, 4.4, COU); R(g, FER[3], Math.round((mx + m[0]) / 2) - 2, Math.round((my + m[1]) / 2) - 1, 4, 2); bola(g, m[0], m[1], 4.6, 4.4, COU, 2); };
    const ombreira = (x, y) => { bola(g, x, y + 2, 9.5, 5.5, PELO, 2); bola(g, x, y - 1, 7.6, 5.6, FER, 5); R(g, FER[4], x - 3, y - 5, 3, 1); [[-5, -7], [0, -9], [5, -7]].forEach(([a, c]) => { R(g, FER[1], x + a, y + c + 1, 2, 3); R(g, FER[4], x + a, y + c); }); };

    if (p.tras) arma();
    if (lado) {
      perna(-4, pe < 0 ? 2 : 0, -pe * 5); braco(ox + 1, y0 + 20, p.maoE); perna(3, pe > 0 ? 2 : 0, pe * 5); saiote(t > 2 ? 1 : 0);
      bola(g, ox, y0 + 28, 12, 13.5, PEL, 8); for (let i = 0; i < 22; i++) R(g, i % 4 ? COU[1] : COU[3], ox - 9 + Math.round(i * 0.8), y0 + 17 + i, 4, 1);
      bola(g, ox - 8, y0 + 24, 5, 11, PANO, 4); // capa curta nas costas
    } else {
      perna(-9, pe < 0 ? 3 : 0); perna(9, pe > 0 ? 3 : 0); saiote();
      if (!p.maoFrente) braco(ox - 15, y0 + 20, p.maoE);
      bola(g, ox, y0 + 27, 17, 14.5, PEL, 9);
      if (costas) { for (let i = 0; i < 25; i++) { const l = 12 + (i >> 2); for (let x = -l; x <= l; x++) R(g, (x + 40) % 7 === 0 ? PANO[0] : x < -4 ? PANO[2] : PANO[1], ox + x, y0 + 15 + i); } } else {
        R(g, PEL[1], ox - 1, y0 + 20, 2, 14); R(g, PEL[1], ox - 10, y0 + 27, 8, 1); R(g, PEL[1], ox + 3, y0 + 27, 8, 1); R(g, PEL[4], ox - 10, y0 + 20, 5, 2); R(g, PEL[1], ox - 5, y0 + 33, 4, 1); R(g, PEL[1], ox + 2, y0 + 33, 4, 1);
        R(g, '#7a2a34', ox + 6, y0 + 21, 1, 6); R(g, '#7a2a34', ox + 7, y0 + 23, 1, 5); // cicatriz
        for (let i = 0; i < 24; i++) { R(g, i % 4 ? COU[1] : COU[3], ox - 13 + i, y0 + 16 + i, 4, 1); R(g, i % 4 ? COU[1] : COU[3], ox + 10 - i, y0 + 16 + i, 4, 1); }
        circulo(g, ox, y0 + 28, 4, FER[1]); circulo(g, ox, y0 + 28, 3, FER[3]); circulo(g, ox, y0 + 28, 1, '#d03a44');
      }
    }
    const cl = lado ? 11 : 15; bloco(g, ox - cl, y0 + 37, cl * 2 + 1, 6, COU); for (let x = -cl + 2; x < cl; x += 5) R(g, OURO[3], ox + x, y0 + 39, 2, 2);
    if (!costas) { const fx = ox + (lado ? 5 : -3); bloco(g, fx, y0 + 36, 7, 8, OURO); R(g, '#3a1c14', fx + 1, y0 + 39, 2, 2); R(g, '#3a1c14', fx + 4, y0 + 39, 2, 2); R(g, '#3a1c14', fx + 2, y0 + 42, 3, 1); correnteSolta(g, ox - 10, y0 + 43, 6, p.f || 0); }

    // cabeça: capuz pontudo com a fenda dos olhos
    const cab = () => {
      const hx = ox + (lado ? 2 : 0) + Math.round(t / 2), hy = y0 + 9;
      for (let i = 0; i < 7; i++) R(g, COU[i < 3 ? 2 : 1], hx - i - (lado ? 3 : 0), hy - 14 + i, i * 2 + 2, 1); // ponta
      bola(g, hx, hy, lado ? 10 : 10.5, 11, COU, 6); bola(g, hx, hy + 9, lado ? 10 : 13, 5, COU, 4); // capuz e gola
      if (costas) { linha(g, hx, hy - 9, hx, hy + 9, COU[0]); return; }
      R(g, '#0e0a16', hx - (lado ? 1 : 8), hy - 2, lado ? 11 : 16, 6);
      if (p.fecha) { R(g, olho, hx - (lado ? -3 : 6), hy + 1, 4, 1); if (!lado) R(g, olho, hx + 3, hy + 1, 4, 1); } else { R(g, olho, hx - (lado ? -3 : 6), hy, 4, 2); R(g, '#fff4d0', hx - (lado ? -5 : 5), hy); if (!lado) { R(g, olho, hx + 3, hy, 4, 2); R(g, '#fff4d0', hx + 4, hy); } }
      R(g, COU[3], hx - (lado ? 0 : 7), hy - 3, lado ? 9 : 14, 1); for (let i = 0; i < 4; i++) R(g, COU[0], hx - (lado ? -2 : 4) + i * 3, hy + 5, 1, 3);
      R(g, FER[2], hx - (lado ? 7 : 9), hy + 9, lado ? 15 : 19, 2); R(g, FER[4], hx - 6, hy + 9, 5, 1); // gargantilha de ferro
    };
    if (lado) { cab(); if (!p.tras) arma(); ombreira(ox - 1, y0 + 17); braco(ox - 1, y0 + 21, p.maoD); }
    else {
      if (costas) { ombreira(ox - 15, y0 + 17); ombreira(ox + 15, y0 + 17); cab(); if (!p.tras) arma(); braco(ox + 16, y0 + 21, p.maoD); if (p.maoFrente) braco(ox - 15, y0 + 21, p.maoE); }
      else { cab(); ombreira(ox - 15, y0 + 17); ombreira(ox + 15, y0 + 17); if (!p.tras) arma(); if (p.maoFrente) braco(ox - 15, y0 + 21, p.maoE); braco(ox + 16, y0 + 21, p.maoD); }
    }
    if (p.rastro) { // meia-lua clara por onde a lâmina passou
      const [rx, ry, r, a0, a1] = p.rastro;
      for (let k = 0; k <= 60; k++) { const f = k / 60, a = (a0 + (a1 - a0) * f) * RAD; for (let d = 0; d < 9 * f; d++) R(g, d < 2 ? '#ffffff' : d < 5 ? '#ffe0c0' : '#ff9a7c', Math.round(rx + Math.cos(a) * (r - d)), Math.round(ry + Math.sin(a) * (r - d))); }
    }
  }

  const y = CH - 58, BR = '#ff5a4c';
  const POSES = {
    f: [
      { maoD: [69, y + 38], maoE: [22, y + 40], ang: -90 }, { maoD: [69, y + 39], maoE: [22, y + 41], ang: -90, agacho: 1, f: 1 },
      { maoD: [69, y + 38], maoE: [22, y + 38], ang: -88, pe: 1, f: 0 }, { maoD: [68, y + 37], maoE: [23, y + 40], ang: -92, agacho: -1, f: 1 }, { maoD: [68, y + 39], maoE: [23, y + 41], ang: -94, pe: -1, f: 2 }, { maoD: [69, y + 37], maoE: [22, y + 39], ang: -90, agacho: -1, f: 3 },
      { maoD: [64, y + 14], maoE: [30, y + 34], ang: -62, olho: BR, incl: 1 }, { maoD: [54, y + 3], maoE: [40, y + 6], ang: -96, lado: -1, olho: BR, tras: true, agacho: -1, maoFrente: true },
      { maoD: [58, y + 26], maoE: [48, y + 32], ang: 20, olho: BR, agacho: 3, maoFrente: true, rastro: [48, y + 18, 40, -70, 60] }, { maoD: [50, y + 43], maoE: [42, y + 38], ang: 84, lado: -1, olho: BR, agacho: 7, maoFrente: true, rastro: [48, y + 32, 38, 10, 100] },
      { maoD: [70, y + 34], maoE: [20, y + 28], ang: -70, incl: -3, fecha: true, olho: BR, agacho: 2 }, { maoD: [68, y + 50], maoE: [26, y + 50], ang: -90, agacho: 15, fecha: true, olho: '#c8a46a' },
      { maoD: [70, y + 40], maoE: [44, y + 48], ang: -84, incl: 2, agacho: 3, olho: BR, maoFrente: true },
    ],
    c: [
      { maoD: [68, y + 38], maoE: [22, y + 40], ang: -90 }, { maoD: [68, y + 39], maoE: [22, y + 41], ang: -90, agacho: 1, f: 1 },
      { maoD: [68, y + 38], maoE: [22, y + 38], ang: -88, pe: 1 }, { maoD: [67, y + 37], maoE: [23, y + 40], ang: -92, agacho: -1, f: 1 }, { maoD: [67, y + 39], maoE: [23, y + 41], ang: -94, pe: -1, f: 2 }, { maoD: [68, y + 37], maoE: [22, y + 39], ang: -90, agacho: -1, f: 3 },
      { maoD: [66, y + 16], maoE: [28, y + 34], ang: -50, incl: 1 }, { maoD: [62, y + 8], maoE: [54, y + 12], ang: -30, agacho: 1, maoFrente: true },
      { maoD: [58, y + 10], maoE: [48, y + 10], ang: -80, lado: -1, tras: true, rastro: [46, y + 16, 40, -10, -130] }, { maoD: [44, y + 10], maoE: [38, y + 12], ang: -112, lado: -1, tras: true, agacho: 4, rastro: [46, y + 18, 38, -50, -160] },
      { maoD: [70, y + 34], maoE: [20, y + 28], ang: -70, incl: 3, agacho: 2 }, { maoD: [68, y + 50], maoE: [26, y + 50], ang: -90, agacho: 15 },
      { maoD: [70, y + 40], maoE: [30, y + 12], ang: -84, incl: -2, agacho: 2 },
    ],
    l: [ // olhando para a direita
      { maoD: [54, y + 38], maoE: [56, y + 34], ang: -78 }, { maoD: [54, y + 39], maoE: [56, y + 35], ang: -78, agacho: 1, f: 1 },
      { maoD: [52, y + 38], maoE: [60, y + 34], ang: -76, pe: 1, incl: 1 }, { maoD: [54, y + 37], maoE: [56, y + 35], ang: -80, agacho: -1, incl: 1, f: 1 }, { maoD: [56, y + 38], maoE: [52, y + 35], ang: -76, pe: -1, incl: 1, f: 2 }, { maoD: [54, y + 37], maoE: [56, y + 35], ang: -80, agacho: -1, incl: 1, f: 3 },
      { maoD: [40, y + 12], maoE: [44, y + 14], ang: -120, incl: -2, olho: BR }, { maoD: [36, y + 6], maoE: [42, y + 6], ang: -165, incl: -4, olho: BR, lado: -1, tras: true },
      { maoD: [62, y + 16], maoE: [60, y + 20], ang: -40, incl: 4, agacho: 2, olho: BR, rastro: [48, y + 20, 40, -150, -20] }, { maoD: [64, y + 36], maoE: [60, y + 36], ang: 34, incl: 7, agacho: 7, olho: BR, pe: 1, rastro: [50, y + 32, 40, -70, 40] },
      { maoD: [50, y + 34], maoE: [58, y + 30], ang: -100, incl: -5, fecha: true, olho: BR, agacho: 2 }, { maoD: [60, y + 50], maoE: [56, y + 52], ang: -90, agacho: 15, incl: 3, fecha: true, olho: '#c8a46a' },
      { maoD: [40, y + 38], maoE: [72, y + 26], ang: -110, incl: 4, agacho: 2, olho: BR, pe: 1 },
    ],
  };
  A.CARRASCO = { W, H, pes: (CH + FY) / H, vistas: 'flc', n: 13 };
  function folhaCarrasco() {
    const { c, g } = tela(W * 13, H * 3);
    ['f', 'l', 'c'].forEach((v, r) => POSES[v].forEach((p, i) => g.drawImage(obj(W, H, (q) => { q.translate(FX, FY); carrasco(q, v, p); }, '#1c1424'), W * i, H * r)));
    return c;
  }
  let folha = null; A.folhaCarrasco = () => folha || (folha = folhaCarrasco());
  // quadro certo da folha: vista 'f'|'l'|'c' (o lado esquerdo é o mesmo quadro virado)
  A.quadroCarrasco = (img, vista, q, esquerda) => { img.setFrame('flc'.indexOf(vista) * 13 + q); img.setFlipX(vista === 'l' && !!esquerda); };
  A.vistaDe = (dx, dy) => (Math.abs(dx) > Math.abs(dy) * 0.8 ? ['l', dx < 0] : [dy < 0 ? 'c' : 'f', false]);

  // ---------- entra na lista do jogo ----------
  const extras = (A.extras = []); // outras peças: funções que devolvem { nome: tela }
  const construir = VA.construirArte;
  VA.construirArte = function () { if (VA.arte) return VA.arte; const a = construir(); extras.forEach((f) => Object.assign(a.objetos, f())); return a; };
  delete A.tiras.c4_carrasco;
  const registrar = VA.registrarTexturas;
  VA.registrarTexturas = function (scene) {
    registrar(scene);
    const t = scene.textures.addCanvas('c4_carrasco', A.folhaCarrasco());
    for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) t.add(r * 13 + i, 0, i * W, r * H, W, H);
    (A.grades || []).forEach(([nome, fn, w, h, n]) => { const c = fn(), k = scene.textures.addCanvas(nome, c), col = Math.floor(c.width / w); for (let f = 0; f < n; f++) k.add(f, 0, (f % col) * w, Math.floor(f / col) * h, w, h); });
  };
  A.grades = [];
})();
