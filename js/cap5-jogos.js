// VANAE — os dois minigames do Ato II, Capítulo 5, em tela cheia.
//   cores: pingar tinta na tigela até ficar igual à cor que falta no quadro (três níveis) · diferenca: comparar o cartão antigo com o mural da praça (fácil)
// Usam js/enigmas.js: teclado, mouse, toque e controle já funcionam. Depois de três tentativas, um amigo ajuda (js/cap5-cenas.js).
(function () {
  const VA = window.VA, K = VA.enigmas.kit, D = VA.desenho, A = VA.arte34, { R, circulo, elipse, tela } = D, { bloco, MAD, OURO } = A, { letra, cheia, lim } = VA.jogoKit, { TINTA, vilaPintada } = A.k5, { TABUA } = A.k3;
  const J = ((VA.c5 = VA.c5 || {}).jogos = {}), FERRO = A.kit.FERRO;
  const fundoMesa = (W, H) => { const q = tela(W, H), g = q.g; for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 1) { const t = y % 23; R(g, TABUA[t === 0 ? 0 : t === 1 ? 4 : VA.pintor.ruido(x, y >> 2, 9, 4) > 0.6 ? 2 : 1], x, y); } const r = VA.rng(8); for (let i = 0; i < 26; i++) { const c = TINTA['rybgpo'[(r() * 6) | 0]]; elipse(g, (r() * W) | 0, (r() * H) | 0, 2 + ((r() * 5) | 0), 1 + ((r() * 3) | 0), c[2]); } return q.c; };
  const relogio = (g, W, k) => { const w = Math.min(150, W - 130); if (w < 40) return; const x = (W - w) >> 1; bloco(g, x - 2, 6, w + 4, 9, MAD); R(g, '#1a1220', x, 8, w, 5); R(g, k > 0.3 ? '#5cc0ac' : '#e8643c', x, 8, Math.round(w * lim(k, 0, 1)), 5); };

  // ==================== Misturar as cores ====================
  // a conta da mistura é a de tinta de verdade: amarelo + azul = verde, e o branco clareia
  const CUBO = [[250, 246, 236], [214, 58, 66], [250, 206, 62], [240, 126, 36], [48, 100, 196], [124, 64, 180], [64, 164, 78], [92, 62, 52]]; // bits: 1 = vermelho, 2 = amarelo, 4 = azul
  const tom = (m) => { const mx = Math.max(m.r, m.y, m.b); if (!mx) return '#faf6ec'; const c = [m.r / mx, m.y / mx, m.b / mx], o = [0, 0, 0]; for (let i = 0; i < 8; i++) { const p = [0, 1, 2].reduce((a, k) => a * (i >> k & 1 ? c[k] : 1 - c[k]), 1); for (let k = 0; k < 3; k++) o[k] += CUBO[i][k] * p; } const w = m.w / (m.w + m.r + m.y + m.b), u = w * 0.85; return '#' + o.map((v, k) => Math.round(v * (1 - u) + CUBO[0][k] * u).toString(16).padStart(2, '0')).join(''); };
  J.tom = tom;
  const Q = (nome, r, y, b, w) => ({ nome, r, y, b, w });
  J.PEDIDOS = [
    [Q('VERDE', 0, 1, 1, 0), Q('LARANJA', 1, 1, 0, 0)],
    [Q('ROXO', 1, 0, 1, 0), Q('ROSA', 1, 0, 0, 1), Q('VERDE LIMÃO', 0, 2, 1, 0)],
    [Q('CÉU', 0, 0, 1, 2), Q('MARROM', 1, 1, 1, 0), Q('AZUL DA NOITE', 1, 0, 2, 0)],
  ];
  const TUBOS = ['r', 'y', 'b', 'w', 'lava'], NOMES = { r: 'VERMELHO', y: 'AMARELO', b: 'AZUL', w: 'BRANCO', lava: 'LAVAR' }, COR = { r: '#d63a42', y: '#face3e', b: '#3064c4', w: '#faf6ec' };
  J.cores = function ({ nivel = 0, quadro = nivel } = {}) {
    const lista = J.PEDIDOS[nivel], TEMPO = [80000, 95000, 110000][nivel]; let W, H, fundo, t = 0, resta = TEMPO, n = 0, sel = 0, m = Q('', 0, 0, 0, 0), pingos = [], certo = 0, erros = 0, parado = 0, msg = null, lugar = [], cobre = 1;
    const soma = () => m.r + m.y + m.b + m.w, alvo = () => lista[n], igual = () => { const a = alvo(), s = soma(), z = a.r + a.y + a.b + a.w; return s > 0 && ['r', 'y', 'b', 'w'].every((k) => m[k] * z === a[k] * s); };
    const cabem = () => (nivel ? 7 : 5), diz = (s, c) => (msg = { s, c, t: 1300 });
    const dica = () => { const a = alvo(), s = soma(), z = a.r + a.y + a.b + a.w; const demais = ['r', 'y', 'b', 'w'].find((k) => m[k] && !a[k]); if (demais) return `TEM ${NOMES[demais]} SOBRANDO. LAVE A TIGELA`; let k = null, d = 0; ['r', 'y', 'b', 'w'].forEach((q) => { const f = a[q] / z - (s ? m[q] / s : 0); if (f > d + 0.001) { d = f; k = q; } }); return k ? `FALTA ${NOMES[k]}` : ''; };
    const usa = (i) => {
      if (certo) return; sel = i; const k = TUBOS[i]; parado = 0;
      if (k === 'lava') { if (!soma()) return; m = Q('', 0, 0, 0, 0); erros++; VA.sfx('agua', { vol: 0.5 }); diz('TIGELA LIMPA', '#a8e0f4'); return; }
      if (soma() >= cabem()) { VA.sfx('errou', { vol: 0.5 }); return diz('TIGELA CHEIA! LAVE', '#ff9a8c'); } pingos.push({ k, i, u: 0 });
    };
    const j = {
      titulo: 'Misturar as cores', sub: 'Pingue tinta na tigela até ficar igual à cor pedida. Errou? Lave a tigela.', sair: 'Parar', estado: () => ({ alvo: alvo(), m, sel, n, lugar, certo, resta, W, H, pingos: pingos.length }),
      medir(a, b) { W = a; H = b; fundo = fundoMesa(W, H); const w = Math.min(64, Math.floor((W - 12) / 5)), x0 = Math.round((W - w * 5) / 2); lugar = TUBOS.map((k, i) => ({ x: x0 + i * w + (w >> 1), y: H - 46, w })); },
      ini() { VA.sfx('borbulha'); },
      quadro(dt, pr, seg, pt) {
        t += dt; parado += dt; if (msg && (msg.t -= dt) < 0) msg = null; const c = n / lista.length; cobre += ((1 - c) - cobre) * Math.min(1, dt / 260);
        if (certo) { certo -= dt; if (certo <= 0) { certo = 0; n++; m = Q('', 0, 0, 0, 0); erros = 0; parado = 0; if (n >= lista.length) { n = lista.length - 1; m = { ...lista[n] }; certo = 1e9; cobre = 0; VA.sfx('acerto'); K.venceu(j, 1500); } } return; }
        resta -= dt; if (resta <= 0) { diz('A TINTA SECOU', '#ff9a8c'); return K.perdeu(j, 1300); }
        if (pr.esq) { sel = (sel + 4) % 5; VA.sfx('passar'); } if (pr.dir) { sel = (sel + 1) % 5; VA.sfx('passar'); } if (pr.ok) usa(sel);
        if (pt && pt.novo) { const i = lugar.findIndex((l) => Math.abs(pt.x - l.x) < l.w / 2 && Math.abs(pt.y - (l.y + 6)) < 36); if (i >= 0) usa(i); }
        pingos = pingos.filter((p) => { p.u += dt / 340; if (p.u < 1) return true; m[p.k]++; VA.sfx('pingo'); return false; });
        if (!pingos.length && soma() && igual()) { certo = 1100; VA.sfx('brilho'); diz('IGUALZINHO!', '#c8f0a0'); }
        K.placar(`Cor ${Math.min(n + 1, lista.length)} de ${lista.length}. Tempo: ${Math.max(0, Math.ceil(resta / 1000))}`);
      },
      pinta(g) {
        g.drawImage(fundo, 0, 0); const largo = W >= 360, cx = largo ? Math.round(W * 0.62) : W >> 1, cy = largo ? Math.round(H * 0.5) : Math.round(H * 0.52); relogio(g, W, resta / TEMPO);
        // o quadro: a cortina sobe um pouco a cada cor certa
        const q0 = VA.arte.objetos[`k5_quadro${quadro}0`], q1 = VA.arte.objetos[`k5_quadro${quadro}1` + ['', '_1', '_2'][(t / 240 | 0) % 3]]; if (q0 && q1) { const X = largo ? Math.round(W * 0.22 - 48) : (W >> 1) - 48, Y = largo ? Math.round(H * 0.5 - 78) : 20, h = Math.round(122 * lim(cobre, 0, 1)); g.drawImage(q1, X, Y); if (h > 0) g.drawImage(q0, 0, 0, 96, h, X, Y, 96, h); }
        // a cor pedida, numa plaquinha, bem em cima da tigela
        const a = alvo(), Y0 = largo ? cy - 66 : cy - 10; bloco(g, cx - 46, Y0 - 16, 92, 34, MAD); R(g, tom(a), cx - 42, Y0 - 12, 84, 26); R(g, 'rgba(255,255,255,.3)', cx - 42, Y0 - 12, 84, 2); letra(g, a.nome, cx, Y0 - 26, '#ffe8b0');
        // a tigela
        const by = Y0 + 54, s = soma(), c = s ? tom(m) : '#e8e4dc'; g.globalAlpha = 0.35; elipse(g, cx, by + 21, 44, 6, '#0c0814'); g.globalAlpha = 1; for (let i = 0; i < 24; i++) { const w = Math.round(44 * Math.sqrt(1 - (i / 26) ** 2)); for (let k = -w; k <= w; k++) R(g, ['#8c8698', '#b4aebc', '#d8d2dc', '#f0ecf0', '#ffffff'][lim(Math.round(2.6 - (k / w) * 1.8), 0, 4)], cx + k, by + i); } elipse(g, cx, by, 44, 9, '#ffffff'); elipse(g, cx, by + 1, 41, 7, '#8c8698'); elipse(g, cx, by + 1, 40, 6, c); if (s) { elipse(g, cx - 14 + Math.round(Math.sin(t / 500) * 3), by - 1, 9, 1, 'rgba(255,255,255,.55)'); }
        // as gotas que já estão lá dentro
        const l = []; ['r', 'y', 'b', 'w'].forEach((k) => { for (let i = 0; i < m[k]; i++) l.push(k); }); const N = cabem(), gx = cx - ((N - 1) * 11 >> 1); for (let i = 0; i < N; i++) { const y = by + 32; circulo(g, gx + i * 11, y, 4, '#1a1220'); circulo(g, gx + i * 11, y, 3, l[i] ? COR[l[i]] : '#4a3c4c'); }
        lugar.forEach((p, i) => { const k = TUBOS[i], on = sel === i, y = p.y + (on ? -3 : 0); g.globalAlpha = 0.35; elipse(g, p.x, p.y + 17, 17, 4, '#0c0814'); g.globalAlpha = 1; for (let q = 0; q < 24; q++) { const w = 16 - Math.round(q * 0.2); for (let e = -w; e <= w; e++) R(g, FERRO[lim(Math.round(2.6 - (e / w) * 1.6 - (q === 7 || q === 17 ? 0.8 : 0)), 0, 4)], p.x + e, y - 8 + q); } elipse(g, p.x, y - 8, 16, 4, FERRO[4]); elipse(g, p.x, y - 8, 14, 3, k === 'lava' ? '#6cc0e4' : COR[k]); if (k === 'lava') elipse(g, p.x - 3 + Math.round(Math.sin(t / 300) * 3), y - 9, 6, 1, '#e4f8ff'); else { R(g, COR[k], p.x - 9, y - 6, 3, 9); R(g, COR[k], p.x + 4, y - 6, 3, 6); } letra(g, NOMES[k], p.x, p.y + 27, on ? '#ffe08a' : '#e8dcc8'); if (on) K.cursor(g, p.x - 21, p.y - 18, 42, 40); });
        pingos.forEach((p) => { const o = lugar[p.i], u = p.u, x = o.x + (cx - o.x) * u, y = o.y - 14 + (by - o.y + 14) * u - Math.sin(u * Math.PI) * 44; circulo(g, Math.round(x), Math.round(y), 5, '#1a1220'); circulo(g, Math.round(x), Math.round(y), 4, COR[p.k]); R(g, '#ffffff', Math.round(x) - 2, Math.round(y) - 2, 2, 1); });
        const d = !certo && !pingos.length && (erros > 0 || parado > 7000 || s >= 4) ? dica() : ''; if (msg) letra(g, msg.s, W >> 1, H - 78, msg.c); else if (d) letra(g, d, W >> 1, H - 78, '#d8e8ff'); if (certo && certo < 2000) for (let i = 0; i < 12; i++) { const w = i * 0.523 + t / 300, r = 40 + Math.sin(t / 90 + i) * 6; R(g, '#ffffff', Math.round(cx + Math.cos(w) * r), Math.round(by + Math.sin(w) * r * 0.5), 2, 2); } void OURO;
      },
    }; return cheia(j);
  };

  // ==================== O cartão e o mural ====================
  // sete coisas mudaram. pontos = onde cada uma está, em pedaços da largura e da altura da pintura
  const DIF = { sol: [[0.2, 0.17], [0.82, 0.17]], faixa: [[0.69, 0.71]], janela: [[0.94, 0.55]], chamine: [[0.157, 0.33], [0.367, 0.27]], fonte: [[0.51, 0.82]], arvore: [[0.21, 0.74]], gato: [[0.8, 0.88]] };
  J.DIF = DIF;
  J.diferenca = function () {
    const chaves = Object.keys(DIF), TEMPO = 100000; let W, H, fundo, w, h, pos, quem, t = 0, resta = TEMPO, achou = [], cur, marca = [], ult = 0, msg = null, porta = 0;
    const j = {
      titulo: 'O cartão e o mural', sub: 'O mural mudou! Ache sete diferenças e marque em qualquer um dos dois. Marcar errado gasta tempo.', sair: 'Parar', estado: () => ({ achou, pos, w, h, cur, W, H, resta }),
      medir(a, b) {
        W = a; H = b; const lado = W >= 330; w = lado ? Math.min(230, Math.floor((W - 26) / 2)) : Math.min(W - 16, Math.floor((H - 100) * 0.94)); h = Math.round(w * 0.5); if (!lado) { const mx = Math.floor((H - 104) / 2); if (h > mx) { h = mx; w = h * 2; } }
        pos = lado ? [[(W >> 1) - w - 5, (H - h >> 1) + 2], [(W >> 1) + 5, (H - h >> 1) + 2]] : [0, 1].map((i) => [(W - w) >> 1, Math.max(42, ((H - h * 2 - 28) >> 1) - 6) + i * (h + 28)]); fundo = fundoMesa(W, H); quem = [{}, Object.fromEntries(chaves.map((k) => [k, 1]))].map((op) => { const q = tela(w, h); vilaPintada(q.g, 0, 0, w, h, op); return q.c; }); cur = cur || { x: pos[1][0] + w / 2, y: pos[1][1] + h / 2 };
      },
      ini() { VA.sfx('pagina'); },
      quadro(dt, pr, seg, pt) {
        t += dt; ult += dt; if (msg && (msg.t -= dt) < 0) msg = null; if (porta) { porta += dt; return; } resta -= dt; if (resta <= 0) { msg = { s: 'A TINTA MUDOU TUDO DE NOVO', c: '#ff9a8c', t: 2000 }; return K.perdeu(j, 1500); }
        const v = 0.13 * dt, cx = (seg.dir ? 1 : 0) - (seg.esq ? 1 : 0), cy = (seg.baixo ? 1 : 0) - (seg.cima ? 1 : 0); if (cx || cy) { cur.x = lim(cur.x + cx * v, 4, W - 4); cur.y = lim(cur.y + cy * v, 24, H - 30); } if (pt && pt.x > 0 && (pt.novo || pt.x !== j.px || pt.y !== j.py)) { cur.x = pt.x; cur.y = pt.y; j.px = pt.x; j.py = pt.y; }
        if (pr.ok || (pt && pt.novo)) {
          const i = pos.findIndex(([x, y]) => cur.x >= x && cur.x <= x + w && cur.y >= y && cur.y <= y + h); if (i < 0) return; const u = (cur.x - pos[i][0]) / w, q = (cur.y - pos[i][1]) / h, k = chaves.find((c) => DIF[c].some(([a, b]) => Math.hypot((a - u) * w, (b - q) * h) < w * 0.075));
          if (k && achou.includes(k)) return; if (k) { achou.push(k); ult = 0; VA.sfx('acerto'); msg = { s: ['BOA!', 'ACHOU!', 'MAIS UMA!'][achou.length % 3], c: '#c8f0a0', t: 700 }; if (achou.length === chaves.length) { porta = 1; VA.sfx('libertar'); K.venceu(j, 2600); } } else { resta -= 5000; marca.push({ x: cur.x, y: cur.y, t: 700 }); VA.sfx('errou', { vol: 0.6 }); msg = { s: 'IGUAL. MENOS 5 SEGUNDOS', c: '#ff9a8c', t: 800 }; }
        }
        marca = marca.filter((q) => (q.t -= dt) > 0); K.placar(`Diferenças: ${achou.length} de ${chaves.length}. Tempo: ${Math.max(0, Math.ceil(resta / 1000))}`);
      },
      pinta(g, dt) {
        if (porta) porta += dt || 16; g.drawImage(fundo, 0, 0); relogio(g, W, resta / TEMPO); ['O CARTÃO ANTIGO', 'O MURAL DE HOJE'].forEach((s, i) => { const [x, y] = pos[i]; bloco(g, x - 4, y - 4, w + 8, h + 8, i ? MAD : ['#a89c88', '#d8ccb4', '#f4ead4', '#fbf6e8', '#ffffff']); g.drawImage(quem[i], x, y); letra(g, s, x + (w >> 1), y - 15, '#ffe8b0'); });
        const anel = (x, y, r, c) => { for (let q = 0; q < 26; q++) { const a = (q / 26) * 6.283; R(g, '#1a1220', Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r) + 1, 2, 2); R(g, c, Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); } };
        achou.forEach((k) => pos.forEach(([x, y]) => DIF[k].forEach(([a, b]) => anel(x + a * w, y + b * h, w * 0.055, '#8cf078')))); marca.forEach((q) => { for (let i = -5; i <= 5; i++) { R(g, '#e8433c', Math.round(q.x + i), Math.round(q.y + i), 2, 2); R(g, '#e8433c', Math.round(q.x + i), Math.round(q.y - i), 2, 2); } });
        // parado muito tempo: um brilho mostra a região de uma que falta
        if (!porta && ult > 16000) { const k = chaves.find((c) => !achou.includes(c)), [a, b] = DIF[k][0]; if ((t / 400 | 0) & 1) anel(pos[1][0] + a * w, pos[1][1] + b * h, w * 0.1, '#fff0a0'); }
        if (porta) { const [x, y] = pos[1], k = lim(porta / 900, 0, 1), c = tela(w, h); vilaPintada(c.g, 0, 0, w, h, { ...Object.fromEntries(chaves.map((q) => [q, 1])), porta: (porta / 260 | 0) & 1 ? 2 : 1 }); g.globalAlpha = k; g.drawImage(c.c, x, y); g.globalAlpha = 1; if (porta > 500) letra(g, 'UMA PORTA!', W >> 1, H - 40, '#ffe08a'); } else { const X = Math.round(cur.x), Y = Math.round(cur.y); K.cursor(g, X - 7, Y - 7, 14, 14); R(g, '#ffe08a', X, Y, 1, 1); if (msg) letra(g, msg.s, W >> 1, H - 40, msg.c); }
      },
    }; return cheia(j);
  };
})();
