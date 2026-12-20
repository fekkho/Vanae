// VANAE — ferramentas para testar: aba "História" do menu (voltar para pontos da história)
// e o modo deus (opções salvas em VA.opcoes: deus, deusEstamina, deusGolpe, deusRapido).
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const T = (VA.testes = {});

  const CLASSES = () => Object.keys(VA.CLASSES);
  const outros = (est) => CLASSES().filter((c) => c !== est.classe);
  const hora = (h, m = 0) => h * 60 + m;

  // flags acumuladas de cada momento da história
  const C1_TAVERNA = { intro: true, desceu: true };
  const C1_NOITE = () => ({ ...C1_TAVERNA, falouYoussef: true, noiteNaTaverna: true, ...Object.fromEntries(CLASSES().map((c) => ['falou_' + c, true])) });
  const C1_PONTE = () => ({ ...C1_NOITE(), nevoa: true });
  const C1_MEDALHAO = () => ({ ...C1_PONTE(), sombras: true });
  const C1_TREINO = () => ({ ...C1_MEDALHAO(), cap1: true });
  const C1_FIM = () => ({ ...C1_TREINO(), tutorialTreino: true, tutPasso: 2, tutAcertos: 3, tutorialFeito: true });
  const C2 = (c2, extra) => ({ ...C1_FIM(), capitulo2: true, c2acordou: true, troy: c2 >= 1, ...(c2 ? { c2 } : {}), ...extra });
  const LORE_ABERTURA = ['panteao', 'hugnir', 'corte', 'vanae', 'youssef'];
  const LORE_FOGUEIRA = (est) => ['mem_' + est.classe, ...outros(est).map((c) => 'mem_' + c), 'mem_grupo'];
  const FOGUEIRA_FEITA = (est) => ({ c2estrada: true, c2fogueira: true, c2historias: true, memorias: outros(est), c2vigia: outros(est)[0] });

  // cada ponto: onde você aparece, a hora, as flags e as páginas do Diário até ali
  T.PONTOS = [
    { cap: 'Prólogo: Capítulo 1 · A Névoa sobre Tryburg', itens: [
      { id: 'c1_inicio', nome: 'Começo', sub: 'Acordar no quarto (a abertura)', mapa: 'quartos', spawn: (e) => 'quarto_' + e.classe, min: hora(19), dia: 1, nivel: 1, flags: () => ({}) },
      { id: 'c1_taverna', nome: 'A noite na taverna', sub: 'Conversar com o grupo e o Youssef', mapa: 'guilda', spawn: 'escada', min: hora(19, 30), dia: 1, nivel: 1, flags: () => ({ ...C1_TAVERNA }) },
      { id: 'c1_nevoa', nome: 'A névoa sobe do rio', sub: 'Sair da taverna (cartão do Capítulo 1)', mapa: 'guilda', spawn: 'porta', min: hora(21, 40), dia: 1, nivel: 1, flags: C1_NOITE },
      { id: 'c1_ponte', nome: 'As Sombras da ponte', sub: 'Ir até a ponte e lutar', mapa: 'tryburg', spawn: 'guilda_porta', min: hora(22), dia: 1, nivel: 1, flags: C1_PONTE },
      { id: 'c1_medalhao', nome: 'O medalhão e o Youssef', sub: 'A revelação de Vanae e o fim do Capítulo 1', mapa: 'guilda', spawn: 'porta', min: hora(22, 30), dia: 1, nivel: 2, medalhao: true, flags: C1_MEDALHAO },
      { id: 'c1_treino', nome: 'Treino com o Mestre Hálvar', sub: 'Espantalho e a Sombra invocada', mapa: 'tryburg', spawn: 'treino_porta', min: hora(22, 40), dia: 1, nivel: 2, medalhao: true, flags: C1_TREINO },
      { id: 'c1_dormir', nome: 'Dormir para o Capítulo 2', sub: 'Deitar na cama do seu quarto', mapa: 'quartos', spawn: (e) => 'quarto_' + e.classe, min: hora(23), dia: 1, nivel: 3, medalhao: true, flags: C1_FIM },
    ] },
    { cap: 'Prólogo: Capítulo 2 · Os Lobos de Riverwood', itens: [
      { id: 'c2_manha', nome: 'A manhã: o que veio antes', sub: 'O Youssef conta a história do mundo', mapa: 'guilda', spawn: 'escada', min: hora(6, 50), dia: 2, nivel: 3, medalhao: true, flags: () => C2(0) },
      { id: 'c2_partida', nome: 'A partida de Tryburg', sub: 'O grupo espera na clareira do leste', mapa: 'tryburg', spawn: 'guilda_porta', min: hora(7, 30), dia: 2, nivel: 3, medalhao: true, lore: LORE_ABERTURA, flags: () => C2(1) },
      { id: 'c2_bruna', nome: 'A Estrada e a caçadora Bruna', sub: 'Primeira luta contra os lobos', mapa: 'estrada', spawn: 'oeste', min: hora(9), dia: 2, nivel: 3, medalhao: true, lore: LORE_ABERTURA, flags: () => C2(2) },
      { id: 'c2_fogueira', nome: 'O acampamento e a fogueira', sub: 'As histórias de cada herói', mapa: 'estrada', spawn: 'acampamento', min: hora(19, 30), dia: 2, nivel: 4, medalhao: true, lore: [...LORE_ABERTURA, 'lobos'], flags: () => C2(4, { c2estrada: true }) },
      { id: 'c2_noite', nome: 'A noite dos lobos', sub: 'Dormir no saco de dormir e defender o acampamento', mapa: 'estrada', spawn: 'acampamento', min: hora(22), dia: 2, nivel: 4, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e)], flags: (e) => C2(4, FOGUEIRA_FEITA(e)) },
      { id: 'c2_chegada', nome: 'A chegada em Riverwood', sub: 'A vila e a torre da Laysa', mapa: 'riverwood', spawn: 'oeste', min: hora(9), dia: 3, nivel: 5, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e)], flags: (e) => C2(5, { ...FOGUEIRA_FEITA(e), c2dormiu: true }) },
      { id: 'c2_laysa', nome: 'A Laysa e as missões da vila', sub: 'O medalhão, as ervas da Nana e o Pipo', mapa: 'riverwood', spawn: 'oeste', min: hora(10), dia: 3, nivel: 5, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e)], flags: (e) => C2(6, { ...FOGUEIRA_FEITA(e), c2dormiu: true }) },
      { id: 'c2_toca', nome: 'A Toca do Alfa', sub: 'A caverna e a emboscada', mapa: 'toca', spawn: 'entrada', min: hora(14), dia: 3, nivel: 6, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo'], flags: (e) => C2(7, { ...FOGUEIRA_FEITA(e), c2dormiu: true, c2toca: true }) },
      { id: 'c2_alfa', nome: 'O chefe: Lobo-Alfa', sub: 'Direto para a luta na arena', mapa: 'toca', spawn: 'arena', min: hora(15), dia: 3, nivel: 6, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo'], flags: (e) => C2(7, { ...FOGUEIRA_FEITA(e), c2dormiu: true, c2toca: true, c2tocaIntro: true, c2emboscada: true }) },
      { id: 'c2_final', nome: 'O final do capítulo', sub: 'O rubi, a Laysa e o Encapuzado', mapa: 'riverwood', spawn: 'norte', min: hora(17), dia: 3, nivel: 6, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo', 'dama'], flags: (e) => C2(10, { ...FOGUEIRA_FEITA(e), c2dormiu: true, c2toca: true, c2tocaIntro: true, c2emboscada: true }) },
      { id: 'c2_depois', nome: 'Depois do Capítulo 2', sub: 'Explorar Riverwood à vontade', mapa: 'riverwood', spawn: 'oeste', min: hora(9), dia: 4, nivel: 6, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo', 'dama'], flags: (e) => C2(11, { ...FOGUEIRA_FEITA(e), c2dormiu: true, c2toca: true, c2tocaIntro: true, c2emboscada: true, cap2: true }) },
    ] },
  ];

  // volta o save para o ponto escolhido e recarrega a página já dentro do jogo.
  // Herói, nome, ouro e itens ficam; história, hora, PV e Diário voltam para aquele momento.
  T.irPara = function (id) {
    const p = T.PONTOS.flatMap((c) => c.itens).find((x) => x.id === id);
    if (!p) return;
    const est = VA.estado;
    const val = (v) => (typeof v === 'function' ? v(est) : v);
    est.flags = val(p.flags);
    est.lore = val(p.lore) || [];
    est.mapa = p.mapa;
    est.spawnPulo = val(p.spawn);
    est.x = 0; est.y = 0;
    est.min = p.min; est.dia = p.dia;
    est.nivel = p.nivel; est.xp = 0;
    est.pv = est.pvMax; est.estamina = 100;
    // o medalhão só existe depois da ponte
    VA.inv.garantir(est);
    const i = est.inv.findIndex((s) => s && s.id === 'medalhao');
    if (p.medalhao && i < 0) { const livre = est.inv.findIndex((s) => !s); if (livre >= 0) est.inv[livre] = { id: 'medalhao', q: 1 }; }
    if (!p.medalhao && i >= 0) est.inv[i] = null;
    VA.salvar = () => {}; // nada mais grava por cima até recarregar
    try { localStorage.setItem(VA.CHAVE_SAVE, JSON.stringify(est)); } catch (e) { /* sem save */ }
    sessionStorage.setItem('vanae_continuar', '1');
    location.reload();
  };

  // ---------- aba "História": progresso numa linha do tempo ----------
  // um ponto foi alcançado quando o save tem as flags NOVAS dele em relação ao ponto anterior
  // (números: pelo menos aquele valor). Conversas opcionais e detalhes do tutorial não contam.
  const OPCIONAL = /^(falou_|tutPasso$|tutAcertos$|memorias$|c2vigia$|c2historias$)/;
  function alcancou(p, est, anterior) {
    const f = est.flags || {};
    const val = (q) => (q ? (typeof q.flags === 'function' ? q.flags(est) : q.flags) : {});
    const precisa = val(p), antes = val(anterior);
    return Object.entries(precisa).filter(([k, v]) => !OPCIONAL.test(k) && antes[k] !== v).every(([k, v]) => {
      if (!v) return true;
      if (typeof v === 'number') return typeof f[k] === 'number' && f[k] >= v;
      return !!f[k];
    });
  }
  const abertos = new Set(); // capítulos que a pessoa abriu (começam todos recolhidos)
  T.renderHistoria = function () {
    const el = $('historia-lista');
    if (!el || !VA.estado) return;
    const est = VA.estado;
    // onde o herói está agora: o último ponto alcançado
    const todos = T.PONTOS.flatMap((c) => c.itens);
    let atual = -1;
    todos.forEach((p, i) => { if (alcancou(p, est, todos[i - 1])) atual = i; });
    const feitos = Math.max(0, atual + 1);
    // barra geral
    const pr = $('historia-progresso');
    if (pr) {
      const pct = Math.round((feitos / todos.length) * 100);
      const aqui = todos[atual];
      pr.innerHTML = `<div class="hp-topo"><b>Progresso da história</b><span>${pct}%</span></div>
        <div class="hp-trilho"><div style="width:${pct}%"></div></div>
        <small>${aqui ? 'Você está em: <b>' + aqui.nome + '</b>' : 'A história ainda vai começar.'}</small>`;
    }
    el.innerHTML = '';
    let base = 0;
    T.PONTOS.forEach((cap, ci) => {
      const ini = base;
      base += cap.itens.length;
      const feitosCap = cap.itens.filter((_, n) => ini + n <= atual).length;
      const completo = feitosCap === cap.itens.length;
      const [titulo, nome] = cap.cap.split(' · ');
      const bloco = document.createElement('section');
      bloco.className = 'cap' + (abertos.has(ci) ? ' aberto' : '') + (completo ? ' completo' : feitosCap ? ' andamento' : ' futuro');
      bloco.innerHTML = `<button class="cap-topo"><span class="cap-selo">${completo ? '✓' : ci + 1}</span>
        <span class="cap-nome"><small>${titulo}</small><b>${nome || ''}</b></span>
        <span class="cap-prog"><i style="width:${(feitosCap / cap.itens.length) * 100}%"></i></span>
        <em>${feitosCap}/${cap.itens.length}</em><span class="cap-seta">▾</span></button>
        <div class="linha-tempo"></div>`;
      bloco.querySelector('.cap-topo').onclick = () => {
        if (abertos.has(ci)) abertos.delete(ci); else abertos.add(ci);
        bloco.classList.toggle('aberto', abertos.has(ci));
      };
      const linha = bloco.querySelector('.linha-tempo');
      cap.itens.forEach((p, n) => {
        const i = ini + n;
        const estado = i < atual ? 'feito' : i === atual ? 'atual' : 'futuro';
        const b = document.createElement('button');
        b.className = 'ponto ' + estado;
        b.innerHTML = `<i></i><span><b>${p.nome}</b><small>${estado === 'atual' ? 'Você está aqui · ' : ''}${p.sub}</small></span>`;
        const sub = b.querySelector('small'), texto = sub.textContent;
        b.onclick = () => {
          const confirma = el.querySelector('.ponto.confirma');
          if (confirma && confirma !== b) confirma.classList.remove('confirma');
          if (!b.classList.contains('confirma')) { b.classList.add('confirma'); sub.textContent = 'Escolha de novo para jogar a partir daqui'; return; }
          T.irPara(p.id);
        };
        b.onmouseleave = () => { if (b.classList.contains('confirma')) { b.classList.remove('confirma'); sub.textContent = texto; } };
        linha.appendChild(b);
      });
      el.appendChild(bloco);
    });
  };

  // ---------- modo deus ----------
  const OPCOES = [
    ['deus', 'Invencível', 'Os inimigos não tiram PV.'],
    ['deusEstamina', 'Estamina infinita', 'Correr, pular e bater não cansam.'],
    ['deusGolpe', 'Golpe que mata', 'Todo ataque acerta e derruba o inimigo de uma vez.'],
    ['deusRapido', 'Andar rápido', 'O herói anda e corre bem mais depressa.'],
  ];
  T.ativo = (k) => !!(VA.opcoes && VA.opcoes[k]);
  T.algum = () => OPCOES.some(([k]) => T.ativo(k));
  T.selo = function () {
    let s = $('selo-deus');
    if (!s) { s = document.createElement('div'); s.id = 'selo-deus'; s.textContent = 'MODO DEUS'; document.body.appendChild(s); }
    s.classList.toggle('oculto', !T.algum() || !VA.jogo);
  };
  T.montarDeus = function () {
    const el = $('deus-lista');
    if (!el) return;
    el.innerHTML = '';
    OPCOES.forEach(([k, nome, dica]) => {
      const l = document.createElement('label');
      l.className = 'opcao';
      l.title = dica;
      l.innerHTML = `<span>${nome}<small>${dica}</small></span><input type="checkbox"><i></i>`;
      const cx = l.querySelector('input');
      cx.checked = T.ativo(k);
      cx.onchange = () => { VA.opcoes[k] = cx.checked; VA.salvarOpcoes(); T.selo(); };
      el.appendChild(l);
    });
  };

  window.addEventListener('DOMContentLoaded', () => { T.montarDeus(); T.renderHistoria(); });
})();
