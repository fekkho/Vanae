// VANAE — cenas do Phaser: Boot (gera as texturas) e Mundo (exploração).
(function () {
  const VA = window.VA;
  const OPOSTO = { down: 'up', up: 'down', left: 'right', right: 'left' };
  const VETOR = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

  // escuridão do céu conforme a hora (minutos desde 00:00)
  VA.escuridao = function (min) {
    const h = min / 60;
    let a = 0;
    if (h >= 17 && h < 21) a = ((h - 17) / 4) * 0.62;
    else if (h >= 21 || h < 5) a = 0.62;
    else if (h >= 5 && h < 7) a = 0.62 * (1 - (h - 5) / 2);
    const cor = h >= 17 && h < 19.5 ? 0x3a1a46 : 0x0a0a2a;
    return { cor, alpha: a };
  };

  class Boot extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
      VA.registrarTexturas(this);
      VA.registrarItens(this);
      VA.inv.garantir(VA.estado);
      const sp = VA.estado.spawnInicial || null;
      VA.estado.spawnInicial = null;
      this.scene.start('Mundo', { mapa: VA.estado.mapa, spawn: sp });
    }
  }

  class Mundo extends Phaser.Scene {
    constructor() { super('Mundo'); }

    init(d) {
      this.mapaId = d.mapa || 'guilda';
      this.spawnId = d.spawn || null;
    }

    create() {
      const est = VA.estado;
      VA.cena = this;
      this.travado = false;
      this.saindo = false;
      this.emCena = false;
      this.jack = null;
      this.aura = null;
      this.lutando = false;
      this.desmaiando = false;
      this.nevoaFx = null;

      const def = (this.def = VA.mapas[this.mapaId](est));
      this.W = def.w * 16;
      this.H = def.h * 16;

      const map = this.make.tilemap({ data: def.chao, tileWidth: 16, tileHeight: 16 });
      const ts = map.addTilesetImage('tiles', 'tiles', 16, 16, 0, 0);
      this.layer = map.createLayer(0, ts, 0, 0).setDepth(-10);
      this.layer.setCollision(VA.TILES_SOLIDOS);
      this.physics.world.setBounds(0, 0, this.W, this.H);

      this.solidos = [];
      this.interativos = [];
      this.luzes = [];
      this.objs = {};
      def.objetos.forEach((o) => this.criarObjeto(o));

      const sp = this.spawnId ? def.spawns[this.spawnId] : { x: est.x, y: est.y, dir: est.dir };
      this.player = this.criarPersonagem(est.classe, sp.x, sp.y, sp.dir || 'down');
      this.player.setCollideWorldBounds(true);
      this.physics.add.collider(this.player, this.layer);
      this.physics.add.collider(this.player, this.solidos);

      this.npcs = [];
      def.npcs.forEach((n) => this.criarNpc(n));
      this.player.atacando = false;
      VA.combate.iniciar(this);
      VA.inv.render();

      // câmera estilo Stardew: segue o jogador suavemente e para nas bordas do mapa
      const cam = this.cameras.main;
      cam.setRoundPixels(true);
      cam.startFollow(this.player, true, 0.15, 0.15);
      cam.setFollowOffset(0, 12);
      this.ajustarZoom();
      this.scale.on('resize', this.ajustarZoom, this);
      this.events.once('shutdown', () => this.scale.off('resize', this.ajustarZoom, this));
      cam.centerOn(this.player.x, this.player.y - 12);
      cam.fadeIn(350, 0, 0, 0);

      // noite: camada escura com "furos" de luz (postes, janelas, lareira)
      this.noite = this.add.renderTexture(0, 0, this.W, this.H).setOrigin(0, 0).setDepth(900000);
      this.luzImg = this.make.image({ key: 'luz', add: false });
      this.ultimoEscuro = -1;
      this.desenharNoite(true);

      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,F,SPACE');
      // interação (F) e pulo (Espaço) por evento: não perde toques rápidos de tecla
      this.pedidoInteracao = false;
      this.pedidoPulo = false;
      const pedir = (ev) => { if (!ev.repeat) this.pedidoInteracao = true; };
      const pular = (ev) => { if (!ev.repeat) this.pedidoPulo = true; };
      this.input.keyboard.on('keydown-F', pedir);
      this.input.keyboard.on('keydown-SPACE', pular);
      this.events.once('shutdown', () => {
        this.input.keyboard.off('keydown-F', pedir);
        this.input.keyboard.off('keydown-SPACE', pular);
      });
      this.tempoAcum = 0;

      VA.ui.hudVisivel(true);
      VA.ui.atualizarHud(est, def.nome);
      VA.historia.aoEntrar(this);
      VA.salvar();
    }

    ajustarZoom() {
      const cam = this.cameras.main;
      const w = this.scale.width, h = this.scale.height;
      const z = Math.max(2, Math.floor(Math.min(w / 300, h / 210)));
      cam.setZoom(z);
      const vw = w / z, vh = h / z;
      // se o mapa for menor que a tela, centraliza
      const bx = this.W < vw ? (this.W - vw) / 2 : 0;
      const by = this.H < vh ? (this.H - vh) / 2 : 0;
      cam.setBounds(bx, by, Math.max(this.W, vw), Math.max(this.H, vh));
    }

    criarObjeto(o) {
      const img = this.add.image(o.x, o.y, o.tex).setOrigin(0.5, 1);
      img.setDepth(o.plano ? 1 : o.y);
      const tlx = o.x - img.width / 2, tly = o.y - img.height;
      if (o.solido) {
        const [sw, sh] = o.solido;
        const z = this.add.zone(o.x, o.y - 2 - sh / 2, sw, sh);
        this.physics.add.existing(z, true);
        this.solidos.push(z);
      }
      (o.luzes || []).forEach(([dx, dy, r]) => this.luzes.push({ x: tlx + dx, y: tly + dy, r }));
      if (o.acao) this.interativos.push({ x: o.ax !== undefined ? o.ax : o.x, y: o.ay !== undefined ? o.ay : o.y - 6, raio: o.raio || 18, acao: o.acao });
      if (o.id) this.objs[o.id] = img;
      return img;
    }

    atualizarPulo(p, dt) {
      const DUR = 420, ALT = 11;
      if (!this.sombraPulo) this.sombraPulo = this.add.ellipse(0, 0, 10, 4, 0x000000, 0.35).setVisible(false);
      if (p.pulando) {
        p.puloT += dt;
        const t = Math.min(1, p.puloT / DUR);
        p.altura = Math.round(4 * ALT * t * (1 - t));
        if (t >= 1) { p.pulando = false; p.altura = 0; }
      }
      const esc = p.scaleY || 1;
      p.setDisplayOrigin(p.displayOriginX, p.baseOY + p.altura / esc);
      p.body.offset.y = p.baseOffY + p.altura / esc;
      const s = this.sombraPulo;
      s.setVisible(p.altura > 0).setPosition(p.x, p.y - 1).setDepth(p.y - 1);
      if (p.altura > 0) s.setScale(1 - p.altura / (ALT * 2.5));
    }

    criarPersonagem(key, x, y, dir) {
      // mesma montagem para os gerados por código (16×24) e os do PixelLab (maiores, reduzidos por "esc")
      const m = VA.dims(key);
      const s = this.physics.add.sprite(x, y, 'char_' + key, VA.DIRS[dir] * VA.QUADROS)
        .setOrigin(0.5, m.pes / m.fh).setScale(m.esc);
      const bw = 10 / m.esc, bh = 6 / m.esc;
      s.body.setSize(bw, bh);
      s.body.setOffset(m.fw / 2 - bw / 2, m.pes - 1 / m.esc - bh);
      s.charKey = key;
      s.dir = dir;
      // base para o pulo: sobe o desenho sem mexer na caixa de colisão dos pés
      s.baseOY = s.displayOriginY;
      s.baseOffY = s.body.offset.y;
      s.altura = 0;
      s.setDepth(y);
      return s;
    }

    animarAndar(s) {
      s.anims.play(s.charKey + '_' + s.dir, true);
    }

    criarNpc(n) {
      const s = this.criarPersonagem(n.char, n.x, n.y, n.dir || 'down');
      s.body.pushable = false;
      s.dados = n;
      s.casa = { x: n.x, y: n.y };
      s.vx = 0; s.vy = 0;
      s.proximaDecisao = 0;
      if (n.vagar) {
        this.physics.add.collider(s, this.layer);
        this.physics.add.collider(s, this.solidos);
        s.setCollideWorldBounds(true);
      }
      this.physics.add.collider(this.player, s);
      this.npcs.push(s);
      return s;
    }

    removerNpc(n) {
      this.npcs = this.npcs.filter((x) => x !== n);
      n.destroy();
    }

    parar(s) {
      s.setVelocity(0, 0);
      s.anims.stop();
      s.setFrame(VA.DIRS[s.dir] * VA.QUADROS);
    }

    andarAte(s, x, y, vel = 60) {
      return new Promise((res) => {
        if (!s.active) return res();
        const dx = x - s.x, dy = y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) return res();
        s.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
        this.animarAndar(s);
        s.andando = true;
        this.tweens.add({
          targets: s, x, y,
          duration: (dist / vel) * 1000,
          onUpdate: () => s.setDepth(s.y),
          onComplete: () => { s.andando = false; if (s.active) this.parar(s); res(); },
        });
      });
    }

    irPara(mapa, spawn) {
      if (this.saindo) return;
      this.saindo = true;
      this.travado = true;
      this.parar(this.player);
      VA.estado.mapa = mapa;
      const cam = this.cameras.main;
      // fade(..., true) força o escurecer mesmo se o clarear da entrada ainda estiver rodando
      cam.once('camerafadeoutcomplete', () => this.scene.restart({ mapa, spawn }));
      cam.fade(300, 0, 0, 0, true);
    }

    reiniciarNoLugar() {
      VA.salvar();
      this.scene.restart({ mapa: this.mapaId, spawn: null });
    }

    desenharNoite(forcar) {
      const { cor, alpha } = this.def.escuro === 'interno' ? { cor: 0x160a12, alpha: 0.34 } : VA.escuridao(VA.estado.min);
      if (!forcar && Math.abs(alpha - this.ultimoEscuro) < 0.005) return;
      this.ultimoEscuro = alpha;
      const rt = this.noite;
      rt.clear();
      rt.setVisible(alpha > 0.01);
      if (alpha <= 0.01) return;
      rt.fill(cor, alpha);
      for (const l of this.luzes) {
        this.luzImg.setScale(l.r / 48);
        rt.erase(this.luzImg, l.x, l.y);
      }
    }

    interagir() {
      const p = this.player;
      const v = VETOR[p.dir];
      const fx = p.x + v[0] * 12, fy = p.y - 4 + v[1] * 12;
      let melhor = null, md = 1e9;
      for (const n of this.npcs) {
        if (!n.dados.fala) continue;
        const d = Math.hypot(n.x - fx, n.y - 4 - fy);
        if (d < (n.dados.raio || 14) && d < md) { md = d; melhor = { npc: n }; }
      }
      for (const it of this.interativos) {
        const d = Math.hypot(it.x - fx, it.y - fy);
        if (d < it.raio && d < md) { md = d; melhor = { it }; }
      }
      if (!melhor) return;
      this.parar(p);
      if (melhor.npc) {
        const n = melhor.npc;
        n.dir = OPOSTO[p.dir];
        n.vx = 0; n.vy = 0;
        this.parar(n);
        n.proximaDecisao = this.time.now + 2500;
      }
      VA.historia.interagir(this, melhor.npc ? melhor.npc.dados.fala : melhor.it.acao);
    }

    atualizarNpcs(t, livre) {
      for (const n of this.npcs) {
        n.setDepth(n.y);
        if (!n.dados.vagar || n.andando) continue;
        if (!livre) { n.vx = 0; n.vy = 0; this.parar(n); continue; }
        if (t > n.proximaDecisao) {
          n.proximaDecisao = t + 1200 + Math.random() * 2600;
          const longe = Math.hypot(n.x - n.casa.x, n.y - n.casa.y) > 60;
          if (!longe && Math.random() < 0.45) { n.vx = 0; n.vy = 0; }
          else {
            let d;
            if (longe) {
              const dx = n.casa.x - n.x, dy = n.casa.y - n.y;
              d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
            } else d = ['down', 'left', 'right', 'up'][(Math.random() * 4) | 0];
            n.dir = d;
            n.vx = VETOR[d][0] * 26; n.vy = VETOR[d][1] * 26;
          }
        }
        n.setVelocity(n.vx, n.vy);
        if (n.vx || n.vy) this.animarAndar(n);
        else this.parar(n);
      }
    }

    update(t, dt) {
      const est = VA.estado;
      const k = this.keys;
      const p = this.player;
      // consome o pedido sempre, para não "acumular" um aperto feito durante diálogos
      const pediu = this.pedidoInteracao;
      this.pedidoInteracao = false;
      const livre = !VA.ui.ocupado && !this.travado && !this.saindo;

      // relógio: 10 minutos de jogo a cada 7 segundos
      this.tempoAcum += dt;
      if (this.tempoAcum >= 7000) {
        this.tempoAcum -= 7000;
        if (livre) {
          est.min += 10;
          if (est.min >= 1440) { est.min -= 1440; est.dia++; }
          VA.ui.atualizarHud(est, this.def.nome);
          this.desenharNoite();
        }
      }

      this.atualizarNpcs(t, livre);
      p.setDepth(p.y);
      VA.combate.atualizar(this, dt);

      // pulo (Espaço) — continua mesmo se um diálogo abrir no meio dele
      const pediuPulo = this.pedidoPulo;
      this.pedidoPulo = false;
      if (livre && pediuPulo && !p.pulando && !p.atacando && performance.now() - VA.ui.fechouEm > 250) {
        p.pulando = true;
        p.puloT = 0;
      }
      this.atualizarPulo(p, dt);

      if (!livre) {
        this.pedidoAtaque = null;
        if (!p.andando && !p.atacando) this.parar(p);
        return;
      }

      VA.combate.processar(this);

      const dirX = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
      const dirY = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
      const vel = k.SHIFT.isDown ? 115 : 72;
      if (p.atacando) {
        p.setVelocity(0, 0);
      } else if (dirX || dirY) {
        const len = Math.hypot(dirX, dirY);
        p.setVelocity((dirX / len) * vel, (dirY / len) * vel);
        p.dir = dirX ? (dirX < 0 ? 'left' : 'right') : dirY < 0 ? 'up' : 'down';
        this.animarAndar(p);
        p.anims.timeScale = k.SHIFT.isDown ? 1.6 : 1;
      } else {
        this.parar(p);
      }
      // no ar: pose de pulo por cima da de andar/parado
      if (p.pulando) { p.anims.stop(); p.setFrame('pulo' + VA.DIRS[p.dir]); }

      if (pediu && !p.pulando && performance.now() - VA.ui.fechouEm > 250) this.interagir();

      for (const g of this.def.gatilhos) {
        if (p.x < g.x || p.x > g.x + g.w || p.y < g.y || p.y > g.y + g.h) continue;
        if (g.tipo === 'porta' && p.dir === 'up') this.irPara(g.alvo[0], g.alvo[1]);
        else if (g.tipo === 'saida') this.irPara(g.alvo[0], g.alvo[1]);
        else if (g.tipo === 'evento') VA.historia.evento(this, g.id);
      }
    }
  }

  VA.Boot = Boot;
  VA.Mundo = Mundo;
})();
