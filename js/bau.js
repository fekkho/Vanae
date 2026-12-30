// VANAE — baús dos quartos (32 espaços; o do herói começa com 48 e cresce até 256, js/bau-melhoria.js) e o minigame de forçar o cadeado.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const TAM = 32; // tamanho dos baús dos outros
  const bau = (VA.bau = { aberto: null });

  // o que já está guardado em cada baú no começo do jogo
  const INICIAL = {
    templario: [['pocao_cura', 2], ['vinho', 2], ['pao', 2], ['bestiario', 1]],
    paladina: [['pocao_cura', 3], ['pao', 2], ['carne', 1]],
    barbaro: [['hidromel', 4], ['carne', 2], ['salame', 2]],
    pirata: [['rum', 4], ['pocao_cura', 1], ['salame', 1]],
    anao: [['cerveja', 3], ['carne', 2], ['pao', 1]],
    youssef: [['vinho', 3], ['cerveja', 5], ['pocao_cura', 2], ['aneis', 1]],
  };
  const NOMES = () => ({ youssef: 'Youssef', ...Object.fromEntries(Object.keys(VA.CLASSES).map((k) => [k, VA.CLASSES[k].curto])) });
  // itens da história não podem ficar no baú
  const NAO_GUARDA = ['medalhao'];

  // a lista só cresce: um baú que já foi grande (de outro herói seu) nunca perde o que está dentro
  function garantir(dono, est = VA.estado) {
    const precisa = dono === est.classe ? VA.bauMelhoria.NIVEIS[VA.bauMelhoria.nivel(est)].espacos : TAM;
    est.baus = est.baus || {};
    if (!Array.isArray(est.baus[dono])) est.baus[dono] = (INICIAL[dono] || []).map(([id, q]) => ({ id, q }));
    while (est.baus[dono].length < precisa) est.baus[dono].push(null);
    return est.baus[dono];
  }
  bau.lista = garantir;
  // põe direto no baú do herói (js/premios.js, só para saves antigos e troca de herói). Cheio, ele ganha um espaço a mais: nada se perde
  bau.por = (est, id, q = 1) => { const l = garantir(est.classe, est); if (!guardar(l, { id, q })) l.push({ id, q }); };
  let filtro = '';
  const ORDEM = { arma: 0, reliquia: 1, consumivel: 2, item: 3 };
  // junta os iguais e põe em ordem: armas, comida e poções, outros
  bau.organizar = function () {
    if (!bau.aberto) return;
    const lista = garantir(bau.aberto), junto = [];
    lista.forEach((s) => { if (!s) return; const igual = VA.ITENS[s.id].tipo !== 'arma' && junto.find((x) => x.id === s.id); if (igual) igual.q += s.q; else junto.push({ ...s }); });
    junto.sort((a, b) => { const x = VA.ITENS[a.id], y = VA.ITENS[b.id]; return ORDEM[x.tipo] - ORDEM[y.tipo] || x.nome.localeCompare(y.nome, 'pt-BR'); });
    for (let i = 0; i < lista.length; i++) lista[i] = junto[i] || null;
    render(); VA.salvar();
  };
  function filtrar(f) { filtro = f; document.querySelectorAll('#bau-filtros button').forEach((b) => b.classList.toggle('ativa', b.dataset.f === f)); render(); }
  // põe o item na lista: soma com um igual (se não for arma) ou usa o primeiro espaço vazio
  function guardar(lista, s) {
    if (VA.ITENS[s.id].tipo !== 'arma') {
      const igual = lista.findIndex((x) => x && x.id === s.id);
      if (igual >= 0) { lista[igual].q += s.q; return true; }
    }
    const livre = lista.findIndex((x) => !x);
    if (livre < 0) return false;
    lista[livre] = { ...s };
    return true;
  }

  function slot(lista, i, aoClicar) {
    const el = document.createElement('div');
    el.className = 'slot';
    el.innerHTML = '<canvas width="16" height="16"></canvas><b class="qtd"></b>';
    el.onclick = () => aoClicar(i);
    el.onmouseenter = () => info(lista[i]);
    return el;
  }
  function pintar(el, s) {
    VA.inv.desenharIcone(el.querySelector('canvas'), s && s.id);
    el.querySelector('.qtd').textContent = s && s.q > 1 ? s.q : '';
    el.classList.toggle('vazio', !s);
    el.title = s ? VA.ITENS[s.id].nome : '';
  }
  function info(s, aviso) {
    const el = $('bau-info');
    if (aviso) { VA.sfx('negado'); el.innerHTML = `<i>${aviso}</i>`; return; }
    el.innerHTML = s ? `<b>${VA.ITENS[s.id].nome}${s.q > 1 ? ` ×${s.q}` : ''}</b>${VA.ITENS[s.id].desc || ''}` : (VA.controles.aparelho === 'teclado' ? 'Clique num' : 'Escolha um') + ' item para passar de um lado para o outro.';
  }

  function render() {
    const dono = bau.aberto;
    if (!dono) return;
    const lista = garantir(dono), inv = VA.estado.inv;
    [...$('bau-grade').children].forEach((el, i) => { pintar(el, lista[i]); el.classList.toggle('fora', !!filtro && !(lista[i] && VA.ITENS[lista[i].id].tipo === filtro)); });
    [...$('bau-inv').children].forEach((el, i) => { pintar(el, inv[i]); el.classList.toggle('sel', i === VA.estado.sel); });
    $('bau-cont').textContent = `${lista.filter(Boolean).length} de ${lista.length}`;
    alerta(lista);
    $('bau-cont-inv').textContent = `${inv.filter(Boolean).length} de ${inv.length}`;
  }

  // com 80% dos espaços usados, o baú do herói avisa que a Brida pode aumentar. Ao fechar, um recado pula na tela, uma vez por tamanho
  const CHEIO = 0.8;
  let avisar = false;
  function alerta(lista) {
    avisar = false;
    const el = $('bau-alerta'), est = VA.estado, BM = VA.bauMelhoria, n = BM.nivel(), prox = BM.NIVEIS[n + 1], usados = lista.filter(Boolean).length;
    const quase = bau.aberto === est.classe && usados >= Math.floor(lista.length * CHEIO), mostra = quase && !!prox;
    $('bau-cont').classList.toggle('cheio', quase); el.classList.toggle('oculto', !mostra);
    if (!mostra) return;
    el.innerHTML = `<b>Seu baú está ${usados >= lista.length ? 'cheio' : 'quase cheio'}.</b> A Brida, na ferraria de Tryburg, aumenta ele para ${prox.espacos} espaços por ${prox.preco} de ouro.`;
    avisar = est.bauAvisado !== n;
  }

  let aoFechar = null;
  bau.abrir = function (dono) {
    return new Promise((res) => {
      const lista = garantir(dono);
      bau.aberto = dono;
      VA.sfx('bau');
      aoFechar = res;
      VA.ui.ocupado = true;
      const meu = VA.estado.classe === dono;
      $('bau-titulo').textContent = meu ? 'Seu baú' : `Baú de ${NOMES()[dono]}`;
      const BM = VA.bauMelhoria, n = BM.nivel(), arte = VA.construirArte().objetos[BM.textura(dono, VA.estado)], g2 = $('bau-arte').getContext('2d');
      g2.clearRect(0, 0, 26, 24); if (arte) g2.drawImage(arte, (26 - arte.width) >> 1, 24 - arte.height);
      $('bau-sub').textContent = !meu ? 'Bom fechar antes que alguém veja.' : n < BM.NIVEIS.length - 1 ? BM.NIVEIS[n].nome + '. Quer mais espaço? Fale com a Brida, na ferraria de Tryburg.' : BM.NIVEIS[n].nome;
      // baú → inventário
      const g = $('bau-grade');
      g.innerHTML = '';
      for (let i = 0; i < lista.length; i++) g.appendChild(slot(lista, i, (j) => {
        const s = lista[j];
        if (!s) return;
        if (!guardar(VA.estado.inv, s)) return info(null, 'Seu inventário está cheio.');
        lista[j] = null;
        VA.inv.render(); render(); info(null); VA.salvar();
      }));
      // inventário → baú
      const gi = $('bau-inv');
      gi.innerHTML = '';
      for (let i = 0; i < VA.estado.inv.length; i++) gi.appendChild(slot(VA.estado.inv, i, (j) => {
        const inv = VA.estado.inv, s = inv[j];
        if (!s) return;
        if (NAO_GUARDA.includes(s.id)) return info(null, 'Melhor manter isso com você.');
        if (!guardar(lista, s)) return info(null, meu && VA.bauMelhoria.NIVEIS[VA.bauMelhoria.nivel() + 1] ? 'O baú está cheio. A Brida, na ferraria de Tryburg, pode aumentar.' : 'O baú está cheio.');
        const usava = s.id === 'escudo' && VA.visual.usando(VA.estado, 'escudo') === 'escudo_cruz';
        inv[j] = null;
        VA.inv.render(); render(); info(null, usava && !VA.inv.tem('escudo') ? 'Escudo guardado. Sem ele no inventário, o seu herói fica sem escudo.' : s.id === 'pedra_volta' ? 'Pedra guardada. Sem ela na mochila, você não viaja pelo mapa.' : undefined); VA.salvar();
      }));
      info(null);
      $('bau').classList.remove('oculto');
      filtrar(''); document.querySelector('.bau-rola').scrollTop = 0;
    });
  };
  bau.fechar = function () {
    if (!bau.aberto) return;
    bau.aberto = null;
    VA.sfx('bau_fecha');
    $('bau').classList.add('oculto');
    if (avisar) { avisar = false; VA.estado.bauAvisado = VA.bauMelhoria.nivel(); VA.ui.aviso('Baú quase cheio. A Brida, na ferraria, pode aumentar.'); }
    VA.ui.ocupado = false;
    VA.ui.fechouEm = performance.now();
    VA.inv.render(); VA.salvar();
    const r = aoFechar; aoFechar = null;
    if (r) r();
  };

  // ---------- minigame: forçar o cadeado ----------
  // A gazua corre de um lado para o outro; aperte quando ela estiver na marca dourada.
  // Cada acerto levanta um pino; cada erro derruba o último pino levantado.
  // Errou três vezes, a gazua entorta e o cadeado só pode ser tentado de novo depois de um tempo.
  // A Destreza do herói deixa a marca um pouco maior.
  const ESPERA = 3 * 60 * 1000; // 3 minutos depois de falhar
  bau.espera = function (dono) {
    const t = (VA.estado.cadeadoBloqueio || {})[dono] || 0;
    return Math.max(0, t - Date.now());
  };
  let cad = null;
  bau.forcar = function (dono) {
    return new Promise((res) => {
      const des = VA.hab.valor('destreza'); // Destreza ajuda a acertar a zona
      const youssef = dono === 'youssef';
      cad = {
        res, dono, pinos: youssef ? 7 : 5, pino: 0, vidas: 3, pos: 0, sentido: 1, ultimo: performance.now(),
        largura: Math.max(4, 5 + Math.min(4, 1 + Math.floor(des / 3)) - (youssef ? 1 : 0)), base: youssef ? 120 : 100, zona: 0, fim: false,
      };
      VA.ui.ocupado = true;
      $('cad-sub').textContent = youssef ? 'Os três cadeados do Youssef. Sete pinos, e ele caprichou.' : `O cadeado do baú de ${NOMES()[dono]}. Cinco pinos, nada fácil.`;
      $('cad-pinos').innerHTML = Array.from({ length: cad.pinos }, () => '<i></i>').join('');
      $('cad-vidas').innerHTML = 'Grampos: ' + '<b>✦</b>'.repeat(cad.vidas);
      novaZona();
      $('cadeado').classList.remove('oculto', 'ok', 'falhou');
      requestAnimationFrame(passo);
    });
  };
  function novaZona() {
    cad.zona = 8 + Math.random() * (84 - cad.largura);
    cad.sentidoZona = Math.random() < 0.5 ? -1 : 1;
    const z = $('cad-zona');
    z.style.left = cad.zona + '%';
    z.style.width = cad.largura + '%';
  }
  function passo(t) {
    if (!cad || cad.fim) return;
    const dt = Math.min(50, t - cad.ultimo) / 1000;
    cad.ultimo = t;
    const vel = cad.base + cad.pino * 28; // % por segundo, mais rápido a cada pino
    cad.pos += cad.sentido * vel * dt;
    // a partir do terceiro pino, a marca dourada também escorrega devagar
    if (cad.pino >= 2) {
      cad.zona += cad.sentidoZona * (8 + cad.pino * 3) * dt;
      if (cad.zona <= 4 || cad.zona >= 96 - cad.largura) cad.sentidoZona *= -1;
      $('cad-zona').style.left = cad.zona + '%';
    }
    if (cad.pos >= 100) { cad.pos = 100; cad.sentido = -1; }
    if (cad.pos <= 0) { cad.pos = 0; cad.sentido = 1; }
    $('cad-gazua').style.left = cad.pos + '%';
    requestAnimationFrame(passo);
  }
  function tentar() {
    if (!cad || cad.fim) return;
    const janela = $('cadeado');
    if (cad.pos >= cad.zona && cad.pos <= cad.zona + cad.largura) {
      $('cad-pinos').children[cad.pino].classList.add('solto');
      cad.pino++;
      VA.sfx('pino');
      if (cad.pino >= cad.pinos) return terminar(true);
      cad.largura = Math.max(3.5, cad.largura - 0.5);
      novaZona();
      janela.classList.remove('acertou'); void janela.offsetWidth; janela.classList.add('acertou');
    } else {
      cad.vidas--;
      VA.sfx('gazua');
      // o erro derruba o último pino que tinha subido
      if (cad.pino > 0) { cad.pino--; $('cad-pinos').children[cad.pino].classList.remove('solto'); }
      novaZona();
      $('cad-vidas').innerHTML = 'Grampos: ' + '<b>✦</b>'.repeat(cad.vidas) + '<s>✦</s>'.repeat(3 - cad.vidas);
      janela.classList.remove('errou'); void janela.offsetWidth; janela.classList.add('errou');
      if (cad.vidas <= 0) terminar(false);
    }
  }
  bau.tentarCadeado = tentar;
  bau.estadoCadeado = () => cad && { pos: cad.pos, zona: cad.zona, largura: cad.largura, pino: cad.pino, vidas: cad.vidas };
  function terminar(ok) {
    cad.fim = true;
    VA.sfx(ok ? 'cadeado' : 'negado');
    // desistir antes de errar não dá castigo; depois de errar, sim (senão bastaria apertar Esc)
    if (!ok && cad.vidas < 3) {
      const est = VA.estado;
      est.cadeadoBloqueio = est.cadeadoBloqueio || {};
      est.cadeadoBloqueio[cad.dono] = Date.now() + ESPERA;
      VA.salvar();
    }
    $('cadeado').classList.add(ok ? 'ok' : 'falhou');
    const res = cad.res;
    setTimeout(() => {
      $('cadeado').classList.add('oculto');
      VA.ui.ocupado = false;
      VA.ui.fechouEm = performance.now();
      cad = null;
      res(ok);
    }, ok ? 700 : 900);
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (cad && !cad.fim) {
      e.preventDefault();
      if (e.repeat) return;
      if (k === ' ' || k === 'f' || k === 'enter') tentar();
      else if (k === 'escape') terminar(false);
      return;
    }
    if (bau.aberto && ['escape', 'e', 'i', 'tab', 'f'].includes(k)) { e.preventDefault(); if (!e.repeat) bau.fechar(); }
    else if (bau.aberto && VA.controles.teclaJanela('bau', k)) e.preventDefault();
  });
  window.addEventListener('DOMContentLoaded', () => {
    $('cad-trilho').addEventListener('mousedown', tentar);
    $('cad-botao').addEventListener('click', tentar);
    $('cad-desistir').addEventListener('click', () => { if (cad && !cad.fim) terminar(false); });
    $('bau-ordenar').addEventListener('click', () => bau.organizar());
    document.querySelectorAll('#bau-filtros button').forEach((b) => { b.onclick = () => filtrar(b.dataset.f); });
    $('bau-fechar').addEventListener('click', () => bau.fechar());
    $('bau').addEventListener('mousedown', (e) => { if (e.target.id === 'bau') bau.fechar(); });
  });
})();
