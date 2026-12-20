// VANAE - cabeça de dragão de frente e portas dos quartos, desenhadas por código.
// arte.js chama VA.quartosRetos() depois de montar os móveis do PixelLab.
(function () {
  const { R, obj, tom, tela } = VA.desenho;
  const K = '#140a0c', M1 = '#c8783a', M2 = '#a05a28', M3 = '#7c4018', M4 = '#54280f', M5 = '#341608';
  const F1 = '#c0c4cc', F2 = '#80848e', F3 = '#4c4e58', F4 = '#2c2d34';
  const O1 = '#ffe08a', O2 = '#d8a838', O3 = '#8a6018';

  // ---------- cabeça de dragão: metade esquerda, espelhada para ficar reta ----------
  const DRAGAO = [
    '....KKKKKKKKKKK',
    '...KmWWWWWWWWWW',
    '.KKKmWwwwwwwwww',
    '.KHKmWwwwwwwwww',
    '.KHHKWwwwwwwwKK',
    '.KhHHKwwwwwKKLL',
    '..KhHHKwwKKLLGl',
    '..KhhHHKKLLGGGl',
    '...KhhHKLLGGGGl',
    '.KK.KhKLLGGGGGL',
    'KLLKKKLGGGGGGGL',
    'KGLLKLKKKKGGGGL',
    'KDGGLLKYYYKKGGL',
    '.KDGGLGKYPYKGGL',
    '.KDDGGGGKKKGGGL',
    '..KKDDGGGGGGGLl',
    '...KKDGGGGGGLLl',
    '...KmKDGGGGLLLL',
    '...KmKDDGGGLGGG',
    '...KwmKDGGLLGGG',
    '....KmKDGGLKKGG',
    '....KmKDGGGKKGG',
    '.....KKDDGGGGGG',
    '......KDKKKKDDD',
    '......KKTTRKKKK',
    '.......KKTRRRRR',
    '.......KDKKTRTR',
    '........KDDKKKK',
    '.........KKDDDD',
    '...........KKKK',
  ];
  const TINTAS = {
    K, W: M2, w: M3, m: M4, H: '#f4ecd0', h: '#b8a478', l: '#b4e060', L: '#84c83c', G: '#4c9630', D: '#2c6428',
    Y: '#ffd83a', P: '#2a0808', R: '#b02430', T: '#fff8e8',
  };
  const dragao = () => obj(30, DRAGAO.length, (g) => {
    DRAGAO.forEach((linha, y) => [...linha].forEach((ch, x) => {
      if (!TINTAS[ch]) return;
      R(g, TINTAS[ch], x, y); R(g, TINTAS[ch], 29 - x, y);
    }));
  }, true);

  // ---------- portas dos quartos: duas folhas em arco, com vitral na cor do dono ----------
  // quadro 0 = fechada ... 3 = aberta. As folhas encolhem para o batente, como se girassem.
  const VITRAL = { templario: '#d03a3a', youssef: '#a05ad0', paladina: '#4a8ae8', barbaro: '#e09a48', pirata: '#d04a78', anao: '#5ab85a' };
  const LF = 15; // largura de cada folha fechada
  function folha(cor, h) {
    const { c, g } = tela(LF, h);
    R(g, M3, 0, 0, LF, h);
    for (let x = 0; x < LF; x += 5) { R(g, M2, x, 0, 3, h); R(g, M1, x, 0, 1, h); R(g, M5, x + 4, 0, 1, h); }
    // vitral
    R(g, K, 4, 7, 7, 8); R(g, cor, 5, 8, 5, 6); R(g, tom(cor, 1.45), 5, 8, 2, 2); R(g, tom(cor, 0.65), 8, 12, 2, 2);
    R(g, F4, 7, 8, 1, 6); R(g, F4, 5, 11, 5, 1);
    // cintas de ferro com rebites
    [h - 12, h - 4].forEach((y) => { R(g, F3, 0, y, LF, 2); R(g, F2, 0, y, LF, 1); [2, 7, 12].forEach((x) => R(g, F1, x, y)); });
    // argola dourada, do lado em que as folhas se encontram
    R(g, K, 11, h - 10, 4, 5); R(g, O2, 12, h - 9, 2, 3); R(g, O1, 12, h - 9, 2, 1);
    R(g, K, LF - 1, 0, 1, h);
    return c;
  }
  function porta(cor, quadro) {
    const W = 38, H = 34, h = H - 4, larg = [15, 11, 6, 3][quadro], luz = [0, 0.15, 0.35, 0.5][quadro];
    const f = folha(cor, h);
    return obj(W, H, (g) => {
      g.imageSmoothingEnabled = false;
      const lado = () => {
        g.drawImage(f, 0, 0, LF, h, 4, 4, larg, h);
        if (luz) { g.fillStyle = `rgba(16,6,10,${luz})`; g.fillRect(4, 4, larg, h); }
        if (quadro) R(g, K, 4 + larg, 4, 1, h);
      };
      lado();
      g.save(); g.translate(W, 0); g.scale(-1, 1); lado(); g.restore();
      // cantos do arco
      [[4, 5], [5, 3], [6, 2], [7, 1], [8, 1]].forEach(([y, w]) => { [4, W - 4 - w].forEach((x) => R(g, M4, x, y, w, 1)); });
      [[4, 9], [5, 7], [6, 6], [7, 5], [8, 5]].forEach(([y, x]) => { R(g, K, x, y); R(g, K, W - 1 - x, y); });
      // batente
      R(g, K, 0, 1, W, 4); R(g, K, 2, 0, W - 4, 1); R(g, K, 0, 4, 4, H - 4); R(g, K, W - 4, 4, 4, H - 4);
      R(g, M1, 2, 1, W - 4, 1); R(g, M2, 1, 2, W - 2, 2);
      [1, W - 3].forEach((x) => { R(g, M2, x, 4, 2, H - 5); R(g, M1, x, 4, 1, H - 5); R(g, F3, x, H - 4, 2, 3); });
      // pedra dourada no meio do arco
      R(g, K, 16, 0, 6, 6); R(g, O2, 17, 1, 4, 4); R(g, O1, 17, 1, 4, 1); R(g, cor, 18, 2, 2, 2);
    }, true);
  }

  VA.quartosRetos = function () {
    const o = { cabeca_dragao: dragao() };
    for (const dono in VITRAL) for (let i = 0; i < 4; i++) o[`portaq_${dono}_${i}`] = porta(VITRAL[dono], i);
    return o;
  };
})();
