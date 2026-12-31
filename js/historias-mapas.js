// VANAE — histórias de personagem: os doze cenários. Nenhum deles é caminho da história principal.
// p = passo da história (js/historias-cenas.js); 99 = visita de quem já terminou.
(function () {
  const VA = window.VA, P = VA.pintor, HP = VA.historias, M34 = VA.mapas34;
  // junta tudo de um mapa: O(objeto), N(pessoa), área livre para não nascer árvore em cima de gente
  function nova(hid, W, H, letra) {
    const m = P.grade(W, H, letra), objetos = [], npcs = [], q = { m, W, H, objetos, npcs, r: VA.rng(W * 7 + H) };
    q.a = (n) => `hp_${hid}_${n}`;
    q.O = (tex, x, y, ex) => { const o = Object.assign({ tex, x, y }, ex); if (o.acao) o.acao = q.a(o.acao); objetos.push(o); return o; };
    q.N = (char, x, y, dir, fala, ex) => { npcs.push(Object.assign({ id: char, char, x, y, dir, fala: q.a(fala) }, ex)); objetos.push({ gente: true, x, y, larg: 24, alto: 26 }); };
    q.livre = (...l) => l.forEach(([x, y, larg, alto]) => objetos.push({ gente: true, x, y, larg: larg || 30, alto: alto || 30 }));
    // mata fechada nas beiradas: a borda do mapa nunca aparece (faz(x, y, i) devolve o objeto)
    q.beira = (letra, faz, lados = 'edb') => {
      const s = VA.rng(H * 31 + W), pode = (x, y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const c = m[Math.min((y >> 4) + a, H - 1)], v = c && c[(x >> 4) + b]; if (v !== undefined && v !== letra) return false; } return !objetos.some((o) => Math.abs(o.x - x) < Math.max(20, (o.larg || 20) * 0.75) && Math.abs(o.y - y) < 17 || o.gente && Math.abs(o.x - x) < o.larg && Math.abs(o.y - y) < o.alto); };
      const poe = (x, y, i) => { x += ((s() * 15) | 0) - 7; y += ((s() * 13) | 0) - 6; if (pode(x, y)) objetos.push(faz(Math.round(x), Math.round(y), i)); }; let i = 0;
      let n = 0; for (let y = 24; y < H * 16 + 8; y += 21, n++) for (let k = 0; k < 4; k++) { if (lados.includes('e')) poe(6 + k * 27 + (n % 2) * 13, y, (s() * 9) | 0); if (lados.includes('d')) poe(W * 16 - 6 - k * 27 - (n % 2) * 13, y, (s() * 9) | 0); i++; }
      if (lados.includes('b')) for (let k = -4; k < 2; k++) for (let x = k < 0 ? 4 : 100; x < W * 16 - (k < 0 ? 0 : 90); x += 26) poe(x + (k & 1) * 13, H * 16 - 3 - k * 22, (s() * 9) | 0); // as de fora ficam atrás da barra de itens
      if (lados.includes('c')) for (let x = 100; x < W * 16 - 90; x += 26) for (let k = 0; k < 3; k++) poe(x + k * 12, 30 + k * 24, i++);
    };
    q.mata = (tipos, n, moitas, k) => {
      q.beira('g', (x, y, i) => ({ tex: tipos.length > 3 ? tipos[(i * 3 + (x >> 3)) % tipos.length] : tipos[i % 7 === 3 ? 2 : i % 2], x, y, solido: [22, 7], larg: k || 27, alto: 26 }), 'edbc');
      M34.espalhar(m, objetos, q.r, n, 'g', 1, (x, y, r) => { const v = r(); return { tex: tipos.length > 3 ? tipos[(v * tipos.length) | 0] : tipos[v < 0.45 ? 0 : v < 0.85 ? 1 : 2], x, y, solido: [9, 5], larg: k || 27, alto: 26 }; });
      M34.espalhar(m, objetos, q.r, (n / 5) | 0, 'g', 0, (x, y, r) => { const v = r(); return v < 0.55 ? { tex: moitas[v < 0.3 ? 0 : 1], x, y, larg: 20 } : { tex: v < 0.76 ? 'c3_pedra' : 'c3_pedrinha', x, y, solido: [v < 0.76 ? 18 : 9, 4] }; });
    };
    q.fim = (id, nome, tema, spawns, ex) => { const d = M34.fechar(id, Object.assign({ nome, m, objetos, npcs, spawns, escuro: 'externo' }, ex), tema); d.grupo = false; d.semTroy = hid !== 'paladina' || HP.passo(VA.estado, hid) === 99 && VA.estado.classe !== 'paladina'; return d; };
    return q;
  }
  VA.mapaKit = { nova };
  const saida = (x, y, w, h) => ({ tipo: 'evento', id: 'saida', x, y, w, h });

  // ==================== THOMAS: o mosteiro no morro ====================
  VA.mapas.hp_mosteiro = function (est) {
    const p = HP.passo(est, 'templario'), f = est.flags, q = nova('templario', 54, 46, 'g'), { m, O, N } = q, fim = p >= 13, k = fim ? 1 : 0, noite = p >= 5 && p <= 8;
    P.caixa(m, 14, 17, 39, 31, 'k'); P.bola(m, 27, 31, 9, 3, 'k'); P.trilha(m, [[27, 45], [26, 39], [27, 32]], 3, 'd', 'g'); P.trilha(m, [[39, 24], [45, 22], [47, 15]], 2, 'd', 'g'); P.trilha(m, [[14, 25], [8, 27], [6, 34]], 2, 'd', 'g'); P.caixa(m, 42, 11, 49, 15, 'd'); if (!fim) [[18, 29], [34, 22], [22, 23], [37, 30], [31, 20]].forEach(([x, y]) => P.bola(m, x, y, 1.6, 1.1, 'g'));
    // prédios: igreja com a torre do sino, refeitório e corredor de arcos
    O('hp_igreja' + (fim ? 3 : p >= 5 ? 2 : p >= 4 ? 1 : 0), 432, 292, { id: 'torre', solido: [178, 24], larg: 100, alto: 110, acao: 'torre', ay: 300, raio: 24, rotulo: p === 13 ? 'Tocar' : 'Olhar', luzes: fim || noite ? [[95, 128, 60]] : [] });
    O('hp_capelinha' + (fim ? 1 : ''), 268, 338, { solido: [124, 54], larg: 80, alto: 90, acao: 'refeitorio', ay: 344, raio: 22, rotulo: 'Olhar', luzes: noite || fim ? [[27, 88, 44], [113, 88, 44]] : [] });
    O('hp_claustro' + k, 594, 330, { solido: [100, 46], larg: 70, alto: 70, acao: 'claustro', ay: 336, raio: 24, rotulo: 'Olhar' });
    // muro fechado em volta: só se entra pelo portão e pelas duas passagens dos lados
    O('hp_muroc' + k, 334, 298, { solido: [34, 14] }); O('hp_muroc' + k, 533, 298, { solido: [34, 14] });
    [[250, 0], [342, 1], [522, 2], [614, 0]].forEach(([x, i]) => O('hp_muro' + 'ab'[k] + i, x, 542, { solido: [92, 14], larg: 62, alto: 34 }));
    [[208, 384], [652, 372]].forEach(([x, y]) => O('hp_lado' + k, x, y, { solido: [20, 54], larg: 24, alto: 40 })); [[208, 544], [652, 544]].forEach(([x, y]) => O('hp_ladog' + k, x, y, { solido: [20, 100], larg: 24, alto: 40 }));
    if (noite) [[208, 432], [652, 424]].forEach(([x, y]) => O('hp_tranca', x, y, { solidos: [[3, 6, 34, 86]], acao: 'tranca', raio: 26, rotulo: 'Olhar' }));
    O(noite ? 'hp_portao' : fim ? 'hp_portao2' : 'hp_portao1', 432, 544, { id: 'portao', ...(noite ? { solido: [100, 14], acao: 'portao', raio: 34, rotulo: p === 6 ? 'Falar' : 'Olhar' } : { solidos: [[2, 64, 32, 14], [70, 64, 32, 14]] }) });
    O('hp_santo', 548, 392, { solido: [22, 8], acao: 'santo', raio: 20, rotulo: 'Olhar' }); O('hp_poco', 566, 456, { solido: [36, 12], acao: 'poco', raio: 24, rotulo: 'Olhar', larg: 40 });
    [[700, 222], [762, 222], [700, 254], [762, 254]].forEach(([x, y]) => O('hp_horta', x, y, { solido: [50, 6], larg: 50 }));
    [[88, 520], [118, 528], [148, 520]].forEach(([x, y]) => O('hp_cruz', x, y, { solido: [12, 5], acao: 'cruzes', raio: 18, rotulo: 'Olhar' }));
    if (p === 3) [[684, 486], [240, 500], [156, 420], [728, 330]].forEach(([x, y], i) => { if (!(f.hpPedras || []).includes(i)) O('hp_pilha', x, y, { id: 'pilha' + i, solido: [26, 8], acao: 'pilha' + i, raio: 20, rotulo: 'Pegar' }); });
    // a fogueira, com os troncos de sentar longe das pedras
    O('v_tronco3', 372, 446, { plano: true }); O('v_tronco3', 500, 446, { plano: true }); O('hp_fogo' + (noite || fim ? 1 : 0), 436, 436, { solido: [46, 12], larg: 60, luzes: noite || fim ? [[30, 26, 120]] : [], acao: 'fogueira', raio: 24, rotulo: 'Olhar' });
    [[352, 372], [512, 372]].forEach(([x, y]) => O('hp_lampiao' + (p >= 5 ? 1 : 0), x, y, { solido: [8, 4], luzes: p >= 5 ? [[10, 12, 70]] : [] }));
    if (fim) { // a casa cheia de vida
      [[290, 396], [290, 516], [574, 516], [350, 516], [514, 516]].forEach(([x, y]) => O('hp_canteiro', x, y, { solido: [62, 10], larg: 60 })); O('hp_mesao', 288, 456, { solido: [72, 12], acao: 'mesa', raio: 26, rotulo: 'Olhar' }); O('hp_banco', 376, 398, { solido: [36, 6] }); O('hp_banco', 496, 398, { solido: [36, 6] }); O('hp_varal', 726, 392, { solido: [60, 4] }); [[388, 512], [476, 512], [240, 384], [622, 384]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 60]] }));
    }
    const acharam = f.hpAchou || [];
    if (p === 1) { if (!acharam.includes('ines')) N('ines', 602, 446, 'left', 'ines'); if (!acharam.includes('tico')) N('tico', 742, 236, 'left', 'tico'); if (!acharam.includes('duda')) N('duda', 118, 500, 'down', 'duda'); acharam.forEach((c, i) => N(c, 404 + i * 24, 318, 'down', c)); }
    else if (p >= 2) { N('ines', noite ? 384 : 404, noite ? 420 : 322, noite ? 'right' : 'down', 'ines'); N('tico', noite ? 492 : 462, noite ? 420 : 326, noite ? 'left' : 'down', 'tico'); N('duda', noite ? 412 : 484, noite ? 462 : 330, noite ? 'up' : 'down', 'duda'); }
    if (p === 6 || p === 7) N('irineu', p === 7 && f.hpAbriu ? 474 : 432, p === 7 && f.hpAbriu ? 500 : 574, p === 7 ? 'down' : 'up', 'irineu'); if (p === 8) N('irineu', 500, 470, 'left', 'irineu'); if (p === 12) N('irineu', 500, 430, 'left', 'irineu'); if (fim) { N('irineu', 536, 430, 'left', 'irineu'); N('vovo1', 330, 436, 'left', 'aldea'); N('vovo2', 600, 410, 'left', 'aldea'); }
    if (p === 99 && est.classe !== 'templario') N('templario', 432, 384, 'down', 'thomas');
    q.livre([432, 620, 70, 150], [432, 700, 70, 90], [320, 580, 130, 36], [544, 580, 130, 36], [180, 440, 26, 110], [684, 440, 26, 110]); q.mata(['hp_outono0', 'hp_outono1', 'hp_outono2'], 620, ['hp_moitao', 'hp_moitao']);
    const spawns = { sul: { x: 432, y: 700, dir: 'up' }, patio: { x: 432, y: fim ? 368 : 400, dir: 'up' }, fogo: { x: 436, y: 472, dir: 'up' }, portao: { x: 436, y: 512, dir: 'up' } };
    const d = q.fim('hp_mosteiro', 'Mosteiro do Morro', 'outono', spawns, { clima: 'folhas', gatilhos: [saida(380, 726, 110, 10), { tipo: 'evento', id: 'patio', x: 200, y: 380, w: 460, h: 130 }] });
    if (fim) d.sol = true; if (fim) d.pintura = { id: 'hp_mosteiro_novo', tela: () => P.pintar('hp_mosteiro_novo', m, 'outono') }; // chão sem os buracos de mato
    return d;
  };
  VA.mapas.hp_cripta = function (est) {
    const p = HP.passo(est, 'templario'), f = est.flags, q = nova('templario', 42, 56, 'v'), { m, O } = q, cx = 336, velas = p > 9 ? [0, 1, 2, 3] : f.hpVelas || [];
    P.caixa(m, 12, 38, 29, 49, 'p'); P.caixa(m, 20, 34, 21, 37, 'p'); P.caixa(m, 8, 10, 33, 33, 'p'); P.caixa(m, 20, 50, 21, 52, 'p'); M34.salas(m); P.caixa(m, 19, 38, 22, 49, 't'); P.bola(m, 20.5, 21, 5, 4, 'k');
    // os quatro túmulos: dois de cada lado do tapete, iguais como num espelho, com a vela do lado de dentro
    [[232, 656], [440, 656], [232, 752], [440, 752]].forEach(([x, y], i) => { O('hp_nome', x, y, { solido: [26, 8], acao: 'nome' + i, raio: 26, rotulo: velas.includes(i) ? 'Ler' : 'Acender' }); O('hp_vela' + (velas.includes(i) ? 1 : 0), x + (i % 2 ? -32 : 32), y, { id: 'vela' + i, solido: [8, 4], luzes: velas.includes(i) ? [[9, 8, 80]] : [] }); });
    if (p <= 9) O('a1_grade', cx, 610, { id: 'grade', solido: [34, 12], acao: 'grade', raio: 22, rotulo: 'Olhar' });
    if (p === 9 || p === 10) O('hp_cinzas', cx, 336, { id: 'cinzas' });
    O('hp_sinao', cx, 226, { id: 'sinao', solido: [40, 8], luzes: [[35, 30, 130]] });
    [[196, 330], [476, 330]].forEach(([x, y], i) => O('hp_corda', x, y, { id: 'corda' + i, solido: [6, 4], acao: 'corda', raio: 26, rotulo: 'Puxar', luzes: [[8, 50, 70]] }));
    [[150, 236], [522, 236], [150, 440], [522, 440], [280, 520], [392, 520]].forEach(([x, y]) => O('c3_braseiro', x, y, { solido: [16, 6], luzes: [[12, 10, 110]] }));
    [[232, 262], [440, 262], [232, 470], [440, 470]].forEach(([x, y], i) => O(i % 3 ? 'c3_coluna_q' : 'c3_coluna', x, y, { solido: [16, 6] }));
    [[208, 704], [464, 704]].forEach(([x, y]) => O('a1_barrilvela', x, y, { solido: [14, 6], luzes: [[11, 6, 80]] }));
    return q.fim('hp_cripta', 'Cripta do Sino', 'cripta', { entrada: { x: cx, y: 800, dir: 'up' }, sino: { x: cx, y: 560, dir: 'up' } }, { escuro: 'caverna', clima: 'poeira', gatilhos: [{ tipo: 'evento', id: 'sino', x: 130, y: 300, w: 412, h: 230 }, { tipo: 'evento', id: 'cripta_sai', x: cx - 16, y: 836, w: 32, h: 10 }] });
  };

  // ==================== CELESTE: a casa de verão do rei e a vila do sol (arte: js/historias-sol.js) ====================
  const PRAIA = ['hp_palma0', 'hp_palma1', 'hp_palma2', 'hp_amendoeira', 'hp_bananeira', 'hp_palma3', 'hp_palma0'], MOITAS = ['hp_moita_hib', 'hp_moita_agave'];
  const quadros = (n, k) => Array.from({ length: k }, (_, i) => n + (i ? '_' + i : ''));
  VA.mapas.hp_verao = function (est) {
    const p = HP.passo(est, 'paladina'), q = nova('paladina', 58, 46, 'g'), { m, O, N } = q, noite = p >= 2 && p < 90;
    P.caixa(m, 0, 36, 57, 39, 's'); P.caixa(m, 0, 39, 57, 40, 'r'); P.caixa(m, 0, 41, 57, 45, 'w'); P.caixa(m, 16, 19, 43, 24, 'k'); P.caixa(m, 20, 25, 39, 33, 'k'); P.caixa(m, 28, 33, 31, 37, 'k'); P.trilha(m, [[43, 21], [49, 20], [57, 19]], 3, 'k', 'g'); P.trilha(m, [[16, 22], [10, 24], [9, 32], [12, 37]], 2, 'd', 'g');
    O(noite ? 'hp_palacete1' : 'hp_palacete', 480, 310, { solido: [216, 44], larg: 134, alto: 190, acao: 'palacete', ay: 318, raio: 26, rotulo: 'Olhar', luzes: noite ? [[36, 110, 46], [170, 110, 46], [200, 110, 46], [36, 168, 50], [200, 168, 50], [118, 100, 60], [118, 160, 60]] : [] });
    if (noite) O('hp_lencol', 428, 314, { id: 'lencol', acao: 'ronda0', ay: 322, raio: 26, rotulo: 'Olhar', anima: quadros('hp_lencol', 4), ritmo: 4 });
    // o jardim: chafariz no meio, canteiros em volta, sebes fechando os lados e o caramanchão dando para a praia
    O('hp_chafariz', 480, 452, { id: 'chafariz', solido: [86, 24], larg: 60, alto: 60, acao: 'fonte', raio: 40, rotulo: 'Olhar', anima: quadros('hp_chafariz', 4), ritmo: 2, luzes: [[48, 60, 60]] });
    [[384, 410], [576, 410], [384, 520], [576, 520]].forEach(([x, y]) => O('hp_canteirorei', x, y, { solido: [70, 12], larg: 60 }));
    [[340, 352], [620, 352]].forEach(([x, y]) => O('hp_estatuarei', x, y, { solido: [28, 10], larg: 34, alto: 60, acao: 'estatua', raio: 22, rotulo: 'Olhar' }));
    [[330, 552], [392, 552], [568, 552], [630, 552]].forEach(([x, y]) => O('hp_sebe0', x, y, { solido: [58, 10], larg: 50 })); [[306, 420], [306, 488], [654, 556]].forEach(([x, y]) => O('hp_sebe1', x, y, { solido: [36, 10], larg: 40 })); [[432, 550], [528, 550], [394, 340], [566, 340]].forEach(([x, y]) => O('hp_topiaria', x, y, { solido: [14, 6], larg: 26 }));
    O('hp_caramanchao', 480, 584, { solidos: [[7, 86, 11, 8], [98, 86, 11, 8]], larg: 70, alto: 90 }); O('hp_bancorei', 576, 470, { solido: [44, 8], larg: 40 });
    O('hp_mesarei', 672, 470, { id: 'mesa', solido: [46, 10], larg: 44, alto: 54, acao: p === 2 ? 'ronda2' : 'mesa', ay: 478, raio: 32, rotulo: 'Olhar' }); O('hp_poco', 344, 486, { solido: [36, 12], larg: 40, acao: 'pocor', raio: 26, rotulo: 'Olhar' });
    [[424, 372], [536, 372], [330, 584], [630, 584], [716, 296], [716, 366], [626, 512]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 74]] }));
    O('hp_tendarei', 214, 366, { solido: [80, 14], larg: 60, alto: 80 }); O('hp_caixarei', 288, 380, { solido: [52, 10], larg: 40, acao: p === 2 ? 'ronda1' : 'caixas', raio: 28, rotulo: 'Olhar' });
    // a praia particular
    O('hp_solpraia', 380, 628, { solido: [6, 4], larg: 50 }); O('hp_solpraia', 590, 622, { solido: [6, 4], larg: 50 }); O('hp_barco0', 720, 632, { solido: [70, 10], larg: 60 }); [[130, 618, 2], [250, 604, 0], [800, 612, 1], [660, 606, 3], [60, 600, 1]].forEach(([x, y, k]) => O('hp_palma' + k, x, y, { solido: [9, 5], larg: 40, alto: 60 })); [[230, 624], [470, 632], [540, 616], [850, 626]].forEach(([x, y]) => O('hp_concha', x, y, { plano: true }));
    N('bastos', 452, 346, 'down', 'bastos'); if (p < 2 || p === 99) N('otto', 384, 484, 'left', 'otto'); N('guarda', 744, 330, 'left', 'guarda', { id: 'guarda1' }); N('guarda', 300, 316, 'down', 'guarda', { id: 'guarda2' });
    q.livre([800, 330, 130, 44], [480, 560, 90, 60], [480, 400, 190, 170], [250, 430, 110, 80], [672, 530, 80, 76], [850, 410, 150, 76]); q.mata(PRAIA, 520, MOITAS);
    return q.fim('hp_verao', 'Casa de Verão', 'sul', { sul: { x: 480, y: 612, dir: 'up' }, patio: { x: 480, y: 392, dir: 'up' }, leste: { x: 860, y: 324, dir: 'left' } }, { clima: noite ? 'vagalume' : 'folhas', gatilhos: [{ tipo: 'evento', id: 'jardim', x: 890, y: 270, w: 38, h: 120 }] });
  };
  VA.mapas.hp_solar = function (est) {
    const p = HP.passo(est, 'paladina'), f = est.flags, q = nova('paladina', 62, 50, 'g'), { m, O, N } = q, noite = p >= 8 && p <= 9;
    P.caixa(m, 0, 41, 61, 44, 's'); P.caixa(m, 0, 44, 61, 45, 'r'); P.caixa(m, 0, 46, 61, 49, 'w'); P.bola(m, 31, 25, 13, 8, 'k'); P.trilha(m, [[31, 42], [30, 38], [31, 32]], 3, 's', 'g'); P.trilha(m, [[18, 26], [10, 28], [0, 27]], 3, 's', 'g'); P.trilha(m, [[43, 24], [50, 22], [54, 15]], 2, 's', 'g'); P.trilha(m, [[31, 17], [31, 14]], 3, 'k', 'g'); P.bola(m, 54, 13, 4, 3, 's'); P.caixa(m, 6, 34, 18, 40, 'd'); P.caixa(m, 30, 42, 32, 48, 'm');
    O('hp_capelasol', 496, 250, { solido: [138, 34], larg: 100, alto: 160, acao: 'capela', ay: 258, raio: 24, rotulo: p === 7 || p >= 10 ? 'Entrar' : 'Olhar', luzes: [[78, 100, p >= 7 ? 110 : 40], [26, 136, 34], [130, 136, 34]] });
    // casas de praia, cada uma de uma cor. A que faz sopa solta fumaça
    [[258, 336, 0], [210, 476, 1], [744, 352, 2], [724, 512, 3], [340, 236, 3], [652, 236, 1]].forEach(([x, y, k]) => O('hp_casasul' + k, x, y, { solido: [98, 26], larg: 74, alto: 100, luzes: [[31, 71, 40], [81, 71, 40]], acao: 'casa' + [0, 1, 2, 0][k], ay: y + 8, raio: 22, rotulo: 'Bater', fumaca: k === 2 ? [88, 1] : null }));
    O('hp_poco', 496, 430, { solido: [36, 12], larg: 40, acao: 'pocov', raio: 24, rotulo: 'Olhar' });
    const lamp = p > 8 || p < 8 ? [0, 1, 2, 3] : f.hpLamp || []; [[372, 372], [620, 372], [384, 484], [610, 484]].forEach(([x, y], i) => O('hp_lampiao' + (lamp.includes(i) ? 1 : 0), x, y, { id: 'lamp' + i, solido: [8, 4], acao: 'lamp' + i, raio: 24, rotulo: 'Acender', luzes: lamp.includes(i) ? [[10, 12, 96]] : [] }));
    const esp = p > 6 ? [1, 1, 1] : f.hpEsp || [0, 1, 0]; if (p >= 5) [[408, 300], [336, 420], [584, 300]].forEach(([x, y], i) => O('hp_sol' + esp[i], x, y, { id: 'sol' + i, solido: [16, 5], acao: 'sol' + i, raio: 22, rotulo: 'Virar', luzes: esp[i] ? [[13, 13, 50]] : [] }));
    O('hp_tumulosol', 868, 210, { solido: [28, 8], larg: 34, acao: 'tumulo', raio: 24, rotulo: 'Olhar', luzes: [[20, 16, 50]] }); [[830, 214], [908, 214], [836, 244], [900, 242]].forEach(([x, y]) => O('hp_girassol', x, y, {}));
    for (let i = 0; i < 27; i++) O('hp_girassol', 112 + (i % 9) * 22 + ((i / 9) | 0) * 7, 578 + ((i / 9) | 0) * 34, { id: 'gira' + i, solido: [4, 3] });
    // vida de vila de pescador: redes, barcos, rede de dormir, cestos de peixe
    O('hp_redes', 640, 690, { solido: [74, 6], larg: 60, acao: 'redes', raio: 28, rotulo: 'Olhar' }); O('hp_barco0', 400, 712, { solido: [70, 10], larg: 60 }); O('hp_barco1', 740, 716, { solido: [70, 10], larg: 60 }); O('hp_rededorme', 230, 706, { solido: [80, 4], larg: 60 }); O('hp_solpraia', 850, 700, { solido: [6, 4], larg: 50 }); O('hp_cestopeixe', 556, 680, { solido: [26, 8], larg: 30 }); O('hp_cestopeixe', 640, 560, { solido: [26, 8], larg: 30 }); O('hp_rededorme', 590, 566, { solido: [80, 4], larg: 60 });
    [[320, 690, 2], [100, 700, 1], [900, 716, 0], [440, 676, 3], [930, 690, 1]].forEach(([x, y, k]) => O('hp_palma' + k, x, y, { solido: [9, 5], larg: 40, alto: 60 })); [[170, 700], [470, 700], [690, 706], [800, 690]].forEach(([x, y]) => O('hp_concha', x, y, { plano: true })); [[430, 392], [562, 392], [440, 520], [556, 520]].forEach(([x, y]) => O('hp_vasosol', x, y, { solido: [12, 5], larg: 20 }));
    if (p >= 4) { N('otto', p >= 10 ? 530 : p === 4 ? 460 : 540, p >= 10 ? 452 : 446, 'left', 'otto'); [[572, 442], [588, 452]].forEach(([x, y]) => O('hp_oleo', x, y, { solido: [20, 7], acao: 'oleo', raio: 20, rotulo: 'Olhar' })); }
    N('celina', 452, 282, 'down', 'celina'); N('nilo', 300, 568, 'right', 'nilo'); N('zefa', 690, 400, 'left', 'zefa'); if (p >= 10) { N('ines', 566, 470, 'up', 'menina', { id: 'menina', char: 'mila' }); N('aldeao3', 606, 712, 'up', 'pescador', { id: 'pescador' }); }
    q.livre([496, 640, 70, 100], [90, 440, 180, 40], [330, 620, 100, 110], [612, 616, 130, 110], [430, 560, 90, 60]); q.mata(PRAIA, 600, MOITAS);
    return q.fim('hp_solar', 'Vila do Sol', 'sul', { oeste: { x: 60, y: 440, dir: 'right' }, praca: { x: 496, y: 480, dir: 'up' }, capela: { x: 496, y: 284, dir: 'down' } }, { clima: noite ? 'nevoa' : 'folhas', gatilhos: [saida(0, 380, 10, 120)] });
  };
  // por dentro da capela: a parede da carta no fundo, vitrais, bancos e as coisas que a Moça do Sol deixou
  VA.mapas.hp_capelain = function (est) {
    const p = HP.passo(est, 'paladina'), q = nova('paladina', 26, 30, 'v'), { m, O } = q, cx = 208, lida = p > 7;
    P.caixa(m, 4, 8, 21, 25, 'p'); P.caixa(m, 12, 26, 13, 28, 'p'); M34.salas(m); P.caixa(m, 12, 11, 13, 28, 't');
    O('hp_paredao', cx, 142, { solido: [146, 18], acao: 'carta', ay: 152, raio: 34, rotulo: 'Ler', luzes: lida ? [[75, 50, 120]] : [[75, 50, 50]] });
    if (lida) [[0, cx, 90], [1, cx, 108], [2, cx, 126], [3, cx + 30, 131]].forEach(([i, x, y]) => O('hp_carta' + i, x, y, { prof: 143 }));
    [[94, 0], [322, 1]].forEach(([x, k]) => O('hp_vitralin' + k, x, 122, { prof: 1.5, luzes: [[17, 24, 90]] }));
    [[76, 206], [340, 206]].forEach(([x, y]) => O('hp_vela1', x, y, { solido: [8, 4], luzes: [[9, 8, 80]] })); O('hp_canecas', 94, 170, { solido: [56, 10], acao: 'canecas', raio: 26, rotulo: 'Olhar' }); O('hp_capa', 324, 172, { solido: [18, 6], acao: 'capa', raio: 24, rotulo: 'Olhar' }); O('hp_cestinho', 296, 188, { solido: [32, 8], acao: 'cestinho', raio: 22, rotulo: 'Olhar' }); [[136, 160], [280, 160]].forEach(([x, y]) => O('hp_vasosol', x, y, { solido: [12, 5] }));
    [250, 296, 342].forEach((y) => [142, 274].forEach((x) => O('hp_bancoigreja', x, y, { solido: [70, 12] }))); [[80, 304], [336, 304], [80, 402], [336, 402]].forEach(([x, y]) => O('hp_colunasol', x, y, { solido: [18, 8] })); [[150, 402], [266, 402]].forEach(([x, y]) => O('hp_vasosol', x, y, { solido: [12, 5] }));
    if (lida && p >= 10) q.N('celina', 170, 190, 'up', 'celina');
    return q.fim('hp_capelain', 'Capela do Sol', 'capela', { porta: { x: cx, y: 420, dir: 'up' } }, { escuro: 'interno', clima: 'poeira', gatilhos: [{ tipo: 'evento', id: 'capela_sai', x: cx - 16, y: 450, w: 32, h: 12 }] });
  };

  // ==================== RAGNAR: a aldeia de Brasa Alta e a mata do urso ====================
  VA.mapas.hp_brasa = function (est) {
    const p = HP.passo(est, 'barbaro'), f = est.flags, q = nova('barbaro', 58, 48, 'n'), { m, O, N } = q, fogo = p >= 11;
    P.bola(m, 28.5, 24, 12, 8, 'd'); P.trilha(m, [[29, 47], [28, 40], [29, 31]], 3, 'd'); P.trilha(m, [[40, 22], [48, 18], [50, 10]], 2, 'd'); P.trilha(m, [[17, 25], [9, 28], [7, 36]], 2, 'd'); P.bola(m, 47, 35, 5, 3, 'i');
    O('hp_fogo' + (fogo ? 1 : 0), 464, 404, { id: 'fogo', solido: [46, 14], larg: 60, luzes: fogo ? [[30, 24, 190]] : [], acao: 'fogo', raio: 28, rotulo: 'Olhar' });
    O('hp_marco', 538, 378, { solido: [26, 8], larg: 34, acao: 'marco', raio: 22, rotulo: 'Ler', luzes: [[19, 30, 40]] }); [[404, 338], [530, 330]].forEach(([x, y]) => O('hp_totem', x, y, { solido: [16, 6], larg: 26 }));
    [[250, 326, 0], [226, 480, 1], [676, 306, 2], [712, 476, 3], [392, 236, 1], [552, 228, 0]].forEach(([x, y, k]) => O('hp_casanorte' + k, x, y, { solido: [98, 28], larg: 90, alto: 120, acao: 'casa', ay: y + 6, raio: 22, rotulo: 'Bater', fumaca: [97, 18], luzes: [[66, 44, 40], [34, 88, 44], [98, 88, 44]] }));
    [[412, 560], [518, 560], [446, 344], [494, 344]].forEach(([x, y], i) => O('hp_estandarte', x + 10, y, { id: 'pano' + i, solido: [6, 4], larg: 24, anima: ['hp_estandarte', 'hp_estandarte_1'], ritmo: 2 })); O('hp_peixeseco', 340, 540, { solido: [66, 6], larg: 60 }); O('hp_cercan', 602, 366, { solido: [44, 5], larg: 40 }); O('hp_cercan', 652, 366, { solido: [44, 5], larg: 40 }); [[300, 392], [642, 500], [380, 300], [596, 300]].forEach(([x, y]) => O('hp_flordogelo', x, y, {}));
    if (p >= 12) { O('hp_mesafesta', 372, 512, { solido: [96, 12], larg: 80, acao: 'mesa', raio: 30, rotulo: 'Olhar' }); O('hp_mesafesta', 570, 512, { solido: [96, 12], larg: 80, acao: 'mesa', raio: 30, rotulo: 'Olhar' }); }
    O('hp_caldeirao', 356, 440, { id: 'caldeirao', solido: [26, 8], larg: 34, acao: 'sopa', raio: 24, rotulo: p === 1 ? 'Abençoar' : 'Olhar', luzes: [[19, 34, 60]] }); O('hp_cabra', 610, 392, { id: 'cabra', solido: [22, 6], larg: 34, acao: 'cabra', raio: 24, rotulo: p === 1 ? 'Abençoar' : 'Olhar' }); O('v_feno', 642, 400, { solido: [24, 8] });
    O('c4_lenha', 330, 330, { solido: [30, 8], larg: 34 }); O('c4_treno', 720, 340, { solido: [36, 8], larg: 40 }); O('hp_tina', 560, 446, { id: 'tina', solido: [38, 10], larg: 34, acao: 'balde', raio: 20, rotulo: 'Olhar' });
    [[410, 470], [520, 476]].forEach(([x, y]) => O('v_troncop', x, y, { plano: true }));
    if (p === 4) [[128, 560], [820, 196], [792, 620]].forEach(([x, y], i) => { if (!(f.hpLenha || []).includes(i)) O('hp_lenha', x, y, { id: 'lenha' + i, acao: 'lenha' + i, raio: 22, rotulo: 'Pegar', larg: 40, alto: 40 }); });
    if (p >= 11) O('hp_ursodorme', 384, 386, { id: 'ursobom', anima: ['hp_ursodorme', 'hp_ursodorme_1'], ritmo: 1, solido: [70, 12], larg: 60, alto: 50, acao: 'urso', raio: 34, rotulo: 'Olhar' });
    N('halla', 430, 426, 'down', 'halla'); N('orm', 584, 414, 'left', 'orm'); N('olga', 330, 452, 'right', 'cozinheira', { id: 'mae', char: 'nortenho1' }); N('sigrid', p === 2 || p === 3 ? 752 : p >= 4 ? 516 : 500, p === 2 || p === 3 ? 306 : 412, p === 2 || p === 3 ? 'left' : 'down', 'sigrid'); N('nortenho2', p >= 11 ? 316 : 380, p >= 11 ? 402 : 396, 'right', 'povo', { id: 'povo1' }); N('nortenho3', p >= 11 ? 446 : 500, p >= 11 ? 484 : 462, 'up', 'povo', { id: 'povo2' });
    if (p === 99 && est.classe !== 'barbaro') N('barbaro', 470, 446, 'up', 'ragnar');
    q.livre([464, 640, 70, 150], [752, 316, 60, 60]); const neveMata = (n) => M34.espalhar(m, q.objetos, q.r, n, 'n', 1, (x, y, r) => { const v = r(); return v < 0.8 ? { tex: 'c4_pinho' + (v < 0.4 ? 0 : v < 0.66 ? 1 : 2), x, y, solido: [9, 5], larg: 28, alto: 30 } : v < 0.92 ? { tex: 'c4_moita', x, y, larg: 20 } : { tex: 'c4_pedra', x, y, solido: [18, 5], larg: 22 }; });
    q.beira('n', (x, y, i) => ({ tex: 'c4_pinho' + (i % 3), x, y, solido: [22, 7], larg: 28, alto: 30 }), 'edbc'); neveMata(620);
    return q.fim('hp_brasa', 'Brasa Alta', 'neve', { sul: { x: 464, y: 716, dir: 'up' }, praca: { x: 464, y: 446, dir: 'up' }, norte: { x: 790, y: 200, dir: 'left' } }, { clima: 'neve', gatilhos: [saida(410, 758, 110, 10)] });
  };
  VA.mapas.hp_covil = function (est) {
    const p = HP.passo(est, 'barbaro'), f = est.flags, q = nova('barbaro', 48, 68, 'n'), { m, O } = q, lidas = p > 7 ? 3 : f.hpLidas || 0;
    P.trilha(m, [[24, 67], [23, 58], [24, 50], [22, 42], [24, 34], [24, 26]], 3, 'd'); [[24, 56], [23, 45], [24, 34]].forEach(([x, y]) => P.bola(m, x, y, 7, 3.4, 'd')); P.bola(m, 24, 16, 14, 9, 'd'); P.bola(m, 24, 15, 6, 3.6, 'i');
    // três clareiras: em cada uma, só a pedra com FOGO aponta o caminho
    [[['FRIO', -62], ['FOGO', 0], ['FUNGO', 64]], [['FOGO', -62], ['FUNGO', 2], ['FRIO', 64]], [['FUNGO', -64], ['FRIO', 0], ['FOGO', 62]]].forEach((l, i) => { const [x, y] = [[392, 880], [376, 704], [392, 528]][i]; l.forEach(([t, d]) => O('hp_runa' + t, x + Math.sign(Math.abs(d) < 9 ? 0 : d) * 88, y + (Math.abs(d) > 9 ? 18 : -6), { solido: [58, 8], larg: 40, acao: `runa${i}_${t}`, raio: 30, rotulo: 'Ler', luzes: [[34, 30, 50]] })); });
    O('hp_arconorte', 384, 1000, { solidos: [[6, 86, 26, 12], [94, 86, 26, 12]], larg: 70, alto: 90 }); O('hp_toca', 384, 156, { solido: [160, 24], larg: 110, alto: 110, luzes: [[88, 90, 70]] }); [[286, 902], [486, 890], [276, 716], [478, 726], [288, 546], [494, 560], [330, 780], [440, 612], [226, 280], [566, 300]].forEach(([x, y]) => O('hp_cogulum', x, y, { luzes: [[17, 12, 46]] })); [[330, 930], [440, 940], [300, 660], [452, 470], [330, 470]].forEach(([x, y]) => O('hp_flordogelo', x, y, {}));
    [[384, 806], [366, 634], [392, 452]].forEach(([x, y], i) => { if (lidas <= i) O('hp_cristal1', x, y, { id: 'gelo' + i, solido: [150, 14], larg: 90, acao: 'gelo', raio: 34, rotulo: 'Olhar', luzes: [[22, 20, 60]] }); if (lidas <= i) [-52, 52].forEach((d, k) => O('hp_cristal' + k, x + d, y + 2, { id: `gelo${i}${k ? 'b' : 'a'}`, larg: 40 })); for (let k = 0; k < 6; k++) [-1, 1].forEach((s) => O('c4_pinho' + (k % 3), x + s * (88 + k * 34), y + ((k * 7) % 12), { solido: [30, 8], larg: 26 })); });
    [[250, 214], [536, 220], [270, 340], [520, 336]].forEach(([x, y], i) => O('c4_pedra', x, y, { solido: [26, 10], larg: 30, id: 'rocha' + i })); [[262, 164], [506, 162]].forEach(([x, y], i) => O('hp_cristal' + [1, 1][i], x, y, { solido: [28, 8], larg: 40, luzes: [[22, 20, i ? 50 : 100]] }));
    if (p === 99) O('hp_fogo0', 384, 300, { solido: [46, 12], larg: 60 });
    q.livre([384, 1030, 70, 160], [384, 400, 80, 60]); q.beira('n', (x, y, i) => ({ tex: 'c4_pinho' + (i % 3), x, y, solido: [22, 7], larg: 28, alto: 30 }), 'edbc'); M34.espalhar(m, q.objetos, q.r, 700, 'n', 1, (x, y, r) => { const v = r(); return v < 0.86 ? { tex: 'c4_pinho' + (v < 0.44 ? 0 : v < 0.7 ? 1 : 2), x, y, solido: [9, 5], larg: 26, alto: 28 } : { tex: 'c4_pedra', x, y, solido: [18, 5], larg: 22 }; });
    return q.fim('hp_covil', 'Mata do Urso', 'neve', { sul: { x: 384, y: 1040, dir: 'up' }, clareira: { x: 384, y: 400, dir: 'up' } }, { clima: 'neve', gatilhos: [saida(330, 1078, 110, 10), { tipo: 'evento', id: 'urso', x: 160, y: 120, w: 450, h: 230 }] });
  };

  // ==================== JACK: a enseada, o convés e a ilhota ====================
  VA.mapas.hp_enseada = function (est) {
    const p = HP.passo(est, 'pirata'), f = est.flags, q = nova('pirata', 56, 44, 'g'), { m, O, N } = q;
    P.caixa(m, 0, 0, 55, 13, 'w'); P.bola(m, 28, 13, 19, 7, 'w'); P.trilha(m, [[0, 16], [8, 19], [18, 22], [28, 23], [38, 22], [48, 19], [55, 16]], 4, 'r', 'gw'); P.trilha(m, [[0, 19], [9, 22], [18, 25], [28, 26], [38, 25], [47, 22], [55, 19]], 5, 's', 'g'); for (let x = 0; x < 56; x++) { let y = 0; while (y < 44 && m[y][x] !== 's') y++; if (y < 44) for (let k = 13; k < y; k++) if (m[k][x] === 'g') m[k][x] = 'r'; } // nada de grama solta no meio do mar
    P.caixa(m, 27, 11, 29, 26, 'm'); P.caixa(m, 18, 11, 38, 12, 'm'); P.trilha(m, [[28, 43], [27, 36], [28, 28]], 3, 'd', 'g');
    if (p < 90) O('hp_navio_dir', 456, 176, { id: 'navio', solido: [120, 10], larg: 10, acao: 'navio', ay: 196, raio: 34, rotulo: 'Olhar', luzes: [[60, 90, 60]] }); else O('hp_navio_dir', 456, 176, { id: 'navio', solido: [120, 10], acao: 'navio', ay: 196, raio: 34, rotulo: 'Olhar' });
    [[104, 168, 2], [40, 250, 0], [216, 116, 1], [806, 300, 1], [872, 284, 1], [176, 238, 1]].forEach(([x, y, k]) => O('hp_rochedo' + k, x, y, { solido: [70, 20], larg: 70, alto: 80 })); [[296, 212], [376, 212], [536, 212], [602, 212]].forEach(([x, y]) => O('hp_estaca', x, y, { solido: [10, 4] })); if (p < 4 || p > 90) O('hp_cabo', 566, 184, Object.assign({ id: 'cabo', prof: 213 }, p === 3 ? { anima: ['hp_cabo', 'hp_cabo_1'], ritmo: 8 } : {}));
    O('hp_barco1', 760, 420, { solido: [70, 10], larg: 60 }); O('cofre_praia', 530, 470, { solido: [32, 9], larg: 40 }); O('hp_cestopeixe', 250, 486, { solido: [26, 8], larg: 30 }); O('hp_rededorme', 150, 452, { solido: [80, 4], larg: 60 }); O('fogueira', 330, 452, { solido: [18, 6], larg: 40, luzes: [[19, 20, 110]] }); O('c3_barraca2', 270, 448, { solido: [34, 10], larg: 50, alto: 50 }); O('c3_barraca3', 380, 494, { solido: [34, 10], larg: 50, alto: 50 }); O('v_troncop', 330, 480, { plano: true });
    O('hp_caldeirao', 296, 476, { solido: [26, 8], larg: 30, acao: 'panela', raio: 22, rotulo: 'Cheirar' }); [[556, 440], [574, 450], [600, 436]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 6] })); O('hp_redes', 650, 462, { solido: [74, 6], larg: 60 }); O('c4_caixas', 500, 446, { solido: [30, 8], larg: 34 });
    [[120, 372, 0], [700, 414, 1], [790, 366, 0], [212, 420, 1]].forEach(([x, y, k]) => O('hp_palma' + k, x, y, { solido: [8, 5], larg: 40, alto: 60 })); [[180, 400], [420, 440], [680, 380], [748, 392]].forEach(([x, y]) => O('hp_concha', x, y, { plano: true })); [[442, 380], [470, 380], [442, 260], [470, 260]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [6, 4], luzes: [[10, 12, 60]] }));
    if (p === 2 || p >= 99) { const k = Math.min(2, f.hpGaivota || 0), [x, y] = p >= 99 ? [456, 226] : [[640, 420], [150, 392], [456, 226]][k]; O('hp_gaivota', x, y, { id: 'gaivota', acao: 'gaivota', raio: 30, rotulo: p === 2 ? 'Pegar' : 'Olhar', larg: 24 }); }
    N('gume', 356, 456, 'left', 'gume'); N('nerina', 448, 330, 'up', 'nerina'); if (p === 99 && est.classe !== 'pirata') N('pirata', 474, 296, 'left', 'jack');
    q.livre([456, 600, 70, 150]); q.livre([650, 500, 90, 40], [330, 520, 120, 40], [560, 520, 130, 90]); q.mata(PRAIA, 420, MOITAS);
    return q.fim('hp_enseada', 'Enseada Escondida', 'sul', { sul: { x: 448, y: 650, dir: 'up' }, cais: { x: 456, y: 280, dir: 'up' } }, { gatilhos: [saida(400, 692, 100, 10)] });
  };
  VA.mapas.hp_rubra = function (est) {
    const p = HP.passo(est, 'pirata'), f = est.flags, q = nova('pirata', 56, 44, 'w'), { m, O, N } = q;
    P.caixa(m, 13, 16, 40, 28, 'm'); P.bola(m, 40, 22, 5, 6.2, 'm'); P.caixa(m, 10, 17, 13, 27, 'm');
    O('hp_conves', 476, 550, { plano: true }); O('hp_cabine', 232, 312, { id: 'cabine', solido: [114, 44], acao: 'cabine', ay: 318, raio: 24, rotulo: 'Olhar', luzes: [[28, 62, 50], [96, 62, 50]] }); for (let x = 174; x <= 600; x += 52) { if (x > 300) O('hp_grade_n', x, 264, { solido: [52, 8], larg: 4 }); O('hp_grade_n', x, 476, { solido: [52, 8], larg: 4, prof: 476 }); }
    O('hp_mastro', 456, 350, { id: 'mastro', solido: [12, 6], larg: 30 }); O('k4_mastro2', 606, 350, { id: 'mastro2', solido: [12, 6], larg: 30 }); O('hp_leme', 236, 366, { id: 'leme', solido: [18, 8], acao: 'leme', raio: 26, rotulo: 'Pegar o leme', luzes: [[29, 25, 60]] }); O('hp_poleiro', 190, 376, { solido: [18, 6], larg: 30 });
    [[330, 290], [600, 290], [300, 452], [600, 448]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 96]] })); [[380, 284], [396, 292], [546, 452]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 6] })); O('hp_rolo', 532, 284, { solido: [22, 6] }); O('hp_rolo', 372, 452, { solido: [22, 6] }); O('c4_caixas', 200, 440, { solido: [30, 8] }); O('cofre_pirata', 246, 450, { solido: [32, 9] }); [[430, 462], [510, 462]].forEach(([x, y]) => O('k4_canhaos', x, y, { solido: [28, 8] })); O('k4_canhaon', 478, 286, { solido: [28, 8] });
    if (p === 5) [[320, 402], [420, 430], [650, 326]].forEach(([x, y], i) => { const ok = (f.hpFuros || []).includes(i); O(ok ? 'hp_tabua' : 'hp_furo', x, y, { id: 'furo' + i, plano: true, acao: 'furo' + i, raio: 22, rotulo: ok ? 'Olhar' : 'Tapar' }); }); else if (p > 5) [[320, 402], [420, 430], [650, 326]].forEach(([x, y]) => O('hp_tabua', x, y, { plano: true }));
    O('hp_gaivota', 190, 337, { id: 'gaivota', acao: 'gaivota', ay: 384, raio: 24, rotulo: 'Olhar', prof: 377 }); if (p !== 7) { N('gume', 330, 330, 'right', 'gume'); N('nerina', p === 6 ? 632 : 570, p === 6 ? 380 : 330, p === 6 ? 'right' : 'left', 'nerina'); }
    return q.fim('hp_rubra', 'Convés da Caveira Rubra', 'cais', { leme: { x: 268, y: 380, dir: 'right' }, meio: { x: 420, y: 400, dir: 'right' } }, { clima: p < 10 ? 'nevoa' : undefined, gatilhos: [{ tipo: 'evento', id: 'proa', x: 610, y: 270, w: 90, h: 190 }] });
  };
  VA.mapas.hp_ilhota = function (est) {
    const p = HP.passo(est, 'pirata'), f = est.flags, q = nova('pirata', 48, 42, 'w'), { m, O, N } = q, v = f.hpVistos || [];
    P.bola(m, 24, 21, 16.5, 12.5, 'r'); P.bola(m, 24, 21, 15, 11, 's'); P.bola(m, 24, 19, 10, 6.6, 'g'); P.trilha(m, [[24, 31], [23, 26], [25, 20], [24, 15]], 2, 'd', 'gs'); P.caixa(m, 23, 31, 24, 36, 'm');
    O('hp_lanterninha' + (p >= 10 ? 1 : 0), 392, 250, { id: 'farolzinho', solido: [48, 14], larg: 40, alto: 90, acao: 'lanterna', ay: 256, raio: 26, rotulo: p === 9 ? 'Acender' : 'Olhar', luzes: [[31, 23, p >= 10 ? 220 : 54]] });
    O('c4_navio_rubra', 560, 640, { id: 'navio', solido: [120, 10] }); O('hp_bananeira', 236, 290, { solido: [9, 5], larg: 40 }); O('hp_bananeira', 588, 300, { solido: [9, 5], larg: 40 }); O('hp_amendoeira', 470, 222, { solido: [9, 5], larg: 50 }); O('cofre_praia', 344, 316, { solido: [32, 9] }); [[330, 250], [446, 380], [300, 370], [540, 420]].forEach(([x, y], i) => O(MOITAS[i % 2], x, y, {}));
    O('hp_lapidecap', 498, 320, { solido: [32, 8], larg: 34, acao: 'ver2', raio: 24, rotulo: 'Ler' }); O('hp_boterubra', 250, 408, { solido: [70, 10], larg: 50, acao: 'ver0', raio: 26, rotulo: 'Olhar' }); O('hp_barracavela', 290, 322, { solido: [72, 12], larg: 50, alto: 50, acao: 'ver1', raio: 24, rotulo: 'Olhar' }); O('hp_fogo0', 352, 344, { solido: [40, 10], larg: 50 });
    [[208, 330, 0], [560, 366, 1], [534, 262, 0], [276, 246, 1], [470, 456, 1]].forEach(([x, y, k]) => O('hp_palma' + k, x, y, { solido: [8, 5], larg: 40, alto: 60 })); [[320, 460], [440, 474], [212, 380], [570, 320]].forEach(([x, y]) => O('hp_concha', x, y, { plano: true }));
    M34.espalhar(m, q.objetos, q.r, 70, 'g', 0, (x, y, r) => ({ tex: r() < 0.6 ? 'hp_moitas' : 'c3_pedrinha', x, y, larg: 24 })); void v;
    N('nerina', 366, 492, 'up', 'nerina'); if (p >= 9) N('gume', 402, 470, 'up', 'gume');
    return q.fim('hp_ilhota', 'Ilhota da Lanterna', 'sul', { cais: { x: 384, y: 540, dir: 'up' } }, { clima: 'vagalume', gatilhos: [saida(360, 582, 50, 10)] });
  };

  // ==================== TOKINHO: o morro do clã e a mina ====================
  VA.mapas.hp_morro = function (est) {
    const p = HP.passo(est, 'anao'), f = est.flags, q = nova('anao', 56, 46, 'g'), { m, O, N } = q, aberta = p >= 4;
    P.bola(m, 28, 23, 14, 7, 'k'); P.caixa(m, 25, 13, 31, 20, 'k'); P.trilha(m, [[28, 45], [27, 38], [28, 29]], 3, 'd', 'g'); P.trilha(m, [[42, 22], [49, 20], [52, 15]], 2, 'd', 'g'); P.trilha(m, [[14, 24], [6, 25], [4, 32]], 2, 'd', 'g');
    O('hp_morrao', 456, 216, { solido: [440, 90], larg: 330, alto: 170 }); O('hp_morrinho0', 104, 210, { solido: [280, 80], larg: 200, alto: 110 }); O('hp_morrinho1', 806, 212, { solido: [262, 80], larg: 190, alto: 110 }); O('hp_linha', 545, 430, { plano: true }); O('hp_berrantao', 456, 478, { solido: [54, 14], larg: 50, alto: 50, acao: 'estatua', raio: 28, rotulo: 'Olhar' });
    O('hp_mina' + (aberta ? 1 : 0), 456, 226, { id: 'porta', solidos: aberta ? [[0, 60, 24, 40], [92, 60, 24, 40]] : [[2, 40, 112, 60]], larg: 100, alto: 100, acao: 'porta', ay: 232, raio: 30, rotulo: aberta ? 'Entrar' : 'Olhar', luzes: [[20, 40, 60], [94, 34, 60]] });
    O('hp_cadeira', 392, 246, { id: 'cadeira', solido: [16, 6], acao: 'avo0', raio: 22, rotulo: 'Olhar' }); O('hp_cristal0', 330, 224, { solido: [30, 8], larg: 40, luzes: [[22, 20, 70]] }); O('hp_cristal1', 586, 222, { solido: [30, 8], larg: 40, luzes: [[22, 20, 70]] });
    [[222, 336, 0], [250, 486, 1], [700, 346, 2], [674, 500, 0], [838, 330, 1]].forEach(([x, y, k]) => O('hp_casaana' + k, x, y, { solido: [112, 34], larg: 96, alto: 90, acao: 'casa', ay: y + 6, raio: 22, rotulo: 'Bater', fumaca: [104, 6], luzes: [[37, 76, 46], [99, 76, 46]] }));
    O('c4_forja', 560, 330, { solido: [40, 10], larg: 50, luzes: [[20, 20, 70]] }); O('hp_vagonete', 622, 402, { id: 'vagonete', solido: [32, 8], larg: 40, acao: 'avo1', raio: 24, rotulo: 'Olhar' }); O('v_banco', 330, 402, { solido: [30, 6], larg: 34, acao: 'avo2', raio: 24, rotulo: 'Olhar' }); [[352, 300], [560, 262], [372, 452], [560, 452]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 84]] })); [[700, 410], [716, 418], [206, 392]].forEach(([x, y]) => O('barril', x, y, { solido: [12, 6] }));
    N('tika', 496, 262, 'left', 'tika'); N('brum', p >= 10 ? 424 : 516, p >= 10 ? 268 : 352, p >= 10 ? 'right' : 'left', 'brum'); if (p >= 10) N('dori', 512, 396, 'up', 'povo', { id: 'cla1' });
    if (p === 99 && est.classe !== 'anao') N('anao', 416, 250, 'down', 'tokinho');
    q.livre([456, 620, 70, 150], [456, 210, 90, 120]); void f; q.mata(['c3_arvore0', 'c3_arvore1', 'hp_outono1'], 480, ['c3_moita', 'c3_moita_f']);
    return q.fim('hp_morro', 'Morro do Berrante', 'lago', { sul: { x: 448, y: 690, dir: 'up' }, porta: { x: 456, y: 264, dir: 'down' } }, { clima: 'vagalume', gatilhos: [saida(390, 726, 120, 10)] });
  };
  VA.mapas.hp_veio = function (est) {
    const p = HP.passo(est, 'anao'), f = est.flags, q = nova('anao', 46, 84, 'v'), { m, O, N } = q, cx = 368, ent = p > 6 ? [0, 1, 2] : p > 4 ? [0, 1] : f.hpEntulho || [];
    P.caixa(m, 14, 66, 31, 79, 'd'); P.caixa(m, 22, 80, 23, 82, 'd'); P.caixa(m, 21, 60, 24, 65, 'd'); P.caixa(m, 8, 46, 37, 59, 'd'); P.caixa(m, 21, 40, 24, 45, 'd'); P.caixa(m, 8, 16, 37, 39, 'd'); P.caixa(m, 21, 4, 24, 15, 'd'); P.caixa(m, 16, 5, 29, 11, 'd'); M34.salas(m); P.bola(m, 13, 55, 3, 1.6, 'r'); P.bola(m, 22.5, 28, 7, 5, 'p');
    for (let i = 0; i < 9; i++) O('hp_trilho', 262 + (i % 5) * 48, i < 5 ? 1200 : 862, { plano: true }); O('hp_vagonete', 300, 1206, { solido: [32, 8] }); O('hp_vagonete', 480, 868, { solido: [32, 8] });
    [[cx, 1046], [cx, 976], [cx, 716]].forEach(([x, y], i) => { if (!ent.includes(i)) O('a1_entulho', x, y, { id: 'entulho' + i, solido: [66, 12], acao: 'entulho' + i, raio: 28, rotulo: 'Quebrar' }); });
    [[182, 0], [284, 1], [500, 2]].forEach(([x, i]) => O('hp_mural' + i, x, 742, { plano: true, acao: 'mural' + i, ay: 764, raio: 26, rotulo: 'Olhar', luzes: [[54, 30, 86]] })); [[cx, 1012], [cx, 676]].forEach(([x, y]) => O('hp_escora', x, y, { luzes: [[46, 28, 90]] })); [[250, 1180], [470, 1150], [210, 960], [540, 800], [160, 820], [150, 420], [590, 500], [560, 360], [180, 520], [300, 160], [436, 110]].forEach(([x, y]) => O('hp_cogulum', x, y, { luzes: [[17, 12, 50]] }));
    [[244, 1110, 0], [492, 1104, 1], [478, 1262, 2], [240, 1250, 1], [160, 930, 1], [590, 930, 0], [570, 810, 2], [160, 300, 0], [580, 300, 1], [160, 600, 1], [580, 600, 0], [272, 116, 0], [468, 116, 1]].forEach(([x, y, k]) => O('hp_cristal' + k, x, y, { solido: [30, 8], luzes: [[22, 20, 96]] })); [[260, 420], [480, 420]].forEach(([x, y]) => O('estalagmite0', x, y, { solido: [12, 5] }));
    [[310, 1118], [430, 1118], [310, 780], [440, 780], [292, 640], [446, 640], [330, 256], [410, 256]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 90]] }));
    O('hp_selo' + (p >= 9 ? 1 : 0), cx, 146, { id: 'selo', solido: [116, 16], acao: 'selo', ay: 154, raio: 34, rotulo: 'Ouvir', luzes: [[66, 68, 130]] }); if (p < 8) O('a1_grade', cx, 252, { id: 'gradef', solido: [66, 12], acao: 'grade', raio: 26, rotulo: 'Olhar' });
    if (p >= 4 && p < 6) N('tika', 404, 1220, 'left', 'tika'); else if (p >= 8) N('tika', 420, 210, 'left', 'tika');
    return q.fim('hp_veio', 'Veio Cantante', 'mina', { entrada: { x: cx, y: 1290, dir: 'up' }, murais: { x: cx, y: 930, dir: 'up' }, salao: { x: cx, y: 610, dir: 'up' }, fundo: { x: cx, y: 290, dir: 'up' } }, { escuro: 'caverna', clima: 'poeira', gatilhos: [{ tipo: 'evento', id: 'salao', x: 128, y: 300, w: 480, h: 270 }, { tipo: 'evento', id: 'mina_sai', x: cx - 16, y: 1316, w: 32, h: 10 }] });
  };
})();
