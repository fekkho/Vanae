// VANAE — Ato I: O Sono. Capítulo 1: O quadro de avisos.
// flags.a1: 1 = os três pedidos da guilda (ratos, jantar e carroça, em qualquer ordem) · 2 = contar para a Dalila
//   3 = Laysa, em Riverwood · 4 = Bento, no Lago Espelho · 5 = a pedra-sino da estrela · 6 = voltar para a guilda
//   7 = Adega Funda · 8 = a carta do Elói · 9 = fim do capítulo (a1fim)
// outras: a1rato, a1janta, a1carroca (pedidos feitos) · a1ing (ingredientes) · a1pipas, a1ordem, a1queijo (Adega Funda)
// Mapa, inimigos e desenhos: js/adega.js. Cozinha: js/cozinha.js. Aba de missões: js/missoes.js.
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, M = VA.missoes;
  const { fl, curto, sou, travar, objetivo, fala, recompensa, camera, camVolta, curar, LAYSA, tirarAcao, sumir, heroi } = VA.cap34;
  const DAL = (t, op) => F('recepcionista', 'Dalila', t, op), BAS = (t, op) => F('cozinheiro', 'Bastião', t, op), BENTO = (t, op) => F('bento', 'Bento', t, op), YOU = (t, op) => F('youssef', 'Youssef', t, op);
  const jogando = (n) => fl().a1 === n;
  const ING = [['pão', 'com a Dona Rute, na padaria'], ['legumes', 'com o Seu Anselmo, na mercearia'], ['peixe', 'com o Remo, na peixaria de Riverwood']];
  const falta = (f) => ING.filter((_, i) => !f.a1ing.includes(i)).map(([c, q]) => `${c} (${q})`).join(', ');
  const feitos = (f) => [f.a1rato, f.a1janta, f.a1carroca].filter(Boolean).length;

  // ---------- objetivos, lugar no mapa e alertas (aparecem na aba Jornada) ----------
  const objAntes = H.objetivoCap2;
  H.objetivoCap2 = function () {
    const f = fl(), m = VA.cena && VA.cena.mapaId; if (!f.prologo) return objAntes();
    if (f.a1fim) return 'Aguarde o próximo capítulo. A guilda chama você';
    if (!f.a1) return 'Fale com a Dalila, na recepção da Guilda Speratum';
    if (f.a1 === 1) return `Cumpra os três pedidos da guilda, na ordem que quiser (${feitos(f)}/3)`;
    if (f.a1 === 2) return 'Volte à guilda e conte tudo para a Dalila';
    if (f.a1 === 3) return 'Fale com a Laysa, na torre de Riverwood';
    if (f.a1 === 4) return 'Fale com o Bento, no Lago Espelho';
    if (f.a1 === 5) return 'Toque a pedra-sino da estrela, na beira do Lago Espelho';
    if (f.a1 === 6) return 'Volte para a Guilda Speratum';
    if (f.a1 === 7) return m !== 'adega' ? 'Desça pelo alçapão do restaurante da guilda' : f.a1pipas ? 'Siga pelo túnel do norte até o fim' : 'Abra a grade da sala das pipas';
    return 'Volte e fale com a Dalila';
  };
  M.lugares.push((f) => {
    if (!f.prologo || f.a1fim) return null;
    if (f.a1 === 1) return !f.a1rato ? 'taverna' : !f.a1janta ? (f.a1ing && f.a1ing.length < 3 ? (f.a1ing.includes(0) && f.a1ing.includes(1) ? 'riverwood' : 'tryburg') : 'taverna') : !f.a1carroca ? 'estrada' : null;
    return f.a1 === 3 ? 'riverwood' : f.a1 === 4 || f.a1 === 5 ? 'lago' : 'taverna';
  });
  M.alertas.push((f) => (f.a1 !== 1 ? [] : [
    { t: 'Ratos no porão: desça pelo alçapão do restaurante da guilda', feito: f.a1rato },
    { t: !f.a1ing ? 'Jantar para cinquenta: fale com o Bastião, no restaurante da guilda' : f.a1ing.length < 3 ? `Jantar para cinquenta: busque ${falta(f)}` : 'Jantar para cinquenta: volte e cozinhe com o Bastião', feito: f.a1janta },
    { t: 'Carroça sumida: procure na Estrada da Floresta, depois do riacho', feito: f.a1carroca },
  ]));

  // ---------- quem dorme e não acorda ----------
  // [char, nome, x e y na guilda, descrição, já dorme?]
  const DORMEM = [
    ['mercador', 'O Novato', ...VA.alaGuilda.CAMAS[0], 'O Novato segura o papel do quadro com as duas mãos. Ele sorri. Você chama pelo nome, e ele não acorda.', (f) => f.a1rato],
    ['aldeao2', 'O lenhador do jantar', ...VA.alaGuilda.CAMAS[1], 'O lenhador caiu no sono no meio do jantar. Alguém limpou a sopa do rosto dele.', (f) => f.a1janta],
    ['nortenho3', 'O carroceiro', ...VA.alaGuilda.CAMAS[2], 'O carroceiro dorme com um grão de trigo preso na barba. O peito dele sobe e desce bem devagar.', (f) => f.a1carroca],
  ];
  function deitar(cena, char, x, y, acao) {
    const d = VA.dims(char), img = cena.add.image(x, y - 20 - (d.sobeDeitado || 0), 'char_' + char, 'deitado').setScale(d.esc || 1).setFlipY(true).setDepth(y - 12);
    const manta = cena.add.image(x, y + 1, 'a1_manta' + ({ aldeao2: 1, nortenho3: 2 }[char] || 0)).setOrigin(0.5, 1).setDepth(y - 11); img.once('destroy', () => manta.destroy());
    cena.tweens.add({ targets: img, scaleY: (d.esc || 1) * 1.05, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); // os três respiram juntos
    if (acao) cena.interativos = cena.interativos.filter((i) => !(i.acao === 'g_cama' && Math.abs(i.x - x) < 4)); if (acao) cena.interativos.push({ x, y: y - 4, raio: 20, acao, topo: y - 22, rotulo: 'Olhar' });
    const z = cena.time.addEvent({ delay: 1900, loop: true, callback: () => { if (img.active && !VA.ui.ocupado) VA.combate.flutuar(cena, img.x + 8, img.y - 14, 'z', '#d8c8ff'); } }); img.once('destroy', () => z.remove());
    return img;
  }
  DORMEM.forEach(([, , , , txt], i) => { H.falas['a1_dorme' + i] = () => VA.ui.falar([txt]); });

  // ---------- reunir gente para uma conversa: cada um vem andando, desviando dos móveis ----------
  // lugares: [[quem, x, y, para onde olha], ...]. "quem" é 'eu' ou o id do NPC. Quem não está no mapa é pulado.
  const acha = (cena, id) => (id === 'eu' ? cena.player : cena.npcs.find((n) => n.dados.id === id));
  function preparar(n) {
    if (n.antes34 || !n.dados) return; const d = n.dados;
    n.antes34 = { x: n.x, y: n.y, dir: n.dir, tarefa: d.tarefa, rota: d.rota }; n.reuniao = true; d.tarefa = null; d.rota = null; n.setVelocity(0, 0);
    if (n.ferr) n.ferr.setVisible(false); if (n.colPlayer) n.colPlayer.active = false;
  }
  const troyVai = (cena, n) => { const t = cena.troy; if (t && t.fixo34 && n.dados && n.dados.id === 'paladina') t.fixo34 = { x: n.x + (n.dir === 'right' ? -17 : 17), y: n.y + 3 }; };
  const parado = (cena, n, x, y, dir) => { n.setPosition(x, y).setDepth(y); n.body.reset(x, y); n.dir = dir; cena.parar(n); troyVai(cena, n); };
  function reunir(cena, lugares, jaLa) {
    return Promise.all(lugares.map(async ([id, x, y, dir], i) => {
      const n = acha(cena, id); if (!n || !n.active) return; preparar(n);
      if (!jaLa) { await VA.esperar(i * 110); await VA.grupo.andar(cena, n, x, y, 95); } if (n.active) parado(cena, n, x, y, dir);
    }));
  }
  // cada um volta para o seu lugar (ou para um lugar novo, em "novos")
  function voltar(cena, jaLa, novos) {
    return Promise.all(cena.npcs.filter((n) => n.antes34).map(async (n, i) => {
      const a = n.antes34, [x, y, dir] = (novos && novos[n.dados.id]) || [a.x, a.y, a.dir]; if (!jaLa) { await VA.esperar(i * 160); await VA.grupo.andar(cena, n, x, y, 80); }
      if (!n.active) return; parado(cena, n, x, y, dir); if (n.posto) { n.posto = { x, y }; n.postoDir = dir; } n.dados.tarefa = a.tarefa; n.dados.rota = a.rota; n.antes34 = null; n.reuniao = false;
      if (n.ferr) n.ferr.setVisible(true); if (n.colPlayer) n.colPlayer.active = !n.grupo;
    }));
  }
  VA.ato1 = { reunir, voltar, preparar, acha, olharPara: (c, a) => olharPara(c, a), deitar: (...a) => deitar(...a) }; // o capítulo 2 usa também
  const olharPara = (cena, alvo) => cena.npcs.concat(cena.player).forEach((n) => { if ((!n.antes34 && n !== cena.player) || n === alvo) return; const dx = alvo.x - n.x, dy = alvo.y - n.y; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; cena.parar(n); });

  // ---------- mapas: o que muda durante o capítulo ----------
  // enquanto você desce para a Adega Funda, o grupo guarda a sala de descanso
  const GUARDA = [[356, 168, 'right'], [356, 126, 'right'], [74, 176, 'up'], [134, 176, 'up']];
  const guardas = () => Object.fromEntries(H.companheiros().map((c, i) => [c, GUARDA[i]]));
  const guildaAntes = VA.mapas.guilda;
  VA.mapas.guilda = function (est) {
    const d = guildaAntes(est), f = est.flags; if (!f.prologo) return d;
    d.npcs = d.npcs.filter((n) => !(n.id === 'g_nov' && f.a1 >= 1) && !(n.id === 'g_p1' && f.a1janta));
    if (f.a1 === 7) { const g = guardas(); d.npcs.forEach((n) => { if (g[n.id]) [n.x, n.y, n.dir] = g[n.id]; }); } return d;
  };
  const CARROCA = [664, 346];
  const estradaAntes = VA.mapas.estrada;
  VA.mapas.estrada = function (est) {
    const d = estradaAntes(est), f = est.flags; if (!(f.prologo && f.a1 === 1 && !f.a1carroca)) return d;
    const [x, y] = CARROCA; d.objetos = d.objetos.filter((o) => Math.hypot(o.x - x, (o.y - y) * 0.8) > 62 && !(/arvore|pinho|carvalho|v_cog/.test(o.tex) && Math.abs(o.x - x) < 84 && o.y > y - 20 && o.y < y + 150));
    d.objetos.push({ tex: 'carroca', x, y, solido: [40, 8], acao: 'a1_carroca', raio: 26, rotulo: 'Olhar' }, { tex: 'a1_saco_r', x: x + 36, y: y + 12, solido: [14, 5] }, { tex: 'a1_saco', x: x - 34, y: y + 16, solido: [14, 5] }, { tex: 'a1_saco_r', x: x + 14, y: y + 24 }); return d;
  };

  // ---------- Dalila ----------
  const recAntes = H.falas.recepcionista;
  H.falas.recepcionista = async function (cena) {
    const f = fl(); cena = cena || VA.cena; if (!f.prologo) return recAntes(cena); if (f.a1fim) return depois();
    if (!f.a1) return comeco(cena);
    if (f.a1 === 1) {
      const v = await VA.ui.falar([DAL(feitos(f) ? `Você já fez ${feitos(f)} de três. Quer saber mais de algum pedido?` : 'Três papéis, três problemas. Quer saber mais de algum?', [{ t: 'Os ratos no porão', v: 0 }, { t: 'O jantar para cinquenta', v: 1 }, { t: 'A carroça que sumiu', v: 2 }, { t: 'Já estou indo', v: 9 }])]);
      if (v === 0) return VA.ui.falar([DAL(f.a1rato ? 'Os ratos fugiram. Mas o Novato continua dormindo, na sala de descanso.' : 'Desça pelo alçapão do restaurante. O Novato já desceu, sozinho. Eu fiquei orgulhosa por cinco minutos. Depois fiquei preocupada.')]);
      if (v === 1) return VA.ui.falar([DAL(f.a1janta ? 'O jantar estava ótimo. Pena que um lenhador dormiu e ninguém consegue acordar o homem.' : 'Fale com o Bastião, no restaurante. Ele diz quais ingredientes faltam e onde buscar. A guilda já pagou tudo.')]);
      if (v === 2) return VA.ui.falar([DAL(f.a1carroca ? 'A carroça apareceu. Mas o carroceiro dorme e não acorda.' : 'É uma carroça de grãos. Ela saiu de Serpiah e devia ter chegado há quatro dias. Procure na Estrada da Floresta, depois do riacho.')]); return null;
    }
    if (f.a1 === 2) return contar(cena);
    if (f.a1 === 3) return VA.ui.falar([DAL('A Laysa mora na torre de Riverwood. Se alguém entende de sono estranho, é ela. Enquanto isso, eu fico de olho nos três.')]);
    if (f.a1 <= 6) return VA.ui.falar([DAL('Nada mudou aqui. Eles continuam dormindo e cantando baixinho. Volte assim que souber de alguma coisa.')]);
    if (f.a1 === 7) return VA.ui.falar([DAL('O barulho vem do túnel, no fundo do porão. Desça pelo alçapão do restaurante. E leve poções!')]);
    return carta(cena);
  };
  async function depois() {
    const v = await VA.ui.falar([DAL('Oi, {nome}. Os três continuam dormindo, e eu continuo de olho neles. Precisa de alguma coisa?', [{ t: 'Tem missão nova?', v: 2 }, { t: 'O que tem na guilda?', v: 1 }, { t: 'Só passando', v: 0 }])]);
    if (v === 2) return VA.ui.falar([DAL('Da guilda, ainda não. Mandei um corvo para Serpiah e estou esperando a resposta.'), DAL('No quadro tem cinco pedidos, um para cada um de vocês. São assuntos particulares. Eu só li por cima.')]);
    if (v === 1) return VA.ui.falar([DAL('A porta do meio dá no pátio de treino. A escada leva aos quartos. O bar é do Youssef, e ele não divide.'), DAL('Do meu lado fica a sala de descanso. Mais para baixo, o palco e o restaurante do Bastião. Ele sempre precisa de ajuda na cozinha.')]);
    return VA.ui.falar([DAL('Se precisar, é só tocar o sininho. Uma vez.')]);
  }
  async function comeco(cena) {
    const f = fl();
    const v = await fala([
      DAL('Oi, {nome}! Eu sou a Dalila. Cuido das missões, das reclamações e do Youssef. Hoje a guilda recebeu os primeiros pedidos da cidade!'),
      DAL('São três: acabar com os ratos do porão, fazer um jantar para cinquenta pessoas e achar uma carroça que sumiu na estrada.'),
      DAL('Eu sei, ninguém canta músicas sobre isso. Mas toda guilda começa assim. Você aceita os três?', [{ t: 'Aceito os três', v: 's' }, { t: 'Agora não', v: 'n' }]),
    ]);
    if (v !== 's') return VA.ui.falar([DAL('Sem pressa. Quando quiser, eu estou aqui.')]);
    f.a1 = 1; travar(cena, true); VA.salvar(); await VA.ui.cartao('Ato I: O Sono', 'Capítulo 1: O quadro de avisos', async () => { const n = cena.npcs.find((q) => q.dados.id === 'g_nov'); if (n) cena.removerNpc(n); await VA.esperar(500); }); travar(cena, false);
    await fala([DAL('Pode fazer na ordem que quiser. Está tudo anotado na aba Jornada, em "Alertas da guilda".'), DAL('Ah, o Novato desceu para o porão hoje cedo, atrás dos ratos. É a primeira missão dele! Se encontrar ele por lá, traga de volta.'), DAL(f.hab ? 'Mais uma coisa: a Brida, da ferraria, agora melhora armas. Vale cada moeda.' : 'Mais duas coisas. A Brida, da ferraria, agora melhora armas. E a Selka, ali na sala de descanso, quer falar com você. Ela tem uma bola de cristal e não pisca.')]);
    VA.ui.aviso('Missão principal: O quadro de avisos'); objetivo(); VA.salvar();
  }
  function conferir(cena) { const f = fl(); if (f.a1 === 1 && feitos(f) === 3) f.a1 = 2; VA.salvar(); objetivo(); }
  async function contar(cena) {
    const f = fl(); travar(cena, true);
    await fala([DAL('Você resolveu os três pedidos! Eu queria comemorar. Mas tem uma coisa errada, {nome}. Vem comigo até a sala de descanso.')]);
    { const [x, y] = VA.alaGuilda.CAMAS[1]; await Promise.all([camera(cena, x, y + 22, 2200), reunir(cena, [['eu', 104, 180, 'up'], ['g_rec', 72, 178, 'up'], ['youssef', 136, 178, 'up'], ['pirata', 166, 182, 'up']])]); }
    await fala([
      'Os três dormem lado a lado. O peito deles sobe ao mesmo tempo. E desce ao mesmo tempo.',
      DAL('Um dormiu no porão, outro no jantar, outro na estrada. Eles nem se conheciam. Eu gritei, joguei água, toquei o sininho. Nada.'),
      YOU('Cheguem mais perto. Escutem. Eles estão cantando.'),
      'É verdade. Bem baixinho, de boca fechada, os três cantam a mesma música. São três notas. Depois vem um silêncio, como se faltasse uma.',
      sou('pirata') ? 'Você conhece essa música de algum lugar. O seu coração bate forte. Depois demora demais para bater de novo.' : F('pirata', curto('pirata'), 'Eu conheço essa música de algum lugar. ...Estranho. O meu coração falhou uma batida agora.'),
      DAL('Isso não parece doença. A Laysa entende dessas coisas. Vá até Riverwood e conte tudo para ela. Eu cuido deles.'),
    ]);
    voltar(cena); await camera(cena, cena.player.x, cena.player.y - 12, 600); camVolta(cena); travar(cena, false);
    f.a1 = 3; recompensa(cena, 120, 80, [['pocao_cura', 2]]); VA.salvar(); objetivo();
  }
  const muralAntes = H.falas.g_mural;
  H.falas.g_mural = async function (cena) {
    const f = fl(); if (!f.a1 || f.a1fim) return f.a1fim ? VA.ui.falar(['No lugar da missão principal tem um recado: "Fiquem por perto. A próxima missão é longe de casa. Dalila."', 'Embaixo, cinco papéis esperam, cada um com o nome de um herói.']) : muralAntes(cena);
    const X = (ok) => (ok ? 'feito' : 'aberto');
    return VA.ui.falar([f.a1 === 1 ? `Três papéis. "Ratos no porão" (${X(f.a1rato)}). "Jantar para cinquenta" (${X(f.a1janta)}). "Carroça sumida" (${X(f.a1carroca)}).` : 'Os três primeiros papéis têm um carimbo de "feito". Alguém escreveu embaixo, a lápis: "Acordem, por favor."']);
  };

  // ---------- pedido 1: ratos no porão ----------
  H.falas.alcapao = async function (cena) {
    const f = fl(); if (!f.a1) return VA.ui.falar(['Um alçapão. Tem alguma coisa roendo lá embaixo. É melhor falar com a Dalila antes.']);
    const o = cena.objs.alcapao; if (o) { travar(cena, true); o.setTexture('gl_aberto'); VA.sfx('ranger'); await VA.esperar(420); cena.emCena = false; } VA.sfx('escada'); cena.irPara('adega', 'entrada');
  };
  // ratos de enfeite que aparecem durante as falas, antes de a luta começar
  function figurantes(cena, pts, corre, deY) {
    const l = pts.map(([x, y], i) => ({ x, y, i, t: i * 300, img: cena.add.image(x, deY || y, 'a1_rato', 0).setOrigin(0.5, 0.9).setDepth(deY || y) })); let parado = false;
    l.forEach((r) => { if (deY) cena.tweens.add({ targets: r.img, y: r.y, duration: 700 + r.i * 90 }); });
    const passo = (_, dt) => l.forEach((r) => { if (!r.img.active) return; r.t += dt; const q = 1 + (Math.floor(r.t / 80) % 4); if (parado) return VA.bichos.pose(r.img, 'f', 0, false); if (corre) { const a = r.t / 620; r.img.x = r.x + Math.sin(a) * 34; VA.bichos.pose(r.img, 'l', q, Math.cos(a) < 0); } else VA.bichos.pose(r.img, 'f', q, false); r.img.setDepth(r.img.y); });
    cena.events.on('update', passo); cena.events.once('shutdown', () => cena.events.off('update', passo));
    return { parar: () => { parado = true; l.forEach((r) => cena.tweens.add({ targets: r.img, x: r.x, duration: 160 })); }, sair: () => { cena.time.delayedCall(420, () => { cena.events.off('update', passo); l.forEach((r) => r.img.destroy()); }); } };
  }
  async function porao(cena) {
    const f = fl(); travar(cena, true); const PTS = [[250, 700], [480, 706], [300, 672], [440, 676], [368, 690]], fig = figurantes(cena, PTS, true); await camera(cena, 368, 712, 900);
    await fala(['O porão cheira a vinho e a farinha. No escuro, muitas patinhas correm de um lado para o outro.']); fig.parar(); VA.sfx('sombrio', { vol: 0.5 }); await VA.esperar(600);
    await fala(['Todos os ratos param ao mesmo tempo e se viram para você. De olhos fechados.']); camVolta(cena); travar(cena, false);
    await VA.lutas34.lutar(cena, () => { fig.sair(); PTS.forEach(([x, y]) => VA.lutas34.rato(cena, x, y)); }, { volta: { x: 368, y: 820 } });
    travar(cena, true); f.a1rato = true; VA.salvar();
    const n = deitar(cena, 'mercador', 290, 716); await camera(cena, 300, 716, 900);
    await fala(['O último rato foge entre as pedras que tapam um buraco, na parede do norte. E perto dos sacos tem alguém deitado.', 'É o Novato. Ele ainda segura o papel do quadro. Não tem nem um arranhão.', 'Você chama, balança, chama mais alto. Ele sorri e continua dormindo.', 'O Bastião desce para ajudar e leva o Novato nas costas até uma cama, na sala de descanso. No caminho, o Novato canta baixinho, de boca fechada.']);
    cena.tweens.add({ targets: n, alpha: 0, duration: 500, onComplete: () => n.destroy() }); await camera(cena, cena.player.x, cena.player.y - 12, 700); camVolta(cena); travar(cena, false);
    recompensa(cena, 60, 45, [['cerveja', 2]]); VA.ui.aviso('Pedido feito: ratos no porão'); conferir(cena);
  }
  Object.assign(H.falas, {
    a1_garrafas: () => VA.ui.falar(['Garrafas deitadas, cobertas de pó. Um bilhete do Youssef: "Quem beber, repõe. Eu conto."']),
    a1_sacos: () => VA.ui.falar(['Sacos de grão, roídos pelos ratos. No pano tem um carimbo: uma serpente enrolada no trigo. É a marca de Serpiah.']),
    a1_entulho: () => VA.ui.falar([fl().a1rato ? 'Pedras e tábuas tapam um buraco na parede. Do outro lado, bem longe, alguma coisa grande se arrasta.' : 'Pedras e tábuas tapam um buraco na parede. Um vento frio passa pelas frestas.']),
    a1_placa: () => VA.ui.falar(['A letra é do Youssef: "Para abrir a grade, abra as torneiras DO VINHO MAIS NOVO PARA O MAIS VELHO. O vinho desce pelos canos e empurra a tranca."', 'Embaixo, em letra menor: "Copiei de um desenho antigo da Isadora. Funciona. Não sei por quê. Y."']),
    a1_grade: () => VA.ui.falar(['Uma grade de ferro. Os canos das pipas de vinho entram na tranca. Tem um aviso na parede, ao lado.']),
    a1_queijos: async (cena) => {
      const f = fl(); if (f.a1queijo) return VA.ui.falar(['Queijos mais velhos do que o Novato. Os ratos não encostaram neles. Rato que não quer queijo é estranho.']);
      f.a1queijo = true; VA.sfx('bau'); await VA.ui.falar(['Atrás dos queijos tem uma caixa, com um papel: "Para o dia em que tudo der errado. Y."', 'Hoje serve.']); recompensa(cena, 90, 30, [['pocao_forte', 2], ['bolo_mel', 2]]); VA.salvar();
    },
  });

  // ---------- pedido 2: jantar para cinquenta ----------
  const cozAntes = H.falas.g_coz;
  H.falas.g_coz = async function (cena) {
    const f = fl(); cena = cena || VA.cena; if (f.prologo && f.a1janta) return cozinhaLivre(cena); if (!jogando(1)) return cozAntes(cena);
    if (!f.a1ing) {
      f.a1ing = []; await fala([BAS('Cinquenta lenhadores vêm jantar aqui. Cinquenta! E os ratos comeram metade da minha despensa.'), BAS('Preciso de pão, legumes e peixe. O pão é com a Dona Rute, na padaria. Os legumes, com o Seu Anselmo, na mercearia. Os dois ficam aqui em Tryburg.'), BAS('O peixe é com o Remo, o peixeiro de Riverwood. Já está tudo pago, é só buscar.'), BAS('Quando tiver os três, volta aqui. Você vai cozinhar e servir comigo.')]);
      VA.ui.aviso('Busque pão e legumes em Tryburg, e peixe em Riverwood'); VA.salvar(); return objetivo();
    }
    if (f.a1ing.length < 3) return VA.ui.falar([BAS(`Ainda falta: ${falta(f)}. A panela já está no fogo!`)]);
    const v = await VA.ui.falar([BAS('Pão, legumes e peixe. Perfeito! Vamos fazer ensopado para cinquenta. Você pica, ferve, tempera e serve. Vamos?', [{ t: 'Vamos cozinhar', v: 's' }, { t: 'Ainda não', v: 'n' }])]); if (v !== 's') return null;
    const est = await VA.enigmas.cozinha({ nome: 'Ensopado para cinquenta' }); if (!est) return VA.ui.falar([BAS('Ei, volta aqui! O ensopado não se mexe sozinho!')]);
    f.a1estrelas = est; f.a1janta = true; VA.salvar(); await jantar(cena, est);
    recompensa(cena, 40 + est * 25, 35 + est * 10, est === 3 ? [['caldo_mar', 2]] : est === 2 ? [['caldo_mar', 1]] : []); VA.ui.aviso('Pedido feito: jantar para cinquenta'); VA.ui.aviso('Cozinha liberada: fale com o Bastião para cozinhar quando quiser'); conferir(cena);
  };

  // depois do jantar, dá para cozinhar quando quiser: a pessoa escolhe o minigame e ganha moedas pelas estrelas
  const TAREFAS = [['Picar', 4], ['Ferver', 4], ['Temperar', 4], ['Servir na esteira', 6], ['Receita inteira', 20]]; // nome e ouro por estrela
  async function cozinhaLivre(cena) {
    let texto = 'A cozinha está aberta! Me ajuda e eu pago por estrela. O que você quer fazer?';
    for (;;) {
      const receitas = VA.premios.receitas(); // ensinadas pelo Bento e pela Dona Olga: em vez de ouro, rendem comida
      const v = await VA.ui.falar([BAS(texto, [...TAREFAS.map(([nome, q], i) => ({ t: `${nome} · até ${q * 3} de ouro`, v: i })), ...receitas.map(([nome], i) => ({ t: `${nome} · você leva a comida`, v: 10 + i })), { t: 'Agora não', v: -1 }])]);
      if (typeof v !== 'number' || v < 0) return null;
      if (v >= 10) {
        const [nome, id] = receitas[v - 10], estrelas = await VA.enigmas.cozinha({ nome }), n = estrelas === 3 ? 2 : 1; if (!estrelas) { texto = 'Parou no meio? Tudo bem. Sem prato, sem comida. Quer tentar outra coisa?'; continue; }
        if (VA.inv.dar(id, n) === false) { texto = 'Ficou bom! Mas a sua mochila está cheia, então o pessoal comeu tudo. Quer fazer mais alguma coisa?'; continue; }
        VA.ui.aviso(`Recebeu: ${n > 1 ? n + '× ' : ''}${VA.ITENS[id].nome}`); VA.salvar(); texto = 'Ficou bom! Embrulhei para você levar. Quer fazer mais alguma coisa?'; continue;
      }
      const est = await VA.enigmas.cozinha(v === 4 ? { nome: 'Ensopado do Bastião' } : { nome: TAREFAS[v][0], so: v });
      if (!est) { texto = 'Parou no meio? Tudo bem. Sem prato, sem pagamento. Quer tentar outra coisa?'; continue; }
      const ouro = TAREFAS[v][1] * est; VA.estado.ouro += ouro; VA.sfx('moeda'); VA.ui.atualizarHud(VA.estado, cena.def.nome); VA.ui.aviso(`Você ganhou ${ouro} de ouro`); VA.salvar();
      texto = `${['', 'Uma estrela', 'Duas estrelas', 'Três estrelas'][est]}! Aqui estão ${ouro} de ouro. Quer fazer mais alguma coisa?`;
    }
  }

  // o jantar acontece no restaurante: mesas cheias, risada, e um lenhador que dorme no meio da colherada
  const { MESAS, MEIO } = VA.alaGuilda, GENTE = ['aldeao1', 'nortenho1', 'ferreiro', 'aldeao4', 'nortenho2', 'pescadora', 'armeira', 'nortenho1', 'aldeao1', 'arqueira', 'nortenho2', 'aldeao4', 'ferreiro', 'cavaleira', 'florista', 'aldeao4'];
  async function jantar(cena, est) {
    const p = cena.player, [lx, ly] = [MESAS[1][0], 352], extras = [], boca = (n, t, c) => { if (n && n.active) VA.combate.flutuar(cena, n.x, n.y - 28, t, c || '#fff2d0'); };
    const tira = (id) => { const n = cena.npcs.find((q) => q.dados.id === id); if (n) cena.removerNpc(n); }, bas = () => cena.npcs.find((q) => q.dados.id === 'g_coz');
    let lenh = null, relogio = null, tig = null; const gente = [];
    travar(cena, true);
    await VA.ui.cartao('Naquela noite', 'Cinquenta lenhadores, cinquenta tigelas', async () => {
      if (VA.estado.min > 20 * 60) VA.estado.dia++; VA.estado.min = 20 * 60; ['g_p1', 'g_r1', 'g_r2', 'g_r3'].forEach(tira);
      p.setPosition(MEIO, 410); p.body.reset(MEIO, 410); p.dir = 'down'; cena.parar(p);
      const b = bas(); if (b) { b.dados.rota = null; b.rota = null; b.setPosition(MEIO, 366).setDepth(366); b.dir = 'down'; cena.parar(b); }
      let g = 0; MESAS.forEach(([x, y], q) => { [[-30, -42], [0, -42], [30, -42], [-16, 20], [16, 20]].forEach(([a, c]) => {
        const e = q === 1 && a === 0, n = cena.criarNpc({ id: 'jt' + g, char: e ? 'aldeao2' : GENTE[g++ % GENTE.length], x: x + a, y: y + c, dir: c < 0 ? 'down' : 'up', tarefa: 'beber' }); if (e) lenh = n; else gente.push(n);
        const v = cena.add.image(x + a * 0.9, c < 0 ? y - 28 : y - 21, 'gl_tigela').setDepth(y + 1); extras.push(v); if (e) tig = v;
      }); });
      const cam = cena.cameras.main; cam.stopFollow(); cam.centerOn(MEIO + 10, 390); cena.desenharNoite(true); cena.atualizarJanelas(); VA.ui.atualizarHud(VA.estado, cena.def.nome); await VA.esperar(300);
      const RISO = ['ha!', 'ha ha!', 'mais!', 'hmm!', '...', 'saúde!'];
      relogio = cena.time.addEvent({ delay: 620, loop: true, callback: () => { const n = gente[(Math.random() * gente.length) | 0]; boca(n, RISO[(Math.random() * 6) | 0]); if (n.active) cena.tweens.add({ targets: n, y: n.y - 3, duration: 90, yoyo: true }); if (Math.random() < 0.4) VA.sfx('canecas', { vol: 0.3 }); } });
    });
    await fala(['O restaurante está lotado. Tem gente rindo, batendo caneca e contando a mesma história pela terceira vez.', est === 3 ? BAS('Repetiram! Três vezes! Um deles chorou e disse que lembrou da avó!') : est === 2 ? BAS('Prato limpo em todas as mesas. Você leva jeito!') : BAS('Estão comendo tudo. Fizeram umas caretas, mas estão comendo.')]);
    // a risada para
    relogio.remove(); await camera(cena, lx, ly + 22, 1100); boca(lenh, 'ha ha...'); await VA.esperar(900); boca(lenh, '...', '#d8c8ff'); await VA.esperar(900);
    if (VA.moradores.tem(lenh.dados)) { lenh.dados.tarefa = null; if (lenh.ferr) lenh.ferr.setVisible(false); }
    cena.tweens.add({ targets: lenh, angle: 7, duration: 420, yoyo: true, ease: 'Sine.easeInOut' }); await VA.esperar(900);
    const d = VA.dims('aldeao2'), dorme = cena.add.image(lenh.x, lenh.y - 12 - (d.sobeDeitado || 0), 'char_aldeao2', 'deitado').setScale(d.esc || 1).setFlipY(true).setDepth(ly + 43); lenh.setVisible(false); // de olhos fechados, atrás da mesa
    await new Promise((r) => cena.tweens.add({ targets: dorme, y: lenh.y + 1, duration: 520, ease: 'Quad.easeIn', onComplete: r })); VA.sfx('baque', { vol: 0.6 }); cena.cameras.main.shake(120, 0.002);
    cena.tweens.add({ targets: dorme, scaleY: (d.esc || 1) * 1.05, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const z = cena.time.addEvent({ delay: 1500, loop: true, startAt: 900, callback: () => VA.combate.flutuar(cena, dorme.x + 8, dorme.y - 16, 'z', '#d8c8ff') });
    await fala(['Um lenhador para com a colher no ar. A cabeça dele desce devagar, até a mesa.']);
    const perto = gente.filter((n) => Math.hypot(n.x - lenh.x, n.y - lenh.y) < 74); perto.forEach((n) => boca(n, 'ha ha!')); await VA.esperar(1000);
    perto.forEach((n) => { n.dir = Math.abs(n.x - lenh.x) < 12 ? 'up' : n.x < lenh.x ? 'right' : 'left'; if (n.y > ly + 30) n.dir = 'up'; cena.parar(n); }); await VA.esperar(500); perto.forEach((n) => boca(n, '?')); await VA.esperar(900);
    gente.forEach((n) => { if (!perto.includes(n)) { n.dir = n.y < lenh.y - 6 ? 'down' : Math.abs(n.x - lenh.x) > 60 ? (n.x < lenh.x ? 'right' : 'left') : 'up'; cena.parar(n); } boca(n, '!', '#ffd070'); }); VA.sfx('susto', { vol: 0.5 });
    await fala(['Os amigos riem. Balançam o ombro dele, chamam pelo nome. Ele não acorda. Aos poucos, ninguém mais ri.']);
    const b = bas(); if (b) { await cena.andarAte(b, MEIO + 14, 368, 40); b.dir = 'right'; cena.parar(b); }
    await fala([BAS('Não foi a comida! Eu também comi, e estou acordado!'), YOU(`Calma, Bastião. Ele está respirando, só não acorda. ${fl().a1rato ? 'Igual ao Novato. Levem ele para a cama do lado.' : 'Levem ele para a sala de descanso.'}`)]);
    // a sala esvazia e ele vai para a cama
    const cam = cena.cameras.main; cam.fadeOut(600, 10, 6, 14); await VA.esperar(700);
    z.remove(); dorme.destroy(); extras.forEach((q) => q.destroy()); [...gente, lenh].forEach((n) => { if (n.active) cena.removerNpc(n); });
    if (b) { b.setPosition(84, 298).setDepth(298); b.dir = 'down'; cena.parar(b); }
    const [dx, dy] = VA.alaGuilda.CAMAS[1]; p.setPosition(dx + 24, dy + 22); p.body.reset(dx + 24, dy + 22); p.dir = 'left'; cena.parar(p); deitarGuilda(cena); cam.centerOn(dx + 10, dy - 6); cam.fadeIn(600, 10, 6, 14); await VA.esperar(700);
    await fala([fl().a1rato ? 'O lenhador dorme na cama, ao lado do Novato. Os dois respiram no mesmo ritmo.' : 'O lenhador dorme na cama, com uma manta até o queixo. Ele sorri.', 'O restaurante ficou vazio e quieto.']);
    camVolta(cena); travar(cena, false); cena.desenharNoite(true); VA.salvar();
  }
  [['padaria', 0, 'padeira', 'Dona Rute', 'É para o jantar da guilda? Os cinquenta pães já estão separados. Fiz um a mais, ainda quente. Esse é seu.'], ['emporio', 1, 'merceeiro', 'Seu Anselmo', 'É para o Bastião? Aqui: cenoura, batata e cebola. A Dalila já pagou. E contou as cebolas duas vezes.'], ['peixaria', 2, 'peixeiro', 'Remo', 'Peixe para cinquenta! O meu irmão pescou a noite toda. Diz pro Bastião não deixar tempo demais no fogo.']].forEach(([loja, i, c, nome, t]) => {
    const antes = H.falas['loja_' + loja];
    H.falas['loja_' + loja] = async function (cena) {
      const f = fl(); if (!(jogando(1) && f.a1ing && !f.a1janta && !f.a1ing.includes(i))) return antes(cena);
      f.a1ing.push(i); await VA.ui.falar([F(c, nome, t)]); VA.sfx('item'); VA.ui.aviso(f.a1ing.length < 3 ? `Recebeu: ${ING[i][0]} (${f.a1ing.length}/3)` : `Recebeu: ${ING[i][0]}. Volte para o Bastião`); VA.salvar(); objetivo();
    };
  });

  // ---------- pedido 3: a carroça que sumiu ----------
  H.falas.a1_carroca = async function (cena) {
    const f = fl(), [x, y] = CARROCA; if (f.a1carroca) return VA.ui.falar(['A carroça de grãos, com a roda quebrada. A guilda vem buscar mais tarde.']);
    travar(cena, true); await fala(['É a carroça de Serpiah, com uma roda quebrada. Os sacos estão roídos, e tem grão espalhado por todo lado.', 'O mato em volta começa a se mexer. São ratos, muitos ratos. Todos de olhos fechados.']); travar(cena, false);
    await VA.lutas34.lutar(cena, () => { [[x - 90, y - 30], [x + 94, y - 24], [x - 80, y + 54], [x + 84, y + 56], [x, y + 86], [x + 50, y + 80]].forEach(([a, b], i) => cena.time.delayedCall(i * 160, () => VA.lutas34.rato(cena, a, b))); }, { volta: { x: x - 20, y: y + 44 } });
    travar(cena, true); f.a1carroca = true; const n = deitar(cena, 'nortenho3', x + 4, y + 40); await camera(cena, x, y + 20, 700);
    await fala(['Do lado da carroça, enrolado numa manta, está o carroceiro. Dormindo.', 'Pelo tamanho da barba, ele está aqui há dias. Ainda segura um pão mordido. Dormiu enquanto comia.', 'Você tenta acordar o homem e não consegue. Mas ele canta baixinho, de boca fechada. Três notas, e um silêncio.', 'Uns viajantes passam pela estrada e levam o carroceiro para a guilda. Lá tem uma cama livre, na sala de descanso.']);
    cena.tweens.add({ targets: n, alpha: 0, duration: 500, onComplete: () => n.destroy() }); camVolta(cena); travar(cena, false); recompensa(cena, 80, 50, [['pao', 2]]); VA.ui.aviso('Pedido feito: a carroça que sumiu'); conferir(cena);
  };

  // ---------- Laysa, Bento e a nota que falta ----------
  const laysaAntes = H.falas.laysa;
  H.falas.laysa = async function (cena) {
    const f = fl(); if (!jogando(3)) return f.a1 > 3 && !f.a1fim ? VA.ui.falar([LAYSA(f.a1 < 6 ? 'Procure o Bento, no Lago Espelho. Ele canta essa cantiga desde menino. Se falta uma nota, ele sabe qual é.' : 'Volte para a guilda, {nome}. Fique perto deles.')]) : laysaAntes(cena);
    await fala([
      LAYSA('{nome}. Pela sua cara, aconteceu alguma coisa.'), 'Você conta tudo: o Novato no porão, o lenhador no jantar, o carroceiro na estrada. E a música de três notas que eles cantam dormindo.', LAYSA('Canta essa música pra mim.'),
      'Você canta as três notas. A Laysa fica parada, pensando.', LAYSA('Você conhece essa música, {nome}. É a cantiga do Lago Espelho, a que faz a Vanae dormir. Mas são quatro notas. Sempre foram quatro. Faltando uma, fica difícil de reconhecer.'),
      LAYSA('No cais, vocês cantaram e a Vanae voltou a dormir. Mas acho que a canção está perdendo pedaços. E, quebrada assim, ela faz dormir quem não devia: as pessoas.'),
      LAYSA('Tomara que eu esteja errada. Fale com o Bento, no Lago Espelho. Ninguém conhece essa cantiga como ele.'),
    ]);
    f.a1 = 4; VA.salvar(); objetivo();
  };
  const NOTA = { lua: 392, peixe: 494, folha: 587, estrela: 784 };
  const bentoAntes = H.falas.bento;
  H.falas.bento = async function (cena) {
    const f = fl(); if (!jogando(4)) return f.a1 === 5 ? VA.ui.falar([BENTO('São quatro pedras-sino na beira do lago. Toca a da estrela, por favor. Depois me diz se ela ainda faz som.')]) : bentoAntes(cena);
    await fala([BENTO('Olha só quem voltou! Senta. O peixe hoje está preguiçoso. Eu também.'), 'Você pergunta da cantiga do lago.', BENTO('Se eu sei cantar? Eu canto desde que aprendi a falar. Escuta.')]);
    for (const k of ['lua', 'peixe', 'folha']) { VA.sfx('sino', { f: NOTA[k] }); await VA.esperar(520); } await VA.esperar(700);
    let v = await fala([BENTO('"A lua desceu pra beber no lago, o peixe pulou pra beijar a lua, a folha caiu pra cobrir o peixe, e a..."'), 'Ele abre a boca, e a voz não vem. Ele olha para a água.', BENTO('E a... Que engraçado. Eu canto isso todo dia. O que vem depois da folha?', [{ t: 'A estrela', v: 'e' }, { t: 'O barco', v: 'b' }, { t: 'O sino', v: 's' }])]);
    while (v !== 'e') v = await VA.ui.falar([BENTO('Não, não é isso. É uma coisa lá do céu. Ela fica sozinha, acordada.', [{ t: 'A estrela', v: 'e' }, { t: 'O barco', v: 'b' }, { t: 'O sino', v: 's' }])]);
    await fala([BENTO('A estrela! "E a estrela ficou, sozinha, acordada." É isso! É isso...'), 'Ele tenta cantar o último verso, e a voz não sai. Ele tenta de novo. As mãos dele tremem.', BENTO('Eu lembro da palavra, mas a nota sumiu da minha cabeça. É como descer uma escada e faltar um degrau.'), BENTO('A minha avó cantava. A avó dela cantava. E logo eu fui esquecer? Toca a pedra-sino da estrela, na beira do lago. Vê se ela ainda lembra.')]);
    f.a1 = 5; VA.salvar(); objetivo();
  };
  const estrelaAntes = H.falas.sino_estrela;
  H.falas.sino_estrela = async function (cena) {
    const f = fl(); if (!(f.a1 >= 5)) return estrelaAntes(cena); if (f.a1 > 5) { VA.sfx('pino', { vol: 0.4 }); return VA.ui.falar(['O sino da estrela balança, mas não faz som nenhum.']); }
    travar(cena, true); const o = cena.objs.sino_estrela; if (o) cena.tweens.add({ targets: o, angle: 3, duration: 70, yoyo: true, repeat: 3, onComplete: () => o.setAngle(0) }); VA.sfx('pino', { vol: 0.4 }); await VA.esperar(900);
    await fala(['Você toca o sino da estrela. Ele balança, bate, e não faz som nenhum.', 'As outras três pedras ainda têm som. A da estrela esqueceu a nota, igual ao Bento.', 'De repente, o chão treme. Lá longe, para o lado de Tryburg, os cachorros começam a uivar.', 'Pode ter acontecido alguma coisa na guilda. É melhor voltar.']);
    f.a1 = 6; VA.xp.ganhar(40, cena); VA.salvar(); travar(cena, false); objetivo();
  };

  // ---------- a Adega Funda ----------
  async function tremorNaGuilda(cena) {
    const f = fl(); travar(cena, true); const outros = [[234, 302, 'left'], [252, 326, 'left'], [196, 338, 'up'], [226, 338, 'up']], ordem = ['templario', 'paladina', 'barbaro', 'anao', 'pirata'].filter((c) => !sou(c));
    reunir(cena, [['youssef', 156, 288, 'right'], ['g_rec', 212, 284, 'left'], ...ordem.map((c, i) => [c, ...outros[i]])], true); // todos já estão em volta do alçapão quando você chega
    await VA.esperar(600); VA.sfx('tremor', { vol: 0.6 }); cena.cameras.main.shake(1200, 0.005); await VA.esperar(900); { const [x, y] = VA.alaGuilda.ALCAPAO, o = cena.objs.alcapao; await Promise.all([camera(cena, x, y + 26, 2400), reunir(cena, [['eu', 200, 308, 'up']])]); if (o) cena.tweens.add({ targets: o, y: o.y - 2, angle: 1.5, duration: 70, yoyo: true, repeat: 14, repeatDelay: 90, onComplete: () => o.setAngle(0) }); }
    await fala([YOU('{nome}! Que bom que você chegou! O chão está tremendo faz horas. As minhas garrafas estão CAINDO!'), DAL('Sabe aquele buraco tapado com pedras, no porão? As pedras caíram. Atrás delas tem um túnel que ninguém conhecia.'), YOU('...Eu conhecia. É a Adega Funda, onde eu guardava vinho. Eu fechei tudo há três invernos. Lá embaixo ficou frio demais, até para o vinho.'), 'Um barulho sobe pelo alçapão. São muitas patinhas correndo juntas, como se fossem um bicho só.', DAL('E se aquilo subir? Os três que dormem não vão conseguir fugir.'), F(sou('templario') ? 'paladina' : 'templario', curto(sou('templario') ? 'paladina' : 'templario'), 'Vai na frente, {nome}. A gente fecha a sala de descanso com os móveis e desce logo depois.'), YOU('Tem uma grade lá embaixo, e ela só abre com o vinho. Leia o aviso antes de mexer nas pipas. Eu errei uma vez e tomei um banho.')]);
    f.a1 = 7; curar(); voltar(cena, false, guardas()); await camera(cena, cena.player.x, cena.player.y - 12, 600); camVolta(cena); travar(cena, false); VA.salvar(); objetivo();
  }
  const ORDEM = [0, 1, 2, 3]; // 3, 7, 12 e 30 invernos
  async function pipa(cena, k) {
    const f = fl(); if (f.a1pipas) return VA.ui.falar(['O vinho corre pelos canos. O cheiro é ótimo. O Youssef vai chorar quando souber.']); if (!(f.a1 >= 7)) return null; f.a1ordem = f.a1ordem || []; if (f.a1ordem.includes(k)) return null;
    VA.sfx('gazua'); const anos = [3, 7, 12, 30][k];
    const v = await VA.ui.falar([{ c: null, n: 'Pipa de vinho', t: `No papel está escrito: "Vinho de ${anos} invernos". Abrir a torneira?`, op: [{ t: 'Abrir', v: 's' }, { t: 'Deixar', v: 'n' }] }]); if (v !== 's') return null;
    if (ORDEM[f.a1ordem.length] !== k) {
      f.a1ordem.forEach((i) => { const o = cena.objs['pipa' + i]; if (o) o.setTexture('a1_pipa' + i); }); f.a1ordem = []; VA.sfx('errou'); await VA.ui.falar(['Ordem errada. Os canos tremem, a tranca volta para o lugar e as torneiras se fecham. O barulho chama mais ratos!']);
      travar(cena, false); return VA.lutas34.lutar(cena, () => { [[250, 500], [490, 500], [368, 440]].forEach(([x, y]) => VA.lutas34.rato(cena, x, y, { pv: 18, xp: 4 })); }, { volta: { x: 368, y: 520 } });
    }
    f.a1ordem.push(k); const o = cena.objs['pipa' + k]; if (o) o.setTexture('a1_pipa' + k + '_on'); VA.sfx('agua', { vol: 0.6 }); VA.salvar(); if (f.a1ordem.length < 4) return VA.ui.aviso(`Pipas abertas: ${f.a1ordem.length}/4`);
    travar(cena, true); f.a1pipas = true; VA.salvar(); await camera(cena, 368, 360, 800); VA.sfx('porta'); cena.cameras.main.shake(500, 0.003);
    for (let i = cena.solidos.length - 1; i >= 0; i--) { const z = cena.solidos[i]; if (Math.abs(z.x - 368) < 4 && Math.abs(z.y - 363) < 12 && z.width === 34) { cena.solidos.splice(i, 1); z.destroy(); } }
    sumir(cena, 'grade', 'a1_grade'); await VA.ui.falar(['O vinho corre pelos canos e empurra a tranca. A grade sobe, rangendo. Do túnel vem um vento gelado.']); await camera(cena, cena.player.x, cena.player.y - 12, 700); camVolta(cena); travar(cena, false); objetivo();
  }
  ORDEM.forEach((k) => { H.falas['a1_pipa_' + k] = (cena) => pipa(cena, k); });
  async function salaDasPipas(cena) {
    const f = fl(), PTS = [[250, 440], [490, 440], [300, 500], [440, 500], [340, 430], [400, 430]]; f.a1sala = 1; travar(cena, true); await camera(cena, 368, 440, 1000);
    await fala(['Uma sala enorme. Cada pipa de vinho é mais alta que uma pessoa.']); const fig = figurantes(cena, PTS, false, 374); VA.sfx('tremor', { vol: 0.3 }); await VA.esperar(1300); fig.parar();
    await fala(['E tem ratos descendo pelas paredes!']); camVolta(cena); travar(cena, false);
    await VA.lutas34.lutar(cena, () => { fig.sair(); PTS.forEach(([x, y], i) => cena.time.delayedCall(i * 60, () => VA.lutas34.rato(cena, x, y))); }, { volta: { x: 368, y: 520 } }); f.a1sala = 2; VA.salvar();
  }

  // ---------- o Rei dos Ratos ----------
  // O herói explora sozinho; o grupo chega correndo na hora do chefe, luta junto e sobe na frente depois.
  const CHEGA = {
    paladina: 'O Troy ficou de guarda na sala de descanso. E vão com calma, tá? Quem manda ali é a névoa, não os ratos.',
    barbaro: 'UM RATO DE VINTE CABEÇAS! E ninguém me chamou?!',
    pirata: 'Já vi um desses no porão de um navio. Era menor. E não usava coroa.',
    templario: 'A sala de descanso está bem fechada. Agora é com a gente.',
    anao: 'Túnel é comigo. Rato, não. Mas hoje eu abro uma exceção.',
  };
  const LUGAR = [[322, 206], [414, 206], [290, 220], [446, 220]];
  function chamarGrupo(cena) {
    const quem = H.companheiros(); quem.forEach((c, i) => cena.criarNpc({ id: c, char: c, x: 368 + (i % 2 ? 7 : -7), y: 340 + i * 4, dir: 'up', fala: 'heroi_' + c }));
    VA.grupo.iniciar(cena); VA.sfx('escada');
    return Promise.all(VA.grupo.herois(cena).map((n, i) => VA.esperar(i * 220).then(() => cena.andarAte(n, 368 + (i % 2 ? 10 : -10), 280, 120)).then(() => cena.andarAte(n, ...LUGAR[i], 120)).then(() => { if (n.active) { n.dir = 'up'; cena.parar(n); } })));
  }
  const nevoaEm = (cena, x, y, larg) => cena.add.particles(x, y, 'particula', { speed: { min: 4, max: 26 }, angle: { min: 200, max: 340 }, lifespan: 1300, scale: { start: 2, end: 0 }, alpha: { start: 0.75, end: 0 }, tint: [0x7a54bc, 0x4a2c7e, 0xc0a4f4], frequency: 28, emitZone: { type: 'random', source: new Phaser.Geom.Ellipse(0, 0, larg, larg * 0.4) } }).setDepth(y + 2);
  const roncar = (cena, pts) => { let i = 0; const z = cena.time.addEvent({ delay: 520, loop: true, callback: () => { const [x, y] = pts[i++ % pts.length]; VA.combate.flutuar(cena, x + 8, y - 14, 'z', '#d8c8ff'); } }); return () => z.remove(); };

  async function ninho(cena) {
    const f = fl(), p = cena.player, visto = f.a1viu, monte = cena.objs.monte, rosto = (img, q) => VA.bichos.pose(img, 'f', q, false);
    travar(cena, true); VA.sfx('sombrio'); const anda = cena.andarAte(p, 368, 192, 78).then(() => { p.dir = 'up'; cena.parar(p); });
    await camera(cena, 368, 170, 1200); await anda;
    // 1) a ninhada dorme, respirando junta
    const respira = monte && cena.tweens.add({ targets: monte, scaleY: 1.05, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }), para = roncar(cena, [[340, 126], [396, 124], [368, 100], [352, 134]]);
    if (!visto) await fala(['No fundo do túnel tem um monte de palha. Em cima dele, muitos ratos dormem juntos, com os rabos amarrados num nó de névoa.']);
    // 2) a névoa puxa e o monte levanta
    const nev = nevoaEm(cena, 368, 128, 74); if (respira) respira.stop(); VA.sfx('rosnado', { vol: 0.6 });
    if (monte) cena.tweens.add({ targets: monte, x: 370, duration: 50, yoyo: true, repeat: 13 }); cena.cameras.main.shake(900, 0.004); await VA.esperar(950); para();
    const rei = cena.add.image(368, 140, 'a1_rei', 0).setOrigin(0.5, 0.93).setDepth(140).setScale(1.25, 0.3); if (monte) { monte.destroy(); delete cena.objs.monte; } cena.cameras.main.flash(260, 90, 50, 150); VA.sfx('furia');
    rosto(rei, 5); cena.tweens.add({ targets: rei, scaleX: 1, scaleY: 1, duration: 620, ease: 'Back.easeOut' }); await VA.esperar(760); rosto(rei, 0);
    const balanca = cena.time.addEvent({ delay: 420, loop: true, callback: () => { if (rei.active) rosto(rei, rei.balanco = rei.balanco === 1 ? 3 : 1); } }), ronca = roncar(cena, [[340, 108], [398, 106], [368, 84], [380, 120]]);
    if (!visto) {
      await fala(['A névoa puxa, e o monte de ratos se levanta. Ele tem muitas cabeças, e todas roncam.']);
      const br = cena.add.image(368, 84, 'luz').setTint(0xffe08a).setBlendMode('ADD').setDepth(900002).setScale(0.1); VA.sfx('brilho'); cena.tweens.add({ targets: br, scale: 0.6, alpha: 0, duration: 700, onComplete: () => br.destroy() });
      await fala(['A cabeça maior usa um aro de barril, como se fosse uma coroa.']);
    }
    // 3) o grupo chega correndo
    cena.cameras.main.pan(368, 188, 800, 'Sine.easeInOut'); await chamarGrupo(cena); p.dir = 'down'; cena.parar(p); await VA.esperar(200);
    if (!visto) await fala(['Você ouve passos no túnel. Desta vez, são de gente. O grupo chegou!', ...['paladina', 'barbaro', 'pirata', 'anao'].map((c) => heroi(c, CHEGA[c])).filter(Boolean).slice(0, 3), sou('paladina') || !heroi('templario', '') ? null : heroi('templario', CHEGA.templario)]);
    p.dir = 'up'; cena.parar(p); f.a1viu = true; VA.salvar();
    // 4) o desafio
    balanca.remove(); ronca(); await camera(cena, 368, 172, 600); rosto(rei, 5); await VA.esperar(320); rosto(rei, 6); VA.sfx('furia'); VA.sfx('tremor', { vol: 0.6 }); cena.cameras.main.shake(420, 0.008); await VA.esperar(520); rosto(rei, 0);
    await fala(['O Rei dos Ratos rola em linha reta. Se ele bater na parede, fica tonto: é a hora de atacar. Quando a ninhada se espalhar, derrube os pequenos primeiro.']);
    nev.stop(); cena.time.delayedCall(1500, () => nev.destroy()); camVolta(cena); travar(cena, false); VA.grupo.seguirTodos(cena);

    let fim = [368, 150], vigia = null;
    await VA.lutas34.lutar(cena, () => {
      const a = VA.lutas34.reiDosRatos(cena, 368, 140, { pv: 450 }); cena.time.delayedCall(420, () => rei.destroy());
      // na hora em que o nó se rompe, cada rato voa para um canto e continua dormindo
      vigia = () => { if (!a.quebrado) { fim = [a.x, a.y]; return; } cena.events.off('update', vigia); soltarNinhada(cena, fim); }; cena.events.on('update', vigia); cena.events.once('shutdown', () => cena.events.off('update', vigia));
    }, { volta: { x: 368, y: 250 } });

    // 5) depois da luta
    travar(cena, true); f.a1 = 8; f.a1rei = true; VA.salvar(); const quieta = roncar(cena, VA.ninhada);
    const aro = cena.add.image(368, 128, 'a1_aro').setOrigin(0.5, 1).setDepth(129); const gente = VA.grupo.herois(cena);
    gente.forEach((n) => { n.reuniao = true; }); cena.andarAte(p, 368, 184, 80).then(() => { p.dir = 'up'; cena.parar(p); });
    Promise.all(gente.map((n, i) => cena.andarAte(n, LUGAR[i][0], LUGAR[i][1], 90).then(() => { n.dir = 'up'; cena.parar(n); })));
    await camera(cena, 368, 180, 900); VA.sfx('brilho'); const no = nevoaEm(cena, 368, 140, 40); await VA.esperar(500); no.stop(); cena.time.delayedCall(1500, () => no.destroy());
    await fala(['O nó de névoa se desfaz, e os ratos ficam livres.', 'Nenhum deles acordou. Eles lutaram dormindo, do começo ao fim.', heroi('anao', 'Vinte ratos roncando juntos. Parece a taverna em dia de festa.')]);
    await tresNotas(cena);
    await fala(['No silêncio, você escuta. Os ratos também cantam dormindo. Três notas, e falta a quarta.', heroi('templario', 'É a mesma música de quem dorme lá em cima.', heroi('paladina', 'É a mesma música de quem dorme lá em cima.'))]);
    // a coroa
    await cena.andarAte(p, 368, 146, 70); p.dir = 'down'; cena.parar(p); VA.sfx('item'); aro.setDepth(p.depth + 5); cena.tweens.add({ targets: aro, y: p.y - 27, duration: 380, ease: 'Back.easeOut' }); await VA.esperar(500);
    await fala(['O aro de barril brilha no meio da palha. Você pega a "coroa" para mostrar à Dalila.', heroi('pirata', 'Eu ficaria com ela. Combina com o meu chapéu.'), heroi('barbaro', 'A gente sobe na frente. Quero contar essa história antes que alguém conte errado!', 'O grupo sobe na frente, para ver como estão os três que dormem.')]); aro.destroy();
    // o grupo sobe
    gente.forEach((n, i) => VA.esperar(i * 260).then(() => cena.andarAte(n, 368 + (i % 2 ? 8 : -8), 276, 92)).then(() => cena.andarAte(n, 368 + (i % 2 ? 8 : -8), 352, 92)).then(() => { if (n.active) cena.tweens.add({ targets: n, alpha: 0, duration: 260, onComplete: () => cena.removerNpc(n) }); }));
    await camera(cena, p.x, p.y - 12, 700); await VA.esperar(700); quieta(); camVolta(cena); travar(cena, false); VA.lore.liberar('a1_rei'); recompensa(cena, 180, 60, [['pocao_forte', 1], ['vinho', 2]]); VA.salvar(); objetivo();
  }
  function soltarNinhada(cena, [x0, y0]) {
    VA.sfx('brilho'); VA.ninhada.forEach(([x, y], i) => {
      const r = cena.add.image(x0, y0 - 24, 'a1_dorme' + (i % 3)).setOrigin(0.5, 1).setDepth(y0 + 20), k = { t: 0 };
      cena.tweens.add({ targets: k, t: 1, duration: 620 + i * 45, ease: 'Sine.easeOut', onUpdate: () => { r.setPosition(x0 + (x - x0) * k.t, y0 - 24 + (y - y0 + 24) * k.t - Math.sin(k.t * Math.PI) * 46).setAngle(k.t * 360 * (i % 2 ? 1 : -1)); }, onComplete: () => { r.setAngle(0).setPosition(x, y).setDepth(y); if (i % 3 === 0) VA.sfx('soco', { vol: 0.25 }); cena.tweens.add({ targets: r, scaleY: 1.08, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); } });
      cena.interativos.push({ x, y: y - 4, raio: 14, acao: 'a1_ninhada', topo: y - 18, rotulo: 'Olhar' });
    });
  }
  // lua, peixe e folha acendem sobre três ratos; a estrela aparece apagada e some sem som
  async function tresNotas(cena) {
    const T = cena.textures, pos = [[300, 152], [336, 122], [396, 120], [438, 156]];
    for (const [i, k] of ['lua', 'peixe', 'folha', 'estrela'].entries()) {
      const tex = 'a1_nota_' + k; if (!T.exists(tex)) { const { c, g } = VA.desenho.tela(17, 17); VA.arte34.glifo(g, k, 4, 4, k === 'estrela' ? '#6a5a8a' : '#f0e4ff'); T.addCanvas(tex, c); }
      const [x, y] = pos[i], n = cena.add.image(x, y - 18, tex).setDepth(900003).setAlpha(0).setScale(1.5), falta = k === 'estrela'; if (!falta) VA.sfx('sino', { f: NOTA[k] });
      cena.tweens.add({ targets: n, y: y - 34, alpha: falta ? 0.55 : 1, duration: 300, ease: 'Back.easeOut' }); cena.tweens.add({ targets: n, alpha: 0, y: y - (falta ? 26 : 46), delay: falta ? 700 : 1500, duration: 700, onComplete: () => n.destroy() });
      await VA.esperar(falta ? 1500 : 560);
    }
  }
  H.falas.a1_ninhada = () => VA.ui.falar(['O rato dorme de barriga para cima. A patinha dele mexe, como se estivesse correndo num sonho.']);
  // ---------- a carta do Elói e o fim do capítulo ----------
  async function carta(cena) {
    const f = fl(), est = VA.estado, p = cena.player; travar(cena, true); VA.sfx('sino', { f: 1175 }); VA.sfx('escada', { vol: 0.5 });
    // o grupo se junta em volta do balcão enquanto a Dalila fala; o pirata fica na frente, porque a carta é sobre ele
    const RODA = [[442, 160, 'right'], [498, 160, 'left'], [427, 186, 'right'], [532, 186, 'left']], quem = ['pirata', 'templario', 'paladina', 'barbaro', 'anao'].filter((c) => !sou(c));
    const chegam = reunir(cena, [['eu', 470, 168, 'up'], ...quem.map((c, i) => [c, ...RODA[i]]), ['youssef', 562, 164, 'left']]); cena.cameras.main.stopFollow(); cena.cameras.main.pan(474, 172, 900, 'Sine.easeInOut');
    const rec = acha(cena, 'g_rec'); if (rec) { preparar(rec); rec.dir = 'down'; cena.parar(rec); }
    await fala([DAL('{nome}, você voltou! Espera só um pouquinho. Toquei o sininho. Todo mundo precisa ouvir isso.')]); await chegam;
    const coroa = cena.add.image(521, 114, 'a1_aro').setOrigin(0.5, 1).setDepth(139).setAlpha(0); cena.tweens.add({ targets: coroa, alpha: 1, y: { from: 104, to: 114 }, duration: 320, ease: 'Bounce.easeOut' }); VA.sfx('item');
    await fala([
      'Você põe a coroa do Rei dos Ratos no balcão. E conta que os ratos lutaram dormindo, cantando as mesmas três notas.', heroi('barbaro', 'Eram vinte cabeças! Eu contei!'), DAL('Então não são só as pessoas. A canção quebrada também faz os bichos dormirem.'),
      DAL('E tem mais. O barco do correio trouxe esta carta para você. É do Elói, lá de Porto Cinza. Ele escreveu "urgente" três vezes.'), 'Você abre a carta e lê em voz alta.',
    ]);
    VA.sfx('pagina'); await fala([
      F('eloi', 'Elói', '"Oi, {nome}. Estou escrevendo com pressa, e a minha letra já é ruim sem pressa. Desculpe."'), F('eloi', 'Elói', '"Há três noites, as estrelas mudaram de lugar. Achei que a luneta tinha quebrado. Não quebrou. As estrelas estão formando um desenho."'),
      F('eloi', 'Elói', '"É um navio com uma caveira vermelha na vela. Ele chega a Tryburg no meio da névoa, devagar, sem ninguém no leme."'), F('eloi', 'Elói', '"Atrás do navio, as estrelas se apagam. Some o céu, some o mar, some tudo. Pelas minhas contas, isso acontece daqui a alguns anos."'),
      F('eloi', 'Elói', '"Mas preste atenção: as estrelas mostram o que vai acontecer SE ninguém fizer nada. E elas ainda estão se mexendo. Ainda dá tempo de mudar. Do seu amigo, Elói."'),
    ]);
    const jack = sou('pirata') ? p : acha(cena, 'pirata'); if (jack) olharPara(cena, jack); await VA.esperar(500); if (jack && jack !== p) { jack.dir = 'down'; cena.parar(jack); }
    await fala([
      sou('pirata') ? 'Ninguém fala nada. Todo mundo olha para você. Depois da festa, você comprou um navio com uma caveira vermelha na vela.' : 'Ninguém fala nada. Todo mundo olha para o ' + curto('pirata') + '.',
      heroi('pirata', 'Não me olhem assim. ...Tá bom. É o meu navio. É o navio que eu comprei depois da festa.'),
      sou('pirata') ? 'O seu coração falha uma batida. Você conta até dois. Ele bate de novo.' : `O ${curto('pirata')} põe a mão no peito, sem perceber. O coração dele falhou outra vez.`,
    ]);
    if (jack) VA.combate.flutuar(cena, jack.x, jack.y - 28, '...', '#ff9aa8'); await VA.esperar(700);
    await fala([
      heroi('templario', 'O Elói disse que ainda dá tempo. Então a gente muda esse desenho. Juntos, como no cais.'), heroi('paladina', 'O Troy concorda. Ele abanou o rabo na parte do "ainda dá tempo".'),
      heroi('barbaro', 'Um navio sem ninguém no leme? Eu seguro o leme! ...Como é que segura um leme?'), heroi('anao', 'Navio. Tinha que ser navio. Mas eu vou com vocês.'), YOU('É isso. Alguém tem que fazer alguma coisa. É pra isso que serve uma guilda.'),
    ]);
    if (rec) olharPara(cena, rec); p.dir = 'up'; cena.parar(p);
    await fala([DAL('Os sacos roídos do porão e a carroça vieram do mesmo lugar: Serpiah. Vou mandar um corvo para lá agora mesmo.'), DAL('Descansem, todos vocês. A próxima missão é longe de casa.')]);
    f.a1 = 9; f.a1fim = true; VA.lore.liberar('a1_sono', true); VA.lore.liberar('a1_carta', true); recompensa(cena, 200, 120, [['pocao_cura', 2]]); VA.salvar();
    await VA.ui.cartao('Fim do Capítulo 1', 'A seguir: a vila que dormiu na colheita', async () => { est.min = 8 * 60; est.dia++; curar(); coroa.destroy(); voltar(cena, true); camVolta(cena); cena.atualizarJanelas(); VA.ui.atualizarHud(est, cena.def.nome); await VA.esperar(600); }); cena.desenharNoite(true); travar(cena, false); objetivo(); VA.ui.aviso('Páginas novas no Diário');
  }

  // ---------- o que o grupo e o Youssef dizem na guilda durante o capítulo ----------
  const DORMINDO = { templario: 'Fiz uma oração por eles. Os três sorriram ao mesmo tempo.', paladina: 'O Troy cheirou os três e abanou o rabo. Para ele, é só sono.', barbaro: 'Eu gritei no ouvido do lenhador. Ele nem piscou. O Bastião deixou cair uma panela.', pirata: 'Essa música não sai da minha cabeça. De onde eu conheço ela?', anao: 'Já vi mineiro dormir em pé. Mas assim, nunca.' };
  const GUARDANDO = { templario: 'Vamos fechar a entrada com os móveis. Pode descer, a gente vai logo depois.', paladina: 'Ninguém passa por mim. Nem pelo Troy.', barbaro: 'Eu carrego o sofá. Sozinho. Já desço!', pirata: 'Vai indo, {nome}. Alguém precisa mandar nesses móveis.', anao: 'Sofá pesado. Boa madeira. Já vou.' };
  const DEPOIS = { templario: 'O mosteiro pode esperar mais um pouco. Primeiro, a gente acorda essas pessoas.', paladina: 'O rei me chamou para a guarda dele. Pedi mais uns dias. Aqui ainda precisam de mim. E do Troy.', barbaro: 'O norte me espera. Mas profeta de verdade não deixa gente dormindo para trás.', pirata: 'O navio foi barato demais. Eu devia ter perguntado o motivo.', anao: 'A mina do meu clã não vai fugir. Primeiro, essa história da canção.' };
  const grupoAntes = H.falaCap2;
  H.falaCap2 = function (c) { const f = fl(), L = !(VA.cena && VA.cena.mapaId === 'guilda' && f.prologo) ? null : f.a1fim ? DEPOIS : f.a1 === 7 ? GUARDANDO : f.a1 >= 2 ? DORMINDO : null; return L && L[c] ? VA.ui.falar([F(c, curto(c), L[c])]) : grupoAntes(c); };
  const youAntes = H.youssefCap2;
  H.youssefCap2 = function (cena) { const f = fl(), t = !f.prologo || f.a1fim ? null : f.a1 === 8 ? 'O barulho parou! Eu já posso arrumar as garrafas. A Dalila quer falar com você.' : f.a1 === 7 ? 'A Adega Funda é fria e escura. Leia o aviso do lado da grade antes de mexer nas pipas.' : f.a1 >= 2 ? 'Três pessoas dormindo na minha guilda, e nenhuma acorda. Eu não gosto nada disso.' : null; return t ? VA.ui.falar([YOU(t)]) : youAntes(cena); };

  // ---------- entrar nos mapas e gatilhos ----------
  function deitarGuilda(cena) { const f = fl(); if (f.a3fim || f.a3 >= 14) return; // acordaram no Capítulo 3
    cena.dorme = cena.dorme || []; DORMEM.forEach(([c, , x, y, , sim], i) => { if (sim(f) && !cena.dorme[i]) cena.dorme[i] = deitar(cena, c, x, y, 'a1_dorme' + i); }); }
  const entrarAntes = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    const f = fl(), id = cena.mapaId; if (!f.prologo) return entrarAntes(cena);
    cena.dorme = null; cena.contando = false; if (!H.MAPAS34.includes(id) || id === 'adega') { cena.luta34 = null; cena.levantando34 = false; cena.avisos34 = []; cena.orbes34 = []; cena.protegido34 = 0; }
    if (id === 'adega') { VA.ui.chefe(null); cena.lutando = false; objetivo(); return true; }
    if (id === 'guilda') { deitarGuilda(cena); if (f.a1 === 6) { objetivo(); await tremorNaGuilda(cena); return true; } }
    return entrarAntes(cena);
  };
  const eventoAntes = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    const f = fl(); if (!/^a1_/.test(id)) return eventoAntes(cena, id); if (cena.emCena || cena.luta34 || cena.contando) return true;
    const conta = (p) => { cena.contando = true; p.finally(() => { cena.contando = false; }); }; // uma cena por vez, até o fim (a luta solta o jogo por um quadro)
    if (id === 'a1_porao' && f.a1 >= 1 && !f.a1rato) conta(porao(cena)); else if (id === 'a1_salapipas' && f.a1 === 7 && !f.a1pipas && f.a1sala !== 2) conta(salaDasPipas(cena)); else if (id === 'a1_ninho' && f.a1 === 7) conta(ninho(cena)); return true;
  };

  // ---------- Diário ----------
  const L = VA.lore, D = VA.desenho, { R, circulo, elipse } = D, W = 120, Hh = 64;
  Object.assign(L.ARTES, {
    a1_sono(g) { L.ceu(g, '#1a1438', '#5a3a6a'); R(g, '#5a3a2c', 0, 44, W, 20); for (let y = 48; y < Hh; y += 5) R(g, '#4a2e24', 0, y, W, 1); [['mercador', 24], ['aldeao2', 60], ['nortenho3', 96]].forEach(([c, x], i) => { const s = VA.arte.chars[c], m = VA.dims(c); R(g, '#c8a468', x - 16, 46, 32, 11); R(g, '#7a2a44', x - 16, 46, 32, 1); if (s && m.colDeitado !== undefined) g.drawImage(s, m.colDeitado * m.fw, 0, m.fw, m.fh, Math.round(x - m.fw / 2), Math.round(51 - m.fh / 2) + (m.sobeDeitado || 0), m.fw, m.fh); ['lua', 'peixe', 'folha'].forEach((k, j) => { if (j === i) VA.arte34.glifo(g, k, x - 3, 20 - i * 3, '#d8c8ff'); }); }); circulo(g, 106, 10, 2, '#4a3a6a'); },
    a1_rei(g) { L.ceu(g, '#1c1420', '#4a363e'); for (let i = 0; i < 40; i++) R(g, '#c8a050', 20 + ((i * 37) % 80), 56 + ((i * 7) % 7), 5, 1); g.drawImage(VA.arte34.tiras.a1_rei[0], 0, 0, 88, 74, 16, -8, 88, 74); [6, 110].forEach((x) => { R(g, '#f4e8c8', x, 40, 4, 16); R(g, '#ffd060', x + 1, 35, 2, 5); }); },
    a1_carta(g) { L.ceu(g, '#0c1030', '#28408a'); L.estrelas(g, 60, 17); const P = [[36, 40], [44, 48], [76, 48], [84, 40], [60, 40], [60, 12], [78, 32], [60, 34]]; [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7]].forEach(([a, b]) => D.linha(g, ...P[a], ...P[b], '#8ab0f0')); P.forEach(([x, y]) => { R(g, '#ffffff', x - 1, y, 3, 1); R(g, '#ffffff', x, y - 1, 1, 3); }); elipse(g, 67, 25, 3, 3, '#e04a54'); R(g, '#e04a54', 66, 28, 3, 2); },
  });
  const pag = (grupo, titulo, arte, texto) => ({ grupo, titulo, arte, texto });
  Object.assign(L.PAGINAS, {
    a1_sono: pag('mundo', 'O sono que não acaba', 'a1_sono', ['O Novato no porão, um lenhador no jantar, um carroceiro na estrada. Os três dormiram, e ninguém consegue acordar nenhum deles.', 'Eles respiram no mesmo ritmo e cantam a mesma música, de boca fechada. É a cantiga do Lago Espelho, a que faz a Vanae dormir. São três notas. Deviam ser quatro.', 'No lago, a pedra-sino da estrela não faz mais som, e o Bento esqueceu a última nota. A canção está perdendo pedaços.']),
    a1_rei: pag('lugares', 'O Rei dos Ratos', 'a1_rei', ['Embaixo da guilda fica a Adega Funda, onde o Youssef guardava vinho. Ela ficou fechada por três invernos.', 'Lá dentro, a névoa amarrou muitos ratos pelos rabos, e eles lutavam como um bicho só. O maior usava um aro de barril como coroa.', 'O grupo venceu, e o nó se desfez. Mas os ratos continuaram dormindo e cantando as mesmas três notas.']),
    a1_carta: pag('mundo', 'A carta do Elói', 'a1_carta', ['No céu de Porto Cinza, as estrelas mudaram de lugar. Elas formaram um navio de caveira vermelha, sem ninguém no leme. É igual ao navio que {pirata} comprou.', 'Segundo o Elói, é isso que vai acontecer daqui a alguns anos, se ninguém fizer nada.', 'Mas as estrelas ainda estão se mexendo. Ainda dá tempo de mudar o final.']),
  });
  ['a1_sono', 'a1_rei', 'a1_carta'].forEach((id) => { L.PAGINAS[id].etapa = 'Ato I'; }); // em que parte da aba História elas ficam
})();
