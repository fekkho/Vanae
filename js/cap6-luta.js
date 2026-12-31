// VANAE — a luta de Os Que Ficaram, na terra sem nome (Ato II, Capítulo 6).
// Aqui não se ganha batendo: a barra é a DOR deles, e cada golpe só faz ela voltar. De vez em quando alguém sai da névoa e pede uma coisa.
// O herói pega a coisa certa (uma de cada vez), leva até a pessoa e entrega. Quem recebe acorda, ganha cor e vira abrigo.
// O grito cobre a praça inteira: só escapa quem estiver no círculo de luz de alguém que já acordou.
// Partes: 1) uma pessoa, com o desenho do que ela quer · 2) duas de uma vez · 3) só a voz, e a névoa troca as coisas de lugar · 4) a mãe, com a boneca.
// A névoa em volta (C6.nuvens, em js/cap6-ruinas.js) abre um pouco a cada pessoa que acorda.
(function () {
  const VA = window.VA, L = VA.lutas34, C = VA.combate;
  const { chefe, fim, golpe } = L.kitChefe, { ir, agoraDe, cabe, poeira } = L.kit, { acertar, aviso } = L;
  const LILAS = 0x8078b8, OURO = 0xffd878, ABRIGO = 54, TEMPO = 30000, sorte = (l) => l[(Math.random() * l.length) | 0], maiu = (t) => t[0].toUpperCase() + t.slice(1);
  // quem é cada um. "voz" é a pista; "certo" é o que diz quando recebe
  const GENTE = (L.GENTE6 = {
    padeira: { char: 'v_padeira', quer: 'estrela', quem: 'a padeira', voz: ['As crianças pediram estrela...', 'O pão está passando do ponto...'], certo: 'O pão! Ainda dá tempo!' },
    profa: { char: 'v_profa', quer: 'sineta', quem: 'a professora', voz: ['As crianças não sabem que acabou a aula...', 'Eu preciso chamar todo mundo...'], certo: 'Pronto, crianças. Podem ir para casa.' },
    ferreiro: { char: 'v_ferreiro', quer: 'ferradura', quem: 'o ferreiro', voz: ['O cavalo do correio está mancando...', 'Falta só uma. Eram quatro...'], certo: 'Quatro. Agora ele corre.' },
    crianca: { char: 'v_crianca', quer: 'piao', quem: 'o menino', voz: ['Estava rodando! Era o recorde!', 'Ele caiu da minha mão...'], certo: 'Achou! Achou! Olha ele rodar!' },
    avo: { char: 'v_avo', quer: 'novelo', quem: 'a avó', voz: ['O inverno está chegando, e falta uma manga...', 'Perdi o ponto... perdi o ponto...'], certo: 'Agora sim. Ninguém passa frio.' },
    musico: { char: 'v_musico', quer: 'flauta', quem: 'o músico', voz: ['A festa é hoje, e está tudo tão quieto...', 'Eles não dançam sem mim...'], certo: 'Só mais uma. Uma bem alegre.' },
    mae: { char: 'v_mae', quer: 'boneca', quem: 'a mãe', voz: ['Cadê a minha menina?', 'Ela não dorme sem ela...', 'Está escuro, e ela está sozinha...'], certo: '' },
  });
  const COISA = (L.COISA6 = { estrela: 'a fôrma de estrela', sineta: 'a sineta', ferradura: 'a ferradura', piao: 'o pião', novelo: 'o novelo de lã', flauta: 'a flauta', boneca: 'a boneca' });

  const luta = (c) => c.luta34 || c.mapaId === 'treino', vale = (c, a) => !a.quebrado && a.est === 'prep' && luta(c);
  const fumaca = (c, x, y, cores, n) => { const p = c.add.particles(x, y, 'particula', { speed: { min: 12, max: 60 }, angle: { min: 200, max: 340 }, gravityY: -20, lifespan: 1100, scale: { start: 2.6, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: cores || [0x342a5c, 0x8078b8, 0xb8b0e0], emitting: false }).setDepth(900002); p.explode(n || 18); c.time.delayedCall(1200, () => p.destroy()); };
  L.fumaca6 = fumaca;

  // ---------- o que a névoa faz ----------
  // mãos que saem do chão, onde o herói está
  const maos = golpe((c, a, p) => {
    const n = 4 + a.parte; VA.sfx('sombrio', { vol: 0.4 });
    for (let i = 0; i < n; i++) c.time.delayedCall(i * 330, () => {
      if (!vale(c, a)) return; const x = i % 2 ? p.x + (Math.random() - 0.5) * 120 : p.x, y = i % 2 ? p.y + (Math.random() - 0.5) * 84 : p.y, m = c.add.image(x, y + 5, 'k6_mao').setOrigin(0.5, 0.92).setDepth(y).setAlpha(0.8); let q = 0;
      aviso(c, { dono: a, x, y, r: 21, ms: 900, cor: LILAS, fim: (pegou) => { VA.sfx('surgir', { vol: 0.35 }); if (pegou) acertar(c, a, 7); c.time.addEvent({ delay: 60, repeat: 3, callback: () => { if (m.active) m.setTexture('k6_mao_' + Math.min(3, ++q)); } }); } });
      c.time.delayedCall(1500, () => m.active && c.tweens.add({ targets: m, alpha: 0, scaleY: 0.2, duration: 260, onComplete: () => m.destroy() }));
    });
    c.time.delayedCall(n * 330 + 900, () => { if (vale(c, a)) fim(c, a, 700); });
  }, undefined, undefined, 'magia');
  // gente correndo dentro da névoa: faixas que saem dele
  const correria = golpe((c, a, p, ang) => {
    const n = a.parte >= 1 ? 3 : 1; VA.sfx('esquiva', { vol: 0.4 });
    for (let i = 0; i < n; i++) { const g = ang + (i - (n - 1) / 2) * 0.62; aviso(c, { dono: a, x: a.x, y: a.y - 6, ang: g, comp: 260, larg: 30, ms: 1050, cor: LILAS, fim: (pegou) => { if (!i) { VA.sfx('vento', { vol: 0.5 }); VA.sfx('balanco', { vol: 0.6 }); } for (let k = 1; k < 8; k++) c.time.delayedCall(k * 45, () => fumaca(c, a.x + Math.cos(g) * k * 34, a.y - 8 + Math.sin(g) * k * 34, null, 5)); if (pegou) acertar(c, a, 8); } }); }
    c.time.delayedCall(1150, () => { if (vale(c, a)) fim(c, a, 850); });
  }, undefined, undefined, 'forte');
  // lágrimas: uma chuva em volta do herói
  const choro = golpe((c, a, p) => {
    const n = 7 + a.parte * 2; VA.sfx('invocar', { vol: 0.4 });
    for (let i = 0; i < n; i++) c.time.delayedCall(i * 170, () => { if (!vale(c, a)) return; const x = p.x + (i % 3 ? (Math.random() - 0.5) * 190 : 0), y = p.y + (i % 3 ? (Math.random() - 0.5) * 130 : 0), s = c.add.ellipse(x, y - 160, 5, 12, 0xa8dcf8).setStrokeStyle(1, 0x2c4c7c).setDepth(900001); c.tweens.add({ targets: s, y, duration: 860, ease: 'Quad.easeIn', onComplete: () => s.destroy() }); aviso(c, { dono: a, x, y, r: 17, ms: 860, cor: 0xa8dcf8, fim: (pegou, o) => { VA.sfx('pingo', { vol: 0.5 }); fumaca(c, o.x, o.y, [0xa8dcf8, 0xffffff], 6); if (pegou) acertar(c, a, 6); } }); });
    c.time.delayedCall(n * 170 + 900, () => { if (vale(c, a)) fim(c, a, 700); });
  }, undefined, undefined, 'magia');
  // O GRITO: a praça inteira. Quem estiver no círculo de luz não ouve
  // só duas luzes ficam fortes em cada grito, e nunca a mais perto do herói (se houver escolha): é preciso correr
  const acende = (b, p) => { const l = b.calmos.filter((o) => o.s).sort((m, n) => Math.hypot(m.s.x - p.x, m.s.y - p.y) - Math.hypot(n.s.x - p.x, n.s.y - p.y)); b.luzes = l.length < 3 ? l : l.slice(1, 3); };
  const noAbrigo = (b, p) => b.luzes.some((o) => o.s && Math.hypot(p.x - o.s.x, (p.y - o.s.y) * 1.25) < ABRIGO);
  const grita = (c, b) => {
    const p = c.player, q = b.palco, cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2, ms = b.gritos ? 2700 : 3800; b.gritos++; b.gritando = ms; acende(b, p); b.ultGrito = b.clock; L.limpar(c); ir(b, 'prep', 99999); VA.chefes.ruge(b); VA.sfx('sombrio', { vol: 0.6 }); c.cameras.main.shake(ms, 0.0018);
    C.flutuar(c, b.x, b.cy - 72, 'ELES VÃO GRITAR!', '#ff9ac4', true); C.flutuarNoJogador('Corra para a luz que está piscando!', '#ffe08a');
    const g = c.add.graphics().setDepth(0.55), s = { k: 0 }, rx = (q[2] - q[0]) * 0.72, ry = (q[3] - q[1]) * 0.86;
    c.tweens.add({ targets: s, k: 1, duration: ms, onUpdate: () => { if (!g.active) return; g.clear(); if (b.quebrado) return; g.fillStyle(0xdc4c90, 0.1 + s.k * 0.16).fillEllipse(cx, cy, rx * 2 * s.k, ry * 2 * s.k).lineStyle(3, 0xf884b4, 0.8).strokeEllipse(cx, cy, rx * 2 * s.k, ry * 2 * s.k); }, onComplete: () => c.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() }) });
    c.time.delayedCall(ms, () => {
      b.gritando = 0; if (b.quebrado || !luta(c) || c.levantando34) return; VA.sfx('furia'); VA.sfx('vento'); c.cameras.main.shake(500, 0.009); c.cameras.main.flash(260, 200, 90, 150);
      [0, 120, 240].forEach((d, i) => { const o = c.add.ellipse(b.x, b.y - 40, 40, 30).setStrokeStyle(5 - i, 0xf884b4, 0.9).setDepth(900001); c.tweens.add({ targets: o, scaleX: 13, scaleY: 12, alpha: 0, delay: d, duration: 620, onComplete: () => o.destroy() }); });
      if (noAbrigo(b, p)) { C.flutuarNoJogador('Protegido!', '#ffe08a'); VA.sfx('brilho', { vol: 0.6 }); } else { acertar(c, b, 13); larga(c, b); } fim(c, b, 1000);
    });
  };

  // ---------- quem sai da névoa ----------
  const balao = (c, f, mostra) => { if (f.bal) { f.bal.forEach((o) => o.destroy()); f.bal = null; } if (mostra) f.bal = [c.add.image(f.s.x, f.s.y - 62, 'k6_balao').setDepth(900002), c.add.image(f.s.x, f.s.y - 66, 'k6_' + f.quer + 'c').setDepth(900002.1)]; };
  const some = (o) => { ['s', 'olho', 'chao'].forEach((k) => { if (o[k]) { o[k].destroy(); o[k] = null; } }); if (o.bal) { o.bal.forEach((i) => i.destroy()); o.bal = null; } };
  // um lugar livre na praça, longe do herói, da névoa e dos outros
  const lugar = (c, b) => {
    const q = b.palco, p = c.player; let bom = null, nota = -1;
    for (let i = 0; i < 40; i++) { const x = q[0] + 40 + Math.random() * (q[2] - q[0] - 80), y = q[1] + 60 + Math.random() * (q[3] - q[1] - 80); if (!cabe(c, x, y) || Math.hypot(x - b.x, (y - b.y) * 1.3) < 92 || b.objs.some((o) => !o.usado && Math.hypot(o.x - x, o.y - y) < 48)) continue; const n = Math.min(140, Math.hypot(x - p.x, y - p.y), ...[...b.figs, ...b.calmos].map((f) => (f.s ? Math.hypot(f.s.x - x, f.s.y - y) * 1.5 : 999))); if (n > nota) { nota = n; bom = [x, y]; } }
    return bom || [(q[0] + q[2]) / 2, q[3] - 50];
  };
  const sai = (c, b, id) => {
    const d = GENTE[id], [x, y] = lugar(c, b), s = c.criarPersonagem(d.char, b.x, b.y - 6, 'down'); s.body.enable = false; s.setTint(0xb4acf4).setAlpha(0); const f = { id, quer: d.quer, s, t: TEMPO, fala: 900, vez: 0, errou: 0 }; b.figs.push(f); VA.sfx('surgir', { vol: 0.5 }); fumaca(c, b.x, b.y - 20, null, 14);
    c.tweens.add({ targets: s, x, y, alpha: 0.96, duration: 1100, ease: 'Sine.easeOut', onUpdate: () => s.active && s.setDepth(900001.5 + s.y / 10000), onComplete: () => { f.pronto = true; } }); return f;
  };
  const falta = (b, id) => !b.quebrado && b.roteiro[b.parte] && b.roteiro[b.parte].includes(id) && ![...b.figs, ...b.calmos].some((f) => f.id === id);
  const chama = (c, b) => { b.roteiro[b.parte].forEach((id, i) => c.time.delayedCall(700 + i * 900, () => { if (falta(b, id)) sai(c, b, id); })); };
  // as coisas voltam para o chão. mistura = a névoa troca todas de lugar
  const arruma = (c, b, mistura) => {
    if (mistura) { const l = b.objs.filter((o) => !o.usado), p = l.map((o) => [o.x, o.y]).sort(() => Math.random() - 0.5); l.forEach((o, i) => { [o.x, o.y] = p[i]; fumaca(c, o.x, o.y, null, 8); }); }
    b.objs.forEach((o) => { const on = !o.usado && b.leva !== o.k; o.img.setVisible(on).setPosition(o.x, o.y).setDepth(900001.2 + o.y / 10000); o.it.x = o.x; o.it.y = on ? o.y : -999; o.it.topo = o.y - 40; });
  };
  const larga = (c, b, quieto) => { if (!b.leva) return; const k = b.leva; b.leva = null; arruma(c, b); if (!quieto) { VA.sfx('esquiva', { vol: 0.5 }); C.flutuarNoJogador(`Caiu! ${maiu(COISA[k])} voltou para o chão`, '#c8c0e8'); } };
  // a pessoa acorda: ganha cor, e o chão em volta dela vira abrigo
  const acorda = (c, b, f, quieto) => {
    balao(c, f, false); if (f.olho) { f.olho.destroy(); f.olho = null; } b.figs = b.figs.filter((o) => o !== f); b.calmos.push(f); f.s.clearTint().setAlpha(1); f.chao = c.add.graphics().setDepth(0.58).setPosition(f.s.x, f.s.y);
    f.chao.fillStyle(OURO, 0.22).fillEllipse(0, 0, ABRIGO * 2, ABRIGO * 1.6).lineStyle(2, 0xfff0b0, 0.9).strokeEllipse(0, 0, ABRIGO * 2, ABRIGO * 1.6); if (quieto) return;
    VA.sfx('brilho'); VA.sfx('sino', { f: 523, vol: 0.5 }); fumaca(c, f.s.x, f.s.y - 14, [0xffe08a, 0xffffff, 0xfff4c8], 24); if (GENTE[f.id].certo) C.flutuar(c, f.s.x, f.s.y - 46, GENTE[f.id].certo, '#ffe8a8', true);
  };
  const acabar = (c, b) => { b.fimOk = true; b.pv = 1; b.figs.forEach(some); b.figs = []; const fl = C.flutuar; C.flutuar = () => {}; try { C.ferir(c, b, 1, '#ffe08a', 'heroi'); } finally { C.flutuar = fl; } C.flutuar(c, b.x, b.cy - 30, 'Em paz.', '#ffe8a8', true); };
  const fiapos = (c, b, n) => { const vivos = c.alvos.filter((a) => a.fiapo6 && !a.quebrado).length; for (let i = vivos; i < Math.min(3, n + 1); i++) { const w = i * 2.1 + Math.random(), x = b.x + Math.cos(w) * 80, y = b.y + 26 + Math.sin(w) * 30; if (!cabe(c, x, y)) continue; fumaca(c, x, y, null, 10); L.pequeno(c, 'fiapo', x, y, { clone: true, forte: 1.25 }).fiapo6 = true; } };
  const proxima = (c, b) => {
    b.parte++; b.falhas = 0; if (b.parte >= b.roteiro.length) return acabar(c, b); L.limpar(c); if (!b.gritando) { ir(b, 'pausa', 1600); b.prox = agoraDe(c) + 1700; } 
    if (b.parte === 2) c.time.delayedCall(500, () => { if (b.quebrado) return; larga(c, b, true); VA.sfx('esquiva'); arruma(c, b, true); C.flutuarNoJogador('A névoa trocou as coisas de lugar!', '#c8c0e8'); });
    if (b.parte === b.ultima) { b.leva = null; b.objs.forEach((o) => { o.usado = true; }); arruma(c, b); C.flutuar(c, b.x, b.cy - 70, 'Falta uma pessoa.', '#ffd0dc', true); } fiapos(c, b, b.parte); chama(c, b);
  };

  // ---------- o que o herói faz (as ações estão em js/ato2-cap6.js) ----------
  const deles = (c) => (c.alvos || []).find((o) => o.gente6 && !o.quebrado);
  L.pega6 = (c, i) => { const b = deles(c); if (!b) return false; const o = b.objs[i]; if (!o || o.usado) return true; larga(c, b, true); b.leva = o.k; arruma(c, b); VA.sfx('item'); C.flutuarNoJogador('Você pegou ' + COISA[o.k], '#ffe8c0'); return true; };
  L.entrega6 = (c, i) => {
    const b = deles(c); if (!b) return false; const f = b.figs[i]; if (!f || !f.pronto) return true;
    if (f.id === 'mae') {
      if (b.gritando) { C.flutuarNoJogador('Agora não! Corra para a luz!', '#ff9ac4'); return true; } f.passos = (f.passos || 0) + 1; VA.sfx('brilho', { vol: 0.6 }); b.dor = b.pv = Math.max(1, Math.round(b.dor - b.pvMax * 0.05)); if (f.passos >= 3) { acorda(c, b, f); proxima(c, b); return true; }
      C.flutuar(c, f.s.x, f.s.y - 48, ['Essa boneca...', 'Fui eu que costurei...'][f.passos - 1], '#ffe8a8', true); f.pronto = false; c.time.delayedCall(700, () => { if (b.quebrado || !f.s) return; const [x, y] = lugar(c, b); fumaca(c, f.s.x, f.s.y - 10, null, 12); c.tweens.add({ targets: f.s, x, y, duration: 1300, ease: 'Sine.easeInOut', onUpdate: () => f.s && f.s.setDepth(900001.5 + f.s.y / 10000), onComplete: () => { f.pronto = true; } }); b.ultGrito = -99999; }); return true;
    }
    if (!b.leva) { C.flutuarNoJogador('Você está de mãos vazias. Pegue uma coisa no chão', '#ffd0dc'); f.dica = true; return true; }
    if (b.leva === f.quer) { const o = b.objs.find((q) => q.k === b.leva); if (o) o.usado = true; b.leva = null; arruma(c, b); acorda(c, b, f); b.feitos++; b.dor = b.pv = Math.max(1, Math.round(b.pvMax * (1 - b.feitos / b.total))); if (b.roteiro[b.parte].every((id) => b.calmos.some((q) => q.id === id))) proxima(c, b); return true; }
    f.errou++; b.falhas++; VA.sfx('errou'); C.flutuar(c, f.s.x, f.s.y - 48, 'Isso não é meu!', '#ff9ac4', true); larga(c, b, true); aviso(c, { dono: b, x: f.s.x, y: f.s.y, r: 46, ms: 700, cor: 0xdc4c90, fim: (pegou, q) => { VA.sfx('vento', { vol: 0.6 }); poeira(c, q.x, q.y, 30); if (pegou) acertar(c, b, 7); } }); return true;
  };

  // objs = [{ x, y, k }] · palco = [x0, y0, x1, y1] · roteiro = quem sai em cada parte · calmos = quem já acordou antes: [[id, x, y]] · fica(lista) = recebe as pessoas no fim
  const monta = (cena, x, y, o) => {
    const a = chefe(cena, 'hp_ficaram', x, y, { nome: 'Os Que Ficaram', forte: 1.72, pv: 720, meio: 56, raio: 30, xp: 420, vel: 9, morte: ' ', poeira: [0xffe08a, 0xffffff, 0xb8b0e0], grito: 'NINGUÉM VEIO BUSCAR A GENTE!', perto: 120, pes: 0.95, semAjuda: true,
      golpes: [maos, correria, choro],
      filtra(c, b, dano, quem) { // bater não resolve: a dor volta
        if (b.fimOk) return dano; if (quem === 'grupo') return 0; const t = c.time.now;
        if (t > (b.avisoBate || 0)) { b.avisoBate = t + 1100; b.batidas++; b.dor = Math.min(b.pvMax, Math.round(b.dor + b.pvMax * 0.012)); C.flutuar(c, b.x, b.cy - 40, b.batidas > 3 && b.batidas % 2 ? 'Bater só aumenta a dor. Entregue o que eles pedem' : sorte(['Por quê?', 'Está doendo!', 'Para... por favor...']), '#ffd0dc', true); VA.sfx('vento', { vol: 0.4 }); if (b.batidas % 4 === 0 && b.est === 'anda' && !b.gritando && b.calmos.length) grita(c, b); } return 0;
      },
      sempre(c, b, dt) {
        const p = c.player; b.clock += dt; const T = b.clock / 1000; b.pv = b.dor; if (c.nuv6) c.nuv6.nivel(1 - (b.feitos / b.total) * 0.8); if (c.neb6 && c.mapaId === 'vila6') c.neb6.alvo = 1.5 - (b.feitos / b.total) * 0.9;
        if (!b.gritando && b.est === 'anda' && b.calmos.length && b.clock - b.ultGrito > (b.parte === b.ultima ? 11000 : 17000)) grita(c, b);
        if (VA.estado.pv < b.vidaHeroi - 1) larga(c, b); b.vidaHeroi = VA.estado.pv; // levou um golpe: o que estava na mão cai
        // cada pessoa fala, espera e cansa
        b.figs.slice().forEach((f, i) => {
          if (!f.s || !f.s.active) return; const d = GENTE[f.id], mae = f.id === 'mae'; f.t -= dt; f.fala -= dt; if (f.pronto && f.fala <= 0) { f.fala = 4600; C.flutuar(c, f.s.x, f.s.y - 86, d.voz[f.vez++ % d.voz.length], '#e4dcff', true); }
          const mostra = !!f.pronto && (mae || b.parte === 0 || f.errou > 0 || !!f.dica || b.falhas > 1 || (b.parte === 1 && f.t < TEMPO - 11000) || f.t < TEMPO - 20000); if (!!f.bal !== mostra) balao(c, f, mostra); if (f.bal) { const Y = Math.sin(T * 3 + i) * 2; f.bal[0].setPosition(f.s.x, f.s.y - 60 + Y); f.bal[1].setPosition(f.s.x, f.s.y - 65 + Y); }
          f.olho = f.olho && f.olho.active ? f.olho : c.add.graphics(); const r = 20 + Math.sin(T * 4 + i) * 2; f.olho.clear().setDepth(0.57).fillStyle(0x342a5c, 0.45).fillEllipse(f.s.x, f.s.y, r * 2.2, r * 1.3).lineStyle(2, f.t < 7000 && !mae ? 0xff9ac4 : 0xb8b0e0, 0.95).beginPath().arc(f.s.x, f.s.y, r + 4, -1.57, -1.57 + 6.283 * Math.max(0, mae ? 1 : f.t / TEMPO)).strokePath(); if (Math.random() < 0.05) fumaca(c, f.s.x, f.s.y - 6, null, 2);
          if (f.t <= 0 && !mae) { fumaca(c, f.s.x, f.s.y - 10, null, 16); some(f); b.figs = b.figs.filter((q) => q !== f); b.falhas++; b.dor = Math.min(b.pvMax, b.dor + Math.round(b.pvMax * 0.02)); C.flutuarNoJogador(`${maiu(d.quem)} voltou para a névoa`, '#c8c0e8'); c.time.delayedCall(2600, () => { if (falta(b, f.id)) sai(c, b, f.id); }); }
        });
        [0, 1].forEach((i) => { const f = b.figs[i], it = b.alvosF[i]; if (f && f.pronto && f.s) { it.x = f.s.x; it.y = f.s.y; it.topo = f.s.y - 36; it.rotulo = f.id === 'mae' ? 'Mostrar a boneca' : 'Entregar'; } else it.y = -999; });
        // o que está na mão do herói aparece em cima da cabeça dele
        const k = b.parte === b.ultima && b.figs.length ? 'boneca' : b.leva; if (k) { if (!b.mao || !b.mao.active) b.mao = c.add.image(0, 0, 'k6_' + k + 'c'); b.mao.setTexture('k6_' + k + 'c').setVisible(true).setPosition(p.x, p.y - 44 - (p.altura || 0) + Math.sin(T * 4) * 1.5).setDepth(900003); } else if (b.mao) b.mao.setVisible(false);
        // as coisas no chão brilham, e os abrigos piscam na hora do grito
        b.g = b.g && b.g.active ? b.g : c.add.graphics(); b.g.clear().setDepth(0.59); b.objs.forEach((q, i) => { if (!q.usado && b.leva !== q.k) b.g.fillStyle(0xffe08a, 0.2 + Math.sin(T * 3 + i) * 0.08).fillEllipse(q.x, q.y - 2, 46, 22); }); b.calmos.forEach((q) => { if (q.chao) q.chao.setAlpha(!b.gritando ? 0.55 : b.luzes.includes(q) ? 0.75 + Math.sin(T * 14) * 0.25 : 0.12); if (b.gritando && q.s && b.luzes.includes(q)) b.g.lineStyle(3, 0xffffff, 0.6 + Math.sin(T * 14) * 0.4).strokeEllipse(q.s.x, q.s.y, ABRIGO * 2 + 8, ABRIGO * 1.6 + 6); });
        // a seta e o objetivo dizem o próximo passo
        const f = b.figs.find((q) => q.pronto && q.quer === b.leva) || b.figs.find((q) => q.pronto), ajuda = b.parte === 0 || b.falhas > 1 || !!(f && f.errou), alvoO = f && b.objs.find((q) => q.k === f.quer && !q.usado), perto = (l) => l.slice().sort((m, n) => Math.hypot(m.x - p.x, m.y - p.y) - Math.hypot(n.x - p.x, n.y - p.y))[0];
        const guia = b.gritando ? 'Eles vão gritar! Corra para o círculo de luz que está piscando' : !f ? 'Desvie da névoa. Alguém vai sair dela para falar com você' : f.id === 'mae' ? `Chegue perto da mãe e mostre a boneca, sem atacar (${f.passos || 0}/3)` : b.leva ? `Você está com ${COISA[b.leva]}. Leve para quem precisa dela e aperte o botão de interagir` : ajuda ? `Pegue ${COISA[f.quer]} e leve para ${GENTE[f.id].quem}` : 'Escute o que eles dizem e pegue a coisa certa no chão';
        if (c.mapaId === 'vila6' && b.guia !== guia && !b.quebrado) { b.guia = guia; VA.ui.objetivo(guia); }
        const luzes = b.luzes.filter((q) => q.s).map((q) => ({ x: q.s.x, y: q.s.y - 44, texto: 'Aqui!' })), alvo = b.gritando ? (noAbrigo(b, p) || !luzes.length ? null : perto(luzes)) : f && f.id === 'mae' ? { x: f.s.x, y: f.s.y - 84, texto: 'Mostrar a boneca' } : ajuda && f ? (b.leva === f.quer ? { x: f.s.x, y: f.s.y - 84, texto: 'Entregar' } : alvoO ? { x: alvoO.x, y: alvoO.y - 40, texto: 'Pegar' } : null) : null; c.dicaLuta = alvo && !b.quebrado ? alvo : null;
      } });
    const it = (acao, X, Y, rotulo, raio) => { const i = { x: X, y: Y, raio, acao, topo: Y - 40, rotulo }; cena.interativos.push(i); return i; };
    Object.assign(a, { gente6: true, palco: o.palco, roteiro: o.roteiro, ultima: o.roteiro.length - 1, parte: 0, feitos: 0, total: o.roteiro.flat().filter((q) => q !== 'mae').length + 1.2, figs: [], calmos: [], luzes: [], leva: null, falhas: 0, batidas: 0, clock: 0, ultGrito: 0, gritos: 0, gritando: 0, vidaHeroi: VA.estado.pv, dor: a.pvMax, saia: 14 });
    a.objs = o.objs.map((q, i) => ({ ...q, img: cena.add.image(q.x, q.y, 'k6_' + q.k + 'c').setOrigin(0.5, 1), it: it('a6_pega' + i, q.x, q.y, 'Pegar', 30) })); a.alvosF = [0, 1].map((i) => it('a6_da' + i, 0, -999, 'Entregar', 36));
    (o.calmos || []).forEach(([id, X, Y]) => { const s = cena.criarPersonagem(GENTE[id].char, X, Y, 'down'); s.body.enable = false; s.setDepth(900001.5 + Y / 10000); acorda(cena, a, { id, s, quer: GENTE[id].quer }, true); }); arruma(cena, a); chama(cena, a); fiapos(cena, a, 0);
    const limpa = () => {
      olha.remove(); cena.dicaLuta = null; if (a.guia) VA.ui.objetivo(a.fimOk ? 'Fale com quem ficou' : VA.historia.objetivoAtual()); a.figs.forEach(some); if (o.fica && a.fimOk) o.fica(a.calmos); else a.calmos.forEach(some); a.objs.forEach((q) => q.img.destroy()); if (a.g) a.g.destroy(); if (a.mao) a.mao.destroy();
      cena.interativos = cena.interativos.filter((i) => !a.objs.some((q) => q.it === i) && !a.alvosF.includes(i)); cena.alvos.forEach((f) => { if (f.fiapo6 && !f.quebrado) { f.quebrado = true; f.img.destroy(); f.barra.destroy(); } });
    };
    const olha = cena.time.addEvent({ delay: 150, loop: true, callback: () => { if (a.quebrado || !cena.alvos.includes(a)) limpa(); } }); return a;
  };
  L.ficaram = (cena, x, y, o) => monta(cena, x, y, { roteiro: [['profa'], ['ferreiro', 'crianca'], ['avo', 'musico'], ['mae']], ...o });

  L.some6 = some;
})();
