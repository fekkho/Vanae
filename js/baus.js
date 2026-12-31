// VANAE — os baús de tesouro. Cada lugar tem o seu desenho, fechado (cofre_<lugar>) e aberto (cofre_<lugar>_a).
// VA.baus.por(O, x, y, lugar, i, aberto, extra) põe no mapa · VA.baus.abre(cena, i) treme, abre a tampa e solta brilho. O baú aberto fica no lugar para sempre.
(function () {
  const VA = window.VA, A = VA.arte34, { R, circulo, elipse, linha } = VA.desenho, { obj } = A.kit, { MAD, OURO, sombra } = A;
  const FERRO = A.kit.FERRO, FOLHA = ['#1c4a3c', '#2c6a48', '#4a9054', '#78b464', '#b4d88c'], VELHA = ['#2c2430', '#4a3c40', '#6a5854', '#8c786c', '#b4a08c'], PRETA = ['#120e14', '#221c24', '#362e36', '#4e444c', '#6c6068'], CLARA = ['#6a4c38', '#94704c', '#bc9466', '#dcb888', '#f4dcb0'], RUBRO = ['#401420', '#6c2030', '#9c3440', '#c85450', '#ec8c74'], TELA = ['#a89c94', '#c8beb4', '#e0d8cc', '#f0eae0', '#ffffff'];
  // m = madeira, f = ferragem, e = os enfeites do lugar (desenhados por cima)
  const TIPOS = {
    navio: { m: MAD, f: FERRO, e: (g) => { for (let x = 3; x < 35; x++) if (x % 4 < 3) { R(g, '#d8bc88', x, 25); R(g, '#94784c', x, 26); } circulo(g, 7, 28, 2, '#d8bc88'); R(g, '#94784c', 6, 28, 2, 1); } }, // corda em volta
    mar: { m: ['#24343c', '#34505a', '#4c707a', '#6c949a', '#98bcb8'], f: ['#5a3c2c', '#86563a', '#ac7448', '#cc9860', '#e8c490'], e: (g) => { [[5, 28, 2], [9, 30, 2], [32, 20, 2], [30, 29, 3], [26, 31, 1]].forEach(([x, y, r]) => { circulo(g, x, y, r, '#e4dcd0'); R(g, '#8c7c80', x, y); }); [[6, 15, 8], [28, 13, 7]].forEach(([x, y, h]) => { for (let k = 0; k < h; k++) R(g, FOLHA[1 + (k & 1)], x + Math.round(Math.sin(k * 0.9)), y + k, 2, 1); }); } }, // cracas e algas
    praia: { m: CLARA, f: FERRO, e: (g) => { for (let x = 1; x < 37; x++) { const h = 2 + Math.round(Math.sin(x / 4) * 1.4 + (x > 24 ? 2 : 0)); R(g, '#e8cc94', x, 32 - h, 1, h); R(g, '#f8e8bc', x, 32 - h, 1, 1); } circulo(g, 31, 28, 2, '#f4a890'); R(g, '#ffe0d0', 30, 27, 1, 2); } }, // meio enterrado na areia
    mata: { m: VELHA, f: FERRO, e: (g) => { for (let x = 4; x < 22; x++) R(g, FOLHA[2 + ((x * 3) % 5 < 2 ? 1 : 0)], x, 5 + Math.round(Math.abs(x - 14) / 5), 1, 2 + ((x * 7) % 3)); [[3, 28], [6, 30], [34, 29]].forEach(([x, y]) => { circulo(g, x, y, 2, FOLHA[1]); circulo(g, x, y - 1, 1, FOLHA[3]); }); R(g, '#f0e0c8', 29, 28, 2, 3); R(g, '#d8503c', 27, 25, 6, 3); R(g, '#ffffff', 28, 26); R(g, '#ffffff', 31, 25); } }, // musgo e cogumelo
    cinzas: { m: PRETA, f: ['#3a3440', '#544c58', '#746a74', '#988e94', '#c0b8b8'], e: (g) => { R(g, MAD[2], 5, 21, 7, 6); R(g, MAD[1], 6, 25, 5, 2); linha(g, 24, 18, 28, 29, '#0c080e'); linha(g, 25, 18, 29, 29, PRETA[3]); for (let x = 5; x < 33; x += 3) R(g, '#b4aeb0', x, 5 + ((x * 5) % 3), 2, 1); [[33, 27], [35, 30], [31, 31]].forEach(([x, y]) => { circulo(g, x, y, 1, FOLHA[1]); R(g, FOLHA[3], x, y - 1); }); } }, // queimou, mas aguentou
    tinta: { m: TELA, f: ['#4a2c60', '#6c4488', '#9468b0', '#bc94d0', '#e4c8f0'], e: (g) => { [['#e85c50', 4, 9], ['#f0b83c', 10, 6], ['#50a868', 15, 11], ['#4488d0', 23, 7], ['#b060c0', 29, 10]].forEach(([c, x, h]) => { R(g, c, x, 7, 4, h); R(g, c, x + 1, 7 + h, 2, 3); circulo(g, x + 1, 10 + h, 1, c); }); } }, // tinta escorrendo
    pirata: { m: RUBRO, f: OURO, e: (g) => { circulo(g, 9, 23, 2, '#f4eee0'); R(g, '#f4eee0', 8, 25, 3, 1); R(g, '#401420', 8, 23); R(g, '#401420', 10, 23); } },
  };
  const OS = {};
  for (const k in TIPOS) {
    const { m, f, e } = TIPOS[k], caixa = (g) => { for (let y = 0; y < 14; y++) for (let x = 0; x < 32; x++) R(g, m[y === 0 ? 3 : y > 12 ? 0 : y % 5 === 4 ? 1 : x < 2 ? 3 : x > 28 ? 1 : 2], 3 + x, 18 + y); [6, 28].forEach((x) => { R(g, f[1], x, 18, 4, 14); R(g, f[3], x, 18, 1, 14); }); };
    OS['cofre_' + k] = obj(38, 35, (g) => { sombra(g, 19, 32, 17, 1); caixa(g); for (let j = 0; j < 13; j++) { const w = 16 - (j < 3 ? 3 - j : 0); for (let x = -w; x < w; x++) R(g, m[j < 2 ? 4 : j > 10 ? 1 : j === 6 ? 2 : x < -w + 2 ? 4 : 3], 19 + x, 5 + j); } [6, 28].forEach((x) => { R(g, f[2], x, 6, 4, 12); R(g, f[4], x, 6, 1, 11); }); R(g, f[1], 3, 17, 32, 2); R(g, f[3], 3, 17, 32, 1); e(g); R(g, f[1], 15, 14, 8, 9); R(g, f[3], 16, 15, 6, 7); R(g, f[4], 16, 15, 6, 1); R(g, '#1a1018', 18, 17, 2, 3); });
    OS['cofre_' + k + '_a'] = obj(38, 35, (g) => { sombra(g, 19, 32, 17, 1); for (let j = 0; j < 13; j++) { const w = 16 - (j < 2 ? 2 - j : 0); R(g, m[j < 2 ? 4 : 1], 19 - w, 1 + j, w * 2, 1); if (j > 2) R(g, m[0], 21 - w, 1 + j, w * 2 - 4, 1); } [6, 28].forEach((x) => R(g, f[2], x, 1, 4, 13)); R(g, f[3], 3, 1, 32, 1); R(g, '#120c14', 4, 13, 30, 6); elipse(g, 19, 18, 13, 2, OURO[1]); [[10, 16], [15, 15], [20, 16], [25, 15], [28, 17]].forEach(([x, y]) => { circulo(g, x, y, 1, OURO[3]); R(g, OURO[4], x, y - 1); }); caixa(g); g.save(); g.beginPath(); g.rect(0, 18, 38, 17); g.clip(); e(g); g.restore(); });
  }
  const acre = VA.construirArte;
  VA.construirArte = function () { if (VA.arte) return VA.arte; const a = acre(); Object.assign(a.objetos, OS); return a; };
  VA.baus = {
    por: (O, x, y, lugar, i, aberto, ex) => O('cofre_' + lugar + (aberto ? '_a' : ''), x, y, Object.assign({ id: 'bau' + i, solido: [32, 9], larg: 46 }, aberto ? {} : { acao: 'bau' + i, raio: 28, rotulo: 'Abrir', brilho: true }, ex)),
    async abre(cena, i) {
      const o = cena.objs['bau' + i]; if (!o || !o.active) return; const x = o.x, y = o.y, k = o.texture.key.replace(/_a$/, ''); VA.sfx('ranger', { vol: 0.5 }); cena.tweens.add({ targets: o, angle: { from: -2, to: 2 }, duration: 55, yoyo: true, repeat: 4, onComplete: () => o.setAngle(0) }); await VA.esperar(480);
      o.destroy(); const n = (cena.objs['bau' + i] = cena.add.image(x, y, k + '_a').setOrigin(0.5, 1).setDepth(y)); n.setScale(1.08, 0.86); cena.tweens.add({ targets: n, scaleX: 1, scaleY: 1, duration: 260, ease: 'Back.easeOut' }); VA.sfx('bau');
      const p = cena.add.particles(x, y - 18, 'particula', { speed: { min: 24, max: 86 }, angle: { min: 235, max: 305 }, gravityY: 70, lifespan: 900, scale: { start: 2.2, end: 0 }, tint: [0xffe08a, 0xffffff, 0xf0b83c], emitting: false }).setDepth(900002); p.explode(26); cena.time.delayedCall(1100, () => p.destroy()); await VA.esperar(420);
    },
  };
})();
