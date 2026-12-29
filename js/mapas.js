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
    const W = 56, H = 70; // da linha 44 para baixo ficam as casas; o comércio fica em volta da guilda e da praça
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
    // a rua desce da praça, cruza a rua das casas e abre no largo do poço; em cima, a calçada das lojas
    const rua = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = t; };
    rua(27, 32, 28, 50, T.PEDRA); rua(3, 51, 44, 53, T.PEDRA); rua(20, 54, 35, 58, T.PEDRA); rua(27, 59, 28, 64, T.PEDRA); rua(5, 65, 42, 66, T.TERRA); rua(6, 16, 46, 17, T.PEDRA);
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

    // luzes: as duas tochas e as quatro janelas da fachada (106×110)
    add({ tex: 'guilda', x: 448, y: 258, solido: [88, 44], r: 72,
      luzes: [[32, 81, 44], [74, 81, 44], [21, 46, 28], [42, 46, 28], [63, 46, 28], [84, 46, 28]] });

    const casas = [[144, 560, 1], [368, 664, 4], [560, 664, 5]];
    casas.forEach(([x, y, i]) => {
      add({ tex: 'casa' + i, x, y, solido: [56, 26], r: 46, luzes: [[15, 40, 26], [51, 40, 26]], acao: 'casa', raio: 16 });
      caminho(Math.floor(x / 16), Math.floor(y / 16), 27, 24);
    });

    [['emporio', 174, 262], ['padaria', 304, 262], ['roupas', 688, 262], ['ferraria', 648, 540]].forEach(([id, x, y]) =>
      add({ tex: 'loja_' + id, x, y, solido: [92, 26], r: 60, grande: 57, luzes: [[37, 92, 40], [84, 91, 24], [99, 87, 34]], acao: 'loja_' + id, ay: y + 4, raio: 26, rotulo: 'Comprar' }));
    [[120, 1040, 1], [248, 1040, 3], [376, 1040, 5], [520, 1040, 1], [648, 1040, 3], [104, 818, 0], [236, 818, 2], [560, 818, 4], [692, 818, 2]].forEach(([x, y, i]) =>
      add({ tex: 'casa' + i, x, y, solido: [56, 26], r: 46, luzes: [[15, 40, 26], [51, 40, 26]], acao: 'casa', raio: 16 }));
    add({ tex: 'v_banca2', x: 548, y: 454, solido: [50, 12], r: 30, acao: 'banca_flores', raio: 24 }); if (!fl.tremor) add({ tex: 'v_banca3', x: 548, y: 338, solido: [50, 12], r: 30, acao: 'banca_queijo', raio: 24 }); // o mastro ocupa este lugar
    add({ tex: 'poco', x: 448, y: 900, solido: [24, 8], r: 26, acao: 'poco_rw', raio: 22 }); add({ tex: 'placa', x: 240, y: 306, solido: [6, 4], r: 12, acao: 'placa_comercio', raio: 14 });
    [[170, 816], [302, 816], [486, 806], [626, 816], [330, 940], [566, 940], [414, 1010], [482, 1010]].forEach(([x, y]) => add({ tex: 'poste', x, y, solido: [4, 4], r: 12, luzes: [[6, 6, 64]] }));
    add({ tex: 'fonte', x: 448, y: 420, solido: [40, 14], r: 34, acao: 'fonte', ay: 412, raio: 26 });
    [[239, 266], [369, 290], [538, 290], [622, 292], [328, 500], [568, 500], [40, 372], [728, 372]].forEach(([x, y]) =>
      add({ tex: 'poste', x, y, solido: [4, 4], r: 12, luzes: [[6, 6, 64]] }));
    add({ tex: 'placa', x: 286, y: 356, solido: [6, 4], r: 12, acao: 'placa', raio: 14 });
    [[100, 270, 'barril'], [88, 274, 'caixa'], [586, 548, 'barril'], [410, 676, 'caixa']].forEach(([x, y, t]) =>
      add({ tex: t, x, y, solido: [12, 6], r: 10, acao: t, raio: 12 }));
    // Salão de Treinamento, ao lado da taverna (o espantalho saiu da praça e foi pra dentro)
    add({ tex: 'portao_treino', x: 572, y: 258, solidos: [[0, 45, 31, 32], [65, 45, 31, 32]], r: 56, luzes: [[22, 9, 44], [75, 9, 44]] });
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
      if (x > 812 && Math.abs(y - 384) < 64) return false; // clareira na saída leste (ponto de encontro do grupo)
      return !ocupado.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 14);
    };
    const addArvore = (x, y) => { if (arvoreOk(x, y)) add({ tex: 'arvore' + ((r() * 3) | 0), x: Math.round(x), y: Math.round(y), solido: [10, 6], r: 12 }); };
    for (let x = 8; x < W * 16; x += 20 + ((r() * 10) | 0)) { addArvore(x, 22 + ((r() * 10) | 0)); addArvore(x, H * 16 - 4 - ((r() * 8) | 0)); }
    for (let y = 40; y < H * 16; y += 20 + ((r() * 10) | 0)) { addArvore(10 + ((r() * 8) | 0), y); addArvore(W * 16 - 10 - ((r() * 8) | 0), y); }
    for (let i = 0; i < 150; i++) addArvore(16 + r() * (W * 16 - 32), 30 + r() * (H * 16 - 40));

    // NPCs
    const npcs = [];
    const emCena = fl.tremor && !fl.grito;
    // Prólogo, Capítulo 1: a névoa sobe do rio (moradores trancados em casa, guarda na ponte)
    const nevoa = (fl.nevoa || fl.noiteNaTaverna) && !fl.sombras;
    if (!emCena && !nevoa) {
      npcs.push({ char: 'aldeao1', x: 380, y: 470, vagar: true, fala: 'aldeao' });
      npcs.push({ char: 'aldeao4', x: 520, y: 390, vagar: true, fala: 'aldeao' });
      npcs.push({ char: 'aldeao3', x: 200, y: 300, vagar: true, fala: 'aldeao' });
      npcs.push({ char: 'aldeao2', x: 640, y: 380, vagar: true, fala: 'aldeao' });
      // lojistas na porta e gente na feira
      [['padeira', 356, 272, 'padaria'], ['merceeiro', 226, 272, 'emporio'], ['armeira', 700, 550, 'ferraria']].forEach(([c, x, y, l]) => npcs.push({ id: 'lj_' + l, char: c, x, y, dir: 'down', fala: 'loja_' + l }));
      npcs.push({ id: 'florista', char: 'florista', x: 510, y: 454, dir: 'down', fala: 'florista' }, { id: 'queijeiro', char: 'aldeao2', x: 510, y: 338, dir: 'down', fala: 'queijeiro' });
      npcs.push({ char: 'crianca1', x: 400, y: 850, vagar: true, fala: 'feira_crianca' }, { char: 'crianca2', x: 500, y: 856, vagar: true, fala: 'feira_crianca' }, { char: 'dama', x: 400, y: 330, vagar: true, fala: 'feira_povo' });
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
    // Capítulo 2: o grupo espera na estrada leste, depois da ponte
    if (fl.capitulo2 && fl.c2 === 1) {
      const pos = [[846, 348, 'down'], [872, 350, 'left'], [848, 424, 'up'], [874, 420, 'left']];
      Object.keys(VA.CLASSES).filter((c) => c !== est.classe).forEach((c, i) => {
        const p = pos[i];
        if (p) npcs.push({ id: c, char: c, x: p[0], y: p[1], dir: p[2], fala: 'heroi_' + c });
      });
      gatilhos.push({ tipo: 'evento', id: 'partida', x: 878, y: 344, w: 18, h: 72 });
    }
    // depois da partida, a estrada leste leva para a Estrada da Floresta
    if (fl.capitulo2 && fl.c2 >= 2) gatilhos.push({ tipo: 'saida', x: 886, y: 344, w: 10, h: 72, alvo: ['estrada', 'oeste'] });

    return {
      nome: 'Tryburg', w: W, h: H, chao: m, objetos, npcs, gatilhos, alvos, escuro: 'externo',
      spawns: { guilda_porta: { x: 448, y: 274, dir: 'down' }, treino_porta: { x: 572, y: 274, dir: 'down' }, oeste: { x: 24, y: 392, dir: 'right' }, leste: { x: 830, y: 384, dir: 'left' } },
    };
  };

  // ================= ESTRADA DA FLORESTA (Capítulo 2) =================
  // Uma estrada de terra que serpenteia pela mata de pinheiros, de Tryburg (oeste) até Riverwood (leste).
  // Pontos: a carroça do caçador (oeste), o riacho com a ponte (meio) e a clareira do acampamento (leste).
  VA.mapas.estrada = function (est) {
    const fl = est.flags;
    const W = 72, H = 40;
    const r = VA.rng(77);
    const m = grade(W, H, T.GRAMA);
    const ry = (x) => Math.round(330 + 50 * Math.sin(x / 170)); // centro da estrada (px) em cada x
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = r();
      m[y][x] = v < 0.35 ? T.GRAMA2 : v < 0.75 ? T.GRAMA : v < 0.95 ? T.MATO : T.FLOR;
    }
    // riacho (de cima a baixo, no meio do mapa)
    const rio = (ty) => 34 + Math.round(Math.sin(ty * 0.4) * 1.2);
    for (let y = 0; y < H; y++) for (let x = rio(y); x < rio(y) + 2; x++) m[y][x] = T.AGUA;
    // estrada
    for (let x = 0; x < W; x++) {
      const cy = ry(x * 16 + 8);
      for (let y = Math.floor((cy - 20) / 16); y <= Math.floor((cy + 18) / 16); y++) {
        if (!m[y]) continue;
        m[y][x] = m[y][x] === T.AGUA ? T.DOCA : T.TERRA;
      }
    }
    // clareira do acampamento: grama baixa
    const CX = 870, CY = 456; // longe da estrada, com espaço para uma barraca por herói
    const clareira = (x, y) => ((x - CX) / 185) ** 2 + ((y - CY) / 165) ** 2 < 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x * 16 + 8 - CX, y * 16 + 8 - CY);
      if (d < 70 && m[y][x] !== T.TERRA) m[y][x] = r() < 0.7 ? T.GRAMA : T.GRAMA2;
    }

    const objetos = [];
    const ocupado = [];
    const add = (o, raio) => { objetos.push(o); ocupado.push({ x: o.x, y: o.y, r: raio || 18 }); return o; };
    const acampou = fl.c2 >= 4, noite = fl.c2 === 4;
    // placas
    add({ tex: 'placa_tryburg', x: 40, y: ry(40) - 30, solido: [4, 3], acao: 'placa_estrada_oeste', raio: 16 });
    add({ tex: 'placa_riverwood', x: 1100, y: ry(1100) - 30, solido: [4, 3], acao: 'placa_estrada_leste', raio: 16 });
    // a carroça do caçador
    add({ tex: 'carroca', x: 318, y: ry(318) - 26, solido: [40, 8], acao: 'carroca', raio: 22 }, 40);
    // clareira: fogueira, troncos, barracas e sacos de dormir
    add({ tex: noite ? 'fogueira' : 'fogueira_apagada', x: CX, y: CY + 6, solido: [16, 6], id: 'fogueira', acao: 'fogueira', raio: 22, luzes: noite ? [[12, 8, 120]] : [] }, 30);
    // quatro troncos diferentes em volta do fogo
    add({ tex: 'v_troncop', x: CX - 36, y: CY + 16, plano: true }); add({ tex: 'v_tronco3', x: CX + 40, y: CY + 8, plano: true });
    add({ tex: 'v_tronco2', x: CX, y: CY - 24, plano: true }); add({ tex: 'v_tronco1', x: CX, y: CY + 38, plano: true });
    // uma barraca para cada herói, cada uma da sua cor; a sua fica embaixo, de frente para o fogo
    const COR = { templario: 0, anao: 1, paladina: 2, barbaro: 3, pirata: 4 };
    const tendas = [[-60, -66], [60, -66], [-116, 6], [116, 6]].map(([a, b]) => ({ x: CX + a, y: CY + b }));
    if (acampou) {
      Object.keys(VA.CLASSES).filter((c) => c !== est.classe).forEach((c, i) => add({ tex: 'c3_barraca' + COR[c], ...tendas[i], solido: [34, 10] }, 34));
      add({ tex: 'c3_barraca' + COR[est.classe], x: CX, y: CY + 108, solido: [34, 10], acao: noite ? 'dormir_acampamento' : null, rotulo: 'Dormir', ay: CY + 106, raio: 28 }, 34);
    }
    // pedras e arbustos à beira da estrada
    for (let i = 0; i < 26; i++) {
      const x = 30 + r() * (W * 16 - 60), lado = r() < 0.5 ? -1 : 1;
      const y = ry(x) + lado * (30 + r() * 18);
      if (clareira(x, y)) continue;
      add({ tex: r() < 0.5 ? 'pedra' : 'arbusto', x: Math.round(x), y: Math.round(y), solido: [10, 4] }, 12);
    }
    // a mata: pinheiros (e algumas árvores) fora da estrada, do riacho e da clareira
    const livre = (x, y) => {
      if (x < 6 || y < 30 || x > W * 16 - 6 || y > H * 16 + 2) return false;
      if (Math.abs(y - ry(x)) < 44) return false;
      if (clareira(x, y)) return false;
      const ty = Math.min(H - 1, (y / 16) | 0), tx = (x / 16) | 0;
      if (Math.abs(tx - rio(ty) - 0.5) < 2) return false;
      return !ocupado.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 10);
    };
    for (let i = 0; i < 900; i++) {
      const x = Math.round(r() * W * 16), y = Math.round(20 + r() * (H * 16));
      if (!livre(x, y)) continue;
      const t = r();
      add({ tex: t < 0.72 ? 'pinheiro' + ((r() * 2) | 0) : 'arvore' + ((r() * 3) | 0), x, y, solido: [8, 5] }, 13);
    }

    const npcs = [];
    // o caçador ferido (até o grupo socorrer)
    if (fl.c2 === 2) npcs.push({ id: 'cacador', char: 'aldeao1', x: 300, y: ry(300) - 6, dir: 'down', fala: 'cacador' });
    // no acampamento, o grupo em volta da fogueira
    if (fl.c2 >= 4 && fl.c2 <= 5) {
      const lugares = [{ x: CX - 35, y: CY + 4, dir: 'right' }, { x: CX + 38, y: CY + 4, dir: 'left' }, { x: CX - 2, y: CY - 25, dir: 'down' }, { x: CX + 12, y: CY + 34, dir: 'up' }];
      Object.keys(VA.CLASSES).filter((c) => c !== est.classe).forEach((c, i) => {
        const l = lugares[i];
        if (l) npcs.push({ id: c, char: c, x: l.x, y: l.y, dir: l.dir, fala: 'heroi_' + c });
      });
    }

    const gatilhos = [
      { tipo: 'saida', x: 0, y: ry(0) - 40, w: 16, h: 80, alvo: ['tryburg', 'leste'] },
      { tipo: 'evento', id: 'estrada_leste', x: W * 16 - 20, y: ry(W * 16) - 40, w: 20, h: 80 },
    ];
    if (fl.c2 === 2) gatilhos.push({ tipo: 'evento', id: 'cacador', x: 220, y: ry(260) - 60, w: 60, h: 120 });
    // (já existe com c2 = 2: depois do caçador o mapa não é recarregado)
    if (fl.c2 === 2 || fl.c2 === 3) gatilhos.push({ tipo: 'evento', id: 'acampamento', x: CX - 70, y: 230, w: 140, h: 330 });

    return {
      nome: 'Estrada da Floresta', w: W, h: H, chao: m, objetos, npcs, gatilhos, alvos: [], escuro: 'externo',
      acampamento: { x: CX, y: CY, tendas },
      spawns: {
        oeste: { x: 22, y: ry(22), dir: 'right' },
        leste: { x: W * 16 - 26, y: ry(W * 16 - 26), dir: 'left' },
        acampamento: { x: CX - 14, y: CY + 54, dir: 'up' },
      },
    };
  };

  // ================= RIVERWOOD (Capítulo 2) =================
  // Vila de lenhadores e pescadores na beira de um rio. Praça com poço no meio, a torre de pedra da Laysa
  // perto do rio, uma doca com barquinho e a trilha ao norte, que sobe para a Toca do Alfa.
  VA.mapas.riverwood = function (est) {
    const fl = est.flags;
    const W = 56, H = 60; // da linha 40 para baixo ficam as casas; o comércio fica na chegada e em volta do poço
    const r = VA.rng(91);
    const m = grade(W, H, T.GRAMA);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = r();
      m[y][x] = v < 0.4 ? T.GRAMA : v < 0.85 ? T.GRAMA2 : v < 0.95 ? T.MATO : T.FLOR;
    }
    // rio (a leste), de cima a baixo
    const rio = (ty) => 44 + Math.round(Math.sin(ty * 0.3) * 1.3);
    for (let y = 0; y < H; y++) for (let x = rio(y); x < rio(y) + 4; x++) m[y][x] = T.AGUA;
    // estrada do oeste até a praça
    for (let x = 0; x < 20; x++) { m[20][x] = T.TERRA; m[21][x] = T.TERRA; }
    // praça de pedra
    for (let y = 16; y <= 25; y++) for (let x = 18; x <= 32; x++) {
      const canto = (x < 20 || x > 30) && (y < 18 || y > 23);
      if (!canto) m[y][x] = T.PEDRA;
    }
    const terra = (x, y) => { if (m[y] && m[y][x] !== undefined && m[y][x] !== T.PEDRA && m[y][x] !== T.AGUA) m[y][x] = T.TERRA; };
    // trilha para o norte (Toca do Alfa)
    for (let y = 0; y < 16; y++) { const x = 25 + Math.round(Math.sin(y * 0.5)); terra(x, y); terra(x + 1, y); }
    // caminho até a doca e a doca
    for (let x = 33; x < rio(21); x++) { terra(x, 21); terra(x, 22); }
    for (let x = rio(21); x < rio(21) + 2; x++) { m[21][x] = T.DOCA; m[22][x] = T.DOCA; }
    // rua das casas, com o largo no meio e um píer pequeno na ponta
    const rua = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y][x] !== T.AGUA) m[y][x] = t; };
    rua(25, 26, 26, 44, T.TERRA); rua(4, 45, rio(46) - 1, 47, T.TERRA); rua(19, 45, 33, 51, T.PEDRA); rua(25, 52, 26, 57, T.TERRA); rua(6, 57, 36, 58, T.TERRA);
    for (let x = rio(46); x < rio(46) + 2; x++) { m[46][x] = T.DOCA; m[47][x] = T.DOCA; }
    // caminho até a torre da Laysa    for (let y = 16; y <= 20; y++) terra(40, y), terra(39, y);
    for (let x = 33; x <= 40; x++) terra(x, 17);

    const objetos = [];
    const ocupado = [];
    const add = (o, raio) => { objetos.push(o); ocupado.push({ x: o.x, y: o.y, r: raio || 18 }); return o; };
    add({ tex: 'torre_laysa', x: 640, y: 250, solido: [36, 14], acao: 'torre_laysa', ay: 252, raio: 18 }, 52);
    add({ tex: 'poco', x: 408, y: 336, solido: [24, 8], acao: 'poco_rw', raio: 20 }, 24);
    [[200, 240, 'casa0'], [200, 480, 'casa1'], [330, 520, 'casa3'], [520, 520, 'casa4']].forEach(([x, y, t]) =>
      add({ tex: t, x, y, solido: [56, 26], acao: 'casa_rw', raio: 16, luzes: [[15, 40, 26], [51, 40, 26]] }, 46));
    [['peixaria', 116, 314], ['armazem', 326, 252], ['cha', 506, 252]].forEach(([id, x, y]) =>
      add({ tex: 'loja_' + id, x, y, solido: [92, 26], grande: 57, luzes: [[37, 92, 40], [84, 91, 24], [99, 87, 34]], acao: 'loja_' + id, ay: y + 4, raio: 26, rotulo: 'Comprar' }, 60));
    [[130, 912, 1], [270, 912, 3], [540, 912, 5], [128, 722, 2], [268, 722, 0], [536, 722, 4]].forEach(([x, y, i]) =>
      add({ tex: 'casa' + i, x, y, solido: [56, 26], acao: 'casa_rw', raio: 16, luzes: [[15, 40, 26], [51, 40, 26]] }, 46));
    add({ tex: 'v_banca4', x: 340, y: 398, solido: [50, 12], acao: 'banca_peixe', raio: 24 }, 30); add({ tex: 'v_banca0', x: 476, y: 398, solido: [50, 12] }, 30);
    [[196, 718], [338, 712], [466, 712], [306, 826], [540, 826]].forEach(([x, y]) => add({ tex: 'poste', x, y, solido: [4, 4], luzes: [[6, 6, 64]] }, 12));
    add({ tex: 'placa', x: 264, y: 310, solido: [6, 4], acao: 'placa_comercio', raio: 14 }, 12);
    add({ tex: 'barco', x: 744, y: 404, plano: true, acao: 'barco_rw', ay: 380, raio: 22 });
    add({ tex: 'placa_tryburg', x: 34, y: 296, solido: [4, 3], acao: 'placa_rw_oeste', raio: 16 });
    add({ tex: 'placa_toca', x: 448, y: 52, solido: [4, 3], acao: 'placa_rw_norte', raio: 16 });
    [[254, 246, 'barril'], [262, 254, 'caixa'], [560, 300, 'barril'], [680, 330, 'caixa'], [250, 400, 'barril']].forEach(([x, y, t]) =>
      add({ tex: t, x, y, solido: [12, 6], acao: t, raio: 12 }, 12));
    [[308, 296], [508, 296], [306, 408], [510, 408], [584, 268]].forEach(([x, y]) => add({ tex: 'poste', x, y, solido: [4, 4], luzes: [[6, 6, 64]] }, 12));
    // ervas-da-lua (missão da curandeira): somem quando colhidas
    const ERVAS = { erva1: [88, 584], erva2: [612, 612], erva3: [580, 64] };
    Object.entries(ERVAS).forEach(([id, [x, y]]) => {
      if (!fl['q_' + id]) add({ tex: 'erva_lua', x, y, id, acao: id, rotulo: 'Colher', raio: 14, luzes: [[7, 4, 22]] }, 14);
    });
    // árvores: mata em volta, quase nada dentro da vila
    const livre = (x, y) => {
      const tx = (x / 16) | 0, ty = (y / 16) | 0;
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) return false;
      const t = m[ty][tx];
      if (t === T.PEDRA || t === T.AGUA || t === T.DOCA || t === T.TERRA) return false;
      if (Math.abs(tx - rio(ty) - 1.5) < 3.5) return false;
      const longe = Math.hypot(x - 420, y - 340) > 250 && !(y > 640 && y < 930 && x > 40 && x < 680);
      if (!longe && r() > 0.06) return false;
      return !ocupado.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 12);
    };
    for (let i = 0; i < 1050; i++) {
      const x = Math.round(r() * W * 16), y = Math.round(24 + r() * (H * 16 - 20));
      if (!livre(x, y)) continue;
      add({ tex: r() < 0.55 ? 'pinheiro' + ((r() * 2) | 0) : 'arvore' + ((r() * 3) | 0), x, y, solido: [8, 5] }, 13);
    }

    const npcs = [];
    npcs.push({ id: 'laysa', char: 'laysa', x: 640, y: 268, dir: 'down', fala: 'laysa' });
    npcs.push({ id: 'nana', char: 'nana', x: 222, y: 256, dir: 'down', fala: 'nana' });
    npcs.push({ id: 'rosa', char: 'aldeao4', x: 350, y: 536, dir: 'down', fala: 'rosa' });
    if (fl.q_pipo >= 2) npcs.push({ id: 'pipo', char: 'pipo', x: 372, y: 538, dir: 'down', fala: 'pipo' });
    else if (fl.q_pipo === 1) npcs.push({ id: 'pipo', char: 'pipo', x: 176, y: 96, dir: 'down', fala: 'pipo' });
    npcs.push({ id: 'pescador', char: 'aldeao2', x: 692, y: 350, dir: 'right', fala: 'pescador' });
    npcs.push({ id: 'ferreiro', char: 'aldeao3', x: 548, y: 536, dir: 'down', fala: 'ferreiro_rw' });
    [['armazeneiro', 378, 262, 'armazem'], ['chazeira', 558, 262, 'cha'], ['peixeiro', 168, 324, 'peixaria']].forEach(([c, x, y, l]) => npcs.push({ id: 'lj_' + l, char: c, x, y, dir: 'down', fala: 'loja_' + l }));
    if ((fl.c2 || 0) >= 11) npcs.push({ char: 'nortenho2', x: 400, y: 372, vagar: true, fala: 'lenhador' }, { char: 'crianca3', x: 380, y: 750, vagar: true, fala: 'feira_crianca' }); // a vila volta para a rua depois da Toca
    // o grupo espalhado pela vila, cada um num lugar que combina com ele (sorteado entre dois)
    if (fl.c2 >= 5) {
      const LUGARES = {
        pirata: [{ x: 700, y: 346, dir: 'right' }, { x: 690, y: 396, dir: 'right' }], // na doca, de olho no barco
        anao: [{ x: 576, y: 542, dir: 'left' }, { x: 522, y: 556, dir: 'up' }], // com o ferreiro
        barbaro: [{ x: 300, y: 300, dir: 'down' }, { x: 266, y: 410, dir: 'left' }], // perto dos barris
        paladina: [{ x: 250, y: 272, dir: 'left' }, { x: 376, y: 500, dir: 'down' }], // com a Nana, ou perto da casa da Rosa
        templario: [{ x: 604, y: 292, dir: 'right' }, { x: 466, y: 312, dir: 'left' }], // olhando a torre da Laysa
      };
      Object.keys(VA.CLASSES).filter((c) => c !== est.classe).forEach((c) => {
        const l = LUGARES[c][Math.random() < 0.5 ? 0 : 1];
        npcs.push({ id: c, char: c, ...l, fala: 'heroi_' + c });
      });
    }

    const gatilhos = [
      { tipo: 'saida', x: 0, y: 296, w: 16, h: 64, alvo: ['estrada', 'leste'] },
      { tipo: 'evento', id: 'trilha_norte', x: 384, y: 0, w: 96, h: 20 },
    ];
    if (!fl.q_pipo || fl.q_pipo === 1) gatilhos.push({ tipo: 'evento', id: 'pipo_mata', x: 110, y: 40, w: 140, h: 120 });

    return {
      nome: 'Riverwood', w: W, h: H, chao: m, objetos, npcs, gatilhos, alvos: [], escuro: 'externo',
      spawns: { oeste: { x: 24, y: 328, dir: 'right' }, norte: { x: 424, y: 40, dir: 'down' } },
    };
  };

  // ================= TOCA DO ALFA (Capítulo 2) =================
  // Caverna na montanha ao norte de Riverwood. Um túnel sobe da entrada (embaixo) com uma câmara lateral
  // (emboscada) até a arena redonda, onde o Alfa guarda o altar com a vela negra da Dama.
  VA.mapas.toca = function (est) {
    const fl = est.flags;
    const W = 40, H = 36;
    const r = VA.rng(13);
    const m = grade(W, H, T.ROCHA);
    const cavar = (cx, cy, raio) => {
      for (let y = Math.floor(cy - raio); y <= Math.ceil(cy + raio); y++) for (let x = Math.floor(cx - raio); x <= Math.ceil(cx + raio); x++) {
        if (x < 1 || y < 1 || x >= W - 1 || y >= H || Math.hypot(x - cx, y - cy) > raio) continue;
        m[y][x] = T.CAVERNA;
      }
    };
    // túnel da entrada (embaixo) até a arena
    for (let y = H - 1; y >= 17; y--) cavar(20 + Math.sin(y / 3.2) * 3, y, 1.8);
    for (let y = H - 1; y >= H - 2; y--) for (let x = 17; x <= 23; x++) m[y][x] = T.CAVERNA;
    // câmara lateral (emboscada)
    for (let x = 10; x <= 19; x++) cavar(x, 25 + Math.sin(x) * 0.5, 1.6);
    cavar(10, 25, 3.6);
    // arena: grande e irregular (salão principal + três bolsões), para dar espaço ao bote do Alfa
    cavar(20, 11, 10.5);
    cavar(12, 8, 4.2); cavar(28, 8, 4.2); cavar(20, 3, 3.6);
    // variação no chão (lajes rachadas e musgo) e a face iluminada da rocha onde a parede encontra o chão
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (m[y][x] !== T.CAVERNA) continue;
      const v = r();
      if (v < 0.16) m[y][x] = T.CAVERNA2; else if (v < 0.27) m[y][x] = T.CAVERNA3;
    }
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) {
      const baixo = m[y + 1][x];
      if (m[y][x] === T.ROCHA && (baixo === T.CAVERNA || baixo === T.CAVERNA2 || baixo === T.CAVERNA3)) m[y][x] = T.ROCHA_FACE;
    }
    const ehChao = (tx, ty) => m[ty] && [T.CAVERNA, T.CAVERNA2, T.CAVERNA3].includes(m[ty][tx]);
    const objetos = [];
    // enfeites fixos: cogumelos que brilham, poças, pedras caídas, garras e ossos da matilha
    [[150, 96], [492, 100], [212, 300], [356, 470], [102, 360], [470, 232], [290, 20]].forEach(([x, y]) => objetos.push({ tex: 'cogumelos_luz', x, y, plano: true, luzes: [[8, 6, 30]] }));
    [[388, 300], [262, 520], [160, 440]].forEach(([x, y]) => objetos.push({ tex: 'poca_caverna', x, y, plano: true }));
    [[240, 60], [420, 64], [330, 430], [120, 410]].forEach(([x, y]) => objetos.push({ tex: 'pedregulho', x, y, solido: [16, 4] }));
    [[280, 190], [372, 150], [250, 120], [340, 230]].forEach(([x, y]) => objetos.push({ tex: 'garras', x, y, plano: true }));
    [[180, 210], [458, 180], [372, 92]].forEach(([x, y]) => objetos.push({ tex: 'monte_ossos', x, y, plano: true }));
    // (só o que caiu mesmo no chão da caverna)
    for (let i = objetos.length - 1; i >= 0; i--) if (!ehChao(Math.floor(objetos[i].x / 16), Math.floor((objetos[i].y - 2) / 16))) objetos.splice(i, 1);
    // teias nos cantos de rocha
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!ehChao(x, y) || r() > 0.5) continue;
      if (m[y - 1][x] === T.ROCHA_FACE && m[y][x - 1] !== undefined && !ehChao(x - 1, y) && r() < 0.18) objetos.push({ tex: 'teia', x: x * 16 + 8, y: y * 16 + 8, plano: true });
    }
    const vencido = fl.c2 >= 9;
    objetos.push({ tex: vencido ? 'vela_apagada' : 'vela_negra', x: 320, y: 64, solido: [24, 8], id: 'vela', acao: 'vela_negra', raio: 22, luzes: vencido ? [] : [[15, 2, 70]] });
    [[176, 112], [464, 112], [200, 270], [440, 270], [256, 36], [384, 36], [150, 410], [320, 380]].forEach(([x, y]) => objetos.push({ tex: 'cristal_nevoa', x, y, solido: [10, 4], luzes: fl.c2 >= 10 ? [] : [[8, 8, 46]] }));
    // estalagmites e ossos espalhados pelo chão (sem bloquear o caminho)
    for (let i = 0; i < 160; i++) {
      const tx = (r() * W) | 0, ty = (r() * H) | 0;
      if (!ehChao(tx, ty)) continue;
      const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => m[ty + dy] && !ehChao(tx + dx, ty + dy));
      if (!viz) { if (r() < 0.06) objetos.push({ tex: 'ossos', x: tx * 16 + 8, y: ty * 16 + 12, plano: true }); continue; }
      if (Math.hypot(tx * 16 + 8 - 320, ty * 16 + 8 - 70) < 40) continue;
      objetos.push({ tex: 'estalagmite' + ((r() * 2) | 0), x: tx * 16 + 8, y: ty * 16 + 15, solido: [8, 5] });
    }

    // câmara lateral: a mochila do caçador e três "montes de ossos" (lobos deitados, até a emboscada)
    if (!fl.c2emboscada) {
      objetos.push({ tex: 'mochila', x: 192, y: 446, id: 'mochila' });
      (VA.EMBOSCADA_TOCA || [[130, 384], [156, 440], [108, 424]]).forEach(([x, y], i) => {
        objetos.push({ tex: 'lobo_0', x, y, id: 'emb' + i });
        objetos.push({ tex: 'ossos', x: x + 10, y: y + 4, plano: true });
      });
    }

    const npcs = [];
    // o grupo entra junto e cerca a arena
    const lug = [{ x: 200, y: 150, dir: 'right' }, { x: 440, y: 150, dir: 'left' }, { x: 210, y: 230, dir: 'right' }, { x: 430, y: 230, dir: 'left' }];
    if (fl.c2toca) Object.keys(VA.CLASSES).filter((c) => c !== est.classe).forEach((c, i) => {
      if (lug[i]) npcs.push({ id: c, char: c, ...lug[i], fala: 'heroi_' + c });
    });

    const gatilhos = [
      { tipo: 'saida', x: 272, y: H * 16 - 12, w: 96, h: 12, alvo: ['riverwood', 'norte'] },
    ];
    if (!fl.c2emboscada) gatilhos.push({ tipo: 'evento', id: 'emboscada', x: 120, y: 370, w: 120, h: 70 });
    if (fl.c2 === 7 || fl.c2 === 8) gatilhos.push({ tipo: 'evento', id: 'arena', x: 240, y: 220, w: 160, h: 60 });

    return {
      nome: 'Toca do Alfa', w: W, h: H, chao: m, objetos, npcs, gatilhos, alvos: [], escuro: 'caverna',
      arena: { x: 320, y: 176 },
      spawns: { entrada: { x: 320, y: H * 16 - 26, dir: 'up' }, arena: { x: 320, y: 260, dir: 'up' } },
    };
  };

  // ================= TAVERNA DO YOUSSEF (interior) =================
  // (o id do mapa continua 'guilda': no futuro da história, o lugar vira a Guilda Speratum)
  VA.mapas.guilda = function (est) {
    const fl = est.flags || {};
    const W = 26, H = 16;
    const m = grade(W, H, T.MADEIRA);
    for (let x = 0; x < W; x++) { m[0][x] = T.PAREDE; m[1][x] = T.PAREDE; m[2][x] = T.PAREDE_BASE; m[H - 1][x] = T.VAZIO; }
    for (let y = 0; y < H; y++) { m[y][0] = T.VAZIO; m[y][W - 1] = T.VAZIO; }
    m[H - 1][10] = T.MADEIRA; m[H - 1][11] = T.MADEIRA;
    for (let y = 7; y <= 11; y++) for (let x = 7; x <= 13; x++) m[y][x] = T.TAPETE;

    const objetos = [
      // parede do fundo: mapa, arandelas, janela, estandarte e a escada para os quartos
      { tex: 'viga_salao', x: 208, y: 56, plano: true },
      { tex: 'franja_tapete', x: 168, y: 192, plano: true },
      { tex: 'mapa_parede', x: 33, y: 38, plano: true, acao: 'mapa_parede', rotulo: 'Ver mapa', ay: 46, raio: 16 },
      { tex: 'estandarte_salao', x: 110, y: 38, plano: true }, // (a posição final dos quadros está em js/cenarios.js)
      { tex: 'arandela', x: 221, y: 32, plano: true, luzes: [[4, 1, 40]] },
      { tex: 'janela', x: 326, y: 36, plano: true, luzes: [[12, 12, 22]], acao: 'janela', ay: 46, raio: 14, janela: 'parede' },
      // janelas na parede da frente (a luz entra subindo pelo salão)
      { tex: 'janela_chao', x: 72, y: 256, plano: true, janela: 'chao', luzes: [[16, 0, 24]] },
      { tex: 'janela_chao', x: 296, y: 256, plano: true, janela: 'chao', espelhar: true, luzes: [[16, 0, 24]] },
      { tex: 'escada', x: 376, y: 100, plano: true, solidos: [[0, 44, 12, 52], [36, 44, 12, 52]], luzes: [[24, 14, 30], [24, 70, 34]] },
      { tex: 'vaso', x: 29, y: 74, solido: [10, 5] },
      { tex: 'vaso', x: 387, y: 158, solido: [10, 5] },
      { tex: 'barril', x: 392, y: 204, solido: [12, 6], acao: 'barril', raio: 14 },
      { tex: 'barril', x: 392, y: 222, solido: [12, 6], acao: 'barril', raio: 14 },
      { tex: 'mesa_dados', x: 168, y: 162, solido: [26, 8], luzes: [[15, 6, 44]], acao: 'mesa_dados', raio: 20 },
      { tex: 'lareira', x: 73, y: 55, solido: [44, 8], luzes: [[23, 36, 100]], acao: 'lareira', ay: 54, raio: 20 },
      { tex: 'quadro_jack', x: 132, y: 36, plano: true, acao: 'quadro_jack', ay: 46, raio: 14 },
      { tex: 'quadro_ragnar', x: 152, y: 36, plano: true, acao: 'quadro_ragnar', ay: 46, raio: 14 },
      { tex: 'quadro_maria', x: 172, y: 36, plano: true, acao: 'quadro_maria', ay: 46, raio: 14 },
      { tex: fl.prologo ? 'c4_retrato' : 'quadro_grupo', x: 200, y: 38, plano: true, acao: 'quadro_grupo', ay: 46, raio: 16 },
      { tex: 'prateleira', x: 242, y: 48, plano: true },
      { tex: 'prateleira', x: 290, y: 48, plano: true },
      { tex: 'balcao', x: 264, y: 98, solido: [98, 18] },
      { tex: 'banquinho', x: 232, y: 112, solido: [8, 4] },
      { tex: 'banquinho', x: 256, y: 112, solido: [8, 4] },
      { tex: 'banquinho', x: 280, y: 112, solido: [8, 4] },
      { tex: 'barril', x: 326, y: 66, solido: [12, 6], acao: 'barril', raio: 14 },
      { tex: 'barril', x: 326, y: 84, solido: [12, 6], acao: 'barril', raio: 14 },
      { tex: 'caixa', x: 30, y: 230, solido: [14, 8], acao: 'caixa', raio: 14 },
      { tex: 'mesa', x: 80, y: 152, solido: [46, 10], luzes: [[38, 3, 46]] },
      { tex: 'mesa', x: 80, y: 216, solido: [46, 10], luzes: [[38, 3, 46]] },
      { tex: 'mesa', x: 276, y: 196, solido: [46, 10], luzes: [[38, 3, 46]] },
      // saída bem marcada: capacho "SAÍDA" com luz da rua
      { tex: 'tapete_porta', x: 176, y: 252, plano: true, luzes: [[17, 2, 52]] },
    ];

    const npcs = [];
    npcs.push({ id: 'youssef', char: 'youssef', x: 264, y: 77, dir: 'down', fala: 'youssef', raio: 34 });
    // o grupo: os heróis que você NÃO escolheu estão na taverna
    // depois da luta na ponte (antes de mostrar o medalhão), o grupo espera em volta do Youssef, no balcão
    // Capítulo 2: na manhã da partida, todos em volta do balcão; depois da conversa, já saíram
    const naRoda = (fl.sombras && !fl.cap1) || (fl.capitulo2 && !fl.c2);
    const lugares = fl.capitulo2 && fl.c2 && !fl.prologo && fl.c4 !== 9 ? [] : naRoda || fl.c4 === 9 ? [
      { x: 202, y: 100, dir: 'right' }, { x: 240, y: 128, dir: 'up' },
      { x: 290, y: 128, dir: 'up' }, { x: 326, y: 104, dir: 'left' },
    ] : [
      { x: 45, y: 150, dir: 'right' }, { x: 115, y: 150, dir: 'left' },
      { x: 196, y: 116, dir: 'right' }, { x: 304, y: 114, dir: 'up' },
    ];
    Object.keys(VA.CLASSES).filter((c) => c !== est.classe).forEach((c, i) => {
      const l = lugares[i];
      if (l) npcs.push({ id: c, char: c, x: l.x, y: l.y, dir: l.dir, fala: 'heroi_' + c });
    });
    // de manhã cedo, no dia da partida, a taverna ainda não abriu
    if (!(fl.capitulo2 && !fl.c2)) {
      npcs.push({ char: 'aldeao2', x: 45, y: 214, dir: 'right', fala: 'patrono' });
      npcs.push({ char: 'aldeao4', x: 311, y: 196, dir: 'left', fala: 'patrono' });
      if (!fl.paiRevelado) npcs.push({ char: 'aldeao3', x: 276, y: 172, dir: 'down', fala: 'patrono' }); // o Pai: some no Capítulo 4
    }

    return {
      nome: fl.prologo ? 'Guilda Speratum' : 'Taverna do Youssef', w: W, h: H, chao: m, objetos, npcs, escuro: 'interno',
      gatilhos: [
        { tipo: 'saida', x: 156, y: 246, w: 40, h: 12, alvo: ['tryburg', 'guilda_porta'] },
        { tipo: 'porta', x: 364, y: 48, w: 24, h: 16, alvo: ['quartos', 'escada'] },
        // manhã do Capítulo 2: chegar perto do grupo, no balcão, começa a conversa
        ...(fl.capitulo2 && !fl.c2 ? [{ tipo: 'evento', id: 'abertura', x: 196, y: 112, w: 116, h: 40 }] : []),
      ],
      spawns: { inicio: { x: 176, y: 210, dir: 'up' }, porta: { x: 176, y: 232, dir: 'up' }, escada: { x: 376, y: 110, dir: 'down' } },
    };
  };

  // ================= CAMPO DE TREINAMENTO (ao lado da taverna, a céu aberto) =================
  // Um pátio cercado por paliçada: baia dos espantalhos (esquerda), baia de invocação com o
  // livro (direita) e o cristal de cura no meio, lá no fundo.
  VA.mapas.treino = function (est) {
    if (VA.campo && VA.campo.pronto(est)) return VA.campo.base(); // campo reformado (js/campo.js)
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
    objetos.push({ tex: 'suporte_armas', x: 112, y: 286, solido: [28, 5], acao: 'suporte_armas' });
    objetos.push({ tex: 'suporte_armas', x: 336, y: 286, solido: [28, 5], acao: 'suporte_armas' });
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
  // armario: onde fica o armário (js/visual.js abre a personalização no do seu herói)
  const DECOR = {
    templario: { armario: [96, 9], tapete: 'tapete_creme', parede: [['estandarte_cruz', 80, 'q_estandarte']], coisas: [
      { tex: 'armadura', x: 124, y: 34, solido: [12, 5], acao: 'q_armadura' },
      { tex: 'altar', x: 112, y: 82, solido: [22, 7], acao: 'q_altar', luzes: [[4, 5, 34], [18, 7, 34]] }] },
    paladina: { armario: [96, 9], tapete: 'tapete_azul', parede: [['simbolo_sol', 80, 'q_sol']], coisas: [
      { tex: 'penteadeira', x: 124, y: 32, solido: [20, 5], acao: 'q_penteadeira' },
      { tex: 'cama_troy', x: 112, y: 80, solido: [16, 4], acao: 'q_troy' }] },
    barbaro: { armario: [126, 88], tapete: 'tapete_urso', parede: [['cabeca_dragao', 72, 'q_dragao'], ['machados', 118, 'q_machados']], coisas: [
      { tex: 'barril', x: 126, y: 40, solido: [12, 6], acao: 'q_hidromel' },
      { tex: 'barril', x: 112, y: 40, solido: [12, 6], acao: 'q_hidromel' }] },
    pirata: { armario: [26, 84], tapete: 'tapete_vermelho', parede: [['mapa_tesouro', 72, 'q_mapa'], ['leme', 116, 'q_leme']], coisas: [
      { tex: 'bau_tesouro', x: 124, y: 38, solido: [20, 8], acao: 'q_bau_pirata', rotulo: 'Abrir' },
      { tex: 'navio_garrafa', x: 112, y: 82, solido: [14, 5], acao: 'q_navio' }] },
    anao: { armario: [128, 78], tapete: 'tapete_marrom', parede: [['picaretas', 80, 'q_picaretas']], coisas: [
      { tex: 'bigorna', x: 122, y: 36, solido: [18, 6], acao: 'q_bigorna' },
      { tex: 'carrinho', x: 100, y: 100, solido: [22, 6], acao: 'q_carrinho' }] },
    youssef: { tapete: 'tapete_roxo', parede: [['quadro_dama', 80, 'q_dama']], coisas: [
      { tex: 'escrivaninha', x: 118, y: 36, solido: [26, 8], acao: 'q_escrivaninha', luzes: [[11, 9, 36]] },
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
      // porta que abre sozinha quando alguém chega perto (cenas.js)
      objetos.push({ tex: 'portaq_' + dono + '_0', x: L + 80, y: q.cima ? 160 : 256, porta: 'portaq_' + dono });
      const d = DECOR[dono];
      const tap = d.tapete;
      objetos.push({ tex: tap, x: L + 80, y: topo + 62, plano: true });
      // quadros da parede: centralizados no quarto (144 px de largura) e bem acima do rodapé.
      // Nos quartos de baixo a porta fica no meio da parede do fundo (L+64 a L+96), então
      // os quadros vão para os lados da porta.
      const posParede = q.cima ? (d.parede.length === 1 ? [72] : [40, 104]) : (d.parede.length === 1 ? [120] : [32, 120]);
      const yParede = q.cima ? topo - 12 : topo - 4;
      d.parede.forEach(([tex, , acao], i) => objetos.push({ tex, x: L + posParede[i], y: yParede, plano: true, acao, ay: topo - 8, raio: 16 }));
      d.coisas.forEach((c) => objetos.push({ ...c, tex: c.acao === 'q_bau_pirata' ? VA.bauMelhoria.textura(dono, est) : c.tex, x: L + c.x, y: topo + c.y }));
      if (d.armario) objetos.push({ tex: 'guarda_roupa', x: L + d.armario[0], y: topo + d.armario[1], solido: [22, 6], acao: 'q_armario_' + dono, rotulo: dono === est.classe ? 'Trocar roupa' : 'Olhar', raio: 18 });
      // janelas: nos quartos de cima, na parede do fundo (dos lados do quadro);
      // nos de baixo, na parede de fora, lá embaixo (a parede do fundo dá para o corredor)
      // a lua (ou o sol) aparece numa janela só do andar: a do seu quarto (ou a do Youssef)
      const astroDono = VA.QUARTOS[est.classe] && VA.QUARTOS[est.classe].cima ? est.classe : 'youssef';
      if (q.cima) [24, 120].forEach((x, i) => objetos.push({ tex: 'janela', x: L + x, y: 34, plano: true, janela: 'parede', semAstro: !(dono === astroDono && i === 0), espelhar: i === 1, luzes: [[12, 12, 22]], acao: 'q_janela', ay: 46, raio: 14 }));
      else [40, 104].forEach((x, i) => objetos.push({ tex: 'janela_chao', x: L + x, y: H * 16, plano: true, janela: 'chao', espelhar: i === 1, luzes: [[16, 0, 24]] }));
      objetos.push({ tex: 'cama_' + dono, x: L + 32, y: topo + 40, solido: [20, 26], cama: dono, raio: 18, saida: { x: L + 54, y: topo + 40 } });
      objetos.push({ tex: 'mesinha', x: L + 11, y: topo + 20, solido: [14, 5], luzes: [[10, 2, 34]] });
      if (dono !== 'pirata') objetos.push({ tex: VA.bauMelhoria.textura(dono, est), x: L + 34, y: topo + 82, solido: [22, 8], acao: 'q_bau_' + dono, rotulo: 'Abrir' });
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
