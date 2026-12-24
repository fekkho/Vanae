// VANAE — mapas dos Capítulos 3 e 4: Lago Espelho, Templo Afundado, Porto Cinza e Cais Velho.
// O chão é pintado por js/pintor.js; aqui ficam as grades de terreno, os objetos e as pessoas.
(function () {
  const VA = window.VA;
  const P = VA.pintor;
  const px = (t) => t * 16 + 8, base = (t) => t * 16 + 15;

  // o grupo entra junto e segue o herói (grupo.js: def.grupo)
  const grupo = (est, sp) => Object.keys(VA.CLASSES).filter((c) => c !== est.classe)
    .map((c, i) => ({ id: c, char: c, x: sp.x + (i % 2 ? 9 : -9), y: sp.y + 4 + i * 3, dir: 'up', fala: 'heroi_' + c }));
  const livre = (m, x, y) => m[y] && m[y][x] !== undefined && !P.solido(m[y][x]);
  const tudo = (m, x0, y0, x1, y1, tipos) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!m[y] || !tipos.includes(m[y][x])) return false; return true; };
  // espalha enfeites sem encostar nos caminhos nem nos objetos grandes
  function espalhar(m, objetos, r, n, tipos, folga, faz, area) {
    const [ax, ay, bx, by] = area || [0, 0, m[0].length - 1, m.length - 1];
    for (let i = 0; i < n; i++) {
      const tx = ax + ((r() * (bx - ax + 1)) | 0), ty = ay + ((r() * (by - ay + 1)) | 0);
      if (!tudo(m, tx - folga, ty - folga, tx + folga, ty + folga, tipos)) continue;
      const x = px(tx) + ((r() * 8) | 0) - 4, y = base(ty) - ((r() * 5) | 0);
      if (objetos.some((o) => Math.abs(o.x - x) < (o.larg || 20) && y > o.y - (o.alto || 14) && y < o.y + (o.acao || o.gente ? 64 : 16))) continue;
      objetos.push(faz(x, y, r));
    }
  }
  const fechar = (id, def, tema, extra) => {
    def.w = def.m[0].length; def.h = def.m.length;
    def.chao = P.colisao(def.m);
    const m = def.m;
    def.pintura = { id, tela: () => P.pintar(id, m, tema, extra) };
    def.objetos = def.objetos.filter((o) => !o.gente);
    def.alvos = []; def.grupo = true; def.gatilhos = def.gatilhos || [];
    return def;
  };

  // ==================== Lago Espelho ====================
  VA.mapas.lago = function (est) {
    const f = est.flags, W = 60, H = 48, m = P.grade(W, H, 'g'), baixo = f.c3 >= 3 || !!f.cap3;
    P.bola(m, 30, 17, 25, 13, 's'); P.bola(m, 30, 17, 23.4, 11.6, 'r'); P.bola(m, 30, 17, 21.6, 10, 'w');
    P.caixa(m, 24, 29, 36, 32, 's');
    // trilhas: entrada, casa do Bento, acampamento e a volta do lago
    P.trilha(m, [[30, 47], [30, 38], [29, 33]], 3, 'd', 'g');
    P.trilha(m, [[30, 38], [20, 37], [12, 37], [5, 32], [3, 20], [6, 8], [16, 3], [30, 2], [44, 3], [54, 8], [57, 20], [55, 31], [58, 36], [57, 41], [52, 44], [42, 44], [31, 43]], 2, 'd', 'g');
    P.trilha(m, [[20, 37], [19, 30]], 2, 'd', 'g');
    P.caixa(m, 18, 24, 19, 30, 'm'); // cais da pescaria
    if (baixo) { // a água baixou: ilha, calçada de pedra e bancos de areia
      P.bola(m, 30, 17, 9, 5, 'r'); P.bola(m, 30, 17, 7, 3.6, 's'); P.caixa(m, 25, 15, 35, 19, 'p'); P.caixa(m, 27, 18, 33, 28, 'r'); P.caixa(m, 28, 18, 32, 29, 'p');
    }
    const r = VA.rng(77), objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex));
    O('c3_casebre', 200, 560, { solido: [58, 26], larg: 60, alto: 80, luzes: [[19, 51, 34], [58, 51, 34]], acao: 'bento_casa', ay: 556, raio: 20 });
    O('c3_barco', 246, 458, { solido: [44, 8], larg: 40 });
    O('c4_rede', 152, 562, { solido: [26, 4] });
    [[692, 600], [728, 552], [784, 532], [838, 552], [872, 600]].forEach(([x, y], i) => O('c3_barraca' + i, x, y, { solido: [34, 10], larg: 50, alto: 50 })); // uma para cada herói
    objetos.push({ gente: true, x: 784, y: 664, larg: 116, alto: 150 }, { gente: true, x: 692, y: 600, larg: 50, alto: 70 });
    O('v_troncop', 744, 626, { plano: true }); O('v_tronco3', 826, 618, { plano: true }); O('v_tronco2', 784, 584, { plano: true });
    O('fogueira', 784, 612, { solido: [18, 6], larg: 50, luzes: [[19, 20, 90]], id: 'fogueira', acao: 'fogueira_lago' });
    if (baixo) {
      O('c3_fachada', 488, 312, { solidos: [[6, 22, 132, 44], [6, 60, 48, 26], [90, 60, 48, 26]], larg: 90, alto: 110, luzes: [[72, 22, 50], [72, 66, 46]] });
      [[456, 380], [520, 380], [456, 444], [520, 444]].forEach(([x, y], i) => O(i % 3 ? 'c3_coluna_q' : 'c3_coluna', x - (x < 488 ? 6 : -6), y, { solido: [16, 5] }));
    } else [[440, 258], [488, 238], [536, 262], [470, 292], [512, 306]].forEach(([x, y], i) => O('c3_coluna_q', x, y, { solido: [16, 5], luzes: i === 1 ? [[11, 14, 70]] : [] }));
    // pedras-sino em volta do lago
    const SINOS = { lua: [76, 204], peixe: [404, 520], folha: [884, 214], estrela: [640, 548] };
    const aceso = f.c3 >= 3 || f.cap3;
    for (const k in SINOS) { const on = aceso || (f.c3sinos || []).includes(k); O('c3_sino_' + k + (on ? '_on' : ''), ...SINOS[k], { id: 'sino_' + k, solido: [18, 7], acao: 'sino_' + k, raio: 20, rotulo: 'Tocar', larg: 30, alto: 40, luzes: on ? [[12, 22, 50]] : [] }); }
    // lanternas dos afogados
    [[120, 392], [100, 110], [470, 64], [866, 112], [850, 470]].forEach(([x, y], i) => { const on = (f.lantAcesas || []).includes(i); O(on ? 'c3_lanterna_on' : 'c3_lanterna', x, y, { id: 'lant' + i, solido: [6, 4], acao: 'lanterna_' + i, raio: 18, rotulo: on ? undefined : 'Acender', luzes: on ? [[7, 7, 60]] : [] }); });
    // páginas da Isadora (duas aqui, duas no templo)
    if (f.capitulo3) [[52, 420], [640, 38]].forEach(([x, y], i) => { if (!(f.paginas || []).includes(i)) O('c3_pagina', x, y, { id: 'pagina' + i, acao: 'pagina_' + i, raio: 18, rotulo: 'Pegar' }); });
    O('placa', 516, 700, { solido: [8, 4], acao: 'placa_lago', raio: 18, rotulo: 'Ler' });
    [[330, 520, 1], [640, 492, 0], [250, 116, 0], [720, 120, 1], [110, 300, 0], [872, 320, 1]].forEach(([x, y, k]) => O(k ? 'c3_moita_f' : 'c3_moita', x, y, { solido: [20, 4] }));
    [[268, 566], [150, 404], [820, 616], [784, 640], [488, 736], [304, 500]].forEach(([x, y]) => objetos.push({ gente: true, x, y, larg: 22 }));
    espalhar(m, objetos, r, 520, 'g', 1, (x, y, q) => { const v = q(); return { tex: 'c3_arvore' + (v < 0.45 ? 0 : v < 0.85 ? 1 : 2), x, y, solido: [9, 5], larg: 27, alto: 26 }; });
    espalhar(m, objetos, r, 90, 'g', 0, (x, y, q) => { const v = q(); return v < 0.5 ? { tex: v < 0.25 ? 'c3_moita_f' : 'c3_moita', x, y, solido: [20, 4], larg: 20 } : { tex: v < 0.7 ? 'c3_pedra' : 'c3_pedrinha', x, y, solido: [v < 0.7 ? 18 : 9, 4] }; });
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, x = 488 + Math.cos(a) * 366, y = 280 + Math.sin(a) * 182; if (Math.abs(x - 488) > 70 || y < 280) if (Math.abs(x - 304) > 26) O('c3_juncos', x | 0, y | 0, {}); }
    const npcs = [
      { id: 'bento', char: 'bento', x: 268, y: 566, dir: 'down', fala: 'bento' },
      { id: 'lia', char: 'lia', x: 150, y: 404, dir: 'down', fala: 'lia' },
    ];
    if (f.c3 >= 1) npcs.push({ id: 'laysa', char: 'laysa', x: 820, y: 616, dir: 'left', fala: 'laysa_lago' });
    const spawns = { sul: { x: 488, y: 736, dir: 'up' }, templo: { x: 488, y: 326, dir: 'down' }, acampamento: { x: 760, y: 634, dir: 'right' }, cais: { x: 304, y: 470, dir: 'up' } };
    if (f.capitulo3) npcs.push(...grupo(est, spawns.sul));
    const gatilhos = [{ tipo: 'saida', x: 440, y: H * 16 - 10, w: 100, h: 10, alvo: ['riverwood', 'norte'] }];
    if (baixo) gatilhos.push({ tipo: 'evento', id: 'porta_templo', x: 472, y: 270, w: 32, h: 20 });
    return fechar(baixo ? 'lago2' : 'lago1', { nome: 'Lago Espelho', m, objetos, npcs, gatilhos, spawns, escuro: 'externo', clima: 'vagalume' }, 'lago');
  };

  // ==================== Templo Afundado ====================
  // espelhos da ala oeste: posição na sala de 15×13 e virada inicial (errada de propósito)
  VA.ESPELHOS = { origem: [3, 40], larg: 15, alt: 13, emissor: [0, 1], receptor: [13, 3], pecas: [[4, 1, '/'], [4, 6, '/'], [9, 6, '\\'], [9, 3, '\\'], [7, 3, '/'], [9, 10, '\\']], certo: ['\\', '\\', '/', '/'] };
  function salas(m) { // parede em volta de tudo que é chão
    const H = m.length, W = m[0].length, c = m.map((l) => l.slice());
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (c[y][x] !== 'v') continue;
      for (let b = -1; b <= 3 && m[y][x] === 'v'; b++) for (let a = -1; a <= 1; a++) if (c[y + b] && c[y + b][x + a] !== undefined && c[y + b][x + a] !== 'v') { m[y][x] = 'P'; break; } }
  }
  VA.mapas.templo = function (est) {
    const f = est.flags, W = 58, H = 58, m = P.grade(W, H, 'v');
    P.caixa(m, 20, 44, 37, 55, 'p'); P.caixa(m, 28, 56, 29, 57, 'p');
    P.caixa(m, 3, 40, 17, 52, 'p'); P.caixa(m, 18, 47, 19, 48, 'p');
    P.caixa(m, 40, 42, 54, 52, 'p'); P.caixa(m, 38, 47, 39, 48, 'p');
    P.caixa(m, 28, 34, 29, 43, 'p'); P.caixa(m, 18, 24, 39, 33, 'p'); P.caixa(m, 28, 20, 29, 23, 'p'); P.caixa(m, 14, 4, 43, 19, 'p');
    salas(m);
    P.caixa(m, 28, 45, 29, 55, 't'); P.caixa(m, 28, 25, 29, 33, 't');
    // água que ainda escorre
    P.caixa(m, 22, 45, 24, 46, 'r'); P.caixa(m, 33, 45, 35, 46, 'r'); P.caixa(m, 41, 49, 43, 51, 'r'); P.caixa(m, 51, 49, 53, 51, 'r'); P.caixa(m, 19, 31, 21, 32, 'r'); P.caixa(m, 36, 31, 38, 32, 'r');
    P.caixa(m, 14, 5, 17, 7, 'r'); P.caixa(m, 40, 5, 43, 7, 'r'); P.caixa(m, 14, 17, 16, 18, 'r'); P.caixa(m, 41, 17, 43, 18, 'r');
    const objetos = [], O = (tex, x, y, ex) => objetos.push(Object.assign({ tex, x, y }, ex));
    const bras = (x, y) => O('c3_braseiro', x, y, { solido: [10, 5], luzes: [[9, 8, 84]] });
    [[336, 716], [592, 716], [336, 868], [592, 868], [60, 660], [272, 820], [656, 690], [872, 690], [304, 402], [624, 402], [304, 520], [624, 520], [240, 82], [688, 82], [240, 300], [688, 300], [464, 74]].forEach(([x, y]) => bras(x, y));
    [[376, 760], [552, 760], [376, 850], [552, 850], [350, 450], [578, 450], [350, 530], [578, 530], [330, 130], [598, 130], [330, 250], [598, 250]].forEach(([x, y], i) => O(i % 5 === 3 ? 'c3_coluna_q' : 'c3_coluna', x, y, { solido: [16, 6] }));
    // portas e selos
    const luzOk = f.c3luz, aguaOk = f.c3agua;
    O(luzOk ? 'c3_selo_on' : 'c3_selo', 432, 694, { id: 'selo_luz', plano: true, luzes: luzOk ? [[8, 9, 34]] : [] }); O(aguaOk ? 'c3_selo_on' : 'c3_selo', 496, 694, { id: 'selo_agua', plano: true, luzes: aguaOk ? [[8, 9, 34]] : [] });
    if (!(f.c3 >= 5)) O('c3_porta', 464, 703, { id: 'porta1', solido: [34, 14], acao: 'porta_templo1', raio: 24, rotulo: 'Olhar' });
    if (!(f.c3 >= 6)) O('c3_porta', 464, 383, { id: 'porta2', solido: [34, 14], acao: 'porta_templo2', raio: 24, rotulo: 'Olhar' });
    // ala oeste: luz e espelhos
    const E = VA.ESPELHOS, [ox, oy] = E.origem;
    O('c3_emissor', px(ox + E.emissor[0]), base(oy + E.emissor[1]) + 1, { solido: [14, 8], luzes: [[12, 14, 40]] });
    O(luzOk ? 'c3_cristal_on' : 'c3_cristal_off', px(ox + E.receptor[0]), base(oy + E.receptor[1]) + 1, { id: 'receptor', solido: [12, 8], luzes: luzOk ? [[12, 12, 70]] : [] });
    E.pecas.forEach(([a, b, ini], i) => { const v = luzOk && i < 4 ? E.certo[i] : (f.c3esp && f.c3esp[i]) || ini; O(v === '/' ? 'c3_espelho_a' : 'c3_espelho_b', px(ox + a), base(oy + b) + 1, { id: 'espelho' + i, solido: [12, 8], acao: 'espelho_' + i, raio: 16, rotulo: 'Girar' }); });
    // ala leste: comportas
    O(aguaOk ? 'c3_painel_on' : 'c3_painel', 760, 684, { id: 'painel', solido: [38, 10], acao: 'comportas', raio: 22, rotulo: 'Mexer' });
    [[720, 826], [856, 736], [690, 750]].forEach(([x, y]) => O('c3_vaso', x, y, { solido: [9, 4] }));
    // galeria
    [[340, 0], [400, 1], [528, 2], [588, 3]].forEach(([x, k]) => O('c3_mural' + k, x, 380, { acao: 'mural_' + k, ay: 392, raio: 18, rotulo: 'Olhar', luzes: [[26, 20, 40]] }));
    O('c3_sino', 464, 486, { id: 'coro', solido: [46, 10], acao: 'coro', raio: 28, rotulo: 'Ouvir', luzes: [[30, 36, 60]] });
    // arena
    O('c3_adormecida', 464, 122, { solido: [88, 14], acao: 'adormecida', raio: 34, rotulo: 'Olhar', luzes: [[20, 24, 60]] });
    [[250, 180, 1], [680, 186, 1]].forEach(([x, y]) => O('c3_cristal', x, y, { solido: [14, 5], luzes: [[12, 14, 50]] }));
    if (f.capitulo3) [[64, 818], [860, 826]].forEach(([x, y], i) => { if (!(f.paginas || []).includes(i + 2)) O('c3_pagina', x, y, { id: 'pagina' + (i + 2), acao: 'pagina_' + (i + 2), raio: 18, rotulo: 'Pegar' }); });
    const spawns = { entrada: { x: 464, y: 892, dir: 'up' }, galeria: { x: 464, y: 532, dir: 'up' }, arena: { x: 464, y: 318, dir: 'up' } };
    const gatilhos = [{ tipo: 'saida', x: 440, y: H * 16 - 10, w: 48, h: 10, alvo: ['lago', 'templo'] }, { tipo: 'evento', id: 'galeria', x: 440, y: 500, w: 48, h: 24 }, { tipo: 'evento', id: 'arena_templo', x: 400, y: 262, w: 128, h: 20 }];
    return fechar('templo', { nome: 'Templo Afundado', m, objetos, npcs: grupo(est, spawns.entrada), gatilhos, spawns, escuro: 'caverna', clima: 'gotas' }, 'templo', (g) => {
      // círculo gravado no chão da arena
      const c = [464, 200]; for (let k = 0; k < 360; k += 1) for (const [r, cor] of [[74, '#2a4a55'], [73, '#9cc8bf'], [60, '#2a4a55']]) VA.desenho.R(g, cor, Math.round(c[0] + Math.cos(k * 0.01745) * r), Math.round(c[1] + Math.sin(k * 0.01745) * r * 0.62));
      ['lua', 'peixe', 'folha', 'estrela', 'onda'].forEach((n, i) => { const a = i * 1.2566 - 1.57; VA.arte34.glifo(g, n, Math.round(c[0] + Math.cos(a) * 67) - 3, Math.round(c[1] + Math.sin(a) * 42) - 3, '#8fe4e0'); });
    });
  };

  VA.mapas34 = { grupo, espalhar, fechar, salas }; // Porto Cinza, Cais Velho e interiores: js/mapas-reino.js

  // ---------- o que se mexe no ar ----------
  VA.clima34 = function (cena) {
    const c = cena.def.clima, W = cena.W, H = cena.H;
    if (!c) return;
    const area = new Phaser.Geom.Rectangle(0, 0, W, H);
    const emite = (cfg, prof) => cena.add.particles(0, 0, 'particula', Object.assign({ emitZone: { type: 'random', source: area } }, cfg)).setDepth(prof || 900002);
    if (c === 'vagalume') emite({ lifespan: 3800, frequency: 90, speedX: { min: -8, max: 8 }, speedY: { min: -9, max: 5 }, scale: { start: 0.55, end: 0.3 }, alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.9 }, tint: [0xfff2a0, 0xc8ff9a, 0xaef4ff] });
    if (c === 'gotas') emite({ lifespan: 5000, frequency: 110, speedY: { min: -7, max: -2 }, scale: { start: 0.5, end: 0.2 }, alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.6 }, tint: [0x8ff4f0, 0x5cb8d8] });
    if (c === 'neve') cena.add.particles(0, 0, 'particula', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-60, -120, W + 120, H) }, lifespan: 6000, frequency: 26, speedY: { min: 16, max: 34 }, speedX: { min: -14, max: 4 }, scale: { min: 0.3, max: 0.75 }, alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.min(1, t * 8, (1 - t) * 5) }, tint: 0xffffff }).setDepth(900002);
    if (c === 'nevoa') {
      if (!cena.textures.exists('nevoa34')) { // nuvem de névoa em faixas de pixels
        const { c: t, g } = VA.desenho.tela(160, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 160; x++) { const d = 1 - Math.hypot((x - 80) / 80, (y - 24) / 24), v = d + (VA.pintor.ruido(x, y * 2, 16, 3) - 0.5) * 0.7; if (v > 0.25) { g.fillStyle = `rgba(184,196,228,${v > 0.6 ? 0.3 : v > 0.42 ? 0.2 : 0.1})`; g.fillRect(x, y, 1, 1); } } cena.textures.addCanvas('nevoa34', t);
      }
      cena.nevoa34 = [];
      for (let i = 0; i < 16; i++) { const n = cena.add.image(Math.random() * W, Math.random() * H, 'nevoa34').setScale(1.4 + Math.random()).setDepth(900002); cena.nevoa34.push(n); cena.tweens.add({ targets: n, x: n.x + 90, duration: 14000 + Math.random() * 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); }
    }
  };
})();
