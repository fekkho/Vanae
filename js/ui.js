// VANAE — interface em HTML por cima do jogo (diálogos, HUD, objetivos, cutscenes).
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  VA.esperar = (ms) => new Promise((r) => setTimeout(r, ms));

  const ui = (VA.ui = { ocupado: false, fechouEm: 0 });

  function subst(t) { return String(t).replace(/\{nome\}/g, (VA.estado && VA.estado.nome) || 'Aventureiro'); }

  function desenharRetrato(charKey) {
    const cv = $('retrato');
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, cv.width, cv.height);
    const src = VA.construirArte().chars[charKey];
    if (src) g.drawImage(src, 0, 0, 16, 22, 0, 0, 48, 66);
  }

  // falas: string (narrador) ou { c: charKey, n: nome, t: texto, op: [{t, v}] }
  // Resolve com o valor da última escolha feita (se houver).
  ui.falar = function (falas) {
    return new Promise((resolve) => {
      const el = $('dialogo'), nomeEl = $('dlg-nome'), textoEl = $('dlg-texto'), opEl = $('dlg-opcoes'), retBox = $('dlg-retrato');
      let i = 0, escolha = null, digitando = false, timer = null, txt = '', sel = 0, opcoes = null;
      ui.ocupado = true;
      el.classList.remove('oculto');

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
        let k = 0;
        clearInterval(timer);
        timer = setInterval(() => {
          k += 1;
          textoEl.textContent = txt.slice(0, k);
          if (k >= txt.length) fimDigitar();
        }, 20);
      };
      const avancar = () => {
        if (digitando) { fimDigitar(); return; }
        if (opcoes) escolha = opcoes[sel].v;
        i++;
        if (i >= falas.length) fechar(); else mostrar();
      };
      const fechar = () => {
        clearInterval(timer);
        el.classList.add('oculto');
        window.removeEventListener('keydown', onKey, true);
        el.removeEventListener('click', onClick);
        ui.ocupado = false;
        ui.fechouEm = performance.now();
        resolve(escolha);
      };
      const onKey = (e) => {
        const k = e.key.toLowerCase();
        if (opcoes && !digitando && (k === 'arrowup' || k === 'w')) { sel = (sel + opcoes.length - 1) % opcoes.length; marcar(); e.preventDefault(); return; }
        if (opcoes && !digitando && (k === 'arrowdown' || k === 's')) { sel = (sel + 1) % opcoes.length; marcar(); e.preventDefault(); return; }
        if (k === 'e' || k === ' ' || k === 'enter') {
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
      el.classList.remove('novo'); void el.offsetWidth; el.classList.add('novo');
    }
    el.classList.remove('oculto');
  };

  ui.hudVisivel = function (v) {
    ['hud', 'dicas'].forEach((id) => $(id).classList.toggle('oculto', !v));
  };
  ui.atualizarHud = function (est, local) {
    const h = Math.floor(est.min / 60), mi = est.min % 60;
    $('hud-dia').textContent = 'Dia ' + est.dia;
    $('hud-hora').textContent = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
    $('hud-local').textContent = local || '';
    $('hud-ouro').textContent = est.ouro;
    $('hud-pv').textContent = est.pv + '/' + est.pvMax;
    $('hud-nome').textContent = est.nome;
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

  // cartão preto de capítulo. `noEscuro` roda enquanto a tela está preta.
  ui.cartao = async function (titulo, sub, noEscuro) {
    const el = $('cartao');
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
    $('mapa-mundo').classList.toggle('oculto', !abrir);
    const local = VA.cena && VA.cena.def ? VA.cena.def.nome : null;
    $('mapa-local').textContent = local ? 'Você está em Tryburg' + (local !== 'Tryburg' ? ' · ' + local : '') : 'O continente de Vanae';
    if (VA.cena) ui.ocupado = abrir;
  };
})();
