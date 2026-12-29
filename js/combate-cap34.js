// VANAE — inimigos e chefes dos Capítulos 3 e 4.
// Todo golpe forte avisa antes: a área pintada no chão enche e só então acerta. Pular (Espaço) também salva.
(function () {
  const VA = window.VA;
  const C = VA.combate;
  const L = (VA.lutas34 = {});
  const agoraDe = (cena) => cena.time.now;
  const sorte = (a, b) => a + Math.random() * (b - a);

  // ---------- peças ----------
  function novo(cena, tex, x, y, o) {
    if (cena.mapaId === 'treino') { const q = VA.historia.areaTreino; x = Math.max(q.x0, Math.min(q.x1, x)); y = Math.max(q.y0, Math.min(q.y1, y)); } // sempre dentro do cercado
    const img = cena.add.image(x, y, tex, 0).setOrigin(0.5, o.pes || 0.93).setDepth(y).setAlpha(0);
    // aparece aos poucos (num objeto à parte: levar um golpe interrompe as animações da imagem)
    const surge = { k: 0 }; cena.tweens.add({ targets: surge, k: 1, duration: 500, onUpdate: () => { if (img.active && !a.quebrado) img.setAlpha(surge.k); } });
    const palha = cena.add.particles(0, 0, 'particula', { speed: { min: 20, max: 80 }, angle: { min: 0, max: 360 }, lifespan: { min: 300, max: 700 }, scale: { start: 1.3, end: 0 }, alpha: { start: 0.95, end: 0 }, tint: o.poeira || [0x7fa9a6, 0x48707a, 0xacd0c4], emitting: false }).setDepth(940000);
    const barra = cena.add.graphics().setDepth(950000).setVisible(false);
    const pv = o.clone ? 1 : C.vidaInimigo(cena, o.pv, o.chefe);
    const a = { img, x, y, cy: y - o.meio, meio: o.meio, raio: o.raio, pv, pvMax: pv, nome: o.nome, palha, barra, barraAte: 0, inimigo: true, xp: o.xp, vel: o.vel, dano: o.dano, fase: 0, proximoGolpe: 0, alerta: 900, textoMorte: o.morte, chefe: o.chefe, clone: o.clone, forte: o.forte, voa: o.voa, semAjuda: o.semAjuda, mover: o.mover, filtra: o.filtra, est: 'anda', t: 0, prox: agoraDe(cena) + sorte(900, 1800) };
    cena.alvos.push(a);
    return a;
  }
  // acerta o herói; "dano" vale só para este golpe
  function acertar(cena, a, dano) {
    if (cena.luta34 && cena.luta34.fim) return;
    if (cena.time.now < (cena.protegido34 || 0)) return;
    const antes = VA.estado.pv, d = a.dano;
    a.dano = (dano || d) * (a.forte || 1); // forte: chefe que bate mais que os anteriores
    C.golpeInimigo(cena, a);
    a.dano = d;
    if (VA.estado.pv < antes) cena.protegido34 = cena.time.now + 550; // depois de apanhar, um respiro
  }
  L.acertar = acertar;

  // aviso no chão: círculo (achatado) ou faixa; "fim" recebe se o herói estava dentro
  function aviso(cena, o) {
    o.g = cena.add.graphics().setDepth(0.6); o.idade = 0;
    (cena.avisos34 = cena.avisos34 || []).push(o);
    if (o.dono && o.dono.chefe) (o.dono.golpesA = (o.dono.golpesA || []).filter((g) => g.idade < g.ms)).push(o); // a animação do chefe olha quanto falta para o golpe
    return o;
  }
  L.aviso = aviso;
  function dentro(o, x, y) {
    if (o.r) return ((x - o.x) / o.r) ** 2 + ((y - o.y) / (o.r * 0.68)) ** 2 <= 1;
    const dx = x - o.x, dy = y - o.y, c = Math.cos(o.ang), s = Math.sin(o.ang), u = dx * c + dy * s, v = -dx * s + dy * c;
    return u > -6 && u < o.comp && Math.abs(v) < o.larg / 2 + 3;
  }
  function pintarAviso(o) {
    const g = o.g, k = Math.min(1, o.idade / o.ms), cor = o.cor || 0xff5a4c;
    g.clear();
    if (o.r) {
      g.fillStyle(cor, 0.16).fillEllipse(o.x, o.y, o.r * 2, o.r * 1.36); g.fillStyle(cor, 0.34).fillEllipse(o.x, o.y, o.r * 2 * k, o.r * 1.36 * k);
      g.lineStyle(1.5, cor, 0.9).strokeEllipse(o.x, o.y, o.r * 2, o.r * 1.36);
    } else {
      const c = Math.cos(o.ang), s = Math.sin(o.ang), h = o.larg / 2, q = (u, v) => ({ x: o.x + u * c - v * s, y: o.y + u * s + v * c });
      g.fillStyle(cor, 0.16).fillPoints([q(0, -h), q(o.comp, -h), q(o.comp, h), q(0, h)], true); g.fillStyle(cor, 0.34).fillPoints([q(0, -h), q(o.comp * k, -h), q(o.comp * k, h), q(0, h)], true);
      g.lineStyle(1.5, cor, 0.9).strokePoints([q(0, -h), q(o.comp, -h), q(o.comp, h), q(0, h)], true);
    }
  }
  // esfera de névoa que voa em linha reta
  L.orbe = function (cena, a, x, y, ang, vel) {
    const img = cena.add.image(x, y, 'orbe34').setDepth(y + 20);
    (cena.orbes34 = cena.orbes34 || []).push({ img, a, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, t: 0 });
  };
  function texturas(cena) {
    if (cena.textures.exists('orbe34')) return;
    const { c, g } = VA.desenho.tela(13, 13);
    VA.desenho.circulo(g, 6, 6, 6, '#3a2f7e'); VA.desenho.circulo(g, 6, 6, 5, '#7a5ce0'); VA.desenho.circulo(g, 6, 6, 3, '#b8a4ff'); VA.desenho.circulo(g, 5, 5, 1, '#ffffff');
    cena.textures.addCanvas('orbe34', c);
  }
  // a esfera existe desde o começo do jogo: chefe nenhum depende do mapa em que está (sem isto ela vira um quadrado preto)
  const registrarAntes = VA.registrarItens; VA.registrarItens = function (cena) { registrarAntes(cena); texturas(cena); };

  // roda todo quadro nos mapas novos (chamado por H.atualizar)
  // com pouca vida, o Thomas ou a Celeste curam o herói (uma vez por luta de chefe)
  function socorro(cena) {
    const l = cena.luta34, est = VA.estado; if (!l || l.fim || l.curou || !C.ajuda() || est.pv <= 0 || est.pv > est.pvMax * 0.35) return;
    const quem = VA.historia.companheiros().find((c) => c === 'templario' || c === 'paladina'); if (!quem) return; l.curou = true;
    const n = (cena.npcs || []).find((o) => o.dados.id === quem), mais = Math.round(est.pvMax * 0.4); est.pv = Math.min(est.pvMax, est.pv + mais); VA.sfx('cura');
    C.flutuarNoJogador('+' + mais, '#7dff8a'); if (n) C.flutuar(cena, n.x, n.y - 30, quem === 'templario' ? 'Curar Ferimentos!' : 'Cura com as Mãos!', '#ffe08a', true); VA.ui.atualizarHud(est, cena.def.nome);
  }
  L.atualizar = function (cena, dt, livre) {
    if (!livre) return;
    const p = cena.player; socorro(cena);
    if (cena.avisos34 && cena.avisos34.length) cena.avisos34 = cena.avisos34.filter((o) => {
      o.idade += dt;
      if (o.dono && o.dono.quebrado) { o.g.destroy(); return false; }
      if (o.idade < o.ms) { pintarAviso(o); return true; }
      o.g.destroy();
      { const d = dentro(o, p.x, p.y), ar = p.altura > 4; if (d && ar) VA.conquistas.marcar('pulos'); o.fim(d && !ar, o); }
      return false;
    });
    if (cena.orbes34 && cena.orbes34.length) cena.orbes34 = cena.orbes34.filter((o) => {
      const s = dt / 1000; o.t += dt; o.img.x += o.vx * s; o.img.y += o.vy * s; o.img.setDepth(o.img.y + 20).setScale(1 + Math.sin(o.t / 80) * 0.14);
      const bate = Math.hypot(o.img.x - p.x, o.img.y - (p.y - 10)) < 11 && !(p.altura > 4);
      if (bate) acertar(cena, o.a, o.a.danoOrbe || 4.5);
      if (bate || o.t > 4200) { o.img.destroy(); return false; }
      return true;
    });
  };
  L.limpar = function (cena) {
    (cena.avisos34 || []).forEach((o) => o.g.destroy()); (cena.orbes34 || []).forEach((o) => o.img.destroy());
    cena.avisos34 = []; cena.orbes34 = [];
  };

  // posição livre: não deixa o inimigo entrar na parede nem na água
  function cabe(cena, x, y) {
    for (const z of cena.solidos || []) if (Math.abs(x - z.x) < z.width / 2 + 4 && Math.abs(y - z.y) < z.height / 2 + 3) return false;
    if (!cena.def.m) { const q = cena.def.chao[Math.floor(y / 16)], k = q && q[Math.floor(x / 16)]; return k !== undefined && !VA.TILES_SOLIDOS.includes(k); } const l = cena.def.m && cena.def.m[Math.floor(y / 16)], c = l && l[Math.floor(x / 16)]; return c !== undefined && !VA.pintor.solido(c); }
  function anda(cena, a, dx, dy, dt, vel) {
    const d = Math.hypot(dx, dy) || 1, s = ((vel || a.vel) * dt) / 1000; let mx = dx / d, my = dy / d;
    for (const b of cena.alvos) { if (b === a || !b.inimigo || b.quebrado) continue; const ex = a.x - b.x, ey = a.y - b.y, e = Math.hypot(ex, ey) || 0.01, r = a.raio + b.raio + 2; if (e < r) { mx += (ex / e) * (r - e) / 8; my += (ey / e) * (r - e) / 8; } }
    const nx = a.x + mx * s, ny = a.y + my * s;
    if (!a.voa && !cabe(cena, nx, ny)) { // tem algo no caminho: contorna de lado
      a.lado = a.lado || (Math.random() < 0.5 ? 1 : -1); const lx = a.x - my * s * a.lado, ly = a.y + mx * s * a.lado;
      if (cabe(cena, lx, ly)) { a.x = lx; a.y = ly; return; } a.lado = -a.lado;
    }
    if (a.voa || cabe(cena, nx, a.y)) a.x = nx; if (a.voa || cabe(cena, a.x, ny)) a.y = ny;
  }
  function por(a, oy) { a.img.x = a.x; a.img.y = a.y + (oy || 0); a.cy = a.y - a.meio; a.img.setDepth(a.y); if (a.anim && VA.chefes) VA.chefes.tique(a); }
  // Vigia, Guardião e Afogado: vira para o herói (frente, lado ou costas) e mostra o quadro 0-6 (js/bichos.js)
  const encara = (a, dx, dy) => { [a.vis, a.esq] = VA.arte34.vistaDe(dx, dy); }, faz = (a, q) => (a.chefe && VA.chefes && VA.chefes.tem(a.img) ? VA.chefes.faz(a, q) : VA.bichos.pose(a.img, a.vis || 'f', q, a.esq));
  const ir = (a, est, ms) => { a.est = est; a.t = ms; };

  // ---------- Vigia de Pedra: estocada em linha ----------
  L.vigia = (cena, x, y, opc = {}) => novo(cena, 'c3_vigia', x, y, Object.assign({ nome: 'Vigia de Pedra', pv: 34, meio: 15, raio: 11, xp: 14, vel: 34, dano: 4.5, morte: 'Desmoronou!', pes: 0.92,
    mover(c, a, dt, livre) {
      a.fase += dt; por(a); if (!livre) return;
      const p = c.player, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy); a.t -= dt;
      if (a.est === 'anda') {
        encara(a, dx, dy); faz(a, d > 30 ? 1 + (Math.floor(a.fase / 150) % 4) : 0);
        if (d > 30) anda(c, a, dx, dy, dt); else if (agoraDe(c) > a.prox) {
          ir(a, 'prep', 620); faz(a, 5); VA.sfx('pesado', { vol: 0.35 });
          aviso(c, { dono: a, x: a.x, y: a.y - 3, ang: Math.atan2(dy, dx), comp: 46, larg: 16, ms: 620, fim: (pegou) => { faz(a, 6); VA.sfx('estocada', { vol: 0.6 }); if (pegou) acertar(c, a); ir(a, 'pausa', 500); } });
        }
      } else if (a.est === 'pausa' && a.t <= 0) { ir(a, 'anda', 0); a.prox = agoraDe(c) + sorte(700, 1400); }
    } }, opc));

  // ---------- Afogado da Névoa: flutua, mantém distância e joga uma esfera ----------
  L.espectro = (cena, x, y, opc = {}) => novo(cena, 'c4_espectro', x, y, Object.assign({ nome: 'Afogado da Névoa', voa: true, pv: 30, meio: 14, raio: 10, xp: 16, vel: 36, dano: 5.5, morte: 'Descansou!', pes: 1, poeira: [0xb8d8f0, 0x6a9ac8, 0xe8ffff],
    mover(c, a, dt, livre) {
      a.fase += dt; por(a, Math.sin(a.fase / 260) * 3); a.lanca = Math.max(0, (a.lanca || 0) - dt); faz(a, a.lanca > 260 ? 5 : a.lanca > 0 ? 6 : 1 + (Math.floor(a.fase / 170) % 4)); if (!livre) return;
      const p = c.player, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy); if (!a.lanca) encara(a, dx, dy);
      if (d > 92) anda(c, a, dx, dy, dt); else if (d < 44) anda(c, a, -dx, -dy, dt, 26);
      if (agoraDe(c) > a.prox && d < 170) { a.prox = agoraDe(c) + sorte(2200, 3400); a.lanca = 480; VA.sfx('sombrio', { vol: 0.25 }); c.time.delayedCall(220, () => { if (!a.quebrado) L.orbe(c, a, a.x, a.cy, Math.atan2(p.y - 10 - a.cy, p.x - a.x), 88); }); }
    } }, opc));

  // ---------- Chefe do Capítulo 3: Guardião de Pedra ----------
  L.guardiao = (cena, x, y, opc = {}) => novo(cena, 'c3_guardiao', x, y, Object.assign({ nome: 'Guardião de Pedra', chefe: true, pv: 190, meio: 38, raio: 24, xp: 90, vel: 26, dano: 7.5, morte: 'Adormeceu!', pes: 0.94,
    mover(c, a, dt, livre) {
      a.fase += dt; por(a); if (!livre) return;
      const p = c.player, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy), f2 = a.fase2; a.t -= dt;
      if (!a.fase2 && a.pv <= a.pvMax / 2) {
        a.fase2 = true; a.vel = 36; VA.sfx('furia'); C.flutuar(c, a.x, a.cy - 40, 'O templo treme!', '#ffb45c', true); c.cameras.main.shake(500, 0.004);
        if (!a.semAjuda) { L.vigia(c, a.x - 90, a.y + 30, { pv: 22 }); L.vigia(c, a.x + 90, a.y + 30, { pv: 22 }); }
      }
      if (a.est === 'anda') {
        a.casca = 0.75; encara(a, dx, dy); faz(a, d > 46 ? 1 + (Math.floor(a.fase / 230) % 4) : 0);
        if (d > 46) anda(c, a, dx, dy, dt);
        if (agoraDe(c) > a.prox) {
          if (d < 84 && a.ultimo !== 'pancada2') { // pancada: perto
            a.ultimo = a.ultimo === 'pancada' ? 'pancada2' : 'pancada'; const ms = f2 ? 780 : 980; ir(a, 'golpe', 9999); a.golpeTipo = 'forte'; faz(a, 5); VA.sfx('pesado', { vol: 0.6 });
            const k = Math.min(1, 40 / (d || 1));
            aviso(c, { dono: a, x: a.x + dx * k, y: a.y + dy * k, r: f2 ? 56 : 48, ms, fim: (pegou, o) => {
              faz(a, 6); VA.sfx('tremor', { vol: 0.5 }); c.cameras.main.shake(260, 0.006); poeira(c, o.x, o.y, o.r);
              if (pegou) acertar(c, a, 9.5);
              a.casca = 1.35; ir(a, 'aberto', f2 ? 1500 : 2000); C.flutuar(c, a.x, a.cy - 46, 'Aberto!', '#8ff4f0');
            } });
          } else { // chuva de pedras
            a.ultimo = 'pedras'; ir(a, 'chuva', 1900); a.golpeTipo = 'magia'; faz(a, 5); VA.sfx('tremor', { vol: 0.35 });
            const n = f2 ? 8 : 5; for (let i = 0; i < n; i++) c.time.delayedCall(i * 210, () => { if (a.quebrado) return; const m = i % 2 ? 0 : 1; if (m && a.est === 'chuva' && a.t > 420) VA.chefes.soltar(a); queda(c, a, p.x + (m ? 0 : sorte(-70, 70)), p.y + (m ? 0 : sorte(-50, 50))); });
          }
        }
      } else if (a.est === 'chuva' && a.t > 0 && a.t < 420) faz(a, 6);
      else if ((a.est === 'aberto' || a.est === 'chuva') && a.t <= 0) { ir(a, 'anda', 0); a.prox = agoraDe(c) + (f2 ? 900 : 1500); }
    } }, opc));
  function poeira(c, x, y, r) { const e = c.add.particles(0, 0, 'particula', { speed: { min: 20, max: 60 }, lifespan: 600, scale: { start: 1.6, end: 0 }, alpha: { start: 0.8, end: 0 }, tint: [0xacd0c4, 0x7fa9a6], emitting: false, emitZone: { type: 'edge', source: new Phaser.Geom.Ellipse(0, 0, r * 2, r * 1.3), quantity: 26 } }).setDepth(y); e.explode(26, x, y); c.time.delayedCall(900, () => e.destroy()); }
  function queda(c, a, x, y) {
    aviso(c, { dono: a, x, y, r: 17, ms: 950, fim: (pegou) => { VA.sfx('pesado', { vol: 0.35 }); poeira(c, x, y, 14); if (pegou) acertar(c, a, 5.5); } });
    const s = c.add.image(x, y - 170, 'c3_pedra').setOrigin(0.5, 0.8).setDepth(y + 60).setAlpha(0);
    c.tweens.add({ targets: s, y, alpha: 1, delay: 380, duration: 570, ease: 'Quad.easeIn', onComplete: () => c.tweens.add({ targets: s, alpha: 0, delay: 200, duration: 300, onComplete: () => s.destroy() }) });
  }

  // ---------- Chefe do Capítulo 4: o Carrasco ----------
  // folha de 39 quadros (frente, lado, costas): 0-1 parado, 2-5 anda, 6-7 ergue, 8 golpe, 9 cravado, 10 ferido, 11 de joelhos, 12 corrente
  const PES_CAR = VA.arte34.CARRASCO.pes, QC = VA.arte34.quadroCarrasco, VISTA = VA.arte34.vistaDe;
  const olha = (a, dx, dy) => { [a.vis, a.esq] = VISTA(dx, dy); };
  const pose = (a, q) => { if (a.img.active) QC(a.img, a.vis || 'f', q, a.esq); };
  const RODA = [['f', false], ['l', false], ['c', false], ['l', true]];
  // meia-lua clara que acompanha o machado no giro
  function meiaLua(c, a, r) {
    const g = c.add.graphics().setDepth(a.y + 2), k = { v: 0 };
    c.tweens.add({ targets: k, v: 1, duration: 560, onUpdate: () => { g.clear(); for (let i = 0; i < 14; i++) { const ang = k.v * 12.6 - i * 0.13; g.fillStyle(i < 3 ? 0xffffff : 0xffc0a0, (1 - i / 14) * 0.8).fillCircle(a.x + Math.cos(ang) * r, a.y - 14 + Math.sin(ang) * r * 0.62, 4 - i * 0.22); } }, onComplete: () => g.destroy() });
  }
  function trinca(c, x, y, r) { // o chão racha onde o machado cai
    const g = c.add.graphics().setDepth(0.7); g.lineStyle(2, 0x2a2438, 0.8);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; let px = x, py = y; g.beginPath(); g.moveTo(px, py); for (let k = 1; k < 4; k++) { px = x + Math.cos(a + (k % 2 ? 0.25 : -0.2)) * r * k / 3.4; py = y + Math.sin(a + (k % 2 ? 0.25 : -0.2)) * r * 0.65 * k / 3.4; g.lineTo(px, py); } g.strokePath(); }
    c.tweens.add({ targets: g, alpha: 0, delay: 2600, duration: 900, onComplete: () => g.destroy() });
  }
  L.carrasco = (cena, x, y, opc = {}) => { const chefao = novo(cena, 'c4_carrasco', x, y, Object.assign({ nome: 'O Carrasco', chefe: true, pv: 400, meio: 28, raio: 17, xp: 120, vel: 46, dano: 7.5, morte: 'Caiu!', pes: PES_CAR, poeira: [0x8a2a34, 0x4a3c52, 0xd03a44],
    mover(c, a, dt, livre) {
      a.fase += dt; por(a, a.alto || 0);
      if (a.pv < (a.pvVisto || a.pv)) a.dor = 170; a.pvVisto = a.pv; a.dor = Math.max(0, (a.dor || 0) - dt);
      const p = c.player, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1, t = agoraDe(c);
      if (!livre) { if (a.est === 'anda') { olha(a, dx, dy); pose(a, Math.floor(a.fase / 480) % 2); } return; }
      a.t -= dt;
      if (!a.fase2 && a.pv <= a.pvMax / 2 && a.est === 'anda') { a.fase2 = true; a.vel = 60; VA.sfx('furia'); C.flutuar(c, a.x, a.cy - 40, 'Chega de brincar.', '#ff7a5c', true); c.cameras.main.shake(260, 0.004); a.palha.explode(30, a.x, a.cy); }
      if (a.est === 'anda') {
        olha(a, dx, dy);
        if (d > 36) { anda(c, a, dx, dy, dt); pose(a, a.dor ? 10 : 2 + Math.floor(a.fase / (a.fase2 ? 105 : 140)) % 4); const passo = Math.floor(a.fase / (a.fase2 ? 210 : 280)); if (passo !== a.passo) { a.passo = passo; VA.sfx('pesado', { vol: 0.12 }); } }
        else pose(a, a.dor ? 10 : Math.floor(a.fase / 480) % 2);
        if (t > a.prox) escolher(c, a, dx, dy, d);
      } else if (a.est === 'ergue') pose(a, a.t > a.total * 0.45 ? 6 : 7);
      else if (a.est === 'corrente') pose(a, a.t > a.total * 0.4 ? 6 : 12);
      else if (a.est === 'gira') { const r = RODA[Math.floor(a.fase / 62) % 4]; a.vis = r[0]; a.esq = r[1]; pose(a, 8); if (a.t <= 0) { olha(a, dx, dy); pose(a, 9); ir(a, 'pausa', a.fase2 ? 650 : 900); } }
      else if (a.est === 'salto') { // voa até o círculo marcado
        const k = Math.min(1, 1 - a.t / a.total); a.x = a.sx + (a.ax - a.sx) * k; a.y = a.sy + (a.ay - a.sy) * k; a.alto = -Math.sin(k * Math.PI) * 54; pose(a, k < 0.7 ? 7 : 8);
        if (k >= 1) { a.alto = 0; ir(a, 'cravado', 9999); }
      } else if (a.est === 'pausa') { pose(a, a.t > (a.quieto || 0) ? 9 : a.dor ? 10 : Math.floor(a.fase / 300) % 2); if (a.t <= 0) { ir(a, 'anda', 0); a.prox = Math.max(a.prox, t + (a.fase2 ? 450 : 850)); } }
    } }, opc)); olha(chefao, -1, 0); pose(chefao, 0); return chefao; };
  const ergue = (a, est, ms) => { ir(a, est, ms); a.total = ms; };
  function descansa(a, ms, quieto) { a.quieto = quieto; ir(a, 'pausa', ms); }
  function escolher(c, a, dx, dy, d) {
    const p = c.player, sorteio = Math.random();
    if (d < 56 && a.fase2 && sorteio < 0.45) { // giro com o machado
      ergue(a, 'ergue', 780); VA.sfx('pesado', { vol: 0.5 });
      aviso(c, { dono: a, x: a.x, y: a.y, r: 58, ms: 780, fim: (pegou, o) => { ergue(a, 'gira', 560); meiaLua(c, a, 50); VA.sfx('balanco'); c.time.delayedCall(220, () => VA.sfx('balanco')); c.cameras.main.shake(260, 0.004); poeira(c, o.x, o.y, o.r); if (pegou) acertar(c, a, 8.5); } });
    } else if (d < 56) { // machadada
      const k = 28 / d; ergue(a, 'ergue', 660); VA.sfx('pesado', { vol: 0.5 });
      aviso(c, { dono: a, x: a.x + dx * k, y: a.y + dy * k, r: 33, ms: 660, fim: (pegou, o) => { pose(a, 8); ir(a, 'cravado', 9999); VA.sfx('balanco'); c.time.delayedCall(80, () => { if (!a.img.active || a.quebrado) return; pose(a, 9); c.cameras.main.shake(140, 0.005); trinca(c, o.x, o.y, 24); poeira(c, o.x, o.y, 24); descansa(a, a.fase2 ? 620 : 950, 260); }); if (pegou) acertar(c, a, 9.5); } });
    } else if (d < 190 && (d < 90 || sorteio < 0.55)) { // corrente: linha que puxa
      const ang = Math.atan2(dy, dx); ergue(a, 'corrente', 720); VA.sfx('gazua', { vol: 0.7 });
      aviso(c, { dono: a, x: a.x, y: a.y - 6, ang, comp: Math.min(180, d + 40), larg: 17, ms: 720, cor: 0xffc04c, fim: (pegou, o) => {
        pose(a, 12); ir(a, 'cravado', 9999); VA.sfx('estocada'); const g = c.add.graphics().setDepth(a.y + 30), n = Math.floor(o.comp / 6), k = { v: 0 };
        const elos = () => { g.clear(); const ate = k.v <= 1 ? k.v : 2 - k.v; for (let i = 0; i < n * ate; i++) { const u = 16 + (i * (o.comp - 16)) / n, x = o.x + Math.cos(ang) * u, y = o.y - 12 + Math.sin(ang) * u + (12 * i) / n; g.fillStyle(0x2a2438, 1).fillRect(x - 2, y - 2, 5, 4); g.fillStyle(i % 2 ? 0xd6e2ec : 0x6a7490, 1).fillRect(x - 1, y - 1, i % 2 ? 3 : 2, 2); } };
        c.tweens.add({ targets: k, v: 2, duration: 460, onUpdate: elos, onComplete: () => g.destroy() });
        if (pegou) { acertar(c, a, 5.5); const alvo = { x: a.x + Math.cos(ang) * 32, y: a.y + Math.sin(ang) * 32 }; if (cabe(c, alvo.x, alvo.y)) c.tweens.add({ targets: p, x: alvo.x, y: alvo.y, delay: 120, duration: 260, ease: 'Quad.easeIn', onUpdate: () => p.body && p.body.reset(p.x, p.y) }); a.prox = agoraDe(c) + 420; descansa(a, 420, 0); } else { descansa(a, 1200, 900); C.flutuar(c, a.x, a.cy - 40, 'Errou!', '#8ff4f0'); }
      } });
    } else if (d < 230) { // salto esmagador
      const ax = p.x, ay = p.y; if (!cabe(c, ax, ay)) { a.prox = agoraDe(c) + 300; return; }
      ergue(a, 'ergue', 420); VA.sfx('furia', { vol: 0.5 });
      c.time.delayedCall(420, () => { if (a.quebrado || a.est !== 'ergue') return; a.sx = a.x; a.sy = a.y; a.ax = ax; a.ay = ay; ergue(a, 'salto', 560); VA.sfx('balanco'); });
      aviso(c, { dono: a, x: ax, y: ay, r: 42, ms: 980, fim: (pegou, o) => { a.x = ax; a.y = ay; a.alto = 0; ir(a, 'cravado', 9999); pose(a, 9); VA.sfx('pesado'); c.cameras.main.shake(280, 0.007); trinca(c, o.x, o.y, 34); poeira(c, o.x, o.y, o.r); if (pegou) acertar(c, a, 9.5); descansa(a, a.fase2 ? 800 : 1200, 420); } });
    }
  }
  // o Carrasco fora da luta: anda e faz pose nas cenas
  L.atorCarrasco = function (cena, x, y) {
    const img = cena.add.image(x, y, 'c4_carrasco', 0).setOrigin(0.5, PES_CAR).setDepth(y), a = { img, x, y, vis: 'f', q: null, vivo: true, t: 0 };
    const tique = (_, dt) => { if (!img.active) { cena.events.off('update', tique); return; } a.t += dt; if (a.q === null) QC(img, a.vis, Math.floor(a.t / 480) % 2, a.esq); };
    cena.events.on('update', tique);
    a.pose = (q, vis, esq) => { a.q = q; if (vis) { a.vis = vis; a.esq = !!esq; } if (q !== null) QC(img, a.vis, q, a.esq); };
    a.andar = (x2, y2, vel) => new Promise((ok) => {
      const dx = x2 - img.x, dy = y2 - img.y, ms = (Math.hypot(dx, dy) / (vel || 40)) * 1000; [a.vis, a.esq] = VISTA(dx, dy); a.q = 2; let u = -1, s = -1;
      cena.tweens.add({ targets: img, x: x2, y: y2, duration: ms, onUpdate: () => { const f = Math.floor(a.t / 150) % 4; if (f !== u) { u = f; QC(img, a.vis, 2 + f, a.esq); } const k = Math.floor(a.t / 300); if (k !== s) { s = k; VA.sfx('pesado', { vol: 0.2 }); } img.setDepth(img.y); }, onComplete: () => { a.q = null; ok(); } });
    });
    return a;
  };
  // ---------- Chefe final: o Encapuzado ----------
  // some e reaparece, joga esferas de névoa e se divide; o Troy late para o verdadeiro
  const LUGARES = [[456, 256], [330, 290], [582, 290], [390, 350], [520, 350], [456, 290], [280, 240], [630, 240]];
  L.lugaresEnc = LUGARES;
  const some = (c, a, x, y) => { a.palha.explode(18, a.x, a.cy); a.x = x; a.y = y; a.cy = y - a.meio; a.palha.explode(18, x, a.cy); por(a); };
  function rajada(c, a, n, leque, vel) { const p = c.player, base = Math.atan2(p.y - 10 - a.cy, p.x - a.x); for (let i = 0; i < n; i++) L.orbe(c, a, a.x, a.cy, base + (leque >= 6 ? (i * leque) / n : (i - (n - 1) / 2) * (leque / n)), vel); }
  const CAPUZ = { nome: 'O Encapuzado', meio: 13, raio: 11, vel: 30, dano: 7.5, pes: 0.92, poeira: [0x3a2f7e, 0x7a5ce0, 0xb8a4ff], morte: 'Recuou!' };
  L.encapuzado = (cena, x, y, opc = {}) => { texturas(cena); const a = novo(cena, 'char_encapuzado', x, y, Object.assign({}, CAPUZ, { chefe: true, pv: 240, xp: 200,
    mover(c, a, dt, livre) {
      a.fase += dt; por(a, Math.sin(a.fase / 300) * 2 - 2); if (!livre) return;
      const p = c.player, dx = p.x - a.x, dy = p.y - a.y, t = agoraDe(c); a.t -= dt; a.img.setFrame(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 4 : 8) : dy < 0 ? 12 : 0);
      const clones = c.alvos.filter((b) => b.clone && !b.quebrado);
      if (!a.fase2 && a.pv <= a.pvMax / 2) { a.fase2 = true; VA.sfx('sombrio'); C.flutuar(c, a.x, a.cy - 24, 'Vocês não entendem!', '#b8a4ff', true); if (!a.semAjuda) { L.espectro(c, 330, 230); L.espectro(c, 582, 230); } }
      if (clones.length) { if (t > (a.late || 0)) { a.late = t + 1500; latir(c, a); } } else if (t > (a.proxClone || (a.proxClone = t + 9000))) { a.proxClone = t + 17000; dividir(c, a); return; }
      if (t > a.prox) {
        a.passo = ((a.passo || 0) + 1) % 3; a.prox = t + (a.fase2 ? 1500 : 2000);
        if (a.passo === 0) { const l = LUGARES.filter(([x, y]) => Math.hypot(x - p.x, y - p.y) > 60); some(c, a, ...l[(Math.random() * l.length) | 0]); VA.sfx('esquiva'); }
        else if (a.passo === 1) { c.tweens.add({ targets: a.img, scaleY: 1.15, duration: 200, yoyo: true }); VA.sfx('sombrio', { vol: 0.35 }); rajada(c, a, a.fase2 ? 5 : 3, 1.1, 104); }
        else if (a.fase2 && !clones.length) { rajada(c, a, 12, 6.283, 74); VA.sfx('sombrio', { vol: 0.35 }); }
        else aviso(c, { dono: a, x: p.x, y: p.y, r: 28, ms: 860, cor: 0x9a7cf0, fim: (pegou, o) => { poeira(c, o.x, o.y, o.r); VA.sfx('gelo', { vol: 0.5 }); if (pegou) acertar(c, a, 7.5); } });
      }
    } }, opc)); a.danoOrbe = 6.5; return a; };
  function dividir(c, a) {
    VA.sfx('invocar'); const l = LUGARES.slice(0, 5).sort(() => Math.random() - 0.5); some(c, a, ...l[0]); a.prox = agoraDe(c) + 1600; a.late = agoraDe(c) + 500;
    for (let i = 1; i < 4; i++) {
      const b = novo(c, 'char_encapuzado', l[i][0], l[i][1], Object.assign({}, CAPUZ, { clone: true, pv: 1, xp: 0, morte: 'Era névoa!', mover(c2, k, dt, livre) { k.fase += dt; por(k, Math.sin(k.fase / 300) * 2 - 2); k.img.setFrame(0); if (livre && agoraDe(c2) > k.prox) { k.prox = agoraDe(c2) + sorte(2600, 3800); rajada(c2, k, 1, 0, 92); } } }));
      b.danoOrbe = 3.5; b.prox = agoraDe(c) + sorte(1200, 2600);
    }
    C.flutuar(c, a.x, a.cy - 60, 'Qual deles?', '#b8a4ff', true);
  }
  function latir(c, a) {
    VA.sfx('latido', { vol: 0.8 }); C.flutuar(c, a.x + 4, a.cy - 18, 'AU!', '#ffe08a', true);
    if (c.troy) { c.troy.fixo34 = { x: a.x + 20, y: a.y + 8 }; }
  }

  // ---------- quem cuida da luta ----------
  // resolve quando todos os inimigos (menos os clones) caem; se o herói desmaia, o grupo o levanta
  L.lutar = function (cena, criar, opc = {}) {
    texturas(cena);
    return new Promise((res) => {
      cena.luta34 = { res, volta: opc.volta };
      cena.lutando = true;
      criar(cena);
    });
  };
  L.derrotado = function (cena) {
    const l = cena.luta34;
    if (!l || l.fim) return;
    if (cena.alvos.some((a) => a.inimigo && !a.quebrado && !a.clone)) return;
    l.fim = true;
    cena.alvos.forEach((a) => { if (a.clone && !a.quebrado) { a.quebrado = true; a.barra.setVisible(false); a.palha.explode(12, a.x, a.cy); cena.tweens.add({ targets: a.img, alpha: 0, duration: 300, onComplete: () => a.img.destroy() }); } });
    L.limpar(cena); VA.ui.chefe(null); cena.lutando = false;
    if (cena.troy) cena.troy.fixo34 = null;
    (cena.orbesXp || []).forEach((o) => { o.puxada = true; o.nasce = cena.time.now; }); // o XP da luta vem todo até o herói
    cena.time.delayedCall(1300, async () => { try { await VA.premios.soltar(cena); } catch (e) { VA.mostrarErro(e, 'premios'); } cena.luta34 = null; l.res(); }); // o prêmio do chefe cai antes de a história seguir
  };
  L.desmaio = function (cena) {
    if (cena.levantando34) return;
    cena.levantando34 = true;
    const est = VA.estado, p = cena.player, l = cena.luta34;
    cena.travado = true; L.limpar(cena);
    cena.cameras.main.flash(400, 90, 10, 40); cena.parar(p); p.setAngle(-90);
    cena.alvos.forEach((a) => { if (a.inimigo && a.mover && !a.quebrado) { a.est = 'anda'; a.t = 0; a.alto = 0; a.prox = cena.time.now + 2600; } });
    const ch = cena.alvos.find((a) => a.chefe && !a.quebrado);
    if (ch) ch.pv = Math.min(ch.pvMax, ch.pv + Math.round(ch.pvMax * 0.05));
    setTimeout(() => {
      if (!p.active) return;
      p.setAngle(0); est.pv = Math.ceil(est.pvMax * 0.85); if (l) l.curou = false; est.estamina = 100;
      if (l && l.volta) { p.setPosition(l.volta.x, l.volta.y); p.body.reset(l.volta.x, l.volta.y); }
      const quem = VA.historia.companheiros(), c = quem[(Math.random() * quem.length) | 0];
      VA.sfx('cura'); C.flutuarNoJogador('De pé!', '#7dff8a'); VA.ui.aviso(c ? `${VA.CLASSES[c].curto} levanta você. A luta continua!` : 'Você se levanta. A luta continua!'); VA.ui.atualizarHud(est, cena.def.nome);
      cena.protegido34 = cena.time.now + 2500; cena.tweens.add({ targets: p, alpha: 0.35, duration: 180, yoyo: true, repeat: 6, onComplete: () => p.setAlpha(1) });
      cena.travado = false; cena.levantando34 = false;
    }, 1100);
  };
  L.kit = { novo, anda, por, cabe, ir, poeira, agoraDe, sorte }; // usado pelos inimigos dos atos (js/adega.js)
})();
