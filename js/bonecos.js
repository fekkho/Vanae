// OS BONECOS NOVOS, desenhados pixel por pixel no tamanho certo do jogo (nada é encolhido: o rosto fica nítido).
//
// (os desenhos antigos estão guardados fora do jogo, em VANAE GAME\arquivo-antigo e em personagens)
//
// Cada boneco tem um PORTE (anão ou adulto), PEÇAS (elmo, cabelo, barba, corpo, capa, escudo) e CORES separadas.
// Para trocar o visual com o jogo aberto:
//   VA.bonecos.vestir('anao', { elmo: 'nenhum', barba: 'curta', cores: { barba: 'preto', roupa: '#3a6a3a' } })
//   VA.bonecos.vestir('anao')  → volta ao visual de sempre
// Peça nova: mais um desenho em PECAS (frente, lado, costas). Cor nova: mais uma linha em TINTAS.
// Boneco novo: mais uma linha no elenco (js/bonecos-elenco.js), onde ficam o resto das peças e todo mundo do jogo.
window.VA = window.VA || {};
(() => {
  const QUAL = {
    anao: 'novo', // Tokinho
    templario: 'novo', // Thomas
    // o resto do elenco entra sozinho
  };
  const novo = (id) => !!QUAL[id];

  // ---------- medidas ----------
  const FW = 30, FH = 31, PES = 30; // quadro e linha dos pés
  const OX = 5; // o desenho tem 20 de largura; o meio do corpo fica entre as colunas 9 e 10
  // colunas da folha: 0 parado, 1-2 passos, 3 golpe, 4 pulo, 5-12 andar, 13 agachado, 14 deitado,
  // 15-22 andar agachado, 23-25 golpe em três tempos, 26 respirando, 27 piscando
  const COL = { golpe: 3, pulo: 4, andar: 5, agachar: 13, deitado: 14, agAndar: 15, golpe3: 23, respira: 26, pisca: 27, pedra: 28 }, COLS = 28;
  // só os heróis têm as três poses da Pedra da Volta (colunas 28-30): segura no peito, ergue, concentra
  const HEROIS = ['anao', 'templario', 'barbaro', 'paladina', 'pirata'];
  const PEDRA = ['..0..', '.012.', '00123', '01123', '.123.', '..3..'], COR_PEDRA = [{ 0: '#f4e0ff', 1: '#c890ff', 2: '#9a50e8', 3: '#6a2cb0' }, { 0: '#ffffff', 1: '#f4e0ff', 2: '#c890ff', 3: '#9a50e8' }];

  // ---------- cores: cada parte tem uma rampa do claro ao escuro ----------
  const TINTAS = {
    pele: { clara: ['#ffd9b0', '#f0b585', '#c98058', '#94533a'], morena: ['#d9a06c', '#b97c4c', '#8f5a34', '#643a22'], escura: ['#9a6844', '#7a4c30', '#5a3422', '#3e2218'] },
    pelo: { ruivo: ['#ffc452', '#ee9428', '#bf6119', '#83390f'], preto: ['#5a5468', '#3e3a4a', '#2a2632', '#1a1720'], branco: ['#ffffff', '#dcdce6', '#aeb0c0', '#7c7e92'], castanho: ['#a5643a', '#7c4326', '#582b18', '#3a1a10'], loiro: ['#fff0a0', '#f0c858', '#c8923a', '#8a5a24'] },
    metal: { aco: ['#c4cbe0', '#8a92b0', '#5e6686', '#3c4260'], ouro: ['#fff0a0', '#f0c048', '#b8842a', '#7a5018'], bronze: ['#e8b880', '#b8804c', '#84542e', '#58341c'] },
  };
  // letra do desenho → [parte, tom]
  const LETRAS = {
    A: ['elmo', 0], B: ['elmo', 1], C: ['elmo', 2], D: ['elmo', 3],
    Y: ['enfeite', 0], y: ['enfeite', 1], o: ['enfeite', 2], O: ['enfeite', 3],
    S: ['pele', 0], s: ['pele', 1], z: ['pele', 2], Z: ['pele', 3],
    P: ['barba', 0], p: ['barba', 1], q: ['barba', 2], r: ['barba', 3],
    H: ['cabelo', 0], j: ['cabelo', 1], J: ['cabelo', 2], k: ['cabelo', 3],
    T: ['roupa', 0], t: ['roupa', 1], u: ['roupa', 2], U: ['roupa', 3],
    M: ['manga', 0], m: ['manga', 1], n: ['manga', 2], N: ['manga', 3],
    a: ['ombro', 0], b: ['ombro', 1], c: ['ombro', 2], d: ['ombro', 3],
    L: ['cinto', 0], l: ['cinto', 1], V: ['calca', 0], v: ['calca', 1], w: ['calca', 2], W: ['calca', 3],
    X: ['bota', 0], x: ['bota', 1], g: ['bota', 2], G: ['bota', 3],
    E: ['capa', 0], F: ['capa', 1], I: ['capa', 2], Q: ['capa', 3],
    e: ['detalhe', 0], f: ['detalhe', 1], h: ['detalhe', 2], i: ['detalhe', 3], // avental, camisa de baixo, faixa do tabardo
    '5': ['escudo', 0], '6': ['escudo', 1], '7': ['escudo', 2], '8': ['escudo', 3], '9': ['escudo', 4], '0': ['escudo', 5],
    '#': ['festa', 0], '+': ['festa', 1], '*': ['festa', 2], '=': ['festa', 3], '%': ['festa', 4], // enfeites do chapéu: vermelho, vermelho escuro, amarelo, verde, branco
    '1': ['olhos', 0], '2': ['olhos', 1], '3': ['olhos', 2], R: ['olhos', 3],
  };
  const CORES = {
    pele: 'clara', barba: 'castanho', cabelo: 'castanho', elmo: 'aco', enfeite: 'ouro', ombro: 'aco',
    roupa: '#8e5a30', manga: '#6a7090', cinto: ['#4a2c18', '#301a0e'], calca: '#5e4f44', bota: ['#8a5836', '#643c22', '#442614', '#2c170c'],
    capa: ['#ffffff', '#e4e0ea', '#b8b4c8', '#8a869e'],
    escudo: ['#fffaf0', '#dcd4c8', '#c0303a', '#a8b0c8', '#6a7090', '#6a4224'], // frente, sombra, cruz, aro claro, aro escuro, madeira
    detalhe: '#d8cdb8',
    festa: ['#e8443c', '#a82430', '#ffd24c', '#3c9c54', '#fff6e0'],
    olhos: ['#ffffff', '#1c1626', '#2f6fc0', '#8e3024'], // branco, contorno, íris, boca
  };

  // ---------- peças (a cabeça tem 10 de largura e serve nos dois portes) ----------
  const CUPULA = ['....Yy....', '..AAyoCC..', '.AAByoBCC.', '.ABByoBBC.', 'AABByoBBCD', 'yYYYYYYyyo'];
  const PECAS = {
    elmo: { // termina na linha de cima do rosto
      pontudo: { frente: CUPULA, lado: ['....Yy....', '..ABBCCC..', '.AABBCBCC.', '.ABBBCBBC.', 'AABBBCBBCD', 'yYYYYYYyyo'], costas: CUPULA },
      nenhum: {},
    },
    cabelo: { // o topo só aparece sem elmo
      curto: {
        frente: ['...jHjj...', '.jHHHjjjJ.', 'jHHjHHjjjJ', 'jHjjjHjjJJ', 'jjSjjSjSJJ'],
        lado: ['...jHHjj..', '.jHHHHjjJ.', 'jHHHjjjjJJ', 'jHHjjjjjJJ', 'jSjjSjjjJJ'],
        costas: ['...jHjj...', '.jHHHjjjJ.', 'jHHHjjjjjJ', 'jHHjjjjjJJ', 'jHjjHjjjJJ'],
      },
      careca: {
        frente: ['...sSSs...', '.sSSSSSsz.', 'sSSSSSSSsz', 'sSSSSSSSsz', 'sSSSSSSSsz'],
        lado: ['...sSSs...', '.sSSSSSsz.', 'sSSSSSSssz', 'sSSSSSSssz', 'SSSSSSsjJJ'],
        costas: ['...sSSs...', '.sSSSSSsz.', 'sSSSSSSSsz', 'sSSSSSSssz', 'jjsssssjJJ'],
      },
    },
    rosto: {
      normal: {
        frente: ['JsqqSSqqsJ', 'ss12SS21sz', 'ss13SS31sz', '.sSSszSSz.', '..sSRRsz..'],
        lado: ['.SqqSSjjJJ', '.S21SszjJJ', 'SS31SSsjJk', '.sSSSssJk.', '.sRSssz...'],
        costas: ['jHjjjjjjJJ', 'jjHjjHjjJk', '.jjHjjjJk.', '..jJjjJk..', '...zssz...'],
        piscaFrente: ['JsSSSSSSsJ', 'ssqqSSqqsz', 'ss22SS22sz', '.sSSszSSz.', '..sSRRsz..'],
        piscaLado: ['.SSSSSjjJJ', '.SqqSszjJJ', 'SS22SSsjJk', '.sSSSssJk.', '.sRSssz...'],
      },
    },
    barba: { // começa na terceira linha do rosto
      cheia: {
        frente: ['p........q', 'pPPsSzpPpq', 'pPPPzzPPpq', 'pPpqRRqppq', '.pPppqppq.', '..pPppqq..', '...pqpq...'],
        lado: ['', '...PPpq...', '.PPPPpqq..', '.pRRppqq..', '.PPpPpqq..', '..pPppq...', '...ppq....'],
      },
      curta: {
        frente: ['', 'p.PsSzpP.q', 'pPPPzzPPpq', '.pppRRppq.', '..pPppqq..'],
        lado: ['', '...PPpq...', '.PPPPpqq..', '.pRRppq...', '..Pppq....'],
      },
      nenhuma: {},
    },
    corpo: {
      couro: { // porte anão: 8 de largura, 6 linhas
        frente: ['TTttttuu', 'TtttttuU', 'TttUUtuU', 'TtttttuU', 'uttttuuU', 'lLLyYLLl'],
        lado: ['.TttuU', 'TtttuU', 'TtttuU', 'TtttuU', 'uttuuU', 'yLLLLl'],
        costas: ['TTttttuu', 'TLttttLU', 'TtLLLLuU', 'TtLyyLuU', 'uLttttLU', 'lLLLLLLl'],
      },
      placa: { // porte adulto: 8 de largura, 7 linhas
        frente: ['uTTttuuU', 'TTTuttuU', 'TTTuttuU', 'uTtuuuUU', 'lLLyYLLl', 'uTtuTtuU', 'UtuUTtUU'],
        lado: ['.TttuU', 'TTttuU', 'TTttuU', 'uttuuU', 'yLLLLl', 'TTtuuU', 'TtuuUU'],
        costas: ['uTTttuuU', 'TTtttuuU', 'TtttuuuU', 'uttuuuUU', 'lLLLLLLl', 'TTtuTtuU', 'TtuUTtuU'],
      },
    },
    capa: {
      nenhuma: {},
      longa: {
        frente: ['', '', '', '', '', 'E........I', 'E........I', 'E........I', 'E........I', 'F........I'], // só as beiradas
        lado: ['E..', 'EF.', 'EFI', 'EFI', 'EFI', 'EFI', 'EFI', 'EFI', 'FFI', '.II'],
        costas: ['EEEFFFFI', 'EFFFFFII', 'EFFIFFII', 'EFFIFFII', 'EFFIFFII', 'EFFIFFFI', 'EFFIFFFI', 'EFFIFFFI', 'FFIIFFII', 'IIIIIIII'],
      },
      // a capa do Thomas: vai até a canela, tem gola com broche (as listas "Mais") e balança no passo. d = quanto começa antes da capa comum
      cavaleiro: {
        balanca: true, d: { frente: -2, lado: 0, costas: -2 },
        frente: ['', '', 'E............I', 'E............I', 'EF..........FI', 'EF..........FI', 'EF..........FI', 'EFF........FFI', 'EFF........FFI', 'EFF........FFI', 'EFI........FII', 'FFI........FII', '.II........II.'],
        frenteMais: ['EEFYyFFI', '.E.oO.I.'],
        lado: ['EF....', 'EFI...', 'EFFI..', 'EFFI..', 'EFFFI.', 'EFIFI.', 'EFIFI.', 'EFIFFI', 'EFIFFI', 'EFIFFI', 'FFIFII', '.IIII.'],
        ladoMais: ['YEFF'],
        costas: ['...EEFFFI...', '..EEFFFFFI..', '..EFF55FFI..', '..EFF56FFI..', '.EF555556FI.', '.EF555556FI.', '.EFFF56FFFI.', '.EFIF56FIFI.', 'EEFIFFFFIFFI', 'EFFIFFFFIFFI', 'EFIFFFIFFIFI', 'FFIFFIIFFIII', '.II.III.III.'],
      },
    },
    // o que vai no pescoço, por cima da roupa. Usa as cores de festa (#+*=%)
    pescoco: {
      nenhum: {},
      cachecol: {
        frente: ['.######++.', '+%##%##%++', '.......#+.', '.......%+.', '.......#+.', '.......%%.'],
        lado: ['.#####++..', '+#%##%++#.', '.......##+', '........%+', '........#+'],
        costas: ['.######++.', '+%##%##%++', '..#+......', '..%+......', '..#+......', '..%%......'],
      },
    },
    saia: { nenhuma: {} }, // o que cobre as pernas: vestido, manto, barra do casaco, avental
    escudo: {
      nenhum: {},
      cruz: {
        frente: ['8888889', '8557559', '8577759', '8557569', '8557569', '.85769.', '..869..', '...9...'],
        lado: ['888889', '855759', '857779', '855759', '.85769', '..869.', '...9..'],
        costas: ['8888889', '8000009', '8000009', '8000009', '8000009', '.80009.', '..809..', '...9...'],
      },
    },
  };

  // ---------- portes: altura, onde cada parte começa, braços e pernas ----------
  const PORTES = {
    anao: {
      alto: 20, rosto: 6, corpo: 10, perna: 16, passo: 2, desce: 2,
      bracoE: ['aa', 'ab', 'Mm', 'Mn', 'Ss', 'sz'], bracoD: ['bb', 'bc', 'mn', 'mN', 'Ss', 'sz'],
      ergueE: ['SS', 'Ss', 'Mm', 'Mn', 'ab', 'bc'], ergueD: ['Ss', 'sz', 'mn', 'mN', 'bc', 'cd'],
      segura: [4, 0, ['aa........bb', 'abM.....SSbc', '.MMm...SSsmn', '..nmmmmmSsz.', '....nnnn....']], // as duas mãos no cabo
      bracoLado: ['aab', 'abc', 'Mmn', 'Mmn', 'SSs', '.sz'],
      estica: [5, 0, ['...MMabb', 'SSmMmbbc', 'Ssmmnnc.']],
      pernaE: [5, ['VvvW', 'XXxg', 'Xxxg', 'gggG']], pernaD: [11, ['Vvvw', 'XXxg', 'Xxxg', 'gggG']], vao: 9,
      pernaLado: ['.VvvW', '.Xxxg', 'XXxxg', 'ggGGG'], duasMaos: true,
    },
    adulto: {
      alto: 24, rosto: 5, corpo: 10, perna: 17, passo: 3, desce: 3,
      bracoE: ['aa', 'ab', 'bc', 'Mm', 'Mn', 'Ss', 'sz'], bracoD: ['ab', 'bc', 'cd', 'mn', 'mN', 'Ss', 'sz'],
      ergueE: ['SS', 'Ss', 'Mm', 'Mn', 'ab', 'bc', 'cc'], ergueD: ['Ss', 'sz', 'mn', 'mN', 'bc', 'cd', 'cd'],
      segura: [11, 0, ['...ab', '...bc', '.Mmmn', 'SSmnN', 'Ssz..']], // uma mão só: a outra leva o escudo
      bracoLado: ['aab', 'abc', 'bcc', 'Mmn', 'Mmn', 'SSs', '.sz'],
      estica: [5, 2, ['...MMabb', 'SSmMmbbc', 'Ssmmnnc.']],
      pernaE: [6, ['VvvW', 'VvvW', 'VvvW', 'XXxG', 'XxxG', 'XxxG', 'xggG']], pernaD: [10, ['Vvvw', 'Vvvw', 'Vvvw', 'XXxg', 'Xxxg', 'Xxxg', 'xggG']], vao: 0,
      pernaLado: ['.Vvvw', '.Vvvw', '.Vvvw', '.Xxxg', '.Xxxg', 'XXxxg', 'gggGG'],
    },
  };

  // de joelhos: o corpo desce, as coxas aparecem de frente e as mãos se juntam. As pernas ocupam só as últimas linhas
  const JOELHO = {
    frente: [['.VVvw', 'VVvvW', 'VvvwW'], ['Vvvw.', 'VVvwW', 'VvvwW']],
    costas: [['.VvvW', '.XXxg', '.gggG'], ['Vvvw.', 'XXxg.', 'gggG.']],
    lado: ['.VVvW.....', '.VVvvwXxg.', '.VvvwWXxgG'],
  };

  // sentado numa cadeira, de frente: as coxas vêm para a frente e as botas ficam penduradas
  const SENTA = [['VVvvW', 'VvvwW', '.XXxg', '.gggG'], ['VVvwW', 'VvvwW', 'XXxg.', 'gggG.']];

  // ---------- quem é quem ----------
  const BONECOS = {
    anao: {
      porte: 'anao', elmo: 'pontudo', cabelo: 'careca', barba: 'cheia', corpo: 'couro',
      cores: {
        barba: 'ruivo', cabelo: ['#d8782a', '#b0561c', '#823a12', '#5a240c'], elmo: ['#a2aac4', '#6c7494', '#4a506e', '#2f334c'],
        roupa: ['#b47a44', '#8e5a30', '#6a3f20', '#482812'], manga: ['#5a6aa0', '#414e80', '#2e3860', '#202744'], calca: ['#7a6a5a', '#5e4f44', '#443830', '#302620'],
      },
    },
    templario: {
      porte: 'adulto', elmo: 'nenhum', cabelo: 'curto', barba: 'nenhuma', corpo: 'placa', capa: 'cavaleiro', escudo: 'cruz',
      cores: {
        roupa: 'aco', manga: ['#7a82a0', '#5e6686', '#464c6a', '#30344c'], calca: ['#4a4456', '#38334a', '#2a2639', '#1c1828'], cinto: ['#7a4a28', '#54301a'],
        cabelo: ['#96502a', '#6e3419', '#4c2110', '#30140a'], barba: ['#7c4022', '#5a2a14', '#40190c', '#2a1008'],
        bota: ['#c4cbe0', '#8a92b0', '#5e6686', '#3c4260'], capa: ['#e8524a', '#bc2c38', '#861c30', '#561226'],
      },
    },
  };

  // ---------- desenho ----------
  const BASE = { elmo: 'nenhum', cabelo: 'curto', rosto: 'normal', barba: 'nenhuma', corpo: 'placa', capa: 'nenhuma', saia: 'nenhuma', escudo: 'nenhum', pescoco: 'nenhum' };
  const GRUPO = { pele: 'pele', barba: 'pelo', cabelo: 'pelo' };
  const clarear = (h, f) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
  const num = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const CONTORNO = num('#1a1220');
  function rampa(parte, v) { // aceita o nome de uma tinta, uma rampa pronta ou uma cor só
    if (Array.isArray(v)) return v;
    const t = TINTAS[GRUPO[parte] || 'metal'][v]; if (t) return t;
    if (/^#[0-9a-f]{6}$/i.test(v)) return [clarear(v, 1.28), v, clarear(v, 0.74), clarear(v, 0.5)];
    return rampa(parte, CORES[parte]);
  }

  function montar(id, muda, soJoelho) {
    const eu = BONECOS[id], ap = { ...BASE, ...eu, ...muda, cores: { ...CORES, ...eu.cores, ...((muda && muda.cores) || {}) } }, C = { bx: 6, be: 4, bd: 14, bl: 9, cl: 7, ...PORTES[eu.porte] }, OY = PES - C.alto;
    const tinta = {}, tintaLonge = {};
    for (const l in LETRAS) { const [parte, t] = LETRAS[l], r = rampa(parte, ap.cores[parte]), h = r[Math.min(t, r.length - 1)]; tinta[l] = num(h); tintaLonge[l] = num(clarear(h, 0.72)); }
    const peca = (tipo, vista) => { const p = PECAS[tipo][ap[tipo]] || PECAS[tipo][eu[tipo] || BASE[tipo]]; return p[vista] || []; };
    const CAPA = PECAS.capa[ap.capa] || {}, dCapa = CAPA.d || {};
    const recuo = (tipo) => (PECAS[tipo][ap[tipo]] || {}).dx || 0;
    // portes mais finos usam o mesmo desenho sem algumas colunas e linhas
    const enxugar = (m, col, lin) => { let r = lin ? lin.map((i) => m[i]).filter((l) => l !== undefined) : m; if (col) r = r.map((l) => col.map((i) => l[i] || '.').join('')); return r; };
    const corpo = (vista) => enxugar(peca('corpo', vista), vista === 'lado' ? C.colLado : C.colFrente, C.linCorpo);
    const saia = (vista) => enxugar(peca('saia', vista), vista === 'lado' ? C.saiaLado : C.saiaFrente, C.linSaia);

    let folga = 0; const folha = document.createElement('canvas');
    folha.width = soJoelho ? FW : FW * (COLS + (HEROIS.includes(id) ? 3 : 0)); folha.height = FH * 4;
    const g = folha.getContext('2d');

    // pose em pixels inteiros, para nunca borrar
    function quadro(col, lin, vista, pose, virar) {
      const px = new Array(FW * FH).fill(null);
      const p = { dy: 0, dx: 0, cabeca: 0, pE: [0, 0], pD: [0, 0], bE: 0, bD: 0, ...pose };
      const por = (x, y, cor) => { x += OX; y += OY; if (x >= 0 && y >= 0 && x < FW && y < FH) px[y * FW + x] = cor; };
      const carimbo = (mapa, x0, y0, t = tinta, desvio) => mapa.forEach((l, j) => { const d = desvio ? desvio(j) : 0; for (let i = 0; i < l.length; i++) if (l[i] !== '.') por(x0 + i + d, y0 + j, t[l[i]]); });
      // com contorno próprio, para se destacar do corpo (escudo)
      const recorte = (mapa, x0, y0) => { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) mapa.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') por(x0 + i + a, y0 + j + b, CONTORNO); }); carimbo(mapa, x0, y0); };
      const pedra = (x0, y0, viva) => { const t = {}; for (const k in COR_PEDRA[0]) t[k] = num(COR_PEDRA[viva ? 1 : 0][k]); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) PEDRA.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') por(x0 + i + a, y0 + j + b, CONTORNO); }); carimbo(PEDRA, x0, y0, t); };
      // perna: o quadril fica no lugar e o pé anda (dx) ou sobe (dy)
      const perna = (mapa, x, [dx, dy], t) => carimbo(mapa, x, C.perna + dy, t, (j) => Math.round(dx * Math.min(1, (j + 1) / (mapa.length - 1))));
      const cabeca = () => {
        const x = 5 + p.dx + p.cabeca, y = C.rosto + p.dy + (p.joelho ? 1 : 0);
        const cara = PECAS.rosto[ap.rosto] || PECAS.rosto.normal, outro = virar && cara.outroLado ? PECAS.rosto.normal : cara; // outroLado: a peça só aparece de um lado (tapa-olho)
          carimbo(p.pisca && vista !== 'costas' ? outro[vista === 'lado' ? 'piscaLado' : 'piscaFrente'] : outro[vista] || [], x, y);
        carimbo(peca('barba', vista), x, y + 2);
        const elmoDe = PECAS.elmo[ap.elmo] || {}, chapeu = p.deitado && elmoDe.soDePe ? PECAS.elmo[eu.elmo || 'nenhum'] : elmoDe; // ninguém dorme de sombreiro
        let elmo = chapeu[vista] || [];
        if (p.deitado && elmo.length > 5) elmo = [elmo[0], elmo[1], ...elmo.slice(-2)]; // deitado, o elmo aparece mais curto e sobra rosto fora da coberta
        const topo = elmo.length ? elmo : peca('cabelo', vista), dx = elmo.length ? chapeu.dx || 0 : recuo('cabelo');
        // cabelo comprido e abas do capuz passam por cima do rosto e dos ombros
        if (!chapeu.esconde) carimbo(peca('cabelo', vista + 'Mais').slice(0, p.deitado ? 5 : 20), x + recuo('cabelo'), y);
        carimbo(topo, x + dx, y - topo.length);
        carimbo((chapeu[vista + 'Mais'] || []).slice(0, p.deitado ? 5 : 20), x + (chapeu.dx || 0), y);
        if (!p.deitado) carimbo(peca('pescoco', vista), x, y + 4); // cachecol: cobre o queixo e a barba
      };
      // pano comprido em corpo abaixado: dobra no meio (tira linhas dali) para a barra de baixo aparecer inteira e nunca passar do chão
      const dobrar = (m, y, fim) => { const n = Math.min(Math.max(0, y + m.length - fim), Math.max(0, m.length - 2)); return n ? [...m.slice(0, m.length - 2 - n), ...m.slice(-2)] : m; };
      const bx = C.bx + p.dx, by = C.corpo + p.dy, capaToda = p.deitado ? [] : peca('capa', vista), capa = dobrar(capaToda, by + (vista === 'lado' ? 1 : 0), C.alto - (p.dy > 1 && !p.joelho ? 1 : 0)), dobra = capaToda.length - capa.length, escudo = p.deitado ? [] : peca('escudo', vista);
      const vento = CAPA.balanca ? (k, j = k + (k >= capa.length - 2 ? dobra : 0)) => (j < 7 ? 0 : vista === 'lado' ? (Math.abs(p.bE) > 1 ? 1 : 0) : j > 9 ? Math.sign(p.bE) : 0) : null, gola = (x) => { if (!p.deitado) carimbo(peca('capa', vista + 'Mais'), x + p.dx, by); };
      // a barra da roupa balança um pouco no passo e nunca passa do chão
      // roupa comprida de quem se ajoelha: a barra se abre no chão
      const pernasJ = () => { const n = p.joelho, y = C.alto - n, l = vista === 'lado' ? null : JOELHO[vista].map((m) => m.slice(-n)); if (!l) carimbo(JOELHO.lado.slice(-n), 6, y); else { carimbo(l[0], 5, y); carimbo(l[1], 10, y); } };
      const barraJ = (x) => { const m = saia(vista); if (!m.length) return; const n = p.joelho; for (let j = 0; j < n; j++) { const l = m[Math.min(m.length - 1, Math.round((j / Math.max(1, n - 1)) * (m.length - 1)))], a = l.search(/[^.]/), b = l.length - 1 - [...l].reverse().join('').search(/[^.]/); if (a < 0) continue; const abre = j + (n > 2 ? 0 : 1), q = l[a].repeat(abre) + l.slice(a, b + 1) + l[b].repeat(vista === 'lado' ? abre * 2 : abre); carimbo([q], x + a - abre, C.alto - n + j); } };
      const vestir = (x, vai) => { if (p.joelho) { barraJ(x); return; } const m = p.semPernas ? [] : saia(vista); carimbo(dobrar(m, C.perna + p.dy, C.alto - 1), x + p.dx, C.perna + p.dy, tinta, (j) => (j > 2 ? Math.round((vai || 0) / 3) : 0)); };
      if (vista !== 'lado') {
        const costas = vista === 'costas';
        if (!costas) carimbo(capa, 5 + (dCapa.frente || 0) + p.dx, by, tinta, vento);
        if (p.joelho) pernasJ(); else if (p.senta) SENTA.forEach((m, k) => { const s = p.senta === k + 1 ? 1 : 0; carimbo(m.slice(0, 2), k ? 10 : 5, C.perna); carimbo(m.slice(2), k ? 10 : 5, C.perna + 2 - s); }); else if (!p.semPernas) { perna(C.pernaE[1], C.pernaE[0], p.pE, tinta); perna(C.pernaD[1], C.pernaD[0], p.pD, tinta); if (C.vao) { por(C.vao, C.perna, tinta.W); por(C.vao + 1, C.perna, tinta.W); } }
        const ergue = (soUm) => { carimbo(C.ergueE, C.be - 1 + p.dx, by - p.ergue); if (!soUm) carimbo(C.ergueD, C.bd + 1 + p.dx, by - p.ergue); };
        if (costas && escudo.length) recorte(escudo, 11 + p.dx, by + 1 + p.bD);
        if (costas && p.ergue) ergue(escudo.length);
        carimbo(corpo(vista), bx, by); vestir(C.sx || 5);
        if (p.joelho || p.senta) {
          const m = Math.ceil(C.bracoE.length / 2); carimbo(C.bracoE.slice(0, m), C.be, by); carimbo(C.bracoD.slice(0, m), C.bd, by);
          if (!costas) { const L = C.bd + C.bracoD[0].length - C.be, meio = (a, k, b) => a + k.repeat(L - a.length - b.length) + b, e = (L - 6) >> 1, f = L - e - 6; carimbo([meio('Mm', '.', 'mN'), 'M' + 'm'.repeat(e) + 'SSsz' + 'm'.repeat(f) + 'N', '.'.repeat(e + 1) + 'sszz'], C.be, by + m); }
        } else if (!p.ergue && !(p.segura && C.duasMaos)) carimbo(C.bracoE, C.be + p.dx, by + p.bE);
        if ((!p.ergue || (costas && escudo.length)) && !p.segura && !p.joelho && !p.senta && !(p.pedra > 1)) carimbo(C.bracoD, C.bd + p.dx, by + p.bD);
        if (costas) carimbo(capa, 6 + (dCapa.costas || 0) + p.dx, by, tinta, vento); else gola(6);
        cabeca();
        if (!costas && p.ergue) ergue();
        if (p.segura) carimbo(C.segura[2], C.segura[0] + p.dx, by + C.segura[1]);
        if (!costas && escudo.length) recorte(escudo, 2 + p.dx, by + 2 + p.bE);
        if (p.pedra === 1) { carimbo(['Ss.....sz', 'sz.....zZ'], 6, by + 4); pedra(8, by + 1); }
        if (p.pedra > 1) { carimbo(C.ergueD, C.bd + 1, by - 5); pedra(C.bd, by - 11, p.pedra === 3); }
      } else {
        // braço de trás, perna de trás, corpo, perna da frente, cabeça, braço da frente
        const meio = Math.ceil(C.bracoLado.length / 2);
        if (!p.estica) carimbo(C.bracoLado.slice(meio), 8 + p.dx, by + meio, tintaLonge, (j) => Math.round((-p.bE * (j + 1)) / 3));
        if (p.joelho) pernasJ(); else { perna(C.pernaLado, 7, p.pD, tintaLonge); perna(C.pernaLado, 7, p.pE, tinta); }
        carimbo(corpo(vista), C.cl + p.dx, by); vestir(C.sl || 6, p.bE);
        carimbo(capa, 11 + p.dx, by + 1, tinta, vento); gola(8);
        cabeca();
        if (p.estica) carimbo(C.estica[2], C.estica[0] + p.dx + (p.alcance || 0), by + C.estica[1] + (p.estica === 2 ? 1 : 0));
        else carimbo(C.bracoLado, C.bl + p.dx, by, tinta, (j) => Math.round((p.bE * Math.max(0, j - 1)) / 4));
        if (escudo.length) recorte(escudo, (p.estica ? 11 : 9) + p.dx, by + 2);
      }
      // contorno de 1 pixel e saída
      const im = g.createImageData(FW, FH), d = im.data;
      // deitado: chapéu e cabelo altos passavam da beirada do quadro. Desce o desenho até caber; quem mostra sobe a mesma medida (VA.DIMS[id].sobeDeitado)
      let desce = 0; if (p.deitado) { const t = px.findIndex((c) => c); if (t >= 0) desce = Math.max(0, PES + OY + 1 - (Math.floor(t / FW) - 1) - (FH - 1)); if (desce > folga) folga = desce; }
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        let c = px[y * FW + x];
        if (!c && [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([a, b]) => { const X = x + a, Y = y + b, v = X >= 0 && Y >= 0 && X < FW && Y < FH && px[Y * FW + X]; return v && v !== CONTORNO; })) c = CONTORNO;
        if (!c) continue;
        // deitado: a cena vira o quadro de ponta-cabeça (setFlipY), então ele já sai virado
        const yy = p.deitado ? PES - (y - OY) + 1 - desce : y, xx = virar ? FW - 1 - x : x;
        if (yy < 0 || yy >= FH) continue;
        const o = (yy * FW + xx) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
      g.putImageData(im, col * FW, lin * FH);
    }

    // ---------- animações ----------
    // caminhada em 8 tempos: um pé fica no chão e vai para trás enquanto o outro sobe e vem para a frente
    const passoLado = (i) => {
      const a = (i / 8) * Math.PI * 2, pe = (b) => [Math.round(-C.passo * Math.cos(b)), -Math.round(2 * Math.max(0, -Math.sin(b)))];
      return { pE: pe(a), pD: pe(a + Math.PI), dy: Math.abs(Math.sin(a)) > 0.9 ? -1 : 0, bE: Math.round(3 * Math.cos(a)) };
    };
    const passoFrente = (i) => {
      const a = (i / 8) * Math.PI * 2, s = Math.sin(a), pe = (v) => [0, -Math.round(2 * Math.max(0, v))];
      return { pE: pe(s), pD: pe(-s), dy: Math.abs(s) > 0.6 ? -1 : 0, bE: Math.round(-s), bD: Math.round(s) };
    };
    const agachado = (o, lado) => ({ ...o, dy: C.desce + (o.dy || 0), cabeca: lado ? -1 : 0 });
    const linhas = [[0, 'frente', false], [1, 'lado', false], [2, 'lado', true], [3, 'costas', false]]; // VA.DIRS: baixo, esquerda, direita, cima
    for (const [lin, vista, virar] of linhas) {
      const lado = vista === 'lado', passo = lado ? passoLado : passoFrente;
      const q = (col, pose) => quadro(col, lin, vista, pose, virar);
      const golpe = (n) => (lado
        ? { estica: n === 2 ? 2 : 1, alcance: [2, 0, 0][n], dx: [1, -1, -1][n], dy: [0, 0, 1][n], pE: [[-1, 0], [-C.passo, 0], [-C.passo, 0]][n], pD: [2, 0] }
        : vista === 'costas' ? { ergue: [4, 4, 2][n], dy: [0, -1, 1][n], pE: [-1, 0], pD: [1, 0] }
          : { segura: true, cabeca: [1, 0, -1][n], dy: [-1, 0, 1][n], pE: [-1, 0], pD: [1, 0] });
      if (soJoelho === 'senta') { if (lin < 2) quadro(0, lin, 'frente', { senta: lin + 1 }, false); continue; } // dois quadros: os pés balançam
      if (soJoelho) { const n = C.alto - C.perna > 5 ? 3 : 2; quadro(0, lin, vista, { joelho: n, dy: C.alto - C.perna - n, bE: lado ? -4 : 0, pisca: true }, virar); continue; }
      const pe0 = lado ? { pE: [1, 0], pD: [-1, 0] } : {}; // de lado, um pé um pouco à frente do outro
      q(0, pe0); q(1, passo(2)); q(2, passo(6)); q(COL.golpe, golpe(1));
      q(COL.pulo, lado ? { pE: [-2, -1], pD: [2, -2], bE: -3, dy: -1 } : { ergue: 3, pE: [-1, -1], pD: [1, -2], dy: -1 });
      for (let i = 0; i < 8; i++) { q(COL.andar + i, passo(i)); q(COL.agAndar + i, agachado(passo(i), lado)); }
      q(COL.agachar, agachado(pe0, lado));
      for (let n = 0; n < 3; n++) q(COL.golpe3 + n, golpe(n));
      q(COL.respira, { ...pe0, dy: 1 });
      q(COL.pisca, { ...pe0, pisca: true });
      if (lin === 0 && HEROIS.includes(id)) for (let n = 0; n < 3; n++) q(COL.pedra + n, { pedra: n + 1, pisca: n === 2 });
      quadro(COL.deitado, lin, 'frente', { pisca: true, semPernas: true, deitado: true });
    }
    folha.sobeDeitado = folga; return folha;
  }

  VA.bonecos = {
    joelhos: (id) => (BONECOS[id] ? montar(id, null, true) : null), // quatro quadros, um embaixo do outro: frente, esquerda, direita, costas
    sentado: (id) => (BONECOS[id] ? montar(id, null, 'senta') : null), // dois quadros, um embaixo do outro
    tem: novo, PECAS, TINTAS, PORTES, BONECOS, montar,
    // monta a folha com o visual pedido e troca em todo lugar (mundo, retrato, menus)
    vestir(id, muda) {
      if (!novo(id)) return; // com o antigo ligado não há peças para trocar
      const folha = montar(id, muda), chave = 'char_' + id, porte = PORTES[BONECOS[id].porte], alto = porte.alto, chapeu = ((PECAS.elmo[(muda && muda.elmo) || BONECOS[id].elmo] || {}).frente || []).length, sobra = Math.max(0, chapeu - porte.rosto);
      const jogo = VA.cena && VA.cena.textures && VA.cena.textures.exists(chave) && VA.cena.textures.get(chave);
      if (jogo) { VA.DIMS[id].sobra = sobra; VA.DIMS[id].sobeDeitado = folha.sobeDeitado; const c = jogo.getSourceImage().getContext('2d'); c.clearRect(0, 0, folha.width, folha.height); c.drawImage(folha, 0, 0); jogo.refresh(); return; } // a folha do jogo é a mesma dos menus
      VA.folhasExternas[id] = folha;
      VA.DIMS[id] = { fw: FW, fh: FH, pes: PES, esc: 1, alt: alto, ext: true, pulo: true, retrato: 16, sobra, andar: 8, colAndar: COL.andar, colAgachar: COL.agachar, colAgAndar: COL.agAndar, colDeitado: COL.deitado, sobeDeitado: folha.sobeDeitado, colGolpe: COL.golpe3, golpes: 3, colRespira: COL.respira, colPisca: COL.pisca, colPedra: HEROIS.includes(id) ? COL.pedra : undefined };
      if (VA.arte) VA.arte.chars[id] = folha;
    },
  };
  // js/bonecos-elenco.js: junta peças, portes e gente nova
  VA.bonecos.entrar = ({ pecas, portes, gente }) => {
    for (const tipo in pecas) Object.assign(PECAS[tipo], pecas[tipo]);
    Object.assign(PORTES, portes);
    for (const id in gente) { QUAL[id] = QUAL[id] || 'novo'; BONECOS[id] = gente[id]; VA.bonecos.vestir(id); }
  };
  for (const id in BONECOS) VA.bonecos.vestir(id);
})();
