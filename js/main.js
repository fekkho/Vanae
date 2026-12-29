// VANAE — tela inicial, escolha de personagem, save e início do Phaser.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  // v2: a história passou a começar na Taverna do Youssef (saves da guilda não servem mais)
  // v3 (Pré-alpha v0.0.2): todo mundo recomeça do zero, por causa do treino obrigatório,
  // do XP e dos baús. Para zerar os saves de todos de novo no futuro, é só trocar o número.
  // v4 (Alpha v2.3.0): todo mundo recomeça, por causa das habilidades e das lutas refeitas. O save v3 não é mais lido, mas continua guardado no navegador.
  // VA.CHAVE_SAVE muda para a do desenvolvedor quando ele entra (js/acesso.js)
  VA.CHAVE_SAVE = 'vanae_save_v4'; VA.CHAVE_SAVE_DEV = 'vanae_dev_save_v4';
  ['vanae_save', 'vanae_save_v1', 'vanae_save_v2'].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* ok */ } });

  // heroi = personagem da mesa. Pontos de nascença e dom de cada um: js/habilidades.js
  VA.CLASSES = {
    anao: { nome: 'Anão', heroi: 'Tokinho', curto: 'Tokinho', sub: 'Guerreiro', pv: 68, ouro: 790, arma: 'Martelo e besta' },
    barbaro: { nome: 'Bárbaro', heroi: 'Ragnar de Valhalla', curto: 'Ragnar', sub: 'Fúria', pv: 60, ouro: 818, arma: 'Machado e arco' },
    paladina: { nome: 'Paladina', heroi: 'Celeste', curto: 'Celeste', sub: 'Luz', pv: 48, ouro: 823, arma: 'Tridente e arco' },
    pirata: { nome: 'Pirata', heroi: 'Jack Pardal', curto: 'Jack', sub: 'Mares', pv: 40, ouro: 793, arma: 'Faca e pistola' },
    templario: { nome: 'Templário', heroi: 'Thomas Berard', curto: 'Thomas', sub: 'Fé', pv: 55, ouro: 236, arma: 'Maça e besta' },
  };
  // equilíbrio da luta: quem bate pouco aguenta mais, quem bate muito demora mais
  // pele: parte do dano que não passa · dano: a mais por golpe · ritmo: tempo entre golpes · folego: custo de estamina
  const LUTA = {
    anao: { pele: 0.3, dano: 4, ritmo: 0.8, folego: 10 }, barbaro: { pele: 0.05, dano: 0, ritmo: 1.22, folego: 11 }, paladina: { pele: 0.25, dano: 2, ritmo: 0.95, folego: 9 },
    pirata: { pele: 0.15, dano: 0, ritmo: 1, folego: 8 }, templario: { pele: 0.25, dano: 3, ritmo: 1, folego: 9 },
  };
  for (const id in LUTA) VA.CLASSES[id].luta = LUTA[id];
  VA.PV_NIVEL = 4; // PV a mais por nível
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
    try { localStorage.setItem(VA.CHAVE_SAVE, JSON.stringify(VA.estado)); } catch (e) { /* sem save */ }
  };
  VA.carregar = function () {
    try { return JSON.parse(localStorage.getItem(VA.CHAVE_SAVE)); } catch (e) { return null; }
  };

  // celular: tenta travar a tela deitada. O navegador só deixa em tela cheia (no iPhone não deixa);
  // quando não dá, o aviso "Gire o celular" (estilo.css) cobre a tela com o aparelho em pé
  const EM_PE = matchMedia('(orientation: portrait) and (pointer: coarse) and (max-width: 600px)');
  function travarDeitado() {
    if (!matchMedia('(pointer: coarse)').matches) return;
    const el = document.documentElement;
    const cheia = !document.fullscreenElement && el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}) : Promise.resolve();
    cheia.then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); });
  }
  // virou o celular em pé no meio do jogo: pausa até deitar de novo
  EM_PE.addEventListener('change', (e) => { if (e.matches && VA.jogo && !pausaAberta) alternarPausa(true); });

  function iniciarJogo() {
    travarDeitado();
    VA.sfx('comecar');
    VA.abrindo = true;
    VA.carregando.mostrar('Abrindo o mundo…').then(criarJogo); // a tela aparece antes do trabalho pesado; cenas.js fecha
  }
  function criarJogo() {
    if (VA.jogo) return;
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
  // palco, ficha e retratos ficam em js/menu.js; aqui só guarda a escolha e sugere o nome
  function montarClasses() {
    VA.menu.montarHerois((id) => {
      classeEscolhida = id;
      // nome sugerido = nome do personagem (dá pra trocar)
      const campo = $('nome');
      if (!campo.value.trim() || campo.dataset.auto === '1') { campo.value = VA.CLASSES[id].curto; campo.dataset.auto = '1'; }
      validar();
    });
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
          // na escolha de herói as brasas ganham a cor do herói escolhido
          const cor = titulo.classList.contains('na-classe') && VA.menu.rgbBrasas;
          g.fillStyle = cor ? `rgba(${cor.join(',')}, ${a})` : `rgba(255, ${150 + ((b.r * 40) | 0)}, 60, ${a})`;
          g.shadowColor = cor ? `rgba(${cor.join(',')}, 0.9)` : 'rgba(255,140,40,0.9)'; g.shadowBlur = 6;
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
      else if (k === 'escape' && !$('notas').classList.contains('fechada')) { e.preventDefault(); VA.sfx('voltar'); $('notas').classList.add('fechada'); }
    });
  }
  let foco = -1;
  // arte pronta: espera as letras um pouquinho (no máximo 2 s) e mostra a tela inicial
  async function tituloPronto() {
    const direto = sessionStorage.getItem('vanae_continuar') || sessionStorage.getItem('vanae_teste'); // vai entrar no jogo sem passar por aqui
    await VA.carregando.passo('Quase lá…', 0.97);
    if (document.fonts) await Promise.race([Promise.all(['16px Alegreya', '16px Cinzel'].map((f) => document.fonts.load(f))).catch(() => {}), VA.esperar(2000)]);
    if (!direto) VA.carregando.fim();
  }

  window.addEventListener('DOMContentLoaded', async () => {
    animarMenu();
    // notas da versão: começam fechadas (o acampamento fica à mostra); o botão da versão abre
    const notas = $('notas');
    notas.classList.add('fechada');
    $('btn-notas').onclick = () => notas.classList.toggle('fechada');
    $('notas-fechar').onclick = () => notas.classList.add('fechada');
    // Alpha e Pré-alpha: cada divisória abre e fecha a sua lista
    notas.querySelectorAll('.notas-dobra').forEach((b) => { b.onclick = () => b.setAttribute('aria-expanded', b.parentElement.classList.toggle('aberto')); });
    notas.querySelectorAll('.notas-abas button[data-v]').forEach((b) => {
      b.onclick = () => {
        notas.querySelectorAll('.notas-abas button[data-v]').forEach((x) => x.classList.toggle('ativa', x === b));
        notas.querySelectorAll('.notas-corpo').forEach((c) => c.classList.toggle('oculto', c.dataset.v !== b.dataset.v));
      };
    });
    // a versão e os direitos aparecem no menu (todas as abas) e, bem de leve, durante o jogo
    document.querySelectorAll('.pausa-versao').forEach((v) => { v.textContent = $('versao').textContent; });
    $('assinatura').textContent = 'VANAE · ' + $('versao').textContent + ' · ' + $('direitos').textContent;
    await VA.carregando.passo('Desenhando o mundo…', 0.88);
    VA.construirArte();
    // as folhas dos heróis chegam primeiro: o acampamento do fundo passa a usar a arte final
    await Promise.all([VA.carregarExternos().then(() => { VA.visual.aplicar(VA.carregar()); VA.menu.artePronta(); return tituloPronto(); }), VA.acesso.entrar()]); // só passa daqui quem tem acesso
    const save = VA.carregar(); VA.visual.aplicar(save);
    if (!save || !save.classe) $('btn-continuar').classList.add('oculto');
    else {
      $('btn-continuar').querySelector('small').textContent = save.hist && save.principal ? `${save.principal.nome} · na história de ${save.nome}` : `${save.nome} · ${VA.CLASSES[save.classe] ? VA.CLASSES[save.classe].nome : ''}`;
      VA.ui.desenharRetrato(save.hist && save.principal ? save.principal.classe : save.classe, $('continuar-retrato'));
      $('btn-novo').querySelector('small').textContent = 'Começa do zero no lugar do save atual';
    }

    // a escolha já abre com um herói no palco; o nome vem sugerido e dá para trocar clicando no campo
    $('btn-novo').onclick = () => { VA.visual.aplicar(null); mostrarTela('tela-classe'); if (!classeEscolhida) VA.menu.escolher(Object.keys(VA.CLASSES)[0], true); };
    $('btn-voltar').onclick = () => { VA.visual.aplicar(save); mostrarTela('tela-menu'); };
    $('btn-continuar').onclick = () => {
      VA.estado = save;
      // voltou para um ponto da história (aba História): aparece no lugar certo daquele momento
      VA.estado.spawnInicial = save.spawnPulo || null;
      delete VA.estado.spawnPulo;
      iniciarJogo();
    };
    $('btn-opcoes').onclick = () => abrirOpcoesTitulo();
    $('nome').addEventListener('input', () => { $('nome').dataset.auto = ''; validar(); });
    $('nome').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !$('btn-comecar').disabled) novoJogo(); });
    $('btn-comecar').onclick = novoJogo;
    $('mapa-mundo').onclick = (e) => { if (e.target.id === 'mapa-mundo') VA.ui.alternarMapa(false); }; // clique fora do quadro fecha
    montarClasses();

    // menu de pausa
    $('pausa-continuar').onclick = () => alternarPausa(false);
    $('pausa-fechar').onclick = () => alternarPausa(false);
    $('pausa-inicio').onclick = () => { VA.salvar(); location.reload(); };
    $('pausa-heroi').onclick = () => { VA.salvar(); sessionStorage.setItem('vanae_trocar', '1'); location.reload(); };
    $('pausa-mapa').onclick = () => { alternarPausa(false); VA.ui.alternarMapa(true); };
    $('pausa').addEventListener('mousedown', (e) => { if (e.target.id === 'pausa') alternarPausa(false); });
    $('pausa').addEventListener('change', (e) => { if (e.target.tagName === 'INPUT') e.target.blur(); }); // solta a barra: as teclas voltam para o menu
    document.querySelectorAll('#pausa-abas button').forEach((b) => { b.onclick = () => mostrarAba(b.dataset.aba); });
    // zerar o save: pede confirmação; não salva antes de recarregar (as preferências de som ficam)
    $('zerar-btn').onclick = () => $('zerar-confirma').classList.remove('oculto');
    $('zerar-nao').onclick = () => $('zerar-confirma').classList.add('oculto');
    $('zerar-sim').onclick = () => {
      VA.zerando = true;
      localStorage.removeItem(VA.CHAVE_SAVE);
      sessionStorage.removeItem('vanae_trocar');
      location.reload();
    };
    // opções
    $('op-ajuda').checked = VA.opcoes.ajudaGrupo !== false;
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
    $('op-ajuda').onchange = (e) => { VA.opcoes.ajudaGrupo = e.target.checked; VA.salvarOpcoes(); };
    $('op-texto').onchange = (e) => { VA.opcoes.textoRapido = e.target.checked; VA.salvarOpcoes(); };
    $('op-efeitos').checked = VA.opcoes.efeitos !== false;
    $('op-efeitos').onchange = (e) => { VA.opcoes.efeitos = e.target.checked; VA.salvarOpcoes(); };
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
    // cenário de teste (js/cenario-teste.js): entra direto nele
    if (VA.cenarioTeste.preparar(save)) { iniciarJogo(); return; }
    // aba História: depois de recarregar, entra direto no jogo
    if (sessionStorage.getItem('vanae_continuar') && save && save.classe) {
      sessionStorage.removeItem('vanae_continuar');
      $('btn-continuar').click();
    }
  });

  // ---------- menu do jogo (Esc e E) ----------
  // o visual fica em menu.css. Conteúdo: Personagem (inventario.js), Jornada (missoes.js), História (menu-historia.js),
  // Volume (som.js), Controles (controles.js) e Dev (dev.js). Os Ajustes são ligados aqui em cima.
  let pausaAberta = false, opcoesTitulo = false, abaAtual = 'jornada';
  const ABAS = ['personagem', 'habilidades', 'jornada', 'conquistas', 'historia', 'ajustes', 'volume', 'controles'];
  const abasVisiveis = () => (opcoesTitulo ? ['ajustes', 'volume', 'controles'] : [...ABAS, ...(VA.testes.dono() ? ['dev'] : [])].filter((a) => a !== 'habilidades' || VA.hab.aberto())); // Habilidades: só depois de aprender // Dev: só para o dono

  function mostrarAba(id) {
    abaAtual = id;
    $('pausa').dataset.aba = id;
    document.querySelectorAll('#pausa-abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === id));
    document.querySelectorAll('#pausa .aba').forEach((s) => s.classList.toggle('oculto', s.dataset.aba !== id));
    if (id === 'personagem') VA.inv.entrar(); else VA.inv.sair();
    if (id === 'jornada') preencherJornada();
    if (id === 'habilidades') VA.hab.entrar();
    if (id === 'conquistas') VA.conquistas.desenhar();
    if (id === 'historia') VA.menuHistoria.desenhar();
    if (id === 'controles') VA.controles.mostrarTabela();
  }
  function preencherJornada() {
    const est = VA.estado;
    $('pausa-local').textContent = VA.cena && VA.cena.def ? VA.cena.def.nome : '';
    $('pausa-hora').textContent = `Dia ${est.dia}, ${String(Math.floor(est.min / 60)).padStart(2, '0')}:${String(est.min % 60).padStart(2, '0')}`;
    $('pausa-ouro').textContent = est.ouro;
    VA.missoes.desenhar();
    VA.mapa.miniatura($('pausa-mapinha'));
  }

  // "Opções" da tela inicial: a mesma janela, só com Ajustes, Volume e Controles
  function abrirOpcoesTitulo() {
    opcoesTitulo = pausaAberta = true;
    $('pausa').classList.add('modo-titulo');
    $('pausa').classList.remove('oculto');
    $('pausa-continuar').textContent = 'Voltar';
    mostrarAba('ajustes');
  }
  function alternarPausa(abrir, aba) {
    if (abrir && (VA.ui.ocupado || !VA.cena)) return;
    if (!abrir && !pausaAberta) return;
    $('zerar-confirma').classList.add('oculto');
    pausaAberta = abrir;
    if (abrir) { VA.salvar(); $('aba-hab').classList.toggle('oculto', !VA.hab.aberto()); mostrarAba(aba || 'jornada'); } else VA.inv.sair();
    VA.sfx(aba === 'personagem' ? 'mochila' : abrir ? 'abrir' : 'voltar');
    $('pausa').classList.toggle('oculto', !abrir);
    if (opcoesTitulo) { opcoesTitulo = false; $('pausa').classList.remove('modo-titulo'); $('pausa-continuar').textContent = 'Voltar ao jogo'; return; }
    VA.ui.ocupado = abrir;
    if (!abrir) { VA.ui.fechouEm = performance.now(); if (VA.testes) VA.testes.selo(); }
  }

  // usado pelo inventário, pelo controle e pelo toque (js/inventario.js e js/controles.js)
  VA.pausa = {
    alternar: alternarPausa,
    aba: () => (pausaAberta ? abaAtual : ''),
    trocarAba(s) {
      const abas = abasVisiveis();
      VA.sfx('passar');
      mostrarAba(abas[(abas.indexOf(abaAtual) + s + abas.length) % abas.length]);
    },
  };

  const SETAS = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    const ativo = document.activeElement, tag = ativo ? ativo.tagName : '';
    if (tag === 'SELECT' && k !== 'escape') return;
    if (tag === 'INPUT') { if (!pausaAberta || ativo.type === 'text') return; ativo.blur(); }
    if (pausaAberta && k !== 'escape') {
      // setas ou WASD andam pelo menu, Enter escolhe; E, I e Tab fecham a aba Personagem ou levam até ela
      const s = SETAS[k];
      if (s) { e.preventDefault(); VA.controles.andar(s[0], s[1]); }
      else if (k === 'enter' || k === 'f' || k === ' ') { e.preventDefault(); if (!e.repeat) VA.controles.escolher(); }
      else if (k === 'e' || k === 'i' || k === 'tab') {
        e.preventDefault();
        if (e.repeat || opcoesTitulo) return;
        if (abaAtual === 'personagem') { e.stopImmediatePropagation(); alternarPausa(false); } else mostrarAba('personagem');
      }
      return;
    }
    if (k === 'escape') {
      if (e.defaultPrevented) return;
      if (VA.ui.mapaAberto) VA.ui.alternarMapa(false);
      else if (pausaAberta) alternarPausa(false);
      else if (VA.jogo) alternarPausa(true);
    } else if (k === 'm' && VA.jogo) VA.ui.alternarMapa();
    else if (k === 'r' && VA.jogo && !VA.ui.ocupado && !e.repeat) VA.hab.abrir();
  });
})();
