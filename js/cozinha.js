// VANAE — minigame Cozinha, em tela cheia: picar, ferver, temperar e servir na esteira. Base de todas as receitas do jogo.
// VA.enigmas.cozinha({ nome }) faz a receita inteira, com o Bastião conversando entre um passo e outro.
// VA.enigmas.cozinha({ nome, so: 0 a 3 }) faz um passo só (modo livre). Devolve as estrelas (1 a 3), ou 0 se a pessoa saiu.
// Funciona com teclado, mouse, toque e controle.
(function () {
  const VA = window.VA, E = VA.enigmas, D = VA.desenho, { R, linha, circulo, elipse, textoPixel, tela, contorno } = D, A = VA.arte34, { bola, bloco, tom, MAD, PEN, OURO } = A;
  const { abrir, venceu, placar } = E.kit, TAU = Math.PI * 2, ruido = VA.pintor.ruido;
  const sub = (t) => { document.getElementById('eni-sub').textContent = t; };
  // desenha numa tela à parte e põe o contorno escuro do jogo
  const peca = (w, h, fn) => { const { c, g } = tela(w, h); fn(g); contorno(c, 0, 0, w, h, '#2a1822'); return c; };
  const TIJ = ['#5a2e28', '#7e4434', '#a05c42', '#bc7852', '#d89c70'], AZU = ['#c89a70', '#d6aa7e', '#e2ba8e', '#eecaa0', '#f8dcb8'];
  const LAR = ['#a04a18', '#cc6a20', '#f08a34', '#ffae58', '#ffd498'], BAT = ['#7a5630', '#a07840', '#c69c58', '#e0bc78', '#f4dca4'], PEI = ['#33567e', '#4c7ca6', '#74a6c8', '#a4cee0', '#def2f6'], CALDO = ['#8a3c18', '#b8602c', '#d88040', '#eca25c', '#fcd098'];

  // ==================== desenhos ====================
  let kit = null;
  function desenhar() {
    // ingredientes pequenos (16×16), usados nos pedidos e nas caixas
    const ico = [
      (g) => { linha(g, 13, 1, 9, 8, PEN[1]); linha(g, 14, 1, 10, 8, PEN[3]); bola(g, 7, 10, 6, 4, PEN); elipse(g, 7, 9, 5, 2, CALDO[1]); R(g, CALDO[3], 4, 8, 3, 1); },
      (g) => { for (let i = 0; i < 10; i++) { const r = Math.round(4 - i * 0.36); for (let k = -r; k <= r; k++) R(g, tom(LAR, 0.7 - k / 12, i, k), 5 + i, 8 + k); } linha(g, 5, 8, 1, 4, '#4a9a40'); linha(g, 5, 8, 1, 8, '#6cc050'); linha(g, 5, 8, 2, 12, '#3c8438'); },
      (g) => { bola(g, 8, 8, 6, 5, BAT, 2); [[5, 7], [10, 9], [9, 5]].forEach(([x, y]) => R(g, BAT[1], x, y)); },
      (g) => { bola(g, 9, 8, 5, 4, PEI); [[1, 4], [1, 5], [2, 5], [2, 6], [3, 7], [3, 8], [2, 9], [2, 10], [1, 10], [1, 11], [1, 6], [1, 9]].forEach(([x, y]) => R(g, PEI[1], x, y, 2, 1)); R(g, '#1c1a2a', 11, 7); },
      (g) => { linha(g, 8, 14, 8, 6, '#3c7a34'); [[4, 8], [12, 8], [5, 4], [11, 4], [8, 3]].forEach(([x, y], i) => bola(g, x, y, 3, 2, ['#24602e', '#378a3a', '#54b048', '#84cc5c', '#c0e88c'], i)); },
      (g) => { bola(g, 8, 8, 6, 5, ['#7a4420', '#a4622c', '#cc8a44', '#e6b06c', '#f8dca4']); [5, 8, 11].forEach((x) => linha(g, x, 5, x - 1, 8, '#f8dca4')); },
    ].map((fn) => peca(16, 16, fn));
    // comidas grandes para picar (150×44)
    const comida = [
      (g) => { [[2, 10], [0, 20], [3, 33], [8, 5], [8, 38]].forEach(([x, y], i) => { linha(g, 24, 22, x, y, ['#3c8438', '#54a848'][i % 2]); linha(g, 24, 23, x, y + 1, '#2c6a30'); bola(g, x + 3, y, 4, 3, ['#24602e', '#378a3a', '#54b048', '#84cc5c', '#c0e88c'], i); }); for (let x = 20; x < 146; x++) { const r = Math.round((x < 26 ? 9 + (x - 20) : 15 - (x - 26) * 0.1) * (x > 138 ? 0.6 : 1)); for (let k = -r; k <= r; k++) R(g, tom(LAR, 0.62 - k / (r * 2.6) - ((x * 7) % 23 === 0 && Math.abs(k) < r * 0.5 ? 0.3 : 0), x, k + 60), x, 22 + k); } },
      (g) => { for (let x = 12; x < 144; x++) { const u = (x - 78) / 66, r = Math.round(18 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 + 0.06 * Math.sin(x / 9))); for (let k = -r; k <= r; k++) R(g, tom(BAT, 0.62 - k / 42 + (ruido(x, k + 40, 7, 4) - 0.5) * 0.3, x, k + 60), x, 22 + k); } [[40, 16], [66, 27], [92, 14], [112, 26], [54, 31]].forEach(([x, y]) => { R(g, BAT[0], x, y, 3, 1); R(g, BAT[4], x, y + 1, 3, 1); }); },
      (g) => { for (let x = 4; x < 30; x++) { const r = Math.round(4 + (30 - x) * 0.55); for (let k = -r; k <= r; k++) if (!(x < 14 && Math.abs(k) < (14 - x) * 0.9)) R(g, tom(PEI, 0.4 + (k % 4 === 0 ? 0.2 : 0), x, k + 60), x, 22 + k); } for (let x = 26; x < 146; x++) { const u = (x - 84) / 62, r = Math.round(17 * Math.sqrt(Math.max(0, 1 - u * u))); for (let k = -r; k <= r; k++) R(g, tom(PEI, 0.5 + k / 40 + ((x + (k & 3) * 2) % 8 === 0 && x < 118 ? -0.18 : 0), x, k + 60), x, 22 + k); } linha(g, 118, 10, 114, 34, PEI[0]); circulo(g, 130, 18, 3, '#f8f4e8'); circulo(g, 130, 18, 1, '#1c1a2a'); for (let k = 0; k < 14; k++) R(g, PEI[1], 70 + k, 4 - Math.min(3, k >> 2), 2, 6); },
    ].map((fn) => peca(150, 44, fn));
    const tabua = peca(196, 62, (g) => { for (let y = 2; y < 56; y++) for (let x = 2; x < 194; x++) { if ((x < 5 || x > 190) && (y < 5 || y > 52)) continue; R(g, tom(MAD, 0.86 - (y > 48 ? 0.4 : 0) + (ruido(x * 0.12, y, 3, 6) - 0.5) * 0.5, x, y), x, y); } R(g, MAD[4], 5, 2, 186, 1); circulo(g, 184, 28, 4, MAD[0]); circulo(g, 184, 28, 3, '#6a3a24'); });
    const faca = peca(26, 74, (g) => { for (let y = 28; y < 70; y++) { const w = 15 - (y > 60 ? (y - 60) >> 1 : 0); for (let x = 0; x < w; x++) R(g, x === 0 ? '#ffffff' : tom(PEN, 0.95 - x / 22, x, y), 5 + x, y); } bloco(g, 6, 24, 14, 5, OURO); for (let y = 2; y < 24; y++) for (let x = 0; x < 10; x++) R(g, tom(MAD, 0.7 - x / 14, x, y), 8 + x, y); [7, 13, 19].forEach((y) => R(g, OURO[3], 12, y, 2, 2)); });
    // panelão de ferro com a boca aberta
    const panelao = peca(150, 92, (g) => { [[6, 26], [136, 26]].forEach(([x, y]) => { circulo(g, x + 4, y + 4, 7, PEN[1]); circulo(g, x + 4, y + 4, 4, '#2a1822'); }); for (let y = 14; y < 84; y++) { const v = (y - 14) / 70, r = Math.round(58 + Math.sin(v * 2.6) * 9 - Math.max(0, v - 0.72) ** 1.6 * 150); for (let x = -r; x <= r; x++) R(g, tom(PEN, 0.62 - Math.abs(x + 18) / 110 - v * 0.24 + (ruido(x + 90, y, 9, 3) - 0.5) * 0.16, x + 90, y), 75 + x, y); } [32, 112].forEach((x) => bloco(g, x, 80, 8, 10, PEN)); elipse(g, 75, 14, 64, 11, PEN[1]); elipse(g, 75, 13, 64, 10, PEN[3]); elipse(g, 75, 14, 57, 8, PEN[0]); });
    const TEMP = [['Sal', '#f4f4ff'], ['Erva', '#5cb04c'], ['Pimenta', '#e0483c'], ['Mel', '#f0b030']];
    const pote = TEMP.map(([, c], i) => peca(44, 56, (g) => { for (let y = 12; y < 53; y++) for (let x = 3; x < 41; x++) { if ((y < 15 || y > 50) && (x < 5 || x > 38)) continue; R(g, x < 6 ? '#e4f6fa' : x > 37 ? '#7aa4b4' : y < 21 ? '#b8dce6' : ruido(x, y, 3, 8 + i) > 0.62 ? D.tom(c, 1.2) : x > 30 ? D.tom(c, 0.8) : c, x, y); } R(g, '#ffffff', 8, 17, 2, 30); bloco(g, 6, 3, 32, 9, MAD); R(g, MAD[4], 7, 3, 30, 1); R(g, '#f4e6c0', 11, 31, 22, 12); R(g, '#d8c090', 11, 42, 22, 1); [() => { [[17, 35], [22, 33], [26, 37], [20, 39], [24, 40]].forEach(([x, y]) => R(g, '#8a94b0', x, y, 2, 2)); }, () => { linha(g, 22, 41, 22, 33, '#3c7a34'); R(g, '#4a9a40', 18, 34, 4, 3); R(g, '#4a9a40', 23, 36, 4, 3); }, () => { linha(g, 17, 35, 26, 40, '#c03028'); linha(g, 17, 36, 25, 40, '#e0483c'); R(g, '#3c7a34', 15, 34, 3, 2); }, () => { circulo(g, 22, 37, 4, '#d8901c'); R(g, '#fde08a', 20, 34, 2, 2); }][i](); }));
    const tigela = peca(40, 26, (g) => { bola(g, 20, 13, 18, 11, ['#6a3a26', '#8e5632', '#b87a48', '#d8a468', '#f4d49c']); elipse(g, 20, 8, 17, 5, '#5a3020'); R(g, '#c8445a', 6, 16, 28, 2); });
    const papel = peca(42, 44, (g) => { R(g, '#f8ecd0', 2, 4, 38, 38); R(g, '#dcc498', 2, 39, 38, 3); R(g, '#e8d8b0', 36, 4, 4, 38); R(g, '#c03c48', 17, 1, 8, 6); R(g, '#e8707a', 18, 1, 4, 2); });
    const caixa = peca(48, 42, (g) => { for (let y = 8; y < 40; y++) for (let x = 2; x < 46; x++) R(g, tom(MAD, 0.66 - (y % 11 === 7 ? 0.36 : 0) - (y < 12 ? -0.15 : 0) + (ruido(x * 0.2, y, 3, 2) - 0.5) * 0.3, x, y), x, y); R(g, '#4a2a1e', 5, 10, 38, 26); for (const x of [2, 42]) bloco(g, x, 6, 4, 34, MAD); });
    const prato = peca(150, 60, (g) => { elipse(g, 75, 36, 72, 21, '#b8a8bc'); elipse(g, 75, 33, 72, 21, '#f8f2f8'); elipse(g, 75, 33, 58, 16, '#dccfe0'); elipse(g, 75, 31, 54, 14, CALDO[1]); elipse(g, 72, 29, 48, 11, CALDO[2]); elipse(g, 62, 26, 26, 4, CALDO[3]); });
    return { ico, comida, tabua, faca, panelao, TEMP, pote, tigela, papel, caixa, prato };
  }

  // a cozinha pintada: parede de ladrilho, bancada e, no meio, uma peça diferente para cada passo
  function cenario(n, W, H, by) {
    const { c, g } = tela(W, H), cx = W >> 1;
    for (let y = 0; y < by; y++) for (let x = 0; x < W; x++) { const l = (y / 12) | 0, u = (x + (l % 2) * 12) % 24, k = ((x + (l % 2) * 12) / 24) | 0, j = y % 12 === 11 || u === 23; R(g, j ? '#a87c58' : tom(AZU, 0.42 + (((k * 7 + l * 13) % 5) / 5) * 0.3 + (y % 12 === 0 || u === 0 ? 0.2 : 0) - (Math.abs(x - cx) / W) * 0.5, x, y), x, y); }
    const P = (x, y, w, h, fn) => g.drawImage(peca(w, h, fn), Math.round(x), Math.round(y));
    const panela = (x, y, p) => P(x, y, 34, 40, (q) => { linha(q, 17, 0, 17, 10, PEN[2]); R(q, p[1], 15, 6, 4, 12); bola(q, 17, 26, 13, 11, p); circulo(q, 17, 26, 6, p[1]); });
    const cacho = (x, y, k) => P(x, y, 22, 46, (q) => { linha(q, 11, 0, 11, 12, '#c8a878'); [[7, 16], [14, 18], [8, 24], [14, 27], [10, 34]].forEach(([a, b], i) => bola(q, a, b, 5, 5, k ? ['#7a2438', '#a43a4c', '#cc5a64', '#e68a8a', '#f8c4bc'] : ['#b09878', '#d0bc98', '#e8dcc0', '#f8f0dc', '#ffffff'], i)); });
    const alto = by - 150; // a peça central fica sempre logo acima da bancada
    for (let x = -10; x < W; x += 20) R(g, MAD[1], x, alto + 6, 20, 1);
    if (W > 330) { P(8, alto + 4, W - 16, 6, (q) => bloco(q, 0, 1, W - 16, 4, MAD)); panela(cx - 172, alto + 8, ['#6a3018', '#94481f', '#c0683a', '#e0905a', '#f8c494']); panela(cx - 140, alto + 8, PEN); cacho(cx - 196, alto + 8, 1); cacho(cx + 120, alto + 8, 0); cacho(cx + 146, alto + 8, 1); panela(cx + 170, alto + 8, PEN); if (W > 470) { panela(cx - 236, alto + 8, PEN); cacho(cx + 212, alto + 8, 0); panela(cx + 238, alto + 8, ['#6a3018', '#94481f', '#c0683a', '#e0905a', '#f8c494']); } }
    if (n === 0) P(cx - 70, alto + 22, 140, 98, (q) => { // janela para o fim de tarde em Tryburg
      for (let y = 6; y < 88; y++) for (let x = 6; x < 134; x++) R(q, tom(['#7a4a8a', '#c06a7a', '#e8946a', '#f8c078', '#fde8a8'], y / 74, x, y), x, y); circulo(q, 96, 58, 9, '#fff0b0'); [[8, 30, 30], [34, 24, 38], [60, 30, 26], [88, 22, 34], [108, 26, 28]].forEach(([x, w, h], i) => { R(q, ['#4a3458', '#5a3c60', '#432e52'][i % 3], x, 88 - h, w, h); for (let k = 0; k < w / 2; k++) R(q, '#6a3a4c', x + k, 88 - h - k * 0.7, w - k * 2, 1); R(q, '#ffd070', x + 6, 88 - h + 9, 4, 5); if (w > 25) R(q, '#ffd070', x + 16, 88 - h + 9, 4, 5); });
      bloco(q, 0, 0, 140, 6, MAD); bloco(q, 0, 0, 6, 94, MAD); bloco(q, 134, 0, 6, 94, MAD); bloco(q, 67, 4, 5, 86, MAD); bloco(q, 4, 44, 132, 4, MAD); bloco(q, 0, 88, 140, 9, MAD);
      for (let x = 6; x < 134; x++) { const f = Math.abs(((x - 6) % 16) - 8), h = 12 + (f >> 1); for (let y = 6; y < 6 + h; y++) R(q, ((x >> 3) + (y >> 3)) % 2 ? '#e8e0f0' : '#c8445a', x, y); } });
    if (n === 1) P(cx - 104, 0, 208, by, (q) => { // lareira grande
      for (let y = 0; y < by; y++) { const topo = y < alto + 34, l = topo ? 62 + Math.max(0, Math.round((y - alto + 26) * 0.7)) : 102; for (let x = 104 - Math.min(102, l); x < 104 + Math.min(102, l); x++) R(q, tom(TIJ, 0.62 - Math.abs(x - 90) / 240 - (y % 9 === 8 || (x + ((y / 9) | 0) * 8) % 17 === 0 ? 0.3 : 0) + (ruido(x, y, 6, 3) - 0.5) * 0.2, x, y), x, y); } bloco(q, 0, alto + 34, 208, 9, MAD); R(q, OURO[2], 2, alto + 42, 204, 1);
      for (let y = alto + 52; y < by; y++) { const v = y - alto - 52, l = v < 30 ? Math.round(86 * Math.sqrt(1 - ((30 - v) / 31) ** 2)) : 86; R(q, '#1c0e14', 104 - l, y, l * 2, 1); if (v > 40) R(q, `rgba(200,70,30,${(v - 40) / 160})`, 104 - l, y, l * 2, 1); } });
    if (n === 2) P(cx - 104, alto + 20, 208, 84, (q) => { [28, 72].forEach((y) => { bloco(q, 0, y, 208, 6, MAD); }); for (let i = 0; i < 9; i++) { const x = 8 + i * 22, c = ['#c85a3c', '#f0c454', '#5cb04c', '#8a5c38', '#e8e0f0', '#a06ac0', '#d88040', '#6aa0c8', '#e0a0b0'][i]; R(q, '#a8ccd8', x, 10, 14, 18); R(q, c, x + 1, 16, 12, 12); R(q, '#e4f6fa', x + 2, 12, 1, 14); bloco(q, x + 1, 6, 12, 4, MAD); if (i % 2) { bola(q, x + 7, 60, 9, 11, i % 4 === 1 ? TIJ : ['#2c4a68', '#40688c', '#5c8cb0', '#88b4d0', '#c0e0ec']); R(q, '#f4e6c0', x + 2, 58, 10, 6); } else { const d = ['#7a2a44', '#2c5a7a', '#3c7a4a']; [0, 1, 2].forEach((k) => bloco(q, x + k * 5, 44 + ((k * 3) % 5), 5, 28 - ((k * 3) % 5), [D.tom(d[k], 0.6), D.tom(d[k], 0.8), d[k], D.tom(d[k], 1.2), D.tom(d[k], 1.5)])); } } });
    // bancada de madeira
    for (let y = by; y < H; y++) for (let x = 0; x < W; x++) { const v = y - by, t = (v / 26) | 0, u = (x + t * 61) % 122; R(g, v < 2 ? MAD[4] : tom(MAD, 0.66 - (v % 26 === 25 || u === 0 ? 0.4 : 0) + (ruido(x * 0.1, y, 3, 9) - 0.5) * 0.5 - v / (H - by) * 0.24, x, y), x, y); }
    R(g, 'rgba(40,16,20,0.28)', 0, by + 2, W, 4);
    if (n === 3) { // janela aberta para o restaurante
      const l = Math.min(230, cx - 14); for (let y = alto + 14; y < by - 22; y++) for (let x = cx - l; x < cx + l; x++) R(g, tom(['#3a1c2c', '#5a3030', '#7e4a38', '#a06a48', '#c89464'], 0.36 - Math.abs(x - cx) / (l * 3.4) + ((y - alto) / 150) * 0.3 + (ruido(x, y, 14, 5) - 0.5) * 0.2, x, y), x, y);
      for (let x = cx - l + 28; x < cx + l - 10; x += 58) { g.fillStyle = 'rgba(255,200,110,0.16)'; g.beginPath(); g.arc(x, alto + 30, 20, 0, TAU); g.fill(); R(g, OURO[2], x - 1, alto + 14, 2, 10); circulo(g, x, alto + 28, 4, '#ffd878'); R(g, '#fff4c8', x - 1, alto + 26, 2, 3); }
      P(cx - l - 8, alto + 6, l * 2 + 16, by - alto - 18, (q) => { const w = l * 2 + 16, h = by - alto - 18; bloco(q, 0, 0, w, 9, MAD); bloco(q, 0, 0, 8, h, MAD); bloco(q, w - 8, 0, 8, h, MAD); });
    }
    return c;
  }

  // ==================== o jogo ====================
  E.cozinha = function (o = {}) {
    kit = kit || desenhar(); const K = kit, TEMP = K.TEMP;
    let W = 480, H = 260, cx = 240, by = 146, fundos = [];
    let fase = 'passo', somT = 0, passo = 0, antes = -1, t = 0, espera = 1200, aviso = '', cor = '#fff6dc', tAviso = 0; const nota = [0, 0, 0, 0], farelo = [];
    // picar: três comidas, quatro cortes em cada uma
    const CORTES = 12; let pos = 0, dir = 1, cortes = [], faca = 0;
    // ferver
    let calor = 30, alvo = 50, tempo = 0, dentro = 0; const FERVE = 11000;
    // temperar
    let ordem = [], mostra = -1, tMostra = 0, vez = 0, sel = 0, rodada = 0, erros = 0, pitada = 0;
    // servir: x vai de 0 (entra) a 1 (sai); "falta" são os ingredientes que ainda não caíram na tigela
    const TOTAL = 10, QTD = [2, 2, 3, 2, 3, 3, 3, 4, 3, 4]; let tig = [], feitas = 0, prontas = 0, fora = 0, tNova = 0, trocas = 0, voos = [], festa = 0, bx = 0, bw = 48;
    const diz = (txt, c, ms) => { aviso = txt; cor = c || '#fff6dc'; tAviso = ms || 800; };
    const solta = (x, y, cs, n) => { for (let i = 0; i < n; i++) farelo.push({ x, y, vx: (Math.random() - 0.5) * 0.14, vy: -0.05 - Math.random() * 0.1, c: cs[i % cs.length], t: 520 }); };
    const NOMES = ['PICAR', 'FERVER', 'TEMPERAR', 'SERVIR'];
    const PASSOS = ['Aperte Espaço, ou toque, quando a marca passar no verde.', 'Segure para esquentar. Solte para esfriar. Fique no verde.', 'Veja a ordem dos temperos e repita.', 'Siga o pedido da tigela. Setas e Espaço, ou toque na caixa.'];
    const so = o.so, PASSO = (n) => (so === undefined ? `Passo ${n + 1} de 4 · ` : '');
    const comeca = (n) => { fase = 'passo'; antes = -1; passo = n; espera = 1500; t = 0; somT = 0; sel = 0; farelo.length = 0; sub(PASSOS[n]); placar(so === undefined ? `Passo ${n + 1} de 4` : ''); if (n === 2) nova(); };
    // fim de um passo: som de pronto, letreiro, e a janela fecha para a conversa
    const acabou = () => { diz('PRONTO', '#ffe690', 1500); venceu(j, 1500); VA.sfx('passo_feito'); };
    function nova() { ordem = Array.from({ length: 3 + rodada }, () => (Math.random() * 4) | 0); vez = 0; mostra = 0; tMostra = 900; }
    const ativa = () => tig.find((q) => q.falta.length && !q.caiu);
    const pedido = (n) => { const r = [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, n - 1); return [0, ...r.sort()]; }; // todo prato leva caldo
    const xT = (q) => Math.round(-30 + q.x * (W + 60));
    const total = () => (so === undefined ? (nota[0] + nota[1] + nota[2] + nota[3]) / 4 : nota[so]);
    function poe(k) {
      const q = ativa(); if (!q) return; voos.push({ k, x: bx + k * bw + bw / 2, y: by + 58, q, t: 0 }); festa = Math.max(0, festa);
      const i = q.falta.indexOf(k);
      if (i < 0) { trocas++; q.falta = q.pede.slice(); q.treme = 420; VA.sfx('errou'); diz('TROCADO', '#ffb0a0'); solta(xT(q), by + 4, CALDO, 10); return; }
      q.falta.splice(i, 1); VA.sfx(k === 0 ? 'concha' : 'pingo'); if (q.falta.length) return;
      prontas++; festa = 700; VA.sfx('servido'); diz(['BOA', 'ISSO', 'CAPRICHOU'][prontas % 3], '#d8f8a0', 600); solta(xT(q), by - 2, ['#ffe08a', '#fff6dc', '#f0b83c'], 12);
    }
    const j = { cheia: true, w: W, h: H, titulo: o.nome || 'Cozinha da guilda', sub: PASSOS[0], sair: 'Sair da cozinha',
      estado: () => ({ passo, pos, calor, alvo, ordem, vez, sel, mostra, nota, espera, falta: (ativa() || { falta: [] }).falta.slice(), prontas, fora }),
      medir(w, h) { if (fundos.length && w === W && h === H) return; W = j.w = w; H = j.h = h; cx = W >> 1; by = H < 340 ? H - 118 : Math.round(H * 0.56); fundos = []; bw = Math.min(56, Math.floor((W - 12) / 6)); bx = Math.round(cx - bw * 3); },
      ini() { t = 0; if (fase === 'fim') { sub('Prato pronto!'); placar(['', 'Dá para comer!', 'Gostoso!', 'Uma delícia!'][j.estrelas]); } else comeca(passo); },
      quadro(dt, p, s, m) {
        t += dt; tAviso = Math.max(0, tAviso - dt); faca = Math.max(0, faca - dt); pitada = Math.max(0, pitada - dt); festa = Math.max(0, festa - dt); if (fase === 'fim') { venceu(j, 2600); VA.sfx('prato_feito'); return; }
        if (espera > 0) { espera -= dt; return; }
        // barulho de quem está cozinhando
        somT -= dt; if (somT <= 0) { if (passo === 1) { VA.sfx('borbulha', { vol: 0.25 + calor / 130 }); VA.sfx('estala', { vol: 0.8 }); if (calor > 88) VA.sfx('transborda'); somT = 520 - calor * 2.6; } else if (passo === 3) { VA.sfx('esteira', { vol: 0.55 }); somT = 430 - prontas * 14; } else somT = 300; }
        const bate = p.ok || m.novo;
        if (passo === 0) {
          pos += dir * dt * (0.06 + cortes.length * 0.0035); if (pos >= 100) { pos = 100; dir = -1; } if (pos <= 0) { pos = 0; dir = 1; }
          if (bate && faca < 60) { const d = Math.abs(pos - 50), v = d < 6 ? 1 : d < 16 ? 0.75 : 0.2; solta(cx + 50 - (cortes.length % 4) * 28, by + 14, [LAR, BAT, PEI][(cortes.length / 4) | 0], 8); cortes.push(v); faca = 200; VA.sfx(v > 0.5 ? 'corte' : 'corte_torto'); if (v === 1) VA.sfx('acerto', { vol: 0.35 }); diz(v === 1 ? 'PERFEITO' : v > 0.5 ? 'BOM' : 'TORTO', v === 1 ? '#ffe690' : v > 0.5 ? '#d8f8a0' : '#ffb0a0'); if (cortes.length >= CORTES) { nota[0] = cortes.reduce((a, b) => a + b, 0) / CORTES; acabou(); return; } }
          placar(PASSO(passo) + `Cortes: ${Math.min(CORTES, cortes.length)}/${CORTES}`);
        } else if (passo === 1) {
          const seg = s.ok || m.baixo; calor += (seg ? 0.034 : -0.028) * dt; calor = Math.max(0, Math.min(100, calor)); tempo += dt; alvo = 55 + Math.sin(tempo / 1900) * 22; const ok = Math.abs(calor - alvo) < 15; if (ok) dentro += dt;
          placar(PASSO(1) + (ok ? 'No ponto!' : calor > alvo ? 'Quente demais: solte!' : 'Frio demais: segure!')); if (tempo >= FERVE) { nota[1] = Math.min(1, dentro / (FERVE * 0.8)); acabou(); }
        } else if (passo === 2) {
          if (mostra >= 0) { tMostra -= dt; if (tMostra <= 0) { mostra++; tMostra = 760; if (mostra > ordem.length) mostra = -1; else VA.sfx('sino', { f: [392, 494, 587, 784][ordem[mostra - 1]], vol: 0.5 }); } placar(PASSO(2) + 'Olhe a ordem...'); return; }
          if (p.esq) { sel = (sel + 3) % 4; VA.sfx('passar'); } if (p.dir) { sel = (sel + 1) % 4; VA.sfx('passar'); }
          let usa = p.ok; if (m.novo) { const k = Math.floor((m.x - (cx - 108)) / 54); if (k >= 0 && k < 4 && m.y > by - 10 && m.y < by + 76) { sel = k; usa = true; } }
          placar(PASSO(passo) + `Sua vez: ${TEMP[sel][0]} (${vez}/${ordem.length})`); if (!usa) return; pitada = 420; VA.sfx('tempero');
          if (sel !== ordem[vez]) { erros++; VA.sfx('errou'); diz('QUASE', '#ffb0a0', 900); vez = 0; mostra = 0; tMostra = 1100; return; }
          VA.sfx('sino', { f: [392, 494, 587, 784][sel], vol: 0.5 }); vez++; if (vez < ordem.length) return;
          if (rodada === 0) { rodada = 1; diz('ISSO', '#d8f8a0'); espera = 700; nova(); return; }
          nota[2] = Math.max(0.3, 1 - erros * 0.25); acabou();
        } else {
          tNova -= dt; if (!ativa()) tNova = Math.min(tNova, 350); if (tNova <= 0 && feitas < TOTAL) { const pede = pedido(QTD[feitas]); tig.push({ x: 0, pede, falta: pede.slice(), treme: 0 }); feitas++; tNova = 4700 - feitas * 120; }
          const vel = dt / (15000 - prontas * 380); // a esteira acelera aos poucos
          for (const q of tig) { q.treme = Math.max(0, q.treme - dt); q.x += vel * (q.falta.length ? 1 : 4.5); if (q.x >= 1 && !q.caiu) { q.caiu = true; if (q.falta.length) { fora++; VA.sfx('errou'); diz('PASSOU', '#ffb0a0'); } } } tig = tig.filter((q) => !q.caiu);
          if (p.esq) { sel = (sel + 5) % 6; VA.sfx('passar'); } if (p.dir) { sel = (sel + 1) % 6; VA.sfx('passar'); }
          let usa = p.ok; if (m.novo) { const k = Math.floor((m.x - bx) / bw); if (k >= 0 && k < 6 && m.y > by + 32 && m.y < by + 84) { sel = k; usa = true; } } if (usa) poe(sel);
          placar(PASSO(passo) + `Tigelas servidas: ${prontas}/${TOTAL}`);
          if (feitas < TOTAL || tig.length) return;
          nota[3] = Math.max(0.1, prontas / TOTAL - trocas * 0.03); acabou();
        }
      },
      pinta(g, dt) {
        const fundo = (n) => (fundos[n] = fundos[n] || cenario(n, W, H, by)), img = (c, x, y, z = 1) => g.drawImage(c, Math.round(x), Math.round(y), c.width * z, c.height * z);
        const fim = fase === 'fim', conversa = fase === 'conversa'; if (j.pronto || conversa) { t += dt; tAviso = Math.max(0, tAviso - dt); faca = Math.max(0, faca - dt); pitada = Math.max(0, pitada - dt); festa = Math.max(0, festa - dt); } const N = passo, vem = antes >= 0 && espera > 900 ? (espera - 900) / 600 : 0, sl = Math.round(W * vem * vem);
        g.drawImage(fundo(N), sl, 0); if (sl) g.drawImage(fundo(antes), sl - W, 0);
        g.save(); g.translate(sl, 0);
        const gente = (k, x, y, z, corta) => { if (k === 'anao') y -= z * 5; /* o Tokinho sobe num banquinho */ const ch = VA.arte && VA.arte.chars[k]; if (!ch) return; const d = VA.dims(k); g.save(); g.beginPath(); g.rect(0, 0, W, corta); g.clip(); z *= d.esc || 1; g.drawImage(ch, 0, 0, d.fw, d.fh, Math.round(x - (d.fw * z) / 2), Math.round(y - d.pes * z), d.fw * z, d.fh * z); g.restore(); };
        const alegre = tAviso > 0 && cor !== '#ffb0a0' ? Math.abs(Math.sin(t / 70)) * 4 : 0;
        if (conversa) { const v = W > 330 ? 84 : 62; gente('cozinheiro', cx - v, by + 30 + Math.sin(t / 380), 4, by); gente(VA.estado.classe, cx + v, by + 30 + Math.sin(t / 420 + 2), 4, by); }
        else if ((N < 3 || fim) && W > 330) { gente(VA.estado.classe, cx + 146, by + 26 - alegre + Math.sin(t / 420), 3, by); gente('cozinheiro', cx - 150, by + 26 + Math.sin(t / 380 + 2), 3, by); }

        if (conversa) { /* só os dois, atrás da bancada: a fala é do HTML */ }
        else if (fim) { // o prato e as estrelas
          img(K.prato, cx - 75, by - 6); [[-34, 20, 1], [-12, 14, 4], [10, 20, 2], [28, 15, 3], [-22, 27, 5]].forEach(([x, y, k]) => img(K.ico[k], cx + x - 8, by + y - 6));
          for (let i = 0; i < 3; i++) { const t0 = 300 + i * 320, cheia = i < j.estrelas && t > t0, x = cx - 54 + i * 54, y = by - 62 - (cheia ? Math.max(0, 14 - (t - t0) / 18) : 0); for (const [e, a, b] of [[2, '#3a1c20', '#3a1c20'], [0, cheia ? '#ffe690' : '#7a5a50', cheia ? '#f0b83c' : '#6a4a44']]) for (let k = 0; k < 5; k++) { const an = -TAU / 4 + (k * TAU) / 5; for (let r = 0; r < 20; r++) circulo(g, Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r), Math.max(0, Math.round(8 - r * 0.38)) + e, r < 11 ? a : b); } if (cheia && t - t0 < dt * 1.5) { solta(x, y, ['#ffe690', '#fff6dc', '#f0b83c'], 16); VA.sfx('sino', { f: 523 + i * 130, vol: 0.5 }); } }
        } else if (N === 0) {
          img(K.tabua, cx - 98, by + 2); const n = cortes.length, qual = Math.min(2, (Math.max(0, faca > 60 ? n - 1 : n) / 4) | 0), c = K.comida[qual], feito = n - qual * 4;
          for (let i = 0; i < 5; i++) { const sx = 118 - i * 30, w = i === 0 ? 32 : 30, ox = i < feito ? (feito - i) * 5 : 0; g.drawImage(c, sx, 0, w, 44, cx - 82 + sx + ox, by + 6 + (i < feito ? 1 : 0), w, 44); if (i < feito) R(g, [LAR, BAT, PEI][qual][4], cx - 82 + sx + ox, by + 16, 2, 24); }
          const X = cx + 36 - Math.min(3, feito) * 30 + (faca > 60 ? 30 : 0); img(K.faca, X - 10, by - (faca > 60 ? 28 : 50 + Math.sin(t / 160) * 2));
          const L = 160, x0 = cx - 80, y0 = by + 70; R(g, '#2a1622', x0 - 3, y0 - 3, L + 6, 16); R(g, '#8a4a3c', x0, y0, L, 10); R(g, '#c8a040', x0 + 0.34 * L, y0, 0.32 * L, 10); R(g, '#58a84c', x0 + 0.44 * L, y0, 0.12 * L, 10); R(g, 'rgba(255,255,255,0.25)', x0, y0, L, 2); const mx = x0 + Math.round((pos * L) / 100); R(g, '#2a1622', mx - 3, y0 - 6, 7, 22); R(g, '#fff6dc', mx - 2, y0 - 5, 5, 20);
        } else if (N === 1) {
          const f = Math.floor(t / 80); for (let i = 0; i < 22; i++) { const h = (12 + ((i * 7 + f * 5) % 13)) * (0.35 + calor / 75), x = cx - 77 + i * 7; R(g, '#c8402c', x, by - h + 6, 7, h); R(g, '#ec7430', x + 1, by - h * 0.76 + 6, 5, h * 0.76); R(g, '#ffd060', x + 2, by - h * 0.44 + 6, 3, h * 0.44); }
          const py = by - 88; img(K.panelao, cx - 75, py + (calor > 80 ? (f % 2) : 0)); elipse(g, cx, py + 14, 55, 7, CALDO[0]); elipse(g, cx, py + 15, 54, 6, CALDO[1]); elipse(g, cx - 5, py + 14, 42, 4, CALDO[2]);
          for (let i = 0; i < 13; i++) { const h = (6 + ((i * 5 + f * 7) % 9)) * (0.4 + calor / 80), x = cx - 45 + i * 7; R(g, '#ec7430', x, by - h + 5, 6, h); R(g, '#ffd060', x + 1, by - h * 0.6 + 5, 4, h * 0.6); R(g, '#fffbe0', x + 2, by - h * 0.25 + 5, 2, h * 0.25); } bloco(g, cx - 84, by + 3, 168, 6, MAD); // brasa na frente
          [[1, -30], [2, -6], [3, 18], [4, 34], [1, 6]].forEach(([k, x], i) => g.drawImage(K.ico[k], 0, 0, 16, 9, Math.round(cx + x + Math.sin(t / 700 + i) * 5 - 8), Math.round(py + 7 + Math.sin(t / 300 + i * 2)), 16, 9));
          for (let i = 0; i < 4 + calor / 7; i++) { const a = (i * 47 + (f >> 1) * 13) % 96; circulo(g, cx - 48 + a, py + 12 + ((i * 13 + f) % 6), 1 + (i % 3 === 0), CALDO[4]); }
          for (let i = 0; i < 9; i++) { const y = (t / 18 + i * 23) % 90; g.fillStyle = `rgba(255,250,240,${(0.12 + calor / 420) * (1 - y / 90)})`; const r = 5 + y / 9; g.beginPath(); g.arc(cx - 40 + i * 10 + Math.sin(y / 14 + i) * 7, py + 6 - y, r, 0, TAU); g.fill(); }
          const x = Math.max(12, cx - (W > 330 ? 118 : 112)), a = 116, y0 = by - 50; R(g, '#2a1622', x - 3, y0 - 3, 22, a + 6); for (let y = 0; y < a; y++) { const v = 100 - (y / a) * 100; R(g, Math.abs(v - alvo) < 15 ? '#58a84c' : v > alvo ? '#c8503c' : '#4a7ab0', x, y0 + y, 16, 1); } R(g, 'rgba(255,255,255,0.25)', x, y0, 3, a); const my = y0 + Math.round((1 - calor / 100) * a); R(g, '#2a1622', x - 6, my - 3, 28, 7); R(g, '#fff6dc', x - 5, my - 2, 26, 5);
          R(g, '#2a1622', cx - 72, by + 44, 144, 10); R(g, '#6a3e3a', cx - 70, by + 46, 140, 6); R(g, '#f0c454', cx - 70, by + 46, Math.round((tempo / FERVE) * 140), 6); R(g, '#fdeaa0', cx - 70, by + 46, Math.round((tempo / FERVE) * 140), 2);
        } else if (N === 2) {
          TEMP.forEach(([, c], i) => { const viva = mostra > 0 ? ordem[mostra - 1] === i && tMostra > 160 : mostra < 0 && sel === i, usado = pitada > 0 && sel === i, x = cx - 108 + i * 54 + 5, y = by + 12 - (viva && mostra > 0 ? 9 : 0) - (usado ? Math.sin((pitada / 420) * Math.PI) * 14 : 0);
            if (viva) { g.fillStyle = 'rgba(255,224,138,0.34)'; g.beginPath(); g.ellipse(x + 22, by + 40, 30, 36, 0, 0, TAU); g.fill(); } elipse(g, x + 22, by + 66, 19, 3, 'rgba(30,12,20,0.4)'); img(K.pote[i], x, y); if (viva && mostra < 0) for (let k = 0; k < 5; k++) R(g, '#ffe08a', x + 18 + k, by - 2 + k - (Math.sin(t / 160) > 0 ? 1 : 0), 9 - k * 2, 1);
            if (usado) for (let k = 0; k < 14; k++) { const v = ((420 - pitada) / 420 + k / 14) % 1; R(g, c, x + 22 + Math.sin(k * 5) * 18, y - 2 - v * 30, 2, 2); } });
          for (let i = 0; i < ordem.length; i++) circulo(g, cx - (ordem.length - 1) * 7 + i * 14, by - 14, 4, '#3a1c20'), circulo(g, cx - (ordem.length - 1) * 7 + i * 14, by - 14, 3, i < vez ? '#ffe08a' : '#8a5a4c');
        } else {
          // os lenhadores esperando, do outro lado da janela
          const l = Math.min(230, cx - 14), G = ['nortenho1', 'aldeao4', 'ferreiro', 'nortenho2', 'aldeao1', 'aldeao2', 'nortenho1']; const n = Math.max(3, Math.min(7, Math.floor((l * 2 - 20) / 58)));
          for (let i = 0; i < n; i++) gente(G[i], cx + (i - (n - 1) / 2) * 60, by - 4 - (festa > 0 ? Math.abs(Math.sin(t / 80 + i)) * 6 : Math.sin(t / 500 + i * 1.7)), 2.5, by - 22);
          R(g, MAD[1], cx - l - 8, by - 24, l * 2 + 16, 8); R(g, MAD[4], cx - l - 8, by - 24, l * 2 + 16, 2);
          // esteira de couro com roletes
          const yy = by + 6, an = Math.floor(t / 34); R(g, '#2a1822', 0, yy, W, 24); for (let x = 0; x < W; x++) { const u = (((x - an) % 18) + 18) % 18; R(g, u < 2 ? '#4a3034' : u < 4 ? '#8a6458' : '#6e4c48', x, yy + 1, 1, 15); } R(g, '#a88070', 0, yy + 1, W, 1); R(g, PEN[1], 0, yy + 16, W, 7); R(g, PEN[3], 0, yy + 16, W, 1); for (let x = 9; x < W; x += 26) { circulo(g, x, yy + 19, 3, PEN[0]); R(g, PEN[4], x + Math.round(Math.cos(an / 5)), yy + 19 + Math.round(Math.sin(an / 5))); }
          const at = ativa(); for (const q of tig) {
            const x = xT(q) + (q.treme > 0 ? Math.round(Math.sin(q.treme / 18) * 3) : 0), tem = q.pede.filter((k) => !q.falta.includes(k)); if (q === at) { g.fillStyle = 'rgba(255,224,138,0.32)'; g.beginPath(); g.ellipse(x, by + 4, 26, 14, 0, 0, TAU); g.fill(); }
            img(K.tigela, x - 20, by - 10); if (tem.includes(0)) { elipse(g, x, by - 2, 15, 4, CALDO[1]); elipse(g, x - 2, by - 3, 12, 2, CALDO[2]); } tem.filter((k) => k).forEach((k, i, r) => g.drawImage(K.ico[k], 0, 0, 16, 11, Math.round(x - 8 + (i - (r.length - 1) / 2) * 9), by - 11, 16, 11));
            if (!q.falta.length) { for (let i = 0; i < 3; i++) { const y = (t / 24 + i * 9) % 24; g.fillStyle = `rgba(255,250,240,${0.5 * (1 - y / 24)})`; g.fillRect(x - 8 + i * 7, by - 12 - y, 4, 4); } continue; }
            const py = by - 58 + (q === at ? Math.round(Math.sin(t / 200)) : 4); img(K.papel, x - 21, py); if (q === at) { R(g, '#f0b83c', x - 20, py + 42, 40, 2); } q.pede.forEach((k, i) => { const a = x - 17 + (i % 2) * 17, b = py + 7 + (i >> 1) * 17, ok = !q.falta.includes(k); g.globalAlpha = ok ? 0.3 : 1; img(K.ico[k], a, b); g.globalAlpha = 1; if (ok) { linha(g, a + 3, b + 8, a + 6, b + 12, '#2c8a3c'); linha(g, a + 6, b + 12, a + 13, b + 3, '#2c8a3c'); linha(g, a + 3, b + 9, a + 6, b + 13, '#2c8a3c'); linha(g, a + 6, b + 13, a + 13, b + 4, '#2c8a3c'); } });
          }
          // caixas de ingredientes
          for (let k = 0; k < 6; k++) { const x = bx + k * bw, y = by + 38 - (sel === k ? 3 : 0), w = bw - 2; if (sel === k) R(g, '#ffe08a', x - 1, y + 2, w + 4, 42); g.drawImage(K.caixa, x + 1, y, w, 42); const z = bw > 44 ? 2 : 1.5, d = 16 * z; img(K.ico[k], x + 1 + w / 2 - d / 2, y + 5, z); }
          voos = voos.filter((v) => (v.t += dt) < 230); for (const v of voos) { const a = v.t / 230; img(K.ico[v.k], v.x + (xT(v.q) - v.x) * a - 8, v.y + (by - 6 - v.y) * a - Math.sin(a * Math.PI) * 26 - 8); }
        }
        for (let i = farelo.length - 1; i >= 0; i--) { const q = farelo[i]; q.t -= dt; if (q.t <= 0) { farelo.splice(i, 1); continue; } q.vy += dt * 0.0004; q.x += q.vx * dt; q.y += q.vy * dt; R(g, q.c, q.x, q.y, 2, 2); }
        g.restore();
        // plaquinha atrás do título e do placar (o texto é do HTML)
        if (!conversa) { const z = innerHeight / H, a = Math.min(W, Math.round(250 / z)), b = Math.round(78 / z); R(g, '#2a1822', 0, 0, a + 1, b + 1); R(g, '#4a2a30', 0, 0, a, b); R(g, '#c08a4c', 0, b - 2, a, 1); R(g, '#c08a4c', a - 2, 0, 1, b - 1); }
        // letreiro com pixels em dobro
        const letra = (txt, y, c) => { const w = txt.length * 6 + 12, { c: k, g: q } = tela(w, 12); textoPixel(q, txt, w >> 1, 3, '#2a1622'); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2]]) g.drawImage(k, cx - w + a, y + b, w * 2, 24); textoPixel(q, txt, w >> 1, 3, c); g.drawImage(k, cx - w, y, w * 2, 24); };
        if (conversa || fim) return;
        if (espera > 0 && !j.pronto && t < 1500) { const y = by - 104, w = NOMES[N].length * 12 + 60, a = Math.min(1, t / 160); g.globalAlpha = a; R(g, '#2a1622', cx - (w >> 1) - 2, y - 2, w + 4, 34); bloco(g, cx - (w >> 1), y, w, 30, ['#5a1a34', '#7e2a44', '#a43e54', '#c45c68', '#f0a09c']); R(g, OURO[3], cx - (w >> 1) + 3, y + 3, w - 6, 1); R(g, OURO[3], cx - (w >> 1) + 3, y + 26, w - 6, 1); letra(NOMES[N], y + 4, '#fff2c0'); g.globalAlpha = 1; } else if (tAviso > 0) letra(aviso, by - 92 - Math.min(8, (800 - Math.min(800, tAviso)) / 40), cor);
      } };
    // ---------- conversa com o Bastião, com a cozinha ao fundo ----------
    const B = (t) => ({ n: 'Bastião', c: 'cozinheiro', t }), EU = (t) => ({ n: VA.CLASSES[VA.estado.classe].curto, c: VA.estado.classe, t });
    const nivel = (n) => (nota[n] > 0.82 ? 0 : nota[n] > 0.55 ? 1 : 2);
    const ANTES = [
      [B('Avental no lugar? Primeiro a gente pica: cenoura, batata e peixe. Cuidado com os dedos.'), EU('Os dedos ficam fora da sopa. Entendi.')],
      [B('Agora o fogo. Se esfriar, não cozinha. Se ferver demais, queima.'), EU('E como eu sei a hora certa?'), B('A panela conta. Fique no verde e escute as bolhas.')],
      [B('Agora o segredo da casa: os temperos. Olhe a ordem e repita.'), EU('Quem inventou essa ordem?'), B('Minha avó. Ninguém discute com a minha avó.')],
      [B('Última parte: servir! Cada tigela tem um pedido. Ponha só o que está no papel.'), EU('E se eu errar?'), B('A tigela esvazia e você começa ela de novo. Rápido, que eles estão com fome!')],
    ];
    const DEPOIS = [
      ['Olha esse corte! Tudo do mesmo tamanho. Eu quase chorei, e nem tem cebola.', 'Bom corte. A panela não liga para o formato.', 'Isso é batata ou é pedra? Tudo bem. No caldo ninguém vê.'],
      ['Fervura perfeita! Sente esse cheiro!', 'Passou um pouquinho do ponto, mas está bom.', 'Grudou no fundo da panela. A gente chama de "crocante".'],
      ['Igualzinho ao da minha avó! Quem te contou?', 'Hum. Quase igual ao da minha avó.', 'Minha avó não pode saber disso. Fica entre nós.'],
      ['Todo mundo servido e ninguém reclamou! Isso nunca aconteceu!', 'Quase todas as tigelas saíram. Bom trabalho!', 'Muita tigela passou vazia. Mas ninguém vai dormir com fome.'],
    ];
    async function conversar(falas) {
      const el = document.getElementById('enigma'), cv = document.getElementById('eni-tela'), g = cv.getContext('2d'); fase = 'conversa'; t = 0; tAviso = 0; farelo.length = 0;
      el.classList.remove('oculto', 'ok'); el.classList.add('falando'); document.body.classList.add('na-cozinha'); let vivo = true, ult = performance.now();
      const roda = (a) => { if (!vivo) return; j.pinta(g, Math.max(0, Math.min(50, a - ult))); ult = a; requestAnimationFrame(roda); }; requestAnimationFrame(roda);
      try { await VA.ui.falar(falas); } finally { vivo = false; el.classList.remove('falando'); el.classList.add('oculto'); document.body.classList.remove('na-cozinha'); }
    }
    return (async () => {
      const lista = so === undefined ? [0, 1, 2, 3] : [so]; if (so === undefined) await VA.ui.falar(ANTES[0]);
      for (const n of lista) {
        passo = n; fase = 'passo'; if (!(await abrir(j))) return 0;
        const seguinte = so === undefined ? ANTES[n + 1] || [] : []; await conversar([B(DEPOIS[n][nivel(n)]), ...seguinte]);
      }
      const v = total(); j.estrelas = v > 0.82 ? 3 : v > 0.55 ? 2 : 1; fase = 'fim'; await abrir(j); return j.estrelas;
    })();
  };
})();