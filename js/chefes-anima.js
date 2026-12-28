// VANAE — animação dos chefes: muitos quadros para cada golpe (respirar, erguer, segurar, bater, impacto, voltar, golpe de longe, dor...).
// O desenho de cada chefe continua no arquivo dele. Aqui ficam os quadros do meio do movimento, feitos a partir das poses.
//
// CHEFE NOVO: o desenho recebe I(parado, preparando, batendo, { outras }) e entra em A.chefes (veja historias-arte.js).
// Outras poses: m = golpe de longe, juntando força · r = soltando · ca, cb = golpe de lado · l = correndo · t = tonto.
//   ponta: por onde passa a arma (faz o risco claro) · corte / corre / rola: que golpes ele tem · jeito: quanto o corpo se inclina
(function () {
  const VA = window.VA, D = VA.desenho, A = VA.arte34, { tela, circulo } = D;
  const CH = (VA.chefes = {});
  const TAU = Math.PI * 2, ANTES = { m: 'a', r: 'h', ca: 'a', cb: 'h', l: 'n' };
  const poseVelha = VA.bichos.pose;

  // ficha de cada chefe: tamanho, desenho e golpes
  const FICHA = {};
  for (const k in A.chefes) { const t = A.tiras[k]; if (t) FICHA[k] = Object.assign({ w: t[1], h: t[2], des: t.des, borda: t.borda, pes: 0.95, jeito: 1 }, A.chefes[k]); }
  CH.FICHA = FICHA;

  // ---------- poses: mistura duas delas (k de 0 a 1; um pouco mais que 1 = passa do ponto e volta) ----------
  function mistura(q) {
    const pega = (k, n, a, h, o) => { if (k === 'n') return n; if (k === 'a') return a; if (k === 'h') return h; if (o && o[k] !== undefined) return o[k]; if (k === 't') return n + (h - n) * 0.4; const f = ANTES[k]; return f === 'a' ? a : f === 'h' ? h : n; };
    const I = (n, a, h, o) => Math.round(I.f(n, a, h, o));
    I.f = (n, a, h, o) => { const x = pega(q.de, n, a, h, o), y = pega(q.para, n, a, h, o); return x + (y - x) * q.k; };
    I.arc = q.de === q.para || q.reto ? 0 : Math.sin(Math.max(0, Math.min(1, q.k)) * Math.PI); I.fase = q.fase || 0; I.rot = q.rot || 0;
    return I;
  }
  // inclinação (inc) e quanto o corpo abaixa (ach) em cada pose
  const CORPO = { n: [0, 0], a: [-6, -4], h: [8, 7], m: [-2, -5], r: [5, 4], ca: [-7, 2], cb: [9, 3], l: [9, 3], t: [2, 6] };

  // ---------- a lista de quadros ----------
  // q = olhos e ordem das camadas (0 normal, 5 arma atrás, 6 arma na frente) · velho = quadro de 0 a 6 que serve enquanto os novos não ficam prontos
  const S = {};
  const seg = (de, para, ks, q, velho, extra) => ks.map((k, i) => Object.assign({ de, para, k, q: Array.isArray(q) ? q[i] : q, velho }, typeof extra === 'function' ? extra(i) : extra));
  S.base = [0, 1, 2, 3, 4, 5, 6].map((q) => ({ de: q === 5 ? 'a' : q === 6 ? 'h' : 'n', para: q === 5 ? 'a' : q === 6 ? 'h' : 'n', k: 0, q, velho: q, b: [0, 0, -1, 0, -1, 0, 0][q], s: [0, -1, 0, 1, 0, 0, 0][q], inc: [0, 1, 0, 1, 0, 0, 0][q] }));
  S.respira = seg('n', 'n', [0, 0, 0, 0], 0, 0, (i) => ({ ach: [0, -1, -2, -1][i], fase: 0.01 + i * 1.57 }));
  S.ergue = seg('n', 'a', [0.18, 0.45, 0.78, 1.1, 1], [0, 0, 5, 5, 5], 5);
  S.segura = seg('a', 'a', [0, 0, 0], 5, 5, (i) => ({ s: [1, 0, -1][i], ach: [0, 1, 0][i], fase: 1 + i * 2 }));
  S.bate = seg('a', 'h', [0.3, 0.68, 1.06], 6, 6, (i) => ({ risco: [0.1, 0.12, 0.3][i], ach: [-3, 0, 3][i] }));
  S.impacto = seg('h', 'h', [0, 0], 6, 6, (i) => ({ ach: [6, 2][i], inc: [2, 0][i], risco: 0 }));
  S.volta = seg('h', 'n', [0.22, 0.52, 0.82, 1.06], [6, 6, 0, 0], 6);
  S.junta = seg('n', 'm', [0.3, 0.68, 1.08], [0, 6, 6], 5);
  S.longe = seg('m', 'm', [0, 0, 0, 0], 6, 5, (i) => ({ fase: 0.5 + i * 1.57, s: [1, 0, -1, 0][i], ach: [0, -1, 0, 1][i] }));
  S.solta = seg('m', 'r', [0.55, 1.1, 1], 6, 6, (i) => ({ fase: 3 + i }));
  S.voltar = seg('r', 'n', [0.35, 0.72, 1.04], [6, 0, 0], 6);
  S.prepara = seg('n', 'ca', [0.3, 0.68, 1.08, 1], 6, 5);
  S.seguraC = seg('ca', 'ca', [0, 0], 6, 5, (i) => ({ s: i ? -1 : 1, fase: 1 + i * 2 }));
  S.corta = seg('ca', 'cb', [0.24, 0.55, 0.84, 1.07], 6, 6, (i) => ({ risco: [0.2, 0.3, 0.32, 0.4][i], reto: true }));
  S.voltaC = seg('cb', 'n', [0.3, 0.66, 1.04], [6, 6, 0], 6);
  S.corre = seg('l', 'l', [0, 0, 0, 0, 0, 0], 6, 1, (i) => ({ s: [2, 1, -1, -2, -1, 1][i], b: [0, -2, -3, 0, -2, -3][i], fase: i + 0.5 }));
  S.rola = seg('n', 'n', [0, 0, 0, 0, 0, 0, 0, 0], 6, 2, (i) => ({ rot: 0.01 + (i / 8) * TAU, b: [0, -1, -2, -1, 0, -1, -2, -1][i], s: i % 2 ? 1 : -1 }));
  S.dor = seg('n', 'n', [0], 0, 0, () => ({ inc: -7, ach: 4, s: 1 }));
  S.tonto = seg('t', 't', [0, 0, 0, 0], 0, 6, (i) => ({ inc: [-3, 0, 3, 0][i], ach: [0, 1, 0, 1][i], fase: i * 1.57 }));
  CH.S = S;

  const lista = (f) => Object.keys(S).filter((k) => (/^(prepara|seguraC|corta|voltaC)$/.test(k) ? f.corte : k === 'corre' ? f.corre && !f.rola : k === 'rola' ? f.rola : true)); // só os golpes que ele tem

  // ---------- desenhar um quadro ----------
  const MX = 26, MY = 20, COLS = 8; // sobra em volta para a arma não cortar
  function desenhar(f, v, q) {
    const W = f.w + MX * 2, H = f.h + MY, base = MY + Math.round(f.h * f.pes), alt = f.h * 0.88, I = mistura(q), b = q.b || 0, s = q.s || 0;
    const c1 = CORPO[q.de], c2 = CORPO[q.para], jeito = f.jeito * (v === 'l' ? 1 : 0.4);
    const inc = (c1[0] + (c2[0] - c1[0]) * q.k + (q.inc || 0)) * jeito, ach = (S.base.includes(q) ? 0 : c1[1] + (c2[1] - c1[1]) * q.k + (q.ach || 0)) * (0.5 + f.jeito * 0.5);
    const lado = (y) => (S.base.includes(q) ? 0 : Math.round(inc * Math.pow(Math.max(0, base - y) / alt, 1.2))), { c: cru, g: gc } = tela(W, H), { c, g } = tela(W, H);
    gc.translate(MX, MY); f.des(gc, v, q.q, b, s, I);
    // inclina e abaixa linha por linha: os pés ficam no lugar e o desenho continua em pontos inteiros
    const k = alt / (alt - ach);
    for (let y = 0; y < H; y++) { const de = y >= base ? y : Math.round(base - (base - y) * k); if (de >= 0 && de < H) g.drawImage(cru, 0, de, W, 1, lado(y), y, W, 1); }
    if (f.borda !== false) D.contorno(c, 0, 0, W, H, f.borda || '#1a1222');
    // o risco claro por onde a arma passou
    if (q.risco && f.ponta) {
      const de = Math.max(0, q.k - q.risco * 1.5), ate = q.k - 0.03, n = 46, rs = tela(W, H);
      for (let i = 0; i <= n; i++) { const u = i / n, J = mistura(Object.assign({}, q, { k: de + (ate - de) * u })); f.ponta(v, b, s, J).forEach(([x, y, r]) => { const py = base - (base - (MY + y)) / k, px = MX + x + lado(py); circulo(rs.g, Math.round(px), Math.round(py), Math.max(0, Math.round(r * u)), f.risco[u > 0.55 ? 0 : 1]); }); }
      g.globalAlpha = 0.78; g.globalCompositeOperation = 'destination-over'; g.drawImage(rs.c, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; // por trás do corpo
    }
    return c;
  }
  CH.desenhar = (k, v, nome, i) => desenhar(FICHA[k], v, S[nome][i]);

  // ---------- montar aos poucos: um quadro por vez, para o jogo não travar ----------
  const folhas = {}, fila = []; let andando = false;
  function pedir(k, tm) {
    if (folhas[k]) return folhas[k];
    const f = FICHA[k], F = (folhas[k] = { onde: {}, v: {} }), qs = []; lista(f).forEach((nome) => S[nome].forEach((q, i) => { F.onde[nome + i] = qs.length; qs.push(q); }));
    const W = f.w + MX * 2, H = f.h + MY; F.W = W; F.H = H; F.n = qs.length; F.oy = (MY + f.h * f.pes) / H; F.ox = 0.5;
    ['f', 'l', 'c'].forEach((v) => { const { c, g } = tela(W * COLS, H * Math.ceil(qs.length / COLS)); qs.forEach((q, i) => fila.push(() => { g.drawImage(desenhar(f, v, q), (i % COLS) * W, ((i / COLS) | 0) * H); if (i === qs.length - 1) F.v[v] = c; })); });
    if (!andando) { andando = true; setTimeout(passo, 30); }
    return F;
  }
  function passo() {
    const t0 = performance.now(); do { const fn = fila.shift(); if (fn) try { fn(); } catch (e) { console.error('[VANAE] quadro de chefe', e); } } while (fila.length && performance.now() - t0 < 4);
    if (fila.length) setTimeout(passo, 22); else andando = false;
  }
  CH.pronto = (k) => !!(folhas[k] && folhas[k].v.c);
  CH.pedir = (k) => FICHA[k] && pedir(k);

  // ---------- mostrar um quadro ----------
  const chaveDe = (img) => (img.chefeK !== undefined ? img.chefeK : (img.chefeK = FICHA[img.texture.key] ? img.texture.key : null));
  function quadro(img, v, nome, i, esq) {
    const k = chaveDe(img), F = pedir(k), f = FICHA[k], tm = img.scene.textures; v = v || 'f';
    if (img.pesV === undefined) { img.pesV = img.originY; img.larguraBase = f.w; }
    let q = S[nome] && F.onde[nome + i];
    if (F.v[v] && q !== undefined) {
      const nt = k + '#' + v;
      if (!tm.exists(nt)) { const t = tm.addCanvas(nt, F.v[v]); for (let n = 0; n < F.n; n++) t.add(n, 0, (n % COLS) * F.W, ((n / COLS) | 0) * F.H, F.W, F.H); }
      if (img.texture.key !== nt) { img.setTexture(nt, q); img.setOrigin(0.5, (MY + f.h * img.pesV) / F.H); } else if (img.frame.name !== q) img.setFrame(q);
      img.setFlipX(v === 'l' && !!esq); return;
    }
    // ainda não ficou pronto: usa os sete quadros de sempre
    if (img.texture.key !== k) { img.setTexture(k, 0); img.setOrigin(0.5, img.pesV); }
    poseVelha(img, v, S[nome] && S[nome][i] ? S[nome][i].velho : 0, esq);
  }
  CH.quadro = quadro;
  CH.tem = (img) => !!(img && img.active && chaveDe(img));
  VA.bichos.pose = (img, v, q, esq) => { if (!img || !img.active) return; if (chaveDe(img)) quadro(img, v, 'base', q, esq); else poseVelha(img, v, q, esq); };

  // ---------- uma sequência inteira, fora da luta (cenas e cenário de teste) ----------
  const L = (nome, ms) => S[nome].map((_, i) => [nome, i, ms]);
  const LINHAS = {
    respira: () => L('respira', 260), corre: () => L('corre', 62), rola: () => L('rola', 48), tonto: () => L('tonto', 170), dor: () => [['dor', 0, 260], ['respira', 0, 500]], ergue: () => [...L('ergue', 85), ...L('segura', 90), ...L('segura', 90), ...L('segura', 90)],
    forte: () => [...L('ergue', 85), ...L('segura', 90), ...L('bate', 48), ...L('impacto', 110), ...L('volta', 90), ['respira', 0, 420]],
    corte: () => [...L('prepara', 90), ...L('seguraC', 90), ...L('seguraC', 90), ...L('corta', 46), ['corta', 3, 130], ...L('voltaC', 95), ['respira', 0, 420]],
    magia: () => [...L('junta', 90), ...L('longe', 95), ...L('longe', 95), ...L('solta', 75), ['solta', 2, 160], ...L('voltar', 95), ['respira', 0, 420]],
  };
  CH.LINHAS = LINHAS;
  CH.toca = function (img, v, esq, qual, t, umaVez) {
    const l = LINHAS[qual] ? LINHAS[qual]() : LINHAS.respira(), total = l.reduce((s, x) => s + x[2], 0); let r = umaVez ? Math.min(t, total - 1) : t % total;
    for (const [nome, i, ms] of l) { if (r < ms) return quadro(img, v, nome, i, esq); r -= ms; }
  };
  // nas cenas: fica respirando sozinho; .ruge() mostra a força e volta a respirar
  CH.cena = function (cena, img) {
    if (!CH.tem(img)) return null; let t = 0, qual = 'respira', ate = 0;
    const tique = (_, dt) => { if (!img.active) { cena.events.off('update', tique); return; } t += dt; if (qual !== 'respira' && t >= ate) { qual = 'respira'; t = 0; } CH.toca(img, 'f', false, qual, t); };
    cena.events.on('update', tique);
    return { faz: (q, ms) => { qual = q; t = 0; ate = ms; }, fim: () => cena.events.off('update', tique) };
  };

  // ---------- na luta ----------
  // o golpe mostra 5 (preparando), 6 (bateu) e 0-4 (parado ou andando); daqui saem os quadros do meio
  CH.faz = function (a, q) {
    const n = a.anim || {};
    if (q === 5) { if (n.tipo !== 'ataque') a.anim = { tipo: 'ataque', ini: a.fase, jeito: a.golpeTipo || (a.ultimo && a.ultimo.anim) || 'forte' }; } else if (q === 6) { if (n.tipo !== 'bateu') a.anim = { tipo: 'bateu', ini: a.fase, jeito: n.tipo === 'ataque' ? n.jeito : 'forte' }; } else { a.golpesA = null; a.anim = { tipo: 'solto', q, ini: a.fase }; }
    CH.tique(a);
  };
  CH.ruge = (a) => { a.anim = { tipo: 'ataque', ini: a.fase, jeito: 'magia' }; };
  CH.soltar = (a) => { if (a.anim) a.anim.solta = a.fase; }; // um pulso no meio do golpe de longe
  const roda = (n, ms, t) => Math.floor(t / ms) % n;
  CH.tique = function (a) {
    const n = a.anim, img = a.img; if (!n || !img.active) return; const m = (nome, i) => quadro(img, a.vis, nome, i, a.esq), t = a.fase - n.ini, f = FICHA[chaveDe(img)];
    if (a.pv < (a.pvVisto === undefined ? a.pv : a.pvVisto) && a.fase > (a.dorProx || 0)) { a.dorAte = a.fase + 140; a.dorProx = a.fase + 900; } a.pvVisto = a.pv;
    if (a.est === 'tonto') return m('tonto', roda(4, 170, a.fase));
    if (a.est === 'rola') return m('rola', roda(8, 48, a.fase));
    if (a.est === 'corre' && f.corre) return m('corre', roda(6, 58, a.fase));
    if (n.tipo === 'solto') { if (a.fase < (a.dorAte || 0)) return m('dor', 0); return n.q ? m('base', n.q) : m('respira', roda(4, 260, a.fase)); }
    const corte = n.jeito === 'corte' && f.corte, longe = n.jeito === 'magia';
    if (n.tipo === 'ataque') {
      if (longe) { const s = a.fase - (n.solta === undefined ? -999 : n.solta); if (s < 200) return m('solta', Math.min(2, (s / 66) | 0)); return t < 270 ? m('junta', (t / 90) | 0) : m('longe', roda(4, 95, t)); }
      // quanto falta para o golpe mais perto acertar
      let falta = 9999; (a.golpesA || []).forEach((o) => { const r = o.ms - o.idade; if (r > 0 && r < falta) falta = r; });
      if (n.falta !== undefined && falta > n.falta + 60 && n.falta < 60) n.hit = a.fase; n.falta = falta; // acertou um e já vem outro
      if (n.hit !== undefined && a.fase - n.hit < 110) return corte ? m('corta', 3) : m('impacto', 0);
      const nb = corte ? 4 : 3, descida = nb * 46; if (falta <= descida && n.jeito !== 'corre') return m(corte ? 'corta' : 'bate', Math.max(0, Math.min(nb - 1, ((descida - falta) / 46) | 0)));
      const u = a.fase - (n.hit === undefined ? n.ini : n.hit + 110), ne = corte ? 4 : 5, ms = Math.max(30, Math.min(85, ((u + (falta > 9000 ? 700 : falta)) * 0.55) / ne));
      if (u < ne * ms) return m(corte ? 'prepara' : 'ergue', Math.max(0, (u / ms) | 0)); return corte ? m('seguraC', roda(2, 90, u)) : m('segura', roda(3, 80, u));
    }
    // bateu: impacto, um instante parado e volta aos poucos
    let r = t; const passa = (nome, ms, ini) => { for (let i = ini || 0; i < S[nome].length; i++) { if (r < ms) { m(nome, i); return true; } r -= ms; } return false; };
    if (longe) { if (passa('solta', 70) || (r < 120 && (m('solta', 2), true))) return; r -= 120; if (passa('voltar', 95)) return; } else if (corte) { if (passa('corta', 170, 3) || passa('voltaC', 95)) return; } else {
      if (passa('impacto', 95)) return; if (a.est === 'aberto' && a.t > 360) return m('tonto', roda(4, 190, a.fase)); if (a.est === 'aberto') r = 360 - a.t; if (passa('volta', 90)) return;
    }
    if (a.fase < (a.dorAte || 0)) return m('dor', 0); m('respira', roda(4, 260, a.fase));
  };
})();
