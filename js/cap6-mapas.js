// VANAE — Ato II, Capítulo 6: os cenários. mata6 (a Estrada Velha e o acampamento), vila6 (a terra sem nome), casinha6 (a casa pequena) e clareira6 (a trilha e a pedra).
// flags.a6 = passo do capítulo (a lista está no topo de js/ato2-cap6.js). Depois do fim (a6fim) todos os lugares continuam abertos.
// O portão da vila é o mesmo nos dois mapas: em mata6 ele fica no fim da estrada, e em vila6 é por ele que se entra (pelo sul).
(function () {
  const VA = window.VA, P = VA.pintor, M34 = VA.mapas34, C6 = (VA.c6 = VA.c6 || {});
  const passo = (est) => (est.flags.a6fim ? 99 : est.flags.a6 || 0);
  function nova(W, H, letra) { const q = VA.mapaKit.nova('c6', W, H, letra); q.a = (n) => (/^heroi_/.test(n) ? n : 'a6_' + n); const O = q.O; q.O = (tex, x, y, ex) => { const o = O(tex, x, y, ex); if (o.anima) { o.id = o.id || 'an_' + q.objetos.length; o.ritmo = Math.max(1, Math.round((o.ritmo || 180) / 90)); } return o; }; return q; }
  const amigos = (q, est, l) => Object.entries(l).forEach(([c, [x, y, dir]]) => { if (c !== est.classe) q.N(c, x, y, dir, 'heroi_' + c); });
  const fechar = (id, est, nome, q, tema, spawns, ex, extra) => { const d = M34.fechar(id, Object.assign({ nome, m: q.m, objetos: q.objetos, npcs: q.npcs, spawns, escuro: 'externo' }, ex), tema, extra); d.grupo = false; d.semTroy = !(est.classe === 'paladina' || q.npcs.some((n) => n.id === 'paladina')); return d; };
  const evento = (id, x, y, w, h) => ({ tipo: 'evento', id: 'a6_' + id, x, y, w, h });
  // a mata verde da estrada, e a mata cinza em volta da vila
  const mata = (q, n, k, cinza) => {
    const arv = (v) => (cinza ? (v < 0.24 ? 'k6_morta' + ((v * 100) % 3 | 0) : 'k6_cinza' + ((v * 10) & 1)) : v < 0.2 ? 'k6_seca' + ((v * 10) | 0) : 'k6_arvore' + ((v * 10) & 1));
    q.beira('g', (x, y, i) => ({ tex: cinza ? (i % 5 === 2 ? 'k6_morta' + (x % 3) : 'k6_cinza' + (i % 2)) : 'k6_arvore' + (i % 2), x, y, solido: [22, 7], larg: 27, alto: 26 }), q.lados || 'edbc'); M34.espalhar(q.m, q.objetos, q.r, n, 'g', 1, (x, y, r) => ({ tex: arv(r()), x, y, solido: [9, 5], larg: 30, alto: 28 }));
    M34.espalhar(q.m, q.objetos, q.r, k, 'g', 0, (x, y, r) => { const v = r(); return { tex: v < 0.3 ? (cinza ? 'k6_moitac' : 'k6_moita') : v < (cinza ? 0.48 : 0.72) ? 'k6_flor' + ((v * 30) % 3 | 0) : v < 0.8 ? 'c3_pedra' : 'c3_pedrinha', x, y, solido: v < 0.72 ? undefined : [12, 4], larg: 20 }; });
  };
  // o portão e o muro: gx = meio do portão. A passagem fica um pouco à direita, do lado da folha de madeira
  const muralha = (q, gx, gy, x0, x1) => {
    q.O('k6_portal', gx, gy, { id: 'portal', solidos: [[20, 126, 62, 9], [156, 126, 38, 9]], larg: 110, alto: 60, acao: 'portal', ax: gx + 66, ay: gy + (gy > 600 ? -14 : 6), raio: 30, rotulo: 'Olhar' }); let i = 0;
    for (let x = gx - 132; x > x0; x -= 90) q.O('k6_muro' + [0, 1, 0, 2][i++ % 4], x, gy, { solido: [92, 8], larg: 62, alto: 30 }); i = 2; for (let x = gx + 132; x < x1; x += 90) q.O('k6_muro' + [0, 1, 0, 2][i++ % 4], x, gy, { solido: [92, 8], larg: 62, alto: 30 });
  };

  // ==================== o bosque: depois da partida, o acampamento fica vazio ====================
  const bosqueAntes = VA.mapas.bosque5;
  VA.mapas.bosque5 = function (est) { const d = bosqueAntes(est), f = est.flags; d.spawns.leste = { x: 940, y: 412, dir: 'left' }; if (f.a5fim && (f.a6 || 0) >= 1) { d.npcs = []; d.semTroy = est.classe !== 'paladina'; } return d; };

  // ==================== A ESTRADA VELHA ====================
  // vem do bosque pela direita. No fim ela vira para o norte e acaba no portão. O acampamento fica do lado de fora: a Rubina não entra
  C6.CAMPO = { templario: [440, 440, 'left'], barbaro: [388, 474, 'up'], anao: [290, 432, 'right'], paladina: [430, 396, 'left'], pirata: [312, 380, 'down'] }; C6.RUB = [136, 318, 'right']; C6.PORTAO = [190, 296];
  VA.mapas.mata6 = function (est) {
    const f = est.flags, p = passo(est), q = nova(104, 46, 'g'), { m, O, N } = q; P.trilha(m, [[103, 25], [92, 24], [80, 27], [66, 24], [52, 26], [38, 23], [24, 26], [15, 24], [11, 20], [11, 12], [12, 0]], 4, 'd', 'g'); P.bola(m, 22, 26, 8.6, 5, 'd'); P.trilha(m, [[66, 24], [67, 17], [63, 12]], 2, 'd', 'g'); P.bola(m, 62, 11, 4, 2.6, 'd'); P.trilha(m, [[11, 14], [12, 0]], 2, 'k', 'd');
    muralha(q, 176, 250, -30, 520); O('k6_folhap', 246, 284, { plano: true }); O('k6_ruina3', 330, 196, { solido: [96, 20], larg: 70, alto: 60 }); O('k6_ruina0', 60, 176, { solido: [96, 20], larg: 70, alto: 60 });
    O('k6_placa', 1040, 384, { id: 'placa', solido: [14, 5], larg: 44, acao: 'placa', raio: 30, rotulo: 'Ler' }); [[1180, 372], [940, 460], [620, 356]].forEach(([x, y]) => O('k6_cerca', x, y, { solido: [40, 5], larg: 40 })); O('k6_seca0', 1100, 352, { solido: [12, 6], larg: 50, alto: 40 }); O('k6_seca1', 760, 530, { solido: [12, 6], larg: 50, alto: 40 });
    VA.baus.por(O, 1000, 188, 'mata', 0, (f.a6bau || []).includes(0), { larg: 50 });
    if (p >= 2) { O('hp_fogo1', 352, 416, { id: 'fogo6', solido: [40, 10], larg: 60, luzes: [[24, 24, 230]], acao: 'fogo', raio: 38, rotulo: p === 8 ? 'Descansar' : 'Olhar' }); [[340, 338, 1], [410, 350, 2], [470, 372, 3], [258, 494, 4], [492, 470, 0]].forEach(([x, y, k]) => O('c3_barraca' + k, x, y, { solido: [34, 10], larg: 50, alto: 50 })); [[300, 444], [408, 456]].forEach(([x, y]) => O('k5_toco', x, y, { solido: [16, 5], larg: 26 })); }
    if (p < 2) { amigos(q, est, { templario: [1130, 402, 'left'], barbaro: [1190, 420, 'left'], anao: [1106, 424, 'left'], paladina: [1160, 384, 'left'], pirata: [1220, 392, 'left'] }); N('rubina', 1040, 410, 'left', 'rubina', { raio: 22 }); }
    if (p === 2 || p === 8 || p === 99) amigos(q, est, C6.CAMPO); if (p === 2 || p === 3 || p === 4 || p >= 8) { const n = p >= 8 ? [246, 446, 'right'] : C6.RUB; N('rubina', ...n, 'rubina', { raio: 22, char: p >= 8 ? 'rubina_s' : 'rubina' }); }
    q.livre([1610, 400, 110, 80], [360, 420, 230, 130], [320, 540, 190, 110], [190, 320, 130, 110], [1040, 400, 80, 70], [1000, 190, 70, 60], [180, 190, 80, 60]); mata(q, 330, 150);
    return fechar('mata6', est, 'Estrada Velha', q, 'velha6', { leste: { x: 1610, y: 412, dir: 'left' }, oeste: { x: 190, y: 296, dir: 'down' }, fogo: { x: 352, y: 462, dir: 'up' } }, { clima: 'folhas', gatilhos: [evento('lestema', 1650, 340, 14, 140), evento('oestema', 150, 206, 90, 16), evento('placaev', 1080, 320, 30, 170)] });
  };

  // ==================== A TERRA SEM NOME ====================
  C6.PALCO = [534, 500, 936, 752]; C6.CENTRO = [736, 576]; C6.TRILHA6 = [700, 250];
  // as seis coisas: 0 a 2 estão enterradas em pedaços (minigame) · 3 a 5 estão à vista
  C6.COISAS = [['estrela', 648, 474], ['sineta', 946, 470], ['ferradura', 1196, 596], ['piao', 372, 704], ['flauta', 640, 790], ['novelo', 630, 946]];
  C6.POSTAS = [{ k: 'sineta', x: 584, y: 716 }, { k: 'ferradura', x: 888, y: 716 }, { k: 'piao', x: 574, y: 592 }, { k: 'novelo', x: 900, y: 592 }, { k: 'flauta', x: 736, y: 736 }]; // onde elas ficam na noite da luta
  C6.CANTEIROS = [[520, 470], [866, 456], [1270, 576], [336, 818], [510, 940]];
  C6.NAVILA = { templario: [800, 650, 'up'], barbaro: [590, 630, 'left'], anao: [1130, 600, 'right'], paladina: [420, 740, 'left'], pirata: [930, 836, 'left'] };
  C6.PISTAS = ['portal', 'mesa', 'marca', 'carroca', 'esq1'];
  // quem ficou caído na rua. Depois da última noite, cada um ganha o seu lugar para descansar
  C6.OSSADAS = [['esq0', 470, 612], ['esq1', 1010, 508], ['esq2', 690, 884], ['cao', 348, 590], ['osso0', 830, 822], ['osso1', 1240, 648], ['osso0', 262, 676], ['osso1', 640, 862]];
  const CHAO = (g) => {
    const { R, elipse, linha } = VA.desenho, V = P.PAL.vila6, r = VA.rng(66), no = (x, y, rx, ry) => ((x - 736) / rx) ** 2 + ((y - 612) / ry) ** 2;
    // queimado: manchas escuras em pontinhos, mais fortes no meio
    const queima = (x, y, rx, ry, f) => { for (let b = -ry; b <= ry; b++) for (let a = -rx; a <= rx; a++) { const d = Math.hypot(a / rx, b / ry) + (P.ruido(x + a, y + b, 9, 6) - 0.5) * 0.6; if (d > 1) continue; if (d < 0.45 || ((a + b) & 1 && d < 0.75) || ((a & 1) === 0 && (b & 1) === 0)) R(g, `rgba(18,14,20,${f || 0.42})`, x + a, y + b); } };
    [[736, 600, 70, 34], [570, 470, 74, 22], [884, 458, 80, 22], [1190, 580, 72, 26], [300, 818, 66, 22], [560, 938, 64, 20], [410, 470, 60, 18], [1020, 456, 62, 18], [1330, 490, 66, 20], [1000, 830, 40, 20], [736, 830, 40, 22], [420, 916, 60, 18], [1150, 916, 60, 18], [480, 680, 36, 18], [1000, 700, 40, 18], [750, 960, 50, 18], [1290, 816, 62, 18]].forEach(([x, y, a, b]) => queima(x, y, a, b));
    // buracos no calçamento, com terra e mato saindo
    for (let i = 0; i < 70; i++) { const a = r() * 6.283, k = Math.sqrt(r()), x = Math.round(736 + Math.cos(a) * 214 * k), y = Math.round(612 + Math.sin(a) * 140 * k), w = 5 + ((r() * 12) | 0), h = 3 + ((r() * 6) | 0); for (let v = -h; v <= h; v++) for (let u = -w; u <= w; u++) { const d = Math.hypot(u / w, v / h) + (P.ruido(x + u, y + v, 31, 4) - 0.5) * 0.8; if (d < 0.9) R(g, V.d[d > 0.72 ? 0 : (u * 3 + v * 5 + 90) % 11 < 2 ? 3 : 1 + ((u + v) & 1 && d > 0.5 ? 1 : 0)], x + u, y + v); } if (r() < 0.6) for (let t = 0; t < 4; t++) { const X = x + ((r() - 0.5) * w * 1.6 | 0), H = 3 + ((r() * 4) | 0); linha(g, X, y, X + (r() < 0.5 ? -1 : 1), y - H, V.g[2 + (t & 1)]); } }
    // rachaduras compridas
    for (let i = 0; i < 15; i++) { let x = 736 + (r() - 0.5) * 400, y = 612 + (r() - 0.5) * 240, a = r() * 6.283; for (let k = 0; k < 34 + r() * 40; k++) { if (no(x, y, 208, 130) < 1) { R(g, '#1c1822', x | 0, y | 0, 2, 1); R(g, V.k[3], x | 0, (y | 0) + 1); } a += (r() - 0.5) * 0.7; x += Math.cos(a) * 1.5; y += Math.sin(a) * 1.1; } }
    // cinza velha, juntada pelo vento
    for (let i = 0; i < 90; i++) { const x = 120 + r() * 1300, y = 420 + r() * 560, w = 6 + r() * 16; for (let k = 0; k < w * 2.4; k++) R(g, `rgba(${r() < 0.5 ? '190,184,186' : '140,134,140'},.34)`, (x + (r() - 0.5) * w * 2) | 0, (y + (r() - 0.5) * w * 0.7) | 0, 1 + ((r() * 2) | 0), 1); }
  };
  VA.mapas.vila6 = function (est) {
    const f = est.flags, p = passo(est), q = nova(96, 78, 'g'), { m, O, N } = q, tem = f.a6obj || [], caiu = p >= 5, paz = p >= 8, pis = f.a6pis || [], olha = (id, ex) => Object.assign({ id, acao: id, rotulo: 'Olhar', raio: 28, brilho: p === 3 && C6.PISTAS.includes(id) && !pis.includes(id) }, ex);
    P.bola(m, 45.5, 38, 17, 11, 'd'); P.trilha(m, [[45, 46], [46, 62], [47, 77]], 5, 'd', 'g'); P.trilha(m, [[8, 38], [20, 37], [32, 38], [60, 38], [74, 37], [86, 39]], 5, 'd', 'g'); P.trilha(m, [[45, 28], [43, 14], [44, 0]], 3, 'd', 'g'); P.trilha(m, [[30, 38], [26, 45], [20, 52]], 4, 'd', 'g'); P.trilha(m, [[56, 46], [63, 52], [72, 57], [82, 54]], 4, 'd', 'g'); P.trilha(m, [[68, 37], [69, 29], [73, 22]], 3, 'd', 'g'); P.bola(m, 74, 21, 6, 3.6, 'd'); P.trilha(m, [[45, 58], [36, 60], [28, 58]], 4, 'd', 'g');
    P.bola(m, 45.5, 38, 13.6, 8.6, 'k'); P.trilha(m, [[46, 46], [47, 64]], 3, 'k', 'd'); P.trilha(m, [[30, 38], [60, 38]], 3, 'k', 'd'); [[17, 38], [24, 37], [68, 38], [76, 38], [64, 52], [23, 48], [45, 24]].forEach(([x, y]) => P.bola(m, x, y, 2.6, 1.7, 'k')); [[36, 28], [56, 27], [70, 41], [34, 56], [62, 55], [14, 40], [84, 32]].forEach(([x, y]) => P.bola(m, x, y, 4.6, 2.4, 's'));
    muralha(q, 736, 1000, 20, 1510); O('k6_folhap', 818, 1040, { plano: true });
    // as casas que tinham dono
    O('k6_padaria', 570, 452, olha('padaria', { solido: [118, 30], larg: 84, alto: 90, ay: 462, raio: 34, brilho: p === 3 && !!f.a6pad0 && !f.a6pad })); O('k6_escola', 884, 440, olha('escola', { solido: [126, 30], larg: 86, alto: 90, ay: 450, raio: 30 })); O('k6_ferraria', 1190, 560, olha('ferraria', { solido: [114, 28], larg: 84, alto: 90, ax: 1146, ay: 572, raio: 24 }));
    O('k6_florista', 300, 800, olha('florista', { solido: [106, 28], larg: 80, alto: 90, ax: 288, ay: 812, raio: 28 })); O(caiu ? 'k6_avo1' : 'k6_avo', 560, 916, olha('avo', { solido: [118, 28], larg: 86, alto: 90, ay: 926, raio: 34 }));
    O('k6_casinha', 170, 570, olha('casinha', { solido: [62, 30], larg: 70, alto: 80, ax: 164, ay: 580, raio: 26, rotulo: p >= 4 ? 'Entrar' : 'Olhar', brilho: p === 4 }));
    // as que ninguém sabe de quem eram
    [[0, 420, 462], [3, 292, 444], [1, 1020, 442], [4, 1336, 480], [2, 1380, 690], [3, 1010, 880], [4, 1150, 904], [1, 1300, 806], [0, 1376, 932], [2, 412, 906], [1, 170, 902], [0, 118, 748]].forEach(([k, x, y]) => O('k6_ruina' + k, x, y, { solido: [[96, 24], [106, 26], [110, 28], [96, 22], [92, 26]][k], larg: 78, alto: 80 }));
    // a festa que não acabou
    O('k6_mesa', 880, 812, olha('mesa', { solido: [110, 14], larg: 74, alto: 30, ay: 818, raio: 36 })); [[0, 470, 676], [1, 1010, 584], [2, 1000, 716], [1, 480, 790]].forEach(([k, x, y], i) => O('k6_tenda' + k, x, y, olha('tenda' + i, { solido: [62, 12], larg: 52, alto: 50 }))); O('k6_bandeira', 700, 488, { solidos: [[2, 56, 8, 6], [138, 56, 8, 6]], larg: 30, alto: 30 }); O('k6_bandeira', 1080, 700, olha('bandeira', { solidos: [[2, 56, 8, 6], [138, 56, 8, 6]], larg: 60, alto: 40 }));
    O('k6_carroca', 862, 936, olha('carroca', { solido: [84, 16], larg: 66, alto: 50, raio: 36 })); O('k6_marca', 1096, 640, olha('marca', { solido: [54, 12], larg: 44, alto: 50, raio: 30 }));
    O('k6_sino', 800, 478, { id: 'sino', solidos: [[4, 78, 10, 6], [42, 78, 10, 6]], larg: 50, alto: 60, acao: 'sino', ay: 488, raio: 26, rotulo: p === 7 ? 'Tocar' : 'Olhar', ...(p === 7 ? { brilho: true, anima: ['k6_sino', 'k6_sino_1', 'k6_sino_2', 'k6_sino_3'], ritmo: 360 } : {}) });
    O('k6_balanco', 326, 700, olha('balanco', { solido: [16, 6], larg: 70, alto: 60, ax: 368, ay: 686, raio: 22, anima: ['k6_balanco', 'k6_balanco_1', 'k6_balanco_2', 'k6_balanco_3', 'k6_balanco_4', 'k6_balanco_5', 'k6_balanco_6', 'k6_balanco_7'], ritmo: 270 }));
    O('k6_poco', 512, 566, olha('poco', { solido: [40, 12], larg: 44 })); O('k6_banco', 640, 802, tem.includes(4) ? olha('banco', { solido: [44, 6], larg: 44, raio: 24 }) : { solido: [44, 6], larg: 44 }); O('k6_cadeira', 598, 944, olha('cadeira', { solido: [20, 6], larg: 30, raio: 20 })); [[250, 560], [1260, 700], [230, 880], [1420, 560]].forEach(([x, y]) => O('k6_cerca', x, y, { solido: [40, 5], larg: 40 }));
    // o cemitério antigo, de antes do fogo
    [[1130, 330, 0], [1168, 318, 1], [1206, 326, 2], [1150, 362, 2], [1190, 364, 0]].forEach(([x, y, k], i) => O('k6_cruz' + k, x, y, i === 1 ? olha('cruz', { solido: [16, 5], larg: 26, raio: 30 }) : { solido: [16, 5], larg: 26 })); VA.baus.por(O, 1240, 352, 'cinzas', 2, (f.a6bau || []).includes(2), { larg: 50 });
    C6.OSSADAS.forEach(([k, x, y], i) => { const e = i < 4; if (paz) { if (e || i % 2 === 0) O('k6_tumulo', x, y, { larg: 40, ...(e ? olha('tumulo' + i, i === 1 && !(est.flags.a6pis || []).includes('esq1') ? { brilho: true } : {}) : {}) }); } else O('k6_' + k, x, y, e ? olha(k, { solido: [26, 6], larg: 46 }) : { larg: 30, plano: true }); });
    [['morta1', 660, 414], ['morta0', 352, 530], ['morta2', 1090, 496], ['morta1', 1266, 500], ['morta0', 968, 780], ['morta2', 548, 826], ['morta0', 1130, 790], ['morta1', 92, 690], ['morta2', 1220, 730], ['morta2', 790, 402], ['morta0', 700, 940]].forEach(([k, x, y]) => O('k6_' + k, x, y, { solido: [14, 6], larg: 40, alto: 40 }));
    [[640, 610, 0], [820, 700, 2], [736, 900, 1], [430, 610, 2], [990, 628, 0], [590, 690, 1], [860, 540, 1], [250, 620, 0], [1180, 640, 2], [720, 330, 1], [1050, 850, 0], [400, 960, 2]].forEach(([x, y, k]) => O('k6_trepa' + k, x, y, { plano: true, larg: 1, alto: 1 })); [[470, 500, 0], [966, 520, 1], [1080, 588, 2], [560, 770, 1], [920, 760, 0], [330, 612, 2], [790, 860, 1], [1240, 830, 0], [470, 960, 2], [230, 500, 1]].forEach(([x, y, k]) => O('k6_flor' + k, x, y, { larg: 20 }));
    C6.COISAS.forEach(([k, x, y], i) => { const ja = tem.includes(i); if (i < 3) O(ja ? 'k6_cova1' : 'k6_cova', x, y, { id: 'coisa' + i, plano: ja, larg: 34, ...(ja || p !== 3 ? {} : { acao: 'cava' + i, raio: 30, rotulo: 'Escavar', brilho: true }) }); else if (!ja) O('k6_' + k + 'c', x, y, { id: 'coisa' + i, larg: 30, prof: i === 4 ? 803 : undefined, ...(p === 3 ? { acao: 'acha' + i, ay: i === 4 ? 806 : y, raio: 28, rotulo: 'Pegar', brilho: true } : {}) }); });
    if (paz) O('k6_pedra1', ...C6.CENTRO, { id: 'pedra', solido: [38, 8], larg: 60, acao: 'pedra', raio: 32, rotulo: 'Ler', luzes: [[32, 40, 70]] });
    if (p === 99 && !f.q_flor6) O('k6_sementes', 246, 808, { id: 'sementes', larg: 24, acao: 'sementes', raio: 28, rotulo: 'Pegar', brilho: true }); if (f.q_flor6) C6.CANTEIROS.forEach(([x, y], i) => { const ja = f.q_flor6 >= 2 || (f.a6flor || []).includes(i); O(ja ? 'k6_muda1' : 'k6_muda', x, y, { id: 'muda' + i, larg: 26, ...(ja ? {} : { acao: 'muda' + i, raio: 28, rotulo: 'Plantar', brilho: true }) }); });
    if (p >= 3 && p <= 5) amigos(q, est, p === 5 ? { templario: [700, 940, 'up'], barbaro: [800, 956, 'down'], anao: [500, 936, 'right'], paladina: [676, 330, 'up'], pirata: [776, 912, 'up'] } : C6.NAVILA);
    if (p === 8 && !f.a6ped) { amigos(q, est, { templario: [688, 616, 'right'], barbaro: [784, 618, 'left'], anao: [764, 642, 'up'], paladina: [704, 648, 'up'], pirata: [812, 642, 'left'] }); N('rubina', 752, 1030, 'up', 'rubina'); }
    if (p === 7) { N('rubina', 752, 1030, 'up', 'rubina', { raio: 22 }); amigos(q, est, { templario: [664, 776, 'up'], barbaro: [800, 776, 'up'], anao: [614, 760, 'up'], paladina: [864, 760, 'up'], pirata: [760, 790, 'up'] }); }
    q.livre([736, 612, 250, 160], [752, 1100, 60, 140], [700, 60, 60, 90], [170, 600, 70, 50], [676, 330, 50, 40], [246, 808, 40, 30], [560, 960, 110, 50], [1230, 340, 60, 50]); mata(q, 330, 230, true);
    return fechar('vila6', est, '??????', q, 'vila6', { sul: { x: 752, y: 960, dir: 'up' }, leste: { x: 752, y: 960, dir: 'up' }, praca: { x: 736, y: 690, dir: 'up' }, casinha: { x: 164, y: 596, dir: 'down' }, norte: { x: 706, y: 80, dir: 'down' } }, { clima: p === 99 ? 'cinzas' : 'cinzas', neblina: p === 99 ? 0.5 : p === 8 ? 0.6 : 1, gatilhos: [evento('sulvi', 690, 1016, 130, 14), evento('nortevi', 630, 2, 160, 14), evento('rastro', 630, 236, 150, 22)] }, CHAO);
  };

  // ==================== A CASA PEQUENA ====================
  // por dentro também queimou: falta metade do telhado. Só um canto está arrumado, em volta da cama
  VA.mapas.casinha6 = function (est) {
    const f = est.flags, p = passo(est), q = nova(26, 24, 'v'), { m, O } = q; P.caixa(m, 6, 8, 19, 17, 'm'); P.caixa(m, 11, 18, 13, 22, 'm'); M34.salas(m); P.bola(m, 17, 13, 3.4, 2.6, 'd'); P.bola(m, 17.6, 13.4, 2, 1.4, 'g'); P.bola(m, 9, 16.4, 2, 1.1, 's'); P.bola(m, 13, 10, 1.8, 1, 's');
    O('k6_cama1', 138, 204, { solido: [42, 40], larg: 50, acao: 'camaq', ay: 214, raio: 28, rotulo: 'Olhar' }); O('k6_cadeirac', 186, 200, { solido: [20, 6], acao: 'cadeirac', ay: 206, raio: 24, rotulo: 'Olhar' }); O('k6_brinquedos', 128, 246, { solido: [28, 8], acao: 'baunzinho', raio: 24, rotulo: 'Olhar' }); O('k6_fogao', 238, 162, { solido: [34, 10], acao: 'fogao', raio: 24, rotulo: 'Olhar' }); O('k6_desenhos', 162, 124, { acao: 'desenhos', ay: 146, raio: 18, rotulo: 'Olhar' }); O('k6_riscos', 204, 142, { acao: 'riscos', ay: 152, raio: 20, rotulo: 'Olhar' });
    O('k6_vigac', 282, 236, { solido: [80, 14] }); O('k6_entulho', 292, 176, { solido: [48, 10] }); O('k6_entulho', 240, 282, { solido: [44, 8] }); O('k6_osso1', 262, 262, { plano: true }); O('k6_trepa1', 280, 200, { plano: true }); O('k6_trepa0', 222, 256, { plano: true }); [[270, 206, 1], [312, 262, 0], [116, 282, 2], [252, 190, 2]].forEach(([x, y, k]) => O('k6_flor' + k, x, y, {}));
    if (!f.a6bon) O('k6_bonecac', 138, 176, { id: 'bonecac', prof: 206, acao: 'boneca', ay: 214, raio: 34, rotulo: 'Pegar', brilho: true });
    return fechar('casinha6', est, 'A Casa Pequena', q, 'casinha6', { porta: { x: 200, y: 330, dir: 'up' } }, { escuro: 'interno', clima: 'cinzas', neblina: 0.42, gatilhos: [evento('saicasa', 172, 356, 60, 12)] }, (g) => {
      const { R } = VA.desenho, r = VA.rng(8), q2 = (x, y, rx, ry) => { for (let b = -ry; b <= ry; b++) for (let a = -rx; a <= rx; a++) { const d = Math.hypot(a / rx, b / ry) + (P.ruido(x + a, y + b, 5, 5) - 0.5) * 0.7; if (d < 0.6 || (d < 0.95 && (a + b) & 1)) R(g, 'rgba(12,8,14,.5)', x + a, y + b); } }; [[250, 178, 44, 22], [300, 250, 34, 24], [210, 240, 30, 16], [150, 262, 26, 14]].forEach((l) => q2(...l));
      for (let i = 0; i < 40; i++) { const x = 100 + r() * 210, y = 132 + r() * 150; R(g, '#241c20', x | 0, y | 0, 3 + ((r() * 9) | 0), 1); } for (let k = 0; k < 4; k++) for (let i = 0; i < 60 - k * 10; i++) R(g, 'rgba(214,222,236,.07)', 236 + i - k * 6, 124 + k * 10 + i * 2, 22, 3); // a luz cinza que entra pelo buraco do telhado
    });
  };

  // ==================== A TRILHA E A CLAREIRA ====================
  // três marcas no caminho: um pedaço do manto, uma mão queimada numa árvore, e flor-do-fogo que acabou de abrir
  C6.MARCAS = [[512, 1052], [372, 800], [352, 640]]; C6.ESPERA9 = [[486, 1070], [402, 816], [386, 654], [430, 470]];
  VA.mapas.clareira6 = function (est) {
    const p = passo(est), q = nova(54, 84, 'g'), { m, O, N } = q; P.trilha(m, [[24, 83], [24, 76], [31, 68], [32, 59], [24, 51], [22, 42], [26, 34], [26, 27]], 3, 'd', 'g'); P.bola(m, 26, 22, 10, 6.4, 'd'); P.trilha(m, [[32, 60], [41, 57], [44, 55]], 2, 'd', 'g'); P.bola(m, 45, 54, 3, 2, 'd');
    O('k6_pedrona', 424, 316, { id: 'pedrona', solido: [70, 18], larg: 60, acao: 'pedrona', raio: 46, rotulo: 'Olhar' }); [[310, 300, 2], [336, 284, 0], [520, 296, 2], [548, 318, 0], [490, 276, 1], [290, 340, 1], [560, 360, 2]].forEach(([x, y, k]) => O('k6_flor' + k, x, y, { larg: 30 })); VA.baus.por(O, 724, 872, 'mata', 1, (est.flags.a6bau || []).includes(1), { larg: 50 });
    const [a, b, c] = C6.MARCAS; O('k6_retalho', ...a, { id: 'marca0', solido: [10, 5], larg: 40, acao: 'trilha0', raio: 26, rotulo: 'Olhar' }); O('k6_maoq', ...b, { id: 'marca1', solido: [14, 6], larg: 46, alto: 40, acao: 'trilha1', raio: 26, rotulo: 'Olhar', luzes: [[41, 78, 40]] }); [[-14, 0, 0], [0, 6, 1], [12, -3, 2], [2, -10, 0]].forEach(([dx, dy, k], i) => O('k6_flor' + k, c[0] + dx, c[1] + dy, { id: 'fresca' + i, larg: 30, ...(i ? {} : { acao: 'trilha2', raio: 28, rotulo: 'Olhar' }) }));
    if (p === 5) amigos(q, est, { paladina: [372, 1216, 'up'] }); if (p === 6) { amigos(q, est, { templario: [500, 412, 'left'], barbaro: [352, 392, 'right'], anao: [380, 426, 'up'], paladina: [478, 380, 'left'], pirata: [470, 430, 'up'] }); N('rubina', 424, 330, 'down', 'rubina', { char: 'rubina_s' }); }
    q.livre([396, 1290, 90, 90], [420, 380, 190, 120], [486, 1064, 60, 40], [380, 806, 74, 70], [384, 650, 60, 40], [720, 880, 60, 40]); mata(q, 330, 150); return fechar('clareira6', est, 'Trilha do Norte', q, 'velha6', { sul: { x: 392, y: 1250, dir: 'up' }, meio: { x: 416, y: 460, dir: 'up' } }, { clima: p >= 6 ? 'vagalume' : 'folhas', gatilhos: [evento('sulcl', 330, 1330, 130, 12), evento('tri0', 420, 1086, 170, 16), evento('tri1', 320, 834, 170, 16), evento('tri2', 300, 676, 170, 16), evento('tri3', 350, 500, 150, 16)] });
  };
})();
