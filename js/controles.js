// VANAE — camada única de entrada: controle (Xbox e PlayStation) e toque.
// Teclado e mouse continuam sendo lidos onde sempre foram (cenas.js, combate.js, ui.js...).
// Aqui ficam: a direção do analógico, os pedidos de ação, o foco dos menus e as dicas de cada aparelho.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const C = (VA.controles = { aparelho: 'teclado' }); // 'teclado', 'xbox', 'ps' ou 'toque'
  const ehControle = () => C.aparelho === 'xbox' || C.aparelho === 'ps';
  const telaPequena = window.matchMedia('(max-height: 520px), (max-width: 700px)');

  // ---------- nomes dos botões e textos de cada aparelho ----------
  const NOMES = {
    teclado: {
      interagir: 'F', agachar: 'Ctrl ou C', pausa: 'Esc', atacar: 'o clique do mouse', usar: 'clique',
      itens: 'com as teclas 1 a 8, ou com a rodinha do mouse', ataque: 'O clique ataca na direção do cursor',
    },
    xbox: { Y: 'Y', B: 'B', X: 'X', LB: 'LB', RB: 'RB', pausa: 'Menu' },
    ps: { Y: '△', B: '○', X: '□', LB: 'L1', RB: 'R1', pausa: 'Options' },
    toque: {
      interagir: 'o botão da mão', agachar: 'o botão de agachar', pausa: 'Pausa', atacar: 'o botão da espada', usar: 'toque na espada',
      itens: 'tocando nela', ataque: 'O botão da espada ataca o inimigo mais perto',
    },
  };
  ['xbox', 'ps'].forEach((k) => {
    const n = NOMES[k];
    Object.assign(n, {
      interagir: n.Y, agachar: n.B, atacar: n.X, usar: 'aperte ' + n.X,
      itens: `com ${n.LB} e ${n.RB}`, ataque: `O botão ${n.X} ataca o inimigo mais perto`,
    });
  });
  // troca {agachar}, {atacar}... pelo botão do aparelho em uso
  C.texto = (t) => String(t).replace(/\{(\w+)\}/g, (tudo, k) => NOMES[C.aparelho][k] || tudo);

  // trechos do HTML com data-frase; no teclado vale o texto original do index.html
  const FRASES = {
    controle: {
      menu: '<b>{pausa}</b> pausa e controles',
      esc: '',
      dica: '{Y}',
      inv: '{Y} pega e troca · {X} usa · {B} fecha',
      bau: '{B} para fechar',
      cad: 'Aperte <kbd>{Y}</kbd> quando o grampo estiver na marca dourada · <kbd>{B}</kbd> desiste',
      narr: '<kbd>{Y}</kbd> para continuar',
      mapa: '{Y} escolhe e, de novo, viaja · {B} fecha',
    },
    toque: {
      menu: '', esc: '',
      dica: '<i class="ic-toque" data-ic="interagir"></i>',
      inv: '', bau: '',
      cad: 'Toque em Destravar quando o grampo estiver na marca dourada',
      narr: 'Toque para continuar',
      mapa: 'toque num lugar para ver e de novo para viajar',
    },
  };
  const originais = new Map();
  function trocarFrases() {
    const f = FRASES[ehControle() ? 'controle' : C.aparelho];
    document.querySelectorAll('[data-frase]').forEach((el) => {
      if (!originais.has(el)) originais.set(el, el.innerHTML);
      el.innerHTML = f ? C.texto(f[el.dataset.frase]) : originais.get(el);
    });
    pintarIcones();
  }

  // o último aparelho usado manda nas dicas, na mira e nos botões da tela
  C.usar = function (ap) {
    if (ap === C.aparelho) return;
    C.aparelho = ap;
    document.body.dataset.aparelho = ap;
    document.body.classList.toggle('com-controle', ehControle());
    if (!ehControle()) focar(null);
    trocarFrases();
    C.mostrarTabela();
    if (VA.estado && VA.estado.inv) VA.inv.render();
    const cena = VA.cena;
    if (cena && cena.player && cena.player.active) cena.ajustarZoom();
  };

  // quantos pixels de baixo da tela ficam cobertos pela barra de itens (e pelos botões, com o celular em pé)
  C.alturaHud = function () {
    if (!telaPequena.matches) return 132;
    return C.aparelho === 'toque' && innerHeight > innerWidth ? 300 : 112;
  };

  // ---------- movimento (cenas.js soma ao teclado) ----------
  const doControle = { x: 0, y: 0, correr: false };
  const doToque = { x: 0, y: 0, correr: false };
  C.mover = () => (doControle.x || doControle.y ? doControle : doToque.x || doToque.y ? doToque : { x: 0, y: 0, correr: false });
  // direção do herói; perto da diagonal mantém a atual, para não ficar trocando com o analógico tremendo
  C.direcao = function (x, y, atual) {
    const deLado = atual === 'left' || atual === 'right';
    const lado = Math.abs(x) * (deLado ? 1.25 : 0.8) >= Math.abs(y);
    return lado ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
  };

  // ---------- ações no mundo: só ligam os pedidos que o jogo já usa ----------
  function acao(nome) {
    const cena = VA.cena;
    if (!cena || !cena.player || VA.ui.ocupado) return;
    if (nome === 'interagir') cena.pedidoInteracao = true;
    else if (nome === 'pular') cena.pedidoPulo = true;
    else if (nome === 'agachar') cena.pedidoAgachar = true;
    else if (nome === 'atacar') cena.pedidoAtaque = { auto: true };
    else if (nome === 'proximo') VA.inv.selecionar(VA.estado.sel + 1);
    else if (nome === 'anterior') VA.inv.selecionar(VA.estado.sel - 1);
    else if (nome === 'inventario') VA.inv.abrir();
    else if (nome === 'mapa') VA.ui.alternarMapa(true);
    else if (nome === 'habilidades') VA.hab.abrir();
    else if (nome === 'pausa') VA.pausa.alternar(true);
  }
  C.acao = acao;

  // tecla simulada: passa pelo mesmo caminho do teclado nos diálogos, telas narradas e cadeado
  const tecla = (key) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

  // ---------- leitura do controle ----------
  const ZONA = 0.3; // zona morta do analógico
  const ehSony = (id) => !/xbox|xinput|045e/i.test(id) && /054c|sony|dualsense|dualshock|playstation|^wireless controller/i.test(id);
  function ler(gp) {
    const ps = ehSony(gp.id);
    const cru = ps && gp.mapping !== 'standard'; // alguns navegadores entregam o PlayStation sem organizar os botões
    const ap = (i) => { const b = gp.buttons[i]; return !!b && (b.pressed || b.value > 0.5); };
    const eixo = (i) => gp.axes[i] || 0;
    const e = {
      ps, A: ap(cru ? 1 : 0), B: ap(cru ? 2 : 1), X: ap(cru ? 0 : 2), Y: ap(3),
      LB: ap(4), RB: ap(5), LT: ap(6), RT: ap(7), VIEW: ap(8) || (ps && !cru && ap(17)), MENU: ap(9), R3: ap(11),
    };
    let x = 0, y = 0;
    if (cru) { // direcional num eixo só: -1 = cima, girando no sentido horário
      const h = eixo(9);
      if (gp.axes.length > 9 && h >= -1.01 && h <= 1.01) {
        const a = Math.round(((h + 1) * 7) / 2) * (Math.PI / 4);
        x = Math.round(Math.sin(a)); y = -Math.round(Math.cos(a));
      }
    } else { x = (ap(15) ? 1 : 0) - (ap(14) ? 1 : 0); y = (ap(13) ? 1 : 0) - (ap(12) ? 1 : 0); }
    let forca = x || y ? 1 : 0;
    if (!forca) {
      const ax = eixo(0), ay = eixo(1), m = Math.hypot(ax, ay);
      if (m > ZONA) { x = ax / m; y = ay / m; forca = m; }
    }
    const ry = eixo(cru ? 5 : 3);
    return Object.assign(e, { x, y, forca, ry: Math.abs(ry) > ZONA ? ry : 0 });
  }
  const BOTOES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'R3'];

  const antes = new Map(); // estado do quadro anterior, por controle
  let indice = -1; // controle em uso
  function lerControles() {
    let lista = [];
    try { lista = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* bloqueado pelo navegador */ }
    let usado = null;
    for (const gp of lista) {
      if (!gp || !gp.connected) continue;
      const e = ler(gp), a = antes.get(gp.index) || e; // recém-chegado: o que já estava apertado não conta
      antes.set(gp.index, e);
      e.novo = {};
      let apertou = false;
      BOTOES.forEach((b) => { e.novo[b] = e[b] && !a[b]; apertou = apertou || e.novo[b]; });
      e.apertou = apertou;
      if (apertou || e.forca > 0.5 || (e.ry && C.aparelho === 'teclado' && Math.abs(e.ry) > 0.6)) { indice = gp.index; C.usar(e.ps ? 'ps' : 'xbox'); }
      if (gp.index === indice) usado = e;
    }
    return usado;
  }

  // ---------- qual janela está na frente ----------
  const visivel = (id) => { const el = $(id); return !!el && !el.classList.contains('oculto'); };
  function camada() {
    if (visivel('teclado-nome')) return 'teclado';
    if (visivel('sem-acesso')) return 'semacesso';
    if (VA.ui.mapaAberto) return 'mapa';
    for (const id of ['premio', 'narracao', 'enigma', 'cadeado', 'dialogo', 'melhoria', 'provador', 'livro', 'comparar', 'venda', 'bau', 'pausa']) if (visivel(id)) return id;
    if (visivel('titulo')) return visivel('tela-classe') ? 'classe' : 'menu';
    return VA.jogo ? 'mundo' : null;
  }
  C.camada = camada;

  // ---------- foco dos menus ----------
  const RAIZ = { mapa: '#mapa-mundo', teclado: '#teclado-nome', semacesso: '#sem-acesso', bau: '#bau', melhoria: '#melhoria', provador: '#provador', livro: '#livro', comparar: '#comparar', venda: '#venda', premio: '#premio', pausa: '#pausa', classe: '#tela-classe', menu: '#tela-menu, .canto, #notas' };
  const FOCAVEIS = 'button:not(:disabled):not(.fechar-x), .slot, label.opcao, input[type=range], summary, #nome';
  // onde o foco começa em cada janela
  const INICIO = {
    menu: ['#btn-continuar', '#btn-novo', '#btn-entrar'],
    classe: ['.classe.sel', '.classe'],
    pausa: ['.slot.sel', '#m-principal .m-mapa', '.hab-b.mais:not(:disabled)', '#conq-filtros .ativa', '.hs-item.ativa', '#ctl-botoes .ativa', '.aba input[type=range]', '.aba button.ativa', '.aba *', '#pausa-abas .ativa'],
    bau: ['#bau-grade .slot'], venda: ['#vd-grade .slot:not(.vazio):not(.nao)', '#vd-grade .slot'],
    melhoria: ['#mel-pagar', '#mel-sair'], premio: ['#pr-usar:not(.oculto)', '#pr-ok'],
    provador: ['.vis-peca.sel', '.vis-peca'],
    livro: ['.lv-carta.sel', '.lv-carta'],
    mapa: ['.mp-pino.aqui', '.mp-pino'],
  };
  let foco = null, chave = '';
  function aparece(el) {
    if (!el.isConnected || !el.getClientRects().length || el.closest('.notas.fechada')) return false;
    const d = el.closest('details');
    return !d || d.open || el.tagName === 'SUMMARY';
  }
  const listar = (c) => [...document.querySelectorAll(RAIZ[c])].flatMap((r) => [...r.querySelectorAll(FOCAVEIS)]).filter(aparece);
  const passarMouse = (el, tipo) => el.dispatchEvent(new MouseEvent(tipo));
  function focar(el) {
    if (foco === el) return;
    if (foco) {
      foco.classList.remove('foco-ctl');
      passarMouse(foco, 'mouseleave');
      const nav = foco.closest('#tela-menu nav');
      if (nav) passarMouse(nav, 'mouseleave');
    }
    foco = el;
    if (!el) return;
    el.classList.add('foco-ctl');
    passarMouse(el, 'mouseenter'); // reaproveita o que já acontece ao passar o mouse (detalhes do item, destaque)
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function focoInicial(c) {
    const els = listar(c);
    if (c === 'pausa' && VA.inv.aberto) {
      const i = els.find((e) => e.dataset.i !== undefined && +e.dataset.i === VA.inv.foco);
      if (i) return i;
    }
    for (const s of INICIO[c] || []) { const e = els.find((x) => x.matches(s)); if (e) return e; }
    return els[0] || null;
  }
  // vai para o vizinho mais perto naquela direção
  function andarFoco(c, dx, dy) {
    if (!foco) return;
    const a = foco.getBoundingClientRect();
    let melhor = null, nota = Infinity;
    for (const el of listar(c)) {
      if (el === foco) continue;
      const r = el.getBoundingClientRect();
      const serve = dy > 0 ? r.top > a.top + a.height / 2 : dy < 0 ? r.bottom < a.bottom - a.height / 2
        : dx > 0 ? r.left > a.left + a.width / 2 : r.right < a.right - a.width / 2;
      if (!serve) continue;
      const vaoX = Math.max(0, r.left - a.right, a.left - r.right), vaoY = Math.max(0, r.top - a.bottom, a.top - r.bottom);
      const meioX = Math.abs(r.left + r.width / 2 - a.left - a.width / 2), meioY = Math.abs(r.top + r.height / 2 - a.top - a.height / 2);
      const n = dy ? vaoY + vaoX * 3 + meioX * 0.2 : vaoX + vaoY * 3 + meioY * 0.2;
      if (n < nota) { nota = n; melhor = el; }
    }
    if (c === 'pausa' && melhor && melhor.closest('.mn-lado') && !foco.closest('.mn-lado')) melhor = document.querySelector('#pausa-abas .ativa'); // do conteúdo, volta para a aba aberta
    if (melhor) { VA.sfx('passar'); focar(melhor); if (naColuna() && foco.dataset.aba !== VA.pausa.aba()) foco.click(); }
  }
  // coluna de abas do menu: andar por ela já troca de aba
  const naColuna = () => !!foco && foco.isConnected && !!foco.closest('#pausa-abas');
  // o teclado usa o mesmo foco do controle (js/main.js). A primeira seta começa na aba aberta
  C.andar = function (dx, dy) {
    if (!foco || !aparece(foco)) { focar(document.querySelector('#pausa-abas .ativa')); if (dx < 0) return; }
    if (dx && foco.type === 'range') return ajustarBarra(foco, dx);
    if (dx > 0 && naColuna()) { VA.sfx('passar'); return focar(focoInicial('pausa')); }
    andarFoco('pausa', dx, dy);
  };
  C.escolher = function () { if (foco && aparece(foco) && foco.type !== 'range') { foco.click(); VA.sfx('clicar'); } };
  // a janela redesenhou o botão que estava escolhido: o foco passa para o novo. sempre: mesmo que o foco esteja em outro botão
  C.refocar = (el, sempre) => { if (foco && (sempre || !foco.isConnected)) { foco = null; focar(el); } };
  // setas e Enter nas outras janelas com o visual do menu (baú e melhoria). Devolve se usou a tecla
  const SETA = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  C.teclaJanela = function (c, k) {
    if (k === 'enter' || k === ' ') { C.escolher(); return true; }
    if (!SETA[k]) return false;
    if (!foco || !aparece(foco)) focar(focoInicial(c)); else andarFoco(c, ...SETA[k]);
    return true;
  };
  function ajustarBarra(el, s) {
    const v = +el.value, p = (s > 0 ? v >= 10 : v > 10) ? 5 : 1; // volumes baixos mudam de 1 em 1
    el.value = v + s * p;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  // analógico direito: rola o texto (aba História, notas da versão, janela)
  function rolar(c, v) {
    let el = [...document.querySelectorAll(c === 'pausa' ? '#historia-pagina, .mn-rola' : c === 'menu' ? '#notas:not(.fechada) .notas-corpo:not(.oculto)' : ':not(*)')].find(aparece);
    for (let p = foco; !el && p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) el = p;
    if (el) el.scrollTop += v * 14;
  }

  function voltar(c) {
    if (c === 'teclado') apagarLetra();
    else if (c === 'bau') VA.bau.fechar();
    else if (c === 'melhoria') VA.bauMelhoria.fechar();
    else if (c === 'provador') VA.visual.fechar();
    else if (c === 'livro') VA.livro.fechar();
    else if (c === 'comparar') VA.campo.fechar();
    else if (c === 'venda') VA.venda.fechar();
    else if (c === 'premio') VA.premios.fechar();
    else if (c === 'pausa') {
      if (VA.inv.aberto && VA.inv.pegado !== null) { VA.inv.pegado = null; VA.inv.render(); VA.sfx('voltar'); } else VA.pausa.alternar(false);
    }
    else if (c === 'classe') $('btn-voltar').click();
    else if (c === 'menu') {
      if (!$('notas').classList.contains('fechada')) $('notas-fechar').click();
    }
  }

  // direção nos menus: anda na hora e depois repete enquanto segura
  let dirMenu = '', repetir = 0;
  function direcaoMenu(e, agora) {
    let d = '';
    if (e.forca > 0.5) d = Math.abs(e.x) > Math.abs(e.y) ? (e.x < 0 ? 'esq' : 'dir') : e.y < 0 ? 'cima' : 'baixo';
    if (d !== dirMenu) { dirMenu = d; repetir = agora + 380; return d; }
    if (d && agora > repetir) { repetir = agora + 110; return d; }
    return '';
  }

  // barrinha embaixo com os botões que valem na janela aberta
  const AJUDA = {
    menu: '{Y} escolhe · {B} volta', semacesso: '{Y} escolhe',
    classe: '{LB} {RB} trocam de herói · {Y} escolhe · {B} volta · {pausa} começa',
    pausa: '{Y} escolhe · {B} fecha · {LB} {RB} trocam de aba',
    personagem: '{Y} pega e troca · {X} usa · {B} fecha · {LB} {RB} trocam de aba',
    bau: '{Y} passa para o outro lado · {B} fecha', melhoria: '{Y} escolhe · {B} fecha', venda: '{Y} escolhe · {B} fecha', provador: '{Y} escolhe · {B} fecha', livro: '{Y} escolhe · {B} fecha', premio: '{Y} escolhe · {B} fecha',
    teclado: '{Y} escreve · {B} apaga · {pausa} confirma',
    mapa: '{Y} escolhe e, de novo, viaja · {B} fecha',
  };
  let ajudaAtual = null;
  function mostrarAjuda(c) {
    if (c === 'pausa' && VA.inv.aberto) c = 'personagem';
    const t = ehControle() && AJUDA[c] ? C.texto(AJUDA[c]) : '';
    if (t === ajudaAtual) return;
    ajudaAtual = t;
    ajuda.textContent = t;
    ajuda.classList.toggle('oculto', !t);
  }

  function menus(c, e, agora) {
    const n = e.novo;
    const d = direcaoMenu(e, agora);
    if (c === 'mapa' && (n.B || n.LT || n.MENU)) { VA.ui.alternarMapa(false); return; }
    if (c === 'narracao') { if (n.Y) tecla('Enter'); return; }
    if (c === 'enigma') { VA.enigmas.controle(e, d); return; }
    if (c === 'cadeado') { if (n.Y || n.X) VA.bau.tentarCadeado(); else if (n.B) tecla('Escape'); return; }
    if (c === 'dialogo') {
      if (d === 'cima') tecla('ArrowUp'); else if (d === 'baixo') tecla('ArrowDown');
      if (n.Y) tecla('Enter');
      return;
    }
    // janelas com foco: ao abrir (ou trocar de aba) o foco vai para o lugar certo
    const aba = c === 'pausa' ? VA.pausa.aba() : '';
    if (c + aba !== chave) { chave = c + aba; if (!naColuna() || foco.dataset.aba !== aba) focar(focoInicial(c)); }
    else if (!foco || foco.disabled || !aparece(foco)) focar(focoInicial(c));

    if (d && foco && foco.type === 'range' && (d === 'esq' || d === 'dir')) ajustarBarra(foco, d === 'dir' ? 1 : -1);
    else if (d) andarFoco(c, d === 'dir' ? 1 : d === 'esq' ? -1 : 0, d === 'baixo' ? 1 : d === 'cima' ? -1 : 0);
    if (e.ry) rolar(c, e.ry);

    if (n.Y && foco) { if (foco.id === 'nome') abrirTeclado(); else if (foco.type !== 'range') foco.click(); }
    else if (n.B) voltar(c);
    else if (c === 'pausa' && (n.LB || n.RB)) VA.pausa.trocarAba(n.RB ? 1 : -1);
    else if (c === 'pausa' && n.MENU) VA.pausa.alternar(false);
    else if (c === 'pausa' && VA.inv.aberto && n.X && foco && foco.dataset.i !== undefined) VA.inv.usar(+foco.dataset.i);
    else if (n.VIEW && c === 'bau') VA.bau.fechar();
    else if (n.VIEW && c === 'pausa') VA.pausa.alternar(false);
    else if (c === 'classe' && n.MENU && !$('btn-comecar').disabled) $('btn-comecar').click();
    else if (c === 'classe' && (n.LB || n.RB)) { VA.menu.trocarHeroi(n.RB ? 1 : -1); focar($('lista-classes').querySelector('.sel')); }
    else if (c === 'teclado' && n.MENU) fecharTeclado();
  }

  let olhou = false; // analógico direito: um empurrão, um passo da câmera
  function mundo(e) {
    const n = e.novo, olha = Math.abs(e.ry) > (olhou ? 0.35 : 0.7);
    if (olha && !olhou && !VA.ui.ocupado) VA.camera.mudar(e.ry < 0 ? 1 : -1);
    olhou = olha;
    doControle.x = e.x; doControle.y = e.y; doControle.correr = e.RT;
    if (n.Y) acao('interagir');
    if (n.X) acao('atacar');
    if (n.B) acao('agachar');
    if (n.A) acao('pular');
    if (n.RB) acao('proximo');
    if (n.LB) acao('anterior');
    if (n.R3) acao('habilidades');
    if (n.VIEW) acao('inventario');
    else if (n.LT) acao('mapa');
    else if (n.MENU) acao('pausa');
  }

  function passo() {
    const agora = performance.now();
    const e = lerControles();
    const c = camada();
    doControle.x = doControle.y = 0; doControle.correr = false;
    if (!RAIZ[c]) { chave = ''; if (foco) focar(null); }
    if (e && ehControle()) {
      if (e.apertou) acordarSom();
      if (c === 'mundo') mundo(e); else if (c) menus(c, e, agora);
    }
    mostrarAjuda(c);
    mostrarToque(C.aparelho === 'toque' && c === 'mundo' && !VA.ui.ocupado && !!(VA.cena && VA.cena.player));
  }
  // laço próprio, fora do Phaser: os menus da tela inicial também precisam do controle
  function laco() {
    requestAnimationFrame(laco);
    try { passo(); } catch (e) { VA.mostrarErro(e, 'controles'); }
  }

  // o navegador pode não aceitar o botão do controle como gesto que libera o som: tenta, e avisa uma vez
  let avisouSom = false;
  function acordarSom() {
    if (avisouSom || !VA.sfx.acordar) return;
    VA.sfx.acordar();
    if (VA.som && VA.som.tentar) VA.som.tentar();
    if (!VA.jogo) return;
    avisouSom = true;
    setTimeout(() => { if (!VA.sfx.acordado()) VA.ui.aviso('Sem som? Aperte uma tecla ou toque na tela uma vez'); }, 1500);
  }

  window.addEventListener('gamepadconnected', (ev) => { VA.ui.aviso(ehSony(ev.gamepad.id) ? 'Controle de PlayStation conectado' : 'Controle conectado'); });
  window.addEventListener('gamepaddisconnected', (ev) => {
    antes.delete(ev.gamepad.index);
    if (ev.gamepad.index !== indice) return;
    indice = -1;
    VA.ui.aviso('Controle desconectado');
    if (ehControle() && camada() === 'mundo') acao('pausa'); // pilha acabou no meio da luta: o jogo espera
  });

  // ---------- teclado na tela, para escrever o nome com o controle ----------
  const tecladoNome = document.createElement('div');
  tecladoNome.id = 'teclado-nome';
  tecladoNome.className = 'oculto';
  tecladoNome.innerHTML = '<div class="tn-janela inv-janela"><h3>Nome do herói</h3><p id="tn-nome"></p><div class="tn-letras"></div>'
    + '<div class="tn-acoes"><button data-f="caixa">Aa</button><button data-f="espaco">Espaço</button><button data-f="apagar">Apagar</button><button data-f="pronto">Pronto</button></div></div>';
  document.body.appendChild(tecladoNome);
  const letras = tecladoNome.querySelector('.tn-letras');
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÂÃÇÉÊÍÓÔÕÚ-\'.'].forEach((l) => {
    const b = document.createElement('button');
    b.textContent = l; b.dataset.l = l;
    b.onclick = () => escrever(maiuscula ? l : l.toLowerCase());
    letras.appendChild(b);
  });
  let maiuscula = true;
  function caixa(v) { maiuscula = v; letras.querySelectorAll('button').forEach((b) => { b.textContent = v ? b.dataset.l : b.dataset.l.toLowerCase(); }); }
  function mudarNome(v) {
    const campo = $('nome');
    campo.value = v.slice(0, campo.maxLength);
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    $('tn-nome').textContent = campo.value || ' ';
    caixa(!campo.value || campo.value.endsWith(' ')); // começo de palavra em maiúscula
  }
  function escrever(l) { mudarNome($('nome').value + l); }
  function apagarLetra() { VA.sfx('voltar'); mudarNome($('nome').value.slice(0, -1)); }
  function abrirTeclado() { tecladoNome.classList.remove('oculto'); $('tn-nome').textContent = $('nome').value || ' '; caixa(!$('nome').value); }
  function fecharTeclado() { tecladoNome.classList.add('oculto'); chave = 'classe'; focar($('btn-comecar').disabled ? $('nome') : $('btn-comecar')); }
  tecladoNome.querySelectorAll('[data-f]').forEach((b) => {
    b.onclick = () => ({ caixa: () => caixa(!maiuscula), espaco: () => escrever(' '), apagar: apagarLetra, pronto: fecharTeclado }[b.dataset.f]());
  });

  const ajuda = document.createElement('div');
  ajuda.id = 'ajuda-controle';
  ajuda.className = 'oculto';
  document.body.appendChild(ajuda);

  // ---------- ícones dos botões de toque (pixel art por código) ----------
  const CORES = { c: '#f2d68a', o: '#d9b25a', w: '#f4f6ff', s: '#b8bcc8', m: '#7a4a20', k: '#2a1a0e' };
  const ICONES = {
    atacar: ['.........www', '........wsw.', '.......wsw..', '......wsw...', '.....wsw....', 'o...wsw.....', 'oo.wsw......', '.oosw.......', '..ooo.......', '.mmooo......', 'mmm..oo.....', 'mm..........'],
    interagir: ['....cc......', '..c.cc.cc...', '.cc.cc.cc...', '.cc.cc.cc.c.', '.cc.cc.cc.cc', '.cccccccc.cc', '.cccccccccc.', '.cccccccccc.', '..ccccccccc.', '..cccccccc..', '...cccccc...', '...oooooo...'],
    pular: ['.....cc.....', '....cccc....', '...cccccc...', '..cccccccc..', '.cccccccccc.', '....cccc....', '....cccc....', '....cccc....', '....oooo....', '............', '.oooooooooo.', '............'],
    agachar: ['............', '....oooo....', '....cccc....', '....cccc....', '....cccc....', '.cccccccccc.', '..cccccccc..', '...cccccc...', '....cccc....', '.....cc.....', '.oooooooooo.', '............'],
    correr: ['............', 'cc....cc....', '.cc....cc...', '..cc....cc..', '...cc....cc.', '....cc....cc', '....oo....oo', '...oo....oo.', '..oo....oo..', '.oo....oo...', 'oo....oo....', '............'],
    inventario: ['....oooo....', '...o....o...', '...o....o...', '..cccccccc..', '.cccccccccc.', '.mmmmmmmmmm.', '.cccccccccc.', '.ccckkkkccc.', '.ccckwwkccc.', '.ccckkkkccc.', '.cccccccccc.', '..oooooooo..'],
    mapa: ['............', '.cc......cc.', '.cccc..cccc.', '.ccocccoccc.', '.ccocccocmc.', '.ccocccomcc.', '.cmocccoccc.', '.ccommmoccc.', '.ccocccoccc.', '.cccc..cccc.', '.cc......cc.', '............'],
    habilidades: ['.....ww.....', '.....ww.....', '....cccc....', '....cccc....', 'wwcccccccccw', '.cccccccccc.', '..cccccccc..', '...cccccc...', '..cccccccc..', '..cccoocccc.', '.ccoo..oocc.', '.oo......oo.'],
    pausa: ['............', '..ccc..ccc..', '..ccc..ccc..', '..ccc..ccc..', '..ccc..ccc..', '..ccc..ccc..', '..ccc..ccc..', '..ccc..ccc..', '..ccc..ccc..', '..ooo..ooo..', '..ooo..ooo..', '............'],
  };
  const urls = {};
  function icone(nome) {
    if (urls[nome]) return urls[nome];
    const cv = document.createElement('canvas');
    cv.width = cv.height = 12;
    const g = cv.getContext('2d');
    ICONES[nome].forEach((l, y) => [...l].forEach((ch, x) => { if (CORES[ch]) { g.fillStyle = CORES[ch]; g.fillRect(x, y, 1, 1); } }));
    return (urls[nome] = `url(${cv.toDataURL()})`);
  }
  function pintarIcones() { document.querySelectorAll('.ic-toque').forEach((el) => { el.style.backgroundImage = icone(el.dataset.ic); }); }

  // ---------- botões de toque ----------
  const toque = document.createElement('div');
  toque.id = 'toque';
  const botao = (id, nome) => `<div class="tq" data-acao="${id}" role="button" aria-label="${nome}"><i class="ic-toque" data-ic="${id}"></i></div>`;
  toque.innerHTML = `<div id="tq-zona"><div id="tq-base"><div id="tq-pino"></div></div></div>
    <div id="tq-acoes">${botao('atacar', 'Atacar')}${botao('interagir', 'Interagir')}${botao('pular', 'Pular')}${botao('agachar', 'Agachar')}${botao('correr', 'Correr')}</div>
    <div id="tq-topo">${botao('inventario', 'Inventário')}${botao('mapa', 'Mapa')}${botao('habilidades', 'Habilidades')}${botao('pausa', 'Pausa')}</div>`;
  document.body.appendChild(toque);
  toque.addEventListener('contextmenu', (e) => e.preventDefault());

  // analógico: nasce onde o dedo encosta, na metade esquerda da tela
  const RAIO = 44;
  const zona = $('tq-zona'), base = $('tq-base'), pino = $('tq-pino');
  let dedo = null, cx = 0, cy = 0;
  function soltar() {
    dedo = null;
    doToque.x = doToque.y = 0;
    base.classList.remove('ativo');
    base.style.left = base.style.top = base.style.bottom = pino.style.transform = '';
  }
  function puxar(e) {
    const dx = e.clientX - cx, dy = e.clientY - cy, m = Math.hypot(dx, dy), k = m > RAIO ? RAIO / m : 1;
    pino.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    if (m > RAIO * 0.28) { doToque.x = dx / m; doToque.y = dy / m; } else doToque.x = doToque.y = 0;
  }
  zona.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (dedo !== null) return;
    dedo = e.pointerId;
    try { zona.setPointerCapture(dedo); } catch (er) { /* dedo já saiu */ }
    const r = zona.getBoundingClientRect(), meio = base.offsetWidth / 2;
    cx = e.clientX; cy = e.clientY;
    base.classList.add('ativo');
    base.style.bottom = 'auto';
    base.style.left = cx - r.left - meio + 'px';
    base.style.top = cy - r.top - meio + 'px';
    puxar(e);
  });
  zona.addEventListener('pointermove', (e) => { if (e.pointerId === dedo) puxar(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => zona.addEventListener(t, (e) => { if (e.pointerId === dedo) soltar(); }));

  toque.querySelectorAll('.tq').forEach((b) => {
    const solta = () => b.classList.remove('apertado');
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      b.classList.add('apertado');
      if (b.dataset.acao === 'correr') { // liga e desliga: o polegar fica livre para atacar
        doToque.correr = !doToque.correr;
        b.classList.toggle('ligado', doToque.correr);
      } else acao(b.dataset.acao);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => b.addEventListener(t, solta));
  });
  // tocar no balão "Falar / Interagir" também vale
  $('dica-f').addEventListener('pointerdown', (e) => { e.preventDefault(); acao('interagir'); });

  let toqueAberto = false, avisouGirar = false;
  function mostrarToque(v) {
    if (v === toqueAberto) return;
    toqueAberto = v;
    toque.classList.toggle('visivel', v);
    if (!v) { soltar(); toque.querySelectorAll('.apertado').forEach((b) => b.classList.remove('apertado')); }
    else if (!avisouGirar && innerHeight > innerWidth) { avisouGirar = true; VA.ui.aviso('Deite o celular para ver mais do mapa'); }
  }

  // ---------- descobre o aparelho ----------
  const digitando = (e) => e.target && e.target.tagName === 'INPUT';
  window.addEventListener('keydown', (e) => { if (e.isTrusted && !digitando(e)) C.usar('teclado'); }, true);
  window.addEventListener('pointerdown', (e) => C.usar(e.pointerType === 'touch' ? 'toque' : 'teclado'), true);
  let mx = null, my = null;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const mexeu = mx !== null && Math.hypot(e.screenX - mx, e.screenY - my) > 2;
    mx = e.screenX; my = e.screenY;
    if (mexeu) { C.usar('teclado'); if (foco) focar(null); } // o mouse assumiu: some o contorno das setas
  }, true);

  // ---------- aba Controles: uma lista por aparelho ----------
  // [o que faz, teclado, toque, Xbox, PlayStation]. [x] vira tecla; (x) vira o botão da tela do celular
  const LISTA = [
    ['Andar', [
      ['Andar', '[W][A][S][D]', 'Arraste do lado esquerdo', 'Analógico esquerdo ou [✚]', 'Analógico esquerdo ou [✚]'],
      ['Correr', '[Shift]', '(correr) liga e desliga', 'Segure [RT]', 'Segure [R2]'],
      ['Pular', '[Espaço]', '(pular)', '[A]', '[✕]'],
      ['Agachar', '[Ctrl] ou [C]', '(agachar)', '[B]', '[○]'],
    ]],
    ['Agir', [
      ['Interagir', '[F]', '(interagir)', '[Y]', '[△]'],
      ['Atacar ou usar', '[Clique]', '(atacar)', '[X]', '[□]'],
      ['Trocar de item', '[1] a [8]', 'Toque no item', '[LB][RB]', '[L1][R1]'],
      ['Câmera perto ou longe', '[+] e [-]', 'Em Ajustes', 'Analógico direito', 'Analógico direito'],
    ]],
    ['Menus', [
      ['Este menu', '[Esc]', '(pausa)', '[Menu]', '[Options]'],
      ['Inventário', '[E]', '(inventario)', '[View]', '[Create]'],
      ['Mapa', '[M]', '(mapa)', '[LT]', '[L2]'],
      ['Habilidades', '[R]', '(habilidades)', '[R3]', '[R3]'],
      ['Trocar de aba', '[↑][↓]', 'Toque na aba', '[LB][RB]', '[L1][R1]'],
      ['Rolar textos', 'Rodinha do mouse', 'Arraste', 'Analógico direito', 'Analógico direito'],
    ]],
  ];
  const NOTAS = {
    teclado: 'Nas conversas, [F] ou [Enter] avança, e [W] [S] escolhe a resposta. Agachado, você não ataca. [0] volta a câmera ao normal. Correr, pular e bater de perto gastam estamina.',
    toque: 'O ataque vira para o inimigo mais perto, marcado em vermelho. Agachado, você não ataca.',
    xbox: 'Nas conversas, [Y] avança e escolhe. O ataque vira para o inimigo mais perto, marcado em vermelho.',
    ps: 'Nas conversas, [△] avança e escolhe. O ataque vira para o inimigo mais perto, marcado em vermelho.',
  };
  const teclas = (t) => t.replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>').replace(/\((\w+)\)/g, '<i class="ic-toque" data-ic="$1"></i>');
  C.mostrarTabela = function (qual) {
    const q = qual || C.aparelho, n = ['teclado', 'toque', 'xbox', 'ps'].indexOf(q) + 1;
    document.querySelectorAll('#ctl-botoes button').forEach((b) => b.classList.toggle('ativa', b.dataset.ctl === q));
    $('ctl-tabela').innerHTML = LISTA.map(([titulo, l]) => `<div><h4>${titulo}</h4><dl>${l.map((x) => `<div><dt>${x[0]}</dt><dd>${teclas(x[n])}</dd></div>`).join('')}</dl></div>`).join('');
    $('ctl-nota').innerHTML = teclas(NOTAS[q]);
    pintarIcones();
  };
  window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#ctl-botoes button').forEach((b) => { b.onclick = () => C.mostrarTabela(b.dataset.ctl); });
    pintarIcones();
    C.mostrarTabela();
    // celular ou tablet sem mouse: já começa no toque
    if (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) C.usar('toque');
    laco();
  });
})();
