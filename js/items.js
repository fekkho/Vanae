// Lagoa Poucas Bolas — itens da loja.
// Para adicionar um item basta incluir um objeto em ITEMS. preco 0 = já vem com o jogador.
// Varas:  zona   = multiplica a zona verde        puxada = multiplica a velocidade do progresso
//         fuga   = multiplica a perda de progresso (menor = melhor)
//         sorte  = multiplica a chance de raros, épicos e lendários

const SLOTS = [
  { id: 'vara',   nome: 'Varas' },
  { id: 'chapeu', nome: 'Chapéus' },
  { id: 'casaco', nome: 'Casacos' },
  { id: 'calca',  nome: 'Calças' },
  { id: 'barba',  nome: 'Barba' },
  { id: 'pele',   nome: 'Pele' },
];

const ITEMS = [
  // varas
  { id: 'vara_bambu', slot: 'vara', nome: 'Vara de bambu', preco: 0, desc: 'Simples e honesta. Foi do seu avô.',
    zona: 1, puxada: 1, fuga: 1, sorte: 1, cor: '#8a6f42', cabo: '#4a3826' },
  { id: 'vara_fibra', slot: 'vara', nome: 'Vara de fibra', preco: 800, desc: 'Leve e flexível. Perdoa pequenos erros.',
    zona: 1.1, puxada: 1, fuga: 1, sorte: 1, cor: '#5f7f8c', cabo: '#2a2420' },
  { id: 'vara_carbono', slot: 'vara', nome: 'Vara de carbono', preco: 2500, desc: 'Responde rápido e cansa o peixe antes.',
    zona: 1.15, puxada: 1.12, fuga: 1, sorte: 1, cor: '#2c3034', cabo: '#8f3a2c' },
  { id: 'vara_rio', slot: 'vara', nome: 'Vara de rio bravo', preco: 7000, desc: 'Feita para peixe grande em água funda.',
    zona: 1.2, puxada: 1.2, fuga: 0.85, sorte: 1.1, cor: '#8f3a2c', cabo: '#1f2a33' },
  { id: 'vara_rei', slot: 'vara', nome: 'Vara do Rei', preco: 18000, desc: 'Dizem que o Rei Bolota a reconhece de longe.',
    zona: 1.28, puxada: 1.28, fuga: 0.75, sorte: 1.3, cor: '#d9ac3e', cabo: '#5a3d1a', brilho: true },

  // chapéus
  { id: 'chapeu_bone',    slot: 'chapeu', nome: 'Boné verde',         preco: 0,    tipo: 'bone',    cor: '#3a3f33', cor2: '#2d3128' },
  { id: 'chapeu_nenhum',  slot: 'chapeu', nome: 'Sem chapéu',         preco: 0,    tipo: 'nenhum' },
  { id: 'chapeu_boneaz',  slot: 'chapeu', nome: 'Boné azul',          preco: 80,   tipo: 'bone',    cor: '#2f4d6b', cor2: '#233a52' },
  { id: 'chapeu_gorro',   slot: 'chapeu', nome: 'Gorro de lã',        preco: 150,  tipo: 'gorro',   cor: '#8a3b32', cor2: '#6b2c26' },
  { id: 'chapeu_balde',   slot: 'chapeu', nome: 'Chapéu de pescador', preco: 260,  tipo: 'balde',   cor: '#8c8160', cor2: '#6d6448' },
  { id: 'chapeu_palha',   slot: 'chapeu', nome: 'Chapéu de palha',    preco: 420,  tipo: 'palha',   cor: '#c9a862', cor2: '#7a3328' },
  { id: 'chapeu_capitao', slot: 'chapeu', nome: 'Quepe de capitão',   preco: 1200, tipo: 'capitao', cor: '#e3e1d8', cor2: '#1e2b3d' },
  { id: 'chapeu_coroa',   slot: 'chapeu', nome: 'Coroa do Bolota',    preco: 5000, tipo: 'coroa',   cor: '#d9ac3e', cor2: '#9c7414' },

  // casacos
  { id: 'casaco_oliva',   slot: 'casaco', nome: 'Jaqueta oliva',      preco: 0,    tipo: 'liso',   cor: '#5a6446', cor2: '#434b35' },
  { id: 'casaco_marinho', slot: 'casaco', nome: 'Jaqueta marinho',    preco: 120,  tipo: 'liso',   cor: '#34495e', cor2: '#263646' },
  { id: 'casaco_xadrez',  slot: 'casaco', nome: 'Camisa xadrez',      preco: 300,  tipo: 'xadrez', cor: '#8c3a32', cor2: '#662822' },
  { id: 'casaco_colete',  slot: 'casaco', nome: 'Colete de pesca',    preco: 450,  tipo: 'colete', cor: '#a08d62', cor2: '#7b6c4a', manga: '#d2cdbf', manga2: '#aba697' },
  { id: 'casaco_chuva',   slot: 'casaco', nome: 'Capa de chuva',      preco: 700,  tipo: 'capa',   cor: '#d0a22f', cor2: '#a37d20' },
  { id: 'casaco_couro',   slot: 'casaco', nome: 'Jaqueta de couro',   preco: 1500, tipo: 'liso',   cor: '#4a3024', cor2: '#33211a' },

  // calças
  { id: 'calca_jeans',    slot: 'calca', nome: 'Jeans escuro',        preco: 0,   cor: '#2f3a48', cor2: '#252e39', bota: '#33251a' },
  { id: 'calca_caqui',    slot: 'calca', nome: 'Calça cáqui',         preco: 100, cor: '#8a7a58', cor2: '#6c5f44', bota: '#33251a' },
  { id: 'calca_camufla',  slot: 'calca', nome: 'Calça verde-mata',    preco: 220, cor: '#47563a', cor2: '#36422c', bota: '#26221c' },
  { id: 'calca_galocha',  slot: 'calca', nome: 'Preta com galochas',  preco: 480, cor: '#26282b', cor2: '#1c1e20', bota: '#b8862a' },

  // barba (também define a cor do cabelo)
  { id: 'barba_curta',    slot: 'barba', nome: 'Barba castanha',      preco: 0,   tipo: 'curta',   cor: '#3b2a20' },
  { id: 'barba_nenhuma',  slot: 'barba', nome: 'Sem barba',           preco: 0,   tipo: 'nenhuma', cor: '#3b2a20' },
  { id: 'barba_bigode',   slot: 'barba', nome: 'Bigode',              preco: 90,  tipo: 'bigode',  cor: '#2a1e17' },
  { id: 'barba_ruiva',    slot: 'barba', nome: 'Barba ruiva',         preco: 140, tipo: 'curta',   cor: '#8f4a22' },
  { id: 'barba_grisalha', slot: 'barba', nome: 'Barba grisalha',      preco: 200, tipo: 'curta',   cor: '#8d8f8e' },
  { id: 'barba_velho',    slot: 'barba', nome: 'Barba de velho do rio', preco: 650, tipo: 'longa', cor: '#d8d6cd' },

  // pele (sempre grátis)
  { id: 'pele_1', slot: 'pele', nome: 'Tom 1', preco: 0, cor: '#e6bd9c', cor2: '#cf9f7c' },
  { id: 'pele_2', slot: 'pele', nome: 'Tom 2', preco: 0, cor: '#c28b66', cor2: '#ad7656' },
  { id: 'pele_3', slot: 'pele', nome: 'Tom 3', preco: 0, cor: '#a06c48', cor2: '#875939' },
  { id: 'pele_4', slot: 'pele', nome: 'Tom 4', preco: 0, cor: '#7a4e33', cor2: '#643e28' },
  { id: 'pele_5', slot: 'pele', nome: 'Tom 5', preco: 0, cor: '#553424', cor2: '#43281b' },
];

const ITEM_BY_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));

const DEFAULT_LOOK = {
  vara: 'vara_bambu', chapeu: 'chapeu_bone', casaco: 'casaco_oliva',
  calca: 'calca_jeans', barba: 'barba_curta', pele: 'pele_2',
};
