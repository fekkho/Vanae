// VANAE — itens, armas (das fichas do RPG), ícones em pixel art, espantalho e efeitos.
(function () {
  const VA = window.VA;
  const { tela, R, circulo, elipse, linha, contorno, tom, obj, CONTORNO } = VA.desenho;

  const ACO = '#c8ccd6';

  // ---------- catálogo ----------
  // estilo: corte (balança), impacto (balança pesado), perfurar (estocada), distancia (projétil)
  VA.ITENS = {
    desarmado: { nome: 'Soco', tipo: 'arma', estilo: 'impacto', soco: true, dano: '1d1', crit: [20, 2], icone: 'punhos', desc: 'Seus próprios punhos: 1 de dano.' },
    martelo: { nome: 'Martelo de Duas Mãos', tipo: 'arma', estilo: 'impacto', dano: '1d10+5', crit: [20, 3], icone: 'martelo', desc: 'O martelo dourado do clã. Lento, mas devastador.' },
    picareta: { nome: 'Picareta', tipo: 'arma', estilo: 'impacto', dano: '1d4+2', crit: [20, 4], icone: 'picareta', desc: 'Ferramenta de mineração. Crítico ×4.' },
    besta: { nome: 'Besta Pesada', tipo: 'arma', estilo: 'distancia', dano: '1d10', crit: [19, 2], icone: 'besta', proj: 'virote', desc: 'Dispara virotes. Lenta para recarregar.' },
    machado: { nome: 'Machado de Mão', tipo: 'arma', estilo: 'corte', dano: '1d12+6', crit: [20, 2], icone: 'machado', desc: 'O machado de Ragnar não deixa ninguém em pé.' },
    gungnir: { nome: 'Lança Gungnir', tipo: 'arma', estilo: 'perfurar', dano: '1d8+4', crit: [20, 2], icone: 'lanca', desc: 'Uma lança com runas nórdicas gravadas.' },
    adaga_visco: { nome: 'Adaga de Visco', tipo: 'arma', estilo: 'corte', dano: '1d6+4', crit: [19, 2], icone: 'adaga_visco', desc: 'Feita do único material que machuca certos deuses.' },
    arco: { nome: 'Arco', tipo: 'arma', estilo: 'distancia', dano: '1d8+2', crit: [20, 3], icone: 'arco', proj: 'flecha', desc: 'Arco simples de caça.' },
    tridente: { nome: 'Tridente', tipo: 'arma', estilo: 'perfurar', dano: '1d10+6', crit: [20, 2], icone: 'tridente', desc: 'Três pontas, nenhuma piedade.' },
    espada_bastarda: { nome: 'Espada Bastarda', tipo: 'arma', estilo: 'corte', dano: '1d10+2', crit: [19, 2], icone: 'espada_bastarda', desc: 'Longa e equilibrada.' },
    punhal_prata: { nome: 'Punhal de Prata', tipo: 'arma', estilo: 'corte', dano: '1d12', crit: [20, 2], icone: 'punhal_prata', desc: 'Crítico contra aranhas e lobisomens.' },
    sabre: { nome: 'Sabre', tipo: 'arma', estilo: 'corte', dano: '1d6+2', crit: [20, 3], icone: 'sabre', desc: 'A lâmina curva dos piratas. Crítico ×3.' },
    faca: { nome: 'Faca', tipo: 'arma', estilo: 'corte', dano: '1d12+5', crit: [20, 2], icone: 'faca', desc: 'Rápida e traiçoeira.' },
    pistola: { nome: 'Pistola', tipo: 'arma', estilo: 'distancia', dano: '1d4+2', crit: [20, 2], icone: 'pistola', proj: 'bala', desc: 'Barulhenta. Assusta mais do que machuca.' },
    espingarda: { nome: 'Espingarda', tipo: 'arma', estilo: 'distancia', dano: '1d12+3', crit: [20, 2], icone: 'espingarda', proj: 'bala', desc: 'Um estrondo que se ouve do porto.' },
    maca_pesada: { nome: 'Maça Pesada', tipo: 'arma', estilo: 'impacto', dano: '1d10', crit: [19, 2], icone: 'maca', desc: 'A arma da divindade. +1 para templários.' },
    espada: { nome: 'Espada', tipo: 'arma', estilo: 'corte', dano: '1d8+4', crit: [20, 2], icone: 'espada', desc: 'Uma espada de cavaleiro, bem cuidada.' },

    pocao_cura: { nome: 'Poção de Cura', tipo: 'consumivel', cura: '2d4+2', icone: 'pocao', desc: 'Um líquido vermelho e amargo.' },
    cerveja: { nome: 'Cerveja', tipo: 'consumivel', cura: '1d2', icone: 'caneca', desc: 'Uma dose do galão.' },
    hidromel: { nome: 'Hidromel', tipo: 'consumivel', cura: '1d3', icone: 'hidromel', desc: 'Bebida dos guerreiros do norte.' },
    rum: { nome: 'Garrafa de Rum', tipo: 'consumivel', cura: '1d3', icone: 'rum', desc: 'Sempre tem uma no bolso de um pirata.' },
    vinho: { nome: 'Vinho Caseiro', tipo: 'consumivel', cura: '1d3', icone: 'vinho', desc: 'Feito na adega de alguém.' },
    carne: { nome: 'Carne Defumada', tipo: 'consumivel', cura: '1d4', icone: 'carne', desc: 'Para três dias de viagem.' },
    salame: { nome: 'Salame', tipo: 'consumivel', cura: '1d3', icone: 'salame', desc: 'Salgado demais.' },
    pao: { nome: 'Pão Artesanal', tipo: 'consumivel', cura: '1d3', icone: 'pao', desc: 'Ainda está macio.' },

    bolo_mel: { nome: 'Bolo de Mel', tipo: 'consumivel', cura: '1d4+2', icone: 'bolo', desc: 'Fofo, dourado e grudento. Vale cada moeda.' },
    torta_maca: { nome: 'Torta de Maçã', tipo: 'consumivel', cura: '2d4', icone: 'torta', desc: 'Receita da Dona Rute. Ela não conta o segredo.' },
    cha_ervas: { nome: 'Chá de Ervas', tipo: 'consumivel', cura: '1d6+3', icone: 'cha', desc: 'Quente e calmante. Cheira a chuva e hortelã.' },
    berrante: { nome: 'Berrante', tipo: 'item', icone: 'berrante', desc: 'Para chamar os aliados de longe.' },
    aneis: { nome: 'Anéis de Família', tipo: 'item', icone: 'aneis', desc: 'Herança do clã. Não estão à venda.' },
    pocao_forte: { nome: 'Poção Forte', tipo: 'consumivel', cura: '4d4+6', icone: 'pocao_forte', desc: 'Vermelha, grossa e quente. Funciona até em gigante.' },
    peixe_lua: { nome: 'Peixe-lua Assado', tipo: 'consumivel', cura: '2d4+3', icone: 'peixe_lua', desc: 'Brilha um pouco mesmo depois de assado. Receita do Bento.' },
    caldo_mar: { nome: 'Caldo do Mar', tipo: 'consumivel', cura: '3d4+4', icone: 'caldo', desc: 'Sopa da Dona Olga. Cura frio, fome e tristeza.' },
    sino_prata: { nome: 'Sininho de Prata', tipo: 'item', icone: 'sininho', desc: 'Era do pai da Lia. Quando ninguém está olhando, ele toca sozinho.' },
    joia_rubi: { nome: 'Joia de Rubi', tipo: 'item', icone: 'rubi', desc: 'Vale umas 600 peças de ouro.' },
    escudo: { nome: 'Escudo', tipo: 'item', icone: 'escudo', desc: 'Escudo com a cruz vermelha. Com ele no inventário, dá para usar no corpo: vá ao armário do quarto ou ao provador.' },
    livro_nevoas: { nome: 'Livro sobre Névoas', tipo: 'item', icone: 'livro_azul', desc: 'Anotações sobre névoas que falam.' },
    bestiario: { nome: 'Bestiário', tipo: 'item', icone: 'livro_verde', desc: 'Criaturas de Vanae e como matá-las.' },
    pedra_volta: { nome: 'Pedra da Volta', tipo: 'item', icone: 'pedra_volta', desc: 'Leva você a qualquer lugar conhecido do mapa. Só funciona se estiver na sua mochila.' }, // js/pedra.js
    medalhao: { nome: 'Medalhão da Mão Negra', tipo: 'item', icone: 'medalhao', desc: 'Frio ao toque. Caiu de uma das sombras da névoa.' },
  };

  // inventário inicial de cada classe (tirado das fichas)
  VA.INICIAIS = {
    anao: [['martelo'], ['picareta'], ['besta'], ['cerveja', 10], ['carne', 3], ['pocao_cura', 1], ['berrante'], ['aneis']],
    barbaro: [['machado'], ['gungnir'], ['arco'], ['adaga_visco'], ['pocao_cura', 2], ['hidromel', 2], ['salame'], ['pao']],
    paladina: [['tridente'], ['espada_bastarda'], ['punhal_prata'], ['pocao_cura', 1], ['vinho'], ['salame'], ['escudo'], ['bestiario']],
    pirata: [['faca'], ['sabre'], ['pistola'], ['espingarda'], ['rum', 2], ['pocao_cura', 1]],
    templario: [['maca_pesada'], ['espada'], ['besta'], ['pocao_cura', 2], ['vinho'], ['escudo'], ['joia_rubi'], ['livro_nevoas']],
  };

  // ---------- espantalho ----------
  function espantalho(quebrado) {
    return obj(28, 44, (g) => {
      const P = '#6a4426';
      if (quebrado) {
        R(g, P, 13, 26, 3, 16); R(g, P, 12, 24, 2, 3); R(g, P, 15, 22, 1, 5);
        [[4, 40], [8, 41], [18, 40], [22, 41], [10, 38], [19, 37]].forEach(([x, y]) => R(g, '#e8c860', x, y, 4, 1));
        R(g, '#a8884a', 3, 36, 6, 4); R(g, '#c8a870', 19, 34, 5, 5);
        return;
      }
      R(g, P, 13, 10, 3, 32);
      R(g, P, 2, 16, 24, 3);
      R(g, '#b8985a', 2, 17, 7, 5); R(g, '#b8985a', 19, 17, 7, 5);
      R(g, '#e8c860', 1, 18, 1, 3); R(g, '#e8c860', 26, 18, 1, 3);
      R(g, '#a8884a', 7, 16, 14, 14); R(g, '#8a6a3a', 8, 25, 4, 3); R(g, '#8a6a3a', 16, 18, 3, 3);
      circulo(g, 14, 22, 3, '#f2ece0'); circulo(g, 14, 22, 2, '#c0392b'); R(g, '#f2ece0', 14, 22);
      [[8, 30], [10, 31], [13, 30], [16, 31], [19, 30]].forEach(([x, y]) => R(g, '#e8c860', x, y, 2, 2));
      circulo(g, 14, 10, 5, '#c8a870'); R(g, '#a8884a', 10, 13, 9, 1);
      R(g, '#3a2a1a', 11, 9); R(g, '#3a2a1a', 12, 10); R(g, '#3a2a1a', 12, 8);
      R(g, '#3a2a1a', 16, 9); R(g, '#3a2a1a', 17, 8); R(g, '#3a2a1a', 17, 10);
      R(g, '#3a2a1a', 11, 12, 6, 1);
      R(g, '#5a4a2a', 6, 4, 16, 2); R(g, '#6a5a32', 9, 1, 10, 4); R(g, '#8a2a2a', 9, 3, 10, 1);
    });
  }

  // rastro do golpe: meia-lua que começa fina e engrossa no fim (a cor vem da arma: VA.fx.corDe)
  function corte() {
    const { c, g } = tela(36, 36);
    for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) {
      const dx = x - 17.5, dy = y - 17.5, r = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (a < -82 || a > 66) continue;
      const u = (a + 82) / 148, grossa = Math.sin(Math.min(1, u * 1.12) * Math.PI * 0.86) * 6.5, fora = 16.5;
      if (r > fora || r < fora - grossa) continue;
      const k = (fora - r) / Math.max(1, grossa);
      g.fillStyle = `rgba(255,255,255,${k < 0.34 ? 1 : k < 0.68 ? 0.7 : 0.35})`; g.fillRect(x, y, 1, 1);
    }
    return c;
  }
  const virote = () => obj(11, 5, (g) => { R(g, '#8a5a34', 1, 2, 7, 1); R(g, ACO, 8, 1, 2, 3); R(g, '#c8c0b0', 1, 1, 2, 1); R(g, '#c8c0b0', 1, 3, 2, 1); });
  const flecha = () => obj(13, 5, (g) => { R(g, '#8a5a34', 1, 2, 9, 1); R(g, ACO, 10, 1, 2, 3); R(g, '#c02a2a', 1, 1, 3, 1); R(g, '#c02a2a', 1, 3, 3, 1); });
  const bala = () => obj(5, 5, (g) => { R(g, '#ffe080', 1, 1, 3, 3); R(g, '#ffffff', 2, 2); });
  const palha = () => { const { c, g } = tela(3, 2); R(g, '#e8c860', 0, 0, 3, 1); R(g, '#c8a040', 0, 1, 2, 1); return c; };
  // sombra da névoa: um vulto de fumaça com olhos
  const sombra = () => obj(18, 24, (g) => {
    const C1 = '#1a0a26', C2 = '#2e1446', C3 = '#4a2470';
    circulo(g, 9, 7, 5, C2); circulo(g, 9, 7, 4, C1);
    for (let y = 10; y < 22; y++) {
      const w = 6 - Math.abs(y - 15) * 0.35;
      R(g, y % 3 ? C2 : C3, Math.round(9 - w), y, Math.round(w * 2), 1);
      R(g, C1, Math.round(9 - w + 2), y, Math.max(1, Math.round(w * 2 - 4)), 1);
    }
    [[3, 21], [7, 22], [11, 22], [14, 21]].forEach(([x, y]) => R(g, C3, x, y, 2, 1));
    R(g, '#d8a0ff', 7, 6); R(g, '#d8a0ff', 11, 6); R(g, '#ffffff', 7, 6, 1, 1);
  });

  VA.construirItens = function () {
    if (VA.arteItens) return VA.arteItens;
    const icones = {};
    for (const id in VA.ITENS) {
      const nome = VA.ITENS[id].icone;
      if (!icones[nome]) {
        const f = VA.iconesArte[nome]; // js/itens-arte.js
        icones[nome] = obj(16, 16, f || ((g) => R(g, '#ff00ff', 4, 4, 8, 8)));
      }
    }
    VA.arteItens = {
      icones,
      outros: { espantalho: espantalho(false), espantalho_quebrado: espantalho(true), corte: corte(), virote: virote(), flecha: flecha(), bala: bala(), palha: palha(), sombra: sombra(), ...((VA.bichos && VA.bichos.sombra()) || {}) },
    };
    return VA.arteItens;
  };

  VA.registrarItens = function (scene) {
    const a = VA.construirItens();
    for (const k in a.icones) scene.textures.addCanvas('icone_' + k, a.icones[k]);
    for (const k in a.outros) scene.textures.addCanvas(k, a.outros[k]);
  };

  // ---------- dados ----------
  VA.dados = {
    d: (n) => 1 + Math.floor(Math.random() * n),
    // "2d4+2" -> { total, texto: "2d4(3,1)+2" }
    rolar(expr) {
      const m = String(expr).match(/^(\d+)d(\d+)([+-]\d+)?$/);
      if (!m) return { total: 0, texto: expr };
      const n = +m[1], f = +m[2], b = m[3] ? +m[3] : 0;
      const r = [];
      for (let i = 0; i < n; i++) r.push(VA.dados.d(f));
      const total = r.reduce((a, x) => a + x, 0) + b;
      return { total: Math.max(1, total), texto: `${n}d${f}(${r.join(',')})${b ? (b > 0 ? '+' : '') + b : ''}` };
    },
  };
})();
