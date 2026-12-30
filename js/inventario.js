// VANAE — inventário: barra de itens (1-8 / rodinha) e a aba Personagem do menu (E, I ou Tab).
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
  // mochila cheia: um recado na hora em que enche (uma vez, até abrir espaço) e a etiqueta ao lado da barra de itens
  inv.usados = () => VA.estado.inv.filter(Boolean).length;
  function conferirCheia() {
    const est = VA.estado, cheia = inv.usados() >= TAM;
    $('mochila-cheia').classList.toggle('oculto', !cheia);
    $('inv-cont').textContent = `${inv.usados()} de ${TAM}`; $('inv-cont').classList.toggle('cheio', cheia);
    if (!cheia) { est.mochilaAvisada = false; return; }
    if (est.mochilaAvisada || !VA.jogo || !VA.cena || (VA.bau && VA.bau.aberto)) return;
    est.mochilaAvisada = true;
    VA.ui.aviso('Mochila cheia! Guarde itens no baú do seu quarto.');
  }
  // para o que não pode se perder (missão, recompensa, presente): não coube na mochila, fica no chão com um cronômetro (js/chao.js)
  inv.receber = function (id, q = 1) {
    if (VA.ITENS[id].tipo === 'item') VA.chao.tirar(id); // item de missão que chega de novo não fica repetido
    if (inv.dar(id, q) !== false) return 'mochila';
    VA.chao.soltar(id, q);
    return 'chao';
  };
  // coloca um item no primeiro espaço livre (ou soma no mesmo item)
  inv.dar = function (id, q = 1) {
    const est = VA.estado;
    if (VA.ITENS[id].tipo === 'reliquia' && VA.premios.onde(VA.premios.dono(), id)) return true; // relíquia só existe uma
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
      el.ondblclick = () => { if (inv.item(i) && inv.item(i).tipo !== 'arma') inv.usar(i); };
      el.onmouseenter = () => { inv.foco = i; mostrarDetalhe(); };
      grade.appendChild(el);
    }
  };

  inv.render = function () {
    if (!VA.estado || !VA.estado.inv) return;
    VA.visual.conferir(); conferirCheia();
    [...$('hotbar').children].forEach((el, i) => pintarSlot(el, i));
    if (inv.aberto) {
      mostrarArmas(); VA.premios.desenharAba();
      [...$('inv-grade').children].forEach((el, i) => pintarSlot(el, i));
      mostrarFicha();
      mostrarDetalhe();
    }
    const it = inv.selecionado();
    $('hotbar-nome').textContent = !it ? '' : it.tipo === 'arma' ? `${VA.hab.nomeArma(it.id)} · dano ${VA.hab.textoDano(it)}` : it.nome;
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

  // armas que o herói tem, em qualquer espaço; escolher uma põe na mão
  function mostrarArmas() {
    const cx = $('inv-armas'), est = VA.estado; cx.innerHTML = '';
    est.inv.forEach((s, i) => {
      if (!s || VA.ITENS[s.id].tipo !== 'arma') return;
      const it = VA.ITENS[s.id], b = document.createElement('button');
      b.className = 'arma' + (i === est.sel ? ' sel' : '');
      b.innerHTML = `<canvas width="16" height="16"></canvas><span>${VA.hab.nomeArma(s.id)}<small>${i === est.sel ? 'Na mão · dano ' : 'Dano '}${VA.hab.textoDano({ ...it, id: s.id })}</small></span>`;
      desenharIcone(b.querySelector('canvas'), s.id);
      b.onmouseenter = () => { inv.foco = est.inv.indexOf(s); mostrarDetalhe(); };
      b.onclick = () => empunhar(i);
      cx.appendChild(b);
    });
    if (!cx.children.length) cx.innerHTML = '<p>Nenhuma arma. Você luta com os punhos.</p>';
  }
  function empunhar(i) {
    const est = VA.estado;
    if (i < BARRA) est.sel = i;
    else { const a = est.inv[est.sel]; est.inv[est.sel] = est.inv[i]; est.inv[i] = a; } // veio da mochila: troca com o que estava na mão
    inv.pegado = null; inv.foco = est.sel;
    inv.render(); VA.salvar();
  }

  // o corpo inteiro do herói, ampliado sem borrar
  function desenharHeroi(cv, z) {
    const m = VA.dims(VA.estado.classe), h = Math.min(m.fh, m.ext ? (m.sobra > 2 ? 30 : 28) : m.fh), src = (VA.arte || VA.construirArte()).chars[VA.estado.classe];
    cv.width = m.fw; cv.height = h; cv.style.width = m.fw * z + 'px'; cv.style.height = h * z + 'px';
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    if (src) g.drawImage(src, 0, Math.max(0, m.pes - h), m.fw, h, 0, 0, m.fw, h);
  }

  function mostrarFicha() {
    const est = VA.estado, c = VA.CLASSES[est.classe];
    const baixa = innerHeight <= 520;
    desenharHeroi($('inv-retrato'), baixa ? 3 : 5);
    $('inv-nome').textContent = est.nome;
    $('inv-classe').textContent = c ? c.nome : '';
    $('inv-pv-txt').textContent = `${est.pv}/${est.pvMax}`;
    $('inv-pv-barra').style.width = Math.max(0, (est.pv / est.pvMax) * 100) + '%';
    VA.xp.garantir(est);
    const max = est.nivel >= VA.xp.MAX, travado = !max && VA.xp.travado(), precisa = VA.xp.necessario(est.nivel);
    $('inv-nivel').textContent = est.nivel;
    $('inv-xp').classList.toggle('travado', travado);
    $('inv-xp-barra').style.width = (max || travado ? 100 : Math.min(100, (est.xp / precisa) * 100)) + '%';
    $('inv-xp-txt').textContent = max ? 'máx.' : travado ? 'limite' : `${est.xp}/${precisa}`;
    $('inv-xp-txt').title = travado ? 'Nível máximo do ' + VA.xp.nomeLimite() : '';
    $('inv-attrs').innerHTML = VA.hab.LISTA.map((h) => `<span title="${h.nome}"><small>${h.sigla}</small>${VA.hab.valor(h.id)}</span>`).join('');
    $('inv-ouro').textContent = est.ouro;
  }

  function mostrarDetalhe() {
    const el = $('inv-detalhe');
    const i = inv.pegado !== null ? inv.pegado : inv.foco;
    const it = i !== null ? inv.item(i) : null;
    if (!it && VA.controles.aparelho !== 'teclado') { el.innerHTML = '<p class="dica">Escolha um item e depois outro espaço para trocar de lugar.<br>Os 8 primeiros espaços são a sua barra de itens.</p>'; return; }
    if (!it) { el.innerHTML = '<p class="dica">Passe o mouse sobre um item.<br>Clique em um item e depois em outro espaço para trocar de lugar.<br>Os 8 primeiros espaços são a sua barra de itens.</p>'; return; }
    let tipo = 'Item', linhas = '';
    if (it.tipo === 'arma') {

      tipo = 'Arma de ' + { corte: 'corte', impacto: 'impacto', perfurar: 'perfuração', distancia: 'longo alcance' }[it.estilo];
      linhas = `<span><b>Dano</b>${VA.hab.textoDano(it)}</span><span><b>Crítico</b>${VA.hab.critico(it).toLocaleString("pt-BR")}% de chance, ×${it.crit[1]}</span>${VA.hab.forja(it.id) ? `<span><b>Forja</b>+${VA.hab.forja(it.id)}</span>` : ""}${it.especial ? `<span>${it.especial}</span>` : ''}`;
    } else if (it.tipo === 'consumivel') { tipo = 'Para usar'; linhas = `<span><b>Recupera</b>${VA.hab.cura(it.cura)} de vida</span>`; }
    else if (it.tipo === 'reliquia') { tipo = 'Relíquia'; linhas = `<span>${VA.premios.RELIQUIAS[it.id].faz}</span>`; it.desc = VA.premios.RELIQUIAS[it.id].desc + ' Só funciona em uso.'; }
    if (it.q > 1) linhas += `<span><b>Você tem</b>${it.q}</span>`;
    el.innerHTML = `<div class="det"><canvas width="16" height="16"></canvas><div><h5>${it.tipo === "arma" ? VA.hab.nomeArma(it.id) : it.nome}<small>${tipo}</small></h5><div class="det-linhas">${linhas}</div></div>` +
      (it.tipo === 'consumivel' || it.tipo === 'reliquia' ? '<button id="inv-usar">Usar</button>' : '<i></i>') + `<p>${it.desc || ''}</p></div>`;
    desenharIcone(el.querySelector('canvas'), it.id);
    const b = $('inv-usar');
    if (b) b.onclick = () => inv.usar(i);
  }

  inv.usar = function (i) {
    const est = VA.estado, s = est.inv[i];
    if (!s) return;
    const it = VA.ITENS[s.id];
    if (it.tipo === 'reliquia') { inv.pegado = null; VA.premios.equipar(s.id); return; }
    if (it.tipo !== 'consumivel') return;
    if (est.pv >= est.pvMax) { VA.sfx('negado'); VA.combate.flutuarNoJogador('Vida cheia', '#9a8fae'); return; }
    const antes = est.pv;
    VA.sfx(/pocao|hidromel/.test(s.id) ? 'pocao' : 'comer');
    est.pv = Math.min(est.pvMax, est.pv + VA.hab.cura(it.cura));
    s.q -= 1;
    if (s.q <= 0) est.inv[i] = null;
    VA.combate.flutuarNoJogador('+' + (est.pv - antes) + ' de vida', '#7dff8a');
    if (VA.cena) VA.ui.atualizarHud(est, VA.cena.def.nome);
    inv.render();
    VA.salvar();
  };

  // o inventário mora na aba Personagem do menu (js/main.js avisa quando ela abre e quando fecha)
  inv.abrir = () => VA.pausa.alternar(true, 'personagem');
  inv.fechar = () => VA.pausa.alternar(false);
  inv.entrar = function () { inv.aberto = true; inv.pegado = null; inv.foco = VA.estado.sel; inv.render(); };
  inv.sair = function () { if (!inv.aberto) return; inv.aberto = false; inv.pegado = null; inv.render(); };

  window.addEventListener('keydown', (e) => {
    if (!VA.jogo || !VA.estado || !VA.estado.inv) return;
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (VA.ui.ocupado) return;
    if (k === 'e' || k === 'i' || k === 'tab') {
      e.preventDefault();
      // não abre no mesmo toque que fechou um diálogo
      if (e.repeat || performance.now() - (VA.ui.fechouEm || 0) < 250) return;
      e.stopImmediatePropagation(); inv.abrir(); return; // o menu não pode ler esta mesma tecla e fechar
    }
    if (k >= '1' && k <= '8') inv.selecionar(+k - 1);
  });
  window.addEventListener('wheel', (e) => {
    if (!VA.jogo || !VA.estado || !VA.estado.inv || VA.ui.ocupado) return;
    inv.selecionar(VA.estado.sel + (e.deltaY > 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('DOMContentLoaded', () => {
    inv.montar();
  });
})();
