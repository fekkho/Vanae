// VANAE — Mapa de Vanae: o continente desenhado por código em pixel art, no estilo do jogo.
// A névoa roxa cobre o que a história ainda não mostrou e vai sumindo conforme o grupo avança.
// Os lugares já conhecidos viram pinos: clique uma vez para ver, de novo para viajar (viagem rápida).
// A geografia segue o que o jogo conta: Porto Cinza e Tryburg ficam em lados opostos de uma baía; Riverwood fica a leste
// de Tryburg; a Toca e o Lago Espelho, ao norte de Riverwood. As outras regiões vêm do mapa da campanha de mesa.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const MP = (VA.mapa = {});
  const W = 400, H = 192, K = 400 / 1280; // grade do mapa e escala a partir do mapa da campanha (1280 de largura)

  // ---------- ruído (para costas, fronteiras e névoa com cara orgânica) ----------
  function hash(x, y) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ruido(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
    const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
  }
  const fbm = (x, y) => ruido(x, y) * 0.55 + ruido(x * 2.1 + 9, y * 2.1) * 0.3 + ruido(x * 4.3, y * 4.3 + 5) * 0.15;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  let semente = 1;
  const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };

  // ---------- o continente (pontos no mapa da campanha, 1280×615) ----------
  const COSTA = [[165, 200], [190, 160], [240, 118], [272, 150], [332, 166], [400, 178], [458, 164], [520, 168], [560, 180], [604, 150], [650, 108], [700, 116],
    [745, 98], [786, 106], [806, 138], [800, 176], [808, 210], [798, 250], [812, 300], [832, 344], [856, 366], // Porto Cinza e o lado oeste da baía
    [880, 332], [898, 292], [920, 262], [946, 236], [944, 212], [922, 204], [896, 200], [878, 176], [886, 142], [916, 118], // lado leste, com a enseada do Cais Velho
    [968, 106], [1012, 120], [1050, 104], [1098, 116], [1142, 104], [1190, 112], [1224, 146], [1236, 196], [1226, 246], [1240, 300], [1226, 348],
    [1186, 376], [1160, 404], [1176, 444], [1150, 482], [1092, 492],
    [1062, 522], [992, 546], [930, 574], [888, 560], [850, 520], [848, 482], [800, 490], [742, 472], [700, 452], [652, 492], [560, 502], [480, 492],
    [400, 482], [340, 462], [318, 440], [310, 408], [330, 372], [338, 336], [322, 306], [294, 301], [266, 300], [248, 284], [238, 258], [214, 238], [190, 222], [168, 226]].map(([x, y]) => [x * K, y * K]);
  const LAGOS = [[575, 250, 32, 13], [602, 276, 22, 9], [546, 284, 13, 7], [930, 440, 46, 13], [1160, 194, 24, 15]]; // o último é o Lago Espelho
  const RIOS = [
    [[985, 112], [992, 150], [972, 186], [978, 222], [996, 262], [984, 320], [1010, 372]], // o rio de Tryburg, de onde a névoa subiu
    [[1166, 208], [1158, 246], [1146, 280], [1156, 318], [1196, 336], [1236, 330]], // desce do lago, passa por Riverwood e vai para o mar
    [[1176, 184], [1192, 150], [1196, 112]], // do lago até a praia do norte, onde o barco espera
    [[690, 330], [730, 286], [752, 244], [800, 214]], // o canal de Porto Cinza
    [[640, 320], [600, 350], [562, 420], [522, 484]],
    [[384, 262], [366, 292], [352, 322], [336, 340]], // desagua na baía de Njark
  ];
  // regiões (centro no mapa da campanha e um "peso" para as maiores ocuparem mais espaço)
  const REGIOES = [
    { id: 'tryburg', nome: 'Tryburg', x: 965, y: 210, p: 6, cor: '#7fb25c', tipo: 'mata', ve: () => true, rx: 1040, ry: 150 },
    { id: 'riverwood', nome: 'Riverwood', x: 1145, y: 230, p: 6, cor: '#c49cbe', tipo: 'mata', ve: (f) => (f.c2 || 0) >= 5, rx: 1150, ry: 352 },
    { id: 'serpiah', nome: 'Serpiah', x: 1050, y: 408, p: -2, cor: '#d8b75c', tipo: 'campo', ve: (f) => (f.a2 || 0) >= 1 },
    { id: 'evergard', nome: 'Evergard', x: 1146, y: 472, p: -2, cor: '#8fa6c8', tipo: 'campo', ve: (f) => (f.a2 || 0) >= 9 },
    { id: 'chronos', nome: 'Chronos', x: 925, y: 364, p: 2, cor: '#d6bf62', tipo: 'campo', ve: (f) => (f.a3 || 0) >= 1 },
    { id: 'yorland', nome: 'Yorland', x: 990, y: 474, p: 5, cor: '#6fae88', tipo: 'mata', ve: (f) => (f.a3 || 0) >= 9 },
    { id: 'hermin', nome: 'Hermin', x: 765, y: 425, p: 8, cor: '#c78c9c', tipo: 'morro' },
    { id: 'nothingland', nome: 'Império de Nothingland', x: 690, y: 215, p: 17, cor: '#9ea6ba', tipo: 'serra', ve: (f) => !!f.capitulo4, rotulo: 'Império de\nNothingland', rx: 692, ry: 168 },    { id: 'choronas', nome: 'Planícies Choronas', x: 495, y: 392, p: 16, cor: '#c9a67c', tipo: 'campo' },
    { id: 'carion', nome: 'Carion', x: 368, y: 350, p: 0, cor: '#d5c470', tipo: 'campo' },
    { id: 'njark', nome: 'Njark', x: 352, y: 232, p: 0, cor: '#79b7ae', tipo: 'mata', ve: (f) => !!f.a4fim, mais: [286, 272], rx: 382, ry: 258 }, // "mais": a beira da baía também é de Njark
    { id: 'grimel', nome: 'Grimel', x: 488, y: 222, p: 0, cor: '#bea8c2', tipo: 'serra' },
    { id: 'oeste', nome: '??????', x: 218, y: 168, p: 2, cor: '#d8a274', tipo: 'campo', ve: (f) => (f.a6 || 0) >= 2, rx: 214, ry: 232 },
  ];
  // lugares onde dá para ir (pinos). aberto(f): a história já passou por lá
  const LUGARES = [
    { id: 'tryburg', nome: 'Tryburg', x: 966, y: 214, lado: 'cima', icone: 'cidade', mapa: 'tryburg', spawn: 'guilda_porta', mapas: ['tryburg', 'treino', 'ferraria', 'padaria', 'emporio', 'roupas'], aberto: () => true,
      desc: 'Cidade portuária onde o grupo se conheceu. Foi aqui que a névoa subiu do rio.' },
    { id: 'taverna', get nome() { return VA.estado && VA.estado.flags && VA.estado.flags.prologo ? 'Guilda Speratum' : 'Taverna do Youssef'; }, x: 991, y: 228, icone: 'taverna', mapa: 'guilda', spawn: 'porta', mapas: ['guilda', 'quartos', 'adega'], aberto: () => true,
      desc: 'O lar do grupo, dentro de Tryburg: cerveja, histórias e o quadro de uma dama de vermelho.' },
    { id: 'estrada', nome: 'Estrada da Floresta', x: 1036, y: 278, icone: 'estrada', mapa: 'estrada', spawn: 'oeste', mapas: ['estrada'], reg: 'tryburg', aberto: (f) => (f.c2 || 0) >= 2,
      desc: 'Mata de pinheiros entre Tryburg e Riverwood. Os lobos de olhos roxos rondam por aqui.' },
    { id: 'riverwood', nome: 'Riverwood', x: 1132, y: 304, icone: 'vila', mapa: 'riverwood', spawn: 'oeste', mapas: ['riverwood', 'peixaria'], reg: 'riverwood', aberto: (f) => (f.c2 || 0) >= 5,
      desc: 'Vila na floresta, à beira do rio. É onde mora a Laysa. A trilha do norte leva à Toca e ao lago.' },
    { id: 'toca', nome: 'Toca do Alfa', x: 1072, y: 202, icone: 'caverna', mapa: 'toca', spawn: 'entrada', mapas: ['toca'], reg: 'riverwood', aberto: (f) => !!f.c2toca,
      desc: 'A caverna ao norte de Riverwood onde o Lobo-Alfa da Névoa fez seu ninho.' },
    { id: 'lago', nome: 'Lago Espelho', x: 1146, y: 228, lado: 'dir', icone: 'lago', mapa: 'lago', spawn: 'sul', mapas: ['lago'], reg: 'riverwood', aberto: (f) => !!f.c3chegou,
      get desc() { return 'Um lago sem ondas, ao norte de Riverwood. ' + (flags().c4chegou ? 'O barco para Nothingland sai da praia aqui perto.' : 'O Bento pesca aqui, e os sinos tocam no fundo.'); } },
    { id: 'templo', nome: 'Templo Afundado', x: 1160, y: 194, lado: 'cima', icone: 'templo', mapa: 'templo', spawn: 'entrada', mapas: ['templo'], aberto: (f) => (f.c3 || 0) >= 4,
      desc: 'O templo dos primeiros povos, no fundo do Lago Espelho, feito para manter Vanae dormindo.' },
    { id: 'porto', nome: 'Porto Cinza', x: 778, y: 214, lado: 'esq', icone: 'castelo', mapa: 'nothing', spawn: 'portao', mapas: ['nothing', 'observatorio', 'castelo'], reg: 'nothingland', aberto: (f) => !!f.c4chegou,
      desc: 'A capital do Império de Nothingland, do outro lado da baía: neve, muralhas e uma lei para cada coisa. O porto fica do lado leste.' },
    { id: 'cais', nome: 'Cais Velho', x: 912, y: 194, lado: 'cima', icone: 'farol', mapa: 'cais', spawn: 'cidade', mapas: ['cais', 'farol'], reg: 'tryburg', aberto: (f) => !!f.c4cais,
      desc: 'O porto antigo de Tryburg, na baía, com três faróis. Foi aqui que cinco vozes fecharam o olho.' },
    { id: 'serpiah', nome: 'Serpiah', x: 1050, y: 400, lado: 'esq', icone: 'vila', mapa: 'serpiah', spawn: 'oeste', mapas: ['serpiah', 'moinho', 'moinho2'], reg: 'serpiah', aberto: (f) => (f.a2 || 0) >= 1,
      desc: 'A vila do trigo, ao sul da floresta. Uma serpente enrolada numa espiga é a marca dela. O pão daqui é famoso.' },
    { id: 'evergard', nome: 'Evergard', x: 1150, y: 436, icone: 'castelo', mapa: 'evergard', spawn: 'oeste', mapas: ['evergard'], reg: 'evergard', aberto: (f) => (f.a2 || 0) >= 9,
      desc: 'A cidade do rei Otto, com muralhas claras e telhados azuis. Todo ano tem torneio na arena.' },
    { id: 'chronos', nome: 'Chronos', x: 925, y: 398, lado: 'esq', icone: 'torre', mapa: 'chronos', spawn: 'oeste', mapas: ['chronos', 'torre1', 'torre2', 'topo', 'rio3'], reg: 'chronos', aberto: (f) => (f.a3 || 0) >= 1,
      get desc() { return 'A cidade dos relógios, na beira do rio. ' + (flags().a3fim || flags().a3 >= 8 ? 'Depois de trinta anos, o sol voltou a nascer aqui.' : 'Aqui são sempre três horas da madrugada.'); } },
    { id: 'yorland', nome: 'Yorland', x: 990, y: 512, icone: 'estrada', mapa: 'yorland', spawn: 'oeste', mapas: ['yorland', 'ancia'], reg: 'yorland', aberto: (f) => (f.a3 || 0) >= 9,
      desc: 'A floresta das árvores gigantes, na beira do mar. O melhor estaleiro do mundo fica aqui.' },
    { id: 'mercado4', nome: 'Ilha do Mercado', x: 640, y: 560, icone: 'vila', mapa: 'mercado4', spawn: 'cais', mapas: ['mercado4'], aberto: (f) => !!f.a4merc,
      desc: 'Uma cidade de barcos amarrados uns nos outros, no meio do mar. Tem de tudo, até quem venda mapa.' },
    { id: 'naufragos', nome: 'Ilha dos Náufragos', x: 470, y: 550, icone: 'estrada', mapa: 'naufragos', spawn: 'cais', mapas: ['naufragos'], aberto: (f) => !!f.a4fim || (f.a4 || 0) >= 6,
      desc: 'Uma ilha pequena com uma cabana feita de navio. A Dolores e o Aristeu moram ali há onze anos.' },
    { id: 'cemiterio1', nome: 'Cemitério de Navios', x: 330, y: 530, icone: 'estrada', mapa: 'cemiterio1', spawn: 'sul', mapas: ['cemiterio1', 'cemiterio2'], aberto: (f) => !!f.a4cem,
      desc: 'Onde o mar guarda os navios que ele cobrou. Os cascos mudam de lugar com a maré.' },
    { id: 'praia4', nome: 'Praia do Naufrágio', x: 262, y: 280, lado: 'esq', reg: 'njark', icone: 'estrada', mapa: 'praia4', spawn: 'areia', mapas: ['praia4'], aberto: (f) => !!f.a4fim,
      desc: 'O primeiro pedaço de chão do outro lado do mar. O navio do Jack descansa aqui.' },
    { id: 'njark5', nome: 'Litoral de Njark', x: 312, y: 288, reg: 'njark', icone: 'estrada', mapa: 'njark5', spawn: 'oeste', mapas: ['njark5'], aberto: (f) => !!f.a5nj,
      desc: 'Uma estrada de terra perto do mar. As placas daqui são pintadas à mão.' },
    { id: 'abadir5', nome: 'Abadir', x: 336, y: 230, lado: 'esq', reg: 'njark', icone: 'vila', mapa: 'abadir5', spawn: 'sul', mapas: ['abadir5', 'galeria5', 'quadro5a', 'quadro5b', 'quadro5c', 'quadro5d'], aberto: (f) => !!f.a5cheg,
      desc: 'A vila onde toda parede tem um desenho. A fonte da praça joga três cores.' },
    { id: 'bosque5', nome: 'Bosque de Njark', x: 412, y: 214, reg: 'njark', icone: 'estrada', mapa: 'bosque5', spawn: 'oeste', mapas: ['bosque5'], aberto: (f) => !!f.a5fim,
      desc: 'Um bosque quieto, depois de Abadir. Tem um acampamento e uma mesa quebrada.' },
    { id: 'mata6', nome: 'Estrada Velha', x: 268, y: 172, lado: 'cima', reg: 'oeste', icone: 'estrada', mapa: 'mata6', spawn: 'fogo', mapas: ['mata6'], aberto: (f) => (f.a6 || 0) >= 2,
      desc: 'Uma estrada que ninguém usa mais. O nome da placa foi raspado. O acampamento fica no fim dela.' },
    { id: 'vila6', nome: '??????', x: 212, y: 184, lado: 'esq', reg: 'oeste', icone: 'vila', mapa: 'vila6', spawn: 'leste', mapas: ['vila6', 'casinha6', 'clareira6'], aberto: (f) => !!f.a6fim,
      desc: 'Uma vila que queimou faz muito tempo. Nenhum mapa diz o nome dela.' },
  ];
  // caminhos de terra, com as curvas; o de Riverwood se divide entre a Toca e o lago, como no jogo
  const ESTRADAS = [
    [[966, 214], [940, 200], [912, 194]], [[991, 230], [1016, 256], [1036, 278]], [[1036, 278], [1086, 288], [1132, 304]],
    [[1036, 278], [1028, 316], [1042, 360], [1050, 400]], [[1050, 400], [1084, 424], [1118, 428], [1150, 436]],
    [[1050, 400], [1010, 412], [966, 396], [925, 398]], [[925, 398], [908, 436], [938, 474], [990, 512]],
    [[1132, 304], [1128, 276], [1120, 252]], [[1120, 252], [1094, 236], [1072, 202]], [[1120, 252], [1134, 240], [1146, 228]],
    [[1146, 228], [1186, 216], [1196, 170], [1200, 124]], [[806, 286], [784, 262], [778, 214]],
    [[262, 280], [286, 278], [312, 288]], [[312, 288], [334, 262], [336, 230]], [[336, 230], [376, 230], [412, 214]], [[412, 214], [392, 194], [340, 186], [300, 184], [268, 172]], [[268, 172], [240, 172], [212, 184]],
  ];
  // rotas de navio: aparecem quando o grupo faz a viagem
  const ROTAS = [
    { ve: (f) => !!f.c4chegou, p: [[1202, 104], [1150, 72], [1040, 70], [930, 78], [850, 96], [838, 160], [842, 230], [818, 284]] },
    { ve: (f) => !!f.c4cais, p: [[812, 212], [850, 226], [890, 224], [914, 210]] },
  ];
  // ---------- pixels prontos (desenhados uma vez) ----------
  const PINHEIRO = ['..d..', '.ddd.', '.dgd.', 'ddggd', '..t..'];
  const MONTANHA = ['...w...', '..wsw..', '.sswbs.', 'ssbsbbs', 'sbbbbbb'];
  const MORRO = ['.hhh.', 'hhlhh', 'hhhhh'];
  const CAPIM = ['l.l', '.l.'];
  const ROSA = ['....o....', '....o....', '...oyo...', 'o..oyo..o', '.ooyyyoo.', 'yyyyNyyyy', '.ooyyyoo.', 'o..oyo..o', '...oyo...', '....o....', '....o....'];
  const NAVIO = ['...m...', '..wm...', '.wwmw..', 'wwwmww.', '...m...', 'bbbbbbb', '.bbbbb.'];
  const ICONES = {
    cidade: ['..t.....t..', '.ttt...ttt.', '.tet...tet.', '.ttttttttt.', '.tttrrrttt.', '.tt.rrr.tt.', '.ttdrrrdtt.', 'kkkkkkkkkkk'],
    taverna: ['....rr.....', '...rrrr....', '..rrrrrr...', '.rrrrrrrr..', '..wwwwww.s.', '..wjwwdw.ss', '..wwwwdw.s.', 'kkkkkkkkkkk'],
    estrada: ['....g......', '...ggg..p..', '..ggggg.pp.', '...ggg..p..', '..ggggg.p..', '.ggggggg...', '....t......', 'kkkkkkkkkkk'],
    vila: ['..r.....r..', '.rrr...rrr.', 'rrrrr.rrrrr', '.wjw...wdw.', '.wdw...wjw.', '...........', '.....g.....', 'kkkkkkkkkkk'],
    caverna: ['...ccccc...', '..ccccccc..', '.cccnnnccc.', '.ccnnnnncc.', 'cccnnnnnccc', 'ccnnnnnnncc', 'ccnnnnnnncc', 'kkkkkkkkkkk'],
  };
  Object.assign(ICONES, {
    castelo: ['r....t....r', 't.t.ttt.t.t', 'ttt.tet.ttt', 'tet.ttt.tet', 'ttttttttttt', 'tttttdttttt', 'ttttdddtttt', 'kkkkkkkkkkk'],
    torre: ['.....t.....', '....ttt....', '...ttttt...', '...twwwt...', '...twewt...', '...twwwt...', '...ttttt...', 'kkkkkkkkkkk'],
    farol: ['....y......', '...yyy.....', '....r......', '...www.....', '...rrr.....', '...www..tt.', '..wwwww.tt.', 'kkkkkkkkkkk'],
    lago: ['..g.....g..', '.ggg...ggg.', '..tbbbbbt..', '.bbbbBBbbb.', 'bbBBbbbbbbb', 'bbbbbbbBBbb', '.bbbbbbbbb.', '..bbbbbbb..'],
    templo: ['.....t.....', '...ttttt...', '.ttttttttt.', '..s.s.s.s..', '..t.tnt.t..', '..t.tnt.t..', '.ttttttttt.', 'bbBBbbbBBbb'],
  });
  const COR_IC = { y: '#ffd968', b: '#3f7fb3', B: '#a6d0e2', t: '#c9c2b4', e: '#3a3046', r: '#b8443a', d: '#5a3a22', k: '#3a2a1a', w: '#e8d8b4', j: '#f2c84a', s: '#8a6a3a', g: '#3f7a3c', p: '#8a6a3a', c: '#8a8478', n: '#1c1622' };
  function glifo(x, linhas, cores, x0, y0) {
    linhas.forEach((l, yy) => [...l].forEach((ch, xx) => { if (cores[ch]) { x.fillStyle = cores[ch]; x.fillRect(x0 + xx, y0 + yy, 1, 1); } }));
  }
  function iconeURL(nome) {
    const l = ICONES[nome], c = document.createElement('canvas');
    c.width = l[0].length; c.height = l.length;
    glifo(c.getContext('2d'), l, COR_IC, 0, 0);
    return c.toDataURL();
  }

  // ---------- montagem do mapa (uma vez) ----------
  const terra = new Uint8Array(W * H), lago = new Uint8Array(W * H), regiao = new Int8Array(W * H).fill(-1), fundo = new Uint8Array(W * H);
  let base = null, texNevoa = null;
  function dentroCosta(px, py) {
    let dentro = false;
    for (let i = 0, j = COSTA.length - 1; i < COSTA.length; j = i++) {
      const [xi, yi] = COSTA[i], [xj, yj] = COSTA[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }
  const clarear = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  };
  function montar() {
    // terra, lagos e regiões
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const dx = (fbm(x / 9, y / 9) - 0.5) * 12, dy = (fbm(x / 9 + 40, y / 9 + 17) - 0.5) * 12;
      if (!dentroCosta(x + dx, y + dy)) continue;
      const ox = x / K, oy = y / K;
      if (LAGOS.some(([lx, ly, rx, ry]) => ((ox - lx) / rx) ** 2 + ((oy - ly) / ry) ** 2 < 1 + (fbm(x / 4, y / 4) - 0.5) * 0.8)) { lago[i] = 1; continue; }
      terra[i] = 1;
      let melhor = 0, nota = Infinity;
      const jx = ox + (fbm(x / 16 + 90, y / 16) - 0.5) * 60 + (ruido(x / 3, y / 3) - 0.5) * 6, jy = oy + (fbm(x / 16, y / 16 + 90) - 0.5) * 60;
      REGIOES.forEach((r, k) => { const d = Math.min(Math.hypot(jx - r.x, jy - r.y), r.mais ? Math.hypot(jx - r.mais[0], jy - r.mais[1]) : Infinity) - r.p * 6; if (d < nota) { nota = d; melhor = k; } });
      regiao[i] = melhor;
    }
    // em volta de cada lugar, a terra é da região dele (a fronteira é torta e poderia cobrir um lugar com névoa)
    const ID = Object.fromEntries(REGIOES.map((r, k) => [r.id, k]));
    LUGARES.forEach((l) => { if (!l.reg) return; const cx = l.x * K, cy = l.y * K; for (let y = Math.floor(cy - 9); y <= cy + 6; y++) for (let x = Math.floor(cx - 9); x <= cx + 9; x++) if (((x - cx) / 9) ** 2 + ((y - cy + 1) / 7) ** 2 < 1 && terra[y * W + x]) regiao[y * W + x] = ID[l.reg]; });
    // distância até a terra (água rasa e espuma da costa)
    const dist = new Uint8Array(W * H).fill(255), fila = [];
    for (let i = 0; i < W * H; i++) if (terra[i] || lago[i]) { dist[i] = 0; fila.push(i); }
    for (let q = 0; q < fila.length; q++) {
      const i = fila[q], x = i % W, y = (i / W) | 0;
      if (dist[i] >= 8) continue;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + a, ny = y + b; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx; if (dist[j] > dist[i] + 1) { dist[j] = dist[i] + 1; fila.push(j); }
      }
    }
    base = document.createElement('canvas'); base.width = W; base.height = H;
    const x = base.getContext('2d');
    const img = x.createImageData(W, H), d = img.data;
    const rgb = (s) => (s[0] === '#' ? [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)] : s.match(/\d+/g).map(Number));
    const cores = REGIOES.map((r) => ({ base: rgb(r.cor), claro: rgb(clarear(r.cor, 0.18)), escuro: rgb(clarear(r.cor, -0.16)), borda: rgb(clarear(r.cor, -0.4)) }));
    const T = (i) => (i < 0 || i >= W * H ? 0 : terra[i]);
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      const i = y * W + xx;
      let c;
      if (terra[i]) {
        const r = regiao[i], cr = cores[r];
        const costa = (xx > 0 && !T(i - 1)) || (xx < W - 1 && !T(i + 1)) || !T(i - W) || !T(i + W);
        const vizinho = [i - 1, i + 1, i - W, i + W].some((j) => T(j) && regiao[j] !== r);
        const n = fbm(xx / 6, y / 6) + (bayer(xx, y) - 0.5) * 0.12;
        if (costa) c = [43, 51, 34];
        else if (vizinho) c = (xx + y) % 2 ? cr.borda : cr.escuro;
        else c = n > 0.6 ? cr.claro : n < 0.4 ? cr.escuro : cr.base;
      } else if (lago[i]) {
        const borda = [i - 1, i + 1, i - W, i + W].some((j) => T(j));
        c = borda ? [43, 51, 34] : (fbm(xx / 3, y / 2) > 0.62 ? [96, 156, 202] : [63, 127, 179]);
      } else {
        const dd = dist[i];
        if (dd === 1) c = fbm(xx / 2, y / 2) > 0.45 ? [166, 208, 226] : [72, 136, 182];
        else if (dd <= 4 || (dd === 5 && bayer(xx, y) > 0.5)) c = [61, 124, 174];
        else {
          c = [43, 93, 140];
          if (y % 5 === 2 && fbm(xx / 5, y / 3) > 0.58) c = [64, 115, 162]; // ondinhas
        }
      }
      d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    // rios
    for (const rio of RIOS) {
      for (let s = 0; s < rio.length - 1; s++) {
        const [ax, ay] = rio[s], [bx, by] = rio[s + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * K);
        for (let k = 0; k <= n; k++) {
          const px = Math.round((ax + (bx - ax) * (k / n)) * K + (fbm(k / 5 + s, 3) - 0.5) * 3), py = Math.round((ay + (by - ay) * (k / n)) * K);
          if (!terra[py * W + px]) continue;
          x.fillStyle = k % 3 ? '#4d86b8' : '#6aa3cf'; x.fillRect(px, py, 1, 1);
        }
      }
    }
    // ponto a ponto de um caminho com curvas suaves (Catmull-Rom)
    const curva = (pts, fn) => {
      let resto = 0, n = 0;
      for (let s = 0; s < pts.length - 1; s++) {
        const [p0, p1, p2, p3] = [pts[s - 1] || pts[s], pts[s], pts[s + 1], pts[s + 2] || pts[s + 1]];
        const q = (a, b, c, d2, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d2) * t * t + (3 * b - a - 3 * c + d2) * t * t * t);
        let ax = p1[0] * K, ay = p1[1] * K;
        for (let t = 0; t <= 1; t += 0.01) { const bx = q(p0[0], p1[0], p2[0], p3[0], t) * K, by = q(p0[1], p1[1], p2[1], p3[1], t) * K; resto += Math.hypot(bx - ax, by - ay); ax = bx; ay = by; if (resto >= 1) { resto -= 1; fn(Math.round(bx), Math.round(by), n++); } }
      }
    };
    MP.curva = curva;
    // a cidade de Tryburg: calçamento e muralha em volta dos prédios, com a taverna do lado de dentro
    const CID = [979, 219, 40, 25];
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      const dd = ((xx / K - CID[0]) / CID[2]) ** 2 + ((y / K - CID[1]) / CID[3]) ** 2;
      if (dd > 1.12 || !terra[y * W + xx]) continue;
      x.fillStyle = dd > 0.88 ? (y / K > CID[1] ? '#5a5468' : '#8a8494') : (xx + (y >> 1)) % 3 === 0 ? '#b0a48c' : '#c4b89c'; x.fillRect(xx, y, 1, 1);
    }
    // enfeites de cada região (pinheiros, serras, morros e capim), sem encostar uns nos outros
    semente = 7;
    const ocupado = new Uint8Array(W * H);
    const livre = (px, py, w, h, reg) => {
      for (let yy = py - 1; yy <= py + h; yy++) for (let xx = px - 1; xx <= px + w; xx++) {
        const j = yy * W + xx;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H || !terra[j] || regiao[j] !== reg || ocupado[j]) return false;
      }
      return true;
    };
    const marcar = (px, py, w, h) => { for (let yy = py; yy < py + h; yy++) for (let xx = px; xx < px + w; xx++) ocupado[yy * W + xx] = 1; };
    // nada de árvore em cima dos lugares, dos nomes, da cidade ou dos caminhos
    const vago = (cx, cy, rx, ry) => { for (let yy = Math.floor(cy - ry); yy <= cy + ry; yy++) for (let xx = Math.floor(cx - rx); xx <= cx + rx; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) ocupado[yy * W + xx] = 1; };
    LUGARES.forEach((l) => vago(l.x * K, l.y * K - 2, 6, 5)); vago(CID[0] * K, CID[1] * K, 14, 9);
    ESTRADAS.forEach((e) => curva(e, (px, py) => vago(px, py, 1, 1)));
    REGIOES.forEach((r) => { if (r.ve) vago((r.rx || r.x) * K, (r.ry || r.y) * K, (r.rotulo ? 11 : r.nome.length) * 1.8, r.rotulo ? 6 : 3); });
    REGIOES.forEach((r, k) => {
      const cor = r.cor;
      const tentar = r.tipo === 'mata' ? 900 : r.tipo === 'serra' ? 500 : 380;
      for (let t = 0; t < tentar; t++) {
        const px = Math.floor(rnd() * W), py = Math.floor(rnd() * H);
        let g, cs;
        if (r.tipo === 'mata') { g = PINHEIRO; cs = rnd() < 0.5 ? { d: '#356a36', g: '#5a9a4c', t: '#6a4428' } : { d: '#2e5e34', g: '#4f8c46', t: '#6a4428' }; }
        else if (r.tipo === 'serra') { g = MONTANHA; cs = { w: '#f4f2ec', s: clarear(cor, 0.1), b: clarear(cor, -0.32) }; }
        else if (r.tipo === 'morro') { g = MORRO; cs = { h: clarear(cor, -0.22), l: clarear(cor, 0.2) }; }
        else { g = rnd() < 0.25 ? PINHEIRO : CAPIM; cs = g === PINHEIRO ? { d: '#3d6a35', g: '#5d8a45', t: '#5a3a22' } : { l: clarear(cor, -0.3) }; }
        const gw = g[0].length, gh = g.length;
        if (!livre(px, py, gw, gh, k)) continue;
        glifo(x, g, cs, px, py); marcar(px, py, gw, gh);
      }
    });
    // estradas de terra
    for (const e of ESTRADAS) curva(e, (px, py, n) => { if (lago[py * W + px] || !terra[py * W + px]) return; x.fillStyle = n % 4 === 3 ? '#b87c4c' : '#8a5a32'; x.fillRect(px, py, 1, 1); });
    // ponte do rio dentro da cidade
    x.fillStyle = '#7c4630'; x.fillRect(Math.round(974 * K) - 2, Math.round(212 * K), 5, 2);
    // rosa dos ventos e um navio no mar
    glifo(x, ROSA, { o: '#8a6a2a', y: '#e8c66a', N: '#fff2c0' }, 18, H - 30);
    glifo(x, NAVIO, { m: '#5a3a22', w: '#efe6d4', b: '#6a4426' }, Math.round(1256 * K), Math.round(420 * K));
    glifo(x, NAVIO, { m: '#5a3a22', w: '#efe6d4', b: '#6a4426' }, Math.round(120 * K), Math.round(420 * K));
    // textura da névoa: emenda sem costura quando rola para o lado
    texNevoa = document.createElement('canvas'); texNevoa.width = W * 2; texNevoa.height = H;
    const tx = texNevoa.getContext('2d'), ti = tx.createImageData(W * 2, H), td = ti.data;
    const TONS = [[52, 40, 72], [78, 62, 104], [108, 92, 140], [150, 134, 180]];
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W * 2; xx++) {
      const t = xx / (W * 2);
      const n = fbm(xx / 22, y / 13) * (1 - t) + fbm((xx - W * 2) / 22, y / 13) * t;
      const k = Math.max(0, Math.min(3, Math.floor((n - 0.28) * 7 + bayer(xx, y) * 0.9)));
      const c = TONS[k], i = (y * W * 2 + xx) * 4;
      td[i] = c[0]; td[i + 1] = c[1]; td[i + 2] = c[2]; td[i + 3] = 236;
    }
    tx.putImageData(ti, 0, 0);
  }

  // máscara da névoa: cobre a terra (e os lagos) das regiões ainda não vistas e um pouquinho do mar em volta;
  // o mar aberto fica limpo, então o contorno do continente aparece por baixo da névoa
  let mascara = null, chaveMascara = '', caixaVista = null;
  function montarMascara(f) {
    const vistas = REGIOES.map((r) => !!(r.ve && r.ve(f)));
    const chave = vistas.join();
    if (chave === chaveMascara && mascara) return vistas;
    chaveMascara = chave;
    const escondido = (i) => (terra[i] && !vistas[regiao[i]]) || (lago[i] && !vistoPerto(i));
    const vistoPerto = (i) => { const x = i % W, y = (i / W) | 0; for (let r = 1; r < 8; r++) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const j = (y + b) * W + x + a; if (terra[j] && vistas[regiao[j]]) return true; } return false; };
    const dist = new Uint8Array(W * H).fill(255), fila = [];
    for (let i = 0; i < W * H; i++) if (escondido(i)) { dist[i] = 0; fila.push(i); }
    for (let q = 0; q < fila.length; q++) {
      const i = fila[q], x = i % W, y = (i / W) | 0;
      if (dist[i] >= 5) continue;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + a, ny = y + b; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (terra[j]) continue; // a névoa não invade a terra já vista
        if (dist[j] > dist[i] + 1) { dist[j] = dist[i] + 1; fila.push(j); }
      }
    }
    mascara = document.createElement('canvas'); mascara.width = W; mascara.height = H;
    const m = mascara.getContext('2d'), img = m.createImageData(W, H), d = img.data;
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, dd = dist[i];
      let a = dd === 0 ? 0.93 : dd < 255 ? Math.max(0, 0.93 - dd * 0.2) : 0;
      if (a > 0 && a < 0.93) a = a > bayer(x, y) * 0.93 ? 0.93 : 0; // borda em degraus de pixel
      d[i * 4 + 3] = Math.round(a * 255);
      if (terra[i] && vistas[regiao[i]]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    }
    m.putImageData(img, 0, 0);
    caixaVista = x1 >= x0 ? { x0, y0, x1, y1 } : null;
    return vistas;
  }

  // ---------- janela ----------
  let cv, g, nevoa, ng, k = 3, rodando = false, t0 = 0, escolhido = null;
  const flags = () => (VA.estado && (VA.estado.principal || VA.estado).flags) || {}; // numa história de personagem vale o jogo principal
  const lugarAtual = () => { const id = VA.cena && VA.cena.mapaId; return LUGARES.find((l) => l.mapas.includes(id)) || null; };

  function porque(l) {
    const f = flags();
    if (!VA.cena || !VA.cena.player) return 'A viagem rápida funciona durante o jogo.';
    if (lugarAtual() === l) return 'Você já está aqui.';
    if (!f.cap1) return 'A viagem rápida libera no fim do Capítulo 1.';
    if (f.capitulo2 && (f.c2 || 0) < 5) return 'Agora não: o grupo está no meio da viagem para Riverwood.';
    if (VA.cena.travado || VA.cena.saindo) return 'Agora não dá para viajar.';
    const semPedra = VA.pedraVolta.motivo(); if (semPedra) return semPedra;
    const p = VA.cena.player;
    if ((VA.cena.alvos || []).some((a) => a.inimigo && a.pv > 0 && Math.hypot(a.x - p.x, a.y - p.y) < 300)) return 'Tem inimigos por perto!';
    return null;
  }

  function ajustar() {
    const kf = Math.min((innerWidth - 40) / W, (innerHeight - (innerHeight > 520 ? 170 : 150)) / H);
    k = kf >= 2 ? Math.floor(kf) : Math.max(0.8, kf);
    const area = $('mp-area');
    area.style.width = W * k + 'px'; area.style.height = H * k + 'px';
    area.classList.toggle('apertado', k < 1.7); // tela pequena: só o nome do lugar escolhido e o de onde o grupo está
    aplicarZoom();
  }

  // zoom: perto (na parte já descoberta) ou o continente inteiro
  let perto = true;
  function aplicarZoom() {
    const mundo = $('mp-mundo'), aw = W * k, ah = H * k;
    let z = 1, tx = 0, ty = 0;
    if (perto && caixaVista) {
      const c = caixaVista, mx = 26, my = 16;
      z = Math.max(1, Math.min(3.2, W / (c.x1 - c.x0 + mx * 2), H / (c.y1 - c.y0 + my * 2)));
      const cx = ((c.x0 + c.x1) / 2) * k, cy = ((c.y0 + c.y1) / 2) * k;
      tx = Math.min(0, Math.max(aw - aw * z, aw / 2 - cx * z));
      ty = Math.min(0, Math.max(ah - ah * z, ah / 2 - cy * z));
    }
    mundo.style.setProperty('--z', z);
    mundo.style.transform = z === 1 ? 'none' : `translate(${tx}px, ${ty}px) scale(${z})`;
    $('mp-zoom').textContent = perto ? 'Ver o continente' : 'Aproximar';
  }

  function montarJanela() {
    cv = $('mp-canvas'); g = cv.getContext('2d');
    cv.width = W; cv.height = H;
    nevoa = document.createElement('canvas'); nevoa.width = W; nevoa.height = H; ng = nevoa.getContext('2d');
    $('mp-fechar').onclick = () => VA.ui.alternarMapa(false);
    $('mp-viajar').onclick = () => { if (escolhido) viajar(escolhido); };
    $('mp-zoom').onclick = () => { perto = !perto; VA.sfx('pagina'); aplicarZoom(); };
    addEventListener('resize', () => { if (VA.ui.mapaAberto) ajustar(); });
  }

  function render() {
    const f = flags(), vistas = montarMascara(f), aqui = lugarAtual();
    // nomes das regiões: os que a névoa cobre aparecem como ???
    const rot = $('mp-rotulos');
    rot.innerHTML = '';
    REGIOES.forEach((r, i) => {
      const s = document.createElement('span');
      s.className = 'mp-regiao' + (vistas[i] ? '' : ' oculta') + (r.nome.length > 14 ? ' longa' : '');
      s.textContent = vistas[i] ? r.rotulo || r.nome : '???';
      s.style.left = ((r.rx || r.x) * K / W) * 100 + '%'; s.style.top = ((r.ry || r.y) * K / H) * 100 + '%';
      rot.appendChild(s);
    });
    // pinos dos lugares já abertos pela história
    const pinos = $('mp-pinos');
    pinos.innerHTML = '';
    LUGARES.filter((l) => l.aberto(f)).forEach((l) => {
      const b = document.createElement('button');
      b.className = 'mp-pino' + (l === aqui ? ' aqui' : '') + (escolhido === l ? ' sel' : '') + (l.lado ? ' ' + l.lado : '');
      b.style.left = (l.x * K / W) * 100 + '%'; b.style.top = (l.y * K / H) * 100 + '%';
      b.innerHTML = `<img src="${iconeURL(l.icone)}" alt=""><span>${l.nome}</span>`;
      b.onclick = (e) => {
        e.stopPropagation();
        if (escolhido === l && !porque(l)) { viajar(l); return; }
        escolher(l);
      };
      pinos.appendChild(b);
    });
    escolher(escolhido && escolhido.aberto(f) ? escolhido : aqui || null, true);
    const local = aqui ? aqui.nome : VA.cena && VA.cena.def ? VA.cena.def.nome : null;
    $('mapa-local').textContent = local ? 'Você está em ' + local : 'O continente de Vanae';
  }

  function escolher(l, quieto) {
    escolhido = l;
    document.querySelectorAll('.mp-pino').forEach((b, i) => b.classList.toggle('sel', LUGARES.filter((x) => x.aberto(flags()))[i] === l));
    const bt = $('mp-viajar');
    if (!l) { $('mp-info-nome').textContent = 'Mapa de Vanae'; $('mp-info-desc').textContent = 'A névoa cobre o que o grupo ainda não conhece. Ela some conforme a história avança.'; bt.disabled = true; bt.textContent = 'Viajar'; return; }
    if (!quieto) VA.sfx('passar');
    const motivo = porque(l);
    $('mp-info-nome').textContent = l.nome;
    $('mp-info-desc').textContent = motivo && motivo !== 'Você já está aqui.' ? l.desc + ' · ' + motivo : l.desc;
    bt.disabled = !!motivo;
    bt.textContent = motivo === 'Você já está aqui.' ? 'Você está aqui' : 'Viajar para cá';
  }

  function viajar(l) {
    if (porque(l)) return;
    VA.ui.alternarMapa(false);
    VA.pedraVolta.ir(VA.cena, l.mapa, l.spawn); // o mapa fecha e a pedra leva o herói (js/pedra.js)
  }

  function quadro(agora) {
    if (!rodando) return;
    requestAnimationFrame(quadro);
    const t = (agora - t0) / 1000;
    g.drawImage(base, 0, 0);
    // duas camadas de névoa andando em sentidos opostos, recortadas pela máscara
    ng.globalCompositeOperation = 'source-over';
    ng.clearRect(0, 0, W, H);
    const a = Math.floor(t * 3) % (W * 2), b = Math.floor(t * 2) % (W * 2);
    ng.globalAlpha = 1; ng.drawImage(texNevoa, -a, 0); ng.drawImage(texNevoa, W * 2 - a, 0);
    ng.globalAlpha = 0.45; ng.drawImage(texNevoa, b - W * 2, 3); ng.drawImage(texNevoa, b, 3);
    ng.globalAlpha = 1;
    ng.globalCompositeOperation = 'destination-in';
    ng.drawImage(mascara, 0, 0);
    g.drawImage(nevoa, 0, 0);
    rotas(g, 0, 0, Math.floor(t * 4));
  }
  // rota de navio: tracinhos brancos que andam devagar no sentido da viagem
  function rotas(x, ox, oy, passo) {
    ROTAS.filter((r) => r.ve(flags())).forEach((r) => MP.curva(r.p, (px, py, n) => { const m = (((n - passo) % 6) + 6) % 6; if (m < 3 && !terra[py * W + px]) { x.fillStyle = m === 2 ? '#fff6dc' : '#c8dcea'; x.fillRect(px - ox, py - oy, 1, 1); } }));
  }

  // chamado por VA.ui.alternarMapa
  MP.abrir = function () {
    VA.pedraVolta.garantir(true);
    if (!cv) montarJanela();
    if (!base) montar();
    perto = true;
    render();
    ajustar();
    if (!rodando) { rodando = true; t0 = performance.now(); requestAnimationFrame(quadro); }
  };
  MP.fechar = function () { rodando = false; };
  MP.mostrar = (id) => { const l = LUGARES.find((x) => x.id === id); if (l && l.aberto(flags())) escolher(l, true); }; // usado pela aba de missões
  // o desenho do continente leva uns décimos de segundo: adianta quando o navegador estiver à toa
  addEventListener('load', () => {
    const cedo = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
    cedo(() => { if (!base) montar(); }, { timeout: 8000 });
  });
  // recorte do mapa para o cartão do menu (Esc): o pedaço em volta do herói, com a névoa e a marca de onde ele está
  MP.miniatura = function (c) {
    if (!base) montar();
    montarMascara(flags());
    const x = c.getContext('2d'), w = c.width, h = c.height, aqui = lugarAtual(), px = aqui ? aqui.x * K : W * 0.75, py = aqui ? aqui.y * K : H * 0.35;
    const ox = Math.round(Math.max(0, Math.min(W - w, px - w * 0.6))), oy = Math.round(Math.max(0, Math.min(H - h, py - h * 0.5)));
    const n = document.createElement('canvas'); n.width = W; n.height = H; const q = n.getContext('2d');
    q.drawImage(texNevoa, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(mascara, 0, 0);
    x.imageSmoothingEnabled = false; x.drawImage(base, -ox, -oy); x.drawImage(n, -ox, -oy); rotas(x, ox, oy, 0);
    const pino = (l, cor) => { const a = Math.round(l.x * K) - ox, b = Math.round(l.y * K) - oy; [['#2a1622', -3, -9, 7, 7], ['#2a1622', -1, -2, 3, 3], [cor, -2, -8, 5, 5], [cor, 0, -3, 1, 3], ['#fff6dc', -1, -7, 2, 2]].forEach(([k, dx, dy, lw, lh]) => { x.fillStyle = k; x.fillRect(a + dx, b + dy, lw, lh); }); };
    LUGARES.filter((l) => l !== aqui && l.aberto(flags())).forEach((l) => pino(l, '#e4b050')); if (aqui) pino(aqui, '#e0404c');
  };
  MP.LUGARES = LUGARES;
})();
