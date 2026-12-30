// VANAE — comércio de Tryburg e de Riverwood: desenho das lojas e das bancas, lojistas e balcão de compras.
// Loja nova: 1) desenhe em LOJAS_ARTE; 2) preços e falas em LOJAS; 3) lugar no mapa em js/mapas.js.
// No fim do arquivo fica o acabamento geral: fecha com contorno os desenhos que encostam na beirada da tela deles.
(function () {
  const VA = window.VA, A = VA.arte34, H = VA.historia, F = H.F;
  const { R, linha, elipse, circulo, textoPixel, tom: tomCor } = VA.desenho;
  const { bola, bloco, obj, sombra, PEN, MAD, OURO, VERDE, VERD2 } = A;
  const { TELHA, telhado, beiral, parede, alicerce, portaV, chamine, lampiao } = A.pecas;
  const BORDA = '#2a1a24', ACO = ['#4a566e', '#7a88a2', '#a8b6c8', '#d4e0ea', '#ffffff'];
  const sorteio = (l) => l[(Math.random() * l.length) | 0];

  // ---------- mercadorias da vitrine (o fundo da vitrine vai de x 15 a 59 e de y 85 a 103) ----------
  const pao = (g, x, y) => { bola(g, x, y, 5, 3, ['#8a5424', '#b87834', '#d89c50', '#ecbc78', '#fbe0ac']); R(g, '#8a5424', x - 2, y - 1, 1, 2); R(g, '#8a5424', x + 1, y - 1, 1, 2); };
  const barrica = (g, x, y) => { for (let k = 0; k < 11; k++) { const l = k < 2 || k > 8 ? 3 : k < 4 || k > 6 ? 4 : 5; for (let a = -l; a <= l; a++) R(g, k === 2 || k === 8 ? PEN[a < 0 ? 3 : 1] : MAD[a < -l + 2 ? 4 : a < 1 ? 3 : a < l - 1 ? 2 : 1], x + a, y - k); } R(g, MAD[0], x, y - 5, 2, 2); };
  const peixe = (g, x, y, c) => { elipse(g, x, y, 5, 2, c); R(g, tomCor(c, 1.3), x - 3, y - 1, 5, 1); R(g, tomCor(c, 0.7), x + 5, y - 2, 2, 5); R(g, '#1a2036', x - 4, y); };
  const queijo = (g, x, y) => { R(g, '#d89a2c', x - 5, y - 3, 11, 5); R(g, '#f8dc78', x - 5, y - 4, 11, 2); R(g, '#a86a1c', x - 2, y - 1, 2, 1); R(g, '#a86a1c', x + 2, y, 2, 1); };
  const LOJAS_ARTE = {
    padaria: { nome: 'PADARIA', cor: 3, toldo: '#d08a3c', parede: 'reboco', s: 2,
      vitrine: (g) => { [21, 33, 45].forEach((x) => pao(g, x, 91)); R(g, MAD[3], 15, 94, 44, 1); [20, 28].forEach((x) => { R(g, '#f8ecd8', x - 2, 98, 6, 4); R(g, '#e87a94', x - 2, 97, 6, 2); R(g, '#c8303c', x, 96, 2, 1); }); pao(g, 40, 100); pao(g, 52, 100); },
      placa: (g, x, y) => pao(g, x, y) },
    roupas: { nome: 'ROUPAS', cor: 5, toldo: '#b8508a', parede: 'reboco', s: 3,
      vitrine: (g) => { [['#c8384a', '#861c30', 22], ['#4a78c8', '#243e74', 36], ['#f0e8dc', '#b8a890', 50]].forEach(([c, e, x]) => { R(g, MAD[3], x - 1, 85, 3, 1); R(g, c, x - 4, 87, 9, 3); for (let k = 0; k < 12; k++) { const l = 2 + (k >> 2); R(g, c, x - l, 88 + k, l * 2 + 1, 1); R(g, e, x + l - 1, 88 + k, 2, 1); } R(g, '#f0c454', x - 2, 92, 5, 1); }); [28, 43].forEach((x, i) => { R(g, i ? '#dcb050' : '#5c5266', x - 4, 101, 9, 2); R(g, i ? '#f8dc88' : '#403848', x - 2, 98, 5, 3); R(g, '#c8384a', x - 2, 100, 5, 1); }); },
      placa: (g, x, y) => { R(g, '#b8508a', x - 6, y - 4, 13, 4); R(g, '#e88cc0', x - 6, y - 4, 13, 1); R(g, '#b8508a', x - 3, y - 2, 7, 8); R(g, '#8a3466', x + 2, y - 2, 2, 8); R(g, '#f2e2bc', x - 1, y - 5, 3, 2); R(g, '#f0c454', x, y - 1, 1, 6); } },
    emporio: { nome: 'MERCEARIA', cor: 1, toldo: '#4a78aa', parede: 'reboco', s: 4,
      vitrine: (g) => { [20, 30].forEach((x) => { R(g, '#e8dcc0', x, 85, 1, 3); bola(g, x, 91, 2, 4, ['#6a2028', '#8a3038', '#a84444', '#c86a5c', '#e8a08c']); }); queijo(g, 48, 91); R(g, MAD[3], 15, 94, 44, 1); barrica(g, 21, 103); [[34, '#6a2a4a'], [40, '#3c6a3c'], [46, '#c89a3c']].forEach(([x, c]) => { R(g, c, x, 98, 4, 5); R(g, c, x + 1, 95, 2, 3); }); },
      placa: (g, x, y) => barrica(g, x, y + 5) },
    ferraria: { nome: 'FERRARIA', cor: 0, toldo: '#8a3a3a', parede: 'reboco', s: 5,
      vitrine: (g) => { [20, 28, 36].forEach((x, i) => { R(g, ACO[3], x, 85, 1, 11); R(g, ACO[1], x + 1, 85, 1, 11); R(g, OURO[3], x - 2, 96, 6, 1); R(g, ['#8a2f3c', '#345a8e', '#3c8a62'][i], x, 97, 2, 4); }); bola(g, 50, 94, 7, 8, ACO); R(g, '#c8445a', 49, 88, 3, 13); R(g, '#c8445a', 45, 93, 11, 3); },
      placa: (g, x, y) => { R(g, ACO[2], x - 5, y - 3, 10, 4); R(g, ACO[4], x - 5, y - 3, 10, 1); R(g, MAD[3], x - 1, y + 1, 2, 6); } },
    peixaria: { nome: 'PEIXARIA', cor: 1, toldo: '#3c8a9a', parede: 'tora', s: 6,
      vitrine: (g) => { [[22, '#8ab8d8'], [36, '#e89a7c'], [50, '#8ab8d8']].forEach(([x, c]) => peixe(g, x, 90, c)); R(g, MAD[3], 15, 94, 44, 1); R(g, '#e8f4fc', 16, 101, 42, 2); [[24, '#c8a45c'], [40, '#8ab8d8'], [52, '#e89a7c']].forEach(([x, c]) => peixe(g, x, 99, c)); },
      placa: (g, x, y) => peixe(g, x - 1, y, '#8ab8d8') },
    armazem: { nome: 'ARMAZÉM', cor: 3, toldo: '#a86a3c', parede: 'tora', s: 7,
      vitrine: (g) => { queijo(g, 22, 91); pao(g, 36, 91); [48, 54].forEach((x) => { R(g, '#c89a3c', x, 88, 4, 5); R(g, '#f0d488', x, 88, 1, 5); }); R(g, MAD[3], 15, 94, 44, 1); barrica(g, 21, 103); bola(g, 36, 100, 6, 4, ['#8e6c44', '#ae8c5c', '#ccae7c', '#e2caa0', '#f6e6c4']); barrica(g, 50, 103); },
      placa: (g, x, y) => queijo(g, x, y + 1) },
    cha: { nome: 'CASA DE CHÁ', cor: 2, toldo: '#7a5aa0', parede: 'tora', s: 8,
      vitrine: (g) => { [22, 38, 52].forEach((x, i) => { bola(g, x, 91, 4, 3, [['#7a3a5c', '#a4527a', '#c8749a', '#e8a4c0', '#fbd8e6'], PEN, ['#2c5a7a', '#3c7a9c', '#5a9cc0', '#8ac4dc', '#d0f0fa']][i]); R(g, '#fff6e4', x + 4, 90, 2, 1); }); R(g, MAD[3], 15, 94, 44, 1); [19, 28, 37, 46, 55].forEach((x, i) => { R(g, ['#5cb35e', '#d8a45c', '#c8606c', '#8a6ab8', '#e8c45c'][i], x - 3, 98, 6, 5); R(g, '#f8f0d8', x - 2, 100, 4, 2); }); },
      placa: (g, x, y) => { bola(g, x - 1, y + 1, 4, 4, ['#7a3a5c', '#a4527a', '#c8749a', '#e8a4c0', '#fbd8e6']); R(g, '#e8a4c0', x + 4, y - 1, 2, 3); R(g, '#ffffff', x - 2, y - 5, 1, 2); } },
  };
  // casa de loja: vitrine com toldo à esquerda, porta à direita, nome na viga e emblema no telhado
  const casaLoja = (L) => obj(114, 118, (g) => {
    const cx = 57, p = TELHA[L.cor]; sombra(g, cx, 113, 50, 3);
    parede(g, 9, 58, 96, 46, L.parede); alicerce(g, 8, 97, 98, 15);
    chamine(g, L.s % 2 ? 20 : 86, 6, 26); telhado(g, cx, 14, 46, (i) => Math.round(38 + i * 0.32), p, L.s); R(g, p[4], cx - 38, 13, 76, 2); beiral(g, 2, 59, 110);
    // emblema redondo no telhado
    circulo(g, cx, 37, 13, MAD[0]); circulo(g, cx, 37, 12, OURO[2]); circulo(g, cx, 36, 11, OURO[3]); circulo(g, cx, 37, 10, '#4a2c34'); circulo(g, cx, 37, 9, '#f2e2bc'); A.solto(g, (q) => L.placa(q, cx, 37), MAD[0]);
    // vitrine
    R(g, MAD[0], 12, 80, 50, 27); R(g, MAD[2], 13, 81, 48, 25); R(g, '#3a2430', 15, 83, 44, 20); R(g, '#5c3a34', 15, 83, 44, 4); A.solto(g, L.vitrine, '#22121c');
    bloco(g, 10, 104, 54, 5, MAD); R(g, MAD[4], 10, 104, 54, 1);
    portaV(g, 84, 111, 18, 31, TELHA[(L.cor + 1) % 6]); A.solto(g, (q) => { R(q, '#fff0b8', 79, 88, 10, 7); R(q, '#ffca68', 79, 92, 10, 3); R(q, MAD[1], 83, 88, 2, 7); }, MAD[0]); lampiao(g, 98, 84);
    // toldo de sete listras, contornado à parte
    A.solto(g, (q) => { for (let x = 0; x < 56; x++) { const c = (x >> 3) % 2 ? '#fdf6e4' : L.toldo, d = [0, 1, 2, 2, 2, 2, 1, 0][x & 7]; R(q, c, 9 + x, 76, 1, 8 + d); R(q, tomCor(c, 1.18), 9 + x, 76, 1, 2); R(q, tomCor(c, 0.78), 9 + x, 82, 1, 2 + d); } }, BORDA);
    // nome na viga
    const w = L.nome.length * 4 + 12, ac = /[ÁÉÍÓÚÃÕ]/.test(L.nome) ? 2 : 0; A.solto(g, (q) => { bloco(q, cx - (w >> 1), 63 - ac, w, 11 + ac, MAD); R(q, MAD[0], cx - (w >> 1) + 2, 65 - ac, w - 4, 7 + ac); }, BORDA); textoPixel(g, L.nome, cx, 66, OURO[4]);
    [[68, 111], [102, 111]].forEach(([x, y], i) => { bola(g, x, y - 3, 4, 4, i ? VERD2 : VERDE, 3); R(g, ['#f08aa4', '#f6d85c'][i], x - 2, y - 6, 2, 2); R(g, '#c86a3c', x - 3, y - 1, 7, 3); });
  }, BORDA);

  // bancas da feira
  const flores = (cores) => (g, x, y) => { for (let k = 0; k < 4; k++) { R(g, VERDE[2], x + 1 + k * 3, y - 4, 2, 5); R(g, cores[k % cores.length], x + k * 3, y - 6 - (k % 2), 3, 3); R(g, '#fdeaa0', x + 1 + k * 3, y - 5 - (k % 2)); } };
  const queijos = (g, x, y) => { queijo(g, x + 6, y - 1); };
  const peixes = (c) => (g, x, y) => { R(g, '#e8f4fc', x + 1, y, 11, 2); peixe(g, x + 6, y - 2, c); };
  const caneco = (g, x, y) => { [2, 8].forEach((d) => A.canequinha(g, x + d - 1, y - 4)); };

  const construir = VA.construirArte;
  VA.construirArte = function () {
    if (VA.arte) return VA.arte; const a = construir(), o = a.objetos;
    for (const k in LOJAS_ARTE) o['loja_' + k] = casaLoja(LOJAS_ARTE[k]);
    Object.assign(o, { v_banca2: A.bancaVila('#a05a9a', [flores(['#e85a6a', '#f6f2e4']), flores(['#f6d85c', '#f08aa4']), flores(['#9a8af0', '#f6f2e4'])]), v_banca3: A.bancaVila('#d8a03c', [queijos, caneco, queijos]), v_banca4: A.bancaVila('#3c8a9a', [peixes('#8ab8d8'), peixes('#e89a7c'), peixes('#c8a45c')]) });
    fecharBordas(o); return a;
  };

  // ---------- acabamento: contorno por dentro em tudo que encosta na beirada do próprio desenho ----------
  // Ficam de fora as peças que se repetem lado a lado (cercas, muros, vigas) e as pintadas no chão.
  const EMENDA = /cerca|palicada|viga|franja|tapete|muro|soleira|costas|galeria|feixe|teia|escada|circulo|coberta|isadora|espirito|janela_chao|poca|\|/;
  function fecharBordas(o) {
    for (const k in o) {
      const c = o[k]; if (!c || !c.getContext || EMENDA.test(k)) continue;
      const g = c.getContext('2d', { willReadFrequently: true }), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data; let mudou = false;
      const fecha = (x, y) => { const i = (y * w + x) * 4; if (d[i + 3] <= 200 || d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 < 62) return; d[i] = d[i] * 0.22 + 22; d[i + 1] = d[i + 1] * 0.2 + 13; d[i + 2] = d[i + 2] * 0.22 + 22; mudou = true; };
      for (let y = 0; y < h; y++) { fecha(0, y); fecha(w - 1, y); } for (let x = 1; x < w - 1; x++) { fecha(x, 0); fecha(x, h - 1); }
      if (mudou) g.putImageData(im, 0, 0);
    }
  }

  // ---------- balcão de compras ----------
  const LOJAS = {
    padaria: { quem: 'padeira', nome: 'Dona Rute', oi: ['O pão saiu agora. Cuidado que queima a língua.', 'Aqui ninguém sai de barriga vazia. Nem o guarda, que nunca paga.', 'Se quiser fiado, conversa com o fermento. Ele cresce, a dívida também.'],
      itens: [['pao', 5], ['bolo_mel', 14], ['torta_maca', 24]], fim: 'Vai com cuidado. E come devagar!' },
    boticario: { quem: 'boticaria', nome: 'Iara', oi: ['Dor de quê? Tenho vidro pra tudo. Menos pra coração partido.', 'Não encosta no vidro verde. Nem no roxo. O vermelho pode.', 'O Youssef vende poção mais cara e jura que é a mesma. Não é: a minha tem gosto de morango.', 'A Zulmira precisava da casa para as roupas. O Anselmo me deu este canto. Eu gostei: aqui tem queijo.'],
      itens: [['pocao_cura', 55], ['cha_ervas', 20], ['pocao_forte', 90]], fim: 'Agita antes de beber. Ou não. Dá quase na mesma.' },
    // a Iara atende dentro da mercearia (js/lojas.js)
    emporio: { quem: 'merceeiro', nome: 'Seu Anselmo', oi: ['Tem de tudo. Se não tem, é porque ninguém precisa.', 'Esse salame viajou mais do que você, aventureiro.', 'Preço bom, peso certo e conversa grátis.'],
      itens: [['carne', 11], ['salame', 8], ['cerveja', 5], ['vinho', 9]], fim: 'Volte sempre! E fale bem da gente na estrada.' },
    ferraria: { quem: 'armeira', nome: 'Brida', oi: ['Lâmina boa não faz barulho. Quem faz barulho é o dono.', 'Pode olhar. Pode encostar. Só não balança aqui dentro.', 'Conta o que a sua lâmina já cortou. Eu finjo que acredito.'],
      // no Prólogo ela só cuida do baú; as armas e a forja abrem no Ato I
      vitrine: 'Ver as armas', itens: [['maca_pesada', 160], ['arco', 160], ['besta', 190], ['sabre', 260], ['espada', 380], ['espingarda', 420]], abre: (f) => !!f.prologo, antes: 'As minhas armas foram todas para a guarda. Por enquanto, só mexo em baú.',
      servicos: [['Melhorar uma arma', () => VA.bauMelhoria.abrirArma(), (f) => !!f.prologo], ['Melhorar o meu baú', () => VA.bauMelhoria.abrir()]], fim: 'Que ela nunca saia da bainha. Mas, se sair, que seja boa.' },
    roupas: { quem: 'costureira', nome: 'Zulmira', oi: ['Entra, entra! Deixa eu ver o ombro. Hum. Tenho uma coisa pra você.', 'Prova sem medo. Só paga quem leva.', 'Roupa não ganha luta. Mas roupa boa dá coragem.'],
      itens: [], servicos: [['Ver as roupas', () => VA.visual.abrir(true)]], fim: 'Volte quando quiser! E cuidado com o barro.' },
    peixaria: { quem: 'peixeiro', nome: 'Remo', oi: ['Fresquinho! Esse aqui ainda tava reclamando agora há pouco.', 'Peixe do rio. Já parou de brilhar roxo, pode confiar.', 'Meu nome é Remo, sim. Meu irmão chama Barco. Meu pai achava graça.'],
      itens: [['peixe_lua', 28], ['caldo_mar', 38]], fim: 'Come hoje. Amanhã ele vira outro assunto.' },
    armazem: { quem: 'armazeneiro', nome: 'Tobias', oi: ['Tudo o que um lenhador precisa. E o que ele acha que precisa.', 'Estrada longa pede mochila cheia.', 'O hidromel é da casa. A dor de cabeça é sua.'],
      itens: [['pao', 6], ['carne', 12], ['hidromel', 14], ['rum', 10]], fim: 'Boa estrada. Se vir lobo, corre pro lado contrário.' },
    cha: { quem: 'chazeira', nome: 'Mei', oi: ['Senta um pouco. A pressa também cansa quem espera.', 'Este aqui é de camomila com erva-da-lua. A Nana me ensinou.', 'A Laysa toma três por noite. Por isso ela não dorme.'],
      itens: [['cha_ervas', 18], ['bolo_mel', 15], ['pocao_cura', 55]], fim: 'Sopra antes. O mundo espera.' },
    // Ilha do Mercado (Ato II)
    m4_fruta: { quem: 'feirante', nome: 'Benê', oi: ['Manga do sul, coco do norte e banana de onde Deus quiser!', 'Aqui nada estraga. A gente come antes.', 'Aperta não! Fruta também sente cócega.'],
      itens: [['pao', 6], ['torta_maca', 24], ['bolo_mel', 15], ['rum', 10]], fim: 'Vai pela tábua do meio! A da ponta é traiçoeira.' },
    m4_peixe: { quem: 'mercador', nome: 'Zé Escama', oi: ['Este peixe estava nadando há dois minutos. Ainda está bravo.', 'Peixe fresco! Fresco e com opinião!', 'O caldo é receita da minha avó. Ela nunca me deu a receita. Eu olhei.'],
      itens: [['peixe_lua', 26], ['caldo_mar', 36], ['carne', 12]], fim: 'Volte com fome!' },
    m4_pano: { quem: 'rendeira', nome: 'Dona Linha', oi: ['Pano que já foi vela. Já viu mais mar do que você.', 'Prova atrás da cortina. Se balançar, é o barco.'],
      itens: [], servicos: [['Ver as roupas', () => VA.visual.abrir(true)]], fim: 'Se molhar, torce. Se encolher, dá para o irmão menor.' },
    m4_lume: { quem: 'lume', nome: 'Luzia', oi: ['Luz para a noite e remédio para o dia seguinte.', 'O vermelho cura. O roxo é só bonito. Não beba o roxo.'],
      itens: [['pocao_cura', 52], ['pocao_forte', 86], ['cha_ervas', 18]], fim: 'Que a sua luz não apague.' },
    // Abadir (Ato II)
    m5_pao: { quem: 'cida', nome: 'Cida', oi: ['Pão de hoje! O padeiro dorme, então fui eu que fiz. Morde com cuidado.', 'Aqui até a comida tem cor. O bolo é amarelo de propósito.', 'Se alguém pedir para pintar você, diz que está com pressa.'],
      itens: [['pao', 6], ['torta_maca', 25], ['bolo_mel', 15], ['carne', 12]], fim: 'Come andando! Quem senta, dorme.' },
    m5_tinta: { quem: 'olavo', nome: 'Olavo', oi: ['O vermelho é poção. O azul é tinta. Eu quase nunca confundo.', 'Remédio e tinta. A diferença é o gosto.'],
      itens: [['pocao_cura', 52], ['pocao_forte', 84], ['cha_ervas', 18]], fim: 'Agite antes de usar. A poção. Não a tinta.' },
  };
  VA.lojaFechada = (mapa) => { const f = VA.estado.flags; return mapa === 'tryburg' && !!((f.nevoa || f.noiteNaTaverna) && !f.sombras || (f.tremor && !f.grito)); };
  async function loja(id, cena) {
    if (VA.lojaFechada(cena.mapaId)) return VA.ui.falar(['Fechado. Alguém trancou tudo com pressa: ainda tem luz lá dentro.']);
    const L = LOJAS[id], est = VA.estado, fala = (t, op) => F(L.quem, L.nome, t, op); let texto = sorteio(L.oi);
    if (['riverwood', 'peixaria'].includes(cena.mapaId) && (est.flags.c2 || 0) < 11) texto = sorteio(['Entra e sai rápido. Com esses lobos por aí, fecho cedo.', 'Você é o primeiro freguês em três dias. Ninguém mais sai de casa.']);
    const itens = (!L.abre || L.abre(est.flags) ? L.itens : []).map(([i, p]) => [i, VA.premios.preco(i, p)]), serv = (L.servicos || []).filter((s) => !s[2] || s[2](est.flags)); if (L.antes && !itens.length) texto = L.antes;
    if (id === 'ferraria' && est.flags.prologo && !est.flags.forjaFala) { est.flags.forjaFala = true; await VA.ui.falar([fala('Voltou inteiro! Agora sim: chegou ferro bom, e a forja está quente dia e noite.'), fala('Traga a sua arma e umas moedas. Eu bato, ela fica mais forte. Você vê o dano novo antes de pagar.'), fala('E tenho armas à venda. Mas pense bem: às vezes, melhorar a sua sai mais barato.')]); }
    const rotulo = (i, p) => { const it = VA.ITENS[i]; return it.tipo === 'arma' ? `${it.nome} · dano ${VA.hab.textoDano({ ...it, id: i })} · ${p} ouro` : `${it.nome} · ${p} ouro`; };
    // quem vende comida ou poção também compra; a Brida compra armas quando a forja abre (js/venda.js)
    const compra = !VA.venda.pode() ? null : id === 'ferraria' ? (est.flags.prologo ? 'arma' : null) : L.itens.length ? 'consumivel' : null, vende = compra ? [{ t: compra === 'arma' ? 'Vender armas' : 'Vender comida e poções', v: 'vender' }] : [];
    let dentro = !L.vitrine; // com vitrine, as mercadorias ficam em outra lista
    for (;;) {
      const v = await VA.ui.falar([fala(`${texto} (Você tem ${est.ouro} de ouro.)`, [...(dentro && L.vitrine ? [] : serv.map((s, i) => ({ t: s[0], v: 'serv' + i }))), ...(dentro ? itens.map(([i, p]) => ({ t: rotulo(i, p), v: i })) : itens.length ? [{ t: L.vitrine, v: 'vitrine' }] : []), ...(dentro && L.vitrine ? [] : vende), dentro && L.vitrine ? { t: 'Voltar', v: 'volta' } : { t: 'Só isso', v: 'sair' }])]);
      if (!v || v === 'sair') break;
      if (v === 'vitrine' || v === 'volta') { dentro = v === 'vitrine'; texto = dentro ? 'Pode pegar na mão. Com cuidado.' : 'E mais alguma coisa?'; continue; }
      if (v === 'vender') { texto = (await VA.venda.abrir({ nome: L.nome, tipo: compra })) > 0 ? 'Bom negócio! Mais alguma coisa?' : 'E mais alguma coisa?'; continue; }
      if (v.startsWith('serv')) { await serv[+v.slice(4)][1](); texto = 'E mais alguma coisa?'; continue; }
      const preco = itens.find(([i]) => i === v)[1];
      if (est.ouro < preco) { VA.sfx('negado'); texto = 'Falta ouro aí. Escolhe outra coisa?'; continue; }
      if (VA.inv.dar(v) === false) { texto = 'Sua mochila está cheia. Abre um espaço primeiro.'; continue; }
      est.ouro -= preco; VA.sfx('moeda'); VA.ui.atualizarHud(est, cena.def.nome); VA.ui.aviso('Comprou: ' + VA.ITENS[v].nome); VA.salvar(); texto = 'Feito! Mais alguma coisa?';
    }
    return VA.ui.falar([fala(L.fim)]);
  }
  Object.keys(LOJAS).forEach((id) => { H.falas['loja_' + id] = (cena) => loja(id, cena || VA.cena); });
  const conversa = (quem, nome, l) => () => VA.ui.falar([F(quem, nome, sorteio(l))]);
  Object.assign(H.falas, {
    florista: conversa('florista', 'Violeta', ['A amarela é pra amizade. A vermelha você já sabe. A roxa é pra quem sobreviveu.', 'O Jack compra uma toda semana e nunca diz pra quem é.', 'Flor não enche barriga. Mas segura o dia.']),
    queijeiro: conversa('aldeao2', 'Queijeiro', ['Este tem seis meses. Aquele tem dois anos. O do canto ninguém sabe.', 'Segredo de queijo bom? Paciência e vaca feliz.', 'Prova! Só não conta pro Anselmo que o meu é melhor.']),
    feira_crianca: conversa('crianca1', 'Criança', ['A Dona Rute dá a ponta do pão pra quem varre a calçada!', 'Eu sou o guarda e você é o lobo! Corre!', 'Você já viu um lobo de verdade? Ele tem cheiro de quê?']),
    feira_povo: conversa('dama', 'Moradora', ['As lojas novas em volta da praça ficaram uma beleza. Dá gosto de sair de casa.', 'Vim comprar pão e já estou aqui há duas horas. A culpa é da conversa.', 'Dizem que a Brida forjou a grade da ponte sozinha, numa noite só.']),
    lenhador: conversa('nortenho2', 'Lenhador', ['Toda essa madeira virou loja. Fico orgulhoso, viu?', 'O machado eu afio de manhã. A língua, no armazém.', 'Escuta o rio. Quando ele fica quieto, volta pra casa.']),
    banca_flores: conversa('florista', 'Violeta', ['Pode cheirar. Só não espirra em cima.']),
    banca_queijo: conversa('aldeao2', 'Queijeiro', ['Pega um pedaço. Um pedaço, eu disse.']),
    banca_peixe: () => VA.ui.falar(['Peixe em cima do gelo. Um deles parece ofendido.']),
    placa_comercio: () => VA.ui.falar(['"COMÉRCIO". Embaixo, pequeno: "fiado, só amanhã".']),
  });
})();
