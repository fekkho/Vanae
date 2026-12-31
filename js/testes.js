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
  // Capítulos 3 e 4
  const FIM2 = { c2toca: true, c2tocaIntro: true, c2emboscada: true, cap2: true };
  const C3 = (e, c3, extra) => C2(11, { ...FOGUEIRA_FEITA(e), ...FIM2, capitulo3: true, c3, ...extra });
  const SELOS = { c3chegou: true, c3viu: true, c3luz: true, c3agua: true };
  const C4 = (e, c4, extra) => C3(e, 9, { ...SELOS, c3coroVisto: true, c3arena: true, isadora: true, rubiRoubado: true, cap3: true, capitulo4: true, c4, ...extra });
  const PISTAS = { c4chegou: true, rep: 4, pistas: 3 }, CAIS = { ...PISTAS, c4carrasco: true, c4cais: true, farois: [0, 1, 2] };
  const LORE_C2 = (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo', 'dama'], LORE_C3 = (e) => [...LORE_C2(e), 'cantiga', 'murais', 'espelho', 'guardiao', 'nothingland'];
  const A1 = (e, a1, extra) => C4(e, 10, { ...CAIS, c4enc: true, paiRevelado: true, cap4: true, prologo: true, guildaVista: true, a1, ...extra }), PEDIDOS_A1 = { a1rato: true, a1ing: [0, 1, 2], a1janta: true, a1carroca: true };
  const LORE_P = (e) => [...LORE_C3(e), 'pacto', 'carrasco', 'pai', 'olho', 'speratum', 'destinos', 'volta', 'cronologia'];
  const A2 = (e, a2, extra) => A1(e, 9, { ...PEDIDOS_A1, a1pipas: true, a1sala: 2, a1rei: true, a1fim: true, a2, ...extra }), LORE_A2 = (e) => { const p = e.flags.a2 || 0; return [...LORE_P(e), 'a1_sono', 'a1_rei', 'a1_carta', ...(p >= 4 ? ['a2_vila'] : []), ...(p >= 8 ? ['a2_grao'] : []), ...(p >= 14 ? ['a2_oco', 'a2_relogio'] : [])]; };
  // Capítulo 3: cada ponto já traz o que foi feito antes dele
  const A3 = (e, a3, extra) => A2(e, 16, { a2bebeu: true, a2fim: true, a3, ...(a3 >= 2 ? { a3cheg: true, a3falou: ['firmina', 'teodoro', 'zeca'] } : {}), ...(a3 >= 4 ? { a3viu1: true, a3troca: true, a3ouviu: true, a3bicho: true, a3luta: [1, 2] } : {}), ...(a3 >= 5 ? { a3vaso: 2, a3agua: true, a3eng: 2, a3peca: true, a3grade: true, a3luta: [1, 2, 3, 4] } : {}), ...(a3 >= 7 ? { a3viu: true } : {}), ...(a3 >= 9 ? { a3manha: true } : {}), ...(a3 >= 10 ? { a3cheg2: true, a3raiz: [] } : {}), ...(a3 >= 11 ? { a3raiz: [0, 1] } : {}), ...(a3 >= 12 ? { a3visto: true } : {}), ...(a3 >= 14 ? { a3navio: 'Quarta Nota', a3batizou: true } : {}), ...extra });
  const LORE_A3 = (e) => { const p = e.flags.a3 || 0; return [...LORE_P(e), 'a1_sono', 'a1_rei', 'a1_carta', 'a2_vila', 'a2_grao', 'a2_oco', 'a2_relogio', ...(p >= 2 ? ['a3_chronos'] : []), ...(p >= 7 ? ['a3_quirino'] : []), ...(p >= 8 ? ['a3_minuto'] : []), ...(p >= 10 ? ['a3_yorland'] : []), ...(p >= 12 ? ['a3_ancia'] : []), ...(p >= 15 ? ['a3_mapa'] : [])]; };
  // Ato II, Capítulo 4
  const A4 = (e, a4, extra) => A3(e, 15, { a3fim: true, a4, ...(a4 >= 1 ? { a4zarpou: true } : {}), ...(a4 >= 2 ? { a4sopa: true } : {}), ...(a4 >= 3 ? { a4merc: true, a4troca: 0 } : {}), ...(a4 >= 4 ? { a4troca: 4 } : {}), ...(a4 >= 6 ? { a4mare: 0, a4mani: [], a4corr: [], a4luta: [] } : {}), ...(a4 >= 7 ? { a4cem: true, a4mani: [0, 1], a4corr: [0, 1, 2], a4luta: [1, 2, 3], a4noite: true, a4diario: true } : {}), ...(a4 >= 8 ? { a4visto: true } : {}), ...extra });
  const LORE_A4 = (e) => { const p = e.flags.a4 || 0; return [...LORE_A3(e), ...(p >= 3 ? ['a4_mercado'] : []), ...(p >= 5 ? ['a4_trovoa'] : []), ...(p >= 6 ? ['a4_segundos', 'a4_ilha'] : []), ...(p >= 7 ? ['a4_cemiterio', 'a4_bartolomeu'] : []), ...(p >= 8 ? ['a4_mao'] : []), ...(p >= 9 ? ['a4_praia'] : [])]; };
  // Ato II, Capítulo 5
  const A5 = (e, a5, extra) => A4(e, 9, { a4fim: true, a5, ...(a5 >= 2 ? { a5luta: [1], a5nj: true, a5carro: true, a5sinal: true } : {}), ...(a5 >= 3 ? { a5cheg: true, a5viu: true } : {}), ...(a5 >= 5 ? { a5pose: true, a5q: [], a5ab: [] } : {}), ...(a5 >= 6 ? { a5q: [0, 1, 2], a5ab: [0, 1, 2] } : {}), ...(a5 >= 8 ? { a5vila: 1 } : {}), ...(a5 >= 9 ? { rubina: 1, a5mesa: true } : {}), ...extra });
  const LORE_A5 = (e) => { const p = e.flags.a5 || 0; return [...LORE_A4(e), ...(p >= 3 ? ['a5_abadir'] : []), ...(p >= 5 ? ['a5_estudio'] : []), ...(p >= 7 ? ['a5_zared', 'a5_broche'] : []), ...(p >= 9 ? ['a5_rubina'] : [])]; };
  const A6 = (e, a6, extra) => A5(e, 9, { a5fim: true, a6, ...(a6 >= 2 ? { a6placa: true } : {}), ...(a6 >= 3 ? { a6cheg: true, a6obj: [] } : {}), ...(a6 >= 4 ? { a6obj: [0, 1, 2, 3, 4, 5], a6pad0: true, a6pad: true } : {}), ...(a6 >= 5 ? { a6bon: true, a6casa: true } : {}), ...extra });
  const LORE_A6 = (e) => { const p = e.flags.a6 || 0; return [...LORE_A5(e), ...(p >= 3 ? ['a6_vila'] : []), ...(p >= 5 ? ['a6_boneca'] : []), ...(p >= 8 ? ['a6_ficaram'] : []), ...(p >= 9 ? ['a6_pedra'] : [])]; };
  const p6 = (id, nome, sub, mapa, spawn, h, dia, nivel, a6, extra) => ({ id: 'a6_' + id, nome, sub, mapa, spawn, min: hora(h), dia, nivel, medalhao: true, lore: LORE_A6, flags: (e) => A6(e, a6, extra) });
  const p5 = (id, nome, sub, mapa, spawn, h, dia, nivel, a5, extra) => ({ id: 'a5_' + id, nome, sub, mapa, spawn, min: hora(h), dia, nivel, medalhao: true, lore: LORE_A5, flags: (e) => A5(e, a5, typeof extra === 'function' ? extra(e) : extra) });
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
      { id: 'c2_noite', nome: 'A noite dos lobos', sub: 'Dormir na sua barraca e defender o acampamento', mapa: 'estrada', spawn: 'acampamento', min: hora(22), dia: 2, nivel: 4, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e)], flags: (e) => C2(4, FOGUEIRA_FEITA(e)) },
      { id: 'c2_chegada', nome: 'A chegada em Riverwood', sub: 'A vila e a torre da Laysa', mapa: 'riverwood', spawn: 'oeste', min: hora(9), dia: 3, nivel: 5, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e)], flags: (e) => C2(5, { ...FOGUEIRA_FEITA(e), c2dormiu: true }) },
      { id: 'c2_laysa', nome: 'A Laysa e as missões da vila', sub: 'O medalhão, as ervas da Nana e o Pipo', mapa: 'riverwood', spawn: 'oeste', min: hora(10), dia: 3, nivel: 5, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e)], flags: (e) => C2(6, { ...FOGUEIRA_FEITA(e), c2dormiu: true }) },
      { id: 'c2_toca', nome: 'A Toca do Alfa', sub: 'A caverna e a emboscada', mapa: 'toca', spawn: 'entrada', min: hora(14), dia: 3, nivel: 6, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo'], flags: (e) => C2(7, { ...FOGUEIRA_FEITA(e), c2dormiu: true, c2toca: true }) },
      { id: 'c2_alfa', nome: 'O chefe: Lobo-Alfa', sub: 'Direto para a luta na arena', mapa: 'toca', spawn: 'arena', min: hora(15), dia: 3, nivel: 6, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo'], flags: (e) => C2(7, { ...FOGUEIRA_FEITA(e), c2dormiu: true, c2toca: true, c2tocaIntro: true, c2emboscada: true }) },
      { id: 'c2_final', nome: 'O final do capítulo', sub: 'O rubi, a Laysa e o Encapuzado', mapa: 'riverwood', spawn: 'norte', min: hora(17), dia: 3, nivel: 6, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo', 'dama'], flags: (e) => C2(10, { ...FOGUEIRA_FEITA(e), c2dormiu: true, c2toca: true, c2tocaIntro: true, c2emboscada: true }) },
      { id: 'c2_depois', nome: 'Depois do Capítulo 2', sub: 'Explorar Riverwood à vontade', mapa: 'riverwood', spawn: 'oeste', min: hora(9), dia: 4, nivel: 6, medalhao: true, lore: (e) => [...LORE_ABERTURA, 'lobos', ...LORE_FOGUEIRA(e), 'medalhao', 'laysa', 'templo', 'dama'], flags: (e) => C2(11, { ...FOGUEIRA_FEITA(e), c2dormiu: true, c2toca: true, c2tocaIntro: true, c2emboscada: true, cap2: true }) },
    ] },
    { cap: 'Prólogo: Capítulo 3 · O Templo Afundado', itens: [
      { id: 'c3_laysa', nome: 'O convite da Laysa', sub: 'Fale com ela em Riverwood para ir ao Lago Espelho', mapa: 'riverwood', spawn: 'norte', min: hora(9), dia: 4, nivel: 6, medalhao: true, lore: LORE_C2, flags: (e) => C2(11, { ...FOGUEIRA_FEITA(e), ...FIM2 }) },
      { id: 'c3_lago', nome: 'O Lago Espelho', sub: 'O Bento, a cantiga e as pedras-sino', mapa: 'lago', spawn: 'sul', min: hora(10), dia: 4, nivel: 6, medalhao: true, lore: LORE_C2, flags: (e) => C3(e, 1) },
      { id: 'c3_agua', nome: 'A água baixa', sub: 'O caminho até o templo', mapa: 'lago', spawn: 'sul', min: hora(12), dia: 4, nivel: 7, medalhao: true, lore: LORE_C2, flags: (e) => C3(e, 3, { c3chegou: true }) },
      { id: 'c3_templo', nome: 'Os dois selos', sub: 'Os espelhos e as comportas', mapa: 'templo', spawn: 'entrada', min: hora(13), dia: 4, nivel: 7, medalhao: true, lore: LORE_C2, flags: (e) => C3(e, 4, { c3chegou: true, c3viu: true }) },
      { id: 'c3_coro', nome: 'O coro dos sinos', sub: 'A galeria, a melodia e os Vigias', mapa: 'templo', spawn: 'galeria', min: hora(15), dia: 4, nivel: 8, medalhao: true, lore: LORE_C2, flags: (e) => C3(e, 5, SELOS) },
      { id: 'c3_guardiao', nome: 'O chefe: Guardião de Pedra', sub: 'Direto para a luta no salão', mapa: 'templo', spawn: 'arena', min: hora(16), dia: 4, nivel: 8, medalhao: true, lore: LORE_C2, flags: (e) => C3(e, 6, { ...SELOS, c3coroVisto: true }) },
      { id: 'c3_isadora', nome: 'A mulher no espelho', sub: 'Isadora e o Encapuzado', mapa: 'templo', spawn: 'arena', min: hora(17), dia: 4, nivel: 8, medalhao: true, lore: LORE_C2, flags: (e) => C3(e, 7, { ...SELOS, c3coroVisto: true, c3arena: true }) },
    ] },
    { cap: 'Prólogo: Capítulo 4 · O Coração do Mar', itens: [
      { id: 'c4_portao', nome: 'O portão de Porto Cinza', sub: 'Os três avisos e as perguntas da Capitã Vera', mapa: 'nothing', spawn: 'portao', min: hora(10), dia: 6, nivel: 9, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 1) },
      { id: 'c4_faro', nome: 'O faro do Troy', sub: 'Três pistas pela cidade', mapa: 'nothing', spawn: 'portao', min: hora(11), dia: 6, nivel: 9, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 2, { c4chegou: true, rep: 3 }) },
      { id: 'c4_ceu', nome: 'O observatório', sub: 'O Elói e as constelações', mapa: 'nothing', spawn: 'observatorio', min: hora(17), dia: 6, nivel: 10, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 3, PISTAS) },
      { id: 'c4_carrasco', nome: 'O chefe: Carrasco', sub: 'A luta na praça', mapa: 'nothing', spawn: 'praca', min: hora(18), dia: 6, nivel: 10, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 4, PISTAS) },
      { id: 'c4_navio', nome: 'A travessia', sub: 'Embarcar no píer norte', mapa: 'nothing', spawn: 'porto', min: hora(20), dia: 6, nivel: 11, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 5, { ...PISTAS, c4carrasco: true }) },
      { id: 'c4_cais', nome: 'O Cais Velho', sub: 'Os três faróis na névoa', mapa: 'cais', spawn: 'navio', min: hora(22), dia: 6, nivel: 11, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 6, { ...PISTAS, c4carrasco: true }) },
      { id: 'c4_encapuzado', nome: 'O chefe: o Encapuzado', sub: 'A luta final do prólogo', mapa: 'cais', spawn: 'arena', min: hora(22), dia: 6, nivel: 12, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 7, CAIS) },
      { id: 'c4_olho', nome: 'O olho e a canção', sub: 'Fazer Vanae dormir', mapa: 'cais', spawn: 'arena', min: hora(23), dia: 6, nivel: 12, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 8, { ...CAIS, c4enc: true, paiRevelado: true }) },
      { id: 'c4_epilogo', nome: 'O epílogo', sub: 'A Guilda Speratum e o fim do prólogo', mapa: 'guilda', spawn: 'porta', min: hora(19, 30), dia: 13, nivel: 12, medalhao: true, lore: LORE_C3, flags: (e) => C4(e, 9, { ...CAIS, c4enc: true, paiRevelado: true }) },
      { id: 'c4_depois', nome: 'Depois do prólogo', sub: 'Explorar tudo à vontade', mapa: 'guilda', spawn: 'inicio', min: hora(9), dia: 14, nivel: 12, medalhao: true, lore: (e) => [...LORE_C3(e), 'pacto', 'carrasco', 'pai', 'olho', 'speratum', 'destinos', 'volta', 'cronologia'], flags: (e) => C4(e, 10, { ...CAIS, c4enc: true, paiRevelado: true, cap4: true, prologo: true }) },
    ] },
    { cap: 'Ato I: Capítulo 1 · O quadro de avisos', itens: [
      { id: 'a1_pedidos', nome: 'Os três pedidos', sub: 'Ratos, jantar e carroça, em qualquer ordem', mapa: 'guilda', spawn: 'inicio', min: hora(9), dia: 15, nivel: 12, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 1) },
      { id: 'a1_porao', nome: 'Os ratos do porão', sub: 'Primeira luta contra os Ratos da Névoa', mapa: 'adega', spawn: 'entrada', min: hora(10), dia: 15, nivel: 12, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 1) },
      { id: 'a1_jantar', nome: 'O jantar para cinquenta', sub: 'Cozinhar com o Bastião', mapa: 'guilda', spawn: 'inicio', min: hora(17), dia: 15, nivel: 12, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 1, { a1rato: true, a1ing: [0, 1, 2] }) },
      { id: 'a1_carroca', nome: 'A carroça que sumiu', sub: 'Depois do riacho, na Estrada da Floresta', mapa: 'estrada', spawn: 'acampamento', min: hora(10), dia: 16, nivel: 12, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 1, { a1rato: true, a1ing: [0, 1, 2], a1janta: true }) },
      { id: 'a1_dormem', nome: 'Os três que dormem', sub: 'Contar tudo para a Dalila', mapa: 'guilda', spawn: 'inicio', min: hora(15), dia: 16, nivel: 13, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 2, PEDIDOS_A1) },
      { id: 'a1_laysa', nome: 'A Laysa e a canção', sub: 'Em Riverwood', mapa: 'riverwood', spawn: 'oeste', min: hora(10), dia: 17, nivel: 13, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 3, PEDIDOS_A1) },
      { id: 'a1_bento', nome: 'A nota que falta', sub: 'O Bento, no Lago Espelho', mapa: 'lago', spawn: 'sul', min: hora(14), dia: 17, nivel: 13, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 4, PEDIDOS_A1) },
      { id: 'a1_adega', nome: 'A Adega Funda', sub: 'O túnel atrás do porão', mapa: 'adega', spawn: 'entrada', min: hora(18), dia: 18, nivel: 13, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 7, PEDIDOS_A1) },
      { id: 'a1_chefe', nome: 'O chefe: Rei dos Ratos', sub: 'Direto para a luta', mapa: 'adega', spawn: 'ninho', min: hora(19), dia: 18, nivel: 14, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 7, { ...PEDIDOS_A1, a1pipas: true, a1sala: 2 }) },
      { id: 'a1_carta', nome: 'A carta do Elói', sub: 'O fim do Capítulo 1', mapa: 'guilda', spawn: 'alcapao', min: hora(20), dia: 18, nivel: 14, medalhao: true, lore: LORE_P, flags: (e) => A1(e, 8, { ...PEDIDOS_A1, a1pipas: true, a1sala: 2, a1rei: true }) },
      { id: 'a1_depois', nome: 'Depois do Capítulo 1', sub: 'Explorar à vontade', mapa: 'guilda', spawn: 'inicio', min: hora(9), dia: 19, nivel: 15, medalhao: true, lore: (e) => [...LORE_P(e), 'a1_sono', 'a1_rei', 'a1_carta'], flags: (e) => A1(e, 9, { ...PEDIDOS_A1, a1pipas: true, a1sala: 2, a1rei: true, a1fim: true }) },
    ] },
    { cap: 'Ato I: Capítulo 2 · Os campos que não acordam', itens: [
      { id: 'a2_comeco', nome: 'A resposta de Serpiah', sub: 'Falar com a Dalila', mapa: 'guilda', spawn: 'inicio', min: hora(8), dia: 20, nivel: 15, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 0) },
      { id: 'a2_serpiah', nome: 'A vila que dorme em pé', sub: 'Chegada em Serpiah', mapa: 'serpiah', spawn: 'oeste', min: hora(9), dia: 21, nivel: 15, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 1) },
      { id: 'a2_colheita', nome: 'A colheita', sub: 'Cortar o trigo no ritmo', mapa: 'serpiah', spawn: 'praca', min: hora(13), dia: 21, nivel: 15, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 2, { a2olhou: [0, 1, 2] }) },
      { id: 'a2_espantalho', nome: 'O chefe: O Espantalho', sub: 'Direto para a luta', mapa: 'serpiah', spawn: 'campo', min: hora(16), dia: 21, nivel: 15, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 3, { a2olhou: [0, 1, 2] }) },
      { id: 'a2_moinho', nome: 'O Moinho Velho', sub: 'As engrenagens', mapa: 'moinho', spawn: 'porta', min: hora(19), dia: 21, nivel: 16, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 5, { a2olhou: [0, 1, 2] }) },
      { id: 'a2_cima', nome: 'As pontes que giram', sub: 'O andar de cima do moinho', mapa: 'moinho2', spawn: 'escada', min: hora(20), dia: 21, nivel: 16, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 6, { a2olhou: [0, 1, 2] }) },
      { id: 'a2_silo', nome: 'O grão com névoa', sub: 'O que tem no silo', mapa: 'moinho2', spawn: 'silo', min: hora(21), dia: 21, nivel: 16, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 7, { a2olhou: [0, 1, 2], a2giros: [1, 1, 1], a2luta: [1, 2, 3] }) },
      { id: 'a2_rastro', nome: 'O rastro até Evergard', sub: 'Contar tudo em Serpiah', mapa: 'serpiah', spawn: 'moinho', min: hora(22), dia: 21, nivel: 16, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 8, { a2olhou: [0, 1, 2] }) },
      { id: 'a2_evergard', nome: 'O torneio do rei', sub: 'Chegada em Evergard', mapa: 'evergard', spawn: 'oeste', min: hora(9), dia: 23, nivel: 16, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 9) },
      { id: 'a2_alvo', nome: 'Tiro ao alvo', sub: 'A primeira prova', mapa: 'evergard', spawn: 'arena', min: hora(10), dia: 23, nivel: 16, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 10) },
      { id: 'a2_justa', nome: 'A justa', sub: 'A segunda prova, a cavalo', mapa: 'evergard', spawn: 'arena', min: hora(14), dia: 23, nivel: 16, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 11) },
      { id: 'a2_taca', nome: 'A taça do vencedor', sub: 'Beber ou derrubar', mapa: 'evergard', spawn: 'campo', min: hora(17), dia: 23, nivel: 16, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 12) },
      { id: 'a2_oco', nome: 'O chefe: Cavaleiro Oco', sub: 'Direto para a luta', mapa: 'evergard', spawn: 'campo', min: hora(18), dia: 23, nivel: 17, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 13, { a2bebeu: true }) },
      { id: 'a2_fim', nome: 'O relógio parado', sub: 'Contar tudo para a Dalila', mapa: 'guilda', spawn: 'inicio', min: hora(15), dia: 25, nivel: 17, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 15, { a2bebeu: true }) },
      { id: 'a2_depois', nome: 'Depois do Capítulo 2', sub: 'Explorar à vontade', mapa: 'guilda', spawn: 'inicio', min: hora(9), dia: 26, nivel: 18, medalhao: true, lore: LORE_A2, flags: (e) => A2(e, 16, { a2bebeu: true, a2fim: true }) },
    ] },
    { cap: 'Ato I: Capítulo 3 · A cidade da hora parada', itens: [
      { id: 'a3_comeco', nome: 'O carteiro', sub: 'Falar com a Dalila', mapa: 'guilda', spawn: 'inicio', min: hora(8), dia: 26, nivel: 18, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 0) },
      { id: 'a3_chronos', nome: 'Três horas da madrugada', sub: 'Chegada em Chronos', mapa: 'chronos', spawn: 'oeste', min: hora(3), dia: 28, nivel: 18, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 1) },
      { id: 'a3_porta', nome: 'A porta sem fechadura', sub: 'Usar o relógio na torre', mapa: 'chronos', spawn: 'praca', min: hora(3), dia: 28, nivel: 18, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 2) },
      { id: 'a3_torre1', nome: 'Os dois tempos', sub: 'Torre do Relógio, embaixo', mapa: 'torre1', spawn: 'porta', min: hora(3), dia: 28, nivel: 18, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 3) },
      { id: 'a3_torre2', nome: 'A muda e a engrenagem', sub: 'Torre do Relógio, no meio', mapa: 'torre2', spawn: 'baixo', min: hora(3), dia: 28, nivel: 18, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 4) },
      { id: 'a3_maquina', nome: 'Os dois ponteiros', sub: 'A máquina do relógio', mapa: 'topo', spawn: 'baixo', min: hora(3), dia: 28, nivel: 19, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 5) },
      { id: 'a3_relojoeiro', nome: 'O chefe: O Relojoeiro', sub: 'Direto para a luta', mapa: 'topo', spawn: 'salao', min: hora(3), dia: 28, nivel: 19, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 6) },
      { id: 'a3_minuto', nome: 'O minuto que ninguém viu', sub: 'Há trinta anos, na beira do rio', mapa: 'rio3', spawn: 'margem', min: hora(3), dia: 28, nivel: 19, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 7) },
      { id: 'a3_manha', nome: 'Três horas e um minuto', sub: 'Chronos de manhã', mapa: 'chronos', spawn: 'praca', min: hora(6), dia: 29, nivel: 19, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 8) },
      { id: 'a3_yorland', nome: 'A floresta dos navios', sub: 'Chegada em Yorland', mapa: 'yorland', spawn: 'oeste', min: hora(10), dia: 30, nivel: 20, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 9) },
      { id: 'a3_raizes', nome: 'As raízes roxas', sub: 'Abrir a trilha do norte', mapa: 'yorland', spawn: 'estaleiro', min: hora(12), dia: 30, nivel: 20, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 10) },
      { id: 'a3_dama', nome: 'O chefe: A Dama na Árvore', sub: 'Direto para a luta', mapa: 'ancia', spawn: 'sul', min: hora(14), dia: 30, nivel: 20, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 11) },
      { id: 'a3_navio', nome: 'Montar o navio', sub: 'Com a Dagmar, no estaleiro', mapa: 'yorland', spawn: 'estaleiro', min: hora(16), dia: 30, nivel: 20, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 12) },
      { id: 'a3_fim', nome: 'O recado', sub: 'Contar tudo na guilda', mapa: 'guilda', spawn: 'inicio', min: hora(18), dia: 32, nivel: 21, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 14) },
      { id: 'a3_depois', nome: 'Depois do Capítulo 3', sub: 'Explorar à vontade', mapa: 'guilda', spawn: 'inicio', min: hora(8), dia: 33, nivel: 21, medalhao: true, lore: LORE_A3, flags: (e) => A3(e, 15, { a3fim: true }) },
    ] },
    { cap: 'Ato II: Capítulo 4 · Mar aberto', itens: [
      { id: 'a4_comeco', nome: 'O vento virou', sub: 'Falar com a Dalila', mapa: 'guilda', spawn: 'inicio', min: hora(9), dia: 34, nivel: 21, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 0) },
      { id: 'a4_porto', nome: 'O navio no Cais Velho', sub: 'Embarcar com o grupo', mapa: 'cais', spawn: 'leste', min: hora(9), dia: 34, nivel: 21, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 0, { a4porto: true }) },
    { id: 'a4_conves', nome: 'Fome no mar', sub: 'O convés e a sopa', mapa: 'conves', spawn: 'meio', min: hora(10), dia: 36, nivel: 21, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 1) },
      { id: 'a4_cozinha', nome: 'A cozinha do navio', sub: 'Embaixo do convés', mapa: 'porao4', spawn: 'escada', min: hora(10), dia: 36, nivel: 21, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 1) },
      { id: 'a4_leme', nome: 'Mar aberto', sub: 'Navegar até o mercado', mapa: 'conves', spawn: 'leme', min: hora(12), dia: 36, nivel: 21, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 2) },
      { id: 'a4_mercado', nome: 'A Ilha do Mercado', sub: 'Chegada, com as trocas', mapa: 'mercado4', spawn: 'cais', min: hora(17), dia: 36, nivel: 21, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 3, { a4merc: false }) },
      { id: 'a4_oeste', nome: 'A marca do mapa', sub: 'Navegar para o oeste', mapa: 'mercado4', spawn: 'cais', min: hora(9), dia: 37, nivel: 22, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 4) },
      { id: 'a4_para', nome: 'Três segundos', sub: 'O mar para', mapa: 'conves', spawn: 'meio', min: hora(15), dia: 37, nivel: 22, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 5) },
      { id: 'a4_cemiterio', nome: 'O Cemitério de Navios', sub: 'Os sinos e a maré', mapa: 'cemiterio1', spawn: 'sul', min: hora(17), dia: 37, nivel: 22, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 6, { a4cem: true }) },
      { id: 'a4_nau', nome: 'Dentro do grande navio', sub: 'As três correntes', mapa: 'cemiterio2', spawn: 'porta', min: hora(18), dia: 37, nivel: 22, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 6, { a4cem: true, a4mani: [0, 1], a4luta: [1, 2, 3] }) },
      { id: 'a4_mao', nome: 'O chefe: A Mão do Mar', sub: 'De noite, no convés', mapa: 'conves', spawn: 'meio', min: hora(22), dia: 37, nivel: 23, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 7) },
      { id: 'a4_praia', nome: 'Terra firme', sub: 'Acordar na praia', mapa: 'praia4', spawn: 'areia', min: hora(6), dia: 38, nivel: 23, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 8) },
      { id: 'a4_depois', nome: 'Depois do Capítulo 4', sub: 'Explorar à vontade', mapa: 'praia4', spawn: 'areia', min: hora(9), dia: 39, nivel: 24, medalhao: true, lore: LORE_A4, flags: (e) => A4(e, 9, { a4fim: true }) },
    ] },
    { cap: 'Ato II: Capítulo 5 · O pintor de Abadir', itens: [
      p5('comeco', 'O acampamento na praia', 'O corvo, a barraca e a pesca', 'praia4', 'areia', 9, 40, 24, 0, { a4semb: true }),
      p5('corvo', 'O cartão pintado', 'O corvo volta com a resposta', 'praia4', 'areia', 7, 41, 24, 0, { a5c: 4 }),
      p5('praia', 'A estrada da praia', 'Seguir para Njark', 'praia4', 'areia', 15, 41, 24, 1),
      p5('estrada', 'O Litoral de Njark', 'As placas pintadas', 'njark5', 'oeste', 16, 41, 24, 1, { a5nj: true }),
      p5('vila', 'Abadir', 'A chegada na vila', 'abadir5', 'sul', 9, 42, 24, 2),
      p5('mural', 'O mural da praça', 'Achar as diferenças', 'abadir5', 'praca', 10, 42, 24, 2, { a5cheg: true, a5viu: true }),
      p5('estudio', 'O Estúdio', 'A pose', 'galeria5', 'porta', 11, 42, 24, 4),
      p5('quadros', 'Os três quadros', 'Misturar as cores', 'galeria5', 'telona', 12, 42, 24, 5),
      p5('campo', 'Quadro: O Campo sem Cor', 'Pintar as pontes', 'quadro5a', 'inicio', 12, 42, 24, 5, { a5ab: [0] }),
      p5('retratos', 'Quadro: A Sala dos Retratos', 'Eles andam quando você não olha', 'quadro5b', 'inicio', 13, 42, 24, 5, { a5ab: [0, 1], a5q: [0] }),
      p5('noite', 'Quadro: A Noite que Pinga', 'O caminho que some', 'quadro5c', 'inicio', 14, 42, 25, 5, { a5ab: [0, 1, 2], a5q: [0, 1] }),
      p5('zared', 'O chefe: Zared', 'O Retrato Final', 'galeria5', 'telona', 15, 42, 25, 6),
      p5('escolha', 'O broche', 'A escolha', 'galeria5', 'telona', 16, 42, 26, 7),
      p5('bosque', 'O capuz', 'O acampamento', 'bosque5', 'oeste', 20, 42, 26, 8),
      p5('depois', 'Depois do Capítulo 5', 'Explorar à vontade', 'bosque5', 'fogo', 9, 43, 26, 9, { a5fim: true }),
    ] },
    { cap: 'Ato II: Capítulo 6 · A terra sem nome', itens: [
      p6('comeco', 'A névoa abre', 'O corvo e a estrada', 'bosque5', 'fogo', 8, 44, 26, 0),
      p6('estrada', 'A Estrada Velha', 'A placa raspada', 'mata6', 'leste', 10, 44, 26, 1),
      p6('acampamento', 'O acampamento', 'Do lado de fora da vila', 'mata6', 'fogo', 13, 44, 26, 2),
      p6('vila', 'A terra sem nome', 'Achar as seis coisas e as pistas', 'vila6', 'sul', 15, 44, 27, 3),
      p6('casa', 'A casa pequena', 'A boneca', 'vila6', 'casinha', 16, 44, 27, 4),
      p6('piada', 'A piada na hora errada', 'Com a boneca na bolsa', 'casinha6', 'porta', 16, 44, 27, 4, { a6bon: true }),
      p6('rastro', 'O rastro da Rubina', 'Seguir o Troy pela trilha', 'clareira6', 'sul', 18, 44, 27, 5),
      p6('clareira', 'A clareira', 'O pedido de desculpa', 'clareira6', 'meio', 19, 44, 28, 6),
      p6('chefe', 'O chefe: Os Que Ficaram', 'O sino da praça', 'vila6', 'praca', 22, 44, 28, 7),
      p6('pedra', 'A pedra na praça', 'De manhã', 'vila6', 'praca', 9, 45, 29, 8),
      p6('depois', 'Depois do Capítulo 6', 'Explorar à vontade', 'mata6', 'fogo', 9, 46, 29, 9, { a6fim: true, a6ped: true }),
    ] },
  ];

  // volta o save para o ponto escolhido e recarrega a página já dentro do jogo.
  // Herói, nome, ouro e itens ficam; história, hora, PV e Diário voltam para aquele momento.
  T.irPara = function (id) {
    if (!T.dono()) return; // só para testar: os jogadores não voltam no tempo na história principal
    const p = T.PONTOS.flatMap((c) => c.itens).find((x) => x.id === id);
    if (!p) return;
    const est = (VA.cenarioTeste.ativo && VA.carregar()) || VA.estado; // no cenário de teste, parte do save de verdade
    const val = (v) => (typeof v === 'function' ? v(est) : v);
    est.flags = val(p.flags);
    est.lore = val(p.lore) || [];
    est.mapa = p.mapa;
    est.spawnPulo = val(p.spawn);
    est.x = 0; est.y = 0;
    est.min = p.min; est.dia = p.dia;
    est.nivel = p.nivel; est.xp = 0;
    // do Ato I em diante o teste já vem com as habilidades aprendidas (para testar a Selka, use "Depois do Prólogo")
    est.pontos = {}; if (est.flags.a1) { est.flags.hab = true; VA.hab.sugerir(est); }
    est.pv = est.pvMax = VA.hab.vidaMax(est); est.estamina = 100;
    // o medalhão só existe depois da ponte
    VA.inv.garantir(est);
    const i = est.inv.findIndex((s) => s && s.id === 'medalhao');
    if (p.medalhao && i < 0) { const livre = est.inv.findIndex((s) => !s); if (livre >= 0) est.inv[livre] = { id: 'medalhao', q: 1 }; }
    if (!p.medalhao && i >= 0) est.inv[i] = null;
    gravarEAbrir(est);
  };

  // Dev: dá por terminada toda a história que já existe: a principal (até o último ponto de T.PONTOS) e a de cada herói.
  // Capítulo ou história que entrar depois disto continua por fazer. Não mexe no nível para baixo, no ouro, nos itens nem nas missões secundárias.
  T.completar = function () {
    if (!T.dono()) return;
    const est = (VA.cenarioTeste.ativo && VA.carregar()) || VA.estado, p = T.PONTOS.flatMap((c) => c.itens).pop(), val = (v) => (typeof v === 'function' ? v(est) : v);
    const f = est.flags = est.flags || {}, novas = val(p.flags);
    for (const k in novas) { // fica sempre com o que estiver mais adiantado
      const n = novas[k], a = f[k];
      if (typeof n === 'number') f[k] = typeof a === 'number' ? Math.max(a, n) : n;
      else if (Array.isArray(n)) f[k] = Array.isArray(a) && a.length > n.length ? a : n;
      else f[k] = a || n;
    }
    f.rubiRoubado = false; delete est.hp;
    VA.historias.ORDEM.forEach((id) => { if (!f['hp_' + id]) { f['hp_' + id] = true; f['hp_deve_' + id] = true; } }); // a lembrança chega ao entrar no mapa
    est.lore = [...new Set([...(est.lore || []), ...(val(p.lore) || [])])];
    VA.inv.garantir(est);
    ['medalhao', 'c2_fita', 'c2_relogio', ...(est.classe === 'templario' ? ['joia_rubi'] : [])].forEach((id) => {
      const tem = [...est.inv, ...((est.baus || {})[est.classe] || [])].some((s) => s && s.id === id), livre = est.inv.findIndex((s) => !s);
      if (!tem && livre >= 0) est.inv[livre] = { id, q: 1 };
    });
    if ((est.nivel || 1) < p.nivel) { est.nivel = p.nivel; est.xp = 0; }
    Object.assign(est, { mapa: p.mapa, spawnPulo: val(p.spawn), x: 0, y: 0, min: p.min, dia: Math.max(est.dia || 1, p.dia) });
    est.pv = est.pvMax = VA.hab.vidaMax(est); est.estamina = 100;
    gravarEAbrir(est);
  };
  // grava o save e recarrega a página já dentro do jogo
  function gravarEAbrir(est) {
    VA.salvar = () => {}; // nada mais grava por cima até recarregar
    try { localStorage.setItem(VA.CHAVE_SAVE, JSON.stringify(est)); } catch (e) { /* sem save */ }
    sessionStorage.setItem('vanae_continuar', '1');
    location.reload();
  }

  // ---------- aba "História": progresso numa linha do tempo ----------
  // um ponto foi alcançado quando o save tem as flags NOVAS dele em relação ao ponto anterior
  // (números: pelo menos aquele valor). Conversas opcionais e detalhes do tutorial não contam.
  const OPCIONAL = /^(falou_|tutPasso$|tutAcertos$|memorias$|c2vigia$|c2historias$)/;
  function alcancou(p, est, anterior) {
    const f = est.flags || {};
    const val = (q) => (q ? (typeof q.flags === 'function' ? q.flags(est) : q.flags) : {});
    const precisa = val(p), antes = val(anterior);
    const novas = Object.entries(precisa).filter(([k, v]) => !OPCIONAL.test(k) && antes[k] !== v);
    if (!novas.length && anterior) return false; // igual ao ponto de antes: só conta quando a história passar dele
    if (anterior && novas.every(([, v]) => !v)) return novas.every(([k, v]) => f[k] === v); // só valores zerados: precisa estar mesmo naquele ponto
    return novas.every(([k, v]) => {
      if (!v) return true;
      if (typeof v === 'number') return typeof f[k] === 'number' && f[k] >= v;
      return !!f[k];
    });
  }
  // o último momento alcançado (a aba História desenha com isto: js/menu-historia.js)
  T.progresso = function () {
    const todos = T.PONTOS.flatMap((c) => c.itens);
    let atual = -1;
    todos.forEach((p, i) => { if (alcancou(p, VA.estado, todos[i - 1])) atual = i; });
    return { atual, total: todos.length };
  };
  // saves de antes da v2.2.0: um erro não deixava as páginas do Diário entrarem. Uma vez só, devolve as que a história já passou.
  T.consertarDiario = function () {
    const est = VA.estado; if (!est || est.diarioOk) return; est.diarioOk = true; if (!est.lore) est.lore = [];
    const p = T.PONTOS.flatMap((c) => c.itens)[T.progresso().atual], l = p ? (typeof p.lore === 'function' ? p.lore(est) : p.lore) || [] : [];
    l.forEach((id) => { if (VA.lore.PAGINAS[id] && !est.lore.includes(id)) est.lore.push(id); });
  };

  // ---------- modo deus ----------
  const OPCOES = [
    ['deus', 'Invencível', 'Os inimigos não tiram a sua vida.'],
    ['deusEstamina', 'Estamina infinita', 'Correr, pular e bater não cansam.'],
    ['deusGolpe', 'Golpe que mata', 'Todo ataque acerta e derruba o inimigo de uma vez.'],
    ['deusRapido', 'Andar rápido', 'O herói anda e corre bem mais depressa.'],
  ];
  // só quem entrou com a conta de desenvolvedor (js/acesso.js) vê e usa a aba Dev, o modo deus e o cenário de teste
  T.dono = () => !!(VA.acesso && VA.acesso.dev);
  T.ativo = (k) => T.dono() && !!(VA.opcoes && VA.opcoes[k]);
  T.algum = () => OPCOES.some(([k]) => T.ativo(k));
  T.selo = function () {
    let s = $('selo-deus');
    if (!s) { s = document.createElement('div'); s.id = 'selo-deus'; s.textContent = 'MODO DEUS'; document.body.appendChild(s); }
    s.classList.toggle('oculto', !T.algum() || !VA.jogo);
  };
  T.OPCOES = OPCOES; // T.montarDeus (os botões) fica na aba Dev: js/dev.js

  window.addEventListener('DOMContentLoaded', () => { T.montarDeus(); });
})();
