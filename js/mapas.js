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
    [[328, 284], [568, 284], [328, 500], [568, 500], [40, 372], [728, 372]].forEach(([x, y]) =>
      add({ tex: 'poste', x, y, solido: [4, 4], r: 12, luzes: [[6, 6, 64]] }));
    add({ tex: 'placa', x: 286, y: 356, solido: [6, 4], r: 12, acao: 'placa', raio: 14 });
    [[186, 250, 'barril'], [198, 252, 'caixa'], [612, 570, 'barril'], [700, 250, 'caixa'], [710, 252, 'barril'], [410, 676, 'caixa']].forEach(([x, y, t]) =>
      add({ tex: t, x, y, solido: [12, 6], r: 10, acao: t, raio: 12 }));
    // campo de treino com o espantalho
    for (let y = 18; y <= 21; y++) for (let x = 12; x <= 16; x++) if (m[y][x] !== T.PEDRA) m[y][x] = T.TERRA;
    caminho(16, 21, 19, 21);
    const alvos = [{ tipo: 'espantalho', x: 232, y: 326 }];
    ocupado.push({ x: 232, y: 320, r: 40 });
    add({ tex: 'placa', x: 200, y: 296, solido: [6, 4], r: 12, acao: 'placa_treino', raio: 14 });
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

    const gatilhos = [{ tipo: 'porta', x: 434, y: 250, w: 28, h: 18, alvo: ['guilda', 'porta'] }];
    if (emCena) gatilhos.push({ tipo: 'evento', id: 'grito', x: 468, y: 250, w: 160, h: 170 });
    if (nevoa) gatilhos.push({ tipo: 'evento', id: 'ponte', x: 680, y: 320, w: 60, h: 110 });

    return {
      nome: 'Tryburg', w: W, h: H, chao: m, objetos, npcs, gatilhos, alvos, escuro: 'externo',
      spawns: { guilda_porta: { x: 448, y: 274, dir: 'down' }, oeste: { x: 24, y: 392, dir: 'right' } },
    };
  };

  // ================= TAVERNA DO YOUSSEF (interior) =================
  // (o id do mapa continua 'guilda': no futuro da história, o lugar vira a Guilda Speratum)
  VA.mapas.guilda = function (est) {
    const W = 22, H = 16;
    const m = grade(W, H, T.MADEIRA);
    for (let x = 0; x < W; x++) { m[0][x] = T.PAREDE; m[1][x] = T.PAREDE; m[2][x] = T.PAREDE_BASE; m[H - 1][x] = T.VAZIO; }
    for (let y = 0; y < H; y++) { m[y][0] = T.VAZIO; m[y][W - 1] = T.VAZIO; }
    m[H - 1][10] = T.MADEIRA; m[H - 1][11] = T.MADEIRA;
    for (let y = 7; y <= 11; y++) for (let x = 7; x <= 13; x++) m[y][x] = T.TAPETE;

    const objetos = [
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
    ];

    const npcs = [];
    npcs.push({ id: 'youssef', char: 'youssef', x: 264, y: 80, dir: 'down', fala: 'youssef', raio: 34 });
    // o grupo: os heróis que você NÃO escolheu estão na taverna
    const lugares = [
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
      gatilhos: [{ tipo: 'saida', x: 156, y: 246, w: 40, h: 12, alvo: ['tryburg', 'guilda_porta'] }],
      spawns: { inicio: { x: 176, y: 200, dir: 'up' }, porta: { x: 176, y: 232, dir: 'up' } },
    };
  };
})();
