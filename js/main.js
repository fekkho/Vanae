// VANAE — tela inicial, escolha de personagem, save e início do Phaser.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  // v2: a história passou a começar na Taverna do Youssef (saves da guilda não servem mais)
  // v3 (Pré-alpha v0.0.2): todo mundo recomeça do zero, por causa do treino obrigatório,
  // do XP e dos baús. Para zerar os saves de todos de novo no futuro, é só trocar o número.
  const CHAVE = 'vanae_save_v3';
  VA.CHAVE_SAVE = CHAVE;
  ['vanae_save', 'vanae_save_v1', 'vanae_save_v2'].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* ok */ } });

  // classes baseadas nas fichas da campanha (O RPG.pptx); heroi = personagem da mesa
  VA.CLASSES = {
    anao: { nome: 'Anão', heroi: 'Tokinho', curto: 'Tokinho', sub: 'Guerreiro', pv: 68, ouro: 790, arma: 'Martelo de 2 Mãos · 1d10', hab: 'Visão no Escuro · +4 contra ser derrubado', at: { FOR: 3, DES: 3, CON: 3, INT: 1, SAB: 4, CAR: 3 } },
    barbaro: { nome: 'Bárbaro', heroi: 'Ragnar de Valhalla', curto: 'Ragnar', sub: 'Fúria', pv: 60, ouro: 818, arma: 'Machado · 1d12+6', hab: 'Fúria Bárbara (2x/dia) · Esquiva Excepcional', at: { FOR: 6, DES: 6, CON: 3, INT: 1, SAB: 0, CAR: 0 } },
    paladina: { nome: 'Paladina', heroi: 'Celeste', curto: 'Celeste', sub: 'Luz', pv: 48, ouro: 823, arma: 'Tridente · 1d10+6', hab: 'Esmagar o Mal · Cura com as Mãos', at: { FOR: 3, DES: 4, CON: 2, INT: 2, SAB: 3, CAR: 2 } },
    pirata: { nome: 'Pirata', heroi: 'Jack Pardal', curto: 'Jack', sub: 'Mares', pv: 40, ouro: 793, arma: 'Faca · 1d12+5', hab: 'Ataque Surpresa (+1d6) · Evasão', at: { FOR: 2, DES: 3, CON: 3, INT: 1, SAB: 2, CAR: 3 } },
    templario: { nome: 'Templário', heroi: 'Thomas Berard', curto: 'Thomas', sub: 'Fé', pv: 55, ouro: 236, arma: 'Espada · 1d8+4', hab: 'Curar Ferimentos · Afugentar Mortos-Vivos', at: { FOR: 3, DES: 3, CON: 3, INT: 2, SAB: 4, CAR: 2 } },
  };
  for (const id in VA.CLASSES) VA.CLASSES[id].sub += ' · ' + VA.CLASSES[id].heroi;

  VA.salvar = function () {
    if (VA.zerando) return; // o save acabou de ser apagado
    const c = VA.cena;
    if (c && c.player && c.player.active && !c.saindo) {
      VA.estado.x = Math.round(c.player.x);
      VA.estado.y = Math.round(c.player.y);
      VA.estado.dir = c.player.dir;
      VA.estado.mapa = c.mapaId;
    }
    try { localStorage.setItem(CHAVE, JSON.stringify(VA.estado)); } catch (e) { /* sem save */ }
  };
  VA.carregar = function () {
    try { return JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { return null; }
  };

  function iniciarJogo() {
    VA.sfx('comecar');
    $('titulo').classList.add('oculto');
    VA.jogo = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'jogo',
      backgroundColor: '#0d0912',
      pixelArt: true,
      roundPixels: true,
      scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
      physics: { default: 'arcade', arcade: { debug: false } },
      scene: [VA.Boot, VA.Mundo],
    });
    if (VA.testes) VA.testes.selo();
  }

  // ---------- tela de escolha ----------
  let classeEscolhida = null;
  const previews = [];
  function montarClasses() {
    const lista = $('lista-classes');
    lista.innerHTML = '';
    const arte = VA.construirArte();
    for (const id in VA.CLASSES) {
      const c = VA.CLASSES[id];
      const card = document.createElement('button');
      card.className = 'classe';
      card.dataset.id = id;
      const cv = document.createElement('canvas');
      const m = VA.dims(id);
      // folhas externas: janela de no máximo 28 px de altura, com os pés embaixo
      // (capa e pulo deixam alguns quadros mais altos e o card estouraria)
      const h = m.ext ? Math.min(m.fh, 28) : m.fh;
      cv.width = m.fw; cv.height = h;
      // mesma escala de pixel dos outros cards (4×)
      if (m.ext) { cv.style.width = m.fw * 4 + 'px'; cv.style.height = h * 4 + 'px'; }
      previews.push({ cv, src: arte.chars[id], m });
      const attrs = Object.entries(c.at).map(([k, v]) => `<span><small>${k}</small>+${v}</span>`).join('');
      card.innerHTML = `<div class="sprite"></div><h3>${c.nome}</h3><p class="sub">${c.sub}</p>
        <div class="linha"><b>PV</b> ${c.pv}</div><div class="linha"><b>Arma</b> ${c.arma}</div>
        <div class="linha hab">${c.hab}</div><div class="attrs">${attrs}</div>`;
      card.querySelector('.sprite').appendChild(cv);
      card.onclick = () => {
        classeEscolhida = id;
        // nome sugerido = nome do personagem (dá pra trocar)
        const campo = $('nome');
        if (!campo.value.trim() || campo.dataset.auto === '1') { campo.value = c.curto; campo.dataset.auto = '1'; }
        [...lista.children].forEach((el) => el.classList.toggle('sel', el === card));
        validar();
      };
      lista.appendChild(card);
    }
    let f = 0, t = 0;
    const seq = [1, 0, 2, 0];
    setInterval(() => {
      t++;
      f++;
      previews.forEach(({ cv, src, m }) => {
        // caminhada completa (LPC) a cada tique; as outras, um passo a cada 2 tiques
        if (!m.andar && t % 2) return;
        const col = m.andar ? m.colAndar + (f % m.andar) : seq[Math.floor(f / 2) % 4];
        const sy = Math.max(0, m.pes - cv.height);
        const g = cv.getContext('2d');
        g.clearRect(0, 0, cv.width, cv.height);
        g.drawImage(src, col * m.fw, sy, m.fw, cv.height, 0, 0, m.fw, cv.height);
      });
    }, 90);
  }
  function validar() { $('btn-comecar').disabled = !(classeEscolhida && $('nome').value.trim()); }

  let modoTroca = null; // save atual quando estiver trocando de herói

  function novoJogo() {
    const c = VA.CLASSES[classeEscolhida];
    if (modoTroca) {
      // mesma história, novo herói: troca classe, PV, ouro e inventário
      VA.estado = {
        ...modoTroca,
        nome: $('nome').value.trim().slice(0, 14),
        classe: classeEscolhida,
        pv: c.pv, pvMax: c.pv, ouro: c.ouro,
        inv: null, sel: 0, nivel: 1, xp: 0,
        spawnInicial: null,
      };
      VA.salvar();
      iniciarJogo();
      return;
    }
    VA.estado = {
      v: 1,
      nome: $('nome').value.trim().slice(0, 14),
      classe: classeEscolhida,
      pv: c.pv, pvMax: c.pv, ouro: c.ouro, nivel: 1, xp: 0,
      mapa: 'quartos', spawnInicial: 'quarto_' + classeEscolhida, x: 0, y: 0, dir: 'down', estamina: 100,
      min: 19 * 60, dia: 1,
      flags: {},
    };
    VA.salvar();
    iniciarJogo();
  }

  // ---------- menu ----------
  function mostrarTela(id) {
    ['tela-menu', 'tela-classe'].forEach((t) => {
      const el = $(t);
      el.classList.toggle('oculto', t !== id);
      if (t === id) { el.classList.remove('entrando'); void el.offsetWidth; el.classList.add('entrando'); }
    });
    $('titulo').classList.toggle('na-classe', id === 'tela-classe');
  }

  // ---------- menu principal vivo: brasas que fogem do mouse + inclinação da marca ----------
  function animarMenu() {
    const titulo = $('titulo'), cv = $('menu-brasas'), g = cv.getContext('2d');
    const mouse = { x: -999, y: -999 };
    let brasas = [];
    const nova = (y) => ({
      x: Math.random() * cv.width, y: y !== undefined ? y : cv.height + 10,
      vx: (Math.random() - 0.5) * 0.3, vy: -(0.3 + Math.random() * 0.9),
      r: 0.8 + Math.random() * 1.8, vida: 0, max: 300 + Math.random() * 500, fase: Math.random() * 6,
    });
    const ajustar = () => { cv.width = innerWidth; cv.height = innerHeight; brasas = Array.from({ length: Math.round(innerWidth / 18) }, () => nova(Math.random() * innerHeight)); };
    ajustar();
    addEventListener('resize', ajustar);
    addEventListener('mousemove', (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      // a marca inclina levemente na direção do mouse
      const dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
      $('marca').style.transform = `rotateY(${dx * 10}deg) rotateX(${-dy * 8}deg)`;
    });
    const quadro = () => {
      if (!titulo.classList.contains('oculto')) {
        g.clearRect(0, 0, cv.width, cv.height);
        for (const b of brasas) {
          b.vida++; b.fase += 0.05;
          // fogem do cursor
          const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 110) { b.vx += (dx / d) * 0.25; b.vy += (dy / d) * 0.25; }
          b.vx *= 0.96; b.vy = b.vy * 0.97 - 0.02;
          b.x += b.vx + Math.sin(b.fase) * 0.3; b.y += b.vy;
          const a = Math.min(1, b.vida / 40) * Math.max(0, 1 - b.vida / b.max);
          g.fillStyle = `rgba(255, ${150 + ((b.r * 40) | 0)}, 60, ${a})`;
          g.shadowColor = 'rgba(255,140,40,0.9)'; g.shadowBlur = 6;
          g.fillRect(b.x, b.y, b.r * 1.6, b.r * 1.6);
          if (b.vida > b.max || b.y < -10) Object.assign(b, nova());
        }
      }
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
    // clicar no símbolo: pulso de luz e uma explosão de brasas
    $('marca').querySelector('.simbolo').addEventListener('click', (e) => {
      const s = e.currentTarget;
      s.classList.remove('pulso'); void s.offsetWidth; s.classList.add('pulso');
      const r = s.getBoundingClientRect();
      for (let i = 0; i < 40; i++) {
        const b = nova(r.top + r.height / 2);
        b.x = r.left + r.width / 2; const ang = Math.random() * Math.PI * 2, v = 1 + Math.random() * 3;
        b.vx = Math.cos(ang) * v; b.vy = Math.sin(ang) * v; b.vida = 20;
        brasas.push(b);
      }
      if (brasas.length > 260) brasas.splice(0, brasas.length - 260);
    });
    // teclado no menu: ↑ ↓ escolhe, Enter confirma, Esc volta do submenu
    // botões do menu que está aparecendo (principal ou História); os indisponíveis são pulados
    const botoes = () => [...document.querySelectorAll('#tela-menu nav:not(.oculto) button')].filter((b) => !b.classList.contains('oculto') && !b.disabled);
    const focar = (i) => { const bs = botoes(); if (!bs.length) return; VA.sfx('passar'); foco = (i + bs.length) % bs.length; document.querySelectorAll('#tela-menu nav button').forEach((b) => b.classList.toggle('foco', b === bs[foco])); };
    document.querySelectorAll('#tela-menu nav button').forEach((b) => b.addEventListener('mouseenter', () => {
      if (b.disabled) return;
      foco = botoes().indexOf(b); document.querySelectorAll('#tela-menu nav button').forEach((x) => x.classList.toggle('foco', x === b));
    }));
    document.querySelectorAll('#tela-menu nav').forEach((n) => n.addEventListener('mouseleave', () => n.querySelectorAll('button').forEach((x) => x.classList.remove('foco'))));
    addEventListener('keydown', (e) => {
      if (titulo.classList.contains('oculto') || $('tela-menu').classList.contains('oculto') || VA.ui.mapaAberto || pausaAberta) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowdown' || k === 's') { e.preventDefault(); focar(foco + 1); }
      else if (k === 'arrowup' || k === 'w') { e.preventDefault(); focar(foco - 1); }
      else if ((k === 'enter' || k === ' ') && foco >= 0 && botoes()[foco]) { e.preventDefault(); botoes()[foco].click(); }
      else if ((k === 'escape' || k === 'backspace') && !$('menu-historia').classList.contains('oculto')) { e.preventDefault(); VA.sfx('voltar'); trocarMenu('menu-nav'); }
    });
  }
  // troca entre o menu principal e o submenu História
  let foco = -1;
  function trocarMenu(id) {
    document.querySelectorAll('#tela-menu nav').forEach((n) => {
      n.classList.toggle('oculto', n.id !== id);
      n.classList.add('rapido');
      n.querySelectorAll('button').forEach((b) => b.classList.remove('foco'));
    });
    foco = -1;
  }

  window.addEventListener('DOMContentLoaded', async () => {
    animarMenu();
    // notas da versão: abertas em telas largas, fechadas em telas estreitas
    const notas = $('notas');
    if (window.innerWidth < 1100) notas.classList.add('fechada');
    $('btn-notas').onclick = () => notas.classList.toggle('fechada');
    $('notas-fechar').onclick = () => notas.classList.add('fechada');
    notas.querySelectorAll('.notas-abas button').forEach((b) => {
      b.onclick = () => {
        notas.querySelectorAll('.notas-abas button').forEach((x) => x.classList.toggle('ativa', x === b));
        notas.querySelectorAll('.notas-corpo').forEach((c) => c.classList.toggle('oculto', c.dataset.v !== b.dataset.v));
      };
    });
    VA.construirArte();
    await Promise.all([VA.carregarExternos(), VA.acesso.entrar()]); // só passa daqui quem tem acesso
    const save = VA.carregar();
    if (!save || !save.classe) $('btn-continuar').classList.add('oculto');
    else {
      $('btn-continuar').querySelector('small').textContent = `${save.nome} · ${VA.CLASSES[save.classe] ? VA.CLASSES[save.classe].nome : ''}`;
      VA.ui.desenharRetrato(save.classe, $('continuar-retrato'));
    }

    $('btn-novo').onclick = () => { mostrarTela('tela-classe'); $('nome').focus(); };
    $('btn-voltar').onclick = () => mostrarTela('tela-menu');
    $('btn-continuar').onclick = () => {
      VA.estado = save;
      // voltou para um ponto da história (aba História): aparece no lugar certo daquele momento
      VA.estado.spawnInicial = save.spawnPulo || null;
      delete VA.estado.spawnPulo;
      iniciarJogo();
    };
    $('btn-historia').onclick = () => trocarMenu('menu-historia');
    $('btn-hist-voltar').onclick = () => trocarMenu('menu-nav');
    $('btn-opcoes').onclick = () => abrirOpcoesTitulo();
    $('nome').addEventListener('input', () => { $('nome').dataset.auto = ''; validar(); });
    $('nome').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !$('btn-comecar').disabled) novoJogo(); });
    $('btn-comecar').onclick = novoJogo;
    $('mapa-mundo').onclick = () => VA.ui.alternarMapa(false);
    montarClasses();

    // menu de pausa
    $('pausa-continuar').onclick = () => alternarPausa(false);
    $('pausa-inicio').onclick = () => { VA.salvar(); location.reload(); };
    $('pausa-heroi').onclick = () => { VA.salvar(); sessionStorage.setItem('vanae_trocar', '1'); location.reload(); };
    $('pausa-mapa').onclick = () => { alternarPausa(false); VA.ui.alternarMapa(true); };
    $('pausa').addEventListener('mousedown', (e) => { if (e.target.id === 'pausa') alternarPausa(false); });
    document.querySelectorAll('#pausa-abas button').forEach((b) => { b.onclick = () => mostrarAba(b.dataset.aba); });
    // zerar o save: pede confirmação; não salva antes de recarregar (as preferências de som ficam)
    $('zerar-btn').onclick = () => $('zerar-confirma').classList.remove('oculto');
    $('zerar-nao').onclick = () => $('zerar-confirma').classList.add('oculto');
    $('zerar-sim').onclick = () => {
      VA.zerando = true;
      localStorage.removeItem(CHAVE);
      sessionStorage.removeItem('vanae_trocar');
      location.reload();
    };
    botoesPausa().forEach((b, i) => b.addEventListener('mouseenter', () => focarBotao(i)));
    // opções
    $('op-log').checked = VA.opcoes.logAberto;
    $('op-texto').checked = VA.opcoes.textoRapido;
    $('op-dicas').checked = VA.opcoes.dicas;
    // dificuldade: muda a vida e a força dos inimigos e a força do grupo
    const DICAS_DIF = {
      facil: 'Inimigos com menos vida e golpes mais fracos. O grupo bate mais forte.',
      medio: 'O jeito pensado para o jogo. Os lobos aguentam mais, porque o grupo luta junto.',
      dificil: 'Inimigos resistentes, que batem forte e atacam mais vezes. Para quem quer sofrer.',
    };
    const marcarDif = () => {
      const d = VA.opcoes.dificuldade || 'medio';
      document.querySelectorAll('#dif-botoes button').forEach((b) => b.classList.toggle('ativa', b.dataset.dif === d));
      $('dif-dica').textContent = DICAS_DIF[d];
    };
    document.querySelectorAll('#dif-botoes button').forEach((b) => {
      b.onclick = () => { VA.opcoes.dificuldade = b.dataset.dif; VA.salvarOpcoes(); marcarDif(); };
    });
    marcarDif();
    $('op-log').onchange = (e) => VA.ui.alternarLog(e.target.checked);
    $('op-texto').onchange = (e) => { VA.opcoes.textoRapido = e.target.checked; VA.salvarOpcoes(); };
    // esconder a HUD inteira (fica salvo nas opções)
    $('op-semhud').checked = !!VA.opcoes.semHud;
    document.body.classList.toggle('sem-hud', !!VA.opcoes.semHud);
    $('op-semhud').onchange = (e) => { VA.opcoes.semHud = e.target.checked; VA.salvarOpcoes(); document.body.classList.toggle('sem-hud', e.target.checked); };
    $('op-dicas').onchange =(e) => { VA.opcoes.dicas = e.target.checked; VA.salvarOpcoes(); $('dicas').classList.toggle('oculto', !e.target.checked); };

    // voltando do "Trocar herói": abre a escolha de classe já com o herói atual
    if (sessionStorage.getItem('vanae_trocar') && save && save.classe) {
      sessionStorage.removeItem('vanae_trocar');
      modoTroca = save;
      $('classe-titulo').textContent = 'Trocar de herói';
      $('classe-aviso').classList.remove('oculto');
      $('btn-comecar').textContent = 'Trocar';
      $('nome').value = save.nome;
      const card = document.querySelector(`.classe[data-id="${save.classe}"]`);
      if (card) card.click();
      mostrarTela('tela-classe');
      $('btn-voltar').onclick = () => { modoTroca = null; location.reload(); };
    }
    // aba História: depois de recarregar, entra direto no jogo
    if (sessionStorage.getItem('vanae_continuar') && save && save.classe) {
      sessionStorage.removeItem('vanae_continuar');
      $('btn-continuar').click();
    }
  });

  // ---------- pausa (Esc) ----------
  let pausaAberta = false;
  const ABAS = ['jornada', 'diario', 'historia', 'controles', 'sons', 'opcoes'];
  let abaAtual = 'jornada', focoBotao = 0;
  const botoesPausa = () => [...document.querySelectorAll('#pausa-botoes button, #pausa-botoes a')];

  function mostrarAba(id) {
    abaAtual = id;
    VA.sfx('passar');
    document.querySelectorAll('#pausa-abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === id));
    document.querySelectorAll('#pausa .aba').forEach((s) => s.classList.toggle('oculto', s.dataset.aba !== id));
    if (id === 'diario' && VA.lore) VA.lore.renderDiario();
    if (id === 'historia' && VA.testes) VA.testes.renderHistoria();
  }
  function focarBotao(i) {
    const bs = botoesPausa();
    focoBotao = (i + bs.length) % bs.length;
    VA.sfx('passar');
    bs.forEach((b, j) => b.classList.toggle('foco', j === focoBotao));
  }
  // preenche a aba "Jornada" com o herói, o lugar e o objetivo
  function preencherPausa() {
    const est = VA.estado, c = VA.CLASSES[est.classe];
    $('pausa-nome').textContent = est.nome;
    $('pausa-classe').textContent = c ? `${c.nome} · ${c.heroi}` : '';
    $('pausa-pv').textContent = `${est.pv}/${est.pvMax}`;
    $('pausa-pv-barra').style.width = Math.max(0, (est.pv / est.pvMax) * 100) + '%';
    $('pausa-local').textContent = VA.cena && VA.cena.def ? VA.cena.def.nome : '';
    $('pausa-hora').textContent = `Dia ${est.dia}, ${String(Math.floor(est.min / 60)).padStart(2, '0')}:${String(est.min % 60).padStart(2, '0')}`;
    $('pausa-ouro').textContent = est.ouro;
    $('pausa-obj').textContent = $('obj-texto').textContent || '—';
    // missões secundárias ativas (cada parte da história registra as suas em VA.missoesSecundarias)
    const sec = (VA.missoesSecundarias || []).flatMap((fn) => fn(est.flags || {}) || []);
    $('pausa-secundarias').innerHTML = sec.length
      ? sec.map((m) => `<div class="missao"><b>${m.nome}</b><span>${m.passo}</span>${m.prog ? `<i>${m.prog}</i>` : ''}</div>`).join('')
      : '<p class="vazio">Nenhuma missão secundária ativa. Converse com os moradores para encontrar novas.</p>';
    VA.ui.desenharRetrato(est.classe, $('pausa-retrato'));
    // versão: copiada do botão da tela inicial (fonte única)
    $('pausa-versao').textContent = ($('btn-notas') && $('btn-notas').textContent) || '';
    // nível e experiência
    if (VA.xp) {
      VA.xp.garantir(est);
      const max = est.nivel >= VA.xp.MAX, travado = !max && VA.xp.travado();
      const precisa = VA.xp.necessario(est.nivel);
      $('pausa-nivel').textContent = est.nivel;
      $('pausa-xp-barra').style.width = (max || travado ? 100 : Math.min(100, (est.xp / precisa) * 100)) + '%';
      $('pausa-xp').textContent = max ? 'MÁX' : travado ? 'Limite do ' + VA.xp.nomeLimite() : `${est.xp}/${precisa} XP`;
      document.querySelector('.pausa-nivel').classList.toggle('travado', travado);
    }
  }

  // "Opções" da tela inicial: a mesma janela do Esc, só com Controles, Sons e Opções
  let opcoesTitulo = false;
  function abrirOpcoesTitulo() {
    opcoesTitulo = true;
    pausaAberta = true;
    $('pausa').classList.add('modo-titulo');
    $('pausa').classList.remove('oculto');
    $('pausa-versao').textContent = ($('btn-notas') && $('btn-notas').textContent) || '';
    mostrarAba('controles');
  }
  function alternarPausa(abrir) {
    if (!abrir && opcoesTitulo) {
      VA.sfx('voltar');
      opcoesTitulo = false; pausaAberta = false;
      $('pausa').classList.add('oculto');
      $('pausa').classList.remove('modo-titulo');
      $('zerar-confirma').classList.add('oculto');
      return;
    }
    if (abrir && (VA.ui.ocupado || !VA.cena)) return;
    pausaAberta = abrir;
    VA.sfx(abrir ? 'abrir' : 'voltar');
    $('pausa').classList.toggle('oculto', !abrir);
    VA.ui.ocupado = abrir;
    if (!abrir) { VA.ui.fechouEm = performance.now(); if (VA.testes) VA.testes.selo(); }
    else { VA.salvar(); preencherPausa(); mostrarAba('jornada'); focarBotao(0); }
  }

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    if (pausaAberta && k !== 'escape') {
      // navegação do menu pelo teclado
      // na tela inicial só existem as abas de configuração
      const abas = opcoesTitulo ? ['controles', 'sons', 'opcoes'] : ABAS;
      const i = abas.indexOf(abaAtual);
      // abas na vertical: fora da Jornada, cima/baixo também trocam de aba
      const outra = abaAtual !== 'jornada';
      if (k === 'arrowright' || k === 'd' || k === 'tab' || (outra && (k === 'arrowdown' || k === 's'))) { e.preventDefault(); mostrarAba(abas[(i + 1) % abas.length]); }
      else if (k === 'arrowleft' || k === 'a' || (outra && (k === 'arrowup' || k === 'w'))) { e.preventDefault(); mostrarAba(abas[(i + abas.length - 1) % abas.length]); }
      else if (abaAtual === 'jornada' && (k === 'arrowdown' || k === 's')) focarBotao(focoBotao + 1);
      else if (abaAtual === 'jornada' && (k === 'arrowup' || k === 'w')) focarBotao(focoBotao - 1);
      else if (abaAtual === 'jornada' && (k === 'enter' || k === 'f' || k === ' ')) { e.preventDefault(); botoesPausa()[focoBotao].click(); }
      return;
    }
    if (k === 'escape') {
      if (e.defaultPrevented) return; // o inventário já usou o Esc para fechar
      if (VA.ui.mapaAberto) VA.ui.alternarMapa(false);
      else if (pausaAberta) alternarPausa(false);
      else if (VA.jogo) alternarPausa(true);
    } else if (k === 'm' && VA.jogo) VA.ui.alternarMapa();
    else if (k === 'r' && VA.jogo && !VA.ui.ocupado && !e.repeat) VA.ui.alternarLog();
  });

  // ---------- aviso para celular/tablet na tela inicial ----------
  // aparelho de toque sem mouse (ou celular pelo navegador): pede mouse e teclado; o X fecha
  (function avisoMobile() {
    const el = document.getElementById('aviso-mobile');
    if (!el) return;
    const toqueSemMouse = window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
    const celular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
    if (!toqueSemMouse && !celular) return;
    el.classList.remove('oculto');
    const fechar = () => el.classList.add('oculto');
    document.getElementById('aviso-mobile-fechar').addEventListener('click', fechar);
    // é só da tela inicial: some ao entrar no jogo
    ['btn-comecar', 'btn-continuar'].forEach((id) => { const b = document.getElementById(id); if (b) b.addEventListener('click', fechar); });
  })();
})();
