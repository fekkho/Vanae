// VANAE — Ato I, Capítulo 2: as cenas, na ordem em que acontecem. Passos e falas curtas: js/ato1-cap2.js.
// Regra: o que a fala conta, a tela mostra. A cena só anda para a frente: depois do minigame ela continua de onde parou.
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, S = VA.cap34, L = VA.lutas34, HP = VA.historias, C2 = VA.c2, C = (C2.cenas = {});
  const { fl, sou, travar, objetivo, recompensa, camera, camVolta, curar, irMapa } = S, { com, CORES, aparece, caido, brota, anda, espera, sinal, T9, mostra, lembra, hora, escuro, abre, boss, pula, pose, voa, lascas, joga9, notas } = VA.cenaKit, { reunir, voltar, preparar, acha, olharPara } = VA.ato1;
  const fala = (l) => VA.ui.falar(l.filter(Boolean)), G = (c, n) => (t, op) => F(c, n, t, op), est = () => VA.estado;
  const DAL = G('recepcionista', 'Dalila'), LAY = G('laysa', 'Laysa'), JUCA = G('juca', 'Juca'), OTTO = G('otto', 'Rei Otto'), BAS = G('bastos', 'Capitão Bastos'), ARA = G('arauto', 'Arauto'), YOU = G('youssef', 'Youssef'), ABEL = G('abel', 'Seu Abel');
  const VOZ = (t) => ({ n: '???', t }), ESP = (t) => ({ n: 'O Espantalho', t }), HEROIS = ['templario', 'barbaro', 'pirata', 'anao', 'paladina'];
  // fala de um herói só quando ele está no mapa (e não é o que você joga)
  const eles = (cena, c, t, senao) => { const n = !sou(c) && acha(cena, c); return n ? F(c, VA.CLASSES[c].curto, t) : senao || null; };
  const vira = (a, d) => { if (a && a.active) { a.dir = d; VA.cena.parar(a); } }, salva = (n) => { fl().a2 = n; VA.salvar(); }, aqui = (cena) => HEROIS.filter((c) => !sou(c) && acha(cena, c));
  const balao = (cena, id, txt) => sinal(cena, id === 'eu' ? cena.player : acha(cena, id), txt || '!');
  // troca de mapa no meio de uma cena, com a tela escura ou com um cartão
  const passa = async (mapa, spawn, meio) => { C2.segura = true; irMapa(mapa, spawn); await espera(950); const c = VA.cena; c.emCena = c.travado = true; if (meio) await meio(c); C2.segura = false; return c; };
  const chove = (cena) => { const e = cena.add.particles(0, 0, 'particula', { x: { min: -330, max: 330 }, y: 0, speedY: { min: 420, max: 520 }, speedX: -70, lifespan: 1100, scaleX: 0.5, scaleY: { min: 4, max: 7 }, alpha: { start: 0.6, end: 0.35 }, tint: [0xa8c8ec, 0xd0e4fa], frequency: 9, quantity: 3 }).setDepth(900002), s = () => { const v = cena.cameras.main.worldView; e.setPosition(v.centerX, v.y - 30); }; s(); cena.events.on('update', s); cena.events.once('shutdown', () => cena.events.off('update', s)); return () => { e.stop(); cena.time.delayedCall(1200, () => { cena.events.off('update', s); e.destroy(); }); }; };
  const raioCeu = async (cena) => { cena.cameras.main.flash(260, 230, 235, 255); VA.sfx('trovao'); cena.cameras.main.shake(380, 0.004); await espera(420); };
  const corre = (cena, a, x, y) => VA.grupo.andar(cena, a, x, y, 130);
  // minigame que se pode repetir. 2 = venceu · 1 = um amigo ajudou (depois de três tentativas) · 0 = deixou para depois
  async function tenta(cena, qual, erro, extra) {
    const f = fl(), e = (f.a2err = f.a2err || {});
    for (;;) {
      travar(cena, true); if (await C2.jogos[qual](extra)) return 2; e[qual] = (e[qual] || 0) + 1;
      const op = [{ t: 'Tentar de novo', v: 1 }, { t: 'Parar por enquanto', v: 0 }]; if (e[qual] >= 3) op.splice(1, 0, { t: 'Pedir ajuda a um amigo', v: 2 });
      const v = await VA.ui.falar([{ t: e[qual] >= 3 ? 'Um amigo se oferece para ajudar. O prêmio fica um pouco menor.' : erro, op }]); if (v !== 1) return v === 2 ? 1 : 0;
    }
  }

  // ==================== coisas vivas de cada mapa ====================
  C2.vivo = function (cena) {
    const id = cena.mapaId, up = (fn) => { cena.events.on('update', fn); cena.events.once('shutdown', () => cena.events.off('update', fn)); };
    if (id === 'serpiah' && !(fl().a3fim || fl().a3 >= 8)) {
      const dorme = cena.npcs.filter((n) => /^z_/.test(n.dados.id)); dorme.forEach((n, i) => { n.dormindo = true; cena.tweens.add({ targets: n, angle: { from: -1.6, to: 1.6 }, duration: 1500, delay: i * 40, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
      const camas = !dorme.length ? C2.DORMEM.map(([, char, , , , x, y], i) => { const d = VA.dims(char), im = cena.add.image(x, y - 16 - (d.sobeDeitado || 0), 'char_' + char, 'deitado').setScale(d.esc || 1).setFlipY(true).setDepth(y + 4), mt = cena.add.image(x, y + 2, 'a1_manta' + (i % 3)).setOrigin(0.5, 1).setDepth(y + 5); cena.tweens.add({ targets: im, scaleY: (d.esc || 1) * 1.05, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); return { x, y: y - 14, mt }; }) : [];
      const l = dorme.length ? dorme : camas; let i = 0; cena.time.addEvent({ delay: 620, loop: true, callback: () => { const a = l[i++ % l.length]; if (a && !VA.ui.ocupado) VA.combate.flutuar(cena, a.x + 9, a.y - (dorme.length ? 30 : 8), 'z', '#d8c8ff'); } });
    }
    if (id === 'moinho' || id === 'moinho2') {
      up((t, dt) => { const p = cena.player; if (!p || !p.active || cena.emCena || cena.travado || VA.ui.ocupado || p.altura > 4 || (id === 'moinho' && !(fl().a2 >= 6))) return; const e = C2.ESTEIRAS[id].find(([x, y, w, h]) => p.x > x && p.x < x + w && p.y > y && p.y < y + h); if (!e) return; const s = Math.min(dt, 40) * 0.05, x = p.x + e[4] * s, y = p.y + e[5] * s; if (L.kit.cabe(cena, x, y)) p.setPosition(x, y); });
    }
    if (id === 'moinho2') {
      cena.travas = [[], [], []]; C2.travar = (c) => [0, 1, 2].forEach((i) => trava(c, i)); C2.travar(cena); const g = C2.giroDe(fl()); [[0], [1], [2]].forEach(([i]) => cena.objs['alav' + i] && cena.objs['alav' + i].setTexture('c2_alavanca' + (g[i] ? 1 : 0)));
      if (acha(cena, 'abel') === undefined && cena.objs.cama_abel) { const o = cena.objs.cama_abel, d = VA.dims('abel'), im = cena.add.image(o.x, o.y - 19 - (d.sobeDeitado || 0), 'char_abel', 'deitado').setScale(d.esc || 1).setFlipY(true).setDepth(o.y + 1); cena.tweens.add({ targets: im, scaleY: (d.esc || 1) * 1.05, duration: 1500, yoyo: true, repeat: -1 }); cena.abel = im; cena.time.addEvent({ delay: 1700, loop: true, callback: () => { if (im.active && !VA.ui.ocupado) VA.combate.flutuar(cena, im.x + 9, im.y - 12, 'z', '#d8c8ff'); } }); }
    }
  };
  // a parte da ponte redonda onde não dá para pisar
  function trava(cena, i) {
    cena.travas[i].forEach((z) => { const k = cena.solidos.indexOf(z); if (k >= 0) cena.solidos.splice(k, 1); z.destroy(); }); const [x, y] = C2.GIROS[i], pe = C2.giroDe(fl())[i];
    cena.travas[i] = (pe ? [[x - 40, y, 44, 114], [x + 40, y, 44, 114]] : [[x, y - 40, 126, 44], [x, y + 40, 126, 44]]).map(([a, b, w, h]) => { const z = cena.add.zone(a, b, w, h); cena.physics.add.existing(z, true); cena.solidos.push(z); return z; });
  }
  C.alavanca = async function (cena, i) {
    if (cena.girando || cena.luta34) return; cena.girando = true; const g = C2.giroDe(fl()), quais = [[0, 1], [1, 2], [2]][i]; VA.sfx('gazua'); const o = cena.objs['alav' + i]; if (o) o.setTexture('c2_alavanca' + (o.texture.key.endsWith('0') ? 1 : 0));
    await espera(180); VA.sfx('ranger'); VA.sfx('pedra_vai'); cena.cameras.main.shake(620, 0.0025);
    for (let k = 0; k <= 6; k++) { quais.forEach((q) => { const t = cena.objs['giro' + q]; if (t) t.setTexture('c2_giro' + (g[q] ? 6 - k : k)); }); await espera(95); }
    quais.forEach((q) => { g[q] = g[q] ? 0 : 1; trava(cena, q); }); VA.sfx('pedra_chega'); cena.girando = false; VA.salvar(); VA.combate.flutuar(cena, cena.player.x, cena.player.y - 40, quais.length > 1 ? 'Duas pontes giraram' : 'A ponte girou', '#ffe08a');
  };
  C.saida = async function (cena) {
    cena.semSaida = cena.time.now + 2500; const p = cena.player, f = fl(); travar(cena, true); cena.parar(p); const meio = !f.a2fim && f.a2 < (cena.mapaId === 'serpiah' ? 9 : 14);
    const v = await VA.ui.falar([{ t: meio ? 'A estrada volta para o norte. Ainda tem coisa para fazer aqui.' : 'A estrada volta para o norte.', op: [{ t: 'Voltar para Tryburg', v: 1 }, { t: 'Ficar', v: 0 }] }]);
    if (v === 1) { travar(cena, false); cena.irPara('tryburg', 'guilda_porta'); return; } await cena.andarAte(p, p.x + 34, p.y, 80); cena.parar(p); travar(cena, false);
  };

  // ==================== 1. A resposta de Serpiah (guilda) ====================
  C.comeco = async function (cena) {
    const f = fl(), p = cena.player; travar(cena, true);
    const RODA = [[442, 160, 'right'], [498, 160, 'left'], [427, 186, 'right'], [532, 186, 'left']], quem = HEROIS.filter((c) => !sou(c)), chegam = reunir(cena, [['eu', 470, 168, 'up'], ...quem.map((c, i) => [c, ...RODA[i]])]); cena.cameras.main.stopFollow(); cena.cameras.main.pan(474, 168, 900, 'Sine.easeInOut');
    const rec = acha(cena, 'g_rec'); if (rec) { preparar(rec); vira(rec, 'down'); } VA.sfx('sino', { f: 1175 });
    await fala([DAL('Que bom que você veio, {nome}. O corvo que eu mandei para Serpiah voltou hoje cedo.')]); await chegam;
    await voa(cena, 'c2_corvov', 640, 60, 508, 104, 1100); const corvo = cena.add.image(508, 116, 'c2_corvo').setOrigin(0.5, 1).setDepth(140).setFlipX(true); VA.sfx('corvo');
    const v1 = mostra(cena, 'c2_bilhete', { x: 484, y: 128 }); await fala([DAL('A minha carta voltou junto, amarrada na pata dele. Ninguém abriu.'), 'O corvo larga uma coisa em cima do balcão. É uma espiga de trigo.']); v1();
    const v2 = mostra(cena, 'c2_feixe', { x: 484, y: 136 }); await fala([DAL('Está madura. Muito madura. Já devia ter sido colhida há dias.'), DAL('Em Serpiah, ninguém atrasa a colheita. A vila inteira para e vai para o campo. É quase uma festa.'), eles(cena, 'anao', 'E o carroceiro que dorme ali na sala veio de lá.', 'Você lembra do carroceiro que dorme na sala do lado. Ele veio de lá.')]); v2();
    await fala([com('coracao', DAL('Ele estava comendo um pão quando dormiu. Um pão de Serpiah.')), eles(cena, 'pirata', 'Eu comi pão no café da manhã. De onde é o nosso pão?'), DAL('De Tryburg mesmo. Eu já perguntei. Duas vezes.')]);
    if (sou('paladina')) await fala([DAL('Celeste, chegou uma carta do rei para você também. Ele quer você em Evergard, por causa do torneio. Mas é só daqui a três dias.'), 'Evergard fica depois de Serpiah, na mesma estrada. Dá para ajudar a vila primeiro.']);
    else { const cel = acha(cena, 'paladina'); olharPara(cena, cel); await fala([F('paladina', 'Celeste', 'O rei me chamou. Tem um torneio em Evergard, e ele quer a guarda completa. Eu preciso ir hoje.'), F('paladina', 'Celeste', 'Evergard fica depois de Serpiah, na mesma estrada. Se precisarem de mim, é só seguir as bandeiras.')]); }
    const v = await fala([DAL('A Laysa já está na carroça. Ela quer ver esse sono de perto. São dois dias de viagem. Vocês estão prontos?', [{ t: 'Vamos para Serpiah', v: 'ir' }, { t: 'Preciso me preparar', v: 'nao' }])]);
    if (v !== 'ir') { await fala([DAL('Tudo bem. Falem comigo quando estiverem prontos. Mas não demorem: trigo maduro não espera.')]); corvo.destroy(); await voltar(cena); camVolta(cena); travar(cena, false); return; }
    f.a2 = 1; f.a2olhou = []; curar(); est().dia += 2; est().min = 9 * 60; VA.salvar();
    let nova; await VA.ui.cartao('Ato I: O Sono', 'Capítulo 2: Os campos que não acordam', async () => { nova = await passa('serpiah', 'oeste'); }); await C.chegada(nova);
  };

  // ==================== 2. Serpiah ====================
  C.chegada = async function (cena) {
    const f = fl(), p = cena.player; travar(cena, true); const quem = aqui(cena).concat('laysa'), LUG = [[150, 560], [160, 592], [186, 556], [196, 596], [214, 576]];
    await reunir(cena, quem.map((c, i) => [c, LUG[i][0] - 60, LUG[i][1], 'right']), true); camVolta(cena); await espera(300);
    const vao = reunir(cena, quem.map((c, i) => [c, LUG[i][0] + 90, LUG[i][1], 'right'])); await anda(cena, 326, 574, 'right', 78); await vao;
    await fala([LAY('Serpiah. Eu vinha aqui quando era pequena. Nesta hora a rua cheirava a pão, e todo mundo gritava bom dia.'), com('vento', 'Ninguém grita bom dia. Só dá para ouvir o vento.')]);
    await camera(cena, 470, 440, 1000); await fala(['Na frente da padaria tem uma senhora parada. Ela não se mexe.']); await camera(cena, 640, 520, 1100); await fala(['No caminho do campo, mais gente parada. Todos em pé. Todos de olhos fechados.']); notas(cena, 690, 570, [0.3, 0.75, 0.5], 0xd8c8ff, 420); await espera(1500);
    await camera(cena, 326, 562, 1000); await fala([LAY('Eles estão cantando. De boca fechada. É a mesma canção da guilda.'), eles(cena, 'barbaro', 'Dormir em pé? Nem eu consigo. E olha que eu já tentei.'), eles(cena, 'templario', 'Uma vila inteira. Quem ia pedir socorro, se todo mundo dormiu?'), LAY('Vamos nos separar. Olhem todo mundo de perto, com calma. Alguma coisa eles fizeram igual.')]);
    f.a2cheg = true; VA.salvar(); voltar(cena); await espera(500); camVolta(cena); travar(cena, false); objetivo();
  };
  C.dorme = async function (cena, id, i, txt) {
    const f = fl(), n = acha(cena, 'z_' + id), l = (f.a2olhou = f.a2olhou || []); if (cena.emCena) return; travar(cena, true); const some = mostra(cena, 'c2_pao', n, 'pagina'); await fala(txt); some();
    if (f.a2 === 1 && f.a2cheg && !l.includes(i)) { l.push(i); VA.salvar(); objetivo(); if (l.length === 3) { await C.juca(cena); return; } } travar(cena, false);
  };
  C.juca = async function (cena) {
    // o encontro acontece no caminho largo da vila, com espaço para todo mundo aparecer
    const f = fl(), p = cena.player, PX = 520, PY = 576, lado = 1, j = cena.criarNpc({ id: 'juca', char: 'juca', x: 644, y: 500, dir: 'left', fala: 'a2_juca' }), l = acha(cena, 'laysa'); preparar(l); VA.sfx('porta', { vol: 0.4 });
    const g = cena.add.image(j.x + 6, j.y - 14, 'c2_guarda').setOrigin(0.5, 1), s = () => { if (g.active) g.setPosition(j.x + 7, j.y - 6).setDepth(j.depth + 0.1); }; cena.events.on('update', s);
    if (Math.hypot(l.x - PX, l.y - PY) > 240) { l.setPosition(400, 580); l.body.reset(l.x, l.y); }
    const vao = reunir(cena, [['eu', PX, PY, 'right'], ['laysa', PX - 32, PY + 12, 'right']]); cena.cameras.main.stopFollow(); cena.cameras.main.pan(PX + 20, PY - 12, 1000, 'Sine.easeInOut'); corre(cena, j, PX + 36, PY + 2).then(() => vira(j, 'left'));
    await fala([com('susto', JUCA('EI! NÃO EMPURRA! ELES CAEM!'))]); await vao; while (Math.hypot(j.x - PX - 36, j.y - PY - 2) > 12) await espera(80); vira(j, 'left'); vira(p, 'right');    await fala(['Um menino chega correndo, com um guarda-sol maior do que ele.', JUCA('Você está... de olho aberto? De verdade?')]); await pula(cena, j, 3, 10); await fala([JUCA('EU SABIA! Eu sabia que uma hora ia passar alguém!')]);
    await fala([LAY('Oi. Eu sou a Laysa. Há quanto tempo eles estão assim?'), JUCA('Seis dias. Todo mundo parou no meio do que estava fazendo. A Dona Cota parou no meio da mordida.'), JUCA('Quando tem sol, eu ponho sombra neles. Um pouquinho em cada um. De noite eu conto história, para eles não se perderem no sonho.')]);
    pose(l, 'joelho'); await espera(350); await fala([LAY('Você cuidou de uma vila inteira. Sozinho.'), JUCA('Alguém tinha que ficar acordado.'), LAY('E por que só você ficou?'), JUCA('Não sei. Eu faço tudo igual a eles. Só não como pão. Pão me dá dor de barriga.')]);
    pose(l, null); const some = mostra(cena, 'c2_pao_m', p, 'sombrio'); await fala(['Um pão na mão da padeira. Um pão no bolso do avental. Um pão mordido em cada mão.', LAY('O pão. O carroceiro também dormiu comendo um pão daqui.'), 'Você parte o pão no meio. Dentro dele, a massa brilha, meio roxa.']); some();
    await raioCeu(cena); await camera(cena, 850, 590, 1200); await fala([JUCA('Ah, não. Chuva. O trigo já está maduro. Se molhar, apodrece tudo.'), JUCA('E aí, quando eles acordarem, não vai ter comida para o inverno.')]);
    const cb = eles(cena, 'barbaro', 'Então a gente colhe. Agora.', null); await camera(cena, p.x, p.y - 12, 900); await fala([cb || 'Vocês nunca colheram um trigal inteiro. Mas hoje vão aprender.', JUCA('Vocês ajudam? De verdade? Vem! Eu mostro como faz!')]);
    f.a2 = 2; VA.salvar(); cena.events.off('update', s); g.destroy(); corre(cena, j, 676, 560).then(() => vira(j, 'down')); voltar(cena); camVolta(cena); travar(cena, false); objetivo();
  };
  C.colheita = async function (cena) {
    const f = fl(); travar(cena, true); const v = await fala([JUCA('É assim: a foice canta, e o trigo cai. Se você ouvir a música, não erra. Vamos?', [{ t: 'Começar a colheita', v: 1 }, { t: 'Ainda não', v: 0 }])]); if (v !== 1) { travar(cena, false); return; }
    const r = await tenta(cena, 'colheita', 'Ainda sobrou muito trigo em pé, e a chuva está chegando.'); if (!r) { travar(cena, false); return; }
    f.a2premio = r === 2; salva(3); est().min = 16 * 60 + 20; let nova; await escuro(cena, async () => { nova = await passa('serpiah', 'campo'); }); await C.espantalho(nova);
  };
  C.espantalho = async function (cena) {
    const f = fl(), p = cena.player, visto = f.a2viu; travar(cena, true); hora(cena, 16 * 60 + 30); const para = chove(cena), j = acha(cena, 'juca'), esp = cena.objs.espantalho; vira(p, 'right'); cena.contando = true;
    const LG = [[700, 520, 'right'], [704, 644, 'right'], [724, 500, 'right'], [726, 664, 'right']], gr = aqui(cena); reunir(cena, gr.map((c, i) => [c, ...LG[i]]), true); await reunir(cena, [['eu', 764, 590, 'right'], ['juca', 738, 604, 'right']]);
    if (!visto) {
      await fala([JUCA('Conseguimos! Olha! O campo inteiro, antes da chuva!'), eles(cena, 'pirata', 'As minhas costas querem um aumento.'), eles(cena, 'anao', 'O trigo está no celeiro. Seco. Trabalho bem feito.')]);
      await camera(cena, 850, 580, 700); await fala(['No meio do campo vazio, só sobrou o espantalho.', JUCA('Aquele é o Seu Palha. Fui eu que fiz, com a minha mãe. Ele cuida do trigo.')]);
      await raioCeu(cena); esp.setTexture('c2_espantalho_a'); VA.sfx('sombrio'); await fala([JUCA('...Ele nunca teve olho roxo.')]);
      [0, 1, 2, 3].forEach((i) => voa(cena, 'c2_corvov', 856, 560, 640 + i * 150, 380 - (i % 2) * 40, 1300 + i * 120)); cena.tweens.add({ targets: esp, angle: { from: -4, to: 4 }, duration: 70, yoyo: true, repeat: 9 }); VA.sfx('rangido'); await espera(1300);
    } else { await camera(cena, 850, 580, 500); esp.setTexture('c2_espantalho_a'); }
    const px = esp.x, py = esp.y; abre(cena, 'espantalho', 20); const a = await aparece(cena, 'hp_espantalho', px, py, [0xd0a03c, 0xfce69c, 0x9478d4]); balao(cena, 'juca');
    if (!visto) await fala([ESP('SHHH. ELES ESTÃO DORMINDO.'), ESP('QUEM COLHE FAZ BARULHO.')]); await a.ruge(); await fala([ESP('QUEM FAZ BARULHO, EU CORTO.')]);
    VA.sfx('susto'); corre(cena, j, 560, 566).then(() => vira(j, 'right')); await fala(['O Espantalho some no chão e nasce em outro lugar. Quando ele levantar a foice, saia da linha vermelha.']); f.a2viu = true; VA.salvar(); camVolta(cena); VA.grupo.seguirTodos(cena);
    const fim = await boss(cena, () => { L.espantalho(cena, px, py, C2.POSTOS_ESP.map(([x, y]) => ({ x, y }))); a.some(); }, { x: 740, y: 590 }, C2.CAMPO);
    // ---- depois: de onde veio a névoa
    travar(cena, true); const c = caido(cena, 'hp_espantalho', fim.x, fim.y, [0xd0a03c, 0x9478d4]); await camera(cena, fim.x, fim.y - 16, 600); await fala([ESP('o campo... é... de todos...')]); await c.apaga();
    const monte = cena.add.image(fim.x, fim.y, 'c2_feixe').setOrigin(0.5, 1).setDepth(fim.y); await cena.andarAte(p, fim.x - 26, fim.y + 2, 80); vira(p, 'right'); const some = mostra(cena, 'c2_pao_m', { x: fim.x, y: fim.y + 8 }, 'sombrio');
    corre(cena, j, fim.x + 24, fim.y + 4).then(() => vira(j, 'left')); await fala(['No meio da palha tem um punhado de grão. É roxo, e solta uma fumacinha.', 'Quando o vento bate, ela sai cantando. Três notas.']); some(); await espera(400);
    await fala([JUCA('Eu enchi o Seu Palha com o resto do moinho. Eu não sabia. A culpa é minha?'), eles(cena, 'templario', 'Não, pequeno. A culpa é de quem estragou o grão.', 'Você balança a cabeça. A culpa é de quem estragou o grão.'), eles(cena, 'barbaro', 'Depois a gente faz outro com você. Maior. Com braços fortes.', 'Você promete ajudar a fazer outro espantalho depois.'), JUCA('O trigo sai daqui limpo. Eu vi! Ele só fica estranho quando volta do moinho.')]);
    await camera(cena, 904, 330, 1100); await fala([JUCA('O Seu Abel, o moleiro, está lá dentro. Ele não desceu mais desde aquele dia. Toma. Esta é a chave.')]); VA.sfx('item'); recompensa(cena, f.a2premio === false ? 90 : 180, 90, [['pocao_forte', 1]]);
    f.a2 = 4; VA.lore.liberar('a2_vila', true); monte.destroy(); para(); let nova;
    await VA.ui.cartao('A chuva cai em Serpiah', 'Um por um, todos ganham uma cama', async () => { est().min = 18 * 60 + 20; curar(); VA.salvar(); nova = await passa('serpiah', 'praca'); });
    travar(nova, true); await camera(nova, 440, 640, 500); await fala([LAY('Pronto. Todos deitados e cobertos. Eu fico aqui com eles esta noite.'), LAY('A chuva parou. Vá até o moinho, {nome}. Se tiver mais daquele grão, é lá que ele está.')]); camVolta(nova); travar(nova, false); objetivo(); VA.ui.aviso('Página nova no Diário');
  };

  // ==================== 3. O Moinho Velho ====================
  // as rodas, a pedra e as esteiras começam a girar ali mesmo, sem recarregar o mapa
  function ligar(cena) {
    Object.entries(cena.objs).forEach(([id, o]) => { if (!/^(eng_|mo$|est_)/.test(id) || !o.active) return; const b = o.texture.key, ms = /eng34/.test(b) ? 170 : /eng22/.test(b) ? 110 : /eng14/.test(b) ? 80 : b === 'c2_mo' ? 150 : 90; let q = 0; cena.time.addEvent({ delay: ms, loop: true, callback: () => { q = (q + 1) % 4; if (o.active) o.setTexture(b + (q ? '_' + q : '')); } }); });
  }
  C.painel = async function (cena) {
    travar(cena, true); const v = await VA.ui.falar(['Atrás do painel ficam as engrenagens do moinho. Várias estão fora do lugar, jogadas no chão.', { t: 'Alguém tirou as peças de propósito, para o moinho não rodar mais.', op: [{ t: 'Consertar', v: 1 }, { t: 'Depois', v: 0 }] }]); if (v !== 1) { travar(cena, false); return; }
    const r = await tenta(cena, 'engrenagens', 'As engrenagens continuam paradas.'); if (!r) { travar(cena, false); return; }
    salva(6); await espera(250); await camera(cena, 368, 190, 500); VA.sfx('ranger'); VA.sfx('tremor', { vol: 0.5 }); cena.cameras.main.shake(900, 0.004); ligar(cena); await espera(1000); await camera(cena, 368, 320, 900); await fala(['O moinho acorda. A pedra gira, as esteiras correm, e a poeira de anos cai do teto.', com('cadeado', 'Lá no canto, a corrente da escada se solta.')]); await camera(cena, 512, 220, 800); await espera(300);
    const PT = [[270, 330], [460, 260]], P2 = [[300, 440], [440, 430]]; await camera(cena, 368, 360, 700); balao(cena, 'eu'); const a = await brota(cena, 'saco', PT, CORES.nevoa), b = await brota(cena, 'corvo', P2, [0xd0a03c, 0xfce69c, 0x9478d4]); await fala(['Os sacos de farinha também acordaram. E não gostaram do barulho.']); camVolta(cena);
    await HP.lutar(cena, () => { a(); b(); }, { x: 368, y: 500 }); travar(cena, false); recompensa(cena, r === 2 ? 80 : 40, 40); VA.salvar(); objetivo();
  };
  C.sala = async function (cena, n) {
    const f = fl(), [y, x1, x2] = n === 1 ? [660, 230, 410] : [410, 230, 410]; travar(cena, true); balao(cena, 'eu'); const a = await brota(cena, 'corvo', n === 1 ? [[x1, y], [x2, y]] : [[320, y]], [0xd0a03c, 0xfce69c, 0x9478d4]), b = await brota(cena, 'saco', n === 1 ? [[320, y + 20]] : [[x1, y + 30], [x2, y + 30]], CORES.nevoa);
    await HP.lutar(cena, () => { a(); b(); }, { x: 320, y: n === 1 ? 712 : 470 }); travar(cena, false); (f.a2luta = f.a2luta || []).push(n); VA.salvar(); recompensa(cena, 50, 30);
  };
  C.topo = async function (cena) {
    travar(cena, true); const p = cena.player; await anda(cena, 320, 232, 'up', 80); await camera(cena, 320, 150, 800); VA.sfx('sombrio'); await fala(['O silo do alto do moinho está cheio até a boca. O grão é roxo e brilha no escuro.']);
    await camera(cena, 200, 200, 700); await fala(['Do lado, na palha, dorme um senhor de barba branca. É o Seu Abel, o moleiro.']); await camera(cena, 452, 160, 800); await fala(['No canto sobraram alguns sacos de farinha. Eles têm uma coroa pintada.']); salva(7); await camera(cena, p.x, p.y - 12, 600); camVolta(cena); travar(cena, false); objetivo();
  };
  C.silo = async function (cena) {
    const f = fl(), p = cena.player; travar(cena, true); await anda(cena, 236, 222, 'left', 80); await camera(cena, 220, 196, 500); const bil = mostra(cena, 'c2_bilhete', { x: 200, y: 214 });
    await fala(['Na mão do moleiro tem um bilhete. A letra é linda, toda redondinha.', '"Quarenta sacos para a festa. O rei primeiro. O resto dorme depois. Obrigado pelo seu trabalho, meu amigo."']); bil(); sinal(cena, { x: 200, y: 210 }, 'z z z', '#d8c8ff');
    await fala([ABEL('...quarenta sacos... para o torneio...'), ABEL('...que voz bonita... o senhor tem... canta mais uma...'), 'Ele fala dormindo. E depois volta a roncar, em três notas.', 'Sacos com uma coroa. Uma festa. Um torneio. A farinha com névoa foi para Evergard.']);
    const v = await VA.ui.falar([{ t: sou('paladina') ? 'Você serve na guarda do rei. E o rei vai comer desse pão.' : 'A Celeste está em Evergard, ao lado do rei. E ninguém lá sabe do pão.', op: [{ t: 'Abrir o silo e soltar a névoa', v: 1 }] }]); void v;
    await anda(cena, 320, 206, 'up', 80); await camera(cena, 320, 150, 500); VA.sfx('gazua'); await espera(300); VA.sfx('vento'); cena.cameras.main.shake(1500, 0.004);
    const nv = cena.add.particles(320, 70, 'particula', { speedY: { min: -70, max: -30 }, speedX: { min: -50, max: 50 }, lifespan: 1900, scale: { start: 3, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: CORES.nevoa, frequency: 9, quantity: 2, emitZone: { type: 'random', source: new Phaser.Geom.Ellipse(0, 0, 74, 16) } }).setDepth(900002); await espera(1500); cena.objs.silo.setTexture('c2_silo0'); notas(cena, 320, 60, [0.3, 0.75, 0.5], 0xd8c8ff, 330); await espera(900); nv.stop();
    await fala(['A névoa sobe pelo teto, e o vento das pás leva tudo embora. O grão volta a ser amarelo.', 'Você cobre o Seu Abel com um cobertor e desce com ele nas costas.']); salva(8); VA.lore.liberar('a2_grao', true); recompensa(cena, 120, 80, [['pocao_cura', 2]]); void f; void p;
    let nova; await escuro(cena, async () => { est().min = Math.max(est().min, 21 * 60); nova = await passa('serpiah', 'moinho'); }); travar(nova, true); camVolta(nova); await fala(['Lá fora já é noite. O moinho gira de novo, e a vila parece um pouco menos triste.']); travar(nova, false); objetivo(); VA.ui.aviso('Página nova no Diário');
  };
  C.rastro = async function (cena) {
    const f = fl(), p = cena.player, LG = [[372, 748, 'up'], [508, 744, 'up'], [398, 768, 'up'], [484, 768, 'up']], gr = aqui(cena); travar(cena, true); void p;
    const vao = reunir(cena, [['eu', 440, 762, 'up'], ['laysa', 440, 734, 'down'], ['juca', 530, 724, 'left'], ...gr.map((c, i) => [c, ...LG[i]])]); cena.cameras.main.stopFollow(); cena.cameras.main.pan(440, 716, 900, 'Sine.easeInOut'); await vao;
    const b = mostra(cena, 'c2_bilhete', cena.player); await fala(['Você conta tudo e mostra o bilhete.', LAY('"O rei primeiro." Isso não é uma doença. É um plano.'), eles(cena, 'pirata', 'Quem faz o rei dormir não quer dinheiro. Quer a casa sem dono.', 'Se o rei dormir, ninguém cuida do reino.')]); b();
    await fala([eles(cena, 'templario', 'E a Celeste está lá, sem saber de nada.', 'A cidade inteira está lá, sem saber de nada.'), LAY('Vão vocês. A carroça chega em dois dias, se não pararem. Eu fico com eles. E com o Juca.'), JUCA('Espera! Antes, toma isso.')]);
    const j = acha(cena, 'juca'); await corre(cena, j, 470, 760); vira(j, 'left'); vira(cena.player, 'right'); const pao = mostra(cena, 'c2_pao', j); await fala([JUCA('É pão. Com o trigo novo, da nossa colheita. O meu primeiro! Ficou meio torto.'), JUCA('Eu não posso provar. Vocês me contam se ficou bom?')]); pao(); VA.sfx('comer');
    await fala(['Você come um pedaço. Está quente, queimado de um lado e cru do outro.', { t: 'O Juca olha para você, sem piscar.', op: [{ t: 'É o melhor pão que eu já comi', v: 1 }, { t: 'Ficou torto. E muito bom', v: 2 }] }]); await pula(cena, j, 3, 10); await fala([JUCA('EU VOU CONTAR PARA A DONA COTA!')]);
    f.a2 = 9; recompensa(cena, 0, 40, [['c2_paoserp', 3]]); est().dia += 2; est().min = 9 * 60 + 30; curar(); VA.salvar(); let nova; await VA.ui.cartao('Siga as bandeiras', 'Dois dias de estrada até Evergard', async () => { nova = await passa('evergard', 'oeste'); }); await C.evergard(nova);
  };

  // ==================== 4. Evergard ====================
  C.evergard = async function (cena) {
    const f = fl(); travar(cena, true); camVolta(cena); await anda(cena, 210, 868, 'right', 80); await camera(cena, 700, 400, 1500); VA.sfx('brilho'); await fala(['Evergard. Paredes de mármore, telhados azuis e uma bandeira em cada torre.']); await camera(cena, 700, 640, 1100); VA.sfx('canecas');
    await fala([ARA('OUÇAM TODOS! HOJE É O DIA DO GRANDE TORNEIO DO REI OTTO!'), 'A cidade inteira está na arena. O rei também.']); f.a2cheg2 = true; VA.salvar(); await camera(cena, cena.player.x, cena.player.y - 12, 900); camVolta(cena); travar(cena, false); objetivo();
  };
  C.rei = async function (cena) {
    cena = cena || VA.cena; const f = fl(), cel = !sou('paladina'), gr = aqui(cena).filter((c) => c !== 'paladina'), LG = [[648, 716, 'up'], [752, 716, 'up'], [626, 700, 'right'], [774, 700, 'left']]; travar(cena, true); const vao = reunir(cena, [['eu', 700, 716, 'up'], ...gr.map((c, i) => [c, ...LG[i]])]); cena.cameras.main.stopFollow(); cena.cameras.main.pan(700, 676, 900, 'Sine.easeInOut'); await vao;
    if (cel) vira(acha(cena, 'paladina'), 'right'); const CEL = (t) => (cel ? F('paladina', 'Celeste', t) : null);
    await fala([CEL('Vocês vieram! E com essa cara. O que foi?'), 'Você conta sobre Serpiah, o moinho e os quarenta sacos com a coroa.', OTTO('O pão da festa? Eu ia comer desse pão. Eu ia repetir.'), BAS('Guardas! Joguem fora toda a farinha! E o pão! E os bolinhos!'), OTTO('Os bolinhos também?'), BAS('Os bolinhos também, majestade.')]);
    const b = mostra(cena, 'c2_bilhete', cena.player); await fala([cel ? CEL('"O rei primeiro." Se o pão não der certo, eles vão tentar outra coisa. Hoje.') : 'O bilhete diz "o rei primeiro". Se o pão não der certo, eles vão tentar outra coisa. Hoje.']); b(); const t = cena.objs.taca; cena.tweens.add({ targets: t, scale: 1.35, duration: 260, yoyo: true, repeat: 1 }); VA.sfx('brilho');
    await fala([OTTO('Então vai ser a taça. No fim do torneio, eu bebo com quem venceu. Da mesma taça. É assim desde o meu bisavô.'), cel ? CEL('Então cancele.') : BAS('Majestade, cancele isso.'), OTTO('Se eu cancelar, quem fez isso foge. E dorme todo mundo em outra cidade.'), OTTO('Eu tenho dezenove anos e tremo quando falo em público. Mas eu não vou fugir.'), BAS('Só o vencedor chega perto da taça. Nem os guardas podem.')]);
    await fala([cel ? CEL('Então o vencedor vai ter que ser um de nós.') : 'Então você sabe o que fazer. O vencedor vai ter que ser você.', eles(cena, 'barbaro', 'EU!'), acha(cena, 'barbaro') ? BAS('O senhor já foi eliminado. Quebrou o boneco do teste. E a parede.') : null, eles(cena, 'pirata', 'Eu não monto em nada que tenha dentes.'), eles(cena, 'anao', 'O estribo não alcança. E eu não quero falar sobre isso.'), eles(cena, 'templario', 'Eu fiz uma promessa: nunca mais lutar por prêmio.')]);
    gr.forEach((c) => vira(acha(cena, c), acha(cena, c).x < 700 ? 'right' : 'left')); await espera(400); await fala(['Todo mundo olha para você.', OTTO('{nome}, você aceita lutar em meu nome? Quer dizer... quer entrar no torneio?', [{ t: 'Quero', v: 1 }, { t: 'Alguém tem que beber essa taça', v: 2 }])]);
    await fala([OTTO('Obrigado. O arauto faz a inscrição, na entrada da arena. Ele fala alto. Não se assuste.')]); salva(10); voltar(cena); await espera(500); camVolta(cena); travar(cena, false); objetivo();
  };
  C.alvo = async function (cena) {
    const f = fl(); travar(cena, true); const v = await fala([ARA('NOME? Ah, é você. {nome}! INSCRIÇÃO FEITA! Desculpe, não consigo falar baixo.'), ARA('SÃO DUAS PROVAS! Primeiro, o tiro ao alvo. Depois, a justa. Você vai contra o Sir Godofredo, a Dama Isolda e... um cavaleiro que não quis dizer o nome.', [{ t: 'Vamos ao tiro ao alvo', v: 1 }, { t: 'Ainda não', v: 0 }])]); if (v !== 1) { travar(cena, false); return; }
    await escuro(cena, async () => { const p = cena.player; p.body.reset(1186, 800); p.setPosition(1186, 800); vira(p, 'up'); camVolta(cena); }); await espera(500); await fala([ARA('TRÊS RODADAS! TRÊS FLECHAS EM CADA UMA! Olhem a bandeirinha: ela mostra para onde o vento sopra.')]);
    const r = await tenta(cena, 'alvo', 'Desta vez os pontos não bastaram. Dá para tentar de novo.'); if (!r) { travar(cena, false); return; }
    await fala([ARA(r === 2 ? 'QUE PONTARIA! {nome} PASSA PARA A JUSTA!' : 'COM UMA AJUDINHA NA MIRA, {nome} PASSA PARA A JUSTA! O regulamento não proíbe!')]); recompensa(cena, r === 2 ? 120 : 60, 60); salva(11); est().min = Math.max(est().min, 14 * 60); cena.desenharNoite(true); travar(cena, false); objetivo(); void f;
  };
  C.justa = async function (cena) {
    travar(cena, true); const v = await fala([ARA('AGORA, A JUSTA! Dois cavalos, duas lanças e muita coragem!'), ARA('Mire onde o escudo do outro não protege. E segure firme na hora da batida. PRONTO?', [{ t: 'Montar no cavalo', v: 1 }, { t: 'Ainda não', v: 0 }])]); if (v !== 1) { travar(cena, false); return; }
    const r = await tenta(cena, 'justa', 'Você caiu do cavalo. O cavalo parece decepcionado. Quer tentar de novo?'); if (!r) { travar(cena, false); return; }
    fl().a2premio2 = r === 2; salva(12); let nova; await escuro(cena, async () => { est().min = 17 * 60 + 10; nova = await passa('evergard', 'campo'); }); await C.taca(nova);
  };

  // ==================== 5. A taça ====================
  C.taca = async function (cena) {
    cena = cena || VA.cena; const f = fl(), p = cena.player, cel = !sou('paladina'), CEL = (t) => (cel ? F('paladina', 'Celeste', t) : null); travar(cena, true); hora(cena, 17 * 60 + 20); const gr = aqui(cena).filter((c) => c !== 'paladina'), LG = [[600, 720, 'right'], [576, 704, 'right'], [612, 700, 'right'], [588, 724, 'right']];
    await reunir(cena, [['paladina', 640, 690, 'right'], ['bastos', 780, 690, 'left'], ['calado', 816, 716, 'left'], ...gr.map((c, i) => [c, ...LG[i]])], true); await cena.andarAte(p, 726, 700, 80); vira(p, 'left'); cena.cameras.main.stopFollow(); cena.cameras.main.pan(700, 672, 700, 'Sine.easeInOut'); await espera(700);
    VA.sfx('canecas'); VA.sfx('brilho'); aqui(cena).forEach((c) => pula(cena, acha(cena, c), 2, 8)); await fala([ARA('{nome} VENCEU! A TAÇA DE EVERGARD É DE {nome}!'), eles(cena, 'pirata', 'DEZ MOEDAS! EU SABIA! Quer dizer, parabéns.')]);
    const o = acha(cena, 'otto'); preparar(o); await cena.andarAte(o, 700, 632, 46); await cena.andarAte(o, 676, 640, 46); await cena.andarAte(o, 672, 700, 46); vira(o, 'right'); await fala([OTTO('Eu... é uma honra. Eu escrevi um discurso, mas esqueci tudo. Então, vamos à taça.')]);
    const t = cena.objs.taca; await new Promise((ok) => cena.tweens.add({ targets: t, x: 700, y: 676, duration: 700, ease: 'Sine.easeInOut', onComplete: ok })); t.setDepth(900001); const br = cena.add.particles(700, 652, 'particula', { speedY: { min: -26, max: -8 }, speedX: { min: -8, max: 8 }, lifespan: 900, scale: { start: 1.4, end: 0 }, tint: CORES.nevoa, frequency: 90 }).setDepth(900002); VA.sfx('sombrio');
    await fala(['A taça brilha no sol da tarde. Só você está perto o bastante para ver: do vinho sai uma fumacinha roxa.']); if (cena.troy) { await T9.vai(cena, 656, 716); } VA.sfx('rosnado'); sinal(cena, cena.troy || p, '!'); await fala([cena.troy ? 'O Troy rosna para a taça.' : null, OTTO('Quem vence bebe primeiro. Depois, eu.'), CEL('{nome}...')]);
    const v = await VA.ui.falar([{ t: 'Todo mundo está olhando. O que você faz?', op: [{ t: 'Beber no lugar do rei', v: 'b' }, { t: 'Derrubar a taça com muita elegância', v: 'd' }] }]);
    if (v === 'b') {
      f.a2bebeu = true; await new Promise((ok) => cena.tweens.add({ targets: t, x: p.x - 6, y: p.y - 14, duration: 420, onComplete: ok })); br.setPosition(p.x - 6, p.y - 32); await fala(['Você pega a taça e bebe. Um gole. Dois. Até o fim.', com('pocao', 'O gosto é doce. Doce demais.')]); br.stop(); t.setVisible(false);
      p.anims.stop(); await pula(cena, p, 1, 3); p.setFrame('deitado'); VA.sfx('desmaio'); aqui(cena).forEach((c) => balao(cena, c)); await fala([OTTO('{nome}!')]); const luz = lembra(cena), im = cena.add.image(p.x, p.y, 'char_' + p.charKey, 'deitado').setOrigin(p.originX, p.originY).setScale(p.scaleX, p.scaleY).setDepth(900002);
      await espera(900); VA.sfx('sombrio'); await fala([VOZ('Você bebeu no lugar dele. Que coisa rara.'), VOZ('Ninguém faz isso por um rei. Eu cantei para muita gente. Poucos me surpreendem.'), VOZ('Durma, {nome}. A música já está quase no fim.')]);
      const l = cena.add.image(p.x, p.y - 8, 'luz').setTint(0xffd45c).setBlendMode('ADD').setScale(0.1).setAlpha(0).setDepth(900003); cena.tweens.add({ targets: l, alpha: 1, scale: 0.8, duration: 1000 }); VA.sfx('coracao'); await espera(700); await fala(['No seu peito, o medalhão esquenta.', com(['sino', { f: 1320 }], 'Uma nota, sozinha, bem fininha. A nota que falta.')]);
      luz(); im.destroy(); cena.tweens.add({ targets: l, alpha: 0, duration: 700, onComplete: () => l.destroy() }); vira(p, 'left'); await pula(cena, p, 1, 8); await fala(['Você abre os olhos. O céu ainda é o mesmo. Só passaram alguns segundos.', OTTO('Você... você bebeu aquilo por mim?'), eles(cena, 'anao', 'Nunca mais faça isso. ...Está bem? Tem certeza?'), CEL('Era veneno de sono. O medalhão protegeu você.')]);
    } else {
      f.a2derrubou = true; const j = await VA.ui.falar([{ t: 'Com muita elegância. Mas como?', op: [{ t: 'Um espirro', v: 0 }, { t: 'Uma reverência exagerada', v: 1 }, { t: 'Um tropeço artístico', v: 2 }] }]); await fala([['Você sente o nariz coçar. Muito. De repente.', 'Você faz a maior reverência da história de Evergard. O braço vai junto.', 'Você dá um passo, enrosca o pé no outro pé e abre os braços, como quem dança.'][j]]);
      await pula(cena, p, 1, j === 2 ? 14 : 8); VA.sfx('balanco'); br.stop(); t.setVisible(false); await joga9(cena, 'c2_taca', 700, 662, 770, 748, 760, 720); VA.sfx('quebrar'); const poca = cena.add.image(770, 752, 'c2_poca').setDepth(2); const tc = cena.add.image(786, 752, 'c2_taca').setAngle(90).setDepth(749); void tc; void poca; lascas(cena, 770, 746, [0xa04a9c, 0xe0a0f0], 22);
      await fala(['A taça voa, roda no ar e cai. A arena inteira faz "ooooh".', 'O vinho se espalha no chão. Onde ele encosta, a poeira fica roxa e solta fumaça.', OTTO('A taça do meu bisavô...'), OTTO('...Ela já caiu antes. Ele era bem pior do que você.'), CEL('Olhem o chão. Era veneno de sono.')]);
    }
    const c = acha(cena, 'calado'); await camera(cena, 790, 690, 600); VA.sfx('pesado'); await fala([com('pesado', 'O cavaleiro calado dá um passo à frente. É a primeira vez que alguém ouve a voz dele.')]); await cena.andarAte(c, 806, 730, 30); vira(c, 'left'); await fala([VOZ('Que pena. Era uma música tão bonita.')]); f.a2 = 13; VA.salvar(); await C.oco(cena, true);
  };
  C.oco = async function (cena, seguindo) {
    const f = fl(), p = cena.player, cel = !sou('paladina'); travar(cena, true); cena.contando = true; let c = acha(cena, 'calado'), semElmo = null;
    if (!seguindo) { hora(cena, 18 * 60); const l = aqui(cena), LG = [[600, 724, 'right'], [580, 700, 'right'], [620, 696, 'right'], [596, 750, 'right'], [636, 740, 'right']]; await reunir(cena, l.map((q, i) => [q, ...LG[i]]), true); p.setPosition(690, 724); p.body.reset(690, 724); vira(p, 'right'); c = cena.criarNpc({ id: 'calado', char: 'calado', x: 806, y: 730, dir: 'left', fala: 'a2_calado' }); preparar(c); await camera(cena, 760, 700, 400); }
    const x = 806, y = 734; if (!f.a2visto) { const elmo = cena.add.image(x, y - 24, 'c2_elmo').setDepth(900001).setScale(0.6).setAlpha(0); await fala(['Ele levanta as mãos e tira o elmo.']); elmo.setAlpha(1); cena.tweens.add({ targets: elmo, y: y - 52, duration: 700, ease: 'Sine.easeOut' }); VA.sfx('sombrio'); if (c) { // sem o elmo não sobra cabeça: só o pescoço da armadura, soltando névoa
        const m = VA.dims('calado'), im = cena.add.image(c.x, c.y, c.texture.key, c.frame.name).setOrigin(c.originX, c.originY).setScale(c.scaleX, c.scaleY).setDepth(c.depth), k = m.pes - 15; im.setCrop(0, k, m.fw, m.fh - k); c.setVisible(false); const nv = cena.add.particles(c.x, c.y - (c.originY * m.fh - k) * c.scaleY, 'particula', { speedY: { min: -30, max: -10 }, speedX: { min: -6, max: 6 }, lifespan: 1000, scale: { start: 1.8, end: 0 }, tint: CORES.nevoa, frequency: 26 }).setDepth(900000); semElmo = () => { nv.stop(); cena.tweens.add({ targets: im, alpha: 0, duration: 500, onComplete: () => { im.destroy(); nv.destroy(); } }); };
      } await espera(800); await fala(['Não tem cabeça. Não tem ninguém. Dentro da armadura só tem névoa.', com('susto', OTTO('EU APERTEI A MÃO DELE!'))]); cena.tweens.add({ targets: elmo, y: y - 26, alpha: 0, duration: 400, onComplete: () => elmo.destroy() }); }
    if (semElmo) semElmo(); if (c) { cena.tweens.add({ targets: c, alpha: 0, duration: 500, onComplete: () => cena.removerNpc(c) }); } const a = await aparece(cena, 'hp_oco', x, y, [0xbcc8dc, 0x9478d4, 0x6a5aa4]);
    const o = acha(cena, 'otto'), b = acha(cena, 'bastos'); if (o) { preparar(o); cena.andarAte(o, 700, 632, 120).then(() => cena.andarAte(o, 700, 604, 90)).then(() => vira(o, 'down')); } if (b) { preparar(b); cena.andarAte(b, 700, 668, 110).then(() => vira(b, 'down')); }
    for (let k = 508; k <= 892; k += 64) if (cena.objs['meio_' + k]) { lascas(cena, k, 738, [0xe8dcc0, 0x3e64b0, 0x8c5a34], 9); abre(cena, 'meio_' + k, 40); } if (cena.objs.mesataca) abre(cena, 'mesataca', 30); if (cena.objs.taca && cena.objs.taca.active) cena.objs.taca.setVisible(false); VA.sfx('quebrar'); VA.sfx('tremor'); cena.cameras.main.shake(600, 0.007); await espera(500); await a.ruge();
    if (!f.a2visto) await fala([VOZ('O rei primeiro. Depois a cidade. Depois o resto.'), cel ? F('paladina', 'Celeste', 'Por cima de mim.') : 'Você fica na frente do rei.', eles(cena, 'barbaro', 'AGORA eu posso lutar neste torneio?'), acha(cena, 'barbaro') && b ? BAS('PODE!') : null]); await fala(['O Cavaleiro Oco corre em linha reta. Se ele bater na cerca, a armadura se abre e ele fica tonto. É a hora de atacar.']);
    f.a2visto = true; VA.salvar(); camVolta(cena); if (cena.troy) T9.solta(cena); VA.grupo.seguirTodos(cena); const fim = await boss(cena, () => { L.oco(cena, x, y); a.some(); }, { x: 690, y: 730 }, C2.LICA);
    // ---- depois: o relógio
    travar(cena, true); const cc = caido(cena, 'hp_oco', fim.x, fim.y, [0xbcc8dc, 0x9478d4]); await camera(cena, fim.x, fim.y - 16, 600); await fala([VOZ('Vocês acordam tudo o que eu ponho para dormir. Um dia eu canto de perto.')]); await cc.apaga(); VA.sfx('quebrar'); lascas(cena, fim.x, fim.y - 20, [0xf0f6ff, 0x8490b0, 0x525e80], 34); const el = cena.add.image(fim.x + 14, fim.y + 4, 'c2_elmo').setOrigin(0.5, 1).setDepth(fim.y + 4), rl = cena.add.image(fim.x - 8, fim.y + 2, 'c2_relogio').setOrigin(0.5, 1).setScale(0.6).setDepth(fim.y + 2);
    VA.sfx('canecas'); await cena.andarAte(p, fim.x - 30, fim.y + 2, 80); vira(p, 'right'); await fala(['A armadura cai no chão, aos pedaços. No meio do aço sobrou uma coisa pequena.']); rl.destroy(); const m = mostra(cena, 'c2_relogio', p); await fala(['É um relógio de bolso. Está inteiro, mas parado. Marca três horas em ponto.', 'Atrás, em letras gastas, está escrito: "Chronos".']);
    if (b) { b.setPosition(fim.x + 90, fim.y + 6); b.body.reset(b.x, b.y); await cena.andarAte(b, fim.x + 36, fim.y + 4, 90); vira(b, 'left'); } await fala([BAS('Chronos. Eu passei por lá uma vez, quando era soldado novo. Não quis voltar.'), BAS('Há trinta anos, todos os relógios da cidade pararam na mesma hora. Às três da manhã. Nenhum voltou a andar.'), eles(cena, 'anao', 'Relógio não para sozinho. Alguém para o relógio.'), eles(cena, 'pirata', 'Trinta anos. Foi quando a Isadora sumiu, não foi?', 'Trinta anos. Foi quando a Isadora sumiu.')]); m();
    if (o) { const ox = fim.x + 60, oy = fim.y + 22; await cena.andarAte(o, 700, 640, 90); await cena.andarAte(o, ox, oy, 90); vira(o, 'left'); } const pr = mostra(cena, 'c2_mesataca', { x: fim.x + 10, y: fim.y - 400 }, false); pr();
    await fala([OTTO(f.a2bebeu ? 'Você bebeu veneno por mim e ainda lutou com aquilo. Eu nem sei como agradecer.' : 'Você salvou a minha vida e acertou a taça do meu bisavô. No mesmo dia. Obrigado pelas duas coisas.'), OTTO('Esta fita é sua. E Evergard também está do seu lado. Sempre que precisar.'), cel ? F('paladina', 'Celeste', 'O rei me liberou por uns dias. Eu vou com vocês. Quero saber de quem é essa voz.') : OTTO('Celeste, vá com eles. Descubra de quem é essa voz. É uma ordem. Quer dizer, é um pedido.')]);
    VA.sfx('missao'); recompensa(cena, f.a2premio2 === false ? 200 : 300, 200, [['c2_fita', 1], ['c2_relogio', 1], ['pocao_forte', 2]]); f.a2 = 14; VA.lore.liberar('a2_oco', true); VA.lore.liberar('a2_relogio', true); void el;
    let nova; await escuro(cena, async () => { VA.salvar(); nova = await passa('evergard', 'arena'); }); camVolta(nova); travar(nova, false); objetivo(); VA.ui.aviso('Páginas novas no Diário');
  };
  C.volta = async function (cena) {
    travar(cena, true); const v = await VA.ui.falar([{ t: 'A carroça está pronta. A viagem até Tryburg leva dois dias.', op: [{ t: 'Voltar para a guilda', v: 1 }, { t: 'Ficar mais um pouco', v: 0 }] }]); if (v !== 1) { travar(cena, false); return; }
    fl().a2 = 15; est().dia += 2; est().min = 15 * 60; curar(); VA.salvar(); let nova; await VA.ui.cartao('A estrada de volta', 'O relógio não fez nenhum barulho', async () => { nova = await passa('guilda', 'inicio'); }); travar(nova, false); nova.emCena = false; objetivo();
  };

  // ==================== 6. O fim do capítulo (guilda) ====================
  C.fim = async function (cena) {
    const f = fl(); travar(cena, true); const RODA = [[442, 160, 'right'], [498, 160, 'left'], [427, 186, 'right'], [532, 186, 'left']], quem = HEROIS.filter((c) => !sou(c)), chegam = reunir(cena, [['eu', 470, 168, 'up'], ...quem.map((c, i) => [c, ...RODA[i]]), ['youssef', 562, 164, 'left']]); cena.cameras.main.stopFollow(); cena.cameras.main.pan(474, 168, 900, 'Sine.easeInOut'); const rec = acha(cena, 'g_rec'); if (rec) { preparar(rec); vira(rec, 'down'); }
    await fala([DAL('Vocês voltaram! Todos! Deixa eu contar. Um, dois, três, quatro, cinco. Ufa.')]); await chegam; await fala(['Você conta tudo: a vila, o pão, o rei e a armadura vazia.', eles(cena, 'barbaro', 'Eu fui eliminado de um torneio por ser forte demais. Conta essa parte também.'), DAL(f.a2bebeu ? 'Você BEBEU a taça? Eu vou pôr isso no seu registro. Com ponto de exclamação.' : 'Você derrubou a taça do bisavô do rei? Eu vou pôr isso no seu registro. Com um desenho.')]);
    VA.sfx('item'); const rl = cena.add.image(521, 116, 'c2_relogio').setOrigin(0.5, 1).setScale(0.7).setDepth(139).setAlpha(0); cena.tweens.add({ targets: rl, alpha: 1, y: { from: 104, to: 116 }, duration: 320, ease: 'Bounce.easeOut' }); await fala(['Você põe o relógio no balcão.', DAL('Bonito. Parado. Três horas. O que tem de mais nele?')]);
    await notas(cena, 110, 150, [0.3, 0.75, 0.5], 0xd8c8ff, 420); await notas(cena, 516, 100, [0.3, 0.75, 0.5], 0xd8c8ff, 380); cena.tweens.add({ targets: rl, angle: { from: -7, to: 7 }, duration: 60, yoyo: true, repeat: 7 }); VA.sfx('pino'); await fala(['Na sala do lado, os três que dormem cantam as três notas. E o ponteiro do relógio treme.', com(['sino', { f: 1320 }], 'Tic. Uma vez só.')]);
    const y = acha(cena, 'youssef'); if (y) { balao(cena, 'youssef'); olharPara(cena, y); vira(y, 'left'); } if (y) { await joga9(cena, 'c2_caneca', y.x - 6, y.y - 14, y.x - 20, y.y + 14, 420, 270); const cn = cena.add.image(y.x - 22, y.y + 14, 'c2_caneca').setAngle(-90).setDepth(y.y + 10); lascas(cena, y.x - 22, y.y + 12, [0xf8f0dc, 0xd8b070], 12); cena.time.delayedCall(9000, () => cn.active && cn.destroy()); } await fala([com('canecas', 'O Youssef deixa cair uma caneca.'), YOU('Onde vocês acharam isso?'), YOU('A Isadora tinha um igual. Ela estava com ele na noite em que sumiu. Eu procurei esse relógio por trinta anos.'), YOU('Ele parou às três. É claro que parou às três.')]);
    await fala([DAL('Youssef... o que aconteceu às três da manhã?'), YOU('Eu não sei. Eu cheguei às três e cinco.')]); await espera(500); await fala([DAL('Então a próxima parada é Chronos. Me deem uns dias. Eu preciso achar alguém que conheça o caminho.'), eles(cena, 'templario', 'E a nota que falta pode estar lá. No minuto que ninguém viu.', 'A nota que falta pode estar lá, no minuto que ninguém viu.')]);
    f.a2 = 16; f.a2fim = true; recompensa(cena, 250, 160, [['pocao_cura', 2]]); VA.salvar();
    await VA.ui.cartao('Fim do Capítulo 2', 'A seguir: a cidade da hora parada', async () => { est().min = 8 * 60; est().dia++; curar(); rl.destroy(); voltar(cena, true); camVolta(cena); cena.atualizarJanelas(); VA.ui.atualizarHud(est(), cena.def.nome); await espera(600); }); cena.desenharNoite(true); travar(cena, false); objetivo(); VA.ui.aviso('Capítulo 2 completo');
  };
})();
