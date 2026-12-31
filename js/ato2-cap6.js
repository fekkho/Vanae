// VANAE — Ato II, Capítulo 6: A terra sem nome. Aqui ficam os passos, os objetivos e as falas curtas.
// As cenas estão em js/cap6-cenas.js, os mapas em js/cap6-mapas.js, o minigame em js/cap6-jogos.js, a luta em js/cap6-luta.js e os desenhos em js/cap6-arte.js e js/cap6-ruinas.js (ruínas e neblina).
// flags.a6: 0 = no bosque, falar com a Rubina · 1 = a névoa abriu, seguir a estrada · 2 = acampamento montado, entrar na vila · 3 = achar as seis coisas (a6obj; a6pad0 = a padeira apareceu; a6pad = recebeu a fôrma; a6pis = pistas do incêndio)
//   4 = a casa pequena (a6casa = já entrou; a6bon = pegou a boneca; ao sair acontece a cena da piada) · 5 = seguir o Troy na trilha (a6tri = marcas vistas) · 6 = a clareira · 7 = noite: tocar o sino, o chefe · 8 = a pedra (a6ped) e a noite no acampamento · 9 = terminado (a6fim)
// flags.a6prom = o que o herói prometeu para a mãe · flags.a6conf = o que disse para a Rubina · flags.rubina = quanto ela confia. A boneca (k6_boneca) volta num capítulo futuro: não pode ser vendida.
// flags.q_flor6: 1 = plantando (a6flor) · 2 = contar para a Rubina · 3 = feita
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, M = VA.missoes, C6 = (VA.c6 = VA.c6 || {}), C5 = VA.c5;
  const { fl, curto, objetivo, travar } = VA.cap34, N = (id, i) => () => C6.cenas[id](VA.cena, i), P = (n, t) => (x, op) => F(n, t, x, op);
  const DAL = P('recepcionista', 'Dalila'), diz = (...l) => VA.ui.falar(l.filter(Boolean));
  const hist = () => fl().hist && fl().hist.id, on = () => !!(fl().prologo && fl().a5fim), p6 = () => (fl().a6fim ? 99 : fl().a6 || 0), MEUS = /^(mata6|vila6|casinha6|clareira6)$/, meu = (id) => MEUS.test(id) || (id === 'bosque5' && p6() >= 1);
  H.MAPAS34.push('mata6', 'vila6', 'casinha6', 'clareira6');

  // ---------- objetivos e lugar no mapa ----------
  const objAntes = H.objetivoCap2;
  H.objetivoCap2 = function () {
    const f = fl(), m = VA.cena && VA.cena.mapaId, p = p6(); if (!on()) return objAntes();
    if (p === 99) return f.q_flor6 === 1 ? `Aguarde o próximo capítulo. Flores sem nome: plante nas portas (${(f.a6flor || []).length}/5)` : 'Aguarde o próximo capítulo: a caravana para Carion';
    if (!p) return m === 'bosque5' ? 'Fale com a Rubina, no acampamento do bosque' : /^(guilda|tryburg)$/.test(m) ? 'Fale com a Dalila para voltar ao bosque' : 'Volte para o Bosque de Njark, depois de Abadir';
    if (p === 1) return m === 'bosque5' ? 'Siga a estrada, à direita. A névoa abriu' : m === 'mata6' ? 'Siga pela Estrada Velha, para a esquerda' : 'Volte para o Bosque de Njark e siga a estrada, à direita';
    if (m === 'casinha6') return f.a6bon ? 'Saia da casa e volte para o grupo' : 'Olhe a cama, no canto arrumado'; if (p === 2) return m === 'mata6' ? 'Passe pelo portão da vila, no fim da estrada' : 'Volte para o acampamento, na Estrada Velha';
    if (m === 'clareira6' && p === 6) return 'Fale com a Rubina'; if (m === 'clareira6' && p === 5) return `Siga o Troy pela trilha. Ele para onde acha uma marca da Rubina (${f.a6tri || 0}/3)`; if (m !== 'vila6') return p === 8 && f.a6ped ? (m === 'mata6' ? 'Fique perto do fogo' : 'Volte para o acampamento, na Estrada Velha') : m === 'clareira6' ? 'Volte para a vila, ao sul' : m === 'mata6' ? 'Volte para a vila, pelo portão' : 'Volte para a vila, no fim da Estrada Velha';
    if (p === 3) { const l = f.a6obj || [], n = (f.a6pis || []).length; if (f.a6pad0 && !f.a6pad) return 'Entregue a fôrma de estrela para a padeira, na frente da padaria'; return `Descubra o que aconteceu aqui. Coisas dos moradores: ${l.length}/6${n < 5 ? `. Pistas do incêndio: ${n}/5` : ''}`; }
    if (p === 4) return 'Entre na casa pequena, à esquerda, onde o Troy parou'; if (p === 5 || p === 6) return 'Siga pela trilha ao norte da praça, atrás da Rubina'; if (p === 7) return 'Toque o sino, no alto da praça'; return 'Volte para o acampamento, na Estrada Velha';
  };
  M.lugares.unshift((f) => { if (!f.prologo || !f.a5fim || f.a6fim) return null; const p = f.a6 || 0; return p < 1 ? 'bosque5' : p < 3 ? 'mata6' : p === 8 && f.a6ped ? 'mata6' : 'vila6'; });

  // ---------- guilda: o herói pode visitar; o grupo continua do outro lado do mar ----------
  const recAntes = H.falas.recepcionista;
  H.falas.recepcionista = async function (cena) {
    const p = p6(); if (!on() || hist()) return recAntes(cena); if (!p) return recAntes(cena);
    if (p < 99) { const v = await diz(DAL('Sem os outros? Está tudo bem? A Filó está com o barco no cais, se quiser voltar.', [{ t: 'Voltar para o acampamento', v: 1 }, { t: 'Ainda não', v: 0 }])); return v === 1 ? C6.cenas.retorna(VA.cena) : null; }
    const v = await diz(DAL('Oi, {nome}! Deixei um espaço em branco no mapa. Quando alguém souber o nome, eu escrevo. Precisa de alguma coisa?', [{ t: 'Voltar para o acampamento', v: 3 }, { t: 'O que vem agora?', v: 2 }, { t: 'Contar mais da vila', v: 1 }, { t: 'Só passando', v: 0 }]));
    if (v === 3) return C6.cenas.retorna(VA.cena); if (v === 2) return diz(DAL('O segundo pedaço da espada, em Carion. A caravana chega em poucos dias. Até lá, descansem.')); if (v === 1) return diz(DAL('Uma escola. Uma padaria. ...Alguém devia ter ido lá antes de nós.'), DAL('Vou contar para o Youssef. Hoje a gente acende uma vela na janela.')); return diz(DAL('Se precisar, é só tocar o sininho. Uma vez.'));
  };
  const muralAntes = H.falas.g_mural;
  H.falas.g_mural = async function (cena) { const p = p6(); if (!on() || hist() || !p) return muralAntes(cena); return diz('No lugar da missão principal tem um recado: ' + (p < 99 ? '"Todos na Estrada Velha. O corvo está cansado. Mandem cartas curtas. Dalila."' : '"Se alguém já morou no oeste, depois de Abadir, fale comigo. É importante. Dalila."'), 'Embaixo ficam os papéis com o nome de cada herói.'); };
  const youAntes = H.youssefCap2;
  H.youssefCap2 = function (cena) { if (!on() || !p6()) return youAntes(cena); const y = (t) => F('youssef', 'Youssef', t); return diz(y(p6() === 99 ? 'A Dalila me contou da vila. Hoje fiz um pão a mais. Ficou na janela, do lado da vela.' : 'Meio dia de estrada com a comida do Ragnar? Leva este pão. Leva dois.')); };

  // ---------- os companheiros ----------
  const LA = {
    mata6: (p) => (p < 2 ? { templario: 'Ela anda na frente. E não olha para os lados. Repare.', barbaro: 'A baixinha anda rápido! E olha o tamanho do passo dela. Parece um pato bravo.', anao: 'Pedra boa no chão. Esta estrada já foi importante.', paladina: 'O Troy anda do lado da Rubina hoje. Foi ele que escolheu.', pirata: 'Mata fechada, estrada vazia. Eu já assaltei gente em lugar melhor. Brincadeira. Mais ou menos.' }
      : p === 2 ? { templario: 'Queremos saber duas coisas: quem queimou este lugar, e por quê.', barbaro: 'A panela está no fogo! Vai entrando! Eu mexo e já vou!', anao: 'Mato por cima, pedra por baixo. Aqui tinha rua.', paladina: 'O Troy não quer deixar a Rubina sozinha. Eu também não.', pirata: 'Ela sabe mais do que fala. Mas não me parece mentira. Parece machucado.' }
        : { templario: 'A pedra está de pé. É pouco. Mas é mais do que eles tinham.', barbaro: 'Pedi desculpa, está pedido! Agora posso perguntar se ela dorme em pé porque a cama é alta?', anao: 'A Rubina me perguntou como se levanta uma parede. Eu expliquei. Ela anotou.', paladina: 'O Troy dorme nos pés da Rubina agora. Ela finge que não percebeu.', pirata: 'Lugar sem nome, gente sem nome. Um dia alguém vai contar essa história direito.' }),
    vila6: (p) => (p === 3 || p === 4 ? { templario: 'Achou alguma coisa? Leve com cuidado. Era de alguém.', barbaro: 'Eu achei um prato inteiro. Pus de volta no lugar.', anao: 'O fogo começou em várias casas ao mesmo tempo. Isso não foi acidente.', paladina: 'O balanço não para de balançar. O Troy está olhando para ele faz tempo.', pirata: 'Mesa posta, copo cheio. Ninguém larga festa assim. Só se for para correr.' }
      : p === 5 ? { templario: 'A Celeste e o Troy estão na trilha, ao norte da praça. Nós vamos logo atrás.', barbaro: '...Vai lá. Ela não vai querer me ver primeiro.', anao: 'Eu escoro o que sobrou da parede e já vou.', paladina: 'O Troy já sentiu o cheiro dela. A trilha é para o norte.', pirata: 'Ela correu para dentro da vila. Quem tem medo de um lugar não corre para dentro dele. Pense nisso.' }
        : p === 7 ? { templario: 'Minha espada fica no chão. Hoje ela não serve.', barbaro: 'Eu estou quieto. Olha como eu estou quieto.', anao: 'Uma coisa de cada vez. A pessoa certa para a coisa certa.', paladina: 'Escute o que eles dizem. Sempre tem uma pista.', pirata: 'Na hora do grito, corra para quem já acordou. Orgulho não protege ninguém.' } : null),
  };
  const falaAntes = H.falaCap2;
  H.falaCap2 = function (c) { const m = VA.cena && VA.cena.mapaId; if (!on() || !LA[m]) return falaAntes(c); const l = LA[m](p6()); return l && l[c] ? diz(F(c, curto(c), l[c])) : falaAntes(c); };

  // ---------- falas curtas ----------
  const depois = () => p6() === 99, rubAntes = H.falas.a5_rubina;
  H.falas.a5_rubina = () => (on() && !p6() ? C6.cenas.comeco(VA.cena) : rubAntes());
  const falas = {
    rubina: N('rubina'), placa: () => diz('A placa da estrada. O nome foi raspado com uma faca, letra por letra.', depois() ? 'Alguém pendurou uma flor nela.' : null), fogo: N('fogo'), sino: N('sino'), casinha: N('casinha'), boneca: N('boneca'), sementes: N('sementes'),
    padaria: () => diz('Uma padaria. O forno e a chaminé ficaram de pé. A pá ainda está encostada nele.', depois() ? 'De manhã, dá para jurar que tem cheiro de pão.' : 'O forno ainda estava cheio quando o fogo chegou.'), escola: () => diz('A escola da vila. Só cabiam umas dez crianças.', 'Pela janela dá para ver as carteiras. Todas vazias. As crianças já tinham saído.'),
    ferraria: () => diz('A ferraria. O fogo levou o telhado, mas a bigorna nem se mexeu.', 'Tem quatro pregos na parede, para quatro ferraduras. Um está vazio.'), florista: () => diz('A casa de quem cuidava das flores. Era ela que enfeitava a vila para a festa.', depois() ? (fl().q_flor6 ? 'O mato em volta parece mais bonito agora.' : 'Na janela tem um saquinho com um papel amarrado.') : 'Os vasos quebraram todos. Só a flor-do-fogo nasceu no lugar.'),
    avo: () => diz(p6() >= 5 ? 'Metade da casa caiu. A cadeira da varanda continua no lugar.' : 'Uma casa com varanda, bem do lado do portão. Dali dava para ver todo mundo que entrava e saía.'), balanco: () => diz('Um balanço numa árvore que queimou e brotou de novo.', depois() ? 'Ele balança devagar, com o vento.' : 'Ele não para de balançar.'), poco: () => diz('O poço da vila. A corda arrebentou e o balde sumiu.', 'Tentaram apagar o fogo com a água daqui.'), banco: () => diz('Um banco de praça. A ponta queimou, mas ainda dá para sentar.'), cadeira: () => diz('A cadeira da varanda. O assento está gasto, bem no meio.'),
    portal: N('pista', 'portal'), mesa: N('pista', 'mesa'), marca: N('pista', 'marca'), carroca: N('pista', 'carroca'), esq1: N('pista', 'esq1'), padeiraf: N('padeira'),
    esq0: () => diz('Um esqueleto sentado, com um balde do lado.', 'Esta pessoa tentou apagar o fogo até o fim.'), esq2: () => diz('Um esqueleto caído na rua, com o braço esticado para o portão.', 'Faltava tão pouco.'), cao: () => diz('Um cachorro, na porta da casinha dele. Na coleira está escrito "Bolota".', 'Ele não saiu de perto de casa.'),
    tumulo0: () => diz('Aqui descansa quem tentou apagar o fogo.'), tumulo1: () => ((fl().a6pis || []).includes('esq1') ? diz('Duas pessoas, juntas. Ninguém separou.') : C6.cenas.pista(VA.cena, 'esq1', 1)), tumulo2: () => diz('Aqui descansa quem quase chegou no portão.'), tumulo3: () => diz('"Bolota. Bom cachorro." Foi o Troy que escolheu o lugar.'),
    tenda0: () => diz('Uma barraca de doces. O pano queimou, mas dá para ler: "Maçã do amor".'), tenda1: () => diz('Uma barraca de jogo. Tem três argolas no chão e uma garrafa em pé.', 'Ninguém ganhou o prêmio.'), tenda2: () => diz('Uma barraca de chapéus de palha. Só sobrou a forma de um deles, desenhada em cinza no balcão.'), tenda3: () => diz('Uma barraca de suco. Os copos derreteram e grudaram uns nos outros.'),
    bandeira: () => diz('Bandeirinhas de papel e pano. Cada uma tem o nome de uma criança.', 'O fogo comeu quase todas as letras.'), cruz: () => diz('O cemitério antigo da vila. As pedras têm flores e datas de muito tempo atrás.', depois() ? 'Agora os outros também têm uma pedra.' : 'Quem morreu no incêndio não ganhou nenhuma.'),
    trilha0: () => diz(C6.cenas.ACHOU[0][0].replace('O Troy para e late. Num', 'Num')), trilha1: () => diz('A marca de uma mão, queimada na casca da árvore. Ela brilha um pouco no escuro.'), trilha2: () => diz('Flor-do-fogo, bem no meio do caminho. O chão embaixo dela está morno.'),
    pedra: () => diz('"Aqui moravam uma padeira, uma professora, um ferreiro, um músico, uma avó que fazia tricô, um menino que era campeão de pião. E uma mãe."', '"Alguém lembra."', depois() ? 'Embaixo tem um espaço em branco, do tamanho de um nome.' : null), pedrona: () => diz(depois() ? 'A pedra da clareira. Tem um cobertor dobrado em cima dela.' : 'Uma pedra grande, coberta de musgo.'),
    camaq: () => (fl().a6bon ? diz('Uma cama pequena. A colcha foi remendada depois do fogo, com um pano de outra cor.', 'O lugar da boneca ainda está marcado no travesseiro.') : C6.cenas.boneca(VA.cena)), baunzinho: () => diz('Uma caixa de brinquedos queimada. Sobrou uma bola e um cavalo de pau sem cabeça.'), desenhos: () => diz('Três desenhos na parede: uma mulher de mãos dadas com uma menina, um sol e uma casa.', 'O canto de cada um queimou, bem onde ficava o nome.'),
    cadeirac: () => diz('Uma cadeira virada para a porta. No assento tem uma cesta de costura.', 'Tem um xale nas costas dela. Alguém passou muitas noites aqui.'), fogao: () => diz('O fogão da casa. Tem uma panela em cima, e nada dentro.'), riscos: () => diz('Um pedaço da porta, com três riscos. Alguém media a altura de uma criança.', 'O último risco é da altura do seu cinto. Depois dele, não tem mais nenhum.'),
  };
  Object.entries(falas).forEach(([k, fn]) => { H.falas['a6_' + k] = fn; });
  [0, 1, 2, 3, 4, 5].forEach((i) => { H.falas['a6_cava' + i] = N('cava', i); H.falas['a6_acha' + i] = N('acha', i); H.falas['a6_muda' + i] = N('muda', i); H.falas['a6_bau' + i] = N('bau', i); H.falas['a6_pega' + i] = () => { VA.lutas34.pega6(VA.cena, i); }; H.falas['a6_da' + i] = () => { VA.lutas34.entrega6(VA.cena, i); }; });

  // ---------- entrar nos mapas e gatilhos ----------
  const roda = (cena, q) => { cena.contando = true; Promise.resolve(C6.cenas[q](cena)).finally(() => { cena.contando = false; }); };
  const entrarAntes = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    const f = fl(), id = cena.mapaId, p = p6(); if (!on() || !meu(id)) return entrarAntes(cena);
    Object.assign(cena, { lutando: false, contando: false, trocando: false, luta34: null, levantando34: false, avisos34: [], orbes34: [], protegido34: 0, postas6: null, almas6: null, nuv6: null, lampada6: 0, nevoaL: null, dicaLuta: null }); VA.ui.chefe(null); if (id === 'bosque5') { C5.vivo(cena); if (cena.troy && VA.estado.classe !== 'paladina') cena.troy.sumido = true; }
    if (/^(mata6|vila6|casinha6|clareira6)$/.test(id)) { // jogo salvo antes da reforma: se o lugar virou parede, volta para a entrada
      const h = cena.player, s = Object.values(cena.def.spawns)[0]; if (!VA.lutas34.kit.cabe(cena, h.x, h.y) || !VA.grupo.rota(cena, h.x, h.y, s.x, s.y)) { h.setPosition(s.x, s.y).setDepth(s.y); h.body.reset(s.x, s.y); }
    }
    if (id === 'vila6' && p === 7) C5.segura || C6.cenas.poeCoisas(cena); if (C5.segura) return true; objetivo(); if (id === 'vila6' && p === 3 && f.a6pad0 && !f.a6pad) C6.cenas.nascePadeira(cena);
    const q = id === 'vila6' ? (p === 3 && !f.a6cheg ? 'chegada' : p === 3 && f.a6pad && (f.a6obj || []).length >= 6 ? 'acabou' : p === 3 && (f.a6obj || []).includes(0) && !f.a6pad0 ? 'retoma' : p === 4 && f.a6bon ? 'explode' : p === 8 && !f.a6ped ? 'pedra' : null) : id === 'casinha6' && p === 4 && !f.a6casa ? 'casa' : id === 'clareira6' && p === 5 ? 'rastro' : id === 'clareira6' && p === 6 ? 'clareira' : id === 'mata6' && p === 8 && f.a6ped ? 'vigia' : null; if (q) roda(cena, q); return true;
  };
  const evAntes = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    const f = fl(), p = p6(), solto = !(cena.emCena || cena.travado || cena.luta34 || cena.contando || cena.saindo); if (id === 'a5_lestebo' && on() && p >= 1) { if (solto) cena.irPara('mata6', 'leste'); return true; }
    if (!/^a6_/.test(id)) return evAntes(cena, id); if (!solto) return true; const conta = (q) => { cena.contando = true; Promise.resolve(q).finally(() => { cena.contando = false; }); }, C = C6.cenas;
    const volta = (x, y, ...t) => { if (cena.time.now < (cena.semSaida || 0)) return; cena.semSaida = cena.time.now + 2500; conta((async () => { travar(cena, true); await diz(...t); await cena.andarAte(cena.player, x === null ? cena.player.x : x, y === null ? cena.player.y : y, 90); travar(cena, false); })()); };
    if (id === 'a6_lestema') cena.irPara('bosque5', 'leste'); else if (id === 'a6_placaev') { if (p === 1) conta(C.placaev(cena)); }
    else if (id === 'a6_oestema') { if (p < 2) return true; if (p === 2) { f.a6 = 3; f.a6obj = f.a6obj || []; VA.salvar(); } cena.irPara('vila6', 'sul'); } else if (id === 'a6_sulvi') { if (p === 7) volta(null, 980, 'Do lado de fora só tem o acampamento vazio.', 'Eles estão esperando na praça. Toque o sino.'); else cena.irPara('mata6', 'oeste'); } else if (id === 'a6_saicasa') cena.irPara('vila6', 'casinha');
    else if (id === 'a6_rastro') { if (p < 5) volta(null, 292, 'A trilha entra na mata, para o norte.', p === 4 ? 'O Troy está na casa pequena, à esquerda da praça.' : 'Ainda tem o que achar na vila.'); else if (p === 7) volta(null, 292, 'O sino está esperando. Agora não é hora de ir embora.'); } else if (id === 'a6_nortevi') { if (p >= 5 && p !== 7) cena.irPara('clareira6', 'sul'); }
    else if (/^a6_tri\d$/.test(id)) { const i = +id.slice(-1); if (p === 5 && i === 3) conta(C.fimTrilha(cena)); else if (p === 5 && (f.a6tri || 0) === i) conta(C.trilha(cena, i)); } else if (id === 'a6_sulcl') cena.irPara('vila6', 'norte');
    return true;
  };

  VA.missoesSecundarias.push((f) => (f.q_flor6 === 1 || f.q_flor6 === 2 ? [{ nome: 'Flores sem nome', prog: `${(f.a6flor || []).length}/5`, passo: f.q_flor6 === 2 ? 'Conte para a Rubina, no acampamento da Estrada Velha.' : 'Plante as sementes nos canteiros vazios da vila: padaria, escola, ferraria, florista e a casa da avó, perto do portão.' }] : []));

  // ---------- páginas do Diário ----------
  const L = VA.lore, D = VA.desenho, { R, circulo, elipse } = D, W = 120, foto = (g, k, x, y, z) => { const s = VA.arte.objetos[k]; if (s) g.drawImage(s, Math.round(x - (s.width * (z || 1)) / 2), Math.round(y - s.height * (z || 1)), Math.round(s.width * (z || 1)), Math.round(s.height * (z || 1))); };
  Object.assign(L.ARTES, {
    a6_incendio(g) { L.ceu(g, '#1a1420', '#6e3a30'); R(g, '#2e2628', 0, 50, W, 14); foto(g, 'k6_portal', 60, 62, 0.42); foto(g, 'k6_marca', 102, 60, 0.55); foto(g, 'k6_mesa', 20, 62, 0.34); for (let i = 0; i < 26; i++) R(g, i % 3 ? '#e8643c' : '#ffcf78', (i * 47) % W, 8 + ((i * 29) % 40), 1, 1); },
    a6_vila(g) { L.ceu(g, '#4a5464', '#a8a6a0'); R(g, '#475044', 0, 48, W, 16); foto(g, 'k6_padaria', 28, 56, 0.42); foto(g, 'k6_escola', 92, 56, 0.42); [8, 50, 62, 114].forEach((x, i) => foto(g, 'k6_flor' + (i % 3), x, 63, 0.8)); },
    a6_boneca(g) { R(g, '#54403c', 0, 0, W, 64); R(g, '#34262a', 0, 50, W, 14); elipse(g, 60, 34, 34, 26, '#6c5248'); elipse(g, 60, 34, 26, 20, '#84685a'); foto(g, 'k6_boneca', 60, 56, 1.25); foto(g, 'k6_desenhos', 22, 34, 0.5); foto(g, 'k6_flor1', 104, 62, 1); },
    a6_ficaram(g) { L.ceu(g, '#0c0a24', '#342a5c'); L.estrelas(g, 20, 5); R(g, '#241e3c', 0, 54, W, 10); const t = VA.cena && VA.cena.textures; if (t && t.exists('hp_ficaram')) { const fr = t.get('hp_ficaram').get(0); g.drawImage(fr.source.image, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, 18, 0, 84, 63); } [14, 106].forEach((x) => { circulo(g, x, 54, 8, 'rgba(255,216,120,.25)'); circulo(g, x, 54, 4, 'rgba(255,240,190,.5)'); }); },
    a6_pedra(g) { L.ceu(g, '#8cc0d8', '#f8e4c0'); R(g, '#7c945a', 0, 48, W, 16); foto(g, 'k6_pedra1', 60, 62, 0.95); foto(g, 'k6_ferraria', 16, 54, 0.3); foto(g, 'k6_florista', 104, 54, 0.3); },
  });
  const pag = (grupo, titulo, arte, texto) => ({ grupo, titulo, arte, texto, etapa: 'Ato II' });
  Object.assign(L.PAGINAS, {
    a6_vila: pag('lugares', '??????', 'a6_vila', ['Uma vila queimada, no oeste de Njark. Alguém raspou o nome dela da placa e queimou o nome no mapa.', 'Nas ruínas cresce a flor-do-fogo, que só nasce onde já queimou.', 'Tinha padaria, escola e ferraria. No dia do fogo, a vila estava enfeitada para a Festa das Flores.']),
    a6_incendio: pag('mundo', 'O dia do fogo', 'a6_incendio', ['Era o dia da Festa das Flores. A mesa estava posta, e as barracas estavam abertas.', 'Homens de capuz trancaram o portão por fora e puseram fogo nas casas. Na parede, deixaram pintada a marca da Mão Negra.', 'Eles não queriam a vila. Queriam uma menina.']),
    a6_boneca: pag('mundo', 'A boneca de pano', 'a6_boneca', ['Estava em cima de uma cama arrumada, dentro de uma casa queimada.', 'É a mesma da visão de Chronos: a menina que o homem de capuz levou pela mão deixou a boneca cair no chão.', 'Alguém voltou depois do fogo, costurou a manga e ficou esperando.', 'A Rubina pediu para o herói guardar. Alguém pode querer de volta.']),
    a6_ficaram: pag('mundo', 'Os Que Ficaram', 'a6_ficaram', ['Quem vai embora sem se despedir às vezes não vai. Eles ficaram na praça, cada um procurando a sua coisa no escuro.', 'Bater neles só aumentava a dor. O herói devolveu a cada um o que era seu, e eles descansaram.', 'A última foi uma mãe. Ela pediu para entregar a boneca à filha.']),
    a6_pedra: pag('lugares', 'A pedra na praça', 'a6_pedra', ['O grupo não sabia o nome de ninguém. Então escreveu o que cada um fazia.', 'Embaixo ficou um espaço em branco, do tamanho de um nome.', 'Naquela manhã, a Rubina pôs um pé dentro da vila.']),
  });
})();
