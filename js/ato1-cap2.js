// VANAE — Ato I, Capítulo 2: Os campos que não acordam. Aqui ficam os passos, os objetivos e as falas curtas.
// As cenas estão em js/cap2-cenas.js, os mapas em js/cap2-mapas.js, os minigames em js/cap2-jogos.js e os desenhos em js/cap2-arte.js.
// flags.a2: 1 = chegada em Serpiah (olhar quem dorme: a2olhou) · 2 = colheita · 3 = o Espantalho · 4 = subir ao moinho · 5 = engrenagens paradas
//   6 = moinho ligado, subir pelas pontes (a2giros, a2luta) · 7 = o silo · 8 = contar para a Laysa · 9 = chegada em Evergard · 10 = tiro ao alvo
//   11 = justa · 12 = a taça · 13 = o Cavaleiro Oco · 14 = o relógio achado, voltar · 15 = contar para a Dalila · 16 = terminado (a2fim)
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, M = VA.missoes, C2 = (VA.c2 = VA.c2 || {});
  const { fl, curto, objetivo } = VA.cap34, N = (id) => (cena) => C2.cenas[id](cena || VA.cena);
  const DAL = (t, op) => F('recepcionista', 'Dalila', t, op), LAY = (t, op) => F('laysa', 'Laysa', t, op), JUCA = (t, op) => F('juca', 'Juca', t, op), OTTO = (t, op) => F('otto', 'Rei Otto', t, op), BAS = (t, op) => F('bastos', 'Capitão Bastos', t, op);
  const diz = (...l) => VA.ui.falar(l.filter(Boolean)), nCel = () => VA.estado.classe === 'paladina', on = () => !!(fl().prologo && fl().a1fim), p2 = () => (fl().a2fim ? 99 : fl().a2 || 0);
  // do começo do capítulo até a volta, o grupo está na estrada: ninguém fica nos lugares de sempre
  VA.grupoLonge = (est) => { const f = est && est.flags; return !!(f && !f.a2fim && f.a2 >= 1 && f.a2 <= 14); };
  H.MAPAS34.push('serpiah', 'moinho', 'moinho2', 'evergard');

  // ---------- objetivos, lugar no mapa e alertas ----------
  const objAntes = H.objetivoCap2;
  H.objetivoCap2 = function () {
    const f = fl(), m = VA.cena && VA.cena.mapaId, p = f.a2 || 0; if (!on()) return objAntes();
    if (f.a2fim) return 'Aguarde o próximo capítulo. A guilda chama você';
    if (!p) return 'Chegou uma resposta de Serpiah. Fale com a Dalila, na guilda';
    const emS = m === 'serpiah', noM = m === 'moinho' || m === 'moinho2', emE = m === 'evergard';
    if (p <= 4 && !emS && !(p === 4 && noM)) return 'Volte para Serpiah';
    if (p === 1) return `Veja de perto quem está dormindo em pé (${Math.min(3, (f.a2olhou || []).length)}/3)`;
    if (p === 2) return 'Fale com o Juca, na beira do trigal, para começar a colheita';
    if (p === 3) return 'Enfrente o Espantalho, no meio do trigal';
    if (p === 4) return 'Suba até o Moinho Velho, no alto do morro';
    if (p <= 7 && !noM) return 'Entre no Moinho Velho, em Serpiah';
    if (p === 5) return 'Conserte as engrenagens, no painel do fundo do moinho';
    if (p === 6) return m === 'moinho' ? 'Suba a escada do moinho' : 'Puxe as alavancas para girar as pontes e subir';
    if (p === 7) return 'Olhe o silo, no alto do moinho';
    if (p === 8) return emS ? 'Conte tudo para a Laysa, embaixo do toldo' : 'Volte para Serpiah e conte tudo para a Laysa';
    if (p <= 14 && !emE) return p === 9 ? 'Siga para Evergard, de carroça ou pelo mapa' : 'Volte para Evergard';
    if (p === 9) return nCel() ? 'Fale com o rei Otto, no palanque da arena' : 'Fale com a Celeste, na frente do palanque da arena';
    if (p === 10) return 'Fale com o arauto, na entrada da arena, para o tiro ao alvo';
    if (p === 11) return 'Fale com o arauto, na entrada da arena, para a justa';
    if (p === 12) return 'Fale com o arauto para receber o prêmio';
    if (p === 13) return 'Derrote o Cavaleiro Oco';
    if (p === 14) return 'Volte para a carroça, na entrada de Evergard';
    return 'Conte tudo para a Dalila, na Guilda Speratum';
  };
  M.lugares.unshift((f) => { if (!f.prologo || !f.a1fim || f.a2fim) return null; const p = f.a2 || 0; return !p || p === 15 ? 'taverna' : p <= 8 ? 'serpiah' : 'evergard'; });

  // ---------- guilda e Riverwood enquanto o grupo viaja ----------
  const guildaAntes = VA.mapas.guilda;
  VA.mapas.guilda = (est) => { const d = guildaAntes(est); if (VA.grupoLonge(est)) d.npcs = d.npcs.filter((n) => !VA.CLASSES[n.id]); return d; };
  const riverAntes = VA.mapas.riverwood;
  VA.mapas.riverwood = (est) => { const d = riverAntes(est); if (VA.grupoLonge(est)) d.npcs = d.npcs.filter((n) => n.id !== 'laysa'); return d; };
  const recAntes = H.falas.recepcionista;
  H.falas.recepcionista = async function (cena) {
    const f = fl(); cena = cena || VA.cena; if (!on()) return recAntes(cena);
    if (!f.a2) return N('comeco')(cena); if (f.a2 === 15) return N('fim')(cena);
    if (!f.a2fim) return diz(DAL(f.a2 <= 8 ? 'Você já voltou de Serpiah? Não? Então vai. Aquela vila precisa de alguém acordado.' : 'O rei é um menino, {nome}. Cuidem dele. E tragam uma lembrancinha de Evergard.'));
    const v = await diz(DAL('Oi, {nome}. O relógio está guardado na gaveta. Às vezes ele treme. Precisa de alguma coisa?', [{ t: 'Tem missão nova?', v: 2 }, { t: 'O que tem na guilda?', v: 1 }, { t: 'Só passando', v: 0 }]));
    if (v === 2) return diz(DAL('Ainda não. Estou procurando quem conheça o caminho até Chronos. Pouca gente vai lá. Menos gente ainda volta na hora certa.'), DAL('No quadro tem os papéis de cada um de vocês, se quiser aproveitar o tempo.'));
    if (v === 1) return diz(DAL('A porta do meio dá no pátio de treino. A escada leva aos quartos. O bar é do Youssef, e ele não divide.'), DAL('Do meu lado fica a sala de descanso. Mais para baixo, o palco e o restaurante do Bastião. Ele sempre precisa de ajuda na cozinha.'));
    return diz(DAL('Se precisar, é só tocar o sininho. Uma vez.'));
  };
  const muralAntes = H.falas.g_mural;
  H.falas.g_mural = async function (cena) {
    const f = fl(); if (!on() || (f.hist && f.hist.id)) return muralAntes(cena);
    return diz(!f.a2 ? 'No lugar da missão principal tem um recado: "O corvo voltou de Serpiah. Venha falar comigo. Dalila."' : f.a2fim ? 'No lugar da missão principal tem um recado: "Descansem. A próxima viagem é para Chronos, e lá o tempo é esquisito. Dalila."' : 'No lugar da missão principal tem um recado: "Missão em andamento. Não mexam na minha caneta. Dalila."', 'Embaixo ficam os papéis com o nome de cada herói.');
  };
  const DEPOIS = {
    templario: 'Aquele menino cuidou da vila sozinho, por seis dias. Eu já conheci cavaleiros piores do que ele.', paladina: 'O rei me liberou por uns dias. Ele disse que dorme melhor sabendo que eu estou atrás de quem fez isso.',
    barbaro: 'Lutei com um boneco de palha e com uma armadura vazia. O próximo podia ter alguém dentro.', pirata: 'Um relógio que parou às três. Eu nunca gostei de três da manhã. Nada de bom acontece às três da manhã.', anao: 'Abri o relógio. Está inteiro. Não tem nada quebrado. Ele só não quer andar.',
  };
  const PRONTOS = { templario: 'A Dalila recebeu uma resposta. Ela está com cara de notícia ruim.', paladina: 'O rei quer que eu vá para Evergard hoje. Mas antes eu quero ouvir o que a Dalila tem para dizer.', barbaro: 'O corvo chegou de madrugada. Ele bicou a janela. Eu biquei de volta.', pirata: 'Corvo voltando com a carta fechada nunca é bom sinal. No mar é pior ainda: nem corvo volta.', anao: 'A Dalila tocou o sininho uma vez só. Quando ela toca baixo, é sério.' };
  // falas de quem está em cada lugar: [antes, depois]
  const LA = {
    serpiah: {
      templario: ['Estão todos respirando. Passei de porta em porta para ter certeza.', 'Cada um tem uma cama de palha agora. É pouco, mas é macio.'], barbaro: ['Gritei no ouvido desse aí. Três vezes. Ele nem coçou a orelha.', 'Cortamos tudo antes da chuva. Nada mal para um profeta.'],
      pirata: ['Uma vila inteira dormindo, com a porta aberta, e eu não peguei nada. Quero que alguém anote isso.', 'A roda da carroça estava torta. Já está boa. Ninguém agradeceu ainda.'], anao: ['Provei a água do poço. Está boa. Então não foi a água.', 'Moinho bonito. Tem cem anos e ainda aguenta mais cem. Quem fez isso sabia o que fazia.'],
    },
    evergard: {
      templario: ['Este cavalo já foi a doze torneios. Ele ganhou mais maçãs do que eu ganhei na vida.', 'O torneio acabou, mas os cavalos continuam querendo maçã.'], paladina: ['Eu não saio de perto do rei. O Troy também não. E ele não gostou daquele cavaleiro calado.', 'O rei acorda todo dia de manhã. Hoje em dia, isso já é uma vitória.'],
      barbaro: ['Não me deixaram entrar no torneio. Eu quebrei o boneco do teste. E a parede atrás do boneco.', 'Ano que vem me deixam entrar. Se eu pagar a parede.'], pirata: ['Apostei dez moedas em você. Não me olhe assim. Apostei em você, não contra você.', 'Ganhei a aposta! Já gastei tudo, mas ganhei.'],
      anao: ['Olhei a armadura de todo mundo. A daquele calado brilha até por dentro. Nem uma marca de suor. Isso não é normal.', 'Guardei uma placa da armadura. Vou descobrir quem bateu esse aço.'],
    },
  };
  const falaAntes = H.falaCap2;
  H.falaCap2 = function (c) {
    const f = fl(), m = VA.cena && VA.cena.mapaId, p = p2(); if (!on()) return falaAntes(c);
    if (m === 'evergard' && c === 'paladina' && p === 9) return N('rei')();
    if (LA[m] && LA[m][c]) return diz(F(c, curto(c), LA[m][c][m === 'serpiah' ? (p >= 4 ? 1 : 0) : p >= 14 ? 1 : 0]));
    const L = m !== 'guilda' ? null : f.a2fim ? DEPOIS : !f.a2 ? PRONTOS : f.a2 === 15 ? { ...DEPOIS, paladina: 'Vamos falar com a Dalila. Ela precisa ver esse relógio.' } : null; return L && L[c] ? diz(F(c, curto(c), L[c])) : falaAntes(c);
  };
  const youAntes = H.youssefCap2;
  H.youssefCap2 = function (cena) { const f = fl(); if (!on() || !f.a2) return youAntes(cena); return diz(F('youssef', 'Youssef', f.a2fim ? 'Você quer falar do relógio. Eu sei. Hoje não. Hoje eu preciso lavar uns copos.' : f.a2 === 15 ? 'Que bom ver vocês inteiros. A Dalila está esperando no balcão.' : 'Pão de Serpiah... Eu servi desse pão a vida toda. Joguei tudo fora ontem.')); };

  // ---------- Serpiah ----------
  const falas = {
    juca() {
      const p = p2(); if (p === 2) return N('colheita')();
      return diz(JUCA(p === 3 ? 'Cuidado com o Seu Palha!' : p <= 7 ? 'O Seu Abel, o moleiro, está lá em cima. Ele ronca alto. Se você ouvir um ronco, é ele.' : p === 8 ? 'Fala com a Laysa. Ela está ali, embaixo do toldo.' : p === 99 ? 'Hoje eu contei para eles a história do Cavaleiro Oco. A Dona Cota sorriu. Eu vi!' : 'Eu cuido deles. Vocês cuidam do rei. Combinado?'));
    },
    laysa2() { const p = p2(); if (p === 8) return N('rastro')(); return diz(LAY(p === 1 ? 'Eles não estão doentes. É o mesmo sono da guilda. Olhe bem para as mãos deles, {nome}. Me diga o que você vê.' : p <= 3 ? 'Primeiro o trigo. Sem ele, esta vila não passa o inverno.' : p <= 7 ? 'Eu fico com quem dorme. O grão com névoa veio do moinho. Procure lá em cima.' : 'Eles cantam mais baixo quando estão cobertos. Pode ir, {nome}. Eu cuido daqui.')); },
    casa: () => diz(p2() === 99 || p2() >= 4 ? 'Você bate na porta por costume. Quem mora aqui dorme lá fora, embaixo do toldo.' : 'Você bate. Ninguém responde. Pela janela, dá para ver a mesa posta e a sopa fria.'),
    padaria: () => diz('Os pães estão na janela há dias, e nenhum ficou duro. Isso não é normal.', p2() >= 4 ? 'Alguém já colou um papel por cima, com letra de criança: "NÃO COMA. DÁ SONO."' : null),
    celeiro: () => diz(p2() >= 3 ? 'O celeiro está cheio de trigo novo. Vai dar para o inverno inteiro.' : 'O celeiro está quase vazio. O trigo do ano ainda está todo no campo.'),
    poco: () => diz('A água do poço está limpa. Lá no fundo, dá para ver um pedaço do céu.'),
    placa: () => diz('Na placa tem uma serpente enrolada numa espiga de trigo.', '"SERPIAH. Aqui o pão é bom e a conversa é longa."'),
    espantalho: () => diz(p2() === 99 ? 'Um espantalho novinho. No bolso tem um bilhete: "Seu Palha 2. Este é bonzinho. Juca."' : 'Um espantalho com roupa remendada. Alguém costurou nele um sorriso torto.', p2() === 99 ? null : 'Nenhum corvo chega perto. Nem do trigo, nem dele.'),
    carroca() {
      const p = p2(); if (p < 9) return diz(p === 8 ? 'A carroça está pronta para a viagem. Antes, conte tudo para a Laysa.' : 'A carroça que trouxe vocês até aqui. Dentro dela tem cobertor, corda e meia maçã.');
      return diz({ t: 'A carroça está pronta. Para onde?', op: [{ t: 'Evergard', v: 'e' }, { t: 'Ficar aqui', v: 0 }] }).then((v) => { if (v === 'e') VA.cena.irPara('evergard', 'oeste'); });
    },
    moinho() { const p = p2(), f = fl(); if (p < 4) { VA.sfx('negado'); return diz('A porta do moinho está trancada. As pás estão paradas, mesmo com vento.'); } if (p === 4) { f.a2 = 5; VA.salvar(); } VA.sfx('porta'); VA.cena.irPara('moinho', 'porta'); return null; },
    // ---------- moinho ----------
    painel() { const p = p2(); return p === 5 ? N('painel')() : diz('As engrenagens giram sem parar, cada uma no seu lugar. Dá até orgulho.'); },
    mo: () => diz(p2() >= 6 ? 'A pedra gira devagar e esmaga o que sobrou de grão. O chão treme um pouquinho.' : 'Duas pedras enormes, uma em cima da outra. É aqui que o grão vira farinha. Agora está tudo parado.'),
    silo: () => diz('Grão bom, amarelinho. Este ainda não passou pela névoa.'),
    subir() { if (p2() < 6) { VA.sfx('negado'); return diz('A escada está presa por uma corrente, e a corrente está presa nas engrenagens. Elas precisam girar para soltar.'); } VA.sfx('escada'); VA.cena.irPara('moinho2', 'escada'); return null; },
    descer() { VA.sfx('escada'); VA.cena.irPara('moinho', 'escada'); return null; },
    silo2: () => (p2() === 7 ? N('silo')() : diz('O silo está cheio de grão roxo. Ele brilha no escuro.')),
    sacorei: () => diz('Sacos de farinha com uma coroa pintada. É a marca de Evergard, a cidade do rei.'),
    abel: () => diz('O moleiro dorme na palha, abraçado num saco vazio. O ronco dele tem três notas.'),
    // ---------- Evergard ----------
    otto() { const p = p2(); if (p === 9) return N('rei')(); return diz(OTTO(p < 13 ? 'Eu treinei o discurso no espelho. O espelho também ficou com sono. Boa sorte, {nome}!' : p === 14 ? 'Podem ir. Eu tenho o Bastos, a Celeste e um medo muito saudável de taças.' : fl().a2bebeu ? 'Ninguém nunca bebeu veneno por mim. Eu nem sei que presente se dá para isso.' : 'Mandei consertar a taça do meu bisavô. Ficou um amassado. Eu pedi para deixar.')); },
    bastos() { const p = p2(); return p === 9 ? N('rei')() : diz(BAS(p < 13 ? 'Mandei provar cada garrafa da festa. Os guardas nunca trabalharam tão felizes.' : 'Dobrei a guarda, troquei as fechaduras e provei a sopa. Três vezes. Era boa.')); },
    arauto() { const p = p2(); if (p === 10) return N('alvo')(); if (p === 11) return N('justa')(); if (p === 12) return N('taca')(); return diz(F('arauto', 'Arauto', p === 9 ? 'OUÇAM TODOS! As inscrições do torneio... estão abertas. Desculpe. Eu só sei falar assim.' : 'E O TORNEIO TERMINOU! Vocês podem parar de aplaudir. Não? Tudo bem, eu espero.')); },
    isolda: () => diz(F('isolda', 'Dama Isolda', p2() < 12 ? 'Ganhei este torneio três vezes. Eu perco com elegância também, mas ninguém nunca viu.' : 'Agora já viram. Você mereceu, {nome}. No ano que vem eu quero de volta.')),
    godo: () => diz(F('godo', 'Sir Godofredo', p2() < 12 ? 'O meu cavalo se chama Trovão. Ele tem medo de trovão. A gente não fala sobre isso.' : 'Caí do cavalo na frente do rei! Todo mundo aplaudiu. Acho que foi o meu melhor ano.')),
    calado: () => diz('O cavaleiro não responde. Ele nem vira a cabeça.', 'Você chega mais perto. Não dá para ouvir ninguém respirando dentro do elmo.'),
    castelo: () => diz('O portão do castelo está fechado. Hoje a cidade inteira está na arena.'), fonte: () => diz('A água da fonte sobe, brinca com a luz e cai de novo. No fundo tem moedas e um botão de casaco.'),
    casae: () => diz('Você bate na porta. Lá de dentro, alguém grita: "Fomos ver o torneio!"'), banca: () => diz(p2() < 9 ? 'A banca está cheia.' : 'Tem joia, seda de todas as cores e perfume. No vidro mais caro tem a cara do rei. O nariz dele saiu grande demais.'),
    tenda0: () => diz('A tenda vermelha do Sir Godofredo. Tem cheiro de ensopado e uma capa secando.'), tenda1: () => diz('Na tenda azul, os escudeiros engraxam botas e discutem quem vai ganhar.'), tenda2: () => diz('A tenda verde da Dama Isolda. Três fitas de campeã estão penduradas na entrada.'), tenda3: () => diz(p2() < 13 ? 'A tenda roxa do cavaleiro calado. Não tem cama, nem comida, nem roupa. Só um banco vazio.' : 'A tenda roxa está vazia. Sempre esteve.'),
    cavalo: () => diz('O cavalo cheira a sua mão. Você não tem maçã. Ele perde o interesse.'), carroca2() { const p = p2(); return p === 14 ? N('volta')() : p === 99 ? diz({ t: 'A carroça está pronta. Para onde?', op: [{ t: 'Serpiah', v: 's' }, { t: 'Ficar aqui', v: 0 }] }).then((v) => { if (v === 's') VA.cena.irPara('serpiah', 'oeste'); }) : diz('A carroça descansa na entrada da cidade. As rodas também merecem.'); },
    guarda: () => diz(F('guarda', 'Guarda', 'Hoje só entra no castelo quem tem convite. Eu não tenho. Eu nem posso entrar.')),
    povo0: () => diz(F('mercador', 'Feirante', 'Torneio é a melhor época do ano! Vendi trinta bandeirinhas e duas para a mesma pessoa.')), povo1: () => diz('"O rei tem só dezenove anos", alguém comenta. "Mas ele pede desculpa quando erra. O pai dele nunca pediu."'), povo2: () => diz(F('crianca1', 'Criança', 'Eu sou a Dama Isolda e ele é o Sir Godofredo! Ele sempre cai primeiro!')),
    povo3: () => diz(F('menestrel', 'Menestrel', 'Eu tinha uma música linda para hoje. Esqueci uma nota hoje cedo. Logo a última!')), povo4: () => diz(F('florista', 'Florista', 'Jogue uma flor para quem ganhar e duas para quem perder. Quem perde precisa mais.')), povo5: () => diz(F('arqueira', 'Arqueira', 'Quer um conselho? Olhe a bandeirinha antes de soltar. O vento manda mais do que o braço.')),
  };
  Object.entries(falas).forEach(([k, fn]) => { H.falas['a2_' + k] = fn; });
  // quem dorme em pé: olhar três já basta para o Juca aparecer
  const SONO = {
    cota: ['A padeira parou na frente da padaria, com um pão na mão. O pão tem uma mordida.', 'Ela ronca baixinho. São três notas, e depois um silêncio.'], ceifeira: ['Ela dormiu no meio de um passo, na beira do trigal. O chapéu nem caiu.', 'No bolso do avental tem um pão, com uma mordida.'], lavrador: ['Ele parou com a mão no chapéu, como quem ia dizer bom dia.', 'Na outra mão, um pão mordido.'],
    vovo: ['Uma vovó parou no caminho do poço. O balde ainda está no braço dela.', 'Dentro do balde tem meio pão, enrolado num pano.'], moca: ['Ela estava saindo de casa. Um pé já está no degrau de baixo.', 'Ela segura um pão mordido, com manteiga e tudo.'], homem: ['Ele dormiu contando moedas. As moedas estão no chão, em volta do pé dele.', 'Ele comprou um pão. E já tinha comido a metade.'],
  };
  Object.keys(SONO).forEach((id, i) => { H.falas['a2_dorme_' + id] = () => C2.cenas.dorme(VA.cena, id, i, SONO[id]); });
  ['A Dona Cota está bem coberta. As mãos dela ainda se mexem, como se fizessem massa.', 'A Marta dorme de lado. Alguém tirou o chapéu dela e pôs embaixo da cabeça.', 'O lavrador dorme com a mão levantada. Uma hora ele vai terminar aquele bom dia.', 'A vovó dorme sorrindo. O Juca diz que ela está ouvindo as histórias dele.', 'Ela dorme encolhida, com a manta até o nariz.', 'Alguém juntou as moedas dele numa caneca. Estão todas ali.'].forEach((t, i) => { H.falas['a2_cama' + i] = () => diz(t); });
  [0, 1, 2].forEach((i) => { H.falas['a2_alavanca' + i] = () => C2.cenas.alavanca(VA.cena, i); });

  // ---------- entrar nos mapas e gatilhos ----------
  const entrarAntes = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    const f = fl(), id = cena.mapaId, meu = /^(serpiah|moinho2?|evergard)$/.test(id); if (!on() || !meu) return entrarAntes(cena);
    Object.assign(cena, { lutando: false, contando: false, luta34: null, levantando34: false, avisos34: [], orbes34: [], protegido34: 0 }); VA.ui.chefe(null); C2.vivo(cena);
    if (C2.segura) return true; objetivo(); const roda = (q) => { cena.contando = true; Promise.resolve(N(q)(cena)).finally(() => { cena.contando = false; }); };
    if (id === 'serpiah') { if (f.a2 === 1 && !f.a2cheg) roda('chegada'); else if (f.a2 === 3) roda('espantalho'); }
    if (id === 'evergard') { if (f.a2 === 9 && !f.a2cheg2) roda('evergard'); else if (f.a2 === 13) roda('oco'); }
    return true;
  };
  const evAntes = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    if (!/^a2_/.test(id)) return evAntes(cena, id); const f = fl(); if (cena.emCena || cena.travado || cena.luta34 || cena.contando || cena.saindo) return true;
    const conta = (q) => { cena.contando = true; Promise.resolve(q).finally(() => { cena.contando = false; }); };
    if (id === 'a2_oeste' || id === 'a2_oeste2') { if (cena.time.now > (cena.semSaida || 0)) conta(C2.cenas.saida(cena)); }
    else if (id === 'a2_campo' && f.a2 <= 2 && !f.a2fim && cena.time.now > (cena.semTrigo || 0)) { cena.semTrigo = cena.time.now + 9000; VA.ui.aviso('O trigo está alto e maduro'); }
    else if (/^a2_sala/.test(id) && f.a2 === 6) { const n = +id.slice(-1); if (n === 3) conta(C2.cenas.topo(cena)); else if (!(f.a2luta || []).includes(n)) conta(C2.cenas.sala(cena, n)); }
    return true;
  };

  // ---------- páginas do Diário ----------
  const L = VA.lore, D = VA.desenho, { R, circulo, elipse, linha } = D, W = 120, Hh = 64, foto = (g, k, x, y) => { const s = VA.arte.objetos[k]; if (s) g.drawImage(s, Math.round(x - s.width / 2), y - s.height); }, gente = (g, c, x, y) => { const s = VA.arte.chars[c], m = VA.dims(c); if (s) g.drawImage(s, 0, 0, m.fw, m.fh, Math.round(x - m.fw / 2), Math.round(y - m.pes), m.fw, m.fh); };
  Object.assign(L.ARTES, {
    a2_vila(g) { L.ceu(g, '#5a6a9a', '#d8b48a'); R(g, '#a88a3c', 0, 46, W, 18); for (let i = 0; i < 24; i++) foto(g, 'c2_trigo' + (i % 2), i * 11 - 60 + (i > 12 ? 4 : 0), i > 12 ? 66 : 54); ['cota', 'lavrador', 'ceifeira'].forEach((c, i) => gente(g, c, 34 + i * 27, 58)); [[42, 24], [70, 22], [96, 25]].forEach(([x, y]) => { R(g, '#e8dcff', x, y, 5, 1); R(g, '#e8dcff', x + 2, y + 1, 1, 1); R(g, '#e8dcff', x + 1, y + 2, 1, 1); R(g, '#e8dcff', x, y + 3, 5, 1); }); },
    a2_grao(g) { L.ceu(g, '#1c1428', '#4a3048'); foto(g, 'c2_silo1', 60, 92); [[18, 60], [102, 60]].forEach(([x, y]) => foto(g, 'c2_sacorei', x, y)); },
    a2_oco(g) { L.ceu(g, '#3a2a5a', '#d88a6a'); R(g, '#b49a6a', 0, 50, W, 14); foto(g, 'c2_band', 14, 62); foto(g, 'c2_band_2', 104, 62); const s = VA.arte34.tiras.hp_oco[0]; g.drawImage(s, 0, 0, 124, 122, 22, -20, 84, 83); },
    a2_relogio(g) { L.ceu(g, '#101430', '#34406a'); L.estrelas(g, 50, 9); circulo(g, 60, 33, 25, '#7a4a1c'); circulo(g, 60, 33, 23, '#d49a34'); circulo(g, 60, 33, 19, '#f8f0dc'); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; R(g, '#5a4a3a', Math.round(60 + Math.cos(a) * 16) - 1, Math.round(33 + Math.sin(a) * 16) - 1, 2, 2); } [0, 1].forEach((i) => { linha(g, 60, 33 + i, 72, 33 + i, '#2a1c2c'); linha(g, 60 + i, 33, 60 + i, 19, '#2a1c2c'); }); elipse(g, 60, 33, 2, 2, '#c8544c'); },
  });
  const pag = (grupo, titulo, arte, texto) => ({ grupo, titulo, arte, texto, etapa: 'Ato I' });
  Object.assign(L.PAGINAS, {
    a2_vila: pag('lugares', 'Serpiah', 'a2_vila', ['A vila do trigo. A marca dela é uma serpente enrolada numa espiga. Dizem que a serpente espanta os ratos e a espiga chama as visitas.', 'Um dia, no meio da colheita, todo mundo dormiu em pé. Só o Juca ficou acordado, porque ele não pode comer pão.', 'O grupo colheu o trigo antes da chuva. Quem dorme agora tem cama, manta e alguém que conta histórias.']),
    a2_grao: pag('mundo', 'O grão com névoa', 'a2_grao', ['No alto do Moinho Velho, alguém misturou névoa no grão. Quem come o pão feito com ele dorme.', 'O moleiro, Seu Abel, falou dormindo. Um homem de voz bonita pagou por quarenta sacos de farinha para a festa do rei.', 'Junto dos sacos tinha um bilhete: "O rei primeiro. O resto dorme depois."']),
    a2_oco: pag('lugares', 'O torneio de Evergard', 'a2_oco', ['Todo ano, os melhores cavaleiros disputam a taça do rei. No fim, o vencedor e o rei bebem dela, juntos.', 'Este ano a taça tinha veneno de sono, e um dos cavaleiros não tinha ninguém dentro. Era só aço e névoa.', 'O Cavaleiro Oco caiu na arena, na frente de todo mundo. O rei Otto continua acordado.']),
    a2_relogio: pag('mundo', 'O relógio parado', 'a2_relogio', ['Dentro da armadura vazia estava um relógio de bolso, parado às três horas. Atrás dele está escrito: Chronos.', 'O Capitão Bastos conta que, em Chronos, todos os relógios pararam na mesma hora, há trinta anos. Às três da manhã.', 'O Youssef ficou pálido quando viu. A Isadora tinha um igual.']),
  });
})();
