// VANAE — experiência (XP) e níveis
// Inimigos derrotados soltam bolinhas azuis. Elas são atraídas pelo herói quando ele chega perto
// e somem se ninguém pegar depois de um tempo. Nível máximo 500; cada nível pede mais XP que o anterior.
(function () {
  const X = (VA.xp = {});
  X.MAX = 500;
  const VIDA = 15000;      // ms até a bolinha sumir
  const PISCA = 3500;      // pisca nos últimos ms antes de sumir
  const ATRAI = 90;        // distância em que começa a ser puxada
  const PEGA = 10;         // distância em que é coletada

  // XP para passar do nível n para o n+1 (cresce a cada nível)
  X.necessario = function (n) {
    if (n >= X.MAX) return Infinity;
    return Math.round(20 + 8 * Math.pow(n, 1.35));
  };

  // Trava por capítulo: o nível para no 3 no Capítulo 1 e ganha mais 3 a cada capítulo novo.
  // Capítulo novo: some mais uma linha aqui, em X.nomeLimite e em X.minimo.
  X.limite = function () {
    const f = (VA.estado && VA.estado.flags) || {};
    return f.a6 ? 30 : f.a5 ? 27 : f.a4 ? 24 : f.a3 ? 21 : f.a2 || f.a1fim ? 18 : f.a1 ? 15 : f.capitulo4 ? 12 : f.capitulo3 ? 9 : f.capitulo2 ? 6 : 3;
  };
  // ninguém chega fraco demais: cada capítulo começa pelo menos neste nível
  X.minimo = (est) => { const f = est.flags || {}; return f.a6 ? 22 : f.a5 ? 20 : f.a4 ? 18 : f.a3 ? 16 : f.a2 || f.a1fim ? 14 : f.a1 ? 11 : f.capitulo4 ? 8 : f.capitulo3 ? 5 : f.capitulo2 ? 2 : 1; };
  X.nomeLimite = () => { const f = (VA.estado && VA.estado.flags) || {}; if (f.a6) return 'Ato II: Capítulo 6'; if (f.a5) return 'Ato II: Capítulo 5'; if (f.a4) return 'Ato II: Capítulo 4'; if (f.a3) return 'Ato I: Capítulo 3'; if (f.a2 || f.a1fim) return 'Ato I: Capítulo 2'; if (f.a1) return 'Ato I: Capítulo 1'; return 'Prólogo: Capítulo ' + (f.capitulo4 ? 4 : f.capitulo3 ? 3 : f.capitulo2 ? 2 : 1); };
  X.travado = function () {
    const est = VA.estado;
    return !!est && est.nivel >= X.limite() && est.nivel < X.MAX;
  };

  X.garantir = function (est) {
    if (!est) return;
    if (!est.nivel || est.nivel < 1) est.nivel = 1;
    if (est.nivel > X.MAX) est.nivel = X.MAX;
    if (est.nivel < X.minimo(est)) { est.nivel = X.minimo(est); est.xp = 0; }
    if (typeof est.xp !== 'number' || est.xp < 0) est.xp = 0;
    X.vida(est);
  };
  // a vida cresce com o nível (saves antigos ganham a diferença ao carregar)
  X.vida = function (est) {
    const c = VA.CLASSES[est.classe]; if (!c) return 0;
    const max = VA.hab.vidaMax(est), mais = max - (est.pvMax || c.pv);
    if (mais > 0) { est.pvMax = max; est.pv = Math.min(max, (est.pv || 0) + mais); }
    return mais;
  };

  // medalhão do nível em pixel art (canvas 24x24 ampliado 2x): aro de madeira, anel de XP que enche
  // no sentido do relógio a partir do topo, e o miolo escuro no meio (o número fica por cima, no HTML)
  function pintarMedalha(cv, frac, dourado) {
    if (!cv || !cv.getContext) return;
    const g = cv.getContext('2d'), N = cv.width, c = (N - 1) / 2;
    const anel = dourado ? ['#fff0a8', '#f0bc44', '#c08a2c'] : ['#b8e8ff', '#4a9ce8', '#2f68b8'];
    g.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x - c, dy = y - c, d = Math.sqrt(dx * dx + dy * dy);
      let ang = Math.atan2(dx, -dy) / (Math.PI * 2); if (ang < 0) ang += 1;
      const luz = (-dx - dy) / (c * 1.4); // claro em cima à esquerda
      let cor;
      if (d > 11.8) continue;
      else if (d > 10.7) cor = '#2a1622';
      else if (d > 9.4) cor = luz > 0.3 ? '#eab274' : luz < -0.3 ? '#7c4634' : '#c98350';
      else if (d > 8.6) cor = '#2a1622';
      else if (d > 6.6) cor = ang <= frac && frac > 0 ? (d > 8 ? anel[0] : d > 7.2 ? anel[1] : anel[2]) : '#4a3040';
      else cor = luz > 0.35 ? '#6a3e3a' : '#54322f';
      g.fillStyle = cor; g.fillRect(x, y, 1, 1);
    }
  }
  // barra de XP no HUD
  X.hud = function () {
    const est = VA.estado;
    const el = document.getElementById('xp');
    if (!el || !est) return;
    X.garantir(est);
    const max = est.nivel >= X.MAX;
    const travado = !max && X.travado();
    const precisa = X.necessario(est.nivel);
    const frac = max || travado ? 1 : est.xp / precisa;
    pintarMedalha(el.querySelector('.xp-medalha'), frac, max || travado);
    el.querySelector('.xp-nivel').textContent = est.nivel;
    el.querySelector('.xp-num').textContent = max ? 'MÁX' : travado ? 'LIMITE' : est.xp + '/' + precisa;
    el.classList.toggle('maximo', max);
    el.classList.toggle('travado', travado);
    el.title = max ? 'Nível máximo!'
      : travado ? `Nível ${est.nivel} é o limite do ${X.nomeLimite()}. Continue a história para subir mais.`
      : `Experiência: ${est.xp} de ${precisa} para o nível ${est.nivel + 1}`;
  };

  X.ganhar = function (qtd, cena) {
    const est = VA.estado;
    if (!est || qtd <= 0) return;
    X.garantir(est);
    if (est.nivel >= X.MAX) { X.hud(); return; }
    const lim = X.limite();
    est.xp += qtd;
    let subiu = 0;
    while (est.nivel < lim && est.xp >= X.necessario(est.nivel)) {
      est.xp -= X.necessario(est.nivel);
      est.nivel++;
      subiu++;
    }
    if (est.nivel >= X.MAX) est.xp = 0;
    else if (est.nivel >= lim) {
      // travado: guarda só até encher a barra; avisa uma vez por cena
      est.xp = Math.min(est.xp, X.necessario(est.nivel));
      if (cena && cena.player && !cena.avisouLimite) {
        cena.avisouLimite = true;
        cena.time.delayedCall(subiu ? 900 : 0, () => {
          if (cena.player && cena.player.active) VA.combate.flutuar(cena, cena.player.x, cena.player.y - 34, 'Limite do capítulo', '#e8c860', true);
        });
      }
    }
    const el = document.getElementById('xp');
    if (el) { el.classList.remove('ganhou'); void el.offsetWidth; el.classList.add('ganhou'); }
    if (subiu) subirNivel(cena, est.nivel);
    X.hud();
  };

  function subirNivel(cena, nivel) {
    VA.sfx('nivel');
    const mais = X.vida(VA.estado); if (mais > 0 && VA.combate && VA.combate.flutuarNoJogador) { VA.ui.atualizarHud(VA.estado, VA.cena && VA.cena.def.nome); setTimeout(() => VA.combate.flutuarNoJogador('+' + mais + ' de vida', '#7dff8a'), 500); }
    setTimeout(() => VA.hab.subiu(), 1200);
    const el = document.getElementById('xp');
    if (el) { el.classList.remove('subiu'); void el.offsetWidth; el.classList.add('subiu'); }
    if (!cena || !cena.player || !cena.add) return;
    const p = cena.player;
    VA.combate.flutuar(cena, p.x, p.y - 34, nivel >= X.MAX ? 'NÍVEL MÁXIMO!' : 'Nível ' + nivel + '!', '#7ec8ff', true);
    texturas(cena);
    const anel = cena.add.image(p.x, p.y - 10, 'xp_brilho').setBlendMode(Phaser.BlendModes.ADD).setDepth(900002).setScale(0.6).setAlpha(0.9);
    cena.tweens.add({ targets: anel, scale: 4, alpha: 0, duration: 650, ease: 'Cubic.easeOut', onComplete: () => anel.destroy() });
    const fx = cena.add.particles(0, 0, 'xp_orbe', {
      speed: { min: 20, max: 60 }, angle: { min: 240, max: 300 }, gravityY: -40,
      lifespan: { min: 600, max: 1100 }, scale: { start: 0.7, end: 0 }, alpha: { start: 1, end: 0 },
      blendMode: 'ADD', emitting: false,
    }).setDepth(900002);
    fx.explode(22, p.x, p.y - 6);
    cena.time.delayedCall(1300, () => fx.destroy());
  }

  // ---------- bolinhas ----------
  function texturas(cena) {
    if (cena.textures.exists('xp_orbe')) return;
    const g = cena.make.graphics({ add: false });
    g.fillStyle(0x1e4fd0, 1).fillCircle(4.5, 4.5, 4.5);
    g.fillStyle(0x3f8cff, 1).fillCircle(4.5, 4.5, 3.4);
    g.fillStyle(0x8fd0ff, 1).fillCircle(4, 4, 2);
    g.fillStyle(0xffffff, 1).fillRect(3, 3, 1, 1);
    g.generateTexture('xp_orbe', 9, 9);
    g.clear();
    for (let r = 12; r > 0; r--) g.fillStyle(0x4aa0ff, 0.05 + (12 - r) * 0.012).fillCircle(12, 12, r);
    g.generateTexture('xp_brilho', 24, 24);
    g.destroy();
  }

  X.iniciar = function (cena) {
    cena.orbesXp = [];
    texturas(cena);
    X.garantir(VA.estado);
    X.hud(); VA.hab.selo();
  };

  // solta `total` de XP em algumas bolinhas que espirram do ponto (x, y)
  X.soltar = function (cena, x, y, total) {
    if (!cena.orbesXp) X.iniciar(cena);
    total = Math.max(1, Math.round(total));
    const n = Math.min(total, 3 + Math.floor(Math.random() * 3));
    const base = Math.floor(total / n);
    let resto = total - base * n;
    for (let i = 0; i < n; i++) {
      const valor = base + (resto-- > 0 ? 1 : 0);
      const ang = Math.random() * Math.PI * 2, vel = 40 + Math.random() * 50;
      const brilho = cena.add.image(x, y, 'xp_brilho').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55).setScale(0.7);
      const img = cena.add.image(x, y, 'xp_orbe').setScale(0.8 + Math.min(valor, 6) * 0.06);
      cena.orbesXp.push({
        img, brilho, x, y, valor, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel * 0.7,
        nasce: cena.time.now, livreEm: cena.time.now + 220, fase: Math.random() * 6, puxada: false,
      });
    }
  };

  X.atualizar = function (cena, dt) {
    const lista = cena.orbesXp;
    if (!lista || !lista.length) return;
    const p = cena.player, agora = cena.time.now, s = dt / 1000;
    const px = p.x, py = p.y - 9;
    for (let i = lista.length - 1; i >= 0; i--) {
      const o = lista[i];
      const idade = agora - o.nasce;
      if (idade > VIDA) { sumir(cena, o); lista.splice(i, 1); continue; }
      o.fase += s * 5;
      const dx = px - o.x, dy = py - o.y, d = Math.hypot(dx, dy) || 0.01;
      if (agora > o.livreEm && (o.puxada || d < ATRAI)) {
        // presa ao herói: acelera até ele
        o.puxada = true;
        // puxão forte: chega no herói em uma fração de segundo
        const forca = 1400 + 9000 / Math.max(d, 6);
        o.vx += (dx / d) * forca * s; o.vy += (dy / d) * forca * s;
        const amort = Math.pow(0.02, s); // tira o "orbitar" sem deixar lento
        o.vx *= amort; o.vy *= amort;
        const v = Math.hypot(o.vx, o.vy), vmax = 420;
        if (v > vmax) { o.vx *= vmax / v; o.vy *= vmax / v; }
      } else {
        o.vx *= Math.pow(0.04, s); o.vy *= Math.pow(0.04, s);
      }
      o.x += o.vx * s; o.y += o.vy * s;
      if (agora > o.livreEm && d < PEGA) { coletar(cena, o); lista.splice(i, 1); continue; }
      const flut = o.puxada ? 0 : Math.sin(o.fase) * 1.5;
      o.img.setPosition(o.x, o.y - 4 + flut).setDepth(o.y + 2);
      o.brilho.setPosition(o.x, o.y - 4 + flut).setDepth(o.y + 1).setScale(0.6 + Math.sin(o.fase * 1.3) * 0.12);
      // pisca antes de sumir
      const falta = VIDA - idade;
      const vis = falta < PISCA ? (Math.floor(falta / (falta < 1200 ? 70 : 140)) % 2 ? 0.25 : 1) : 1;
      o.img.setAlpha(vis); o.brilho.setAlpha(0.55 * vis);
    }
  };

  function coletar(cena, o) {
    VA.sfx('xp');
    o.img.destroy(); o.brilho.destroy();
    X.ganhar(o.valor, cena);
    const t = cena.add.text(cena.player.x, cena.player.y - 26, '+' + o.valor + ' XP', {
      fontFamily: 'monospace', fontSize: '7px', color: '#8fd0ff', stroke: '#0a1430', strokeThickness: 2, resolution: 4,
    }).setOrigin(0.5).setDepth(950001);
    cena.tweens.add({ targets: t, y: t.y - 10, alpha: 0, duration: 700, onComplete: () => t.destroy() });
  }

  function sumir(cena, o) {
    cena.tweens.add({ targets: [o.img, o.brilho], alpha: 0, scale: 0.2, duration: 250, onComplete: () => { o.img.destroy(); o.brilho.destroy(); } });
  }
})();
