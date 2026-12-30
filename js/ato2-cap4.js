// VANAE — Ato II, Capítulo 4: Mar aberto. Aqui ficam os passos, os objetivos e as falas curtas.
// As cenas estão em js/cap4-cenas.js, os mapas em js/cap4-mapas.js, os minigames em js/cap4-jogos.js e os desenhos em js/cap4-arte.js.
// flags.a4: 0 = falar com a Dalila e depois (a4porto) ir a pé até o Cais Velho e embarcar · 1 = no convés, fazer a sopa · 2 = navegar até a Ilha do Mercado · 3 = as trocas do mercado (a4troca 0 a 3)
//   4 = navegar para o oeste (piratas) · 5 = o mar para por três segundos · 6 = Ilha dos Náufragos e Cemitério de Navios (a4mare, a4mani, a4luta, a4corr)
//   7 = de noite no convés, a Mão do Mar · 8 = a praia · 9 = terminado (a4fim)
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, M = VA.missoes, C4 = (VA.c4 = VA.c4 || {});
  const { fl, curto, objetivo } = VA.cap34, N = (id) => (cena) => C4.cenas[id](cena && cena.player ? cena : VA.cena), P = (n, t) => (x, op) => F(n, t, x, op);
  const DAL = P('recepcionista', 'Dalila'), LAY = P('laysa', 'Laysa'), ARI = P('aristeu', 'Aristeu');
  const diz = (...l) => VA.ui.falar(l.filter(Boolean)), on = () => !!(fl().prologo && fl().a3fim), p4 = () => (fl().a4fim ? 99 : fl().a4 || 0), sorte = (l) => l[(Math.random() * l.length) | 0];
  const MEUS = /^(conves|porao4|mercado4|naufragos|cemiterio1|cemiterio2|praia4)$/, nome = () => fl().a3navio || 'O navio';
  C4.porto = (f) => !!(f && f.prologo && f.a3fim && f.a4porto && !f.a4 && !f.a4fim); // a Dalila já falou, e o navio espera no Cais Velho
  const longeAntes = VA.grupoLonge; VA.grupoLonge = (est) => { const f = est && est.flags; return longeAntes(est) || !!(f && !f.a4fim && (f.a4 >= 1 || C4.porto(f))); };
  H.MAPAS34.push('conves', 'porao4', 'mercado4', 'naufragos', 'cemiterio1', 'cemiterio2', 'praia4');

  // ---------- objetivos e lugar no mapa ----------
  const objAntes = H.objetivoCap2;
  H.objetivoCap2 = function () {
    const f = fl(), m = VA.cena && VA.cena.mapaId, p = f.a4 || 0, t = f.a4troca || 0; if (!on()) return objAntes();
    if (f.a4fim) return 'Aguarde o próximo capítulo. A estrada da praia cheira a tinta'; if (!p) return !C4.porto(f) ? 'O vento virou! Fale com a Dalila, na guilda' : m === 'cais' ? 'Embarque no navio, no píer do meio' : 'Vá até o Cais Velho, pela estrada do oeste de Tryburg';
    if (!MEUS.test(m)) return p === 3 || p === 4 ? 'Fale com a Dalila para voltar à Ilha do Mercado' : p === 5 || p === 6 ? 'Fale com a Dalila para voltar à Ilha dos Náufragos' : 'Fale com a Dalila para voltar ao navio';
    if (p === 1) return m === 'porao4' ? 'Faça a sopa, no fogão da cozinha' : 'Desça pela escotilha do convés e faça a sopa na cozinha'; if (m === 'porao4') return 'Suba a escada e volte para o convés'; if (p === 2) return 'Pegue o leme e navegue até a Ilha do Mercado';
    if (p === 3) return m !== 'mercado4' ? 'Volte para a Ilha do Mercado' : t === 0 ? 'Fale com o Seu Horácio, na casa de cima, à direita' : t === 1 ? 'Consiga a isca com a Nair, do lado esquerdo do mercado' : t === 2 ? 'Peça a vara do Caju, embaixo, à direita, e pesque o peixe-lanterna' : 'Leve o peixe-lanterna para o Seu Horácio';
    if (p === 4) return m === 'conves' ? 'Pegue o leme e siga a marca do mapa' : m === 'mercado4' ? 'Vá até o navio, no cais de baixo, e chame o grupo para zarpar' : 'Volte para a Ilha do Mercado'; if (p === 5) return 'Descubra quem está acenando na ilha';
    if (p === 6) {
      if (m === 'naufragos') return 'Pegue o bote da Dolores, no píer da direita'; if (m === 'cemiterio2') { const n = (f.a4corr || []).length; return n >= 3 ? 'Solte a âncora Teimosa' : `Quebre as correntes da âncora (${n}/3)`; }
      if (m === 'cemiterio1') { const n = (f.a4mani || []).length; return n >= 2 ? 'Entre no grande navio, lá em cima. O último casco tem um sino só dele' : `Ache as rodas que soltam a porta (${n}/2). Os sinos mudam a maré`; } return 'Volte para a Ilha dos Náufragos';
    }
    if (p === 7) return m === 'conves' ? 'Vá até a frente do navio quando estiver pronto' : 'Volte para o navio'; return 'Siga pela praia';
  };
  M.lugares.unshift((f) => { if (!f.prologo || !f.a3fim || f.a4fim) return null; const p = f.a4 || 0; return !p ? (C4.porto(f) ? 'cais' : 'taverna') : p <= 4 ? 'mercado4' : p === 8 ? 'praia4' : 'naufragos'; });

  // ---------- guilda e Yorland: a ida e a volta ----------
  const VOLTAR = () => [{ t: 'Voltar para o mar', v: 1 }, { t: 'Ainda não', v: 0 }];
  const recAntes = H.falas.recepcionista;
  H.falas.recepcionista = async function (cena) {
    const f = fl(), p = p4(); if (!on() || (f.hist && f.hist.id)) return recAntes(cena); if (C4.porto(f)) return diz(DAL('O navio está no Cais Velho. Siga a estrada do oeste e passe pela placa. Os outros já foram!')); if (!p) return N('comeco')(cena);
    if (p < 9) { const v = await diz(DAL('Vocês não estavam no mar? A Filó trouxe? Que barquinho rápido. Vamos, os outros estão esperando!', VOLTAR())); return v === 1 ? N('retorna')(cena) : null; }
    const v = await diz(DAL('Oi, {nome}. Fiquei sabendo do navio. Sinto muito pelo Jack. Precisa de alguma coisa?', [{ t: 'O que vem agora?', v: 2 }, { t: 'A névoa falou alguma coisa?', v: 1 }, { t: 'Só passando', v: 0 }]));
    if (v === 2) return diz(DAL('A primeira parte da espada fica perto de Njark. A estrada da praia vai para lá. Estou procurando alguém que conheça o caminho.'), DAL('Enquanto isso, o quadro tem papel para todo mundo.')); if (v === 1) return diz(DAL('A Laysa escuta todo dia, de manhã e de noite. Por enquanto, só chiado. Ela diz que chiado é bom sinal.')); return diz(DAL('Se precisar, é só tocar o sininho. Uma vez.'));
  };
  const muralAntes = H.falas.g_mural;
  H.falas.g_mural = async function (cena) { const f = fl(), p = p4(); if (!on() || (f.hist && f.hist.id)) return muralAntes(cena); return diz('No lugar da missão principal tem um recado: ' + (C4.porto(f) ? '"Navio no Cais Velho, pela estrada do oeste. NÃO SE ATRASEM. Dalila."' : !p ? '"O VENTO VIROU! Todo mundo no balcão. Dalila."' : p < 9 ? '"Todos no mar. Volto a dormir quando eles voltarem. Dalila."' : '"Precisa-se de guia para o outro lado do mar. Paga-se em sopa. Dalila."'), 'Embaixo ficam os papéis com o nome de cada herói.'); };
  const youAntes = H.youssefCap2;
  H.youssefCap2 = function (cena) { if (!on()) return youAntes(cena); const p = p4(); return diz(F('youssef', 'Youssef', C4.porto(fl()) ? 'O Ragnar levou a cesta. Corre, ou só vai sobrar a cesta.' : !p ? 'Sentiu? O vento virou. A Dalila está segurando os papéis com os dois braços. Vai lá.' : p < 9 ? 'A cesta deu? Peixe não conta. Peixe vocês acham aí mesmo.' : 'Navio se conserta. Gente, não. Eu contei todos vocês quando entraram. Estão todos aqui.')); };
  const navioAntes = H.falas.a3_navio;
  H.falas.a3_navio = async function () {
    const p = p4(); if (!on() || !p) return navioAntes(); if (p < 9) { const v = await diz({ t: 'O barquinho da Filó. No banco tem um bilhete: "Se quiser voltar para o mar, é só sentar. Eu apareço."', op: VOLTAR() }); return v === 1 ? N('retorna')() : null; }
    const v = await diz({ t: 'O barquinho da Filó, pronto para sair.', op: [{ t: 'Navegar', v: 1 }, { t: 'Voltar para Tryburg', v: 2 }, { t: 'Ficar aqui', v: 0 }] }); if (v === 1) return C4.cenas.mar(VA.cena, 'yorland'); if (v === 2) VA.cena.irPara('tryburg', 'guilda_porta'); return null;
  };

  // ---------- os companheiros ----------
  const GUILDA0 = { templario: 'O vento virou. Eu já me despedi do chão. Fale com a Dalila.', paladina: 'O Troy está latindo para a porta. Ele sentiu o vento antes do Jack. A Dalila está chamando.', barbaro: 'MAR! Eu arrumei a mala. São três panelas e uma meia. Vamos falar com a Dalila!', pirata: 'Está sentindo? É vento do norte. Vento de ir embora. Vai, vai, fala com a Dalila!', anao: 'Água por todos os lados e nenhuma pedra. Que ideia horrível. Já falou com a Dalila?' };
  const GUILDA9 = { templario: 'Eu beijei o chão quando chegamos. Ninguém viu. Você também não viu.', paladina: 'O Troy trouxe areia no pelo. Agora tem praia no quarto inteiro.', barbaro: 'Eu guardei um pedaço do navio. Vou fazer um banco para o Jack. Não conta para ele.', pirata: 'Ele segurou até o fim. Que navio. Eu ainda ouço ele ranger quando fecho o olho.', anao: 'Uma mão de água. Se eu contar isso no meu clã, vão dizer que eu bebi. E eu bebi. Mas foi depois.' };
  const LA = {
    cais: () => (C4.porto(fl()) ? { templario: 'Gosto deste cais. Ele não se mexe. Estou me despedindo dele.', paladina: 'O Troy já subiu e desceu do navio cinco vezes. Ele está pronto.', barbaro: 'Eu ajudei a carregar! Carreguei a cesta! Ela está mais leve agora!', pirata: 'Olha ele ali. Novo em folha. Quando quiser, é só embarcar, no píer do meio.', anao: 'As tábuas do píer são boas. Depois delas, é só água. Muita água.' } : null),
    conves: (p) => (p === 1 ? { templario: 'Olhe para o horizonte, disseram. O horizonte também está se mexendo.', barbaro: 'Eu cuido do fogo! Você cuida do resto! Que resto? Tudo!', pirata: 'Escuta. Ele range sempre no mesmo tom. Está contente.', anao: 'Eu estou bem. Só não fale em comida. Nem em água. Nem comigo.', paladina: 'O Troy escolheu o lugar mais molhado do navio para deitar.' }
      : p === 7 ? { templario: 'Que venha. Eu já escolhi onde vou ficar de pé.', barbaro: 'Uma mão gigante! Eu vou apertar a mão dela! Bem forte!', pirata: 'Está batendo tão alto que eu acho que vocês escutam. Não? Que bom.', anao: 'Três rodas de corda. Quando ela agarrar, corra para a que brilhar e puxe. Eu passei óleo nas três.', paladina: 'O Troy não sai de perto do Jack desde a ilha. Ele sabe.' }
      : { templario: 'Com sopa no estômago, o mar fica quase bonito. Quase.', barbaro: 'Sabia que peixe não pisca? Eu estou olhando para um há dez minutos. Ele está ganhando.', pirata: 'O leme é seu. Eu só vou ficar aqui, olhando. E respirando fundo.', anao: 'Contei os pregos. Faltam dois. Não conte para o Jack.', paladina: 'Dá para ver o fundo daqui. E dá para ver que o fundo é muito longe.' }),
    porao4: () => ({ barbaro: 'Olha essa cozinha! Tem fogão! Tem panela! Tem eu! Só falta a comida entrar na panela!' }),
    mercado4: (p) => ({ templario: p >= 4 ? 'Estou pronto. O meu estômago pediu mais um dia, e eu não dei.' : 'Todos se ajudam a amarrar as tábuas. Se um soltar, todos afundam. É uma boa regra.', barbaro: p >= 4 ? 'Comprei um presente para o Jack. Era um peixe. Eu comi o presente.' : 'Comi uma coisa num palito. Não sei o que era. Comi cinco.', pirata: p >= 4 ? 'A Trovoa anda por perto. Se ela gritar "parem", não parem.' : 'Ninguém aqui me cobrou nada ainda. Estou ficando nervoso.', anao: p >= 4 ? 'O velho Horácio mede o mar com barbante. E acerta! Eu preciso sentar de novo.' : 'Tudo aqui é papel, corda e madeira. Alguém neste mar já viu uma PEDRA?', paladina: p >= 4 ? 'Uma menina me perguntou se eu moro num castelo. Eu disse que moro num navio. Ela achou melhor.' : 'O Troy ganhou três peixes sem pedir. Ele só olhou. Eu devia aprender.' }),
    naufragos: () => ({ templario: 'Onze anos aqui, só os dois. E eles ainda riem das mesmas piadas.', barbaro: 'O Aristeu me ensinou a fazer sopa de coco. Eu ensinei ele a gritar. Boa troca.', pirata: 'Eu fico olhando o mar, e ele fica olhando de volta. Vai lá. Traz essa âncora.', anao: 'Uma ilha! Tem CHÃO! Tem PEDRA! Eu não saio daqui nunca mais. ...Está bem, eu saio.', paladina: 'Eu fico de guarda com o Jack. Se o coração dele parar de novo, o Troy avisa.' }),
    praia4: () => ({ templario: 'Chão. Chão de verdade. Obrigado.', barbaro: 'TODO MUNDO VIVO! Eu contei! Duas vezes!', pirata: 'Vou ficar um pouco aqui com ele.', anao: 'A Teimosa não soltou. O navio é que cedeu. Nunca mais falo mal de âncora.', paladina: 'O Troy cavou três buracos. Ele está muito feliz.' }),
  };
  const falaAntes = H.falaCap2;
  H.falaCap2 = function (c) { const m = VA.cena && VA.cena.mapaId, p = p4(); if (!on()) return falaAntes(c); const l = LA[m] ? LA[m](p) : m === 'guilda' ? (!p ? GUILDA0 : p === 99 ? GUILDA9 : null) : null; return l && l[c] ? diz(F(c, curto(c), l[c])) : falaAntes(c); };

  // ---------- falas curtas ----------
  const comprar = (id) => () => (H.falas['loja_' + id] ? H.falas['loja_' + id](VA.cena) : null);
  const falas = {
    placac: () => diz('"CAIS VELHO." A seta aponta para o oeste. Embaixo, alguém escreveu: "Leve casaco."'), navioc: () => (C4.porto(fl()) ? N('embarcar')() : diz(`O "${nome()}" balança na água, amarrado e pronto.`, fl().a3fim ? 'O vento virou. A Dalila deve estar esperando, na guilda.' : 'Primeiro, é hora de contar tudo na guilda.')),
    carrega: () => diz(P('nortenho2', 'Carregador')(sorte(['Doze caixas de batata. O moço grande pediu treze.', 'Licença! Caixa passando! Essa aqui é só de cebola.']))), pescac: () => diz(P('pescadora', 'Pescadora')('Vento do norte, céu limpo. Bom dia para ir longe.')),
    leme: () => N('leme')(), fogao: () => (p4() === 1 ? N('sopa')() : diz('O fogão ainda está morno. No fundo da panela sobrou um pedaço de bota.')),
    alcapao: () => N('alcapao')(), escada: () => N('escada')(), nada: () => null, bancada: () => diz('Peixe, batata, cenoura e uma faca espetada na mesa. A faca tem nome: "Não mexe".'), boteconves: () => diz('O bote do navio, virado e bem amarrado. Embaixo dele, alguém escondeu três biscoitos.'),
    cabine: () => diz('A cabine do Jack. Na porta está escrito: "Capitão. Bata antes. Não bata forte. Ela cai."'), gaivota: () => diz('Uma gaivota viajando de graça. Ela olha para você como se o navio fosse dela.'), mesa: () => diz('A mesa da tripulação. Um baralho molhado, quatro tigelas e um biscoito tão duro que alguém usou como martelo.'), rede: () => diz('A rede do Ragnar. No meio tem um buraco do tamanho do Ragnar.'), canhao: () => diz('Um canhão antigo, muito bem limpo. Alguém escreveu nele, com giz: "Dona Marta".'),
    // ---------- mercado ----------
    horacio: () => N('horacio')(), nair: () => N('nair')(), caju: () => N('caju')(), filo: () => N('filo')(), loja0: comprar('m4_fruta'), loja1: comprar('m4_peixe'), loja2: comprar('m4_pano'), loja3: comprar('m4_lume'),
    mastro: () => diz('O mastro mais alto que sobrou de um navio. Cada bandeirinha tem um nome bordado.', p4() >= 4 ? 'Lá no alto tem uma bandeirinha nova. Alguém bordou "{nome}", meio torto.' : 'É de quem já passou por aqui.'), casa: () => diz(sorte(['Lá de dentro, alguém responde: "Tem gente! E tem peixe no fogo! Volte depois!"', 'Ninguém responde. Mas a casa balança, e dentro dela alguém ronca no mesmo ritmo.'])), mapas: () => diz('Mapas, mapas e mais mapas. Um deles mostra um caminho da cama até a cozinha. Está marcado: "de noite".'),
    pesca: () => diz('As redes do Caju, secando. Numa delas tem um sapato. Ele deixou um bilhete: "Procuro o outro pé."'), placa: () => diz('"ILHA DO MERCADO. Não pule no meio da ponte. Todo mundo sente."'),
    navio() { const p = p4(); if (VA.cena.mapaId === 'mercado4') { if (p === 4) return N('partir')(); if (p >= 5 && p < 9) return N('filo')(); if (p === 99) return C4.cenas.mar(VA.cena, 'mercado4'); return diz(`O "${nome()}" descansa amarrado no cais.`, 'Sem um mapa do outro lado, não dá para sair daqui. O Seu Horácio é quem desenha.'); }
      if (VA.cena.mapaId === 'naufragos') return p === 99 ? C4.cenas.mar(VA.cena, 'naufragos') : diz('A corrente puxou o navio até aqui, e agora não deixa ele sair. O leme gira sozinho.'); return diz(`Um pedaço do "${nome()}". A madeira ainda range, bem baixinho.`, 'Parece cansado. Não parece triste.'); },
    povo0: () => diz(P('aldeao4', 'Moradora')('O chão balança, a gente balança junto. Quando vou para a terra firme, eu caio.')), povo1: () => diz(P('crianca2', 'Menina')('Eu dou a volta na ilha em doze segundos! Conta aí! ...Você não contou.')), povo2: () => diz(P('nortenho1', 'Viajante')('Eu vim comprar um peixe. Isso faz nove anos. Aqui a gente vai ficando.')), povo3: () => diz(P('menestrel', 'Músico')(p4() === 99 ? 'Fiz uma música sobre uma mão gigante e um navio teimoso. O fim é triste, mas o refrão é animado.' : 'Eu toco no ritmo das ondas. Em dia de tempestade, ninguém consegue dançar.')),
    // ---------- ilha ----------
    dolores: () => N('dolores')(), aristeu: () => diz(ARI(fl().q_garrafas === 2 ? 'Ela leu os meus bilhetes. Todos. Eu estou com vergonha até do coqueiro.' : fl().q_garrafas === 1 ? 'Garrafa? Que garrafa? Eu não jogo garrafa nenhuma. A Dolores perguntou alguma coisa?' : p4() === 99 ? 'Vocês voltaram! Fica para o almoço? É coco. O jantar também.' : sorte(['Sopa de coco, coco assado, coco com coco. Eu sou um artista.', 'Ela era a capitã. Eu era o cozinheiro. Ela afundou o navio, e eu salvei a panela.']))),
    cabana: () => diz('A cabana é feita com metade de um navio. A placa da porta diz "BOA SORTE", e tem uma cortina de rede.'), fogueira: () => diz('Um coco assa bem devagar. Do lado, outro coco espera a vez.'), socorro: () => diz(fl().q_garrafas === 2 ? 'As pedras da areia agora formam outra palavra: "SOSSEGO". Faltou pedra, mas dá para ler.' : 'A palavra "SOCORRO", escrita com pedras. Falta uma. As outras já têm limo.'), jangada: () => diz('Uma jangada quase pronta. As cordas estão secas e velhas. Faz anos que ninguém mexe nela.', 'Em cima dela tem dois travesseiros.'),
    botinho: () => (p4() >= 6 ? N('bote')() : diz('Um bote pequeno. Cabe uma pessoa, ou meio Ragnar.')),
    // ---------- cemitério ----------
    volta: () => (p4() === 99 ? C4.cenas.mar(VA.cena, 'cemiterio1') : N('volta')()), sino: () => N('sino')(), sino4: () => N('sino4')(), nau: () => N('nau')(), livro: () => N('livro')(), ancora: () => N('ancora')(),
    // ---------- praia ----------
    pintura: () => diz('Uma placa de madeira, pintada à mão. Mostra um navio partido ao meio, na praia. A caveira vermelha está na vela certa.', 'O sol já comeu metade das cores, e a madeira está cheia de musgo. Ela está aqui há muitos anos.'),
    barco: () => C4.cenas.mar(VA.cena, 'praia4'),
  };
  Object.entries(falas).forEach(([k, fn]) => { H.falas['a4_' + k] = fn; });
  [0, 1, 2].forEach((i) => { H.falas['a4_roda' + i] = () => (VA.lutas34.puxaRoda(VA.cena, i) ? null : p4() === 7 ? diz('Uma roda de corda bem grossa. Quando a mão agarrar o navio, é aqui que se puxa.') : diz('Uma roda de corda. Serve para puxar a vela, a âncora ou o que aparecer.')); H.falas['a4_corr' + i] = () => C4.cenas.corr(VA.cena, i); H.falas['a4_garrafa' + i] = () => C4.cenas.garrafa(VA.cena, i); });
  [0, 1].forEach((i) => { H.falas['a4_mani' + i] = () => C4.cenas.mani(VA.cena, i); H.falas['a4_bau' + i] = () => C4.cenas.bau(VA.cena, i); });

  // ---------- entrar nos mapas e gatilhos ----------
  const roda = (cena, q) => { cena.contando = true; Promise.resolve(N(q)(cena)).finally(() => { cena.contando = false; }); };
  const entrarAntes = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    const f = fl(), id = cena.mapaId, p = p4(); if (id === 'cais' && cena.objs && cena.objs.navio4) cena.objs.navio4.setFlipX(true);
    if (on() && id === 'cais' && C4.porto(f)) { const r = await entrarAntes(cena); cena.musica = 'mar-calmo'; if (!f.a4cais && !(f.hist && f.hist.id)) roda(cena, 'cais'); return r; }
    if (!on() || !MEUS.test(id)) return entrarAntes(cena);
    Object.assign(cena, { lutando: false, contando: false, trocando: false, luta34: null, levantando34: false, avisos34: [], orbes34: [], protegido34: 0, cascos: null }); VA.ui.chefe(null); C4.vivo(cena); if (C4.segura) return true; objetivo();
    if (id === 'conves') { const q = p === 1 && !f.a4zarpou ? 'zarpar' : p === 5 ? 'para' : p === 7 && !f.a4noite ? 'noite' : p === 6 || p === 8 ? 'retorna' : null; if (q) roda(cena, q); }
    else if (id === 'mercado4' && p === 3 && !f.a4merc) roda(cena, 'mercado'); else if (id === 'naufragos' && p === 5) roda(cena, 'ilha'); else if (id === 'praia4' && p === 8) roda(cena, 'praia');
    return true;
  };
  const evAntes = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    if (!/^a4_/.test(id)) return evAntes(cena, id); const f = fl(), p = p4(); if (cena.emCena || cena.travado || cena.luta34 || cena.contando || cena.saindo) return true;
    const conta = (q) => { cena.contando = true; Promise.resolve(q).finally(() => { cena.contando = false; }); }, C = C4.cenas;
    if (id === 'a4_proa') { if (p === 7 && f.a4noite && cena.time.now > (cena.semSaida || 0)) { cena.semSaida = cena.time.now + 2500; conta(C.espera(cena)); } }
    else if (/^a4_luta\d$/.test(id)) { const n = +id.slice(-1); if (!(f.a4luta || []).includes(n)) conta(C.luta(cena, n)); }
    else if (id === 'a4_sainau') cena.irPara('cemiterio1', 'nau');
    else if (id === 'a4_leste' && cena.time.now > (cena.semSaida || 0)) { cena.semSaida = cena.time.now + 2500; conta((async () => { VA.cap34.travar(cena, true); await diz('A estrada continua, e o cheiro de tinta fica mais forte.', 'Ainda não é hora de seguir por aqui.'); await cena.andarAte(cena.player, 1080, cena.player.y, 90); VA.cap34.travar(cena, false); })()); }
    return true;
  };

  (VA.missoesSecundarias = VA.missoesSecundarias || []).push((f) => { if (f.q_garrafas !== 1) return []; const l = f.a4garrafas || [], falta = ['na praia da Ilha dos Náufragos', 'no Cemitério de Navios', 'no mar aberto, ao sul do mercado'].filter((t, i) => !l.includes(i)); return [{ nome: 'Três garrafas', prog: `${l.length}/3`, passo: falta.length ? 'Ache as garrafas. Falta uma ' + falta.join(', uma ') + '.' : 'Leve as garrafas para a Dolores, na Ilha dos Náufragos.' }]; });

  // ---------- páginas do Diário ----------
  const L = VA.lore, D = VA.desenho, { R, circulo, elipse, linha } = D, W = 120, foto = (g, k, x, y, z) => { const s = VA.arte.objetos[k]; if (s) g.drawImage(s, Math.round(x - (s.width * (z || 1)) / 2), Math.round(y - s.height * (z || 1)), Math.round(s.width * (z || 1)), Math.round(s.height * (z || 1))); }, gente = (g, c, x, y) => { const s = VA.arte.chars[c], m = VA.dims(c); if (s) g.drawImage(s, 0, 0, m.fw, m.fh, Math.round(x - m.fw / 2), Math.round(y - m.pes), m.fw, m.fh); };
  const mar = (g, y, a, b) => { R(g, a, 0, y, W, 64 - y); for (let i = 0; i < 26; i++) R(g, b, (i * 41) % W, y + 2 + ((i * 11) % Math.max(4, 60 - y)), 6 + (i % 3) * 2, 1); };
  Object.assign(L.ARTES, {
    a4_mercado(g) { L.ceu(g, '#5aa8d8', '#e4f0d8'); mar(g, 44, '#3484c2', '#a8d4ec'); foto(g, 'k4_mastro', 60, 50, 0.36); foto(g, 'k4_barca0', 24, 58, 0.42); foto(g, 'k4_barca3', 96, 58, 0.42); foto(g, 'k4_barca2', 60, 63, 0.4); },
    a4_trovoa(g) { L.ceu(g, '#7cb4dc', '#f0e4c0'); mar(g, 50, '#2e6ca8', '#a8d4ec'); foto(g, 'k4_trovoada', 44, 58, 0.3); gente(g, 'trovoa', 98, 61); },
    a4_segundos(g) { L.ceu(g, '#5a5e68', '#a8acb4'); mar(g, 36, '#6a707c', '#c4c8d0'); foto(g, 'k3_navio', 44, 54, 0.3); [[70, 28], [76, 22], [84, 30], [90, 24], [66, 20]].forEach(([x, y]) => R(g, '#eef0f4', x, y, 2, 2)); circulo(g, 100, 18, 7, '#c8443c'); circulo(g, 98, 16, 3, '#ff8a78'); },
    a4_ilha(g) { L.ceu(g, '#f0a878', '#fce4b0'); mar(g, 40, '#3c94b0', '#c4ecec'); elipse(g, 60, 62, 56, 14, '#e8cc90'); foto(g, 'k4_cabana', 60, 58, 0.42); gente(g, 'dolores', 26, 60); gente(g, 'aristeu', 94, 60); },
    a4_garrafas(g) { L.ceu(g, '#7cc4dc', '#f4ecc8'); mar(g, 30, '#3c94b0', '#c4ecec'); elipse(g, 60, 66, 70, 16, '#e8cc90'); [28, 60, 92].forEach((x) => foto(g, 'k4_garrafa', x, 58, 1.4)); },
    a4_cemiterio(g) { L.ceu(g, '#141c30', '#3c5a68'); mar(g, 48, '#1c3c48', '#4c8088'); foto(g, 'k4_nau0', 60, 56, 0.34); foto(g, 'k4_proa', 16, 62, 0.4); foto(g, 'k4_popa', 104, 62, 0.4); },
    a4_bartolomeu(g) { L.ceu(g, '#1c1410', '#4a3424'); R(g, '#7a5236', 0, 48, W, 16); R(g, '#a0704a', 0, 48, W, 2); R(g, '#e8d8b0', 34, 22, 25, 30); R(g, '#f4e8c8', 61, 22, 25, 30); R(g, '#6a4a30', 59, 21, 2, 32); for (let i = 0; i < 6; i++) { R(g, '#8a7458', 37, 26 + i * 4, 14 + ((i * 7) % 6), 1); if (i < 3) R(g, '#8a7458', 64, 26 + i * 4, 18, 1); } circulo(g, 70, 44, 3, '#b83c3c'); circulo(g, 75, 44, 3, '#b83c3c'); linha(g, 68, 46, 72, 50, '#b83c3c'); linha(g, 77, 46, 73, 50, '#b83c3c'); },
    a4_mao(g) { L.ceu(g, '#0c1030', '#28346c'); L.estrelas(g, 40, 9); mar(g, 48, '#16305c', '#4a80b8'); const t = VA.cena && VA.cena.textures; if (t && t.exists('hp_mao')) { const fr = t.get('hp_mao').get(0); g.drawImage(fr.source.image, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, 32, 0, 50, 60); } foto(g, 'k3_navio', 100, 60, 0.18); },
    a4_praia(g) { L.ceu(g, '#f0a088', '#fce8c0'); mar(g, 36, '#3c94b0', '#c4ecec'); R(g, '#e8cc90', 0, 50, W, 14); foto(g, 'k4_metade0', 34, 60, 0.34); foto(g, 'k4_metade1', 92, 62, 0.34); },
  });
  const pag = (grupo, titulo, arte, texto) => ({ grupo, titulo, arte, texto, etapa: 'Ato II' });
  Object.assign(L.PAGINAS, {
    a4_mercado: pag('lugares', 'Ilha do Mercado', 'a4_mercado', ['Uma cidade feita de barcos, amarrados uns nos outros. Ela não encosta no chão em lugar nenhum.', 'No meio fica o mastro de um navio antigo. Quem passa por ali ganha uma bandeirinha com o nome.', 'Quando vem tempestade, eles soltam as cordas. Quando ela passa, amarram tudo de novo, numa ordem nova.']),
    a4_trovoa: pag('mundo', 'Capitã Trovoa', 'a4_trovoa', ['A pirata que fala mais alto em todo o mar. Ela sempre avisa antes de atacar, porque acha feio não avisar.', 'Uma mulher sem rosto pagou para ela trazer o Jack. De manhã, as moedas tinham virado fumaça.', 'Ela perdeu a batalha e todas as velas. Disse que foi a melhor pontaria que já viu.']),
    a4_segundos: pag('mundo', 'Três segundos', 'a4_segundos', ['O coração que bate no peito do Jack não é dele. É do mar.', 'Naquela tarde, o coração parou por três segundos. O mar inteiro parou junto. A água ficou parada no ar.', 'O mar está puxando de volta o que é dele.']),
    a4_ilha: pag('lugares', 'Ilha dos Náufragos', 'a4_ilha', ['A capitã Dolores e o cozinheiro Aristeu moram ali há onze anos, numa casa feita com metade de um navio.', 'Eles já podiam ter ido embora. A jangada está quase pronta faz muito tempo.', 'O almoço é coco.']),
    a4_garrafas: pag('mundo', 'Três garrafas', 'a4_garrafas', ['"Socorro."', '"Não precisa vir com pressa."', '"Pensando bem, não venham. Eu gosto daqui com ela."']),
    a4_cemiterio: pag('lugares', 'Cemitério de Navios', 'a4_cemiterio', ['É para lá que o mar leva os navios que ele cobra. São dezenas, presos uns nos outros, dentro da névoa.', 'Os cascos menores sobem, descem e mudam de lugar com a maré. Quem toca os sinos manda na maré.', 'No fundo está o grande navio do capitão Bartolomeu, com a porta acorrentada.']),
    a4_bartolomeu: pag('mundo', 'O diário do Bartolomeu', 'a4_bartolomeu', ['O capitão Bartolomeu também teve o coração do mar no peito. Ele achou que era um presente.', 'Era empréstimo. O coração começou a parar: primeiro dois segundos, depois três.', 'O mar guarda os corações que tirou. O do Bartolomeu ficou num navio no fundo da água. O do Jack também deve estar batendo em algum lugar.']),
    a4_mao: pag('mundo', 'A Mão do Mar', 'a4_mao', ['De noite, o mar mandou uma mão de água, do tamanho de um navio. Ela veio buscar o Jack.', 'Nenhum golpe machuca a água. Foi preciso amarrar a Mão com as cordas do navio e segurar tudo com a âncora Teimosa.', 'A âncora não soltou. A Mão também não. Quem se partiu foi o navio.']),
    a4_praia: pag('lugares', 'Praia do Naufrágio', 'a4_praia', ['O primeiro pedaço de chão do outro lado do mar. O navio do Jack está ali, em duas metades.', 'Na beira da estrada tem uma placa pintada. Ela mostra um navio partido na praia. A tinta já estava seca.', 'O vento que vem da estrada cheira a tinta.']),
  });
})();