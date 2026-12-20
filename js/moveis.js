// VANAE — móveis e decoração (taverna e quartos do andar de cima), desenhados em pixel art por código.
(function () {
  const VA = window.VA;
  const { R, circulo, elipse, linha, tom, obj, tela } = VA.desenho;
  const MAD = '#6a4224', MAD2 = '#8a5a34', MAD3 = '#4a2c18', OURO = '#d8b048', ACO = '#c8ccd6', ACO2 = '#8a90a0';

  // ---------- cama + coberta (a coberta é desenhada de novo por cima do herói deitado) ----------
  const CORES_CAMA = {
    templario: ['#e8e4dc', '#b02020'], paladina: ['#3a5a9a', '#e8d070'], barbaro: ['#7a5a3a', '#c8b088'],
    pirata: ['#7a1a1a', '#1a1414'], anao: ['#3a6a3a', '#d8b048'], youssef: ['#5a2a5a', '#c8a050'],
  };
  VA.CORES_CAMA = CORES_CAMA;
  function coberta(g, cor, faixa) {
    R(g, cor, 2, 15, 22, 21); R(g, tom(cor, 1.18), 2, 15, 22, 2); R(g, tom(cor, 0.8), 2, 34, 22, 2);
    R(g, faixa, 2, 20, 22, 2); R(g, faixa, 2, 29, 22, 1);
    for (let y = 23; y < 34; y += 3) R(g, tom(cor, 0.9), 4 + (y % 2), y, 1, 1), R(g, tom(cor, 0.9), 20, y + 1, 1, 1);
  }
  function cama([cor, faixa]) {
    return obj(26, 38, (g) => {
      R(g, MAD3, 1, 1, 24, 7); R(g, MAD2, 2, 2, 22, 2); R(g, MAD3, 1, 8, 2, 29); R(g, MAD3, 23, 8, 2, 29);
      R(g, '#e8e0d0', 3, 8, 20, 28); // lençol
      R(g, '#f4f0e8', 6, 9, 14, 6); R(g, '#d8d0c0', 6, 14, 14, 1); // travesseiro
      coberta(g, cor, faixa);
      R(g, MAD3, 1, 35, 24, 2);
    });
  }
  function cobertaSo([cor, faixa]) { const { c, g } = tela(26, 38); coberta(g, cor, faixa); return c; }

  // ---------- escada que sobe (taverna) ----------
  // Visão 3/4: a escada sobe pela parede do fundo até uma porta iluminada no andar de cima.
  // Pistas de "subida" (refs: RPG Maker "Making Your Own Stair Tiles", SLYNYRD Pixelblog 35):
  // largura constante (afinar no alto parece túnel descendo), piso do degrau claro e espelho
  // (a face que olha para nós) bem mais escuro embaixo de cada piso, luz vindo de cima
  // (degraus do alto mais claros), patamar plano e porta com luz quente, não um buraco preto.
  const escada = () => obj(48, 96, (g) => {
    const cx = 24, hw = 13, N = 12, Y0 = 34, PASSO = 5;
    // --- porta no andar de cima: batente de pedra em arco + corredor iluminado ---
    for (let y = 0; y < 27; y++) {
      const curva = y < 7 ? Math.round(Math.sqrt(49 - (7 - y) ** 2)) : 7;
      R(g, y % 6 === 5 ? '#5a565e' : '#77737c', cx - 7 - curva - 3, y + 1, (7 + curva + 3) * 2, 1);
      if (y >= 3) {
        const w = 2 + curva; // abertura
        const k = (y - 3) / 23; // o corredor clareia perto do chão, onde bate a luz
        R(g, tom('#4a2a14', 0.7 + k * 0.9), cx - w - 2, y + 1, (w + 2) * 2, 1);
      }
    }
    [[cx - 16, 9], [cx + 13, 9], [cx - 16, 17], [cx + 13, 17], [cx - 5, 1], [cx + 3, 2]].forEach(([x, y]) => R(g, '#9a96a0', x, y, 3, 1));
    // tábuas do andar de cima vistas pela porta + lampião aceso lá dentro
    for (let y = 20; y < 27; y += 2) R(g, tom('#b07a48', 0.9 + (y - 20) * 0.04), cx - 8, y, 16, 1);
    R(g, '#3a2414', cx - 1, 9, 2, 3); R(g, '#ffb040', cx - 2, 11, 4, 3); R(g, '#fff4a0', cx - 1, 12, 2, 1);
    // soleira
    R(g, '#c8c4cc', cx - 11, 27, 22, 1); R(g, '#5a565e', cx - 11, 28, 22, 1);
    // --- patamar (plano, na altura da porta) ---
    R(g, tom('#b07a48', 1.1), cx - hw, 29, hw * 2, 5);
    R(g, tom('#d09a62', 1.05), cx - hw, 29, hw * 2, 1);
    R(g, '#a02a3a', cx - 6, 29, 12, 5); R(g, '#c84a5a', cx - 6, 29, 12, 1);
    // --- degraus: piso claro (3 px) + espelho escuro (2 px); mais claros quanto mais alto ---
    for (let i = 0; i < N; i++) {
      const y = Y0 + i * PASSO, luz = 1.08 - i * 0.035;
      R(g, tom('#a8723e', luz), cx - hw, y, hw * 2, 3);            // piso
      R(g, tom('#d09a62', luz), cx - hw, y, hw * 2, 1);            // quina iluminada
      R(g, tom('#4a2c16', luz), cx - hw, y + 3, hw * 2, 2);        // espelho (face que olha pra nós)
      // passadeira: vermelha no piso, mais escura no espelho, presa por vareta de latão
      R(g, tom('#b0303e', luz), cx - 6, y, 12, 3);
      R(g, tom('#d85060', luz), cx - 6, y, 12, 1);
      R(g, tom('#6a1420', luz), cx - 6, y + 3, 12, 2);
      R(g, tom('#e8c060', luz), cx - 7, y + 3, 14, 1);             // vareta
      R(g, tom('#3a0c14', luz), cx - 6, y + 3, 1, 2); R(g, tom('#3a0c14', luz), cx + 5, y + 3, 1, 2);
    }
    // sombra na base do primeiro degrau
    R(g, 'rgba(0,0,0,0.35)', cx - hw, Y0 + N * PASSO, hw * 2, 2);
    // --- laterais: viga (banzo) + balaústres + corrimão, seguindo a escada até o patamar ---
    const fim = Y0 + N * PASSO;
    [-1, 1].forEach((lado) => {
      const x = lado < 0 ? cx - hw - 4 : cx + hw; // viga com 4 px
      R(g, MAD3, x, 28, 4, fim - 28); R(g, MAD2, x + (lado < 0 ? 1 : 1), 28, 2, fim - 28);
      R(g, tom(MAD2, 1.25), x + (lado < 0 ? 1 : 2), 28, 1, fim - 28); // luz da esquerda/de cima
      // balaústres a cada dois degraus e o corrimão por cima
      const bx = lado < 0 ? x + 1 : x + 2;
      for (let i = 0; i < N; i += 2) R(g, '#3a2414', bx, Y0 + i * PASSO - 4, 1, 5);
      R(g, MAD3, bx - 1, 22, 3, fim - 26); R(g, '#a06a3e', bx, 22, 1, fim - 26);
      // pilar de cima (junto da porta) e pilar de baixo com pomo de latão
      R(g, MAD3, bx - 1, 20, 3, 9); circulo(g, bx, 19, 1, OURO);
      const py = fim - 10;
      R(g, MAD3, bx - 2, py, 5, 96 - py); R(g, MAD2, bx - 1, py, 2, 96 - py); R(g, MAD, bx - 3, py + 3, 7, 2);
      circulo(g, bx, py - 2, 2, OURO); R(g, '#fff0a0', bx - 1, py - 3);
    });
  });
  // ---------- escada que desce (andar de cima): buraco no chão com degraus ----------
  const escadaDesce = () => obj(48, 44, (g) => {
    R(g, MAD3, 0, 0, 48, 44);
    for (let i = 0; i < 8; i++) {
      const x = 42 - i * 5;
      R(g, tom('#94633a', 1 - i * 0.09), x - 4, 3, 5, 38);
      R(g, '#2a160c', x - 4, 3, 1, 38);
    }
    R(g, '#0d0912', 3, 3, 4, 38);
    R(g, MAD2, 0, 0, 48, 3); R(g, MAD2, 0, 41, 48, 3);
    for (let x = 4; x < 46; x += 8) R(g, '#c8a050', x, 0, 2, 2);
  }, true);

  // ---------- parede ----------
  const janela = () => obj(24, 26, (g) => {
    R(g, MAD3, 1, 1, 22, 24); R(g, '#1a2450', 3, 3, 18, 19);
    for (let y = 3; y < 22; y++) R(g, tom('#1a2450', 1 + (22 - y) * 0.02), 3, y, 18, 1);
    circulo(g, 15, 8, 3, '#f0ecd0'); R(g, '#1a2450', 16, 6, 2, 3);
    [[6, 6], [9, 14], [18, 17], [5, 18]].forEach(([x, y]) => R(g, '#c8d0ff', x, y));
    R(g, MAD3, 11, 3, 2, 19); R(g, MAD3, 3, 11, 18, 2);
    R(g, MAD2, 0, 22, 24, 4); R(g, '#a06a3e', 0, 22, 24, 1);
  });
  // A mesma janela em três horários: dia (céu azul e sol), fim de tarde (laranja) e noite (lua).
  const CEUS = {
    dia: { topo: '#5aa0e0', base: '#a8d8f8', astro: '#fff4b0', brilho: '#ffffff' },
    tarde: { topo: '#5a3a7a', base: '#f0905a', astro: '#ffd070', brilho: '#ffe0a0' },
  };
  // comAstro = false: a mesma janela sem o sol/lua (só a primeira janela do cômodo mostra o astro)
  const janelaCeu = (h, comAstro = true) => obj(24, 26, (g) => {
    const c = CEUS[h];
    R(g, MAD3, 1, 1, 22, 24);
    for (let y = 3; y < 22; y++) { const k = (y - 3) / 18; R(g, k < 0.5 ? c.topo : c.base, 3, y, 18, 1); if (Math.abs(k - 0.5) < 0.06) R(g, tom(c.base, 0.9), 3, y, 18, 1); }
    if (h === 'dia') {
      if (comAstro) { circulo(g, 16, 7, 3, c.astro); R(g, c.brilho, 15, 6, 2, 1); }
      else { R(g, '#ffffff', 14, 6, 6, 2); R(g, '#ffffff', 15, 5, 3, 1); } // outra nuvem no lugar do sol
      R(g, '#ffffff', 4, 14, 6, 2); R(g, '#ffffff', 6, 13, 3, 1); R(g, '#e8f4ff', 13, 17, 5, 1);
    } else {
      if (comAstro) { circulo(g, 9, 17, 3, c.astro); R(g, c.brilho, 8, 16, 2, 1); }
      else { R(g, '#ffd070', 6, 9, 1, 1); R(g, '#ffe0a0', 16, 6, 1, 1); } // primeiras estrelas
      R(g, '#3a2a4a', 3, 20, 18, 2); R(g, '#2a1a3a', 6, 19, 4, 1); R(g, '#2a1a3a', 15, 19, 3, 1); // morros
    }
    R(g, MAD3, 11, 3, 2, 19); R(g, MAD3, 3, 11, 18, 2);
    R(g, MAD2, 0, 22, 24, 4); R(g, '#a06a3e', 0, 22, 24, 1);
  });
  // janela na parede de baixo (vista de cima: só o peitoril e o vidro refletindo o céu)
  const janelaChao = (h) => obj(32, 10, (g) => {
    const vidro = h === 'dia' ? ['#8ac8f0', '#c8e8ff'] : h === 'tarde' ? ['#e08a5a', '#ffc890'] : ['#1a2450', '#3a4a8a'];
    R(g, MAD3, 0, 0, 32, 10); R(g, vidro[0], 2, 2, 28, 5); R(g, vidro[1], 3, 2, 8, 1); R(g, vidro[1], 18, 3, 6, 1);
    R(g, MAD3, 15, 2, 2, 5); R(g, MAD2, 0, 7, 32, 3); R(g, '#a06a3e', 0, 7, 32, 1);
  });
  // feixe de luz que entra pela janela: mais largo no chão, com a sombra da cruz da janela
  const feixe = () => {
    const { c, g } = tela(40, 64);
    for (let y = 0; y < 64; y++) {
      const k = y / 63, meia = 9 + k * 11, cx = 20 + k * 4; // levemente inclinado, como o sol entrando
      const a = (1 - k) * 0.9 + 0.1;
      for (let x = Math.round(cx - meia); x < Math.round(cx + meia); x++) {
        const u = (x - (cx - meia)) / (2 * meia);
        const borda = Math.min(u, 1 - u) < 0.12 ? 0.5 : 1;
        const cruz = Math.abs(u - 0.5) < 0.05 || Math.abs(k - 0.42) < 0.035 ? 0.35 : 1; // sombra do caixilho
        g.fillStyle = `rgba(255,255,255,${(a * borda * cruz).toFixed(3)})`;
        g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  };
  // paliçada (estacas de madeira) do pátio de treino: segmento horizontal e poste lateral
  const palicadaH = () => obj(16, 26, (g) => {
    for (let x = 0; x < 16; x += 4) {
      R(g, MAD3, x, 4, 4, 22); R(g, x % 8 ? MAD : MAD2, x + 1, 4, 2, 21);
      R(g, MAD3, x + 1, 2, 2, 2); R(g, MAD2, x + 1, 1, 2, 1); // ponta
    }
    R(g, MAD3, 0, 10, 16, 2); R(g, MAD3, 0, 19, 16, 2);
  });
  const palicadaV = () => obj(6, 16, (g) => { R(g, MAD3, 0, 0, 6, 16); R(g, MAD, 1, 0, 4, 16); R(g, MAD2, 2, 0, 1, 16); for (let y = 2; y < 16; y += 5) R(g, MAD3, 0, y, 6, 1); });
  // portão do pátio de treino, visto de Tryburg (paliçada com arco e placa; dá pra ver o pátio lá dentro)
  const portaoTreino = () => obj(88, 80, (g) => {
    // céu/pátio aparecendo pelo portão
    R(g, '#6a9a3a', 30, 40, 28, 37); R(g, '#a07a4a', 34, 56, 20, 21); R(g, '#5a8a32', 30, 40, 28, 3);
    // estacas
    for (let x = 0; x < 88; x += 4) {
      if (x >= 30 && x < 58) continue;
      const alt = 34 + ((x * 7) % 5);
      R(g, MAD3, x, 80 - alt, 4, alt); R(g, x % 8 ? MAD : MAD2, x + 1, 80 - alt, 2, alt - 1);
      R(g, MAD3, x + 1, 78 - alt, 2, 2);
    }
    R(g, MAD3, 0, 56, 30, 2); R(g, MAD3, 58, 56, 30, 2); R(g, MAD3, 0, 68, 30, 2); R(g, MAD3, 58, 68, 30, 2);
    // torres do portão e viga
    R(g, MAD3, 24, 14, 8, 66); R(g, MAD2, 26, 14, 4, 66); R(g, MAD3, 56, 14, 8, 66); R(g, MAD2, 58, 14, 4, 66);
    R(g, MAD3, 20, 12, 48, 6); R(g, MAD2, 20, 12, 48, 2);
    R(g, MAD3, 23, 8, 10, 4); R(g, MAD3, 55, 8, 10, 4);
    // placa TREINO com espadas cruzadas
    R(g, MAD2, 26, 19, 36, 14); R(g, '#2a1810', 27, 20, 34, 12);
    VA.desenho.textoPixel(g, 'TREINO', 44, 23, '#ffe08a');
    linha(g, 36, 2, 52, 11, ACO); linha(g, 52, 2, 36, 11, ACO); R(g, OURO, 35, 1, 2, 2); R(g, OURO, 51, 1, 2, 2);
    // tochas nas torres
    [[22, 30], [64, 30]].forEach(([x, y]) => { R(g, '#3a2a1a', x, y, 2, 6); R(g, '#ffb040', x, y - 4, 2, 4); R(g, '#fff080', x, y - 3, 1, 2); });
  });
  // tocha de pé, para o pátio
  const tochaPe = () => obj(8, 24, (g) => {
    R(g, MAD3, 3, 8, 2, 15); R(g, MAD3, 1, 22, 6, 2); R(g, '#4a4a52', 2, 6, 4, 3);
    R(g, '#ff8030', 2, 1, 4, 5); R(g, '#ffc040', 3, 2, 2, 4); R(g, '#fff4a0', 3, 3, 1, 2);
  });

  // janela de noite sem a lua: só estrelas
  const janelaEstrelas = () => obj(24, 26, (g) => {
    R(g, MAD3, 1, 1, 22, 24);
    for (let y = 3; y < 22; y++) R(g, tom('#1a2450', 1 + (22 - y) * 0.02), 3, y, 18, 1);
    [[5, 5], [16, 4], [8, 9], [19, 14], [5, 16], [15, 19], [9, 19]].forEach(([x, y]) => R(g, '#c8d0ff', x, y));
    R(g, '#ffffff', 16, 8, 1, 1);
    R(g, MAD3, 11, 3, 2, 19); R(g, MAD3, 3, 11, 18, 2);
    R(g, MAD2, 0, 22, 24, 4); R(g, '#a06a3e', 0, 22, 24, 1);
  });

  const arandela = () => obj(8, 14, (g) => {
    R(g, '#4a4a52', 2, 7, 4, 2); R(g, '#4a4a52', 3, 9, 2, 4); R(g, '#6a6a72', 1, 6, 6, 1);
    R(g, '#e8e0c8', 3, 3, 2, 4); R(g, '#ffb040', 3, 0, 2, 3); R(g, '#fff080', 3, 1, 1, 1);
  });
  const estandarte = (cor, simb) => obj(18, 30, (g) => {
    R(g, MAD3, 0, 1, 18, 2); R(g, cor, 2, 3, 14, 22);
    for (let x = 2; x < 16; x += 4) R(g, cor, x, 25, 2, 3);
    R(g, tom(cor, 0.8), 2, 3, 1, 22); simb(g);
  });
  const mapaParede = () => obj(32, 24, (g) => {
    R(g, '#e0cfa0', 1, 1, 30, 22); R(g, '#c8b080', 1, 1, 30, 1); R(g, '#b89868', 1, 22, 30, 1);
    R(g, '#8ab0c8', 2, 2, 28, 20);
    elipse(g, 11, 10, 7, 5, '#a8c070'); elipse(g, 22, 14, 6, 4, '#98b060'); elipse(g, 8, 17, 3, 2, '#b8c880');
    R(g, '#6a8a40', 10, 8, 2, 2); R(g, '#c02a2a', 12, 10, 2, 2); R(g, '#c02a2a', 23, 13, 2, 2);
    linha(g, 13, 11, 22, 13, '#5a3a22');
    R(g, '#5a3a22', 26, 3, 3, 3); R(g, '#e0cfa0', 27, 4);
  });
  // cabeça de dragão empalhada (troféu do Ragnar)
  const cabecaDragao = () => obj(34, 26, (g) => {
    elipse(g, 17, 6, 9, 5, MAD3); elipse(g, 17, 5, 8, 4, MAD2); // placa
    elipse(g, 17, 13, 9, 7, '#3a6a3a'); elipse(g, 17, 18, 6, 6, '#3a6a3a'); elipse(g, 17, 21, 5, 4, '#4a7a4a');
    linha(g, 9, 9, 3, 2, '#e8e0c8'); linha(g, 25, 9, 31, 2, '#e8e0c8'); linha(g, 10, 9, 4, 3, '#c8c0a8'); linha(g, 24, 9, 30, 3, '#c8c0a8');
    R(g, '#ffd040', 13, 13, 2, 2); R(g, '#ffd040', 19, 13, 2, 2); R(g, '#1a1010', 14, 13); R(g, '#1a1010', 19, 13);
    R(g, '#1a1010', 15, 22, 1, 1); R(g, '#1a1010', 18, 22, 1, 1);
    R(g, '#f0f0e0', 13, 24, 1, 2); R(g, '#f0f0e0', 20, 24, 1, 2);
  });
  const quadroDama = () => obj(24, 30, (g) => {
    R(g, OURO, 1, 1, 22, 28); R(g, '#8a6a20', 1, 28, 22, 1); R(g, '#2a1820', 3, 3, 18, 24);
    R(g, '#a01a2a', 7, 15, 10, 12); R(g, '#c02a3a', 8, 15, 3, 12); // vestido
    R(g, '#f0d0b0', 10, 8, 5, 6); R(g, '#3a1a10', 9, 6, 7, 3); R(g, '#3a1a10', 9, 8, 1, 7); R(g, '#3a1a10', 15, 8, 1, 7);
    R(g, '#c02a3a', 9, 13, 1, 1); R(g, '#e8c870', 11, 15, 3, 1);
  });

  // ---------- móveis ----------
  const vaso = () => obj(14, 22, (g) => {
    R(g, '#9a5a3a', 3, 14, 8, 7); R(g, '#b06a44', 2, 13, 10, 2); R(g, '#7a4028', 3, 19, 8, 2);
    [[7, 4, 4], [4, 8, 3], [10, 8, 3], [7, 10, 3]].forEach(([x, y, r]) => circulo(g, x, y, r, '#3a7a30'));
    [[6, 3], [4, 7], [10, 7], [8, 9]].forEach(([x, y]) => R(g, '#5aa648', x, y));
  });
  const mesaDados = () => obj(36, 24, (g) => {
    elipse(g, 18, 8, 16, 7, '#6a3e22'); elipse(g, 18, 7, 15, 6, '#8a5a34'); elipse(g, 18, 7, 13, 5, '#2a5a3a'); // feltro verde
    R(g, '#5a3418', 8, 13, 3, 9); R(g, '#5a3418', 25, 13, 3, 9);
    R(g, '#f0e8d0', 9, 4, 5, 6); R(g, '#c8b890', 10, 6, 3, 1); R(g, '#c8b890', 10, 8, 2, 1); // ficha
    // d20
    R(g, '#c02a2a', 19, 4, 4, 4); R(g, '#e04a4a', 20, 4, 2, 1); R(g, '#ffffff', 20, 6, 1, 1);
    R(g, '#3a5aa0', 24, 8, 3, 3); R(g, '#ffffff', 25, 9);
    R(g, '#e8e0c0', 15, 1, 2, 4); R(g, '#ffd070', 15, 0, 2, 1);
  });
  const tapete = (cor, borda) => obj(60, 38, (g) => {
    R(g, borda, 0, 0, 60, 38); R(g, cor, 3, 3, 54, 32);
    for (let x = 6; x < 54; x += 6) { R(g, tom(cor, 1.2), x, 8, 2, 2); R(g, tom(cor, 1.2), x + 3, 28, 2, 2); }
    elipse(g, 30, 19, 10, 6, tom(cor, 0.75)); elipse(g, 30, 19, 6, 3, borda);
    for (let x = 1; x < 60; x += 3) { R(g, borda, x, 38 - 1, 1, 1); }
  }, true);
  const bau = (cor) => obj(20, 16, (g) => {
    R(g, cor, 1, 4, 18, 11); R(g, tom(cor, 1.2), 1, 1, 18, 4); R(g, tom(cor, 1.35), 2, 1, 16, 1);
    R(g, '#4a4a52', 1, 5, 18, 1); R(g, '#4a4a52', 4, 1, 2, 14); R(g, '#4a4a52', 14, 1, 2, 14);
    R(g, OURO, 9, 6, 2, 3);
  });
  const bauTesouro = () => obj(22, 20, (g) => {
    R(g, '#5a3418', 2, 0, 18, 7); R(g, '#7a4a26', 3, 1, 16, 5); // tampa aberta
    R(g, '#ffd040', 2, 7, 18, 3); [[4, 6], [8, 5], [13, 6], [17, 5]].forEach(([x, y]) => circulo(g, x, y, 1, '#ffe070'));
    R(g, '#c02a3a', 10, 6, 2, 2); R(g, '#3a8aff', 15, 7);
    R(g, '#7a4a26', 1, 9, 20, 10); R(g, '#4a4a52', 1, 9, 20, 1); R(g, '#4a4a52', 5, 9, 2, 10); R(g, '#4a4a52', 15, 9, 2, 10);
  });
  const mesinha = () => obj(14, 16, (g) => {
    R(g, MAD, 1, 2, 12, 6); R(g, MAD2, 1, 2, 12, 1); R(g, MAD3, 2, 8, 2, 7); R(g, MAD3, 10, 8, 2, 7);
    R(g, '#e8e0c8', 6, -1 + 1, 2, 3); R(g, '#ffb040', 6, 0, 2, 1);
  });
  // plaquinha da porta: madeira pendurada num prego, com o símbolo do dono do quarto
  const SIMBOLOS = {
    templario: (g) => { R(g, '#b02020', 8, 4, 2, 8); R(g, '#b02020', 5, 6, 8, 2); },
    paladina: (g) => { circulo(g, 9, 8, 2, OURO); [[9, 4], [9, 12], [5, 8], [13, 8], [6, 5], [12, 5], [6, 11], [12, 11]].forEach(([x, y]) => R(g, OURO, x, y)); },
    barbaro: (g) => { linha(g, 5, 12, 12, 5, '#3a2414'); elipse(g, 12, 6, 2, 2, ACO); },
    pirata: (g) => { circulo(g, 9, 7, 3, '#f0ecd8'); R(g, '#1a1414', 7, 7); R(g, '#1a1414', 10, 7); R(g, '#f0ecd8', 8, 10, 3, 2); linha(g, 5, 12, 13, 5, '#f0ecd8'); },
    anao: (g) => { linha(g, 5, 12, 12, 5, '#3a2414'); linha(g, 9, 4, 14, 8, ACO); },
    youssef: (g) => { R(g, '#c8a040', 6, 6, 6, 7); R(g, '#ffffff', 6, 4, 6, 2); R(g, '#a07a30', 12, 7, 2, 4); },
  };
  const placaDono = (dono) => obj(18, 16, (g) => {
    linha(g, 9, 0, 3, 3, '#3a2414'); linha(g, 9, 0, 15, 3, '#3a2414'); R(g, OURO, 8, 0, 2, 1); // cordinha e prego
    R(g, MAD2, 1, 3, 16, 12); R(g, '#a06a3e', 1, 3, 16, 1); R(g, MAD3, 1, 14, 16, 1);
    SIMBOLOS[dono](g);
  });

  // templário
  const armadura = () => obj(20, 32, (g) => {
    R(g, MAD3, 9, 22, 2, 9); R(g, MAD3, 5, 30, 10, 2);
    R(g, ACO2, 5, 8, 10, 12); R(g, ACO, 6, 9, 8, 10); R(g, '#e8e8e8', 7, 9, 6, 10); R(g, '#b02020', 9, 10, 2, 8); R(g, '#b02020', 7, 12, 6, 2);
    R(g, ACO2, 2, 8, 3, 8); R(g, ACO2, 15, 8, 3, 8);
    R(g, ACO2, 6, 1, 8, 7); R(g, ACO, 7, 1, 6, 5); R(g, '#1a1a22', 7, 4, 6, 1); R(g, '#1a1a22', 9, 3, 2, 3);
    // escudo encostado
    R(g, '#9aa0aa', 12, 16, 8, 10); R(g, '#ecebe6', 13, 17, 6, 8); R(g, '#b02020', 15, 17, 2, 8); R(g, '#b02020', 13, 20, 6, 2);
  });
  const altar = () => obj(22, 20, (g) => {
    R(g, MAD, 1, 6, 20, 6); R(g, MAD2, 1, 6, 20, 1); R(g, MAD3, 2, 12, 3, 7); R(g, MAD3, 17, 12, 3, 7);
    R(g, '#2a3a6a', 7, 4, 8, 3); R(g, OURO, 10, 4, 2, 3); // livro
    [3, 18].forEach((x) => { R(g, '#e8e0c8', x, 1, 2, 5); R(g, '#ffb040', x, 0, 2, 1); });
  });
  // paladina
  const simboloSol = () => obj(22, 22, (g) => {
    for (let a = 0; a < 8; a++) { const ang = (a * Math.PI) / 4; linha(g, 11, 11, Math.round(11 + Math.cos(ang) * 10), Math.round(11 + Math.sin(ang) * 10), OURO); }
    circulo(g, 11, 11, 5, OURO); circulo(g, 11, 11, 3, '#f0d070'); R(g, '#fff4c0', 10, 9, 2, 2);
  });
  const camaTroy = () => obj(24, 14, (g) => {
    elipse(g, 12, 8, 11, 5, '#8a3a2a'); elipse(g, 12, 8, 8, 3, '#c8a878');
    R(g, '#f0ecd8', 15, 6, 5, 2); R(g, '#f0ecd8', 14, 5, 1, 1); R(g, '#f0ecd8', 14, 8, 1, 1); R(g, '#f0ecd8', 20, 5, 1, 1); R(g, '#f0ecd8', 20, 8, 1, 1); // osso
    R(g, '#c02a2a', 6, 7, 3, 3); // bolinha
  });
  const penteadeira = () => obj(24, 30, (g) => {
    elipse(g, 12, 8, 7, 8, OURO); elipse(g, 12, 8, 5, 6, '#a8c8e0'); R(g, '#e0f0ff', 9, 4, 2, 4);
    R(g, MAD, 1, 16, 22, 6); R(g, MAD2, 1, 16, 22, 1); R(g, MAD3, 2, 22, 20, 7); R(g, OURO, 11, 25, 2, 1);
    R(g, '#3a7a30', 19, 11, 1, 5); circulo(g, 19, 10, 2, '#e86a9a'); circulo(g, 4, 12, 2, '#f6d84a'); R(g, '#3a7a30', 4, 13, 1, 3);
  });
  // bárbaro
  const tapeteUrso = () => obj(46, 34, (g) => {
    elipse(g, 23, 18, 15, 11, '#6a4a2a'); elipse(g, 23, 18, 12, 8, '#7a5a34');
    [[6, 8], [40, 8], [6, 28], [40, 28]].forEach(([x, y]) => { elipse(g, x, y, 5, 3, '#6a4a2a'); R(g, '#e8e0c8', x - 3, y, 1, 1); R(g, '#e8e0c8', x + 3, y, 1, 1); });
    circulo(g, 23, 4, 5, '#6a4a2a'); R(g, '#1a1010', 21, 3); R(g, '#1a1010', 25, 3); R(g, '#2a1a10', 22, 6, 3, 2);
  });
  const machados = () => obj(26, 24, (g) => {
    linha(g, 3, 22, 22, 3, MAD); linha(g, 4, 22, 23, 3, MAD2); linha(g, 22, 22, 3, 3, MAD); linha(g, 23, 22, 4, 3, MAD2);
    [[20, 4], [5, 4]].forEach(([x, y]) => { elipse(g, x, y + 2, 4, 3, ACO2); elipse(g, x, y + 2, 3, 2, ACO); });
    circulo(g, 13, 13, 4, '#7a5a3a'); circulo(g, 13, 13, 2, '#a08060'); // escudo redondo
  });
  // pirata
  const mapaTesouro = () => obj(24, 20, (g) => {
    R(g, '#d8c090', 1, 1, 22, 18); R(g, '#b89868', 1, 1, 1, 18); R(g, '#b89868', 22, 1, 1, 18);
    linha(g, 4, 15, 8, 10, '#8a2a1a'); linha(g, 8, 10, 13, 12, '#8a2a1a'); linha(g, 13, 12, 17, 6, '#8a2a1a');
    linha(g, 16, 5, 19, 8, '#c02a2a'); linha(g, 19, 5, 16, 8, '#c02a2a');
    elipse(g, 7, 6, 3, 2, '#98a860'); R(g, '#5a7ab0', 3, 3, 2, 1);
  });
  const leme = () => obj(24, 24, (g) => {
    for (let a = 0; a < 8; a++) { const ang = (a * Math.PI) / 4; linha(g, 12, 12, Math.round(12 + Math.cos(ang) * 11), Math.round(12 + Math.sin(ang) * 11), MAD2); }
    circulo(g, 12, 12, 8, MAD); circulo(g, 12, 12, 6, '#00000000'); g.clearRect(7, 7, 11, 11);
    for (let a = 0; a < 8; a++) { const ang = (a * Math.PI) / 4; linha(g, 12, 12, Math.round(12 + Math.cos(ang) * 6), Math.round(12 + Math.sin(ang) * 6), MAD2); }
    circulo(g, 12, 12, 2, OURO);
  });
  const navioGarrafa = () => obj(18, 20, (g) => {
    R(g, MAD, 1, 12, 16, 3); R(g, MAD2, 1, 12, 16, 1); R(g, MAD3, 2, 15, 2, 4); R(g, MAD3, 14, 15, 2, 4);
    elipse(g, 9, 8, 7, 4, '#a8d0c8'); R(g, '#e0f0f0', 4, 6, 3, 1); R(g, MAD2, 15, 7, 2, 2);
    R(g, '#5a3418', 6, 9, 6, 2); R(g, '#f0ecd8', 8, 5, 1, 4); R(g, '#f0ecd8', 9, 6, 2, 2); R(g, '#1a1414', 8, 4, 2, 1);
  });
  // anão
  const bigorna = () => obj(22, 16, (g) => {
    R(g, '#3a3a42', 3, 2, 16, 4); R(g, '#5a5a62', 3, 2, 16, 1); R(g, '#3a3a42', 0, 3, 4, 2);
    R(g, '#2a2a32', 7, 6, 8, 5); R(g, '#3a3a42', 4, 11, 14, 4);
    R(g, MAD, 14, 0, 6, 2); R(g, '#d8b048', 13, -1 + 1, 2, 3); // martelinho
  });
  const carrinho = () => obj(26, 20, (g) => {
    R(g, '#5a5a62', 2, 6, 22, 9); R(g, '#7a7a82', 2, 6, 22, 1); R(g, '#3a3a42', 2, 14, 22, 1);
    circulo(g, 7, 16, 3, '#2a2a32'); circulo(g, 19, 16, 3, '#2a2a32'); R(g, '#8a8a92', 7, 16); R(g, '#8a8a92', 19, 16);
    [[6, 5, '#6a6a72'], [11, 4, '#8a8a92'], [16, 5, '#6a6a72'], [20, 5, '#7a7a82']].forEach(([x, y, c]) => circulo(g, x, y, 2, c));
    R(g, '#3a8aff', 9, 3, 2, 2); R(g, '#c02a3a', 15, 3, 2, 2); R(g, '#ffd040', 19, 3, 2, 2); R(g, '#3ac06a', 6, 4);
  });
  const picaretas = () => obj(24, 22, (g) => {
    linha(g, 4, 20, 18, 6, MAD); linha(g, 20, 20, 6, 6, MAD);
    linha(g, 14, 3, 22, 9, ACO2); linha(g, 10, 3, 2, 9, ACO2); linha(g, 15, 3, 21, 8, ACO); linha(g, 9, 3, 3, 8, ACO);
    R(g, OURO, 11, 12, 2, 2);
  });
  // Youssef
  const escrivaninha = () => obj(32, 22, (g) => {
    R(g, MAD, 1, 4, 30, 7); R(g, MAD2, 1, 4, 30, 1); R(g, MAD3, 2, 11, 9, 10); R(g, MAD3, 23, 11, 7, 10); R(g, OURO, 6, 15, 2, 1);
    R(g, '#e8dcc0', 10, 3, 9, 5); R(g, '#a89878', 11, 4, 6, 1); R(g, '#a89878', 11, 6, 5, 1); // livro-caixa
    [[22, 6], [24, 5], [23, 4]].forEach(([x, y]) => R(g, '#ffd040', x, y, 2, 1)); // moedas
    R(g, '#e8e0c8', 4, 0, 2, 4); R(g, '#ffb040', 4, -1 + 1, 2, 1); R(g, '#1a1414', 27, 3, 2, 3); // vela e tinteiro
  });
  const guardaRoupa = () => obj(26, 36, (g) => {
    R(g, MAD3, 1, 1, 24, 34); R(g, MAD, 2, 3, 10, 30); R(g, MAD, 14, 3, 10, 30); R(g, MAD2, 2, 3, 10, 1); R(g, MAD2, 14, 3, 10, 1);
    R(g, OURO, 10, 17, 1, 3); R(g, OURO, 15, 17, 1, 3); R(g, MAD2, 0, 0, 26, 2);
  });

  // ---------- Salão de Treinamento ----------
  // fachada (em Tryburg, ao lado da taverna)
  const salaoTreino = () => obj(88, 80, (g) => {
    // telhado de duas águas
    for (let y = 2; y <= 30; y++) {
      const l = Math.round(22 * (1 - (y - 2) / 28));
      R(g, y % 3 === 0 ? '#6a2a1a' : '#8a3a24', 2 + l, y, 84 - 2 * l, 1);
    }
    R(g, '#4a1a10', 24, 2, 40, 1);
    // paredes de pedra
    R(g, '#6e6a72', 4, 31, 80, 46);
    for (let row = 0; row < 11; row++) {
      const off = row % 2 ? 5 : 0;
      for (let x = -5; x < 80; x += 10) {
        const x1 = Math.max(4, 4 + x + off + 1), x2 = Math.min(84, 4 + x + off + 10);
        if (x2 > x1) R(g, row % 3 === 1 ? '#86848e' : '#7a7882', x1, 31 + row * 4 + 1, x2 - x1, 3);
      }
    }
    R(g, MAD3, 4, 31, 80, 3);
    // portas duplas
    R(g, '#2a160c', 30, 50, 28, 27); R(g, MAD, 32, 53, 11, 24); R(g, MAD, 45, 53, 11, 24);
    for (let y = 56; y < 76; y += 6) { R(g, MAD3, 32, y, 11, 1); R(g, MAD3, 45, y, 11, 1); }
    R(g, OURO, 41, 64); R(g, OURO, 46, 64);
    // escudo com espadas cruzadas em cima da porta
    linha(g, 34, 36, 54, 48, ACO); linha(g, 54, 36, 34, 48, ACO); R(g, OURO, 33, 35, 2, 2); R(g, OURO, 53, 35, 2, 2);
    R(g, '#8a2020', 39, 38, 10, 9); R(g, '#b03030', 40, 39, 8, 7); R(g, '#e8e0c8', 43, 40, 2, 5); R(g, '#e8e0c8', 41, 42, 6, 1);
    // janelas e tochas
    [10, 66].forEach((x) => { R(g, '#2a1a10', x, 40, 12, 12); R(g, '#f2c86a', x + 1, 41, 10, 10); R(g, '#2a1a10', x + 5, 41, 2, 10); R(g, '#2a1a10', x + 1, 45, 10, 2); });
    [26, 60].forEach((x) => { R(g, '#3a2a1a', x, 56, 2, 6); R(g, '#ffb040', x, 52, 2, 4); R(g, '#fff080', x, 53, 1, 2); });
    // placa
    R(g, '#6a4a24', 25, 28, 38, 10); R(g, '#2a1810', 26, 29, 36, 8);
    VA.desenho.textoPixel(g, 'TREINO', 44, 30, '#ffe08a');
  });
  // cerca baixa de madeira (horizontal, 16 px) e poste
  const cercaH = () => obj(18, 12, (g) => {
    R(g, MAD3, 1, 2, 3, 9); R(g, MAD3, 14, 2, 3, 9); R(g, MAD2, 1, 2, 3, 1); R(g, MAD2, 14, 2, 3, 1);
    R(g, MAD, 0, 4, 18, 2); R(g, MAD, 0, 8, 18, 2); R(g, '#a06a3e', 0, 4, 18, 1);
  });
  const cercaV = () => obj(6, 18, (g) => { R(g, MAD3, 1, 0, 4, 17); R(g, MAD2, 2, 0, 2, 17); R(g, MAD2, 1, 0, 4, 1); });
  // círculo rúnico da baia de invocação (no chão)
  const circuloRunico = () => {
    const { c, g } = tela(72, 44);
    elipse(g, 36, 22, 34, 20, '#4a2470'); elipse(g, 36, 22, 32, 18, '#1a1020');
    elipse(g, 36, 22, 26, 14, '#6a3aa0'); elipse(g, 36, 22, 24, 12, '#1a1020');
    for (let a = 0; a < 12; a++) {
      const ang = (a * Math.PI) / 6, x = Math.round(36 + Math.cos(ang) * 29), y = Math.round(22 + Math.sin(ang) * 16);
      R(g, '#c8a0ff', x - 1, y - 1, 2, 2);
    }
    // estrela de 5 pontas
    const pts = Array.from({ length: 5 }, (_, i) => { const ang = -Math.PI / 2 + (i * 4 * Math.PI) / 5; return [Math.round(36 + Math.cos(ang) * 22), Math.round(22 + Math.sin(ang) * 11)]; });
    pts.forEach((p, i) => { const q = pts[(i + 1) % 5]; linha(g, p[0], p[1], q[0], q[1], '#9a6ad0'); });
    return c;
  };
  // atril com o livro de invocação
  const atril = () => obj(18, 26, (g) => {
    R(g, MAD3, 7, 12, 4, 12); R(g, MAD3, 3, 23, 12, 2); R(g, MAD, 2, 9, 14, 4); R(g, MAD2, 2, 9, 14, 1);
    R(g, '#3a1a4a', 2, 3, 14, 7); R(g, '#e8e0c8', 3, 3, 5, 6); R(g, '#e8e0c8', 10, 3, 5, 6); R(g, '#3a1a4a', 8, 3, 2, 7);
    R(g, '#8a50c0', 4, 5, 3, 1); R(g, '#8a50c0', 11, 5, 3, 1); R(g, '#8a50c0', 4, 7, 2, 1); R(g, '#8a50c0', 11, 7, 3, 1);
    R(g, '#c8a0ff', 8, 0, 2, 2);
  });
  // cristal de cura sobre um pedestal
  const cristalCura = () => obj(20, 32, (g) => {
    R(g, '#6e6a72', 3, 24, 14, 7); R(g, '#86848e', 3, 24, 14, 2); R(g, '#5e5c66', 5, 21, 10, 3);
    for (let y = 2; y < 21; y++) { const w = y < 10 ? Math.round((y - 1) * 0.7) + 1 : Math.round((21 - y) * 0.6) + 1; R(g, y % 4 === 0 ? '#5ad890' : '#3ab870', 10 - w, y, w * 2, 1); }
    R(g, '#c8ffe0', 8, 6, 2, 6); R(g, '#e8fff0', 8, 7, 1, 2);
  });
  const circuloCura = () => {
    const { c, g } = tela(56, 34);
    elipse(g, 28, 17, 27, 16, '#2a6a4a'); elipse(g, 28, 17, 25, 14, '#1a2a22'); elipse(g, 28, 17, 20, 11, '#3a9a6a'); elipse(g, 28, 17, 18, 9, '#1a2a22');
    for (let a = 0; a < 8; a++) { const ang = (a * Math.PI) / 4; R(g, '#9affc8', Math.round(28 + Math.cos(ang) * 23) - 1, Math.round(17 + Math.sin(ang) * 13), 2, 1); }
    return c;
  };
  const suporteArmas = () => obj(30, 26, (g) => {
    R(g, MAD3, 1, 22, 28, 3); R(g, MAD3, 2, 4, 3, 19); R(g, MAD3, 25, 4, 3, 19); R(g, MAD, 1, 6, 28, 2); R(g, MAD, 1, 16, 28, 2);
    [[8, ACO], [13, '#a06a3e'], [18, ACO], [22, ACO2]].forEach(([x, cor], i) => { R(g, cor, x, 1 + (i % 2), 2, 20); R(g, i % 2 ? ACO : OURO, x - 1, 15, 4, 1); });
  });
  const alvoArco = () => obj(22, 26, (g) => {
    R(g, MAD3, 4, 14, 2, 11); R(g, MAD3, 16, 14, 2, 11);
    circulo(g, 11, 10, 9, '#e8dcc0'); circulo(g, 11, 10, 7, '#c02a2a'); circulo(g, 11, 10, 5, '#e8dcc0'); circulo(g, 11, 10, 3, '#c02a2a'); circulo(g, 11, 10, 1, '#ffd040');
    linha(g, 14, 7, 19, 3, MAD2); R(g, '#e8e0c8', 19, 2, 2, 2);
  });

  // ---------- floresta (Capítulo 2: Estrada da Floresta) ----------
  // pinheiro em camadas, mais escuro que as árvores da cidade
  const pinheiro = (v) => obj(30, 52, (g) => {
    R(g, '#4a2e1a', 13, 40, 5, 11); R(g, '#5e3a20', 14, 40, 2, 11); R(g, '#3a2414', 10, 50, 11, 2);
    const cores = [['#1c3a26', '#24503a', '#2e6444'], ['#1e3622', '#284c2c', '#346038']][v];
    [[44, 14], [34, 12], [24, 10], [14, 7]].forEach(([base, meia], i) => {
      for (let y = 0; y < 13; y++) {
        const w = Math.round((meia * (y + 2)) / 14);
        R(g, cores[0], 15 - w, base - 13 + y, w * 2 + 1, 1);
        if (w > 1) R(g, cores[1], 15 - w + 1, base - 13 + y, w, 1);
        if (w > 2 && y % 3 !== 2) R(g, cores[2], 15 - Math.round(w / 2), base - 13 + y, Math.max(1, Math.round(w / 2)), 1);
      }
      if (i < 3) for (let x = 15 - meia + 2; x < 15 + meia - 1; x += 3) R(g, '#12261a', x, base - 1, 2, 1);
    });
    R(g, cores[2], 14, 0, 2, 3);
  });
  // fogueira: lenha cruzada, pedras em volta; a chama é desenhada só na versão acesa
  const fogueira = (acesa) => obj(24, 22, (g) => {
    [[2, 15], [5, 19], [11, 20], [17, 19], [20, 15], [6, 12], [17, 12]].forEach(([x, y]) => { R(g, '#6a6a70', x, y, 4, 3); R(g, '#8a8a92', x, y, 3, 1); });
    linha(g, 6, 18, 17, 13, '#5a3a22'); linha(g, 6, 13, 17, 18, '#4a2e1a'); linha(g, 7, 19, 18, 14, '#3a2414');
    if (!acesa) { R(g, '#2a2a2a', 9, 14, 6, 3); R(g, '#4a4a4a', 10, 15, 2, 1); return; }
    R(g, '#c83a1a', 7, 9, 10, 7); R(g, '#e86a1a', 8, 6, 8, 8); R(g, '#f8a828', 9, 4, 6, 8); R(g, '#ffe070', 10, 7, 4, 6);
    R(g, '#f8a828', 11, 1, 2, 4); R(g, '#e86a1a', 7, 4, 2, 3); R(g, '#e86a1a', 15, 3, 2, 3); R(g, '#fff6c0', 11, 10, 2, 3);
  });
  // barraca de lona
  const barraca = (cor) => obj(36, 28, (g) => {
    for (let y = 0; y < 24; y++) { const w = Math.round(y * 0.72); R(g, tom(cor, 0.85), 17 - w, 2 + y, w, 1); R(g, cor, 18, 2 + y, w, 1); }
    R(g, '#2a1a10', 15, 12, 6, 14); R(g, tom(cor, 0.6), 17, 12, 1, 14);
    R(g, MAD3, 17, 0, 2, 4); R(g, '#3a2414', 0, 26, 36, 2);
    linha(g, 1, 26, 0, 27, MAD); linha(g, 34, 26, 35, 27, MAD);
  });
  // tronco para sentar
  const tronco = () => obj(28, 12, (g) => {
    R(g, '#5a3a22', 2, 2, 24, 8); R(g, '#7a5232', 2, 2, 24, 2); R(g, '#3a2414', 2, 9, 24, 1);
    elipse(g, 3, 6, 2, 4, '#c8a070'); elipse(g, 3, 6, 1, 2, '#9a7448'); R(g, '#3a2414', 10, 4, 6, 1); R(g, '#3a2414', 18, 6, 4, 1);
  });
  // carroça quebrada do caçador
  const carroca = () => obj(48, 30, (g) => {
    R(g, MAD3, 4, 8, 36, 12); R(g, MAD, 5, 9, 34, 9); for (let x = 8; x < 38; x += 7) R(g, MAD3, x, 9, 1, 9);
    R(g, MAD2, 4, 8, 36, 2);
    linha(g, 38, 18, 47, 24, MAD3); // lança partida
    circulo(g, 10, 22, 6, '#3a2414'); circulo(g, 10, 22, 4, MAD); R(g, '#3a2414', 9, 17, 2, 10); R(g, '#3a2414', 5, 21, 10, 2);
    // roda solta, caída de lado
    elipse(g, 34, 26, 7, 3, '#3a2414'); elipse(g, 34, 26, 5, 2, MAD);
    // sacos e pele rasgada
    R(g, '#c8b088', 12, 3, 8, 6); R(g, '#a89068', 12, 7, 8, 2); R(g, '#8a6a4a', 22, 4, 10, 5); R(g, '#6a4a2a', 24, 5, 2, 3);
    [[16, 12], [26, 14], [31, 11]].forEach(([x, y]) => linha(g, x, y, x + 3, y + 4, '#d8d0c0'));
  });
  // placa de estrada com seta
  const placaEstrada = (txt, seta) => obj(44, 24, (g) => {
    R(g, MAD3, 20, 10, 4, 14);
    const x0 = seta === '>' ? 2 : 4;
    R(g, MAD3, x0, 1, 38, 12); R(g, MAD, x0 + 1, 2, 36, 10); R(g, MAD2, x0 + 1, 2, 36, 1);
    if (seta === '>') { R(g, MAD3, 40, 3, 2, 8); R(g, MAD, 39, 4, 2, 6); R(g, MAD3, 42, 5, 1, 4); }
    else { R(g, MAD3, 2, 3, 2, 8); R(g, MAD, 3, 4, 2, 6); R(g, MAD3, 1, 5, 1, 4); }
    VA.desenho.textoPixel(g, txt, 22, 4, '#ffe08a');
  });
  // pedra com musgo e arbusto
  const pedra = () => obj(18, 12, (g) => { elipse(g, 9, 7, 8, 5, '#6a6a72'); elipse(g, 8, 6, 6, 3, '#8a8a94'); R(g, '#3a6a2a', 4, 3, 5, 2); R(g, '#4a8a3a', 5, 3, 3, 1); });
  const arbusto = () => obj(20, 14, (g) => { circulo(g, 6, 8, 5, '#24503a'); circulo(g, 13, 8, 6, '#2a5a30'); circulo(g, 10, 5, 4, '#36763c'); R(g, '#c03040', 8, 6); R(g, '#c03040', 14, 9); });
  // saco de dormir
  const sacoDormir = (cor) => obj(14, 26, (g) => { R(g, tom(cor, 0.7), 1, 1, 12, 24); R(g, cor, 2, 2, 10, 22); R(g, '#e8e0d0', 3, 2, 8, 5); R(g, tom(cor, 0.8), 2, 12, 10, 1); });

  // ---------- Riverwood ----------
  // torre de pedra da Laysa: alta, com janelas acesas, telhado cônico e uma luneta no topo
  const torreLaysa = () => obj(52, 104, (g) => {
    const P = '#7a7a84', P2 = '#5a5a64', P3 = '#9a9aa4';
    R(g, P2, 8, 30, 36, 72); R(g, P, 10, 30, 32, 72);
    for (let y = 32; y < 100; y += 6) for (let x = 10 + ((y / 6) % 2) * 4; x < 42; x += 8) { R(g, P2, x, y, 1, 6); R(g, P3, x + 1, y, 6, 1); }
    R(g, P2, 10, 30, 32, 1);
    // telhado cônico
    for (let y = 0; y < 30; y++) { const w = Math.round((y + 2) * 0.82); R(g, y % 4 === 0 ? '#2a3a5a' : '#3a4a6a', 26 - w, y, w * 2, 1); }
    R(g, '#2a3a5a', 4, 28, 44, 3); R(g, '#d8b048', 25, 0, 2, 3);
    // luneta saindo pela janela de cima
    R(g, '#3a2a1a', 20, 36, 12, 10); R(g, '#f2d27a', 21, 37, 10, 8); linha(g, 30, 40, 46, 33, '#c8a050'); R(g, '#d8b048', 45, 32, 3, 3);
    // janelas com luz
    [[14, 58], [30, 70]].forEach(([x, y]) => { R(g, '#3a2a1a', x, y, 8, 10); R(g, '#f2d27a', x + 1, y + 1, 6, 8); R(g, '#3a2a1a', x + 4, y + 1, 1, 8); });
    // porta em arco
    R(g, '#3a2414', 19, 82, 14, 20); R(g, MAD, 21, 84, 10, 18); for (let y = 0; y < 3; y++) R(g, '#3a2414', 20 + y, 81 - y, 12 - y * 2, 1);
    R(g, OURO, 29, 92); R(g, P2, 6, 100, 40, 3);
    // runas gravadas em volta da porta
    [[15, 86], [36, 86], [15, 94], [36, 94]].forEach(([x, y]) => { R(g, '#40e0d0', x, y, 1, 3); R(g, '#40e0d0', x - 1, y + 1, 3, 1); });
  });
  // poço de pedra com telhadinho
  const poco = () => obj(28, 34, (g) => {
    R(g, MAD3, 4, 6, 2, 20); R(g, MAD3, 22, 6, 2, 20);
    // telhadinho de duas águas: estreito em cima (cumeeira), largo embaixo (beiral)
    for (let y = 0; y < 7; y++) { const k = 6 - y; R(g, y % 2 ? '#8a3a2a' : '#9a4a32', 1 + k, y, 26 - k * 2, 1); }
    R(g, '#6a2a1e', 1, 6, 26, 1); R(g, '#b8644a', 7, 0, 14, 1);
    R(g, MAD, 6, 12, 16, 2); R(g, '#c8b088', 13, 13, 1, 8); R(g, MAD2, 11, 20, 5, 4);
    elipse(g, 14, 27, 12, 5, '#6a6a72'); elipse(g, 14, 26, 10, 3, '#1a2a3a'); R(g, '#8a8a94', 2, 27, 24, 6); R(g, '#6a6a72', 2, 31, 24, 2);
    for (let x = 4; x < 26; x += 6) R(g, '#5a5a64', x, 27, 1, 6);
  });
  // erva-da-lua: brilha azul-claro
  const ervaLua = () => obj(14, 14, (g) => {
    [[3, 12, 6, 4], [7, 13, 7, 2], [10, 12, 12, 5]].forEach(([x0, y0, x1, y1]) => linha(g, x0, y0, x1, y1, '#3a7a5a'));
    [[6, 4], [7, 2], [12, 5]].forEach(([x, y]) => { circulo(g, x, y, 2, '#a8f0ff'); R(g, '#ffffff', x, y); });
    R(g, '#2a5a3a', 4, 12, 8, 2);
  });
  // barquinho a remo (no rio, perto da doca)
  const barco = () => obj(36, 16, (g) => {
    for (let y = 0; y < 8; y++) R(g, y < 2 ? MAD2 : MAD, 2 + y, 6 + y, 32 - y * 2, 1);
    R(g, MAD3, 2, 6, 32, 1); R(g, MAD3, 12, 7, 2, 6); R(g, MAD3, 22, 7, 2, 6);
    linha(g, 6, 2, 16, 11, '#c8a070'); R(g, '#e8e0d0', 26, 3, 3, 3);
  });

  // ---------- Toca do Alfa ----------
  const estalagmite = (v) => obj(v ? 18 : 14, v ? 30 : 22, (g) => {
    const w = v ? 18 : 14, h = v ? 30 : 22;
    for (let y = 0; y < h; y++) { const l = Math.round((y + 1) * (w / 2) / h); R(g, '#3a3644', w / 2 - l, y, l, 1); R(g, '#4e4a5a', w / 2, y, l, 1); R(g, '#5e5a6a', w / 2, y, 1, 1); }
    R(g, '#24202a', 0, h - 2, w, 2);
  });
  // cristal de névoa: roxo, brilha
  const cristalNevoa = () => obj(16, 22, (g) => {
    [[3, 10, 4, 12], [7, 2, 5, 20], [11, 8, 4, 14]].forEach(([x, y, w, h]) => {
      for (let k = 0; k < h; k++) { const ww = k < 3 ? Math.max(1, Math.round(w * (k + 1) / 3)) : w; R(g, '#6a3a9a', x + (w - ww) / 2, y + k, ww, 1); }
      R(g, '#c8a0ff', x + 1, y + 3, 1, h - 5); R(g, '#e8d0ff', x + 1, y + 3);
    });
    R(g, '#2a2630', 1, 20, 14, 2);
  });
  // altar de pedra com a vela negra (chama roxa) e marcas de mão
  const velaNegra = (acesa) => obj(30, 30, (g) => {
    R(g, '#2a2630', 2, 16, 26, 14); R(g, '#3a3644', 3, 16, 24, 3); R(g, '#1a161e', 2, 28, 26, 2);
    [[6, 21], [20, 22]].forEach(([x, y]) => { R(g, '#0a0608', x, y, 4, 4); R(g, '#0a0608', x, y - 2, 1, 2); R(g, '#0a0608', x + 2, y - 3, 1, 3); });
    R(g, '#0e0a10', 12, 6, 6, 11); R(g, '#2a2430', 12, 6, 1, 11); R(g, '#0e0a10', 11, 15, 8, 2); // a vela
    if (!acesa) { R(g, '#6a6a72', 14, 2, 1, 3); R(g, '#8a8a92', 15, 0, 1, 2); return; }
    R(g, '#6a20a0', 13, 0, 4, 6); R(g, '#a050e0', 14, 1, 2, 4); R(g, '#e8c0ff', 14, 3, 1, 2);
  });
  // o espírito da Dama: mulher de névoa, de vestido longo, com uma coroa de galhos secos
  const damaEspirito = () => obj(24, 44, (g) => {
    // coroa de galhos (marrom-acinzentado, galhos tortos para cima)
    const GALHO = '#b09070', GALHO2 = '#e0c8a0'; // galho seco, claro para aparecer no escuro
    [[6, 8, 4, 1], [9, 7, 8, 0], [12, 6, 12, 0], [15, 7, 16, 1], [18, 8, 20, 2]].forEach(([x0, y0, x1, y1]) => linha(g, x0, y0 + 2, x1, y1, GALHO));
    R(g, GALHO2, 4, 2); R(g, GALHO2, 20, 3); R(g, GALHO2, 12, 0); R(g, GALHO, 7, 9, 11, 2); R(g, GALHO2, 7, 9, 11, 1);
    // rosto e cabelo de névoa
    circulo(g, 12, 13, 4, '#b898e0'); R(g, '#e8d8ff', 10, 13, 1, 1); R(g, '#e8d8ff', 14, 13, 1, 1);
    R(g, '#8a60c0', 7, 12, 2, 10); R(g, '#8a60c0', 16, 12, 2, 10);
    // vestido que vira fumaça embaixo
    for (let y = 17; y < 44; y++) {
      const w = Math.round(3 + (y - 17) * 0.36);
      for (let x = -w; x <= w; x++) {
        if (y > 36 && (x + y) % 3 === 0) continue;
        R(g, Math.abs(x) > w - 2 ? '#7a50b0' : y % 6 < 3 ? '#a080d8' : '#9670cc', 12 + x, y);
      }
    }
    R(g, '#c8b0f0', 12, 18, 1, 16);
  });
  // mochila rasgada de um caçador
  const mochila = () => obj(16, 13, (g) => {
    R(g, '#6a4a2a', 2, 3, 12, 10); R(g, '#7e5a34', 3, 3, 10, 2); R(g, '#4a3018', 2, 12, 12, 1);
    R(g, '#5a3a20', 4, 5, 8, 3); R(g, '#c8a050', 7, 6, 2, 1);
    R(g, '#3a2414', 0, 6, 2, 1); R(g, '#3a2414', 14, 7, 2, 1); // alças soltas
    R(g, '#2a1a10', 10, 9, 3, 3); R(g, '#e8d8a0', 11, 10, 1, 1); // rasgo com algo brilhando
    R(g, '#4a3018', 5, 1, 6, 2);
  });
  const ossos = () => obj(18, 8, (g) => {
    linha(g, 1, 6, 12, 2, '#d8d0c0'); R(g, '#e8e0d0', 0, 5, 2, 2); R(g, '#e8e0d0', 11, 1, 2, 2);
    circulo(g, 14, 5, 2, '#d8d0c0'); R(g, '#2a2630', 13, 5); R(g, '#2a2630', 15, 5);
  });
  // cogumelos que brilham azul-esverdeado no escuro
  const cogumelosLuz = () => obj(16, 12, (g) => {
    [[3, 6, 3], [8, 3, 4], [12, 7, 2]].forEach(([x, y, r]) => {
      R(g, '#c8e8e0', x, y + r - 1, 1, 11 - y - r); // talo
      for (let k = 0; k < r; k++) R(g, k === 0 ? '#e0fff8' : '#5ad8c8', x - k - 1, y + k, k * 2 + 3, 1); // chapéu
      R(g, '#2a9a90', x - r, y + r - 1, r * 2 + 1, 1);
      R(g, '#ffffff', x - 1, y + 1);
    });
    R(g, '#2a2630', 0, 11, 16, 1);
  });
  // poça d'água escura no chão da caverna (com reflexo roxo)
  const pocaCaverna = () => obj(30, 12, (g) => {
    elipse(g, 15, 6, 14, 5, '#3a3444'); elipse(g, 15, 6, 12, 4, '#1a2030'); elipse(g, 14, 5, 9, 2, '#22283a');
    R(g, '#8a70c0', 8, 4, 4, 1); R(g, '#5a6a90', 18, 7, 5, 1); R(g, '#c8b0ff', 9, 4);
  });
  // pedregulho: pedras soltas caídas do teto
  const pedregulho = () => obj(22, 12, (g) => {
    [[2, 6, 6, 5], [7, 3, 8, 8], [14, 6, 6, 5], [11, 8, 4, 3]].forEach(([x, y, w, h]) => {
      R(g, '#3e3848', x, y, w, h); R(g, '#5a5266', x + 1, y, w - 2, 1); R(g, '#6a6278', x + 1, y, 1, 1); R(g, '#24202a', x, y + h - 1, w, 1);
    });
  });
  // marcas de garra no chão
  const garras = () => obj(16, 10, (g) => {
    [[2, 1], [6, 0], [10, 1]].forEach(([x, y]) => { linha(g, x, y, x + 4, y + 8, '#3a3240'); linha(g, x + 1, y, x + 5, y + 8, '#7a7088'); });
  });
  // monte de ossos com crânio de animal (presas da matilha)
  const monteOssos = () => obj(26, 12, (g) => {
    linha(g, 1, 10, 14, 6, '#c8c0b0'); linha(g, 6, 11, 20, 8, '#d8d0c0'); linha(g, 10, 4, 22, 10, '#b8b0a0');
    [[1, 10], [14, 6], [6, 11], [20, 8], [10, 4], [22, 10]].forEach(([x, y]) => R(g, '#e8e0d0', x - 1, y - 1, 2, 2));
    // crânio comprido (de cervo)
    R(g, '#e0d8c8', 13, 2, 7, 4); R(g, '#e0d8c8', 19, 3, 4, 2); R(g, '#2a2630', 15, 3, 1, 1); R(g, '#2a2630', 21, 4, 1, 1);
    linha(g, 14, 2, 11, 0, '#c8c0b0'); linha(g, 18, 2, 20, 0, '#c8c0b0');
  });
  // teia de aranha num canto
  const teia = () => obj(16, 16, (g) => {
    const C = 'rgba(220,220,235,0.55)';
    [[0, 0, 15, 15], [0, 0, 15, 6], [0, 0, 6, 15], [0, 0, 15, 0], [0, 0, 0, 15]].forEach(([a, b, c2, d]) => linha(g, a, b, c2, d, C));
    [4, 8, 12].forEach((k) => { linha(g, k, 0, 0, k, C); linha(g, k, Math.round(k * 0.4), Math.round(k * 0.4), k, C); });
  }, true);

  // ---------- animais de 4 patas (vista de lado, olhando para a direita; espelha para a esquerda) ----------
  // quadro 0/1 = passos alternados. c = { corpo, escuro, claro, barriga, olho, brilho, orelha: 'caida'|'pontuda', juba }
  function quadrupede(c, quadro, grande) {
    const w = grande ? 30 : 22, h = grande ? 21 : 16, k = grande ? 1.35 : 1;
    return obj(w, h, (g) => {
      const S = (x, y, ww, hh, cor) => R(g, cor, Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(ww * k)), Math.max(1, Math.round(hh * k)));
      // pernas (as de trás mais escuras)
      const passo = quadro ? 1 : -1;
      [[5, -passo, c.escuro], [14, passo, c.escuro], [7, passo, c.corpo], [16, -passo, c.corpo]].forEach(([x, d, cor]) => S(x + d, 11, 2, 4, cor));
      // corpo, dorso e barriga
      S(4, 6, 14, 6, c.corpo); S(5, 6, 12, 1, c.claro); S(6, 10, 10, 2, c.barriga);
      if (c.juba) { S(13, 4, 5, 7, c.escuro); S(14, 4, 3, 1, c.claro); }
      // rabo
      if (quadro) { S(1, 4, 3, 2, c.corpo); S(0, 3, 2, 2, c.claro); } else { S(1, 5, 3, 2, c.corpo); S(0, 5, 2, 2, c.claro); }
      // cabeça e focinho
      S(16, 3, 5, 5, c.corpo); S(20, 5, 2, 3, c.corpo); S(21, 5, 1, 1, '#1a1220'); S(17, 7, 4, 1, c.barriga);
      if (c.orelha === 'pontuda') { S(16, 0, 2, 3, c.escuro); S(19, 1, 1, 2, c.escuro); }
      else { S(15, 3, 2, 4, c.escuro); }
      S(19, 4, 1, 1, c.olho);
      if (c.brilho) S(20, 4, 1, 1, c.brilho);
    });
  }
  const TROY = { corpo: '#a8743a', escuro: '#6a4220', claro: '#d8a868', barriga: '#f0e0c0', olho: '#1a1220', orelha: 'caida' };
  const LOBO = { corpo: '#6a6a78', escuro: '#3a3a48', claro: '#9a9aa8', barriga: '#b8b8c4', olho: '#c070ff', brilho: '#f0d0ff', orelha: 'pontuda' };
  const ALFA = { corpo: '#3a3444', escuro: '#1a1624', claro: '#6a5a7a', barriga: '#7a6a8a', olho: '#e080ff', brilho: '#ffffff', orelha: 'pontuda', juba: true };

  // ---------- saída da taverna: capacho e seta ----------
  const tapetePorta = () => obj(34, 12, (g) => {
    R(g, '#6a1420', 1, 1, 32, 10); R(g, '#a02a3a', 2, 2, 30, 8);
    R(g, OURO, 3, 3, 28, 1); R(g, OURO, 3, 8, 28, 1); R(g, OURO, 3, 3, 1, 6); R(g, OURO, 30, 3, 1, 6);
    for (let x = 2; x < 33; x += 3) { R(g, '#d8c8a0', x, 0, 1, 1); R(g, '#d8c8a0', x, 11, 1, 1); } // franjas
    VA.desenho.textoPixel(g, 'SAIDA', 17, 3, '#ffe08a');
  }, true);
  const setaSaida = () => obj(11, 11, (g) => {
    // seta para baixo, dourada, com contorno escuro (desenhada sem o contorno automático)
    const forma = ['00011111000', '00012221000', '00012221000', '00012221000', '11112221111', '12222222221', '01222222210', '00122222100', '00012221000', '00001210000', '00000100000'];
    forma.forEach((l, y) => [...l].forEach((ch, x) => {
      if (ch === '1') R(g, '#1a1220', x, y);
      if (ch === '2') R(g, y < 5 ? '#fff0a0' : '#f2c040', x, y);
    }));
  }, true);

  VA.moveis = function () {
    const o = {
      tapete_porta: tapetePorta(), seta_saida: setaSaida(),
      troy_0: quadrupede(TROY, 0), troy_1: quadrupede(TROY, 1),
      lobo_0: quadrupede(LOBO, 0), lobo_1: quadrupede(LOBO, 1),
      lobo_alfa_0: quadrupede(ALFA, 0, true), lobo_alfa_1: quadrupede(ALFA, 1, true),
      pinheiro0: pinheiro(0), pinheiro1: pinheiro(1), fogueira: fogueira(true), fogueira_apagada: fogueira(false),
      barraca_verde: barraca('#5a7a4a'), barraca_creme: barraca('#c8b890'), tronco: tronco(), carroca: carroca(),
      placa_riverwood: placaEstrada('RIVERWOOD', '>'), placa_tryburg: placaEstrada('TRYBURG', '<'),
      torre_laysa: torreLaysa(), poco: poco(), erva_lua: ervaLua(), barco: barco(),
      placa_toca: placaEstrada('TOCA', '>'),
      estalagmite0: estalagmite(0), estalagmite1: estalagmite(1), cristal_nevoa: cristalNevoa(),
      vela_negra: velaNegra(true), vela_apagada: velaNegra(false), ossos: ossos(),
      dama_espirito: damaEspirito(), mochila: mochila(),
      cogumelos_luz: cogumelosLuz(), poca_caverna: pocaCaverna(), pedregulho: pedregulho(), garras: garras(),
      monte_ossos: monteOssos(), teia: teia(),
      pedra: pedra(), arbusto: arbusto(), saco_vermelho: sacoDormir('#8a2a2a'), saco_azul: sacoDormir('#2a4a7a'),
      escada: escada(), escada_desce: escadaDesce(), janela: janela(), arandela: arandela(), vaso: vaso(),
      mapa_parede: mapaParede(), mesa_dados: mesaDados(), cabeca_dragao: cabecaDragao(), quadro_dama: quadroDama(),
      tapete_vermelho: tapete('#7a1e2e', '#c8a050'), tapete_azul: tapete('#2a3a6a', '#c8c0b0'), tapete_verde: tapete('#2a4a2a', '#a08050'),
      tapete_roxo: tapete('#4a2050', '#c8a050'), tapete_marrom: tapete('#5a3a22', '#8a6a4a'), tapete_creme: tapete('#c8b890', '#7a1e2e'),
      bau: bau('#7a4a26'), bau_escuro: bau('#4a2c18'), bau_tesouro: bauTesouro(), mesinha: mesinha(),
      estandarte_cruz: estandarte('#ecebe6', (g) => { R(g, '#b02020', 8, 6, 2, 16); R(g, '#b02020', 4, 10, 10, 2); }),
      estandarte_vanae: estandarte('#2a1a3a', (g) => { linha(g, 9, 7, 4, 19, '#e8e4f0'); linha(g, 9, 7, 14, 19, '#e8e4f0'); linha(g, 4, 19, 14, 19, '#e8e4f0'); R(g, '#e8e4f0', 9, 9, 1, 9); }),
      armadura: armadura(), altar: altar(), simbolo_sol: simboloSol(), cama_troy: camaTroy(), penteadeira: penteadeira(),
      tapete_urso: tapeteUrso(), machados: machados(), mapa_tesouro: mapaTesouro(), leme: leme(), navio_garrafa: navioGarrafa(),
      bigorna: bigorna(), carrinho: carrinho(), picaretas: picaretas(), escrivaninha: escrivaninha(), guarda_roupa: guardaRoupa(),
      salao_treino: salaoTreino(), cerca_h: cercaH(), cerca_v: cercaV(), circulo_runico: circuloRunico(), atril: atril(),
      cristal_cura: cristalCura(), circulo_cura: circuloCura(), suporte_armas: suporteArmas(), alvo_arco: alvoArco(),
      janela_dia: janelaCeu('dia'), janela_tarde: janelaCeu('tarde'),
      janela_sem: janelaEstrelas(), janela_sem_dia: janelaCeu('dia', false), janela_sem_tarde: janelaCeu('tarde', false),
      janela_chao: janelaChao('noite'), janela_chao_dia: janelaChao('dia'), janela_chao_tarde: janelaChao('tarde'),
      feixe: feixe(), palicada_h: palicadaH(), palicada_v: palicadaV(), portao_treino: portaoTreino(), tocha_pe: tochaPe(),
    };
    for (const k in CORES_CAMA) { o['cama_' + k] = cama(CORES_CAMA[k]); o['coberta_' + k] = cobertaSo(CORES_CAMA[k]); o['placa_' + k] = placaDono(k); }
    return o;
  };
})();
