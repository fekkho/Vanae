// VANAE — a PEDRA DA VOLTA: o item roxo que leva o herói pelo mapa (tecla M), e a animação de sumir e chegar.
// Regras: a pedra precisa estar na MOCHILA. Guardada em qualquer baú, a viagem pelo mapa não funciona.
// As poses do herói (segurar, erguer, concentrar) são desenhadas em js/bonecos.js (quadros pedra0, pedra1 e pedra2).
(function () {
  const VA = window.VA;
  const ID = 'pedra_volta';
  const P = (VA.pedraVolta = {});

  // ---------- onde a pedra está ----------
  const naMochila = () => VA.inv.tem(ID);
  const baus = () => VA.estado.baus || {};
  const noBau = () => Object.keys(baus()).find((d) => (baus()[d] || []).some((s) => s && s.id === ID)) || null;

  // entrega a pedra uma vez, no fim do Capítulo 1 (saves antigos recebem ao entrar em qualquer lugar)
  P.garantir = function (quieto) {
    const f = VA.estado && VA.estado.flags;
    if (!f || !f.cap1 || naMochila() || noBau()) return;
    if (!VA.inv.dar(ID)) return; // mochila cheia: tenta de novo depois (o mapa avisa)
    if (!quieto) VA.ui.aviso('Recebeu: Pedra da Volta. Abra o mapa para usar.');
    VA.salvar();
  };
  // por que a pedra não funciona agora (null = funciona)
  P.motivo = function () {
    if (naMochila()) return null;
    const d = noBau();
    if (!d) return 'Sua mochila está cheia. Libere um espaço para receber a Pedra da Volta.';
    const dono = d === VA.estado.classe ? 'no seu baú' : 'no baú de ' + (d === 'youssef' ? 'Youssef' : VA.CLASSES[d] ? VA.CLASSES[d].curto : 'alguém');
    return `A Pedra da Volta está ${dono}. Pegue a pedra para poder viajar.`;
  };

  // ---------- desenhos ----------
  const ROXO = ['#3c1470', '#6a2cb0', '#9a50e8', '#c890ff', '#f4e0ff'];
  function texturas(cena) {
    const T = cena.textures;
    if (T.exists('pv_circulo')) return;
    const nova = (k, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, (cor, x, y, a, b) => { g.fillStyle = cor; g.fillRect(Math.round(x), Math.round(y), a || 1, b || 1); }); T.addCanvas(k, c); };
    // círculo no chão, visto de cima e inclinado, com runas entre os dois anéis; 4 quadros de brilho
    for (let q = 0; q < 4; q++) nova('pv_circulo' + (q || ''), 72, 38, (g, R) => {
      const anel = (rx, ry, cor, falha) => { for (let i = 0; i < 260; i++) { if (falha && (i + q * 4) % 16 < 4) continue; const a = (i / 260) * Math.PI * 2; R(cor, 35.5 + Math.cos(a) * rx, 18.5 + Math.sin(a) * ry); } };
      anel(34, 17, ROXO[1]); anel(33, 16, ROXO[3]); anel(23, 11, ROXO[2]); anel(15, 7, ROXO[3], true);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + 0.3, x = Math.round(35.5 + Math.cos(a) * 28) - 1, y = Math.round(18.5 + Math.sin(a) * 13.5) - 1, c = (i + q) % 4 ? ROXO[3] : ROXO[4];
        [[[0, 0], [1, 1], [2, 0], [1, 2]], [[0, 0], [0, 1], [0, 2], [2, 1]], [[1, 0], [0, 1], [2, 1], [1, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]][i % 4].forEach(([m, n]) => R(c, x + m, y + n));
      }
    });
    // lasca de pedra que gira em volta do herói
    nova('pv_lasca', 7, 9, (g, R) => {
      [[3, 0, 1], [2, 1, 3], [1, 2, 5], [0, 3, 7], [0, 4, 7], [1, 5, 5], [1, 6, 5], [2, 7, 3], [3, 8, 1]].forEach(([x, y, w]) => R('#1a1220', x, y, w));
      [[3, 1, 1], [2, 2, 3], [1, 3, 5], [1, 4, 5], [2, 5, 3], [2, 6, 3], [3, 7, 1]].forEach(([x, y, w]) => { R(ROXO[1], x, y, w); R(ROXO[3], x, y, Math.ceil(w / 2)); });
      R(ROXO[4], 2, 3); R(ROXO[4], 3, 2);
    });
    nova('pv_faisca', 3, 3, (g, R) => { R(ROXO[3], 1, 0, 1, 3); R(ROXO[3], 0, 1, 3, 1); R('#ffffff', 1, 1); });
    // coluna de luz: faixas retas, mais claras no meio
    nova('pv_coluna', 26, 96, (g, R) => {
      [[0, 26, 0.16], [3, 20, 0.22], [7, 12, 0.34], [10, 6, 0.6]].forEach(([x, w, a]) => { for (let y = 0; y < 96; y += 4) { g.globalAlpha = a * Math.min(1, (y + 6) / 40); R(w > 12 ? ROXO[2] : w > 6 ? ROXO[3] : ROXO[4], x, y, w, 4); } });
      g.globalAlpha = 1;
    });
  }

  // ---------- quem viaja: o herói e quem está andando com ele ----------
  function viajantes(cena) {
    const p = cena.player, lista = [{ alvo: p, x: p.x, y: p.y, tex: p.texture.key, frame: 'pedra0', ox: p.originX, oy: VA.dims(p.charKey).pes / VA.dims(p.charKey).fh, heroi: true }];
    (cena.npcs || []).filter((n) => n.active && n.visible && n.grupo && n.modo === 'seguir').forEach((n) => lista.push({ alvo: n, x: n.x, y: n.y, tex: n.texture.key, frame: VA.DIRS[n.dir] * VA.QUADROS, ox: n.originX, oy: n.originY }));
    const t = cena.troy;
    if (t && t.img && t.img.visible && Math.hypot(t.x - p.x, t.y - p.y) < 90 && (t.sumido = true)) lista.push({ alvo: t.img, x: t.img.x, y: t.img.y, tex: t.img.texture.key, frame: t.img.frame.name, ox: t.img.originX, oy: t.img.originY, virar: t.img.flipX, sx: t.img.scaleX, sy: t.img.scaleY });
    lista.forEach((v) => {
      // a animação usa uma cópia: o corpo de verdade fica parado e escondido, sem mexer na física
      v.sx = v.sx || v.alvo.scaleX; v.sy = v.sy || v.alvo.scaleY;
      v.img = cena.add.image(v.x, v.y, v.tex, v.frame).setOrigin(v.ox, v.oy).setScale(v.sx, v.sy).setFlipX(!!v.virar).setDepth(v.y + 0.1);
      v.alvo.setVisible(false);
    });
    return lista;
  }

  // ---------- a magia em volta do herói ----------
  function magia(cena, x, y) {
    texturas(cena);
    const ALTO = 900002; // acima da camada da noite: a luz da pedra aparece no escuro
    const m = { forca: 0, giro: 0, raio: 20, sobe: 0, lascas: [] };
    const circ = cena.add.image(x, y - 1, 'pv_circulo').setDepth(y - 6).setScale(0.1).setAlpha(0);
    const luz = cena.add.image(x, y - 12, 'luz').setTint(0x9a50e8).setBlendMode('ADD').setDepth(ALTO).setAlpha(0).setScale(0.9);
    const coluna = cena.add.image(x, y + 3, 'pv_coluna').setOrigin(0.5, 1).setBlendMode('ADD').setDepth(ALTO).setAlpha(0);
    for (let i = 0; i < 6; i++) m.lascas.push(cena.add.image(x, y, 'pv_lasca').setAlpha(0));
    const po = cena.add.particles(x, y, 'pv_faisca', {
      lifespan: { min: 500, max: 950 }, frequency: 34, speedY: { min: -62, max: -24 }, speedX: { min: -8, max: 8 }, scale: { start: 1, end: 0 }, alpha: { start: 1, end: 0.2 },
      emitZone: { type: 'random', source: new Phaser.Geom.Ellipse(0, 0, 58, 28) },
    }).setDepth(ALTO);
    const girar = (t, dt) => {
      m.giro += (dt / 1000) * (2 + m.forca * 7);
      circ.setTexture('pv_circulo' + (Math.floor(t / 110) % 4 || ''));
      m.lascas.forEach((l, i) => {
        const a = m.giro + (i / 6) * Math.PI * 2, s = Math.sin(a);
        l.setPosition(Math.round(x + Math.cos(a) * m.raio), Math.round(y - 12 - m.sobe + s * m.raio * 0.42 + Math.sin(t / 160 + i) * 2)).setDepth(y + (s > 0 ? 6 : -4)).setAlpha(m.forca > 0.05 ? 1 : 0);
      });
    };
    cena.events.on('update', girar);
    m.circ = circ; m.luz = luz; m.coluna = coluna; m.po = po;
    m.anel = () => { // onda que se abre no chão
      const o = cena.add.image(x, y - 1, 'pv_circulo').setDepth(y - 5).setScale(0.4);
      cena.tweens.add({ targets: o, scale: 1.9, alpha: 0, duration: 420, ease: 'Cubic.easeOut', onComplete: () => o.destroy() });
      po.explode(26);
    };
    m.fim = () => { cena.events.off('update', girar); [circ, luz, coluna, po, ...m.lascas].forEach((o) => o.destroy()); };
    cena.events.once('shutdown', () => cena.events.off('update', girar));
    return m;
  }

  const viva = (cena) => VA.cena === cena && cena.sys && cena.sys.isActive();
  const anima = (cena, o) => { if (viva(cena)) cena.tweens.add(o); };
  function prender(cena) { cena.travado = true; cena.emCena = true; VA.ui.ocupado = true; VA.ui.dicaInteracao(null); }
  function soltar(cena) { cena.travado = false; cena.emCena = false; VA.ui.ocupado = false; VA.ui.fechouEm = performance.now(); }

  // ---------- indo: segura a pedra, ergue, some na luz ----------
  P.ir = async function (cena, mapa, spawn) {
    if (cena.travado || cena.saindo) return;
    prender(cena);
    const p = cena.player;
    p.dir = 'down'; p.agachado = false; p.pulando = false; cena.parar(p);
    const gente = viajantes(cena), eu = gente[0], m = magia(cena, p.x, p.y);
    try {
      VA.sfx('pedra_liga');
      anima(cena, { targets: m.circ, scale: 1, alpha: 1, duration: 420, ease: 'Back.easeOut' });
      anima(cena, { targets: m.luz, alpha: 0.35, duration: 500 });
      await VA.esperar(380);
      eu.img.setFrame('pedra1'); VA.sfx('pedra_sobe');
      anima(cena, { targets: m, forca: 1, duration: 900 });
      await VA.esperar(520);
      eu.img.setFrame('pedra2');
      anima(cena, { targets: gente.map((v) => v.img), y: '-=6', duration: 620, ease: 'Sine.easeInOut' });
      anima(cena, { targets: m, raio: 10, sobe: 8, duration: 620, ease: 'Cubic.easeIn' });
      anima(cena, { targets: m.coluna, alpha: 0.85, duration: 620 });
      anima(cena, { targets: m.luz, alpha: 0.55, duration: 620 });
      await VA.esperar(620);
      VA.sfx('pedra_vai'); m.anel();
      gente.forEach((v) => { v.img.setTintFill(0xe8c8ff); anima(cena, { targets: v.img, scaleX: 0.05, scaleY: v.sy * 2, y: v.y - 20, alpha: 0.2, duration: 230, ease: 'Cubic.easeIn' }); });
      m.lascas.forEach((l) => l.setVisible(false));
      anima(cena, { targets: m.circ, scale: 0.1, alpha: 0, duration: 300 });
      anima(cena, { targets: m.coluna, scaleX: 0.1, alpha: 0, duration: 330 });
      anima(cena, { targets: m.luz, alpha: 0, duration: 420 });
      await VA.esperar(260);
      gente.forEach((v) => v.img.setVisible(false));
      await VA.esperar(160);
    } catch (e) { console.warn('[VANAE] magia da pedra', e); }
    VA.ui.ocupado = false;
    if (viva(cena)) cena.irPara(mapa, spawn, true); // a cena trava de novo aqui e o mundo troca
  };

  // as entradas dos mapas ficam na beirada: quem chega pela pedra aparece um pouco mais para dentro, se o caminho estiver livre
  function paraDentro(cena) {
    const p = cena.player, B = 64, W = cena.W, H = cena.H;
    const livre = (x, y) => {
      for (const [a, b] of [[-6, -6], [6, -6], [-6, 0], [6, 0]]) { const q = cena.layer.getTileAtWorldXY(x + a, y + b); if (!q || q.collides) return false; }
      return !cena.solidos.some((s) => s.body && x + 7 > s.body.x && x - 7 < s.body.right && y + 2 > s.body.y && y - 8 < s.body.bottom)
        && !cena.npcs.some((n) => n.visible && n.modo !== 'seguir' && Math.hypot(n.x - x, n.y - y) < 18)
        && !(cena.def.gatilhos || []).some((g) => x > g.x - 6 && x < g.x + g.w + 6 && y > g.y - 6 && y < g.y + g.h + 6);
    };
    const dx = p.x < B ? 1 : p.x > W - B ? -1 : 0, dy = p.y < B ? 1 : p.y > H - B ? -1 : 0;
    let x = p.x, y = p.y, bom = null;
    for (let i = 0; i < 10 && (dx || dy); i++) { x += dx * 6; y += dy * 6; if (livre(x, y)) bom = [x, y]; else if (bom) break; if (x >= B && x <= W - B && y >= B && y <= H - B) break; }
    if (!bom) return;
    const mx = bom[0] - p.x, my = bom[1] - p.y;
    p.body.reset(bom[0], bom[1]); p.setDepth(p.y);
    (cena.npcs || []).filter((n) => n.grupo && n.modo === 'seguir').forEach((n) => { n.body.reset(n.x + mx, n.y + my); n.setDepth(n.y); });
    const t = cena.troy; if (t && Math.hypot(t.x - p.x + mx, t.y - p.y + my) < 90) { t.x += mx; t.y += my; t.img.setPosition(t.x, t.y).setDepth(t.y); }
    cena.cameras.main.centerOn(p.x, p.y - 12);
  }

  // ---------- chegando: a luz desce, o herói aparece e baixa a pedra ----------
  P.chegar = async function (cena) {
    prender(cena);
    const p = cena.player;
    let gente = [], m = null;
    try {
      paraDentro(cena); p.dir = 'down'; cena.parar(p);
      gente = viajantes(cena); gente.forEach((v) => v.img.setVisible(false));
      const eu = gente[0];
      m = magia(cena, p.x, p.y); m.raio = 10; m.po.stop();
      const abriu = VA.carregando.aberta();
      for (let i = 0; i < 100 && VA.carregando.aberta(); i++) await VA.esperar(80);
      await VA.esperar(abriu ? 640 : 260); // a tela de carregar ainda leva um instante para sumir
      VA.sfx('pedra_chega');
      m.po.start();
      anima(cena, { targets: m.circ, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
      m.coluna.setScale(0.2, 1);
      anima(cena, { targets: m.coluna, scaleX: 1, alpha: 0.85, duration: 200 });
      anima(cena, { targets: m.luz, alpha: 0.5, duration: 200 });
      await VA.esperar(220);
      m.forca = 1; m.anel();
      gente.forEach((v) => {
        if (v.heroi) v.img.setFrame('pedra2');
        v.img.setVisible(true).setTintFill(0xe8c8ff).setScale(0.05, v.sy * 2).setPosition(v.x, v.y - 20);
        anima(cena, { targets: v.img, scaleX: v.sx, scaleY: v.sy, y: v.y - 5, duration: 240, ease: 'Cubic.easeOut' });
      });
      await VA.esperar(260);
      gente.forEach((v) => { v.img.clearTint(); anima(cena, { targets: v.img, y: v.y, duration: 380, ease: 'Bounce.easeOut' }); });
      anima(cena, { targets: m, raio: 30, forca: 0.1, duration: 620, ease: 'Cubic.easeOut' });
      anima(cena, { targets: m.coluna, scaleX: 0.1, alpha: 0, duration: 360 });
      await VA.esperar(320);
      eu.img.setFrame('pedra1');
      anima(cena, { targets: m.luz, alpha: 0, duration: 420 });
      await VA.esperar(260);
      eu.img.setFrame('pedra0'); m.po.stop();
      anima(cena, { targets: [m.circ, ...m.lascas], alpha: 0, scale: 0.2, duration: 300 });
      m.forca = 0;
      await VA.esperar(330);
    } catch (e) { console.warn('[VANAE] magia da pedra', e); }
    if (!viva(cena)) return false;
    gente.forEach((v) => { v.img.destroy(); if (v.alvo.scene) v.alvo.setVisible(true); });
    if (cena.troy) cena.troy.sumido = false;
    if (m) m.fim();
    soltar(cena);
    return true;
  };
})();
