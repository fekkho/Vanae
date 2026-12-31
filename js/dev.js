// VANAE — aba "Dev" do menu (Esc): modo deus, tempo, hora, lugares, presentes, cenário de teste e FPS.
// Só existe para o dono do jogo (VA.testes.dono, em testes.js). Para todo mundo, o botão nem aparece.
(function () {
  const VA = window.VA, T = VA.testes, $ = (id) => document.getElementById(id);
  const cena = () => (VA.cena && VA.cena.player && VA.cena.player.active && !(VA.cena.def && VA.cena.def.teste) ? VA.cena : null);
  const avisar = (t) => { $('dev-aviso').textContent = t; VA.sfx('slot'); };
  // só com o jogo aberto; na tela inicial os botões avisam em vez de quebrar
  const noJogo = (fn) => () => { const c = cena(); if (!c) return avisar('Abra o jogo primeiro.'); fn(c, VA.estado); };

  const TEMPOS = [['', 'Normal'], ['limpo', 'Sol'], ['chuva', 'Chuva'], ['tempestade', 'Tempestade']];
  const HORAS = [[8, 'Manhã'], [13, 'Tarde'], [18, 'Pôr do sol'], [23, 'Noite']];
  const LUGARES = { tryburg: 'Tryburg', guilda: 'Taverna / Guilda', quartos: 'Quartos', treino: 'Campo de Treinamento', ferraria: 'Ferraria', padaria: 'Padaria', emporio: 'Mercearia', roupas: 'Loja de Roupa', peixaria: 'Peixaria', estrada: 'Estrada da Floresta', riverwood: 'Riverwood', toca: 'Toca dos Lobos', lago: 'Lago Espelho', templo: 'Templo Afundado', nothing: 'Porto Cinza', castelo: 'Castelo', observatorio: 'Observatório', cais: 'Cais Velho', farol: 'Farol', serpiah: 'Serpiah', moinho: 'Moinho Velho', moinho2: 'Moinho, em cima', evergard: 'Evergard', chronos: 'Chronos', torre1: 'Torre, embaixo', torre2: 'Torre, no meio', topo: 'Atrás do relógio', yorland: 'Yorland', ancia: 'Árvore anciã', conves: 'Navio do Jack', porao4: 'Cozinha do navio', mercado4: 'Ilha do Mercado', naufragos: 'Ilha dos Náufragos', cemiterio1: 'Cemitério de Navios', cemiterio2: 'Dentro do grande navio', praia4: 'Praia do Naufrágio', njark5: 'Litoral de Njark', abadir5: 'Abadir', galeria5: 'O Estúdio', quadro5a: 'O Campo sem Cor', quadro5b: 'A Sala dos Retratos', quadro5c: 'A Noite que Pinga', quadro5d: 'Dentro do retrato', mata6: 'Estrada Velha', vila6: 'A terra sem nome', casinha6: 'A Casa Pequena', clareira6: 'Clareira', bosque5: 'Bosque de Njark', adega: 'Adega Funda', ...VA.LUGARES_HIST };

  function botoes(el, lista, ativo, fn) {
    el.innerHTML = '';
    lista.forEach(([v, nome]) => { const b = document.createElement('button'); b.textContent = nome; b.classList.toggle('ativa', v === ativo); b.onclick = () => fn(v, nome); el.appendChild(b); });
  }
  const pintarTempo = () => botoes($('dev-tempo'), TEMPOS, VA.opcoes.devClima || '', (v, n) => { VA.opcoes.devClima = v; VA.salvarOpcoes(); pintarTempo(); if (VA.jogo) VA.ui.atualizarHud(VA.estado, VA.cena.def.nome); avisar('Tempo: ' + n + (v ? ' (só ao ar livre)' : '')); });

  // chamado ao carregar e de novo quando o Discord diz quem entrou (js/acesso.js)
  T.montarDeus = function () {
    const dono = T.dono();
    document.querySelectorAll('.aba-dev').forEach((b) => b.classList.toggle('oculto', !dono));
    const el = $('deus-lista'); el.innerHTML = '';
    if (!dono) return;
    T.OPCOES.forEach(([k, nome, dica]) => {
      const l = document.createElement('label'); l.className = 'opcao'; l.title = dica;
      l.innerHTML = `<span>${nome}<small>${dica}</small></span><input type="checkbox"><i></i>`;
      const cx = l.querySelector('input'); cx.checked = T.ativo(k);
      cx.onchange = () => { VA.opcoes[k] = cx.checked; VA.salvarOpcoes(); T.selo(); };
      el.appendChild(l);
    });
    pintarTempo();
    botoes($('dev-hora'), HORAS, null, (h, n) => noJogo((c, est) => { est.min = h * 60; c.desenharNoite(true); c.atualizarJanelas(); VA.ui.atualizarHud(est, c.def.nome); avisar('Agora são ' + h + 'h (' + n.toLowerCase() + ').'); })());
    $('dev-lugar').innerHTML = Object.entries(LUGARES).filter(([id]) => VA.mapas[id]).map(([id, n]) => `<option value="${id}">${n}</option>`).join('');
    $('dev-ir').onclick = noJogo((c, est) => { const id = $('dev-lugar').value, s = Object.keys(VA.mapas[id](est).spawns)[0]; VA.pausa.alternar(false); c.irPara(id, s); });
    $('dev-item').innerHTML = Object.entries(VA.ITENS).filter(([id]) => id !== 'desarmado').map(([id, i]) => `<option value="${id}">${i.nome}</option>`).join('');
    $('dev-dar').onclick = noJogo(() => { const id = $('dev-item').value; avisar(VA.inv.dar(id) === false ? 'A mochila está cheia.' : VA.ITENS[id].nome + ' foi para a mochila.'); });
    $('dev-ouro').onclick = noJogo((c, est) => { est.ouro += 500; VA.ui.atualizarHud(est, c.def.nome); avisar('Mais 500 de ouro.'); });
    $('dev-vida').onclick = noJogo((c, est) => { est.pv = est.pvMax; est.estamina = 100; VA.ui.atualizarHud(est, c.def.nome); avisar('Vida e fôlego cheios.'); });
    $('dev-nivel').onclick = noJogo((c, est) => { if (est.nivel >= VA.xp.MAX) return avisar('Já está no nível máximo.'); est.nivel++; est.xp = 0; VA.xp.vida(est); VA.xp.hud(); VA.ui.atualizarHud(est, c.def.nome); avisar('Nível ' + est.nivel + '.'); });
    $('btn-teste').onclick = () => VA.cenarioTeste.abrir();
    // dois cliques, porque muda o save
    let certeza = 0; const bc = $('dev-completar');
    bc.onclick = noJogo((c) => {
      if (VA.historias.ativa()) return avisar('Termine ou pause a história do personagem primeiro.');
      if (c.lutando || c.emCena) return avisar('Agora não. Espere a luta ou a conversa acabar.');
      if (performance.now() > certeza) { certeza = performance.now() + 5000; bc.textContent = 'Clique de novo'; avisar('Isso muda o seu save. Clique de novo para confirmar.'); setTimeout(() => { bc.textContent = 'Completar'; }, 5000); return; }
      T.completar();
    });
    const fps = $('dev-fps'); fps.checked = !!VA.opcoes.devFps; fps.onchange = () => { VA.opcoes.devFps = fps.checked; VA.salvarOpcoes(); };
  };

  // contador de quadros por segundo, no alto da tela
  let caixa = null;
  setInterval(() => {
    const liga = VA.jogo && T.dono() && VA.opcoes.devFps;
    if (!liga) { if (caixa) { caixa.remove(); caixa = null; } return; }
    if (!caixa) { caixa = document.createElement('div'); caixa.id = 'dev-contador'; document.body.appendChild(caixa); }
    const c = VA.cena; caixa.textContent = `${Math.round(VA.jogo.loop.actualFps)} FPS` + (c && c.player ? ` · ${c.mapaId} ${Math.round(c.player.x)}, ${Math.round(c.player.y)}` : '');
  }, 400);
})();
