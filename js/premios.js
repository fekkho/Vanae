// VANAE — PRÊMIOS (v2.3.1): o que os chefes, as missões e os inimigos comuns deixam.
//
// CHEFE NOVO: uma linha em CHEFES (quem é, como sabemos que já caiu e o que ele dá).
//   O prêmio cai sozinho no fim da luta (js/combate-cap34.js chama P.soltar). Só na primeira vez.
// RELÍQUIA NOVA: uma linha em RELIQUIAS, o desenho em DESENHOS e o poder em P.tem('id') no lugar certo.
// MISSÃO SECUNDÁRIA NOVA: uma linha em MISSOES, com o mesmo nome usado em PEDIDOS (js/missoes.js).
//
// No save: est.reliquias = ['colar_alfa', ...] (todas que já ganhou) · est.relUso = ['colar_alfa', null] (as 2 em uso)
//          Relíquia fora de uso é um item: ocupa um espaço da mochila ou do baú.
//          est.premios = { guardiao: true, ... } (já recebidos) · est.premiosMissao = { 'O menino Pipo': true, ... }
// Prêmio que não coube na mochila, ou de chefe vencido antes desta versão, espera no quadro da guilda.
(function () {
  const VA = window.VA, H = VA.historia, HB = VA.hab, C = VA.combate, $ = (id) => document.getElementById(id);
  const { R, circulo, linha, obj } = VA.desenho;
  const P = (VA.premios = { aberto: false });
  const sorte = (a, b) => a + Math.random() * (b - a), feitaH = (id) => () => !!((P.dono().flags || {})['hp_' + id]);
  P.dono = () => { const e = VA.estado || {}; return e.principal || e; }; // nas histórias de personagem, quem ganha é o herói principal

  // ==================== catálogo ====================
  const RELIQUIAS = (P.RELIQUIAS = {
    colar_alfa: { nome: 'Colar do Alfa', faz: 'Acertar golpes seguidos devolve fôlego.', desc: 'Um dente de lobo numa tira de couro. O Alfa deixou cair quando foi embora.' },
    olho_pedra: { nome: 'Olho de Pedra', faz: 'Os chefes tiram menos vida de você.', desc: 'Era do Guardião. Ele ainda olha para os lados, devagar.' },
    elo_corrente: { nome: 'Elo da Corrente', faz: 'Uma vez por luta, o golpe que ia derrubar você deixa 1 de vida.', desc: 'Um pedaço da corrente do Carrasco. Pesa mais do que parece.' },
    coroa_roida: { nome: 'Coroa Roída', faz: 'Comida e poção devolvem mais vida.', desc: 'Um aro de barril com marcas de dente. Vinte reis já usaram.' },
    sino_cinza: { nome: 'Sino de Cinza', faz: 'Com pouca vida, o sino toca e deixa os inimigos tontos. Uma vez por luta.', desc: 'Está sempre morno. Lembra o mosteiro do Thomas.' },
    luz_guardada: { nome: 'Luz Guardada', faz: 'Devolve um pouco de vida durante a luta.', desc: 'Um vidro com a luz que a Fome da Névoa tinha engolido.' },
    garra_gelo: { nome: 'Garra de Gelo', faz: 'O golpe logo depois de um pulo é mais forte.', desc: 'Presente do Drengr. Não derrete, nem perto do fogo.' },
    pedra_eco: { nome: 'Pedra do Eco', faz: 'Às vezes o tiro sai duas vezes.', desc: 'Encoste no ouvido: ela repete a última coisa que você falou.' },
    lanterna_azul: { nome: 'Lanterna Azul', faz: 'Seus golpes doem mais nas criaturas de névoa.', desc: 'Era do pai da Lia. A chama não apaga, nem com vento.' },
  });
  RELIQUIAS.apito_mestre = { nome: 'Apito do Mestre', faz: 'O fôlego volta mais rápido.', desc: 'O Hálvar apitou nele por trinta anos. Os recrutas ainda sonham com o som.' };
  RELIQUIAS.lamparina_vila = { nome: 'Lamparina da Vila', faz: 'A cada 12 segundos de luta, a luz dela segura metade de um golpe.', desc: 'Ficava acesa na porta de uma casa pequena, para ninguém se perder de noite.' };
  RELIQUIAS.minuto_extra = { nome: 'Um Minuto a Mais', faz: 'Uma vez por luta, quando você ia cair, o tempo volta alguns segundos e devolve parte da vida.', desc: 'Um ponteiro da torre de Chronos. Ele só anda para trás quando você precisa.' };
  for (const k in RELIQUIAS) RELIQUIAS[k].id = k;

  Object.assign(VA.ITENS, {
    foice_trigal: { nome: 'Foice do Trigal', tipo: 'arma', estilo: 'corte', dano: 12, crit: [20, 2], icone: 'foice_trigal', giro: 34, especial: 'Acerta todos os inimigos em volta de você.', desc: 'A foice do Espantalho. Ela gira sozinha quando sente o vento.' },
    espada_oca: { nome: 'Espada Oca', tipo: 'arma', estilo: 'corte', dano: 12, crit: [20, 2], icone: 'espada_oca', onda: 5, especial: 'A cada 5 golpes certeiros, solta um corte que vai longe.', desc: 'Não tem nada por dentro, como o dono dela. Mesmo assim, corta.' },
    arpao_fundo: { nome: 'Arpão do Fundo', tipo: 'arma', estilo: 'distancia', dano: 12, crit: [20, 2], icone: 'arpao_fundo', proj: 'arpao', puxa: true, especial: 'Puxa o inimigo comum para perto de você.', desc: 'Estava preso na Velha do Fundo há mais de cem anos. A corda ainda é boa.' },
  });
  VA.ITENS.machado_ancia = { nome: 'Machado da Anciã', tipo: 'arma', estilo: 'corte', dano: 14, crit: [20, 2], icone: 'machado_ancia', raiz: 4, especial: 'A cada 4 golpes certeiros, raízes prendem os inimigos comuns em volta e devolvem um pouco de vida.', desc: 'Um nó da árvore de mil anos, com folha verde na ponta. Ele só corta o que faz mal.' };
  VA.ITENS.ancora_mare = { nome: 'Âncora da Maré', tipo: 'arma', estilo: 'impacto', dano: 16, crit: [20, 2], icone: 'ancora_mare', mare: 5, especial: 'A cada 5 golpes certeiros, uma onda empurra os inimigos comuns para longe e deixa todos tontos.', desc: 'Um pedaço da Teimosa, que o mar devolveu na praia. É pesada, e continua não querendo soltar.' };
  VA.ITENS.pincel_zared = { nome: 'Pincel do Zared', tipo: 'arma', estilo: 'distancia', dano: 17, crit: [20, 2], icone: 'pincel_zared', proj: 'pingo_tinta', tinta: 4, especial: 'Atira tinta. A cada 4 tiros certeiros, a tinta espirra e acerta quem estiver em volta do alvo.', desc: 'O pincel que pintava o amanhã. Agora ele só pinta o hoje. E pinta com força.' };
  ['foice_trigal', 'espada_oca', 'arpao_fundo', 'machado_ancia', 'ancora_mare', 'pincel_zared'].forEach((id) => { VA.ITENS[id].id = id; });

  // chefe: [como aparece na luta, já caiu na história?, o prêmio]
  const CHEFES = (P.CHEFES = {
    lobo_alfa: { re: /^Lobo-Alfa/, caiu: (f) => f.cap2 || f.c2 >= 9, de: 'Lobo-Alfa', rel: 'colar_alfa' },
    guardiao: { re: /^Guardião/, caiu: (f) => f.cap3 || f.c3 >= 7, de: 'Guardião de Pedra', rel: 'olho_pedra' },
    carrasco: { re: /Carrasco/, caiu: (f) => f.cap4 || f.c4 >= 5, de: 'Carrasco', rel: 'elo_corrente' },
    rei_ratos: { re: /^Rei dos Ratos/, caiu: (f) => f.a1rei || f.a1fim, de: 'Rei dos Ratos', rel: 'coroa_roida' },
    espantalho: { re: /Espantalho/, caiu: (f) => f.a2fim || f.a2 >= 4, de: 'Espantalho', arma: 'foice_trigal' },
    oco: { re: /^Cavaleiro Oco/, caiu: (f) => f.a2fim || f.a2 >= 14, de: 'Cavaleiro Oco', arma: 'espada_oca' },
    relojoeiro: { re: /^O Relojoeiro/, caiu: (f) => f.a3fim || f.a3 >= 7, de: 'O Relojoeiro', rel: 'minuto_extra' },
    dama: { re: /^A Dama/, caiu: (f) => f.a3fim || f.a3 >= 12, de: 'A Dama na Árvore', arma: 'machado_ancia' },
    mao: { re: /^A Mão do Mar/, caiu: (f) => f.a4fim || f.a4 >= 8, de: 'A Mão do Mar', arma: 'ancora_mare' },
    zared: { re: /^Zared, o Pintor/, caiu: (f) => f.a5fim || f.a5 >= 7, de: 'Zared, o Pintor', arma: 'pincel_zared' },
    ficaram: { re: /^Os Que Ficaram/, caiu: (f) => f.a6fim || f.a6 >= 8, de: 'Os Que Ficaram', rel: 'lamparina_vila' },
    sineiro: { re: /^Sineiro/, hist: 'templario', caiu: feitaH('templario'), de: 'Sineiro de Cinza', rel: 'sino_cinza' },
    fome: { re: /^Fome/, hist: 'paladina', caiu: feitaH('paladina'), de: 'Fome da Névoa', rel: 'luz_guardada' },
    drengr: { re: /^Drengr/, hist: 'barbaro', caiu: feitaH('barbaro'), de: 'Drengr', rel: 'garra_gelo', presente: true },
    lula: { re: /^Velha do Fundo/, hist: 'pirata', caiu: feitaH('pirata'), de: 'Velha do Fundo', arma: 'arpao_fundo' },
    eco: { re: /^Eco/, hist: 'anao', caiu: feitaH('anao'), de: 'Eco', rel: 'pedra_eco' },
  });
  // roupas que cada história dá (as peças estão em js/visual.js)
  const ROUPA = { templario: 'capa_brasa', paladina: 'armadura_aurora', barbaro: 'pele_gelo', pirata: 'chapeu_fundo', anao: 'elmo_cristal' };

  // missões secundárias: curto = o que aparece na Jornada · texto = o que está escrito no cartão
  const MISSOES = (P.MISSOES = {
    'Ervas para a Nana': { curto: 'poções mais baratas', nome: 'Amizade da Nana', tipo: 'Desconto', icone: 'pocao', texto: 'As poções custam menos na Nana, na Iara, na Mei e no Ivo.' },
    'O menino Pipo': { curto: 'Cachecol do Pipo (roupa)', nome: 'Cachecol do Pipo', tipo: 'Roupa para todos os heróis', roupa: 'cachecol_pipo', texto: 'O Pipo quer que você fique com ele. Vista no armário do quarto ou na loja de roupa.' },
    'Peixes-lua do Bento': { curto: 'receita de Peixe-lua', nome: 'Receita do Bento', tipo: 'Receita', icone: 'peixe_lua', texto: 'Agora dá para fazer Peixe-lua Assado com o Bastião, quando a cozinha da guilda estiver aberta.' },
    'Páginas da Isadora': { curto: '1 ponto de habilidade', nome: 'Páginas da Isadora', tipo: 'Habilidade', icone: 'livro_azul', texto: () => 'Ler as páginas ensinou uma coisa nova. Você ganhou 1 ponto de habilidade a mais.' + (HB.liberado() ? '' : ' Ele poderá ser usado depois do Prólogo.') },
    'Lanternas dos afogados': { curto: 'relíquia Lanterna Azul', rel: 'lanterna_azul' },
    'O pão da Dona Olga': { curto: 'receita de Caldo do Mar', nome: 'Receita da Dona Olga', tipo: 'Receita', icone: 'caldo', texto: 'Agora dá para fazer Caldo do Mar com o Bastião, quando a cozinha da guilda estiver aberta.' },
    'Um boneco sem nariz': { curto: 'Gorro do Boneco (roupa)', nome: 'Gorro do Boneco', tipo: 'Roupa para todos os heróis', roupa: 'gorro_boneco', texto: 'A Mila fez dois iguais: um para o boneco e um para você. Vista no armário do quarto ou na loja de roupa.' },
  });
  MISSOES['Cartas atrasadas'] = { curto: 'Boina de Carteiro (roupa)', nome: 'Boina de Carteiro', tipo: 'Roupa para todos os heróis', roupa: 'boina_carteiro', texto: 'O Baltazar tinha uma de reserva. Vista no armário do quarto ou na loja de roupa.' };
  MISSOES['Três garrafas'] = { curto: 'Chapéu da Capitã (roupa)', nome: 'Chapéu da Capitã', tipo: 'Roupa para todos os heróis', roupa: 'chapeu_capita', texto: 'A Dolores usou por vinte anos. Vista no armário do quarto ou numa loja de roupa.' };
  MISSOES['O gato da parede'] = { curto: 'Boina de Pintor (roupa)', nome: 'Boina de Pintor', tipo: 'Roupa para todos os heróis', roupa: 'boina_pintor', texto: 'A Amália achou no varal. Ninguém sabe de quem era. Vista no armário do quarto ou numa loja de roupa.' };
  MISSOES['Flores sem nome'] = { curto: 'Coroa de Flores (roupa)', nome: 'Coroa de Flores', tipo: 'Roupa para todos os heróis', roupa: 'coroa_flores6', texto: 'A Rubina trançou para você. Vista no armário do quarto ou numa loja de roupa.' };
  MISSOES['Um campo de verdade'] = { curto: 'relíquia Apito do Mestre', rel: 'apito_mestre' }; // js/campo.js
  const f0 = () => P.dono().flags || {};
  P.preco = (id, p) => (/^pocao/.test(id) && f0().q_ervas >= 2 ? Math.round(p * 0.8) : p);
  P.receitas = () => { const f = f0(); return [f.q_peixe >= 2 && ['Peixe-lua do Bento', 'peixe_lua'], f.q_pao >= 2 && ['Caldo do Mar da Olga', 'caldo_mar']].filter(Boolean); };
  P.textoMissao = (nome) => (MISSOES[nome] ? 'Prêmio: ' + MISSOES[nome].curto : '');

  // ==================== desenhos (16 x 16) ====================
  const ACO = ['#4c5878', '#7886a4', '#a8b6cc', '#d8e2ee', '#ffffff'], OURO = ['#7a4a1c', '#a86a24', '#d49a34', '#f0c454', '#fdeaa0'], COURO = ['#4a2a1e', '#6b4028', '#8c5a34', '#ad7a46'], GELO = ['#2c6484', '#5aa4c8', '#94d4ec', '#d0f4fc', '#ffffff'];
  const DESENHOS = {
    colar_alfa: (g) => { [[5, 1], [6, 0], [7, 0], [8, 0], [9, 0], [10, 1], [4, 2], [3, 3], [3, 4], [3, 5], [4, 6], [5, 7], [11, 2], [12, 3], [12, 4], [12, 5], [11, 6], [10, 7]].forEach(([x, y]) => { R(g, COURO[3], x, y); R(g, COURO[1], x, y + 1); }); R(g, OURO[2], 6, 7, 4, 2); R(g, OURO[4], 6, 7, 2, 1); [[6, 9, 4], [6, 10, 4], [6, 11, 3], [7, 12, 2], [7, 13, 1]].forEach(([x, y, w]) => { R(g, '#e4d8c0', x, y, w, 1); R(g, '#fffaf0', x, y); }); R(g, '#b09c80', 9, 9, 1, 2); },
    olho_pedra: (g) => { circulo(g, 8, 8, 6, '#6c7488'); circulo(g, 7, 7, 5, '#8f98ac'); circulo(g, 7, 6, 3, '#b4bccc'); [[4, 11], [12, 5], [11, 12]].forEach(([x, y]) => R(g, '#4c5468', x, y, 2, 1)); R(g, '#1c2438', 4, 7, 9, 3); R(g, '#1c2438', 6, 6, 5, 5); circulo(g, 8, 8, 2, '#48d8c8'); R(g, '#0c1a28', 8, 7, 1, 3); R(g, '#d4fff4', 7, 7); },
    elo_corrente: (g) => { const elo = (x, y, w, h) => { R(g, ACO[1], x, y, w, h); R(g, ACO[2], x, y, w, 1); R(g, ACO[2], x, y, 1, h); R(g, ACO[3], x + 1, y, 2, 1); R(g, ACO[0], x + w - 1, y + 1, 1, h - 1); g.clearRect(x + 2, y + 2, w - 4, h - 4); }; elo(2, 2, 8, 7); elo(6, 7, 8, 7); R(g, ACO[2], 6, 7, 2, 2); R(g, '#a02c3c', 12, 11, 2, 2); R(g, '#d0444c', 12, 11); },
    coroa_roida: (g) => { R(g, OURO[1], 2, 9, 12, 4); R(g, OURO[2], 2, 9, 12, 2); R(g, OURO[3], 2, 9, 7, 1); [[2, 5], [7, 3], [12, 6]].forEach(([x, y]) => { R(g, OURO[2], x, y, 2, 9 - y); R(g, OURO[4], x, y, 1, 9 - y); }); R(g, OURO[2], 4, 8); R(g, OURO[2], 11, 8); g.clearRect(9, 12, 3, 1); g.clearRect(10, 11, 1, 1); g.clearRect(4, 12, 1, 1); R(g, '#a02c3c', 7, 10, 2, 2); R(g, '#f08070', 7, 10); R(g, COURO[0], 2, 12, 2, 1); },
    sino_cinza: (g) => { R(g, '#5c5664', 7, 1, 2, 2); [[6, 3, 4], [5, 4, 6], [5, 5, 6], [4, 6, 8], [4, 7, 8], [4, 8, 8], [3, 9, 10], [3, 10, 10], [2, 11, 12]].forEach(([x, y, w]) => { R(g, '#8c8694', x, y, w, 1); R(g, '#bab4c0', x + 1, y, 2, 1); R(g, '#5c5664', x + w - 2, y, 2, 1); }); R(g, '#3c3644', 2, 12, 12, 1); R(g, '#ff9a3c', 7, 12, 2, 2); R(g, '#ffe08a', 7, 13); [[6, 8], [9, 6], [8, 10]].forEach(([x, y]) => R(g, '#ff7a2c', x, y)); },
    luz_guardada: (g) => { R(g, COURO[2], 6, 1, 4, 2); R(g, COURO[3], 6, 1, 2, 1); R(g, '#a8d0e4', 5, 3, 6, 1); [[4, 4, 8], [3, 5, 10], [3, 6, 10], [3, 7, 10], [3, 8, 10], [3, 9, 10], [3, 10, 10], [3, 11, 10], [4, 12, 8], [5, 13, 6]].forEach(([x, y, w]) => R(g, '#5c86a8', x, y, w, 1)); circulo(g, 8, 9, 3, '#ffd24c'); circulo(g, 8, 9, 2, '#fff0a0'); R(g, '#ffffff', 7, 8, 2, 2); [[8, 5], [4, 9], [11, 6], [11, 11]].forEach(([x, y]) => R(g, '#ffe88a', x, y)); R(g, '#e4f4fc', 4, 5, 1, 4); },
    garra_gelo: (g) => { [[2, 10, 9], [1, 11, 9], [1, 12, 9], [2, 13, 8]].forEach(([x, y, w], i) => { R(g, ['#c89a70', '#a8805a', '#80583a', '#5c3c26'][i], x, y, w, 1); }); [[2, 9], [5, 9], [8, 9]].forEach(([x, y]) => R(g, '#c89a70', x, y)); [[4, 9, 6], [5, 8, 6], [6, 7, 6], [8, 6, 5], [9, 5, 5], [10, 4, 4], [11, 3, 3], [11, 2, 3], [11, 1, 2], [10, 0, 2]].forEach(([x, y, w]) => { R(g, GELO[2], x, y, w, 1); R(g, GELO[4], x, y); R(g, GELO[3], x + 1, y); R(g, GELO[1], x + w - 1, y); }); },
    pedra_eco: (g) => { [[6, 2, 4], [4, 3, 8], [3, 4, 10], [2, 5, 12], [2, 6, 12], [2, 7, 12], [2, 8, 12], [2, 9, 12], [3, 10, 11], [3, 11, 10], [4, 12, 8], [6, 13, 4]].forEach(([x, y, w]) => { R(g, '#5a3c98', x, y, w, 1); R(g, '#8460c8', x, y, w - 3, 1); }); R(g, '#b494ec', 5, 3, 3, 1); R(g, '#b494ec', 3, 5, 1, 3); [[5, 1], [3, 2]].forEach(([r]) => { for (let a = 0; a < 40; a++) { const q = (a / 40) * 6.283; R(g, '#5ce8e0', Math.round(8 + Math.cos(q) * r) , Math.round(8 + Math.sin(q) * r * 0.8)); } }); R(g, '#d4fffa', 8, 8); },
    lanterna_azul: (g) => { linha(g, 6, 2, 10, 2, COURO[1]); R(g, COURO[2], 7, 1, 2, 1); R(g, COURO[1], 4, 3, 8, 2); R(g, COURO[3], 4, 3, 5, 1); R(g, '#1c3c74', 4, 5, 8, 7); R(g, '#4a90e0', 5, 5, 6, 7); R(g, '#94d4ff', 6, 6, 4, 5); R(g, '#ffffff', 7, 7, 2, 3); R(g, COURO[1], 4, 5, 1, 7); R(g, COURO[1], 11, 5, 1, 7); R(g, COURO[1], 3, 12, 10, 2); R(g, COURO[3], 3, 12, 6, 1); },
    apito_mestre: (g) => { [[2, 2, 3], [4, 3, 2], [5, 4, 2], [6, 5, 1]].forEach(([x, y, w]) => R(g, '#c8445a', x, y, w, 1)); R(g, OURO[1], 2, 6, 12, 4); R(g, OURO[3], 2, 6, 12, 2); R(g, OURO[4], 2, 6, 11, 1); circulo(g, 6, 10, 4, OURO[1]); circulo(g, 6, 9, 3, OURO[2]); circulo(g, 5, 9, 1, OURO[4]); R(g, '#3a2010', 8, 6, 2, 2); R(g, OURO[2], 13, 6, 1, 3); circulo(g, 7, 5, 1, '#d8e2ee'); },
    foice_trigal: (g) => { for (let k = 0; k < 11; k++) { R(g, COURO[3], 1 + k, 13 - k); R(g, COURO[1], 2 + k, 13 - k); } [[3, 11], [6, 8]].forEach(([x, y]) => { R(g, '#e8c860', x, y, 2, 1); }); [[4, 1, 5], [3, 2, 8], [2, 3, 3], [9, 2, 4], [1, 4, 2], [1, 5, 1]].forEach(([x, y, w]) => R(g, ACO[2], x, y, w, 1)); R(g, ACO[4], 4, 1, 4, 1); R(g, ACO[4], 2, 3, 1, 1); R(g, ACO[1], 5, 3, 6, 1); R(g, '#e8c860', 11, 3, 2, 2); R(g, '#a02c3c', 12, 4); },
    espada_oca: (g) => { for (let k = 0; k < 8; k++) { const x = 6 + k, y = 9 - k; R(g, ACO[4], x - 1, y); R(g, '#3a2c5c', x, y); R(g, ACO[1], x + 1, y); if (k % 3 === 1) R(g, '#c8a0ff', x, y); } R(g, ACO[4], 14, 1); for (let k = 0; k < 5; k++) { R(g, '#5a4c84', 3 + k, 8 + k); R(g, '#9478d4', 3 + k, 7 + k); } [[4, 11], [3, 12], [2, 13]].forEach(([x, y]) => { R(g, '#3a2c5c', x, y); R(g, '#6a5a9c', x, y - 1); }); R(g, '#c8a0ff', 1, 13, 2, 2); },
    arpao_fundo: (g) => { R(g, COURO[2], 1, 8, 9, 2); R(g, COURO[3], 1, 8, 9, 1); R(g, '#e4d8c0', 3, 8, 1, 2); R(g, '#e4d8c0', 6, 8, 1, 2); R(g, '#1c6a74', 1, 10, 3, 3); R(g, '#3ca8a8', 1, 10, 2, 1); R(g, ACO[2], 10, 8, 3, 2); R(g, ACO[4], 10, 8, 3, 1); R(g, ACO[3], 13, 7, 1, 4); R(g, ACO[4], 14, 8, 1, 2); R(g, ACO[1], 11, 6, 2, 1); R(g, ACO[1], 11, 11, 2, 1); [[4, 11], [5, 12], [7, 12], [8, 11], [9, 10]].forEach(([x, y]) => R(g, '#d8c090', x, y)); },
  };
  Object.assign(DESENHOS, {
    lamparina_vila: (g) => { linha(g, 5, 2, 11, 2, '#3a3444'); R(g, '#76727a', 7, 1, 3, 1); R(g, '#54505a', 4, 3, 9, 2); R(g, '#9a969a', 4, 3, 6, 1); R(g, '#7a4218', 4, 5, 9, 7); R(g, '#e0a04c', 5, 5, 7, 7); R(g, '#f4cc80', 6, 6, 5, 6); R(g, '#fff0c0', 7, 7, 3, 4); R(g, '#ffffff', 8, 8, 1, 2); R(g, '#54505a', 4, 5, 1, 7); R(g, '#54505a', 12, 5, 1, 7); R(g, '#3a3444', 3, 12, 11, 2); R(g, '#9a969a', 3, 12, 7, 1); R(g, '#f884b4', 12, 10, 2, 2); R(g, '#448c50', 13, 12, 1, 2); },
    minuto_extra: (g) => { circulo(g, 8, 9, 6, OURO[1]); circulo(g, 8, 9, 5, OURO[3]); circulo(g, 8, 9, 4, '#f8f0dc'); R(g, OURO[2], 7, 1, 2, 2); R(g, OURO[4], 7, 1); [[8, 6], [8, 12], [5, 9], [11, 9]].forEach(([x, y]) => R(g, '#5a4a3a', x, y)); linha(g, 8, 9, 5, 7, '#2a1c2c'); linha(g, 8, 9, 8, 6, '#2a1c2c'); [[2, 5], [1, 6], [1, 7], [2, 4], [3, 3], [4, 2]].forEach(([x, y]) => R(g, '#8ef0ff', x, y)); [[0, 5], [3, 6], [1, 8]].forEach(([x, y]) => R(g, '#d4ffff', x, y)); },
    machado_ancia: (g) => { for (let k = 0; k < 11; k++) { R(g, '#b0906c', 2 + k, 13 - k); R(g, '#6a4c3e', 3 + k, 13 - k); } [[7, 1, 4], [5, 2, 6], [4, 3, 7], [3, 4, 7], [3, 5, 6], [3, 6, 4], [4, 7, 2]].forEach(([x, y, w]) => { R(g, '#a0704a', x, y, w, 1); R(g, '#e0bc8c', x, y); R(g, '#c09264', x + 1, y); }); R(g, '#7e5236', 7, 4, 2, 2); R(g, '#70ac58', 12, 1, 3, 2); R(g, '#a8d070', 12, 1); R(g, '#448a4c', 13, 3, 2, 1); [[5, 9], [4, 11]].forEach(([x, y]) => R(g, '#84a44c', x, y, 2, 1)); },
    ancora_mare: (g) => { circulo(g, 8, 3, 2, ACO[1]); g.clearRect(8, 3, 1, 1); R(g, ACO[1], 7, 5, 3, 8); R(g, ACO[3], 7, 5, 1, 8); R(g, ACO[1], 4, 6, 9, 2); R(g, ACO[3], 4, 6, 9, 1); [[2, 10], [2, 11], [3, 12], [4, 13], [5, 14], [6, 14], [7, 14], [8, 14], [9, 14], [10, 14], [11, 14], [12, 13], [13, 12], [14, 11], [14, 10]].forEach(([x, y]) => { R(g, ACO[1], x, y - 1, 1, 2); R(g, ACO[2], x, y - 1); }); [[1, 9], [15, 9]].forEach(([x, y]) => R(g, ACO[4], x === 15 ? 14 : 1, y, 2, 1)); R(g, '#6cf0e0', 7, 9, 2, 2); R(g, '#e8fffc', 7, 9); },
  });
  DESENHOS.pincel_zared = (g) => { for (let k = 0; k < 8; k++) { R(g, COURO[3], 1 + k, 14 - k); R(g, COURO[1], 2 + k, 14 - k); } R(g, COURO[2], 1, 15); [[8, 6], [9, 7], [9, 5], [10, 6]].forEach(([x, y]) => R(g, OURO[3], x, y)); R(g, OURO[1], 10, 7); R(g, OURO[4], 8, 6); [[10, 4, 2], [10, 5, 3], [11, 3, 3], [11, 6, 1], [12, 2, 3], [13, 1, 2]].forEach(([x, y, w]) => R(g, '#e8dcc4', x, y, w, 1)); [[12, 2, 3], [13, 1, 3], [14, 0, 2], [12, 3, 3]].forEach(([x, y, w]) => R(g, '#c43c78', x, y, w, 1)); R(g, '#f48cb8', 13, 1); R(g, '#5ca0e4', 14, 4, 1, 2); R(g, '#face3e', 15, 2); };
  ['foice_trigal', 'espada_oca', 'arpao_fundo', 'machado_ancia', 'ancora_mare', 'pincel_zared'].forEach((id) => { VA.iconesArte[id] = DESENHOS[id]; });
  // fora de uso, a relíquia é um item da mochila ou do baú
  for (const id in RELIQUIAS) { const r = RELIQUIAS[id]; VA.ITENS[id] = { id, nome: r.nome, tipo: 'reliquia', icone: id, desc: r.faz + ' ' + r.desc }; VA.iconesArte[id] = DESENHOS[id]; }
  const figuras = {};
  P.figura = (id) => (figuras[id] = figuras[id] || obj(16, 16, DESENHOS[id])); // relíquias e armas de chefe
  const registrar = VA.registrarItens;
  VA.registrarItens = function (cena) {
    registrar(cena);
    cena.textures.addCanvas('arpao', obj(14, 7, (g) => { R(g, COURO[2], 1, 3, 8, 1); R(g, ACO[2], 9, 3, 2, 1); R(g, ACO[4], 10, 2, 2, 3); R(g, ACO[2], 9, 1, 2, 1); R(g, ACO[2], 9, 5, 2, 1); R(g, '#e4d8c0', 1, 3); }));
    cena.textures.addCanvas('pingo_tinta', obj(14, 9, (g) => { R(g, '#8e2438', 0, 4, 4, 1); R(g, '#c43c48', 2, 3, 6, 3); circulo(g, 9, 4, 3, '#c43c48'); circulo(g, 9, 4, 2, '#ec6a6a'); R(g, '#ffffff', 10, 3); R(g, '#face3e', 1, 2); R(g, '#5ca0e4', 3, 7); }));
    const o = document.createElement('canvas'); o.width = 18; o.height = 34; const g = o.getContext('2d');
    for (let y = 0; y < 34; y++) { const k = 1 - Math.pow(Math.abs(y - 16.5) / 17, 2), x = Math.round(3 + k * 11), w = Math.max(1, Math.round(k * 5)); R(g, 'rgba(148,120,212,.55)', x - w - 2, y, w + 2, 1); R(g, '#c8a0ff', x - w, y, w, 1); R(g, '#ffffff', x, y, 2, 1); }
    cena.textures.addCanvas('corte_longe', o);
  };
  const corAntes = VA.fx.corDe, RASTRO = { foice_trigal: 0xffe08a, espada_oca: 0xc8a0ff, machado_ancia: 0xa8d070, ancora_mare: 0x6cd8f0, pincel_zared: 0xf48cb8 };
  VA.fx.corDe = (it) => RASTRO[it.icone] || corAntes(it);

  // ==================== guardar e equipar ====================
  const garantir = (e) => { e.reliquias = e.reliquias || []; e.relUso = e.relUso || [null, null]; e.premios = e.premios || {}; e.premiosMissao = e.premiosMissao || {}; if (e.relClasse !== e.classe && Array.isArray(e.inv)) virarItem(e); return e; };
  // onde a relíquia está: { l: lista, i: posição, uso: true/false } ou null
  P.onde = function (e, id) {
    const u = (e.relUso || []).indexOf(id); if (u >= 0) return { l: e.relUso, i: u, uso: true };
    for (const l of [e.inv || [], ...Object.values(e.baus || {})]) { const i = l.findIndex((s) => s && s.id === id); if (i >= 0) return { l, i, uso: false }; }
    for (const l of [e.chao || [], e.perdidos || []]) { const i = l.findIndex((s) => s.id === id); if (i >= 0) return { l, i, uso: false, fora: true }; } // no chão ou no quadro da guilda (js/chao.js)
    return null;
  };
  // save de quando as relíquias não ocupavam espaço, ou herói trocado: as que não estão com o herói vão para o baú dele
  function virarItem(e) {
    const antigo = !e.relClasse; e.relClasse = e.classe; let n = 0; const meu = VA.bau.lista(e.classe, e);
    e.reliquias.forEach((id) => { const o = P.onde(e, id); if (!RELIQUIAS[id] || (o && (o.uso || o.fora || o.l === e.inv || o.l === meu))) return; if (o) o.l[o.i] = null; VA.bau.por(e, id); n++; });
    if (n && antigo) e.relAviso = n;
  }
  P.possuiItem = (e, id) => [...(e.inv || []), ...((e.baus || {})[e.classe] || [])].some((s) => s && s.id === id);
  // o prêmio deste chefe ainda não chegou? (a arma volta a esperar se o herói foi trocado e ela ficou para trás)
  const falta = (id) => { const e = garantir(P.dono()), c = CHEFES[id]; return !e.premios[id] || (!!c.arma && !e.principal && !P.possuiItem(e, c.arma)); };
  P.recebido = (id) => !!(CHEFES[id] && !falta(id));
  P.nome = (id) => { const c = CHEFES[id]; return c.rel ? RELIQUIAS[c.rel].nome : VA.ITENS[c.arma].nome; };
  P.pendentes = function () {
    if (!VA.estado || VA.estado.principal) return [];
    const f = f0(); return Object.keys(CHEFES).filter((id) => CHEFES[id].caiu(f) && falta(id));
  };
  P.ganharReliquia = (id) => { const e = garantir(P.dono()); if (!e.reliquias.includes(id)) e.reliquias.push(id);
    if (P.onde(e, id)) return;
    const i = (e.inv || []).findIndex((s) => !s); if (i >= 0) { e.inv[i] = { id, q: 1 }; return; }
    if (e === VA.estado) VA.chao.soltar(id); else VA.chao.guardar(e, id);
  };
  // entrega de verdade. Devolve false quando a arma não coube
  function receber(id) {
    const e = garantir(P.dono()), c = CHEFES[id];
    if (c.rel) P.ganharReliquia(c.rel);
    else if (!P.possuiItem(e, c.arma) && VA.inv.dar(c.arma) === false) return false;
    e.premios[id] = true; return true;
  }
  // relíquias só valem para o herói principal: nas lembranças dos outros heróis elas ficam de fora
  P.tem = (id) => { const e = VA.estado; return !!(e && !e.principal && e.relUso && e.relUso.includes(id)); };
  // põe ou tira. Com os 2 espaços cheios, sai a mais antiga, que fica no lugar da que entrou
  P.equipar = function (id) {
    if (VA.estado.principal) { VA.sfx('negado'); VA.ui.aviso('Relíquias não funcionam nas lembranças.'); return false; }
    const e = garantir(P.dono()), o = P.onde(e, id); if (!o) return false;
    if (o.uso) {
      const livre = e.inv.findIndex((s) => !s); if (livre < 0) { VA.sfx('negado'); VA.ui.aviso('Mochila cheia. Abra um espaço para tirar a relíquia.'); return false; }
      e.inv[livre] = { id, q: 1 }; e.relUso[o.i] = null;
    } else {
      const vaga = e.relUso.indexOf(null), sai = vaga < 0 ? e.relUso[0] : null;
      if (vaga >= 0) e.relUso[vaga] = id; else e.relUso = [e.relUso[1], id];
      if (o.fora) o.l.splice(o.i, 1, ...(sai ? [{ ...o.l[o.i], id: sai }] : [])); else o.l[o.i] = sai ? { id: sai, q: 1 } : null;
      if (!e.reliquias.includes(id)) e.reliquias.push(id);
    }
    VA.sfx(o.uso ? 'slot' : 'item'); VA.salvar(); VA.inv.render(); return !o.uso;
  };

  // ==================== o cartão do prêmio ====================
  let aoFechar = null, desenho = null, faiscas = [];
  function montar() {
    const d = document.createElement('div'); d.id = 'premio'; d.className = 'oculto';
    d.innerHTML = '<div class="pr-janela" role="dialog" aria-labelledby="pr-nome"><small id="pr-de"></small><canvas id="pr-cena" width="150" height="88"></canvas><h3 id="pr-nome"></h3><small id="pr-tipo"></small><p id="pr-faz"></p><p id="pr-desc"></p><div class="pr-botoes"><button id="pr-ok"></button><button id="pr-usar"></button></div></div>';
    document.body.appendChild(d);
  }
  function pintar(t) {
    if (!P.aberto) return; requestAnimationFrame(pintar);
    const cv = $('pr-cena'), g = cv.getContext('2d'), w = cv.width, h = cv.height, cx = w / 2, cy = h / 2 - 2; g.imageSmoothingEnabled = false;
    g.fillStyle = '#241a30'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(cx, cy); g.globalAlpha = 0.16; g.fillStyle = '#ffe08a'; g.rotate(t / 5200);
    for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(130, -14); g.lineTo(130, 14); g.fill(); } g.restore();
    if (faiscas.length < 16 && Math.random() < 0.3) faiscas.push({ x: cx + sorte(-46, 46), y: cy + 34, v: sorte(0.25, 0.6), n: sorte(50, 100) });
    faiscas = faiscas.filter((p) => (p.y -= p.v, --p.n > 0)); faiscas.forEach((p) => { g.fillStyle = `rgba(255, 224, 138, ${Math.min(0.9, p.n / 50)})`; g.fillRect(p.x | 0, p.y | 0, 1, 1); });
    g.fillStyle = 'rgba(0, 0, 0, .35)'; g.beginPath(); g.ellipse(cx, cy + 33, 20, 4, 0, 0, 7); g.fill();
    if (desenho) { const z = 3, y = Math.round(Math.sin(t / 420) * 2); g.drawImage(desenho, Math.round(cx - (desenho.width * z) / 2), Math.round(cy - (desenho.height * z) / 2) + y, desenho.width * z, desenho.height * z); }
  }
  // o: { de, nome, tipo, faz, desc, cv, usar: { t, fn }, ok }
  P.cartao = async function (o) {
    while (VA.ui.ocupado || P.aberto) await VA.esperar(120);
    return new Promise((res) => {
      aoFechar = res; P.aberto = true; VA.ui.ocupado = true; desenho = o.cv; faiscas = [];
      if (VA.cena && VA.cena.player && VA.cena.player.active) VA.cena.parar(VA.cena.player);
      $('pr-de').textContent = o.de; $('pr-nome').textContent = o.nome; $('pr-tipo').textContent = o.tipo; $('pr-faz').textContent = o.faz; $('pr-desc').textContent = o.desc || '';
      $('pr-ok').textContent = o.ok || 'Continuar'; $('pr-ok').onclick = () => fechar();
      const u = $('pr-usar'); u.classList.toggle('oculto', !o.usar); if (o.usar) { u.textContent = o.usar.t; u.onclick = () => { o.usar.fn(); fechar(); }; }
      $('premio').classList.remove('oculto'); P.abriuEm = performance.now(); VA.sfx('passo_feito'); requestAnimationFrame(pintar);
    });
  };
  function fechar() {
    if (!P.aberto) return;
    P.aberto = false; $('premio').classList.add('oculto'); VA.ui.ocupado = false; VA.ui.fechouEm = performance.now(); VA.inv.render(); VA.salvar();
    const r = aoFechar; aoFechar = null; if (r) r();
  }
  P.fechar = fechar;
  window.addEventListener('keydown', (e) => {
    if (!P.aberto) return;
    const k = e.key.toLowerCase(); e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat || performance.now() - P.abriuEm < 350) return; // a tecla do golpe não fecha o cartão sem querer
    if (k === 'escape' || k === 'e' || k === 'tab') fechar();
    else if ((k === 'enter' || k === ' ') && !document.querySelector('#premio .foco-ctl')) ($('pr-usar').classList.contains('oculto') ? $('pr-ok') : $('pr-usar')).click(); // sem escolher: vale o botão dourado
    else VA.controles.teclaJanela('premio', k);
  }, true);
  window.addEventListener('DOMContentLoaded', montar);

  function porNaMao(id) {
    const e = VA.estado, i = e.inv.findIndex((s) => s && s.id === id); if (i < 0) return;
    if (i < 8) e.sel = i; else { const a = e.inv[e.sel]; e.inv[e.sel] = e.inv[i]; e.inv[i] = a; }
  }
  const cartaoReliquia = (id, de, extra) => { const r = RELIQUIAS[id], e = garantir(P.dono()), cabe = e.relUso.includes(null), o = P.onde(e, id); if (o && o.fora && !VA.estado.principal) extra = extra || r.desc + ' Sua mochila está cheia: ela ficou no chão por 5 minutos.'; return { de, nome: r.nome, tipo: 'Relíquia', faz: r.faz, desc: extra || r.desc + (cabe ? '' : ' Você já usa 2 relíquias. Para trocar, abra a aba Personagem.'), cv: P.figura(id), ok: 'Guardar', usar: cabe ? { t: 'Usar agora', fn: () => P.equipar(id) } : null }; };
  const cartaoArma = (id, de, extra) => { const it = VA.ITENS[id]; return { de, nome: it.nome, tipo: `Arma ${it.estilo === 'distancia' ? 'de longe' : 'de perto'} · dano ${HB.textoDano(it)}`, faz: it.especial, desc: extra || it.desc, cv: P.figura(id), ok: 'Guardar', usar: { t: 'Pôr na mão', fn: () => porNaMao(id) } }; };
  // entrega o prêmio de um chefe e mostra o cartão
  P.entregar = async function (id) {
    const c = CHEFES[id], de = c.presente ? 'Presente do ' + c.de : 'Prêmio: ' + c.de, fazer = c.rel ? cartaoReliquia : cartaoArma, qual = c.rel || c.arma;
    if (VA.estado.principal) return P.cartao({ ...fazer(qual, de, 'Vai estar com o seu herói quando esta história terminar.'), ok: 'Continuar', usar: null });
    const coube = receber(id); VA.salvar();
    if (!coube) return P.cartao({ ...fazer(qual, de, 'Sua mochila está cheia. Ela fica guardada no quadro da guilda até você buscar.'), ok: 'Continuar', usar: null });
    return P.cartao(fazer(qual, de));
  };

  // ==================== o prêmio cai no chão ====================
  const treino = (cena) => cena.mapaId === 'treino' || !!(cena.def && cena.def.teste);
  // chamado quando qualquer inimigo cai (js/combate.js)
  P.caiu = function (cena, a) {
    if (treino(cena) || a.clone) return;
    if (a.chefe) { const id = Object.keys(CHEFES).find((k) => CHEFES[k].re.test(a.nome || '')); if (id) cena.premioDe = { id, x: a.x, y: a.y }; return; }
    if (a.ultimo !== 'grupo' && a.xp && !a.invocado) achado(cena, a);
  };
  function lugarLivre(cena, x, y) {
    const cabe = VA.lutas34.kit.cabe, p = cena.player;
    for (let r = 0; r <= 90; r += 15) for (let i = 0; i < (r ? 8 : 1); i++) { const q = Math.atan2(p.y - y, p.x - x) + (i * Math.PI) / 4, X = x + Math.cos(q) * r, Y = y + Math.sin(q) * r * 0.8; if (cabe(cena, X, Y)) return { x: X, y: Y }; }
    return { x: p.x, y: p.y };
  }
  // termina quando o cartão fecha. Sem "d", solta o prêmio do chefe que acabou de cair
  P.soltar = async function (cena, d) {
    const dado = d || cena.premioDe; cena.premioDe = null;
    if (!dado || treino(cena) || (!d && CHEFES[dado.id].presente) || !falta(dado.id)) return;
    if (!cena.orbesXp) VA.xp.iniciar(cena); // o brilho é o mesmo do XP
    const c = CHEFES[dado.id], alvo = lugarLivre(cena, dado.x, dado.y), p = cena.player, tex = 'icone_' + (c.rel || c.arma);
    const sombra = cena.add.ellipse(dado.x, dado.y, 14, 5, 0x000000, 0.35).setDepth(0.7), luz = cena.add.image(dado.x, dado.y - 8, 'xp_brilho').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffe08a).setScale(2.6).setAlpha(0), im = cena.add.image(dado.x, dado.y - 14, tex).setDepth(alvo.y + 1);
    const brilho = cena.add.particles(0, 0, 'particula', { speedY: { min: -26, max: -10 }, speedX: { min: -7, max: 7 }, lifespan: { min: 500, max: 1000 }, scale: { start: 1, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0xffe08a, 0xffffff, 0xf0c454], frequency: 90 }).setDepth(alvo.y + 2);
    const s = { t: 0, x: dado.x, y: dado.y, alto: 14, est: 'cai' }; VA.sfx('brilho');
    const pegou = await new Promise((res) => {
      const fim = (v) => { cena.events.off('update', passo); cena.events.off('shutdown', saiu); res(v); }, saiu = () => fim(false);
      const passo = (_, dt) => {
        s.t += dt;
        if (s.est === 'cai') { const k = Math.min(1, s.t / 620); s.x = dado.x + (alvo.x - dado.x) * k; s.y = dado.y + (alvo.y - dado.y) * k; s.alto = 4 + Math.abs(Math.sin(k * Math.PI)) * 30 + (1 - k) * 10; if (k >= 1) { s.est = 'chao'; s.t = 0; VA.sfx('item', { vol: 0.6 }); } }
        else if (s.est === 'chao') { s.alto = 6 + Math.sin(s.t / 260) * 2; const perto = Math.hypot(p.x - s.x, p.y - s.y) < 26; if (s.t > (cena.travado ? 900 : perto ? 350 : 6000)) { s.est = 'voa'; s.t = 0; } }
        else { const k = Math.min(1, dt / 90); s.x += (p.x - s.x) * k; s.y += (p.y - s.y) * k; s.alto += (12 - s.alto) * k; if (Math.hypot(p.x - s.x, p.y - s.y) < 5 || s.t > 1500) return fim(true); }
        im.setPosition(Math.round(s.x), Math.round(s.y - s.alto)).setDepth(s.y + 1); sombra.setPosition(s.x, s.y); luz.setPosition(s.x, s.y - s.alto).setDepth(s.y).setAlpha(0.4 + Math.sin(cena.time.now / 220) * 0.12); brilho.setPosition(s.x, s.y - s.alto);
      };
      cena.events.on('update', passo); cena.events.once('shutdown', saiu);
    });
    if (!pegou) { if (!VA.estado.principal && receber(dado.id)) VA.ui.aviso('Recebeu: ' + P.nome(dado.id)); return; } // saiu do lugar antes de pegar
    im.destroy(); sombra.destroy(); luz.destroy(); brilho.stop(); cena.time.delayedCall(1100, () => brilho.destroy()); cena.parar(p);
    await P.entregar(dado.id);
  };

  // ---------- inimigos comuns: às vezes, um pouco de ouro ou comida ----------
  const COMIDA = ['pao', 'salame', 'carne', 'cerveja'];
  function achado(cena, a) {
    const s = Math.random() * 100 - HB.valor('sorte') * 0.4, tipo = s < 8 ? 'comida' : s < 30 ? 'ouro' : null; if (!tipo) return;
    const id = tipo === 'comida' ? COMIDA[(Math.random() * COMIDA.length) | 0] : null, q = 2 + ((Math.random() * 4) | 0), alvo = lugarLivre(cena, a.x, a.y);
    const im = cena.add.image(a.x, a.y - 10, id ? 'icone_' + VA.ITENS[id].icone : 'moeda_chao').setScale(id ? 0.8 : 1).setDepth(alvo.y);
    (cena.achados = (cena.achados || []).filter((o) => o.im.active)).push({ im, id, q, x: a.x, y: a.y, x0: a.x, y0: a.y, alvo, t: 0, est: 0 });
  }
  function moverAchados(c, dt) {
    if (!c.achados || !c.achados.length) return; const p = c.player;
    for (const o of c.achados) {
      if (!o.im.active) { o.fora = true; continue; }
      o.t += dt; let alto = 4 + Math.sin(o.t / 240) * 1.2;
      if (o.est === 0) { const k = Math.min(1, o.t / 420); o.x = o.x0 + (o.alvo.x - o.x0) * k; o.y = o.y0 + (o.alvo.y - o.y0) * k; alto = 4 + Math.sin(k * Math.PI) * 16; if (k >= 1) { o.est = 1; o.t = 0; } }
      else if (o.est === 1) { if (Math.hypot(p.x - o.x, p.y - o.y) < 30 || o.t > 5000) o.est = 2; }
      else { const k = Math.min(1, dt / 100); o.x += (p.x - o.x) * k; o.y += (p.y - o.y) * k; alto = 9; if (Math.hypot(p.x - o.x, p.y - o.y) < 6) { pegar(c, o); continue; } }
      o.im.setPosition(Math.round(o.x), Math.round(o.y - alto)).setDepth(o.y);
    }
    c.achados = c.achados.filter((o) => !o.fora);
  }
  function pegar(c, o) {
    const e = VA.estado; o.fora = true; o.im.destroy();
    if (o.id && VA.inv.dar(o.id) !== false) { C.flutuarNoJogador(VA.ITENS[o.id].nome, '#ffe0a0'); return; }
    e.ouro += o.q; VA.sfx('moeda', { vol: 0.5 }); C.flutuarNoJogador('+' + o.q + ' ouro', '#ffd968'); VA.ui.atualizarHud(e, c.def.nome);
  }
  const registrar2 = VA.registrarItens;
  VA.registrarItens = function (cena) { registrar2(cena); cena.textures.addCanvas('moeda_chao', obj(9, 9, (g) => { circulo(g, 4, 4, 3, OURO[2]); circulo(g, 4, 4, 2, OURO[3]); R(g, OURO[4], 3, 2, 2, 1); R(g, OURO[1], 4, 4, 1, 2); })); };

  // ==================== poderes durante a luta ====================
  const NEVOA = /Névoa|Lobo|Sombra|Afogado|Espectro|Encapuzado/;
  P.noGolpe = (a) => (P.tem('lanterna_azul') && (a.sombra || a.lobo || NEVOA.test(a.nome || '')) ? 1.2 : 1);
  P.defesa = (a) => (a.chefe && P.tem('olho_pedra') ? 0.86 : 1);
  P.comida = () => (P.tem('coroa_roida') ? 1.25 : 1);
  P.ecoa = () => P.tem('pedra_eco') && Math.random() < 0.22;
  // Elo da Corrente: devolve o dano que sobra
  P.segurar = function (c, dano) {
    const e = VA.estado; if (P.tem('lamparina_vila') && dano > 1 && c.time.now > (c.lampada6 || 0)) { c.lampada6 = c.time.now + 12000; dano = Math.max(1, Math.round(dano / 2)); VA.sfx('brilho', { vol: 0.4 }); const l = c.add.image(c.player.x, c.player.y - 12, 'luz').setTint(0xffd878).setBlendMode('ADD').setAlpha(0.9).setScale(0.4).setDepth(900002); c.tweens.add({ targets: l, scale: 1.1, alpha: 0, duration: 520, onComplete: () => l.destroy() }); }
    if (dano < e.pv || e.pv <= 1 || c.eloUsado || !P.tem('elo_corrente')) return dano;
    c.eloUsado = true; c.protegido34 = c.time.now + 1300; VA.sfx('escudo'); setTimeout(() => C.flutuarNoJogador('O elo segurou!', '#ffd968'), 160); return e.pv - 1;
  };
  // Um Minuto a Mais: volta para onde você estava, com parte da vida
  P.volta = function (c, dano) {
    const e = VA.estado; if (dano < e.pv || e.pv <= 0 || c.voltouUsado || !P.tem('minuto_extra')) return false;
    c.voltouUsado = true; c.protegido34 = c.time.now + 1800; const p = c.player, l = c.passado || [], q = l.find((o) => VA.lutas34.kit.cabe(c, o.x, o.y)), x0 = p.x, y0 = p.y; e.pv = Math.max(e.pv, Math.round(e.pvMax * 0.4)); VA.sfx('sino', { f: 523 }); VA.sfx('surgir', { vol: 0.5 }); c.cameras.main.flash(300, 170, 220, 255);
    if (q) { p.setPosition(q.x, q.y); p.body.reset(q.x, q.y); for (let i = 0; i < 6; i++) { const o = c.add.image(x0 + ((q.x - x0) * i) / 5, y0 - 12 + ((q.y - y0) * i) / 5, 'luz').setTint(0x8ef0ff).setBlendMode('ADD').setScale(0.28).setDepth(900001); c.tweens.add({ targets: o, alpha: 0, duration: 260 + i * 110, onComplete: () => o.destroy() }); } }
    C.flutuarNoJogador('O tempo voltou!', '#8ef0ff'); VA.ui.atualizarHud(e, c.def.nome); return true;
  };
  // Machado da Anciã: raízes que prendem e curam
  P.raiz = function (c, it) {
    c.raizN = (c.raizN || 0) + 1; if (c.raizN < it.raiz) return; c.raizN = 0; const p = c.player, e = VA.estado; VA.sfx('ranger', { vol: 0.5 }); if (e.pv < e.pvMax) HB.curar(Math.max(1, Math.round(e.pvMax * 0.03)), '#a8e08a');
    const g = c.add.graphics().setDepth(2), s = { k: 0 }; c.tweens.add({ targets: s, k: 1, duration: 260, onUpdate: () => { g.clear(); for (let i = 0; i < 9; i++) { const a = i * 0.698, w = i % 2 ? 0x8c6a50 : 0x6a4c3e; let x = p.x, y = p.y; for (let r = 0; r < 62 * s.k; r += 7) { const q = a + Math.sin(r / 9 + i) * 0.22, X = p.x + Math.cos(q) * r, Y = p.y + Math.sin(q) * r * 0.7; g.lineStyle(3 - r / 31, w, 1).lineBetween(x, y, X, Y); x = X; y = Y; } } }, onComplete: () => c.tweens.add({ targets: g, alpha: 0, duration: 700, onComplete: () => g.destroy() }) });
    c.alvos.forEach((a) => { if (!a.inimigo || a.chefe || a.quebrado || Math.hypot(a.x - p.x, a.y - p.y) > 66) return; a.presoAte = c.time.now + 1700; C.flutuar(c, a.x, a.cy - 24, 'Preso!', '#a8d070'); });
  };
  // Pincel do Zared: a tinta espirra e acerta quem está em volta do alvo
  P.tinta = function (c, a, it) {
    c.tintaN = (c.tintaN || 0) + 1; if (c.tintaN < it.tinta) return; c.tintaN = 0; const cores = [0xd63a42, 0xface3e, 0x3064c4, 0x7c40b4]; VA.sfx('pingo', { vol: 0.7 }); VA.sfx('borbulha', { vol: 0.5 });
    const g = c.add.graphics().setDepth(1.5); for (let i = 0; i < 12; i++) { const w = i * 0.524, r = 20 + ((i * 17) % 34); g.fillStyle(cores[i % 4], 0.85).fillEllipse(a.x + Math.cos(w) * r, a.y + Math.sin(w) * r * 0.6, 12 + (i % 3) * 5, 8 + (i % 3) * 3); } c.tweens.add({ targets: g, alpha: 0, delay: 400, duration: 700, onComplete: () => g.destroy() });
    const p = c.add.particles(a.x, a.cy, 'particula', { speed: { min: 50, max: 160 }, gravityY: 260, lifespan: 600, scale: { start: 2.2, end: 0.4 }, tint: cores, emitting: false }).setDepth(900002); p.explode(20); c.time.delayedCall(800, () => p.destroy());
    const sub = { ...it, dano: it.dano * 0.45, tinta: 0, longe: true }; c.alvos.slice().forEach((o) => { if (o === a || !o.inimigo || o.quebrado || Math.hypot(o.x - a.x, o.y - a.y) > 78) return; C.acertar(c, o, sub); });
  };
  // Âncora da Maré: a onda que empurra
  P.mare = function (c, it) {
    c.mareN = (c.mareN || 0) + 1; if (c.mareN < it.mare) return; c.mareN = 0; const p = c.player; VA.sfx('onda', { vol: 0.7 }); c.cameras.main.shake(140, 0.003); [0, 110, 220].forEach((d, i) => { const o = c.add.ellipse(p.x, p.y, 24, 16).setStrokeStyle(4 - i, [0xeefaff, 0x8cd8f0, 0x3c94d0][i], 0.95).setDepth(2.2); c.tweens.add({ targets: o, scaleX: 6.4, scaleY: 6.4, alpha: 0, delay: d, duration: 520, ease: 'Quad.easeOut', onComplete: () => o.destroy() }); });
    c.alvos.forEach((a) => { const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy) || 1; if (!a.inimigo || a.chefe || a.quebrado || d > 84) return; a.presoAte = c.time.now + 1300; C.flutuar(c, a.x, a.cy - 24, 'Tonto!', '#8cd8f0'); const x0 = a.x, y0 = a.y, meio = a.y - a.cy, s = { k: 0 }; c.tweens.add({ targets: s, k: 1, duration: 300, ease: 'Quad.easeOut', onUpdate: () => { if (a.quebrado) return; const X = x0 + (dx / d) * 46 * s.k, Y = y0 + (dy / d) * 46 * s.k; if (VA.lutas34.kit.cabe(c, X, Y)) { a.x = X; a.y = Y; a.cy = Y - meio; if (a.img.active) a.img.setPosition(X, Y); } } }); });
  };
  // o herói acertou alguém
  P.acertou = function (c, a, it) {
    if (P.tem('colar_alfa') && !it.longe) {
      const t = c.time.now; c.ritmoN = t - (c.ritmoEm || -9999) < 2400 ? (c.ritmoN || 1) + 1 : 1; c.ritmoEm = t;
      if (c.ritmoN > 1) { const e = VA.estado; e.estamina = Math.min(100, e.estamina + 3); if (c.ritmoN === 2) C.flutuarNoJogador('Ritmo!', '#a8e08a'); }
    }
    if (it.puxa && a.inimigo && !a.chefe && !a.quebrado) puxar(c, a); if (it.tinta && a.inimigo) P.tinta(c, a, it);
  };
  function puxar(c, a) { // Arpão do Fundo
    const p = c.player, dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy); if (d < 34) return;
    const s = { k: 0 }, x0 = a.x, y0 = a.y, n = d - 26, corda = c.add.graphics().setDepth(900000), meio = a.y - a.cy; a.presoAte = c.time.now + 650; VA.sfx('estocada', { vol: 0.5 });
    c.tweens.add({ targets: s, k: 1, duration: 260, ease: 'Quad.easeOut',
      onUpdate: () => { if (a.quebrado) return; const X = x0 - (dx / d) * n * s.k, Y = y0 - (dy / d) * n * s.k; if (VA.lutas34.kit.cabe(c, X, Y)) { a.x = X; a.y = Y; a.cy = Y - meio; if (a.img.active) a.img.setPosition(X, Y); } corda.clear().lineStyle(1, 0xd8c090, 1).lineBetween(p.x, p.y - 12, a.x, a.cy); },
      onComplete: () => corda.destroy() });
  }
  // Foice do Trigal: o corte dá a volta inteira
  P.giro = function (c) {
    const p = c.player, s = { a: 0 }, im = c.add.image(p.x, p.y - 9, 'corte').setDepth(900003).setTint(0xffe08a).setAlpha(0.9).setScale(1.7);
    c.tweens.add({ targets: s, a: Math.PI * 2, duration: 240, onUpdate: () => im.setPosition(p.x + Math.cos(s.a) * 8, p.y - 9 + Math.sin(s.a) * 7).setRotation(s.a), onComplete: () => c.tweens.add({ targets: im, alpha: 0, duration: 90, onComplete: () => im.destroy() }) });
  };
  // Espada Oca: depois de 5 golpes certeiros, um corte que atravessa todo mundo
  P.onda = function (c, it, x, y) {
    c.ocaN = (c.ocaN || 0) + 1; if (c.ocaN < it.onda) return; c.ocaN = 0;
    const [vx, vy] = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[c.player.dir], spr = c.add.image(x, y, 'corte_longe').setRotation(Math.atan2(vy, vx)).setDepth(y + 20).setBlendMode(Phaser.BlendModes.ADD);
    VA.sfx('sombrio', { vol: 0.35 }); VA.sfx('balanco'); c.projeteis.push({ spr, vx: vx * 250, vy: vy * 250, resta: 190, it: { ...it, dano: it.dano * 0.7, onda: 0, longe: true }, fura: new Set() });
  };
  // todo quadro (js/habilidades.js)
  P.quadro = function (c, dt) {
    const e = VA.estado; moverAchados(c, dt); VA.chao.quadro(c, dt); if (e.principal || !e.relUso) return;
    const p = c.player, luta = (c.luta34 && !c.luta34.fim) || c.alvos.some((a) => a.inimigo && !a.quebrado && Math.hypot(a.x - p.x, a.y - p.y) < 230);
    if (!luta) { c.foraDaLuta = (c.foraDaLuta || 0) + dt; if (c.foraDaLuta > 4000) c.eloUsado = c.sinoUsado = c.voltouUsado = false; c.luzT = 0; c.passado = []; return; }
    if (P.tem('minuto_extra')) { c.passT = (c.passT || 0) + dt; if (c.passT > 500) { c.passT = 0; (c.passado = c.passado || []).push({ x: p.x, y: p.y }); if (c.passado.length > 7) c.passado.shift(); } }
    c.foraDaLuta = 0; if (e.pv <= 0 || VA.ui.ocupado || c.travado) return;
    if (P.tem('luz_guardada') && e.pv < e.pvMax) { c.luzT = (c.luzT || 0) + dt; if (c.luzT > 3200) { c.luzT = 0; HB.curar(Math.max(1, Math.round(e.pvMax * 0.012)), '#ffe88a'); } }
    if (P.tem('sino_cinza') && !c.sinoUsado && e.pv <= e.pvMax * 0.3) {
      c.sinoUsado = true; VA.sfx('sino'); VA.sfx('sino', { f: 196, vol: 0.5 }); c.cameras.main.shake(200, 0.003); C.flutuarNoJogador('Blém!', '#ffb45c');
      const o = c.add.circle(p.x, p.y - 8, 12).setStrokeStyle(2, 0xffb45c, 0.9).setDepth(900001); c.tweens.add({ targets: o, scale: 13, alpha: 0, duration: 620, onComplete: () => o.destroy() });
      c.alvos.forEach((a) => { if (!a.inimigo || a.quebrado || Math.hypot(a.x - p.x, a.y - p.y) > 180) return; a.presoAte = c.time.now + (a.chefe ? 1500 : 2600); C.flutuar(c, a.x, a.cy - 24, 'Tonto!', '#ffe08a'); });
    }
  };

  // ==================== quadro da guilda, histórias e missões ====================
  const mural = H.falas.g_mural;
  H.falas.g_mural = async function (cena) {
    const l = P.pendentes();
    if (l.length) {
      await VA.ui.falar([l.length > 1 ? `Presos no quadro, há ${l.length} pacotes com o seu nome. "Achado no lugar da luta", diz o bilhete.` : 'Preso no quadro, há um pacote com o seu nome. "Achado no lugar da luta", diz o bilhete.']);
      for (const id of l) { await P.entregar(id); if (falta(id)) break; }
    }
    return mural(cena);
  };
  const HP = VA.historias, terminar = HP.terminar;
  HP.terminar = async function () {
    const a = HP.ativa(), id = a && a.id, boss = Object.keys(CHEFES).find((k) => CHEFES[k].hist === id), nova = id && !(P.dono().flags || {})['hp_' + id];
    await terminar();
    if (!id || VA.estado.principal) return;
    if (boss && falta(boss)) VA.ui.aviso(receber(boss) ? 'Recebeu: ' + P.nome(boss) + (CHEFES[boss].rel ? '. Está na aba Personagem.' : '') : 'Mochila cheia: ' + P.nome(boss) + ' espera no quadro da guilda');
    if (nova) VA.ui.aviso(`Roupa nova de ${VA.CLASSES[id].curto}: ${VA.visual.ITENS[ROUPA[id]].nome}. Está no armário do quarto.`);
    VA.inv.render(); VA.salvar();
  };
  VA.missoes.alertas.push(() => { const n = P.pendentes().length; return n ? [{ t: n > 1 ? `Há ${n} prêmios seus no quadro da guilda` : 'Há um prêmio seu no quadro da guilda' }] : []; });

  // a missão acabou e a conversa também: mostra o prêmio dela
  let mostrando = false, avisada = null;
  async function olhar() {
    const c = VA.cena, e = VA.estado;
    if (mostrando || !VA.jogo || !e || e.principal || !c || !c.player || !c.player.active || c.emCena || c.travado || c.saindo || c.lutando || VA.ui.ocupado || (c.def && c.def.teste) || performance.now() - (VA.ui.fechouEm || 0) < 500) return;
    garantir(e); if (e.relAviso) { VA.ui.aviso(e.relAviso > 1 ? 'Relíquias agora ocupam espaço. As que você não usa foram para o seu baú.' : 'Relíquias agora ocupam espaço. A que você não usa foi para o seu baú.'); delete e.relAviso; VA.salvar(); }
    const f = e.flags || {}, novas = Object.keys(MISSOES).filter((n) => !e.premiosMissao[n] && VA.missoes.PEDIDOS[n][1](f));
    if (avisada !== c) { avisada = c; if (c.mapaId === 'guilda' && P.pendentes().length) VA.ui.aviso(P.pendentes().length > 1 ? 'Há prêmios seus no quadro da guilda.' : 'Há um prêmio seu no quadro da guilda.'); }
    if (!novas.length) return;
    mostrando = true;
    try {
      const muitas = novas.length > 2; // save de antes desta versão: não abre um cartão atrás do outro
      for (const n of novas) {
        const m = MISSOES[n]; e.premiosMissao[n] = true; if (m.rel) P.ganharReliquia(m.rel); VA.salvar(); if (muitas) continue;
        const de = 'Missão feita: ' + n;
        await P.cartao(m.rel ? cartaoReliquia(m.rel, de) : { de, nome: m.nome, tipo: m.tipo, faz: typeof m.texto === 'function' ? m.texto() : m.texto, desc: m.roupa ? VA.visual.ITENS[m.roupa].desc : '', cv: m.roupa ? VA.visual.figura(e.classe, VA.visual.ITENS[m.roupa].lugar, m.roupa) : VA.construirItens().icones[m.icone] });
      }
      if (muitas) VA.ui.aviso('As missões que você já fez ganharam prêmios. Veja em Concluídas, na aba Jornada.');
      HB.selo();
    } finally { mostrando = false; }
  }
  setInterval(() => { olhar().catch((er) => { mostrando = false; console.error(er); }); }, 600);

  // ==================== aba Personagem: os 2 espaços ====================
  P.desenharAba = function () {
    const cx = $('inv-reliquias'); if (!cx) return; const e = garantir(P.dono()), memoria = !!VA.estado.principal; cx.textContent = '';
    const det = (id) => { if (!id) return; const r = RELIQUIAS[id]; $('inv-rel-dica').textContent = `${r.nome}: ${r.faz}`; const el = $('inv-detalhe'), usa = e.relUso.includes(id); VA.inv.foco = null; el.innerHTML = `<div class="det"><canvas width="16" height="16"></canvas><div><h5>${r.nome}<small>Relíquia</small></h5><div class="det-linhas"><span>${r.faz}</span></div></div><i></i><p>${r.desc} ${memoria ? 'Relíquias não funcionam nas lembranças.' : usa ? 'Clique para tirar.' : 'Clique para usar.'}</p></div>`; el.querySelector('canvas').getContext('2d').drawImage(P.figura(id), 0, 0); };
    const botao = (id, espaco) => {
      const b = document.createElement('button'), cv = document.createElement('canvas'), s = document.createElement('span'); cv.width = cv.height = 16; if (id) cv.getContext('2d').drawImage(P.figura(id), 0, 0);
      b.className = 'reliquia' + (espaco ? ' usa' : '') + (id ? '' : ' vazia'); b.dataset.r = id || ''; s.textContent = id ? RELIQUIAS[id].nome : 'Espaço livre'; if (espaco && id) { const m = document.createElement('small'); m.textContent = 'Usando'; s.append(m); } b.append(cv); if (espaco) b.append(s); else { b.title = RELIQUIAS[id].nome; b.setAttribute('aria-label', RELIQUIAS[id].nome); }
      b.onmouseenter = b.onfocus = () => det(id);
      b.onclick = () => { if (!id) return; if (memoria) { VA.sfx('negado'); det(id); return; } P.equipar(id); det(id); const n = cx.querySelector(`[data-r="${id}"]`); if (n) VA.controles.refocar(n); };
      return b;
    };
    e.relUso.forEach((id) => cx.append(botao(id, true)));
    const naMochila = e.inv.filter((s) => s && RELIQUIAS[s.id]).map((s) => s.id), noBau = e.reliquias.filter((id) => { const o = P.onde(e, id); return o && !o.uso && !o.fora && o.l !== e.inv; }).length;
    $('inv-rel-dica').textContent = !e.reliquias.length ? 'os chefes deixam quando caem' : memoria ? 'não funcionam nas lembranças' : (naMochila.length ? 'até 2 em uso. As outras estão no inventário' : 'até 2 em uso') + (noBau > 0 ? ` · ${noBau} no baú` : '');
  };
})();
