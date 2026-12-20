// VANAE — inventário: barra de itens (1-8 / rodinha) + janela completa (I ou Tab).
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const TAM = 24, BARRA = 8;

  const inv = (VA.inv = { aberto: false, pegado: null, foco: null });

  inv.garantir = function (est) {
    if (Array.isArray(est.inv) && est.inv.length === TAM) return;
    est.inv = Array(TAM).fill(null);
    (VA.INICIAIS[est.classe] || []).forEach(([id, q], i) => { est.inv[i] = { id, q: q || 1 }; });
    est.sel = 0;
  };

  inv.item = (i) => {
    const s = VA.estado && VA.estado.inv[i];
    return s ? { ...VA.ITENS[s.id], id: s.id, q: s.q, slot: i } : null;
  };
  inv.selecionado = () => inv.item(VA.estado.sel);
  inv.tem = (id) => VA.estado.inv.some((s) => s && s.id === id);
  // coloca um item no primeiro espaço livre (ou soma no mesmo item)
  inv.dar = function (id, q = 1) {
    const est = VA.estado;
    const igual = est.inv.findIndex((s) => s && s.id === id);
    if (igual >= 0 && VA.ITENS[id].tipo === 'consumivel') est.inv[igual].q += q;
    else {
      const livre = est.inv.findIndex((s) => !s);
      if (livre < 0) return false;
      est.inv[livre] = { id, q };
    }
    VA.sfx('item');
    inv.render();
    return true;
  };

  function desenharIcone(cv, id) {
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 16, 16);
    if (!id) return;
    const ic = VA.construirItens().icones[VA.ITENS[id].icone];
    if (ic) g.drawImage(ic, 0, 0);
  }

  inv.desenharIcone = desenharIcone; // usado pelos baús (js/bau.js)

  function criarSlot(i, comTecla) {
    const el = document.createElement('div');
    el.className = 'slot';
    el.dataset.i = i;
    el.innerHTML = `<canvas width="16" height="16"></canvas>${comTecla ? `<span class="tecla">${i + 1}</span>` : ''}<b class="qtd"></b>`;
    return el;
  }
  function pintarSlot(el, i) {
    const s = VA.estado.inv[i];
    desenharIcone(el.querySelector('canvas'), s && s.id);
    el.querySelector('.qtd').textContent = s && s.q > 1 ? s.q : '';
    el.classList.toggle('vazio', !s);
    el.classList.toggle('sel', i === VA.estado.sel);
    el.classList.toggle('pegado', i === inv.pegado);
    el.title = s ? VA.ITENS[s.id].nome : '';
  }

  inv.montar = function () {
    const barra = $('hotbar');
    barra.innerHTML = '';
    for (let i = 0; i < BARRA; i++) {
      const el = criarSlot(i, true);
      el.onclick = () => inv.selecionar(i);
      barra.appendChild(el);
    }
    const grade = $('inv-grade');
    grade.innerHTML = '';
    for (let i = 0; i < TAM; i++) {
      const el = criarSlot(i, i < BARRA);
      el.onclick = () => clicarSlot(i);
      el.ondblclick = () => { if (inv.item(i) && inv.item(i).tipo === 'consumivel') inv.usar(i); };
      el.onmouseenter = () => { inv.foco = i; mostrarDetalhe(); };
      grade.appendChild(el);
    }
  };

  inv.render = function () {
    if (!VA.estado || !VA.estado.inv) return;
    [...$('hotbar').children].forEach((el, i) => pintarSlot(el, i));
    if (inv.aberto) {
      [...$('inv-grade').children].forEach((el, i) => pintarSlot(el, i));
      mostrarFicha();
      mostrarDetalhe();
    }
    const it = inv.selecionado();
    $('hotbar-nome').textContent = it ? it.nome : '';
  };

  inv.selecionar = function (i) {
    VA.estado.sel = (i + BARRA) % BARRA;
    VA.sfx('slot');
    inv.render();
    const nome = $('hotbar-nome');
    nome.classList.remove('pisca'); void nome.offsetWidth; nome.classList.add('pisca');
  };

  function clicarSlot(i) {
    const lista = VA.estado.inv;
    if (inv.pegado === null) {
      if (lista[i]) inv.pegado = i;
    } else {
      if (inv.pegado !== i) {
        const a = lista[inv.pegado], b = lista[i];
        if (a && b && a.id === b.id && VA.ITENS[a.id].tipo !== 'arma') { b.q += a.q; lista[inv.pegado] = null; }
        else { lista[inv.pegado] = b; lista[i] = a; }
      }
      inv.pegado = null;
    }
    inv.foco = i;
    inv.render();
    VA.salvar();
  }

  function mostrarFicha() {
    const est = VA.estado, c = VA.CLASSES[est.classe];
    const cv = $('inv-retrato');
    const m = VA.dims(est.classe);
    const h = m.ext ? Math.min(m.fh, 28) : m.fh; // mesma janela dos cards de classe
    if (cv.width !== m.fw || cv.height !== h) {
      cv.width = m.fw; cv.height = h;
      cv.style.width = m.fw * 3 + 'px';
      cv.style.height = h * 3 + 'px';
    }
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, cv.width, cv.height);
    const src = (VA.arte || VA.construirArte()).chars[est.classe];
    const sy = Math.max(0, m.pes - h);
    if (src) g.drawImage(src, 0, sy, m.fw, h, 0, 0, m.fw, h);
    $('inv-nome').textContent = est.nome;
    $('inv-classe').textContent = c ? `${c.nome} · Nível 1` : '';
    $('inv-pv-txt').textContent = `${est.pv} / ${est.pvMax}`;
    $('inv-pv-barra').style.width = Math.max(0, (est.pv / est.pvMax) * 100) + '%';
    $('inv-attrs').innerHTML = c ? Object.entries(c.at).map(([k, v]) => `<span><small>${k}</small>+${v}</span>`).join('') : '';
    $('inv-ouro').textContent = est.ouro;
  }

  function mostrarDetalhe() {
    const el = $('inv-detalhe');
    const i = inv.pegado !== null ? inv.pegado : inv.foco;
    const it = i !== null ? inv.item(i) : null;
    if (!it && VA.controles.aparelho !== 'teclado') { el.innerHTML = '<p class="dica">Escolha um item e depois outro espaço para trocar de lugar.<br>Os 8 primeiros espaços são a sua barra de itens.</p>'; return; }
    if (!it) { el.innerHTML = '<p class="dica">Passe o mouse sobre um item.<br>Clique em um item e depois em outro espaço para trocar de lugar.<br>Os 8 primeiros espaços são a sua barra de itens.</p>'; return; }
    let linhas = '';
    if (it.tipo === 'arma') {
      const estilo = { corte: 'Corte', impacto: 'Impacto', perfurar: 'Perfuração', distancia: 'À distância' }[it.estilo];
      const atr = it.estilo === 'distancia' ? 'DES' : 'FOR';
      const crit = it.crit[0] === 20 ? `20 ×${it.crit[1]}` : `${it.crit[0]}–20 ×${it.crit[1]}`;
      linhas = `<div><b>Tipo</b>Arma · ${estilo}</div><div><b>Ataque</b>d20 +${VA.combate.bonusAtaque(it)} (${atr})</div><div><b>Dano</b>${it.dano}</div><div><b>Crítico</b>${crit}</div>`;
    } else if (it.tipo === 'consumivel') {
      linhas = `<div><b>Tipo</b>Consumível</div><div><b>Efeito</b>Recupera ${it.cura} PV</div><div><b>Quantidade</b>${it.q}</div>`;
    } else linhas = `<div><b>Tipo</b>Item${it.q > 1 ? ` · ${it.q}` : ''}</div>`;
    el.innerHTML = `<h4>${it.nome}</h4><div class="linhas">${linhas}</div><p>${it.desc || ''}</p>` +
      (it.tipo === 'consumivel' ? `<button id="inv-usar">Usar</button>` : '');
    const b = $('inv-usar');
    if (b) b.onclick = () => inv.usar(i);
  }

  inv.usar = function (i) {
    const est = VA.estado, s = est.inv[i];
    if (!s) return;
    const it = VA.ITENS[s.id];
    if (it.tipo !== 'consumivel') return;
    if (est.pv >= est.pvMax) { VA.sfx('negado'); VA.combate.flutuarNoJogador('PV cheio', '#9a8fae'); return; }
    const r = VA.dados.rolar(it.cura);
    const antes = est.pv;
    VA.sfx(/pocao|hidromel/.test(s.id) ? 'pocao' : 'comer');
    est.pv = Math.min(est.pvMax, est.pv + r.total);
    s.q -= 1;
    if (s.q <= 0) est.inv[i] = null;
    VA.combate.flutuarNoJogador('+' + (est.pv - antes) + ' PV', '#7dff8a');
    VA.combate.log(`${it.nome}: ${r.texto} = ${r.total} → PV ${est.pv}/${est.pvMax}`);
    if (VA.cena) VA.ui.atualizarHud(est, VA.cena.def.nome);
    inv.render();
    VA.salvar();
  };

  inv.abrir = function () {
    if (VA.ui.ocupado || !VA.cena) return;
    inv.aberto = true;
    VA.sfx('mochila');
    inv.pegado = null;
    inv.foco = VA.estado.sel;
    VA.ui.ocupado = true;
    $('inventario').classList.remove('oculto');
    inv.render();
  };
  inv.fechar = function () {
    inv.aberto = false;
    VA.sfx('mochila');
    inv.pegado = null;
    $('inventario').classList.add('oculto');
    VA.ui.ocupado = false;
    VA.ui.fechouEm = performance.now();
    inv.render();
  };

  window.addEventListener('keydown', (e) => {
    if (!VA.jogo || !VA.estado || !VA.estado.inv) return;
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (inv.aberto) {
      if (k === 'e' || k === 'i' || k === 'tab' || k === 'escape') { e.preventDefault(); if (!e.repeat) inv.fechar(); }
      return;
    }
    if (VA.ui.ocupado) return;
    if (k === 'e' || k === 'i' || k === 'tab') {
      e.preventDefault();
      // não abre no mesmo toque que fechou um diálogo
      if (e.repeat || performance.now() - (VA.ui.fechouEm || 0) < 250) return;
      inv.abrir(); return;
    }
    if (k >= '1' && k <= '8') inv.selecionar(+k - 1);
  });
  window.addEventListener('wheel', (e) => {
    if (!VA.jogo || !VA.estado || !VA.estado.inv || VA.ui.ocupado) return;
    inv.selecionar(VA.estado.sel + (e.deltaY > 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('DOMContentLoaded', () => {
    inv.montar();
    $('inv-fechar').onclick = () => inv.fechar();
    $('inventario').addEventListener('mousedown', (e) => { if (e.target.id === 'inventario') inv.fechar(); });
  });
})();
