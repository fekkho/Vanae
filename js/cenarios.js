// VANAE — veste os cenários antigos com o visual dos Capítulos 3 e 4.
// Os mapas continuam em js/mapas.js (caminhos, portas, pessoas e eventos não mudam). Aqui cada um ganha
// chão pintado (js/pintor.js), os desenhos novos (js/arte-vilas.js) e enfeites. A colisão do chão é a mesma de antes.
(function () {
  const VA = window.VA, T = VA.T, P = VA.pintor, D = VA.desenho, { R, tela, linha } = D, { MAD, bloco } = VA.arte34;
  const ruido = P.ruido, LETRA = {};
  [[T.GRAMA, 'g'], [T.GRAMA2, 'g'], [T.FLOR, 'g'], [T.MATO, 'g'], [T.TERRA, 'd'], [T.PEDRA, 'k'], [T.AGUA, 'w'], [T.DOCA, 'm']].forEach(([a, b]) => { LETRA[a] = b; });
  const CHAO_CAV = [T.CAVERNA, T.CAVERNA2, T.CAVERNA3];

  // ---------- trocas de desenho ----------
  // pontos de luz de cada desenho novo (a partir do canto de cima); o raio é o do mapa, ou o terceiro número
  const LUZ = {
    casa: [[24, 74, 30], [68, 74, 30], [46, 48, 22]],
    v_guilda: [[22, 76, 28], [61, 76, 28], [90, 76, 28], [129, 76, 28], [25, 123, 36], [125, 123, 36], [48, 119, 32], [103, 119, 32]],
    v_treino: [[23, 9], [74, 9]], poste: [[8, 10]], torre_laysa: [[40, 45, 30], [33, 78, 32], [50, 94, 32], [40, 126, 26]], erva_lua: [[10, 5]],
    fogueira: [[19, 20]], tocha_pe: [[7, 6]], atril: [[14, 8]], cristal_cura: [[16, 16]], vela_negra: [[22, 8]], cogumelos_luz: [[12, 8]], cristal_nevoa: [[12, 13]],
  };
  const luzes = (o, chave) => { const L = LUZ[chave || o.tex], velhas = o.luzes; if (!L || (velhas && !velhas.length)) return; o.luzes = L.map(([x, y, r]) => [x, y, r || (velhas && velhas[0] ? velhas[0][2] : 40)]); };
  const ARV = /^(arvore|pinheiro)/;
  function trocar(objetos, vila, est) {
    const r = VA.rng(vila.length * 17 + 5);
    objetos.forEach((o) => {
      const t = o.tex; let m;
      if ((m = /^casa(\d)$/.exec(t))) { o.tex = (vila === 'riverwood' ? 'v_cabana' : 'v_casa') + m[1]; o.solido = [66, 26]; o.grande = 46; luzes(o, 'casa'); return; }
      if (t === 'guilda') { o.tex = est.flags && est.flags.prologo ? 'v_speratum' : 'v_guilda'; o.solido = [130, 40]; o.grande = 74; luzes(o, 'v_guilda'); return; }
      if (t === 'portao_treino') { o.tex = 'v_treino'; o.grande = 48; luzes(o); return; }
      if (t === 'tronco') { o.tex = 'v_tronco'; return; }
      if (t === 'torre_laysa') { o.solido = [46, 18]; o.grande = 38; }
      if (t === 'fonte') o.solido = [62, 20];
      if (t === 'poco') o.solido = [36, 10];
      if (t === 'carroca') o.solido = [52, 10];
      if (t === 'barco') { o.tex = 'c3_barco'; return; }
            if ((m = /^arvore(\d)$/.exec(t))) { o.tex = 'c3_arvore' + (m[1] === '2' ? (vila === 'tryburg' ? 2 : 0) : m[1]); o.arv = 62; return; }
      if (/^pinheiro/.test(t)) { const k = r() < 0.4 ? 0 : r() < 0.6 ? 1 : 2; o.tex = 'v_pinho' + k; o.arv = [72, 64, 54][k]; return; }
      if (t === 'palicada_h' && o.y > 200) { o.tex = 'v_palicada_b'; return; }
      if (t === 'arbusto' || t === 'pedra') o.solto = true;
      if (t === 'arbusto') { o.tex = r() < 0.5 ? 'c3_moita' : 'c3_moita_f'; return; }
      if (t === 'pedra') { o.tex = r() < 0.5 ? 'c3_pedra' : 'c3_pedrinha'; return; }
      luzes(o);
    });
  }

  // ---------- ponte e doca: tábuas em pé, com corrimão ----------
  function ponte(g, x, y, w, h, solta) {
    g.fillStyle = 'rgba(14,30,66,0.38)'; g.fillRect(x, y + h, w, 5);
    for (let a = 0; a < w; a++) { const k = a % 7, s = ruido(((a / 7) | 0) * 9, 3, 3, 4); for (let b = 0; b < h; b++) R(g, MAD[k === 6 ? 0 : k === 0 ? 3 : (s > 0.6 ? 3 : 2) - (ruido(a * 2, b * 0.4, 3, 6) > 0.72 ? 1 : 0)], x + a, y + b); if (k === 3) { R(g, MAD[0], x + a, y + 4); R(g, MAD[0], x + a, y + h - 5); } }
    R(g, MAD[0], x, y + h - 1, w, 2);
    if (solta) { [[x + w - 5, y - 6], [x + w - 5, y + h - 8]].forEach(([a, b]) => { bloco(g, a, b, 5, 12, MAD); R(g, '#e8dcc0', a, b + 3, 5, 2); }); return; }
    [y - 5, y + h - 6].forEach((b) => { g.fillStyle = 'rgba(30,14,34,0.3)'; g.fillRect(x, b + 8, w, 2); R(g, MAD[1], x, b + 3, w, 3); R(g, MAD[4], x, b + 3, w, 1); for (let a = 0; a <= w - 5; a += Math.max(12, Math.floor((w - 5) / Math.max(1, Math.round((w - 5) / 22))))) bloco(g, x + a, b, 5, 10, MAD); });
  }
  const pontes = (chao) => { // acha os retângulos de doca
    const L = []; for (let y = 0; y < chao.length; y++) for (let x = 0; x < chao[0].length; x++) { if (chao[y][x] !== T.DOCA || (chao[y - 1] && chao[y - 1][x] === T.DOCA) || chao[y][x - 1] === T.DOCA) continue; let w = 1, h = 1; while (chao[y][x + w] === T.DOCA) w++; while (chao[y + h] && chao[y + h][x] === T.DOCA) h++; L.push([x * 16, y * 16, w * 16, h * 16]); } return L;
  };

  // ---------- chão de fora ----------
  // caminhos das vilas: saem da rua ou da praça, passam pelo lado das casas e param na frente da porta
  const CAMINHOS = {
    tryburg: { limpa: (x, y) => y < 23 || (y > 24 && y < 60), trilhas: [[[9, 15], [9, 18], [10, 21], [10, 23]], [[43, 15], [43, 18], [42, 20], [42, 22]], [[13, 25], [14, 29], [13, 34], [11, 36], [9, 36]], [[33, 31], [35, 34], [42, 34]], [[23, 42], [35, 42]], [[35, 16], [35, 18]]] },
    riverwood: { trilhas: [[[12, 15], [13, 18], [12, 20]], [[8, 21], [7, 26], [8, 31], [12, 31]], [[31, 15], [30, 17]], [[19, 15], [21, 17]], [[32, 18], [36, 18], [40, 18], [40, 16]], [[26, 25], [26, 33]], [[20, 33], [32, 33]]] },
  };
  function letras(chao, id) {
    const m = chao.map((l) => l.map((c) => LETRA[c] || 'g')), H = m.length, W = m[0].length, base = m.map((l) => l.slice());
    const cam = CAMINHOS[id];
    if (cam) { if (cam.limpa) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y][x] === 'd' && cam.limpa(x, y)) m[y][x] = 'g'; cam.trilhas.forEach((t) => P.trilha(m, t, 2, 'd', 'g')); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const viz = (k) => (base[y][x - 1] === k || base[y][x + 1] === k);
      if (m[y][x] === 'g' && viz('w') && ruido(x, y, 3.5, 7) > 0.5) m[y][x] = 's';
      else if (m[y][x] === 'w' && ((base[y][x - 1] && base[y][x - 1] !== 'w' && base[y][x + 1] === 'w' && base[y][x + 2] === 'w') || (base[y][x + 1] && base[y][x + 1] !== 'w' && base[y][x - 1] === 'w' && base[y][x - 2] === 'w'))) m[y][x] = 'r';
    }
    return m;
  }

  // ---------- caverna: chão de lajes e parede de rocha com altura ----------
  const CAV = { chao: ['#4b4164', '#61567c', '#776b93', '#8e82aa', '#aea2c8'], face: ['#1f1932', '#352c50', '#4c406c', '#685a88', '#9486b2'], topo: ['#120e1e', '#191428', '#221b34'] };
  const caverna = (chao0) => {
    const chao = P.margem(chao0);
    const H = chao.length, W = chao[0].length, LW = W * 16, LH = H * 16, { c, g } = tela(LW, LH), livre = new Uint8Array(LW * LH);
    const em = (x, y) => { const l = chao[y < 0 ? 0 : y >= LH ? H - 1 : y >> 4]; return CHAO_CAV.includes(l[x < 0 ? 0 : x >= LW ? W - 1 : x >> 4]); };
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const a = Math.round((ruido(x, y, 12, 1) - 0.5) * 12 + (ruido(x, y, 5, 8) - 0.5) * 4), b = Math.round((ruido(x, y, 12, 2) - 0.5) * 12); livre[y * LW + x] = em(x + a, y + b) ? 1 : 0; }
    const L = (x, y) => (x < 0 || y < 0 || x >= LW ? 0 : y >= LH ? livre[(LH - 1) * LW + x] : livre[y * LW + x]);
    const im = g.createImageData(LW, LH), px = new Uint32Array(im.data.buffer), n32 = (h) => (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
    const C = { chao: CAV.chao.map(n32), face: CAV.face.map(n32), topo: CAV.topo.map(n32), musgo: ['#3e5a6e', '#4c7080', '#5f8a92'].map(n32) }, FACE = 24;
    const esc = (v, f) => (255 << 24 | ((v >> 16 & 255) * f) << 16 | ((v >> 8 & 255) * f) << 8 | (v & 255) * f) >>> 0;
    for (let x = 0; x < LW; x++) {
      let ate = 999, sob = 999; const dist = new Int16Array(LH);
      for (let y = LH - 1; y >= 0; y--) { ate = L(x, y) ? 0 : ate + 1; dist[y] = ate; }
      for (let y = 0; y < LH; y++) {
        let cor; const bay = ((x + y * 2) % 4) / 4 - 0.375;
        if (L(x, y)) {
          sob++;
          const v = 1.7 + (ruido(x, y, 48, 3) - 0.5) * 2 + (ruido(x, y, 9, 4) - 0.5) * 1.1 + bay * 0.8; let q = Math.max(0, Math.min(3, Math.round(v)));
          // lajes irregulares
          const lx = x + ruido(x, y, 14, 5) * 14, ly = y + ruido(x, y, 14, 6) * 10, lin = Math.floor(ly / 18), u = (lx + (lin % 2) * 13) % 27, w = ly - lin * 18;
          if (ruido(x, y, 30, 10) > 0.4) { if (u < 1.1 || w < 1.1) q = 0; else if (u < 2.1 || w < 2.1) q = Math.min(4, q + 1); }
          cor = C.chao[q];
          const mu = ruido(x, y, 26, 12) + (ruido(x, y, 5, 13) - 0.5) * 0.3; if (mu > 0.86) cor = C.musgo[mu > 0.95 ? 2 : (x + y) % 2 ? 1 : 0]; else if (mu > 0.81 && (x + y) % 2) cor = C.musgo[0];
          if (sob < 6) cor = esc(cor, sob < 3 ? 0.55 : 0.75); else if (!L(x - 2, y) || !L(x - 1, y)) cor = esc(cor, 0.72); else if (!L(x + 2, y) || !L(x, y + 2)) cor = C.chao[Math.max(0, q - 1)];
        } else {
          sob = 0; const k = dist[y];
          if (k <= FACE) { // face da rocha: fendas de pé e camadas
            const s = ruido(x, y * 0.35, 6, 7), t = k / FACE, cam = (y + Math.round(ruido(x, y, 9, 9) * 6)) % 9; let q = 1 + (s > 0.62 ? 1 : 0) + (t > 0.55 ? 1 : 0) - (s < 0.3 ? 1 : 0) + bay * 0.6; if (cam === 0) q -= 1; else if (cam === 1) q += 1; if (k > FACE - 2) q = 4; if (k < 3) q = 0;
            cor = C.face[Math.max(0, Math.min(4, Math.round(q)))];
          } else { const perto = dist[y] <= FACE + 3 || L(x - 3, y) || L(x + 3, y) || L(x, y - 3); cor = perto ? C.face[1] : C.topo[ruido(x, y, 20, 3) > 0.62 ? 2 : ruido(x, y, 7, 5) > 0.5 ? 1 : 0]; if (L(x - 1, y) || L(x + 1, y) || L(x, y - 1)) cor = C.face[3]; }
        }
        px[y * LW + x] = cor;
      }
    }
    g.putImageData(im, 0, 0);
    const r = VA.rng(66); for (let i = 0; i < 700; i++) { const x = (r() * LW) | 0, y = (r() * LH) | 0; if (!L(x - 4, y) || !L(x + 5, y) || !L(x, y - 7) || !L(x, y + 4)) continue; if (r() < 0.7) { R(g, CAV.chao[0], x, y + 1, 3, 1); R(g, CAV.chao[4], x, y, 2, 1); } else { R(g, CAV.chao[0], x - 1, y + 2, 5, 1); R(g, CAV.chao[3], x - 1, y, 4, 2); R(g, CAV.chao[4], x, y - 1, 2, 1); } }
    return c;
  };

  // ---------- dentro de casa: tábuas largas, papel de parede e lambri ----------
  const TAB0 = ['#5a3626', '#855034', '#a0663e', '#b87e4e', '#d29a64'], PAPEL0 = ['#33264e', '#46366a', '#554380', '#7560a4', '#c8a45c'];
  const A = VA.arte34;
  // paleta da Guilda Speratum (depois do prólogo): carvalho claro, reboco creme e tapete roxo com ouro
  A.CASA_GUILDA = { TAB: ['#6a4024', '#a06838', '#bc8248', '#d09a5c', '#e6b878'], PAPEL: ['#b89468', '#e2c896', '#eed8aa', '#d4b47c', '#b8823c'], TAP: ['#2e1c48', '#d49a34', '#f0c454', '#8060ae', '#46306e', '#624690'] };
  const dentroDeCasa = A.dentroDeCasa = (chao0, tapete, pal) => {
    const { TAB, PAPEL, TAP } = pal || { TAB: TAB0, PAPEL: PAPEL0, TAP: ['#5b1f3a', '#c8964c', '#f0cc80', '#b85a6c', '#7a2a48', '#983a56'] };
    const chao = P.margem(chao0, T.VAZIO);
    const H = chao.length, W = chao[0].length, { c, g } = tela(W * 16, H * 16), em = (x, y) => { const l = chao[Math.floor(y / 16)], k = l && l[Math.floor(x / 16)]; return k === undefined ? T.VAZIO : k; }, piso = (k) => k === T.MADEIRA || k === T.TAPETE, par = (k) => k === T.PAREDE || k === T.PAREDE_BASE;
    for (let y = 0; y < H * 16; y++) for (let x = 0; x < W * 16; x++) {
      const k = em(x, y), v = y & 15; let cor;
      if (piso(k)) {
        const lin = Math.floor(y / 8), w = y - lin * 8, dx = Math.floor(ruido(lin * 9, 4, 3, 2) * 40), col = Math.floor((x + dx) / 40), u = x + dx - col * 40, s = ruido(col * 9, lin * 7, 3, 5);
        let q = s < 0.4 ? 1 : s < 0.72 ? 2 : 3; if (w === 0) q++; if (ruido(x * 0.22, y * 1.6, 3, 6) > 0.7) q--;
        cor = w === 7 || u === 39 ? TAB[0] : TAB[Math.max(1, Math.min(4, q))]; if ((u === 2 || u === 36) && w === 3) cor = TAB[0];
        if (k === T.TAPETE && tapete) { const topo = em(x, y - 1) !== k || em(x, y + 1) !== k || em(x - 1, y) !== k || em(x + 1, y) !== k, b2 = em(x, y - 3) !== k || em(x, y + 3) !== k || em(x - 3, y) !== k || em(x + 3, y) !== k, los = Math.abs((x % 16) - 8) + Math.abs(v - 8); cor = topo ? TAP[0] : b2 ? TAP[1] : los < 2 ? TAP[2] : los < 4 ? TAP[3] : los === 7 ? TAP[4] : TAP[5]; }
        for (let a = 1; a <= 7; a++) if (par(em(x, y - a))) { cor = D.tom(cor, a < 4 ? 0.6 : 0.78); break; }
      } else if (k === T.PAREDE) {
        const topo = !par(em(x, y - 4)) && y > 3 ? 1 : 0, u = x & 15, faixa = (u >> 3) % 2; cor = PAPEL[faixa ? 2 : 1]; if (u === 0 || u === 8) cor = PAPEL[0];
        const a = Math.abs((x % 16) - 4), b = Math.abs(((y + 4) % 16) - 8); if (a + b < 3) cor = a + b < 1 ? PAPEL[4] : PAPEL[3]; else if (a === 0 && b < 5) cor = PAPEL[3];
        if (topo) cor = MAD[2];
      } else if (k === T.PAREDE_BASE) {
        const u = x & 15; cor = v < 5 ? PAPEL[(u >> 3) % 2 ? 2 : 1] : v === 5 ? MAD[4] : v === 6 ? MAD[3] : v === 7 ? MAD[0] : v > 13 ? (v === 14 ? MAD[3] : MAD[0]) : u < 2 || u > 13 ? MAD[2] : u === 2 || v === 8 ? MAD[0] : u === 13 || v === 13 ? MAD[3] : MAD[1];
      } else {
        const perto = (d) => [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [-d, -d], [d, -d], [-d, d]].some(([a, b]) => em(x + a, y + b) !== T.VAZIO); // borda da parede vista de cima
        cor = perto(1) ? MAD[0] : perto(3) ? MAD[2] : perto(4) ? MAD[4] : perto(6) ? MAD[1] : perto(7) ? '#241826' : '#120d1a';
      }
      R(g, cor, x, y);
    }
    return c;
  };

  // ---------- enfeites de cada lugar ----------
  // [desenho, x, y, sólido, luzes]; "plano" = pintado no chão
  const ENFEITES = {
    tryburg: { plano: [['v_horta0', 62, 240], ['v_horta1', 736, 552], ['v_horta0', 652, 676]], obj: [
      ['v_lenha', 312, 1038, [36, 8]], ['v_varal', 276, 580, [56, 4]], ['v_feno', 62, 552, [28, 8]], ['v_feno', 84, 570, [28, 8]], ['v_carrinho', 492, 612, [34, 8]], ['v_cepo', 214, 566, [20, 6]],
      ['v_banca0', 352, 338, [50, 12]], ['v_banca1', 352, 454, [50, 12]], ['v_banco', 418, 474, [32, 5]], ['v_banco', 480, 474, [32, 5]], ['v_canteiro', 400, 530, [42, 8]], ['v_canteiro2', 502, 530, [42, 8]], ['v_canteiro', 280, 466, [42, 8]], ['v_canteiro', 614, 340, [42, 8]],
      ['c3_barco', 776, 486], ['v_banco', 412, 936, [32, 5]], ['v_banco', 484, 936, [32, 5]], ['v_canteiro', 366, 938, [42, 8]], ['v_canteiro2', 530, 938, [42, 8]], ['v_lenha', 40, 816, [36, 8]], ['v_carrinho', 694, 884, [34, 8]], ['v_feno', 76, 896, [28, 8]], ['v_varal', 184, 1000, [56, 4]], ['v_cepo', 720, 1036, [20, 6]]], cercas: [[30, 246, 5], [30, 192, 5], [708, 558, 4], [620, 684, 4]], moitas: 100, juncos: true },
    riverwood: { plano: [['v_horta1', 640, 816], ['v_horta0', 600, 474]], obj: [
      ['v_lenha', 604, 722, [36, 8]], ['v_cepo', 200, 926, [20, 6]], ['v_lenha', 262, 478, [36, 8]], ['v_feno', 84, 480, [28, 8]], ['v_varal', 72, 420, [56, 4]], ['v_carrinho', 598, 528, [34, 8]], ['v_lenha', 596, 236, [36, 8]],
      ['v_canteiro', 374, 434, [42, 8]], ['v_canteiro2', 464, 434, [42, 8]], ['v_banco', 356, 292, [32, 5]], ['v_banco', 460, 292, [32, 5]], ['c4_rede', 666, 398, [26, 4]], ['c4_caixas', 632, 398, [32, 8]], ['v_banco', 384, 824, [32, 5]], ['v_banco', 452, 824, [32, 5]], ['v_canteiro', 420, 780, [42, 8]], ['v_lenha', 60, 716, [36, 8]], ['c4_caixas', 672, 716, [32, 8]], ['v_varal', 200, 872, [56, 4]], ['v_feno', 616, 900, [28, 8]], ['v_cepo', 70, 900, [20, 6]]], cercas: [[606, 822, 4], [568, 480, 4]], moitas: 100, juncos: true },
    estrada: { plano: [], obj: [['v_lenha', 986, 520, [36, 8]], ['v_cepo', 760, 524, [20, 6]]], cercas: [], moitas: 90, juncos: true },
    treino: { plano: [], obj: [['v_feno', 150, 112, [28, 8]], ['v_feno', 60, 200, [28, 8]]], cercas: [], moitas: 14 },
  };
  function enfeitar(id, d, m) {
    const e = ENFEITES[id], r = VA.rng(id.length * 7 + 3), ob = d.objetos, novos = [], W = d.w * 16, H = d.h * 16;
    const add = (tex, x, y, solido, luz) => { const o = { tex, x, y }; if (solido) o.solido = solido; if (luz) o.luzes = luz; novos.push(o); return o; };
    const clareira = (x, y) => id === 'estrada' && ((x - 870) / 200) ** 2 + ((y - 456) / 175) ** 2 < 1; // livre para a luta da noite
    const letra = (x, y) => (m[y >> 4] || [])[x >> 4];
    e.obj.forEach((o) => add(...o)); e.cercas.forEach(([x, y, n]) => { for (let i = 0; i < n; i++) add('v_cerca', x + 8 + i * 16, y, [16, 4]); });
    // árvores: tira as que ficam em cima do caminho, de uma casa, de um enfeite ou tampando alguém
    const marcos = [...ob.filter((o) => o.acao || o.grande || /^c3_barraca/.test(o.tex)), ...d.npcs], rects = [...e.plano.map(([, x, y]) => [x - 40, y - 46, x + 40, y + 60]), ...novos.map((o) => [o.x - 34, o.y - 20, o.x + 34, o.y + (o.tex === 'c3_barco' ? 10 : 58)])];
    const fica = [];
    d.objetos = ob.filter((o) => {
      if (o.solto) return !clareira(o.x, o.y) && ![[-16, 0], [0, 0], [16, 0], [0, -8]].some(([a, b]) => 'mwr'.includes(letra(o.x + a, o.y + b) || 'g'));
      if (!o.arv) return true;
      const perto = [[0, 0], [-12, 0], [12, 0], [0, 8]].some(([a, b]) => { const k = letra(o.x + a, o.y - 2 + b); return k && k !== 'g'; });
      if (perto || rects.some(([a, b, c, f]) => o.x > a && o.x < c && o.y > b && o.y < f)) return false;
      for (const n of marcos) { const l = n.grande || 14, dx = Math.abs(n.x - o.x); if (dx < l + 20 && o.y >= n.y - 8 && o.y < n.y + o.arv) return false; if (n.grande && dx < l && o.y < n.y && o.y > n.y - 40) return false; }
      if ((d.gatilhos || []).some((t) => o.x > t.x - 16 && o.x < t.x + t.w + 16 && o.y > t.y && o.y - o.arv < t.y + t.h && t.tipo !== 'evento')) return false;
      // a copa não pode cobrir o caminho: perto dele, vira moita
      for (let k = 16; k < o.arv - 6; k += 8) if ('dkm'.includes(letra(o.x, o.y - k) || 'g')) { o.tex = r() < 0.5 ? 'c3_moita' : 'c3_moita_f'; o.solido = [18, 4]; return id !== 'treino' && r() < 0.6 && !clareira(o.x, o.y); }
      if (id !== 'treino' && fica.some((f) => Math.abs(f.x - o.x) < 20 && Math.abs(f.y - o.y) < 14)) return false;
      fica.push(o); return true;
    });
    e.plano.forEach(([tex, x, y]) => novos.push({ tex, x, y, plano: true }));
    d.objetos.push(...novos);
    // moitas, pedras e cogumelos no gramado; juncos na beira do rio
    const longe = (x, y, k) => !d.objetos.some((o) => !o.plano ? Math.abs(o.x - x) < (o.grande || k) + 12 && Math.abs(o.y - y) < 16 : Math.abs(o.x - x) < 44 && y > o.y - 50 && y < o.y + 14) && !d.npcs.some((n) => Math.hypot(n.x - x, n.y - y) < 34) && !(d.gatilhos || []).some((t) => x > t.x - 24 && x < t.x + t.w + 24 && y > t.y - 20 && y < t.y + t.h + 20);
    for (let i = 0; i < e.moitas * 4; i++) {
      const x = 16 + ((r() * (W - 32)) | 0), y = 40 + ((r() * (H - 60)) | 0); if ([[0, 0], [-20, 0], [20, 0], [0, 14], [0, -14]].some(([a, b]) => letra(x + a, y + b) !== 'g') || !longe(x, y, 12)) continue;
      if (id === 'treino' && y > 60 && y < 300 && (x < 190 || x > 258)) continue;
      if (clareira(x, y)) continue;
      const q = r(); if (q < 0.22) add('c3_moita', x, y, [18, 4]); else if (q < 0.4) add('c3_moita_f', x, y, [18, 4]); else if (q < 0.55) add('c3_pedra', x, y, [18, 5]); else if (q < 0.75) add('c3_pedrinha', x, y, [9, 4]); else add(q < 0.9 ? 'v_cog0' : 'v_cog1', x, y);
      d.objetos.push(novos[novos.length - 1]);
    }
    if (e.juncos) for (let y = 20; y < H; y += 9) for (let x = 24; x < W - 24; x += 8) if (letra(x, y) === 's' && 'wr'.includes(letra(x - 16, y) || 'g') !== 'wr'.includes(letra(x + 16, y) || 'g') && r() < 0.3 && !e.plano.some(([, a, b]) => Math.abs(a - x) < 46 && y > b - 48 && y < b + 28)) d.objetos.push({ tex: 'c3_juncos', x: x + ((r() * 5) | 0), y });
  }

  // ---------- junta tudo ----------
  const vestir = (id, faz) => { const velho = VA.mapas[id]; VA.mapas[id] = (est) => { const d = velho(est); faz(d, est); return d; }; };
  ['tryburg', 'riverwood', 'estrada', 'treino'].forEach((id) => vestir(id, (d, est) => {
    const m = letras(d.chao, id), chao = d.chao, daGuilda = id === 'tryburg' && est.flags && est.flags.prologo, chave = 'v_' + id + (daGuilda ? '_g' : '');
    if (daGuilda) P.caixa(m, 22, 15, 37, 17, 'k'); // a calçada acompanha a fachada nova inteira, até o fim da ala de treino
    trocar(d.objetos, id, est); enfeitar(id, d, m);
    d.pintura = { id: chave, tela: () => P.pintar(chave, m, id === 'estrada' ? 'mata' : 'lago', (g) => pontes(chao).forEach(([x, y, w, h]) => ponte(g, x, y, w, h, id === 'riverwood'))) };
    d.letras = m; d.agua = 'rio'; d.clima = d.clima || (id === 'treino' ? null : 'folhas');
  }));
  vestir('toca', (d, est) => { trocar(d.objetos, 'toca', est); const chao = d.chao; let t; d.pintura = { id: 'v_toca', tela: () => t || (t = caverna(chao)) }; d.clima = 'poeira'; });
    // parede da taverna: estandarte na chaminé e os quatro quadros alinhados, com o mesmo espaço entre eles
  const PAREDE_TAVERNA = { quadro_jack: 114, quadro_ragnar: 138, quadro_maria: 162, quadro_grupo: 195, c4_retrato: 195 };
  ['guilda', 'quartos'].forEach((id) => vestir(id, (d) => { const chao = d.chao;
    if (id === 'guilda') { d.objetos = d.objetos.filter((o) => o.tex !== 'arandela'); d.objetos.forEach((o) => { if (PAREDE_TAVERNA[o.tex]) { o.x = PAREDE_TAVERNA[o.tex]; o.y = 37; } if (o.tex === 'c4_retrato' || o.tex === 'quadro_grupo') o.luzes = [[18, 10, 40]]; if (o.tex === 'estandarte_salao') { o.tex = 'v_flamula'; o.x = 73; o.y = 24; o.plano = false; o.alto = 1; } }); } let t; d.pintura = { id: 'v_' + id, tela: () => t || (t = dentroDeCasa(chao, id === 'quartos')) }; }));
  // objetos antigos que também aparecem nos mapas novos
  ['lago', 'cais'].forEach((id) => vestir(id, (d) => d.objetos.forEach((o) => { if (o.tex === 'fogueira' || o.tex === 'poste') luzes(o); })));

  // ---------- mata em volta: continua depois da borda, para o mapa nunca parecer cortado ----------
  const MATA = { tryburg: ['c3_arvore0', 'c3_arvore1', 'c3_arvore2'], riverwood: ['v_pinho0', 'v_pinho1', 'c3_arvore0', 'c3_arvore1'], estrada: ['v_pinho0', 'v_pinho1', 'v_pinho2', 'c3_arvore0'], treino: ['c3_arvore0', 'c3_arvore1', 'c3_arvore2'], lago: ['c3_arvore0', 'c3_arvore1', 'c3_arvore2'], cais: ['c3_arvore0', 'c3_arvore1'], nothing: ['c4_pinho0', 'c4_pinho1', 'c4_pinho2'] };
  Object.keys(MATA).forEach((id) => vestir(id, (d) => {
    const M = P.margem(d.letras || d.m), k = P.MARGEM, W = d.w * 16, H = d.h * 16, r = VA.rng(id.length * 13 + 1), L = MATA[id], fora = 'gn', topo = H < 480 ? -84 : 0;
    const em = (x, y) => (M[Math.floor(y / 16) + k] || [])[Math.floor(x / 16) + k];
    for (let y = topo; y < H + 150; y += 15) for (let x = W < 700 ? -96 : -10; x < W + (W < 700 ? 96 : 10); x += 22) { // mapa largo: a câmera nunca passa dos lados
      const a = Math.round(x + r() * 14 - 7), b = Math.round(y + r() * 8 - 4); if (a > -8 && a < W + 8 && b > -2 && b < H + 46) continue;
      if (b >= H && a > -8 && a < W + 8 && b < H + 58 && r() < 0.4) continue;
      const yy = Math.min(b, H + 90); if (W >= 700 && b < H) continue; if (![[0, 0], [-22, 0], [22, 0], [0, -12], [-12, -34], [12, -34]].every(([p, q]) => fora.includes(em(a + p, yy + q) || 'g'))) continue;
      d.objetos.push({ tex: L[(r() * L.length) | 0], x: a, y: b });
    }
  }));

  // paleta da mata: a do lago, um pouco mais fechada
  P.PAL.mata = Object.assign({}, P.PAL.lago, { g: ['#2a683e', '#388344', '#4a9a4a', '#66b054', '#94cf68'], gb: '#1f5034' });

  // folhas ao vento e poeira de luz na caverna
  const clima = VA.clima34;
  VA.clima34 = function (cena) {
    const c = cena.def.clima; if (c !== 'folhas' && c !== 'poeira') return clima(cena);
    const area = new Phaser.Geom.Rectangle(0, 0, cena.W, cena.H), some = { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * (c === 'folhas' ? 0.85 : 0.5) };
    cena.add.particles(0, 0, 'particula', c === 'folhas'
      ? { emitZone: { type: 'random', source: area }, lifespan: 5200, frequency: 260, speedX: { min: 8, max: 22 }, speedY: { min: 5, max: 13 }, scale: { min: 0.5, max: 0.9 }, alpha: some, tint: [0xa4dc68, 0xfbd2da, 0xf0c454] }
      : { emitZone: { type: 'random', source: area }, lifespan: 5000, frequency: 160, speedY: { min: -6, max: -1 }, speedX: { min: -3, max: 3 }, scale: { min: 0.3, max: 0.55 }, alpha: some, tint: [0xc4a0f8, 0x8a7ac8] }).setDepth(c === 'folhas' ? 899999 : 900002);
  };
})();
