// VANAE — vender itens nas lojas (v3.0.1). A Brida compra armas; quem vende comida ou poção compra comida e poção.
// O preço de venda é PARTE (40%) do VALOR, sempre menor que o preço mais barato de qualquer loja: comprar e revender nunca dá lucro.
// ITEM NOVO QUE PODE SER VENDIDO: uma linha em VALOR (use o menor preço de loja). Fora da lista = não se vende.
// Item de missão, relíquia e arma de chefe nunca se vendem. Vendeu sem querer? "Comprar de volta" devolve pelo mesmo preço até fechar a janela.
// No save: est.vendidos = ['faca', ...] (armas que a loja não vende: ficam com a Brida para sempre, pelo VALOR cheio)
(function () {
  const VA = window.VA, $ = (id) => document.getElementById(id);
  const VALOR = {
    pao: 5, cerveja: 5, salame: 8, vinho: 9, rum: 10, carne: 11, hidromel: 14, bolo_mel: 14, c2_paoserp: 14, cha_ervas: 18, torta_maca: 24, caldo_mar: 25, peixe_lua: 26, pocao_cura: 50, pocao_forte: 60,
    picareta: 100, pistola: 150, arco: 160, maca_pesada: 160, faca: 170, martelo: 180, besta: 190, tridente: 190, machado: 200, punhal_prata: 200, sabre: 260, espada: 380, espada_bastarda: 380, espingarda: 420,
  };
  const PARTE = 0.4, NA_LOJA = ['maca_pesada', 'arco', 'besta', 'sabre', 'espada', 'espingarda']; // as que a Brida já vende (js/comercio.js)
  const V = (VA.venda = { VALOR, PARTE, aberta: false });
  V.preco = (id) => (VALOR[id] ? Math.max(1, Math.floor(VALOR[id] * PARTE)) : 0);

  let L = null, sel = -1, q = 1, recentes = [], aoFechar = null, ganhou = 0, mostrado = 0, tick = 0;
  const nomeDe = (id) => (VA.ITENS[id].tipo === 'arma' ? VA.hab.nomeArma(id) : VA.ITENS[id].nome);
  const armas = () => VA.estado.inv.filter((s) => s && VA.ITENS[s.id].tipo === 'arma').length;
  // por que este item não pode ser vendido aqui (null = pode)
  function motivo(id) {
    const it = VA.ITENS[id];
    if (it.tipo === 'reliquia') return 'Relíquia não se vende.';
    if (it.tipo === 'item') return 'Isto faz parte da sua história. Não se vende.';
    if (!VALOR[id]) return 'Só existe uma no mundo. Não se vende.';
    if (it.tipo !== L.tipo) return it.tipo === 'arma' ? 'Armas são com a Brida, na ferraria de Tryburg.' : 'Aqui só entram armas. Comida e poções, nas outras lojas.';
    if (it.tipo === 'arma' && armas() < 2) return 'É a sua única arma. Melhor ficar com ela.';
    return null;
  }

  function montar() {
    const d = document.createElement('div'); d.id = 'venda'; d.className = 'oculto';
    d.innerHTML = `<div class="mn bau-janela vd-janela" role="dialog" aria-labelledby="vd-titulo">
      <button class="fechar-x" title="Fechar">✕</button>
      <header class="mn-topo"><div><h2 id="vd-titulo">Vender</h2><small id="vd-sub"></small></div><p class="vd-ouro"><span>Seu ouro</span><b id="vd-ouro"></b><i id="vd-mais"></i></p></header>
      <div class="bau-corpo vd-corpo">
        <section><h4>Sua mochila <small id="vd-cont"></small></h4><div class="inv-grade" id="vd-grade"></div></section>
        <section>
          <div class="vd-item"><canvas id="vd-ic" width="16" height="16"></canvas><div><h3 id="vd-nome"></h3><p id="vd-desc"></p></div></div>
          <div class="vd-conta"><div class="vd-qtd" id="vd-qtd"><button id="vd-menos" aria-label="Menos um">−</button><b id="vd-n"></b><button id="vd-mais1" aria-label="Mais um">+</button><button id="vd-tudo">Tudo</button></div><button class="vd-vender" id="vd-vender"></button></div>
          <h4>Comprar de volta <small id="vd-dica"></small></h4><div class="vd-volta" id="vd-volta"></div>
        </section>
      </div>
      <div class="bau-info" id="vd-fala" role="status"></div>
    </div>`;
    document.body.appendChild(d);
    for (let i = 0; i < 24; i++) {
      const s = document.createElement('div'); s.className = 'slot'; s.innerHTML = '<canvas width="16" height="16"></canvas><b class="qtd"></b>';
      s.onclick = () => escolher(i); $('vd-grade').appendChild(s);
    }
    d.querySelector('.fechar-x').onclick = () => V.fechar();
    d.addEventListener('mousedown', (e) => { if (e.target === d) V.fechar(); });
    $('vd-menos').onclick = () => mudar(-1); $('vd-mais1').onclick = () => mudar(1); $('vd-tudo').onclick = () => mudar(9999); $('vd-vender').onclick = vender;
  }
  const dizer = (t, ruim) => { $('vd-fala').innerHTML = ''; const b = document.createElement('b'), s = document.createElement(ruim ? 'i' : 'span'); b.textContent = L.nome; s.textContent = t; $('vd-fala').append(b, s); };
  function escolher(i) {
    const s = VA.estado.inv[i]; if (!s) return;
    sel = i; q = 1; VA.sfx('slot'); render();
    const m = motivo(s.id); if (m) dizer(m, true); else dizer(`Pago ${V.preco(s.id)} de ouro${s.q > 1 ? ' por cada' : ''}.`);
  }
  function mudar(n) { const s = VA.estado.inv[sel]; if (!s || motivo(s.id)) return; q = Math.max(1, Math.min(s.q, q + n)); VA.sfx('slot'); render(); }

  // o ouro sobe contando, com o valor ganho ao lado
  function contar(alvo, dif) {
    clearInterval(tick); const de = mostrado, t0 = performance.now(), el = $('vd-ouro');
    tick = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 420); mostrado = Math.round(de + (alvo - de) * k); el.textContent = mostrado; if (k >= 1) clearInterval(tick); }, 30);
    const m = $('vd-mais'); m.textContent = (dif > 0 ? '+' : '−') + Math.abs(dif); m.className = dif > 0 ? 'sobe' : 'sobe sai'; void m.offsetWidth; m.classList.add('vai');
  }
  function acertarOuro(dif) { const e = VA.estado; e.ouro += dif; contar(e.ouro, dif); VA.sfx('moeda'); if (VA.cena && VA.cena.def) VA.ui.atualizarHud(e, VA.cena.def.nome); }

  function vender() {
    const e = VA.estado, s = e.inv[sel]; if (!s) return; const m = motivo(s.id); if (m) { VA.sfx('negado'); dizer(m, true); return; }
    const id = s.id, n = Math.min(q, s.q), p = V.preco(id), total = p * n, arma = VA.ITENS[id].tipo === 'arma';
    s.q -= n; if (s.q <= 0) e.inv[sel] = null;
    const r = recentes.find((x) => x.id === id); if (r) r.q += n; else recentes.unshift({ id, q: n, p });
    if (arma && !NA_LOJA.includes(id)) { e.vendidos = e.vendidos || []; if (!e.vendidos.includes(id)) e.vendidos.push(id); }
    ganhou += total; acertarOuro(total); q = 1;
    dizer(L.falas[(Math.random() * L.falas.length) | 0] + ` ${n > 1 ? n + '× ' : ''}${nomeDe(id)}: ${total} de ouro.`);
    if (!e.inv[sel]) sel = -1;
    VA.inv.render(); render(); VA.salvar();
  }
  function devolver(o) {
    const e = VA.estado, n = o.velha ? 1 : o.q, custo = o.p * n;
    if (e.ouro < custo) { VA.sfx('negado'); dizer('Falta ouro para levar de volta.', true); return; }
    if (VA.inv.dar(o.id, n) === false) { dizer('A sua mochila está cheia.', true); VA.sfx('negado'); return; }
    if (!o.velha) { recentes = recentes.filter((x) => x !== o); ganhou -= custo; }
    e.vendidos = (e.vendidos || []).filter((x) => x !== o.id);
    acertarOuro(-custo); dizer(o.velha ? 'Guardei com carinho. É sua de novo.' : 'Mudou de ideia? Sem problema.'); VA.inv.render(); render(); VA.salvar();
    if (VA.controles.refocar) VA.controles.refocar($('vd-volta').querySelector('button') || $('vd-grade').firstChild);
  }

  function render() {
    const e = VA.estado, s = e.inv[sel];
    [...$('vd-grade').children].forEach((el, i) => {
      const x = e.inv[i]; VA.inv.desenharIcone(el.querySelector('canvas'), x && x.id); el.querySelector('.qtd').textContent = x && x.q > 1 ? x.q : '';
      el.classList.toggle('vazio', !x); el.classList.toggle('nao', !!x && !!motivo(x.id)); el.classList.toggle('sel', i === sel); el.title = x ? nomeDe(x.id) : '';
    });
    $('vd-cont').textContent = `${VA.inv.usados()} de ${e.inv.length}`;
    const ok = !!s && !motivo(s.id), p = s ? V.preco(s.id) : 0;
    VA.inv.desenharIcone($('vd-ic'), s && s.id); $('vd-nome').textContent = s ? nomeDe(s.id) : 'Escolha um item';
    $('vd-desc').textContent = s ? (VA.ITENS[s.id].tipo === 'arma' ? `Dano ${VA.hab.textoDano({ ...VA.ITENS[s.id], id: s.id })}. ${VA.hab.forja(s.id) ? 'As melhorias da forja não aumentam o preço.' : VA.ITENS[s.id].desc}` : VA.ITENS[s.id].desc) : 'Os itens apagados não podem ser vendidos aqui.';
    $('vd-qtd').classList.toggle('some', !ok || s.q < 2); $('vd-n').textContent = ok ? `${q} de ${s.q}` : '';
    const b = $('vd-vender'); b.disabled = !ok; b.textContent = ok ? `Vender por ${p * q} de ouro` : 'Vender';
    const cx = $('vd-volta'); cx.textContent = '';
    const velhas = L.tipo === 'arma' ? (e.vendidos || []).filter((id) => !recentes.some((r) => r.id === id)).map((id) => ({ id, q: 1, p: VALOR[id], velha: true })) : [];
    [...recentes, ...velhas].forEach((o) => {
      const x = document.createElement('button'), cv = document.createElement('canvas'), t = document.createElement('span'), c = document.createElement('b'); cv.width = cv.height = 16; VA.inv.desenharIcone(cv, o.id);
      t.textContent = nomeDe(o.id) + (o.q > 1 ? ` ×${o.q}` : ''); c.textContent = `${o.p * o.q} ouro`; x.append(cv, t, c); x.onclick = () => devolver(o); cx.append(x);
    });
    $('vd-dica').textContent = recentes.length ? 'pelo mesmo preço, até você sair' : '';
    if (!cx.children.length) cx.innerHTML = '<p>O que você vender aparece aqui.</p>';
  }

  // loja: { nome, tipo: 'arma' ou 'consumivel' }. Termina quando fecha e devolve o ouro ganho
  V.abrir = (loja) => new Promise((res) => {
    L = { falas: ['Fechado!', 'Negócio feito!', 'Aceito!', 'Bom negócio!'], ...loja }; sel = -1; q = 1; recentes = []; ganhou = 0; aoFechar = res; clearInterval(tick); mostrado = VA.estado.ouro;
    $('vd-sub').textContent = L.tipo === 'arma' ? `${L.nome} compra armas` : `${L.nome} compra comida e poções`; $('vd-ouro').textContent = mostrado; $('vd-mais').className = '';
    V.aberta = true; VA.ui.ocupado = true; $('venda').classList.remove('oculto'); VA.sfx('abrir'); render();
    dizer(VA.estado.inv.some((s) => s && !motivo(s.id)) ? 'Pode mostrar. O que você quer vender?' : L.tipo === 'arma' ? 'Hum. Não vi nenhuma arma que eu possa comprar.' : 'Hum. Não vi comida nem poção aí.');
  });
  V.fechar = function () {
    if (!V.aberta) return; V.aberta = false; clearInterval(tick); $('venda').classList.add('oculto'); VA.sfx('voltar'); VA.ui.ocupado = false; VA.ui.fechouEm = performance.now(); VA.salvar();
    const r = aoFechar, g = ganhou; aoFechar = null; if (r) r(g);
  };
  // nas lembranças dos outros heróis não se vende nada
  V.pode = () => !VA.estado.principal;

  window.addEventListener('keydown', (e) => {
    if (!V.aberta) return; const k = e.key.toLowerCase(); e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat && (k === 'enter' || k === ' ')) return;
    if (k === 'escape' || k === 'e' || k === 'tab') V.fechar(); else VA.controles.teclaJanela('venda', k);
  }, true);
  window.addEventListener('DOMContentLoaded', montar);
})();
