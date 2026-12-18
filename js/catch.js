// Lagoa Poucas Bolas — minigame de fisgar (barra vertical).
// Segure para a zona subir, solte para descer. Mantenha o peixe dentro dela.

const CATCH_ICON = 30;
const PERFECT_SLACK = 0.3; // segundos fora da zona ainda aceitos como "perfeito"

class CatchGame {
  constructor(sp, hookX, vara = ITEM_BY_ID.vara_bambu) {
    this.sp = sp;
    this.cfg = sp.pesca;
    this.H = 380;
    this.zoneH = this.H * this.cfg.zona * vara.zona;
    this.loss = (0.16 + 0.1 * this.cfg.errat) * vara.fuga;
    this.zone = this.H * 0.1;
    this.zoneVel = 0;
    this.fish = this.H * 0.25;
    this.fishVel = 0;
    this.target = this.fish;
    this.timer = 0.5;
    this.progress = 0.3;
    this.fill = RARITIES[sp.raridade].puxada * vara.puxada;
    this.outside = 0;
    this.perfect = true;
    this.inZone = true;
    this.elapsed = 0;
    this.hookX = hookX;
  }

  update(dt, hold) {
    this.elapsed += dt;
    const c = this.cfg;

    // física da zona
    this.zoneVel += (hold ? 1300 : -1050) * dt;
    this.zoneVel = Math.max(-560, Math.min(560, this.zoneVel));
    this.zone += this.zoneVel * dt;
    if (this.zone < 0) {
      this.zone = 0;
      this.zoneVel = this.zoneVel < -150 ? -this.zoneVel * 0.35 : 0;
    }
    const top = this.H - this.zoneH;
    if (this.zone > top) {
      this.zone = top;
      if (this.zoneVel > 0) this.zoneVel = 0;
    }

    // comportamento do peixe
    this.timer -= dt;
    if (this.timer <= 0) {
      const e = c.errat;
      this.timer = (1.7 - e * 1.25) * (0.6 + Math.random() * 0.8);
      const jump = (0.25 + e * 0.7) * this.H;
      let nt = this.fish + (Math.random() * 2 - 1) * jump;
      if (Math.random() < e * 0.3) nt = Math.random() < 0.5 ? 0 : this.H;
      this.target = Math.max(0, Math.min(this.H - CATCH_ICON, nt));
    }
    const desired = (this.target - this.fish) * (1.2 + c.vel * 1.4);
    this.fishVel += (desired - this.fishVel) * Math.min(1, dt * (3 + c.vel * 2));
    this.fish += this.fishVel * dt;
    this.fish = Math.max(0, Math.min(this.H - CATCH_ICON, this.fish));

    const fc = this.fish + CATCH_ICON / 2;
    this.inZone = fc >= this.zone && fc <= this.zone + this.zoneH;

    if (this.elapsed > 0.35) {
      if (this.inZone) {
        this.progress += this.fill * dt;
      } else {
        this.progress -= this.loss * dt;
        this.outside += dt;
        if (this.outside > PERFECT_SLACK) this.perfect = false;
      }
    }
    if (this.progress >= 1) return 'win';
    if (this.progress <= 0) return 'lose';
    return null;
  }

  draw(ctx, t, W, H) {
    const rar = RARITIES[this.sp.raridade];
    ctx.save();
    ctx.fillStyle = 'rgba(4,14,20,0.42)';
    ctx.fillRect(0, 0, W, H);

    const pw = 150, ph = this.H + 110;
    const px = this.hookX > W / 2 ? Math.max(20, this.hookX - pw - 120) : Math.min(W - pw - 20, this.hookX + 120);
    const py = Math.max(80, (H - ph) / 2 + 20);
    const shake = this.inZone ? 0 : Math.sin(t * 60) * 1.2;
    ctx.translate(shake, 0);

    // painel
    Art.roundRect(ctx, px, py, pw, ph, 10);
    ctx.fillStyle = 'rgba(14,22,28,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = rar.cor;
    ctx.fillRect(px + 14, py + 14, pw - 28, 2);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#e9ecec';
    ctx.font = `700 22px ${FONT}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    ctx.fillText('FISGOU', px + pw / 2, py + 44);
    ctx.font = `600 13px ${FONT}`;
    ctx.fillStyle = rar.cor;
    ctx.fillText(rar.nome.toUpperCase(), px + pw / 2, py + 64);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    // barra
    const bw = 56, bx = px + 28, by = py + 82;
    const wg = ctx.createLinearGradient(0, by, 0, by + this.H);
    wg.addColorStop(0, '#3b6f7c');
    wg.addColorStop(1, '#0d2a33');
    ctx.fillStyle = wg;
    Art.roundRect(ctx, bx, by, bw, this.H, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.stroke();
    // marcas
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 1; i < 10; i++) ctx.fillRect(bx + 4, by + (this.H / 10) * i, bw - 8, 1);

    // zona
    const zy = by + this.H - this.zone - this.zoneH;
    Art.roundRect(ctx, bx + 3, zy, bw - 6, this.zoneH, 4);
    ctx.fillStyle = this.inZone ? 'rgba(140,220,165,0.42)' : 'rgba(140,220,165,0.22)';
    ctx.fill();
    ctx.strokeStyle = this.inZone ? 'rgba(170,240,190,0.95)' : 'rgba(170,240,190,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // peixe (silhueta na cor da raridade)
    const fy = by + this.H - this.fish - CATCH_ICON / 2;
    const s = Math.min(42 / (this.sp.len * 1.1), 26 / (this.sp.len * this.sp.h * 1.3));
    Art.drawFish(ctx, this.sp, bx + bw / 2 + 3, fy, s, 1, t * 2, { silhouette: rar.cor, wiggle: 14 });

    // progresso
    const gx = bx + bw + 14, gw = 12;
    Art.roundRect(ctx, gx, by, gw, this.H, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    const ph2 = this.H * Math.max(0, Math.min(1, this.progress));
    Art.roundRect(ctx, gx, by + this.H - ph2, gw, ph2, 6);
    ctx.fillStyle = `hsl(${Math.round(10 + this.progress * 110)}, 55%, 55%)`;
    ctx.fill();

    ctx.restore();

    // dica
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `600 17px ${FONT}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1px';
    ctx.fillStyle = 'rgba(235,240,240,0.85)';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 6;
    ctx.fillText(pointer.touch ? 'Toque e segure para subir a zona' : 'Segure clique ou espaço para subir a zona', W / 2, W < 700 ? H - 90 : H - 18);
    ctx.restore();
  }
}
