// VANAE — Selka, a mística da sala de descanso da guilda. Ela ensina os pontos de habilidade (js/habilidades.js).
// Aparece depois do Prólogo. É opcional: quem não conversa com ela segue a história, mas não usa os pontos e sofre mais nas lutas.
// Flags: hab (aprendeu), selkaOi (já ouviu a apresentação), selkaRefez (quantas vezes refez os pontos), forjaAviso (já soube da forja).
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, D = VA.desenho, A = VA.arte34;
  const { R, elipse, circulo } = D, { sombra, bola, OURO } = A;
  const fl = () => VA.estado.flags, SK = (t, op) => F('selka', 'Selka', t, op), LUGAR = [206, 188], PRECO = 100;
  VA.PERSONAGENS.selka = VA.PERSONAGENS.selka || { pele: '#8a5a3c', cabelo: '#e8e8f0', estilo: 'longo', roupa: '#2c3468', calca: '#1e2448' };

  // ---------- a mesa com a bola de cristal ----------
  const NOITE = ['#141a3c', '#222c5c', '#34427e', '#4e60a4', '#7c90cc'], VIDRO = ['#2c3a7a', '#4a5cae', '#7488d8', '#a8bcf4', '#e8f2ff'];
  const mesa = A.obj(38, 34, (g) => {
    sombra(g, 19, 31, 15, 2);
    for (let y = 14; y < 31; y++) { const l = 13 + Math.min(3, (y - 14) >> 2); for (let x = 19 - l; x < 19 + l; x++) R(g, A.tom(NOITE, 0.72 - (y - 14) / 34 - ((x + (y >> 3)) % 7 === 0 ? 0.24 : 0), x, y), x, y); } // pano com dobras
    elipse(g, 19, 14, 14, 4, NOITE[2]); elipse(g, 19, 13, 13, 3, NOITE[3]);
    for (let x = 4; x < 35; x += 3) { R(g, OURO[2], x, 29, 2, 1); R(g, OURO[3], x, 30, 1, 1); } // franja
    [[10, 21], [19, 24], [28, 20]].forEach(([x, y]) => { R(g, OURO[4], x, y - 1, 1, 3); R(g, OURO[4], x - 1, y, 3, 1); });
    R(g, OURO[1], 14, 12, 11, 3); R(g, OURO[3], 14, 12, 11, 1); bola(g, 19, 7, 6, 6, VIDRO);
    R(g, '#f4e8c8', 6, 12, 4, 2); R(g, '#c85a5a', 7, 12, 1, 1); R(g, '#f4e8c8', 28, 13, 4, 2); R(g, '#5a7ac8', 30, 13, 1, 1); // cartas
  }, '#0e1024');
  // a luz de dentro da bola, em 6 quadros
  const luz = (q) => {
    const c = document.createElement('canvas'); c.width = c.height = 14; const g = c.getContext('2d'), a = (q / 6) * Math.PI * 2;
    [['#8a70e0', 0, 3], ['#5ac0f0', 2.1, 3], ['#f0a8e8', 4.2, 2.4]].forEach(([cor, f, r]) => { for (let i = 0; i < 5; i++) { const t = a + f - i * 0.36, x = Math.round(6.5 + Math.cos(t) * r), y = Math.round(6.5 + Math.sin(t) * r * 0.8); g.globalAlpha = 1 - i * 0.18; R(g, cor, x, y, i < 2 ? 2 : 1, i < 2 ? 2 : 1); } });
    g.globalAlpha = 1; R(g, '#ffffff', 4, 3, 2, 1); R(g, '#ffffff', 3, 4, 1, 1); return c;
  };
  const construir = VA.construirArte;
  VA.construirArte = function () { if (VA.arte) return VA.arte; const a = construir(); a.objetos.sk_mesa = mesa; for (let i = 0; i < 6; i++) a.objetos['sk_luz' + i] = luz(i); return a; };

  const antes = VA.mapas.guilda;
  VA.mapas.guilda = function (est) {
    const d = antes(est); if (!(est.flags && est.flags.prologo)) return d; const [x, y] = LUGAR;
    d.objetos = d.objetos.filter((o) => !(o.tex === 'gl_vaso' && Math.hypot(o.x - x, o.y - y) < 40)); // o vaso deu lugar para a mesa dela
    d.objetos.push({ tex: 'sk_mesa', x, y, solido: [30, 10], acao: 'selka_bola', ay: y - 4, raio: 18, rotulo: 'Olhar', luzes: [[19, 7, 50]] });
    d.npcs.push({ id: 'selka', char: 'selka', x, y: y - 27, dir: 'down', fala: 'selka', raio: 46 });
    return d;
  };

  // ---------- a luz se mexe, e fica mais forte quando o herói chega perto ----------
  function acender(cena) {
    const [x, y] = LUGAR, img = cena.add.image(x, y - 26, 'sk_luz0').setDepth(y + 0.6).setAlpha(0.6); let q = 0;
    const base = Object.values(cena.objs || {}).find((o) => o && o.texture && o.texture.key === 'sk_mesa') || cena.children.list.find((o) => o.texture && o.texture.key === 'sk_mesa');
    if (base) img.setPosition(base.x, base.getBounds().top + 8).setDepth(base.depth + 0.6); // mesmo lugar do vidro, qualquer que seja a âncora da mesa
    cena.time.addEvent({ delay: 130, loop: true, callback: () => { if (!img.active) return; q = (q + 1) % 6; img.setTexture('sk_luz' + q); const p = cena.player, perto = p && Math.hypot(p.x - x, p.y - y) < 52; img.setAlpha(img.alpha + ((perto ? 1 : 0.55) - img.alpha) * 0.3); } });
    cena.selkaLuz = img;
  }
  const entrar = H.aoEntrar;
  H.aoEntrar = function (cena) {
    const r = entrar.apply(this, arguments), f = fl();
    if (cena.mapaId === 'guilda' && f.prologo) acender(cena);
    if (cena.mapaId === 'tryburg' && f.a1 && !f.forjaAviso && !VA.estado.principal) { f.forjaAviso = true; setTimeout(() => VA.ui.aviso('Novidade: a Brida agora melhora armas, na ferraria.'), 2600); }
    return r;
  };

  // a luz sai da bola e entra no herói
  const despertar = (cena) => new Promise((ok) => {
    const p = cena.player, o = cena.selkaLuz || { x: LUGAR[0], y: LUGAR[1] - 26 }, n = 9; let fim = 0; VA.sfx('magia');
    for (let i = 0; i < n; i++) {
      const e = cena.add.circle(o.x, o.y, 2, [0x8a70e0, 0x5ac0f0, 0xf0a8e8][i % 3]).setDepth(900010), a = (i / n) * Math.PI * 2;
      cena.tweens.add({ targets: e, x: o.x + Math.cos(a) * 22, y: o.y - 8 + Math.sin(a) * 14, duration: 420, delay: i * 45, ease: 'Sine.out', onComplete: () => cena.tweens.add({ targets: e, x: p.x, y: p.y - 14, duration: 460, ease: 'Quad.in', onComplete: () => { e.destroy(); if (++fim === n) { VA.sfx('nivel'); cena.cameras.main.flash(350, 90, 80, 160); setTimeout(ok, 500); } } }) });
    }
  });

  const explicar = () => VA.ui.falar([
    SK('Cada vez que você sobe de nível, ganha um ponto. A cada cinco níveis, ganha mais um de presente.'),
    SK('São seis caminhos: Força, Destreza, Vida, Estamina, Defesa e Sorte. Você escolhe onde pôr cada ponto.'),
    SK('Quando um caminho chega a 5, 10 e 15, ele dá um poder. Olhe os poderes antes de escolher.'),
    SK('Se você se arrepender, volte aqui. Eu desfaço tudo, e você escolhe de novo.'),
  ]);
  async function aprender(cena) {
    const f = fl(); cena.travado = true;
    await VA.ui.falar([SK('Então feche os olhos e respire. Isso não dói. Quase nunca.')]); await despertar(cena);
    f.hab = true; VA.hab.aplicar(); VA.estado.pv = VA.estado.pvMax; if (VA.xp.hud) VA.xp.hud(); VA.salvar(); cena.travado = false; const n = VA.hab.livres();
    await VA.ui.falar([SK(`Pronto. Você tinha ${n} ${n === 1 ? 'ponto parado' : 'pontos parados'}. Agora são seus de verdade.`), SK(VA.controles.texto('Eles ficam no menu, na aba Habilidades. Escolha com calma.'))]);
    VA.ui.aviso('Aprendeu: Habilidades'); VA.hab.abrir();
  }
  async function refazer(cena) {
    const f = fl(), est = VA.estado, preco = f.selkaRefez ? PRECO : 0; if (!VA.hab.gastos()) return VA.ui.falar([SK('Você ainda não gastou nenhum ponto. Não há nada para desfazer.')]);
    const v = await VA.ui.falar([SK(preco ? `Desfazer cansa. São ${preco} de ouro. (Você tem ${est.ouro}.)` : 'A primeira vez é presente. Quer todos os seus pontos de volta?', [{ t: preco ? `Refazer por ${preco} de ouro` : 'Quero os pontos de volta', v: 1 }, { t: 'Deixa como está', v: 0 }])]);
    if (v !== 1) return VA.ui.falar([SK('Boa escolha também.')]);
    if (est.ouro < preco) { VA.sfx('negado'); return VA.ui.falar([SK('Falta ouro. Volte quando puder. Eu sei que você volta.')]); }
    est.ouro -= preco; est.pontos = {}; f.selkaRefez = (f.selkaRefez || 0) + 1; cena.travado = true; await despertar(cena); cena.travado = false; VA.hab.aplicar(); VA.salvar(); VA.hab.abrir();
  }

  Object.assign(H.falas, {
    selka_bola: () => VA.ui.falar(['Uma bola de cristal. A luz lá dentro se mexe quando você chega perto.', fl().hab ? 'Por um instante, você se vê nela. Parece mais forte.' : null].filter(Boolean)),
    selka: async (cena) => {
      const f = fl(); cena = cena || VA.cena;
      if (f.hab) {
        const n = VA.hab.livres(), v = await VA.ui.falar([SK(n ? `A luz está agitada. Você tem ${n} ${n === 1 ? 'ponto' : 'pontos'} para usar.` : 'A luz está calma. Tudo o que é seu está no lugar.', [{ t: 'Ver as minhas habilidades', v: 1 }, { t: 'Quero refazer os pontos', v: 2 }, { t: 'Como funciona mesmo?', v: 3 }, { t: 'Só passei para ver', v: 0 }])]);
        if (v === 1) return VA.hab.abrir(); if (v === 2) return refazer(cena); if (v === 3) return explicar(); return null;
      }
      const inicio = f.selkaOi ? [] : [SK('Não se assuste. Eu já sabia que você vinha. A bola contou. E a Dalila também.'), SK('Eu sou a Selka. Eu vejo a força das pessoas. A sua é grande, mas está parada, como água num poço.')];
      f.selkaOi = true;
      for (;;) {
        const v = await VA.ui.falar([...inicio.splice(0), SK('Eu posso ensinar você a usar essa força. Quer aprender?', [{ t: 'Quero aprender', v: 1 }, { t: 'Como funciona?', v: 2 }, { t: 'Agora não', v: 0 }])]);
        if (v === 1) return aprender(cena); if (v === 2) { await explicar(); continue; }
        return VA.ui.falar([SK('Tudo bem, a escolha é sua. Mas os inimigos daqui para a frente são bem mais fortes. Sem isso, cada luta vai doer.')]);
      }
    },
  });

  // ---------- missão opcional ----------
  VA.missoesSecundarias.push((f) => (f.prologo && !f.hab && !(VA.estado && VA.estado.principal) ? [{ nome: 'A força parada', passo: 'Converse com a Selka, na sala de descanso da guilda.' }] : []));
  VA.missoes.PEDIDOS['A força parada'] = ['tryburg', (f) => !!f.hab];
})();
