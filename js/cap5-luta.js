// VANAE — a luta do Zared, o pintor de Abadir (Ato II, Capítulo 5).
// Ele veste uma capa de tinta, e a capa tem uma cor. Golpe nenhum passa por ela, a não ser o de uma arma molhada na MESMA cor.
// Três baldes: vermelho, amarelo e azul. Duas cores juntas fazem verde, roxo ou laranja. Capa rasgada = ele fica tonto, e aí é bater.
// A vida tem quatro partes: 1) cor simples · 2) cor misturada · 3) duas cópias falsas (só o de verdade tem o broche) · 4) duas capas, uma por cima da outra.
// Tudo que ele faz aparece pintado no chão antes de acontecer.
(function () {
  const VA = window.VA, A = VA.arte34, L = VA.lutas34, C = VA.combate, K = A.k5;
  const { chefe, fim, golpe, faz, vira } = L.kitChefe, { novo, anda, por, ir, agoraDe, cabe, poeira } = L.kit, { acertar, aviso } = L;
  const MIX = { br: 'p', by: 'g', ry: 'o' }, FEITA = { p: ['r', 'b'], g: ['y', 'b'], o: ['r', 'y'] }, PURAS = ['r', 'y', 'b'], MISTAS = ['g', 'p', 'o'];
  const NOME = { r: 'vermelho', y: 'amarelo', b: 'azul', g: 'verde', p: 'roxo', o: 'laranja' }, CAPA = { r: 'vermelha', y: 'amarela', b: 'azul', g: 'verde', p: 'roxa', o: 'laranja' };
  const PARTES = 4, TONTO = 7600, SECA = 15000, cor = K.cor;
  K.mistura = (a, b) => (!a || a === b ? b : MIX[[a, b].sort().join('')] || b); K.NOME = NOME; K.FEITA = FEITA;
  const um = (l, menos) => { const q = l.filter((k) => k !== menos); return q[(Math.random() * q.length) | 0]; };
  const vale = (c, a) => !a.quebrado && a.est === 'prep' && (c.luta34 || c.mapaId === 'treino');
  const espirra = (c, x, y, k, n) => { const p = c.add.particles(x, y, 'particula', { speed: { min: 40, max: 150 }, angle: { min: 200, max: 340 }, gravityY: 300, lifespan: 700, scale: { start: 2.4, end: 0.4 }, tint: [cor(k), 0xffffff, cor(k)], emitting: false }).setDepth(900002); p.explode(n || 16); c.time.delayedCall(900, () => p.destroy()); };
  // a mancha que fica no chão depois do golpe e some sozinha
  const mancha = (c, k, fn) => { const g = c.add.graphics().setDepth(0.5); fn(g, cor(k)); c.tweens.add({ targets: g, alpha: 0, delay: 700, duration: 900, onComplete: () => g.destroy() }); };
  const pinta = () => um(['r', 'b', 'p', 'g', 'o']);

  // ---------- os golpes ----------
  // pincelada: um risco comprido, na direção do herói
  const pincelada = golpe((c, a, p) => { const n = a.parte >= 2 ? 3 : 2; for (let i = 0; i < n; i++) c.time.delayedCall(i * 620, () => { if (!vale(c, a)) return; vira(a, p.x - a.x, p.y - a.y); const ang = Math.atan2(p.y - a.y, p.x - a.x), k = pinta(); VA.sfx('esquiva', { vol: 0.4 }); aviso(c, { dono: a, x: a.x, y: a.y - 4, ang, comp: 230, larg: 34, ms: 860, cor: cor(k), fim: (pegou, o) => { VA.sfx('balanco', { vol: 0.7 }); c.cameras.main.shake(120, 0.003); mancha(c, k, (g, h) => { for (let q = 0; q < 26; q++) { const u = q * 9; g.fillStyle(h, 0.75).fillCircle(o.x + Math.cos(ang) * u - Math.sin(ang) * Math.sin(q * 1.7) * 6, o.y + Math.sin(ang) * u + Math.cos(ang) * Math.sin(q * 1.7) * 6, 9 - q * 0.16); } }); espirra(c, o.x + Math.cos(ang) * 120, o.y + Math.sin(ang) * 120, k, 10); if (pegou) acertar(c, a, 8); } }); }); c.time.delayedCall(n * 620 + 420, () => { if (vale(c, a)) fim(c, a, 700); }); }, undefined, undefined, 'corte');
  // respingos: pingos de tinta que caem um depois do outro
  const respingos = golpe((c, a, p) => { const n = 6 + a.parte; VA.sfx('invocar', { vol: 0.5 }); for (let i = 0; i < n; i++) c.time.delayedCall(i * 190, () => { if (!vale(c, a)) return; const x = i % 3 ? p.x + (Math.random() - 0.5) * 160 : p.x, y = i % 3 ? p.y + (Math.random() - 0.5) * 110 : p.y, k = pinta(); aviso(c, { dono: a, x, y, r: 21, ms: 880, cor: cor(k), fim: (pegou, o) => { VA.sfx('pingo', { vol: 0.6 }); espirra(c, o.x, o.y, k, 9); mancha(c, k, (g, h) => { g.fillStyle(h, 0.75).fillEllipse(o.x, o.y, 34, 22).fillCircle(o.x - 16, o.y + 7, 4).fillCircle(o.x + 18, o.y - 5, 3); }); if (pegou) acertar(c, a, 6); } }); }); c.time.delayedCall(n * 190 + 900, () => { if (vale(c, a)) fim(c, a, 650); }); }, undefined, undefined, 'magia');
  // moldura: ele desenha um quadro em volta do herói. Quem ficar dentro quando ela fechar vira pintura por um instante
  const fecha = golpe((c, a, p) => { const x = p.x, y = p.y, g = c.add.graphics().setDepth(2), s = { k: 0 }; VA.sfx('alavanca', { vol: 0.6 }); C.flutuar(c, x, y - 56, 'Saia da moldura!', '#ffe08a', true); c.tweens.add({ targets: s, k: 1, duration: 1180, onUpdate: () => { if (!g.active) return; g.clear(); if (a.quebrado) return; const w = 128 - s.k * 34, h = 96 - s.k * 28; g.lineStyle(9, 0x7a4a1c, 1).strokeRect(x - w / 2, y - h / 2, w, h).lineStyle(5, 0xf0c454, 1).strokeRect(x - w / 2, y - h / 2, w, h); }, onComplete: () => g.destroy() }); aviso(c, { dono: a, x, y, r: 56, ms: 1200, cor: 0xf0c454, fim: (pegou, o) => { VA.sfx('pesado'); c.cameras.main.shake(260, 0.006); poeira(c, o.x, o.y, 40); if (pegou) acertar(c, a, 10); if (vale(c, a)) fim(c, a, 900); } }); }, undefined, undefined, 'forte');
  // fera desenhada: primeiro o caminho, depois o bicho de rabisco corre por ele
  const fera = golpe((c, a, p) => { const q = a.palco, n = a.parte >= 2 ? 3 : 2; VA.sfx('rosnado', { vol: 0.6 }); for (let i = 0; i < n; i++) c.time.delayedCall(i * 760, () => { if (!vale(c, a)) return; const d = i % 2 ? -1 : 1, y = Math.max(q[1] + 14, Math.min(q[3] - 6, p.y)); aviso(c, { dono: a, x: d > 0 ? q[0] : q[2], y, ang: d > 0 ? 0 : Math.PI, comp: q[2] - q[0], larg: 30, ms: 980, cor: 0x55555f, fim: () => { VA.sfx('latido', { vol: 0.6 }); let mordeu = false, f = 0; const b = c.add.image(d > 0 ? q[0] : q[2], y + 14, 'hp_rabisco', 8).setOrigin(0.5, 0.92).setDepth(y + 14).setFlipX(d < 0).setScale(1.35); c.tweens.add({ targets: b, x: d > 0 ? q[2] : q[0], duration: 900, onUpdate: () => { if (b.active) b.setFrame(8 + (Math.floor(++f / 5) % 4)); if (!mordeu && !a.quebrado && Math.abs(p.x - b.x) < 24 && Math.abs(p.y - y) < 17 && !(p.altura > 4)) { mordeu = true; VA.sfx('mordida'); acertar(c, a, 8); } }, onComplete: () => { poeira(c, b.x, b.y, 10); b.destroy(); } }); } }); }); c.time.delayedCall(n * 760 + 1100, () => { if (vale(c, a)) fim(c, a, 700); }); }, undefined, undefined, 'magia');

  // ---------- a capa ----------
  const veste = (c, b, k) => { b.capa = k; b.aberto = 0; b.capaT = 0; b.capaErro = 0; VA.sfx('borbulha', { vol: 0.7 }); espirra(c, b.x, b.cy, k, 26); C.flutuar(c, b.x, b.cy - 64, `Capa ${CAPA[k]}!`, '#ffffff', true); };
  const novaCapa = (c, b) => { b.camada = b.parte === 3 ? 2 : 1; veste(c, b, um(b.parte === 0 || b.camada === 2 ? PURAS : MISTAS, b.capaAntes)); b.capaAntes = b.capa; if (b.parte === 2) copias(c, b); };
  // as cópias: iguais a ele, mas sem o broche. Um golpe e viram tinta
  const copias = (c, b) => {
    b.falsos = (b.falsos || []).filter((f) => !f.quebrado); const q = b.palco, lug = [[q[0] + 80, q[1] + 60], [q[2] - 80, q[1] + 60], [(q[0] + q[2]) / 2, q[3] - 50]].sort(() => Math.random() - 0.5); c.cameras.main.flash(260, 255, 250, 235); VA.sfx('surgir'); L.limpar(c);
    b.x = lug[0][0]; b.y = lug[0][1]; por(b, 0); ir(b, 'pausa', 1300);
    for (let i = b.falsos.length; i < 2; i++) { const l = lug[i + 1], f = novo(c, 'hp_zaredf', l[0], l[1], { nome: 'Zared', clone: true, pv: 1, meio: 52, raio: 24, xp: 0, vel: 30, dano: 5, forte: b.forte, morte: 'Era só tinta!', pes: 0.95, poeira: [cor('p'), cor('r'), 0xffffff], semAjuda: true, filtra: (cc, a, dano, quem) => (quem === 'grupo' ? 0 : dano), mover(cc, a, dt, livre) { a.fase += dt; por(a, 0); if (b.quebrado || b.parte !== 2) { a.quebrado = true; a.img.destroy(); a.barra.destroy(); return; } if (!livre) return; const p = cc.player, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy); a.t -= dt; if (a.est === 'anda') { vira(a, dx, dy); faz(a, d > 80 ? 1 + (Math.floor(a.fase / 170) % 4) : 0); if (d > 80) anda(cc, a, dx, dy, dt); if (agoraDe(cc) > a.prox) { ir(a, 'prep', 9999); faz(a, 5); aviso(cc, { dono: a, x: p.x, y: p.y, r: 24, ms: 1050, cor: cor('p'), fim: (pegou, o) => { faz(a, 6); espirra(cc, o.x, o.y, 'p', 8); if (pegou) acertar(cc, a); ir(a, 'pausa', 700); } }); } } else if (a.t <= 0 && a.est !== 'prep') { ir(a, 'anda', 0); a.prox = agoraDe(cc) + 2400 + Math.random() * 1600; } } }); b.falsos.push(f); f.saia = 14; }
  };
  const receita = (k) => (FEITA[k] ? `${NOME[FEITA[k][0]]} + ${NOME[FEITA[k][1]]}` : NOME[k]);
  // o próximo balde que falta para a cor da capa
  const falta = (b) => { const f = FEITA[b.capa]; if (!f) return b.tinta === b.capa ? null : b.capa; if (b.tinta === b.capa) return null; return f.includes(b.tinta) ? f.find((k) => k !== b.tinta) : f[0]; };

  // baldes = [{ x, y, k, img? }, …] · palco = [x0, y0, x1, y1]
  L.zared = (cena, x, y, baldes, palco) => {
    const a = chefe(cena, 'hp_zared', x, y, { nome: 'Zared, o Pintor', forte: 1.6, pv: 640, meio: 52, raio: 24, xp: 360, vel: 40, morte: 'A tinta secou.', poeira: [cor('r'), cor('b'), cor('y')], grito: 'NINGUÉM SAI DO QUADRO!', perto: 78, pes: 0.95,
      golpes: [pincelada, respingos, fecha, fera],
      filtra(c, b, dano, quem) {
        if (b.aberto > 0) { if (b.parte >= PARTES - 1) return dano; return Math.min(dano, Math.max(0, b.pv - Math.ceil(b.pvMax * (1 - (b.parte + 1) / PARTES)))); }
        if (quem === 'grupo') return 0; const t = c.time.now;
        if (b.tinta && b.tinta === b.capa) { // a cor certa: a capa rasga
          b.tinta = null; VA.sfx('quebrar'); VA.sfx('acerto'); c.cameras.main.shake(320, 0.007); espirra(c, b.x, b.cy, b.capa, 40); L.limpar(c);
          if (b.camada > 1) { b.camada = 1; veste(c, b, um(MISTAS)); C.flutuar(c, b.x, b.cy - 84, 'Tinha outra embaixo!', '#ffe08a', true); ir(b, 'pausa', 900); return 0; }
          b.capa = null; b.aberto = TONTO + Math.min(3, b.falhas) * 900; ir(b, 'tonto', 99999); faz(b, 0); C.flutuar(c, b.x, b.cy - 64, 'A capa rasgou! Ataque!', '#8ff4f0', true); VA.sfx('libertar'); return 0;
        }
        if (t > (b.avisoCapa || 0)) { b.avisoCapa = t + 900; b.capaErro++; C.flutuar(c, b.x, b.cy - 50, b.tinta ? `A capa é ${CAPA[b.capa]}, sua arma está com ${NOME[b.tinta]}` : 'A capa de tinta segura o golpe!', '#ffd0dc', true); VA.sfx('escudo', { vol: 0.5 }); }
        return 0;
      },
      sempre(c, b, dt) {
        const p = c.player; b.clock = (b.clock || 0) + dt; if (b.capa) b.capaT += dt; if (b.tinta && (b.secaT -= dt) <= 0) { b.tinta = null; C.flutuarNoJogador('A tinta da arma secou', '#c8c0d8'); }
        const f = b.capa && falta(b), ajuda = b.parte === 0 || b.falhas > 0 || b.capaErro > 1 || b.capaT > 14000;
        const guia = b.aberto > 0 ? 'A capa rasgou! Bata nele agora!' : !b.capa ? 'Desvie do que ele pinta no chão' : f ? (FEITA[b.capa] ? `A capa está ${CAPA[b.capa]}. Molhe a arma nos dois baldes que fazem ${NOME[b.capa]}${ajuda ? ` (${receita(b.capa)})` : ''}` : `A capa está ${CAPA[b.capa]}. Molhe a arma no balde ${NOME[b.capa]}`) : b.parte === 2 ? 'Arma pronta! Acerte o Zared que tem o broche brilhando' : 'Arma pronta! Acerte o Zared';
        if (c.mapaId === 'quadro5d' && b.guia !== guia && !b.quebrado) { b.guia = guia; VA.ui.objetivo(guia); }
        const bl = ajuda && f && b.baldes.find((o) => o.k === f); c.dicaLuta = bl && !b.quebrado && Math.hypot(p.x - bl.x, p.y - bl.y) > 30 ? { x: bl.x, y: bl.y - 40, texto: `Molhar: ${NOME[f]}` } : null; b.baldes.forEach((o) => { if (o.img && o.img.active) o.img.setTexture('k5_balde_' + o.k + (ajuda && f === o.k ? '_1' : '')); });
        // capa: gotas que rodam em volta dele, uma poça no chão e a mancha da cor em cima da cabeça
        b.g = b.g && b.g.active ? b.g : c.add.graphics(); const g = b.g; g.clear().setDepth(900000.3); const T = b.clock / 1000;
        const gente = b.parte === 2 ? [b, ...b.falsos.filter((f) => !f.quebrado && f.img.active)] : [b]; if (b.capa && !b.quebrado) gente.forEach((o, qual) => { const h = cor(b.capa), n = 12; for (let i = 0; i < n; i++) { const w = T * 2.4 + qual + (i / n) * 6.283, X = o.x + Math.cos(w) * 36, Y = o.y - 34 + Math.sin(w) * 13 + Math.sin(T * 3 + i * 2) * 20; g.fillStyle(0x181020, 0.9).fillCircle(X, Y, 5.4).fillStyle(h, 1).fillCircle(X, Y, 4.2).fillStyle(0xffffff, 0.75).fillCircle(X - 1.3, Y - 1.5, 1.1); } const Y = o.cy - 72 + Math.sin(T * 3) * 2; g.fillStyle(0x181020, 1).fillCircle(o.x, Y, 12).fillStyle(h, 1).fillCircle(o.x, Y, 10).fillStyle(0xffffff, 0.8).fillCircle(o.x - 3, Y - 4, 2.4); if (b.camada > 1) g.fillStyle(0x181020, 1).fillCircle(b.x + 15, Y + 3, 7).fillStyle(0xd6d0c6, 1).fillCircle(b.x + 15, Y + 3, 5.4); o.img.setTint(Phaser.Display.Color.IntegerToColor(h).lighten(34).color); }); else if (!b.quebrado && b.pintado) gente.forEach((o) => o.img.clearTint()); b.pintado = !!b.capa;
        // o broche de verdade brilha
        if (b.parte === 2 && !b.quebrado) { const w = 0.5 + Math.sin(T * 5) * 0.3, X = b.x, Y = b.y - 74; for (let i = 0; i < 8; i++) { const q = i * 0.785 + T; g.lineStyle(2, 0xfff4b0, w + 0.2).lineBetween(X + Math.cos(q) * 9, Y + Math.sin(q) * 9, X + Math.cos(q) * (16 + w * 6), Y + Math.sin(q) * (16 + w * 6)); } }
        // a cor que está na arma do herói
        if (b.tinta && !b.quebrado) { const h = cor(b.tinta), X = p.x + 13, Y = p.y - 38 - (p.altura || 0), k = b.secaT / SECA; g.fillStyle(0x181020, 1).fillCircle(X, Y, 8).fillStyle(h, 1).fillCircle(X, Y, 6).fillStyle(0xffffff, 0.8).fillCircle(X - 2, Y - 2, 1.5).lineStyle(2, 0xffffff, 0.9).beginPath().arc(X, Y, 9, -Math.PI / 2, -Math.PI / 2 + k * 6.283).strokePath(); if (Math.random() < 0.06) espirra(c, p.x, p.y - 12, b.tinta, 1); }
        if (b.aberto > 0) { b.aberto -= dt; b.casca = 1.3; const chao = b.parte < PARTES - 1 && b.pv <= Math.ceil(b.pvMax * (1 - (b.parte + 1) / PARTES)); if (chao) { b.parte++; b.falhas = 0; b.aberto = 0; C.flutuar(c, b.x, b.cy - 70, ['', 'Agora ele mistura as cores!', 'Qual deles é o de verdade?', 'Duas capas de uma vez!'][b.parte], '#ffe08a', true); } else if (b.aberto <= 0) { b.falhas++; b.pv = Math.min(b.pvMax, b.pv + Math.round(b.pvMax * 0.02)); b.pvVisto = b.pv; C.flutuar(c, b.x, b.cy - 64, 'Ele pintou outra capa!', '#ffd0dc', true); } if (b.aberto <= 0) { b.aberto = 0; ir(b, 'pausa', 900); b.prox = agoraDe(c) + 900; novaCapa(c, b); } }
        if (b.quebrado) g.destroy();
      } });
    Object.assign(a, { saia: 14, baldes, palco, parte: 0, falhas: 0, tinta: null, secaT: 0, aberto: 0, camada: 1, falsos: [], capa: null, capaT: 0, capaErro: 0 }); novaCapa(cena, a);
    const olha = cena.time.addEvent({ delay: 200, loop: true, callback: () => { if (!a.quebrado && cena.alvos.includes(a)) return; olha.remove(); cena.dicaLuta = null; if (a.guia) VA.ui.objetivo(VA.historia.objetivoAtual()); if (a.g) a.g.destroy(); a.falsos.forEach((f) => { if (!f.quebrado) { f.quebrado = true; f.img.destroy(); f.barra.destroy(); } }); cena.alvos = cena.alvos.filter((o) => !a.falsos.includes(o)); baldes.forEach((o) => { if (o.img && o.img.active) o.img.setTexture('k5_balde_' + o.k); }); } });
    return a;
  };
  // o herói molhou a arma no balde i (a ação está em js/cap5-cenas.js)
  L.molha = (c, i) => {
    const b = (c.alvos || []).find((o) => o.nome === 'Zared, o Pintor' && !o.quebrado); if (!b) return false; const p = c.player, k = b.baldes[i].k; VA.sfx('agua', { vol: 0.6 }); espirra(c, p.x, p.y - 6, k, 10);
    if (b.aberto > 0) { C.flutuarNoJogador('Ele está sem capa. Bata agora!', '#8ff4f0'); return true; }
    const antes = b.tinta, limpa = antes && !PURAS.includes(antes); b.tinta = limpa ? k : K.mistura(antes, k); b.secaT = SECA; const fez = antes && !limpa && b.tinta !== antes; if (b.tinta === b.capa) VA.sfx('brilho', { vol: 0.6 });
    C.flutuar(c, p.x, p.y - 46, fez ? `${NOME[antes]} + ${NOME[k]} = ${NOME[b.tinta]}!` : `Arma com tinta: ${NOME[b.tinta]}`, b.tinta === b.capa ? '#8ff4f0' : '#ffe8c0', true); return true;
  };
})();
