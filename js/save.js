// Lagoa Poucas Bolas — progresso salvo no navegador (localStorage).
// Mais tarde, quando entrar o login com Discord, estes dados vão para o Supabase.

const Save = {
  key: 'lpb_save_v1',
  data: null,

  load() {
    try {
      this.data = JSON.parse(localStorage.getItem(this.key));
    } catch (e) {
      this.data = null;
    }
    if (!this.data || typeof this.data !== 'object') this.data = {};
    this.data.album = this.data.album || {};
    this.data.bestScore = this.data.bestScore || 0;
    this.data.games = this.data.games || 0;
    this.data.totalFish = this.data.totalFish || 0;
    this.data.muted = !!this.data.muted;
    if (typeof this.data.coins !== 'number') {
      // quem já jogava antes da loja recebe pelos peixes que já pescou
      this.data.coins = FISH.reduce((sum, f) => {
        const e = this.data.album[f.id];
        return sum + (e ? e.count * RARITIES[f.raridade].moedas : 0);
      }, 0);
    }
    this.data.owned = this.data.owned || {};
    this.data.look = { ...DEFAULT_LOOK, ...this.data.look };
    for (const slot in DEFAULT_LOOK) {
      const item = ITEM_BY_ID[this.data.look[slot]];
      if (!item || item.slot !== slot || !this.owns(item)) this.data.look[slot] = DEFAULT_LOOK[slot];
    }
    this.look = this.resolveLook();
    return this.data;
  },

  // progresso de visitante, enviado uma única vez quando a conta é criada
  exportLocal() {
    const d = this.data;
    return { album: d.album, moedas: d.coins, itens: Object.keys(d.owned), visual: d.look };
  },

  // troca os dados pelos da conta; liveRun = partida em andamento, ainda não enviada
  applyServer(st, liveRun) {
    const d = this.data;
    d.album = st.album;
    d.coins = st.moedas;
    d.owned = Object.fromEntries(st.itens.map(id => [id, true]));
    d.look = { ...DEFAULT_LOOK, ...st.visual };
    d.bestScore = st.recorde;
    d.games = st.partidas;
    d.totalFish = st.peixes;
    this.look = this.resolveLook();
    if (liveRun) {
      for (const c of liveRun.catches) this.registerCatch(FISH_BY_ID[c.id], c.cm);
      d.coins += liveRun.coins;
    }
  },

  // ---------- loja ----------
  look: null, // itens equipados, já como objetos de ITEMS

  resolveLook(extra) {
    const ids = { ...this.data.look, ...extra };
    const out = {};
    for (const slot in DEFAULT_LOOK) out[slot] = ITEM_BY_ID[ids[slot]];
    return out;
  },

  owns(item) { return item.preco === 0 || !!this.data.owned[item.id]; },

  equipped(item) { return this.data.look[item.slot] === item.id; },

  equip(item) {
    if (!this.owns(item)) return false;
    this.data.look[item.slot] = item.id;
    this.look = this.resolveLook();
    this.persist();
    return true;
  },

  buy(item) {
    if (this.owns(item) || this.data.coins < item.preco) return false;
    this.data.coins -= item.preco;
    this.data.owned[item.id] = true;
    return this.equip(item);
  },

  addCoins(n) {
    this.data.coins += n;
    this.persist();
  },

  // conectado, quem guarda o progresso é o servidor; aqui fica só a opção de som
  persist() {
    if (Cloud.logged) {
      try {
        const local = JSON.parse(localStorage.getItem(this.key)) || {};
        local.muted = this.data.muted;
        localStorage.setItem(this.key, JSON.stringify(local));
      } catch (e) { /* armazenamento bloqueado */ }
      return;
    }
    try {
      localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch (e) { /* armazenamento cheio ou bloqueado */ }
  },

  registerCatch(sp, cm) {
    const album = this.data.album;
    const entry = album[sp.id] || (album[sp.id] = { count: 0, best: 0, first: Date.now() });
    const isNew = entry.count === 0;
    const isRecord = !isNew && cm > entry.best;
    entry.count++;
    if (cm > entry.best) entry.best = cm;
    this.data.totalFish++;
    this.persist();
    return { isNew, isRecord };
  },

  finishGame(score) {
    this.data.games++;
    const isBest = score > this.data.bestScore;
    if (isBest) this.data.bestScore = score;
    this.persist();
    return isBest;
  },

  speciesFound() {
    return FISH.filter(f => this.data.album[f.id] && this.data.album[f.id].count > 0).length;
  },
};

const Sfx = {
  ctx: null,
  muted: false,

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      this.ctx = null;
    }
  },

  tone(freq, dur, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
    if (this.muted || !this.ctx) return;
    const c = this.ctx;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  },

  bite()  { this.tone(480, 0.12, 'square', 0.07, 360); this.tone(900, 0.1, 'square', 0.05, 0, 0.1); },
  win()   { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.12, 0, i * 0.08)); },
  newFish() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.1, 0, 0.35 + i * 0.09)); },
  lose()  { this.tone(320, 0.4, 'sawtooth', 0.06, -220); },
  trash() { this.tone(150, 0.25, 'square', 0.08, -70); this.tone(110, 0.25, 'square', 0.06, -40, 0.12); },
  buy()   { [988, 1319].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.1, 0, i * 0.08)); },
  equip() { this.tone(660, 0.08, 'triangle', 0.08); },
  tick()  { this.tone(1200, 0.03, 'square', 0.03); },
  end()   { [659, 523, 392, 523].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.1, 0, i * 0.15)); },
};
