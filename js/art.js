// Lagoa Poucas Bolas — arte provisória desenhada em código (estilo naturalista).
// Quando tiver as imagens finais, troque estas funções por ctx.drawImage(...).

const Art = (() => {
  // ---------- utilidades de cor ----------
  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    const f = amt < 0 ? c => Math.round(c * (1 + amt)) : c => Math.round(c + (255 - c) * amt);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  function rgba(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${a})`;
  }
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function noise1(x) {
    const i = Math.floor(x), f = x - i;
    const u = f * f * (3 - 2 * f);
    return hash(i) * (1 - u) + hash(i + 1) * u;
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function star(ctx, x, y, s, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x, y, x + s, y);
    ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y);
    ctx.quadraticCurveTo(x, y, x, y - s);
    ctx.fill();
    ctx.restore();
  }

  // ---------- PEIXES ----------
  function bodyPath(ctx, L, ry, round) {
    ctx.beginPath();
    if (round) {
      ctx.ellipse(0.04 * L, 0, L * 0.4, ry, 0, 0, Math.PI * 2);
      return;
    }
    ctx.moveTo(0.5 * L, 0.02 * ry);
    ctx.bezierCurveTo(0.46 * L, -0.62 * ry, 0.22 * L, -1.0 * ry, -0.02 * L, -1.0 * ry);
    ctx.bezierCurveTo(-0.2 * L, -1.0 * ry, -0.3 * L, -0.42 * ry, -0.38 * L, -0.2 * ry);
    ctx.lineTo(-0.38 * L, 0.2 * ry);
    ctx.bezierCurveTo(-0.3 * L, 0.42 * ry, -0.2 * L, 1.0 * ry, 0.0, 1.0 * ry);
    ctx.bezierCurveTo(0.24 * L, 1.0 * ry, 0.44 * L, 0.62 * ry, 0.5 * L, 0.14 * ry);
    ctx.closePath();
  }

  // opt.silhouette: cor única (peixes ainda não descobertos / ícone do minigame)
  function drawFish(ctx, sp, x, y, scale, dir, t, opt = {}) {
    const sil = opt.silhouette || null;
    const L = sp.len, ry = (sp.len * sp.h) / 2;
    const c = sp.cores;
    const ex = sp.extras;
    const round = ex.includes('puffer');
    const wig = Math.sin(t * (opt.wiggle || 8));
    const lw = 1.2 / scale;

    const finFill = sil || rgba(c.fin, 0.78);
    const finEdge = sil || shade(c.fin, -0.4);
    const outline = sil || shade(c.body, -0.55);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = lw;

    if (!sil && (ex.includes('glow') || ex.includes('aura'))) {
      ctx.shadowColor = ex.includes('aura') ? 'rgba(255,205,110,0.85)' : 'rgba(185,210,255,0.85)';
      ctx.shadowBlur = 26;
    }

    // cauda
    const tailH = round ? Math.min(ry * 0.6, L * 0.2) : Math.min(ry * 1.1, L * 0.27);
    const tb = -0.36 * L, tw = wig * tailH * 0.22;
    ctx.beginPath();
    ctx.moveTo(tb + 0.03 * L, -0.18 * ry);
    ctx.quadraticCurveTo(tb - 0.07 * L, -0.45 * tailH + tw, tb - 0.17 * L, -tailH + tw * 1.6);
    ctx.quadraticCurveTo(tb - 0.09 * L, -0.12 * tailH + tw, tb - 0.1 * L, tw * 0.8);
    ctx.quadraticCurveTo(tb - 0.09 * L, 0.12 * tailH + tw, tb - 0.17 * L, tailH + tw * 1.6);
    ctx.quadraticCurveTo(tb - 0.07 * L, 0.45 * tailH + tw, tb + 0.03 * L, 0.18 * ry);
    ctx.closePath();
    ctx.fillStyle = finFill;
    ctx.fill();
    ctx.strokeStyle = finEdge;
    ctx.stroke();
    if (!sil) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = lw * 0.8;
      for (let k = -4; k <= 4; k++) {
        ctx.beginPath();
        ctx.moveTo(tb, k * 0.04 * ry);
        ctx.lineTo(tb - 0.18 * L, (k / 4) * tailH + tw * 1.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // nadadeiras dorsal, anal e pélvica
    const fh = Math.max(4, ry * 0.5);
    ctx.fillStyle = finFill;
    ctx.strokeStyle = finEdge;
    if (!round) {
      ctx.beginPath();
      ctx.moveTo(0.16 * L, -0.93 * ry);
      ctx.quadraticCurveTo(0.04 * L, -ry - fh, -0.12 * L, -ry - fh * 0.85);
      ctx.quadraticCurveTo(-0.2 * L, -0.9 * ry, -0.25 * L, -0.66 * ry);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.08 * L, 0.96 * ry);
      ctx.quadraticCurveTo(-0.17 * L, ry + fh * 0.8, -0.26 * L, ry + fh * 0.6);
      ctx.quadraticCurveTo(-0.27 * L, 0.75 * ry, -0.28 * L, 0.58 * ry);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0.13 * L, 0.97 * ry);
      ctx.quadraticCurveTo(0.06 * L, ry + fh * 0.75 + wig, 0.0, ry + fh * 0.6);
      ctx.lineTo(0.02 * L, 0.98 * ry);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // espinhos do baiacu
      ctx.strokeStyle = sil || shade(c.body, -0.45);
      ctx.lineWidth = lw * 1.2;
      ctx.beginPath();
      const n = 26;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const cx0 = 0.04 * L + Math.cos(a) * L * 0.38, cy0 = Math.sin(a) * ry * 0.95;
        ctx.moveTo(cx0, cy0);
        ctx.lineTo(0.04 * L + Math.cos(a) * L * 0.47, Math.sin(a) * ry * 1.14);
      }
      ctx.stroke();
      ctx.lineWidth = lw;
      ctx.strokeStyle = finEdge;
      ctx.beginPath();
      ctx.moveTo(-0.1 * L, -0.92 * ry);
      ctx.quadraticCurveTo(-0.2 * L, -ry - fh * 0.5, -0.3 * L, -0.6 * ry);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // corpo
    bodyPath(ctx, L, ry, round);
    if (sil) {
      ctx.fillStyle = sil;
    } else {
      const g = ctx.createLinearGradient(0, -ry, 0, ry);
      g.addColorStop(0, shade(c.body, -0.4));
      g.addColorStop(0.35, c.body);
      g.addColorStop(0.62, c.body);
      g.addColorStop(1, c.belly);
      ctx.fillStyle = g;
    }
    ctx.fill();
    ctx.shadowBlur = 0;

    if (!sil) {
      ctx.save();
      ctx.clip();
      drawPattern(ctx, sp, L, ry, lw);
      // textura de escamas sutil
      ctx.strokeStyle = 'rgba(0,0,0,0.09)';
      ctx.lineWidth = lw * 0.8;
      const s = Math.max(3, ry * 0.26);
      for (let row = -4; row <= 4; row++) {
        for (let col = -9; col <= 9; col++) {
          const sx = col * s * 0.85 + (row % 2 ? s * 0.42 : 0);
          if (sx > 0.3 * L) continue;
          ctx.beginPath();
          ctx.arc(sx, row * s * 0.55, s * 0.5, -1.2, 1.2);
          ctx.stroke();
        }
      }
      // linha lateral
      ctx.strokeStyle = 'rgba(20,20,20,0.22)';
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(0.28 * L, -0.32 * ry);
      ctx.quadraticCurveTo(0.0, -0.38 * ry, -0.38 * L, 0);
      ctx.stroke();
      // reflexo
      const hg = ctx.createRadialGradient(0.12 * L, -0.55 * ry, 0, 0.12 * L, -0.55 * ry, L * 0.35);
      hg.addColorStop(0, 'rgba(255,255,255,0.28)');
      hg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hg;
      ctx.fillRect(-L, -ry * 2, L * 2, ry * 4);
      ctx.restore();
    }
    ctx.strokeStyle = outline;
    ctx.lineWidth = lw;
    ctx.stroke();

    if (!sil) {
      // opérculo
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.moveTo(0.28 * L, -0.62 * ry);
      ctx.quadraticCurveTo(0.2 * L, 0, 0.28 * L, 0.66 * ry);
      ctx.stroke();

      // nadadeira peitoral
      ctx.fillStyle = rgba(c.fin, 0.6);
      ctx.strokeStyle = rgba(c.fin, 0.9);
      ctx.beginPath();
      ctx.moveTo(0.22 * L, 0.12 * ry);
      ctx.quadraticCurveTo(0.1 * L, 0.3 * ry + wig * ry * 0.08, 0.02 * L, 0.5 * ry);
      ctx.quadraticCurveTo(0.12 * L, 0.3 * ry, 0.22 * L, 0.12 * ry);
      ctx.fill();
      ctx.stroke();

      if (ex.includes('eyespot')) {
        const ox = -0.31 * L, orr = Math.max(2, ry * 0.2);
        ctx.fillStyle = '#d0722e';
        ctx.beginPath();
        ctx.arc(ox, 0, orr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1b1b18';
        ctx.beginPath();
        ctx.arc(ox, 0, orr * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // olho
      const exx = 0.37 * L, ey = -0.24 * ry;
      const er = Math.max(2, Math.min(ry * 0.18, L * 0.045));
      ctx.fillStyle = c.eye || '#c4a248';
      ctx.beginPath();
      ctx.arc(exx, ey, er, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.stroke();
      ctx.fillStyle = '#0d0d0d';
      ctx.beginPath();
      ctx.arc(exx + er * 0.1, ey, er * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(exx + er * 0.3, ey - er * 0.3, er * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // boca
      ctx.strokeStyle = shade(c.body, -0.6);
      ctx.beginPath();
      ctx.moveTo(0.5 * L, 0.1 * ry);
      ctx.lineTo(0.42 * L, 0.2 * ry);
      ctx.stroke();

      if (ex.includes('teeth')) {
        ctx.fillStyle = '#ece6d6';
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const bx = 0.43 * L + i * 0.018 * L;
          ctx.moveTo(bx, 0.15 * ry);
          ctx.lineTo(bx + 0.008 * L, 0.27 * ry);
          ctx.lineTo(bx + 0.016 * L, 0.15 * ry);
        }
        ctx.fill();
      }

      if (ex.includes('whiskers')) {
        ctx.strokeStyle = shade(c.body, -0.5);
        ctx.lineWidth = lw * 0.9;
        ctx.beginPath();
        ctx.moveTo(0.48 * L, 0.08 * ry);
        ctx.quadraticCurveTo(0.62 * L, 0.2 * ry + wig, 0.6 * L, 0.75 * ry);
        ctx.moveTo(0.46 * L, 0.18 * ry);
        ctx.quadraticCurveTo(0.5 * L, 0.6 * ry, 0.4 * L, 0.95 * ry - wig);
        ctx.moveTo(0.47 * L, -0.02 * ry);
        ctx.quadraticCurveTo(0.6 * L, -0.15 * ry, 0.66 * L, 0.3 * ry);
        ctx.stroke();
      }

      if (ex.includes('shine')) {
        for (let i = 0; i < 3; i++) {
          const a = t * 1.2 + i * 2.1;
          const sx = 0.04 * L + Math.cos(a) * L * 0.5;
          const sy = Math.sin(a) * ry * 1.2;
          const s = ry * 0.14 * (0.5 + 0.5 * Math.sin(t * 5 + i));
          star(ctx, sx, sy, s, 'rgba(255,240,190,0.9)');
        }
      }
    }
    ctx.restore();
  }

  function drawPattern(ctx, sp, L, ry, lw) {
    const a = sp.cores.accent;
    if (sp.pattern === 'stripes') {
      for (let k = 0; k < 5; k++) {
        const sx = -0.26 * L + k * 0.11 * L;
        const g = ctx.createLinearGradient(0, -ry, 0, ry);
        g.addColorStop(0, rgba(a, 0.55));
        g.addColorStop(0.7, rgba(a, 0.25));
        g.addColorStop(1, rgba(a, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sx, -ry);
        ctx.quadraticCurveTo(sx - 0.02 * L, 0, sx + 0.01 * L, ry);
        ctx.lineTo(sx + 0.05 * L, ry);
        ctx.quadraticCurveTo(sx + 0.02 * L, 0, sx + 0.045 * L, -ry);
        ctx.fill();
      }
    } else if (sp.pattern === 'spots') {
      ctx.fillStyle = rgba(a, 0.55);
      for (let i = 0; i < 22; i++) {
        const sx = (hash(i + sp.len) * 2 - 1) * 0.42 * L;
        const sy = (hash(i * 3 + 7 + sp.len) * 2 - 1) * ry * 0.8;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.8, ry * 0.07 * (0.5 + hash(i + 50))), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sp.pattern === 'scales' || sp.pattern === 'scalesRed') {
      if (sp.pattern === 'scalesRed') {
        const g = ctx.createLinearGradient(-0.4 * L, 0, 0.05 * L, 0);
        g.addColorStop(0, rgba(a, 0.85));
        g.addColorStop(1, rgba(a, 0));
        ctx.fillStyle = g;
        ctx.fillRect(-0.5 * L, -ry, 0.6 * L, ry * 2);
      }
      ctx.strokeStyle = rgba(sp.pattern === 'scalesRed' ? '#1e261f' : a, 0.45);
      ctx.lineWidth = lw;
      const s = Math.max(4, ry * 0.36);
      for (let row = -3; row <= 3; row++) {
        for (let col = -8; col <= 8; col++) {
          const sx = col * s * 0.85 + (row % 2 ? s * 0.42 : 0);
          if (sx > 0.28 * L) continue;
          ctx.beginPath();
          ctx.arc(sx, row * s * 0.6, s * 0.5, -1.3, 1.3);
          ctx.stroke();
        }
      }
    }
  }

  // ---------- LIXO ----------
  function drawTrash(ctx, id, x, y, scale, rot, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.2;

    const algae = (pts) => {
      ctx.fillStyle = 'rgba(70,95,50,0.55)';
      for (const [ax, ay, ar] of pts) {
        ctx.beginPath();
        ctx.arc(ax, ay, ar, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (id === 'bota') {
      const g = ctx.createLinearGradient(-12, -26, 24, 14);
      g.addColorStop(0, '#5a4330');
      g.addColorStop(1, '#3a2b1e');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-11, -26);
      ctx.lineTo(5, -26);
      ctx.lineTo(6, -2);
      ctx.quadraticCurveTo(22, -1, 24, 9);
      ctx.lineTo(24, 12);
      ctx.lineTo(-12, 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#21180f';
      ctx.stroke();
      ctx.fillStyle = '#1f1710';
      ctx.fillRect(-12, 10, 37, 5);
      ctx.strokeStyle = 'rgba(200,180,140,0.35)';
      ctx.beginPath();
      ctx.moveTo(-2, -18); ctx.lineTo(5, -16);
      ctx.moveTo(-2, -12); ctx.lineTo(5, -10);
      ctx.moveTo(-2, -6); ctx.lineTo(5, -4);
      ctx.stroke();
      algae([[-6, 8, 3], [10, 6, 2.5], [-9, -20, 2]]);
    } else if (id === 'lata') {
      const g = ctx.createLinearGradient(-10, 0, 10, 0);
      g.addColorStop(0, '#5d6266');
      g.addColorStop(0.45, '#b9bec1');
      g.addColorStop(1, '#4e5357');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-10, -15);
      ctx.lineTo(10, -15);
      ctx.lineTo(9, -2);
      ctx.lineTo(11, 3);
      ctx.lineTo(10, 15);
      ctx.lineTo(-10, 15);
      ctx.lineTo(-11, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(150,45,40,0.75)';
      ctx.fillRect(-10, -6, 20, 11);
      ctx.strokeStyle = '#2b2e31';
      ctx.stroke();
      ctx.fillStyle = 'rgba(130,80,40,0.5)';
      ctx.fillRect(-10, 9, 20, 6);
      algae([[6, 12, 2]]);
    } else if (id === 'pneu') {
      ctx.strokeStyle = '#1c1c1c';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#2e2e2e';
      ctx.lineWidth = 2;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 21, Math.sin(a) * 21);
        ctx.lineTo(Math.cos(a + 0.12) * 26, Math.sin(a + 0.12) * 26);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22, -2.6, -1.2);
      ctx.stroke();
      algae([[14, 14, 4], [18, 8, 3], [-20, 6, 2.5]]);
    } else if (id === 'garrafa') {
      ctx.fillStyle = 'rgba(70,120,80,0.6)';
      ctx.beginPath();
      ctx.moveTo(-3.5, -20);
      ctx.lineTo(3.5, -20);
      ctx.lineTo(3.5, -12);
      ctx.quadraticCurveTo(9, -9, 9, -2);
      ctx.lineTo(9, 19);
      ctx.quadraticCurveTo(9, 22, 6, 22);
      ctx.lineTo(-6, 22);
      ctx.quadraticCurveTo(-9, 22, -9, 19);
      ctx.lineTo(-9, -2);
      ctx.quadraticCurveTo(-9, -9, -3.5, -12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(25,45,30,0.9)';
      ctx.stroke();
      ctx.fillStyle = 'rgba(200,190,160,0.5)';
      ctx.fillRect(-9, 3, 18, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(-6, -4, 2, 22);
      algae([[4, 18, 2.5], [-6, 15, 2]]);
    } else if (id === 'sacola') {
      const s = Math.sin(t * 2) * 3;
      ctx.fillStyle = 'rgba(225,228,224,0.55)';
      ctx.beginPath();
      ctx.moveTo(-14, -10);
      ctx.quadraticCurveTo(-18 + s, 8, -12, 20);
      ctx.quadraticCurveTo(-4, 16 + s, 0, 22);
      ctx.quadraticCurveTo(6, 16 - s, 13, 20);
      ctx.quadraticCurveTo(18 - s, 6, 14, -10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,165,160,0.8)';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.quadraticCurveTo(-8, -24, -3, -10);
      ctx.moveTo(3, -10);
      ctx.quadraticCurveTo(8, -24, 10, -10);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120,125,120,0.35)';
      ctx.beginPath();
      ctx.moveTo(-8, -4); ctx.quadraticCurveTo(-4, 6, -6, 16);
      ctx.moveTo(6, -6); ctx.quadraticCurveTo(3, 4, 7, 15);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- ANZOL ----------
  function drawHook(ctx, x, y, bait, t) {
    ctx.save();
    ctx.lineCap = 'round';
    // chumbada
    const sg = ctx.createLinearGradient(x - 3, 0, x + 3, 0);
    sg.addColorStop(0, '#3e4449');
    sg.addColorStop(0.5, '#8a9298');
    sg.addColorStop(1, '#353a3e');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(x, y - 18, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // anzol
    ctx.strokeStyle = '#b9c1c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 13);
    ctx.lineTo(x, y + 2);
    ctx.arc(x + 5, y + 2, 5, Math.PI, 0, true);
    ctx.lineTo(x + 10, y - 4);
    ctx.lineTo(x + 7.5, y - 1.5);
    ctx.stroke();
    if (bait) {
      const w = Math.sin(t * 6) * 1.5;
      ctx.strokeStyle = '#9c5a52';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x + 1, y - 2);
      ctx.bezierCurveTo(x - 5 + w, y + 6, x + 3, y + 11, x + 8 - w, y + 8);
      ctx.bezierCurveTo(x + 13, y + 6, x + 11 + w, y + 13, x + 15, y + 14);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,200,190,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- CENÁRIO ----------
  let bgCache = null, bgKey = '';

  function buildBackground(W, H, waterY, sandY, res) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(W * res);
    c.height = Math.ceil(H * res);
    const g = c.getContext('2d');
    g.scale(res, res);

    // céu de fim de tarde
    const sky = g.createLinearGradient(0, 0, 0, waterY);
    sky.addColorStop(0, '#36597a');
    sky.addColorStop(0.5, '#8fb0c0');
    sky.addColorStop(0.85, '#e6c79a');
    sky.addColorStop(1, '#f0d6aa');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, waterY + 2);

    // brilho do sol
    const sunX = W * 0.68, sunY = waterY - 34;
    const glow = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, 320);
    glow.addColorStop(0, 'rgba(255,226,170,0.75)');
    glow.addColorStop(0.3, 'rgba(255,210,150,0.25)');
    glow.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, waterY);
    g.fillStyle = '#fff2d6';
    g.beginPath();
    g.arc(sunX, sunY, 22, 0, Math.PI * 2);
    g.fill();

    // montanhas distantes
    const ridge = (base, amp, freq, color, seed) => {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, waterY + 2);
      for (let x = 0; x <= W + 10; x += 8) {
        const n = noise1(x * freq + seed) * 0.65 + noise1(x * freq * 2.7 + seed * 3) * 0.35;
        g.lineTo(x, base - n * amp);
      }
      g.lineTo(W, waterY + 2);
      g.closePath();
      g.fill();
    };
    ridge(waterY - 30, 70, 0.006, 'rgba(120,140,155,0.75)', 3);
    ridge(waterY - 14, 46, 0.01, 'rgba(84,104,108,0.9)', 11);

    // linha de pinheiros
    g.fillStyle = '#26382e';
    g.beginPath();
    g.moveTo(0, waterY + 2);
    for (let x = 0; x <= W + 12; x += 7) {
      const h = 10 + noise1(x * 0.03) * 22 + hash(x) * 14;
      g.lineTo(x, waterY - 4 - h);
      g.lineTo(x + 3.5, waterY - 4);
    }
    g.lineTo(W, waterY + 2);
    g.closePath();
    g.fill();
    g.fillStyle = '#1f2f27';
    g.fillRect(0, waterY - 6, W, 8);

    // água
    const water = g.createLinearGradient(0, waterY, 0, H);
    water.addColorStop(0, '#5f8f95');
    water.addColorStop(0.12, '#3b7180');
    water.addColorStop(0.5, '#1d4c5b');
    water.addColorStop(1, '#0b232c');
    g.fillStyle = water;
    g.fillRect(0, waterY, W, H - waterY);

    // reflexo da margem na água
    g.fillStyle = 'rgba(30,50,40,0.35)';
    g.fillRect(0, waterY, W, 10);

    // fundo
    const sg = g.createLinearGradient(0, sandY - 10, 0, H);
    sg.addColorStop(0, '#3e3d2f');
    sg.addColorStop(1, '#22231b');
    g.fillStyle = sg;
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) {
      g.lineTo(x, sandY + Math.sin(x * 0.015) * 6 + noise1(x * 0.05) * 6);
    }
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.04)';
    for (let i = 0; i < W / 8; i++) {
      g.beginPath();
      g.arc(hash(i) * W, sandY + 10 + hash(i + 99) * 22, 0.8 + hash(i + 3) * 1.6, 0, Math.PI * 2);
      g.fill();
    }

    // tronco afundado
    const lx = W * 0.56;
    g.save();
    g.translate(lx, sandY + 2);
    g.rotate(-0.08);
    g.fillStyle = '#2e261c';
    roundRect(g, -90, -16, 180, 20, 10);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.35)';
    g.lineWidth = 1.5;
    for (let i = -80; i < 80; i += 22) {
      g.beginPath();
      g.moveTo(i, -14);
      g.lineTo(i + 14, 2);
      g.stroke();
    }
    g.fillStyle = '#3a3024';
    g.beginPath();
    g.ellipse(90, -6, 5, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // pedras
    for (let i = 0; i < Math.ceil(W / 160); i++) {
      const rx = hash(i * 13 + 2) * W, rw = 10 + hash(i * 7) * 22;
      const rg = g.createLinearGradient(0, sandY - rw * 0.6, 0, sandY + 4);
      rg.addColorStop(0, '#4b5553');
      rg.addColorStop(1, '#262c2b');
      g.fillStyle = rg;
      g.beginPath();
      g.ellipse(rx, sandY + 4, rw, rw * 0.55, 0, Math.PI, 0);
      g.fill();
    }
    return c;
  }

  function invalidate() { bgKey = ''; }

  function drawBackground(ctx, W, H, waterY, sandY, t, res) {
    const key = `${W}|${H}|${waterY}|${res}`;
    if (key !== bgKey) {
      bgCache = buildBackground(W, H, waterY, sandY, res);
      bgKey = key;
    }
    ctx.drawImage(bgCache, 0, 0, W, H);

    // nuvens finas
    for (let i = 0; i < Math.ceil(W / 300); i++) {
      const s = 0.7 + hash(i + 4) * 0.8;
      const cy = 30 + hash(i + 9) * (waterY * 0.4);
      const cx = ((hash(i) * W + t * 6 * s) % (W + 400)) - 200;
      const cg = ctx.createLinearGradient(0, cy - 10, 0, cy + 10);
      cg.addColorStop(0, 'rgba(255,240,225,0.55)');
      cg.addColorStop(1, 'rgba(230,200,180,0.25)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 90 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40 * s, cy - 5 * s, 50 * s, 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // reflexo do sol na superfície
    const sunX = W * 0.68;
    for (let i = 0; i < 10; i++) {
      const yy = waterY + 4 + i * 5;
      const w = (60 - i * 4) * (0.7 + 0.3 * Math.sin(t * 2 + i * 1.3));
      ctx.fillStyle = `rgba(255,225,170,${0.32 - i * 0.028})`;
      ctx.fillRect(sunX - w / 2 + Math.sin(t * 1.5 + i) * 6, yy, w, 1.6);
    }

    // feixes de luz
    for (let i = 0; i < Math.ceil(W / 190); i++) {
      const bx = 160 + i * 190 + Math.sin(t * 0.3 + i) * 30;
      const a = 0.035 + 0.02 * Math.sin(t * 0.7 + i * 1.7);
      const lg = ctx.createLinearGradient(0, waterY, 0, sandY);
      lg.addColorStop(0, `rgba(255,240,210,${a})`);
      lg.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(bx, waterY);
      ctx.lineTo(bx + 46, waterY);
      ctx.lineTo(bx - 50, sandY);
      ctx.lineTo(bx - 130, sandY);
      ctx.closePath();
      ctx.fill();
    }

    // vegetação do fundo
    const nWeeds = Math.ceil(W / 45);
    ctx.lineCap = 'round';
    for (let i = 0; i < nWeeds; i++) {
      const wx = hash(i * 5 + 1) * W;
      const hgt = 40 + hash(i * 5 + 2) * 110;
      const segs = 6;
      ctx.strokeStyle = i % 3 ? 'rgba(40,78,52,0.9)' : 'rgba(58,92,48,0.85)';
      ctx.lineWidth = 2 + hash(i) * 2.5;
      ctx.beginPath();
      ctx.moveTo(wx, sandY + 8);
      for (let s = 1; s <= segs; s++) {
        const yy = sandY + 8 - (hgt / segs) * s;
        const xx = wx + Math.sin(t * 1.1 + s * 0.7 + i) * s * 2;
        ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }

    // superfície
    ctx.strokeStyle = 'rgba(230,235,220,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 10) {
      const yy = waterY + Math.sin(x * 0.05 + t * 1.8) * 1.2;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();

    // vitórias-régias
    for (let i = 0; i < Math.ceil(W / 320); i++) {
      const px = W * 0.45 + hash(i + 21) * W * 0.5;
      const yy = waterY + Math.sin(t * 1.2 + i) * 0.8;
      ctx.fillStyle = '#3d5a34';
      ctx.beginPath();
      ctx.ellipse(px, yy, 22, 4.5, 0, 0.3, Math.PI * 2 - 0.05);
      ctx.lineTo(px, yy);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(px, yy + 3, 22, 2, 0, 0, Math.PI);
      ctx.fill();
    }

    // juncos na margem direita
    for (let i = 0; i < 14; i++) {
      const rx = W - 8 - i * 7;
      const rh = 30 + hash(i) * 45;
      const sw = Math.sin(t * 1 + i) * 2.5;
      ctx.strokeStyle = i % 2 ? '#2f4527' : '#3c5430';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx, waterY + 4);
      ctx.quadraticCurveTo(rx + sw, waterY - rh / 2, rx + sw * 2, waterY - rh);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = '#4a3523';
        roundRect(ctx, rx + sw * 2 - 2.5, waterY - rh - 2, 5, 13, 2.5);
        ctx.fill();
      }
    }
  }

  // névoa de profundidade (desenhada por cima dos peixes)
  function drawDepthFog(ctx, W, H, waterY) {
    const g = ctx.createLinearGradient(0, waterY, 0, H);
    g.addColorStop(0, 'rgba(8,30,38,0)');
    g.addColorStop(0.5, 'rgba(8,30,38,0.12)');
    g.addColorStop(1, 'rgba(6,22,28,0.45)');
    ctx.fillStyle = g;
    ctx.fillRect(0, waterY, W, H - waterY);
  }

  // ---------- PÍER E PESCADOR ----------
  function drawDockAndPlayer(ctx, waterY, t, tension, look) {
    const dockY = waterY - 20;
    const dockW = 262;

    // estacas
    for (const px of [24, 128, 236]) {
      const pg = ctx.createLinearGradient(px - 6, 0, px + 6, 0);
      pg.addColorStop(0, '#2b2018');
      pg.addColorStop(0.5, '#4a3826');
      pg.addColorStop(1, '#241a13');
      ctx.fillStyle = pg;
      ctx.fillRect(px - 6, dockY - 8, 12, 110);
      ctx.fillStyle = 'rgba(70,95,50,0.5)';
      ctx.fillRect(px - 6, waterY + 2, 12, 6);
    }
    // corda na estaca
    ctx.strokeStyle = '#8c7a58';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(230, dockY + 4 + i * 4);
      ctx.lineTo(242, dockY + 6 + i * 4);
      ctx.stroke();
    }

    // tábuas
    ctx.fillStyle = '#2a1f16';
    ctx.fillRect(0, dockY + 8, dockW, 6);
    for (let i = 0; i * 44 < dockW; i++) {
      const x = i * 44, w = Math.min(44, dockW - x);
      const tg = ctx.createLinearGradient(0, dockY - 4, 0, dockY + 9);
      const base = i % 2 ? '#6e553d' : '#7a5f44';
      tg.addColorStop(0, base);
      tg.addColorStop(1, '#4b3a2a');
      ctx.fillStyle = tg;
      ctx.fillRect(x, dockY - 4, w - 1.5, 13);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 4, dockY + 1);
      ctx.lineTo(x + w - 8, dockY + 2);
      ctx.stroke();
    }

    // balde de metal
    const bx = 70, by = dockY - 4;
    const bg = ctx.createLinearGradient(bx - 16, 0, bx + 16, 0);
    bg.addColorStop(0, '#4f575d');
    bg.addColorStop(0.45, '#8f989e');
    bg.addColorStop(1, '#41484d');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(bx - 16, by - 30);
    ctx.lineTo(bx + 16, by - 30);
    ctx.lineTo(bx + 12, by);
    ctx.lineTo(bx - 12, by);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2f3438';
    ctx.beginPath();
    ctx.ellipse(bx, by - 30, 16, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#30363a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by - 30, 15, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    // caixa de pesca
    ctx.fillStyle = '#3d4d3c';
    roundRect(ctx, 104, dockY - 20, 40, 16, 2);
    ctx.fill();
    ctx.fillStyle = '#2e3a2e';
    ctx.fillRect(104, dockY - 20, 40, 4);
    ctx.fillStyle = '#9a8e6a';
    ctx.fillRect(121, dockY - 14, 6, 3);

    // pescador (montado com os itens equipados)
    const hx = 214, hy = dockY - 4;
    ctx.save();
    ctx.translate(hx, hy);
    const tip = Angler.draw(ctx, look, t, tension);
    ctx.restore();
    return { x: hx + tip.x, y: hy + tip.y };
  }

  return {
    drawFish, drawTrash, drawHook, drawBackground, drawDepthFog, drawDockAndPlayer,
    roundRect, star, shade, rgba, invalidate,
  };
})();
