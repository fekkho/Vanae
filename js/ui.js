// Lagoa Poucas Bolas — telas em HTML (menu, ajuda, pausa, resultados, álbum).

const UI = {
  screens: ['menu', 'help', 'pause', 'over', 'album', 'shop', 'rank'],
  rankBack: 'menu',
  rankTab: 'semana',
  current: 'menu',
  shopBack: 'menu',
  shopTab: 'vara',
  shopItem: null,
  albumBack: 'menu',

  $(id) { return document.getElementById(id); },

  init() {
    this.$('btn-play').onclick = () => startRound();
    this.$('btn-album').onclick = () => this.showAlbum('menu');
    this.$('btn-help').onclick = () => this.show('help');
    this.$('btn-help-back').onclick = () => this.showMenu();
    this.$('btn-pause').onclick = () => pauseGame();
    this.$('btn-resume').onclick = () => resumeGame();
    this.$('btn-quit').onclick = () => quitToMenu();
    this.$('btn-again').onclick = () => startRound();
    this.$('btn-over-album').onclick = () => this.showAlbum('over');
    this.$('btn-over-menu').onclick = () => quitToMenu();
    this.$('btn-album-back').onclick = () => this.back();
    this.$('btn-shop').onclick = () => (Cloud.logged ? this.showShop('menu') : Cloud.login());
    this.$('btn-over-shop').onclick = () => this.showShop('over');
    this.$('btn-shop-back').onclick = () => this.back();
    this.$('btn-buy').onclick = () => this.buyOrEquip();
    this.$('btn-rank').onclick = () => this.showRank('menu');
    this.$('btn-over-rank').onclick = () => this.showRank('over');
    this.$('btn-rank-back').onclick = () => this.back();
    this.$('btn-login').onclick = () => Cloud.login();
    this.$('btn-logout').onclick = () => Cloud.logout();
    const mute = this.$('btn-mute');
    const speaker = '<path d="M4 9h4l5-4v14l-5-4H4z"/>';
    const setMuteIcon = () => {
      mute.innerHTML = `<svg viewBox="0 0 24 24">${speaker}${Sfx.muted
        ? '<path d="M17 9l5 5M22 9l-5 5"/>'
        : '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`;
    };
    setMuteIcon();
    mute.onclick = () => {
      Sfx.muted = !Sfx.muted;
      Save.data.muted = Sfx.muted;
      Save.persist();
      setMuteIcon();
      Sfx.init();
    };
  },

  hideAll() {
    for (const s of this.screens) this.$(s).classList.add('hidden');
  },

  show(id) {
    this.hideAll();
    this.$(id).classList.remove('hidden');
    this.current = id;
  },

  // volta de álbum, loja ou ajuda para a tela de onde o jogador veio
  back() {
    if (!['album', 'shop', 'help', 'rank'].includes(this.current)) return;
    const to = this.current === 'album' ? this.albumBack : this.current === 'shop' ? this.shopBack : this.current === 'rank' ? this.rankBack : 'menu';
    if (to === 'over') this.show('over');
    else this.showMenu();
  },

  // ---------- CONTA ----------
  updateAccount() {
    const p = Cloud.player;
    this.$('play-hint').textContent = Cloud.logged ? '2 minutos, 3 iscas' : 'Entre com o Discord';
    this.$('shop-hint').textContent = Cloud.logged ? 'Varas e visual do pescador' : 'Entre com o Discord';
    this.$('btn-login').classList.toggle('hidden', Cloud.logged);
    this.$('account').classList.toggle('hidden', !Cloud.logged);
    if (!p) return;
    this.$('account-name').textContent = p.nome;
    this.$('account-pic').replaceChildren(this.avatar(p));
  },

  avatar(p) {
    const letter = document.createElement('span');
    letter.className = 'avatar';
    letter.textContent = (p.nome || '?').charAt(0).toUpperCase();
    if (!p.foto) return letter;
    const img = document.createElement('img');
    img.className = 'avatar';
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => img.replaceWith(letter);
    img.src = p.foto;
    return img;
  },

  // enquanto a conta carrega não dá para jogar, para a partida não ficar sem dono
  setConnecting(on) {
    this.$('btn-play').disabled = on;
    this.$('btn-shop').disabled = on;
    this.$('btn-login').disabled = on;
    this.$('login-label').textContent = on ? 'Conectando…' : 'Entrar com Discord';
    if (!on) {
      if (this.current === 'menu') this.showMenu();
      else this.updateAccount();
    }
  },

  notice(text) {
    const n = this.$('notice');
    n.textContent = text;
    n.classList.remove('hidden');
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => n.classList.add('hidden'), 6000);
  },

  // situação do salvamento, na tela de resultado
  setSync(r, status, detail) {
    if (status === 'error' && this.current !== 'over') this.notice(`Partida não salva. ${detail}`);
    if (r !== run) return;
    const el = this.$('over-sync');
    el.className = `sync ${status}`;
    el.textContent = {
      guest: 'Partida sem conta: não foi salva.',
      saving: 'Salvando na sua conta…',
      saved: 'Salvo na sua conta.',
      error: `Não salvou. ${detail} `,
    }[status];
    if (status === 'error' && !detail.includes('validada')) {
      const b = document.createElement('button');
      b.className = 'link';
      b.textContent = 'Tentar de novo';
      b.onclick = () => Cloud.finishRun(r);
      el.appendChild(b);
    }
  },

  // ---------- RANKING ----------
  showRank(back) {
    this.rankBack = back;
    this.show('rank');
    this.loadRank();
  },

  async loadRank() {
    const tabs = this.$('rank-tabs');
    tabs.replaceChildren();
    for (const [id, nome] of [['semana', 'Semana'], ['geral', 'Geral'], ['pessoal', 'Pessoal']]) {
      const b = document.createElement('button');
      b.textContent = nome;
      b.className = id === this.rankTab ? 'on' : '';
      b.onclick = () => { this.rankTab = id; this.loadRank(); };
      tabs.appendChild(b);
    }
    const tab = this.rankTab;
    this.$('rank-hint').textContent = {
      semana: 'A melhor partida de cada um nesta semana. Zera toda segunda-feira, à meia-noite.',
      geral: 'A melhor partida de cada um desde sempre.',
      pessoal: 'Suas 20 melhores partidas.',
    }[tab];
    const list = this.$('rank-list');
    const msg = (text, label, action) => {
      const p = document.createElement('p');
      p.className = 'rank-msg';
      p.textContent = text;
      list.replaceChildren(p);
      if (!label) return;
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = label;
      b.onclick = action;
      p.append(document.createElement('br'), b);
    };
    if (tab === 'pessoal' && !Cloud.logged) {
      msg('Entre para ver suas melhores partidas.', 'Entrar com Discord', () => Cloud.login());
      return;
    }
    msg('Carregando…');
    const ticket = this.rankTicket = {};
    try {
      await Cloud.queue; // espera a última partida terminar de salvar
      const data = await (tab === 'pessoal' ? Cloud.rpc('lagoa_minhas') : Cloud.rpc('lagoa_ranking', { p_tipo: tab }));
      if (ticket !== this.rankTicket) return;
      const rows = tab === 'pessoal' ? data : data.top;
      if (!rows.length) {
        msg(tab === 'semana' ? 'Ninguém pescou nesta semana ainda. O primeiro lugar está livre.' : 'Nenhuma partida registrada ainda.');
        return;
      }
      list.replaceChildren(...rows.map(r => this.rankRow(r, tab)));
      if (tab !== 'pessoal' && data.eu && !rows.some(r => r.eu)) {
        const mine = this.rankRow(data.eu, tab);
        mine.classList.add('apart');
        list.appendChild(mine);
      }
    } catch (e) {
      if (ticket === this.rankTicket) msg(Cloud.message(e), Cloud.configured() ? 'Tentar de novo' : null, () => this.loadRank());
    }
  },

  rankRow(r, tab) {
    const row = document.createElement('div');
    row.className = `rank-row${r.eu ? ' me' : ''}${r.pos <= 3 ? ' top' : ''}`;
    const cell = (cls, text) => {
      const s = document.createElement('span');
      s.className = cls;
      s.textContent = text;
      row.appendChild(s);
      return s;
    };
    cell('pos', `${r.pos}º`);
    const vara = (ITEM_BY_ID[r.vara] || ITEM_BY_ID.vara_bambu).nome;
    if (tab === 'pessoal') {
      const when = new Date(r.fim).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
      cell('who', when);
      cell('rod', `${r.peixes} peixes · ${vara}`);
    } else {
      row.appendChild(this.avatar(r));
      cell('who', r.nome);
      cell('rod', vara);
    }
    cell('pts', r.pontos.toLocaleString('pt-BR'));
    return row;
  },

  updateCoins() {
    for (const el of document.querySelectorAll('.coins')) el.textContent = Save.data.coins.toLocaleString('pt-BR');
  },

  showMenu() {
    const d = Save.data;
    this.$('menu-album').textContent = `${Save.speciesFound()} de ${FISH.length} espécies`;
    this.$('menu-stats').innerHTML =
      `<span>Recorde <b>${d.bestScore.toLocaleString('pt-BR')}</b></span>` +
      `<span>Peixes pescados <b>${d.totalFish.toLocaleString('pt-BR')}</b></span>` +
      `<span>Partidas <b>${d.games}</b></span>`;
    this.updateCoins();
    this.updateAccount();
    // a entrada animada só aparece na primeira vez
    if (this.menuSeen) this.$('menu').classList.add('seen');
    this.menuSeen = true;
    this.show('menu');
  },

  showResults(run, isBest) {
    this.$('over-score').textContent = run.score;
    this.$('over-best').textContent = isBest ? 'Novo recorde pessoal!' : `Recorde pessoal: ${Save.data.bestScore}`;
    this.$('over-best').classList.toggle('gold', isBest);

    const perfect = run.catches.filter(c => c.perfect).length;
    this.$('over-summary').innerHTML =
      `<span><b>${run.catches.length}</b> peixes</span>` +
      `<span><b>${perfect}</b> perfeitos</span>` +
      `<span><b>x${run.best}</b> maior combo</span>` +
      `<span><b>+${run.coins}</b> moedas</span>`;

    // agrupa capturas por espécie
    const byId = {};
    for (const c of run.catches) {
      const g = byId[c.id] || (byId[c.id] = { n: 0, best: 0, pts: 0 });
      g.n++;
      g.pts += c.pts;
      g.best = Math.max(g.best, c.cm);
    }
    const list = this.$('over-list');
    list.innerHTML = '';
    const ids = Object.keys(byId).sort((a, b) =>
      RARITY_ORDER.indexOf(FISH_BY_ID[b].raridade) - RARITY_ORDER.indexOf(FISH_BY_ID[a].raridade));
    if (!ids.length) {
      list.innerHTML = '<p class="empty">Nenhum peixe dessa vez... a lagoa é traiçoeira!</p>';
    }
    for (const id of ids) {
      const sp = FISH_BY_ID[id];
      const g = byId[id];
      const row = document.createElement('div');
      row.className = 'catch-row';
      const cv = this.fishCanvas(sp, 70, 40, false);
      row.appendChild(cv);
      const isNew = run.newSpecies.includes(id);
      const info = document.createElement('div');
      info.className = 'catch-info';
      info.innerHTML =
        `<div><b style="color:${RARITIES[sp.raridade].cor}">${sp.nome}</b>${isNew ? ' <span class="badge">NOVO</span>' : ''}</div>` +
        `<small>x${g.n} · maior ${fmtCm(g.best)}</small>`;
      row.appendChild(info);
      const pts = document.createElement('div');
      pts.className = 'catch-pts';
      pts.textContent = `+${g.pts}`;
      row.appendChild(pts);
      list.appendChild(row);
    }
    this.show('over');
  },

  fishCanvas(sp, w, h, silhouette) {
    const dpr = Math.min(4, (window.devicePixelRatio || 1) * 2);
    const c = document.createElement('canvas');
    c.width = w * dpr;
    c.height = h * dpr;
    c.style.width = w + 'px';
    c.style.height = h + 'px';
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    const fitW = (w * 0.86) / (sp.len * 1.06);
    const fitH = (h * 0.8) / (sp.len * sp.h * 1.55 + 6);
    const s = Math.min(fitW, fitH);
    Art.drawFish(g, sp, w / 2 + sp.len * s * 0.02, h / 2, s, 1, 0.3, { silhouette: silhouette ? '#3a4b52' : null });
    return c;
  },

  showAlbum(back) {
    this.albumBack = back;
    const grid = this.$('album-grid');
    grid.innerHTML = '';
    const album = Save.data.album;
    this.$('album-count').textContent = `${Save.speciesFound()}/${FISH.length} espécies`;
    const sorted = [...FISH].sort((a, b) => RARITY_ORDER.indexOf(a.raridade) - RARITY_ORDER.indexOf(b.raridade));
    for (const sp of sorted) {
      const e = album[sp.id];
      const known = e && e.count > 0;
      const rar = RARITIES[sp.raridade];
      const card = document.createElement('div');
      card.className = 'fish-card' + (known ? '' : ' unknown');
      card.style.setProperty('--rar', rar.cor);
      card.appendChild(this.fishCanvas(sp, 150, 84, !known));
      const body = document.createElement('div');
      body.className = 'fish-body';
      body.innerHTML = known
        ? `<div class="fish-name">${sp.nome}</div>
           <div class="rar">${rar.nome}</div>
           <p class="fish-desc">${sp.desc}</p>
           <div class="fish-stats"><span>Pescados <b>${e.count}</b></span><span>Recorde <b>${fmtCm(e.best)}</b></span></div>`
        : `<div class="fish-name">???</div>
           <div class="rar">${rar.nome}</div>
           <p class="fish-desc">Ainda não pescado. Tamanho: ${sp.size[0]} a ${sp.size[1]} cm.</p>`;
      card.appendChild(body);
      grid.appendChild(card);
    }
    this.show('album');
  },

  // ---------- LOJA ----------
  showShop(back) {
    this.shopBack = back;
    this.shopItem = Save.look[this.shopTab];
    this.renderShop();
    this.show('shop');
  },

  renderShop() {
    this.updateCoins();
    const tabs = this.$('shop-tabs');
    tabs.innerHTML = '';
    for (const s of SLOTS) {
      const b = document.createElement('button');
      b.textContent = s.nome;
      b.className = s.id === this.shopTab ? 'on' : '';
      b.onclick = () => {
        this.shopTab = s.id;
        this.shopItem = Save.look[s.id];
        this.renderShop();
        this.$('shop-grid').scrollTop = 0;
      };
      tabs.appendChild(b);
    }

    const grid = this.$('shop-grid');
    const scroll = grid.scrollTop;
    grid.innerHTML = '';
    for (const item of ITEMS.filter(i => i.slot === this.shopTab)) {
      const owned = Save.owns(item), on = Save.equipped(item);
      const card = document.createElement('button');
      card.className = 'shop-card' + (item === this.shopItem ? ' sel' : '') + (on ? ' on' : '');
      card.appendChild(this.itemCanvas(item, 150, 96));
      const name = document.createElement('b');
      name.textContent = item.nome;
      card.appendChild(name);
      const st = document.createElement('span');
      if (on) { st.className = 'st equipped'; st.textContent = 'Equipado'; }
      else if (owned) { st.className = 'st'; st.textContent = item.preco ? 'Comprado' : 'Grátis'; }
      else {
        st.className = 'st price' + (Save.data.coins < item.preco ? ' poor' : '');
        st.innerHTML = `<i class="coin"></i>${item.preco.toLocaleString('pt-BR')}`;
      }
      card.appendChild(st);
      card.onclick = () => { this.shopItem = item; this.renderShop(); };
      grid.appendChild(card);
    }
    grid.scrollTop = scroll;
    this.renderShopInfo();
  },

  renderShopInfo() {
    const item = this.shopItem;
    this.$('shop-name').textContent = item.nome;
    this.$('shop-desc').textContent = item.desc || 'Só visual: não muda a pescaria.';
    const pct = v => `${v > 1 ? '+' : '−'}${Math.round(Math.abs(v - 1) * 100)}%`;
    const fx = [];
    if (item.slot === 'vara') {
      if (item.zona !== 1) fx.push(`Zona verde ${pct(item.zona)}`);
      if (item.puxada !== 1) fx.push(`Puxada ${pct(item.puxada)}`);
      if (item.fuga !== 1) fx.push(`Fuga do peixe ${pct(item.fuga)}`);
      if (item.sorte !== 1) fx.push(`Chance de raros ${pct(item.sorte)}`);
      if (!fx.length) fx.push('Sem bônus');
    }
    this.$('shop-fx').innerHTML = fx.map(f => `<span>${f}</span>`).join('');
    const btn = this.$('btn-buy');
    const missing = item.preco - Save.data.coins;
    if (Save.equipped(item)) { btn.textContent = 'Equipado'; btn.disabled = true; }
    else if (Save.owns(item)) { btn.textContent = 'Equipar'; btn.disabled = false; }
    else if (missing > 0) { btn.textContent = `Faltam ${missing.toLocaleString('pt-BR')} moedas`; btn.disabled = true; }
    else { btn.textContent = `Comprar por ${item.preco.toLocaleString('pt-BR')}`; btn.disabled = false; }
  },

  async buyOrEquip() {
    const item = this.shopItem;
    Sfx.init();
    if (Cloud.logged) {
      const action = Save.owns(item) ? 'equip' : 'buy';
      const btn = this.$('btn-buy');
      btn.disabled = true;
      btn.textContent = action === 'buy' ? 'Comprando…' : 'Equipando…';
      try {
        await Cloud.shop(action, item);
        Sfx[action]();
      } catch (e) {
        this.notice(Cloud.message(e));
      }
      if (this.current === 'shop') this.renderShop();
      return;
    }
    if (Save.owns(item)) { if (Save.equip(item)) Sfx.equip(); }
    else if (Save.buy(item)) Sfx.buy();
    this.renderShop();
  },

  // miniatura: o pescador com o item, enquadrado na parte que muda
  itemCanvas(item, w, h) {
    const [fx, fy, s] = {
      vara: [66, -62, 0.62], chapeu: [6, -70, 2], casaco: [4, -26, 1.45],
      calca: [18, 8, 1.6], barba: [8, -56, 2.4], pele: [6, -60, 2],
    }[item.slot];
    const dpr = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
    const c = document.createElement('canvas');
    c.width = w * dpr;
    c.height = h * dpr;
    const g = c.getContext('2d');
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (w / 2 - fx * s), dpr * (h / 2 - fy * s));
    Angler.draw(g, Save.resolveLook({ [item.slot]: item.id }), 0, 0);
    return c;
  },

  // chamado a cada quadro: anima a prévia grande enquanto a loja está aberta
  tick(t) {
    if (this.current !== 'shop' || !this.shopItem || state === 'play' || state === 'catch') return;
    const c = this.$('shop-canvas');
    const w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, pw, ph);
    // a figura vai de x -46 a 156 e de y -134 a 46
    const s = Math.min(w / 214, h / 190);
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (w / 2 - 55 * s), dpr * (h / 2 + 44 * s));
    g.fillStyle = '#4b3a2a';
    g.fillRect(-44, 8, 64, 6);
    g.fillStyle = '#7a5f44';
    g.fillRect(-44, 0, 64, 9);
    Angler.draw(g, Save.resolveLook({ [this.shopItem.slot]: this.shopItem.id }), t, 0);
  },
};

function fmtCm(cm) {
  return cm.toFixed(1).replace('.', ',') + ' cm';
}
