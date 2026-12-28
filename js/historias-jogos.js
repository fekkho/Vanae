// VANAE — os cinco minigames das histórias de personagem, um para cada uma, em tela cheia.
//   Thomas: pedra sobre pedra (roldana) · Celeste: o faro do Troy (seguir sem ser vista) · Ragnar: as letras (traçar runas)
//   Jack: os três medos (segurar o leme) · Tokinho: o fôlego do berrante (soltar na altura certa)
// Todos usam js/enigmas.js: teclado, mouse, toque e controle já funcionam. Ninguém fica preso: errar só atrasa.
(function () {
  const VA = window.VA, K = VA.enigmas.kit, D = VA.desenho, A = VA.arte34, { R, linha, circulo, elipse, tela } = D, { bloco, bola, obj, MAD, OURO, PEN } = A;
  const J = (VA.jogosHist = {}), lim = (v, a, b) => Math.max(a, Math.min(b, v)), mistura = (a, b, k) => a + (b - a) * k, P2 = VA.pintor.ruido;
  const CAL = ['#8a7a74', '#b4a296', '#d6c6b2', '#ece0ca', '#fbf4e2'];
  const ceu = (g, w, y0, y1, cores) => { const n = cores.length, h = (y1 - y0) / n; for (let i = 0; i < n; i++) { R(g, cores[i], 0, Math.round(y0 + i * h), w, Math.ceil(h)); if (i) for (let x = i % 2; x < w; x += 2) { R(g, cores[i], x, Math.round(y0 + i * h) - 1); if (x % 4 === i % 4) R(g, cores[i], x, Math.round(y0 + i * h) - 3); } } };
  const morros = (g, w, h, base, amp, f, cor, borda, s) => { for (let x = 0; x < w; x++) { const y = Math.round(base - (Math.sin(x * f + s) * 0.6 + Math.sin(x * f * 2.3 + s * 2) * 0.3) * amp); R(g, cor, x, y, 1, h - y); R(g, borda, x, y); } };
  const peca = (g, nome, x, y, vira) => { const s = VA.arte.objetos[nome]; if (!s) return; g.save(); g.translate(Math.round(x), Math.round(y)); if (vira) g.scale(-1, 1); g.drawImage(s, -(s.width >> 1), -s.height); g.restore(); };
  const pessoa = (g, id, dir, col, x, y) => { const s = VA.arte.chars[id], m = VA.dims(id); if (s) g.drawImage(s, col * m.fw, dir * m.fh, m.fw, m.fh, Math.round(x - m.fw / 2), Math.round(y - m.pes), m.fw, m.fh); };
  const estrelas = (g, w, h, n, s) => { const r = VA.rng(s); for (let i = 0; i < n; i++) R(g, r() > 0.7 ? '#ffffff' : '#a8b4e0', (r() * w) | 0, (r() * h) | 0); };
  const letra = (g, t, x, y, c) => { D.textoPixel(g, t, x + 1, y + 1, '#1a1220'); D.textoPixel(g, t, x, y, c || '#fff0c8'); };
  const cheia = (o) => K.abrir(Object.assign(o, { w: 400, h: 250, cheia: true })); // o mesmo objeto: a vitória é marcada nele

  VA.jogoKit = { ceu, morros, peca, pessoa, estrelas, letra, cheia, lim, mistura };

  // ==================== Thomas: pedra sobre pedra ====================
  // A torre é montada de verdade, peça por peça (desenhos em js/historias-mosteiro.js). A roldana balança; soltar deixa a peça cair reta.
  // Perto do meio: encaixa. Um pouco torta: as crianças empurram. Muito torta: escorrega, gira, bate no chão e quebra; aí é só tentar de novo.
  J.pedras = function () {
    const T = A.torrePecas, FILA = ['parede', 'janela', 'parede', 'rosa', 'janela', 'campanario', 'telhado'], CABO = 46, G = 0.00062, BOM = 6, SERVE = 24;
    let W, H, fundo, frente, t = 0, feitas, vez = 0, solta = null, tomba = null, cacos = [], po = [], cam = 0, baque = 0, brilho = 0, empurra = 0, fase = 0, espera = 0;
    const chao = () => H - 46, topo = () => chao() - feitas.reduce((s, p) => s + T.pecas[p.n].height, 0), atual = () => T.pecas[FILA[vez]], cx = () => Math.round(W / 2);
    const vaiVem = () => Math.sin(fase) * Math.min(W * 0.3, 104), angulo = () => Math.cos(fase) * -0.16, trilho = () => 28;
    const levanta = (x, y, n, larg) => { for (let i = 0; i < n; i++) po.push({ x: x + (Math.random() - 0.5) * larg, y, vx: (Math.random() - 0.5) * 0.07, vy: -0.02 - Math.random() * 0.04, r: 1 + Math.random() * 3, v: 520 + Math.random() * 420, t: 0 }); };
    const quebra = (x, y) => { for (let i = 0; i < 12; i++) cacos.push({ x: x + (Math.random() - 0.5) * 54, y: y - Math.random() * 14, vx: (Math.random() - 0.5) * 0.16, vy: -0.08 - Math.random() * 0.14, w: 5 + ((Math.random() * 7) | 0), h: 4 + ((Math.random() * 3) | 0), t: 0 }); VA.sfx('quebrar'); VA.sfx('pesado', { vol: 0.6 }); levanta(x, y, 16, 60); baque = 240; };
    const j = {
      titulo: 'Pedra sobre pedra', sub: 'Aperte para soltar a peça bem em cima da torre.', sair: 'Parar',
      medir(a, b) {
        W = a; H = b; const F = tela(W, H + 150), g = F.g; fundo = F.c; const c = chao() + 150; // o céu é mais alto que a tela: a vista sobe com a torre
        ceu(g, W, 0, c, ['#2f4f94', '#3f66a8', '#5684bc', '#7ba6cc', '#a8c6d8', '#d4dccc', '#f0d4a8', '#f4bc84']);
        [[0.12, 60, 26], [0.8, 40, 32], [0.62, 104, 20], [0.3, 128, 18]].forEach(([x, y, k]) => { [[0, 0, k, 5], [k * 0.5, -4, k * 0.5, 5], [-k * 0.5, 2, k * 0.5, 4]].forEach(([u, v, r, s]) => elipse(g, Math.round(x * W + u), y + v, Math.round(r), s, '#c8dcea')); elipse(g, Math.round(x * W - 2), y - 2, Math.round(k * 0.8), 3, '#eef6fa'); });
        morros(g, W, H + 150, c - 34, 22, 0.018, '#8f86a6', '#b4a8bc', 1); morros(g, W, H + 150, c - 16, 14, 0.031, '#7d6f58', '#a08c5c', 4);
        const Z = tela(W, 60), z = Z.g; frente = Z.c; R(z, '#7a6a2c', 0, 0, W, 60); R(z, '#b89c40', 0, 0, W, 3); R(z, '#d0b450', 0, 0, W, 1); R(z, '#9a8434', 0, 3, W, 46); const r = VA.rng(9); for (let i = 0; i < 360; i++) R(z, ['#b89c40', '#7a6a2c', '#d0b450'][(r() * 3) | 0], (r() * W) | 0, 4 + ((r() * 45) | 0), 2 + ((r() * 3) | 0), 1);
        for (let x = -46; x < 46; x += 11) bloco(z, cx() + x, 1 + ((x + 46) % 3), 11, 6, CAL);
      },
      ini() { feitas = [{ n: 'base', x: 0 }]; },
      quadro(dt, pr, seg, pt) {
        t += dt; fase += dt / (820 - vez * 34); baque = Math.max(0, baque - dt); brilho = Math.max(0, brilho - dt); empurra = Math.max(0, empurra - dt); espera = Math.max(0, espera - dt);
        const alvoCam = Math.max(0, trilho() + CABO + 62 - topo()); cam += (alvoCam - cam) * Math.min(1, dt / 260);
        feitas.forEach((p) => { if (p.x && !empurra) { p.x = 0; } else if (p.x) p.x *= Math.pow(0.992, dt); });
        po = po.filter((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 0.995; return p.t < p.v; });
        cacos = cacos.filter((c) => { c.t += dt; c.vy += G * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y > chao() + 6) { c.y = chao() + 6; c.vy *= -0.3; c.vx *= 0.6; } return c.t < 1600; });
        if (solta) {
          solta.v = Math.min(0.62, solta.v + G * dt); solta.y += solta.v * dt; solta.a *= Math.pow(0.985, dt);
          if (solta.y >= topo()) {
            const e = solta.x - cx(), m = Math.abs(e);
            if (m <= SERVE) {
              feitas.push({ n: solta.n, x: e }); vez++; solta = null; espera = 420; baque = 150; empurra = m <= BOM ? 90 : 620; levanta(cx() + e, topo() + T.pecas[feitas[feitas.length - 1].n].height, 10, 70); VA.sfx('pesado', { vol: 0.7 }); if (m <= BOM) { brilho = 460; VA.sfx('acerto'); } else VA.sfx('esteira', { vol: 0.5 });
              if (vez >= FILA.length) { brilho = 900; VA.sfx('sino'); K.venceu(j, 3000); }
            } else { // bateu na beirada (ou passou direto): gira para o lado e cai
              tomba = { n: solta.n, x: solta.x, y: solta.y - T.pecas[solta.n].height / 2, vx: Math.sign(e) * (m < 66 ? 0.05 : 0.01), vy: m < 66 ? -0.05 : solta.v, a: 0, va: Math.sign(e) * (m < 66 ? 0.0034 : 0.0006) }; if (m < 66) VA.sfx('pesado', { vol: 0.5 }); solta = null;
            }
          }
        } else if (tomba) { tomba.vy += G * dt; tomba.x += tomba.vx * dt; tomba.y += tomba.vy * dt; tomba.a += tomba.va * dt; if (tomba.y > chao() - 8) { quebra(tomba.x, chao() + 2); tomba = null; espera = 700; } } else if (!espera && vez < FILA.length && (pr.ok || pr.baixo || pt.novo)) { solta = { n: FILA[vez], x: cx() + vaiVem(), y: trilho() + CABO + atual().height - cam, v: 0.03, a: angulo() }; VA.sfx('balanco', { vol: 0.4 }); }
        K.placar(`Peças: ${vez}/${FILA.length}`);
      },
      pinta(g) {
        if (j.pronto) { t += 16; brilho = Math.max(0, brilho - 12); baque = 0; feitas.forEach((p) => { p.x *= 0.88; }); po.forEach((p) => { p.t += 16; }); po = po.filter((p) => p.t < p.v); } // a última peça acaba de encaixar
        const c = Math.round(cam), s = baque ? ((t / 28) | 0) % 2 : 0, y0 = chao() + c + s;
        g.drawImage(fundo, 0, -150 + Math.round(c * 0.55) - Math.round(Math.max(0, c * 0.55 - 150)));
        peca(g, 'hp_claustro0', cx() + Math.min(170, W * 0.36), y0 + 4); peca(g, 'hp_capelinha', cx() - Math.min(172, W * 0.37), y0 + 5); peca(g, 'hp_outono0', W * 0.95, y0 + 7); peca(g, 'hp_outono1', W * 0.03, y0 + 8); g.drawImage(frente, 0, y0);
        // andaime atrás da torre: cresce junto com ela
        const tp = topo() + c + s, alto = Math.min(y0, Math.max(0, tp - 14)); [-50, 47].forEach((x) => bloco(g, cx() + x, alto, 4, y0 - alto + 2, MAD)); for (let y = y0 - 30; y > alto + 4; y -= 34) { bloco(g, cx() - 54, y, 109, 3, MAD); linha(g, cx() - 47, y + 32, cx() - 40, y + 3, MAD[1]); linha(g, cx() + 48, y + 32, cx() + 41, y + 3, MAD[1]); }
        let y = y0; feitas.forEach((p) => { y -= T.pecas[p.n].height; g.drawImage(T.bordas[p.n], Math.round(cx() - 37 + p.x), y - 1); }); y = y0; feitas.forEach((p) => { const q = T.pecas[p.n]; y -= q.height; g.drawImage(q, Math.round(cx() - 36 + p.x), y); });
        if (brilho && feitas.length > 1) { const p = feitas[feitas.length - 1]; g.save(); g.globalAlpha = Math.min(0.5, brilho / 900); g.globalCompositeOperation = 'lighter'; g.drawImage(T.pecas[p.n], Math.round(cx() - 36 + p.x), y); g.restore(); }
        const gira = (o, px, py, a, dy) => { g.save(); g.translate(Math.round(px), Math.round(py)); g.rotate(Math.round(a * 24) / 24); g.drawImage(T.bordas[o], -37, dy - 1); g.restore(); };
        if (tomba) gira(tomba.n, tomba.x, tomba.y + c, tomba.a, -T.pecas[tomba.n].height / 2); if (solta) gira(solta.n, solta.x, solta.y + c, solta.a, -T.pecas[solta.n].height);
        cacos.forEach((k) => bloco(g, k.x | 0, (k.y + c) | 0, k.w, k.h, CAL)); po.forEach((p) => { g.globalAlpha = 0.7 * (1 - p.t / p.v); circulo(g, p.x | 0, (p.y + c) | 0, Math.max(1, Math.round(p.r)), '#e4d6bf'); }); g.globalAlpha = 1;
        // roldana: viga, carrinho, corda e a próxima peça
        bloco(g, 0, 17, W, 7, MAD); for (let x = 8; x < W; x += 38) { R(g, MAD[0], x, 18, 1, 5); R(g, '#8290ac', x + 3, 20, 1, 1); }
        const x = cx() + vaiVem(); if (!solta && !tomba && vez < FILA.length && !j.pronto) { const a = angulo(), px = x + Math.sin(-a) * CABO, py = trilho() + CABO * Math.cos(a); linha(g, x | 0, trilho(), px | 0, py - 12 | 0, '#e8c890'); linha(g, (x | 0) + 1, trilho(), (px | 0) + 1, py - 12 | 0, '#94703c'); [-24, 24].forEach((k) => linha(g, px | 0, py - 12 | 0, px + k | 0, py + 1 | 0, '#c8a468')); circulo(g, px | 0, py - 12 | 0, 2, '#586480'); gira(FILA[vez], px, py, a, 0); }
        bloco(g, (x | 0) - 9, 14, 18, 12, ['#23283a', '#3a4258', '#586480', '#8290ac', '#b8c6d8']); circulo(g, x | 0, 26, 4, OURO[1]); circulo(g, x | 0, 26, 2, OURO[3]);
        const pula = (i) => (brilho || j.pronto ? Math.abs(Math.sin(t / 90 + i)) * 5 : 0), lado = empurra > 90 ? 1 : 0; ['ines', 'tico', 'duda'].forEach((n, i) => pessoa(g, n, lado ? (i === 2 ? 1 : 2) : 0, 0, cx() + [-88, -70, 74][i], y0 + 14 - pula(i))); pessoa(g, 'templario', 1, 0, cx() + 98, y0 + 17);
      }, estado: () => ({ alvo: vez < FILA.length ? Math.abs(vaiVem()) : 999, n: vez, solta: !!(solta || tomba || espera) }),
    };
    return cheia(j);
  };

  // ==================== Celeste: o faro do Troy ====================
  // Uma noite inteira de caminhada em quatro trechos: o jardim, o campo de girassóis, a ponte e a estrada sem placa, já de manhã.
  // Quem solta o botão corre para a moita mais perto e se abaixa atrás dela, com o Troy.
  J.faro = function () {
    let W, H, Y, noite, manha, longe, longeM, chaoT, t = 0, eu = 0, rei = 130, olha = 0, avisa = 0, prox = 2600, susto = 0, faro = 100, anda = false, grudado = 0, esc = 0, moita = null, folhas = [], fim = 0; const FIM = 1700, LARG = FIM + 900, r = VA.rng(8);
    const TRECHO = [[0, 'O rei sai do jardim na ponta dos pés.'], [430, 'Um campo de girassóis dormindo. O rei cantarola baixinho.'], [860, 'Uma ponte de madeira. A água faz barulho e ajuda vocês.'], [1260, 'Uma estrada sem placa. O céu está clareando.']], qual = (x) => TRECHO.reduce((a, q, i) => (x >= q[0] ? i : a), 0);
    // cada desenho em quatro tons, da noite para a manhã
    const TOM = ['#5a68a8', '#7c84b8', '#c0a8b4', '#ffffff'], feitos = {}, tom = () => (eu < 900 ? 0 : eu < 1200 ? 1 : eu < 1480 ? 2 : 3);
    const tinge = (nome, k) => { const ch = nome + k; if (feitos[ch]) return feitos[ch]; const s = VA.arte.objetos[nome]; if (!s || k === 3) return s; const { c, g } = tela(s.width, s.height); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'multiply'; R(g, TOM[k], 0, 0, s.width, s.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-over'; const a = s.getContext('2d').getImageData(0, 0, s.width, s.height).data, im = g.getImageData(0, 0, s.width, s.height); for (let i = 0; i < a.length; i += 4) if (a[i] > 250 && a[i + 1] > 200 && a[i + 2] < 182 && a[i + 2] > 90) { im.data[i] = a[i]; im.data[i + 1] = a[i + 1]; im.data[i + 2] = a[i + 2]; } g.putImageData(im, 0, 0); return (feitos[ch] = c); }; // janela acesa continua acesa
    const poe = (g, nome, x, y, vira) => { const s = tinge(nome, tom()); if (!s || x < -s.width || x > W + s.width) return; g.save(); g.translate(Math.round(x), Math.round(y)); if (vira) g.scale(-1, 1); g.drawImage(s, -(s.width >> 1), -s.height); g.restore(); };
    const LISTA = [['hp_palma0', 'hp_moita_hib', 'hp_topiaria', 'hp_palma3', 'hp_sebe0', 'hp_lampiao1', 'hp_estatuarei', 'hp_palma1'], ['hp_girassol', 'hp_girassol', 'hp_girassol', 'hp_amendoeira', 'hp_girassol', 'hp_girassol', 'v_cerca', 'hp_bananeira'], [], ['hp_palma0', 'hp_moita_agave', 'hp_amendoeira', 'c3_pedra', 'hp_palma2', 'hp_moita_hib', 'hp_bananeira']];
    const cena = []; for (let x = 170; x < 1700;) { const q = qual(x), l = LISTA[q]; if (!l.length) { x += 60; continue; } cena.push([x, l[(r() * l.length) | 0], r() > 0.5, (r() * 7) | 0]); x += (q === 1 ? 17 : 44) + r() * (q === 1 ? 10 : 26); }
    cena.push([1330, 'hp_semplaca', false, 8], [1790, 'hp_casasul0', false, 0], [1905, 'hp_palma0', false, 4], [1990, 'hp_capelasol', false, 0], [2110, 'hp_casasul2', false, 2], [2200, 'hp_palma1', false, 4], [2290, 'hp_casasul1', false, 0]);
    const MOITAS = []; for (let x = 60; x < FIM + 100; x += 128) MOITAS.push([x + ((r() * 16) | 0), 'hp_moitona' + qual(x + 20)]);
    const j = {
      titulo: 'O faro do Troy', sub: 'Segure para andar atrás do rei. Quando ele parar para olhar, solte: vocês correm para a moita e se abaixam!', sair: 'Parar',
      medir(a, b) {
        W = a; H = b; Y = Math.round(H * 0.6); const luaX = (W * 0.78) | 0;
        let T = tela(W, H); noite = T.c; let g = T.g; ceu(g, W, 0, Y, ['#0c1034', '#121a46', '#1c2a62', '#2c4080', '#44599a', '#6c78ac']); estrelas(g, W, Y * 0.7, 120, 5); circulo(g, luaX, 42, 18, '#d8d8d0'); circulo(g, luaX - 1, 41, 17, '#fffce8'); circulo(g, luaX - 7, 36, 3, '#e8e4cc'); circulo(g, luaX + 5, 46, 4, '#e8e4cc');
        T = tela(W, H); manha = T.c; g = T.g; ceu(g, W, 0, Y, ['#5c8cd0', '#88acdc', '#b8c8e0', '#f0d0c0', '#ffc898', '#ffe0a0']); circulo(g, luaX, Y - 26, 22, '#ffd878'); circulo(g, luaX, Y - 26, 18, '#fff4c4'); [[60, 40], [W * 0.45, 26], [W * 0.9, 58]].forEach(([x, y]) => [[0, 0, 26], [-14, 4, 18], [16, 4, 20]].forEach(([p, q, w]) => elipse(g, (x + p) | 0, y + q, w, 5, '#fff0e4')));
        // o fundo anda devagar: mar com a lua, morros, rio, morros da vila
        const lw = W + LARG * 0.3; T = tela(lw, H); longe = T.c; g = T.g; R(g, '#28508c', 0, Y - 26, 190, 60); R(g, '#5c84b4', 0, Y - 26, 190, 1); for (let i = 0; i < 90; i++) R(g, r() > 0.6 ? '#8cb0d8' : '#3c68a0', (r() * 184) | 0, Y - 24 + ((r() * 24) | 0), 5 + ((r() * 8) | 0), 1);
        const mo = (base, amp, f, c, b, s, x0) => { for (let x = x0; x < lw; x++) { const k = Math.min(1, (x - x0) / 60), y = Math.round(base - (Math.sin(x * f + s) * 0.6 + Math.sin(x * f * 2.3 + s * 2) * 0.3) * amp * k + (1 - k) * 20); R(g, c, x, y, 1, H - y); R(g, b, x, y); if ((x * 7) % 11 < 4) R(g, b, x, y + 3 + ((x * 13) % 9)); } }; mo(Y - 26, 18, 0.016, '#2c4468', '#587498', 2, 120); mo(Y - 8, 9, 0.04, '#2a5058', '#4c7c78', 6, 150);
        T = tela(lw, H); longeM = T.c; g = T.g; g.drawImage(longe, 0, 0); g.globalCompositeOperation = 'source-atop'; R(g, 'rgba(196,206,190,0.5)', 0, 0, lw, H);
        // o chão inteiro, trecho por trecho
        T = tela(LARG + W, H - Y); chaoT = T.c; g = T.g; const gh = H - Y, N = P2, q = (x) => (x > 850 && x < 1250 ? 2 : qual(x));
        const COR = [[['#3f8454', '#4c9458', '#62a864'], ['#c4aa80', '#d6be94', '#e6d2aa']], [['#5c8640', '#6c9844', '#84ac50'], ['#a87e4c', '#bc935c', '#cea872']], null, [['#64903f', '#76a24a', '#90b85a'], ['#a87e4c', '#bc935c', '#cea872']]];
        const borda = (x, k) => Math.round(N(x, k, 26, 5) * 4 + N(x, k + 9, 7, 3)), topo = (x) => 16 + borda(x, 3), baixo = (x) => 49 + borda(x, 40), corDe = (x) => { const s = q(Math.max(0, x + ((r() * 40 - 20) | 0))); return COR[s === 2 ? q(x) : s]; };
        for (let x = 0; x < LARG + W; x++) {
          if (q(x) === 2) { R(g, '#2a6494', x, 0, 1, gh); R(g, x % 12 === 0 ? MAD[0] : MAD[x % 12 === 1 ? 4 : 3], x, 18, 1, 34); R(g, MAD[4], x, 18); R(g, MAD[0], x, 52, 1, 3); if (x === 851 || x === 1249) R(g, MAD[0], x - 1, 14, 3, 42); continue; }
          // cor lisa de base, borda da estrada com sombra em cima e luz embaixo
          const a = topo(x), b = baixo(x); for (let y = 0; y < gh; y++) { const [G, C] = corDe(x); R(g, y > a && y < b ? (y < a + 3 ? C[0] : y === b - 1 ? C[2] : C[1]) : y === a || y === b ? G[0] : y === 0 ? G[2] : G[1], x, y); }
        }
        const livreX = (x) => q(x) !== 2 && q(x + 6) !== 2, sorteia = (n, f) => { for (let i = 0; i < n; i++) { const x = (r() * (LARG + W - 8)) | 0; if (livreX(x)) f(x, COR[q(x)][0], COR[q(x)][1], i); } };
        // estrada: marcas de roda, riscos de terra e pedrinhas
        sorteia(420, (x, G, C, i) => R(g, C[0], x, (i % 2 ? 27 : 40) + ((r() * 2) | 0), 5 + ((r() * 9) | 0), 1));
        sorteia(620, (x, G, C, i) => R(g, C[i % 3 ? 2 : 0], x, 21 + ((r() * 26) | 0), 1 + ((r() * 3) | 0), 1));
        sorteia(110, (x, G, C, i) => { const y = 22 + ((r() * 24) | 0), w = i % 4 ? 2 : 4; R(g, C[0], x, y + (w >> 1), w + 1, 1); R(g, '#b0a498', x, y, w, w >> 1); R(g, '#d8d0c4', x, y, w - 1, 1); });
        // grama: tufos em V, folhas caindo na estrada e flores
        const vale = (x, y) => y < topo(x) - 1 || y > baixo(x) + 4;
        sorteia(2100, (x, G, C, i) => { const y = 3 + ((r() * (gh - 4)) | 0); if (!vale(x, y)) return; if (i % 3) { R(g, G[2], x, y - 2, 1, 2); R(g, G[2], x + 2, y - 2, 1, 2); R(g, G[0], x + 1, y - 1, 1, 2); } else R(g, G[0], x, y, 2 + ((r() * 2) | 0), 1); });
        sorteia(900, (x, G, C, i) => { if (i % 2) R(g, G[1], x, topo(x), 1, 2 + ((r() * 2) | 0)); else { const y = baixo(x); R(g, G[2], x, y - 2, 1, 3); R(g, G[1], x + 1, y - 1, 1, 2); } });
        sorteia(210, (x, G, C, i) => { const y = 4 + ((r() * (gh - 5)) | 0), c = ['#f8d86c', '#f08aa4', '#fff6e8'][i % 3]; if (!vale(x, y)) return; R(g, G[0], x + 1, y, 1, 2); R(g, c, x, y - 1, 3, 1); R(g, c, x + 1, y - 2, 1, 3); R(g, i % 3 ? '#f8d86c' : '#e09030', x + 1, y - 1); });
      },
      ini() {},
      quadro(dt, pr, seg, pt) {
        t += dt; folhas = folhas.filter((f) => (f[4] -= dt) > 0); folhas.forEach((f) => { f[0] += f[2] * dt; f[1] += f[3] * dt; f[3] += dt * 0.00016; });
        if (fim) { fim += dt; rei += dt * 0.05; if (fim < 1500) eu += dt * 0.04; anda = fim < 1500; esc = Math.max(0, esc - dt / 200); K.placar('De manhã, a estrada acaba numa vila que não está em mapa nenhum.'); if (fim > 4600) K.venceu(j, 500); return; }
        susto = Math.max(0, susto - dt); const d = rei - eu; anda = (seg.ok || seg.dir || pt.baixo) && !susto;
        if (olha > 0) { olha -= dt; if (anda && grudado > 190) { susto = 1300; VA.sfx('susto'); eu = Math.max(0, eu - 60); rei += 24; olha = 0; } } else if (avisa > 0) { avisa -= dt; if (avisa <= 0) { olha = 1400; VA.sfx('aviso', { vol: 0.4 }); } } else { rei += dt * 0.036; prox -= dt; if (prox <= 0 && rei < FIM + 60) { avisa = 700; prox = 2200 + r() * 2400; } }
        grudado = anda ? grudado + dt : 0; if (anda) eu += dt * 0.062; if (d < 60 && !susto) { susto = 1300; eu -= 60; VA.sfx('susto'); }
        // parou: escolhe a moita mais perto que não passe do rei, corre para lá e se abaixa
        if (anda) { esc = Math.max(0, esc - dt / 160); if (!esc) moita = null; } else { if (!moita) { const l = MOITAS.filter((m) => m[0] < rei - 44); moita = (l.length ? l : MOITAS).reduce((a, m) => (Math.abs(m[0] - eu) < Math.abs(a[0] - eu) ? m : a)); if (eu > 4 && !esc) VA.sfx('passar', { vol: 0.5 }); if (!esc) for (let i = 0; i < 9; i++) folhas.push([moita[0] - 26 + r() * 52, 44 + r() * 10, (r() - 0.5) * 0.06, -0.05 - r() * 0.04, 700]); } esc = Math.min(1, esc + dt / 230); }
        faro = lim(faro + (d > 210 ? -dt * 0.028 : dt * 0.02), 0, 100); if (faro <= 0) { faro = 70; eu = rei - 150; VA.sfx('latido'); }
        if (eu > FIM) { fim = 1; VA.sfx('latido'); }
        const q = TRECHO[qual(eu)][1]; K.placar(susto ? 'Ele quase viu vocês! Espere.' : olha > 0 ? (esc > 0.6 ? 'Abaixados! Ele está olhando.' : 'Ele está olhando! Solte!') : avisa > 0 ? 'Ele vai parar... solte!' : d > 210 ? 'O cheiro está sumindo. Ande!' : `${q} (${Math.min(100, Math.round((eu / FIM) * 100))}%)`);
      },
      pinta(g) {
        const cam = eu - Math.min(130, W * 0.28), dia = lim((eu - 900) / 640, 0, 1), k = tom(); g.drawImage(noite, 0, 0); if (dia) { g.globalAlpha = dia; g.drawImage(manha, 0, 0); g.globalAlpha = 1; }
        g.drawImage(longe, -Math.round(cam * 0.3 + 40), 0); if (dia) { g.globalAlpha = dia; g.drawImage(longeM, -Math.round(cam * 0.3 + 40), 0); g.globalAlpha = 1; } if (!dia) for (let i = 0; i < 12; i++) { const x = (W * 0.78 + Math.sin(i * 7 + t / 700) * (4 + i)) | 0; if (x + cam * 0.3 < 176) R(g, '#fff6d0', x - 4, Y - 25 + i * 2, 8 - (i >> 1), 1); }
        if (cam < 0) g.drawImage(chaoT, 0, 0, 200, H - Y, -Math.round(cam) - 200, Y, 200, H - Y); g.drawImage(chaoT, -Math.round(cam), Y); if (k < 3) { g.globalCompositeOperation = 'multiply'; R(g, TOM[k], 0, Y - 40, W, H); g.globalCompositeOperation = 'source-over'; }
        // o rio que corre embaixo da ponte
        for (let i = 0; i < 46; i++) { const x = 852 + ((i * 97 + t * 0.02) % 390), y = i % 2 ? (i * 5) % 16 : 58 + ((i * 7) % Math.max(8, H - Y - 60)), a = x - cam; if (a > -12 && a < W) R(g, k < 2 ? '#6c9ccc' : '#b0e0f0', a | 0, Y + y, 9, 1); }
        cena.forEach(([x, n, v, b]) => poe(g, n, x - cam, Y + 12 + b, v)); if (cam < 330) poe(g, 'hp_palacete1', 40 - cam, Y + 12);
        for (let x = 856; x < 1250; x += 26) { const a = Math.round(x - cam); if (a > -6 && a < W + 6) { R(g, MAD[0], a - 1, Y + 6, 5, 15); R(g, MAD[k < 2 ? 1 : 3], a, Y + 7, 3, 13); R(g, MAD[0], a, Y + 9, 27, 3); R(g, MAD[k < 2 ? 1 : 2], a, Y + 9, 26, 2); } }
        if (dia < 0.6) for (let i = 0; i < 16; i++) { const x = ((i * 83 - cam * 0.8 + Math.sin(t / 900 + i) * 14) % (W + 40) + W + 40) % (W + 40) - 20, y = Y - 12 + ((i * 29) % 60) + Math.sin(t / 500 + i * 2) * 5; if (Math.sin(t / 330 + i * 3) > -0.2) { R(g, '#fff8a8', x | 0, y | 0, 2, 2); g.globalAlpha = 0.25; circulo(g, x | 0, y | 0, 3, '#e8f078'); g.globalAlpha = 1; } } // vaga-lumes
        if (!fim) for (let x = Math.ceil(eu / 20) * 20 + 40; x < rei - 8; x += 20) { const s = Math.sin(t / 240 + x), a = x - cam; circulo(g, a | 0, (Y + 42 + s * 2) | 0, 1, '#ffd45c'); R(g, '#fff4c0', a | 0, (Y + 41 + s * 2) | 0); } // o cheiro do rei
        const parado = olha > 0 || avisa > 0, rx = rei - cam, ry = Y + 38; elipse(g, rx | 0, ry, 9, 3, 'rgba(10,8,24,0.35)');
        if (olha > 0) { g.fillStyle = 'rgba(255,236,160,0.2)'; g.beginPath(); g.moveTo(rx - 5, ry - 14); g.lineTo(rx - 210, ry - 46); g.lineTo(rx - 210, ry + 26); g.fill(); g.fillStyle = 'rgba(255,236,160,0.16)'; g.beginPath(); g.moveTo(rx - 5, ry - 14); g.lineTo(rx - 160, ry - 24); g.lineTo(rx - 160, ry + 14); g.fill(); }
        pessoa(g, 'otto', olha > 0 ? 1 : 2, parado ? 0 : 1 + (((t / 110) | 0) % 7), rx, ry); { const lx = rx + (olha > 0 ? -9 : 9); circulo(g, lx | 0, ry - 11, 5, 'rgba(255,220,110,0.35)'); R(g, '#3a2a30', (lx | 0) - 2, ry - 15, 5, 7); R(g, '#ffe28a', (lx | 0) - 1, ry - 14, 3, 5); } if (avisa > 0) letra(g, '?', rx, ry - 48, '#ffe08a'); if (olha > 0) letra(g, '!', rx, ry - 48, '#ff8a7c');
        // Celeste e Troy: andando na estrada, correndo para a moita ou abaixados atrás dela
        const e = esc * esc * (3 - 2 * esc), bx = moita ? moita[0] : eu, espia = moita && esc >= 1 && !parado && !susto ? 1 : 0, corre = esc > 0 && esc < 1, vira = moita && bx < eu && corre;
        const cx = mistura(eu - 8, bx - 12, e) - cam, cy = Y + mistura(42, espia ? 64 : 74, e), tx = mistura(eu + 22, bx + 18, e) - cam, ty = Y + mistura(44, espia ? 63 : 74, e), mexe = anda || corre;
        const f = (corre ? 'correr|' : 'andar|') + (((t / (corre ? 50 : 75)) | 0) % 8), tr = VA.arte.objetos[`troy|${vira ? 'e' : 'd'}|` + (mexe ? f : 'parado|' + (((t / 260) | 0) % 2))];
        if (esc < 0.5) { elipse(g, cx | 0, cy | 0, 9, 3, 'rgba(10,8,24,0.35)'); elipse(g, tx | 0, ty | 0, 9, 3, 'rgba(10,8,24,0.35)'); } if (tr) g.drawImage(tr, Math.round(tx - tr.width / 2), Math.round(ty - tr.height + 1)); pessoa(g, 'paladina', vira ? 1 : 2, mexe ? 1 + (((t / (corre ? 60 : 95)) | 0) % 7) : 0, cx, cy); if (susto) letra(g, '!', cx, cy - 48, '#ff8a7c');
        MOITAS.forEach(([x, n]) => { const s = moita && moita[0] === x && esc < 1 && esc > 0 ? Math.round(Math.sin(t / 26) * 2) : 0; poe(g, n, x - cam + s, Y + 94); }); folhas.forEach(([x, y]) => { R(g, k < 2 ? '#4a9468' : '#7cc060', (x - cam) | 0, (Y + y) | 0, 3, 2); });
        const bw = 90, b0 = (W >> 1) - 45; R(g, '#1a1220', b0 - 2, 8, bw + 4, 9); R(g, '#3a3050', b0, 10, bw, 5); R(g, faro < 35 ? '#e8604c' : '#ffd45c', b0, 10, (bw * faro) / 100, 5); letra(g, 'FARO', W >> 1, 20);
      }, estado: () => ({ olha: olha > 0 || avisa > 0 || susto > 0, d: rei - eu, eu }),
    };
    return cheia(j);
  };

  // ==================== Ragnar: as letras ====================
  // cada letra é um caminho pelos pontos: [coluna, linha]
  const LETRAS = { F: [[2, 0], [1, 0], [0, 0], [0, 1], [1, 1], [0, 1], [0, 2]], I: [[1, 0], [1, 1], [1, 2]], C: [[2, 0], [1, 0], [0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], A: [[0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1], [1, 1], [2, 1], [2, 2]] };
  J.letras = function () {
    let W, H, fundo, t = 0, fase = 0, passo = 0, erro = 0, feito = 0, dica = 0, riscos = []; const ORD = [['F', 'F de FOGO', true], ['I', 'I de IRMÃO', true], ['C', 'C de CASA', true], ['A', 'A de ABRIGO', true], ['F', 'F, sem olhar o desenho', false], ['I', 'I, sem olhar o desenho', false], ['C', 'C, sem olhar o desenho', false], ['A', 'A, sem olhar o desenho', false]];
    const px = (p) => [Math.round(W / 2 + (p[0] - 1) * 44), Math.round(H * 0.47 + (p[1] - 1) * 44)], cam = () => LETRAS[ORD[fase][0]];
    function tenta(c, l) {
      const L = cam(), de = L[passo], para = L[passo + 1]; if (!para) return;
      if (para[0] === c && para[1] === l) { riscos.push([de, para]); passo++; VA.sfx('letra'); erro = 0; if (passo === L.length - 1) { feito = 900; VA.sfx('acerto'); } }
      else { erro = 320; dica = 1600; VA.sfx('errou', { vol: 0.5 }); }
    }
    const j = {
      titulo: 'As letras da Sigrid', sub: 'Siga o traço de ponto em ponto: setas, controle ou o dedo. Depois, faça de memória.', sair: 'Parar',
      medir(a, b) { W = a; H = b; const T = tela(W, H); fundo = T.c; const g = T.g; ceu(g, W, 0, H, ['#1a1c3c', '#242a54', '#343c6c', '#4a5484']); estrelas(g, W, H * 0.3, 40, 3); R(g, '#c4d4ec', 0, H - 46, W, 46); R(g, '#f0f6fe', 0, H - 46, W, 2); for (let i = 0; i < 70; i++) R(g, '#dbe7f6', (i * 71) % W, H - 42 + ((i * 11) % 40), 5, 1); g.drawImage(A.obj(190, 168, (q) => { bloco(q, 1, 10, 188, 156, PEN); elipse(q, 95, 14, 86, 12, PEN[3]); elipse(q, 90, 11, 74, 7, PEN[4]); for (let i = 0; i < 90; i++) R(q, PEN[i % 3 ? 3 : 1], 8 + (i * 47) % 174, 22 + (i * 29) % 138, 3, 1); R(q, '#ffffff', 40, 2, 90, 4); }), W / 2 - 95, H * 0.47 - 90); peca(g, 'c4_pinho0', W / 2 - 150, H - 20); peca(g, 'c4_pinho1', W / 2 + 156, H - 26); },
      ini() {},
      quadro(dt, pr, seg, pt) {
        t += dt; erro = Math.max(0, erro - dt); dica = Math.max(0, dica - dt);
        if (feito > 0) { feito -= dt; if (feito <= 0) { if (fase === ORD.length - 1) { K.venceu(j, 1300); return; } fase++; passo = 0; riscos = []; feito = 0; VA.sfx('pagina'); } K.placar(ORD[fase][1]); return; }
        const de = cam()[passo], v = pr.cima ? [0, -1] : pr.baixo ? [0, 1] : pr.esq ? [-1, 0] : pr.dir ? [1, 0] : null;
        if (v) { const c = de[0] + v[0], l = de[1] + v[1]; if (c >= 0 && c < 3 && l >= 0 && l < 3) tenta(c, l); }
        if (pt.baixo) for (let c = 0; c < 3; c++) for (let l = 0; l < 3; l++) { const [x, y] = px([c, l]); if (Math.hypot(pt.x - x, pt.y - y) < 15 && !(c === de[0] && l === de[1])) { const p = cam()[passo + 1]; if (p[0] === c && p[1] === l) tenta(c, l); else if (pt.novo) tenta(c, l); } }
        K.placar(`${ORD[fase][1]}  (${fase + 1}/${ORD.length})`);
      },
      pinta(g) {
        g.drawImage(fundo, 0, 0); const L = cam(), grosso = (a, b, c, e) => { for (let i = -e; i <= e; i++) { linha(g, a[0] + i, a[1], b[0] + i, b[1], c); linha(g, a[0], a[1] + i, b[0], b[1] + i, c); } };
        if (j.pronto) { ['F', 'I', 'C', 'A'].forEach((l, i) => A.runa(g, l, Math.round(W / 2 - 74 + i * 38), Math.round(H * 0.47 - 24), 6, '#ffd45c')); return; }
        if (ORD[fase][2]) for (let i = 0; i < L.length - 1; i++) grosso(px(L[i]), px(L[i + 1]), PEN[1], 3);
        for (let c = 0; c < 3; c++) for (let l = 0; l < 3; l++) { const [x, y] = px([c, l]); circulo(g, x, y, 4, PEN[0]); circulo(g, x, y, 2, PEN[2]); }
        riscos.forEach(([a, b]) => { grosso(px(a), px(b), '#7a3c14', 4); grosso(px(a), px(b), '#ffb84c', 2); grosso(px(a), px(b), '#fff0b0', 0); });
        const [x, y] = px(L[passo]), p = Math.sin(t / 160) > 0 ? 1 : 0; circulo(g, x, y, 7 + p, erro ? '#e8604c' : '#ffd45c'); circulo(g, x, y, 4, '#fff8dc');
        if ((ORD[fase][2] || dica) && L[passo + 1] && !feito) { const [a, b] = px(L[passo + 1]), k = (t / 700) % 1; circulo(g, Math.round(mistura(x, a, k)), Math.round(mistura(y, b, k)), 2, '#ffffff'); }
        pessoa(g, 'sigrid', 2, 0, W / 2 - 118, H - 16); pessoa(g, 'barbaro', 1, 0, W / 2 + 122, H - 14); if (feito) letra(g, fase < 4 ? 'ISSO!' : 'SOZINHO!', W / 2, 26, '#ffe08a');
      }, estado: () => { const a = cam()[passo], b = cam()[passo + 1]; return { feito, seta: b ? (b[0] > a[0] ? 'ArrowRight' : b[0] < a[0] ? 'ArrowLeft' : b[1] > a[1] ? 'ArrowDown' : 'ArrowUp') : null }; },
    };
    return cheia(j);
  };

  // ==================== Jack: os três medos ====================
  J.leme = function () {
    let W, H, ceus, t = 0, fase = 0, pos = 0, vel = 0, zona = 0, prog = 0, medo = 0, onda = 0, raio = 0, troca = 1700; const r = VA.rng(4);
    const MAR = [['Mar parado: o medo do Gume', 'Nada se mexe. Não brigue com o leme: toques curtos.'], ['Mar escuro: o medo da Nerina', 'Siga a luz mesmo quando ela apaga.'], ['Mar bravo: o medo do Jack', 'A onda empurra. Segure para o outro lado.']];
    const j = {
      titulo: 'Os três medos', sub: 'Esquerda e direita giram o leme (ou toque nos lados da tela). Mantenha o navio dentro da luz.', sair: 'Parar',
      medir(a, b) { W = a; H = b; ceus = [['#e8b088', '#ecc49c', '#f0d8b4', '#f4e4c8', '#f8f0dc', '#fcf8ec'], ['#04060f', '#070b1a', '#0a1024', '#0e152e', '#121a38', '#182244'], ['#1c2030', '#282e40', '#363e52', '#465066', '#58647a', '#6c7a8e']].map((c, i) => { const T = tela(W, H); ceu(T.g, W, 0, H * 0.46, c); if (i === 1) estrelas(T.g, W, H * 0.4, 26, 9); if (i === 0) { circulo(T.g, W / 2, H * 0.36 | 0, 20, '#fffaf0'); } if (i === 2) { const q = VA.rng(2); for (let k = 0; k < 34; k++) bola(T.g, q() * W, q() * H * 0.26, 24 + q() * 30, 9 + q() * 9, ['#141824', '#1e2434', '#2a3246', '#3a445a', '#4e5a70'], 9); } return T.c; }); },
      ini() {},
      quadro(dt, pr, seg, pt) {
        t += dt; raio = Math.max(0, raio - dt); if (troca > 0) { troca -= dt; K.placar(MAR[fase][0]); return; }
        const tocaE = pt.baixo && pt.x < W / 2, tocaD = pt.baixo && pt.x >= W / 2, f = (seg.esq || tocaE ? -1 : 0) + (seg.dir || tocaD ? 1 : 0), D = [0.0000016, 0.000007, 0.000009][fase], freio = [0.9995, 0.996, 0.995][fase];
        vel = (vel + f * D * dt) * Math.pow(freio, dt); if (fase === 0) vel += Math.sin(t / 900) * 0.0000003 * dt;
        if (fase === 2) { onda -= dt; if (onda <= 0) { onda = 2300 + r() * 900; j.lado = r() > 0.5 ? 1 : -1; j.bate = 900; raio = 160; VA.sfx('trovao', { vol: 0.35 }); } if (j.bate > 0) { j.bate -= dt; if (j.bate < 650) vel += j.lado * 0.000005 * dt; } }
        pos += vel * dt; if (Math.abs(pos) > 1) { pos = Math.sign(pos); vel *= -0.3; }
        const alvo = fase === 0 ? Math.sin(t / 4200) * 0.35 : fase === 1 ? Math.sin(t / 2100) * 0.62 + Math.sin(t / 3700) * 0.2 : Math.sin(t / 2700) * 0.45; zona = alvo; const larg = [0.2, 0.25, 0.27][fase], dentro = Math.abs(pos - zona) < larg;
        prog = lim(prog + (dentro ? dt / 90 : -dt / 220), 0, 100); medo = lim(medo + (dentro ? -dt / 30 : dt / 34), 0, 100); if (medo >= 100) { medo = 55; prog = Math.max(0, prog - 12); VA.sfx('onda'); }
        if (prog >= 100) { if (fase === 2) { K.venceu(j, 1400); return; } fase++; prog = 0; medo = 0; pos = 0; vel = 0; troca = 1900; VA.sfx('sinoNavio'); }
        K.placar(`${MAR[fase][0]}: ${Math.round(prog)}%`);
      },
      pinta(g) {
        const hz = Math.round(H * 0.46), amp = [1, 4, 13][fase], C = [['#d8c0a4', '#c8b49c', '#b8a898', '#f8ecd8'], ['#0a1024', '#0d1630', '#121e3e', '#2c4468'], ['#24384c', '#2e465c', '#3c586e', '#a8c4d0']][fase]; g.drawImage(ceus[fase], 0, 0); if (raio > 80) { g.globalAlpha = 0.5; R(g, '#e8f0ff', 0, 0, W, hz); g.globalAlpha = 1; }
        const inc = pos * 14 + (fase === 2 ? Math.sin(t / 600) * 8 : 0); for (let l = 0; l < 9; l++) { const y = hz + l * l * 1.7, p = 1 + l * 0.35; for (let x = 0; x < W; x += 2) { const yy = Math.round(y + Math.sin(x / (14 + l * 7) + t / (900 - l * 40) + l) * amp * p * 0.6 + (x - W / 2) * inc * 0.0032); R(g, C[l % 3], x, yy, 2, H - yy); if ((x + l * 13 + ((t / 90) | 0)) % (fase ? 23 : 61) < 5) R(g, C[3], x, yy, 2, 1); } }
        const bx = W / 2 + zona * W * 0.36 - pos * 10, ap = fase === 1 && Math.sin(t / 620) < -0.1; if (!ap || troca > 0) { const c = fase === 1 ? '255,214,110' : '255,244,190'; g.fillStyle = `rgba(${c},${fase === 1 ? 0.24 : 0.3})`; const lw = [0.2, 0.25, 0.27][fase] * W * 0.36; g.beginPath(); g.moveTo(bx - lw * 0.3, hz); g.lineTo(bx + lw * 0.3, hz); g.lineTo(bx + lw, H); g.lineTo(bx - lw, H); g.fill(); circulo(g, bx | 0, hz - 3, 4, '#fff0b0'); circulo(g, bx | 0, hz - 3, 2, '#ffffff'); }
        // a proa e o leme
        const nx = W / 2 + pos * W * 0.36, py = Math.round(H * 0.72 + Math.sin(t / 500) * amp * 0.3); for (let k = 0; k < 40; k++) { const lw = Math.round(3 + k * 0.95); R(g, MAD[k % 9 === 8 ? 1 : 2], Math.round(nx - lw), py + k, lw * 2, 1); R(g, MAD[4], Math.round(nx - lw), py + k, 2, 1); R(g, MAD[1], Math.round(nx + lw - 2), py + k, 2, 1); } linha(g, nx | 0, py + 6, nx | 0, py - 26, MAD[3]); linha(g, (nx + 1) | 0, py + 6, (nx + 1) | 0, py - 26, MAD[1]); R(g, '#c02c34', nx + 2, py - 26, 13, 8); R(g, '#f0e8d8', nx + 6, py - 24, 3, 3);
        const lx = W >> 1, ly = H - 14, gi = pos * 2.6; for (let i = 0; i < 8; i++) { const a = gi + i * 0.785; for (let k = -1; k < 2; k++) linha(g, lx + k, ly, (lx + Math.cos(a) * 44 + k) | 0, (ly + Math.sin(a) * 44) | 0, k < 0 ? MAD[4] : k ? MAD[1] : MAD[3]); } for (let i = 0; i < 200; i++) { const a = i * 0.0314; R(g, MAD[1], (lx + Math.cos(a) * 34) | 0, (ly + Math.sin(a) * 34) | 0, 4, 4); } for (let i = 0; i < 200; i++) { const a = i * 0.0314; R(g, MAD[3], (lx + Math.cos(a) * 34) | 0, (ly + Math.sin(a) * 34) | 0, 3, 2); } circulo(g, lx, ly, 9, OURO[1]); circulo(g, lx, ly, 7, OURO[3]);
        [[lx - 70, prog, '#ffd45c', 'RUMO'], [lx + 70, medo, '#a078e8', 'MEDO']].forEach(([x, v, c, n]) => { R(g, '#1a1220', x - 32, 34, 64, 8); R(g, '#3a3050', x - 30, 36, 60, 4); R(g, c, x - 30, 36, 0.6 * v, 4); letra(g, n, x, 45); });
        if (troca > 0) { g.fillStyle = 'rgba(16,10,26,0.62)'; g.fillRect(0, H * 0.3 | 0, W, 40); document.getElementById('eni-sub').textContent = MAR[fase][1]; letra(g, ['MAR PARADO', 'MAR ESCURO', 'MAR BRAVO'][fase], W / 2, (H * 0.3 | 0) + 16, '#ffe08a'); }
        if (medo > 40) { g.globalAlpha = (medo - 40) / 130; R(g, '#1a0c30', 0, 0, W, 24); R(g, '#1a0c30', 0, H - 18, W, 18); R(g, '#1a0c30', 0, 0, 18, H); R(g, '#1a0c30', W - 18, 0, 18, H); g.globalAlpha = 1; }
      }, estado: () => ({ pos, vel, zona, fase, prog }),
    };
    return cheia(j);
  };

  // ==================== Tokinho: o fôlego do berrante ====================
  // segure para encher o fôlego e solte na altura do cristal. manso: a segunda canção, mais calma e mais precisa
  J.berrante = function (manso) {
    let W, H, fundo, t = 0, vers = 0, nota = 0, ar = 0, enche = false, onda = null, erro = 0, ok = []; const MEL = manso ? [[0.3, 0.6, 0.4], [0.7, 0.5, 0.3], [0.5, 0.35, 0.2]] : [[0.35, 0.7, 0.5], [0.8, 0.45, 0.65, 0.3], [0.4, 0.75, 0.55, 0.9]], TOL = manso ? 0.075 : 0.085;
    const cx = (i) => Math.round(W * 0.42 + i * Math.min(64, W * 0.14)), cy = (v) => Math.round(H * 0.8 - v * H * 0.56), mel = () => MEL[vers];
    const j = {
      titulo: manso ? 'A canção do avô' : 'O fôlego do berrante', sub: 'Segure para encher o fôlego. Solte quando a linha chegar na altura do cristal aceso.', sair: 'Parar',
      medir(a, b) { W = a; H = b; const T = tela(W, H); fundo = T.c; const g = T.g, r = VA.rng(6); R(g, '#1a1428', 0, 0, W, H); for (let i = 0; i < 260; i++) bola(g, r() * W, r() * H, 10 + r() * 16, 8 + r() * 12, ['#171122', '#201931', '#2a2140', '#352b4f', '#43385f'], 6); elipse(g, W * 0.6, H * 0.48, W * 0.38, H * 0.42, '#100b1a'); R(g, '#3a3448', 0, H * 0.84, W, H); for (let i = 0; i < 80; i++) R(g, i % 2 ? '#4c465c' : '#2c2638', (i * 61) % W, H * 0.85 + ((i * 17) % (H * 0.15)), 7, 1); [[0.06, 0], [0.95, 1], [0.86, 2]].forEach(([k, n]) => peca(g, 'hp_cristal' + n, W * k, H * 0.9)); },
      ini() {},
      quadro(dt, pr, seg, pt) {
        t += dt; erro = Math.max(0, erro - dt);
        if (onda) { onda.x += dt * 0.42; if (onda.x >= cx(nota)) { const bom = Math.abs(onda.v - mel()[nota]) < TOL; if (bom) { ok.push(nota); nota++; VA.sfx('sino', { vol: 0.5, f: 300 + onda.v * 420 }); if (nota === mel().length) { if (vers === MEL.length - 1) { K.venceu(j, 1600); onda = null; return; } vers++; nota = 0; ok = []; VA.sfx('brilho'); } } else { erro = 700; j.fala = onda.v > mel()[nota] ? 'Ar demais!' : 'Pouco ar!'; VA.sfx('errou', { vol: 0.5 }); } onda = null; } return; }
        const aperta = seg.ok || seg.cima || pt.baixo; if (aperta) { enche = true; ar = Math.min(1, ar + dt * (manso ? 0.00042 : 0.00058)); } else if (enche) { enche = false; if (ar > 0.06) { onda = { x: W * 0.24, v: ar }; VA.sfx('chiado', { vol: 0.25 }); } ar = 0; }
        K.placar(erro ? j.fala : `Verso ${vers + 1} de ${MEL.length}`);
      },
      pinta(g) {
        g.drawImage(fundo, 0, 0); mel().forEach((v, i) => { const x = cx(i), y = cy(v), a = ok.includes(i) || j.pronto, agora = i === nota && !a; for (let k = y + 14; k < H * 0.82; k += 5) R(g, '#4a4060', x, k, 1, 3); const p = a ? ['#fff4c8', '#ffd45c'] : agora ? ['#dcfff4', '#3cb8bc'] : ['#6a5e84', '#4a4060'], s = agora ? Math.round(Math.sin(t / 180)) : 0; for (let k = -11 - s; k <= 11 + s; k++) { const w = Math.round((11 + s - Math.abs(k)) * 0.62); R(g, p[1], x - w, y + k, w * 2 + 1, 1); R(g, p[0], x - w, y + k, w, 1); } if (agora) { g.globalAlpha = 0.25; R(g, '#80e4d8', W * 0.24, y - TOL * H * 0.56, x - W * 0.24, TOL * H * 1.12); g.globalAlpha = 1; } });
        const px = W * 0.13, py = H * 0.9; peca(g, 'hp_cadeira', px - 34, py + 2); pessoa(g, 'anao', 2, 0, px, py); for (let i = 0; i < 20; i++) { const k = i / 19; circulo(g, (px + 10 + i * 1.7) | 0, (py - 20 - Math.sin(k * 2) * 7) | 0, 1 + k * 5 | 0, i % 5 ? '#d8b078' : '#8a5a34'); }
        if (enche || ar) { const y = cy(ar), b = 18 + ar * 14; circulo(g, W * 0.24 | 0, y, 4, '#fff4c8'); R(g, '#ffe08a', W * 0.24, y, W * 0.7, 1); R(g, '#1a1220', W * 0.04, cy(1), 8, cy(0) - cy(1)); R(g, ar > 0.92 ? '#e8604c' : '#80e4d8', W * 0.04 + 1, y, 6, cy(0) - y); void b; }
        if (onda) { const y = cy(onda.v); for (let k = 0; k < 4; k++) { const x = onda.x - k * 9; for (let a = -1; a <= 1; a += 0.1) R(g, k ? '#3cb8bc' : '#dcfff4', (x + Math.cos(a) * 9) | 0, (y + Math.sin(a) * 12) | 0, 2, 1); } }
        if (erro) letra(g, j.fala.toUpperCase(), W / 2, 30, '#ff8a7c');
      }, estado: () => ({ alvo: mel()[nota], ar, onda: !!onda }),
    };
    return cheia(j);
  };
})();
