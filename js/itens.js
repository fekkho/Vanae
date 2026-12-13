// VANAE — itens, armas (das fichas do RPG), ícones em pixel art, espantalho e efeitos.
(function () {
  const VA = window.VA;
  const { tela, R, circulo, elipse, linha, contorno, tom, obj, CONTORNO } = VA.desenho;

  // linha grossa
  function traco(g, x0, y0, x1, y1, cor, esp) {
    linha(g, x0, y0, x1, y1, cor);
    if (esp >= 2) linha(g, x0 + 1, y0, x1 + 1, y1, cor);
    if (esp >= 3) linha(g, x0, y0 + 1, x1, y1 + 1, cor);
  }
  const MADEIRA = '#6a4224', MADEIRA2 = '#8a5a34', ACO = '#c8ccd6', ACO2 = '#8a90a0', OURO = '#d8b048';

  // ---------- ícones 16x16 (armas apontando para cima-direita, cabo embaixo-esquerda) ----------
  const ICONES = {
    espada: (g) => {
      traco(g, 4, 11, 13, 2, ACO, 2); linha(g, 5, 11, 14, 2, ACO2); linha(g, 5, 9, 12, 2, '#ffffff');
      traco(g, 3, 8, 7, 12, OURO, 1); traco(g, 2, 13, 4, 11, MADEIRA, 2); R(g, OURO, 1, 14);
    },
    sabre: (g) => {
      [[4, 11], [6, 9], [8, 7], [10, 5], [12, 4], [14, 4]].forEach(([x, y], i, a) => { if (i) traco(g, a[i - 1][0], a[i - 1][1], x, y, ACO, 2); });
      linha(g, 6, 8, 11, 4, '#ffffff');
      traco(g, 3, 9, 6, 12, OURO, 1); R(g, OURO, 3, 13, 1, 1); traco(g, 2, 13, 4, 11, MADEIRA, 2);
    },
    adaga: (g) => {
      traco(g, 5, 10, 10, 5, ACO, 2); linha(g, 6, 8, 10, 4, '#ffffff'); R(g, ACO, 11, 4);
      traco(g, 4, 8, 7, 11, '#5a5a62', 1); traco(g, 2, 13, 4, 11, '#3a5a2a', 2);
    },
    machado: (g) => {
      traco(g, 2, 13, 11, 4, MADEIRA, 2); linha(g, 3, 13, 11, 5, MADEIRA2);
      circulo(g, 12, 4, 3, ACO2); circulo(g, 12, 4, 2, ACO); R(g, '#ffffff', 13, 2); R(g, '#ffffff', 14, 3);
      R(g, MADEIRA, 10, 5, 2, 2);
    },
    martelo: (g) => {
      traco(g, 2, 13, 10, 5, MADEIRA, 2);
      traco(g, 7, 2, 13, 8, OURO, 3); traco(g, 8, 1, 14, 7, '#f0d070', 1); R(g, '#8a6a20', 10, 5, 1, 1);
      linha(g, 9, 3, 11, 5, '#8a6a20'); R(g, OURO, 1, 14);
    },
    maca: (g) => {
      traco(g, 2, 13, 9, 6, MADEIRA, 2);
      circulo(g, 11, 4, 3, ACO2); circulo(g, 11, 4, 2, ACO);
      [[11, 0], [15, 4], [11, 8], [7, 4], [14, 1], [14, 7], [8, 1]].forEach(([x, y]) => R(g, '#5a5a62', x, y));
    },
    picareta: (g) => {
      traco(g, 2, 13, 10, 5, MADEIRA, 2);
      linha(g, 4, 3, 7, 3, ACO); linha(g, 7, 3, 10, 4, ACO); linha(g, 10, 4, 12, 6, ACO); linha(g, 12, 6, 13, 9, ACO); linha(g, 13, 9, 13, 12, ACO2);
      linha(g, 5, 4, 9, 5, ACO2);
    },
    lanca: (g) => {
      traco(g, 1, 14, 11, 4, MADEIRA, 1); linha(g, 2, 14, 12, 4, MADEIRA2);
      traco(g, 11, 4, 14, 1, ACO, 2); R(g, '#ffffff', 13, 1); R(g, '#c02a2a', 10, 5, 1, 2);
    },
    tridente: (g) => {
      traco(g, 1, 14, 10, 5, MADEIRA, 1);
      linha(g, 8, 3, 12, 7, ACO); linha(g, 8, 3, 10, 1, ACO); linha(g, 10, 5, 13, 2, ACO); linha(g, 12, 7, 14, 5, ACO);
      R(g, '#ffffff', 13, 2); R(g, OURO, 9, 6);
    },
    besta: (g) => {
      R(g, MADEIRA, 1, 7, 12, 3); R(g, MADEIRA2, 1, 7, 12, 1);
      R(g, '#4a2c18', 11, 1, 2, 14); R(g, '#d8d0c0', 9, 2, 1, 12);
      R(g, ACO2, 6, 8, 9, 1); R(g, ACO, 14, 7, 1, 3);
    },
    pistola: (g) => {
      R(g, '#4a4a52', 4, 5, 10, 3); R(g, '#6a6a72', 4, 5, 10, 1); R(g, '#2a2a32', 14, 5, 1, 2);
      traco(g, 4, 8, 2, 13, MADEIRA, 2); R(g, MADEIRA2, 3, 8, 3, 2); R(g, OURO, 7, 8, 2, 1); R(g, '#2a2a32', 7, 9, 1, 2);
    },
    espingarda: (g) => {
      R(g, '#4a4a52', 3, 6, 12, 2); R(g, '#6a6a72', 3, 6, 12, 1);
      R(g, MADEIRA, 1, 7, 7, 3); R(g, MADEIRA, 0, 9, 3, 3); R(g, OURO, 7, 8, 2, 1);
    },
    arco: (g) => {
      for (let y = 1; y <= 14; y++) { const x = 4 + Math.round(7 * Math.sin((Math.PI * (y - 1)) / 13)); R(g, MADEIRA, x, y, 2, 1); }
      R(g, '#d8d0c0', 4, 1, 1, 14); R(g, '#c02a2a', 10, 7, 2, 2);
    },
    pocao: (g) => {
      circulo(g, 8, 10, 4, '#c02a3a'); circulo(g, 8, 10, 2, '#e04a5a'); R(g, '#ffffff', 6, 8);
      R(g, '#a8c8d8', 7, 3, 3, 4); R(g, MADEIRA2, 7, 2, 3, 1);
    },
    caneca: (g) => {
      R(g, '#c8a040', 4, 5, 7, 9); R(g, '#a07a30', 4, 9, 7, 1); R(g, '#ffffff', 4, 3, 7, 3); R(g, '#e8e8e8', 5, 5, 2, 1);
      R(g, '#a07a30', 11, 7, 2, 1); R(g, '#a07a30', 12, 7, 1, 5); R(g, '#a07a30', 11, 11, 2, 1);
    },
    carne: (g) => {
      elipse(g, 8, 8, 5, 4, '#8a3a2a'); elipse(g, 8, 7, 3, 2, '#aa5a3a');
      R(g, '#f0e8d8', 1, 7, 3, 2); R(g, '#f0e8d8', 12, 7, 3, 2);
    },
    pao: (g) => { elipse(g, 8, 9, 6, 4, '#b8803a'); elipse(g, 8, 8, 5, 2, '#d8a05a'); linha(g, 5, 7, 6, 9, '#8a5a24'); linha(g, 9, 7, 10, 9, '#8a5a24'); },
    salame: (g) => { elipse(g, 8, 8, 6, 3, '#9a3a3a'); [[5, 7], [8, 9], [11, 7], [7, 6]].forEach(([x, y]) => R(g, '#e8c8b8', x, y)); R(g, '#d8c8a8', 14, 8); },
    garrafa: (cor) => (g) => { R(g, cor, 5, 6, 6, 9); R(g, cor, 7, 2, 2, 4); R(g, MADEIRA2, 7, 1, 2, 1); R(g, '#e8e0c8', 6, 9, 4, 3); R(g, tom(cor, 1.5), 6, 7, 1, 2); },
    berrante: (g) => { traco(g, 2, 12, 7, 8, '#e8d8b0', 2); traco(g, 7, 8, 11, 4, '#c8b088', 3); R(g, '#5a3a22', 11, 2, 3, 3); R(g, OURO, 6, 8, 2, 2); },
    joia: (cor) => (g) => { linha(g, 8, 3, 13, 8, cor); linha(g, 13, 8, 8, 13, cor); linha(g, 8, 13, 3, 8, cor); linha(g, 3, 8, 8, 3, cor); for (let y = 4; y < 13; y++) { const w = 4 - Math.abs(8 - y); if (w >= 0) R(g, cor, 8 - w, y, w * 2 + 1, 1); } R(g, '#ffffff', 7, 6); },
    aneis: (g) => { circulo(g, 6, 9, 3, OURO); g.clearRect(5, 8, 3, 3); circulo(g, 10, 7, 3, '#c8ccd6'); g.clearRect(9, 6, 3, 3); R(g, '#c02a3a', 10, 4); },
    escudo: (g) => { R(g, '#5a3a22', 3, 2, 10, 9); for (let y = 11; y < 15; y++) R(g, '#5a3a22', 3 + (y - 10), y, 10 - 2 * (y - 10), 1); R(g, ACO2, 3, 2, 10, 2); R(g, '#c02a2a', 7, 5, 2, 6); R(g, '#c02a2a', 5, 7, 6, 2); },
    livro: (cor) => (g) => { R(g, cor, 3, 2, 10, 12); R(g, '#e8e0d0', 12, 3, 1, 10); R(g, tom(cor, 0.7), 3, 2, 1, 12); R(g, OURO, 6, 5, 4, 1); R(g, OURO, 6, 7, 4, 1); },
    medalhao: (g) => {
      R(g, '#8a8a92', 7, 1, 2, 3); circulo(g, 8, 9, 5, '#2a2a32'); circulo(g, 8, 9, 4, '#4a4a56');
      // a mão negra
      R(g, '#0a0a10', 6, 8, 5, 4); [6, 7, 8, 9].forEach((x) => R(g, '#0a0a10', x, 6 + (x === 6 || x === 9 ? 1 : 0), 1, 2)); R(g, '#0a0a10', 11, 9, 1, 2);
      R(g, '#a070d0', 8, 10);
    },
    punhos: (g) => { R(g, '#e0a878', 4, 6, 8, 6); R(g, '#c08858', 4, 8, 8, 1); R(g, '#c08858', 6, 6, 1, 3); R(g, '#c08858', 9, 6, 1, 3); },
  };

  // ---------- catálogo ----------
  // estilo: corte (balança), impacto (balança pesado), perfurar (estocada), distancia (projétil)
  VA.ITENS = {
    desarmado: { nome: 'Soco', tipo: 'arma', estilo: 'impacto', soco: true, dano: '1d1', crit: [20, 2], icone: 'punhos', desc: 'Seus próprios punhos: 1 de dano.' },
    martelo: { nome: 'Martelo de Duas Mãos', tipo: 'arma', estilo: 'impacto', dano: '1d10+5', crit: [20, 3], icone: 'martelo', desc: 'O martelo dourado do clã. Lento, mas devastador.' },
    picareta: { nome: 'Picareta', tipo: 'arma', estilo: 'impacto', dano: '1d4+2', crit: [20, 4], icone: 'picareta', desc: 'Ferramenta de mineração. Crítico ×4.' },
    besta: { nome: 'Besta Pesada', tipo: 'arma', estilo: 'distancia', dano: '1d10', crit: [19, 2], icone: 'besta', proj: 'virote', desc: 'Dispara virotes. Lenta para recarregar.' },
    machado: { nome: 'Machado de Mão', tipo: 'arma', estilo: 'corte', dano: '1d12+6', crit: [20, 2], icone: 'machado', desc: 'O machado de Ragnar não deixa ninguém em pé.' },
    gungnir: { nome: 'Lança Gungnir', tipo: 'arma', estilo: 'perfurar', dano: '1d8+4', crit: [20, 2], icone: 'lanca', desc: 'Uma lança com runas nórdicas gravadas.' },
    adaga_visco: { nome: 'Adaga de Visco', tipo: 'arma', estilo: 'corte', dano: '1d6+4', crit: [19, 2], icone: 'adaga', desc: 'Feita do único material que fere certos deuses.' },
    arco: { nome: 'Arco', tipo: 'arma', estilo: 'distancia', dano: '1d8+2', crit: [20, 3], icone: 'arco', proj: 'flecha', desc: 'Arco simples de caça.' },
    tridente: { nome: 'Tridente', tipo: 'arma', estilo: 'perfurar', dano: '1d10+6', crit: [20, 2], icone: 'tridente', desc: 'Três pontas, nenhuma piedade.' },
    espada_bastarda: { nome: 'Espada Bastarda', tipo: 'arma', estilo: 'corte', dano: '1d10+2', crit: [19, 2], icone: 'espada', desc: 'Longa e equilibrada.' },
    punhal_prata: { nome: 'Punhal de Prata', tipo: 'arma', estilo: 'corte', dano: '1d12', crit: [20, 2], icone: 'adaga', desc: 'Crítico contra aranhas e lobisomens.' },
    sabre: { nome: 'Sabre', tipo: 'arma', estilo: 'corte', dano: '1d6+2', crit: [20, 3], icone: 'sabre', desc: 'A lâmina curva dos piratas. Crítico ×3.' },
    faca: { nome: 'Faca', tipo: 'arma', estilo: 'corte', dano: '1d12+5', crit: [20, 2], icone: 'adaga', desc: 'Rápida e traiçoeira.' },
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

    berrante: { nome: 'Berrante', tipo: 'item', icone: 'berrante', desc: 'Para chamar os aliados de longe.' },
    aneis: { nome: 'Anéis de Família', tipo: 'item', icone: 'aneis', desc: 'Herança do clã. Não estão à venda.' },
    joia_rubi: { nome: 'Joia de Rubi', tipo: 'item', icone: 'rubi', desc: 'Vale umas 600 peças de ouro.' },
    escudo: { nome: 'Escudo', tipo: 'item', icone: 'escudo', desc: 'Escudo com a cruz vermelha.' },
    livro_nevoas: { nome: 'Livro sobre Névoas', tipo: 'item', icone: 'livro_azul', desc: 'Anotações sobre névoas que falam.' },
    bestiario: { nome: 'Bestiário', tipo: 'item', icone: 'livro_verde', desc: 'Criaturas de Vanae e como matá-las.' },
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

  const iconeDe = (nome) => {
    if (nome === 'hidromel') return ICONES.garrafa('#c8a040');
    if (nome === 'rum') return ICONES.garrafa('#7a4a24');
    if (nome === 'vinho') return ICONES.garrafa('#6a1a3a');
    if (nome === 'rubi') return ICONES.joia('#c0203a');
    if (nome === 'livro_azul') return ICONES.livro('#2a3a6a');
    if (nome === 'livro_verde') return ICONES.livro('#2a5a3a');
    return ICONES[nome];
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

  function corte() {
    const { c, g } = tela(32, 32);
    for (let a = -70; a <= 70; a += 2) {
      const rad = (a * Math.PI) / 180;
      const alpha = 1 - Math.abs(a) / 80;
      for (let r = 10; r <= 14; r++) {
        const fora = r === 14 || r === 10;
        g.fillStyle = `rgba(255,255,255,${(fora ? 0.45 : 0.95) * alpha})`;
        g.fillRect(Math.round(16 + Math.cos(rad) * r), Math.round(16 + Math.sin(rad) * r), 1, 1);
      }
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
        const f = iconeDe(nome);
        icones[nome] = obj(16, 16, f || ((g) => R(g, '#ff00ff', 4, 4, 8, 8)));
      }
    }
    VA.arteItens = {
      icones,
      outros: { espantalho: espantalho(false), espantalho_quebrado: espantalho(true), corte: corte(), virote: virote(), flecha: flecha(), bala: bala(), palha: palha(), sombra: sombra() },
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
