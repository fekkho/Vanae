// TROY, LOBOS E OUTROS INIMIGOS no estilo novo, desenhados pixel por pixel no tamanho do jogo.
// (o Carrasco não está aqui: ele continua em js/arte-reino.js, do jeito que o Felipe gostou)
//
// Para mudar cores: PELOS, logo abaixo.
(() => {
  const VA = window.VA, { R, tela, contorno } = VA.desenho;
  const novo = () => true;

  // letras: A B C D pelo (claro → escuro) · S s mancha escura do dorso · L M pelo claro do peito e focinho
  //         E olho · W branco · N nariz · O boca · R r língua ou coleira · Y medalha
  const PELOS = {
    troy: { A: '#eeb268', B: '#cc8640', C: '#9c5c2a', D: '#6c3a1c', S: '#5c3a2a', s: '#3e2620', L: '#fbe8c4', M: '#d8b484', E: '#24161a', W: '#ffffff', N: '#241620', O: '#5a2a28', R: '#c83c40', r: '#8a2430', Y: '#f4c84c' },
    lobo: { A: '#a4a8bc', B: '#777b94', C: '#51546e', D: '#34364c', S: '#5e6078', s: '#40425a', L: '#d4d6e2', M: '#a0a2b8', E: '#e254ff', W: '#ffffff', N: '#1c1626', O: '#2a1a2a', R: '#c84c60', r: '#8a2c44', Y: '#f0d0ff' },
    lobo_alfa: { A: '#7a6a9c', B: '#4a3f64', C: '#322a48', D: '#201a32', S: '#8a5cc0', s: '#5a3a88', L: '#7c7094', M: '#574c70', E: '#ff78ff', W: '#ffffff', N: '#120c1a', O: '#1c0e20', R: '#d0486c', r: '#84284a', Y: '#ffd0ff' },
  };
  const num = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const BORDA = num('#1a1220');

  // junta os desenhos num quadro e passa o contorno de 1 pixel
  function compor(w, h, cores, fn, virar) {
    const px = new Array(w * h).fill(null), { c, g } = tela(w, h);
    const carimbo = (mapa, x0, y0, tons = cores, desvio) => mapa.forEach((l, j) => { const d = desvio ? desvio(j) : 0; for (let i = 0; i < l.length; i++) { const x = x0 + i + d, y = y0 + j; if (l[i] !== '.' && x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = tons[l[i]]; } });
    fn(carimbo);
    const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let k = px[y * w + x];
      if (!k && ((x && px[y * w + x - 1]) || (x < w - 1 && px[y * w + x + 1]) || (y && px[(y - 1) * w + x]) || (y < h - 1 && px[(y + 1) * w + x]))) k = BORDA;
      if (!k) continue;
      const o = (y * w + (virar ? w - 1 - x : x)) * 4; im.data[o] = k[0]; im.data[o + 1] = k[1]; im.data[o + 2] = k[2]; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c;
  }

  // ---------- desenhos: LOBO ----------
  const LOBO = {
    w: 38, h: 26, chao: 24, wf: 20, hf: 27, passo: 3,
    tronco: [9, 8, [
      '...AAABBAAABB...',
      '..ABBBSBBSBBBBB.',
      '.ABBSBBBSBBBBBBB',
      'ABBBBBBBBBBCBBCB',
      'BBBBCBBBBBBBBCBB',
      'BBBCCBBCBBCBBBCB',
      'CBBCCCCMMMCCBCCC',
      '.CCC...MMLMCCCC.',
      '..C.......MCC...']],
    crina: [18, 6, ['.S.S...', 'SsSsS..', '.sSsSs.', '..s.sSs']], // só o Alfa
    cabeca: { x: 21, y: 2,
      normal: ['..C..C.......', '..CD.CB......', '..CDBBBA.....', '.ABBBBBBA....', 'ABBBBDEBBAA..', 'BBCBBBBBLLLNN', 'BBBCBBLLLLLM.', 'BCBBCMMOOOO..', 'BBCBCCMM.....', '.CBBCCC......', '..CCC........'],
      aberta: ['.C..C........', '.CDC.CB......', '..CDBBBAA....', '.ABBBDEBBLLNN', 'ABBBBBBBLLLL.', 'BBCBBBLWOWOW.', 'BBBCBMOORR...', 'BCBBCCMORRR..', 'BBCBCCMLWMW..', '.CBBCCCMM....', '..CCC........'],
      dormindo: ['..C..C.......', '..CD.CB......', '..CDBBBA.....', '.ABBBBBBA....', 'ABBBBDDBBAA..', 'BBCBBBBBLLLNN', 'BBBCBBLLLLLM.', 'BCBBCMMOOOO..', '.CBCCCMM.....'],
      uivo: ['.........NL..', '........LLOL.', '........LOLM.', '.......BLLM..', '.CC...BBLM...', '..DC.BDBBM...', '..CBBBEBC....', '.ABBBBBBC....', 'ABBCBBBCC....', 'BBBBCBBC.....', 'BBCBBCCC.....', '.CBBCCC......', '..CCC........'],
    },
    rabo: { x: 3, y: 9, normal: ['.....AB', '...AABB', '..ABBC.', '.ABBC..', '.ABC...', 'ABCC...', 'MLC....', '.M.....'], reto: ['', 'MLABBBB', '.MLBBCC', '...CC..'] },
    frente: ['BBBC', 'BBC.', 'BBC.', '.BC.', '.BC.', '.BM.', '.LLM'], pf: 21,
    tras: ['ABBBC', '.BBBC', '.BBC.', 'BBC..', 'BC...', '.BM..', '.LLM.'], pt: 10, yPerna: 17, junta: 3,
    // de frente e de costas: 14 de largura
    cara: { x: 4, y: 3,
      normal: ['.CC......CC.', '.CDC....CDC.', '.CDBAAAABDC.', '.BBBABBABBC.', 'ABBBBBBBBBBC', 'ABDEBBBBEDBC', 'BBBBLLLLBBBC', 'ABBLLNNLLBBC', '.BBLMOOMLBC.', '..BMLLLLMC..'],
      aberta: ['.CC......CC.', '.CDC....CDC.', '.CDBAAAABDC.', '.BBBABBABBC.', 'ABDEBBBBEDBC', 'ABBBLLLLBBBC', 'BBBLLNNLLBBC', 'ABBWOOOOWBBC', '.BBMORROMBC.', '..BWORROWC..', '...MLLLLM...'],
      dormindo: ['.CC......CC.', '.CDC....CDC.', '.CDBAAAABDC.', '.BBBABBABBC.', 'ABBBBBBBBBBC', 'ABDDBBBBDDBC', 'BBBBLLLLBBBC', 'ABBLLNNLLBBC', '.BBLMOOMLBC.', '..BMLLLLMC..'],
      uivo: ['.....NN.....', '....LOOL....', '....LOOL....', '...BLRRLB...', '..CBLLLLBC..', '.CBBLLLLBBC.', '.DBBLLLLBBD.', 'ABBBLLLLBBBC', 'ABBBBLLBBBBC', '.BBBBLLBBBC.'],
      costas: ['.CC......CC.', '.CBC....CBC.', '.CBBAAAABBC.', '.ABBBBBBBBC.', 'ABBBCBBCBBBC', '.BBCBBBBCBC.', '..BBCBBCBC..'],
    },
    peito: [4, 12, ['.ABBLLLLBBC.', 'ABBBLLLLBBBC', 'BBCBLLLLBCBC', 'BBBBMLLMBBCC', 'CBBCBMMBCBCC', '.CBBC..CBBC.']],
    garupa: [4, 9, ['..ABBBBBBC..', '.ABBSBBSBBC.', 'ABBBBBBBBBBC', 'ABBSBBBBSBBC', 'BBBBBBBBBBBC', 'BBBBBBBBBBCC', 'BBCBBBBBBCBC', 'CBBCBBBBCBCC', '.CBBC..CBCC.']],
    raboC: [8, 11, ['DSSD', 'DSSD', 'DSsD', 'DSsD', 'DLMD', '.LM.', '.M..']], raboF: [14, 6, ['.AB.', 'ABC.', 'BBC.', 'BC..', 'C...']],
    pata: ['BBC', 'BBC', 'BBC', 'BBC', 'BBM', 'LLM'], pe: 5, pd: 12,
  };

  // ---------- desenhos: TROY, um cão adulto de porte médio, de focinho comprido e orelhas dobradas ----------
  // olho = 1 pixel escuro (E), sem branco: com branco ele parecia vesgo
  const TROY = {
    w: 24, h: 17, chao: 16, wf: 14, hf: 18, passo: 2,
    tronco: [5, 8, [
      '.SSSSSSBBB',
      'BSSsSSBBBB',
      'BBSBBBBBLL',
      'CBBBBBCBLM',
      '.CC.MLLCC.']],
    cabeca: { x: 12, y: 3,
      normal: ['.SS.C....', 'SSsBBA...', 'SsBBBBB..', '.sBBEBLLN', '.BBBLLLLM', '.CBBMOO..', '.RRRYr...'],
    },
    rabo: { x: 2, y: 4, normal: ['.LB.', 'LBC.', 'SBC.', '.SSB', '..SS'], reto: ['', '', '', 'LBS..', '.LBSS'] },
    frente: ['BBC', '.BC', '.BM', '.LL'], pf: 10,
    tras: ['BBBC', '.BBC', '.BM.', '.LL.'], pt: 4, yPerna: 12, junta: 1,
    cara: { x: 3, y: 1,
      normal: ['.SBAABS.', 'SSBLLBSS', 'SBELLEBS', 's.BLLB.s', '..LNNL..', '..MOOM..'],
      costas: ['.SBBBBS.', 'SSBBBBSS', 'SBBBBBBS', 'sBBCCBBs', '..CBBC..'],
    },
    peito: [4, 10, ['RRYYRr', 'BBLLBC', 'BLLLLC', 'CBLLBC']],
    garupa: [3, 7, ['.RRRRRr.', 'BSSSSSSC', 'BSSssSSC', 'BBSSSSBC', 'CBBCCBCC']],
    raboC: [6, 5, ['LL', 'LB', 'BS', 'SS']], raboF: [10, 5, ['.L', 'LB', 'BS']],
    pata: ['BC', 'BC', 'LL'], pe: 4, pd: 8,
  };
  // ---------- quadros ----------
  function quadrupede(M, tons, alfa) {
    const claro = {}, longe = {};
    for (const k in tons) { claro[k] = num(tons[k]); longe[k] = claro[k].map((v) => Math.round(v * 0.68)); }
    const cab = (t) => M.cabeca[t] || M.cabeca.normal, cara = (t) => M.cara[t] || M.cara.normal;
    // p: dy corpo · cx, cy cabeça · t qual cabeça · rabo · pernas [frente perto, trás perto, frente longe, trás longe] · corte: quanto as pernas dobram
    const lado = (p, virar) => compor(M.w, M.h, claro, (c) => {
      const dy = p.dy || 0, P = p.pernas || [[0, 0], [0, 0], [0, 0], [0, 0]];
      // a coxa nasce dentro do corpo e acompanha ele (dy); a pata fica no chão ou sobe. O meio estica ou encolhe entre as duas pontas
      const perna = (m, x, [dx, sobe], cor) => {
        const topo = M.yPerna - (M.junta || 0) + dy, fim = M.yPerna + m.length - 1 + sobe, n = Math.max(3, fim - topo + 1), L = m.length, q = [];
        for (let k = 0; k < n; k++) q.push(k >= n - 2 ? m[L - (n - k)] : m[Math.min(L - 3, Math.floor((k * (L - 2)) / (n - 2)))]);
        c(q, x, fim - n + 1, cor, (j) => Math.round((dx * j) / (n - 1)));
      };
      perna(M.tras, M.pt + 2, P[3], longe); perna(M.frente, M.pf + 2, P[2], longe);
      const r = M.rabo[p.rabo || 'normal']; c(r, M.rabo.x, M.rabo.y + dy + (p.ry || 0));
      perna(M.tras, M.pt, P[1], claro); perna(M.frente, M.pf, P[0], claro);
      const [tx, ty, t] = M.tronco; c(t, tx, ty + dy);
      c(cab(p.t), M.cabeca.x + (p.cx || 0), M.cabeca.y + dy + (p.cy || 0));
      if (alfa) c(M.crina[2], M.crina[0] + (p.cx || 0), M.crina[1] + dy);
    }, virar);
    const frente = (p) => compor(M.wf, M.hf, claro, (c) => {
      const dy = p.dy || 0, P = p.pernas || [0, 0], corte = p.corte || 0;
      c(M.raboF[2], M.raboF[0] + (p.rx || 0), M.raboF[1] + dy);
      const pe = M.pata.slice(corte), base = M.hf - 2 - M.pata.length + 1 + corte;
      c(pe, M.pe, base + P[0]); c(pe, M.pd, base + P[1]);
      const topo = base - corte; c(M.peito[2], M.peito[0], topo - M.peito[2].length + 1 + dy);
      const f = cara(p.t); c(f, M.cara.x, topo - M.peito[2].length + 1 + dy - f.length + (M === LOBO ? 2 : 0) + (p.cy || 0));
    });
    const costas = (p) => compor(M.wf, M.hf, claro, (c) => {
      const dy = p.dy || 0, P = p.pernas || [0, 0], corte = p.corte || 0, pe = M.pata.slice(corte), base = M.hf - 2 - M.pata.length + 1 + corte, topo = base - corte, G = M.garupa[2];
      c(pe, M.pe, base + P[0]); c(pe, M.pd, base + P[1]);
      const yg = topo - G.length + 1 + dy; const f = M.cara.costas;
      c(f, M.cara.x, yg - f.length + 2 + (p.cy || 0)); c(G, M.garupa[0], yg);
      c(M.raboC[2], M.raboC[0] + (p.rx || 0), yg + (M === LOBO ? 2 : -1));
    });
    return { lado, frente, costas };
  }
  const TAU = Math.PI * 2;
  const pe = (a, P, sobe) => [Math.round(P * Math.cos(a)), -Math.round(sobe * Math.max(0, -Math.sin(a)))];
  const andar = (M, i, n) => { const a = (i / n) * TAU, p = M.passo; return { pernas: [pe(a, p, 2), pe(a + Math.PI, p, 2), pe(a + Math.PI, p, 2), pe(a, p, 2)], dy: Math.abs(Math.sin(a)) > 0.8 ? -1 : 0, cy: Math.sin(a) > 0.5 ? 1 : 0 }; };
  const correr = (M, i, n) => { const a = (i / n) * TAU, p = M.passo + 2; return { pernas: [pe(a, p, 3), pe(a + 2.4, p, 3), pe(a + 0.5, p, 3), pe(a + 2.9, p, 3)], dy: Math.round(-1.4 * Math.max(0, Math.sin(a + 0.6))), cx: Math.cos(a) > 0 ? 1 : 0, cy: 1, rabo: 'reto' }; };
  const reto = (i, n, forte) => { const s = Math.sin((i / n) * TAU); return { pernas: [-Math.round((forte ? 3 : 2) * Math.max(0, s)), -Math.round((forte ? 3 : 2) * Math.max(0, -s))], dy: Math.abs(s) > 0.6 ? -1 : 0, rx: 0 }; };

  function bichoQuadros(o, tex, M, tons, n, alfa) {
    const q = quadrupede(M, tons, alfa);
    const por = (anim, i, pl, pf) => { o[`${tex}|d|${anim}|${i}`] = q.lado(pl); o[`${tex}|e|${anim}|${i}`] = q.lado(pl, true); o[`${tex}|b|${anim}|${i}`] = q.frente(pf || pl); o[`${tex}|c|${anim}|${i}`] = q.costas(pf || pl); };
    por('parado', 0, {}, {});
    for (let i = 0; i < n; i++) { por('andar', i, andar(M, i, n), reto(i, n)); por('correr', i, correr(M, i, n), reto(i, n, true)); }
    o[tex + '_0'] = o[`${tex}|d|parado|0`]; o[tex + '_1'] = o[`${tex}|d|andar|1`];
    return por;
  }

  function lobos(o) {
    if (!novo('lobos')) return false;
    for (const tex of ['lobo', 'lobo_alfa']) {
      const por = bichoQuadros(o, tex, LOBO, PELOS[tex], 5, tex === 'lobo_alfa');
      const Z = [0, 0];
      // morder: encolhe, abre a boca, salta com tudo, fecha, volta
      [[{ dy: 1, cx: -2, cy: 2, corte: 1, rabo: 'reto' }, { dy: 1, cy: 1, corte: 1 }], [{ dy: 2, cx: -2, cy: 1, t: 'aberta', corte: 2, rabo: 'reto' }, { dy: 1, t: 'aberta', corte: 1 }],
        [{ dy: -1, cx: 2, cy: 1, t: 'aberta', rabo: 'reto', pernas: [[6, -3], [-5, 0], [5, -2], [-4, 0]] }, { dy: -2, t: 'aberta', cy: 1, pernas: [-3, -2] }], [{ dy: -1, cx: 2, cy: 2, rabo: 'reto', pernas: [[5, -1], [-4, 0], [4, 0], [-3, 0]] }, { dy: 0, cy: 2, pernas: [-1, 0] }], [{ dy: 1, cy: 1, corte: 1, pernas: [[2, 0], [-1, 0], [1, 0], Z] }, { cy: 1 }]]
        .forEach(([l, f], i) => por('morder', i, l, f));
      [[{ cy: 1 }, { cy: 1 }], [{ cy: -1 }, { cy: -1 }], [{ t: 'uivo', cy: -1, rabo: 'reto' }, { t: 'uivo', cy: -1 }], [{ t: 'uivo', cy: -1, cx: -1, rabo: 'reto' }, { t: 'uivo', cy: -1 }]].forEach(([l, f], i) => por('uivar', i, l, f));
      [[{ dy: 2, cy: 1, corte: 2 }, { dy: 1, cy: 1, corte: 1 }], [{ dy: 4, cy: 2, corte: 4, t: 'dormindo' }, { dy: 3, cy: 1, corte: 3, t: 'dormindo' }], [{ dy: 6, cy: 3, corte: 5, t: 'dormindo', ry: 1 }, { dy: 4, cy: 2, corte: 4, t: 'dormindo' }], [{ dy: 6, cy: 6, cx: 1, corte: 6, t: 'dormindo', ry: 2 }, { dy: 5, cy: 3, corte: 5, t: 'dormindo' }]].forEach(([l, f], i) => por('cair', i, l, f));
    }
    return true;
  }
  function troy(o) {
    if (!novo('troy')) return false;
    bichoQuadros(o, 'troy', TROY, PELOS.troy, 8);
    // parado ele abana o rabo
    const q = quadrupede(TROY, PELOS.troy);
    o['troy|d|parado|1'] = q.lado({ ry: 1 }); o['troy|e|parado|1'] = q.lado({ ry: 1 }, true); o['troy|b|parado|1'] = q.frente({ rx: 1 }); o['troy|c|parado|1'] = q.costas({ rx: 2 });
    VA.TROY_QUADROS = 8;
    return true;
  }

  // ---------- inimigos de pedra: blocos com faces chapadas, cada um com o seu contorno ----------
  const PED = ['#c4dcd0', '#8fb4ae', '#66908f', '#476c74', '#304d58'], TRACO = '#1a303a';
  const MUSGO = ['#b4dc6c', '#74b850', '#458c46', '#2a603c'];
  function rocha(g, x, y, w, h, o = {}) {
    x = Math.round(x); y = Math.round(y); const r = o.r === undefined ? Math.max(1, Math.round(Math.min(w, h) * 0.24)) : o.r, P = o.p || PED;
    const falta = (j) => { const k = Math.min(j, h - 1 - j); return k < r ? Math.round((r - k) * (j < h / 2 ? 0.9 : 0.7)) : 0; };
    for (let j = -1; j <= h; j++) { const a = falta(Math.max(0, Math.min(h - 1, j))) + (j < 0 || j >= h ? 1 : 0); R(g, TRACO, x - 1 + a, y + j, w + 2 - 2 * a, 1); }
    const topo = Math.max(2, Math.round(h * 0.26)), dir = Math.max(1, Math.round(w * 0.2)), pe = Math.max(1, Math.round(h * 0.2));
    for (let j = 0; j < h; j++) {
      const a = falta(j), L = w - 2 * a;
      R(g, j < topo ? P[1] : j >= h - pe ? P[3] : P[2], x + a, y + j, L, 1);
      if (j < topo) R(g, P[0], x + a, y + j, Math.max(1, Math.round(L * (0.62 - j * 0.09))), 1);
      else if (j < h - pe) R(g, P[1], x + a, y + j, Math.max(1, Math.round(w * 0.12)), 1);
      R(g, j < topo ? P[2] : j >= h - pe ? P[4] : P[3], x + a + L - Math.max(1, dir - (j < topo ? 1 : 0)), y + j, Math.max(1, dir - (j < topo ? 1 : 0)), 1);
    }
    if (o.rachas) { // rachaduras e lascas, sempre no mesmo lugar
      const s = o.rachas; for (let k = 0; k < Math.max(1, Math.round((w * h) / 130)); k++) { const u = x + 3 + ((s * 7 + k * 13) % Math.max(1, w - 8)), v = y + topo + 1 + ((s * 5 + k * 9) % Math.max(1, h - topo - pe - 3)); R(g, P[4], u, v, 2, 1); R(g, P[4], u + 2, v + 1, 1, 2); R(g, P[0], u, v + 1); }
    }
  }
  const musgo = (g, x, y, w) => { for (let i = 0; i < w; i++) { const h = 2 + ((i * 7 + w) % 3) + (i > 1 && i < w - 2 ? 1 : 0); R(g, MUSGO[1], x + i, y, 1, h); R(g, MUSGO[0], x + i, y); R(g, i % 3 ? MUSGO[2] : MUSGO[3], x + i, y + h - 1); } };
  const tira = (n, w, h, fn, borda) => { const { c, g } = tela(w * n, h); for (let f = 0; f < n; f++) { const q = tela(w, h); fn(q.g, f); if (borda) contorno(q.c, 0, 0, w, h, borda); g.drawImage(q.c, w * f, 0); } return c; };
  const chao = (g, cx, y, rx, ry) => { g.fillStyle = 'rgba(16,14,44,0.26)'; for (let b = -ry; b <= ry; b++) { const l = Math.round(rx * Math.sqrt(1 - (b * b) / ((ry + 0.5) ** 2))); g.fillRect(cx - l, y + b, l * 2 + 1, 1); } };
  // olhos ou runas: cor forte no meio, brilho branco
  const luz = (g, cor, x, y, w, h) => { R(g, cor, x, y, w, h); R(g, '#ffffff', x, y, Math.max(1, w >> 1), 1); };

  // POSES DOS CHEFES: o desenho pede cada medida com I(parado, preparando, batendo, { outras poses }).
  // Aqui, uma pose fixa (0-6). Os quadros do meio do movimento saem de js/chefes-anima.js.
  VA.poseFixa = (q) => { const I = (n, a, h) => (q === 5 ? a : q === 6 ? h : n); I.f = I; I.arc = 0; I.fase = 0; I.rot = 0; return I; };
  // ---------- folhas com três vistas (Vigia, Guardião e Afogado) ----------
  // 7 quadros de frente, 7 de lado (olhando para a direita; à esquerda é o mesmo, virado) e 7 de costas:
  // 0 parado · 1-4 anda · 5 prepara o golpe · 6 golpe
  const LONGE = ['#93b4ac', '#6c9490', '#507676', '#385c64', '#26404a']; // braço e perna do lado de lá
  const folha3 = (w, h, fn) => tira(21, w, h, (g, i) => { const q = i % 7, anda = q >= 1 && q <= 4; fn(g, 'flc'[(i / 7) | 0], q, anda ? [0, 1, 0, -1][q - 1] : 0, anda && q % 2 === 0 ? 1 : 0); });

  // ---------- Vigia de Pedra ----------
  const CABO = ['#8c5a34', '#b88450'];
  function lancaPe(g, x, y, fim) { R(g, TRACO, x - 1, y - 1, 4, fim + 2 - y); R(g, CABO[0], x, y, 2, fim - y); R(g, CABO[1], x, y, 1, fim - y); R(g, TRACO, x - 2, y - 8, 6, 9); R(g, TRACO, x - 1, y - 9, 4, 1); R(g, '#7ce0ec', x - 1, y - 7, 4, 7); R(g, '#d8fcff', x - 1, y - 7, 2, 5); R(g, '#3c9cb8', x + 2, y - 4, 1, 4); }
  function lancaBaixo(g, x, y, fim) { R(g, TRACO, x - 1, y - 1, 4, fim - y); R(g, CABO[0], x, y, 2, fim - y); R(g, CABO[1], x, y, 1, fim - y); R(g, TRACO, x - 2, fim - 1, 6, 8); R(g, TRACO, x - 1, fim + 7, 4, 1); R(g, '#7ce0ec', x - 1, fim, 4, 6); R(g, '#d8fcff', x - 1, fim, 2, 5); R(g, '#d8fcff', x, fim + 6, 2, 1); }
  function lancaDeitada(g, x, y, fim) { R(g, TRACO, x - 1, y - 1, fim - x + 1, 4); R(g, CABO[0], x, y, fim - x, 2); R(g, CABO[1], x, y, fim - x, 1); R(g, TRACO, fim - 1, y - 2, 7, 6); R(g, TRACO, fim + 6, y - 1, 1, 4); R(g, '#7ce0ec', fim, y - 1, 5, 4); R(g, '#d8fcff', fim, y - 1, 5, 1); R(g, '#d8fcff', fim + 5, y, 1, 2); }
  const vigia = () => folha3(46, 42, (g, v, q, s, p) => {
    const prep = q === 5, bate = q === 6, cor = q >= 5 ? '#ff7a4c' : '#5cf0ec', y = 10 - p + (bate ? 1 : 0);
    chao(g, 22, 39, 9, 2);
    if (v === 'l') {
      const x = 17 + (prep ? -2 : bate ? 3 : 0);
      rocha(g, 21 - s * 4, 31, 6, s < 0 ? 6 : 8, { r: 1, p: LONGE }); rocha(g, (bate ? 15 : 17) + s * 4, 31, 6, s > 0 ? 7 : 8, { r: 1 });
      if (q < 5) lancaPe(g, 31, 15 - p, 39);
      rocha(g, x, y + 12, 11, 12, { r: 2, rachas: 3 }); // tronco de perfil
      rocha(g, x - 1, y, 13, 12, { r: 3 }); R(g, TRACO, x + 3, y - 3, 6, 4); R(g, PED[0], x + 4, y - 2, 4, 1); R(g, PED[1], x + 4, y - 1, 4, 1); // elmo e crista
      R(g, '#10242e', x + 5, y + 5, 7, 4); luz(g, cor, x + 8, y + 6, 3, 2); R(g, PED[4], x + 9, y + 9, 1, 2); musgo(g, x, y, 4);
      if (prep) lancaDeitada(g, 5, y + 18, 33); if (bate) lancaDeitada(g, 16, y + 18, 38);
      rocha(g, x + 1, y + 11, 7, 7, { r: 2 }); R(g, cor, x + 3, y + 14, 3, 1); R(g, cor, x + 4, y + 13, 1, 3); // ombro com runa
      if (prep) { rocha(g, x + 1, y + 17, 7, 5, { r: 1 }); rocha(g, x + 11, y + 16, 5, 5, { r: 1 }); }
      else if (bate) { rocha(g, x + 5, y + 16, 8, 5, { r: 1 }); rocha(g, x + 11, y + 16, 5, 5, { r: 1 }); }
      else { rocha(g, x + 5, y + 16, 8, 5, { r: 1 }); rocha(g, x + 11, y + 15, 6, 6, { r: 1 }); }
      return;
    }
    const c = v === 'c', L = c ? 12 : 31, mx = (x, w) => (c ? 45 - x - w : x); // de costas, a lança troca de lado
    if (c) { if (bate) lancaPe(g, 20, 10, 24); else lancaPe(g, L, prep ? 21 : 15 - p, 39); }
    rocha(g, 16, 32 - (s > 0 ? 2 : 0), 6, 7, { r: 1 }); rocha(g, 23, 32 - (s < 0 ? 2 : 0), 6, 7, { r: 1 });
    if (!c && q < 5) lancaPe(g, L, 15 - p, 39);
    rocha(g, 15, y + 12, 15, 12, { r: 2, rachas: 3 });
    if (c) { R(g, PED[3], 22, y + 14, 1, 8); R(g, PED[0], 23, y + 14, 1, 8); musgo(g, 17, y + 12, 9); }
    else { R(g, TRACO, 19, y + 16, 7, 6); luz(g, cor, 21, y + 17, 3, 3); R(g, cor, 22, y + 16, 1, 5); }
    rocha(g, mx(11, 6), y + 11, 6, 7, { r: 2 }); rocha(g, mx(28, 6), y + (prep ? 9 : 11), 6, 7, { r: 2 });
    if (c && bate) { rocha(g, 13, y + 6, 5, 7, { r: 1 }); rocha(g, 27, y + 6, 5, 7, { r: 1 }); }
    else if (!bate) { rocha(g, mx(11, 5), y + 18 + (s ? 1 : 0), 5, 6, { r: 1 }); if (!prep) rocha(g, mx(29, 6), y + 17, 6, 6, { r: 1 }); }
    if (!c && prep) { lancaBaixo(g, 30, 8, 27); rocha(g, 28, y + 8, 6, 6, { r: 1 }); }
    if (c && prep) rocha(g, mx(29, 6), y + 18, 6, 6, { r: 1 });
    if (!c && bate) { lancaBaixo(g, 22, 22, 34); rocha(g, 15, y + 15, 7, 5, { r: 1 }); rocha(g, 23, y + 17, 7, 5, { r: 1 }); }
    rocha(g, 16, y, 13, 12, { r: 3 }); R(g, TRACO, 21, y - 3, 4, 4); R(g, PED[0], 22, y - 2, 1, 9); R(g, PED[2], 23, y - 2, 1, 9);
    if (c) { R(g, PED[4], 18, y + 8, 9, 1); musgo(g, 16, y, 6); musgo(g, 28, y + 10, 5); }
    else { R(g, '#10242e', 16, y + 5, 12, 4); luz(g, cor, 18, y + 6, 3, 2); luz(g, cor, 24, y + 6, 3, 2); R(g, PED[4], 21, y + 9, 1, 2); R(g, PED[4], 23, y + 9, 1, 2); musgo(g, 25, y, 4); musgo(g, 11, y + 10, 5); }
  });

  // ---------- Guardião de Pedra ----------
  const desGuardiao = (g, v, q, s, p, I) => {
    const b = I(p, 0, 12, { m: 0, r: 5, t: 8 }), cor = q >= 5 ? '#ff9440' : '#5cf0ec', fundo = q >= 5 ? '#7a3010' : '#14505c';
    chao(g, 42, 82, 32, 4);
    if (v === 'l') {
      const pes = (x, sobe, P) => { rocha(g, x + 2, 60 + b * 0.5, 14, 13, { r: 3, p: P }); rocha(g, x, 69 - sobe, 20, 13, { r: 3, rachas: x, p: P }); }, arco = Math.round(I.arc * 16);
      rocha(g, I(45 - s * 5, 45, 50, { m: 52, r: 54 }) + (arco >> 1), I(42 + b, 12, 46, { m: 28, r: 42 }), I(12, 12, 18), I(20, 20, 12), { r: 3, p: LONGE }); rocha(g, I(44 - s * 7, 43, 60, { m: 58, r: 62 }) + arco, I(60 - (s < 0 ? 2 : 0), 2, 55, { m: 18, r: 46 }), 17, I(14, 14, 15), { r: 4, p: LONGE });
      pes(38 - s * 8, s < 0 ? 2 : 0, LONGE); pes(I(27, 27, 24) + s * 8, s > 0 ? 2 : 0);
      rocha(g, 28, 56 + b, 26, 12, { r: 4 }); rocha(g, 25, 46 + b, 31, 15, { r: 4, rachas: 5 }); rocha(g, 19, 25 + b, 42, 26, { r: 8, rachas: 9 });
      R(g, TRACO, 57, 36 + b, 5, 10); R(g, fundo, 58, 37 + b, 3, 8); R(g, cor, 59, 38 + b, 2, 6); R(g, '#ffffff', 60, 39 + b, 1, 2); // o coração, visto de lado
      rocha(g, 45, 12 + b, 23, 20, { r: 5 }); R(g, '#10242e', 55, 20 + b, 13, 6); luz(g, cor, 60, 21 + b, 6, 3); rocha(g, 50, 16 + b, 20, 4, { r: 1 }); R(g, TRACO, 60, 28 + b, 7, 1); [62, 65].forEach((x) => R(g, TRACO, x, 28 + b, 1, 2));
      musgo(g, 47, 10 + b, 11); R(g, '#f08aa4', 50, 8 + b, 3, 2); R(g, '#ffffff', 51, 8 + b); musgo(g, 21, 26 + b, 10);
      { const fx = I(26 + s * 8, 20, 56, { m: 46, r: 52 }) + arco, fy = I(62 - (s > 0 ? 2 : 0), 1, 62, { m: 22, r: 52 }), ox = I(26, 25, 28), oy = I(27 + b, 27, 38);
        rocha(g, I(29 + s * 5, 25, 40, { m: 35, r: 40 }) + (arco >> 1), I(42 + b, 12, 49, { m: 30, r: 44 }), I(13, 13, 22, { m: 16, r: 18 }), I(21, 20, 13, { m: 16, r: 14 }), { r: 3, rachas: 2 }); rocha(g, fx, fy, I(19, 19, 20), I(15, 15, 17), { r: 4, rachas: 4 }); [4, 9, 14].forEach((k) => R(g, PED[4], fx + k, fy + 9, 1, 5));
        rocha(g, ox, oy, 20, I(18, 17, 18), { r: 5, rachas: 7 }); R(g, cor, ox + 7, oy + 9, 6, 1); R(g, cor, ox + 9, oy + 7, 1, 5); musgo(g, ox + 3, oy - 1, 11); }
      return;
    }
    const c = v === 'c', perna = (x, m) => { rocha(g, x + 2, 60 + b * 0.5, 14, 12, { r: 3 }); rocha(g, x, 69 - (m ? 3 : 0), 19, 13, { r: 3, rachas: x }); };
    perna(21, s > 0); perna(44, s < 0);
    rocha(g, 28, 56 + b, 28, 12, { r: 4 }); rocha(g, 24, 46 + b, 36, 15, { r: 4, rachas: 5 }); rocha(g, 17, 26 + b, 50, 25, { r: 7, rachas: 9 });
    if (c) { // costas: a espinha de blocos e o musgo de mil anos
      [30, 37, 44, 51].forEach((y, k) => { rocha(g, 38 - (k === 1 ? 1 : 0), y + b, k === 1 ? 10 : 8, 6, { r: 2 }); }); [[27, 33], [54, 33]].forEach(([x, y]) => { R(g, fundo, x, y + b, 3, 9); R(g, cor, x + 1, y + 1 + b, 1, 7); });
      rocha(g, 30, 9 + b, 24, 19, { r: 5, rachas: 6 }); R(g, PED[4], 34, 22 + b, 16, 1); musgo(g, 31, 8 + b, 21); musgo(g, 24, 27 + b, 12); musgo(g, 49, 28 + b, 9); R(g, '#f08aa4', 36, 6 + b, 3, 2); R(g, '#ffffff', 37, 6 + b); R(g, '#f6d85c', 47, 6 + b, 2, 2);
    } else {
      // coração de luz numa moldura talhada
      for (let k = -8; k <= 8; k++) { const l = 8 - Math.abs(k); R(g, TRACO, 42 - l, 40 + b + k, l * 2 + 1, 1); }
      for (let k = -6; k <= 6; k++) { const l = 6 - Math.abs(k); R(g, fundo, 42 - l, 40 + b + k, l * 2 + 1, 1); }
      for (let k = -4; k <= 4; k++) { const l = 4 - Math.abs(k); R(g, cor, 42 - l, 40 + b + k, l * 2 + 1, 1); } R(g, '#ffffff', 41, 38 + b, 2, 3);
      [[24, 1], [57, -1]].forEach(([x, k]) => { R(g, fundo, x, 34 + b, 3, 9); R(g, cor, x + 1, 35 + b, 1, 7); [35, 38, 41].forEach((y) => R(g, cor, x + 1 + k, y + b, 1, 1)); });
      // cabeça afundada nos ombros, com sobrancelha pesada
      rocha(g, 30, 9 + b, 24, 20, { r: 5 }); R(g, '#10242e', 32, 17 + b, 20, 6); luz(g, cor, 34, 18 + b, 6, 3); luz(g, cor, 44, 18 + b, 6, 3);
      rocha(g, 29, 13 + b, 26, 4, { r: 1 }); R(g, TRACO, 41, 14 + b, 2, 3); R(g, TRACO, 37, 25 + b, 10, 1); [38, 41, 44].forEach((x) => R(g, TRACO, x, 25 + b, 1, 2));
      musgo(g, 35, 7 + b, 14); R(g, '#f08aa4', 39, 5 + b, 3, 2); R(g, '#ffffff', 40, 5 + b); R(g, '#f6d85c', 45, 6 + b, 2, 2);
    }
    // braços: ombro, antebraço e punho
    [[4, 0], [62, 1]].forEach(([x, d]) => {
      const fora = (d ? 1 : -1), arco = Math.round(I.arc * 10), px = x + I(0, d ? -2 : 1, 0) + fora * (I(0, 0, 0, { m: 9, r: 5 }) + arco), pu = I(62 - ((d ? s > 0 : s < 0) ? 3 : 0), 1, 67, { m: 28, r: 56 }), oy = I(27 + b, 27, 27 + b);
      rocha(g, x + I(d ? 3 : 2, d ? 1 : 3, d ? 3 : 2) + fora * (I(0, 0, 0, { m: 6, r: 3 }) + (arco >> 1)), I(42 + b, 13, 42 + b, { m: 34, r: 42 }), 13, I(20 - (b >> 1), 19, 20 - (b >> 1)), { r: 3, rachas: 2 + d }); rocha(g, px, pu, 18, 15, { r: 4, rachas: 4 + d }); if (!c) [4, 9, 13].forEach((k) => R(g, PED[4], px + k, pu + 9, 1, 5));
      rocha(g, x, oy, 18, I(17, 16, 17), { r: 5, rachas: 7 + d }); R(g, cor, x + 6, oy + 9, 6, 1); R(g, cor, x + 8, oy + 7, 1, 5); musgo(g, x + (d ? 3 : 4), oy - 1, 11);
    });
    [[31, 60, 5], [50, 57, 4]].forEach(([x, y, n]) => { for (let k = 0; k < n; k++) R(g, MUSGO[k % 2 ? 2 : 1], x + (k % 2), y + b + k * 2, 1, 2); }); // cipós
  };
  const guardiao = () => folha3(84, 88, (g, v, q, s, p) => desGuardiao(g, v, q, s, p, VA.poseFixa(q)));

  // ---------- Afogado da Névoa: marinheiro de água e fumaça, com algas ----------
  const AFO = { a: '#eafcff', b: '#b4e0f0', c: '#7cb4d8', d: '#4c80b0', e: '#305680', N: '#122040', E: '#f0ffff', V: '#5cb088', v: '#347864', B: '#1c3c66' };
  const CORPO_AFO = {
    f: ['........bbbc..........', '......bbabbbccd.......', '.....baabbbbbccd......', '....VaabbbbbbbccV.....', '....bVbbbbbbbbcVd.....', '....bbNNNbbNNNccd.....', '....bbNENbbNENccd.....', '....bbNNNbbNNNcVd.....', '....cbbbbccbbbcVd.....', '.....cbbNNNNbccd......', '.....ccbNBBNccdd......', '......ccNNNNcdd.......', '.....bccccccddd.......', '....abbVbbcccVcd......', '....abbbVbbcVccd......', '.....bbbVbVbccd.......', '.....bbbbVbbccd.......', '.....bbbbbVbccd.......', '.....bbbbbccccd.......', '.....bbbbbbcccdd......', '......abbbbbbccdd.....'],
    l: ['.......bbbc...........', '.....abbbbbcc.........', '....aabbbbbbcc........', '....abVbbbbbbcc.......', '...bbbVbbbbbbbc.......', '...bbVbbbbbNNNc.......', '...cbVbbbbbNENb.......', '...cbbVbbbbNNNbb......', '...ccbVbbbbbbbbc......', '....cbbVbbbbNNN.......', '....ccbbbbbbNNc.......', '.....ccbbbbbcc........', '......bbbccccd........', '.....bbabVbbccd.......', '.....babbbVbbcd.......', '.....babbbbVbcd.......', '.....babbbbVbcd.......', '.....bbbbbVbbcd.......', '.....bbbbbVbccd.......', '.....bbbbbbbccd.......', '....abbbbbbbccdd......'],
    c: ['........bbbc..........', '......bbabbbccd.......', '.....baabbVbbccd......', '....VaabbbbVbbccV.....', '....bVbabbbVbbcVd.....', '....bbVbbbVbbbccd.....', '....bbVbbbVbbbccd.....', '....bbbVbbbVbbcVd.....', '....cbbVbbbVbbcVd.....', '.....cbbVbbbbccd......', '.....ccbbVbbccdd......', '......cccbbccdd.......', '.....bccccccddd.......', '....abbbbVcccccd......', '....abbbVbbcVccd......', '.....bbbVbbVccd.......', '.....bbbbVbbVcd.......', '.....bbbbVbbccd.......', '.....bbbbbccccd.......', '.....bbbbbbcccdd......', '......abbbbbbccdd.....'],
  };
  const CAUDA = ['.....abbbcbbbcccdd....', '.....bbbccbbcccddd....', '.....bbcc.bbcc.cdd....', '......bcc..bccd.dd....', '......cc...ccd...d....', '.......c....cd........', '.............d........'];
  const BRACO_AFO = { // caído, erguido e lançado; o da direita é o mesmo, virado e mais escuro
    caido: ['..bb', '.bab', '.bb.', 'bbc.', 'bcd.', 'abc.', 'bNc.', '.c..'], erguido: ['.b.b', 'bNb.', '.ab.', '.bb.', '.cbb', '..cb'], solto: ['...bb', 'babbb', 'Nbcc.', '.b...'],
    lado: ['bab...', '.bbb..', '..bbc.', '...bcb', '...bNc', '....c.'], ladoErguido: ['...b.b', '...bNb', '...bbc', '..bbc.', '.bab..', 'bbb...'], ladoSolto: ['bbb.......', 'babbbbbb.b', '.ccccccbNb', '........b.'],
  };
  const escura = { a: 'b', b: 'c', c: 'd', d: 'e', N: 'N' }, outro = (m) => m.map((l) => [...l].reverse().map((k) => escura[k] || k).join(''));
  const AW = 36, AH = 36, AX = 7, AY = 6;
  const afogado = () => {
    const cores = {}; for (const k in AFO) cores[k] = num(AFO[k]);
    const { c, g } = tela(AW * 21, AH); g.globalAlpha = 0.93;
    for (let i = 0; i < 21; i++) {
      const v = 'flc'[(i / 7) | 0], q = i % 7, a = (q >= 1 && q <= 4 ? q - 1 : 0) * TAU / 4, lado = v === 'l', B = BRACO_AFO, prep = q === 5, bate = q === 6;
      const onda = (j) => (j > 13 ? Math.round(Math.sin(a - j * 0.5) * (j - 12) * 0.14) : 0) + (lado && j > 18 ? -Math.round((j - 18) * 0.45) : 0) + (j < 13 && lado ? (prep ? -1 : bate ? 2 : 0) : 0);
      const m = Math.round(Math.sin(a)); // as mãos sobem e descem devagar
      g.drawImage(compor(AW, AH, cores, (p) => {
        CAUDA.forEach((l, j) => p([l], AX + onda(21 + j), AY + 21 + j));
        if (!lado) { const n = prep ? 'erguido' : bate ? 'solto' : 'caido', y = prep ? 8 : bate ? 13 : 13 + m; p(B[n], AX + (bate ? 0 : 1), AY + y); p(outro(B[n]), AX + 21 - B[n][0].length + (bate ? 0 : -1), AY + (prep || bate ? y : 13 - m)); }
        CORPO_AFO[v].forEach((l, j) => p([l], AX + onda(j), AY + j));
        if (lado) { const n = prep ? 'ladoErguido' : bate ? 'ladoSolto' : 'lado'; p(B[n], AX + 10, AY + (prep ? 9 : bate ? 13 : 14 + m)); }
      }), i * AW, 0);
    }
    return c;
  };

  // mostra um quadro: vista 'f', 'l' ou 'c' (de VA.arte34.vistaDe), quadro de 0 a 6. Com o desenho antigo (só de frente), usa o mais parecido
  const FOLHAS = { c3_vigia: 'vigia', c3_guardiao: 'guardiao', c4_espectro: 'afogado' };
  function pose(img, vista, q, esq) {
    if (!img.active) return; const quem = FOLHAS[img.texture.key];
    if (novo(quem)) { const f = 'flc'.indexOf(vista) * 7 + q; if (img.frame.name !== f) img.setFrame(f); img.setFlipX(vista === 'l' && !!esq); return; }
    img.setFrame(quem === 'afogado' ? q % 2 : [0, 0, 1, 0, 1, 2, 3][q]); if (quem !== 'guardiao') img.setFlipX(!esq);
  }

  // ---------- Sombra da Névoa: vulto encapuzado de fumaça, com garras ----------
  const SOMBRA = ['.......bb.........', '.....abbbc........', '....aabbbcc.......', '...aabbbbbcc......', '...abbddddbc......', '..abbdddddddc.....', '..abdEEdddEEc.....', '..abddEEdEEdc.....', '..abbdddddddc.....', '...abbddddbcc.....', '..aabbbbbbbcc.....', '.aabbabbbbccccc...', 'aabbcabbbbcc.ccc..', 'abb..abbbbbcc.ccc.', 'bcc..aabbbbcc..bcc', 'b.b..abbbbbbcc.b.b', '.....abbabbbcc....', '....aabbabbbccc...', '....abbbbabbbcc...', '....abb.abbc.bcc..', '.....bc..bcc..cc..', '......c...c....c..'];
  // de lado (olhando para a direita: um olho só, a ponta do capuz para trás) e o capuz de costas
  const SOMBRA_L = ['...bb.............', '..cabbb...........', '...caabbbbb.......', '....aabbbbbbb.....', '....aabbbbddddb...', '...aabbbbdddddd...', '...babbbbddEEEd...', '...cbabbbdddEEd...', '....cbbbbbddddb...', '....ccbbbbbddb....', '....abbbbbbbcc....', '....abbbbbbbbcc...', '...aabbbbbbbbcc...', '...abbabbbbbbcc...', '...abbabbbbbcc....', '..aabbabbbbbcc....', '..abbabbbbbbcc....', '..abbabbabbbcc....', '.aabbabbabbbcc....', '.abbbabbbabbcc....', '.abb.abb.abbc.....', '.bc...bc..bcc.....', '..c....c...c......'].slice(0, 22);
  const CAPUZ_C = ['.......bb.........', '.....abbbc........', '....aabbbcc.......', '...aabbbbbcc......', '...abbbabbbc......', '..aabbbabbbbc.....', '..abbbbabbbbc.....', '..abbbcabbbcc.....', '..aabbbcbbbcc.....', '...aabbbbbcc......'];
  // As animações usam o mesmo desenho, em três camadas: corpo (a barra ondula), braços e capuz.
  // flutua (8 quadros, sempre), golpe (5) e some (6, ao morrer; ao contrário, quando ela surge)
  const SW = 34, SH = 32, SX = 8, SY = 9; // sobra espaço em volta para as garras e a fumaça
  const BRACO = { alto: ['b.b.b', 'bbbbb', '.abc.', '..bcc', '..bbc'], frente: ['.......b.b', 'abbbbbbbb.', '.bbbbcccbb', '..ccc..b.b'], baixo: ['bb.....', 'abbb...', '.bbbcb.', '...ccbb', '...b.b.'] };
  const vira = (m) => m.map((l) => [...l].reverse().join(''));
  const SOMBRA_CORES = () => { const P = { a: '#7a4cb0', b: '#4a2874', c: '#321a54', d: '#120818', E: '#f0b8ff', F: '#ffffff' }, k = {}; for (const i in P) k[i] = num(P[i]); return k; };
  // p: a = fase da onda · cx, cy capuz · bx = inclinação · be, bd = braços ('normal', 'alto', 'frente', 'baixo') · my mãos · furia = olhos arregalados
  function vulto(p) {
    const a = p.a || 0, cor = SOMBRA_CORES(), pad = (l) => l.padEnd(18, '.'), D = p.v === 'l' ? SOMBRA_L : p.v === 'c' ? [...CAPUZ_C, ...SOMBRA.slice(10)] : SOMBRA;
    const onda = (j) => Math.round((p.bx || 0) * (1 - j / 22)) + (j > 12 ? Math.round(Math.sin(a - j * 0.55) * (j - 11) * 0.2) : 0);
    return compor(SW, SH, cor, (q) => {
      const corpo = D.map((l, j) => { l = pad(l); return j < 9 ? '' : p.v !== 'l' && j >= 12 && j <= 15 ? '....' + l.slice(4, 13) : l; });
      corpo.forEach((l, j) => l && q([l], SX + 1 + onda(j), SY + j));
      const e = Math.round(p.bx || 0), me = p.my ? p.my[0] : 0, md = p.my ? p.my[1] : 0;
      const mao = (y, i0, i1) => SOMBRA.slice(12, 16).map((l) => '.'.repeat(i0) + pad(l).slice(i0, i1));
      if (p.v === 'l') { // um braço só, na frente do corpo
        if (p.bd === 'frente') q(BRACO.frente, SX + 9 + e, SY + 10); else if (p.bd) q(BRACO[p.bd], SX + 10 + e, SY + (p.bd === 'alto' ? 6 : 11)); else q(['ab....', 'abbb..', '.cbbbb', '..cc.b', '...b.b'], SX + 9 + e, SY + 12 + md);
      } else if (!p.be || p.be === 'normal') { const m = mao(0, 0, 4); q(m.slice(0, 1), SX + 1 + e, SY + 12); q(m.slice(me > 0 ? 0 : 1), SX + 1 + e, SY + 12 + (me > 0 ? 1 : 1 + me)); } else q(vira(BRACO[p.be]).map((l) => l.slice(0)), SX + e - 2, SY + (p.be === 'alto' ? 7 : 10));
      if (p.v === 'l') { /* pronto */ } else if (!p.bd || p.bd === 'normal') { const m = mao(0, 13, 18); q(m.slice(0, 1), SX + 1 + e, SY + 12); q(m.slice(md > 0 ? 0 : 1), SX + 1 + e, SY + 12 + (md > 0 ? 1 : 1 + md)); } else q(BRACO[p.bd], SX + 13 + e, SY + (p.bd === 'alto' ? 7 : 10));
      // capuz por cima; a pontinha balança
      const cx = SX + 1 + e + (p.cx || 0), cy = SY + (p.cy || 0), ponta = Math.round(Math.sin(a + 1) * 0.9);
      D.slice(0, 10).forEach((l, j) => { let s = l; if (p.furia && !p.v && j === 5) s = '..abEddddddEc.....'; if (p.pisca && (j === 6 || j === 7)) s = l.replace(/E/g, 'd'); else if (p.furia) s = s.replace(/E/g, 'F'); q([s], cx + (j < 2 ? ponta : 0), cy + j); });
    });
  }
  // fiapos de fumaça que sobem da barra (transparentes, por cima do quadro pronto)
  const fiapos = (c, i, n) => { const g = c.getContext('2d'); [[3, 0], [13, 0.4], [19, 0.75]].forEach(([x, f]) => { const k = (i / n + f) % 1; g.globalAlpha = 0.75 * (1 - k); g.fillStyle = k < 0.5 ? '#4a2874' : '#7a4cb0'; const t = k < 0.45 ? 2 : 1; g.fillRect(SX + x + Math.round(Math.sin(k * 6 + x) * 1.5), SY + 21 - Math.round(k * 17), t, t); }); g.globalAlpha = 1; return c; };
  // desmancha de baixo para cima: cada pixel que se solta sobe e some
  function desfazer(base, k) {
    const { c, g } = tela(SW, SH), d = base.getContext('2d').getImageData(0, 0, SW, SH).data;
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const o = (y * SW + x) * 4; if (!d[o + 3]) continue;
      const sorte = ((x * 73 + y * 151 + x * y * 7) % 97) / 97, solta = k * 1.9 - (1 - y / SH) * 0.75 - sorte * 0.35; // > 0: já se soltou
      if (solta > 0.55) continue;
      const s = Math.max(0, solta); g.globalAlpha = 1 - s * 1.7; g.fillStyle = `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`;
      g.fillRect(x + Math.round(Math.sin(y * 0.9 + x) * s * 7), y - Math.round(s * 14 * (0.5 + sorte)), 1, 1);
    }
    return c;
  }
  function sombra() {
    const T = {}, TAUS = Math.PI * 2;
    for (const [k, vi] of [['', undefined], ['l|', 'l'], ['c|', 'c']]) {
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAUS, v = (f) => Math.round(Math.sin(a + f) * 1.1); T['sombra|' + k + 'flutua|' + i] = fiapos(vulto({ v: vi, a, cy: v(0) > 0 ? 0 : v(0), my: [v(-0.8), v(-2.4)], pisca: false }), i, 8); }
    [{ bx: -2, cy: 1, be: 'alto', bd: 'alto' }, { bx: -1, cy: -1, be: 'alto', bd: 'alto', furia: true }, { bx: 4, cy: 1, cx: 1, bd: 'frente', furia: true, a: 2 }, { bx: 3, cy: 1, bd: 'baixo', be: 'normal', furia: true, a: 3 }, { bx: 1, a: 4 }].forEach((p, i) => { T['sombra|' + k + 'golpe|' + i] = vulto(Object.assign({ v: vi }, p)); });
    const base = vulto({ v: vi }); for (let i = 0; i < 6; i++) T['sombra|' + k + 'some|' + i] = desfazer(base, (i + 0.5) / 9);
    if (!vi) T.sombra = base;
    }
    return T;
  }
  // ---------- entra no jogo ----------
  VA.bichos = { novo, lobos, troy, PELOS, pose, desGuardiao,
    tiras(T) { if (novo('vigia')) T.c3_vigia = [vigia(), 46, 42, 21]; if (novo('guardiao')) T.c3_guardiao = [guardiao(), 84, 88, 21]; if (novo('afogado')) T.c4_espectro = [afogado(), AW, AH, 21]; },
    sombra: () => (novo('sombra') ? sombra() : null) };
})();
