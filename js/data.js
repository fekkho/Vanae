// Lagoa Poucas Bolas — dados de peixes, raridades e lixos.
// Para adicionar um peixe novo basta incluir um objeto em FISH.
// pesca.zona  = tamanho da barra verde (fração da barra, maior = mais fácil)
// pesca.vel   = rapidez do peixe na barra
// pesca.errat = quão imprevisível ele é (0 a 1)
// puxada = quanto a barra enche por segundo; tempo = segundos ganhos na captura; moedas = valor base na loja

const RARITIES = {
  comum:    { id: 'comum',    nome: 'Comum',    cor: '#8fa3b5', pontos: 10,  peso: 58,  puxada: 0.50, tempo: 0, moedas: 3 },
  incomum:  { id: 'incomum',  nome: 'Incomum',  cor: '#3fbf5f', pontos: 25,  peso: 26,  puxada: 0.40, tempo: 0, moedas: 8 },
  raro:     { id: 'raro',     nome: 'Raro',     cor: '#2f8fff', pontos: 60,  peso: 11,  puxada: 0.32, tempo: 3, moedas: 20 },
  epico:    { id: 'epico',    nome: 'Épico',    cor: '#b04cff', pontos: 150, peso: 4,   puxada: 0.27, tempo: 5, moedas: 50 },
  lendario: { id: 'lendario', nome: 'Lendário', cor: '#ffb300', pontos: 500, peso: 0.6, puxada: 0.24, tempo: 8, moedas: 200 },
};
const RARITY_ORDER = ['comum', 'incomum', 'raro', 'epico', 'lendario'];

const FISH = [
  {
    id: 'lambari', nome: 'Lambari', raridade: 'comum',
    desc: 'Pequeno, rápido e sempre com fome. O clássico da lagoa.',
    depth: [0.0, 0.4], speed: [110, 160], size: [6, 14], len: 40, h: 0.38,
    cores: { body: '#aeb9be', belly: '#eceeea', fin: '#c99a45', accent: '#66757c' },
    pattern: 'none', extras: [],
    pesca: { zona: 0.28, vel: 1.1, errat: 0.4 },
  },
  {
    id: 'tilapia', nome: 'Tilápia', raridade: 'comum',
    desc: 'Se adapta a tudo. Até às suas iscas ruins.',
    depth: [0.2, 0.6], speed: [70, 110], size: [15, 35], len: 62, h: 0.5,
    cores: { body: '#6c8173', belly: '#d2d6c2', fin: '#8a5a52', accent: '#3d5044' },
    pattern: 'stripes', extras: [],
    pesca: { zona: 0.26, vel: 1.2, errat: 0.4 },
  },
  {
    id: 'cara', nome: 'Cará', raridade: 'comum',
    desc: 'Redondinho e curioso. Adora encostar no anzol.',
    depth: [0.3, 0.7], speed: [60, 90], size: [8, 18], len: 44, h: 0.62,
    cores: { body: '#a99047', belly: '#e6dcb3', fin: '#9c5839', accent: '#5e4a1e' },
    pattern: 'spots', extras: [],
    pesca: { zona: 0.28, vel: 1.0, errat: 0.35 },
  },
  {
    id: 'mandi', nome: 'Mandi', raridade: 'comum',
    desc: 'Mora no fundo, de bigode e tudo. Cuidado com o ferrão.',
    depth: [0.6, 1.0], speed: [60, 95], size: [10, 25], len: 54, h: 0.32,
    cores: { body: '#a89566', belly: '#e4dbc0', fin: '#776641', accent: '#463b25' },
    pattern: 'stripes', extras: ['whiskers'],
    pesca: { zona: 0.27, vel: 1.1, errat: 0.35 },
  },
  {
    id: 'baiacu', nome: 'Baiacu Bolinha', raridade: 'incomum',
    desc: 'Quando se assusta vira uma bola. O mascote não oficial da lagoa.',
    depth: [0.15, 0.6], speed: [40, 70], size: [8, 20], len: 44, h: 0.85,
    cores: { body: '#b8ad72', belly: '#eeead2', fin: '#86a38c', accent: '#5c5628' },
    pattern: 'spots', extras: ['puffer'],
    pesca: { zona: 0.24, vel: 1.4, errat: 0.55 },
  },
  {
    id: 'traira', nome: 'Traíra', raridade: 'incomum',
    desc: 'Emboscadora paciente. Morde primeiro, pensa depois.',
    depth: [0.4, 0.85], speed: [80, 120], size: [25, 50], len: 78, h: 0.3,
    cores: { body: '#5a593b', belly: '#b9b28a', fin: '#4a3f2a', accent: '#26251a' },
    pattern: 'spots', extras: ['teeth'],
    pesca: { zona: 0.23, vel: 1.5, errat: 0.5 },
  },
  {
    id: 'piranha', nome: 'Piranha', raridade: 'incomum',
    desc: 'Pequena, nervosa e com dentes demais.',
    depth: [0.25, 0.7], speed: [130, 180], size: [15, 30], len: 50, h: 0.62,
    cores: { body: '#7a8691', belly: '#bf5640', fin: '#9e4430', accent: '#4f5b65' },
    pattern: 'none', extras: ['teeth'],
    pesca: { zona: 0.25, vel: 1.5, errat: 0.62 },
  },
  {
    id: 'pacu', nome: 'Pacu', raridade: 'incomum',
    desc: 'Primo vegetariano da piranha. Puxa com força.',
    depth: [0.3, 0.75], speed: [60, 90], size: [30, 60], len: 72, h: 0.7,
    cores: { body: '#5c666a', belly: '#c98c55', fin: '#394043', accent: '#40484c' },
    pattern: 'none', extras: [],
    pesca: { zona: 0.24, vel: 1.4, errat: 0.45 },
  },
  {
    id: 'carpa', nome: 'Carpa Laranja', raridade: 'raro',
    desc: 'Escamas laranja que brilham no sol. Dizem que dá sorte.',
    depth: [0.2, 0.7], speed: [55, 85], size: [35, 70], len: 80, h: 0.45,
    cores: { body: '#d8873a', belly: '#efcf9f', fin: '#c4652c', accent: '#8f4a14' },
    pattern: 'scales', extras: ['whiskers'],
    pesca: { zona: 0.21, vel: 1.7, errat: 0.58 },
  },
  {
    id: 'tucunare', nome: 'Tucunaré', raridade: 'raro',
    desc: 'Briguento e veloz. Tem um olho falso na cauda para te enganar.',
    depth: [0.05, 0.55], speed: [110, 150], size: [30, 65], len: 82, h: 0.42,
    cores: { body: '#9da23f', belly: '#e9dda3', fin: '#c25a2e', accent: '#27321a' },
    pattern: 'stripes', extras: ['eyespot'],
    pesca: { zona: 0.21, vel: 1.9, errat: 0.6 },
  },
  {
    id: 'pintado', nome: 'Pintado', raridade: 'raro',
    desc: 'Gigante pintado das águas fundas. Paciência é tudo.',
    depth: [0.65, 1.0], speed: [60, 90], size: [50, 100], len: 110, h: 0.26,
    cores: { body: '#878f94', belly: '#e6e8e8', fin: '#5d656a', accent: '#22272b' },
    pattern: 'spots', extras: ['whiskers'],
    pesca: { zona: 0.22, vel: 1.7, errat: 0.55 },
  },
  {
    id: 'pirarucu', nome: 'Pirarucu', raridade: 'epico',
    desc: 'Um dos maiores peixes de água doce do mundo. Respira ar, acredite.',
    depth: [0.5, 0.95], speed: [45, 70], size: [120, 250], len: 150, h: 0.25,
    cores: { body: '#3d4a3f', belly: '#c6bf9f', fin: '#953427', accent: '#a83e2b' },
    pattern: 'scalesRed', extras: [],
    pesca: { zona: 0.19, vel: 2.0, errat: 0.65 },
  },
  {
    id: 'peixelua', nome: 'Peixe-Lua da Lagoa', raridade: 'epico',
    desc: 'Brilha fraquinho no escuro. Ninguém sabe de onde veio.',
    depth: [0.3, 0.8], speed: [35, 55], size: [40, 90], len: 70, h: 0.9,
    cores: { body: '#8aa0c8', belly: '#dfe6f4', fin: '#6b7fb8', accent: '#c4d2f0' },
    pattern: 'none', extras: ['glow'],
    pesca: { zona: 0.2, vel: 1.9, errat: 0.68 },
  },
  {
    id: 'reibolota', nome: 'Rei Bolota', raridade: 'lendario',
    desc: 'O lendário soberano da Lagoa Poucas Bolas. Poucos viram. Menos ainda pescaram.',
    depth: [0.2, 0.9], speed: [90, 130], size: [60, 120], len: 80, h: 0.85,
    cores: { body: '#d9ac3e', belly: '#f3e4b2', fin: '#c98a26', accent: '#9c7414' },
    pattern: 'none', extras: ['puffer', 'aura', 'shine'],
    pesca: { zona: 0.18, vel: 2.1, errat: 0.75 },
  },
];

const TRASH = [
  { id: 'bota',    nome: 'Bota velha',     depth: [0.3, 1.0], speed: [40, 70] },
  { id: 'lata',    nome: 'Lata amassada',  depth: [0.0, 0.8], speed: [50, 90] },
  { id: 'pneu',    nome: 'Pneu',           depth: [0.6, 1.0], speed: [35, 55] },
  { id: 'garrafa', nome: 'Garrafa',        depth: [0.0, 0.5], speed: [55, 95] },
  { id: 'sacola',  nome: 'Sacola plástica', depth: [0.1, 0.9], speed: [30, 60] },
];

const FISH_BY_ID = Object.fromEntries(FISH.map(f => [f.id, f]));
