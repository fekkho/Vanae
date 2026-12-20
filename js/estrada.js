// VANAE — Prólogo: Capítulo 2, Parte 2: a Estrada da Floresta.
// O caçador ferido e os primeiros Lobos da Névoa, a fogueira com as memórias do grupo e a defesa do acampamento.
// flags.c2: 2 = na estrada · 3 = salvou o caçador · 4 = acampou (fogueira) · 5 = sobreviveu à noite
// outras: c2estrada (viu a entrada), memorias (classes que já contaram), c2historias (fecharam a roda), c2dormiu (noite começou)
(function () {
  const VA = window.VA;
  const H = VA.historia;
  const F = H.F;
  const fl = () => VA.estado.flags;
  const curto = (c) => VA.CLASSES[c].curto;
  const sorteio = (l) => l[(Math.random() * l.length) | 0];
  const ry = (x) => Math.round(330 + 50 * Math.sin(x / 170)); // mesmo centro de estrada do mapas.js
  const travar = (cena, sim) => { cena.emCena = sim; cena.travado = sim; if (sim) cena.parar(cena.player); };
  const escurecer = (cena, ms) => new Promise((r) => { const cam = cena.cameras.main; cam.once('camerafadeoutcomplete', r); cam.fade(ms || 900, 0, 0, 0, true); });
  const objetivo = () => VA.ui.objetivo(H.objetivoAtual());

  // ---------- lutas: uma "onda" de lobos termina quando todos caem ----------
  function soltarLobos(cena, lista) {
    VA.sfx('uivo', { vol: 0.5 });
    lista.forEach((l, i) => cena.time.delayedCall(i * 260, () => {
      if (!cena.lutaCap2) return;
      VA.combate.criarLobo(cena, l.x, l.y, l.opc || {});
    }));
  }
  function luta(cena, lista) {
    return new Promise((res) => {
      cena.lutaCap2 = { lista, res, nascidos: cena.alvos.filter((a) => a.inimigo).length };
      cena.lutando = true;
      soltarLobos(cena, lista);
    });
  }
  const MAPAS_LOBO = ['estrada', 'riverwood', 'toca'];
  H.lutaLobos = luta;
  H.inimigoDerrotadoCap2 = function (cena, a) {
    if (!MAPAS_LOBO.includes(cena.mapaId)) return false;
    const l = cena.lutaCap2;
    if (!l) return true;
    // caiu o líder da matilha (ou o chefe): os outros lobos fogem correndo
    if (a && (a.lider || a.chefe)) {
      cena.alvos.filter((b) => b.inimigo && !b.quebrado).forEach((b) => VA.combate.fugir(cena, b, a.x, a.y));
      l.nascidos = -999; // não espera mais ninguém nascer
    }
    // ainda tem lobo vivo (ou para nascer)?
    const vivos = cena.alvos.filter((a) => a.inimigo && !a.quebrado).length;
    const nascidos = cena.alvos.filter((a) => a.inimigo).length;
    if (vivos > 0 || nascidos < l.nascidos + l.lista.length) return true;
    cena.lutaCap2 = null;
    cena.lutando = false;
    cena.time.delayedCall(900, () => l.res());
    return true;
  };

  // desmaiou na estrada: o grupo puxa você, os lobos recuam e voltam
  H.desmaioCap2 = function (cena) {
    if (!MAPAS_LOBO.includes(cena.mapaId)) return false;
    if (cena.desmaiando) return true;
    cena.desmaiando = true;
    (async () => {
      const est = VA.estado;
      est.pv = Math.ceil(est.pvMax / 2);
      cena.cameras.main.flash(300, 120, 0, 40);
      const l = cena.lutaCap2;
      // os lobos vivos recuam para a mata
      cena.alvos.filter((a) => a.inimigo && !a.quebrado).forEach((a) => {
        a.quebrado = true;
        a.barra.setVisible(false);
        if (a.mira) a.mira.destroy();
        cena.tweens.add({ targets: a.img, alpha: 0, x: a.x + (a.x < cena.player.x ? -60 : 60), duration: 700, onComplete: () => a.img.destroy() });
      });
      travar(cena, true);
      VA.ui.atualizarHud(est, cena.def.nome);
      const ajuda = fl().c2 === 4 ? H.companheiros()[0] : null;
      await VA.ui.falar([
        'Tudo fica escuro por um instante. Alguém te puxa pela gola, para longe dos dentes.',
        ajuda ? F(ajuda, curto(ajuda), 'Levanta, {nome}! Toma fôlego, eles vão voltar!') : 'O Troy late sem parar em cima de você até você abrir os olhos. Os lobos recuaram... por enquanto.',
        'Dica: quando o lobo se abaixar e tremer com um "!", ele vai dar o bote. Saia da frente ou se abaixe ({agachar}).',
      ]);
      travar(cena, false);
      cena.desmaiando = false;
      if (l) {
        // a mesma onda recomeça
        l.nascidos = cena.alvos.filter((a) => a.inimigo).length;
        cena.lutaCap2 = l;
        cena.lutando = true;
        soltarLobos(cena, l.lista);
      }
    })();
    return true;
  };

  // (o grupo agora anda e luta de verdade: veja grupo.js)
  H.atualizar = function () {};

  // ---------- barracas: cada um dorme na sua, e um fica de vigia ----------
  const BARRACAS = (c) => [{ x: c.x - 62, y: c.y + 52 }, { x: c.x + 62, y: c.y + 52 }, { x: c.x - 44, y: c.y - 58 }, { x: c.x + 44, y: c.y - 58 }];
  const POSTO_VIGIA = (c) => ({ x: c.x + 22, y: c.y - 6 });
  // instantâneo (ao carregar) ou andando até a barraca e entrando
  function irDormir(cena, instantaneo) {
    const f = fl();
    const c = cena.def.acampamento;
    const herois = VA.grupo.herois(cena);
    const tendas = BARRACAS(c);
    return Promise.all(herois.map((n, i) => {
      n.reuniao = true;
      if (n.dados.id === f.c2vigia) {
        const v = POSTO_VIGIA(c);
        n.posto = { x: v.x, y: v.y }; n.postoDir = 'down';
        if (instantaneo) { n.setPosition(v.x, v.y); n.body.reset(v.x, v.y); n.dir = 'down'; cena.parar(n); n.reuniao = false; return Promise.resolve(); }
        return cena.andarAte(n, v.x, v.y, 50).then(() => { n.dir = 'down'; cena.parar(n); n.reuniao = false; });
      }
      const t = tendas[i % tendas.length];
      n.tenda = t;
      n.posto = { x: t.x, y: t.y + 6 }; n.postoDir = 'down';
      const entrar = () => { n.dormindo = true; n.setVisible(false); n.body.enable = false; };
      if (instantaneo) { n.setPosition(t.x, t.y + 6); entrar(); return Promise.resolve(); }
      return VA.esperar(i * 400)
        .then(() => cena.andarAte(n, t.x, t.y + 6, 48))
        .then(() => { n.dir = 'up'; cena.animarAndar(n); return new Promise((r) => cena.tweens.add({ targets: n, y: t.y - 2, alpha: 0, duration: 450, onComplete: r })); })
        .then(() => { n.setAlpha(1); entrar(); });
    }));
  }
  // todos saem das barracas
  function acordarTodos(cena) {
    const herois = VA.grupo.herois(cena).filter((n) => n.dormindo);
    return Promise.all(herois.map((n, i) => VA.esperar(i * 220).then(() => {
      const t = n.tenda;
      n.setPosition(t.x, t.y - 2).setAlpha(0).setVisible(true);
      n.body.enable = true;
      n.body.reset(t.x, t.y - 2);
      n.dormindo = false;
      n.dir = 'down';
      cena.tweens.add({ targets: n, alpha: 1, duration: 250 });
      return cena.andarAte(n, t.x, t.y + 14, 60).then(() => { n.reuniao = false; n.posto = { x: n.x, y: n.y }; });
    })));
  }

  // ---------- entrar na estrada ----------
  H.entrarEstrada = async function (cena) {
    const f = fl();
    cena.lutaCap2 = null; // a cena é reaproveitada pelo Phaser: limpa a luta antiga
    cena.noiteRodando = false;
    cena.cacadorRodando = false;
    objetivo();
    if (f.c2 === 2 && !f.c2estrada) {
      f.c2estrada = true;
      travar(cena, true);
      await VA.esperar(600);
      await VA.ui.falar([
        'Depois de Tryburg, a estrada entra na mata de pinheiros. O ar fica frio e cheira a resina.',
        'O grupo vem logo atrás, com a carroça de suprimentos. Você e o Troy vão na frente, de olho no caminho.',
        'O Troy anda com o focinho no chão. De vez em quando, para e olha para as árvores.',
      ]);
      travar(cena, false);
      objetivo();
      VA.salvar();
      return;
    }
    if (f.c2 === 4) {
      fogueiraFx(cena);
      if (f.c2historias) irDormir(cena, true);
      if (f.c2dormiu) { await noite(cena, true); return; }
      if (!f.c2fogueira) {
        f.c2fogueira = true;
        travar(cena, true);
        await VA.esperar(800);
        const g = H.companheiros();
        await VA.ui.falar([
          'O sol some atrás dos pinheiros. A fogueira estala, e cada um se ajeita num tronco.',
          F(g.includes('barbaro') ? 'barbaro' : g[0], curto(g.includes('barbaro') ? 'barbaro' : g[0]), 'Fogueira sem história é só fogo. Alguém começa!'),
          'Cada um tem uma história que nunca contou direito. Converse com eles, um por um.',
        ]);
        travar(cena, false);
        objetivo();
        VA.salvar();
      }
    }
  };

  // fumaça e faíscas da fogueira acesa
  function fogueiraFx(cena) {
    const c = cena.def.acampamento;
    cena.time.addEvent({ delay: 240, loop: true, callback: () => { const v = VA.sfx.perto(cena, c.x, c.y, 150); if (v > 0 && Math.random() < 0.55) VA.sfx('fogo', { vol: v * 0.7 }); } });
    cena.add.particles(c.x, c.y - 2, 'particula', {
      speedY: { min: -45, max: -20 }, speedX: { min: -8, max: 8 }, lifespan: { min: 500, max: 1100 },
      scale: { start: 0.9, end: 0 }, alpha: { start: 1, end: 0 }, tint: [0xffe070, 0xf8a828, 0xe86a1a], frequency: 90,
    }).setDepth(c.y + 8);
  }

  // ---------- falas de objetos ----------
  Object.assign(H.falas, {
    placa_estrada_oeste: () => VA.ui.falar(['"TRYBURG". Uma seta para o oeste. Alguém riscou embaixo: "volta enquanto dá".']),
    placa_estrada_leste: () => VA.ui.falar(['"RIVERWOOD". A placa está arranhada de cima a baixo. Marcas de garra.']),
    carroca: () => VA.ui.falar(fl().c2 >= 3
      ? ['A carroça da Bruna. Ela vai voltar para buscar, quando tiver coragem.']
      : ['Uma carroça tombada. As peles da carga estão rasgadas, e tem sangue no chão.']),
    fogueira: () => {
      const f = fl();
      if (f.c2 === 4) return VA.ui.falar(['O fogo estala. Por um segundo, a fumaça parece tomar a forma de um lobo, e some.']);
      if (f.c2 >= 5) return VA.ui.falar(['Só cinzas. Em volta, as marcas da noite: patas, garras, e uma névoa roxa que ainda não foi embora do chão.']);
      return VA.ui.falar(['Uma roda de pedras com lenha velha. Um bom lugar para acampar.']);
    },
    cacador: async () => {
      const f = fl();
      if (f.c2 >= 3) return;
      return VA.ui.falar([F('aldeao1', 'Caçadora', 'Não fica parado aí! Eles ainda estão por perto!')]);
    },
    dormir_acampamento: async (cena) => {
      const f = fl();
      if (f.c2 !== 4 || f.c2dormiu) return;
      if ((f.memorias || []).length < QUANTOS()) return VA.ui.falar(['Ainda é cedo. O grupo está acordado, contando histórias em volta do fogo.']);
      return noite(cena, false);
    },
  });
  const QUANTOS = () => H.companheiros().length;

  // ---------- eventos do mapa ----------
  H.eventoEstrada = function (cena, id) {
    if (id === 'cacador') { cacador(cena); return true; }
    if (id === 'acampamento') { acampar(cena); return true; }
    if (id === 'estrada_leste') { fimDaEstrada(cena); return true; }
    return false;
  };

  // ---------- o caçador ferido ----------
  async function cacador(cena) {
    const f = fl();
    if (cena.emCena || f.c2 !== 2 || cena.cacadorRodando) return;
    cena.cacadorRodando = true; // a luta acontece dentro da área do gatilho
    travar(cena, true);
    const bruna = cena.npcs.find((n) => n.dados.id === 'cacador');
    await VA.ui.falar([
      'Um grito, logo à frente. Uma carroça tombada no meio da estrada, e uma mulher caída, segurando o braço.',
      F('aldeao1', 'Caçadora', 'Socorro! Eles voltaram! Os olhos... os olhos deles!'),
      'Das árvores, saem três lobos. Os olhos brilham roxos, iguais à névoa da ponte.',
      'O Troy rosna e fica do seu lado.',
    ]);
    const y = ry(380);
    VA.ui.objetivo('Proteja a caçadora: derrote os Lobos da Névoa');
    travar(cena, false);
    await luta(cena, [
      { x: 400, y: y - 6, opc: { pv: 16, bonus: 2 } },
      { x: 420, y: y + 44, opc: { pv: 16, bonus: 2 } },
      { x: 410, y: y - 56, opc: { pv: 16, bonus: 2 } },
    ]);
    travar(cena, true);
    if (bruna) { bruna.dir = cena.player.x < bruna.x ? 'left' : 'right'; cena.parar(bruna); }
    const v = await VA.ui.falar([
      'O último lobo cai. Uma fumaça roxa sai do corpo dele e some entre as árvores. O lobo fica ali, quieto, livre.',
      F('aldeao1', 'Bruna', 'Vocês... obrigado. Me chamo Bruna. Caço nessa mata faz vinte anos e nunca vi lobo assim.', [
        { t: 'O que aconteceu com eles?', v: 'lobos' },
        { t: 'Você está muito ferido?', v: 'ferido' },
      ]),
    ]);
    if (v === 'ferido') await VA.ui.falar([F('aldeao1', 'Bruna', 'Vou viver. O braço é que não vai puxar arco tão cedo.')]);
    await VA.ui.falar([
      F('aldeao1', 'Bruna', 'Faz duas semanas que uma névoa começou a descer da Toca do Alfa, a caverna ao norte de Riverwood.'),
      F('aldeao1', 'Bruna', 'Todo lobo que respira aquilo vira isso aí. Eles não caçam pra comer. Eles procuram alguma coisa.'),
      'Por um instante, o medalhão na sua mochila fica gelado.',
      F('aldeao1', 'Bruna', 'Vão pra Riverwood? Procurem a Laysa, na casa da torre. E acampem antes de escurecer. De noite, eles andam em bando.'),
      F('aldeao1', 'Bruna', 'Toma. Não é muito, mas me salvaram a pele, e a carga.'),
    ]);
    VA.inv.dar('pocao_cura');
    VA.inv.dar('carne', 2);
    VA.ui.aviso('Recebeu: Poção de Cura e Carne Defumada ×2');
    VA.lore.liberar('lobos');
    f.c2 = 3;
    VA.salvar();
    if (bruna) {
      await VA.ui.falar(['A Bruna junta o que dá da carga e volta mancando na direção de Tryburg.']);
      cena.andarAte(bruna, 40, ry(40), 40).then(() => cena.removerNpc(bruna));
    }
    travar(cena, false);
    objetivo();
  }

  // ---------- acampamento ----------
  async function acampar(cena) {
    const f = fl();
    if (cena.emCena || f.c2 !== 3) return;
    travar(cena, true);
    await VA.ui.falar(['Uma clareira redonda, com uma roda de pedras no meio. Alguém já acampou aqui antes.']);
    // a tarde passa: o céu vai escurecendo
    const est0 = VA.estado, ate = 18 * 60 + 30;
    if (est0.min < ate || est0.min > 21 * 60) {
      await new Promise((r) => {
        const o = { m: est0.min > 21 * 60 ? 12 * 60 : est0.min };
        cena.tweens.add({
          targets: o, m: ate, duration: 2200, ease: 'Sine.easeInOut',
          onUpdate: () => { est0.min = Math.round(o.m); cena.desenharNoite(true); VA.ui.atualizarHud(est0, cena.def.nome); },
          onComplete: r,
        });
      });
    }
    await VA.ui.falar([
      'Atrás de você, rodas rangendo e uma voz conhecida reclamando do peso da carroça: o grupo alcançou vocês.',
      'O sol já sumiu atrás dos pinheiros e o céu está escurecendo. Riverwood ainda está longe.',
    ]);
    await escurecer(cena, 1100);
    const est = VA.estado;
    est.min = 20 * 60 + 40; // a roda da fogueira já é de noite
    est.pv = est.pvMax; // comida quente e descanso na fogueira
    f.c2 = 4;
    VA.salvar();
    await VA.ui.cartao('Ao anoitecer', 'O acampamento na clareira', async () => {
      cena.scene.restart({ mapa: 'estrada', spawn: 'acampamento' });
      await VA.esperar(300);
    });
  }

  // ---------- as histórias da fogueira ----------
  const FALAS_FOGO = {
    templario: ['Que a luz guarde este fogo até de manhã.', 'Esse rubi tá quente. Quente demais.'],
    paladina: ['O Troy não tira o olho da mata.', 'Minha mãe dizia que fogueira afasta o que não tem alma. Espero que ela esteja certa.'],
    barbaro: ['Primeiro turno de vigia é meu. E o segundo também.', 'Lobo de olho roxo. Já tô com saudade de lobo normal.'],
    pirata: ['Céu limpo. Bom pra navegar. Pena que não tem mar.', 'Se ouvirem alguém chamando o meu nome lá da mata, não respondam.'],
    anao: ['Eu durmo de capacete. Não perguntem.', 'Esse chão é bom de cavar. Mas hoje não.'],
  };
  const FALAS_MANHA = {
    templario: ['Ninguém se machucou de verdade. Obrigado, luz.', 'O medalhão tá coberto de geada. Guarda bem isso, {nome}.'],
    paladina: ['O Troy lutou mais do que eu ontem. Bom garoto.', 'Riverwood é logo ali. Vamos antes que escureça de novo.'],
    barbaro: ['Que noite! Quero outra. ...Mentira, quero café.', 'Aquele lobo grande era quase do meu tamanho. QUASE.'],
    pirata: ['Dormi zero horas. Tô ótimo. Bora pra Riverwood.', 'Se lá tiver rio, eu vou arrumar um barco. Já aviso.'],
    anao: ['Meu martelo tá cheio de pelo. Nojento.', 'A névoa foi pro norte. A gente vai atrás dela, né? Claro que vai.'],
  };
  H.falaFogueira = async function (cena, classe) {
    const f = fl();
    if (f.c2 >= 5) return VA.ui.falar([F(classe, curto(classe), sorteio(FALAS_MANHA[classe]))]);
    if (f.c2 !== 4) return VA.ui.falar([F(classe, curto(classe), sorteio(FALAS_FOGO[classe]))]);
    f.memorias = f.memorias || [];
    if (f.c2dormiu || f.memorias.includes(classe)) return VA.ui.falar([F(classe, curto(classe), sorteio(FALAS_FOGO[classe]))]);
    const abre = {
      templario: 'Querem saber do rubi? ...Tá bom. Mas ninguém ri.',
      paladina: 'O Troy e o bracelete vieram juntos. Senta que eu conto.',
      barbaro: 'Vocês nunca acreditam quando eu falo da Freya. Hoje vão ouvir até o fim.',
      pirata: 'Nunca contei isso pra ninguém. Culpa da fogueira.',
      anao: 'Esse berrante não é enfeite. Vou contar de onde ele veio.',
    }[classe];
    await VA.ui.falar([F(classe, curto(classe), abre)]);
    await VA.lore.narrar(['mem_' + classe], curto(classe) + ' conta');
    const fecha = {
      templario: 'O Youssef falou de joia de sangue. Eu não durmo desde então.',
      paladina: 'Se for a mesma névoa que levou minha mãe... dessa vez eu termino o serviço.',
      barbaro: 'Se a Freya tá dormindo, como o Youssef disse... quem é que esquenta essa runa?',
      pirata: 'O coração do mar. O olho no fundo. Tá tudo ligado, né? Odeio quando tá tudo ligado.',
      anao: 'Vanae. Era isso que respirava lá embaixo. Tenho certeza agora.',
    }[classe];
    await VA.ui.falar([F(classe, curto(classe), fecha)]);
    f.memorias.push(classe);
    VA.salvar();
    objetivo();
    if (f.memorias.length >= QUANTOS() && !f.c2historias) await fecharRoda(cena);
  };

  async function fecharRoda(cena) {
    const f = fl();
    f.c2historias = true;
    travar(cena, true);
    const g = H.companheiros();
    await VA.ui.falar([
      'Quando a última história termina, todo mundo olha para você.',
      F(g[0], curto(g[0]), 'Sua vez, {nome}. Ninguém dorme sem contar.'),
    ]);
    await VA.lore.narrar(['mem_' + VA.estado.classe], 'Você conta');
    await VA.ui.falar([
      'O fogo baixa. Alguém ri lembrando de uma coisa, depois outro, e de repente o grupo inteiro está lembrando a mesma noite.',
    ]);
    await VA.lore.narrar(['mem_grupo'], 'O grupo lembra junto');
    await VA.ui.falar([
      F(g[g.length - 1], curto(g[g.length - 1]), 'Seis anos. E a gente ainda não pagou a mesa.'),
    ]);
    const vigia = sorteio(g);
    f.c2vigia = vigia;
    await VA.ui.falar([
      F(vigia, curto(vigia), sorteio(['Primeira vigia é minha. Vão dormir, todo mundo.', 'Eu fico de olho no fogo. Pode deitar, {nome}.', 'Deixa a vigia comigo. Eu não ia dormir mesmo.'])),
      `Um por um, eles vão para as barracas. ${curto(vigia)} fica de vigia perto do fogo.`,
    ]);
    await irDormir(cena, false);
    travar(cena, false);
    objetivo();
    VA.salvar();
  }

  // ---------- a noite: o acampamento é cercado ----------
  async function noite(cena, recomecou) {
    const f = fl();
    if (cena.noiteRodando) return;
    cena.noiteRodando = true;
    travar(cena, true);
    const est = VA.estado;
    const c = cena.def.acampamento;
    if (!recomecou) {
      await VA.ui.falar(['Você se ajeita no saco de dormir. O fogo estala. Os olhos pesam...']);
      await escurecer(cena, 1200);
      f.c2dormiu = true;
      est.min = 2 * 60 + 10;
      est.dia++;
      VA.salvar();
      cena.noiteRodando = false;
    cena.cacadorRodando = false;
      cena.scene.restart({ mapa: 'estrada', spawn: 'acampamento' });
      return; // a cena recomeça e entra em noite(cena, true)
    }
    await VA.esperar(700);
    const g = H.companheiros();
    const fala = (i, t) => F(g[i % g.length], curto(g[i % g.length]), t);
    const vigia = f.c2vigia && g.includes(f.c2vigia) ? f.c2vigia : g[0];
    await VA.ui.falar([
      'Você acorda com o Troy rosnando, baixinho, de frente para a mata.',
      'Entre os pinheiros, dezenas de pontinhos roxos. Olhos. Eles cercaram o acampamento.',
      F(vigia, curto(vigia), 'De pé, todo mundo! Saiam das barracas! Eles estão aqui!'),
    ]);
    await acordarTodos(cena);
    await VA.ui.falar(['O grupo inteiro sai das barracas com as armas na mão. Lutem juntos!']);
    objetivo();
    travar(cena, false);
    const L = (dx, dy, opc) => ({ x: c.x + dx, y: c.y + dy, opc });
    // 1ª onda: pelo norte
    await luta(cena, [L(-70, -130), L(0, -150), L(70, -130)]);
    travar(cena, true);
    await VA.ui.falar([fala(1, 'Mais vindo pelo sul! E pelo leste!')]);
    travar(cena, false);
    // 2ª onda: sul e leste
    await luta(cena, [L(-50, 150), L(40, 160), L(160, -20), L(170, 40)]);
    travar(cena, true);
    await VA.ui.falar([
      'Por um momento, silêncio. Depois, um uivo mais grosso do que os outros.',
      'Um lobo enorme sai da mata, puxando dois outros atrás. A névoa sai da boca dele como fumaça de chaminé.',
      fala(2, 'Esse é o chefe da matilha! Derruba ele que os outros fogem!'),
    ]);
    travar(cena, false);
    // 3ª onda: o Lobo Grande e dois lobos
    await luta(cena, [
      L(0, -140, { pv: 46, dano: '1d8+1', bonus: 4, ca: 13, xp: 35, escala: 1.35, vel: 52, nome: 'Lobo Grande da Névoa', lider: true }),
      L(-110, -60), L(110, -60),
    ]);
    // amanhecer
    travar(cena, true);
    await VA.ui.falar([
      'O lobo grande cai. A névoa sai do corpo dele num redemoinho e vai embora para o norte, rasgando as árvores.',
      'Os lobos que sobraram fugiram para a mata como cachorros assustados.',
    ]);
    await escurecer(cena, 1000);
    est.min = 6 * 60;
    f.c2 = 5;
    delete f.c2dormiu;
    VA.salvar();
    await VA.ui.cartao('Amanhecer', 'A estrada para Riverwood', async () => {
      cena.noiteRodando = false;
    cena.cacadorRodando = false;
      cena.scene.restart({ mapa: 'estrada', spawn: 'acampamento' });
      await VA.esperar(300);
    });
    await VA.esperar(1200);
    const nova = VA.cena;
    travar(nova, true);
    const temPaladina = g.includes('paladina'), temThomas = g.includes('templario');
    await VA.ui.falar([
      'De manhã, a clareira está cheia de pegadas. Elas vieram de todos os lados e iam todas para o mesmo lugar: a sua mochila.',
      'O medalhão está frio como gelo. Tem uma fina camada de geada em volta dele.',
      temPaladina ? F('paladina', 'Celeste', 'Eles não vieram caçar a gente. Vieram buscar o medalhão.') : 'Eles não vieram caçar vocês. Vieram buscar o medalhão.',
      temThomas ? F('templario', 'Thomas', 'E a névoa foi pro norte. Pra tal Toca do Alfa. Alguém lá está chamando.') : 'E a névoa foi para o norte. Para a tal Toca do Alfa. Alguém lá está chamando.',
      'Riverwood fica no fim da estrada, a leste. A Laysa vai ter muito o que explicar.',
      'O grupo junta as coisas e vem atrás de você.',
    ]);
    VA.grupo.seguirTodos(nova);
    travar(nova, false);
    VA.ui.objetivo(H.objetivoAtual());
    VA.salvar();
  }

  // ---------- fim da estrada (leste) ----------
  async function fimDaEstrada(cena) {
    const f = fl();
    if (cena.emCena) return;
    travar(cena, true);
    if ((f.c2 || 0) < 5) {
      await VA.ui.falar([f.c2 === 2
        ? 'O Troy late e puxa você de volta. Tem alguém gritando mais à frente, perto da carroça, na estrada.'
        : 'A estrada continua por quilômetros. Melhor não seguir sozinho: o grupo vai acampar na clareira.']);
    } else {
      await VA.ui.falar(['A mata vai abrindo. Lá longe, dá para ver fumaça de chaminé e uma torre de pedra perto de um rio.']);
      cena.emCena = false;
      cena.irPara('riverwood', 'oeste');
      return;
    }
    await cena.andarAte(cena.player, cena.player.x - 40, cena.player.y, 90);
    travar(cena, false);
  }
})();
