// VANAE — combate: ataques com as armas, golpes dos inimigos, números de dano e o espantalho. A conta do dano fica em js/habilidades.js.
(function () {
  const VA = window.VA;
  const C = (VA.combate = {});
  const VETOR = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
  const ANGULO = { right: 0, down: 90, left: 180, up: -90 };
  const RECARGA = { corte: 360, impacto: 520, perfurar: 420, distancia: 750 };
  const ALCANCE = { corte: 20, impacto: 20, perfurar: 28, distancia: 170 };

  // dificuldade (Ajustes). vida e dano: dos inimigos · grupo: força dos companheiros · recarga: tempo entre golpes
  const DIFICULDADES = {
    facil: { vida: 1.1, dano: 0.7, grupo: 0.6, recarga: 1.25 },
    medio: { vida: 1.55, dano: 1, grupo: 0.45, recarga: 1 },
    dificil: { vida: 2.05, dano: 1.35, grupo: 0.38, recarga: 0.8 },
  };
  C.dificuldade = () => DIFICULDADES[(VA.opcoes && VA.opcoes.dificuldade) || 'medio'] || DIFICULDADES.medio;
  // "Ajuda do grupo" (Ajustes): desligada, os companheiros e o Troy ficam longe da luta e ninguém cura o herói
  // No campo de treino o grupo nunca ajuda, seja qual for o ajuste
  C.noTreino = () => !!VA.cena && VA.cena.mapaId === 'treino';
  C.ajuda = () => !C.noTreino() && (!VA.opcoes || VA.opcoes.ajudaGrupo !== false);
  // sozinho, os inimigos têm menos vida e batem um pouco menos
  const sozinho = (cena) => !C.ajuda() || !(cena.npcs || []).some((n) => n.grupo && n.lutar && n.active);
  // vida extra dos chefes: [no Prólogo, do Ato I em diante]. Para as lutas durarem mais ou menos, é só mudar aqui
  const VIDA_CHEFE = [1.7, 2];
  const doChefe = () => VIDA_CHEFE[VA.estado && VA.estado.flags && VA.estado.flags.prologo ? 1 : 0];
  C.vidaInimigo = (cena, pv, chefe) => Math.max(1, Math.round(pv * (chefe ? doChefe() : 1) * C.dificuldade().vida * VA.hab.fase()[0] * (sozinho(cena) ? (chefe ? 0.8 : 0.85) : 1)));
  // o inimigo foge correndo (ex.: quando o chefe cai), para longe de (ox, oy)
  C.fugir = function (cena, b, ox, oy) {
    if (b.quebrado) return;
    b.quebrado = true;
    b.fugiu = true;
    b.barra.setVisible(false);
    if (b.mira) b.mira.destroy();
    if (b.tintTween) { b.tintTween.stop(); b.tintTween = null; }
    cena.tweens.getTweensOf(b.img).forEach((tw) => tw.stop());
    b.img.clearTint().setAngle(0).setScale(b.escala || 1);
    const dx = b.x - ox, dy = b.y - oy, d = Math.hypot(dx, dy) || 1;
    const fx = b.x + (dx / d) * 240, fy = b.y + (dy / d) * 240;
    C.flutuar(cena, b.x, (b.cy || b.y) - 12, '?!', '#e8e0f0');
    const tex = b.tex || null;
    const lpc = !!(tex && b.lobo && VA.loboLpc);
    if (lpc) virarLobo(b, dx, dy); else if (tex) b.img.setFlipX(dx < 0);
    let t = 0;
    cena.time.delayedCall(Math.random() * 250, () => {
      cena.tweens.add({
        targets: b.img, x: fx, y: fy, duration: 1300, ease: 'Quad.easeIn',
        onUpdate: () => {
          t++;
          if (lpc) quadroLobo(b, 'correr', Math.floor(t / 3) % 5);
          else if (tex) b.img.setTexture(tex + (Math.floor(t / 5) % 2 ? '_1' : '_0'));
          b.img.setDepth(b.img.y);
        },
      });
      cena.tweens.add({ targets: b.img, alpha: 0, delay: 900, duration: 400, onComplete: () => b.img.destroy() });
    });
  };

  // ---------- números flutuantes ----------
  C.flutuar = function (cena, x, y, txt, cor, grande) {
    const t = cena.add.text(x, y, String(txt), {
      fontFamily: '"Jersey 10", "Pixelify Sans", monospace', fontSize: grande ? '13px' : '10px',
      color: cor || '#ffffff', stroke: '#120a1a', strokeThickness: 3, resolution: 4,
    }).setOrigin(0.5, 1).setDepth(950000);
    cena.tweens.add({ targets: t, y: y - (grande ? 22 : 16), x: x + (Math.random() * 10 - 5), duration: 300, ease: 'Back.easeOut' });
    cena.tweens.add({ targets: t, alpha: 0, delay: grande ? 900 : 600, duration: 400, onComplete: () => t.destroy() });
  };
  C.flutuarNoJogador = function (txt, cor) {
    const c = VA.cena;
    if (c && c.player) C.flutuar(c, c.player.x, c.player.y - 26, txt, cor);
  };

  // ---------- início da cena ----------
  C.iniciar = function (cena) {
    cena.alvos = [];
    cena.projeteis = [];
    cena.recargaAte = 0;
    cena.pedidoAtaque = null;
    cena.ultimoGolpeSofrido = 0;
    cena.contorno = null; // recriado na nova cena (as imagens antigas morreram com a cena anterior)
    (cena.def.alvos || []).forEach((a) => { if (a.tipo === 'espantalho') criarEspantalho(cena, a.x, a.y); });

    cena.input.mouse && cena.input.mouse.disableContextMenu();
    // dedo na tela não ataca: no toque existe o botão da espada (js/controles.js)
    cena.input.on('pointerdown', (ptr) => { if (!ptr.wasTouch && ptr.leftButtonDown()) cena.pedidoAtaque = { x: ptr.worldX, y: ptr.worldY }; });
  };

  function criarEspantalho(cena, x, y) {
    const img = cena.criarObjeto({ tex: 'espantalho', x, y, solido: [8, 5], acao: 'espantalho', raio: 18 });
    const palha = cena.add.particles(0, 0, 'palha', {
      speed: { min: 30, max: 90 }, angle: { min: 200, max: 340 }, gravityY: 220,
      lifespan: { min: 400, max: 800 }, rotate: { min: 0, max: 360 }, alpha: { start: 1, end: 0 }, emitting: false,
    }).setDepth(y + 1);
    const barra = cena.add.graphics().setDepth(950000).setVisible(false);
    cena.alvos.push({ img, x, y, cy: y - 18, raio: 11, pv: 60, pvMax: 60, nome: 'Espantalho', palha, barra, barraAte: 0 });
  }

  // quadros da sombra (js/bichos.js): flutua sempre; golpe e surgir passam por cima e voltam sozinhos
  function quadroSombra(a, anim, i) { const k = `sombra|${a.vis === 'l' || a.vis === 'c' ? a.vis + '|' : ''}${anim}|${i}`; if (!a.img.active || !a.img.scene.textures.exists(k)) return false; if (a.img.texture.key !== k) a.img.setTexture(k); return true; }
  function animarSombra(a, dt) {
    a.idade = (a.idade || 0) + dt; if (a.golpeT !== undefined) a.golpeT += dt;
    if (a.idade < 540) quadroSombra(a, 'some', 5 - Math.floor(a.idade / 90)); // surge da fumaça
    else if (a.golpeT < 425) quadroSombra(a, 'golpe', Math.floor(a.golpeT / 85));
    else quadroSombra(a, 'flutua', Math.floor((a.idade + a.fase0) / 130) % 8);
  }

  // ---------- inimigos: sombras da névoa ----------
  // flutuam até o jogador, batem ao encostar e somem ao morrer (não voltam)
  C.criarSombra = function (cena, x, y, opc = {}) {
    const img = cena.add.image(x, y, 'sombra').setOrigin(0.5, 1).setDepth(y).setAlpha(0);
    cena.tweens.add({ targets: img, alpha: 0.92, duration: 600 });
    const palha = cena.add.particles(0, 0, 'particula', {
      speed: { min: 20, max: 70 }, angle: { min: 0, max: 360 }, lifespan: { min: 300, max: 700 },
      scale: { start: 1.2, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0x1a0a26, 0x4a2470, 0x8a50c0], emitting: false,
    }).setDepth(900);
    const barra = cena.add.graphics().setDepth(950000).setVisible(false);
    const pvS = C.vidaInimigo(cena, opc.pv || 14);
    const a = {
      img, x, y, cy: y - 11, raio: 9, pv: pvS, pvMax: pvS,
      nome: 'Sombra da Névoa', palha, barra, barraAte: 0, inimigo: true, xp: opc.xp || 8,
      vel: opc.vel || 26, dano: opc.dano || 2.5, fase: Math.random() * 6, proximoGolpe: 0, alerta: opc.alerta || 150, sombra: true, fase0: Math.random() * 1000,
    };
    cena.alvos.push(a);
    return a;
  };

  // ---------- Lobos da Névoa (Capítulo 2) ----------
  // Correm até o herói, param, se abaixam (aviso: "!" e tremida) e dão um BOTE em linha reta.
  // Dá para sair da frente, pular ou se abaixar (menos dano). Depois do bote, recuam um pouco.
  C.criarLobo = function (cena, x, y, opc = {}) {
    const alfa = !!opc.alfa;
    const tex = alfa ? 'lobo_alfa' : 'lobo';
    const esc = opc.escala || 1;
    const img = cena.add.image(x, y, tex + '_0').setOrigin(0.5, 1).setDepth(y).setAlpha(0).setScale(esc);
    cena.tweens.add({ targets: img, alpha: 1, duration: 400 });
    const palha = cena.add.particles(0, 0, 'particula', {
      speed: { min: 20, max: 70 }, angle: { min: 0, max: 360 }, lifespan: { min: 300, max: 700 },
      scale: { start: 1.2, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0x4a2470, 0x8a50c0, 0x6a6a78], emitting: false,
    }).setDepth(900);
    const barra = cena.add.graphics().setDepth(950000).setVisible(false);
    const pvL = C.vidaInimigo(cena, opc.pv || 18, opc.chefe);
    const a = {
      img, x, y, cy: y - (alfa ? 12 : 8) * esc, raio: (alfa ? 13 : 10) * esc, pv: pvL, pvMax: pvL,
      nome: opc.nome || 'Lobo da Névoa', palha, barra, barraAte: 0, inimigo: true, lobo: true, tex, xp: opc.xp || 12,
      vel: opc.vel || 58, dano: opc.dano || 3.5, lider: !!opc.lider, proximoGolpe: cena.time.now + 600 + Math.random() * 900,
      alerta: opc.alerta || 420, escala: esc, estado: 'perseguir', t: 0, passo: 0, alvoBote: null, textoMorte: 'Libertado!',
      tPrep: opc.tPrep || 480, tBote: opc.tBote || 300, velBote: opc.velBote || 230,
    };
    // chefe (Lobo-Alfa): uiva chamando a matilha, investida com linha de aviso no chão e fúria na metade da vida
    if (opc.chefe) {
      a.chefe = true;
      a.aoUivar = opc.aoUivar;
      a.proximoUivo = cena.time.now + 8000;
      a.mira = cena.add.graphics().setDepth(2);
      a.textoMorte = 'A névoa saiu!';
    }
    cena.alvos.push(a);
    return a;
  };

  // comportamento só do chefe; devolve true quando ele está uivando (não anda)
  function chefe(cena, a, dt) {
    const agora = cena.time.now;
    if (!a.fase2 && a.pv <= a.pvMax / 2) {
      a.fase2 = true;
      a.vel *= 1.35; a.tPrep = 520; a.velBote = 360;
      C.flutuar(cena, a.x, a.cy - 22, 'FÚRIA!', '#ff4a5a', true);
      VA.sfx('furia');
      cena.cameras.main.shake(300, 0.0018);
      a.estado = 'uivar'; a.t = 0; a.uivou = false;
    }
    if (a.estado === 'perseguir' && agora > a.proximoUivo) { a.estado = 'uivar'; a.t = 0; a.uivou = false; }
    if (a.estado === 'preparar') {
      // linha vermelha no chão: o caminho da investida
      const bx = a.alvoBote.x - a.x, by = a.alvoBote.y - a.y, bd = Math.hypot(bx, by) || 1;
      const alcance = (a.velBote * a.tBote) / 1000;
      a.mira.clear();
      a.mira.lineStyle(10, 0xff3040, 0.18 + 0.25 * Math.min(1, a.t / a.tPrep));
      a.mira.lineBetween(a.x, a.y - 3, a.x + (bx / bd) * alcance, a.y - 3 + (by / bd) * alcance);
    } else a.mira.clear();
    if (a.estado !== 'uivar') return false;
    a.img.setTint(0xc080ff);
    a.img.x = a.x;
    // ergue a cabeça, segura o uivo e abaixa de novo
    quadroLobo(a, 'uivar', a.t < 900 ? Math.min(3, Math.floor(a.t / 110)) : Math.max(0, 3 - Math.floor((a.t - 900) / 90)));
    if (!a.uivou && a.t > 300) {
      a.uivou = true;
      C.flutuar(cena, a.x, a.cy - 24, 'AUUUUUU!', '#c8a0ff', true);
      VA.sfx('uivo');
      cena.cameras.main.shake(450, 0.0015);
      a.palha.explode(24, a.x, a.cy);
      if (a.aoUivar) a.aoUivar(cena, a);
    }
    if (a.t > 1200) {
      a.img.clearTint();
      a.estado = 'perseguir'; a.t = 0;
      a.proximoUivo = agora + (a.fase2 ? 9000 : 13000);
      a.proximoGolpe = agora + 600;
    }
    return true;
  }

  // ---------- quadros do lobo LPC (4 direções; ver montarLobos em arte.js) ----------
  // vira o lobo para (fx, fy): de lado quando o movimento é mais horizontal, senão frente/costas
  function virarLobo(a, fx, fy) {
    if (Math.abs(fx) < 0.01 && Math.abs(fy) < 0.01) return;
    a.dirLobo = Math.abs(fx) >= Math.abs(fy) * 0.9 ? (fx < 0 ? 'e' : 'd') : (fy < 0 ? 'c' : 'b');
  }
  function quadroLobo(a, anim, i) {
    if (!VA.loboLpc || !a.img.active) return false;
    const k = `${a.tex}|${a.dirLobo || 'd'}|${anim}|${i}`;
    if (!a.img.scene.textures.exists(k)) return false;
    if (a.img.texture.key !== k) a.img.setTexture(k);
    a.img.setFlipX(false);
    return true;
  }
  C.quadroLobo = quadroLobo;

  // o corpo do lobo (as patas e as laterais) cabe nesse ponto sem encostar em tile sólido?
  function livreParaLobo(cena, a, x, y) {
    if (!cena.layer) return true;
    const lx = 6 * (a.escala || 1), ly = 3 * (a.escala || 1);
    const pontos = [[x - lx, y - 1], [x + lx, y - 1], [x, y - ly - 2], [x - lx, y - ly - 2], [x + lx, y - ly - 2]];
    for (const [px, py] of pontos) {
      const t = cena.layer.getTileAtWorldXY(px, py);
      if (!t || t.collides) return false;
    }
    // objetos sólidos (cercas, paliçadas, barris...): o lobo também não atravessa.
    // Caixa inteira dos pés do lobo, não pontos: uma cerca tem só 4 px e passaria entre eles
    const x0 = x - lx, x1 = x + lx, y0 = y - ly - 2, y1 = y - 1;
    for (const z of cena.solidos || []) {
      const b = z.body;
      if (b && x1 > b.x && x0 < b.x + b.width && y1 > b.y && y0 < b.y + b.height) return false;
    }
    return true;
  }

  function moverLobo(cena, a, dt, livre) {
    const p = cena.player, agora = cena.time.now;
    a.img.setDepth(a.y);
    if (!livre) return;
    const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 0.01;
    let mx = 0, my = 0, vel = a.vel;
    a.t += dt;
    if (a.chefe && chefe(cena, a, dt)) return;
    if (a.estado === 'perseguir') {
      if (d < a.alerta) {
        // chega até ~30 px e dá voltas devagar em volta do herói
        if (d > 34) { mx = dx / d; my = dy / d; }
        else { mx = -dy / d * 0.5; my = dx / d * 0.5; vel = a.vel * 0.6; }
        if (d < (a.chefe ? 90 : 52) && agora > a.proximoGolpe) {
          a.estado = 'preparar'; a.t = 0;
          a.alvoBote = { x: p.x, y: p.y };
          C.flutuar(cena, a.x, a.cy - 14, '!', '#ff6a7a', true);
          VA.sfx('rosnado');
          a.img.setTint(0xd8a0ff);
        }
      }
    } else if (a.estado === 'preparar') {
      // se abaixa e treme: é o aviso do bote
      a.img.x = a.x + (Math.random() < 0.5 ? -1 : 1);
      a.img.setScale(1.08 * a.escala, 0.86 * a.escala);
      if (a.t > a.tPrep) {
        a.estado = 'bote'; a.t = 0; a.mordeu = false;
        a.img.clearTint(); a.img.setScale(a.escala);
        const bx = a.alvoBote.x - a.x, by = a.alvoBote.y - a.y, bd = Math.hypot(bx, by) || 1;
        a.boteDir = { x: bx / bd, y: by / bd };
      }
    } else if (a.estado === 'bote') {
      mx = a.boteDir.x; my = a.boteDir.y; vel = a.velBote;
      if (!a.mordeu && d < 15) { a.mordeu = true; golpeInimigo(cena, a); }
      if (a.t > a.tBote) { a.estado = 'recuar'; a.t = 0; a.proximoGolpe = agora + (1700 + Math.random() * 1100) * C.dificuldade().recarga; }
    } else if (a.estado === 'recuar') {
      mx = -dx / d; my = -dy / d; vel = a.vel * 0.7;
      if (a.t > 420) { a.estado = 'perseguir'; a.t = 0; }
    }
    // não se amontoam
    for (const b of cena.alvos) {
      if (b === a || !b.inimigo || b.quebrado) continue;
      const ex = a.x - b.x, ey = a.y - b.y, e = Math.hypot(ex, ey) || 0.01;
      if (e < 18) { mx += (ex / e) * (18 - e) / 9; my += (ey / e) * (18 - e) / 9; }
    }
    if (mx || my) {
      const s = (vel * dt) / 1000;
      // não entra em parede/rocha/água: tenta andar nos dois eixos, senão só em um; o bote para na parede
      const nx = Phaser.Math.Clamp(a.x + mx * s, 8, cena.W - 8), ny = Phaser.Math.Clamp(a.y + my * s, 16, cena.H - 4);
      if (livreParaLobo(cena, a, nx, ny)) { a.x = nx; a.y = ny; }
      else if (livreParaLobo(cena, a, nx, a.y)) a.x = nx;
      else if (livreParaLobo(cena, a, a.x, ny)) a.y = ny;
      else if (a.estado === 'bote') { a.estado = 'recuar'; a.t = 0; a.proximoGolpe = agora + 1400 * C.dificuldade().recarga; }
      if (a.estado !== 'preparar') a.img.x = a.x;
      a.img.y = a.y; a.cy = a.y - (a.tex === 'lobo_alfa' ? 12 : 8) * a.escala;
      a.passo += dt * (vel / 60);
      if (VA.loboLpc) {
        // no bote morde na direção do salto; recuando continua de cara para o herói
        if (a.estado === 'bote') { virarLobo(a, a.boteDir.x, a.boteDir.y); quadroLobo(a, 'morder', Math.min(4, Math.floor((a.t / a.tBote) * 5))); }
        else {
          if (a.estado === 'recuar') virarLobo(a, dx, dy); else virarLobo(a, mx, my);
          quadroLobo(a, vel > a.vel * 1.05 ? 'correr' : 'andar', Math.floor(a.passo / 90) % 5);
        }
      } else {
        if (Math.abs(mx) > 0.05) a.img.setFlipX(mx < 0);
        a.img.setTexture(a.tex + (Math.floor(a.passo / 120) % 2 ? '_1' : '_0'));
      }
      if (a.barra.visible) desenharBarra(a);
    } else if (VA.loboLpc) {
      // parado: de cara para o herói; preparando o bote, já de boca aberta
      virarLobo(a, a.estado === 'preparar' && a.alvoBote ? a.alvoBote.x - a.x : dx, a.estado === 'preparar' && a.alvoBote ? a.alvoBote.y - a.y : dy);
      quadroLobo(a, a.estado === 'preparar' ? 'morder' : 'andar', a.estado === 'preparar' ? 1 : 0);
    } else a.img.setTexture(a.tex + '_0');
  }

  // dano que não vem da arma do herói. "quem": 'grupo' (companheiros) ou 'heroi' (Espinhos)
  // Nos chefes, o grupo bate forte até a metade da vida. Depois cansa, e nunca dá o último golpe.
  C.ferir = function (cena, a, dano, cor, quem = 'grupo') {
    if (a.quebrado) return;
    dano = Math.max(1, Math.round(dano * (a.casca || 1)));
    if (a.chefe && quem === 'grupo') {
      dano = Math.max(1, Math.round(dano * (a.pv > a.pvMax / 2 ? 1.6 : 0.3)));
      if (a.pv <= a.pvMax / 2 && !a.grupoCansou) { a.grupoCansou = true; VA.ui.aviso('O grupo cansou. Agora é com você!'); }
      dano = Math.min(dano, a.pv - 1); if (dano <= 0) return;
    }
    if (a.filtra) { dano = a.filtra(cena, a, dano, quem); if (dano <= 0) return; } // chefe com regra própria (ex.: o Relojoeiro)
    a.pv = Math.max(0, a.pv - dano); a.ultimo = quem;
    C.flutuar(cena, a.x, a.cy - 10, dano, cor || '#ffd080');
    reagir(cena, a, false);
  };
  function moverInimigos(cena, dt) {
    const livre = !VA.ui.ocupado && !cena.travado && !cena.saindo;
    const p = cena.player;
    for (const a of cena.alvos) {
      if (!a.inimigo || a.quebrado) continue;
      if (a.presoAte > cena.time.now) { a.img.x = a.x + Math.sin(cena.time.now / 45); if (a.barra.visible) desenharBarra(a); continue; } // tonto (js/premios.js)
      if (a.mover) { a.mover(cena, a, dt, livre); if (a.barra.visible) desenharBarra(a); continue; } // combate-cap34.js
      if (a.lobo) { moverLobo(cena, a, dt, livre); continue; }
      a.fase += dt / 300; if (a.sombra) animarSombra(a, dt);
      a.img.y = a.y + Math.sin(a.fase) * 1.5;
      a.img.setDepth(a.y);
      if (!livre) continue;
      const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy);
      let mx = 0, my = 0;
      if (d < a.alerta && d > 11) { mx = dx / d; my = dy / d; }
      // não se amontoam: empurram umas às outras
      for (const b of cena.alvos) {
        if (b === a || !b.inimigo || b.quebrado) continue;
        const ex = a.x - b.x, ey = a.y - b.y, e = Math.hypot(ex, ey) || 0.01;
        if (e < 16) { mx += (ex / e) * (16 - e) / 8; my += (ey / e) * (16 - e) / 8; }
      }
      if (mx || my) {
        const s = (a.vel * dt) / 1000;
        a.x += mx * s; a.y += my * s;
        a.img.x = a.x; a.cy = a.y - 11;
        a.img.setFlipX(dx < 0); if (a.sombra) a.vis = VA.arte34.vistaDe(dx, dy)[0];
        if (a.barra.visible) desenharBarra(a);
      }
      if (d < 15 && cena.time.now > a.proximoGolpe) {
        a.proximoGolpe = cena.time.now + 1500 + Math.random() * 500; a.golpeT = 0;
        golpeInimigo(cena, a);
      }
    }
  }

  // o inimigo acerta o herói. O dano passa pela dificuldade, pelo capítulo e pela Defesa (js/habilidades.js)
  function golpeInimigo(cena, a) {
    const est = VA.estado, dif = C.dificuldade();
    if (!a.chefe) { const e = a.escala || 1; cena.tweens.add({ targets: a.img, scaleX: e * 1.25, scaleY: e * 0.85, duration: 90, yoyo: true, onStop: () => a.img.active && a.img.setScale(e), onComplete: () => a.img.active && a.img.setScale(e) }); }
    if (VA.testes && VA.testes.ativo('deus')) { C.flutuarNoJogador('Deus', '#f2d48a'); return; }
    if (cena.player.altura > 6) { C.flutuarNoJogador('Pulou!', '#9a8fae'); if (a.pulado !== a.t) { a.pulado = a.t; VA.conquistas.marcar('pulos'); } VA.sfx('esquiva'); VA.fx.esquiva(cena); return; }
    let dano = VA.hab.defender(cena, a, a.dano * dif.dano * VA.hab.fase()[1] * (a.chefe ? 0.95 : 1.1) * (sozinho(cena) ? 0.88 : 1));
    if (!dano) return;
    if (VA.premios.volta(cena, dano)) return;
    dano = VA.premios.segurar(cena, dano);
    est.pv = Math.max(0, est.pv - dano);
    C.flutuarNoJogador('-' + dano, '#ff6a7a'); VA.fx.ferido(cena, a);
    VA.sfx(est.pv <= 0 ? 'desmaio' : a.lobo ? 'mordida' : 'ferido');
    const p = cena.player;
    p.setTintFill(0xff4a5a);
    cena.time.delayedCall(90, () => p.active && p.clearTint());
    if (!a.lobo) cena.cameras.main.shake(120, 0.003); // nas lutas contra lobos a tela não treme (atrapalha)
    VA.ui.atualizarHud(est, cena.def.nome);
    if (est.pv <= 0) { VA.conquistas.caiu(); VA.hab.caiu(); if (VA.historia.desmaio) VA.historia.desmaio(cena); } else VA.hab.apanhou(cena, a, dano);
  }
  C.golpeInimigo = golpeInimigo;

  function desenharBarra(a) {
    if (a.chefe) return; // o chefe usa a barra grande no topo da tela
    const g = a.barra;
    g.clear();
    const w = 20, x = a.x - w / 2, y = a.cy - 28;
    g.fillStyle(0x120a1a, 1).fillRect(x - 1, y - 1, w + 2, 4);
    g.fillStyle(0x3a1a2a, 1).fillRect(x, y, w, 2);
    g.fillStyle(a.pv / a.pvMax > 0.35 ? 0x7dff8a : 0xff6a7a, 1).fillRect(x, y, Math.max(0, Math.round((w * a.pv) / a.pvMax)), 2);
    g.setVisible(true);
  }

  // ---------- atacar ----------
  C.processar = function (cena) {
    const ped = cena.pedidoAtaque;
    cena.pedidoAtaque = null;
    if (!ped) return;
    const p = cena.player;
    if (p.atacando || cena.time.now < cena.recargaAte) return;
    let it = VA.inv.selecionado();
    if (it && it.tipo === 'consumivel') { VA.inv.usar(it.slot); return; }
    if (it && it.tipo !== 'arma') { C.flutuar(cena, p.x, p.y - 26, 'Isso não é uma arma', '#9a8fae'); return; }
    if (!it) it = { ...VA.ITENS.desarmado, id: 'desarmado' };
    // agachado não ataca (nem corpo a corpo nem à distância): agachar é só para se defender
    if (p.agachado) {
      if (cena.time.now > (cena.avisoAgachado || 0)) {
        cena.avisoAgachado = cena.time.now + 900;
        C.flutuar(cena, p.x, p.y - 26, VA.controles.texto('Levante para atacar ({agachar})'), '#e8c860');
      }
      return;
    }
    // golpes corpo a corpo gastam estamina (armas de fogo/arco não)
    if (it.estilo !== 'distancia') {
      const custo = it.soco ? 5 : ((VA.CLASSES[VA.estado.classe] || {}).luta || {}).folego || 10;
      if (!cena.gastarEstamina(VA.hab.custo(custo))) { C.flutuar(cena, p.x, p.y - 26, 'Sem fôlego!', '#e8c860'); return; }
    }
    // controle e toque: vira para o alvo mais perto; sem ninguém ao alcance, bate para onde já olha
    if (ped.auto) {
      const a = alvoPerto(cena);
      if (a) { ped.x = a.x; ped.y = a.cy; } else ped.tecla = true;
    }
    // vira para o mouse
    if (!ped.tecla) {
      const dx = ped.x - p.x, dy = ped.y - (p.y - 10);
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    }
    atacar(cena, it);
  };

  // para a mesa de comparar armas (js/campo.js): tempo entre golpes, alcance e fôlego gasto
  C.ficha = (it) => { const l = (VA.CLASSES[VA.estado.classe] || {}).luta; return { ritmo: RECARGA[it.estilo] * (l && it.estilo !== 'distancia' ? l.ritmo : 1) * VA.hab.ritmo(), alcance: ALCANCE[it.estilo], folego: (l || {}).folego || 10 }; };
  function atacar(cena, it) {
    const p = cena.player;
    p.atacando = true;
    if (it.estilo !== 'distancia') VA.sfx(it.soco ? 'soco' : it.estilo === 'impacto' ? 'pesado' : it.estilo === 'perfurar' ? 'estocada' : 'balanco');
    const luta = (VA.CLASSES[VA.estado.classe] || {}).luta;
    cena.recargaAte = cena.time.now + RECARGA[it.estilo] * (luta && it.estilo !== 'distancia' ? luta.ritmo : 1) * VA.hab.ritmo();
    p.setVelocity(0, 0);
    p.anims.stop();
    p.setFrame(VA.DIRS[p.dir] * VA.QUADROS + 3);

    const [vx, vy] = VETOR[p.dir];
    const base = ANGULO[p.dir];
    // posição da mão: medida no personagem de 21px e esticada para os mais altos (PixelLab)
    const m = VA.dims(p.charKey);
    const k = m.alt ? m.alt / 21 : 1;
    const mao = { down: [3, -9], up: [-3, -12], left: [-4, -9], right: [4, -9] }[p.dir];
    const hx = p.x + mao[0] * k, hy = p.y + mao[1] * k;

    // soco (mão vazia): nada aparece na mão; o herói dá um tranco curto para a frente
    if (it.soco) {
      const x0 = p.x, y0 = p.y;
      cena.recargaAte = cena.time.now + 380;
      let bateu = false; // onYoyo dispara uma vez por propriedade (x e y): só um golpe
      cena.tweens.add({
        targets: p, x: x0 + vx * 3, y: y0 + vy * 3, duration: 70, ease: 'Quad.easeOut', yoyo: true,
        onYoyo: () => {
          if (bateu) return;
          bateu = true;
          golpe(cena, it, x0 + vx * 11, y0 - 9 + vy * 10);
          const fx = cena.add.circle(x0 + vx * 10, y0 - 9 + vy * 9, 2.5, 0xffffff, 0.8).setDepth(p.depth + 1);
          cena.tweens.add({ targets: fx, alpha: 0, scale: 2.2, duration: 140, onComplete: () => fx.destroy() });
        },
        onComplete: () => { p.atacando = false; if (p.active) cena.parar(p); },
      });
      return;
    }
    const arma = cena.add.image(hx, hy, 'icone_' + it.icone).setOrigin(2 / 16, 13 / 16).setScale(0.9 * k);
    arma.setDepth(p.dir === 'up' ? p.depth - 1 : p.depth + 1);
    const rot = (a) => Phaser.Math.DegToRad(a + 45);
    const terminar = () => {
      arma.destroy();
      p.atacando = false;
      if (p.active) cena.parar(p);
    };

    if (it.estilo === 'corte' || it.estilo === 'impacto') {
      const pesado = it.estilo === 'impacto';
      // balança da esquerda pra direita em relação a quem olha (espelhado para a esquerda)
      const sentido = p.dir === 'left' ? -1 : 1;
      const de = base - 110 * sentido, ate = base + 70 * sentido;
      const prog = { a: de };
      arma.rotation = rot(de);
      let acertou = false;
      cena.tweens.add({
        targets: prog, a: ate, duration: pesado ? 300 : 200, ease: pesado ? 'Back.easeIn' : 'Cubic.easeOut',
        onUpdate: (tw) => {
          arma.rotation = rot(prog.a);
          if (m.golpes) p.setFrame('g' + VA.DIRS[p.dir] + '_' + (tw.progress < 0.4 ? 0 : tw.progress < 0.8 ? 1 : 2)); // prepara, bate, volta
          if (!acertou && tw.progress > 0.5) {
            acertou = true;
            golpe(cena, it, p.x + vx * 14, p.y - 9 + vy * 12);
            const fx = cena.add.image(p.x + vx * 12, p.y - 9 + vy * 10, 'corte').setDepth(900003)
              .setRotation(Phaser.Math.DegToRad(base)).setScale(pesado ? 1.2 : 1, (pesado ? 1.2 : 1) * sentido).setAlpha(0.95).setTint(VA.fx.corDe(it));
            cena.tweens.add({ targets: fx, alpha: 0, x: fx.x + vx * 5, y: fx.y + vy * 5, duration: 200, onComplete: () => fx.destroy() });
          }
        },
        onComplete: () => cena.time.delayedCall(pesado ? 120 : 60, terminar),
      });
    } else if (it.estilo === 'perfurar') {
      arma.rotation = rot(base);
      arma.x -= vx * 4; arma.y -= vy * 4;
      let furou = false; // onYoyo dispara uma vez por propriedade (x e y): só um golpe
      cena.tweens.add({
        targets: arma, x: hx + vx * 12, y: hy + vy * 12, duration: 110, ease: 'Quad.easeOut', yoyo: true, hold: 60,
        onYoyo: () => { if (!furou) { furou = true; VA.fx.estocada(cena, it, p.x + vx * 24, p.y - 9 + vy * 22, base); golpe(cena, it, p.x + vx * 22, p.y - 9 + vy * 18); } },
        onComplete: terminar,
      });
    } else {
      // à distância: mira, dispara, recua. Os ícones de pistola/espingarda/besta/arco
      // apontam para a direita (não na diagonal): giram só o ângulo da direção e,
      // para a esquerda, são espelhados na vertical para não ficarem de ponta-cabeça.
      arma.rotation = Phaser.Math.DegToRad(base);
      arma.setFlipY(p.dir === 'left');
      arma.setOrigin(4 / 16, p.dir === 'left' ? 7 / 16 : 9 / 16);
      cena.time.delayedCall(90, () => {
        disparar(cena, it, hx + vx * 10, hy + vy * 10, vx, vy);
        if (it.proj === 'bala') {
          const flash = cena.add.circle(hx + vx * 14, hy + vy * 14, 3, 0xfff0a0).setDepth(arma.depth + 1);
          cena.tweens.add({ targets: flash, alpha: 0, scale: 2, duration: 120, onComplete: () => flash.destroy() });        }
        cena.tweens.add({ targets: arma, x: arma.x - vx * 3, y: arma.y - vy * 3, duration: 60, yoyo: true });
      });
      cena.time.delayedCall(320, terminar);
    }
  }

  // distância até o corpo do alvo. Chefe é grande: vale a caixa do desenho, dos pés à cabeça, e não só o meio dele
  function distCorpo(a, x, y) {
    if (!a.chefe || !a.img || !a.img.active || !(a.meio > 18)) return Math.hypot(a.x - x, a.cy - y) - (a.raio || 0);
    const l = Math.max(a.raio, (a.img.larguraBase || a.img.displayWidth) * 0.32), pe = a.cy + a.meio + (a.saia || 0), topo = a.cy - a.meio * 0.8;
    return Math.hypot(Math.max(0, Math.abs(a.x - x) - l), Math.max(0, topo - y, y - pe));
  }
  VA.combate.distCorpo = distCorpo; C.acertar = (cena, a, it) => acertar(cena, a, it);

  function golpe(cena, it, x, y) {
    const alcance = ALCANCE[it.estilo] * 0.6, p = cena.player; let pegou = false;
    if (it.giro) VA.premios.giro(cena);
    for (const a of cena.alvos) {
      if (a.quebrado) continue;
      if (distCorpo(a, x, y) < alcance || (it.giro && distCorpo(a, p.x, p.y - 10) < it.giro)) { acertar(cena, a, it); pegou = true; }
    }
    if (pegou && it.onda) VA.premios.onda(cena, it, x, y); if (pegou && it.raiz) VA.premios.raiz(cena, it); if (pegou && it.mare) VA.premios.mare(cena, it);
  }

  function disparar(cena, it, x, y, vx, vy, eco) {
    if (!eco && VA.premios.ecoa()) cena.time.delayedCall(150, () => { C.flutuarNoJogador('Eco!', '#5ce8e0'); disparar(cena, it, x, y, vx, vy, true); });
    VA.sfx(it.proj === 'bala' ? 'tiro' : 'flecha');
    VA.fx.tiro(cena, it, x, y, vx, vy);
    const spr = cena.add.image(x, y, it.proj).setRotation(Math.atan2(vy, vx)).setDepth(y + 20);
    const vel = it.proj === 'bala' ? 340 : 260;
    cena.projeteis.push({ spr, vx: vx * vel, vy: vy * vel, resta: ALCANCE.distancia, it });
  }

  // ---------- mira: contorno vermelho no alvo sob o mouse ----------
  // Quatro cópias da silhueta pintadas de vermelho, 1 px para cada lado, atrás do alvo.
  const LADOS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function contorno(cena) {
    if (!cena.contorno) {
      cena.contorno = LADOS.map(() => cena.add.image(0, 0, '__WHITE').setVisible(false).setTintFill(0xff3030));
      cena.contornoAlvo = null;
    }
    return cena.contorno;
  }
  function alvoSobMouse(cena) {
    const ptr = cena.input.activePointer;
    if (!ptr || VA.ui.ocupado || cena.travado || cena.cama) return null;
    const pt = cena.cameras.main.getWorldPoint(ptr.x, ptr.y);
    let melhor = null, dMelhor = Infinity;
    for (const a of cena.alvos) {
      if (a.quebrado || !a.img.active || a.img.alpha < 0.3) continue;
      const b = (a.imgMira || a.img).getBounds();
      Phaser.Geom.Rectangle.Inflate(b, 2, 2);
      if (!b.contains(pt.x, pt.y)) continue;
      const d = Math.hypot(pt.x - a.x, pt.y - a.cy);
      if (d < dMelhor) { dMelhor = d; melhor = a; }
    }
    return melhor;
  }
  // sem mouse: o alvo mais perto ao alcance do item na mão; andando, só conta quem está para aquele lado
  function alvoPerto(cena) {
    if (VA.ui.ocupado || cena.travado || cena.cama) return null;
    const p = cena.player, it = VA.inv.selecionado();
    if (it && it.tipo !== 'arma') return null;
    const alcance = it && it.estilo === 'distancia' ? ALCANCE.distancia : 46;
    const an = VA.controles.mover(), andando = an.x || an.y;
    const [vx, vy] = VETOR[p.dir];
    let melhor = null, nota = Infinity;
    for (const a of cena.alvos) {
      if (a.quebrado || !a.img.active || a.img.alpha < 0.3) continue;
      const dx = a.x - p.x, dy = a.cy - (p.y - 10), d = Math.hypot(dx, dy) || 0.01;
      if (distCorpo(a, p.x, p.y - 10) > alcance) continue;
      const frente = (dx * vx + dy * vy) / d;
      if (andando && frente < 0.3) continue;
      const n = d - frente * 12; // entre dois parecidos, prefere quem está na frente
      if (n < nota) { nota = n; melhor = a; }
    }
    return melhor;
  }
  function atualizarMira(cena) {
    const partes = contorno(cena);
    const a = VA.controles.aparelho === 'teclado' ? alvoSobMouse(cena) : alvoPerto(cena);
    cena.contornoAlvo = a;
    cena.game.canvas.style.cursor = a ? 'crosshair' : '';
    if (!a) { partes.forEach((p) => p.setVisible(false)); return; }
    const img = a.imgMira || a.img; // imgMira: o desenho que está na tela quando o corpo do inimigo muda (a Mão do Mar no convés)
    if (!img.visible) { partes.forEach((p) => p.setVisible(false)); return; }
    // o contorno pulsa de leve para chamar atenção
    const brilho = 0.88 + Math.sin(cena.time.now / 140) * 0.12;
    partes.forEach((p, i) => {
      if (p.texture.key !== img.texture.key || p.frame.name !== img.frame.name) p.setTexture(img.texture.key, img.frame.name);
      p.setOrigin(img.originX, img.originY).setScale(img.scaleX, img.scaleY).setFlip(img.flipX, img.flipY).setAngle(img.angle)
        .setPosition(img.x + LADOS[i][0], img.y + LADOS[i][1]).setDepth(img.depth - 0.01).setAlpha(brilho).setVisible(true);
    });
  }

  C.atualizar = function (cena, dt) {
    const s = dt / 1000;
    moverInimigos(cena, dt);
    atualizarMira(cena);
    for (const pj of cena.projeteis) {
      if (pj.morto) continue;
      pj.spr.x += pj.vx * s;
      pj.spr.y += pj.vy * s;
      pj.spr.setDepth(pj.spr.y + 20);
      pj.resta -= Math.hypot(pj.vx, pj.vy) * s;
      const alvo = cena.alvos.find((a) => !a.quebrado && !(pj.fura && pj.fura.has(a)) && distCorpo(a, pj.spr.x, pj.spr.y) < (pj.fura ? 12 : 3));
      if (alvo) { acertar(cena, alvo, pj.it); if (pj.fura) pj.fura.add(alvo); else pj.morto = true; }
      else {
        const t = cena.layer.getTileAtWorldXY(pj.spr.x, pj.spr.y);
        const bateu = (t && t.collides) || cena.solidos.some((z) => z.getBounds().contains(pj.spr.x, pj.spr.y + 8));
        if (bateu || pj.resta <= 0 || pj.spr.x < 0 || pj.spr.y < 0 || pj.spr.x > cena.W || pj.spr.y > cena.H) pj.morto = true;
      }
      if (pj.morto) {
        const spr = pj.spr;
        cena.tweens.add({ targets: spr, alpha: 0, duration: 120, onComplete: () => spr.destroy() });
      }
    }
    cena.projeteis = cena.projeteis.filter((pj) => !pj.morto);
    for (const a of cena.alvos) if (a.barra.visible && cena.time.now > a.barraAte) a.barra.setVisible(false);
  };

  // ---------- o golpe do herói: todo golpe que encosta acerta; quem decide é o jogador ----------
  function acertar(cena, a, it) {
    const r = VA.hab.golpe(cena, a, it);
    if (VA.testes && VA.testes.ativo('deusGolpe')) r.dano = Math.max(r.dano, a.pv);
    else if (a.filtra) { r.dano = a.filtra(cena, a, r.dano, 'eu'); if (r.dano <= 0) { a.ultimo = 'heroi'; reagir(cena, a, false); return; } }
    a.pv = Math.max(0, a.pv - r.dano); a.ultimo = 'heroi';
    const cor = r.critico ? '#ffd54a' : a.casca < 0.5 ? '#9a8fae' : '#ffffff';
    C.flutuar(cena, a.x, a.cy - 10, r.critico ? r.dano + '!' : r.dano, cor, r.critico);
    if (r.critico && a.inimigo) VA.conquistas.marcar('criticos');
    if (r.texto) C.flutuar(cena, a.x, a.cy - 22, r.texto, '#ffb45c');
    reagir(cena, a, r.critico); VA.premios.acertou(cena, a, it);
    if (VA.historia.acertou) VA.historia.acertou(cena, a, it, r);
  }
  function reagir(cena, a, critico) {
    VA.sfx(critico ? 'critico' : 'acerto');
    const img = a.img;
    // levou dano: fica levemente avermelhado e volta ao normal aos poucos
    if (a.tintTween) a.tintTween.stop();
    const forca = critico ? 0.55 : 0.38; // quanto tira de verde/azul (0 = nada, 1 = vermelho puro)
    const t = { k: forca };
    const pintar = () => {
      if (!img.active) return;
      const gb = Math.round(255 * (1 - t.k));
      img.setTint((0xff << 16) | (gb << 8) | gb);
    };
    pintar();
    a.tintTween = cena.tweens.add({
      targets: t, k: 0, delay: critico ? 140 : 90, duration: critico ? 380 : 260, ease: 'Sine.easeIn',
      onUpdate: pintar, onComplete: () => { if (img.active) img.clearTint(); a.tintTween = null; },
    });
    cena.tweens.getTweensOf(img).forEach((tw) => tw.stop());
    img.angle = 0;
    img.setScale(a.escala || 1); // o golpe interrompido no meio deixava o inimigo espremido
    cena.tweens.add({ targets: img, angle: critico ? 14 : 8, duration: 60, yoyo: true, repeat: 1, ease: 'Sine.easeOut', onComplete: () => { img.angle = 0; } });
    a.palha.explode(critico ? 14 : 6, a.x, a.cy); VA.fx.acerto(cena, a, critico);
    a.barraAte = cena.time.now + 2500;
    desenharBarra(a);
    if (a.pv <= 0) quebrar(cena, a);
  }

  function quebrar(cena, a) {
    VA.sfx(!a.inimigo ? 'quebrar' : a.lobo ? 'libertar' : 'dissipar');
    a.quebrado = true; VA.fx.queda(cena, a);
    if (a.inimigo) {
      a.palha.explode(30, a.x, a.cy);
      a.barra.setVisible(false);
      C.flutuar(cena, a.x, a.cy - 16, a.textoMorte || 'Dissipada!', '#c77dff', true);
      if (a.lobo) {
        // a névoa sai do corpo e o lobo cai, livre (some devagar)
        if (a.mira) a.mira.destroy();
        cena.tweens.getTweensOf(a.img).forEach((tw) => tw.stop());
        if (a.tintTween) { a.tintTween.stop(); a.tintTween = null; }
        a.img.clearTint().setScale(a.escala || 1).setAngle(0);
        if (VA.loboLpc) {
          // deita de lado (o quadro de lado deita melhor que o de frente)
          if (a.dirLobo === 'b' || a.dirLobo === 'c' || !a.dirLobo) a.dirLobo = cena.player.x < a.x ? 'e' : 'd';
          for (let i = 0; i < 4; i++) cena.time.delayedCall(i * 110, () => quadroLobo(a, 'cair', i));
        } else {
          a.img.setTexture(a.tex + '_0');
          cena.tweens.add({ targets: a.img, angle: a.img.flipX ? -90 : 90, y: a.y - 2, duration: 300, ease: 'Quad.easeIn' });
        }
        cena.tweens.add({ targets: a.img, alpha: 0, delay: 1600, duration: 900, onComplete: () => a.img.destroy() });
        const fumaca = cena.add.particles(a.x, a.cy, 'particula', {
          speedY: { min: -40, max: -15 }, speedX: { min: -10, max: 10 }, lifespan: { min: 700, max: 1300 },
          scale: { start: 1.4, end: 0 }, alpha: { start: 0.8, end: 0 }, tint: [0x4a2470, 0x8a50c0, 0xc8a0ff], frequency: 40,
        }).setDepth(a.y + 1);
        cena.time.delayedCall(700, () => fumaca.stop());
        cena.time.delayedCall(2200, () => fumaca.destroy());
      } else {
        if (a.sombra && quadroSombra(a, 'some', 0)) { // se desmancha em fumaça
          cena.tweens.getTweensOf(a.img).forEach((tw) => tw.stop()); a.img.setAngle(0).setAlpha(0.92);
          for (let i = 1; i < 6; i++) cena.time.delayedCall(i * 80, () => quadroSombra(a, 'some', i));
          cena.time.delayedCall(500, () => a.img.destroy());
        } else cena.tweens.add({ targets: a.img, alpha: 0, scaleY: 0.2, duration: 400, onComplete: () => a.img.destroy() });
      }
      // XP: chefe sempre dá; inimigo comum só quando o último golpe é do herói. No campo de treino ninguém dá XP nem ouro
      if (a.ultimo === 'heroi') VA.hab.venceu(cena, a);
      if (VA.xp && a.xp && cena.mapaId !== 'treino' && (a.chefe || a.ultimo !== 'grupo')) VA.xp.soltar(cena, a.x, a.cy, a.chefe ? a.xp : a.xp * 1.25);
      VA.conquistas.venceu(a); VA.premios.caiu(cena, a);
      if (VA.historia.inimigoDerrotado) VA.historia.inimigoDerrotado(cena, a);
      return;
    }
    a.palha.explode(40, a.x, a.cy);
    a.img.setTexture('espantalho_quebrado');
    a.barra.setVisible(false);    C.flutuar(cena, a.x, a.cy - 16, 'Destruído!', '#c77dff', true);
    cena.time.delayedCall(4000, () => {
      if (!a.img.active) return;
      a.quebrado = false;
      a.pv = a.pvMax;
      a.img.setTexture('espantalho');
      a.palha.explode(10, a.x, a.cy);
      C.flutuar(cena, a.x, a.cy - 16, 'Remendado', '#e8c860');
    });
  }
})();
