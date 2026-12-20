// VANAE — interface em HTML por cima do jogo (diálogos, HUD, objetivos, cutscenes).
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  VA.esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  // efeitos sonoros: js/efeitos.js troca por sons de verdade (sem ele, o jogo fica só sem som)
  VA.sfx = Object.assign(() => {}, { voz: () => 0, deixa: () => {}, aplicar: () => {}, perto: () => 0 });

  const ui = (VA.ui = { ocupado: false, fechouEm: 0 });

  // opções do menu (salvas no navegador, separadas do save do jogo)
  const CHAVE_OP = 'vanae_opcoes';
  VA.opcoes = Object.assign({ logAberto: false, textoRapido: false, dicas: true }, JSON.parse(localStorage.getItem(CHAVE_OP) || '{}'));
  VA.salvarOpcoes = () => localStorage.setItem(CHAVE_OP, JSON.stringify(VA.opcoes));

  // ---------- erros: aparecem num aviso no canto, para o jogador poder mandar print ----------
  const errosVistos = new Set();
  VA.mostrarErro = function (e, onde) {
    const msg = (e && (e.message || e.reason && e.reason.message)) || String(e);
    const chave = (onde || '') + msg;
    console.error('[VANAE]', onde || '', e);
    if (errosVistos.has(chave)) return; // o mesmo erro a cada quadro só aparece uma vez
    errosVistos.add(chave);
    const pilha = ((e && e.stack) || '').split('\n').slice(1, 3).map((l) => l.trim().replace(/^at /, '').replace(/\(?(file|https?):\/\/[^)]*\/(js\/[^)]+)\)?/, '$2')).join(' · ');
    let el = document.getElementById('erro-aviso');
    if (!el) {
      el = document.createElement('div');
      el.id = 'erro-aviso';
      document.body.appendChild(el);
      el.addEventListener('click', () => el.classList.add('oculto'));
    }
    el.innerHTML = `<b>Ops, deu um erro${onde ? ` (${onde})` : ''}</b><span>${msg.replace(/</g, '&lt;')}</span><small>${pilha.replace(/</g, '&lt;')}</small><i>Tire um print e mande pro Felipe · clique para fechar</i>`;
    el.classList.remove('oculto');
  };
  window.addEventListener('error', (ev) => VA.mostrarErro(ev.error || ev.message));
  window.addEventListener('unhandledrejection', (ev) => VA.mostrarErro(ev.reason || 'promessa recusada'));

  // {nome} vira o nome do herói; {agachar}, {atacar}... viram o botão do aparelho em uso (js/controles.js)
  function subst(t) { return VA.controles.texto(t).replace(/\{nome\}/g, (VA.estado && VA.estado.nome) || 'Aventureiro'); }

  // ---------- aba de rolagens ----------
  let novas = 0;
  ui.alternarLog = function (abrir) {
    const el = $('log');
    const aberto = abrir !== undefined ? abrir : el.classList.contains('recolhido');
    el.classList.toggle('recolhido', !aberto);
    VA.opcoes.logAberto = aberto;
    VA.salvarOpcoes();
    if (aberto) { novas = 0; $('log-novas').classList.add('oculto'); const l = $('log-lista'); l.scrollTop = l.scrollHeight; }
    const op = $('op-log'); if (op) op.checked = aberto;
  };
  ui.novaRolagem = function () {
    if (!$('log').classList.contains('recolhido')) return;
    novas++;
    const b = $('log-novas');
    b.textContent = novas > 99 ? '99+' : novas;
    b.classList.remove('oculto', 'pula'); void b.offsetWidth; b.classList.add('pula');
  };
  window.addEventListener('DOMContentLoaded', () => {
    $('log-lista').innerHTML = '<div class="vazio">Nenhuma rolagem ainda. Ataque algo!</div>';
    $('log').classList.toggle('recolhido', !VA.opcoes.logAberto);
    $('log-aba').onclick = (e) => { e.stopPropagation(); ui.alternarLog(); };
  });

  ui.desenharRetrato = desenharRetrato;
  function desenharRetrato(charKey, cv = $('retrato')) {
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, cv.width, cv.height);
    const src = VA.construirArte().chars[charKey];
    if (!src) return;
    const m = VA.dims(charKey);
    if (!m.ext) return g.drawImage(src, 0, 0, 16, 22, 0, 0, 48, 66);
    // folha externa (LPC/PixelLab): recorte centrado no corpo, na proporção do retrato
    const sw = 18, sh = Math.round((sw * cv.height) / cv.width);
    const sx = Math.floor((m.fw - sw) / 2), sy = Math.max(0, m.pes - (m.alt || sh) - 1);
    g.drawImage(src, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  }

  // falas: string (narrador) ou { c: charKey, n: nome, t: texto, op: [{t, v}] }
  // Resolve com o valor da última escolha feita (se houver).
  ui.falar = function (falas) {
    return new Promise((resolve) => {
      const el = $('dialogo'), nomeEl = $('dlg-nome'), textoEl = $('dlg-texto'), opEl = $('dlg-opcoes'), retBox = $('dlg-retrato');
      let i = 0, escolha = null, digitando = false, timer = null, txt = '', sel = 0, opcoes = null;
      ui.ocupado = true;
      el.classList.remove('oculto');
      document.body.classList.add('em-dialogo');

      const marcar = () => [...opEl.children].forEach((b, j) => b.classList.toggle('sel', j === sel));
      const renderOpcoes = () => {
        opEl.innerHTML = '';
        opcoes.forEach((o, j) => {
          const b = document.createElement('button');
          b.textContent = subst(o.t);
          b.onclick = (ev) => { ev.stopPropagation(); sel = j; avancar(); };
          b.onmouseenter = () => { sel = j; marcar(); };
          opEl.appendChild(b);
        });
        marcar();
      };
      const fimDigitar = () => {
        clearInterval(timer);
        digitando = false;
        textoEl.textContent = txt;
        el.classList.toggle('com-opcoes', !!opcoes);
        if (opcoes) renderOpcoes();
      };
      const mostrar = () => {
        let f = falas[i];
        if (typeof f === 'string') f = { t: f };
        nomeEl.textContent = f.n ? subst(f.n) : '';
        nomeEl.style.display = f.n ? '' : 'none';
        el.classList.toggle('narrador', !f.n);
        if (f.c) { retBox.style.display = ''; desenharRetrato(f.c); } else retBox.style.display = 'none';
        txt = subst(f.t);
        textoEl.textContent = '';
        opEl.innerHTML = '';
        el.classList.remove('com-opcoes');
        opcoes = f.op || null;
        sel = 0;
        digitando = true;
        VA.sfx.deixa({ ...f, t: txt });
        const voz = VA.sfx.voz(f), salto = VA.opcoes.textoRapido ? 8 : 3;
        let k = 0;
        clearInterval(timer);
        timer = setInterval(() => {
          k += 1;
          textoEl.textContent = txt.slice(0, k);
          if (k % salto === 1 && /[\wÀ-ú]/.test(txt[k - 1] || '')) VA.sfx('letra', { f: voz });
          if (k >= txt.length) fimDigitar();
        }, VA.opcoes.textoRapido ? 6 : 20);
      };
      const avancar = () => {
        VA.sfx('avancar');
        if (digitando) { fimDigitar(); return; }
        if (opcoes) escolha = opcoes[sel].v;
        i++;
        if (i >= falas.length) fechar(); else mostrar();
      };
      const fechar = () => {
        clearInterval(timer);
        el.classList.add('oculto');
        document.body.classList.remove('em-dialogo');
        window.removeEventListener('keydown', onKey, true);
        el.removeEventListener('click', onClick);
        ui.ocupado = false;
        ui.fechouEm = performance.now();
        resolve(escolha);
      };
      const onKey = (e) => {
        const k = e.key.toLowerCase();
        if (opcoes && !digitando && (k === 'arrowup' || k === 'w')) { sel = (sel + opcoes.length - 1) % opcoes.length; marcar(); VA.sfx('passar'); e.preventDefault(); return; }
        if (opcoes && !digitando && (k === 'arrowdown' || k === 's')) { sel = (sel + 1) % opcoes.length; marcar(); VA.sfx('passar'); e.preventDefault(); return; }
        if (k === 'f' || k === ' ' || k === 'enter') {
          e.preventDefault();
          if (e.repeat) return;
          avancar();
        }
      };
      const onClick = () => avancar();
      window.addEventListener('keydown', onKey, true);
      el.addEventListener('click', onClick);
      mostrar();
    });
  };

  ui.objetivo = function (texto) {
    const el = $('objetivo');
    if (!texto) { el.classList.add('oculto'); return; }
    if ($('obj-texto').textContent !== texto) {
      $('obj-texto').textContent = texto;
      VA.sfx('objetivo');
      el.classList.remove('novo'); void el.offsetWidth; el.classList.add('novo');
    }
    el.classList.remove('oculto');
  };

  ui.hudVisivel = function (v) {
    ['hud', 'dicas', 'hotbar-area', 'log'].forEach((id) => $(id).classList.toggle('oculto', !v));
    if (v && !VA.opcoes.dicas) $('dicas').classList.add('oculto');
  };
  // balãozinho "F Interagir" em cima do NPC/objeto (posição em pixels da tela)
  let dicaTexto = null;
  ui.dicaInteracao = function (texto, x, y) {
    const el = $('dica-f');
    if (!el) return;
    if (!texto || ui.ocupado) { el.classList.remove('visivel'); dicaTexto = null; return; }
    if (texto !== dicaTexto) { el.querySelector('span').textContent = texto; dicaTexto = texto; }
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
    el.classList.add('visivel');
  };

  // ---------- barras em pixel art (vida e estamina) ----------
  // desenhadas num canvas de 98x10 ampliado 2x: moldura de ouro com contorno escuro, losango na ponta de fora
  // e o líquido em 4 faixas de cor (brilho, cor, sombra, fundo). A vida usa o mesmo desenho espelhado no CSS.
  const PALETAS = {
    vida: { c: ['#ffa088', '#e8402c', '#b02418', '#6a100a'], vazio: ['#3a120c', '#240806'] },
    estamina: { c: ['#fff4a8', '#f2c030', '#c88a10', '#7a4a08'], vazio: ['#3a2a0a', '#221806'] },
    exausto: { c: ['#ffc898', '#e86030', '#a83018', '#601408'], vazio: ['#3a1a0a', '#221006'] },
  };
  ui.pintarBarra = function (cv, frac, nome) {
    if (!cv || !cv.getContext) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, pal = PALETAS[nome] || PALETAS.estamina;
    const px = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
    g.clearRect(0, 0, W, H);
    const bw = W - 4; // corpo da barra; o losango fica nos últimos pixels
    // contorno escuro com os cantos cortados
    px(1, 0, bw - 2, H, '#120a05'); px(0, 1, bw, H - 2, '#120a05');
    // moldura de ouro: friso claro em cima, sombra embaixo
    px(1, 1, bw - 2, H - 2, '#b88418'); px(2, 1, bw - 4, 1, '#f6d880'); px(2, H - 2, bw - 4, 1, '#6a4a10');
    // poço escuro onde fica o líquido
    px(2, 2, bw - 4, H - 4, '#120a05');
    const fx = 3, fy = 3, fw = bw - 6, fh = H - 6;
    const n = Math.round(Math.max(0, Math.min(1, frac)) * fw);
    // parte vazia
    px(fx, fy, fw, fh, pal.vazio[1]); px(fx, fy, fw, 1, '#0a0503');
    if (n < fw) px(fx + n, fy + fh - 1, fw - n, 1, pal.vazio[0]);
    // líquido em faixas
    if (n > 0) {
      for (let r = 0; r < fh; r++) px(fx, fy + r, n, 1, pal.c[Math.min(3, Math.round(r * 3 / (fh - 1)))]);
      // divisões a cada 8 px, como gomos
      for (let x = fx + 8; x < fx + n - 1; x += 8) px(x, fy + 1, 1, fh - 1, pal.c[2]);
      // ponta do líquido um pouco mais clara
      if (n > 1) px(fx + n - 1, fy, 1, fh - 1, pal.c[0]);
    }
    // losango de ouro na ponta de fora
    const cx = W - 5, cy = Math.floor(H / 2);
    for (let r = -4; r <= 4; r++) { const h = 4 - Math.abs(r); px(cx - h, cy + r, 2 * h + 1, 1, '#120a05'); }
    for (let r = -3; r <= 3; r++) { const h = 3 - Math.abs(r); px(cx - h, cy + r, 2 * h + 1, 1, r < 0 ? '#f6d880' : r === 0 ? '#e0a830' : '#a87010'); }
    px(cx - 1, cy - 1, 1, 1, '#fff6c8');
  };

  // barra de estamina (perto da barra de itens)
  ui.estamina = function (v, max, exausto, negado) {
    const el = $('estamina');
    if (!el) return;
    ui.pintarBarra(el.querySelector('canvas'), v / max, exausto ? 'exausto' : 'estamina');
    el.classList.toggle('exausto', !!exausto);
    el.classList.toggle('cheia', v >= max);
    if (negado) { el.classList.remove('negado'); void el.offsetWidth; el.classList.add('negado'); }
  };

  ui.atualizarHud = function (est, local) {
    const h = Math.floor(est.min / 60), mi = est.min % 60;
    $('hud-dia').textContent = 'Dia ' + est.dia;
    $('hud-hora').textContent = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
    $('hud-local').textContent = local || '';
    $('hud-ouro').textContent = est.ouro;
    if (ui.ouroMostrado !== undefined && est.ouro !== ui.ouroMostrado) VA.sfx('moeda');
    ui.ouroMostrado = est.ouro;
    $('hud-pv').textContent = est.pv + '/' + est.pvMax;
    $('hud-nome').textContent = est.nome;
    // barra de vida (ao lado da bola do nível): treme quando perde vida, pisca quando está baixa
    const vida = $('vida');
    if (vida) {
      const frac = Math.max(0, Math.min(1, est.pv / est.pvMax));
      ui.pintarBarra(vida.querySelector('canvas'), frac, 'vida');
      $('vida-num').textContent = est.pv + '/' + est.pvMax;
      vida.classList.toggle('baixa', frac <= 0.3);
      if (ui.pvMostrado !== undefined && est.pv < ui.pvMostrado) { vida.classList.remove('ferido'); void vida.offsetWidth; vida.classList.add('ferido'); }
      ui.pvMostrado = est.pv;
    }
  };

  // o grito: "VANAE" sete vezes
  ui.grito = async function (aoGritar) {
    const el = $('grito');
    el.innerHTML = '';
    el.classList.remove('oculto', 'flash');
    const pos = [[50, 50], [22, 30], [76, 28], [30, 72], [72, 70], [50, 22], [50, 52]];
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('span');
      s.textContent = 'VANAE';
      s.style.left = pos[i][0] + '%';
      s.style.top = pos[i][1] + '%';
      s.style.fontSize = 3 + i * 0.9 + 'rem';
      if (i === 6) s.classList.add('ultimo');
      el.appendChild(s);
      VA.sfx('vanae', { i });
      if (aoGritar) aoGritar(i);
      await VA.esperar(820 - i * 50);
    }
    await VA.esperar(500);
    el.classList.add('flash');
    await VA.esperar(1100);
    el.classList.add('oculto');
    el.classList.remove('flash');
    el.innerHTML = '';
  };

  // barra de vida de chefe, no topo da tela. ui.chefe(null) esconde.
  ui.chefe = function (a) {
    let el = $('chefe');
    if (!a) { if (el) el.classList.add('oculto'); return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'chefe';
      el.innerHTML = '<span id="chefe-nome"></span><div class="chefe-barra"><i id="chefe-vida"></i><b id="chefe-rastro"></b></div>';
      document.body.appendChild(el);
    }
    if (!el.dataset.visto || el.classList.contains('oculto')) VA.sfx('chefe');
    el.dataset.visto = '1';
    el.classList.remove('oculto');
    el.classList.toggle('furia', !!a.fase2);
    $('chefe-nome').textContent = a.nome;
    const pct = Math.max(0, (a.pv / a.pvMax) * 100) + '%';
    $('chefe-vida').style.width = pct;
    $('chefe-rastro').style.width = pct;
  };

  // aviso curto no topo da tela (ex.: "Nova página no Diário"); vários se empilham
  ui.aviso = function (texto) {
    VA.sfx(/página/i.test(texto) ? 'pagina' : /^Missão/.test(texto) ? 'missao' : /^(Recebeu|Encontrou|Recompensa|Comprou|Erva)/.test(texto) ? 'item' : 'aviso');
    let caixa = $('avisos');
    if (!caixa) { caixa = document.createElement('div'); caixa.id = 'avisos'; document.body.appendChild(caixa); }
    const a = document.createElement('div');
    a.className = 'aviso';
    a.textContent = texto;
    caixa.appendChild(a);
    setTimeout(() => a.classList.add('sai'), 3200);
    setTimeout(() => a.remove(), 3700);
  };

  // cartão preto de capítulo. `noEscuro` roda enquanto a tela está preta.
  ui.cartao = async function (titulo, sub, noEscuro) {
    const el = $('cartao');
    VA.sfx('capitulo');
    $('cartao-titulo').textContent = titulo;
    $('cartao-sub').textContent = sub || '';
    el.classList.remove('oculto');
    void el.offsetWidth;
    el.classList.add('visivel');
    await VA.esperar(900);
    if (noEscuro) await noEscuro();
    await VA.esperar(2800);
    el.classList.remove('visivel');
    await VA.esperar(900);
    el.classList.add('oculto');
  };

  // mapa do mundo (tecla M)
  ui.mapaAberto = false;
  ui.alternarMapa = function (forcar) {
    const abrir = forcar !== undefined ? forcar : !ui.mapaAberto;
    if (abrir && ui.ocupado) return;
    ui.mapaAberto = abrir;
    VA.sfx('pagina');
    $('mapa-mundo').classList.toggle('oculto', !abrir);
    const local = VA.cena && VA.cena.def ? VA.cena.def.nome : null;
    $('mapa-local').textContent = local ? 'Você está em Tryburg' + (local !== 'Tryburg' ? ' · ' + local : '') : 'O continente de Vanae';
    if (VA.cena) ui.ocupado = abrir;
  };
})();
