// VANAE — a missão do Mestre Hálvar e o campo de treino reformado (v2.3.1).
//
// MISSÃO "Um campo de verdade": abre depois do Ato I, Capítulo 1 (flag a1fim). Faltam quatro coisas, cada uma com um minigame (js/campo-jogos.js):
//   madeira (Lenhador, Riverwood) · pregos (Brida, ferraria) · cristal (Toca do Alfa) · tinta (Selka, guilda)
// Flags: q_campo (1 aceitou · 2 campo pronto), campoItens (o que já conseguiu), campoErros (tentativas de cada minigame),
//        campoAviso (já soube da missão), campoEstreia (a cena do campo novo ainda vai passar). No save: campoTiro (recorde da prova de tiro).
//
// CAMPO NOVO: C.pronto(est) decide qual pátio aparece. O velho está em js/mapas.js + js/guilda.js. O novo é o C.patio daqui.
//   Só depois dele o livro chama chefes (js/livro.js).
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, D = VA.desenho, A = VA.arte34, P = VA.pintor, $ = (id) => document.getElementById(id);
  const { R, linha, circulo, elipse, textoPixel } = D, { obj, bola, bloco, sombra, MAD, OURO, PEN } = A;
  const C = (VA.campo = {}), fl = () => (VA.estado && VA.estado.flags) || {}, HAL = (t, op) => F('guarda', H.INSTRUTOR, t, op);
  C.pronto = (est) => !!(est && est.flags && est.flags.prologo && est.flags.q_campo >= 2);
  const travar = (cena, sim) => { cena.emCena = sim; cena.travado = sim; if (sim) cena.parar(cena.player); };

  // ==================== lugares ====================
  const W = 672, Hh = 448, MEIO = W / 2, LINHA = 236; // LINHA: de onde se atira
  const VELHO = { circulo: { x: 344, y: 150 }, livro: { x: 300, y: 228 }, area: { x0: 290, x1: 398, y0: 108, y1: 196 } };
  const NOVO = { circulo: { x: 512, y: 172 }, livro: { x: 446, y: 266 }, area: { x0: 404, x1: 620, y0: 116, y1: 238 } };
  const POSTO_VELHO = JSON.parse(JSON.stringify(VA.POSTOS.treino)), POSTO_NOVO = { templario: [372, 150, 'left'], paladina: [622, 288, 'left'], barbaro: [58, 206, 'right'], pirata: [660, 300, 'left'], anao: [58, 276, 'down'] };
  const usar = (novo) => { const l = novo ? NOVO : VELHO; Object.assign(H.circuloTreino, l.circulo); Object.assign(H.livroTreino, l.livro); Object.assign(H.areaTreino, l.area); for (const c in POSTO_NOVO) VA.POSTOS.treino[c] = novo ? [...POSTO_NOVO[c], POSTO_VELHO[c][3]] : POSTO_VELHO[c]; };

  // ==================== desenhos ====================
  const ROXO = ['#2e1c48', '#46306e', '#624690', '#8060ae', '#b498dc'], PALHA = ['#a87c3c', '#c89c4c', '#e0bc64', '#f0d488', '#fff0b8'], ACO = ['#3c4460', '#5e6a86', '#8a98b4', '#b8c6d8', '#eef6ff'], COURO = ['#4a2a1e', '#6b4028', '#8c5a34', '#ad7a46', '#d2a262'];
  const runa = (g, x, y, k, c) => [[0, -3], [0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [k % 2 ? 1 : -1, -2], [k % 2 ? 2 : -2, -1], [k % 3 ? -1 : 1, 1], [k % 3 ? -2 : 2, 2]].forEach(([a, b]) => R(g, c, x + a, y + b));
  const circuloGrande = (so) => { // so = só as linhas claras (o brilho que pulsa por cima)
    const { c, g } = D.tela(176, 108), X = 88, Y = 54, arg = (rx, ry, cor, w) => { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 6.3); g.stroke(); };
    if (!so) { elipse(g, X, Y, 86, 52, '#221838'); elipse(g, X, Y, 84, 50, '#3a2860'); elipse(g, X, Y, 80, 47, '#2a1c48'); elipse(g, X, Y, 60, 34, '#3a2860'); elipse(g, X, Y, 57, 32, '#241840'); }
    const cor = so ? '#e0c8ff' : '#9268dc', pts = Array.from({ length: 6 }, (_, k) => [Math.round(X + Math.cos((k / 6) * 6.283 - 1.571) * 56), Math.round(Y + Math.sin((k / 6) * 6.283 - 1.571) * 31)]);
    arg(82, 48.5, cor, 1); arg(59, 33, cor, 1); arg(20, 11, cor, 1); [0, 2, 4, 1, 3, 5].forEach((k) => { const a = pts[k], b = pts[(k + 2) % 6]; linha(g, ...a, ...b, cor); });
    for (let k = 0; k < 16; k++) { const n = (k / 16) * 6.283; runa(g, Math.round(X + Math.cos(n) * 70), Math.round(Y + Math.sin(n) * 41), k, so ? '#ffffff' : '#c8a0ff'); } return c;
  };
  const alvo = (ouro) => obj(26, 38, (g) => { sombra(g, 13, 35, 10, 2); linha(g, 8, 20, 3, 34, MAD[1]); linha(g, 9, 20, 4, 34, MAD[3]); linha(g, 17, 20, 22, 34, MAD[1]); linha(g, 16, 20, 21, 34, MAD[3]); R(g, MAD[2], 12, 20, 2, 13); (ouro ? [[11, OURO[1]], [10, OURO[3]], [7, '#c8445a'], [4, OURO[4]], [1, '#c8445a']] : [[11, '#8a5c38'], [10, '#f4ecd8'], [7, '#c8445a'], [4, '#f4ecd8'], [1, '#c8445a']]).forEach(([r, c]) => circulo(g, 13, 13, r, c)); R(g, 'rgba(255,255,255,.35)', 6, 6, 5, 1); });
  const alvoCaido = obj(26, 38, (g) => { sombra(g, 13, 35, 11, 2); elipse(g, 13, 32, 11, 3, '#8a5c38'); elipse(g, 13, 31, 10, 2, '#d8c8a8'); R(g, MAD[3], 3, 33, 4, 2); R(g, MAD[3], 19, 33, 4, 2); });
  const trilho = obj(8, 104, (g) => { for (let y = 3; y < 101; y += 8) { R(g, MAD[1], 0, y, 8, 3); R(g, MAD[3], 0, y, 8, 1); } [1, 5].forEach((x) => { R(g, ACO[1], x, 0, 2, 104); R(g, ACO[3], x, 0, 1, 104); }); });
  const linhaChao = () => { const { c, g } = D.tela(5, 112); for (let y = 0; y < 112; y++) if (y % 14 < 10) { R(g, 'rgba(255,248,224,.85)', y % 5 ? 1 : 0, y, 3, 1); } return c; };
  const placar = obj(52, 52, (g) => { [8, 40].forEach((x) => { R(g, MAD[1], x, 30, 4, 20); R(g, MAD[3], x, 30, 1, 20); }); bloco(g, 0, 0, 52, 36, MAD); R(g, '#22303a', 4, 12, 44, 20); textoPixel(g, 'TIRO', 26, 3, OURO[4]); circulo(g, 13, 22, 7, '#f4ecd8'); circulo(g, 13, 22, 5, '#c8445a'); circulo(g, 13, 22, 2, '#f4ecd8'); [16, 21, 26].forEach((y, i) => { R(g, '#c8d4d0', 25, y, 18 - i * 4, 1); R(g, OURO[3], 45, y, 2, 1); }); });
  const mesa = obj(92, 50, (g) => {
    sombra(g, 46, 46, 42, 2); [6, 80].forEach((x) => { R(g, MAD[1], x, 26, 6, 19); R(g, MAD[3], x, 26, 2, 19); }); R(g, MAD[1], 10, 36, 72, 3); R(g, MAD[3], 10, 35, 72, 1); bloco(g, 0, 18, 92, 10, MAD); R(g, MAD[4], 1, 18, 90, 1); R(g, OURO[2], 0, 28, 92, 1);
    [[6, '#a02c3a', '#c8445a'], [58, '#26406e', '#3a6aa8']].forEach(([x, a, b]) => { R(g, a, x, 17, 28, 8); R(g, b, x, 17, 28, 4); R(g, OURO[3], x, 24, 28, 1); });
    for (let k = 0; k < 17; k++) { R(g, ACO[4], 11 + k, 21 - (k >> 2)); R(g, ACO[2], 11 + k, 22 - (k >> 2)); } R(g, OURO[2], 10, 18, 2, 7); R(g, MAD[1], 7, 22, 4, 2); // espada
    R(g, MAD[1], 62, 21, 18, 2); R(g, MAD[4], 62, 21, 18, 1); bloco(g, 77, 16, 7, 10, ACO); // martelo
    R(g, OURO[1], 45, 2, 3, 17); R(g, OURO[3], 45, 2, 1, 17); R(g, OURO[1], 40, 18, 13, 2); R(g, OURO[2], 34, 4, 25, 2); R(g, OURO[4], 34, 4, 25, 1); circulo(g, 46, 2, 2, OURO[3]); [[34, 0], [58, 2]].forEach(([x, d]) => { linha(g, x, 5, x - 4, 11 + d, OURO[1]); linha(g, x, 5, x + 4, 11 + d, OURO[1]); R(g, OURO[1], x - 5, 11 + d, 11, 2); R(g, OURO[4], x - 5, 11 + d, 11, 1); }); // balança
  });
  const medidor = obj(34, 50, (g) => {
    sombra(g, 17, 47, 12, 2); R(g, MAD[1], 15, 32, 5, 13); R(g, MAD[3], 15, 32, 2, 13); bloco(g, 7, 42, 21, 4, MAD); R(g, MAD[1], 2, 18, 30, 4); R(g, MAD[3], 2, 18, 30, 1); [2, 28].forEach((x) => bola(g, x + 1, 20, 3, 3, ACO));
    bola(g, 17, 25, 9, 11, COURO); [17, 32].forEach((y) => { R(g, ACO[1], 9, y, 17, 2); R(g, ACO[3], 9, y, 17, 1); }); circulo(g, 17, 25, 6, OURO[1]); circulo(g, 17, 25, 5, '#f8f0d8'); for (let k = 0; k < 7; k++) { const n = Math.PI + (k / 6) * Math.PI; R(g, k > 4 ? '#c8445a' : '#5a4a40', Math.round(17 + Math.cos(n) * 4), Math.round(26 + Math.sin(n) * 4)); } linha(g, 17, 26, 20, 23, '#c8445a'); R(g, '#2a1a22', 17, 26);
    bola(g, 17, 8, 6, 6, ACO); R(g, '#1a1826', 12, 8, 11, 2); R(g, '#1a1826', 17, 10, 1, 4); R(g, OURO[3], 12, 3, 11, 1); R(g, '#c8445a', 16, 0, 3, 4);
  });
  const mastro = obj(26, 74, (g) => { sombra(g, 7, 71, 5, 1); R(g, MAD[1], 5, 6, 4, 65); R(g, MAD[3], 5, 6, 1, 65); circulo(g, 6, 4, 3, OURO[3]); R(g, OURO[4], 5, 3, 1, 1); bloco(g, 2, 67, 10, 5, PEN); for (let y = 10; y < 46; y++) { const w = y > 36 ? 15 - Math.abs(((y - 36) * 1.5) | 0) + 0 : 15, o = Math.round(Math.sin(y * 0.24) * 1); if (w > 0) for (let x = 0; x < w; x++) R(g, x < 1 || x > w - 2 ? OURO[2] : ROXO[x + o > 9 ? 1 : x + o > 4 ? 2 : 3], 9 + x, y); } linha(g, 16, 16, 12, 24, '#fdf6dc'); linha(g, 16, 16, 20, 24, '#fdf6dc'); linha(g, 12, 24, 20, 24, '#fdf6dc'); });
  const pilha = obj(62, 40, (g) => { sombra(g, 31, 37, 28, 2); [[4, 26], [4, 20], [8, 14]].forEach(([x, y]) => { R(g, MAD[2], x, y, 32, 6); R(g, MAD[4], x, y, 32, 1); R(g, MAD[1], x, y + 5, 32, 1); circulo(g, x + 32, y + 3, 2, MAD[4]); }); bloco(g, 38, 22, 20, 14, MAD); [41, 46, 51].forEach((x) => { R(g, ACO[3], x, 17, 3, 1); R(g, ACO[2], x + 1, 18, 1, 5); }); [[20, 4, '#8460c8', '#c8a0ff'], [27, 7, '#4a90d8', '#a8dcff']].forEach(([x, y, a, b]) => { for (let k = 0; k < 10; k++) { const w = k < 4 ? k : 4 - ((k - 4) >> 1); R(g, k < 5 ? b : a, x - w, y + k, w * 2 + 1, 1); } }); R(g, '#7a8ab0', 47, 6, 8, 11); R(g, '#c8a0ff', 48, 9, 6, 7); R(g, '#ffffff', 48, 7, 1, 7); R(g, MAD[3], 49, 3, 4, 3); });

  const construir = VA.construirArte;
  VA.construirArte = function () {
    if (VA.arte) return VA.arte; const a = construir();
    Object.assign(a.objetos, { cp_circulo: circuloGrande(false), cp_brilho: circuloGrande(true), cp_alvo: alvo(false), cp_alvo_ouro: alvo(true), cp_caido: alvoCaido, cp_trilho: trilho, cp_linha: linhaChao(), cp_placar: placar, cp_mesa: mesa, cp_medidor: medidor, cp_mastro: mastro, cp_pilha: pilha, cp_galeria: A.patio.galeria(8), cp_costas: A.patio.costas(884) });
    return a;
  };

  // ==================== o pátio novo ====================
  // Chão de base: só grama do tamanho certo. A mata em volta entra em js/cenarios.js; o resto, no C.patio (chamado por js/guilda.js)
  C.base = () => ({ nome: 'Pátio de Treino da Guilda', w: W / 16, h: Hh / 16, chao: Array.from({ length: Hh / 16 }, () => Array(W / 16).fill((VA.TILES || VA.T).GRAMA)), objetos: [], escuro: 'externo', alvos: [], npcs: [], gatilhos: [], spawns: { porta: { x: MEIO, y: Hh - 32, dir: 'up' } } });
  C.patio = function (d) {
    const m = P.grade(d.w, d.h, 'g'), caixa = (...a) => P.caixa(m, ...a), O = (tex, x, y, ex) => d.objetos.push(Object.assign({ tex, x, y }, ex));
    caixa(1, 2, 40, 5, 'k'); caixa(19, 5, 22, 27, 'k'); caixa(1, 16, 40, 17, 'k'); caixa(1, 26, 40, 26, 'k'); // calçada
    caixa(2, 6, 12, 14, 'd'); caixa(24, 6, 39, 15, 'd'); caixa(2, 18, 17, 25, 'd'); caixa(25, 19, 38, 25, 'k'); // espantalhos, invocação, tiro e a mesa
    d.objetos = d.objetos.filter((o) => /arvore|pinho/.test(o.tex) && (o.x < -6 || o.x > W + 6 || o.y < 0 || o.y > Hh)); // só a mata do lado de fora
    O('cp_galeria', MEIO, 90, { solidos: [[0, 60, 704, 36]], luzes: [[74, 62, 40], [154, 62, 40], [234, 62, 40], [432, 62, 40], [512, 62, 40], [592, 62, 40]] });
    for (let y = 104; y <= Hh - 8; y += 16) [2, W - 2].forEach((x) => O('g_murol', x, y, { solido: [12, 16] }));
    O('g_soleira', MEIO, Hh + 15, { plano: true, luzes: [[19, 28, 60]] }); O('cp_costas', MEIO, Hh + 98, { solidos: [[0, 0, 424, 30], [460, 0, 424, 30]] });
    const cercado = (x0, x1, y0, y1, a, b) => { for (let y = y0; y <= y1; y += 16) [x0, x1].forEach((x) => O('cerca_v', x, y, { solido: [4, 16] })); for (let x = x0 + 8; x <= x1 - 8; x += 16) if (x < a || x > b) O('cerca_h', x, y1, { solido: [16, 4] }); };
    // cristal de cura, no meio e no fundo
    O('circulo_cura', MEIO, 128, { plano: true, luzes: [[28, 17, 64]] }); O('cristal_cura', MEIO, 116, { solido: [10, 4], acao: 'cristal_cura', luzes: [[10, 10, 50]], raio: 16 });
    // espantalhos
    cercado(32, 208, 100, 244, 96, 144); O('placa', 86, 262, { solido: [6, 4], acao: 'placa_espantalho', rotulo: 'Ler', raio: 14 }); d.alvos = [[72, 150], [120, 138], [168, 150], [96, 200], [146, 200]].map(([x, y]) => ({ tipo: 'espantalho', x, y }));
    // invocação
    cercado(384, 640, 100, 260, 472, 552); O('cp_circulo', NOVO.circulo.x, NOVO.circulo.y + 54, { plano: true, luzes: [[88, 54, 110]] }); [[462, 268], [562, 268]].forEach(([x, y]) => O('cp_mastro', x, y, { solido: [8, 4] }));
    O('atril', NOVO.livro.x - 8, NOVO.livro.y + 14, { solido: [12, 5], acao: 'livro_invocar', rotulo: 'Ler o livro', luzes: [[9, 4, 30]], raio: 18 }); O('placa', 584, 280, { solido: [6, 4], acao: 'placa_invocar', rotulo: 'Ler', raio: 14 });
    // tiro ao alvo
    for (let x = 40; x <= 280; x += 16) if (x < 236) O('cerca_h', x, 296, { solido: [16, 4] }); for (let y = 304; y <= 412; y += 16) O('cerca_v', 32, y, { solido: [4, 16] }); [[48, 324], [46, 392]].forEach(([x, y]) => O('v_feno', x + 2, y, { solido: [28, 8] }));
    O('cp_trilho', 108, 408, { plano: true }); O('cp_linha', LINHA, 412, { plano: true }); O('cp_placar', 272, 322, { solido: [40, 6], acao: 'campo_tiro', rotulo: 'Prova de tiro', raio: 24 }); O('barril', 276, 396, { solido: [12, 6] }); O('caixa', 262, 404, { solido: [14, 8] });
    // mesa de comparar armas e o boneco de medir
    O('cp_mesa', 456, 352, { solido: [84, 16], acao: 'campo_comparar', rotulo: 'Comparar armas', raio: 36, luzes: [[46, 10, 40]] }); O('g_armadura', 398, 352, { solido: [14, 5], acao: 'g_armadura' }); O('suporte_armas', 420, 400, { solido: [28, 5], acao: 'suporte_armas' }); O('suporte_armas', 480, 400, { solido: [28, 5], acao: 'suporte_armas' });
    [[300, 262], [372, 262], [300, 400], [372, 400], [640, 330], [536, 330]].forEach(([x, y]) => O('tocha_pe', x, y, { solido: [4, 3], luzes: [[4, 2, 54]] })); [[MEIO - 34, Hh - 16], [MEIO + 34, Hh - 16]].forEach(([x, y]) => O('vaso', x, y, { solido: [10, 5] })); [[28, 268], [44, 260]].forEach(([x, y]) => O('caixa', x, y, { solido: [14, 8] })); [[652, 398], [636, 406]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 6] }));
    d.npcs = [{ id: 'instrutor', char: 'guarda', x: 314, y: 304, dir: 'right', fala: 'instrutor', raio: 22 }, { id: 'g_t1', char: 'cavaleira', x: 98, y: 146, dir: 'right', fala: 'g_av', tarefa: 'treinar' }, { id: 'g_t2', char: 'arqueira', x: 262, y: 352, dir: 'left', fala: 'campo_arqueira' }];
    d.gatilhos = [{ tipo: 'saida', x: MEIO - 16, y: Hh - 14, w: 32, h: 12, alvo: ['guilda', 'treino'] }, { tipo: 'evento', id: 'cura', x: MEIO - 26, y: 108, w: 52, h: 26 }, { tipo: 'evento', id: 'campo_invocacao', x: 392, y: 98, w: 240, h: 150 }];
    d.letras = m; d.pintura = { id: 'g_campo', tela: () => P.pintar('g_campo', m, 'lago') }; return d;
  };
  const treino = VA.mapas.treino;
  VA.mapas.treino = (est) => { usar(C.pronto(est)); return treino(est); };

  // ==================== a missão ====================
  const ITENS = {
    madeira: { nome: 'Tábuas de pinho', onde: 'com o Lenhador, em Riverwood', jogo: 'serrar' }, pregos: { nome: 'Pregos da Brida', onde: 'na ferraria de Tryburg', jogo: 'forjar' },
    cristal: { nome: 'Cristais da Toca', onde: 'na entrada da Toca do Alfa', jogo: 'cristais' }, tinta: { nome: 'Tinta de runas', onde: 'com a Selka, na guilda', jogo: 'runas' },
  };
  const tem = (id) => (fl().campoItens || []).includes(id), falta = () => Object.keys(ITENS).filter((id) => !tem(id)), procura = (id) => fl().q_campo === 1 && !tem(id) && !VA.estado.principal;
  const NOME = 'Um campo de verdade';
  VA.missoes.PEDIDOS[NOME] = ['taverna', (f) => f.q_campo >= 2 && !f.campoEstreia];
  (VA.missoesSecundarias = VA.missoesSecundarias || []).push((f) => (f.q_campo === 1 ? [{ nome: NOME, prog: `${(f.campoItens || []).length}/4`, passo: falta().length ? 'Falta: ' + falta().map((id) => `${ITENS[id].nome.toLowerCase().replace('brida', 'Brida').replace('toca', 'Toca')} (${ITENS[id].onde})`).join('; ') + '.' : 'Leve tudo para o Mestre Hálvar, no pátio de treino da guilda.' }] : []));

  // joga o minigame e, se der certo, guarda o material. Na terceira vez que falha, quem está ali ajuda
  async function conseguir(cena, id, certo, ajuda) {
    const f = fl(), ok = await VA.jogosCampo[ITENS[id].jogo](); if (!ok) { const e = (f.campoErros = f.campoErros || {}); e[id] = (e[id] || 0) + 1; if (e[id] < 3) { VA.salvar(); return VA.ui.aviso('Não deu desta vez. Tente de novo quando quiser.'); } }
    f.campoItens = f.campoItens || []; if (!f.campoItens.includes(id)) f.campoItens.push(id); await VA.ui.falar(ok ? certo : ajuda);
    VA.sfx('item'); VA.combate.flutuar(cena, cena.player.x, cena.player.y - 30, ITENS[id].nome, '#ffe08a', true); VA.ui.aviso(falta().length ? `Conseguiu: ${ITENS[id].nome} (${f.campoItens.length}/4)` : 'Você tem tudo: volte até o Mestre Hálvar'); VA.salvar(); VA.ui.objetivo(H.objetivoAtual());
  }
  const pedir = (fala, id, pergunta, sim, certo, ajuda) => { const antes = H.falas[fala]; H.falas[fala] = async function (cena) { cena = cena || VA.cena; if (!procura(id)) return antes.apply(this, arguments); const v = await VA.ui.falar(pergunta(sim)); if (v === 'campo') return conseguir(cena, id, certo, ajuda); if (v === 'outro') return antes.apply(this, arguments); }; };
  const LEN = (t, op) => F('nortenho2', 'Lenhador', t, op), BRI = (t, op) => F('armeira', 'Brida', t, op), SEL = (t, op) => F('selka', 'Selka', t, op);
  pedir('lenhador', 'madeira', () => [LEN('Tábuas para o campo do Hálvar? Tenho três toras boas. Mas esta serra é de dois, e o meu primo está com dor nas costas.', [{ t: 'Eu puxo do outro lado', v: 'campo' }, { t: 'Volto depois', v: 'nao' }])], '',
    [LEN('Olha que corte reto! Leve as tábuas. E diga ao Hálvar que ele me deve um hidromel.')], [LEN('Senta um pouco. Eu chamo o primo, com dor e tudo. ...Pronto. Leve as tábuas.')]);
  pedir('loja_ferraria', 'pregos', () => [BRI('O Hálvar quer pregos que não entortam? Isso pede calor certo. Eu bato, e você cuida do fole.', [{ t: 'Deixa o fole comigo', v: 'campo' }, { t: 'Vim por outra coisa', v: 'outro' }, { t: 'Volto depois', v: 'nao' }])], '',
    [BRI('Nove pregos, todos retos. Você leva jeito com fogo. Isso é um elogio.')], [BRI('Chega, me dá esse fole. ...Pronto. Leve estes. Não conte para ninguém que eu fiz de graça.')]);
  pedir('selka', 'tinta', () => [SEL('Tinta de runas? É ela que faz um círculo aguentar um chefe. Eu tenho o pó. Falta a luz passar pelas quatro rodas.', [{ t: 'Vamos alinhar as rodas', v: 'campo' }, { t: 'Quero falar de outra coisa', v: 'outro' }, { t: 'Volto depois', v: 'nao' }])], '',
    [SEL('A luz passou. Veja como a tinta brilha! Leve com cuidado: se cair na roupa, não sai nunca mais.')], [SEL('Deixe que eu viro a última. ...Pronto. Leve a tinta, e não balance o vidro.')]);
  // os cristais: um deles, perto da entrada da Toca, fica brilhando enquanto a missão pede
  const toca = VA.mapas.toca;
  VA.mapas.toca = (est) => { const d = toca(est), f = est.flags || {}; if (f.q_campo === 1 && !(f.campoItens || []).includes('cristal')) { const s = d.spawns.entrada, l = d.objetos.filter((o) => o.tex === 'cristal_nevoa').sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)); if (l[0]) Object.assign(l[0], { acao: 'campo_cristal', rotulo: 'Colher', brilho: true, raio: 24 }); } return d; };
  H.falas.campo_cristal = async (cena) => {
    if (!procura('cristal')) return VA.ui.falar(['O cristal ainda vibra um pouco. Você já tem o suficiente.']);
    const v = await VA.ui.falar(['Você encosta no cristal, e ele canta. Lá em cima, no teto da caverna, outros cantam de volta. Alguns começam a se soltar.', { t: 'Pegar os cristais que caem?', op: [{ t: 'Pegar', v: 1 }, { t: 'Agora não', v: 0 }] }]);
    if (v === 1) return conseguir(cena, 'cristal', ['Os cristais param de cair. Os que você pegou ainda cantam baixinho, dentro da mochila.'], ['Quando a poeira baixa, há cristais inteiros por todo o chão. Era só esperar. Você junta os melhores.']);
  };

  // ---------- Mestre Hálvar ----------
  const instrutor = H.falas.instrutor;
  H.falas.instrutor = async function (cena) {
    const f = fl(); cena = cena || VA.cena; if (!f.a1fim || C.pronto(VA.estado) || VA.estado.principal) return instrutor.apply(this, arguments);
    if (!f.q_campo) {
      const v = await VA.ui.falar([HAL('{nome}! Soube do Rei dos Ratos. Foi uma boa luta. Olhe em volta e me diga: este pátio parece um lugar para gente que luta assim?'), HAL('Dois espantalhos e um círculo do tamanho de um tapete. Quero espaço, alvos, uma mesa boa para as armas. E um círculo que aguente até um chefe!'), HAL('Pedreiro eu tenho. Falta material: tábuas, pregos, cristais e tinta de runas. Você consegue para mim?', [{ t: 'Pode deixar comigo', v: 'sim' }, { t: 'Quero falar de outra coisa', v: 'outro' }, { t: 'Agora não dá', v: 'nao' }])]);
      if (v === 'outro') return instrutor.apply(this, arguments); if (v !== 'sim') return VA.ui.falar([HAL('Quando der, então. Os espantalhos não têm pressa.')]);
      f.q_campo = 1; f.campoItens = f.campoItens || []; f.campoAviso = true; VA.salvar(); VA.ui.aviso('Missão: ' + NOME); VA.ui.objetivo(H.objetivoAtual());
      return VA.ui.falar([HAL('As tábuas são com o Lenhador, em Riverwood. Os pregos, com a Brida, na ferraria.'), HAL('Cristal bom só tem na Toca do Alfa, logo na entrada. E a tinta quem faz é a Selka, aqui na guilda. Pode ser em qualquer ordem.')]);
    }
    if (falta().length) { const v = await VA.ui.falar([HAL(`Ainda falta ${falta().length === 1 ? 'uma coisa' : falta().length + ' coisas'}: ${falta().map((id) => ITENS[id].nome.toLowerCase().replace('brida', 'Brida').replace('toca', 'Toca')).join(', ')}.`, [{ t: 'Onde eu acho isso?', v: 'onde' }, { t: 'Quero falar de outra coisa', v: 'outro' }, { t: 'Já volto', v: 0 }])]); if (v === 'onde') return VA.ui.falar(falta().map((id) => HAL(`${ITENS[id].nome}: ${ITENS[id].onde}.`))); return v === 'outro' ? instrutor.apply(this, arguments) : undefined; }
    return entregar(cena);
  };
  async function entregar(cena) {
    const f = fl(), est = VA.estado, n = cena.npcs.find((q) => q.dados.id === 'instrutor'); travar(cena, true); H.dissiparTreino(cena);
    await VA.ui.falar([HAL('Tábuas, pregos, cristais, tinta. Está tudo aqui? Deixe eu ver isso de perto!')]);
    const img = cena.add.image(n.x + 46, n.y + 10, 'cp_pilha').setOrigin(0.5, 1).setDepth(n.y + 10), y = img.y, po = cena.add.particles(0, 0, 'particula', { speed: { min: 14, max: 46 }, angle: { min: 190, max: 350 }, lifespan: { min: 400, max: 800 }, scale: { start: 1.3, end: 0 }, alpha: { start: 0.7, end: 0 }, tint: [0xd8b673, 0xc39a5e], emitting: false }).setDepth(n.y + 11);
    img.y = y - 26; img.alpha = 0; await new Promise((r) => cena.tweens.add({ targets: img, y, alpha: 1, duration: 340, ease: 'Quad.easeIn', onComplete: r })); VA.sfx('baque'); po.explode(22, img.x, y - 2); await VA.esperar(500);
    await VA.ui.falar([HAL('Madeira reta, prego firme, cristal cantando. {nome}, você trouxe mais do que eu pedi!'), HAL('Com a tinta da Selka, a obra anda depressa. Vá dormir. Amanhã cedo eu abro o portão para você.')]);
    const obra = ['martelo', 'martelo', 'corte', 'martelo', 'pesado', 'martelo', 'martelo', 'brilho']; obra.forEach((s, i) => setTimeout(() => VA.sfx(s, { vol: 0.6 }), 500 + i * 260));
    await VA.ui.cartao('Na manhã seguinte', 'O pátio de treino abre de novo', async () => { f.q_campo = 2; f.campoEstreia = true; est.dia++; est.min = 9 * 60; est.pv = est.pvMax; est.x = MEIO; est.y = Hh - 40; est.dir = 'up'; VA.salvar(); cena.scene.restart({ mapa: 'treino', spawn: 'porta' }); await VA.esperar(1300); });
  }
  const camera = (cena, x, y, ms) => new Promise((r) => { const c = cena.cameras.main; c.stopFollow(); c.pan(x, y, ms, 'Sine.easeInOut'); cena.time.delayedCall(ms + 60, r); });
  async function estreia(cena) {
    const f = fl(), p = cena.player; travar(cena, true); const n = cena.npcs.find((q) => q.dados.id === 'instrutor'), volta = n && [n.x, n.y]; if (n) { n.setPosition(MEIO + 26, Hh - 62); if (n.body) n.body.reset(n.x, n.y); n.dir = 'down'; cena.parar(n); n.setDepth(n.y); }
    await VA.esperar(1500); p.dir = 'up'; cena.parar(p); await VA.ui.falar([HAL('Bom dia, {nome}! Pode olhar. Não ficou bonito? Ficou bonito, sim!')]);
    await camera(cena, 120, 170, 1300); cena.alvos.filter((a) => a.nome === 'Espantalho').forEach((a, i) => cena.time.delayedCall(i * 130, () => { a.palha.explode(8, a.x, a.cy); VA.sfx('slot'); cena.tweens.add({ targets: a.img, angle: 7, duration: 80, yoyo: true, repeat: 1 }); })); await VA.esperar(700); await VA.ui.falar(['Cinco espantalhos novos, num cercado bem maior.']);
    await camera(cena, 150, 350, 1100); const T = cena.campoAlvos || []; T.forEach((a, i) => { baixar(cena, a); cena.time.delayedCall(500 + i * 190, () => levantar(cena, a)); }); await VA.esperar(1500); await VA.ui.falar(['O tiro ao alvo. Um dos alvos corre num trilho. No placar, dá para fazer a prova de tiro.']);
    await camera(cena, 500, 350, 1300); const M = cena.campoMedidor; if (M) { M.palha.explode(8, M.x, M.cy); VA.sfx('acerto'); cena.tweens.add({ targets: M.img, angle: 8, duration: 90, yoyo: true, repeat: 2 }); } await VA.esperar(600); await VA.ui.falar(['A mesa mostra duas armas lado a lado. O boneco de ferro conta quanto dano você tira por segundo.']);
    await camera(cena, 512, 180, 1100); VA.sfx('invocar'); const o = cena.add.image(NOVO.circulo.x, NOVO.circulo.y, 'cp_brilho').setBlendMode(Phaser.BlendModes.ADD).setDepth(3).setAlpha(0); cena.tweens.add({ targets: o, alpha: 1, duration: 700, yoyo: true, repeat: 1, onComplete: () => o.destroy() }); cena.cameras.main.shake(300, 0.002); await VA.esperar(1200); await VA.ui.falar(['O círculo de runas ocupa quase o cercado inteiro. A tinta da Selka pulsa como se respirasse.']);
    await camera(cena, p.x, p.y - 12, 1100); await VA.ui.falar([HAL('Este círculo aguenta qualquer coisa. Agora o livro chama até os chefes que você já venceu!'), HAL('Cópia de chefe não dá prêmio, mas bate igual. Leve poções. E obrigado, {nome}. Este campo é seu também.')]);
    const c = cena.cameras.main; c.startFollow(p, true, 0.15, 0.15); c.setFollowOffset(0, 12); delete f.campoEstreia; travar(cena, false); if (n && volta) cena.andarAte(n, volta[0], volta[1], 60).then(() => { if (n.active) { n.dir = 'right'; cena.parar(n); } }); VA.ui.aviso('Missão feita: ' + NOME); VA.ui.objetivo(H.objetivoAtual()); VA.salvar();
  }

  // ==================== tiro ao alvo ====================
  const POSTOS_ALVO = [[84, 330], [150, 322], [108, 366, true], [72, 376], [146, 402]]; // o do meio corre no trilho
  const peca = (cena, tex, x, y, alto, raio, nome) => { const img = cena.criarObjeto({ tex, x, y }), palha = cena.add.particles(0, 0, 'palha', { speed: { min: 30, max: 80 }, angle: { min: 200, max: 340 }, gravityY: 220, lifespan: { min: 300, max: 600 }, alpha: { start: 1, end: 0 }, emitting: false }).setDepth(y + 1), a = { img, x, y, cy: y - alto, raio, pv: 1e6, pvMax: 1e6, nome, palha, barra: cena.add.graphics().setDepth(950000).setVisible(false), barraAte: 0, campo: true }; cena.alvos.push(a); return a; };
  const tex = (a, t) => { if (a.img.active && a.img.texture.key !== t) a.img.setTexture(t); };
  function baixar(cena, a) { a.quebrado = true; a.sobe = 0; tex(a, 'cp_caido'); }
  function levantar(cena, a) { if (!a.img.active) return; a.quebrado = false; a.caiEm = 0; tex(a, a.trilho ? 'cp_alvo_ouro' : 'cp_alvo'); VA.sfx('slot', { vol: 0.5 }); a.img.setScale(1, 0.3); cena.tweens.add({ targets: a.img, scaleY: 1, duration: 150, ease: 'Back.easeOut' }); }
  function montar(cena) {
    const brilho = cena.add.image(NOVO.circulo.x, NOVO.circulo.y, 'cp_brilho').setBlendMode(Phaser.BlendModes.ADD).setDepth(1).setAlpha(0.1); cena.tweens.add({ targets: brilho, alpha: 0.45, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    cena.campoAlvos = POSTOS_ALVO.map(([x, y, tr], i) => Object.assign(peca(cena, tr ? 'cp_alvo_ouro' : 'cp_alvo', x, y, 23, 10, 'Alvo'), { trilho: tr, i }));
    cena.campoMedidor = Object.assign(peca(cena, 'cp_medidor', 590, 366, 24, 12, 'Boneco de medir'), { medidor: true }); cena.solidos.push(cena.solidos.length && cena.physics.add.existing(cena.add.zone(590, 362, 14, 6), true)); cena.physics.add.collider(cena.player, cena.solidos[cena.solidos.length - 1]);
    cena.campoTexto = cena.add.text(590, 312, '', { fontFamily: '"Jersey 10", "Pixelify Sans", monospace', fontSize: '11px', align: 'center', color: '#ffe08a', stroke: '#120a1a', strokeThickness: 3, resolution: 4 }).setOrigin(0.5, 1).setDepth(950000);
    const passo = (_, dt) => quadro(cena, Math.min(60, dt)); cena.events.on('update', passo); cena.events.once('shutdown', () => { cena.events.off('update', passo); cena.campoAlvos = cena.campoMedidor = cena.prova = null; chip(null); });
  }
  let elChip = null; // o contador da prova, no alto da tela
  function chip(t) { if (!elChip) { if (t === null) return; elChip = document.createElement('div'); elChip.id = 'campo-prova'; document.body.append(elChip); } elChip.classList.toggle('oculto', t === null); if (t !== null && elChip.textContent !== t) elChip.textContent = t; }
  function quadro(cena, dt) {
    const T = cena.campoAlvos, V = cena.prova; if (!T) return; const agora = cena.time.now;
    T.forEach((a) => { if (a.trilho) { a.fase = (a.fase || 0) + (a.quebrado ? 0 : dt / (V ? 620 : 900)); a.y = 362 + Math.sin(a.fase) * 42; a.cy = a.y - 23; a.img.setPosition(a.x, a.y).setDepth(a.y); } if (!V && a.quebrado && a.sobe && agora > a.sobe) levantar(cena, a); });
    const M = cena.campoMedidor; if (M && M.soma && agora - M.ult > 3200) { M.soma = 0; } if (cena.campoTexto && M && !M.soma && agora - (M.ult || -1e9) > 9000) cena.campoTexto.setText('');
    if (!V) return; if (VA.ui.ocupado) return; V.t -= dt;
    if (V.t > 30000) { chip(`Prepare-se... ${Math.ceil((V.t - 30000) / 1000)}`); return; }
    chip(`Tempo: ${Math.max(0, Math.ceil(V.t / 1000))} · Pontos: ${V.n}`); const pe = T.filter((a) => !a.quebrado); pe.forEach((a) => { if (agora > a.caiEm) { baixar(cena, a); VA.sfx('slot', { vol: 0.3 }); } });
    if ((V.prox -= dt) <= 0 && pe.length < 3) { V.prox = 520; const l = T.filter((a) => a.quebrado && a !== V.ult), a = l[(Math.random() * l.length) | 0]; if (a) { V.ult = a; levantar(cena, a); a.caiEm = agora + (a.trilho ? 4200 : 3000); } }
    if (V.t <= 0) fimProva(cena, V);
  }
  async function fimProva(cena, V) {
    cena.prova = null; chip(null); VA.sfx('sino'); const est = VA.estado, antes = est.campoTiro || 0, novo = V.n > antes; if (novo) est.campoTiro = V.n; (cena.campoAlvos || []).forEach((a) => { if (a.quebrado) levantar(cena, a); }); cena.parar(cena.player); VA.salvar();
    await VA.ui.falar([`Fim da prova! Você fez ${V.n} ${V.n === 1 ? 'ponto' : 'pontos'}. ${novo ? (antes ? `O recorde antigo era ${antes}.` : 'É o seu primeiro recorde.') : `O seu recorde continua ${antes}.`}`, F('arqueira', 'Arqueira', V.n >= 22 ? 'Eu vi direito? Preciso treinar mais. Muito mais.' : V.n >= 14 ? 'Mão firme! Tente guardar um tiro para o alvo dourado.' : V.n >= 6 ? 'Está indo bem. Mire onde o alvo vai estar, e não onde ele está.' : 'Respire antes de atirar. O alvo não morde.')]);
  }
  const longe = () => { const it = VA.inv.selecionado(); return !!(it && it.tipo === 'arma' && it.estilo === 'distancia'); };
  Object.assign(H.falas, {
    campo_tiro: async (cena) => {
      if (cena.prova) return; const rec = VA.estado.campoTiro || 0;
      const v = await VA.ui.falar(['PROVA DE TIRO', 'Trinta segundos. Alvo comum vale 1 ponto. O alvo dourado, que corre no trilho, vale 2. Só vale tiro dado de trás da linha branca.', { t: rec ? `Recorde: ${rec} ${rec === 1 ? 'ponto' : 'pontos'}. Quer tentar?` : 'Ninguém escreveu um recorde aqui ainda. Quer tentar?', op: [{ t: 'Começar', v: 1 }, { t: 'Agora não', v: 0 }] }]);
      if (v !== 1) return; if (!longe()) return VA.ui.falar([F('arqueira', 'Arqueira', 'Com isso na mão? Pegue uma arma de longe primeiro: arco, besta, pistola, o que tiver.')]);
      cena.campoAlvos.forEach((a) => baixar(cena, a)); cena.prova = { t: 33000, n: 0, prox: 0 }; VA.sfx('sino');
    },
    campo_arqueira: () => VA.ui.falar([F('arqueira', 'Arqueira', ['O truque é respirar antes de soltar a corda.', 'O alvo do trilho para um instante em cada ponta. É ali que eu acerto.', 'O pirata do seu grupo apostou que me vencia. Agora ele me deve um jantar.', 'A prova começa no placar. Trinta segundos passam mais rápido do que parece.'][(Math.random() * 4) | 0])]),
    campo_comparar: (cena) => C.comparar(cena),
  });
  // todo golpe do herói que acerta (js/combate.js chama H.acertou)
  const acertou = H.acertou;
  H.acertou = function (cena, a, it, r) {
    if (!a.campo) return acertou.apply(this, arguments); a.pv = a.pvMax; a.barra.setVisible(false); a.barraAte = 0; const agora = cena.time.now;
    if (a.medidor) {
      if (!a.soma) { a.soma = 0; a.n = 0; a.ini = agora; } a.soma += r.dano; a.n++; a.ult = agora; const f = VA.combate.ficha(it), s = (agora - a.ini + f.ritmo) / 1000; cena.campoTexto.setText(`${a.n} ${a.n === 1 ? 'golpe' : 'golpes'}: ${a.soma} de dano\n${Math.round(a.soma / s)} por segundo`); return;
    }
    const V = cena.prova, tiro = it && it.estilo === 'distancia', atras = cena.player.x > LINHA - 6; baixar(cena, a); a.sobe = agora + 1500;
    if (!V) return; if (!tiro || !atras) { VA.sfx('negado'); return VA.combate.flutuar(cena, a.x, a.cy - 26, tiro ? 'Atrás da linha!' : 'Só vale tiro!', '#ff9a8c'); }
    const p = a.trilho ? 2 : 1; V.n += p; VA.sfx('sino', { f: 700 + V.n * 18, vol: 0.4 }); VA.combate.flutuar(cena, a.x, a.cy - 26, `+${p}`, '#ffe08a', true);
  };

  // ==================== mesa de comparar armas ====================
  let lado = 0, escolha = [null, null], aoFechar = null;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const minhas = () => { const e = VA.estado, l = [...(e.inv || []), ...((e.baus || {})[e.classe] || [])].filter((s) => s && VA.ITENS[s.id] && VA.ITENS[s.id].tipo === 'arma').map((s) => s.id); return [...new Set(l)]; };
  const icone = (id, z) => { const cv = el('canvas'); cv.width = cv.height = 16; cv.style.width = cv.style.height = z + 'px'; VA.inv.desenharIcone(cv, id); return cv; };
  const num = (n) => (Math.round(n * 10) / 10).toLocaleString('pt-BR');
  C.dados = function (id) { const it = { ...VA.ITENS[id], id }, HB = VA.hab, d = HB.dano(it), f = VA.combate.ficha(it), c = Math.min(100, HB.critico(it)), medio = (d[0] + d[1]) / 2, vez = 1000 / f.ritmo; return { it, dano: medio, texto: HB.textoDano(it), vez, seg: medio * vez * (1 + (c / 100) * (HB.forcaCritico(it) - 1)), crit: c, alcance: f.alcance, folego: it.estilo === 'distancia' ? 0 : HB.custo(f.folego) }; };
  const LINHAS = [['Dano de um golpe', (d) => d.dano, (d) => d.texto], ['Golpes por segundo', (d) => d.vez, (d) => num(d.vez)], ['Dano por segundo', (d) => d.seg, (d) => num(d.seg)], ['Chance de crítico', (d) => d.crit, (d) => num(d.crit) + '%'], ['Alcance', (d) => d.alcance, (d) => (d.alcance > 100 ? 'longe' : d.alcance > 24 ? 'médio' : 'perto')], ['Fôlego gasto', (d) => -d.folego, (d) => (d.folego ? num(d.folego) : 'nenhum')]];
  function desenhar(foco) {
    const l = minhas(), box = $('cp-corpo'), d = escolha.map((id) => id && C.dados(id)); box.textContent = '';
    const topo = el('div', 'cp-topo'); [0, 1].forEach((k) => { const b = el('button', 'cp-lado' + (lado === k ? ' ativa' : '')), it = d[k] && d[k].it; b.dataset.k = 'lado' + k; b.setAttribute('aria-pressed', lado === k); if (it) { const t = el('span', '', VA.hab.nomeArma(it.id)); t.append(el('small', '', it.estilo === 'distancia' ? 'arma de longe' : 'arma de perto')); b.append(icone(it.id, 48), t); } else b.append(el('span', '', 'Escolha uma arma')); b.onclick = () => { lado = k; VA.sfx('slot'); desenhar('lado' + k); }; topo.append(b); if (!k) topo.append(el('i', 'cp-vs', 'ou')); }); box.append(topo);
    const tab = el('div', 'cp-tabela'); LINHAS.forEach(([nome, v, t]) => { const n = d.map((q) => (q ? v(q) : null)), max = Math.max(...n.map((q) => Math.abs(q || 0)), 0.001), dois = n[0] !== null && n[1] !== null, r = el('div', 'cp-linha'); const cel = (k) => { const c = el('div', 'cp-valor' + (dois && n[k] > n[1 - k] + 0.04 ? ' melhor' : '')); if (d[k]) { const tr = el('i'), ba = el('u'); ba.style.width = Math.max(3, (Math.abs(n[k]) / max) * 100) + '%'; tr.append(ba); c.append(el('b', '', t(d[k])), tr); } return c; }; r.append(cel(0), el('span', '', nome), cel(1)); tab.append(r); }); box.append(tab);
    const esp = el('div', 'cp-especial'); d.forEach((q) => esp.append(el('p', '', q ? q.it.especial || 'Sem poder especial.' : ''))); box.append(esp);
    const a = d[0], b = d[1]; let fr = l.length < 2 ? 'Você só tem uma arma. A Brida vende outras, na ferraria.' : 'Escolha um lado e depois a arma.';
    if (a && b && a.it.id !== b.it.id) { const dif = Math.abs(a.seg - b.seg) / Math.max(a.seg, b.seg); fr = dif < 0.04 ? 'As duas tiram quase a mesma vida por segundo. Vá pela que você gosta mais.' : `${VA.hab.nomeArma((a.seg > b.seg ? a : b).it.id)} tira ${Math.round((Math.max(a.seg, b.seg) / Math.min(a.seg, b.seg) - 1) * 100)}% a mais por segundo.`; } box.append(el('p', 'cp-frase', fr));
    const lista = el('div', 'cp-lista'); l.forEach((id) => { const q = el('button', escolha[lado] === id ? 'ativa' : ''); q.dataset.k = id; q.append(icone(id, 32), el('span', '', VA.hab.nomeArma(id))); q.onclick = () => { escolha[lado] = id; VA.sfx('item', { vol: 0.5 }); desenhar(id); }; lista.append(q); }); box.append(lista);
    if (foco) { const n = [...box.querySelectorAll('[data-k]')].find((q) => q.dataset.k === foco); if (n) VA.controles.refocar(n); }
  }
  C.comparar = () => new Promise((res) => { const l = minhas(), m = VA.inv.selecionado(), mao = m && m.tipo === 'arma' && l.includes(m.id) ? m.id : l[0]; if (!l.length) return VA.ui.falar(['A mesa tem lugar para duas armas. Você não trouxe nenhuma.']).then(res); aoFechar = res; escolha = [mao, l.find((id) => id !== mao) || null]; lado = 1; VA.ui.ocupado = true; $('comparar').classList.remove('oculto'); VA.sfx('abrir'); desenhar(); });
  C.fechar = () => { const e = $('comparar'); if (!e || e.classList.contains('oculto')) return; e.classList.add('oculto'); VA.sfx('voltar'); VA.ui.ocupado = false; VA.ui.fechouEm = performance.now(); const r = aoFechar; aoFechar = null; if (r) r(); };
  window.addEventListener('keydown', (e) => { const j = $('comparar'); if (!j || j.classList.contains('oculto')) return; const k = e.key.toLowerCase(); e.preventDefault(); if (e.repeat && k === 'enter') return; if (k === 'escape' || k === 'e' || k === 'tab') C.fechar(); else VA.controles.teclaJanela('comparar', k); });
  window.addEventListener('DOMContentLoaded', () => { const d = el('div', 'oculto'); d.id = 'comparar'; d.innerHTML = '<div class="cp-janela" role="dialog" aria-labelledby="cp-nome"><button class="fechar-x" title="Fechar">✕</button><h2 id="cp-nome">Comparar armas</h2><div id="cp-corpo"></div></div>'; document.body.append(d); d.querySelector('.fechar-x').onclick = C.fechar; d.addEventListener('mousedown', (e) => { if (e.target === d) C.fechar(); }); });

  // ==================== ao entrar em cada mapa ====================
  const entrar = H.aoEntrar;
  H.aoEntrar = function (cena) {
    const f = fl(), novo = cena.mapaId === 'treino' && C.pronto(VA.estado); if (novo) montar(cena); if (novo && f.campoEstreia) { VA.ui.objetivo(H.objetivoAtual()); return estreia(cena); }
    const r = entrar.apply(this, arguments);
    if (cena.mapaId === 'guilda' && f.a1fim && !f.q_campo && !f.campoAviso && !VA.estado.principal) setTimeout(() => { if (f.campoAviso || VA.cena !== cena || cena.mapaId !== 'guilda' || cena.emCena || cena.travado || VA.ui.ocupado || !cena.player || !cena.player.active) return; f.campoAviso = true; VA.ui.aviso('O Mestre Hálvar quer falar com você, no pátio de treino.'); }, 4000);
    return r;
  };
  // por que o livro ainda não chama chefes
  C.motivo = () => (C.pronto(VA.estado) ? '' : fl().q_campo === 1 ? 'O círculo ainda é pequeno para um chefe. Termine a reforma do campo.' : fl().a1fim ? 'O círculo é pequeno para um chefe. O Mestre Hálvar tem um plano: fale com ele.' : 'O círculo é pequeno demais para um chefe. Por enquanto, só criaturas comuns.');
})();
