// VANAE — combate: ataques com as armas, rolagens d20 vs CA, números de dano e o espantalho.
(function () {
  const VA = window.VA;
  const C = (VA.combate = {});
  const VETOR = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
  const ANGULO = { right: 0, down: 90, left: 180, up: -90 };
  const RECARGA = { corte: 360, impacto: 520, perfurar: 420, distancia: 750 };
  const ALCANCE = { corte: 20, impacto: 20, perfurar: 28, distancia: 170 };

  C.bonusAtaque = function (it) {
    const c = VA.CLASSES[VA.estado.classe];
    const atr = it.estilo === 'distancia' ? 'DES' : 'FOR';
    return (c ? c.at[atr] : 0) + 4;
  };

  // ---------- registro de combate (canto inferior esquerdo) ----------
  // fica guardado na aba "Rolagens" (canto inferior esquerdo), que pode ser recolhida
  C.log = function (txt) {
    const lista = document.getElementById('log-lista');
    const vazio = lista.querySelector('.vazio');
    if (vazio) vazio.remove();
    const p = document.createElement('div');
    p.textContent = txt;
    if (/CRÍTICO|destruído|Dissipada|se desfez/.test(txt)) p.classList.add('crit');
    else if (/falha crítica|de dano/.test(txt)) p.classList.add('ruim');
    lista.appendChild(p);
    while (lista.children.length > 40) lista.firstChild.remove();
    lista.scrollTop = lista.scrollHeight;
    VA.ui.novaRolagem();
  };

  // ---------- números flutuantes ----------
  C.flutuar = function (cena, x, y, txt, cor, grande) {
    const t = cena.add.text(x, y, String(txt), {
      fontFamily: '"Pixelify Sans", monospace', fontStyle: 'bold', fontSize: grande ? '11px' : '8px',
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
    cena.input.on('pointerdown', (ptr) => { if (ptr.leftButtonDown()) cena.pedidoAtaque = { x: ptr.worldX, y: ptr.worldY }; });
  };

  function criarEspantalho(cena, x, y) {
    const img = cena.criarObjeto({ tex: 'espantalho', x, y, solido: [8, 5], acao: 'espantalho', raio: 18 });
    const palha = cena.add.particles(0, 0, 'palha', {
      speed: { min: 30, max: 90 }, angle: { min: 200, max: 340 }, gravityY: 220,
      lifespan: { min: 400, max: 800 }, rotate: { min: 0, max: 360 }, alpha: { start: 1, end: 0 }, emitting: false,
    }).setDepth(y + 1);
    const barra = cena.add.graphics().setDepth(950000).setVisible(false);
    cena.alvos.push({ img, x, y, cy: y - 18, raio: 11, pv: 60, pvMax: 60, ca: 10, nome: 'Espantalho', palha, barra, barraAte: 0 });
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
    const a = {
      img, x, y, cy: y - 11, raio: 9, pv: opc.pv || 14, pvMax: opc.pv || 14, ca: opc.ca || 11,
      nome: 'Sombra da Névoa', palha, barra, barraAte: 0, inimigo: true, xp: opc.xp || 8,
      vel: opc.vel || 26, dano: opc.dano || '1d4', bonus: 3, fase: Math.random() * 6, proximoGolpe: 0, alerta: opc.alerta || 150,
    };
    cena.alvos.push(a);
    return a;
  };

  function moverInimigos(cena, dt) {
    const livre = !VA.ui.ocupado && !cena.travado && !cena.saindo;
    const p = cena.player;
    for (const a of cena.alvos) {
      if (!a.inimigo || a.quebrado) continue;
      a.fase += dt / 300;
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
        a.img.setFlipX(dx < 0);
        if (a.barra.visible) desenharBarra(a);
      }
      if (d < 15 && cena.time.now > a.proximoGolpe) {
        a.proximoGolpe = cena.time.now + 1500 + Math.random() * 500;
        golpeInimigo(cena, a);
      }
    }
  }

  // o inimigo ataca: d20 + bônus vs CA do herói (10 + DES)
  function golpeInimigo(cena, a) {
    const est = VA.estado;
    const c = VA.CLASSES[est.classe];
    // agachado fica mais difícil de acertar (+2 na CA)
    const ca = 10 + (c ? c.at.DES : 0) + (cena.player.agachado ? 2 : 0);
    const d20 = VA.dados.d(20);
    const total = d20 + a.bonus;
    cena.tweens.add({ targets: a.img, scaleX: 1.25, scaleY: 0.85, duration: 90, yoyo: true });
    if (d20 !== 20 && total < ca) {
      C.flutuarNoJogador('Esquivou', '#9a8fae');
      C.log(`${a.nome}: d20(${d20}) +${a.bonus} = ${total} vs CA ${ca} → errou`);
      return;
    }
    const r = VA.dados.rolar(a.dano);
    est.pv = Math.max(0, est.pv - r.total);
    C.flutuarNoJogador('-' + r.total, '#ff6a7a');
    C.log(`${a.nome}: d20(${d20}) +${a.bonus} = ${total} vs CA ${ca} → ${r.texto} = ${r.total} de dano`);
    const p = cena.player;
    p.setTintFill(0xff4a5a);
    cena.time.delayedCall(90, () => p.active && p.clearTint());
    cena.cameras.main.shake(120, 0.003);
    VA.ui.atualizarHud(est, cena.def.nome);
    if (est.pv <= 0 && VA.historia.desmaio) VA.historia.desmaio(cena);
  }

  function desenharBarra(a) {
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
        C.flutuar(cena, p.x, p.y - 26, 'Levante para atacar (Ctrl/C)', '#e8c860');
      }
      return;
    }
    // golpes corpo a corpo gastam estamina (armas de fogo/arco não)
    if (it.estilo !== 'distancia') {
      const custo = it.soco ? 5 : it.estilo === 'impacto' ? 14 : 10;
      if (!cena.gastarEstamina(custo)) { C.flutuar(cena, p.x, p.y - 26, 'Sem fôlego!', '#e8c860'); return; }
    }
    // vira para o mouse
    if (!ped.tecla) {
      const dx = ped.x - p.x, dy = ped.y - (p.y - 10);
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    }
    atacar(cena, it);
  };

  function atacar(cena, it) {
    const p = cena.player;
    p.atacando = true;
    cena.recargaAte = cena.time.now + RECARGA[it.estilo];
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
          if (!acertou && tw.progress > 0.5) {
            acertou = true;
            golpe(cena, it, p.x + vx * 14, p.y - 9 + vy * 12);
            const fx = cena.add.image(p.x + vx * 12, p.y - 9 + vy * 10, 'corte').setDepth(arma.depth + 1)
              .setRotation(Phaser.Math.DegToRad(base)).setScale(pesado ? 1.1 : 0.9).setAlpha(0.9);
            cena.tweens.add({ targets: fx, alpha: 0, scale: fx.scale * 1.25, duration: 180, onComplete: () => fx.destroy() });          }
        },
        onComplete: () => cena.time.delayedCall(pesado ? 120 : 60, terminar),
      });
    } else if (it.estilo === 'perfurar') {
      arma.rotation = rot(base);
      arma.x -= vx * 4; arma.y -= vy * 4;
      let furou = false; // onYoyo dispara uma vez por propriedade (x e y): só um golpe
      cena.tweens.add({
        targets: arma, x: hx + vx * 12, y: hy + vy * 12, duration: 110, ease: 'Quad.easeOut', yoyo: true, hold: 60,
        onYoyo: () => { if (!furou) { furou = true; golpe(cena, it, p.x + vx * 22, p.y - 9 + vy * 18); } },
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

  function golpe(cena, it, x, y) {
    const alcance = ALCANCE[it.estilo] * 0.6;
    for (const a of cena.alvos) {
      if (a.quebrado) continue;
      if (Math.hypot(a.x - x, a.cy - y) < alcance + a.raio) acertar(cena, a, it);
    }
  }

  function disparar(cena, it, x, y, vx, vy) {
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
      const b = a.img.getBounds();
      Phaser.Geom.Rectangle.Inflate(b, 2, 2);
      if (!b.contains(pt.x, pt.y)) continue;
      const d = Math.hypot(pt.x - a.x, pt.y - a.cy);
      if (d < dMelhor) { dMelhor = d; melhor = a; }
    }
    return melhor;
  }
  function atualizarMira(cena) {
    const partes = contorno(cena);
    const a = alvoSobMouse(cena);
    cena.contornoAlvo = a;
    cena.game.canvas.style.cursor = a ? 'crosshair' : '';
    if (!a) { partes.forEach((p) => p.setVisible(false)); return; }
    const img = a.img;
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
      const alvo = cena.alvos.find((a) => !a.quebrado && Math.hypot(a.x - pj.spr.x, a.cy - pj.spr.y) < a.raio + 3);
      if (alvo) { acertar(cena, alvo, pj.it); pj.morto = true; }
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

  // ---------- rolagem: d20 + bônus vs CA ----------
  function acertar(cena, a, it) {
    const d20 = VA.dados.d(20);
    const bonus = C.bonusAtaque(it);
    const total = d20 + bonus;
    const [critMin, mult] = it.crit || [20, 2];
    const rolagem = `d20(${d20}) +${bonus} = ${total} vs CA ${a.ca}`;
    if (d20 === 1) {
      C.flutuar(cena, a.x, a.cy - 10, 'Falha crítica!', '#ff6a7a');
      C.log(`${it.nome}: ${rolagem} → falha crítica`);
      return;
    }
    if (d20 !== 20 && total < a.ca) {
      C.flutuar(cena, a.x, a.cy - 10, 'Errou', '#9a8fae');
      C.log(`${it.nome}: ${rolagem} → errou`);
      return;
    }
    const critico = d20 >= critMin;
    let dano = 0;
    const partes = [];
    for (let i = 0; i < (critico ? mult : 1); i++) { const r = VA.dados.rolar(it.dano); dano += r.total; partes.push(r.texto); }
    a.pv = Math.max(0, a.pv - dano);
    C.flutuar(cena, a.x, a.cy - 10, critico ? dano + '!' : dano, critico ? '#ffd54a' : '#ffffff', critico);
    C.log(`${it.nome}: ${rolagem} → ${partes.join(' + ')} = ${dano}${critico ? ` (CRÍTICO ×${mult})` : ''}`);
    reagir(cena, a, critico);
    if (VA.historia.acertou) VA.historia.acertou(cena, a);
  }

  function reagir(cena, a, critico) {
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
    cena.tweens.add({ targets: img, angle: critico ? 14 : 8, duration: 60, yoyo: true, repeat: 1, ease: 'Sine.easeOut', onComplete: () => { img.angle = 0; } });
    a.palha.explode(critico ? 14 : 6, a.x, a.cy);
    a.barraAte = cena.time.now + 2500;
    desenharBarra(a);
    if (a.pv <= 0) quebrar(cena, a);
  }

  function quebrar(cena, a) {
    a.quebrado = true;
    if (a.inimigo) {
      a.palha.explode(30, a.x, a.cy);
      a.barra.setVisible(false);
      C.flutuar(cena, a.x, a.cy - 16, 'Dissipada!', '#c77dff', true);
      C.log(`${a.nome} se desfez em fumaça.`);
      cena.tweens.add({ targets: a.img, alpha: 0, scaleY: 0.2, duration: 400, onComplete: () => a.img.destroy() });
      if (VA.xp && a.xp) VA.xp.soltar(cena, a.x, a.cy, a.xp);
      if (VA.historia.inimigoDerrotado) VA.historia.inimigoDerrotado(cena, a);
      return;
    }
    a.palha.explode(40, a.x, a.cy);
    a.img.setTexture('espantalho_quebrado');
    a.barra.setVisible(false);    C.flutuar(cena, a.x, a.cy - 16, 'Destruído!', '#c77dff', true);
    C.log(`${a.nome} destruído!`);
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
