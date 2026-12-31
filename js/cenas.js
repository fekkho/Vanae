// VANAE — cenas do Phaser: Boot (gera as texturas) e Mundo (exploração).
(function () {
  const VA = window.VA;
  const MARGEM = 96; // sobra em volta do mapa: a mesma de VA.pintor.MARGEM (6 blocos)
  const OPOSTO = { down: 'up', up: 'down', left: 'right', right: 'left' };
  const VETOR = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

  // arbustos e plantas baixas: heróis, inimigos e moradores passam por eles
  VA.ATRAVESSA = /moita|arbusto|juncos|_cog|cogumelo/;
  // mesas e balcões: a parte sólida cobre o tampo inteiro [largura, altura], para ninguém andar por dentro do móvel
  VA.TAMPO = { g_mesa: [92, 36], g_mesar: [58, 36], g_recepcao: [148, 34], g_bar: [134, 34], ob_mesa: [72, 28] };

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

  // Roda uma parte do quadro protegida: se der erro, mostra na tela e o resto do jogo continua.
  function seguro(nome, fn) {
    try { return fn(); } catch (e) { VA.mostrarErro(e, nome); }
  }

  class Boot extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
      VA.registrarTexturas(this);
      VA.registrarItens(this);
      VA.inv.garantir(VA.estado);
      VA.visual.aplicar(VA.estado);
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
      this.chegaMagia = !!d.magia; // veio pelo mapa, com a Pedra da Volta (js/pedra.js)
    }

    create() {
      const est = VA.estado;
      VA.cena = this;
      if (VA.som) VA.som.tocarMapa(this.mapaId);
      this.travado = false; this.longeCam = null; this.cordas4 = null;
      this.saindo = false;
      this.emCena = false;
      this.jack = null;
      this.aura = null;
      this.lutando = false;
      this.desmaiando = false;
      this.nevoaFx = null;
      // o Phaser reaproveita esta cena em todo mapa: o que foi guardado no mapa anterior já não existe mais
      ['fxFaisca', 'fxCura', 'brilhoInvocacao', 'sombraPulo', 'zzz', 'coberta', 'feixe34'].forEach((k) => { this[k] = null; });

      const def = (this.def = VA.mapas[this.mapaId](est));
      this.W = def.w * 16;
      this.H = def.h * 16;

      const map = this.make.tilemap({ data: def.chao, tileWidth: 16, tileHeight: 16 });
      const ts = map.addTilesetImage('tiles', 'tiles', 16, 16, 0, 0);
      this.layer = map.createLayer(0, ts, 0, 0).setDepth(-10);
      this.layer.setCollision(VA.TILES_SOLIDOS);
      // Capítulos 3 e 4: chão pintado (js/pintor.js); os blocos ficam invisíveis, só para a colisão
      if (def.pintura) {
        const k = 'chao_' + def.pintura.id;
        if (!this.textures.exists(k)) this.textures.addCanvas(k, def.pintura.tela());
        const mg = -VA.pintor.MARGEM * 16; // o chão pintado sobra em volta do mapa
        this.add.image(mg, mg, k).setOrigin(0, 0).setDepth(-9.6);
        this.layer.setVisible(false);
      }
      this.physics.world.setBounds(0, 0, this.W, this.H);

      this.solidos = [];
      this.interativos = [];
      this.luzes = [];
      this.janelas = [];
      this.objs = {};
      this.portas = [];
      def.objetos.forEach((o) => this.criarObjeto(o));
      this.atualizarJanelas();

      const sp = this.spawnId ? def.spawns[this.spawnId] : { x: est.x, y: est.y, dir: est.dir };
      this.player = this.criarPersonagem(est.classe, sp.x, sp.y, sp.dir || 'down');
      this.player.setCollideWorldBounds(true);
      this.physics.add.collider(this.player, this.layer);
      this.physics.add.collider(this.player, this.solidos);

      this.npcs = [];
      def.npcs.forEach((n) => this.criarNpc(n));
      this.troy = null;
      if (est.flags && est.flags.troy && !def.semTroy) { this.criarTroy(sp.x - 14, sp.y + 4); if (VA.postoTroy) VA.postoTroy(this); }
      this.player.atacando = false;
      VA.combate.iniciar(this);
      if (VA.xp) VA.xp.iniciar(this);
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
      this.noite = this.add.renderTexture(-MARGEM, -MARGEM, this.W + MARGEM * 2, this.H + MARGEM * 2).setOrigin(0, 0).setDepth(900000);
      this.luzImg = this.make.image({ key: 'luz', add: false });
      this.ultimoEscuro = -1;
      this.desenharNoite(true);

      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,F,SPACE,CTRL,C');
      // interação (F), pulo (Espaço) e agachar (Ctrl ou C) por evento: não perde toques rápidos.
      // Agachar é liga/desliga: segurar Ctrl + W fecharia a aba do navegador.
      this.pedidoInteracao = false;
      this.pedidoPulo = false;
      this.pedidoAgachar = false;
      const pedir = (ev) => { if (!ev.repeat) this.pedidoInteracao = true; };
      const pular = (ev) => { if (!ev.repeat) this.pedidoPulo = true; };
      const agachar = (ev) => { if (!ev.repeat) this.pedidoAgachar = true; };
      this.input.keyboard.on('keydown-F', pedir);
      this.input.keyboard.on('keydown-SPACE', pular);
      this.input.keyboard.on('keydown-CTRL', agachar);
      this.input.keyboard.on('keydown-C', agachar);
      this.events.once('shutdown', () => {
        this.input.keyboard.off('keydown-F', pedir);
        this.input.keyboard.off('keydown-SPACE', pular);
        this.input.keyboard.off('keydown-CTRL', agachar);
        this.input.keyboard.off('keydown-C', agachar);
        VA.ui.dicaInteracao(null);
      });
      this.tempoAcum = 0;
      // estamina: correr, pular e golpes corpo a corpo gastam; recupera parado ou andando
      if (est.estamina === undefined) est.estamina = 100;
      this.player.exausto = false;
      this.ultimoGasto = 0;
      this.cama = null;
      this.estaminaMostrada = est.estamina;
      VA.ui.estamina(est.estamina, 100, false);

      if (VA.vivo) seguro('vivo', () => VA.vivo(this));
      if (VA.lojas) seguro('lojas', () => VA.lojas.iniciar(this));
      if (def.clima && VA.clima34) seguro('clima', () => VA.clima34(this));
      if (VA.atmosfera) seguro('atmosfera', () => VA.atmosfera.iniciar(this));
      VA.ui.hudVisivel(true);
      VA.ui.atualizarHud(est, def.nome);
      if (VA.grupo) seguro('grupo', () => VA.grupo.iniciar(this));
      if (def.teste) VA.cenarioTeste.iniciar(this);
      else if (this.chegaMagia && VA.pedraVolta) VA.pedraVolta.chegar(this).then((ok) => { if (ok) { VA.historia.aoEntrar(this); VA.salvar(); } }); // a história do lugar espera o herói aparecer
      else VA.historia.aoEntrar(this);
      if (VA.pedraVolta && !def.teste) seguro('pedra', () => VA.pedraVolta.garantir());
      VA.salvar();
      (VA.visitados = VA.visitados || new Set()).add(this.mapaId);
      if (VA.carregando.aberta()) VA.carregando.passo().then(VA.carregando.fim);
    }

    ajustarZoom() { VA.camera.ajustar(this); } // js/camera.js

    criarObjeto(o) {
      const img = this.add.image(o.x, o.y, o.tex).setOrigin(0.5, 1);
      img.setDepth(o.prof || (o.plano ? 1 : o.y));
      // marcador que pula no lugar (ex.: seta da saída): fica por cima de tudo, até da escuridão
      if (o.flutuar) {
        img.setDepth(900003);
        this.tweens.add({ targets: img, y: o.y + 4, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.tweens.add({ targets: img, alpha: 0.65, duration: 1040, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      const tlx = o.x - img.width / 2, tly = o.y - img.height;
      const solido = (cx, cy, sw, sh) => {
        const z = this.add.zone(cx, cy, sw, sh);
        this.physics.add.existing(z, true);
        this.solidos.push(z);
      };
      if ((o.solido || VA.TAMPO[o.tex]) && !VA.ATRAVESSA.test(o.tex)) { const [sw, sh] = VA.TAMPO[o.tex] || o.solido; solido(o.x, o.y - 2 - sh / 2, sw, sh); }
      // vários blocos sólidos, relativos ao canto de cima-esquerda (ex.: corrimãos da escada)
      (o.solidos || []).forEach(([dx, dy, sw, sh]) => solido(tlx + dx + sw / 2, tly + dy + sh / 2, sw, sh));
      (o.luzes || []).forEach(([dx, dy, r]) => this.luzes.push({ x: tlx + dx, y: tly + dy, r }));
      if (o.acao || o.cama) {
        this.interativos.push({
          x: o.ax !== undefined ? o.ax : o.x, y: o.ay !== undefined ? o.ay : o.y - 6, raio: o.raio || 18, acao: o.acao,
          topo: tly, rotulo: o.rotulo,
          cama: o.cama ? { x: o.x, y: o.y, topo: tly, cor: o.cama, saida: o.saida || { x: o.x + 20, y: o.y } } : null,
        });
      }
      if (o.id) this.objs[o.id] = img;
      if (o.brilho) { const br = this.add.particles(o.x, o.y - 14, 'particula', { lifespan: 900, frequency: 260, speedY: { min: -18, max: -6 }, speedX: { min: -9, max: 9 }, scale: { start: 0.9, end: 0 }, tint: [0xffffff, 0xffe08a, 0x9ae4ff], emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-12, -6, 24, 14) } }).setDepth(o.y + 1); img.once('destroy', () => br.destroy()); }
      if (o.porta) this.portas.push({ img, nome: o.porta, f: 0 });
      // janela: troca o céu conforme a hora e projeta um feixe de luz no chão
      if (o.janela) {
        const chao = o.janela === 'chao';
        const fx = this.add.image(o.x, chao ? o.y - 8 : o.y - 4, 'feixe')
          .setOrigin(0.5, chao ? 1 : 0).setFlipY(chao).setFlipX(!!o.espelhar).setBlendMode(Phaser.BlendModes.ADD).setDepth(900001)
          .setScale(chao ? 1.3 : 1.15, chao ? 1.3 : 1.6);
        this.janelas.push({ img, fx, base: chao ? 'janela_chao' : o.semAstro ? 'janela_sem' : 'janela' });
      }
      return img;
    }

    // dia: sol amarelo; fim de tarde/amanhecer: laranja; noite: luar azulado
    atualizarJanelas() {
      if (!this.janelas.length) return;
      const h = VA.estado.min / 60;
      const fase = h >= 7 && h < 17 ? 'dia' : (h >= 17 && h < 19.5) || (h >= 5 && h < 7) ? 'tarde' : 'noite';
      const LUZ = { dia: [0xffe08a, 0.3], tarde: [0xff9a50, 0.24], noite: [0x8aa0ff, 0.14] };
      const [cor, alpha] = LUZ[fase];
      for (const j of this.janelas) {
        j.img.setTexture(fase === 'noite' ? j.base : j.base + '_' + fase);
        j.fx.setTint(cor).setAlpha(alpha);
      }
    }

    atualizarPulo(p, dt) {
      const DUR = 420, ALT = 11;
      if (!this.sombraPulo) this.sombraPulo = this.add.ellipse(0, 0, 10, 4, 0x000000, 0.35).setVisible(false);
      if (p.pulando) {
        p.puloT += dt;
        const t = Math.min(1, p.puloT / DUR);
        p.altura = Math.round(4 * ALT * t * (1 - t));
        if (t >= 1) { p.pulando = false; p.altura = 0; this.puloAte = this.time.now + 1400; }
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
      s.colPlayer = this.physics.add.collider(this.player, s);
      if (VA.moradores.tem(n)) VA.moradores.preparar(this, s);
      this.npcs.push(s);
      return s;
    }

    removerNpc(n) {
      this.npcs = this.npcs.filter((x) => x !== n);
      n.destroy();
    }

    parar(s) {
      s.setVelocity(0, 0);
      this.quieto(s);
    }
    // pose de parado; quem tem respiração desenhada (o Tokinho) respira e pisca
    quieto(s) {
      const anim = s.charKey + '_quieto_' + s.dir;
      if (this.anims.exists(anim)) { s.anims.timeScale = 1; s.anims.play(anim, true); return; }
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

    irPara(mapa, spawn, magia) {
      if (this.saindo) return;
      this.saindo = true;
      this.travado = true;
      this.parar(this.player);
      VA.estado.mapa = mapa;
      const dentro = ['guilda', 'quartos', 'templo', 'observatorio', 'castelo', 'farol', 'adega', 'ferraria', 'padaria', 'emporio', 'peixaria', 'roupas', 'moinho', 'moinho2', 'torre1', 'torre2', 'topo', 'hp_cripta', 'hp_veio', 'hp_capelain'];
      if (!magia) VA.sfx(dentro.includes(mapa) && dentro.includes(this.mapaId) ? 'escada' : dentro.includes(mapa) || dentro.includes(this.mapaId) ? 'porta' : 'passagem');
      const cam = this.cameras.main;
      // fade(..., true) força o escurecer mesmo se o clarear da entrada ainda estiver rodando
      // na primeira visita o lugar ainda precisa ser pintado (até 1 segundo): mostra a fogueira
      const ir = () => this.scene.restart({ mapa, spawn, magia: !!magia });
      cam.once('camerafadeoutcomplete', () => { if (VA.visitados.has(mapa)) ir(); else VA.carregando.mostrar(magia ? 'A pedra procura o caminho…' : dentro.includes(mapa) ? 'Abrindo a porta…' : 'Pé na estrada…').then(ir); });
      cam.fade(300, 0, 0, 0, true);
    }

    reiniciarNoLugar() {
      VA.salvar();
      this.scene.restart({ mapa: this.mapaId, spawn: null });
    }

    desenharNoite(forcar) {
      // dentro de casa é sempre um pouco escuro, mas de dia a luz das janelas clareia o ambiente
      const { cor, alpha } = this.def.escuro === 'caverna' ? { cor: 0x08040e, alpha: 0.42 } : this.def.escuro === 'interno'
        ? { cor: 0x160a12, alpha: 0.2 + VA.escuridao(VA.estado.min).alpha * 0.4 }
        : VA.escuridao(VA.estado.min);
      if (!forcar && Math.abs(alpha - this.ultimoEscuro) < 0.005) return;
      this.ultimoEscuro = alpha;
      const rt = this.noite;
      rt.clear();
      rt.setVisible(alpha > 0.01);
      if (alpha <= 0.01) return;
      rt.fill(cor, alpha);
      for (const l of this.luzes) {
        this.luzImg.setScale(l.r / 48);
        rt.erase(this.luzImg, l.x + MARGEM, l.y + MARGEM);
      }
    }

    // o que está na frente do jogador e pode receber o F (NPC ou objeto)
    alvoInteracao() {
      // no meio de uma luta da história só valem os objetos que fazem parte dela: as rodas da Mão do Mar, a corda do Sineiro e os lampiões da Fome
      const luta = !!this.luta34, vale = (it) => !luta || /(_corda|_lamp\d|^a4_roda\d|^a5_balde\d|^a6_(?:pega|da)\d)$/.test(it.acao || '');
      const p = this.player;
      const v = VETOR[p.dir];
      const fx = p.x + v[0] * 12, fy = p.y - 4 + v[1] * 12;
      let melhor = null, md = 1e9;
      for (const n of luta ? [] : this.npcs) {
        if (!n.dados.fala || !n.active) continue;
        // companheiro que segue o herói dá a vez a portas, objetos e outras pessoas ao alcance
        const d = Math.hypot(n.x - fx, n.y - 4 - fy) + (n.grupo && n.modo === 'seguir' ? 1000 : 0);
        if (d % 1000 < (n.dados.raio || 14) && d < md) { md = d; melhor = { npc: n }; }
      }
      for (const it of this.interativos) {
        const d = Math.hypot(it.x - fx, it.y - fy);
        if (vale(it) && d < it.raio + (luta ? 12 : 0) && d < md) { md = d; melhor = { it }; } // na luta não precisa mirar tão certo
      }
      return melhor;
    }

    // balãozinho "F Interagir" em cima do alvo
    atualizarDica(livre) {
      const p = this.player;
      let alvo = null, texto = '';
      if (this.cama) { alvo = { x: this.cama.x, y: this.cama.topo - 2 }; texto = 'Levantar'; }
      else if (livre && !p.pulando && !p.atacando) {
        const m = this.alvoInteracao();
        if (m && m.npc) { alvo = { x: m.npc.x, y: m.npc.y - 30 }; texto = 'Falar'; }
        else if (m) { alvo = { x: m.it.x, y: Math.min(m.it.topo, m.it.y - 8) - 2 }; texto = m.it.rotulo || (m.it.cama ? 'Deitar' : 'Interagir'); }
      }
      const cam = this.cameras.main;
      if (livre && this.dicaLuta) { // a luta mostra onde apertar, mesmo de longe; fora da tela, a dica fica na borda, do lado certo
        const l = this.dicaLuta, v = cam.worldView, x = Math.max(v.x + 34, Math.min(v.right - 34, l.x)), y = Math.max(v.y + 44, Math.min(v.bottom - 60, l.y));
        alvo = { x, y }; texto = l.x > v.right ? l.texto + ' →' : l.x < v.x ? '← ' + l.texto : l.texto;
      }
      if (!alvo) return VA.ui.dicaInteracao(null);
      const r = this.game.canvas.getBoundingClientRect();
      const sx = r.left + (alvo.x - cam.worldView.x) * cam.zoom * (r.width / this.scale.width);
      const sy = r.top + (alvo.y - cam.worldView.y) * cam.zoom * (r.height / this.scale.height);
      VA.ui.dicaInteracao(texto, sx, sy);
    }

    // ---------- estamina ----------
    gastarEstamina(n) {
      const est = VA.estado;
      if (VA.testes && VA.testes.ativo('deusEstamina')) { est.estamina = 100; this.player.exausto = false; return true; }
      if (this.player.exausto || est.estamina < n) { VA.sfx('negado'); VA.ui.estamina(est.estamina, 100, true, true); return false; }
      est.estamina = Math.max(0, est.estamina - n);
      this.ultimoGasto = this.time.now;
      if (est.estamina <= 0) this.player.exausto = true;
      return true;
    }
    atualizarEstamina(dt, correndo) {
      const est = VA.estado, p = this.player;
      if (correndo) {
        est.estamina = Math.max(0, est.estamina - 22 * dt / 1000);
        this.ultimoGasto = this.time.now;
        if (est.estamina <= 0) { p.exausto = true; VA.combate.flutuarNoJogador('Cansado!', '#e8c860'); }
      } else if (this.time.now - this.ultimoGasto > VA.hab.espera()) {
        est.estamina = Math.min(100, est.estamina + (this.cama ? 45 : p.agachado ? 30 : 20) * VA.hab.volta() * dt / 1000);
      }
      // exausto: só volta a correr com 30% recuperado
      if (p.exausto && est.estamina >= 30) p.exausto = false;
      // compara com o que a barra MOSTRA (pulo e golpe gastam fora daqui: antes a barra
      // só era redesenhada quando a recuperação começava, e parecia "cair tudo de uma vez")
      if (Math.abs(this.estaminaMostrada - est.estamina) > 0.01 || p.exausto !== this.exaustoMostrado) {
        this.estaminaMostrada = est.estamina;
        this.exaustoMostrado = p.exausto;
        VA.ui.estamina(est.estamina, 100, p.exausto);
      }
    }

    // ---------- deitar na cama ----------
    deitar(cama) {
      const p = this.player;
      this.parar(p);
      p.agachado = false;
      this.cama = cama;
      VA.sfx('cama');
      p.body.enable = false;
      p.anims.stop();
      if (p.texture.has('deitado')) { p.setFrame('deitado'); p.setFlipY(true); }
      else { p.setFrame(0); p.setAngle(-90); }
      p.setOrigin(0.5, 0);
      p.setPosition(cama.x, cama.topo + 4);
      p.setDepth(cama.y + 1);
      this.coberta = this.add.image(cama.x, cama.y, 'coberta_' + cama.cor).setOrigin(0.5, 1).setDepth(cama.y + 2);
      this.regenAcum = 0;
      this.zzz = this.add.particles(cama.x + 4, cama.topo + 4, 'particula', {
        speedY: { min: -10, max: -6 }, speedX: { min: 2, max: 6 }, lifespan: 1600, frequency: 700,
        scale: { start: 0.9, end: 0.3 }, alpha: { start: 0.8, end: 0 }, tint: 0xd8d0ff,
      }).setDepth(950000);
      if (VA.historia.aoDeitar) VA.historia.aoDeitar(this);
    }

    // ---------- Troy, o cachorro da Celeste: segue o herói no Capítulo 2 ----------
    criarTroy(x, y) {
      if (!this.textures.exists('troy_0')) return;
      this.troy = { img: this.add.image(x, y, 'troy_0').setOrigin(0.5, 1).setDepth(y), x, y, anda: 0, latiu: 0, dir: 'd' };
    }
    // quadro do Troy LPC; devolve false se não houver (usa o desenho antigo)
    quadroTroy(t, anim, i) {
      const k = `troy|${t.dir}|${anim}|${i}`;
      if (!this.textures.exists(k)) return false;
      if (t.img.texture.key !== k) t.img.setTexture(k);
      t.img.setFlipX(false);
      return true;
    }
    // portas dos quartos: abrem quando alguém chega perto e fecham depois (4 quadros, ~0,25 s)
    atualizarPortas(dt) {
      const gente = [this.player, ...this.npcs];
      for (const d of this.portas) {
        const perto = gente.some((s) => s && s.active !== false && Math.abs(s.x - d.img.x) < 24 && s.y > d.img.y - 46 && s.y < d.img.y + 26);
        if (d.perto !== undefined && d.perto !== perto) VA.sfx('porta', { vol: VA.sfx.perto(this, d.img.x, d.img.y) });
        d.perto = perto;
        d.f = Phaser.Math.Clamp(d.f + (perto ? dt : -dt) / 80, 0, 3);
        const tex = d.nome + '_' + Math.round(d.f);
        if (d.img.texture.key !== tex) d.img.setTexture(tex);
      }
    }
    atualizarTroy(dt) {
      const t = this.troy, p = this.player;
      if (!t || !t.img.active) return;
      if (this.cama || t.sumido) { t.img.setVisible(false); return; } // sumido: viajando pela pedra (js/pedra.js)
      t.img.setVisible(true);
      const atras = { up: [0, 14], down: [0, -10], left: [17, 0], right: [-17, 0] }[p.dir] || [0, 12];
      // na luta ele fica longe, para não atrapalhar a visão. Só entra quando a missão precisa dele (fixo34: farejando)
      const longe = !t.fixo34 && VA.grupo ? VA.grupo.abrigo(this, t, 2) : null;
      const alvo = t.fixo34 || longe || { x: p.x + atras[0], y: p.y + atras[1] }, ax = alvo.x, ay = alvo.y;
      const dx = ax - t.x, dy = ay - t.y, d = Math.hypot(dx, dy);
      if (d > 4) {
        const vel = Math.min(260, 40 + d * 4) * dt / 1000;
        const s = Math.min(1, vel / d);
        t.x += dx * s; t.y += dy * s;
        const corre = vel * 1000 / dt > 90;
        t.anda += corre ? dt * 1.5 : dt; // correndo, as patas vão mais rápido
        t.dir = Math.abs(dx) >= Math.abs(dy) * 0.9 ? (dx < 0 ? 'e' : 'd') : (dy < 0 ? 'c' : 'b');
        if (!this.quadroTroy(t, corre ? 'correr' : 'andar', Math.floor(t.anda / 75) % (VA.TROY_QUADROS || 5))) {
          if (Math.abs(dx) > 1) t.img.setFlipX(dx < 0);
          t.img.setTexture(Math.floor(t.anda / 110) % 2 ? 'troy_1' : 'troy_0');
        }
      } else {
        t.anda = 0;
        if (!this.quadroTroy(t, 'parado', VA.bichos.novo('troy') ? Math.floor(this.time.now / 260) % 2 : 0) && !this.quadroTroy(t, 'andar', 0)) t.img.setTexture('troy_0');
      }
      // muito longe (ex.: depois de um teleporte): aparece do lado
      if (d > (longe ? 320 : 140)) { t.x = ax; t.y = ay; }
      t.img.setPosition(Math.round(t.x), Math.round(t.y)).setDepth(t.y);
    }
    levantar() {
      const p = this.player, cama = this.cama, m = VA.dims(p.charKey);
      this.cama = null;
      if (this.coberta) { this.coberta.destroy(); this.coberta = null; }
      if (this.zzz) { this.zzz.destroy(); this.zzz = null; }
      p.setFlipY(false).setAngle(0);
      p.setOrigin(0.5, m.pes / m.fh);
      p.baseOY = p.displayOriginY;
      p.setPosition(cama.saida.x, cama.saida.y);
      p.body.enable = true;
      p.body.reset(cama.saida.x, cama.saida.y);
      p.dir = 'down';
      this.parar(p);
      VA.ui.atualizarHud(VA.estado, this.def.nome);
      VA.salvar();
    }
    atualizarDeitado(dt, k, pediu) {
      const est = VA.estado;
      // deitado: recupera 1 PV a cada 0,6 s
      this.regenAcum += dt;
      while (this.regenAcum >= 600) {
        this.regenAcum -= 600;
        if (est.pv < est.pvMax) {
          est.pv++;
          VA.combate.flutuar(this, this.cama.x, this.cama.topo + 2, '+1', '#7dff8a');
          VA.ui.atualizarHud(est, this.def.nome);
        }
      }
      const mexeu = k.W.isDown || k.A.isDown || k.S.isDown || k.D.isDown || k.UP.isDown || k.DOWN.isDown || k.LEFT.isDown || k.RIGHT.isDown;
      const an = VA.controles.mover(); // analógico do controle ou do toque
      if ((mexeu || an.x || an.y || pediu) && performance.now() - VA.ui.fechouEm > 250) this.levantar();
    }

    interagir() {
      const p = this.player;
      const melhor = this.alvoInteracao();
      if (!melhor) return;
      if (melhor.it && melhor.it.cama) return this.deitar(melhor.it.cama);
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
        if (VA.moradores.tem(n.dados) && !n.andando) { VA.moradores.atualizar(this, n, t, this.game.loop.delta, livre); continue; }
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
      seguro('quadro', () => this.quadro(t, dt));
      seguro('camera', () => VA.camera.quadro(this, dt));
    }

    quadro(t, dt) {
      const est = VA.estado;
      const k = this.keys;
      const p = this.player;
      // consome o pedido sempre, para não "acumular" um aperto feito durante diálogos
      const pediu = this.pedidoInteracao;
      this.pedidoInteracao = false;
      const livre = !VA.ui.ocupado && !this.travado && !this.saindo;

      // relógio: 10 minutos de jogo a cada 7 segundos (dormindo, a cada 1 segundo)
      this.tempoAcum += dt;
      const passo = this.cama ? 1000 : 7000;
      if (this.tempoAcum >= passo) {
        this.tempoAcum -= passo;
        if (livre) {
          est.min += 10;
          if (est.min >= 1440) { est.min -= 1440; est.dia++; }
          VA.ui.atualizarHud(est, this.def.nome);
          this.desenharNoite();
          this.atualizarJanelas();
        }
      }

      seguro('npcs', () => this.atualizarNpcs(t, livre));
      if (this.troy) seguro('troy', () => this.atualizarTroy(dt));
      if (this.portas.length) seguro('portas', () => this.atualizarPortas(dt));
      if (VA.grupo) seguro('grupo', () => VA.grupo.atualizar(this, dt, livre));
      if (this.def.teste) seguro('teste', () => VA.cenarioTeste.atualizar(this, dt));
      else if (VA.historia.atualizar) seguro('historia', () => VA.historia.atualizar(this, dt, livre));
      seguro('combate', () => VA.combate.atualizar(this, dt));
      if (VA.xp) seguro('xp', () => VA.xp.atualizar(this, dt));
      if (VA.atmosfera) seguro('atmosfera', () => VA.atmosfera.atualizar(this, dt));
      seguro('dica', () => this.atualizarDica(livre));

      const pediuAgachar = this.pedidoAgachar;
      this.pedidoAgachar = false;
      const pediuPulo = this.pedidoPulo;
      this.pedidoPulo = false;

      // na cama: não anda, só recupera
      if (this.cama) {
        this.pedidoAtaque = null;
        this.atualizarEstamina(dt, false);
        if (livre) this.atualizarDeitado(dt, k, pediu || pediuPulo);
        return;
      }
      p.setDepth(p.y);

      // agachar (Ctrl ou C) liga/desliga
      if (livre && pediuAgachar && !p.pulando && !p.atacando) p.agachado = !p.agachado;

      // pulo (Espaço) gasta estamina — continua mesmo se um diálogo abrir no meio dele
      if (livre && pediuPulo && !p.pulando && !p.atacando && performance.now() - VA.ui.fechouEm > 250) {
        if (p.agachado) p.agachado = false;
        else if (this.gastarEstamina(VA.hab.custoPulo())) { p.pulando = true; p.puloT = 0; VA.sfx('pulo'); }
        else VA.combate.flutuarNoJogador('Sem fôlego!', '#e8c860');
      }
      this.atualizarPulo(p, dt);

      if (!livre) {
        this.pedidoAtaque = null;
        if (!p.andando && !p.atacando) this.parar(p);
        this.atualizarEstamina(dt, false);
        return;
      }

      VA.hab.atualizar(this, dt); VA.combate.processar(this);

      let dirX = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
      let dirY = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
      // sem tecla apertada, vale o analógico (controle ou toque: js/controles.js)
      const an = VA.controles.mover(), noAnalogico = !dirX && !dirY && !!(an.x || an.y);
      if (noAnalogico) { dirX = an.x; dirY = an.y; }
      const correndo = (k.SHIFT.isDown || (noAnalogico && an.correr)) &&(dirX || dirY) && !p.exausto && !p.agachado && !p.atacando;
      const vel = (p.agachado ? 34 : correndo ? 115 : 72) * VA.hab.passo() * (VA.testes && VA.testes.ativo('deusRapido') ? 2.2 : 1);
      this.atualizarEstamina(dt, correndo);
      if (p.atacando) {
        p.setVelocity(0, 0);
      } else if (dirX || dirY) {
        const len = Math.hypot(dirX, dirY);
        p.setVelocity((dirX / len) * vel, (dirY / len) * vel);
        p.dir = noAnalogico ? VA.controles.direcao(dirX, dirY, p.dir) : dirX ? (dirX < 0 ? 'left' : 'right') : dirY < 0 ? 'up' : 'down';
        this.animarAndar(p);
        p.anims.timeScale = correndo ? 1.6 : 1;
      } else {
        this.parar(p);
      }
      // agachado (estilo Minecraft): pose própria parado e caminhada agachada
      if (p.agachado && !p.atacando) {
        const anim = p.charKey + '_ag_' + p.dir;
        if ((dirX || dirY) && this.anims.exists(anim)) p.anims.play(anim, true);
        else { p.anims.stop(); p.setFrame('agachar' + VA.DIRS[p.dir]); }
      }
      // no ar: pose de pulo por cima da de andar/parado
      if (p.pulando) { p.anims.stop(); p.setFrame('pulo' + VA.DIRS[p.dir]); }

      if (pediu && !p.pulando && performance.now() - VA.ui.fechouEm > 250) this.interagir();

      for (const g of this.def.gatilhos) {
        if (p.x < g.x || p.x > g.x + g.w || p.y < g.y || p.y > g.y + g.h) continue;
        if (g.tipo === 'porta' && p.dir === (g.dir || 'up')) this.irPara(g.alvo[0], g.alvo[1]);
        else if (g.tipo === 'saida') this.irPara(g.alvo[0], g.alvo[1]);
        else if (g.tipo === 'evento') seguro('evento ' + g.id, () => VA.historia.evento(this, g.id));
      }
    }
  }

  VA.Boot = Boot;
  VA.Mundo = Mundo;
})();
