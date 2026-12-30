// VANAE — Ato I, Capítulo 3: A cidade da hora parada. Aqui ficam os passos, os objetivos e as falas curtas.
// As cenas estão em js/cap3-cenas.js, os mapas em js/cap3-mapas.js, os minigames em js/cap3-jogos.js e os desenhos em js/cap3-arte.js.
// flags.a3: 0 = falar com a Dalila · 1 = Chronos, ouvir três moradores (a3falou) · 2 = usar o relógio na porta da torre · 3 = torre, embaixo
//   4 = torre, no meio (a3vaso, a3agua, a3eng, a3peca, a3grade) · 5 = a máquina do relógio · 6 = o Relojoeiro · 7 = o minuto que ninguém viu
//   8 = Chronos de manhã (q_cartas) · 9 = chegada em Yorland · 10 = as raízes (a3raiz) · 11 = a Dama na árvore anciã
//   12 = montar o navio · 13 = navio pronto (a3navio), voltar · 14 = contar para a Dalila e o Youssef · 15 = terminado (a3fim)
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, M = VA.missoes, C3 = (VA.c3 = VA.c3 || {});
  const { fl, curto, objetivo } = VA.cap34, N = (id) => (cena) => C3.cenas[id](cena && cena.player ? cena : VA.cena), P = (n, t) => (x, op) => F(n, t, x, op);
  const DAL = P('recepcionista', 'Dalila'), LAY = P('laysa', 'Laysa'), BAL = P('baltazar', 'Baltazar'), DAG = P('dagmar', 'Dagmar'), TOC = P('toco', 'Toco'), QUI = P('quirino', 'Mestre Quirino'), FIR = P('firmina', 'Dona Firmina'), TEO = P('teodoro', 'Teodoro'), ZEC = P('zeca', 'Zeca'), PAD = P('padeirok', 'Padeiro'), IAC = P('iaci', 'Iaci');
  const diz = (...l) => VA.ui.falar(l.filter(Boolean)), on = () => !!(fl().prologo && fl().a2fim), p3 = () => (fl().a3fim ? 99 : fl().a3 || 0), nega = (...l) => { VA.sfx('negado'); return diz(...l); };
  const MEUS = /^(chronos|torre1|torre2|topo|rio3|yorland|ancia)$/, TORRE = /^(torre1|torre2|topo)$/;
  const longeAntes = VA.grupoLonge; // na estrada, ninguém fica nos lugares de sempre
  VA.grupoLonge = (est) => { const f = est && est.flags; return longeAntes(est) || !!(f && !f.a3fim && f.a3 >= 1 && f.a3 <= 13); };
  H.MAPAS34.push('chronos', 'torre1', 'torre2', 'topo', 'rio3', 'yorland', 'ancia');

  // ---------- objetivos e lugar no mapa ----------
  const objAntes = H.objetivoCap2;
  H.objetivoCap2 = function () {
    const f = fl(), m = VA.cena && VA.cena.mapaId, p = f.a3 || 0, era = f.a3era; if (!on()) return objAntes();
    if (f.a3fim) return 'Aguarde o próximo capítulo. O navio espera o vento virar';
    if (!p) return 'A Dalila achou alguém que conhece Chronos. Fale com ela, na guilda';
    if (p <= 2 && m !== 'chronos') return 'Volte para Chronos';
    if (p === 1) return `Pergunte aos moradores o que eles viram (${Math.min(3, (f.a3falou || []).length)}/3)`;
    if (p === 2) return 'Use o relógio de bolso na porta da torre';
    if (p <= 6 && !TORRE.test(m)) return 'Entre na Torre do Relógio, em Chronos';
    if (p === 3) return m !== 'torre1' ? 'Volte para o começo da torre' : !f.a3troca ? 'Encoste no relógio de pé, no canto da sala' : !f.a3ouviu ? 'Atravesse o buraco e siga em frente' : era ? 'O portão está trancado. Tente em outro tempo' : 'Suba para o próximo andar';
    if (p === 4) {
      if (m !== 'torre2') return 'Suba a escada da torre'; const bem = f.a3vaso === C3.LUZ && f.a3agua; if (f.a3grade) return era ? 'O portão só está aberto no presente' : 'Suba para o próximo andar';
      if (!bem) return 'Ache um jeito de atravessar o buraco. Olhe a planta nos dois tempos'; if (f.a3peca) return era ? 'Use a engrenagem no portão do presente' : 'Ponha a engrenagem no portão'; if (f.a3eng >= 0 && f.a3eng !== null) return era ? 'Volte ao presente e veja se a engrenagem ainda está lá' : 'Procure a engrenagem onde você guardou'; return f.a3mao === 'eng' ? 'Guarde a engrenagem num lugar que aguente trinta anos' : 'Falta uma engrenagem no portão. Procure uma no passado';
    }
    if (p === 5) return m === 'topo' ? 'Mexa na máquina do relógio' : 'Suba até o alto da torre'; if (p === 6) return m === 'topo' ? 'Encontre o Mestre Quirino, atrás do grande relógio' : 'Suba até o alto da torre'; if (p === 7) return 'Olhe o minuto que ninguém viu';
    if (p === 8) return m === 'chronos' ? 'Fale com o Baltazar para ir até Yorland' : 'Volte para Chronos'; if (p <= 13 && m !== 'yorland' && m !== 'ancia') return p === 9 ? 'Siga para Yorland' : 'Volte para Yorland';
    if (p === 9) return 'Fale com a Dagmar, no estaleiro'; if (p === 10) { const n = (f.a3raiz || []).length; return n >= 2 ? 'Siga a trilha do norte até a árvore anciã' : `Corte as raízes que fecham a trilha do norte (${n}/2)`; } if (p === 11) return m === 'ancia' ? 'Tire a Dama da árvore anciã' : 'Siga a trilha do norte até a árvore anciã';
    if (p === 12) return 'Fale com a Dagmar para montar o navio'; if (p === 13) return 'Entre no navio para voltar a Tryburg'; return 'Conte tudo para a Dalila e o Youssef, na guilda';
  };
  M.lugares.unshift((f) => { if (!f.prologo || !f.a2fim || f.a3fim) return null; const p = f.a3 || 0; return !p || p === 14 ? 'taverna' : p <= 8 ? 'chronos' : 'yorland'; });

  // ---------- guilda ----------
  const recAntes = H.falas.recepcionista;
  H.falas.recepcionista = async function (cena) {
    const f = fl(); if (!on() || (f.hist && f.hist.id)) return recAntes(cena); if (!f.a3) return N('comeco')(cena); if (f.a3 === 14) return N('fim')(cena);
    if (!f.a3fim) return diz(DAL(f.a3 <= 8 ? 'Já voltou de Chronos? Que horas são lá? Não responda. Eu sei que são três.' : 'Um navio! Eu já separei uma caneta nova para anotar isso.'));
    const v = await diz(DAL('Oi, {nome}. Estou copiando o mapa da Isadora. Três vezes, por garantia. Precisa de alguma coisa?', [{ t: 'Quando a gente parte?', v: 2 }, { t: 'Como estão os que dormiam?', v: 1 }, { t: 'Só passando', v: 0 }]));
    if (v === 2) return diz(DAL('Quando o vento virar. O Jack olha a bandeira de hora em hora e diz "ainda não". Aproveite para descansar.'), DAL('No quadro tem os papéis de cada um de vocês, se quiser aproveitar o tempo.'));
    if (v === 1) return diz(DAL('Com fome! E com vergonha de ter roncado. Ninguém lembra de nada, só de uma música. Agora ela tem fim.')); return diz(DAL('Se precisar, é só tocar o sininho. Uma vez.'));
  };
  const muralAntes = H.falas.g_mural;
  H.falas.g_mural = async function (cena) { const f = fl(); if (!on() || (f.hist && f.hist.id)) return muralAntes(cena); return diz(!f.a3 ? 'No lugar da missão principal tem um recado: "Achei um guia para Chronos. Ele é pontual. Venha logo. Dalila."' : f.a3fim ? 'No lugar da missão principal tem um recado: "Próxima parada: o mar. Tragam casaco. Dalila."' : 'No lugar da missão principal tem um recado: "Missão em andamento. A caneta sumiu. Eu vi, Jack. Dalila."', 'Embaixo ficam os papéis com o nome de cada herói.'); };
  const PRONTOS = { templario: 'O carteiro chegou cedo e pediu água três vezes. A Dalila quer falar com você.', paladina: 'A Dalila achou um guia. Ele não parou de olhar para o relógio dele. O relógio dele anda.', barbaro: 'Aquele carteiro anda mais do que eu. Respeito quem tem perna.', pirata: 'Chronos. A cidade onde sempre são três da manhã. Eu falei que não gosto dessa hora. Ninguém me escuta.', anao: 'Um relógio que não quebrou e não anda. Eu não dormi pensando nisso. Vamos logo.' };
  const VOLTA = { templario: 'A Dalila está quase pulando o balcão. Vai lá.', paladina: 'Os que dormiam estão tomando sopa. Eu precisei olhar duas vezes. Vamos contar para a Dalila.', barbaro: 'ELES ACORDARAM! Eu abracei todos. Um deles reclamou. Que alegria!', pirata: 'O navio está amarrado no porto. Eu dei três nós. Quatro. Vou lá dar mais um.', anao: 'O velho Youssef está fingindo que lava copo. É o mesmo copo há meia hora. Fala com ele.' };
  const FIM = { templario: 'Uma cidade inteira ganhou uma manhã. É por isso que a gente faz o que faz.', paladina: 'Mandei uma carta para o rei Otto. Ele respondeu com um desenho do sol. Muito bem feito, por sinal.', barbaro: 'Nunca viajei de navio. Dizem que balança. Eu também balanço. Vamos nos dar bem.', pirata: 'Ele voltou sozinho. O meu navio. Atravessou o mar inteiro sozinho. Eu não estou chorando, é maresia.', anao: 'O Mestre Quirino me mandou uma carta. São doze páginas sobre molas. A melhor carta que já recebi.' };
  const LA = { // quem está em cada lugar: [antes, depois]
    chronos: {
      templario: ['Esta gente não sente o tempo passar. Eu não sei se tenho pena ou inveja.', 'Eles se abraçam na rua como quem volta de viagem. E ninguém saiu do lugar.'], barbaro: ['A padaria tem pão na janela. Pão de trinta anos. Está quentinho. Eu não sei o que pensar.', 'O padeiro abriu! Eu fui o primeiro da fila. E o segundo.'],
      pirata: ['O rio aqui é fundo e rápido. Um bote sem dono ia parar bem longe.', 'O rio voltou a fazer barulho. Eu nem tinha notado o silêncio.'], anao: ['A máquina desta torre é a maior que eu já vi. E alguém trancou por dentro.', 'Escuta isso. Tique, taque. Que coisa bonita.'], paladina: ['O Troy está rosnando para a torre. Ele quase nunca rosna.', 'O Troy correu atrás de um pombo. O pombo ganhou. Todo mundo ficou feliz.'],
    },
    yorland: {
      templario: ['Eles pedem licença antes de cortar. Eu queria que mais gente fosse assim.', 'O Toco me perguntou por que a cruz é vermelha. Eu fiquei meia hora explicando.'], barbaro: ['Carreguei seis toras. O Toco contou. Ele me chamou de "guindaste". Obrigado.', 'Eu abracei a árvore anciã. Ela não me abraçou de volta, mas eu senti.'],
      pirata: ['Três buracos no casco e nenhum rato dentro. Até os ratos foram embora. Pobre navio.', 'Olha ele. OLHA ELE! Quilha nova e tudo!'], anao: ['Encaixe sem prego. Só madeira com madeira. Eu tiro o meu elmo para isso.', 'Eu ia dar palpite no casco. Não achei nada errado. Que raiva boa.'], paladina: ['Aqui cada muda tem um nome. O Troy cheirou todas. Ele foi educado.', 'Uma das mudas novas se chama Celeste. Eu vou voltar para ver.'],
    },
  };
  const falaAntes = H.falaCap2;
  H.falaCap2 = function (c) {
    const f = fl(), m = VA.cena && VA.cena.mapaId, p = p3(); if (!on()) return falaAntes(c); if (LA[m] && LA[m][c]) return diz(F(c, curto(c), LA[m][c][m === 'chronos' ? (p >= 8 ? 1 : 0) : p >= 13 ? 1 : 0]));
    const L = m !== 'guilda' ? null : f.a3fim ? FIM : !f.a3 ? PRONTOS : f.a3 === 14 ? VOLTA : null; return L && L[c] ? diz(F(c, curto(c), L[c])) : falaAntes(c);
  };
  const youAntes = H.youssefCap2;
  H.youssefCap2 = function (cena) { const f = fl(); if (!on()) return youAntes(cena); return diz(F('youssef', 'Youssef', f.a3fim ? 'Ela ouviu. Eu acordo todo dia, lembro disso, e o café fica melhor.' : f.a3 === 14 ? 'Conta primeiro para a Dalila. Eu... eu espero. Já sou bom nisso.' : f.a3 ? 'Vocês já voltaram? Não? Então eu não perguntei nada.' : 'Chronos. A última vez que eu vi aquela cidade foi de dentro de um bote.')); };

  // ---------- falas curtas ----------
  const falas = {
    laysa3() { const p = p3(); if (VA.cena.mapaId === 'yorland') return diz(LAY(p === 10 ? 'A árvore está com medo. Eu nunca ouvi uma árvore com medo.' : p <= 12 ? 'Ela parou de gemer. Agora ela só respira. Que som bom.' : 'O navio também tem uma música. É bem baixinha. Acho que ele está feliz.')); return diz(LAY(p === 1 ? 'Escute as pessoas, {nome}. Para elas, aconteceu há cinco minutos. Elas lembram de tudo.' : p === 2 ? 'O relógio está puxando você para a torre. Pode confiar. Ele era dela.' : p <= 7 ? 'Eu fico com as pessoas. Você cuida do relógio.' : 'O silêncio acabou. Dá para ouvir o rio, os pombos e alguém queimando o pão.')); },
    baltazar() {
      const f = fl(), p = p3(); if (VA.cena.mapaId === 'guilda') return N('comeco')(); if (p < 8) return diz(BAL(p === 1 ? 'Podem perguntar à vontade. Eles são gente boa. Só estão com sono há trinta anos.' : 'Eu espero aqui. Eu e a bolsa cheia.')); if (f.q_cartas !== 2 && (!f.q_cartas || (f.a3cartas || []).length >= 3)) { if (p !== 8 || f.q_cartas) return N('cartas')(); return diz({ ...BAL('Fale comigo quando quiser partir. Ou se quiser me ajudar com uma coisa.'), op: [{ t: 'Ir para Yorland', v: 1 }, { t: 'Ajudar com as cartas', v: 2 }, { t: 'Depois', v: 0 }] }).then((v) => (v === 1 ? N('partir')() : v === 2 ? N('cartas')() : null)); }
      if (p === 8) return N('partir')(); if (f.q_cartas === 1) return N('cartas')(); return diz(BAL('Mandei uma carta para mim mesmo. Só para ver se chega. Chegou! O carteiro é ótimo.'));
    },
    teodoro() { const f = fl(), p = p3(); if (p < 8) return C3.cenas.testemunha(VA.cena, 'teodoro'); if (f.q_cartas === 1 && !(f.a3cartas || []).includes('teodoro')) return C3.cenas.carta(VA.cena, 'teodoro'); return diz(TEO((f.a3cartas || []).includes('teodoro') ? 'O meu filho respondeu! "Pai, estou indo. Fim." Puxou a mim.' : 'Fui guarda da noite por trinta anos seguidos. Vou pedir folga.')); },
    zeca() { if (p3() < 8) return C3.cenas.testemunha(VA.cena, 'zeca'); return diz(ZEC('Eu corri a praça inteira três vezes! De dia é MUITO maior!')); },
    padeirok() { const f = fl(), p = p3(); if (p >= 8 && f.q_cartas === 1 && !(f.a3cartas || []).includes('padeirok')) return C3.cenas.carta(VA.cena, 'padeirok'); return diz(PAD(p >= 8 ? ((f.a3cartas || []).includes('padeirok') ? 'Eu fui até a mercearia. Ela ainda está lá. Ela disse: "Já é sexta?"' : 'Pão novo! Pão de HOJE! Vocês não sabem como é bom falar isso.') : 'A padaria só abre às seis. Falta pouco. Já, já amanhece.')); },
    quirino: () => diz(QUI('Eu dou corda na torre todo dia, às seis. Trinta e duas voltas. Nem uma a menos.'), QUI('E às três da madrugada eu acordo, olho para o rio e digo boa noite para ela. Só isso. Depois eu volto a dormir.')),
    povo0: () => diz(P('aldeao4', 'Moradora')('O meu relógio atrasou trinta anos. O senhor Quirino disse que conserta de graça.')), povo1: () => diz(P('vovo1', 'Senhora')('Eu ia fazer oitenta anos amanhã. Agora eu não sei mais quantos eu faço. Vou dizer cinquenta.')), povo2: () => diz(P('aldeao3', 'Morador')('Eu devia uma moeda para o vizinho. Com trinta anos de juros. Se ele perguntar, você não me viu.')),
    padaria: () => diz(p3() >= 8 ? 'A padaria está aberta. O cheiro chega antes de você.' : 'Na janela tem um pão que acabou de sair do forno. Ele acabou de sair do forno há trinta anos.'), casa: () => diz(p3() >= 8 ? 'Lá dentro, alguém canta e bate panela. A casa acordou.' : 'Uma voz com sono responde: "Volte de manhã, por favor."', p3() >= 8 ? null : 'Na parede da casa tem um relógio. Três horas.'),
    fonte: () => diz(p3() >= 8 ? 'A água sobe e cai. Os pombos tomam banho e brigam pelo melhor lugar.' : 'A água está parada no ar. Você encosta numa gota. Ela é fria e não molha.'), banco: () => diz(p3() >= 8 ? 'Um banco no sol. Tinha gente esperando por ele há trinta anos.' : 'No banco ficou um jornal. A notícia de hoje é de trinta anos atrás.'), banca: () => diz(p3() >= 8 ? 'A banca vende relógios. Todos marcam horas diferentes. O dono diz que é para agradar a todos.' : 'Uma banca de relógios. São muitos. Todos marcam três horas.'),
    placa: () => diz('"CHRONOS. Aqui ninguém chega atrasado."', p3() >= 8 ? null : 'O relógio da placa também parou.'), gato: () => diz(p3() >= 8 ? 'O gato dorme no sol. Ele pulou, caiu em pé e foi dormir. Trinta anos de pulo cansam.' : 'Um gato parado no meio do pulo. Ele olha para um pombo parado no meio do voo.', p3() >= 8 ? null : 'Os dois parecem um pouco preocupados.'),
    vaso() { return VA.cena.mapaId === 'torre2' ? N('vaso')() : diz(p3() >= 8 ? 'Os cacos do vaso. A flor continua inteira. A Dona Firmina não deixa ninguém varrer.' : 'O vaso está parado no ar, a um palmo do chão. A terra dele também.'); },
    carroca() { const p = p3(); if (p === 8) return N('partir')(); if (p >= 9) return diz({ t: 'A carroça do Baltazar está pronta. Para onde?', op: [{ t: 'Yorland', v: 'y' }, { t: 'Ficar aqui', v: 0 }] }).then((v) => { if (v === 'y') VA.cena.irPara('yorland', 'oeste'); }); return diz('A carroça do carteiro. As rodas estão gastas de tanto fazer o mesmo caminho.'); },
    // ---------- torre ----------
    relogio: () => N('relogio')(), sobe1: () => N('sobe1')(), sobe2: () => N('sobe2')(), balde: () => N('balde')(), estante: () => N('estante')(), vasov: () => N('vasov')(), grade2: () => N('grade2')(), desce2() { if (fl().a3mao) return nega('Melhor não descer com isso na mão.'); VA.sfx('escada'); VA.cena.irPara('torre1', 'escada'); return null; }, desce3() { VA.sfx('escada'); VA.cena.irPara('torre2', 'escada'); return null; },
    grade: () => diz('O portão é de ferro bom, e a chave está do outro lado. Aqui, no passado, ele não abre.', 'Mas nada aguenta trinta anos sem óleo.'), mesa: () => diz('A mesa do Mestre Quirino. Tem molas, uma lente e um bilhete: "Isadora, o seu relógio ficou pronto. É igual ao meu. Q."'), pendulo: () => diz('O pêndulo caiu e quebrou o portão. Ficou aqui, todo amassado.'),
    arvore: () => diz('Uma árvore cresceu dentro da torre. As raízes atravessaram o buraco inteiro, e agora servem de ponte.', 'A etiqueta ainda está pendurada nela: "Yorland. Cresce muito."'), estantev: () => diz('A estante está vazia. O que tinha aqui virou ferrugem, ou foi levado.'),
    maquina: () => (p3() === 5 ? N('maquina')() : diz('A máquina do relógio trabalha sozinha. Nas duas janelinhas, agora, a hora é a mesma.')), grade3: () => diz('O portão não tem fechadura. Um cabo sai dele e vai até a máquina do lado.'), mesa3: () => diz('Folhas e mais folhas de conta. Em todas, a última linha é igual: "Três horas e um minuto: ela some."', p3() >= 8 ? 'Na folha de cima, a letra é nova: "Três horas e dois minutos: a vida continua."' : null),
    vidro: () => diz(p3() >= 8 ? 'Pelo vidro do relógio dá para ver a cidade inteira. Tem roupa no varal e criança na rua.' : 'Pelo vidro do relógio dá para ver a praça, o rio e o bote que nunca chega.'),
    // ---------- Yorland ----------
    dagmar() { const p = p3(); if (p === 9) return N('yorland')(); if (p === 12) return N('navio')(); return diz(DAG(p <= 11 ? 'As raízes fecharam a trilha do norte. Se for mexer nelas, corte só a parte roxa. O resto é dela.' : p === 13 ? 'O navio está pronto. Leve ele para ver o mar. Navio parado fica triste.' : 'Já tem encomenda de outros três navios. O Toco quer dar nome para todos.')); },
    toco() { const p = p3(); return diz(TOC(p <= 10 ? 'Por que raiz sobe? Raiz não devia descer? Quem ensinou errado para ela?' : p <= 12 ? 'A mestra deixou eu segurar o prego! Eu não posso bater. Só segurar. Mas mesmo assim!' : 'Quando eu crescer, vou fazer um navio que voa. A mestra falou "primeiro faz um que boia".')); },
    iaci: () => diz(IAC(p3() >= 12 ? 'Plantei as três de vocês hoje cedo. Uma já abriu uma folha. Apressada!' : 'Eu cuido das mudas. Converso com elas de manhã. À tarde é a vez delas.')),
    casad: () => diz('A casa da Dagmar é um casco virado. Na porta está entalhado: "Limpe os pés. Ou não entre. Ou limpe e não entre."'), casay: () => diz('Você bate no casco. O som é de barco. Lá dentro, alguém grita: "Estou no estaleiro!"'), serra: () => diz('A serra gira com a força do rio. Ela só corta árvore que caiu sozinha, ou que disse sim.'), toras: () => diz('Cada tora tem um nome escrito na ponta. "Dona Rosa." "Compadre." "A Torta."'), poco: () => diz('Água limpa, com gosto de folha.'), placay: () => diz('"YORLAND. Peça licença. As árvores estavam aqui antes."'),
    navio() { const p = p3(); if (p === 13) return N('volta')(); if (p === 99 || p === 14) return diz({ t: `Um barquinho emprestado da Dagmar. O "${fl().a3navio || 'navio do Jack'}" espera vocês no Cais Velho de Tryburg.`, op: [{ t: 'Voltar para Tryburg', v: 1 }, { t: 'Ficar aqui', v: 0 }] }).then((v) => { if (v) VA.cena.irPara('tryburg', 'guilda_porta'); }); return diz('O navio do Jack. O casco está aberto em três lugares, e a quilha partiu no meio.', 'A corda do leme ainda está quente, como se alguém tivesse acabado de soltar.'); },
    muda0: () => diz('Uma mudinha com placa: "Paciência."'), muda1: () => diz('Uma mudinha com placa: "Teimosa."'), muda2: () => diz(p3() >= 13 ? 'Uma mudinha com o seu nome na placa. Ela é a mais alta das três.' : 'Uma mudinha com placa: "Ainda sem nome."'),
    ancia: () => (p3() >= 12 ? diz('A árvore anciã. Você encosta a mão na casca. Ela é morna.', 'Uma folha cai bem em cima da sua cabeça. Parece de propósito.') : N('dama')()), galho: () => diz('A outra metade do galho que ela deu. Já tem cogumelo e uma família de besouros morando nele.'),
    raiz0: () => C3.cenas.raiz(VA.cena, 0), raiz1: () => C3.cenas.raiz(VA.cena, 1),
  };
  falas.firmina = () => { const f = fl(); if (p3() < 8) return C3.cenas.testemunha(VA.cena, 'firmina'); if (f.q_cartas === 1 && !(f.a3cartas || []).includes('firmina')) return C3.cenas.carta(VA.cena, 'firmina'); return diz(FIR((f.a3cartas || []).includes('firmina') ? 'Fiz os dois bolos. Agora é só esperar. Eu espero bem, não é?' : 'O vaso quebrou, enfim. Que barulho lindo!')); };
  falas.torre = () => { const p = p3(); if (p === 2) return N('porta')(); if (p < 2) return nega('A porta da torre não tem fechadura. No meio dela tem um furo redondo, do tamanho de um relógio de bolso.'); VA.sfx('porta'); if (p >= 5) VA.cena.irPara('topo', 'baixo'); else if (p === 4) VA.cena.irPara('torre2', 'baixo'); else VA.cena.irPara('torre1', 'porta'); return null; };
  Object.entries(falas).forEach(([k, fn]) => { H.falas['a3_' + k] = fn; });
  [0, 1, 2].forEach((i) => { H.falas['a3_esc' + i] = () => C3.cenas.esconde(VA.cena, i); H.falas['a3_acha' + i] = () => C3.cenas.procura(VA.cena, i); H.falas['a3_marca' + i] = () => C3.cenas.marca(VA.cena, i); });

  // ---------- entrar nos mapas e gatilhos ----------
  const roda = (cena, q) => { cena.contando = true; Promise.resolve(N(q)(cena)).finally(() => { cena.contando = false; }); };
  const entrarAntes = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    const f = fl(), id = cena.mapaId, p = f.a3fim ? 99 : f.a3; if (!on() || !MEUS.test(id)) return entrarAntes(cena);
    Object.assign(cena, { lutando: false, contando: false, trocando: false, eraTira: [], luta34: null, levantando34: false, avisos34: [], orbes34: [], protegido34: 0 }); VA.ui.chefe(null); C3.vivo(cena);
    if (C3.segura) return true; objetivo(); if (p === 7 || (id === 'rio3' && p < 99)) { roda(cena, p === 7 ? 'minuto' : 'manha'); return true; }
    if (id === 'chronos') { if (p === 1 && !f.a3cheg) roda(cena, 'chegada'); else if (p === 8 && !f.a3manha) roda(cena, 'manha'); }
    if (id === 'torre1' && p === 3 && !f.a3viu1) roda(cena, 'dentro');
    if (id === 'yorland') { if (p === 9) roda(cena, 'yorland'); else if (p === 13 && !f.a3batizou) roda(cena, 'batismo'); }
    return true;
  };
  const evAntes = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    if (!/^a3_/.test(id)) return evAntes(cena, id); const f = fl(), p = p3(); if (cena.emCena || cena.travado || cena.luta34 || cena.contando || cena.saindo || cena.trocando) return true;
    const conta = (q) => { cena.contando = true; Promise.resolve(q).finally(() => { cena.contando = false; }); }, C = C3.cenas;
    if (id === 'a3_oeste' || id === 'a3_oeste2') { if (cena.time.now > (cena.semSaida || 0)) conta(C.saida(cena)); }
    else if (id === 'a3_saitorre') cena.irPara('chronos', 'torre');
    else if (id === 'a3_t1b' && f.a3era && !f.a3ouviu && p === 3) conta(C.conversa(cena));
    else if (/^a3_t[12][bc]$/.test(id)) { if (!f.a3era && p < 8) conta(C.confere(cena)); }
    else if (id === 'a3_salao' && p === 6) conta(C.relojoeiro(cena));
    else if (id === 'a3_trilha') { if (p === 10 && (f.a3raiz || []).length >= 2) { f.a3 = 11; VA.salvar(); } cena.irPara('ancia', 'sul'); }
    else if (id === 'a3_saiancia') cena.irPara('yorland', 'trilha');
    else if (id === 'a3_dama' && p === 11) conta(C.dama(cena));
    return true;
  };

  // ---------- quem dormia acorda: os três da guilda e a vila de Serpiah ----------
  const guildaAntes = VA.mapas.guilda, SALA = [['mercador', 0], ['aldeao2', 1], ['nortenho3', 2]];
  VA.mapas.guilda = (est) => { const d = guildaAntes(est), f = est.flags; if (f.a3fim || f.a3 >= 14) SALA.forEach(([c, i]) => { const [x, y] = VA.alaGuilda.CAMAS[i]; d.npcs.push({ id: 'w_' + c, char: c, x: x + 22, y: y + 16, dir: 'down', fala: 'a3_acordou' + i }); }); return d; };
  [['mercador', 'O Novato', 'Eu sonhei que estava lendo o quadro de missões. Acordei com o papel na mão. Ainda posso pegar esta?'], ['aldeao2', 'O lenhador', 'Alguém guardou a minha sopa? Eu estava na metade.'], ['nortenho3', 'O carroceiro', 'A minha carroça! O meu cavalo! ...Ele está bem? Ufa. A carroça a gente conserta.']].forEach(([c, n, t], i) => { H.falas['a3_acordou' + i] = () => diz(F(c, n, t)); });
  [['cota', 'cota', 'Dona Cota', 'Joguei fora todo o pão com névoa. Hoje tem pão novo. Pode comer sem medo. Eu provei primeiro!'], ['ceifeira', 'ceifeira', 'Marta', 'Acordei, e o trigo já estava colhido! Foi você? Eu dormi no melhor ano da minha vida.'], ['lavrador', 'lavrador', 'Lavrador', '...bom dia! Pronto. Isso estava preso na minha garganta.'], ['vovo', 'vovo2', 'Vovó', 'O Juca me contou todas as histórias. Eu ouvi cada uma. Não diga para ele, senão ele não para mais.'], ['moca', 'aldeao4', 'Moradora', 'Dormi tanto que agora não consigo dormir. Alguém quer jogar cartas?'], ['homem', 'aldeao2', 'Morador', 'As minhas moedas estavam todas na caneca. Todas! Que vila boa.']].forEach(([id, c, n, t]) => { H.falas['a2_acorda_' + id] = () => diz(F(c, n, t)); });
  const troca = (k, fn) => { const antes = H.falas[k]; H.falas[k] = (...a) => (fl().a3fim || fl().a3 >= 8 ? fn(...a) : antes(...a)); };
  troca('a2_juca', () => diz(F('juca', 'Juca', 'ELES ACORDARAM! Todo mundo de uma vez! Eu dei bom dia para cada um. Duas vezes. Agora eu posso ser criança de novo, né?'))); troca('a2_casa', () => diz('Você bate. A porta abre um pouquinho, e uma mão entrega um pedaço de bolo.')); troca('a2_padaria', () => diz('A padaria está aberta. Na porta tem um papel, com letra de criança: "PODE COMER. EU TESTEI. JUCA."')); troca('a2_abel', () => diz(F('abel', 'Seu Abel', 'Eu não durmo mais no serviço. Quer dizer... só depois do almoço.')));
  [0, 1, 2, 3, 4, 5].forEach((i) => troca('a2_cama' + i, () => diz('A cama está vazia e bem arrumada. Em cima tem uma flor.')));

  (VA.missoesSecundarias = VA.missoesSecundarias || []).push((f) => { if (f.q_cartas !== 1) return []; const l = f.a3cartas || [], falta = [['firmina', 'Dona Firmina'], ['teodoro', 'Teodoro'], ['padeirok', 'padeiro']].filter(([k]) => !l.includes(k)).map(([, n]) => n); return [{ nome: 'Cartas atrasadas', prog: `${l.length}/3`, passo: falta.length ? 'Entregue as cartas em Chronos. Falta: ' + falta.join(', ') + '.' : 'Conte para o Baltazar, em Chronos.' }]; });

  // ---------- páginas do Diário ----------
  const L = VA.lore, D = VA.desenho, { R, circulo, elipse, linha } = D, W = 120, foto = (g, k, x, y, z) => { const s = VA.arte.objetos[k]; if (s) g.drawImage(s, Math.round(x - (s.width * (z || 1)) / 2), Math.round(y - s.height * (z || 1)), Math.round(s.width * (z || 1)), Math.round(s.height * (z || 1))); }, gente = (g, c, x, y) => { const s = VA.arte.chars[c], m = VA.dims(c); if (s) g.drawImage(s, 0, 0, m.fw, m.fh, Math.round(x - m.fw / 2), Math.round(y - m.pes), m.fw, m.fh); };
  Object.assign(L.ARTES, {
    a3_chronos(g) { L.ceu(g, '#0e1232', '#3a4684'); L.estrelas(g, 50, 5); circulo(g, 98, 12, 7, '#f4ecd0'); R(g, '#4a5272', 0, 56, W, 8); foto(g, 'k3_casa0', 20, 60, 0.5); foto(g, 'k3_casa2', 98, 60, 0.5); foto(g, 'k3_torre0', 60, 62, 0.32); ['', '_1', '_2'].forEach((k, i) => foto(g, 'k3_pombo' + k, 34 + i * 26, 20 + i * 4)); },
    a3_quirino(g) { L.ceu(g, '#2a1c2c', '#7a5a34'); foto(g, 'k3_maquina', 84, 60, 0.7); foto(g, 'k3_relogio', 20, 60, 0.7); gente(g, 'quirino', 44, 60); },
    a3_minuto(g) { L.ceu(g, '#10143a', '#4a3a6a'); L.estrelas(g, 36, 11); R(g, '#1c3a66', 0, 30, W, 24); for (let i = 0; i < 16; i++) R(g, '#4a78a8', (i * 37) % W, 33 + ((i * 7) % 19), 7, 1); foto(g, 'k3_vilafogo', 86, 33, 0.23); R(g, '#3a4a3c', 0, 52, W, 12); foto(g, 'k3_bote', 82, 48, 0.8); gente(g, 'youssefj', 82, 43); gente(g, 'isadora', 32, 60); },
    a3_yorland(g) { L.ceu(g, '#7cb4dc', '#e8ecc0'); R(g, '#8a7454', 0, 54, W, 10); foto(g, 'k3_arv0', 14, 62, 0.4); foto(g, 'k3_arv1', 106, 62, 0.4); foto(g, 'k3_casco0', 60, 60, 0.5); gente(g, 'dagmar', 88, 62); gente(g, 'toco', 32, 62); },
    a3_ancia(g) { L.ceu(g, '#5a9ab0', '#dcecb0'); R(g, '#5a8a4a', 0, 54, W, 10); foto(g, 'k3_ancia', 60, 62, 0.29); foto(g, 'k3_muda', 22, 62, 0.7); foto(g, 'k3_muda', 98, 62, 0.7); },
    a3_mapa(g) { L.ceu(g, '#3a2a24', '#5a4030'); R(g, '#c8a878', 14, 6, 92, 52); R(g, '#e8d0a0', 16, 8, 88, 48); [[24, 14, 18, 10], [74, 16, 22, 12], [46, 38, 26, 11]].forEach(([x, y, w, h]) => { elipse(g, x + w / 2, y + h / 2, w / 2, h / 2, '#b48c54'); elipse(g, x + w / 2, y + h / 2 - 1, w / 2 - 1, h / 2 - 1, '#cfae74'); linha(g, x + w / 2 - 3, y + h / 2 - 4, x + w / 2 + 3, y + h / 2 + 2, '#b8383c'); linha(g, x + w / 2 + 3, y + h / 2 - 4, x + w / 2 - 3, y + h / 2 + 2, '#b8383c'); }); for (let i = 0; i < 9; i++) R(g, '#8a6238', 44 + i * 4, 20 + Math.round(Math.sin(i) * 2), 2, 1); },
  });
  const pag = (grupo, titulo, arte, texto) => ({ grupo, titulo, arte, texto, etapa: 'Ato I' });
  Object.assign(L.PAGINAS, {
    a3_chronos: pag('lugares', 'Chronos', 'a3_chronos', ['A cidade dos relógios. Durante trinta anos, todos eles marcaram três horas da madrugada.', 'As pessoas andavam e conversavam, mas para elas era sempre a mesma noite. Ninguém ficou mais velho. Ninguém percebeu.', 'Hoje o sol nasce lá todos os dias. Ninguém mais reclama de acordar cedo.']),
    a3_quirino: pag('mundo', 'O Relojoeiro', 'a3_quirino', ['O Mestre Quirino segurou o ponteiro da torre para salvar uma amiga. Enquanto fossem três horas, ela ainda não tinha sumido.', 'Ele procurou um erro nas contas por trinta anos. A névoa ajudou a segurar o ponteiro, e cobrou por isso.', 'Não tinha erro nenhum. Ela escolheu ficar. Ele escolheu deixar a hora passar.']),
    a3_minuto: pag('mundo', 'O minuto que ninguém viu', 'a3_minuto', ['Às três horas e um minuto, a Isadora empurrou o bote do Youssef para o rio e ficou. A Corte vinha atrás dela.', 'Do outro lado da água, uma vila queimava. Um homem de capuz levou uma menina embora pela mão.', 'Antes de entrar na névoa, a Isadora cantou a música até o fim. A quarta nota existe. Ela é fininha.']),
    a3_yorland: pag('lugares', 'Yorland', 'a3_yorland', ['Uma floresta de árvores gigantes na beira do mar. As casas são cascos de navio virados.', 'Lá, cada árvore tem nome. Antes de cortar, as pessoas pedem. Para cada uma que cai, plantam três.', 'A Dagmar faz os melhores navios do mundo. O Toco faz as melhores perguntas.']),
    a3_ancia: pag('lugares', 'A árvore anciã', 'a3_ancia', ['Ela tem mil anos. O tronco é mais largo do que uma casa, e a casca é morna.', 'A Dama entrou nela para impedir o conserto do navio. Quando saiu, avisou que alguém espera o grupo do outro lado do mar.', 'A árvore agradeceu com um galho inteiro. Ele virou a quilha do navio.']),
    a3_mapa: pag('mundo', 'A espada do fogo solar', 'a3_mapa', ['Uma espada feita de fogo do sol. É a única coisa que corta a névoa de verdade.', 'A Isadora quebrou a espada em três partes, para ninguém usar com pressa. O mapa ficou atrás do relógio de Chronos.', 'As três cruzes do mapa ficam do outro lado do mar.']),
  });
})();
