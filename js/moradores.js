// VANAE — a vida dos moradores: rondas, carga, vassoura, forja, pesca, música, bola de neve, conversa.
// No mapa, o NPC ganha:  rota: [[x, y, pausa], ...]  ·  vel  ·  leva: 'caixa'|'saco'  ·  tarefa: 'varrer'|...  ·  mini: true (criança)
(function () {
  const VA = window.VA, M = (VA.moradores = {});
  const mao = (n) => ({ left: [-8, -8], right: [8, -8], up: [6, -10], down: [-6, -7] }[n.dir] || [6, -8]);
  const FERR = { varrer: 'vassoura', martelar: 'martelo', pescar: 'vara', tocar: 'alaude', beber: 'caneca', treinar: 'espada', limpar: 'pano', ler: 'livro', servir: 'bandeja' };
  const perto = (c, n, d) => Math.hypot(c.player.x - n.x, c.player.y - n.y) < d;

  M.preparar = function (cena, n) {
    const d = n.dados;
    if (d.mini && !VA.bonecos.tem(d.char)) n.setScale(n.scaleX * 0.74); // as crianças novas já são desenhadas pequenas
    n.idade = Math.random() * 3000; n.passoRota = 0; n.espera = (cena.time.now || 0) + Math.random() * 900;
    const q = d.leva || FERR[d.tarefa];
    if (q) n.ferr = cena.add.image(n.x, n.y, 'fer_' + q).setOrigin(0.5, d.leva ? 1 : 0.8);
    n.once('destroy', () => { if (n.ferr) n.ferr.destroy(); });
  };
  const solta = (cena, x, y, o) => { const e = cena.add.particles(0, 0, 'particula', Object.assign({ lifespan: 500, emitting: false }, o)).setDepth(y + 2); e.explode(o.n || 5, x, y); cena.time.delayedCall(900, () => e.destroy()); };
  function letra(cena, x, y, t, cor) { const im = cena.add.text(x, y, t, { fontFamily: 'monospace', fontSize: '9px', color: cor || '#ffffff', stroke: '#241a3c', strokeThickness: 2 }).setOrigin(0.5).setDepth(900004).setResolution(3); cena.tweens.add({ targets: im, y: y - 14, alpha: 0, duration: 1500, onComplete: () => im.destroy() }); }

  // anda de ponto em ponto; para se o herói estiver na frente
  function ronda(cena, n, t, livre) {
    const d = n.dados, r = d.rota; if (!livre || t < n.espera) { n.setVelocity(0, 0); if (n.andava) { n.andava = false; cena.parar(n); } return false; }
    const [x, y, pausa] = r[n.passoRota % r.length], dx = x - n.x, dy = y - n.y, dist = Math.hypot(dx, dy);
    if (dist < 2.5) { n.passoRota++; n.espera = t + (pausa || 0) * (0.8 + Math.random() * 0.5); return false; }
    const v = d.vel || 28, px = cena.player.x - n.x, py = cena.player.y - n.y;
    if (Math.hypot(px, py) < 17 && px * dx + py * dy > 0) { n.setVelocity(0, 0); if (n.andava) { n.andava = false; cena.parar(n); } return false; }
    n.dir = Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; n.andava = true;
    n.setVelocity((dx / dist) * v, (dy / dist) * v); cena.animarAndar(n); return true;
  }

  const TAREFA = {
    varrer(c, n, f) { const k = Math.sin(n.idade / 260), [x, y] = mao(n); f.setPosition(n.x + x + k * 4, n.y + 1).setAngle(k * 18); if (n.bate(520)) solta(c, n.x + x + k * 8, n.y, { speed: { min: 10, max: 34 }, angle: { min: 200, max: 340 }, scale: { start: 0.7, end: 0.2 }, tint: 0xffffff, n: 4 }); },
    martelar(c, n, f) { const k = (n.idade % 900) / 900, a = k < 0.6 ? -70 * (k / 0.6) : -70 + 100 * Math.min(1, (k - 0.6) / 0.12), s = n.dir === 'left' ? 1 : -1; f.setPosition(n.x - s * 9, n.y - 9 - (k < 0.6 ? k * 8 : 0)).setAngle(-a * s); if (k > 0.72 && n.bate(700)) { solta(c, n.x - s * 18, n.y - 10, { speed: { min: 30, max: 80 }, angle: { min: 200, max: 340 }, scale: { start: 0.7, end: 0 }, tint: [0xffd060, 0xff8a3c], n: 6, gravityY: 160 }); if (perto(c, n, 130)) VA.sfx('gazua', { vol: 0.22 }); } },
    pescar(c, n, f) { const k = Math.sin(n.idade / 900) * 4; f.setOrigin(0, 1).setPosition(n.x + 4, n.y - 5).setAngle(k); if (!n.linhaP) { n.linhaP = c.add.graphics(); n.once('destroy', () => n.linhaP.destroy()); } const g = n.linhaP, bx = n.x + 42, by = n.y + 8 + Math.sin(n.idade / 420) * 1.6; g.clear().setDepth(n.y + 3).lineStyle(1, 0xe8ecf6, 0.7).lineBetween(n.x + 33, n.y - 28 + k, bx, by); g.fillStyle(0xd84a3c, 1).fillRect(bx - 1.5, by - 1, 3, 3); if (n.bate(6000)) solta(c, bx, by, { speed: { min: 12, max: 40 }, angle: { min: 220, max: 320 }, scale: { start: 0.7, end: 0 }, tint: 0xb8e4f4, n: 7, gravityY: 120 }); },
    tocar(c, n, f) { f.setPosition(n.x - 1, n.y - 7).setAngle(-24 + Math.sin(n.idade / 160) * 3).setDepth(n.y + 1); if (n.bate(850)) letra(c, n.x + (Math.random() * 18 - 9), n.y - 30, ['♪', '♫'][(Math.random() * 2) | 0], ['#ffe08a', '#8ff4f0', '#ffb0c8'][(Math.random() * 3) | 0]); if (n.bate2(420) && perto(c, n, 150)) VA.sfx('alaude', { vol: 0.16 }); },
    aquecer(c, n) { n.y0 = n.y0 || n.y; n.setOrigin(n.originX, n.originY); if (n.bate(2600)) letra(c, n.x, n.y - 30, 'brr', '#b8e4f4'); },
    conversar(c, n) { if (n.bate(2600 + (n.x % 7) * 180)) letra(c, n.x, n.y - 30, ['...', 'ha!', '?', '!'][(Math.random() * 4) | 0]); },
    // a caneca fica na altura da mão e sobe devagar até a boca
    beber(c, n, f) {
      const t = n.idade % 4600, k = t < 350 ? t / 350 : t < 1100 ? 1 : t < 1450 ? 1 - (t - 1100) / 350 : 0, s = n.dir === 'left' ? -1 : 1, lado = n.dir === 'left' || n.dir === 'right';
      const x0 = lado ? 5 : 7, x1 = lado ? 6 : 2; f.setFlipX(s < 0).setPosition(Math.round(n.x + s * (x0 + (x1 - x0) * k)), Math.round(n.y - 7 - k * 3)).setAngle(-s * 24 * k);
    },
    treinar(c, n, f) { const k = (n.idade % 800) / 800, s = n.dir === 'left' ? -1 : 1; f.setOrigin(0.5, 0.9).setPosition(n.x + s * 7, n.y - 9).setAngle(s * (k < 0.5 ? -40 : -40 + 130 * Math.min(1, (k - 0.5) / 0.18))); if (k > 0.66 && n.bate(600)) { solta(c, n.x + s * 20, n.y - 10, { speed: { min: 20, max: 60 }, scale: { start: 0.7, end: 0 }, tint: [0xe0b050, 0xb07c2c], n: 4 }); if (perto(c, n, 120)) VA.sfx('balanco', { vol: 0.12 }); } },
    // esfrega o que estiver em dados.limpa: [dx, dy, vai e vem de lado, de cima a baixo, profundidade]
    limpar(c, n, f) {
      const [dx, dy, lx, ly, prof] = n.dados.limpa || [0, -6, 5, 1, 2], a = n.idade / 210;
      f.setPosition(Math.round(n.x + dx + Math.sin(a) * lx), Math.round(n.y + dy + Math.sin(a * 0.31) * ly)).setDepth(n.y + prof);
      if (n.dados.limpa && n.bate(1700)) { const b = c.add.image(n.x + dx + (Math.random() * 6 - 3), n.y + dy - 2, 'particula').setTint(0xffffff).setScale(0.3).setDepth(n.y + prof + 1); c.tweens.add({ targets: b, scale: 1, angle: 90, alpha: 0, duration: 620, onComplete: () => b.destroy() }); }
    },
    ler(c, n, f) { const parado = !n.andava; f.setVisible(parado).setPosition(n.x, n.y - 4).setDepth(n.dir === 'up' ? n.y - 1 : n.y + 1); },
    servir(c, n, f) { const s = n.dir === 'left' ? -1 : 1; f.setPosition(n.x + s * 8, n.y - 13); }, // a bandeja vai apoiada na palma
    bola(c, n) { if (n.bate(2300 + (n.x % 5) * 200)) { const a = c.npcs.find((o) => o.dados.id === n.dados.alvo); if (!a) return; const b = c.add.image(n.x, n.y - 10, 'fer_bola').setDepth(n.y + 20), k = { v: 0 }, x0 = n.x, y0 = n.y - 10; c.tweens.add({ targets: k, v: 1, duration: 620, onUpdate: () => b.setPosition(x0 + (a.x - x0) * k.v, y0 + (a.y - 10 - y0) * k.v - Math.sin(k.v * 3.14) * 20), onComplete: () => { b.destroy(); solta(c, a.x, a.y - 10, { speed: { min: 20, max: 60 }, scale: { start: 0.8, end: 0.1 }, tint: 0xffffff, n: 8 }); } }); } },
  };

  M.atualizar = function (cena, n, t, dt, livre) {
    const d = n.dados; n.idade += dt;
    n.bate = (ms) => { const k = Math.floor(n.idade / ms); if (k === n._b) return false; n._b = k; return true; };
    n.bate2 = (ms) => { const k = Math.floor(n.idade / ms); if (k === n._b2) return false; n._b2 = k; return true; };
    const andou = d.rota ? ronda(cena, n, t, livre) : false, f = n.ferr;
    if (f) f.setDepth(n.dir === 'up' ? n.y - 1 : n.y + 1);
    if (d.leva && f) { const [x] = mao(n); f.setPosition(n.x + x * 0.55, n.y - 5 + (andou ? Math.round(Math.sin(n.idade / 90)) : 0)); }
    else if (d.tarefa && TAREFA[d.tarefa] && (!andou || d.tarefa === 'ler' || d.tarefa === 'servir')) TAREFA[d.tarefa](cena, n, f);
    else if (f) { const [x] = mao(n); f.setPosition(n.x + x, n.y - 1).setAngle(0); }
  };
  M.tem = (d) => !!(d.rota || d.tarefa || d.leva || d.mini);
})();
