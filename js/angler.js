// Lagoa Poucas Bolas — o pescador, montado a partir dos itens equipados.
// Origem (0,0) = quadril, sentado na beira do píer e virado para a direita.

const Angler = (() => {
  function limb(ctx, pts, w, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }

  function torsoPath(ctx, b) {
    ctx.beginPath();
    ctx.moveTo(-16, 1);
    ctx.lineTo(12, 1);
    ctx.quadraticCurveTo(18, -22, 12, -44 + b);
    ctx.quadraticCurveTo(0, -52 + b, -10, -46 + b);
    ctx.quadraticCurveTo(-20, -24, -16, 1);
    ctx.closePath();
  }

  function drawTorso(ctx, c, b) {
    torsoPath(ctx, b);
    ctx.fillStyle = c.cor;
    ctx.fill();

    if (c.tipo === 'xadrez') {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(20,16,16,0.38)';
      for (let x = -20; x < 20; x += 8) ctx.fillRect(x, -54, 3, 58);
      for (let y = -52; y < 4; y += 8) ctx.fillRect(-22, y + b, 44, 3);
      ctx.restore();
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.quadraticCurveTo(15, -22, 10, -40 + b);
    ctx.stroke();

    ctx.fillStyle = c.cor2;
    if (c.tipo === 'colete') {
      ctx.fillRect(-13, -20, 11, 9);
      ctx.fillRect(0, -18, 9, 8);
      ctx.fillRect(0, -32, 8, 6);
    } else if (c.tipo === 'capa') {
      // capuz caído nas costas
      ctx.beginPath();
      ctx.ellipse(-8, -46 + b, 11, 7, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-16, -3, 28, 4);
    } else if (c.tipo === 'liso') {
      ctx.fillRect(-12, -22, 10, 8);
    }
  }

  function drawBeard(ctx, f, b) {
    ctx.fillStyle = f.cor;
    if (f.tipo === 'curta' || f.tipo === 'longa') {
      const drop = f.tipo === 'longa' ? 17 : 0;
      ctx.beginPath();
      ctx.moveTo(-2, -60 + b);
      ctx.quadraticCurveTo(0, -48 + b + drop * 0.6, 9, -49 + b + drop);
      ctx.quadraticCurveTo(16, -50 + b + drop * 0.5, 16, -56 + b);
      ctx.quadraticCurveTo(8, -55 + b, 4, -60 + b);
      ctx.closePath();
      ctx.fill();
    } else if (f.tipo === 'bigode') {
      ctx.beginPath();
      ctx.moveTo(17, -57.5 + b);
      ctx.quadraticCurveTo(12, -59 + b, 7, -53.5 + b);
      ctx.quadraticCurveTo(13, -54 + b, 17, -55 + b);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawHat(ctx, h, hair, b) {
    if (h.tipo === 'nenhum' || h.tipo === 'coroa') {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(5, -65 + b, 11, Math.PI * 0.86, Math.PI * 1.9);
      ctx.quadraticCurveTo(6, -70 + b, 1, -63 + b);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = h.cor;
    if (h.tipo === 'bone') {
      ctx.beginPath();
      ctx.arc(5, -66 + b, 11, Math.PI * 1.02, Math.PI * 2.02);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = h.cor2;
      ctx.beginPath();
      ctx.moveTo(12, -67 + b);
      ctx.quadraticCurveTo(22, -67 + b, 25, -63 + b);
      ctx.lineTo(12, -64 + b);
      ctx.closePath();
      ctx.fill();
    } else if (h.tipo === 'gorro') {
      ctx.beginPath();
      ctx.moveTo(-6, -66 + b);
      ctx.bezierCurveTo(-8, -84 + b, 16, -85 + b, 16, -67 + b);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1;
      for (let x = -2; x <= 13; x += 5) {
        ctx.beginPath();
        ctx.moveTo(x, -69 + b);
        ctx.lineTo(x * 0.6 + 2, -78 + b);
        ctx.stroke();
      }
      ctx.fillStyle = h.cor2;
      Art.roundRect(ctx, -7.5, -70 + b, 25, 6, 2.5);
      ctx.fill();
    } else if (h.tipo === 'balde') {
      ctx.beginPath();
      ctx.moveTo(-5, -67 + b);
      ctx.lineTo(-2, -79 + b);
      ctx.quadraticCurveTo(5, -82 + b, 12, -79 + b);
      ctx.lineTo(15, -67 + b);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = h.cor2;
      ctx.beginPath();
      ctx.moveTo(-5, -70 + b);
      ctx.lineTo(15, -70 + b);
      ctx.lineTo(22, -62 + b);
      ctx.quadraticCurveTo(5, -67 + b, -12, -61 + b);
      ctx.closePath();
      ctx.fill();
    } else if (h.tipo === 'palha') {
      ctx.beginPath();
      ctx.ellipse(5, -67 + b, 22, 4, 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-5, -67 + b);
      ctx.bezierCurveTo(-5, -84 + b, 15, -84 + b, 15, -67 + b);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = h.cor2;
      ctx.fillRect(-5, -71.5 + b, 20, 3.5);
    } else if (h.tipo === 'capitao') {
      ctx.beginPath();
      ctx.moveTo(-6, -71 + b);
      ctx.quadraticCurveTo(-12, -80 + b, 4, -81 + b);
      ctx.quadraticCurveTo(22, -82 + b, 17, -71 + b);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = h.cor2;
      ctx.fillRect(-6, -72 + b, 22, 6);
      ctx.beginPath();
      ctx.moveTo(11, -67 + b);
      ctx.quadraticCurveTo(21, -66 + b, 23, -61.5 + b);
      ctx.lineTo(12, -64 + b);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d9ac3e';
      ctx.beginPath();
      ctx.arc(13, -69.5 + b, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (h.tipo === 'coroa') {
      ctx.beginPath();
      ctx.moveTo(-5, -71 + b);
      ctx.lineTo(-7, -84 + b);
      ctx.lineTo(-1, -78 + b);
      ctx.lineTo(5, -87 + b);
      ctx.lineTo(11, -78 + b);
      ctx.lineTo(17, -84 + b);
      ctx.lineTo(15, -71 + b);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = h.cor2;
      ctx.fillRect(-5, -73.5 + b, 20, 3);
      ctx.fillStyle = '#8f2c34';
      ctx.beginPath();
      ctx.arc(5, -77 + b, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // look = { vara, chapeu, casaco, calca, barba, pele } com os objetos de ITEMS
  // devolve a ponta da vara em relação ao quadril
  function draw(ctx, look, t, tension) {
    const b = Math.sin(t * 1.6) * 0.8;
    const { vara, chapeu, casaco, calca, barba, pele } = look;
    const sleeve = casaco.manga || casaco.cor;
    const sleeveBack = casaco.manga2 || casaco.cor2;

    ctx.save();

    // perna de trás
    limb(ctx, [[-2, -6], [24, -7], [26, 26]], 10, calca.cor2);
    ctx.fillStyle = Art.shade(calca.bota, -0.2);
    Art.roundRect(ctx, 20, 22, 18, 9, 3);
    ctx.fill();

    drawTorso(ctx, casaco, b);

    // perna da frente
    limb(ctx, [[0, -4], [30, -5], [35, 26]], 11, calca.cor);
    ctx.fillStyle = calca.bota;
    Art.roundRect(ctx, 28, 22, 20, 10, 3);
    ctx.fill();
    ctx.fillStyle = Art.shade(calca.bota, -0.45);
    ctx.fillRect(28, 29, 20, 3);

    // braço de trás (molinete)
    limb(ctx, [[2, -42 + b], [16, -24], [24, -16]], 8, sleeveBack);

    // vara
    const tipX = 150, tipY = -128 + tension * 30;
    ctx.lineCap = 'round';
    ctx.strokeStyle = vara.cabo;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(44, -34);
    ctx.stroke();
    if (vara.brilho) {
      ctx.shadowColor = 'rgba(255,205,110,0.9)';
      ctx.shadowBlur = 10;
    }
    ctx.strokeStyle = vara.cor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(44, -34);
    ctx.quadraticCurveTo(100, -96 + tension * 40, tipX, tipY);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // molinete
    ctx.fillStyle = '#5c6369';
    ctx.beginPath();
    ctx.arc(26, -15, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = vara.cor;
    ctx.beginPath();
    ctx.arc(26, -15, 2, 0, Math.PI * 2);
    ctx.fill();

    // pescoço, cabeça e nariz
    ctx.fillStyle = pele.cor;
    ctx.fillRect(1, -54 + b, 8, 8);
    ctx.beginPath();
    ctx.ellipse(6, -62 + b, 10, 11, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(15, -64 + b);
    ctx.lineTo(19, -59 + b);
    ctx.lineTo(15, -58 + b);
    ctx.fill();

    drawBeard(ctx, barba, b);

    // olho e orelha
    ctx.fillStyle = '#1d1712';
    ctx.beginPath();
    ctx.arc(12.5, -64 + b, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pele.cor2;
    ctx.beginPath();
    ctx.ellipse(1, -62 + b, 2.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawHat(ctx, chapeu, barba.cor, b);

    // braço da frente segurando a vara
    limb(ctx, [[4, -42 + b], [22, -24], [42, -33]], 8.5, sleeve);
    ctx.fillStyle = pele.cor;
    ctx.beginPath();
    ctx.arc(43, -33, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return { x: tipX, y: tipY };
  }

  return { draw };
})();
