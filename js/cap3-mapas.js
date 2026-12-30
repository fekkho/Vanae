// VANAE — Ato I, Capítulo 3: os cenários. chronos (a cidade), torre1, torre2 e topo (a Torre do Relógio), rio3 (a beira do rio, há trinta anos), yorland (a floresta do estaleiro) e ancia (a clareira).
// flags.a3 = passo do capítulo (a lista está no topo de js/ato1-cap3.js). Depois do fim (a3fim) os lugares continuam abertos, menos o rio de trinta anos atrás.
// Dentro da torre cada andar existe em dois tempos: ERAS[mapa](est, era) diz o que só existe em um deles. Quem troca é js/cap3-cenas.js, sem recarregar o mapa.
(function () {
  const VA = window.VA, P = VA.pintor, M34 = VA.mapas34, C3 = (VA.c3 = VA.c3 || {});
  const passo = (est) => (est.flags.a3fim ? 99 : est.flags.a3 || 0);
  function nova(W, H, letra) { const q = VA.mapaKit.nova('c3', W, H, letra); q.a = (n) => (/^heroi_/.test(n) ? n : 'a3_' + n); const O = q.O; q.O = (tex, x, y, ex) => { const o = O(tex, x, y, ex); if (o.anima) { o.id = o.id || 'an_' + q.objetos.length; o.ritmo = Math.max(1, Math.round((o.ritmo || 180) / 90)); } return o; }; return q; } // ritmo em milésimos aqui; o jogo conta de 90 em 90
  const amigos = (q, est, l) => Object.entries(l).forEach(([c, [x, y, dir]]) => { if (c !== est.classe) q.N(c, x, y, dir, 'heroi_' + c); });
  const fechar = (id, est, nome, q, tema, spawns, ex, extra) => {
    const d = M34.fechar(id, Object.assign({ nome, m: q.m, objetos: q.objetos, npcs: q.npcs, spawns, escuro: 'externo' }, ex), tema, extra);
    d.grupo = false; d.semTroy = !(est.classe === 'paladina' || q.npcs.some((n) => n.id === 'paladina')); return d;
  };
  const quadros = (t, n, i) => Array.from({ length: n }, (_, k) => t + ((k + (i || 0)) % n ? '_' + ((k + (i || 0)) % n) : ''));

  // ==================== CHRONOS ====================
  VA.mapas.chronos = function (est) {
    const p = passo(est), f = est.flags, dia = p >= 8, q = nova(72, 58, 'g'), { m, O, N } = q, D = dia ? 'd' : '';
    P.caixa(m, 0, 29, 24, 32, 'p'); P.caixa(m, 4, 24, 67, 26, 'p'); P.caixa(m, 22, 24, 50, 37, 'p'); P.bola(m, 35.5, 31.5, 9, 4.6, 'k'); P.caixa(m, 33, 37, 38, 46, 'p'); P.caixa(m, 5, 41, 66, 43, 'p');
    P.caixa(m, 0, 46, 71, 48, 's'); P.caixa(m, 0, 49, 71, 57, 'w'); P.caixa(m, 34, 49, 37, 52, 'm');
    // atrás da praça a cidade continua: duas fileiras de casas altas
    [[168, 40], [272, 88]].forEach(([y, x0], l) => { for (let x = x0, i = l; x < 1152; x += 98, i++) if (Math.abs(x - 576) > 128) O(`k3_casa${D}${(i * 3 + l) % 4}`, x, y, { solido: [56, 26], larg: 46, alto: 110 }); });
    O('k3_torre' + (dia ? 1 : 0), 576, 392, { id: 'torre', solido: [150, 40], larg: 100, alto: 250, acao: 'torre', ay: 400, raio: 28, rotulo: p === 2 ? 'Usar o relógio' : 'Olhar', luzes: dia ? [] : [[95, 142, 120], [63, 236, 40], [127, 236, 40]] });
    // casas da praça, cada uma com um relógio na parede; a última antes da torre é a padaria
    [[96, 0], [190, 2], [288, 1], [396, 3], [760, 2], [858, 1], [960, 0], [1056, 3]].forEach(([x, k], i) => O(`k3_casa${D}${k}`, x, 390, { id: i === 3 ? 'padaria' : undefined, solido: [k === 3 ? 82 : k === 1 ? 66 : 54, 30], larg: 52, alto: 120, acao: i === 3 ? 'padaria' : 'casa', ax: x + [10, -12, 0, 0][k], ay: 396, raio: 18, rotulo: i === 3 ? 'Olhar' : 'Bater', luzes: dia ? [] : [[38, 84, 46]] }));
    [[110, 3], [218, 1], [312, 0], [838, 2], [940, 1], [1046, 3]].forEach(([x, k]) => O(`k3_casa${D}${k}`, x, 652, { solido: [k === 3 ? 82 : k === 1 ? 66 : 54, 30], larg: 52, alto: 120, acao: 'casa', ax: x + [10, -12, 0, 0][k], ay: 658, raio: 18, rotulo: 'Bater', luzes: dia ? [] : [[38, 84, 46]] }));
    O(dia ? 'k3_fonte' : 'k3_fontep', 576, 548, Object.assign({ id: 'fonte', solido: [84, 24], larg: 70, acao: 'fonte', raio: 46, rotulo: 'Olhar' }, dia ? { anima: ['k3_fonte', 'k3_fonte_1', 'k3_fonte_2'], ritmo: 180 } : { luzes: [[49, 40, 70]] }));
    [[470, 470], [682, 470], [470, 566], [682, 566]].forEach(([x, y], i) => O('k3_banco', x, y, { id: 'banco' + i, solido: [38, 8], larg: 34, acao: 'banco', raio: 20, rotulo: 'Olhar' }));
    [[400, 478], [752, 478], [400, 594], [752, 594], [500, 420], [652, 420], [516, 650], [636, 650], [160, 460], [260, 522], [512, 738], [640, 738], [180, 706], [980, 706], [860, 430], [1000, 430]].forEach(([x, y]) => O('k3_poste' + (dia ? 0 : 1), x, y, { solido: [8, 4], luzes: dia ? [] : [[13, 10, 96]] }));
    [[372, 556], [780, 556], [856, 500], [930, 500], [1010, 500], [296, 562]].forEach(([x, y]) => O('k3_sebe', x, y, { solido: [56, 10], larg: 44 })); O(dia ? 'k3_bancap' : 'k3_banca', 446, 448, { id: 'banca', solido: [54, 12], larg: 44, acao: 'banca', raio: 28, rotulo: 'Olhar' }); O('k3_placa', 204, 456, { solido: [8, 4], acao: 'placa', raio: 20, rotulo: 'Ler' });
    O('k3_pier', 576, 842, { plano: true }); if (dia) O('k3_bote', 640, 846, { solido: [40, 8] }); [[120, 760], [260, 772], [400, 760], [760, 764], [900, 774], [1040, 760]].forEach(([x, y]) => O('k3_junco', x, y, { larg: 20 }));
    // o que ficou parado no meio da queda, do voo e do pulo
    if (!dia) { O('k3_vasoar', 190, 372, { id: 'vaso', prof: 392, acao: 'vaso', ax: 190, ay: 404, raio: 22, rotulo: 'Olhar' }); [[520, 470, 1], [548, 452, 0], [534, 490, 2]].forEach(([x, y, k]) => O('k3_pombo' + (k ? '_' + k : ''), x, y - 26, { id: 'pombo' + k, prof: y })); O('k3_gatoar', 700, 446, { id: 'gato', prof: 480, acao: 'gato', ax: 700, ay: 470, raio: 24, rotulo: 'Olhar' }); }
    else { O('k3_caco', 190, 402, { plano: true, acao: 'vaso', raio: 20, rotulo: 'Olhar' }); O('k3_gato', 712, 468, { solido: [10, 4], acao: 'gato', raio: 20, rotulo: 'Carinho' }); }
    // gente de pijama
    N('firmina', 226, 408, dia ? 'down' : 'left', 'firmina'); N('teodoro', 610, 706, 'down', 'teodoro'); N('zeca', dia ? 640 : 682, dia ? 610 : 484, 'down', 'zeca', dia ? { rota: [[640, 610, 300], [500, 604, 300], [446, 520, 400], [520, 470, 300], [660, 460, 300]], vel: 54, mini: true } : {}); N('padeirok', 446, 428, 'down', 'padeirok');
    if (p >= 1) N('baltazar', 176, 510, 'right', 'baltazar'); O('carroca', 118, 552, { id: 'carroca', solido: [40, 8], acao: 'carroca', raio: 28, rotulo: 'Olhar', larg: 50 }); if (dia) { N('quirino', 640, 412, 'down', 'quirino'); N('aldeao4', 860, 470, 'left', 'povo0', { id: 'kp0', rota: [[860, 470, 2400], [780, 440, 2400]], vel: 24 }); N('vovo1', 300, 690, 'down', 'povo1', { id: 'kp1' }); N('aldeao3', 900, 690, 'right', 'povo2', { id: 'kp2', rota: [[900, 690, 2000], [780, 690, 2400]], vel: 22 }); }
    if (p < 9) { amigos(q, est, { templario: [540, 610, 'up'], barbaro: [482, 452, 'left'], pirata: [556, 792, 'down'], anao: [540, 414, 'up'], paladina: [664, 520, 'left'] }); N('laysa', 500, 520, 'right', 'laysa3'); }
    q.livre([576, 620, 90, 60], [576, 420, 100, 30], [190, 500, 180, 60], [60, 500, 90, 60]); q.mata(['c2_arvr0', 'c2_arvr1', 'c2_arvr2'], 150, ['c3_moita_f', 'c3_moita_f']);
    const spawns = { oeste: { x: 118, y: 504, dir: 'right' }, praca: { x: 576, y: 600, dir: 'up' }, torre: { x: 576, y: 418, dir: 'down' }, rio: { x: 576, y: 760, dir: 'up' } };
    return fechar('chronos' + (dia ? 1 : 0), est, 'Chronos', q, dia ? 'chronosd' : 'chronos', spawns, { clima: dia ? 'folhas' : 'vagalume', gatilhos: [{ tipo: 'evento', id: 'a3_oeste', x: 70, y: 440, w: 12, h: 110 }] });
  };

  // ==================== A TORRE POR DENTRO ====================
  // buracos no chão: [x, y, largura, altura]. passagens: onde há ponte em cada tempo (null = não dá para passar)
  C3.BURACO = { torre1: [128, 596, 288, 116], torre2: [128, 644, 384, 116] };
  C3.LUZ = 2; C3.VASOS = [[208, 812], [320, 812], [432, 812]]; // só a terceira marca pega a luz da janela
  C3.ponte = (id, f, era) => (id === 'torre1' ? (era ? 272 : null) : !era && f.a3vaso === C3.LUZ && f.a3agua ? 432 : null);
  const fundo = (id) => (gr) => { const [x, y, w, h] = C3.BURACO[id]; gr.fillStyle = '#0a0812'; gr.fillRect(x, y, w, h); const E = VA.arte34.c2.engrenagem, c = ['#120e1e', '#1a1530', '#221c3c', '#2a2448', '#332c54']; for (let i = 0; i < 5; i++) E(gr, x + 34 + i * ((w - 68) / 4), y + 40 + (i % 2) * 34, 24 + (i % 3) * 5, 10 + (i % 3) * 2, i * 0.4, c); gr.fillStyle = 'rgba(160,176,216,.35)'; gr.fillRect(x, y + h, w, 2); gr.fillStyle = 'rgba(0,0,0,.5)'; gr.fillRect(x, y, w, 7); };
  const relogio = (x, y, i) => ({ tex: 'k3_relogio', x, y, id: 'rel' + i, solido: [26, 8], acao: 'a3_relogio', raio: 26, rotulo: 'Trocar de tempo', anima: quadros('k3_relogio', 4), ritmo: 3, luzes: [[17, 40, 90]] });
  const lamp = (x, y) => ({ tex: 'hp_lampiao1', x, y, solido: [8, 4], luzes: [[10, 12, 130]] });
  const ERAS = (C3.ERAS = {
    torre1: (f, era) => (era ? [
      { tex: 'k3_ponte', x: 272, y: 714, plano: true }, { tex: 'k3_pendulo', x: 272, y: 704, id: 'pendulo', prof: 720, anima: quadros('k3_pendulo', 8), ritmo: 2 }, { tex: 'k3_portao1', x: 272, y: 376, id: 'grade', solido: [92, 14], acao: 'a3_grade', raio: 34, rotulo: 'Olhar' },
      { tex: 'k3_mesa', x: 360, y: 440, solido: [66, 10], acao: 'a3_mesa', raio: 26, rotulo: 'Olhar' }, { tex: 'k3_estante', x: 176, y: 162, solido: [54, 8] }, { tex: 'k3_estante', x: 372, y: 162, solido: [54, 8] }, lamp(150, 560), lamp(394, 560), lamp(150, 790), lamp(394, 790), lamp(150, 300), lamp(394, 300),
    ] : [
      { tex: 'k3_pontev', x: 272, y: 714, plano: true }, { tex: 'k3_pendulov', x: 340, y: 470, id: 'penduloc', solido: [70, 14], acao: 'a3_pendulo', raio: 34, rotulo: 'Olhar' }, { tex: 'k3_caixav', x: 214, y: 392, solido: [30, 6] }, { tex: 'k3_estantev', x: 176, y: 162, solido: [54, 8] }, { tex: 'k3_estantev', x: 372, y: 162, solido: [54, 8] }, { tex: 'k3_baldev', x: 390, y: 800, solido: [22, 6] },
    ]),
    torre2(f, era) {
      const l = [], v = f.a3vaso, [vx, vy] = v >= 0 ? C3.VASOS[v] : [250, 930], bem = v === C3.LUZ && f.a3agua, g = f.a3eng;
      if (era) {
        l.push({ tex: 'k3_vaso' + (f.a3agua ? 1 : 0), x: vx, y: vy, id: 'vaso', solido: [20, 8], acao: 'a3_vaso', raio: 24, rotulo: 'Mexer' }, { tex: 'k3_balde', x: 470, y: 930, solido: [22, 8], acao: 'a3_balde', raio: 22, rotulo: 'Olhar' }, { tex: 'k3_estante', x: 172, y: 444, id: 'estante', solido: [54, 8], acao: 'a3_estante', raio: 26, rotulo: 'Procurar' });
        l.push({ tex: 'k3_caixa', x: 176, y: 610, solido: [32, 8], acao: 'a3_esc0', raio: 22, rotulo: 'Olhar' }, { tex: 'k3_janelao', x: 422, y: 428, solido: [46, 8], acao: 'a3_esc1', ay: 434, raio: 22, rotulo: 'Olhar' }, { tex: 'k3_nicho', x: 482, y: 428, solido: [40, 8], acao: 'a3_esc2', ay: 434, raio: 22, rotulo: 'Olhar' });
        l.push({ tex: 'k3_portao1', x: 320, y: 408, id: 'grade', solido: [92, 14], acao: 'a3_grade2', raio: 34, rotulo: 'Olhar' }, lamp(150, 520), lamp(494, 520), lamp(150, 800), lamp(494, 960), lamp(200, 240), lamp(440, 240), { tex: 'k3_mesa', x: 420, y: 240, solido: [66, 10] });
      } else {
        l.push(bem ? { tex: 'k3_raizp', x: 432, y: 766, plano: true } : null, bem ? { tex: 'k3_arvtorre', x: 484, y: 826, solido: [20, 8], acao: 'a3_arvore', raio: 26, rotulo: 'Olhar' } : { tex: 'k3_vasov', x: vx, y: vy, solido: [20, 8], acao: 'a3_vasov', raio: 22, rotulo: 'Olhar' }, { tex: 'k3_baldev', x: 470, y: 930, solido: [22, 6] }, { tex: 'k3_estantev', x: 172, y: 444, solido: [54, 8], acao: 'a3_estantev', raio: 26, rotulo: 'Olhar' });
        l.push({ tex: 'k3_caixav', x: 176, y: 610, solido: [32, 8], acao: 'a3_acha0', raio: 22, rotulo: 'Procurar' }, { tex: 'k3_janelaov', x: 422, y: 428, solido: [46, 8], acao: 'a3_acha1', ay: 434, raio: 22, rotulo: 'Procurar' }, { tex: 'k3_nichov', x: 482, y: 428, solido: [40, 8], acao: 'a3_acha2', ay: 434, raio: 22, rotulo: 'Procurar' });
        if (!f.a3grade) l.push({ tex: 'k3_portao0', x: 320, y: 408, id: 'grade', solido: [92, 14], acao: 'a3_grade2', raio: 34, rotulo: 'Mexer' }); void g;
      }
      return l.filter(Boolean);
    },
  });
  const comEra = (est, id, q, tema, d) => { const era = est.flags.a3era ? 1 : 0; void ERAS; d.eraTema = (e) => tema[e]; d.eraM = q.m; d.eraAgora = era; return d; };
  VA.mapas.torre1 = function (est) {
    const q = nova(34, 60, 'v'), { m, O } = q; P.caixa(m, 8, 24, 25, 55, 'p'); P.caixa(m, 15, 56, 18, 58, 'p'); P.caixa(m, 14, 20, 19, 23, 'p'); P.caixa(m, 8, 9, 25, 19, 'p'); M34.salas(m); P.caixa(m, 16, 45, 17, 55, 't');
    [relogio(170, 850, 0), relogio(158, 440, 1), relogio(240, 176, 2)].forEach((o) => q.objetos.push(o)); O('c2_escada', 306, 168, { id: 'escada', solido: [46, 12], acao: 'sobe1', ay: 176, raio: 24, rotulo: 'Subir', luzes: [[32, 14, 80]] }); O('k3_paredao0', 272, 144, { prof: 88 });
    const spawns = { porta: { x: 272, y: 900, dir: 'up' }, escada: { x: 306, y: 204, dir: 'down' } }, f = est.flags, era = f.a3era ? 1 : 0;
    return comEra(est, 'torre1', q, ['torrev', 'torrep'], fechar('torre1' + 'vp'[era], est, 'Torre do Relógio', q, ['torrev', 'torrep'][era], spawns, { escuro: 'interno', clima: 'poeira', gatilhos: [{ tipo: 'evento', id: 'a3_saitorre', x: 240, y: 932, w: 64, h: 12 }, { tipo: 'evento', id: 'a3_t1b', x: 128, y: 400, w: 288, h: 176 }, { tipo: 'evento', id: 'a3_t1c', x: 128, y: 190, w: 288, h: 110 }] }, fundo('torre1')));
  };
  VA.mapas.torre2 = function (est) {
    const q = nova(40, 68, 'v'), { m, O } = q; P.caixa(m, 8, 26, 31, 62, 'p'); P.caixa(m, 17, 21, 22, 25, 'p'); P.caixa(m, 8, 9, 31, 20, 'p'); M34.salas(m);
    [relogio(160, 880, 0), relogio(250, 452, 1), relogio(420, 176, 2)].forEach((o) => { if (o.id !== 'rel2') q.objetos.push(o); }); O('c2_descida', 330, 1000, { solidos: [[2, 4, 62, 8], [2, 4, 6, 52], [58, 4, 6, 52]], acao: 'desce2', ay: 1006, raio: 24, rotulo: 'Descer' }); O('c2_escada', 320, 168, { id: 'escada', solido: [46, 12], acao: 'sobe2', ay: 176, raio: 24, rotulo: 'Subir', luzes: [[32, 14, 80]] }); O('k3_paredao1', 320, 144, { prof: 88 });
    [[150, 200], [494, 200]].forEach(([x, y]) => O('c2_barris', x + 10, y, { solido: [40, 9] }));
    const spawns = { baixo: { x: 280, y: 984, dir: 'up' }, escada: { x: 320, y: 204, dir: 'down' } }, era = est.flags.a3era ? 1 : 0;
    // as três marcas redondas no chão, para o vaso
    const marcas = (gr) => { fundo('torre2')(gr); C3.VASOS.forEach(([x, y]) => { VA.desenho.elipse(gr, x, y - 4, 17, 7, 'rgba(20,16,36,.55)'); VA.desenho.elipse(gr, x, y - 4, 14, 5, 'rgba(240,206,130,.4)'); }); };
    return comEra(est, 'torre2', q, ['torrev', 'torrep'], fechar('torre2' + 'vp'[era], est, 'Torre do Relógio, no meio', q, ['torrev', 'torrep'][era], spawns, { escuro: 'interno', clima: 'poeira', gatilhos: [{ tipo: 'evento', id: 'a3_t2b', x: 128, y: 440, w: 384, h: 190 }, { tipo: 'evento', id: 'a3_t2c', x: 128, y: 190, w: 384, h: 120 }] }, marcas));
  };
  C3.fundoDe = (id) => (id === 'torre2' ? (gr) => { fundo('torre2')(gr); C3.VASOS.forEach(([x, y]) => { VA.desenho.elipse(gr, x, y - 4, 17, 7, 'rgba(20,16,36,.55)'); VA.desenho.elipse(gr, x, y - 4, 14, 5, 'rgba(240,206,130,.4)'); }); } : fundo(id));
  C3.SALAO = [150, 262, 586, 520]; // onde o Relojoeiro pode andar
  VA.mapas.topo = function (est) {
    const p = passo(est), dia = p >= 8, q = nova(46, 62, 'v'), { m, O, N } = q; P.caixa(m, 12, 43, 33, 57, 'p'); P.caixa(m, 20, 37, 25, 42, 'p'); P.caixa(m, 7, 14, 38, 36, 'p'); M34.salas(m); P.bola(m, 22.5, 25, 10, 6.4, 'k');
    O('k3_vidro' + (dia ? 1 : 0), 368, 232, { id: 'vidro', prof: 214, luzes: [[107, 92, 190]], acao: 'vidro', ay: 240, raio: 34, rotulo: 'Olhar' }); [150, 586].forEach((x) => O('k3_estantev', x, 238, { solido: [54, 8] })); O('k3_sino', 560, 330, { prof: 900, id: 'sino' }); void N;
    [[140, 300], [596, 300], [140, 540], [596, 540], [216, 720], [520, 720], [216, 890], [520, 890]].forEach(([x, y]) => O('hp_lampiao1', x, y, { solido: [8, 4], luzes: [[10, 12, 150]] }));
    O('k3_maquina', 272, 750, { id: 'maquina', solido: [138, 26], larg: 90, acao: 'maquina', raio: 40, ay: 756, rotulo: p === 5 ? 'Mexer' : 'Olhar', luzes: [[38, 60, 80], [112, 60, 80]] }); if (p <= 5) O('k3_portao1', 368, 680, { id: 'grade', solido: [92, 14], acao: 'grade3', raio: 34, rotulo: 'Olhar' }); O('k3_mesa', 470, 720, { solido: [66, 10], acao: 'mesa3', raio: 26, rotulo: 'Olhar' });
    O('c2_descida', 460, 900, { solidos: [[2, 4, 62, 8], [2, 4, 6, 52], [58, 4, 6, 52]], acao: 'desce3', ay: 906, raio: 24, rotulo: 'Descer' });
    const spawns = { baixo: { x: 400, y: 880, dir: 'up' }, salao: { x: 368, y: 520, dir: 'up' } };
    return fechar('topo', est, 'Atrás do relógio', q, 'torrev', spawns, { escuro: 'interno', clima: 'poeira', gatilhos: [{ tipo: 'evento', id: 'a3_salao', x: 112, y: 470, w: 512, h: 70 }] });
  };

  // ==================== A BEIRA DO RIO, HÁ TRINTA ANOS ====================
  VA.mapas.rio3 = function (est) {
    const q = nova(70, 48, 'g'), { m, O } = q; P.caixa(m, 0, 0, 69, 24, 'w'); P.caixa(m, 0, 0, 69, 11, 'g'); P.caixa(m, 0, 12, 69, 13, 's'); P.caixa(m, 0, 25, 69, 28, 's'); P.caixa(m, 33, 20, 36, 25, 'm'); P.trilha(m, [[35, 28], [35, 36], [30, 47]], 3, 'd', 'g'); P.trilha(m, [[35, 32], [46, 31], [58, 34], [69, 33]], 2, 'd', 'g');
    // do outro lado: a vila queimando em volta da praça, com a praia na frente
    P.trilha(m, [[48, 7], [49, 11]], 3, 'd', 'g'); P.bola(m, 48, 9, 11, 2, 'd'); const FV = (tex, x, y, id, o) => O(tex, x, y, Object.assign({ id, prof: y, anima: quadros(tex, 6), ritmo: 105 }, o));
    [[676, 134], [800, 130], [914, 136], [604, 182], [976, 184]].forEach(([x, y]) => O('k3_fchao', x, y + 14, { plano: true })); [[572, 62], [634, 54], [696, 64], [752, 52], [856, 60], [908, 52], [962, 66], [1024, 56], [562, 100], [1050, 98], [602, 84], [866, 88], [986, 92], [1066, 62]].forEach(([x, y], i) => O('c3_arvore' + [0, 1, 0, 1, 1][i % 5], x, y)); FV('k3_farv', 740, 114, 'fa1'); FV('k3_farv', 1040, 158, 'fa2'); FV('k3_fcasa0', 676, 132, 'fc0', { luzes: [[52, 70, 150]] }); FV('k3_fcasa2', 806, 128, 'fc1', { luzes: [[58, 70, 170]] }); FV('k3_fruina', 806, 128, 'fcaiu', { invisivel: true }); FV('k3_fcasa1', 914, 134, 'fc2', { luzes: [[46, 70, 150]] }); FV('k3_fcasa1', 606, 180, 'fc3', { luzes: [[46, 70, 130]] }); FV('k3_fcasa0', 974, 184, 'fc4', { luzes: [[52, 70, 150]] });
    [[692, 180], [892, 186]].forEach(([x, y]) => O('k3_fcerca', x, y)); O('k3_boneca', 866, 208, { id: 'boneca', prof: 205 }); [[676, 308], [806, 310], [914, 308], [606, 308], [976, 308]].forEach(([x, y], i) => O('k3_freflexo', x, y, { id: 'refl' + i, plano: true, anima: quadros('k3_freflexo', 4), ritmo: 170 })); O('k3_pier', 560, 388, { plano: true }); O('k3_bote', 612, 350, { id: 'bote', prof: 340 });
    [[120, 420], [260, 432], [420, 424], [700, 430], [860, 420], [1000, 432]].forEach(([x, y]) => O('k3_junco', x, y, { larg: 20 })); [[500, 470], [636, 470]].forEach(([x, y]) => O('k3_poste1', x, y, { solido: [8, 4], luzes: [[13, 10, 130]] })); q.livre([560, 480, 260, 90], [800, 520, 200, 60], [806, 100, 260, 120]); q.mata(['c3_arvore0', 'c3_arvore1', 'c3_arvore0'], 130, ['c3_moita', 'c3_moita_f']);
    return fechar('rio3', est, 'A beira do rio, há trinta anos', q, 'rio3', { margem: { x: 470, y: 520, dir: 'up' } }, { clima: 'vagalume' });
  };

  // ==================== YORLAND ====================
  VA.mapas.yorland = function (est) {
    const p = passo(est), f = est.flags, q = nova(82, 62, 'g'), { m, O, N } = q, bom = p >= 13;
    P.trilha(m, [[0, 38], [12, 37], [24, 36], [34, 37]], 3, 'd', 'g'); P.bola(m, 35, 37, 9, 5, 'd'); P.trilha(m, [[42, 37], [50, 38], [57, 38]], 3, 'd', 'g'); P.trilha(m, [[35, 33], [34, 24], [38, 15], [37, 0]], 2, 'd', 'g'); P.caixa(m, 52, 27, 62, 48, 'd'); P.trilha(m, [[33, 41], [28, 47], [19, 49]], 2, 'd', 'g'); P.trilha(m, [[29, 34], [21, 30]], 2, 'd', 'g');
    P.caixa(m, 63, 0, 65, 61, 's'); P.caixa(m, 66, 0, 81, 61, 'w'); P.caixa(m, 63, 36, 69, 39, 'm');
    O('k3_casco0', 700, 524, { solido: [98, 28], larg: 74, alto: 90, acao: 'casad', ay: 530, raio: 20, rotulo: 'Bater', luzes: [[34, 42, 60], [94, 42, 60]] }); O('k3_casco1', 330, 470, { solido: [80, 26], larg: 62, alto: 80, acao: 'casay', ay: 476, raio: 20, rotulo: 'Bater', luzes: [[28, 32, 50], [76, 32, 50]] }); O('k3_casco2', 296, 772, { solido: [86, 26], larg: 66, alto: 80, acao: 'casay', ay: 778, raio: 20, rotulo: 'Bater', luzes: [[30, 34, 50], [82, 34, 50]] }); O('k3_casco1', 660, 760, { solido: [80, 26], larg: 62, alto: 80, acao: 'casay', ay: 766, raio: 20, rotulo: 'Bater', luzes: [[28, 32, 50], [76, 32, 50]] });
    // o estaleiro: serra, guindaste, toras e o navio do Jack na água
    O('k3_serra', 876, 500, { id: 'serra', solido: [68, 12], acao: 'serra', raio: 30, rotulo: 'Olhar', anima: quadros('k3_serra', 4), ritmo: 90 }); O('k3_guindaste', 990, 580, { solido: [34, 10], larg: 40, alto: 100 }); [[880, 720], [950, 736]].forEach(([x, y]) => O('k3_toras', x, y, { solido: [66, 12], larg: 44, acao: 'toras', raio: 30, rotulo: 'Olhar' })); [[960, 480], [900, 760]].forEach(([x, y]) => O('k3_tabuas', x, y, { solido: [58, 10], larg: 40 })); O('c2_barris', 864, 650, { solido: [40, 9] });
    if (p >= 9) O(est.flags.a4 >= 1 || est.flags.a3 >= 14 || est.flags.a3fim ? 'hp_barco1' : bom ? 'k3_navio' : 'k3_naviov', 1190, 640, Object.assign({ id: 'navio', prof: 660, acao: 'navio', ax: 1108, ay: 606, raio: 40, rotulo: 'Olhar' }));
    // o viveiro: para cada árvore cortada, três plantadas, cada uma com um nome
    [[330, 640], [372, 652], [414, 640], [350, 684], [394, 684]].forEach(([x, y], i) => O('k3_muda', x, y, { solido: [8, 4], acao: 'muda' + (i % 3), raio: 18, rotulo: 'Ler' })); O('k3_placay', 180, 560, { solido: [26, 5], acao: 'placay', raio: 22, rotulo: 'Ler' }); O('hp_poco', 620, 640, { solido: [36, 12], larg: 40, acao: 'poco', raio: 24, rotulo: 'Olhar' });
    [[250, 560], [440, 556], [612, 560], [800, 570], [520, 440], [586, 330], [810, 720], [1000, 440]].forEach(([x, y]) => O('k3_lampi', x, y, { solido: [8, 4], luzes: [[15, 17, 110]] }));
    // raízes que fecharam a trilha da árvore anciã
    if (p <= 10) [[548, 390], [606, 210]].forEach(([x, y], i) => { if (!(f.a3raiz || []).includes(i)) O('k3_raizes', x, y, { id: 'raiz' + i, solido: [92, 14], larg: 50, acao: 'raiz' + i, raio: 38, rotulo: p === 10 ? 'Cortar' : 'Olhar' }); });
    N('dagmar', 860, 590, 'left', 'dagmar'); N('toco', 930, 650, 'left', 'toco'); N('iaci', 440, 700, 'left', 'iaci'); if (p >= 9 && p !== 11) { amigos(q, est, { templario: [600, 610, 'up'], barbaro: [900, 690, 'right'], pirata: [1080, 606, 'right'], anao: [830, 530, 'right'], paladina: [690, 610, 'right'] }); if (p < 99) N('laysa', 540, 650, 'up', 'laysa3'); }
    q.livre([900, 600, 160, 100], [560, 600, 160, 80], [180, 600, 200, 50], [90, 600, 110, 60], [560, 300, 70, 120], [600, 130, 60, 120], [1080, 606, 60, 40]);
    // árvores gigantes nas beiradas; as menores, no meio, para não esconder os caminhos
    const gig = (x, y, i) => ({ tex: 'k3_arv' + (i % 3), x, y, solido: [40, 12], larg: 52, alto: 40 }); q.beira('g', gig, 'ecb'); [[420, 330], [230, 330], [150, 460], [700, 250], [760, 380], [450, 200], [130, 790], [480, 880], [760, 880], [240, 900]].forEach(([x, y], i) => O('k3_arv' + (i % 3), x, y, { solido: [40, 12], larg: 60, alto: 50 }));
    M34.espalhar(m, q.objetos, q.r, 90, 'g', 1, (x, y, r) => ({ tex: ['c2_arvr0', 'c2_arvr1', 'k3_muda'][(r() * 3) | 0], x, y, solido: [9, 5], larg: 27, alto: 26 })); M34.espalhar(m, q.objetos, q.r, 90, 'g', 0, (x, y, r) => { const v = r(); return v < 0.7 ? { tex: v < 0.35 ? 'c3_moita' : 'c3_moita_f', x, y, larg: 20 } : { tex: 'cogumelos_luz', x, y, larg: 20 }; });
    const spawns = { oeste: { x: 118, y: 606, dir: 'right' }, trilha: { x: 594, y: 60, dir: 'down' }, estaleiro: { x: 820, y: 610, dir: 'right' } };
    return fechar('yorland', est, 'Yorland', q, 'yorland', spawns, { clima: 'folhas', gatilhos: [{ tipo: 'evento', id: 'a3_oeste2', x: 70, y: 540, w: 12, h: 130 }, { tipo: 'evento', id: 'a3_trilha', x: 550, y: 8, w: 90, h: 18 }] });
  };
  C3.NOS = [[250, 400], [610, 400], [220, 560], [640, 560], [330, 640], [530, 640], [430, 560]]; C3.CLAREIRA = [170, 400, 690, 690];
  VA.mapas.ancia = function (est) {
    const p = passo(est), q = nova(54, 56, 'g'), { m, O } = q; P.bola(m, 26.5, 31, 19, 14, 'd'); P.bola(m, 26.5, 31, 15, 10, 'g'); P.trilha(m, [[27, 44], [26, 50], [27, 55]], 3, 'd', 'g');
    O('k3_ancia', 430, 400, { id: 'ancia', solido: [96, 34], larg: 130, alto: 160, acao: 'ancia', ay: 408, raio: 50, rotulo: 'Olhar' }); if (p >= 12) O('k3_galho', 560, 470, { id: 'galho', solido: [130, 14], larg: 90, acao: 'galho', raio: 46, rotulo: 'Olhar' });
    [[150, 420], [710, 420], [180, 690], [680, 690]].forEach(([x, y]) => O('cogumelos_luz', x, y, { luzes: [[12, 10, 120]] })); q.livre([430, 560, 270, 170]); q.beira('g', (x, y, i) => ({ tex: 'k3_arv' + (i % 3), x, y, solido: [40, 12], larg: 50, alto: 38 }), 'edc'); M34.espalhar(m, q.objetos, q.r, 40, 'g', 1, (x, y, r) => ({ tex: ['c3_moita', 'c3_moita_f', 'c2_arvr0'][(r() * 3) | 0], x, y, larg: 24, alto: 26 }));
    return fechar('ancia', est, 'A árvore anciã', q, 'yorland', { sul: { x: 430, y: 820, dir: 'up' }, arvore: { x: 430, y: 520, dir: 'up' } }, { clima: p >= 12 ? 'folhas' : 'nevoa', gatilhos: [{ tipo: 'evento', id: 'a3_saiancia', x: 380, y: 876, w: 100, h: 14 }, { tipo: 'evento', id: 'a3_dama', x: 180, y: 470, w: 500, h: 200 }] });
  };
})();
