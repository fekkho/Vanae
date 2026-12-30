// VANAE — o grupo em campo (Capítulo 2 em diante):
//  · seguir o herói de um jeito solto: cada um no seu ritmo, espalhados pelo caminho (não grudados como o Troy);
//  · lutar de verdade: andam até o lobo mais perto e atacam (o Jack atira de longe);
//  · ir para um lugar (reunir em volta de alguém) e voltar para o seu posto.
// Cada companheiro (NPC com id de classe) ganha: n.modo ('fixo' | 'seguir'), n.posto, n.lutar.
(function () {
  const VA = window.VA;
  const G = (VA.grupo = {});
  const VETOR = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
  const ehHeroi = (n) => !!(n && n.dados && VA.CLASSES[n.dados.id]);
  const fl = () => VA.estado.flags;
  const virar = (n, dx, dy) => { n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; };

  // golpe de cada um (o Jack atira de longe)
  const ARMAS = {
    templario: { dano: 7.5, alcance: 16, cor: '#ffe8a0', icone: 'espada' },
    paladina: { dano: 8.5, alcance: 20, cor: '#a0e0ff', icone: 'tridente' },
    barbaro: { dano: 10.5, alcance: 16, cor: '#ff9a6a', icone: 'machado' },
    pirata: { dano: 7.5, alcance: 72, cor: '#ffd080', tiro: true, icone: 'pistola' },
    anao: { dano: 8.5, alcance: 16, cor: '#e8c890', icone: 'martelo', pesado: true },
  };

  G.herois = (cena) => cena.npcs.filter((n) => n.grupo && n.active);

  // física de quem anda pelo mapa: bate em parede e objetos, mas não trava o herói
  function preparar(cena, n) {
    if (n.grupoPronto) return;
    n.grupoPronto = true;
    cena.physics.add.collider(n, cena.layer);
    // seguindo: passa por árvores e objetos (anda pelo mesmo caminho do herói); no posto ou lutando, bate
    cena.physics.add.collider(n, cena.solidos, null, () => n.modo !== 'seguir');
    n.setCollideWorldBounds(true);
    if (n.colPlayer) n.colPlayer.active = false;
  }

  // ---------- começo de cada mapa: quem segue o herói ----------
  G.iniciar = function (cena) {
    const f = fl();
    cena.rastro = [];
    const herois = cena.npcs.filter(ehHeroi);
    herois.forEach((n, i) => {
      n.grupo = true;
      n.ladoLuta = [180, 0, 270, 90][i % 4]; // cada um chega no lobo por um lado
      n.preso = /^quadro5[abc]$/.test(cena.mapaId); // dentro dos quadros do Zared eles estão presos: não ajudam na luta
      n.lutar = !!f.capitulo2 && !n.preso;
      n.modo = 'fixo';
      n.posto = { x: n.x, y: n.y };
      n.postoDir = n.dir;
      preparar(cena, n);
    });
    const id = cena.mapaId;
    const todos = !f.prologo && (cena.def.grupo || (id === 'estrada' && f.c2 === 5) || id === 'toca' || (id === 'riverwood' && (f.c2 === 5 || f.c2 === 10))); // depois do prólogo ninguém segue: js/postos.js
    const quem = todos ? herois : id === 'riverwood' && f.ajudante && !f.prologo ? herois.filter((n) => n.dados.id === f.ajudante) : [];
    quem.forEach((n, i) => G.seguir(cena, n, i));
  };

  // passa a seguir; "i" (opcional) põe ele logo atrás do herói na hora
  G.seguir = function (cena, n, i) {
    n.modo = 'seguir';
    n.reuniao = false;
    if (i === undefined) return;
    const p = cena.player;
    const x = p.x + (i % 2 ? 7 : -7), y = p.y + 3 + i * 2;
    n.setPosition(x, y);
    n.body.reset(x, y);
  };
  G.seguirTodos = (cena) => G.herois(cena).forEach((n) => G.seguir(cena, n));

  // volta para o posto andando (e fica lá)
  G.ficar = function (cena, n) {
    n.modo = 'fixo';
    n.reuniao = false;
    return irAte(cena, n, n.posto.x, n.posto.y).then(() => { n.dir = n.postoDir; cena.parar(n); });
  };
  // todos vão para os postos, um de cada vez, passando por um ponto do caminho
  G.irParaPostos = function (cena, via) {
    return Promise.all(G.herois(cena).map((n, i) => VA.esperar(i * 280).then(async () => {
      n.modo = 'fixo';
      n.reuniao = false;
      if (via) await irAte(cena, n, via.x + (i - 1.5) * 8, via.y);
      await irAte(cena, n, n.posto.x, n.posto.y);
      n.dir = n.postoDir;
      cena.parar(n);
    })));
  };

  // todos em volta de um ponto (ex.: a Laysa), virados para ele
  G.reunir = function (cena, cx, cy, raio, angulos) {
    const herois = G.herois(cena);
    const ang = angulos || herois.map((_, i) => 25 + (130 / Math.max(1, herois.length - 1)) * i);
    return Promise.all(herois.map((n, i) => {
      n.reuniao = true;
      const a = Phaser.Math.DegToRad(ang[i % ang.length]);
      const x = Math.round(cx + Math.cos(a) * raio), y = Math.round(cy + Math.sin(a) * raio * 0.75);
      return VA.esperar(i * 150).then(() => irAte(cena, n, x, y)).then(() => { virar(n, cx - n.x, cy - n.y); cena.parar(n); });
    }));
  };
  // ---------- caminho que desvia de paredes e móveis (cenas dentro da guilda) ----------
  // procura numa grade de 8 px e depois corta as curvas que não precisam existir
  G.rota = function (cena, x0, y0, x1, y1) {
    const C = 8, W = Math.ceil(cena.W / C), A = Math.ceil(cena.H / C), corpos = cena.solidos.filter((z) => z.active && z.body).map((z) => z.body), visto = new Map();
    const bate = (x, y) => {
      const l = x - 6, r = x + 6, t = y - 8, b = y; if (l < 0 || t < 0 || r > cena.W || b > cena.H) return true;
      for (const [a, c] of [[l, t], [r, t], [l, b], [r, b]]) { const q = cena.layer.getTileAtWorldXY(a, c); if (q && q.collides) return true; }
      return corpos.some((k) => l < k.right && r > k.x && t < k.bottom && b > k.y);
    };
    const meio = (i) => [(i % W) * C + 4, Math.floor(i / W) * C + 4], cheia = (i) => { if (!visto.has(i)) visto.set(i, bate(...meio(i))); return visto.get(i); };
    const perto = (x, y) => { const cx = Math.floor(x / C), cy = Math.floor(y / C); let m = -1, md = 1e9; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const X = cx + a, Y = cy + b; if (X < 0 || Y < 0 || X >= W || Y >= A) continue; const i = Y * W + X, [px, py] = meio(i), d = Math.hypot(px - x, py - y); if (d < md && !cheia(i)) { md = d; m = i; } } return m; };
    const de = perto(x0, y0), ate = perto(x1, y1); if (de < 0 || ate < 0) return null;
    const veio = new Map([[de, -1]]), fila = [de];
    for (let k = 0; k < fila.length && !veio.has(ate); k++) { const i = fila[k], x = i % W; for (const v of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) { if (v < 0 || v >= W * A || veio.has(v) || cheia(v)) continue; veio.set(v, i); fila.push(v); } }
    if (!veio.has(ate)) return null;
    const pts = []; for (let i = ate; i !== -1; i = veio.get(i)) pts.unshift(meio(i));
    const reto = ([a, b], [c, d]) => { const n = Math.ceil(Math.hypot(c - a, d - b) / 4); for (let i = 1; i < n; i++) if (bate(a + ((c - a) * i) / n, b + ((d - b) * i) / n)) return false; return true; };
    const curto = []; for (let i = 0; i < pts.length - 1;) { let j = pts.length - 1; while (j > i + 1 && !reto(pts[i], pts[j])) j--; curto.push(pts[j]); i = j; }
    if (curto.length) curto.pop(); curto.push([x1, y1]); return curto;
  };
  // anda pelo caminho; quem está longe corre um pouco, para ninguém ficar esperando
  G.andar = async function (cena, n, x, y, vel) {
    const r = G.rota(cena, n.x, n.y, x, y); if (!r) { n.setPosition(x, y); n.body.reset(x, y); n.setDepth(y); return; }
    let d = 0, a = [n.x, n.y]; r.forEach((p) => { d += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; }); const v = Math.max(vel || 90, d / 3.2);
    for (const [px, py] of r) { if (!n.active) return; await cena.andarAte(n, px, py, v); }
    if (n.active) n.body.reset(x, y);
  };
  // depois da reunião: quem seguia volta a seguir, os outros voltam para o posto
  G.dispersar = function (cena) {
    return Promise.all(G.herois(cena).map((n, i) => {
      if (n.modo === 'seguir') { n.reuniao = false; return Promise.resolve(); }
      return VA.esperar(i * 200).then(() => G.ficar(cena, n));
    }));
  };

  function irAte(cena, n, x, y) {
    n.setVelocity(0, 0);
    return cena.andarAte(n, x, y, 62);
  }

  // anda até (tx, ty) por velocidade (com colisão). Devolve true quando chegou.
  function mover(cena, n, tx, ty, velMax, perto, seguro) {
    const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy);
    if (d > 200) { const s = seguro || { x: tx, y: ty }; n.setPosition(s.x, s.y); n.body.reset(s.x, s.y); return true; } // ficou muito para trás
    if (d < (perto || 3)) { n.setVelocity(0, 0); cena.quieto(n); n.presoMs = 0; return true; }
    // preso numa parede: depois de um tempo parado, aparece no ponto do caminho
    const andou = Math.hypot(n.x - (n.ultX || 0), n.y - (n.ultY || 0));
    n.ultX = n.x; n.ultY = n.y;
    n.presoMs = andou < 0.3 ? (n.presoMs || 0) + 16 : 0;
    if (n.presoMs > 900 && d > 24) { const s = seguro || { x: tx, y: ty }; n.setPosition(s.x, s.y); n.body.reset(s.x, s.y); n.presoMs = 0; return true; }
    const v = Math.min(velMax, 34 + d * 3);
    n.setVelocity((dx / d) * v, (dy / d) * v);
    virar(n, dx, dy);
    cena.animarAndar(n);
    n.anims.timeScale = v > 90 ? 1.5 : 1;
    return false;
  }

  // ponto do rastro do herói a "dist" pixels atrás dele (e a direção do caminho ali)
  function noRastro(cena, dist) {
    const r = cena.rastro;
    let soma = 0;
    for (let i = 1; i < r.length; i++) {
      soma += Math.hypot(r[i].x - r[i - 1].x, r[i].y - r[i - 1].y);
      if (soma >= dist) {
        const dx = r[i - 1].x - r[i].x, dy = r[i - 1].y - r[i].y, d = Math.hypot(dx, dy) || 1;
        return { x: r[i].x, y: r[i].y, dx: dx / d, dy: dy / d };
      }
    }
    // rastro curto (acabou de chegar): continua a linha para trás do herói
    const p = cena.player;
    const fim = r[r.length - 1] || { x: p.x, y: p.y };
    const [vx, vy] = VETOR[p.dir] || [0, 1];
    const falta = dist - soma;
    return { x: fim.x - vx * falta, y: fim.y - vy * falta, dx: vx, dy: vy };
  }

  // parede ou fora do mapa?
  function bloqueado(cena, x, y) {
    if (x < 6 || y < 10 || x > cena.W - 6 || y > cena.H - 4) return true;
    try {
      const t = cena.layer.getTileAtWorldXY(x, y);
      return !!(t && t.collides);
    } catch (e) { return false; }
  }

  // não ficam um em cima do outro: empurra o ponto de destino para longe dos colegas
  function afastar(cena, n, x, y, raio) {
    for (const o of G.herois(cena)) {
      if (o === n || o.dormindo) continue;
      const ex = x - o.x, ey = y - o.y, e = Math.hypot(ex, ey) || 0.01;
      if (e < raio) { x += (ex / e) * (raio - e); y += (ey / e) * (raio - e) * 0.8; }
    }
    return { x, y };
  }

  // ---------- seguir (solto, cada um no seu ritmo) ----------
  // Cada um tem um lugar "aproximado" atrás do herói: uma distância no caminho e um
  // desvio para o lado, que mudam de vez em quando. Só anda quando ficou longe desse
  // lugar; quando chega, fica parado olhando em volta, como gente de verdade.
  function seguir(cena, n, fila, agora) {
    if (!n.ritmo) n.ritmo = 92 + Math.random() * 30;
    if (agora > (n.trocaLugar || 0)) {
      n.trocaLugar = agora + 2500 + Math.random() * 4000;
      n.distF = 22 + fila * 11 + Math.random() * 10;
      n.ladoF = (Math.random() * 2 - 1) * 22;
      n.angRoda = (fila % 2 ? 1 : -1) * (35 + Math.floor(fila / 2) * 45) + (Math.random() * 2 - 1) * 15;
      n.raioRoda = 26 + Math.random() * 14;
    }
    const p = cena.player;
    const parado = Math.hypot(p.body.velocity.x, p.body.velocity.y) < 5;
    if (!parado) cena.heroiAndouEm = agora;
    let base, x, y;
    if (parado && agora - (cena.heroiAndouEm || 0) > 600) {
      // o herói parou: cada um se ajeita num ponto em volta dele (meio de lado, meio atrás)
      const [vx, vy] = VETOR[p.dir] || [0, 1];
      const a = Math.atan2(-vy, -vx) + Phaser.Math.DegToRad(n.angRoda);
      base = { x: p.x, y: p.y };
      x = p.x + Math.cos(a) * n.raioRoda; y = p.y + Math.sin(a) * n.raioRoda * 0.75;
    } else {
      base = noRastro(cena, n.distF);
      // desvio para o lado do caminho (perpendicular)
      x = base.x - base.dy * n.ladoF; y = base.y + base.dx * n.ladoF * 0.7;
    }
    if (bloqueado(cena, x, y)) { x = base.x; y = base.y; }
    const alvo = afastar(cena, n, x, y, 16);
    if (bloqueado(cena, alvo.x, alvo.y)) { alvo.x = base.x; alvo.y = base.y; }
    const d = Math.hypot(alvo.x - n.x, alvo.y - n.y);
    // parado: só sai do lugar quando o herói se afastou bastante
    if (n.assentado && d < 24) {
      n.setVelocity(0, 0);
      if (agora > (n.olharAte || 0)) {
        n.olharAte = agora + 1800 + Math.random() * 3000;
        const p = cena.player;
        // quase sempre olha para o herói; às vezes olha para o lado
        if (Math.random() < 0.7) virar(n, p.x - n.x, p.y - n.y);
        else n.dir = ['left', 'right', 'down', 'up'][Math.floor(Math.random() * 4)];
        cena.parar(n);
      }
      return;
    }
    n.assentado = false;
    if (mover(cena, n, alvo.x, alvo.y, n.ritmo, 5, base)) n.assentado = true;
  }

  // ---------- luta ----------
  function lutar(cena, n, inimigos) {
    const p = cena.player, agora = cena.time.now;
    const arma = ARMAS[n.dados.id];
    if (agora < (n.golpeAte || 0)) { n.setVelocity(0, 0); return true; }
    // escolhe o lobo: perto, mas de preferência um que ainda ninguém está atacando
    const herois = G.herois(cena);
    let alvo = null, melhor = 1e9;
    for (const a of inimigos) {
      if (Math.hypot(a.x - p.x, a.y - p.y) > 260) continue;
      const outros = herois.filter((o) => o !== n && o.alvoLuta === a).length;
      const nota = Math.hypot(a.x - n.x, a.y - n.y) + outros * 55 + (a === n.alvoLuta ? -20 : 0);
      if (nota < melhor) { melhor = nota; alvo = a; }
    }
    if (!alvo) { n.alvoLuta = null; return false; }
    n.alvoLuta = alvo;
    const md = Math.hypot(alvo.x - n.x, alvo.y - n.y);
    if (arma.tiro) {
      if (md > arma.alcance) { mover(cena, n, alvo.x, alvo.y, 110, arma.alcance - 6); return true; }
      // perto demais: recua um pouco antes de atirar
      if (md < 40 && agora < (n.proximoGolpe || 0)) {
        const ex = (n.x - alvo.x) / (md || 1), ey = (n.y - alvo.y) / (md || 1);
        const tx = n.x + ex * 30, ty = n.y + ey * 30;
        if (!bloqueado(cena, tx, ty)) { mover(cena, n, tx, ty, 100, 4); return true; }
      }
    } else {
      // cada um chega no lobo por um lado (quem divide o lobo com outro pega o lado oposto)
      const mesmo = herois.filter((o) => o.alvoLuta === alvo && !ARMAS[o.dados.id].tiro);
      // pelos lados e por trás (nunca na frente, para não esconder o lobo, principalmente o Alfa)
      const lados = [180, 0, 235, 305];
      const ang = Phaser.Math.DegToRad(lados[Math.max(0, mesmo.indexOf(n)) % 4]);
      const rx = (alvo.raio || 10) + 10, ry = (alvo.raio || 10) * 0.6 + 6;
      const pos = afastar(cena, n, alvo.x + Math.cos(ang) * rx, alvo.y + Math.sin(ang) * ry, 14);
      const longeDoLugar = Math.hypot(pos.x - n.x, pos.y - n.y);
      // longe do lobo: anda até o lugar; já perto, só ataca quando a recarga deixar (e enquanto isso se ajeita)
      if (md > rx + 8 || (longeDoLugar > 6 && agora < (n.proximoGolpe || 0))) { mover(cena, n, pos.x, pos.y, 110, 4); return true; }
    }
    n.setVelocity(0, 0);
    virar(n, alvo.x - n.x, alvo.y - n.y);
    if (agora < (n.proximoGolpe || 0)) { cena.parar(n); return true; }
    n.proximoGolpe = agora + (1700 + Math.random() * 900) * VA.combate.dificuldade().recarga;
    n.golpeAte = agora + 380;
    atacar(cena, n, alvo, arma);
    return true;
  }

  // o golpe: pose de ataque, a arma aparece na mão e balança (ou o Jack atira)
  const ANGULO = { right: 0, down: 90, left: 180, up: -90 };
  function atacar(cena, n, a, arma) {
    const [vx, vy] = VETOR[n.dir];
    const m = VA.dims(n.charKey);
    const k = m.alt ? m.alt / 21 : 1;
    const mao = { down: [3, -9], up: [-3, -12], left: [-4, -9], right: [4, -9] }[n.dir];
    const hx = n.x + mao[0] * k, hy = n.y + mao[1] * k;
    n.anims.stop();
    n.setFrame(VA.DIRS[n.dir] * VA.QUADROS + 3);
    const base = ANGULO[n.dir];
    const img = cena.textures.exists('icone_' + arma.icone) ? cena.add.image(hx, hy, 'icone_' + arma.icone) : null;
    const fimGolpe = () => { if (img) img.destroy(); if (n.active && !n.andando) cena.parar(n); };
    if (img) img.setScale(0.9 * k).setDepth(n.dir === 'up' ? n.depth - 1 : n.depth + 1);

    VA.sfx(arma.tiro ? 'tiro' : arma.pesado ? 'pesado' : 'balanco', { vol: 0.5 });
    if (arma.tiro) {
      if (img) {
        img.setOrigin(4 / 16, n.dir === 'left' ? 7 / 16 : 9 / 16).setRotation(Phaser.Math.DegToRad(base)).setFlipY(n.dir === 'left');
      }
      cena.time.delayedCall(120, () => {
        const g = cena.add.graphics().setDepth(950000);
        g.lineStyle(1, 0xffe8a0, 1).lineBetween(hx + vx * 12, hy + vy * 12, a.x, a.cy);
        cena.tweens.add({ targets: g, alpha: 0, duration: 160, onComplete: () => g.destroy() });
        const fx = cena.add.circle(hx + vx * 14, hy + vy * 14, 3, 0xfff0a0).setDepth(n.depth + 2);
        cena.tweens.add({ targets: fx, alpha: 0, scale: 2, duration: 140, onComplete: () => fx.destroy() });
        if (img) cena.tweens.add({ targets: img, x: img.x - vx * 3, y: img.y - vy * 3, duration: 60, yoyo: true });
        resolver(cena, a, arma);
      });
      cena.time.delayedCall(360, fimGolpe);
      return;
    }
    // corpo a corpo: a arma balança de um lado para o outro e o corpo dá um tranco
    const sentido = n.dir === 'left' ? -1 : 1;
    const de = base - 110 * sentido, ate = base + 70 * sentido;
    const prog = { a: de };
    const rot = (g) => Phaser.Math.DegToRad(g + 45);
    if (img) img.setOrigin(2 / 16, 13 / 16).setRotation(rot(de));
    let bateu = false;
    cena.tweens.add({
      targets: prog, a: ate, duration: arma.pesado ? 300 : 220, ease: arma.pesado ? 'Back.easeIn' : 'Cubic.easeOut',
      onUpdate: (tw) => {
        if (m.golpes && n.active) n.setFrame('g' + VA.DIRS[n.dir] + '_' + (tw.progress < 0.4 ? 0 : tw.progress < 0.8 ? 1 : 2));
        if (img) { img.setRotation(rot(prog.a)); img.setPosition(n.x + mao[0] * k, n.y + mao[1] * k); }
        if (!bateu && tw.progress > 0.5) {
          bateu = true;
          const fx = cena.add.image(n.x + vx * 12, n.y - 9 + vy * 10, 'corte').setDepth(n.depth + 2)
            .setRotation(Phaser.Math.DegToRad(base)).setScale(0.9).setAlpha(0.9);
          cena.tweens.add({ targets: fx, alpha: 0, scale: 1.15, duration: 180, onComplete: () => fx.destroy() });
          resolver(cena, a, arma);
        }
      },
      onComplete: () => cena.time.delayedCall(90, fimGolpe),
    });
  }

  // o golpe de um companheiro (nos chefes, a força muda na metade da vida: js/combate.js, C.ferir)
  function resolver(cena, a, arma) {
    if (a.quebrado) return;
    const f = VA.hab.fase()[0]; // eles também ficam mais fortes ao longo da história
    VA.combate.ferir(cena, a, arma.dano * VA.combate.dificuldade().grupo * f * (0.85 + Math.random() * 0.3), arma.cor);
  }

  // ---------- longe da luta: o Troy sempre; o grupo, quando a ajuda está desligada nos Ajustes ----------
  // procura em volta do herói um ponto livre, longe dos inimigos. "g" guarda o ponto escolhido (g.abrigo)
  G.abrigo = function (cena, g, ordem) {
    const p = cena.player, agora = cena.time.now, perto = (cena.alvos || []).filter((a) => a.inimigo && !a.quebrado && Math.hypot(a.x - p.x, a.y - p.y) < 300);
    if (!perto.length) { g.abrigo = null; return null; }
    const o = g.abrigo;
    if (o && agora < o.ate && Math.hypot(o.x - p.x, o.y - p.y) > 58 && !perto.some((a) => Math.hypot(a.x - o.x, a.y - o.y) < 46)) return o;
    let melhor = null, nota = -1e9;
    for (let i = 0; i < 16; i++) for (const r of [92, 122, 150]) {
      const ang = (i / 16) * Math.PI * 2, x = p.x + Math.cos(ang) * r, y = p.y + Math.sin(ang) * r * 0.8;
      if (bloqueado(cena, x, y) || bloqueado(cena, x - 7, y - 6) || bloqueado(cena, x + 7, y - 6) || (cena.solidos || []).some((z) => z.body && x > z.body.x - 6 && x < z.body.right + 6 && y > z.body.y - 4 && y < z.body.bottom + 6)) continue;
      const longe = Math.min(150, ...perto.map((a) => Math.hypot(a.x - x, a.y - y))), n = longe - Math.hypot(x - g.x, y - g.y) * 0.45 + Math.cos(ang - (ordem || 0) * 1.3) * 14;
      if (n > nota) { nota = n; melhor = { x, y, ate: agora + 2200 }; }
    }
    return (g.abrigo = melhor || o || null);
  };
  // ---------- a cada quadro ----------
  G.atualizar = function (cena, dt, livre) {
    const p = cena.player;
    const r = cena.rastro || (cena.rastro = []);
    const passo = r[0] ? Math.hypot(p.x - r[0].x, p.y - r[0].y) : 99;
    if (passo > 60) r.length = 0; // o herói mudou de lugar de uma vez (cena, teleporte): rastro novo
    if (!r[0] || passo >= 3) { r.unshift({ x: p.x, y: p.y }); if (r.length > 300) r.pop(); }
    const herois = G.herois(cena);
    if (!herois.length) return;
    const inimigos = (cena.alvos || []).filter((a) => a.inimigo && !a.quebrado);
    const agora = cena.time.now;
    let fila = 0;
    for (const n of herois) {
      n.setDepth(n.y);
      if (n.andando || n.dormindo) continue;
      if (!livre || n.reuniao) {
        n.setVelocity(0, 0);
        if (!n.reuniao && agora > (n.golpeAte || 0)) cena.quieto(n);
        continue;
      }
      if (n.preso) { n.setVelocity(0, 0); cena.quieto(n); continue; }
      if (inimigos.length && !VA.combate.ajuda()) { // ajuda desligada: saem do caminho e só olham
        const s = G.abrigo(cena, n, herois.indexOf(n));
        if (s && (n.modo === 'seguir' || n.fugindo || Math.hypot(n.x - p.x, n.y - p.y) < 80 || inimigos.some((a) => Math.hypot(a.x - n.x, a.y - n.y) < 80))) { n.fugindo = true; n.assentado = false; n.alvoLuta = null; if (mover(cena, n, s.x, s.y, 120, 6)) { virar(n, p.x - n.x, p.y - n.y); cena.quieto(n); } continue; }
        if (s) { n.setVelocity(0, 0); cena.quieto(n); continue; }
      } else if (n.lutar && inimigos.length && lutar(cena, n, inimigos)) { n.assentado = false; continue; }
      n.fugindo = false;
      n.alvoLuta = null;
      if (n.modo === 'seguir') { seguir(cena, n, fila++, agora); continue; }
      // fixo: se saiu do posto (para lutar), volta andando
      if (Math.hypot(n.x - n.posto.x, n.y - n.posto.y) > 6) G.ficar(cena, n);
    }
  };
})();
