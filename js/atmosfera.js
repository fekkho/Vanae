// VANAE — o tempo (sol, chuva e tempestade) e os efeitos de batalha.
// O tempo muda sozinho conforme o dia; só vale ao ar livre, e nunca onde já neva ou tem névoa.
// Tudo aqui é enfeite: não muda dano, colisão nem história. "Efeitos visuais", nas Opções, desliga.
(function () {
  const VA = window.VA, { R, tela, elipse } = VA.desenho;
  const AT = (VA.atmosfera = {}), FX = (VA.fx = {});
  const ligado = () => VA.opcoes.efeitos !== false;
  const sorte = (a, b) => a + Math.random() * (b - a);

  // ---------- que tempo faz ----------
  // devolve 'limpo', 'chuva' ou 'tempestade'. O primeiro dia é sempre de sol; depois, chove em dois de cada cinco.
  AT.previsao = function (est) {
    const forcado = VA.testes && VA.testes.dono() && VA.opcoes.devClima;
    if (forcado) return forcado;
    const d = est.dia || 1, h = est.min / 60; if (d < 2) return 'limpo';
    const n = (d * 7 + 3) % 5; if (n > 1) return 'limpo';
    const ini = 8 + ((d * 5) % 9); // começa entre 8h e 16h e dura 5 horas
    return h >= ini && h < ini + 5 ? (n === 1 && h > ini + 2 ? 'tempestade' : 'chuva') : 'limpo';
  };
  AT.tempo = function (cena) {
    const d = cena && cena.def; if (!d || d.escuro !== 'externo' || !ligado()) return 'dentro';
    if (d.clima === 'neve' || d.clima === 'cinzas') return 'dentro'; if (d.sol) return 'limpo'; // cena que pede céu aberto
    if (d.clima === 'nevoa') return cena.alvos && cena.alvos.some((a) => a.chefe && !a.quebrado) ? 'tempestade' : 'dentro'; // a luta com o Carrasco é debaixo de temporal
    const p = AT.previsao(VA.estado);
    return d.clima === 'vagalume' && p !== 'limpo' && !VA.opcoes.devClima ? 'limpo' : p;
  };
  AT.chovendo = () => { const t = AT.tempo(VA.cena); return t === 'chuva' || t === 'tempestade'; };

  // ---------- texturas (desenhadas uma vez) ----------
  function texturas(cena) {
    const T = cena.textures; if (T.exists('fx_raio')) return;
    const nova = (nome, w, h, fn) => { const { c, g } = tela(w, h); fn(g); T.addCanvas(nome, c); };
    nova('fx_raio', 150, 220, (g) => { for (let y = 0; y < 220; y++) for (let k = 0; k < 44; k++) { const u = Math.abs(k - 22) / 22, a = (1 - u) * (1 - y / 220); g.fillStyle = `rgba(255,236,170,${a > 0.6 ? 0.8 : a > 0.38 ? 0.55 : a > 0.18 ? 0.32 : a > 0.05 ? 0.14 : 0})`; g.fillRect(((104 - y * 0.47) | 0) + k, y, 1, 1); } });
    nova('fx_nuvem', 200, 90, (g) => [[50, 52, 46, 26], [96, 38, 50, 30], [146, 54, 48, 26], [100, 60, 70, 24]].forEach(([x, y, a, b]) => elipse(g, x, y, a, b, '#1a2450')));
    for (let i = 0; i < 3; i++) nova('fx_estrela_' + i, 25, 25, (g) => { // batida: estrela de quatro pontas que abre e se desfaz
      const r = [6, 11, 12][i]; for (let k = 0; k <= r; k++) { if (i === 2 && k < 7) continue; const l = Math.max(0, Math.round((r - k) / (i ? 4.5 : 3))), c = k < r * 0.45 ? '#ffffff' : '#ffeeb0'; [[k, 0], [-k, 0], [0, k], [0, -k]].forEach(([x, y]) => (x ? R(g, c, 12 + x, 12 - l, 1, l * 2 + 1) : R(g, c, 12 - l, 12 + y, l * 2 + 1, 1))); }
      if (i) for (let k = 3 + i * 2; k < 6 + i * 2; k++) [[k, k], [-k, k], [k, -k], [-k, -k]].forEach(([x, y]) => R(g, '#ffd870', 12 + x, 12 + y));
    });
    for (let i = 0; i < 4; i++) nova('fx_anel_' + i, 49, 31, (g) => { const rx = [8, 14, 19, 23][i], ry = rx * 0.6, gr = [3, 3, 2, 1][i]; for (let a = 0; a < 360; a += 1) { if (i === 3 && a % 40 > 24) continue; const c = Math.cos(a * 0.01745), s = Math.sin(a * 0.01745); for (let q = 0; q < gr; q++) R(g, q ? '#ffeec0' : '#ffffff', Math.round(24 + c * (rx - q)), Math.round(15 + s * (ry - q))); } });
    for (let i = 0; i < 3; i++) nova('fx_poeira_' + i, 13, 9, (g) => { const p = [[[6, 5, 3, 2]], [[4, 5, 2, 2], [8, 4, 3, 2]], [[3, 4, 1, 1], [9, 3, 2, 1], [6, 6, 1, 0]]][i]; p.forEach(([x, y, a, b]) => { elipse(g, x, y + 1, a, b, '#b89870'); elipse(g, x, y, a, b, '#e4cca0'); }); });
  }
  function toca(cena, nome, n, ms, x, y, prof, o) {
    const s = cena.add.image(x, y, nome + '_0').setDepth(prof); o = o || {};
    if (o.cor) s.setTint(o.cor); if (o.esc) s.setScale(o.esc); if (o.alfa) s.setAlpha(o.alfa); if (o.ang) s.setAngle(o.ang);
    for (let i = 1; i < n; i++) cena.time.delayedCall(ms * i, () => s.active && s.setTexture(nome + '_' + i));
    cena.time.delayedCall(ms * n, () => s.destroy());
    return s;
  }
  // faíscas: um só emissor por cena, reaproveitado
  function faiscas(cena, n, x, y, cores, vel) {
    const f = (cena.fxFaisca && cena.fxFaisca.scene && cena.fxFaisca) || (cena.fxFaisca = cena.add.particles(0, 0, 'particula', { speed: { min: 40, max: 120 }, angle: { min: 0, max: 360 }, gravityY: 160, lifespan: { min: 220, max: 480 }, scale: { start: 0.8, end: 0 }, tint: 0xffffff, emitting: false }).setDepth(940001));
    f.setParticleTint(cores); f.setParticleSpeed(vel ? -vel : -90, vel || 90); f.explode(n, x, y);
  }
  // borda vermelha da tela: pisca ao apanhar e pulsa de leve com pouca vida
  let borda = null;
  function dor(classe) {
    if (!borda) { borda = document.createElement('div'); borda.id = 'fx-borda'; document.body.appendChild(borda); }
    if (classe) { borda.classList.remove(classe); void borda.offsetWidth; borda.classList.add(classe); }
    return borda;
  }

  // ---------- batalha (chamado por js/combate.js) ----------
  // cor do rastro de cada arma
  const RASTRO = { tridente: 0x8ff0e8, lanca: 0xa8e8ff, espada_bastarda: 0xa8d4ff, punhal_prata: 0xd8b8ff, adaga_visco: 0xb8f090, martelo: 0xffd870, machado: 0xffb090, sabre: 0xffe0a0 };
  FX.corDe = (it) => RASTRO[it.icone] || 0xffffff;
  FX.estocada = function (cena, it, x, y, base) {
    if (!ligado()) return; texturas(cena);
    const g = cena.add.graphics({ x, y }).setDepth(900003).setAngle(base), cor = FX.corDe(it);
    g.fillStyle(cor, 0.5).fillRect(-12, -3, 16, 1).fillRect(-12, 3, 16, 1); g.fillStyle(cor, 0.9).fillRect(-8, 0, 20, 1); g.fillStyle(0xffffff, 1).fillRect(4, 0, 9, 1);
    cena.tweens.add({ targets: g, alpha: 0, x: x + Math.cos(base * 0.01745) * 8, y: y + Math.sin(base * 0.01745) * 8, duration: 170, onComplete: () => g.destroy() });
  };
  FX.acerto = function (cena, a, critico) {
    if (!ligado()) return; texturas(cena);
    const x = a.x + sorte(-3, 3), y = a.cy + sorte(-3, 3), prof = 900003; // por cima da escuridão da noite
    toca(cena, 'fx_estrela', 3, critico ? 70 : 50, x, y, prof, { esc: critico ? 1.6 : 1, ang: critico ? 45 : 0 });
    faiscas(cena, critico ? 18 : 7, x, y, critico ? [0xffffff, 0xffe070, 0xffa040] : [0xffffff, 0xffe8b0], critico ? 150 : 90);
    if (critico) { toca(cena, 'fx_anel', 4, 55, a.x, a.cy, prof - 1, { cor: 0xffd860, esc: 1.2 }); toca(cena, 'fx_estrela', 3, 90, x, y, prof, { cor: 0xffd860, esc: 1.2 }); }
  };
  FX.tiro = function (cena, it, x, y, vx, vy) {
    if (!ligado()) return; texturas(cena);
    if (it.proj !== 'bala') { toca(cena, 'fx_poeira', 3, 60, x, y, cena.player.depth + 2, { cor: 0xffffff, alfa: 0.6 }); return; }
    toca(cena, 'fx_estrela', 3, 45, x + vx * 5, y + vy * 5, 900003, { cor: 0xffc850 }); faiscas(cena, 8, x + vx * 4, y + vy * 4, [0xffe070, 0xff9030], 110);
    for (let i = 0; i < 4; i++) { const f = cena.add.image(x + vx * i * 3, y + vy * i * 3, 'fx_poeira_0').setTint(0xc8c4d0).setAlpha(0.65).setDepth(cena.player.depth + 2); cena.tweens.add({ targets: f, x: f.x + vx * 14 + sorte(-5, 5), y: f.y - sorte(8, 18), alpha: 0, scale: 1.7, duration: 420 + i * 90, onComplete: () => f.destroy() }); }
  };
  FX.ferido = function (cena, a) {
    if (!ligado()) return; texturas(cena); const p = cena.player;
    dor('pancada'); toca(cena, 'fx_estrela', 3, 55, p.x + sorte(-3, 3), p.y - 11, 900003, { cor: 0xff8a7a }); faiscas(cena, 6, p.x, p.y - 11, [0xff6a6a, 0xffc0a0], 80);
  };
  FX.esquiva = function (cena) { if (!ligado()) return; texturas(cena); const p = cena.player; toca(cena, 'fx_poeira', 3, 80, p.x - 5, p.y, p.depth - 1); toca(cena, 'fx_poeira', 3, 80, p.x + 6, p.y, p.depth - 1); };
  FX.queda = function (cena, a) {
    if (!ligado()) return; texturas(cena); const n = a.chefe ? 3 : 1;
    for (let i = 0; i < n; i++) cena.time.delayedCall(i * 170, () => { toca(cena, 'fx_anel', 4, 70, a.x, a.y - 2, 900001, { cor: a.inimigo ? 0xc8a0ff : 0xffe0a0, esc: 1 + i * 0.6 }); faiscas(cena, 12, a.x, a.cy, a.inimigo ? [0xd8b0ff, 0xffffff] : [0xf0d070, 0xffffff], 110); });
  };

  // ---------- cena ----------
  AT.iniciar = function (cena) {
    texturas(cena);
    const W = cena.W, H = cena.H, fora = cena.def.escuro === 'externo';
    const at = (cena.atm = { chuva: 0, sol: 0, pingos: [], marcas: [], raios: [], nuvens: [], borb: [], som: 0, raio: sorte(6000, 14000), passo: 0 });
    at.g = cena.add.graphics().setDepth(900002); at.chao = cena.add.graphics().setDepth(2);
    if (!fora) return;
    at.veu = cena.add.rectangle(W / 2, H / 2, W + 1200, H + 900, 0x26365e).setDepth(899990).setAlpha(0);
    at.clarao = cena.add.rectangle(W / 2, H / 2, W + 1200, H + 900, 0xdce8ff).setDepth(900004).setAlpha(0);
    for (let i = 0; i < 4; i++) at.raios.push(cena.add.image(0, 0, 'fx_raio').setOrigin(0, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(899995).setAlpha(0));
    const n = Math.min(6, 2 + Math.round((W * H) / 260000));
    for (let i = 0; i < n; i++) at.nuvens.push(cena.add.image(Math.random() * W, ((i + 0.5) / n) * H, 'fx_nuvem').setDepth(899991).setAlpha(0).setScale(sorte(1, 1.6)));
    if (cena.def.clima === 'folhas') for (let i = 0; i < 7; i++) at.borb.push({ x: Math.random() * W, y: Math.random() * H, f: Math.random() * 9, cor: [0xffd860, 0xf8a0c0, 0x9cd8ff, 0xffffff][i % 4] });
    const t = AT.tempo(cena); at.chuva = t === 'chuva' || t === 'tempestade' ? 1 : 0; at.sol = -1;
  };

  AT.atualizar = function (cena, dt) {
    const at = cena.atm; if (!at) return;
    const g = at.g, ch = at.chao, v = cena.cameras.main.worldView, s = dt / 1000; g.clear(); ch.clear();
    const vida = VA.estado.pv / VA.estado.pvMax; dor().classList.toggle('fraco', ligado() && vida > 0 && vida <= 0.25);
    if (!ligado()) { if (at.veu) { at.veu.setAlpha(0); at.raios.concat(at.nuvens).forEach((r) => r.setAlpha(0)); } return; }
    // rastro dos tiros e das flechas
    for (const pj of cena.projeteis || []) { const l = Math.hypot(pj.vx, pj.vy), bala = pj.it.proj === 'bala'; for (let k = 1; k < 7; k++) { g.fillStyle(bala ? 0xffd060 : 0xffffff, 0.5 - k * 0.07); g.fillRect(Math.round(pj.spr.x - (pj.vx / l) * (4 + k * 3)), Math.round(pj.spr.y - (pj.vy / l) * (4 + k * 3)), 2, bala ? 2 : 1); } }
    // poeira ao correr (ou respingos, na chuva)
    const p = cena.player, veloz = p.body ? Math.hypot(p.body.velocity.x, p.body.velocity.y) : 0; at.passo += dt;
    if (veloz > 90 && at.passo > 170 && !p.altura) { at.passo = 0; toca(cena, 'fx_poeira', 3, 90, p.x + sorte(-3, 3), p.y, p.depth - 1, at.chuva > 0.4 ? { cor: 0xb8dcff, alfa: 0.8 } : { alfa: 0.75 }); }
    if (!at.veu) return;

    const tempo = AT.tempo(cena), molha = tempo === 'chuva' || tempo === 'tempestade', h = VA.estado.min / 60;
    at.chuva = Math.max(0, Math.min(1, at.chuva + (molha ? s : -s) * 0.4));
    const dia = tempo === 'dentro' ? 0 : h < 6 || h > 19 ? 0 : h < 8 ? (h - 6) / 2 : h > 17.5 ? (19 - h) / 1.5 : 1, sol = dia * (1 - at.chuva);
    at.sol = at.sol < 0 ? sol : at.sol + (sol - at.sol) * Math.min(1, s * 1.2);
    at.veu.setAlpha(at.chuva * (tempo === 'tempestade' ? 0.34 : 0.24) * (1 - VA.escuridao(VA.estado.min).alpha)); // de noite já é escuro: o véu quase some
    // raios de sol e sombra das nuvens, andando devagar
    const larg = v.width + 260, quente = h > 16.5 || h < 8;
    at.raios.forEach((r, i) => { const x = (((i * larg) / 4 + 30 - v.x * 0.35) % larg + larg) % larg; r.setPosition(v.x + x - 150, v.y - 6).setScale(1 + (i % 2) * 0.5, (v.height + 30) / 220).setAlpha(Math.max(0, at.sol) * (0.2 + 0.08 * Math.sin(cena.time.now / 1900 + i * 1.8))).setTint(quente ? 0xffb870 : 0xfff0c8); });
    at.nuvens.forEach((n, i) => { n.x += s * (7 + i * 1.5); if (n.x > cena.W + 200) n.x = -200; n.setAlpha(at.sol * 0.13); });
    if (at.sol > 0.5) for (const b of at.borb) { // borboletas
      b.f += s; b.x += Math.cos(b.f * 0.9 + b.cor) * 14 * s; b.y += Math.sin(b.f * 1.7) * 12 * s;
      if (!v.contains(b.x, b.y)) { if (Math.random() < 0.002) { b.x = sorte(v.x, v.right); b.y = sorte(v.y, v.bottom); } continue; }
      const x = Math.round(b.x), y = Math.round(b.y), aberta = Math.sin(b.f * 16) > 0; g.fillStyle(0x3a2438, 1).fillRect(x, y, 1, 3); g.fillStyle(b.cor, 1);
      if (aberta) g.fillRect(x - 2, y - 1, 2, 2).fillRect(x + 1, y - 1, 2, 2).fillRect(x - 1, y + 1, 1, 1).fillRect(x + 1, y + 1, 1, 1); else g.fillRect(x - 1, y - 1, 1, 3).fillRect(x + 1, y - 1, 1, 3);
    }
    if (at.chuva <= 0) { at.pingos.length = at.marcas.length = 0; return; }

    // chuva: cada pingo cai até um ponto do chão e deixa um respingo ali
    const forte = tempo === 'tempestade' || at.forte; at.forte = tempo === 'tempestade';
    const alvo = Math.round(Math.min(230, (v.width * v.height) / 620) * at.chuva * (forte ? 1.35 : 1));
    while (at.pingos.length < alvo) at.pingos.push({ q: sorte(0, 240), x: 0, y: null });
    if (at.pingos.length > alvo) at.pingos.length = alvo;
    const vel = forte ? 430 : 350, inc = forte ? 0.34 : 0.2;
    g.fillStyle(0xc4e0ff, 0.62);
    for (const d of at.pingos) {
      if (d.y === null || d.y < v.y - 40 || d.y > v.bottom + 40 || d.x < v.x - 60 || d.x > v.right + 60) { d.x = sorte(v.x - 20, v.right + 20); d.y = sorte(v.y, v.bottom + 20); }
      d.q -= vel * s;
      if (d.q <= 0) { if (at.marcas.length < 130) at.marcas.push({ x: Math.round(d.x), y: Math.round(d.y), t: 0 }); d.y = null; d.q = sorte(120, 260); continue; }
      const x = Math.round(d.x + d.q * inc), y = Math.round(d.y - d.q); g.fillRect(x, y, 1, 4).fillRect(x + 1, y - 4, 1, 4);
    }
    for (const m of at.marcas) { m.t += dt; const k = m.t / 260; ch.fillStyle(0xd4ecff, 0.75 * (1 - k)); if (k < 0.35) ch.fillRect(m.x - 1, m.y - 2, 1, 1).fillRect(m.x + 1, m.y - 2, 1, 1).fillRect(m.x, m.y - 1, 1, 1); else { const r = k < 0.7 ? 2 : 3; ch.fillRect(m.x - r + 1, m.y - 1, r * 2 - 1, 1).fillRect(m.x - r + 1, m.y + 1, r * 2 - 1, 1).fillRect(m.x - r, m.y, 1, 1).fillRect(m.x + r, m.y, 1, 1); } }
    at.marcas = at.marcas.filter((m) => m.t < 260);
    at.som -= dt; if (at.som <= 0) { at.som = 1150; VA.sfx('chuva', { vol: 0.75 * at.chuva }); }
    if (forte) { at.raio -= dt; if (at.raio <= 0) { at.raio = sorte(11000, 24000); at.clarao.setAlpha(0.3); cena.tweens.add({ targets: at.clarao, alpha: 0, duration: 520, ease: 'Quad.easeOut' }); cena.time.delayedCall(sorte(300, 900), () => VA.sfx('trovao', { vol: 0.35 })); } }
  };
})();
