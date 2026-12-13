// VANAE — mapas. Cada mapa é uma função que recebe o estado e devolve
// o chão (grade de tiles), objetos, NPCs, gatilhos e pontos de entrada.
(function () {
  const VA = window.VA;
  const T = VA.T;
  const grade = (w, h, v) => Array.from({ length: h }, () => Array(w).fill(v));

  VA.mapas = {};

  // ================= TRYBURG (cidade) =================
  VA.mapas.tryburg = function (est) {
    const fl = est.flags;
    const W = 56, H = 44;
    const r = VA.rng(42);
    const m = grade(W, H, T.GRAMA);

    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = r();
      m[y][x] = v < 0.45 ? T.GRAMA : v < 0.9 ? T.GRAMA2 : v < 0.95 ? T.MATO : T.FLOR;
    }
    for (let i = 0; i < 9; i++) {
      const cx = (r() * W) | 0, cy = (r() * H) | 0, rr = 1 + ((r() * 2) | 0);
      for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) {
        const X = cx + x, Y = cy + y;
        if (X >= 0 && Y >= 0 && X < W && Y < H && r() < 0.8) m[Y][X] = T.MATO;
      }
    }
    // rio + ponte
    for (let y = 0; y < H; y++) {
      const x0 = 48 + Math.round(Math.sin(y * 0.35));
      for (let x = x0; x < x0 + 3; x++) m[y][x] = T.AGUA;
    }
    for (let x = 46; x <= 52; x++) { m[23][x] = T.DOCA; m[24][x] = T.DOCA; }
    // estradas
    for (let x = 0; x < 19; x++) { m[23][x] = T.TERRA; m[24][x] = T.TERRA; }
    for (let x = 37; x < 46; x++) { m[23][x] = T.PEDRA; m[24][x] = T.PEDRA; }
    for (let x = 53; x < W; x++) { m[23][x] = T.TERRA; m[24][x] = T.TERRA; }
    // praça
    for (let y = 16; y <= 31; y++) for (let x = 19; x <= 36; x++) {
      const canto = (x < 21 || x > 34) && (y < 18 || y > 29);
      if (!canto) m[y][x] = T.PEDRA;
    }
    function caminho(x1, y1, x2, y2) {
      let x = x1, y = y1;
      const marcar = () => {
        const t = m[y] && m[y][x];
        if (t !== undefined && t !== T.PEDRA && t !== T.AGUA && t !== T.DOCA) m[y][x] = T.TERRA;
      };
      while (y !== y2) { marcar(); y += Math.sign(y2 - y); }
      while (x !== x2) { marcar(); x += Math.sign(x2 - x); }
      marcar();
    }

    const objetos = [];
    const ocupado = [];
    const add = (o) => { objetos.push(o); ocupado.push({ x: o.x, y: o.y, r: o.r || 20 }); return o; };

    add({ tex: 'guilda', x: 448, y: 258, solido: [120, 44], r: 72,
      luzes: [[46, 73, 44], [84, 73, 44], [20, 50, 28], [40, 50, 28], [90, 50, 28], [110, 50, 28]] });

    const casas = [[144, 240], [144, 560], [656, 240], [656, 560], [368, 664], [560, 664]];
    casas.forEach(([x, y], i) => {
      add({ tex: 'casa' + i, x, y, solido: [56, 26], r: 46, luzes: [[15, 40, 26], [51, 40, 26]], acao: 'casa', raio: 16 });
      caminho(Math.floor(x / 16), Math.floor(y / 16), 27, 24);
    });

    add({ tex: 'fonte', x: 448, y: 420, solido: [40, 14], r: 34, acao: 'fonte', ay: 412, raio: 26 });
    [[328, 284], [538, 290], [328, 500], [568, 500], [40, 372], [728, 372]].forEach(([x, y]) =>
      add({ tex: 'poste', x, y, solido: [4, 4], r: 12, luzes: [[6, 6, 64]] }));
    add({ tex: 'placa', x: 286, y: 356, solido: [6, 4], r: 12, acao: 'placa', raio: 14 });
    [[186, 250, 'barril'], [198, 252, 'caixa'], [612, 570, 'barril'], [700, 250, 'caixa'], [710, 252, 'barril'], [410, 676, 'caixa']].forEach(([x, y, t]) =>
      add({ tex: t, x, y, solido: [12, 6], r: 10, acao: t, raio: 12 }));
    // Salão de Treinamento, ao lado da taverna (o espantalho saiu da praça e foi pra dentro)
    add({ tex: 'portao_treino', x: 572, y: 258, solidos: [[0, 48, 30, 32], [58, 48, 30, 32]], r: 56, luzes: [[23, 28, 30], [65, 28, 30]] });
    caminho(35, 16, 34, 18);
    const alvos = [];
    if (fl.tremor) add({ tex: 'mastro', x: 544, y: 340, solido: [10, 6], r: 30, id: 'mastro', acao: 'mastro', raio: 18 });

    // árvores
    const arvoreOk = (x, y) => {
      const tx = (x / 16) | 0, ty = (y / 16) | 0;
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) return false;
      const t = m[ty][tx];
      if (t === T.PEDRA || t === T.AGUA || t === T.DOCA || t === T.TERRA) return false;
      if (Math.abs(y - 376) < 30 && x < 300) return false; // deixa a estrada do oeste livre
      return !ocupado.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 14);
    };
    const addArvore = (x, y) => { if (arvoreOk(x, y)) add({ tex: 'arvore' + ((r() * 3) | 0), x: Math.round(x), y: Math.round(y), solido: [10, 6], r: 12 }); };
    for (let x = 8; x < W * 16; x += 20 + ((r() * 10) | 0)) { addArvore(x, 22 + ((r() * 10) | 0)); addArvore(x, H * 16 - 4 - ((r() * 8) | 0)); }
    for (let y = 40; y < H * 16; y += 20 + ((r() * 10) | 0)) { addArvore(10 + ((r() * 8) | 0), y); addArvore(W * 16 - 10 - ((r() * 8) | 0), y); }
    for (let i = 0; i < 90; i++) addArvore(16 + r() * (W * 16 - 32), 30 + r() * (H * 16 - 40));

    // NPCs
    const npcs = [];
    const emCena = fl.tremor && !fl.grito;
    // Prólogo, Capítulo 1: a névoa sobe do rio (moradores trancados em casa, guarda na ponte)
    const nevoa = (fl.nevoa || fl.noiteNaTaverna) && !fl.sombras;
    if (!emCena && !nevoa) {
      npcs.push({ char: 'aldeao1', x: 380, y: 470, vagar: true, fala: 'aldeao' });
      npcs.push({ char: 'aldeao4', x: 560, y: 440, vagar: true, fala: 'aldeao' });
      npcs.push({ char: 'aldeao3', x: 200, y: 300, vagar: true, fala: 'aldeao' });
      npcs.push({ char: 'aldeao2', x: 640, y: 380, vagar: true, fala: 'aldeao' });
    }
    if (nevoa) npcs.push({ id: 'guarda', char: 'guarda', x: 660, y: 352, dir: 'right', fala: 'guarda_ponte' });
    else npcs.push({ char: 'guarda', x: 300, y: 400, dir: 'right', fala: 'guarda' });
    if (emCena) {
      // multidão em volta do mastro
      const mx = 544, my = 324;
      const chars = ['aldeao1', 'aldeao2', 'aldeao3', 'aldeao4', 'guarda', 'aldeao2', 'aldeao4', 'aldeao1', 'aldeao3'];
      chars.forEach((c, i) => {
        const ang = -Math.PI * 0.42 + i * (Math.PI * 1.25 / (chars.length - 1));
        const x = Math.round(mx + Math.cos(ang) * 48), y = Math.round(my + 10 + Math.sin(ang) * 36);
        const dx = mx - x, dy = my - y;
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        npcs.push({ char: c, x, y, dir, fala: 'multidao', multidao: true });
      });
      npcs.push({ char: 'giovanni', x: 492, y: 330, dir: 'right', fala: 'dupla_praca' });
      npcs.push({ char: 'breno', x: 498, y: 350, dir: 'right', fala: 'dupla_praca' });
      npcs.push({ char: 'leo', x: 488, y: 308, dir: 'right', fala: 'leo_praca' });
      npcs.push({ char: 'maria', x: 516, y: 372, dir: 'up', fala: 'maria_praca' });
    }

    const gatilhos = [
      { tipo: 'porta', x: 434, y: 250, w: 28, h: 18, alvo: ['guilda', 'porta'] },
      { tipo: 'porta', x: 558, y: 250, w: 28, h: 18, alvo: ['treino', 'porta'] },
    ];
    if (emCena) gatilhos.push({ tipo: 'evento', id: 'grito', x: 468, y: 250, w: 160, h: 170 });
    if (nevoa) gatilhos.push({ tipo: 'evento', id: 'ponte', x: 680, y: 320, w: 60, h: 110 });

    return {
      nome: 'Tryburg', w: W, h: H, chao: m, objetos, npcs, gatilhos, alvos, escuro: 'externo',
      spawns: { guilda_porta: { x: 448, y: 274, dir: 'down' }, treino_porta: { x: 572, y: 274, dir: 'down' }, oeste: { x: 24, y: 392, dir: 'right' } },
    };
  };

  // ================= TAVERNA DO YOUSSEF (interior) =================
  // (o id do mapa continua 'guilda': no futuro da história, o lugar vira a Guilda Speratum)
  VA.mapas.guilda = function (est) {
    const W = 26, H = 16;
    const m = grade(W, H, T.MADEIRA);
    for (let x = 0; x < W; x++) { m[0][x] = T.PAREDE; m[1][x] = T.PAREDE; m[2][x] = T.PAREDE_BASE; m[H - 1][x] = T.VAZIO; }
    for (let y = 0; y < H; y++) { m[y][0] = T.VAZIO; m[y][W - 1] = T.VAZIO; }
    m[H - 1][10] = T.MADEIRA; m[H - 1][11] = T.MADEIRA;
    for (let y = 7; y <= 11; y++) for (let x = 7; x <= 13; x++) m[y][x] = T.TAPETE;

    const objetos = [
      // parede do fundo: mapa, arandelas, janela, estandarte e a escada para os quartos
      { tex: 'mapa_parede', x: 36, y: 38, plano: true, acao: 'mapa_parede', rotulo: 'Ver mapa', ay: 46, raio: 16 },
      { tex: 'estandarte_vanae', x: 100, y: 38, plano: true },
      { tex: 'arandela', x: 220, y: 32, plano: true, luzes: [[4, 1, 40]] },
      { tex: 'janela', x: 326, y: 36, plano: true, luzes: [[12, 12, 22]], acao: 'janela', ay: 46, raio: 14, janela: 'parede' },
      // janelas na parede da frente (a luz entra subindo pelo salão)
      { tex: 'janela_chao', x: 72, y: 256, plano: true, janela: 'chao', luzes: [[16, 0, 24]] },
      { tex: 'janela_chao', x: 296, y: 256, plano: true, janela: 'chao', espelhar: true, luzes: [[16, 0, 24]] },
      { tex: 'escada', x: 376, y: 100, plano: true, solidos: [[0, 44, 12, 52], [36, 44, 12, 52]], luzes: [[24, 14, 30], [24, 70, 34]] },
      { tex: 'vaso', x: 22, y: 72, solido: [10, 5] },
      { tex: 'vaso', x: 392, y: 120, solido: [10, 5] },
      { tex: 'barril', x: 392, y: 204, solido: [12, 6], acao: 'barril', raio: 14 },
      { tex: 'barril', x: 392, y: 222, solido: [12, 6], acao: 'barril', raio: 14 },
      { tex: 'mesa_dados', x: 168, y: 162, solido: [30, 8], luzes: [[16, 2, 44]], acao: 'mesa_dados', raio: 20 },
      { tex: 'lareira', x: 72, y: 54, solido: [32, 8], luzes: [[17, 22, 100]], acao: 'lareira', ay: 54, raio: 20 },
      { tex: 'quadro_jack', x: 120, y: 36, plano: true, acao: 'quadro_jack', ay: 46, raio: 14 },
      { tex: 'quadro_ragnar', x: 144, y: 36, plano: true, acao: 'quadro_ragnar', ay: 46, raio: 14 },
      { tex: 'quadro_maria', x: 168, y: 36, plano: true, acao: 'quadro_maria', ay: 46, raio: 14 },
      { tex: 'quadro_grupo', x: 200, y: 38, plano: true, acao: 'quadro_grupo', ay: 46, raio: 16 },
      { tex: 'prateleira', x: 240, y: 46, plano: true },
      { tex: 'prateleira', x: 290, y: 46, plano: true },
      { tex: 'balcao', x: 264, y: 98, solido: [98, 18] },
      { tex: 'banquinho', x: 232, y: 112, solido: [8, 4] },
      { tex: 'banquinho', x: 256, y: 112, solido: [8, 4] },
      { tex: 'banquinho', x: 280, y: 112, solido: [8, 4] },
      { tex: 'barril', x: 326, y: 66, solido: [12, 6], acao: 'barril', raio: 14 },
      { tex: 'barril', x: 326, y: 84, solido: [12, 6], acao: 'barril', raio: 14 },
      { tex: 'caixa', x: 30, y: 230, solido: [14, 8], acao: 'caixa', raio: 14 },
      { tex: 'mesa', x: 80, y: 152, solido: [30, 10], luzes: [[16, 4, 46]] },
      { tex: 'mesa', x: 80, y: 216, solido: [30, 10], luzes: [[16, 4, 46]] },
      { tex: 'mesa', x: 276, y: 196, solido: [30, 10], luzes: [[16, 4, 46]] },
      // saída bem marcada: capacho com luz da rua e uma seta dourada pulando em cima
      { tex: 'tapete_porta', x: 176, y: 252, plano: true, luzes: [[17, 2, 52]] },
      { tex: 'seta_saida', x: 176, y: 232, flutuar: true },
    ];

    const npcs = [];
    npcs.push({ id: 'youssef', char: 'youssef', x: 264, y: 80, dir: 'down', fala: 'youssef', raio: 34 });
    // o grupo: os heróis que você NÃO escolheu estão na taverna
    // depois da luta na ponte (antes de mostrar o medalhão), o grupo espera em volta do Youssef, no balcão
    const fl = est.flags || {};
    const lugares = fl.sombras && !fl.cap1 ? [
      { x: 202, y: 100, dir: 'right' }, { x: 240, y: 128, dir: 'up' },
      { x: 290, y: 128, dir: 'up' }, { x: 326, y: 104, dir: 'left' },
    ] : [
      { x: 52, y: 150, dir: 'right' }, { x: 108, y: 150, dir: 'left' },
      { x: 196, y: 116, dir: 'right' }, { x: 304, y: 114, dir: 'up' },
    ];
    Object.keys(VA.CLASSES).filter((c) => c !== est.classe).forEach((c, i) => {
      const l = lugares[i];
      if (l) npcs.push({ id: c, char: c, x: l.x, y: l.y, dir: l.dir, fala: 'heroi_' + c });
    });
    npcs.push({ char: 'aldeao2', x: 56, y: 214, dir: 'right', fala: 'patrono' });
    npcs.push({ char: 'aldeao4', x: 304, y: 196, dir: 'left', fala: 'patrono' });
    npcs.push({ char: 'aldeao3', x: 276, y: 172, dir: 'down', fala: 'patrono' });

    return {
      nome: 'Taverna do Youssef', w: W, h: H, chao: m, objetos, npcs, escuro: 'interno',
      gatilhos: [
        { tipo: 'saida', x: 156, y: 246, w: 40, h: 12, alvo: ['tryburg', 'guilda_porta'] },
        { tipo: 'porta', x: 364, y: 48, w: 24, h: 16, alvo: ['quartos', 'escada'] },
      ],
      spawns: { inicio: { x: 176, y: 210, dir: 'up' }, porta: { x: 176, y: 232, dir: 'up' }, escada: { x: 376, y: 110, dir: 'down' } },
    };
  };

  // ================= CAMPO DE TREINAMENTO (ao lado da taverna, a céu aberto) =================
  // Um pátio cercado por paliçada: baia dos espantalhos (esquerda), baia de invocação com o
  // livro (direita) e o cristal de cura no meio, lá no fundo.
  VA.mapas.treino = function () {
    const W = 28, H = 20;
    const r = VA.rng(77);
    const m = grade(W, H, T.GRAMA);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = r(); if (v < 0.18) m[y][x] = T.GRAMA2; else if (v < 0.22 && (y < 3 || y > 16)) m[y][x] = T.FLOR; }
    // terra batida nas baias e no caminho do portão até o cristal
    for (let y = 6; y <= 12; y++) { for (let x = 3; x <= 9; x++) m[y][x] = T.TERRA; for (let x = 18; x <= 24; x++) m[y][x] = T.TERRA; }
    for (let y = 8; y <= 19; y++) for (let x = 13; x <= 14; x++) m[y][x] = T.TERRA;
    for (let x = 4; x <= 23; x++) m[15][x] = T.TERRA;

    const objetos = [];
    // paliçada em volta (com o portão embaixo, no meio) e árvores do lado de fora
    for (let x = 8; x < W * 16; x += 16) objetos.push({ tex: 'palicada_h', x, y: 52, solido: [16, 6] });
    for (let x = 8; x < W * 16; x += 16) if (x < 200 || x > 248) objetos.push({ tex: 'palicada_h', x, y: 318, solido: [16, 6] });
    for (let y = 60; y <= 312; y += 16) { objetos.push({ tex: 'palicada_v', x: 4, y, solido: [6, 16] }); objetos.push({ tex: 'palicada_v', x: W * 16 - 4, y, solido: [6, 16] }); }
    [20, 70, 130, 186, 262, 318, 380, 430].forEach((x, i) => objetos.push({ tex: 'arvore' + (i % 3), x, y: 34 + (i % 2) * 6 }));
    // cercas das baias: em cima, dos lados e embaixo (com a entrada no meio)
    const baia = (x0, x1) => {
      for (let x = x0 + 8; x <= x1 - 8; x += 16) objetos.push({ tex: 'cerca_h', x, y: 84, solido: [16, 4] });
      for (let x = x0 + 8; x <= x1 - 8; x += 16) if (x < x0 + 56 || x > x1 - 56) objetos.push({ tex: 'cerca_h', x, y: 212, solido: [16, 4] });
      for (let y = 100; y <= 212; y += 16) { objetos.push({ tex: 'cerca_v', x: x0, y, solido: [4, 16] }); objetos.push({ tex: 'cerca_v', x: x1, y, solido: [4, 16] }); }
    };
    baia(32, 176);
    baia(272, 416);
    // baia de invocação
    objetos.push({ tex: 'circulo_runico', x: 344, y: 172, plano: true, luzes: [[36, 22, 70]] });
    objetos.push({ tex: 'atril', x: 300, y: 244, solido: [12, 5], acao: 'livro_invocar', rotulo: 'Ler o livro', luzes: [[9, 4, 30]], raio: 18 });
    objetos.push({ tex: 'placa', x: 392, y: 240, solido: [6, 4], acao: 'placa_invocar', rotulo: 'Ler', raio: 14 });
    // baia dos espantalhos
    objetos.push({ tex: 'alvo_arco', x: 56, y: 112, solido: [14, 4] });
    objetos.push({ tex: 'placa', x: 56, y: 240, solido: [6, 4], acao: 'placa_espantalho', rotulo: 'Ler', raio: 14 });
    // cristal de cura
    objetos.push({ tex: 'circulo_cura', x: 224, y: 124, plano: true, luzes: [[28, 17, 64]] });
    objetos.push({ tex: 'cristal_cura', x: 224, y: 112, solido: [10, 4], acao: 'cristal_cura', luzes: [[10, 10, 50]], raio: 16 });
    // tochas de pé (iluminam o pátio à noite), armas, barris e caixas
    [[24, 96], [192, 96], [256, 96], [424, 96], [192, 252], [256, 252]].forEach(([x, y]) =>
      objetos.push({ tex: 'tocha_pe', x, y, solido: [4, 3], luzes: [[4, 2, 54]] }));
    objetos.push({ tex: 'suporte_armas', x: 64, y: 76, solido: [28, 5], acao: 'suporte_armas' });
    objetos.push({ tex: 'suporte_armas', x: 384, y: 76, solido: [28, 5], acao: 'suporte_armas' });
    objetos.push({ tex: 'barril', x: 420, y: 290, solido: [12, 6] });
    objetos.push({ tex: 'barril', x: 404, y: 296, solido: [12, 6] });
    objetos.push({ tex: 'caixa', x: 28, y: 292, solido: [14, 8] });
    objetos.push({ tex: 'caixa', x: 44, y: 298, solido: [14, 8] });

    return {
      nome: 'Campo de Treinamento', w: W, h: H, chao: m, objetos, escuro: 'externo',
      alvos: [{ tipo: 'espantalho', x: 80, y: 170 }, { tipo: 'espantalho', x: 128, y: 170 }],
      npcs: [{ id: 'instrutor', char: 'guarda', x: 196, y: 262, dir: 'right', fala: 'instrutor', raio: 20 }],
      gatilhos: [
        { tipo: 'saida', x: 208, y: 306, w: 32, h: 12, alvo: ['tryburg', 'treino_porta'] },
        { tipo: 'evento', id: 'cura', x: 198, y: 104, w: 52, h: 26 },
        // dentro da cerca da baia de invocação
        { tipo: 'evento', id: 'campo_invocacao', x: 278, y: 92, w: 132, h: 112 },
      ],
      spawns: { porta: { x: 224, y: 290, dir: 'up' } },
    };
  };

  // ================= ANDAR DE CIMA DA TAVERNA (quartos) =================
  // Um quarto para cada herói e o quarto do Youssef. Em cima, três quartos; no meio, o corredor
  // (a escada desce na ponta esquerda); embaixo, mais três quartos.
  VA.QUARTOS = {
    templario: { col: 5, cima: true }, youssef: { col: 15, cima: true }, paladina: { col: 25, cima: true },
    barbaro: { col: 5, cima: false }, pirata: { col: 15, cima: false }, anao: { col: 25, cima: false },
  };
  // o que cada quarto tem (posições relativas: x a partir da esquerda do quarto, y a partir do pé da parede)
  const DECOR = {
    templario: { tapete: 'tapete_creme', parede: [['estandarte_cruz', 80, 'q_estandarte']], coisas: [
      { tex: 'armadura', x: 124, y: 34, solido: [12, 5], acao: 'q_armadura' },
      { tex: 'altar', x: 112, y: 82, solido: [18, 5], acao: 'q_altar', luzes: [[4, 1, 34], [19, 1, 34]] }] },
    paladina: { tapete: 'tapete_azul', parede: [['simbolo_sol', 80, 'q_sol']], coisas: [
      { tex: 'penteadeira', x: 124, y: 32, solido: [20, 5], acao: 'q_penteadeira' },
      { tex: 'cama_troy', x: 112, y: 80, solido: [16, 4], acao: 'q_troy' }] },
    barbaro: { tapete: 'tapete_urso', parede: [['cabeca_dragao', 72, 'q_dragao'], ['machados', 118, 'q_machados']], coisas: [
      { tex: 'barril', x: 126, y: 40, solido: [12, 6], acao: 'q_hidromel' },
      { tex: 'barril', x: 112, y: 40, solido: [12, 6], acao: 'q_hidromel' }] },
    pirata: { tapete: 'tapete_vermelho', parede: [['mapa_tesouro', 72, 'q_mapa'], ['leme', 116, 'q_leme']], coisas: [
      { tex: 'bau_tesouro', x: 124, y: 36, solido: [18, 6], acao: 'q_bau_pirata', rotulo: 'Abrir' },
      { tex: 'navio_garrafa', x: 112, y: 82, solido: [14, 5], acao: 'q_navio' }] },
    anao: { tapete: 'tapete_marrom', parede: [['picaretas', 80, 'q_picaretas']], coisas: [
      { tex: 'bigorna', x: 122, y: 34, solido: [18, 6], acao: 'q_bigorna' },
      { tex: 'carrinho', x: 112, y: 82, solido: [22, 6], acao: 'q_carrinho' }] },
    youssef: { tapete: 'tapete_roxo', parede: [['quadro_dama', 80, 'q_dama']], coisas: [
      { tex: 'escrivaninha', x: 118, y: 34, solido: [28, 6], acao: 'q_escrivaninha', luzes: [[5, 1, 36]] },
      { tex: 'guarda_roupa', x: 128, y: 84, solido: [22, 6], acao: 'q_guarda_roupa' }] },
  };

  VA.mapas.quartos = function (est) {
    const W = 36, H = 24;
    const m = grade(W, H, T.VAZIO);
    // corredor
    for (let y = 10; y <= 12; y++) for (let x = 1; x <= 34; x++) m[y][x] = T.MADEIRA;
    for (let x = 5; x <= 33; x++) m[11][x] = T.TAPETE;
    const objetos = [], spawns = {};
    for (const dono in VA.QUARTOS) {
      const q = VA.QUARTOS[dono], x0 = q.col, L = x0 * 16;
      // paredes e chão do quarto
      const [rParede, rBase, rChao0, rChao1] = q.cima ? [0, 2, 3, 8] : [14, 15, 16, 22];
      for (let x = x0; x <= x0 + 8; x++) {
        if (q.cima) { m[0][x] = T.PAREDE; m[1][x] = T.PAREDE; } else m[rParede][x] = T.PAREDE;
        m[rBase][x] = T.PAREDE_BASE;
        for (let y = rChao0; y <= rChao1; y++) m[y][x] = T.MADEIRA;
      }
      // porta para o corredor
      const portaY = q.cima ? [9] : [13, 14, 15];
      portaY.forEach((y) => { m[y][x0 + 4] = T.MADEIRA; m[y][x0 + 5] = T.MADEIRA; });
      const topo = (rBase + 1) * 16; // linha do pé da parede
      const d = DECOR[dono];
      const tap = d.tapete;
      objetos.push({ tex: tap, x: L + 80, y: topo + 62, plano: true });
      // quadros da parede: centralizados no quarto (144 px de largura) e bem acima do rodapé.
      // Nos quartos de baixo a porta fica no meio da parede do fundo (L+64 a L+96), então
      // os quadros vão para os lados da porta.
      const posParede = q.cima ? (d.parede.length === 1 ? [72] : [40, 104]) : (d.parede.length === 1 ? [120] : [32, 120]);
      const yParede = q.cima ? topo - 12 : topo - 6;
      d.parede.forEach(([tex, , acao], i) => objetos.push({ tex, x: L + posParede[i], y: yParede, plano: true, acao, ay: topo - 8, raio: 16 }));
      d.coisas.forEach((c) => objetos.push({ ...c, x: L + c.x, y: topo + c.y }));
      // janelas: nos quartos de cima, na parede do fundo (dos lados do quadro);
      // nos de baixo, na parede de fora, lá embaixo (a parede do fundo dá para o corredor)
      // a lua (ou o sol) aparece numa janela só do andar: a do seu quarto (ou a do Youssef)
      const astroDono = VA.QUARTOS[est.classe] && VA.QUARTOS[est.classe].cima ? est.classe : 'youssef';
      if (q.cima) [24, 120].forEach((x, i) => objetos.push({ tex: 'janela', x: L + x, y: 34, plano: true, janela: 'parede', semAstro: !(dono === astroDono && i === 0), espelhar: i === 1, luzes: [[12, 12, 22]], acao: 'q_janela', ay: 46, raio: 14 }));
      else [40, 104].forEach((x, i) => objetos.push({ tex: 'janela_chao', x: L + x, y: H * 16, plano: true, janela: 'chao', espelhar: i === 1, luzes: [[16, 0, 24]] }));
      objetos.push({ tex: 'cama_' + dono, x: L + 30, y: topo + 40, solido: [22, 26], cama: dono, raio: 18, saida: { x: L + 54, y: topo + 40 } });
      objetos.push({ tex: 'mesinha', x: L + 9, y: topo + 20, solido: [12, 5], luzes: [[7, 0, 34]] });
      if (dono !== 'pirata') objetos.push({ tex: dono === 'youssef' ? 'bau_escuro' : 'bau', x: L + 34, y: topo + 80, solido: [18, 6], acao: 'q_bau_' + dono, rotulo: 'Abrir' });
      // plaquinha com o nome, ao lado da porta (com lampião)
      objetos.push({ tex: 'placa_' + dono, x: L + 112, y: q.cima ? 160 : 224, plano: true, acao: 'porta_' + dono, rotulo: 'Ler', luzes: [[8, 0, 36]], raio: 16 });
      spawns['quarto_' + dono] = { x: L + 54, y: topo + 42, dir: 'down' };
    }
    // corredor: escada que desce e plantas
    objetos.push({ tex: 'escada_desce', x: 34, y: 206, plano: true, luzes: [[40, 22, 40]] });
    objetos.push({ tex: 'vaso', x: 536, y: 178, solido: [10, 5] });
    objetos.push({ tex: 'vaso', x: 232, y: 206, solido: [10, 5] });
    spawns.escada = { x: 82, y: 186, dir: 'right' };
    return {
      nome: 'Andar de Cima', w: W, h: H, chao: m, objetos, npcs: [], escuro: 'interno',
      gatilhos: [{ tipo: 'porta', dir: 'left', x: 12, y: 160, w: 40, h: 48, alvo: ['guilda', 'escada'] }],
      spawns,
    };
  };
})();
