// VANAE — lore: páginas do Diário (aba no menu de pausa) e telas narradas com ilustração.
// A história de antes do jogo (deuses, Mão Negra, o passado do Youssef e do grupo) é contada aos poucos;
// cada página vista fica guardada em VA.estado.lore para o jogador reler.
(function () {
  const VA = window.VA;
  const L = (VA.lore = {});
  const { R, circulo, linha, elipse } = VA.desenho;
  const W = 120, H = 64; // tamanho das ilustrações (pixel art, ampliadas no CSS)

  // ---------- ilustrações (desenhadas por código) ----------
  function ceu(g, topo, base) {
    for (let y = 0; y < H; y++) {
      const k = y / H;
      const mix = (a, b) => Math.round(a + (b - a) * k);
      const c1 = [parseInt(topo.slice(1, 3), 16), parseInt(topo.slice(3, 5), 16), parseInt(topo.slice(5, 7), 16)];
      const c2 = [parseInt(base.slice(1, 3), 16), parseInt(base.slice(3, 5), 16), parseInt(base.slice(5, 7), 16)];
      R(g, `rgb(${mix(c1[0], c2[0])},${mix(c1[1], c2[1])},${mix(c1[2], c2[2])})`, 0, y, W, 1);
    }
  }
  const estrelas = (g, n, seed) => { const r = VA.rng(seed); for (let i = 0; i < n; i++) R(g, r() < 0.3 ? '#fff6d0' : '#a8b0d8', (r() * W) | 0, (r() * H * 0.6) | 0); };
  const ARTES = {
    // Valhalla caindo: salão nórdico partido no céu, ponte de arco-íris quebrada, raios
    panteao(g) {
      ceu(g, '#1a1030', '#5a3050'); estrelas(g, 40, 3);
      ['#e05050', '#e8a040', '#e8e060', '#60c070', '#5080e0', '#9060c0'].forEach((c, i) => {
        for (let x = 4; x < 56; x++) { const y = Math.round(54 - Math.sin((x - 4) / 52 * Math.PI) * 34) + i; if (x < 44 || x > 48) R(g, c, x, y); }
      });
      // salão de Valhalla rachado
      R(g, '#3a2a1a', 70, 20, 40, 18); R(g, '#d8b048', 70, 20, 40, 2);
      for (let i = 0; i < 6; i++) R(g, '#5a4028', 72 + i * 7, 24, 3, 14);
      for (let x = 66; x < 114; x++) R(g, '#2a1a10', x, 18 - Math.abs(90 - x) / 3 | 0, 1, 3);
      linha(g, 88, 18, 84, 40, '#0d0810'); linha(g, 84, 40, 90, 52, '#0d0810');
      // raios
      linha(g, 60, 0, 66, 14, '#fff6a0'); linha(g, 66, 14, 62, 22, '#fff6a0'); linha(g, 112, 0, 106, 12, '#fff6a0');
      R(g, '#2a1a24', 0, 56, W, 8);
    },
    // Hugnir: figura enorme de véu negro com coroa de ossos, olhos vermelhos, sobre o mundo
    hugnir(g) {
      ceu(g, '#08040c', '#2a0a1a');
      for (let y = 8; y < 64; y++) { const w = Math.min(40, 6 + (y - 8) * 0.9); R(g, y % 9 === 0 ? '#1a0a14' : '#120610', 60 - w, y, w * 2, 1); }
      circulo(g, 60, 14, 7, '#160812');
      [[-8, 4], [-4, 2], [0, 0], [4, 2], [8, 4]].forEach(([dx, dy]) => R(g, '#d8d0c0', 59 + dx, 3 + dy, 2, 5));
      R(g, '#ff3040', 56, 13, 2, 1); R(g, '#ff3040', 62, 13, 2, 1);
      // o mundo pequeno nas mãos dela
      circulo(g, 60, 44, 8, '#2a5a3a'); circulo(g, 58, 42, 3, '#3a7a4a'); R(g, '#4a6aa0', 62, 46, 3, 2);
      R(g, '#120610', 46, 46, 8, 3); R(g, '#120610', 66, 46, 8, 3);
    },
    // A Corte: sete tronos em semicírculo, só silhuetas, mão negra no meio
    corte(g) {
      ceu(g, '#0a0608', '#1a1014');
      for (let i = 0; i < 7; i++) {
        const ang = Math.PI * (0.1 + i * 0.8 / 6), x = Math.round(60 - Math.cos(ang) * 46), y = Math.round(34 - Math.sin(ang) * 18);
        const dorme = i === 5 || i === 6;
        R(g, '#2a2024', x - 5, y, 10, 14); R(g, '#3a2e32', x - 5, y, 10, 2);
        R(g, dorme ? '#3a3440' : '#0a0608', x - 3, y + 3, 6, 9); circulo(g, x, y + 2, 2, dorme ? '#3a3440' : '#0a0608');
        if (!dorme) { R(g, '#c03040', x - 1, y + 2); R(g, '#c03040', x + 1, y + 2); }
        else R(g, '#8a8aa0', x + 4, y - 3), R(g, '#8a8aa0', x + 6, y - 5); // zZ
      }
      // mão negra no chão
      R(g, '#000', 56, 46, 9, 8); [0, 2, 4, 6].forEach((dx) => R(g, '#000', 56 + dx, 40 + (dx === 0 || dx === 6 ? 3 : 0), 2, 6)); R(g, '#000', 65, 48, 3, 2);
      for (let x = 50; x < 72; x++) R(g, '#5a1020', x, 55);
    },
    // Vanae: um olho imenso, fechado, debaixo da terra; névoa subindo
    vanae(g) {
      ceu(g, '#1a2030', '#2a3a40'); R(g, '#2a4a2a', 0, 20, W, 3); R(g, '#3a2a1a', 0, 23, W, H - 23);
      for (let y = 26; y < H; y += 4) for (let x = (y * 7) % 11; x < W; x += 13) R(g, '#2e2014', x, y, 3, 1);
      // olho fechado gigante
      for (let x = 20; x < 100; x++) { const t = (x - 20) / 80; const y = Math.round(46 + Math.sin(t * Math.PI) * 7); R(g, '#8a50c0', x, y); R(g, '#4a2470', x, y + 1); }
      for (let i = 0; i < 9; i++) linha(g, 26 + i * 9, 52 + (i % 2), 24 + i * 9, 57, '#4a2470');
      // névoa roxa subindo por rachaduras
      [[30, 22], [60, 22], [88, 22]].forEach(([x, y], i) => { for (let k = 0; k < 14; k++) R(g, k % 2 ? '#8a50c0' : '#c8a0ff', x + Math.round(Math.sin(k * 0.9 + i) * 2), y - k, 2, 1); });
      R(g, '#1a1410', 58, 23, 4, 20);
    },
    // Youssef jovem e a dama de vermelho na margem do rio, névoa vindo
    youssef(g) {
      ceu(g, '#20142a', '#4a3a5a'); estrelas(g, 25, 9); circulo(g, 98, 12, 6, '#f4ecd0'); circulo(g, 96, 11, 6, '#2a1c36');
      R(g, '#2a3a2a', 0, 40, W, 6); R(g, '#2a4a6a', 0, 46, W, 18);
      for (let x = 0; x < W; x += 6) R(g, '#4a6a8a', x + (x % 4), 50 + (x % 3) * 4, 3, 1);
      // névoa
      for (let i = 0; i < 40; i++) R(g, i % 2 ? '#8a50c0' : '#6a3a9a', 70 + ((i * 13) % 50), 34 + ((i * 7) % 12), 4, 1);
      // Youssef jovem (cabelo escuro, colete) e a dama de vermelho
      R(g, '#3a2a1a', 40, 22, 6, 4); R(g, '#e0b090', 41, 25, 4, 4); R(g, '#6a4a2a', 40, 29, 6, 7); R(g, '#2a1a10', 40, 36, 2, 4); R(g, '#2a1a10', 44, 36, 2, 4);
      R(g, '#6a1010', 52, 22, 5, 7); R(g, '#e8c0a0', 53, 25, 4, 4); R(g, '#b01828', 51, 29, 7, 8); R(g, '#8a1020', 50, 37, 9, 3);
      R(g, '#e0b090', 46, 31, 5, 1); // mãos dadas
    },
    // ----- memórias do grupo (Capítulo 2, na fogueira) -----
    // briga na taverna: mesa partida, cinco silhuetas
    grupo(g) {
      ceu(g, '#2a1a10', '#4a2c18'); R(g, '#3a2414', 0, 44, W, 20); for (let x = 0; x < W; x += 12) R(g, '#2a1a0c', x, 44, 1, 20);
      R(g, '#6a4224', 0, 6, W, 3); circulo(g, 20, 20, 4, '#f8a828'); circulo(g, 100, 20, 4, '#f8a828');
      R(g, '#6a4224', 44, 40, 14, 4); R(g, '#6a4224', 62, 42, 14, 4); linha(g, 58, 40, 62, 46, '#3a2414'); // mesa partida
      const sil = (x, h, cor) => { R(g, cor, x, 46 - h, 6, h); circulo(g, x + 3, 44 - h, 3, cor); };
      sil(22, 16, '#1a1010'); sil(36, 12, '#1a1010'); sil(84, 14, '#1a1010'); sil(96, 18, '#1a1010'); sil(70, 10, '#1a1010');
      R(g, '#c8a050', 86, 22, 4, 6); // caneca no ar
      [[52, 30], [60, 26], [68, 32]].forEach(([x, y]) => R(g, '#d8b048', x, y, 2, 2));
    },
    // mosteiro em chamas e o rubi aceso no altar
    rubi(g) {
      ceu(g, '#2a0a0a', '#6a2010'); R(g, '#1a0a0a', 0, 50, W, 14);
      R(g, '#1a0a0a', 30, 22, 60, 30); R(g, '#1a0a0a', 52, 8, 16, 16); for (let y = 0; y < 8; y++) R(g, '#1a0a0a', 60 - y, 8 - y, y * 2 + 1, 1);
      [[34, 30], [78, 26], [46, 18], [86, 36]].forEach(([x, y]) => { R(g, '#f8a828', x, y, 3, 6); R(g, '#ffe070', x + 1, y + 2, 1, 3); });
      for (let i = 0; i < 30; i++) R(g, i % 2 ? '#e86a1a' : '#c83a1a', 20 + ((i * 17) % 80), 50 - ((i * 7) % 10), 2, 3);
      R(g, '#3a2a2a', 54, 40, 12, 10); circulo(g, 60, 38, 4, '#c01020'); circulo(g, 59, 37, 2, '#ff4a5a'); R(g, '#ffd0d0', 58, 36);
      for (let k = 0; k < 6; k++) R(g, '#ff4a5a', 60 + Math.round(Math.cos(k) * 7), 38 + Math.round(Math.sin(k) * 7));
    },
    // bracelete de prata brilhando, com o sol gravado
    bracelete(g) {
      ceu(g, '#101828', '#24304a'); estrelas(g, 20, 5);
      for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2; R(g, '#3a4a6a', 60 + Math.round(Math.cos(a) * 24), 32 + Math.round(Math.sin(a) * 12)); }
      for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2; R(g, k % 3 ? '#c8ccd6' : '#f0f0f8', 60 + Math.round(Math.cos(a) * 18), 32 + Math.round(Math.sin(a) * 8), 2, 2); }
      circulo(g, 60, 24, 4, '#e8d070'); for (let k = 0; k < 8; k++) R(g, '#e8d070', 60 + Math.round(Math.cos(k * 0.785) * 7), 24 + Math.round(Math.sin(k * 0.785) * 7));
      // filhote (Troy) dormindo ao lado
      elipse(g, 96, 52, 8, 4, '#a8743a'); circulo(g, 103, 50, 3, '#a8743a'); R(g, '#6a4220', 104, 47, 2, 3);
    },
    // nevasca, um menino e a mulher de manto de penas de falcão
    freya(g) {
      ceu(g, '#2a3a4a', '#8a9aa8'); R(g, '#dce4ec', 0, 46, W, 18);
      const r = VA.rng(11); for (let i = 0; i < 90; i++) R(g, '#f4f8ff', (r() * W) | 0, (r() * H) | 0);
      R(g, '#4a3020', 40, 44, 6, 6); circulo(g, 43, 42, 3, '#e0b090'); R(g, '#c8a050', 41, 39, 5, 2); // o menino
      for (let y = 18; y < 52; y++) { const w = 3 + Math.round((y - 18) * 0.45); R(g, y % 4 === 0 ? '#8a6a4a' : '#b08a5a', 70 - w, y, w * 2, 1); }
      circulo(g, 70, 15, 4, '#f0d8c0'); R(g, '#f0d070', 66, 11, 9, 3); R(g, '#f0d070', 65, 14, 2, 8); R(g, '#f0d070', 74, 14, 2, 8);
      [[56, 26], [84, 26], [52, 34], [88, 34]].forEach(([x, y]) => linha(g, 70, 24, x, y, '#6a4a2a')); // asas de penas
      R(g, '#ffe070', 69, 22, 2, 2);
    },
    // tempestade, navio afundando e um olho no fundo do mar
    navio(g) {
      ceu(g, '#0a1018', '#1a2a3a'); linha(g, 20, 0, 26, 14, '#e0e8ff'); linha(g, 26, 14, 22, 20, '#e0e8ff');
      R(g, '#1a3a5a', 0, 34, W, 30); for (let x = 0; x < W; x += 7) R(g, '#4a7a9a', x, 34 + (x % 3), 4, 1);
      // navio inclinado
      for (let i = 0; i < 26; i++) R(g, '#3a2414', 60 + i, 32 + Math.round(i * 0.25), 1, 5 - Math.round(i * 0.1));
      linha(g, 72, 32, 66, 8, '#2a1a10'); for (let y = 10; y < 26; y++) R(g, '#d8d0c0', 67 - Math.round((y - 10) * 0.3), y, 7, 1);
      R(g, '#1a1414', 66, 14, 4, 3);
      // olho no fundo
      for (let x = 34; x < 86; x++) { const t = (x - 34) / 52; R(g, '#c8f0ff', x, 54 - Math.round(Math.sin(t * Math.PI) * 4)); R(g, '#c8f0ff', x, 54 + Math.round(Math.sin(t * Math.PI) * 4)); }
      circulo(g, 60, 54, 3, '#40e0d0'); R(g, '#0a1018', 60, 53, 1, 3);
    },
    // túnel de mina, o berrante e um olho roxo no escuro lá no fundo
    berrante(g) {
      ceu(g, '#0a0806', '#1a1410');
      for (let y = 0; y < H; y++) { const w = Math.round(52 - Math.abs(y - 34) * 0.9); if (w > 0) R(g, '#000', 60 - w, y, w * 2, 1); }
      for (let i = 0; i < 6; i++) { const x = 18 + i * 17; R(g, '#5a3a22', x, 12 + i * 2, 3, 46 - i * 4); }
      R(g, '#5a3a22', 14, 10, 92, 3);
      circulo(g, 60, 30, 3, '#8a50c0'); R(g, '#e0c0ff', 60, 29); R(g, '#8a50c0', 55, 30, 2, 1); R(g, '#8a50c0', 64, 30, 2, 1);
      // berrante em primeiro plano
      for (let i = 0; i < 26; i++) { const y = 54 - Math.round(Math.sin(i / 26 * Math.PI) * 6); R(g, i > 20 ? '#e8d8b0' : '#c8a878', 70 + i, y, 2, 2 + Math.round(i / 8)); }
      R(g, '#d8b048', 68, 52, 3, 4);
    },
    // a torre da Laysa sob as estrelas, luneta apontada para o céu
    laysa(g) {
      ceu(g, '#0a0e20', '#2a2a4a'); estrelas(g, 50, 31);
      for (let k = 0; k < 7; k++) linha(g, 14 + k * 4, 8 + (k % 3), 18 + k * 4, 10 + (k % 2), '#c8c0ff'); // constelação
      R(g, '#1a1a24', 0, 54, W, 10); R(g, '#2a3a5a', 0, 58, W, 6);
      R(g, '#4a4a54', 70, 18, 18, 40); R(g, '#5a5a64', 72, 18, 14, 40);
      for (let y = 0; y < 12; y++) R(g, '#2a3a5a', 79 - Math.round(y * 0.9), 6 + y, Math.round(y * 1.8) + 1, 1);
      R(g, '#f2d27a', 76, 26, 5, 6); R(g, '#f2d27a', 74, 40, 5, 6); linha(g, 82, 28, 98, 16, '#c8a050');
      R(g, '#40e0d0', 78, 50, 2, 6);
    },
    // o medalhão da Mão Negra: uma mão negra num disco de prata, com um buraco de fechadura no meio
    medalhao(g) {
      ceu(g, '#120a10', '#2a1420');
      for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; R(g, '#6a3a8a', 60 + Math.round(Math.cos(a) * 27), 32 + Math.round(Math.sin(a) * 27)); }
      circulo(g, 60, 32, 22, '#8a8a94'); circulo(g, 60, 32, 20, '#b8b8c4'); circulo(g, 60, 32, 17, '#9a9aa4');
      R(g, '#0a0608', 53, 30, 14, 13); [0, 3, 6, 9].forEach((dx) => R(g, '#0a0608', 53 + dx, 20 + (dx === 0 || dx === 9 ? 4 : 0), 3, 11)); R(g, '#0a0608', 66, 33, 5, 3);
      circulo(g, 60, 36, 2, '#c01020'); R(g, '#c01020', 59, 37, 3, 4);
      R(g, '#c8a050', 58, 6, 4, 5);
    },
    // um templo de colunas no fundo de um lago, com luz saindo das portas
    templo(g) {
      ceu(g, '#1a2a3a', '#0a1a2a'); R(g, '#2a4a6a', 0, 0, W, 14);
      for (let x = 0; x < W; x += 9) R(g, '#5a8aaa', x + (x % 4), 12, 5, 1);
      for (let y = 14; y < H; y++) R(g, y % 6 === 0 ? '#16283a' : '#122232', 0, y, W, 1);
      R(g, '#3a4a5a', 30, 48, 60, 6); R(g, '#4a5a6a', 34, 22, 52, 4); for (let y = 0; y < 8; y++) R(g, '#4a5a6a', 38 + y * 2, 14 + y, 44 - y * 4, 1);
      [36, 48, 68, 80].forEach((x) => { R(g, '#5a6a7a', x, 26, 4, 22); R(g, '#6a7a8a', x, 26, 1, 22); });
      R(g, '#0a1018', 56, 32, 8, 16); R(g, '#c8f0ff', 58, 36, 4, 12); R(g, '#40e0d0', 59, 38, 2, 8);
      for (let i = 0; i < 12; i++) R(g, '#8ac8e8', 30 + ((i * 13) % 60), 40 - ((i * 7) % 26), 1, 1); // bolhas
      R(g, '#2a3a2a', 10, 52, 12, 10); R(g, '#2a3a2a', 96, 50, 14, 12);
    },
    // a Dama: mulher de névoa com coroa de galhos, sobre a vela negra
    dama(g) {
      ceu(g, '#08040e', '#1a0e22');
      for (let y = 10; y < 58; y++) { const w = Math.round(3 + (y - 10) * 0.42); for (let x = -w; x <= w; x++) if ((x + y) % 3) R(g, y % 5 ? '#6a3a9a' : '#8a50c0', 60 + x + Math.round(Math.sin(y * 0.4) * 2), y); }
      circulo(g, 60, 12, 5, '#a070d0'); R(g, '#e8c0ff', 57, 12, 2, 1); R(g, '#e8c0ff', 62, 12, 2, 1);
      [[52, 2], [56, 0], [60, -1], [64, 0], [68, 2]].forEach(([x, y]) => linha(g, 60, 7, x, y + 2, '#5a4030'));
      R(g, '#2a2630', 48, 56, 24, 8); R(g, '#0e0a10', 58, 50, 4, 7); R(g, '#a050e0', 59, 47, 2, 3);
      for (let i = 0; i < 20; i++) R(g, '#4a2470', (i * 23) % W, 58 + (i % 5), 6, 1);
    },
    // lobo de olhos roxos entre os pinheiros
    lobos(g) {
      ceu(g, '#0a1018', '#1a2a24'); estrelas(g, 18, 21); circulo(g, 100, 10, 5, '#e8e4f0');
      for (let i = 0; i < 7; i++) { const x = i * 19 + 4; for (let y = 10; y < 52; y++) { const w = Math.round((y - 10) * 0.22); R(g, '#0e1e16', x - w, y, w * 2 + 1, 1); } }
      R(g, '#0e1a12', 0, 50, W, 14);
      for (let i = 0; i < 30; i++) R(g, i % 2 ? '#8a50c0' : '#6a3a9a', (i * 11) % W, 48 + (i % 5), 5, 1);
      // lobo de frente
      R(g, '#4a4a58', 52, 30, 16, 16); R(g, '#6a6a78', 54, 30, 12, 10); R(g, '#3a3a48', 52, 24, 4, 7); R(g, '#3a3a48', 64, 24, 4, 7);
      R(g, '#9a9aa8', 57, 38, 6, 6); R(g, '#1a1220', 59, 42, 2, 1);
      R(g, '#e080ff', 55, 33, 3, 2); R(g, '#e080ff', 62, 33, 3, 2); R(g, '#fff', 56, 33); R(g, '#fff', 63, 33);
    },
  };

  // ---------- páginas ----------
  L.ARTES = ARTES; L.ceu = ceu; L.estrelas = estrelas; // usados por lore-cap34.js
  // grupo: 'mundo' (história antes do jogo), 'grupo' (memórias dos heróis), 'lugares'
  L.PAGINAS = {
    panteao: {
      grupo: 'mundo', titulo: 'A Queda do Panteão', arte: 'panteao',
      texto: [
        'Antes de Tryburg ter nome, os deuses do norte governavam o mundo de Valhalla, ligada à terra pela Bifrost, a ponte de arco-íris.',
        'Uma guerra entre eles, que os velhos chamam de Crepúsculo, partiu a ponte ao meio. Valhalla caiu.',
        'Os deuses sumiram. Uns dizem que morreram. Outros dizem que só estão dormindo, esperando alguém que ainda acredite neles.',
      ],
    },
    hugnir: {
      grupo: 'mundo', titulo: 'Hugnir, a Senhora de Baixo', arte: 'hugnir',
      texto: [
        'Quem mais ganhou com isso foi Hugnir, a deusa do mundo dos mortos.',
        'Ela não quis o trono dos deuses. Ela quis que ele ficasse vazio para sempre.',
        'Desde então, ela manda escondida, usando o medo e a névoa. Todo mundo que morre passa por ela. E quem escapa da morte, ela não esquece.',
      ],
    },
    corte: {
      grupo: 'mundo', titulo: 'A Corte da Mão Negra', arte: 'corte',
      texto: [
        'Hugnir escolheu sete seguidores para garantir que os deuses nunca voltem. Eles se chamam a Corte da Mão Negra.',
        'O Pai, o líder, que se esconde entre as pessoas. A Dama, que estraga tudo o que é vivo. O Carrasco, que mata. O Juiz, que decide quem morre. A Criança, forte como um gigante.',
        'E dois que seguravam os outros: o Mediador, que ouvia os dois lados, e a Pacificadora, que não deixava ninguém brigar.',
        'Faz uns trinta anos que esses dois dormem, ninguém sabe por quê. Sem eles, a Corte ficou muito pior.',
      ],
    },
    vanae: {
      grupo: 'mundo', titulo: 'Vanae', arte: 'vanae',
      texto: [
        'O nome deste continente é mais velho que qualquer mapa. Os primeiros que chegaram aqui ouviram esse nome vindo de debaixo da terra.',
        'Vanae é a criatura que dorme debaixo do mundo. Hugnir tira a força dela do sono de Vanae.',
        'Mas a Mão Negra quer acordar Vanae. Se isso acontecer, o mundo antigo acaba, e os deuses nunca mais voltam. Para isso, a Corte precisa de três coisas: uma névoa que fala, uma joia de sangue e o coração do mar.',
      ],
    },
    youssef: {
      grupo: 'mundo', titulo: 'O Youssef de trinta anos atrás', arte: 'youssef',
      texto: [
        'Antes de ter taverna, o Youssef viajava com uma cartógrafa chamada Isadora, sempre de vermelho. Ela desenhou metade dos mapas que existem de Vanae.',
        'Numa noite, na beira do rio, eles viram a Corte reunida. A névoa veio atrás deles. Isadora empurrou o Youssef para o barco e ficou para trás.',
        'O corpo dela nunca apareceu. A névoa não matou a Isadora. Ela levou.',
        'Ele abriu a taverna no lugar mais perto daquele rio que encontrou. "Para sempre. — Y."',
      ],
    },
    // ----- memórias do grupo (contadas na fogueira; {classe} vira o nome do herói) -----
    mem_templario: {
      grupo: 'grupo', titulo: 'O rubi do mosteiro', arte: 'rubi', heroi: 'templario',
      texto: [
        '{templario} era noviço num mosteiro de pedra, no alto de um morro, quando o fogo veio.',
        'Os homens que atearam o fogo tinham as mãos pintadas de preto até o cotovelo. Não roubaram nada. Só queimaram.',
        'Na manhã seguinte, entre as cinzas do altar, só tinha sobrado uma coisa: um rubi, ainda quente.',
        'Desde então ele carrega o rubi. Em noite de lua cheia, a pedra bate devagar, como um coração.',
      ],
    },
    mem_paladina: {
      grupo: 'grupo', titulo: 'O bracelete de prata', arte: 'bracelete', heroi: 'paladina',
      texto: [
        'A mãe de {paladina} era paladina do Sol. Foi para o sul enfrentar uma névoa que comia vilas inteiras e não voltou.',
        'Voltaram dois sobreviventes: o bracelete de prata dela, com o sol gravado, e um filhote tremendo de frio, enrolado na capa.',
        'O filhote era o Troy. O bracelete brilha toda vez que tem algo errado por perto.',
        'Ontem, na ponte, ele brilhou como nunca.',
      ],
    },
    mem_barbaro: {
      grupo: 'grupo', titulo: 'A bênção de Freya', arte: 'freya', heroi: 'barbaro',
      texto: [
        'Com sete anos, {barbaro} se perdeu numa nevasca no norte. Três dias sem fogo.',
        'Na terceira noite, uma mulher de manto de penas de falcão sentou do lado dele e o cobriu com as asas.',
        'Ele acordou na porta da própria aldeia, com uma runa dourada marcada no peito. A runa de Freya.',
        'Desde então ele reza pra ela todo dia. Ela nunca mais apareceu. Mas a runa ainda esquenta quando ele luta.',
      ],
    },
    mem_pirata: {
      grupo: 'grupo', titulo: 'O primeiro navio', arte: 'navio', heroi: 'pirata',
      texto: [
        'O primeiro navio de {pirata} afundou numa tempestade que apareceu do nada, num dia de céu limpo.',
        'Afundando, ele viu lá embaixo um olho, do tamanho do navio, se abrir e olhar direto para ele.',
        'Uma voz disse o nome dele. Depois o mar o cuspiu na praia, sozinho, segurando o leme.',
        'Ele jurou que ia ter outro navio. E nunca contou do olho para ninguém. Até hoje.',
      ],
    },
    mem_anao: {
      grupo: 'grupo', titulo: 'O berrante do clã', arte: 'berrante', heroi: 'anao',
      texto: [
        'O berrante de {anao} era do avô dele. Quando ele toca, qualquer anão do clã ouve, até do outro lado do vale.',
        'O avô tocou o berrante uma única vez: no dia em que o clã cavou fundo demais e encontrou um túnel que ninguém tinha cavado.',
        'Lá no fundo, uma coisa enorme estava dormindo. Ela respirava. A mina inteira tremia junto.',
        'O clã fechou a mina com pedra e ferro e nunca mais falou disso. Agora ele acha que sabe o nome daquela coisa: Vanae.',
      ],
    },
    mem_grupo: {
      grupo: 'grupo', titulo: 'Como o grupo se conheceu', arte: 'grupo',
      texto: [
        'Seis anos atrás, numa noite de chuva, a taverna do Youssef estava cheia de estranhos.',
        'O {pirata} devia dinheiro pra metade do salão. O {barbaro} quebrou uma mesa na cabeça de um cobrador. O {anao} apostou na briga.',
        'A {paladina} tentou separar e levou uma caneca na testa. O {templario} passou a noite curando todo mundo, inclusive quem começou.',
        'O Youssef fez os cinco pagarem o prejuízo trabalhando um mês na taverna. No fim do mês, ninguém quis ir embora.',
      ],
    },
    laysa: {
      grupo: 'mundo', titulo: 'Laysa, a aprendiz', arte: 'laysa',
      texto: [
        'Laysa cresceu em Riverwood olhando as estrelas da janela de uma cartógrafa que vinha de passagem: Isadora.',
        'Isadora a ensinou a ler mapas, runas e o céu. Depois sumiu, e Laysa herdou a torre e tudo o que tinha dentro.',
        'Faz trinta anos que ela estuda a Mão Negra, esperando o dia em que eles voltariam. Esse dia chegou.',
      ],
    },
    medalhao: {
      grupo: 'mundo', titulo: 'O medalhão da Dama', arte: 'medalhao',
      texto: [
        'Cada membro da Corte da Mão Negra carrega um medalhão. O de vocês é da Dama, a que estraga tudo o que é vivo.',
        'O medalhão chama a dona de volta. É por isso que os lobos foram direto na mochila de vocês.',
        'No meio da mão há um buraco do tamanho de uma joia. Laysa diz que ali se encaixa uma joia de sangue.',
      ],
    },
    templo: {
      grupo: 'mundo', titulo: 'O templo afundado', arte: 'templo',
      texto: [
        'Nos papéis de Isadora há um mapa de um templo no fundo do Lago Espelho, ao norte de Riverwood, de antes de a água cobrir tudo.',
        'Foi construído para Vanae, quando os primeiros povos ainda rezavam para o que dormia debaixo da terra.',
        'Lá dentro há um altar com três encaixes: um para a névoa, um para a joia de sangue e um para o coração do mar.',
      ],
    },
    dama: {
      grupo: 'mundo', titulo: 'A Dama', arte: 'dama',
      texto: [
        'A Dama é a mais antiga da Corte depois do Pai. Ela não tem corpo: entra em coisas vivas e manda nelas.',
        'Na Toca do Alfa, ela usava o lobo-chefe da matilha. Quando o Alfa caiu, ela fugiu para dentro de uma vela negra. Era a vela que prendia ela ali.',
        'Antes de sumir, ela sentiu o rubi. "Guardem bem os dois pra mim. Eu volto pra buscar."',
      ],
    },
    lobos: {
      grupo: 'lugares', titulo: 'Lobos da Névoa', arte: 'lobos',
      texto: [
        'Lobos comuns da floresta de Riverwood, controlados pela névoa da Mão Negra. Os olhos ficam roxos e eles não sentem medo nem dor.',
        'Antes de atacar, eles se abaixam e tremem. É o aviso. Saia da frente ou se abaixe ({agachar}).',
        'Quando perdem a luta, a névoa sai do corpo e o lobo fica livre. Alguém está mandando neles, de algum lugar ao norte.',
      ],
    },
  };
  // {templario}, {paladina}... viram o nome do herói (o seu nome, se for a sua classe); {nome} vira o seu nome
  L.nomes = function (t) {
    const est = VA.estado;
    return VA.controles.texto(t).replace(/\{nome\}/g, est.nome).replace(/\{(templario|paladina|barbaro|pirata|anao)\}/g, (_, c) => (c === est.classe ? est.nome : VA.CLASSES[c].curto));
  };

  // ---------- estado ----------
  const lista = () => { const est = VA.estado; if (!est.lore) est.lore = []; return est.lore; };
  L.tem = (id) => lista().includes(id);
  L.liberar = function (id, silencioso) {
    if (!L.PAGINAS[id] || L.tem(id)) return;
    lista().push(id);
    if (!silencioso && VA.ui.aviso) VA.ui.aviso('Nova página no Diário: ' + L.PAGINAS[id].titulo);
    VA.salvar();
  };

  function desenharArte(canvas, id) {
    const g = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    g.clearRect(0, 0, W, H);
    const fn = ARTES[L.PAGINAS[id].arte];
    try { if (fn) fn(g); } catch (e) { console.error('[VANAE] arte da página', id, e); }
  }

  // ---------- telas narradas (tela cheia, Enter/F/clique avança) ----------
  // narrador: { nome, cor } aparece em cima do texto ("Youssef conta...")
  L.narrar = function (ids, narrador) {
    return new Promise((fim) => {
      const el = document.getElementById('narracao');
      const arte = document.getElementById('narr-arte');
      const titulo = document.getElementById('narr-titulo');
      const texto = document.getElementById('narr-texto');
      const quem = document.getElementById('narr-quem');
      const passo = document.getElementById('narr-passo');
      let i = 0, p = 0;
      VA.ui.ocupado = true;
      el.classList.remove('oculto');
      quem.textContent = narrador || '';
      const mostrar = () => {
        const pg = L.PAGINAS[ids[i]];
        if (p === 0) {
          desenharArte(arte, ids[i]);
          titulo.textContent = pg.titulo;
          VA.sfx('narracao');
          el.classList.remove('troca'); void el.offsetWidth; el.classList.add('troca');
          L.liberar(ids[i], true);
        }
        texto.textContent = L.nomes(pg.texto[p]);
        texto.classList.remove('entra'); void texto.offsetWidth; texto.classList.add('entra');
        passo.textContent = `${i + 1}/${ids.length}`;
      };
      const avancar = () => {
        VA.sfx('avancar');
        const pg = L.PAGINAS[ids[i]];
        if (p < pg.texto.length - 1) p++;
        else if (i < ids.length - 1) { i++; p = 0; }
        else return fechar();
        mostrar();
      };
      const tecla = (e) => {
        const k = e.key.toLowerCase();
        if (k === 'enter' || k === 'f' || k === ' ') { e.preventDefault(); e.stopPropagation(); avancar(); }
      };
      const clique = () => avancar();
      function fechar() {
        window.removeEventListener('keydown', tecla, true);
        el.removeEventListener('click', clique);
        el.classList.add('oculto');
        VA.ui.ocupado = false;
        VA.ui.fechouEm = performance.now();
        if (VA.ui.aviso) VA.ui.aviso(VA.controles.texto('Páginas novas no Diário ({pausa} → Diário)'));
        fim();
      }
      window.addEventListener('keydown', tecla, true);
      el.addEventListener('click', clique);
      mostrar();
    });
  };

  // ---------- aba "Diário" do menu de pausa ----------
  const GRUPOS = [['mundo', 'O que veio antes'], ['grupo', 'Memórias do grupo'], ['lugares', 'Lugares e criaturas']];
  L.renderDiario = function () {
    const lado = document.getElementById('diario-lista');
    const pagina = document.getElementById('diario-pagina');
    if (!lado) return;
    lado.innerHTML = '';
    const tem = lista();
    let primeira = null;
    GRUPOS.forEach(([g, nome]) => {
      const ids = Object.keys(L.PAGINAS).filter((id) => L.PAGINAS[id].grupo === g);
      if (!ids.length) return;
      const h = document.createElement('h5'); h.textContent = nome; lado.appendChild(h);
      ids.forEach((id) => {
        const b = document.createElement('button');
        const ok = tem.includes(id);
        b.textContent = ok ? L.PAGINAS[id].titulo : '??? (página em branco)';
        b.disabled = !ok;
        b.dataset.id = id;
        if (ok) { b.onclick = () => abrir(id); if (!primeira) primeira = id; }
        lado.appendChild(b);
      });
    });
    function abrir(id) {
      lado.querySelectorAll('button').forEach((b) => b.classList.toggle('ativa', b.dataset.id === id));
      const pg = L.PAGINAS[id];
      pagina.innerHTML = '';
      const c = document.createElement('canvas'); desenharArte(c, id); pagina.appendChild(c);
      const t = document.createElement('h4'); t.textContent = pg.titulo; pagina.appendChild(t);
      pg.texto.forEach((par) => { const p = document.createElement('p'); p.textContent = L.nomes(par); pagina.appendChild(p); });
    }
    if (primeira) abrir(primeira);
    else pagina.innerHTML = '<p class="diario-vazio">O diário ainda está em branco. As páginas aparecem conforme a história avança.</p>';
  };
})();
