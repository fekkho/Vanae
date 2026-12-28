// VANAE — o que se mexe no cenário: chamas, água correndo, a fonte e os arbustos.
// Vale para qualquer mapa: o objeto que estiver em FOGO ganha chama animada, e todo mapa pintado
// com água (js/pintor.js) ganha brilhos que andam. Em cena.def.agua: 'rio' (desce) ou nada (lago e mar).
(function () {
  const VA = window.VA, { R, tela } = VA.desenho;

  // ---------- chamas: 8 quadros que se repetem sem emenda ----------
  const COR = {
    fogo: ['#c8402c', '#ec7430', '#f8b040', '#ffe27a', '#fffbe0'],
    azul: ['#1c6ea8', '#2a9ac8', '#5cd0ea', '#a8f0f8', '#f4ffff'],
    roxo: ['#4c2c92', '#7a4cc8', '#a87cec', '#d4b4ff', '#fbf4ff'],
  };
  const N = 8, TAM = { g: [22, 28], l: [20, 17], m: [11, 15], p: [4, 6] };
  function folha(tam, cor) {
    const [w, h] = TAM[tam], p = COR[cor], { c, g } = tela(w * N, h);
    for (let f = 0; f < N; f++) {
      const a = (f / N) * Math.PI * 2;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const t = (h - 1 - y) / (h - 1), meio = (w - 1) / 2 + Math.sin(a + t * 4.2) * t * w * 0.14;
        const lar = (w / 2) * (t < 0.22 ? 0.72 + t * 1.27 : Math.pow(Math.max(0, 1 - (t - 0.22) / 0.78), 0.72));
        const lingua = 1 + Math.sin(x * (15 / w) + a) * 0.16 + Math.sin(x * (27 / w) - a * 2 + t * 5) * 0.13; // pontas que sobem e descem
        const u = Math.abs(x - meio) / Math.max(0.6, lar * lingua); if (u > 1) continue;
        const q = (1 - u) * 1.15 + (1 - t) * 0.75 - (t > 0.75 ? 0.3 : 0);
        R(g, p[q < 0.42 ? 0 : q < 0.78 ? 1 : q < 1.14 ? 2 : q < 1.5 ? 3 : 4], f * w + x, y);
      }
      if (tam !== 'p') for (let k = 0; k < 2; k++) { const s = (f + k * 4) % N; R(g, p[2], f * w + Math.round(w * (0.28 + k * 0.42) + Math.sin(a + k) * 1.5), Math.max(0, Math.round(h * 0.42 - s * (h * 0.055)))); } // fagulhas
    }
    return c;
  }
  // [x, y do pé da chama, tamanho, cor], a partir do canto de cima do desenho
  const FOGO = {
    fogueira: [[19, 29, 'g', 'fogo']], tocha_pe: [[7, 13, 'm', 'fogo']], v_treino: [[23, 15, 'm', 'fogo'], [74, 15, 'm', 'fogo']], lareira: [[23, 42, 'l', 'fogo']],
    c4_braseiro: [[14, 10, 'm', 'fogo']], c4_forja: [[36, 53, 'm', 'fogo']], ob_mesa: [[71, 4, 'p', 'fogo']],
    c3_braseiro: [[9, 13, 'm', 'azul']], vela_negra: [[22, 14, 'm', 'roxo']],
    mesa: [[38, 7, 'p', 'fogo']], mesinha: [[10, 5, 'p', 'fogo']], altar: [[4, 8, 'p', 'fogo'], [18, 10, 'p', 'fogo']],
  };
  VA.FOGO = FOGO;

  // ---------- brilhos da água: azulejo que emenda nas quatro bordas ----------
  function brilho(cores, tipo) {
    const L = 128, { c, g } = tela(L, L), r = VA.rng(tipo === 'a' ? 5 : 11), px = (cor, al, x, y) => { g.globalAlpha = al; R(g, cor, ((x % L) + L) % L, ((y % L) + L) % L); };
    for (let i = 0; i < (tipo === 'a' ? 30 : 26); i++) {
      const x = (r() * L) | 0, y = (r() * L) | 0, n = tipo === 'a' ? 4 + ((r() * 8) | 0) : 10 + ((r() * 18) | 0);
      for (let k = 0; k < n; k++) {
        const o = Math.round(Math.sin((k / n) * Math.PI) * (tipo === 'a' ? 1 : 2));
        if (tipo === 'a') { px(cores[4], 0.85, x + k, y - o); if (k > 0 && k < n - 1) px(cores[3], 0.7, x + k, y - o + 1); } else { px(cores[3], 0.4, x + k, y - o); px(cores[3], 0.3, x + k, y - o + 1); }
      }
    }
    g.globalAlpha = 1; return c;
  }

  VA.vivo = function (cena) {
    const def = cena.def, tx = cena.textures;
    // fogo
    const chamas = [];
    const acende = (o) => {
      const F = FOGO[o.tex]; if (!F) return;
      const im = tx.get(o.tex).getSourceImage(), x0 = o.x - im.width / 2, y0 = o.y - im.height, dono = o.id && cena.objs[o.id];
      F.forEach(([x, y, tam, cor], i) => {
        const k = 'chama_' + tam + '_' + cor, [w, h] = TAM[tam];
        if (!tx.exists(k)) { const t = tx.addCanvas(k, folha(tam, cor)); for (let f = 0; f < N; f++) t.add(f, 0, f * w, 0, w, h); }
        if (!cena.anims.exists(k)) cena.anims.create({ key: k, frames: Array.from({ length: N }, (_, f) => ({ key: k, frame: f })), frameRate: tam === 'p' ? 8 : 11, repeat: -1 });
        const s = cena.add.sprite(Math.round(x0 + x), Math.round(y0 + y), k, 0).setOrigin(0.5, 1).setDepth((o.plano ? 1 : o.y) + 0.1);
        s.anims.play({ key: k, startFrame: (Math.round(o.x + o.y) + i * 3) % N });
        const c = { s, dono, tex: o.tex };
        if (tam !== 'p') { // clarão que tremula em volta
          c.luz = cena.add.image(s.x, s.y - h / 2, 'luz').setBlendMode(Phaser.BlendModes.ADD).setTint({ fogo: 0xff9a3c, azul: 0x3cb4e8, roxo: 0x9a5cf0 }[cor]).setScale(tam === 'g' ? 1.1 : 0.62).setAlpha(0.2).setDepth(900001);
          cena.tweens.add({ targets: c.luz, alpha: 0.32, scale: c.luz.scale * 1.09, duration: 170 + ((i * 37 + o.x) % 90), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
        chamas.push(c);
      });
    }; def.objetos.forEach(acende); cena.acende = acende; // cena.acende: fogo que pega no meio de uma cena
    // água
    const p = def.pintura, chao = p && p.tela(), aguas = [];
    if (chao && chao.terra) {
      const m = -VA.pintor.MARGEM * 16, kt = 'terra_' + p.id; if (!tx.exists(kt)) tx.addCanvas(kt, chao.terra);
      cena.add.image(m, m, kt).setOrigin(0, 0).setDepth(-9.4);
      ['b', 'a'].forEach((t, i) => {
        const k = 'agua_' + t + '_' + chao.cores[4]; if (!tx.exists(k)) tx.addCanvas(k, brilho(chao.cores, t));
        aguas.push(cena.add.tileSprite(m, m, chao.width, chao.height, k).setOrigin(0, 0).setDepth(-9.5 + i * 0.05));
      });
    }
    const fontes = def.objetos.filter((o) => o.tex === 'fonte').map((o) => cena.children.list.find((c) => c.texture && c.texture.key === 'fonte' && c.x === o.x && c.y === o.y)).filter(Boolean);
    // anima: [texturas] troca o desenho do objeto (precisa de id) · fumaca: [x, y] solta fumaça daquele ponto do desenho
    const animados = def.objetos.filter((o) => o.anima && o.id).map((o) => ({ id: o.id, q: o.anima, passo: o.ritmo || 2, f: (o.x + o.y) % o.anima.length }));
    def.objetos.filter((o) => o.fumaca).forEach((o) => { const im = tx.get(o.tex).getSourceImage(); cena.add.particles(o.x - im.width / 2 + o.fumaca[0], o.y - im.height + o.fumaca[1], 'particula', { speedY: { min: -16, max: -9 }, speedX: { min: -2, max: 7 }, lifespan: 2600, frequency: 330, scale: { start: 1.4, end: 4 }, alpha: { start: 0.5, end: 0 }, tint: [0xe8e4ee, 0xc8c4d4] }).setDepth(o.y + 2); });
    const moitas = cena.children.list.filter((c) => c.texture && /moita/.test(c.texture.key));

    // ritmo de pixel art: 11 passos por segundo
    let resto = 0, n = 0; const rio = def.agua === 'rio';
    const passo = (t, dt) => {
      resto += dt; if (resto < 90) return; resto = Math.min(90, resto - 90); n++;
      if (aguas.length) {
        const [b, a] = aguas;
        if (rio) { a.tilePositionY = -Math.floor(n * 1.5); a.tilePositionX = Math.round(Math.sin(n / 14) * 2); b.tilePositionY = -Math.floor(n * 0.8); }
        else { a.tilePositionX = Math.floor(n * 0.45); a.tilePositionY = Math.round(Math.sin(n / 9) * 2); b.tilePositionX = -Math.floor(n * 0.25); b.tilePositionY = Math.round(Math.cos(n / 12) * 2); a.alpha = 0.75 + Math.sin(n / 7) * 0.25; }
      }
      fontes.forEach((f) => f.setTexture(n % 4 ? 'fonte_' + (n % 4) : 'fonte'));
      animados.forEach((a) => { const o = cena.objs[a.id]; if (o && o.active && n % a.passo === 0) o.setTexture(a.q[(n / a.passo + a.f) % a.q.length]); });
      chamas.forEach((c) => { if (!c.dono) return; const on = c.dono.active && c.dono.texture.key === c.tex; c.s.setVisible(on); if (c.luz) c.luz.setVisible(on); });
      const h = cena.player;
      if (h && h.body && h.body.velocity.lengthSq() > 100) moitas.forEach((m) => {
        if (m.balanca || Math.abs(m.x - h.x) > 15 || h.y > m.y + 4 || h.y < m.y - 14) return;
        m.balanca = true; cena.tweens.add({ targets: m, angle: { from: -4, to: 4 }, duration: 90, yoyo: true, repeat: 1, onComplete: () => { m.angle = 0; m.balanca = false; } });
      });
    };
    cena.events.on('update', passo); cena.events.once('shutdown', () => cena.events.off('update', passo));
  };
})();
