// VANAE — Prólogo: Capítulo 2, Parte 3: Riverwood.
// A vila com medo dos lobos, a Laysa lendo o medalhão e duas missões dos moradores.
// flags.c2: 6 = chegou em Riverwood · 7 = a Laysa leu o medalhão (próximo: Toca do Alfa)
// missões: q_pipo (1 aceitou · 2 salvou · 3 recompensa) · q_ervas (1 aceitou · 2 entregou) · q_erva1..3 (colhidas)
(function () {
  const VA = window.VA;
  const H = VA.historia;
  const F = H.F;
  const fl = () => VA.estado.flags;
  const curto = (c) => VA.CLASSES[c].curto;
  const sorteio = (l) => l[(Math.random() * l.length) | 0];
  const tem = (c) => H.companheiros().includes(c);
  const sou = (c) => VA.estado.classe === c;
  const travar = (cena, sim) => { cena.emCena = sim; cena.travado = sim; if (sim) cena.parar(cena.player); };
  const objetivo = () => VA.ui.objetivo(H.objetivoAtual());

  // missões secundárias da vila, para a aba Jornada do menu (Esc)
  (VA.missoesSecundarias = VA.missoesSecundarias || []).push((f) => {
    const lista = [];
    if (f.q_ervas === 1) {
      const c = ['erva1', 'erva2', 'erva3'].filter((e) => f['q_' + e]).length;
      lista.push(c < 3
        ? { nome: 'Ervas para a Nana', passo: 'Colha as ervas-da-lua que brilham azul: rio ao sul, mata do sudoeste e trilha ao norte.', prog: `${c}/3` }
        : { nome: 'Ervas para a Nana', passo: 'Leve as três ervas para a Nana.', prog: '3/3' });
    }
    if (f.q_pipo === 1) lista.push({ nome: 'O menino Pipo', passo: 'Ache o Pipo na mata do noroeste, onde os pinheiros ficam fechados.' });
    if (f.q_pipo === 2) lista.push({ nome: 'O menino Pipo', passo: 'O Pipo já foi para casa. Fale com a Rosa, em Riverwood.' });
    return lista;
  });
  const LAYSA = (t, op) => F('laysa', 'Laysa', t, op);
  const NANA = (t, op) => F('nana', 'Nana', t, op);
  const ROSA = (t, op) => F('aldeao4', 'Rosa', t, op);
  const PIPO = (t) => F('pipo', 'Pipo', t);
  const recompensa = (cena, ouro, xp, itens) => {
    const est = VA.estado;
    est.ouro += ouro;
    (itens || []).forEach(([id, q]) => VA.inv.receber(id, q || 1));
    VA.ui.atualizarHud(est, cena.def.nome);
    VA.ui.aviso(`Recompensa: ${ouro} de ouro${itens && itens.length ? ' e itens' : ''}`);
    if (VA.xp && xp) VA.xp.ganhar(xp, cena);
  };
  // fala de um herói, ou narração se o herói é você
  const heroi = (c, t, nar) => (tem(c) ? F(c, curto(c), t) : nar || null);

  // ---------- chegada ----------
  H.entrarRiverwood = async function (cena) {
    const f = fl();
    cena.lutaCap2 = null;
    cena.pipoRodando = false;
    objetivo();
    if (f.c2 === 5) {
      travar(cena, true);
      const est = VA.estado;
      if (est.min < 9 * 60) est.min = 9 * 60 + 30;
      f.c2 = 6;
      VA.salvar();
      await VA.esperar(700);
      await VA.ui.falar([
        'Riverwood. Uma vila de lenhadores e pescadores, espremida entre a mata e o rio.',
        'É meio da manhã, mas as janelas estão fechadas e as portas, trancadas. Ninguém na praça. Só o barulho da água.',
        'Atrás das cortinas, olhos acompanham vocês. Uma criança aponta para o Troy e é puxada para dentro.',
        heroi('pirata', 'Que recepção calorosa. Me sinto em casa.', 'Que recepção calorosa.'),
        heroi('templario', 'A torre de pedra, perto do rio. Só pode ser a da Laysa.', 'Perto do rio, uma torre de pedra com janelas acesas em pleno dia. Só pode ser a da Laysa.'),
        'O grupo se espalha pela vila, cada um para um canto.',
      ].filter(Boolean));
      // cada um vai para o seu canto da vila (dá para chamar alguém para ajudar nas missões)
      // (eles vão andando sozinhos; o herói já fica livre na hora)
      travar(cena, false);
      VA.grupo.irParaPostos(cena, { x: 300, y: 336 });
      objetivo();
      VA.ui.aviso('Fale com alguém do grupo para pedir ajuda nas missões');
      return;
    }
  };

  // ---------- a Laysa ----------
  async function laysaPrincipal(cena) {
    const f = fl();
    travar(cena, true);
    // o grupo inteiro vem para perto da Laysa
    const laysa = cena.npcs.find((n) => n.dados.id === 'laysa');
    if (laysa) { laysa.dir = 'down'; cena.parar(laysa); }
    await VA.grupo.reunir(cena, 640, 272, 44, [20, 60, 120, 160]);
    await VA.ui.falar([
      'Na porta da torre, uma mulher de capa azul-escura está esperando. Na mão, um corvo preto, que voa assim que vocês chegam.',
      LAYSA('Vocês demoraram. O Youssef mandou esse corvo dois dias atrás. "Eles vão com o medalhão. Cuida deles."'),
      LAYSA('Eu sou a Laysa. E vocês são os que lutaram com a névoa na ponte. Me mostrem o medalhão.'),
      'Você tira o medalhão da mochila. Ele ainda está coberto de geada.',
      'A Laysa segura o medalhão com um pano, sem encostar a pele. As runas da porta da torre acendem, uma por uma.',
    ]);
    await VA.lore.narrar(['medalhao'], 'A Laysa explica');
    const v = await VA.ui.falar([
      sou('templario') ? 'Enquanto ela fala, o rubi no seu bolso esquenta. Muito. Você não diz nada.'
        : tem('templario') ? 'O Thomas coloca a mão no bolso, como se alguma coisa ali tivesse esquentado. Ele não diz nada.' : 'Alguma coisa no ar fica mais quente por um instante.',
      LAYSA('Hm.', [
        { t: 'Joia de sangue... o Youssef falou disso.', v: 'joia' },
        { t: 'Como você sabe tanto sobre a Corte?', v: 'como' },
      ]),
    ]);
    if (v === 'joia') await VA.ui.falar([LAYSA('Falou certo. E ele aprendeu isso com a mesma pessoa que me ensinou: a Isadora.')]);
    else await VA.ui.falar([LAYSA('Porque eu tive a melhor professora de todas. O Youssef contou da Isadora?')]);
    await VA.ui.falar([LAYSA('Eu era menina quando ela me ensinou a ler mapas e estrelas. Tudo o que eu sei veio dela.')]);
    await VA.lore.narrar(['laysa'], 'A Laysa conta');
    await VA.ui.falar([LAYSA('E nos papéis dela tem uma coisa que eu nunca mostrei pra ninguém.')]);
    await VA.lore.narrar(['templo'], 'A Laysa mostra um mapa antigo');
    await VA.ui.falar([
      LAYSA('Agora, o que importa hoje: a névoa que desce da Toca do Alfa é da Dama. Ela está lá, usando o Alfa da matilha como corpo.'),
      LAYSA('Enquanto ela tiver aquele corpo, os lobos obedecem e a névoa não para de descer. Derrubem o Alfa, e ela perde o corpo.'),
      heroi('barbaro', 'Derrubar lobo grande eu sei. É a minha especialidade.', null),
      LAYSA('Fiquem com o medalhão. A Dama vai sentir que ele está perto e vai aparecer. É isso que a gente quer.'),
      LAYSA('A trilha da Toca começa ao norte da praça. Antes de ir, ajudem o povo da vila, se puderem. E passem na Nana, a curandeira.'),
    ].filter(Boolean));
    f.c2 = 7;
    VA.lore.liberar('medalhao', true); VA.lore.liberar('laysa', true); VA.lore.liberar('templo', true);
    VA.salvar();
    VA.grupo.dispersar(cena);
    travar(cena, false);
    objetivo();
  }

  Object.assign(H.falas, {
    laysa: async (cena) => {
      const f = fl();
      if (f.c2 === 6) return laysaPrincipal(cena);
      const v = await VA.ui.falar([LAYSA(sorteio(['Ainda aqui? A Dama não vai esperar.', 'O medalhão está mais frio hoje. Ela sabe que vocês estão perto.', 'Precisa de alguma coisa?']), [
        { t: 'O que você sabe da Dama?', v: 'dama' },
        { t: 'Como era a Isadora?', v: 'isadora' },
        { t: 'Até logo, Laysa', v: 'tchau' },
      ])]);
      if (v === 'dama') return VA.ui.falar([
        LAYSA('Ela é a mais antiga da Corte depois do Pai. Corrompe tudo o que cresce: planta, bicho, gente.'),
        LAYSA('Nunca aparece com o próprio rosto. Prefere morar dentro de alguma coisa viva. Hoje, é o Alfa.'),
      ]);
      if (v === 'isadora') return VA.ui.falar([
        LAYSA('Teimosa. Desenhava mapa até em guardanapo. Ria alto. E cantava errado de propósito pra me irritar.'),
        LAYSA('Se a névoa levou ela... então em algum lugar ela ainda está. A névoa não mata. Ela guarda.'),
      ]);
      return VA.ui.falar([LAYSA('Vão com cuidado.')]);
    },

    // ----- Nana, a curandeira: ervas-da-lua -----
    nana: async (cena) => {
      const f = fl();
      const colhidas = ['erva1', 'erva2', 'erva3'].filter((e) => f['q_' + e]).length;
      if (!f.q_ervas) {
        const v = await VA.ui.falar([
          NANA('Gente de fora! E com cachorro! Faz duas semanas que ninguém passa por aquela estrada.'),
          NANA('Eu sou a Nana. Cuido de quem a vila deixa eu cuidar. Mas minhas poções acabaram, e as ervas-da-lua crescem na mata.'),
          NANA('Três raminhos. Elas brilham azul, até de dia. Uma perto da beira do rio, ao sul; uma na mata do sudoeste; uma ao norte, perto da trilha.', [
            { t: 'Pode deixar, eu trago.', v: 'sim' },
            { t: 'Agora não dá.', v: 'nao' },
          ]),
        ]);
        if (v === 'sim') { f.q_ervas = 1; VA.ui.aviso('Missão: Ervas para a Nana (0/3)'); VA.salvar(); }
        else await VA.ui.falar([NANA('Tudo bem. Se mudar de ideia, eu tô aqui. Sempre tô.')]);
        return;
      }
      if (f.q_ervas === 1 && colhidas < 3) return VA.ui.falar([NANA(`Achou ${colhidas} de 3. Elas brilham azul, não tem erro.`)]);
      if (f.q_ervas === 1) {
        await VA.ui.falar([
          NANA('Três! E inteirinhas! Deixa eu ver... perfeito.'),
          'A Nana amassa as ervas num pilão. O cheiro é de chuva e hortelã. Em poucos minutos, ela enche dois frascos.',
          NANA('Uma pra agora e outra pra depois. E voltem vivos, viu?'),
        ]);
        f.q_ervas = 2;
        recompensa(cena, 30, 25, [['pocao_cura', 2]]);
        VA.salvar();
        return;
      }
      const v = await VA.ui.falar([NANA(sorteio(['Machucou? Senta aí.', 'As ervas que você trouxe ainda estão rendendo.']), [
        { t: `Comprar uma poção (${VA.premios.preco('pocao_cura', 50)} de ouro)`, v: 'comprar' },
        { t: 'Só passando, Nana', v: 'tchau' },
      ])]);
      if (v !== 'comprar') return;
      const est = VA.estado;
      const preco = VA.premios.preco('pocao_cura', 50); if (est.ouro < preco) return VA.ui.falar([NANA('Tá curto de ouro, né? Volta depois.')]);
      if (VA.inv.dar('pocao_cura') === false) return VA.ui.falar([NANA('Sua mochila tá cheia.')]);
      est.ouro -= preco;
      VA.ui.atualizarHud(est, cena.def.nome);
      VA.ui.aviso('Comprou: Poção de Cura');
    },

    // ----- Rosa e o menino Pipo -----
    rosa: async (cena) => {
      const f = fl();
      if (!f.q_pipo) {
        const v = await VA.ui.falar([
          'Uma mulher anda de um lado pro outro na frente de casa, torcendo um pano de prato.',
          ROSA('Vocês têm armas. Por favor. Meu filho, o Pipo, saiu de madrugada atrás do cachorro dele. Foi pra mata do noroeste.'),
          ROSA('Os lobos... ele tem oito anos!', [
            { t: 'Vou buscar o Pipo agora.', v: 'sim' },
            { t: 'Calma. Onde exatamente?', v: 'onde' },
          ]),
        ]);
        if (v === 'onde') await VA.ui.falar([ROSA('Depois das casas, pro noroeste, onde os pinheiros ficam fechados. Ele sempre brinca lá.')]);
        f.q_pipo = 1;
        // o Pipo está lá na mata
        if (!cena.npcs.some((n) => n.dados.id === 'pipo')) cena.criarNpc({ id: 'pipo', char: 'pipo', x: 176, y: 96, dir: 'down', fala: 'pipo' });
        VA.ui.aviso('Missão: Ache o Pipo na mata do noroeste');
        VA.salvar();
        return;
      }
      if (f.q_pipo === 1) return VA.ui.falar([ROSA('Ele foi pro noroeste! Por favor, rápido!')]);
      if (f.q_pipo === 2) {
        await VA.ui.falar([
          ROSA('Pipo! Seu... seu... vem cá!'),
          'A Rosa abraça o filho tão forte que ele reclama. Depois dá um tapa na nuca dele. Depois abraça de novo.',
          ROSA('Não tenho muito, mas é de coração. Obrigada. Obrigada mesmo.'),
        ]);
        f.q_pipo = 3;
        recompensa(cena, 40, 30, [['pocao_cura', 1], ['pao', 2]]);
        VA.salvar();
        return;
      }
      return VA.ui.falar([ROSA('O Pipo está de castigo até o inverno. E vocês são bem-vindos na minha mesa quando quiserem.')]);
    },
    pipo: async () => {
      const f = fl();
      if (f.q_pipo === 1) return VA.ui.falar([PIPO('Shh! Tem lobo ali! Eu vi os olhos roxos!')]);
      return VA.ui.falar([PIPO(sorteio(['Quando eu crescer vou ser aventureiro igual vocês!', 'O Totó voltou sozinho pra casa. Cachorro traidor.', 'Posso fazer carinho no Troy? Ele morde?']))]);
    },

    // ----- outros moradores -----
    pescador: () => VA.ui.falar([
      F('aldeao2', 'Pescador', sorteio([
        'De noite o rio fica roxo. Ninguém pesca mais. Ninguém nem chega perto.',
        'Lá pro norte tem o Lago Espelho. Meu avô dizia que tem sino tocando no fundo. A gente ria dele.',
      ])),
      ...(tem('pirata') ? [F('pirata', 'Jack', 'Esse barquinho aí tá à venda?'), F('aldeao2', 'Pescador', 'Não.'), F('pirata', 'Jack', 'E se eu...'), F('aldeao2', 'Pescador', 'Não.')] : []),
    ]),
    ferreiro_rw: () => VA.ui.falar([F('aldeao3', 'Ferreiro', sorteio([
      'Antes eu fazia machado. Agora todo mundo só quer tranca pra porta.',
      'Se forem pra Toca, mirem nas pernas do Alfa. Lobo sem perna não pula.',
    ]))]),
    casa_rw: () => VA.ui.falar([sorteio([
      'A porta está trancada. De dentro, alguém sussurra: "vai embora, lobo".',
      'Trancada. Tem marcas de garra na madeira, na altura da maçaneta.',
      'Alguém espia pela fresta da janela e fecha a cortina na mesma hora.',
    ])]),
    poco_rw: (cena) => {
      const est = VA.estado;
      if (est.pv < est.pvMax) { est.pv = Math.min(est.pvMax, est.pv + 5); VA.ui.atualizarHud(est, cena.def.nome); return VA.ui.falar(['Água gelada e limpa. Você se sente um pouco melhor. (+5 de vida)']); }
      return VA.ui.falar(['Água gelada e limpa. No fundo do poço, o reflexo do céu.']);
    },
    barco_rw: () => VA.ui.falar([sou('pirata') ? 'Um barquinho a remo. Não é um navio, mas o seu coração bate mais forte mesmo assim.' : 'Um barquinho a remo, amarrado na doca.']),
    torre_laysa: () => VA.ui.falar(['A porta da torre tem runas que brilham azul-claro. Está fechada. Do alto, uma luneta aponta para o norte.']),
    placa_rw_oeste: () => VA.ui.falar(['"TRYBURG", pela estrada da floresta.']),
    placa_rw_norte: () => VA.ui.falar(['"TOCA". Alguém riscou por cima e escreveu: "NÃO".']),
  });
  // ervas-da-lua
  ['erva1', 'erva2', 'erva3'].forEach((id) => {
    H.falas[id] = async (cena) => {
      const f = fl();
      if (f.q_ervas !== 1) return VA.ui.falar(['Uma plantinha que brilha azul-claro, mesmo de dia. Alguém na vila deve saber pra que serve.']);
      f['q_' + id] = true;
      const img = cena.objs[id];
      if (img) {
        cena.tweens.add({ targets: img, alpha: 0, y: img.y - 6, duration: 300, onComplete: () => img.destroy() });
        cena.interativos = cena.interativos.filter((it) => it.acao !== id);
        cena.luzes = cena.luzes.filter((l) => Math.hypot(l.x - img.x, l.y - (img.y - 10)) > 12);
        cena.desenharNoite(true);
      }
      const n = ['erva1', 'erva2', 'erva3'].filter((e) => f['q_' + e]).length;
      VA.ui.aviso(`Erva-da-lua (${n}/3)`);
      VA.salvar();
      if (n === 3) await VA.ui.falar(['Três ervas-da-lua. Hora de voltar na Nana.']);
    };
  });

  // ---------- falas do grupo em Riverwood ----------
  const FALAS_RW = {
    templario: ['Essa vila precisa de esperança. E de alguém que abra as janelas.', 'Meu rubi... deixa pra lá. Depois eu conto.'],
    paladina: ['O Troy quer brincar com as crianças. As crianças querem brincar com o Troy. As mães, não.', 'A Laysa sabe mais do que contou. Dá pra ver nos olhos.'],
    barbaro: ['Essa vila tem taverna? Não? Que tipo de vila não tem taverna?', 'O Alfa é meu. Já avisei todo mundo.'],
    pirata: ['Um rio, um barco e um pescador mal-humorado. Tô quase feliz.', 'Lago Espelho, templo afundado... isso tá ficando com cara de mar.'],
    anao: ['Toca é caverna. Caverna é comigo.', 'Vou afiar o martelo no ferreiro. Ele cobra caro, mas faz bem feito.'],
  };
  // falar com alguém do grupo: conversar, ou pedir para ir junto (ajudar nas missões)
  const VEM = {
    templario: 'Vou com você. A luz vai na frente.', paladina: 'Vamos! O Troy já foi na frente, aliás.',
    barbaro: 'FINALMENTE alguma coisa pra fazer!', pirata: 'Se tiver ouro no fim, eu tô dentro.', anao: 'Bora. Meu martelo tava ficando entediado.',
  };
  const FICA = {
    templario: 'Fico por aqui. Me chama se precisar.', paladina: 'Vou ajudar a Nana um pouco. Chama se precisar.',
    barbaro: 'Tá bom, mas se tiver briga, me chama!', pirata: 'Volto pro meu barco. Quer dizer, pro barco do pescador.', anao: 'Vou voltar pro ferreiro.',
  };
  H.falaRiverwood = async function (classe) {
    const f = fl();
    const cena = VA.cena;
    const n = cena.npcs.find((x) => x.dados.id === classe);
    const segue = n && n.modo === 'seguir';
    const fala = f.c2 === 6 ? sorteio(['A torre perto do rio. Vamos falar com a Laysa.', 'A gente espera por aqui. Vai falar com a Laysa.']) : sorteio(FALAS_RW[classe]);
    if (!n || f.c2 >= 10) return VA.ui.falar([F(classe, curto(classe), fala)]);
    const v = await VA.ui.falar([F(classe, curto(classe), fala, [
      segue ? { t: 'Pode ficar por aqui', v: 'fica' } : { t: 'Vem comigo, preciso de ajuda', v: 'vem' },
      { t: 'Até já', v: 'tchau' },
    ])]);
    if (v === 'vem') {
      // só um vai junto de cada vez: quem estava seguindo volta para o seu canto
      cena.npcs.filter((x) => x !== n && x.grupo && x.modo === 'seguir').forEach((x) => VA.grupo.ficar(cena, x));
      VA.grupo.seguir(cena, n);
      f.ajudante = classe;
      VA.salvar();
      await VA.ui.falar([F(classe, curto(classe), VEM[classe])]);
      VA.ui.aviso(curto(classe) + ' vai junto com você');
    } else if (v === 'fica') {
      delete f.ajudante;
      VA.salvar();
      await VA.ui.falar([F(classe, curto(classe), FICA[classe])]);
      VA.grupo.ficar(cena, n);
    }
  };

  // ---------- eventos do mapa ----------
  H.eventoRiverwood = function (cena, id) {
    if (id === 'pipo_mata') { pipoMata(cena); return true; }
    if (id === 'trilha_norte') { trilhaNorte(cena); return true; }
    return false;
  };

  async function pipoMata(cena) {
    const f = fl();
    if (f.q_pipo !== 1 || cena.emCena || cena.pipoRodando) return;
    const pipo = cena.npcs.find((n) => n.dados.id === 'pipo');
    if (!pipo) return;
    cena.pipoRodando = true;
    travar(cena, true);
    await VA.ui.falar([
      'Entre os pinheiros, um menino abraçado numa árvore, branco de medo.',
      PIPO('Moço! Moça! Sei lá! Tem lobo!'),
      'Dois pares de olhos roxos saem do mato. Os lobos rosnam para o menino.',
    ]);
    VA.ui.objetivo('Proteja o Pipo!');
    travar(cena, false);
    await H.lutaLobos(cena, [
      { x: pipo.x + 70, y: pipo.y + 20, opc: { pv: 18 } },
      { x: pipo.x - 60, y: pipo.y + 40, opc: { pv: 18 } },
    ]);
    travar(cena, true);
    await VA.ui.falar([
      PIPO('Vocês mataram os lobos?'),
      'Os dois lobos estão caídos, respirando devagar. A névoa saiu deles.',
      PIPO('Ah, não mataram! Só deixaram eles normais! Que legal!'),
      PIPO('O Totó? Ele correu pra casa quando viu os lobos. Eu também vou, antes que minha mãe brigue comigo!'),
    ]);
    f.q_pipo = 2;
    VA.salvar();
    cena.andarAte(pipo, pipo.x + 120, pipo.y + 140, 80).then(() => cena.removerNpc(pipo));
    travar(cena, false);
    objetivo();
    VA.ui.aviso('O Pipo está a salvo! Fale com a Rosa');
  }

  async function trilhaNorte(cena) {
    const f = fl();
    if (cena.emCena) return;
    travar(cena, true);
    if ((f.c2 || 0) < 7) {
      await VA.ui.falar(['A trilha sobe para o norte, para dentro da mata fechada. Antes de ir, vocês precisam falar com a Laysa.']);
    } else {
      const v = await VA.ui.falar([
        'A trilha sobe para o norte. Lá em cima, entre as copas, uma névoa roxa escorre da montanha como água.',
        { t: 'Seguir para a Toca do Alfa?', op: [{ t: 'Seguir agora', v: 'sim' }, { t: 'Ainda não', v: 'nao' }] },
      ]);
      if (v === 'sim') await VA.ui.cartao('Parte 4: A Toca do Alfa', 'A caverna onde a névoa nasce');
    }
    await cena.andarAte(cena.player, cena.player.x, cena.player.y + 40, 90);
    travar(cena, false);
  }
})();
