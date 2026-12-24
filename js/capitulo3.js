// VANAE — Prólogo: Capítulo 3, O Templo Afundado (Lago Espelho e templo).
// flags.capitulo3 e flags.c3: 1 = chegaram ao lago · 2 = Bento contou a cantiga (tocar as pedras-sino) · 3 = a água baixou
//   4 = dentro do templo (dois selos) · 5 = primeira porta aberta (galeria e coro) · 6 = segunda porta (arena)
//   7 = Guardião vencido (Isadora no espelho) · 8 = voltando para o acampamento · 9 = capítulo terminado (cap3)
(function () {
  const VA = window.VA, H = VA.historia, F = H.F;
  const fl = () => VA.estado.flags;
  const curto = (c) => VA.CLASSES[c].curto;
  const sorteio = (l) => l[(Math.random() * l.length) | 0];
  const tem = (c) => H.companheiros().includes(c);
  const sou = (c) => VA.estado.classe === c;
  const travar = (cena, sim) => { cena.emCena = sim; cena.travado = sim; if (sim) cena.parar(cena.player); };
  const objetivo = () => VA.ui.objetivo(H.objetivoAtual());
  const heroi = (c, t, nar) => (tem(c) ? F(c, curto(c), t) : nar || null);
  const fala = (l) => VA.ui.falar(l.filter(Boolean));
  const recompensa = (cena, ouro, xp, itens) => {
    const est = VA.estado; est.ouro += ouro; const cheio = [];
    (itens || []).forEach(([id, q]) => { if (!VA.inv.dar(id, q || 1)) cheio.push(id); });
    if (cheio.length) { est.ouro += cheio.length * 25; VA.ui.aviso('Mochila cheia: o que não coube virou ouro'); }
    VA.ui.atualizarHud(est, cena.def.nome); VA.inv.render(); VA.ui.aviso(`Recompensa: ${ouro} de ouro${itens && itens.length ? ' e itens' : ''}`);
    if (VA.xp && xp) VA.xp.ganhar(xp, cena);
  };
  const npc = (cena, id) => cena.npcs.find((n) => n.dados.id === id);
  const camera = (cena, x, y, ms) => { const c = cena.cameras.main; c.stopFollow(); c.pan(x, y, ms || 900, 'Sine.easeInOut'); return VA.esperar((ms || 900) + 60); };
  const camVolta = (cena) => { const c = cena.cameras.main; c.startFollow(cena.player, true, 0.15, 0.15); c.setFollowOffset(0, 12); };
  // troca o desenho de um objeto e acende a luz dele
  const acender = (cena, id, tex, r) => { const o = cena.objs[id]; if (!o) return; o.setTexture(tex); if (r) { cena.luzes.push({ x: o.x, y: o.y - o.height * 0.6, r }); cena.desenharNoite(true); } };
  const tirarAcao = (cena, acao) => { cena.interativos = cena.interativos.filter((i) => i.acao !== acao); };
  const sumir = (cena, id, acao) => { const o = cena.objs[id]; if (o) cena.tweens.add({ targets: o, alpha: 0, y: o.y - 10, duration: 420, onComplete: () => o.destroy() }); delete cena.objs[id]; if (acao) tirarAcao(cena, acao); };
  // abre uma porta de pedra: desce no chão e libera a passagem
  const abrirPorta = (cena, id, acao) => new Promise((res) => {
    const o = cena.objs[id]; tirarAcao(cena, acao); if (!o) return res();
    VA.sfx('tremor', { vol: 0.5 }); cena.cameras.main.shake(900, 0.003);
    for (let i = cena.solidos.length - 1; i >= 0; i--) { const z = cena.solidos[i]; if (Math.abs(z.x - o.x) < 6 && Math.abs(z.y - o.y) < 20 && z.width > 28) { cena.solidos.splice(i, 1); z.destroy(); } }
    const alt = o.height; cena.tweens.add({ targets: { k: 0 }, k: 1, duration: 1300, onUpdate: (tw, a) => { if (o.active) { const c = Math.round(alt * a.k); o.setCrop(0, 0, o.width, alt - c); o.y = o.y0 + c; } }, onStart: () => { o.y0 = o.y; }, onComplete: () => { o.destroy(); delete cena.objs[id]; res(); } });
    o.y0 = o.y;
  });
  const irMapa = (mapa, spawn) => { const cena = VA.cena; VA.estado.mapa = mapa; cena.scene.restart({ mapa, spawn }); };
  const tirarItem = (id) => { const est = VA.estado; let tirou = false; const lim = (l) => l && l.forEach((s, i) => { if (s && s.id === id) { l[i] = null; tirou = true; } }); lim(est.inv); Object.keys(est.baus || {}).forEach((k) => lim(est.baus[k])); VA.inv.render(); return tirou; };
  const curar = () => { const e = VA.estado; e.pv = e.pvMax; e.estamina = 100; if (VA.cena && VA.cena.def) VA.ui.atualizarHud(e, VA.cena.def.nome); };
  const LAYSA = (t, op) => F('laysa', 'Laysa', t, op), BENTO = (t, op) => F('bento', 'Bento', t, op), LIA = (t, op) => F('lia', 'Lia', t, op), ENC = (t) => F('encapuzado', '???', t), ISA = (t) => ({ n: 'Isadora', t });
  VA.cap34 = { fl, curto, sorteio, tem, sou, travar, objetivo, heroi, fala, recompensa, npc, camera, camVolta, acender, tirarAcao, sumir, irMapa, tirarItem, curar, LAYSA, ISA };
  const NOVOS = ['lago', 'templo', 'nothing', 'cais', 'observatorio', 'castelo', 'farol'];
  H.MAPAS34 = NOVOS;

  // ---------- objetivos ----------
  const objAntes = H.objetivoCap2;
  H.objetivoCap2 = function () {
    const f = fl(), m = VA.cena && VA.cena.mapaId;
    if (f.capitulo4 || !(f.c2 >= 11)) return objAntes();
    if (!f.capitulo3) return 'Fale com a Laysa em Riverwood para seguir até o Lago Espelho';
    const noT = m === 'templo';
    if (f.c3 <= 1) return m === 'lago' ? 'Fale com o Bento, o pescador, na casinha perto do cais' : 'Vá ao Lago Espelho (trilha do norte de Riverwood)';
    if (f.c3 === 2) return `Toque as quatro pedras-sino em volta do lago, na ordem da cantiga (${(f.c3sinos || []).length}/4)`;
    if (f.c3 === 3) return 'A água baixou! Siga a calçada de pedra até o templo';
    if (f.c3 === 4) return noT ? `Acenda os dois selos da porta: luz (oeste)${f.c3luz ? ' ✔' : ''} e água (leste)${f.c3agua ? ' ✔' : ''}` : 'Volte ao Templo Afundado e acenda os dois selos';
    if (f.c3 === 5) return 'Siga pela porta aberta até o grande sino da galeria';
    if (f.c3 === 6) return 'Entre no salão da adormecida, no fundo do templo';
    if (f.c3 === 8) return 'Volte para o acampamento na beira do lago';
    if (f.c3 >= 9) return m === 'lago' ? 'Fale com a Laysa no acampamento para partir para Nothingland' : 'Fale com a Laysa no acampamento do Lago Espelho';
    return null;
  };

  // ---------- começo: a Laysa, em Riverwood ----------
  const laysaAntes = H.falas.laysa;
  H.falas.laysa = async function (cena) {
    const f = fl();
    if (!(f.c2 >= 11) || f.capitulo3) return laysaAntes(cena);
    const v = await fala([
      LAYSA('Eu não dormi. Passei a noite com os papéis da Isadora, e achei o que faltava.'),
      LAYSA('O templo no fundo do Lago Espelho não foi feito para esconder uma arma. Foi feito para fazer uma coisa dormir.'),
      LAYSA('A Dama quer o medalhão e o rubi para usar lá embaixo. A gente precisa chegar antes dela.'),
      LAYSA('O lago fica a meio dia daqui, pela trilha do norte. Eu vou com vocês. Prontos?', [{ t: 'Vamos ao Lago Espelho', v: 'ir' }, { t: 'Ainda quero me preparar', v: 'nao' }]),
    ]);
    if (v !== 'ir') return VA.ui.falar([LAYSA('Sem pressa. Quando estiverem prontos, falem comigo.')]);
    f.capitulo3 = true; f.c3 = 1; delete f.ajudante; curar(); if (VA.estado.min > 570) VA.estado.dia++;
    VA.estado.min = 9 * 60 + 30; VA.salvar();
    travar(cena, true);
    const cam = cena.cameras.main;
    await new Promise((r) => { cam.once('camerafadeoutcomplete', r); cam.fade(900, 0, 0, 0, true); });
    await VA.ui.cartao('Prólogo: Capítulo 3', 'O Templo Afundado', async () => { irMapa('lago', 'sul'); await VA.esperar(700); });
  };
  const eventoAntes = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    const f = fl();
    if (id === 'trilha_norte' && f.c2 >= 11) { trilha(cena); return true; }
    if (id === 'porta_templo') { if (!cena.emCena) { if (f.c3 >= 3) cena.irPara('templo', 'entrada'); } return true; }
    if (id === 'galeria') { if (f.c3 === 5 && !f.c3coroVisto) chegaGaleria(cena); return true; }
    if (id === 'arena_templo') { if (f.c3 === 6) arena(cena); return true; }
    return eventoAntes(cena, id);
  };
  async function trilha(cena) {
    const f = fl(); if (cena.emCena) return;
    travar(cena, true);
    const v = await fala([f.capitulo3 ? 'A trilha se divide: para um lado, a Toca do Alfa, vazia. Para o outro, o Lago Espelho.' : 'A trilha se divide em duas: a Toca do Alfa, agora vazia, e um caminho antigo que desce para um lago.',
      f.capitulo3 ? { t: 'Para onde?', op: [{ t: 'Lago Espelho', v: 'lago' }, { t: 'Toca do Alfa', v: 'toca' }, { t: 'Ficar em Riverwood', v: 'nao' }] } : { t: 'A Laysa pediu para falar com vocês antes de ir. Voltar à Toca?', op: [{ t: 'Ficar em Riverwood', v: 'nao' }, { t: 'Toca do Alfa', v: 'toca' }] }]);
    cena.emCena = false;
    if (v === 'lago') return cena.irPara('lago', 'sul');
    if (v === 'toca') { f.c2toca = true; return cena.irPara('toca', 'entrada'); }
    await cena.andarAte(cena.player, cena.player.x, cena.player.y + 40, 90); travar(cena, false);
  }

  // ---------- entrar nos mapas ----------
  const entrarAntes = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    const f = fl(), id = cena.mapaId;
    if (id !== 'lago' && id !== 'templo') return entrarAntes(cena);
    VA.ui.chefe(null); cena.lutando = false; cena.luta34 = null; cena.levantando34 = false; cena.avisos34 = []; cena.orbes34 = []; cena.protegido34 = 0; objetivo();
    if (id === 'lago') {
      cena.interativos.push({ x: 304, y: 388, raio: 20, acao: 'pescar', topo: 380, rotulo: 'Pescar' });
      if (f.c3 === 1 && !f.c3chegou) await chegada(cena);
      else if (f.c3 === 3 && !f.c3viu) await aguaBaixou(cena);
      else if (f.c3 === 8) await acampamento(cena);
      return true;
    }
    cena.feixe34 = cena.add.graphics().setDepth(900001); luz(cena);
    if (f.c3 === 3) await entrarTemplo(cena);
    else if (f.c3 === 7) await isadora(cena);
    return true;
  };

  async function chegada(cena) {
    const f = fl(); travar(cena, true);
    await VA.esperar(700); await camera(cena, 488, 300, 1800);
    await fala([
      'O Lago Espelho. A água é tão parada que o céu parece ter caído ali dentro.',
      heroi('pirata', 'Isso não é normal. Água sempre se mexe. Até copo de rum se mexe.', 'Nem uma onda. Nem quando o vento passa.'),
      LAYSA('Aquelas pontas de pedra no meio são colunas. O templo inteiro está embaixo.'),
      'De algum lugar lá do fundo, abafado, vem um som: um sino. Depois outro.',
      heroi('anao', 'Quem é que toca sino debaixo d\'água?', 'O grupo se entreolha.'),
      LAYSA('Tem uma fumaça ali, perto do cais. Alguém mora aqui. Vamos perguntar. Eu monto o acampamento.'),
    ]);
    await camera(cena, cena.player.x, cena.player.y - 12, 900); camVolta(cena);
    f.c3chegou = true; VA.salvar(); travar(cena, false); objetivo();
  }

  // ---------- Bento, a cantiga e as pedras-sino ----------
  const CANTIGA = '"A lua desceu pra beber no lago,\no peixe pulou pra beijar a lua,\na folha caiu pra cobrir o peixe,\ne a estrela ficou, sozinha, acordada."';
  const ORDEM = ['lua', 'peixe', 'folha', 'estrela'], NOTA = { lua: 392, peixe: 494, folha: 587, estrela: 784 };
  async function bento(cena) {
    const f = fl(), est = VA.estado;
    if (f.c3 === 1) {
      const v = await fala([
        BENTO('Visita! Faz uns três invernos que não aparece visita. Vocês não são de imposto, são?'),
        'O velho tem uma vara de pescar numa mão e um pão na outra. Ele não larga nenhum dos dois.',
        BENTO('Bento. Pesco aqui desde que meu avô pescava aqui. E antes dele, o avô dele.', [{ t: 'E os sinos debaixo d\'água?', v: 'sino' }, { t: 'Precisamos chegar ao templo.', v: 'templo' }]),
      ]);
      await fala([
        v === 'sino' ? BENTO('Ah, vocês ouviram! É ela se mexendo. Quando ela se mexe, os sinos tocam.') : BENTO('No templo? Ele fica debaixo d\'água. Só dá pra entrar quando o lago abaixa.'),
        LAYSA('"Ela"?'),
        BENTO('A que dorme. Minha avó dizia que os sinos são uma canção de ninar. Enquanto eles tocam, ela não acorda.'),
        BENTO('Tem quatro pedras em volta do lago, cada uma com um sininho. Tocando na ordem da cantiga, a água abaixa. Eu só vi uma vez, era menino.'),
        CANTIGA,
        BENTO('Uma pedra pra cada verso. Só não errem a ordem, senão tem que começar tudo de novo.'),
        heroi('barbaro', 'Tocar sino na ordem certa. Pode deixar comigo. ...Melhor não deixar comigo.', null),
      ]);
      f.c3 = 2; f.c3sinos = []; VA.lore.liberar('cantiga'); VA.salvar(); objetivo();
      return;
    }
    // pescaria
    if (f.q_peixe === 1 && (f.q_peixes || 0) >= 3) {
      f.q_peixe = 2;
      await fala([BENTO('Três peixes-lua! Olha como brilham... Minha velha fazia isso com limão e alho. Senta, que eu divido.'), 'O Bento assa os peixes ali mesmo. Por uns minutos, ninguém fala de névoa, nem de deuses, nem de templo.', BENTO('Leva o que sobrou. E leva o meu pote de ouro também, que peixe não aceita moeda.')]);
      return recompensa(cena, 90, 45, [['peixe_lua', 3]]);
    }
    const ops = [{ t: 'Repete a cantiga?', v: 'cantiga' }];
    if (!f.q_peixe) ops.push({ t: 'Precisa de ajuda com a pesca?', v: 'pesca' }); else if (f.q_peixe >= 2) ops.push({ t: 'Quem é "ela", de verdade?', v: 'ela' });
    ops.push({ t: 'Até mais, Bento', v: 'tchau' });
    const v = await VA.ui.falar([BENTO(f.c3 >= 9 ? 'Desde que vocês voltaram, o lago está mais calmo. Bom trabalho.' : f.c3 >= 3 ? 'Oitenta anos que eu não via essa calçada. Oitenta!' : sorteio(['Ouviram? Os sinos tocaram de novo agorinha.', 'Peixe bom é peixe de noite.']), ops)]);
    if (v === 'cantiga') return VA.ui.falar([CANTIGA, BENTO('Lua, peixe, folha, estrela. Mais fácil que isso, só se eu for lá tocar.')]);
    if (v === 'ela') return VA.ui.falar([BENTO('Uma criatura enorme, que dorme debaixo da terra. Minha avó chamava ela de Vanae, igual ao continente.'), BENTO('Ela não é má. Só é grande demais. Se ela acordar e se mexer, cai tudo o que tem em cima.')]);
    if (v === 'pesca') {
      f.q_peixe = 1; f.q_peixes = 0; VA.salvar(); VA.ui.aviso('Missão: Peixes-lua do Bento');
      return VA.ui.falar([BENTO('Se preciso? Meu braço já não puxa peixe-lua. É bicho forte. Me traz três e eu faço um jantar.'), BENTO('Pesca na ponta do cais. Puxa quando ele cansar. Quando der tranco, solta a linha, senão arrebenta!')]);
    }
    return null;
  }
  async function tocarSino(cena, k) {
    const f = fl(); f.c3sinos = f.c3sinos || [];
    VA.sfx('sino', { f: NOTA[k] }); const o = cena.objs['sino_' + k]; if (o) cena.tweens.add({ targets: o, angle: 3, duration: 70, yoyo: true, repeat: 3, onComplete: () => o.setAngle(0) });
    if (f.c3 >= 3) return;
    if (f.c3 < 2) { await VA.ui.falar(['Uma pedra mais velha que as árvores, com um sino pequeno e um desenho gravado. O som corre pela água e some no meio do lago.', 'Do fundo, alguma coisa responde. Alguém por aqui deve saber o que isso quer dizer.']); return; }
    if (f.c3sinos.includes(k)) return;
    if (ORDEM[f.c3sinos.length] !== k) {
      const n = f.c3sinos.length; f.c3sinos.forEach((s) => { const i = cena.objs['sino_' + s]; if (i) i.setTexture('c3_sino_' + s); }); f.c3sinos = []; VA.sfx('errou'); VA.salvar(); objetivo();
      await VA.ui.falar([n ? 'O lago estremece. As pedras acesas se apagam, uma por uma. É preciso recomeçar.' : 'A pedra fica muda. Não é esta que começa a cantiga.', 'A cantiga dizia: primeiro a lua, que desceu para beber no lago...']);
      return;
    }
    f.c3sinos.push(k); acender(cena, 'sino_' + k, 'c3_sino_' + k + '_on', 50); VA.sfx('brilho'); VA.salvar(); objetivo();
    if (f.c3sinos.length < 4) { VA.ui.aviso(`A pedra acendeu (${f.c3sinos.length}/4)`); return; }
    cena.emCena = true; cena.travado = true; await VA.esperar(500);
    ORDEM.forEach((s, i) => setTimeout(() => VA.sfx('sino', { f: NOTA[s] }), i * 330)); await VA.esperar(1500);
    await camera(cena, 488, 270, 1300); VA.sfx('tremor', { vol: 0.6 }); VA.sfx('agua'); cena.cameras.main.shake(1800, 0.004);
    await VA.ui.falar(['As quatro notas se juntam numa só. A água do lago, que nunca se mexia, começa a descer.']);
    f.c3 = 3; VA.estado.x = cena.player.x; VA.estado.y = cena.player.y; VA.salvar();
    const cam = cena.cameras.main; await new Promise((r) => { cam.once('camerafadeoutcomplete', r); cam.fade(700, 220, 245, 250, true); });
    cena.reiniciarNoLugar();
  }
  async function aguaBaixou(cena) {
    const f = fl(); travar(cena, true); f.c3viu = true; cena.cameras.main.centerOn(488, 280); cena.cameras.main.stopFollow(); VA.sfx('agua', { vol: 0.6 }); await VA.esperar(1300);
    await fala(['No meio do lago, onde só havia pontas de pedra, há um templo. E um olho aberto em cima da porta.', heroi('paladina', 'Eu esperava que fosse bonito. Não esperava que fosse triste.', 'Ninguém fala por um momento.'), LAYSA('Mil anos embaixo d\'água, e as tochas continuam acesas. Vão. Eu fico aqui. Se a água subir, eu toco os sinos de novo.')]);
    await camera(cena, cena.player.x, cena.player.y - 12, 900); camVolta(cena); VA.salvar(); travar(cena, false); objetivo();
  }

  // ---------- templo ----------
  async function entrarTemplo(cena) {
    const f = fl(); travar(cena, true); await VA.esperar(700);
    await fala(['Dentro, o ar é frio e limpo. A água sobe pelas paredes, em vez de descer.', 'No fundo do salão, uma porta de pedra com dois selos apagados. A oeste, uma sala iluminada. A leste, barulho de água.',
      heroi('templario', 'Luz de um lado, água do outro. Meu livro fala disso: "o que dorme precisa das duas".', 'Luz de um lado, água do outro. Os dois selos devem abrir a porta.'), heroi('anao', 'Isto aqui é trabalho de pedreiro bom. Não encostem em nada. Menos eu.', null)]);
    f.c3 = 4; VA.salvar(); travar(cena, false); objetivo();
  }
  // feixe de luz da ala oeste: segue os espelhos bloco a bloco
  function luz(cena) {
    const f = fl(), E = VA.ESPELHOS, g = cena.feixe34; if (!g || !g.active) return false; g.clear();
    if (f.c3 < 4 && f.c3 !== 3) return false;
    const viras = E.pecas.map((p, i) => (f.c3luz && i < 4 ? E.certo[i] : (f.c3esp && f.c3esp[i]) || p[2]));
    let [x, y] = E.emissor, dx = 1, dy = 0, ok = false; const pt = (a, b) => ({ x: (E.origem[0] + a) * 16 + 8, y: (E.origem[1] + b) * 16 + 1 }), pts = [pt(x, y)];
    for (let k = 0; k < 90; k++) {
      x += dx; y += dy; if (x < 0 || y < 0 || x >= E.larg || y >= E.alt) { pts.push(pt(x - dx * 0.5, y - dy * 0.5)); break; }
      if (x === E.receptor[0] && y === E.receptor[1]) { pts.push(pt(x, y)); ok = true; break; }
      const i = E.pecas.findIndex((p) => p[0] === x && p[1] === y); if (i < 0) continue;
      pts.push(pt(x, y)); if (viras[i] === '/') [dx, dy] = [-dy, -dx]; else [dx, dy] = [dy, dx];
    }
    [[9, 0xffd870, 0.16], [5, 0xffe9a0, 0.4], [2, 0xffffff, 0.95]].forEach(([l, c, a]) => { g.lineStyle(l, c, a); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.strokePath(); });
    pts.slice(1, -1).forEach((p) => g.fillStyle(0xffffff, 0.8).fillCircle(p.x, p.y, 2.5));
    return ok;
  }
  async function girar(cena, i) {
    const f = fl(), E = VA.ESPELHOS; if (f.c3luz) return VA.ui.falar(['O espelho está quente. A luz passa por ele e segue até o cristal.']);
    if (f.c3 < 4) return null;
    f.c3esp = E.pecas.map((p, k) => (f.c3esp && f.c3esp[k]) || p[2]); f.c3esp[i] = f.c3esp[i] === '/' ? '\\' : '/';
    const o = cena.objs['espelho' + i]; o.setTexture(f.c3esp[i] === '/' ? 'c3_espelho_a' : 'c3_espelho_b'); VA.sfx('pino'); cena.tweens.add({ targets: o, scaleX: 0.7, duration: 80, yoyo: true });
    if (!luz(cena)) return null;
    f.c3luz = true; acender(cena, 'receptor', 'c3_cristal_on', 80); acender(cena, 'selo_luz', 'c3_selo_on', 34); VA.sfx('brilho'); cena.cameras.main.flash(500, 255, 230, 140); VA.salvar(); objetivo();
    await fala(['A luz dobra a última esquina e bate em cheio no cristal. A sala inteira fica dourada.', 'No salão, um dos selos da porta acende.']); return selos(cena);
  }
  async function comportas(cena) {
    const f = fl(); if (f.c3agua) return VA.ui.falar(['A água corre livre pelos canos de bronze, cantando.']);
    if (f.c3 < 4) return null;
    if (!f.c3painel) { f.c3painel = true; await fala(['Um painel de bronze cheio de canos soltos. Do outro lado da parede, a água bate, querendo passar.', heroi('anao', 'É só ligar um lado no outro. Encanamento é encanamento, com deus ou sem deus.', null)]); }
    if (!await VA.enigmas.comportas()) return null;
    f.c3agua = true; acender(cena, 'painel', 'c3_painel_on', 80); acender(cena, 'selo_agua', 'c3_selo_on', 34); VA.sfx('agua'); cena.cameras.main.flash(500, 120, 220, 255); VA.salvar(); objetivo();
    await fala(['A água encontra o caminho e corre para o coração do templo.', 'No salão, um dos selos da porta acende.']); return selos(cena);
  }
  async function selos(cena) {
    const f = fl(); if (!(f.c3luz && f.c3agua) || f.c3 !== 4) return;
    cena.emCena = true; cena.travado = true; await camera(cena, 464, 690, 1100); await abrirPorta(cena, 'porta1', 'porta_templo1'); f.c3 = 5; VA.salvar();
    await fala(['Com os dois selos acesos, a porta desce para dentro do chão, sem pressa nenhuma.']); await camera(cena, cena.player.x, cena.player.y - 12, 900); camVolta(cena); travar(cena, false); objetivo();
  }
  async function chegaGaleria(cena) {
    const f = fl(); if (cena.emCena) return; f.c3coroVisto = true; travar(cena, true); await camera(cena, 464, 430, 900);
    await fala(['Uma galeria. Nas paredes, quatro murais. No meio, um sino de bronze maior que uma pessoa.', 'Ninguém encosta nele, mas ele está vibrando. Baixinho, ele repete quatro notas.', heroi('pirata', 'Ele quer que a gente cante junto. Olha, eu canto muito mal.', 'Ele parece esperar uma resposta.'), 'Olhe os murais, se quiser. Depois, toque o sino.']);
    await camera(cena, cena.player.x, cena.player.y - 12, 700); camVolta(cena); VA.salvar(); travar(cena, false);
  }
  async function coro(cena) {
    const f = fl(); if (f.c3 >= 6) { VA.sfx('sino', { f: 262 }); return VA.ui.falar(['O sino responde com uma nota só, comprida e calma.']); }
    if (f.c3 !== 5) return null;
    if (!await VA.enigmas.coro({ etapas: [3, 4, 5] })) return null;
    cena.emCena = true; cena.travado = true; VA.sfx('sino', { f: 262 }); cena.cameras.main.shake(700, 0.004);
    await fala(['O sino se cala, satisfeito. E então as estátuas da galeria viram a cabeça.', heroi('barbaro', 'AGORA SIM. Eu tava achando esse templo muito parado.', 'São guardas. Acordaram com a música.')]);
    travar(cena, false);
    await VA.lutas34.lutar(cena, (c) => { VA.lutas34.vigia(c, 340, 440); VA.lutas34.vigia(c, 588, 440); VA.lutas34.vigia(c, 464, 412); }, { volta: { x: 464, y: 520 } });
    cena.emCena = true; cena.travado = true; await camera(cena, 464, 370, 900); await abrirPorta(cena, 'porta2', 'porta_templo2'); f.c3 = 6; VA.salvar();
    await fala(['A segunda porta se abre. De dentro sai um ar morno, que vai e volta. Parece uma respiração.']); await camera(cena, cena.player.x, cena.player.y - 12, 700); camVolta(cena); travar(cena, false); objetivo();
  }

  // ---------- Guardião de Pedra ----------
  async function arena(cena) {
    const f = fl(); if (cena.emCena || cena.luta34) return; travar(cena, true); await camera(cena, 464, 170, 1200);
    if (!f.c3arena) {
      f.c3arena = true;
      await fala(['Um salão redondo. No alto, a estátua de uma criatura enorme, encolhida, de olhos fechados. No altar, três encaixes vazios.', LAYSA_LONGE(), heroi('templario', 'Três encaixes: a névoa, a joia de sangue, o coração do mar. É uma fechadura, e o meu rubi é uma das chaves.', 'Três encaixes: a névoa, a joia de sangue, o coração do mar. É uma fechadura.'), 'O rubi esquenta. As pedras do chão se juntam e ficam de pé.']);
    } else await fala(['As pedras do chão se juntam e ficam de pé outra vez.']);
    const p = cena.player; VA.sfx('tremor'); cena.cameras.main.shake(1200, 0.006);
    cena.guard34 = null; await VA.esperar(700);
    const luta = VA.lutas34.lutar(cena, (c) => { c.guard34 = VA.lutas34.guardiao(c, 464, 200); }, { volta: { x: 464, y: 300 } });
    await fala([{ n: 'Guardião de Pedra', t: 'QUEM ACORDA A QUE SONHA?' }, heroi('paladina', 'Ninguém quer acordar ninguém! Olha, ele não vai escutar, vai?', 'Ele não vai escutar.'), 'Quando o chão ficar vermelho, saia de perto (ou pule). Depois da pancada, ele fica aberto: é a hora de bater.']);
    camVolta(cena); travar(cena, false); void p;
    VA.ui.objetivo('Derrote o Guardião de Pedra'); await luta;
    f.c3 = 7; VA.salvar(); await isadora(cena);
  }
  const LAYSA_LONGE = () => heroi('anao', 'É ela. É a coisa que o meu clã achou dormindo no fundo da mina.', 'É a mesma criatura dos murais: a que dorme debaixo do mundo.');

  // ---------- Isadora no espelho e o Encapuzado ----------
  async function isadora(cena) {
    const f = fl(); travar(cena, true); VA.ui.chefe(null); VA.ui.objetivo(null); const p = cena.player;
    p.setPosition(464, 262); p.body.reset(464, 262); p.dir = 'up'; cena.parar(p); await camera(cena, 464, 190, 900);
    await fala([{ n: 'Guardião de Pedra', t: 'Vocês... não vieram acordar ela. Vieram proteger. Desculpem este velho guarda.' }, 'O Guardião se ajoelha e vira pedra outra vez. Onde ele estava, a água se junta num espelho de pé.']);
    const e = cena.add.image(464, 236, 'c3_isadora').setOrigin(0.5, 1).setDepth(236).setAlpha(0).setScale(1, 0.1); cena.tweens.add({ targets: e, alpha: 1, scaleY: 1, duration: 1200, ease: 'Back.easeOut' }); cena.luzes.push({ x: 464, y: 196, r: 110 }); cena.desenharNoite(true); VA.sfx('gelo');
    const boia = cena.tweens.add({ targets: e, y: 232, duration: 1500, yoyo: true, repeat: -1, delay: 1300, ease: 'Sine.easeInOut' }); await VA.esperar(1500);
    await fala([
      'No espelho, no lugar do reflexo de vocês, uma mulher de cabelo escuro. Ela olha para cada um, contando.', ISA('Cinco. Ótimo. Os murais falam de cinco. E o Youssef sempre gostou de mesa cheia.'), heroi('templario', 'Você é a Isadora. A cartógrafa.', 'Isadora. A cartógrafa que a névoa levou.'),
      ISA('A névoa não mata, ela prende. Estou aqui dentro há trinta anos. Tenho pouco tempo, então escutem.'), ISA('Vanae é quem segura o chão. O continente inteiro está em cima dela. Se ela acordar de uma vez, tudo cai.'),
      ISA('A Corte precisa de três chaves: a névoa que fala, que é a Dama. A joia de sangue, que está com vocês. E o coração do mar.'), ISA('E isto quase ninguém sabe: o coração do mar não é uma pedra. Ele bate no peito de uma pessoa.'),
      sou('pirata') ? 'Sem perceber, você leva a mão ao peito.' : heroi('pirata', '...Por que é que todo mundo olhou pra mim?', null),
      ISA('Eu deixei a explicação em Nothingland, no observatório de Porto Cinza. Procurem o Elói e digam o meu nome.'), ISA('E digam ao Youssef que eu não me arrependo de ter empurrado ele para o barco.'),
    ]); f.isadora = true; VA.lore.liberar('espelho');
    // o Encapuzado
    if (cena.troy) VA.sfx('rosnado'); const enc = cena.criarNpc({ id: 'enc', char: 'encapuzado', x: 464, y: 306, dir: 'up' }); enc.setAlpha(0); cena.tweens.add({ targets: enc, alpha: 1, duration: 900 }); VA.sfx('sombrio');
    p.dir = 'down'; cena.parar(p); await camera(cena, 464, 262, 700);
    await fala(['O Troy começa a rosnar para a porta. Tem alguém parado ali. Ninguém ouviu entrar.', ENC('Bonito discurso, Isadora. Trinta anos presa, e continua falando demais.'), ISA('Não deixem ele chegar perto do...'), 'O homem de capuz levanta um dedo, e o espelho racha de cima a baixo.']);
    boia.stop(); VA.sfx('quebrar'); cena.cameras.main.flash(300, 200, 230, 255); cena.tweens.add({ targets: e, alpha: 0, scaleX: 1.2, duration: 700, onComplete: () => e.destroy() });
    const nomes = ['anao', 'barbaro', 'paladina', 'pirata', 'templario'].map(curto);
    await fala([ENC(`Boa noite, ${nomes[0]}. ${nomes[1]}. ${nomes[2]}. ${nomes[3]}. ${nomes[4]}. Vocês foram longe.`), heroi('barbaro', 'Eu te conheço? Eu conheço essa voz.', 'A voz é familiar. É isso o que mais assusta.'), ENC('Vocês fizeram a parte difícil. Obrigado. Eu fico com isto.')]);
    await cena.andarAte(enc, p.x, p.y + 20, 190); VA.sfx('susto'); cena.cameras.main.flash(260, 120, 0, 40);
    tirarItem('joia_rubi'); f.rubiRoubado = true;
    await fala([sou('templario') ? 'Você sente o bolso ficar leve. O rubi está na mão dele. Você não viu a mão se mexer.' : `O bolso ${tem('templario') ? 'do ' + curto('templario') : ''} fica leve. O rubi está na mão dele. Ninguém viu a mão se mexer.`, heroi('templario', 'DEVOLVE ISSO!', 'Você avança, mas acerta só fumaça.'), ENC('O medalhão pode ficar com vocês. Ele me mostra onde vocês estão.')]);
    enc.setVelocity(0, 0); const fum = cena.add.particles(enc.x, enc.y - 10, 'particula', { speed: { min: 8, max: 40 }, lifespan: 1100, scale: { start: 1.7, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0x1a1428, 0x443868, 0x7a5ce0], frequency: 18 }).setDepth(900); cena.tweens.add({ targets: enc, alpha: 0, duration: 700 }); await VA.esperar(1000); fum.stop(); cena.removerNpc(enc);
    await fala(['Sobra só um cheiro. Cinza... e cerveja.', heroi('pirata', 'Ele sabia o nome da gente. Todos os nomes.', 'Ele sabia o nome de todos vocês.'), heroi('anao', 'Vamos sair daqui. Agora.', 'É hora de sair daqui.')]);
    f.c3 = 8; VA.salvar(); camVolta(cena); cena.emCena = false; cena.irPara('lago', 'acampamento');
  }

  async function acampamento(cena) {
    const f = fl(), est = VA.estado; travar(cena, true); est.min = 20 * 60 + 10; cena.desenharNoite(true); curar(); const p = cena.player; p.setPosition(760, 634); p.body.reset(760, 634); p.dir = 'right'; cena.parar(p);
    const L = [[738, 602], [812, 640], [784, 656], [832, 604]]; VA.grupo.herois(cena).forEach((n, i) => { n.modo = 'fixo'; n.setPosition(...L[i % 4]); n.body.reset(...L[i % 4]); n.dir = n.x < 784 ? 'right' : 'left'; cena.parar(n); });
    cena.cameras.main.stopFollow(); cena.cameras.main.centerOn(784, 610); await VA.esperar(900);
    await fala([
      'Noite. A água do lago subiu de novo, devagar, até só sobrarem as pontas de pedra. Ninguém está com fome.', LAYSA('Ela está viva. A Isadora está viva lá dentro. ...Trinta anos. E ela perguntou do Youssef.'), LAYSA('E o homem de capuz. Não era a Dama. Era alguém que manda nela.'),
      heroi('templario', 'Ele levou o rubi. O mosteiro inteiro queimou por aquela pedra e eu perdi num piscar de olhos.', 'O bolso vazio pesa mais do que o rubi pesava.'), heroi('paladina', 'Você não perdeu. Tiraram. E a gente vai buscar.', null), heroi('barbaro', 'Nothingland é gelo e gente séria. Eu levo o hidromel.', null),
      LAYSA('Ele já tem a joia, e a Dama obedece a ele. Só falta o coração do mar. A gente precisa descobrir quem é essa pessoa antes dele.'), sou('pirata') ? 'O seu coração bate no ritmo das ondas. Você sempre achou que era coisa de marinheiro.' : heroi('pirata', 'Parem de olhar pra mim. É só um coração. Todo mundo tem um.', null),
      LAYSA('Porto Cinza, então. O Bento deve conhecer alguém com um barco. Agora durmam, que a viagem é longa.'),
    ]);
    f.c3 = 9; f.cap3 = true; VA.lore.liberar('guardiao', true); VA.xp.ganhar(60, cena); VA.salvar(); const cam = cena.cameras.main;
    await new Promise((r) => { cam.once('camerafadeoutcomplete', r); cam.fade(1300, 0, 0, 0, true); }); await VA.esperar(300);
    await VA.ui.cartao('Fim do Capítulo 3', 'A seguir: O Coração do Mar', async () => { est.min = 8 * 60; est.dia++; est.x = 760; est.y = 634; cena.reiniciarNoLugar(); await VA.esperar(700); });
  }

  // ---------- missões secundárias ----------
  async function pagina(cena, i) {
    const f = fl(); f.paginas = f.paginas || []; if (f.paginas.includes(i)) return; f.paginas.push(i); sumir(cena, 'pagina' + i, 'pagina_' + i); VA.sfx('pagina'); VA.salvar();
    const T = ['"Dia 3. O lago não tem peixe comum. O pescador diz que eles brilham quando ela sonha. Y. riu de mim por anotar isso."', '"Dia 9. Desenhei a margem norte. Há marcas de pés na lama, de alguém que andou para dentro da água e não voltou. Não contei para Y."', '"Dia 12. O templo escuta. Se você canta para ele, ele abre. É melhor companhia que muita gente."', '"Dia 15. A Corte tem um rosto que não é máscara. Ele senta entre as pessoas e pede uma bebida. Preciso avisar Y. antes de..." O resto foi rasgado. Quem é "Y."? Só pode ser o Youssef.'];
    await fala(['Uma página arrancada de um caderno, com letra miúda e desenhos de mapa.', T[i], f.paginas.length === 4 ? 'São as quatro páginas. A Laysa precisa ver isto.' : f.paginas.length === 1 ? 'A letra é da Isadora. Deve haver mais delas por aqui. A Laysa vai querer ler.' : null]); VA.ui.aviso(`Páginas da Isadora: ${f.paginas.length}/4`);
  }
  async function lia(cena) {
    const f = fl(), n = (f.lantAcesas || []).length;
    if (!f.q_lant) {
      const v = await VA.ui.falar([LIA('Vocês têm fogo? Desculpa. Boa tarde. Vocês têm fogo?'), LIA('Meu pai se afogou aqui. Muita gente se afogou aqui. A vila colocava cinco lanternas na margem, pra eles acharem o caminho.'), LIA('Agora só tem eu, e eu não alcanço a metade. Acende pra mim?', [{ t: 'Eu acendo as cinco', v: 'sim' }, { t: 'Agora não', v: 'nao' }])]);
      if (v !== 'sim') return VA.ui.falar([LIA('Tudo bem. Se mudar de ideia, eu estou aqui.')]); f.q_lant = 1; f.lantAcesas = f.lantAcesas || []; VA.salvar(); VA.ui.aviso('Missão: Lanternas dos afogados'); return null;
    }
    if (f.q_lant === 1 && n >= 5) { f.q_lant = 2; await VA.ui.falar(['As cinco luzes tremem na margem. No fundo do lago, por um segundo, outras cinco respondem.', LIA('Viu? Eles acharam. ...Oi, pai.'), LIA('Isso era dele. Não serve em mim, e ele ia gostar de você.')]); return recompensa(cena, 70, 45, [['sino_prata', 1], ['pocao_forte', 1]]); }
    return VA.ui.falar([LIA(f.q_lant === 2 ? 'Agora eu venho toda noite conversar com o meu pai.' : `Ainda ${5 - n === 1 ? 'falta uma' : 'faltam ' + (5 - n)}. Tem uma perto de mim, uma em cada canto do lago, e uma lá do outro lado.`)]);
  }
  async function lanterna(cena, i) {
    const f = fl(); f.lantAcesas = f.lantAcesas || []; if (f.lantAcesas.includes(i)) return VA.ui.falar(['A chama não treme, nem com o vento.']);
    if (!f.q_lant) return VA.ui.falar(['Uma lanterna velha, apagada. Tem um nome gravado na madeira, gasto demais para ler.']);
    f.lantAcesas.push(i); acender(cena, 'lant' + i, 'c3_lanterna_on', 60); VA.sfx('fogo', { vol: 0.6 }); VA.ui.aviso(f.lantAcesas.length >= 5 ? 'As cinco lanternas estão acesas: volte até a Lia' : `Lanternas acesas: ${f.lantAcesas.length}/5`); VA.salvar(); return null;
  }
  async function pescar(cena) {
    const f = fl(); if (!f.q_peixe) return VA.ui.falar(['A ponta do cais. Uma sombra comprida passa embaixo das tábuas, brilhando um pouco. Um pescador saberia o que é isso.']);
    if (!await VA.enigmas.pesca({ dif: 1 + Math.min(2, f.q_peixes || 0) * 0.08 })) return VA.ui.aviso('O peixe escapou. Tente de novo!');
    if (f.q_peixe === 1 && (f.q_peixes || 0) < 3) { f.q_peixes = (f.q_peixes || 0) + 1; VA.sfx('item'); VA.ui.aviso(f.q_peixes >= 3 ? 'Três peixes-lua! Leve para o Bento' : `Peixe-lua: ${f.q_peixes}/3`); VA.salvar(); } else { VA.inv.dar('peixe_lua'); VA.ui.aviso('Encontrou: Peixe-lua'); } return null;
  }
  async function laysaLago(cena) {
    const f = fl();
    if ((f.paginas || []).length >= 4 && !f.q_paginas) {
      f.q_paginas = 2; VA.lore.liberar('paginas'); await fala([LAYSA('Onde vocês acharam isto? Eu conheço essa letra. Foi com ela que eu aprendi a ler.'), 'A Laysa lê as quatro páginas duas vezes, sem falar nada. Na última, ela para.', LAYSA('"Ele senta entre as pessoas e pede uma bebida." ...Ela descobriu quem era o Pai. Por isso a névoa veio atrás dela.'), LAYSA('Obrigada. De verdade. Fiquem com isto. Eu guardava para um dia importante. É hoje.')]); return recompensa(cena, 100, 55, [['pocao_forte', 2]]);
    }
    if (f.c3 >= 9 && H.partirNothing) return H.partirNothing(cena);
    const v = await VA.ui.falar([LAYSA(f.c3 <= 1 ? 'Falem com o pescador. Gente que mora perto de lugar estranho sempre sabe mais do que diz.' : f.c3 === 2 ? 'Quatro pedras, quatro versos. Prestem atenção na ordem.' : 'O templo está aberto. Eu cuido do lago.', [{ t: 'O que a Isadora procurava aqui?', v: 'isa' }, { t: 'Quem construiu o templo?', v: 'quem' }, { t: 'Preciso ir', v: 't' }])]);
    if (v === 'isa') return VA.ui.falar([LAYSA('Um jeito de vencer sem acordar nada. Ela arrancou as páginas mais importantes do caderno e espalhou por aqui, com medo de alguém ler.'), LAYSA('Se acharem alguma, tragam para mim.')]);
    if (v === 'quem') return VA.ui.falar([LAYSA('Os primeiros povos, muito antes de Tryburg. Eles ouviram a respiração embaixo da terra e, em vez de fugir, fizeram uma canção de ninar.'), LAYSA('Gosto deles.')]); return null;
  }
  const MURAIS = [['A criatura dorme embaixo do mundo. Sobre ela, em vez de chuva, caem sinos.', 'Embaixo, está escrito: "Que a canção nunca acabe."'], ['Cinco pessoas em roda, cinco cores, e um olho fechado no meio.', '"Quando a canção falhar, cinco cantam no lugar dela."', () => heroi('anao', 'Cinco. A gente é cinco. Não gostei.', 'Vocês são cinco.')], ['Um navio com uma caveira vermelha na vela, sozinho no mar.', '"O mar emprestou o seu coração a um homem. O mar nunca dá nada."'], ['Um homem de chapéu, na água, troca o coração dele pelo coração do mar.', () => heroi('pirata', 'Bonito chapéu.', sou('pirata') ? 'O chapéu do homem é igual ao seu.' : null)]];

  Object.assign(H.falas, {
    bento, lia, laysa_lago: laysaLago, pescar, comportas, coro,
    bento_casa: () => VA.ui.falar(['Cheiro de peixe, fumo e madeira velha. Na porta, riscos de altura de criança, de muitas crianças, de muitos anos.']),
    placa_lago: () => VA.ui.falar(['"LAGO ESPELHO. Não nade. Não grite. Se ouvir um sino, volte para casa."']),
    fogueira_lago: async (cena) => { const v = await VA.ui.falar(['O fogo está bom.', { t: 'Descansar um pouco?', op: [{ t: 'Descansar (recupera a vida)', v: 's' }, { t: 'Agora não', v: 'n' }] }]); if (v === 's') { curar(); VA.sfx('cura'); VA.estado.min = (VA.estado.min + 120) % 1440; cena.desenharNoite(true); VA.ui.aviso('Vida e estamina recuperadas'); } },
    adormecida: () => fala(['A estátua da que dorme. Se você encosta a mão, dá para jurar que ela respira.', 'No altar, três encaixes: uma espiral de névoa, uma gota e uma onda.']),
    porta_templo1: () => VA.ui.falar(['Uma porta de pedra com um olho fechado. Dos lados, dois selos: um sol a oeste, uma onda a leste.']), porta_templo2: () => VA.ui.falar(['Trancada. O sino da galeria vibra cada vez que você encosta nela.']),
  });
  ORDEM.forEach((k) => { H.falas['sino_' + k] = (cena) => tocarSino(cena, k); });
  for (let i = 0; i < 6; i++) H.falas['espelho_' + i] = (cena) => girar(cena, i);
  for (let i = 0; i < 5; i++) H.falas['lanterna_' + i] = (cena) => lanterna(cena, i);
  for (let i = 0; i < 4; i++) { H.falas['pagina_' + i] = (cena) => pagina(cena, i); H.falas['mural_' + i] = async () => { const f = fl(); await fala(MURAIS[i].map((t) => (typeof t === 'function' ? t() : t))); f.murais = f.murais || []; if (!f.murais.includes(i)) { f.murais.push(i); if (f.murais.length === 4) VA.lore.liberar('murais'); } }; }

  // ---------- falas do grupo nos mapas do capítulo ----------
  const falaAntes = H.falaCap2;
  H.falaCap2 = function (c) {
    const f = fl(), m = VA.cena && VA.cena.mapaId;
    if (m === 'lago') { const L = f.c3 >= 9 ? { templario: 'Eu vou buscar aquele rubi. Nem que seja no fim do mundo.', paladina: 'O Troy não quer sair de perto do lago. Acho que ele gostou da Isadora.', barbaro: 'Aquele do capuz correu de mim. Correu!', pirata: 'Tô bem. Tô ótimo. Para de perguntar do meu coração.', anao: 'Bento me ensinou a receita do peixe. Valeu a viagem.' } : { templario: 'Um templo feito para uma canção de ninar. Nunca li sobre isso.', paladina: 'O Troy bebeu a água do lago e espirrou bolhas. Isso é ruim?', barbaro: 'Um lago sem onda. Vou jogar uma pedra. ...Melhor não.', pirata: 'Escuta. Esse lago respira. Eu juro que respira.', anao: 'Quatro sinos, uma cantiga. É só não deixar o ' + curto('barbaro') + ' tocar.' }; return VA.ui.falar([F(c, curto(c), L[c])]); }
    if (m === 'templo') { const L = f.c3 === 4 ? { templario: 'O cristal da sala oeste quer luz. Gire os espelhos e siga o raio.', paladina: 'Dois espelhos ali só servem para confundir, repara.', barbaro: 'Posso quebrar a porta? ...Não posso quebrar a porta.', pirata: 'Do lado leste tem cano. Eu entendo de água, não de cano.', anao: 'O painel dos canos fica a leste. Comece pelo lado que já tem água.' } : { templario: 'Que a luz guarde quem dorme. E quem acorda.', paladina: 'Fica perto. O ar tá diferente.', barbaro: 'Pedra que anda também cai.', pirata: 'Os murais... não gostei do navio.', anao: 'Essas juntas têm mil anos e nem uma rachadura. Que inveja.' }; return VA.ui.falar([F(c, curto(c), L[c])]); }
    return falaAntes(c);
  };

  // ---------- todo quadro, lutas e desmaio (valem também para o Capítulo 4) ----------
  const atualizarAntes = H.atualizar;
  H.atualizar = function (cena, dt, livre) {
    if (atualizarAntes) atualizarAntes(cena, dt, livre);
    if (!NOVOS.includes(cena.mapaId) && !(cena.alvos || []).some((a) => a.mover)) return;
    VA.lutas34.atualizar(cena, dt, livre);
    if (NOVOS.includes(cena.mapaId)) { const ch = cena.alvos.find((a) => a.chefe && !a.quebrado); VA.ui.chefe(ch || null); }
    if (H.quadroCap4) H.quadroCap4(cena, dt, livre);
  };
  const derrotadoAntes = H.inimigoDerrotadoCap2;
  H.inimigoDerrotadoCap2 = function (cena, a) { if (!NOVOS.includes(cena.mapaId)) return derrotadoAntes(cena, a); VA.lutas34.derrotado(cena); return true; };
  const desmaioAntes = H.desmaioCap2;
  H.desmaioCap2 = function (cena) { if (!NOVOS.includes(cena.mapaId)) return desmaioAntes(cena); VA.lutas34.desmaio(cena); return true; };

  (VA.missoesSecundarias = VA.missoesSecundarias || []).push((f) => {
    const l = [];
    if (f.q_peixe === 1) l.push({ nome: 'Peixes-lua do Bento', passo: (f.q_peixes || 0) >= 3 ? 'Leve os três peixes para o Bento.' : 'Pesque na ponta do cais do Lago Espelho.', prog: `${f.q_peixes || 0}/3` });
    if ((f.paginas || []).length && !f.q_paginas) l.push({ nome: 'Páginas da Isadora', passo: f.paginas.length >= 4 ? 'Leve as páginas para a Laysa, no acampamento do lago.' : 'Procure as páginas rasgadas: duas em volta do lago, duas dentro do templo.', prog: `${f.paginas.length}/4` });
    if (f.q_lant === 1) l.push({ nome: 'Lanternas dos afogados', passo: (f.lantAcesas || []).length >= 5 ? 'Volte até a Lia.' : 'Acenda as cinco lanternas em volta do Lago Espelho.', prog: `${(f.lantAcesas || []).length}/5` });
    return l;
  });
})();
