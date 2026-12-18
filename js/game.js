// Lagoa Poucas Bolas — loop principal do jogo.

// Mundo lógico: altura base 600, largura acompanha a proporção da janela.
// Em pé (celular) o mundo fica mais estreito, para os peixes não ficarem minúsculos.
const BASE_H = 600, MIN_W = 760, MIN_W_PORTRAIT = 480;
const TOUCH_GAIN = 1.4; // quanto o anzol anda em relação ao dedo
let W = 960, H = 600;
let WATER_Y = 180, SAND_Y = 570;
let VIEW_SCALE = 1, DPR = 1;

const ROUND_TIME = 120;
const START_BAITS = 3;
const SCARE_RADIUS = 260;
const COMBO_BAIT = 5; // a cada 5 peixes seguidos, recupera uma isca
const FONT = '"Barlow Condensed", "Barlow", system-ui, sans-serif';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = 'menu'; // menu | play | catch | paused | over
let t = 0;
let entities = [];
let floats = [];
let bubbles = [];
let motes = [];
let splashes = [];
let spawnTimer = 0;
let endDelay = -1;
let catchGame = null;
let hooked = null;
let run = null;
let rodTipNow = { x: 360, y: 40 };

const hook = { x: 520, y: 320, bait: true, cooldown: 0 };
const pointer = { x: 520, y: 320, down: false, id: null, lastX: 0, lastY: 0, touch: matchMedia('(pointer: coarse)').matches };
let keyHold = false;

const rand = (a, b) => a + Math.random() * (b - a);
const depthToY = d => WATER_Y + 34 + d * (SAND_Y - WATER_Y - 70);

// ---------- TELA ----------
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  let s = vh / BASE_H;
  let w = vw / s, h = BASE_H;
  const minW = vw < vh ? MIN_W_PORTRAIT : MIN_W;
  if (w < minW) {
    s = vw / minW;
    w = minW;
    h = vh / s;
  }
  W = w;
  H = h;
  VIEW_SCALE = s;
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = Math.round(vw * DPR);
  canvas.height = Math.round(vh * DPR);
  canvas.style.width = vw + 'px';
  canvas.style.height = vh + 'px';
  const oldWater = WATER_Y, oldDepth = SAND_Y - WATER_Y;
  WATER_Y = Math.round(Math.max(180, H * 0.3));
  SAND_Y = Math.round(H - 30);
  // mantém tudo na mesma profundidade relativa quando a janela muda de tamanho
  const remap = y => WATER_Y + ((y - oldWater) / oldDepth) * (SAND_Y - WATER_Y);
  for (const e of entities) { e.baseY = remap(e.baseY); e.y = remap(e.y); }
  hook.y = remap(hook.y);
  pointer.y = remap(pointer.y);
  bubbles = [];
  motes = [];
  for (let i = 0; i < Math.round(W / 14); i++) {
    motes.push({ x: Math.random() * W, y: rand(WATER_Y + 10, SAND_Y), a: Math.random() * 6, s: rand(0.6, 1.6) });
  }
  Art.invalidate();
}
window.addEventListener('resize', resize);

// ---------- SPAWN ----------
function pickSpecies() {
  // a sorte da vara aumenta raros, épicos e lendários
  const sorte = run ? Save.look.vara.sorte : 1;
  const peso = id => RARITIES[id].peso * (RARITY_ORDER.indexOf(id) >= 2 ? sorte : 1);
  const total = RARITY_ORDER.reduce((s, r) => s + peso(r), 0);
  let r = Math.random() * total;
  let rar = 'comum';
  for (const id of RARITY_ORDER) {
    r -= peso(id);
    if (r <= 0) { rar = id; break; }
  }
  const pool = FISH.filter(f => f.raridade === rar);
  return pool[Math.floor(Math.random() * pool.length)];
}

function trashChance() {
  if (!run) return 0.2;
  return 0.24 + 0.18 * pressure();
}

// 0 no começo da partida, 1 no fim: a lagoa vai ficando mais suja e rápida
function pressure() {
  if (!run) return 0;
  return Math.max(0, Math.min(1, 1 - run.time / ROUND_TIME));
}

function spawnEntity() {
  const dir = Math.random() < 0.5 ? 1 : -1;
  if (Math.random() < trashChance()) {
    const def = TRASH[Math.floor(Math.random() * TRASH.length)];
    const y = depthToY(rand(def.depth[0], def.depth[1]));
    entities.push({
      kind: 'trash', def, dir, y, baseY: y,
      x: dir > 0 ? -50 : W + 50,
      speed: rand(def.speed[0], def.speed[1]),
      rot: rand(-0.4, 0.4), spin: rand(-0.4, 0.4),
      phase: Math.random() * 6, scale: 1,
    });
  } else {
    const sp = pickSpecies();
    const sizeN = Math.pow(Math.random(), 1.7);
    const cm = sp.size[0] + (sp.size[1] - sp.size[0]) * sizeN;
    const scale = 0.85 + 0.35 * sizeN;
    const y = depthToY(rand(sp.depth[0], sp.depth[1]));
    const half = sp.len * scale * 0.7;
    entities.push({
      kind: 'fish', sp, cm, sizeN, scale, dir, y, baseY: y,
      x: dir > 0 ? -half : W + half,
      speed: rand(sp.speed[0], sp.speed[1]),
      phase: Math.random() * 6,
    });
  }
  entities[entities.length - 1].speed *= 1 + 0.35 * pressure();
}

// ---------- RODADA ----------
function startRound() {
  // só joga quem entrou com o Discord
  if (!Cloud.logged) { Cloud.login(); return; }
  Sfx.init();
  UI.hideAll();
  entities = entities.filter(e => e.x > 0 && e.x < W);
  floats = [];
  run = { score: 0, coins: 0,time: ROUND_TIME, baits: START_BAITS, combo: 0, best: 0, catches: [], newSpecies: [], lastTick: ROUND_TIME };
  hook.x = W * 0.55; hook.y = (WATER_Y + SAND_Y) / 2; hook.bait = true; hook.cooldown = 0.4;
  pointer.x = hook.x; pointer.y = hook.y;
  catchGame = null;
  hooked = null;
  endDelay = -1;
  state = 'play';
  Cloud.startRun(run);
}

function endRound() {
  state = 'over';
  catchGame = null;
  if (hooked) { hooked.fleeing = true; hooked.hooked = false; hooked = null; }
  const isBest = Save.finishGame(run.score);
  Sfx.end();
  UI.showResults(run, isBest);
  Cloud.finishRun(run);
}

function comboMult() {
  return 1 + Math.min(run.combo, 8) * 0.25;
}

function addFloat(text, x, y, color = '#fff', size = 22, life = 1.6) {
  floats.push({ text, x, y, color, size, life, max: life });
}

function addSplash(x, y, color = 'rgba(220,240,240,0.9)', n = 14) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2);
    const s = rand(40, 160);
    splashes.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rand(0.4, 0.8), color });
  }
}

function onBite(e) {
  hooked = e;
  e.hooked = true;
  catchGame = new CatchGame(e.sp, hook.x, Save.look.vara);
  state = 'catch';
  // no toque, o dedo que arrastava o anzol não conta: é preciso tocar de novo
  if (pointer.touch) pointer.down = false;
  Sfx.bite();
  addSplash(hook.x, hook.y, 'rgba(230,245,245,0.8)', 8);
}

// a briga espanta quem está por perto: é preciso procurar o próximo peixe
function scareNearby() {
  for (const e of entities) {
    if (e.kind !== 'fish' || e.hooked || e.fleeing) continue;
    if (Math.hypot(e.x - hook.x, e.y - hook.y) > SCARE_RADIUS) continue;
    e.dir = e.x >= hook.x ? 1 : -1;
    e.scared = rand(0.9, 1.4);
  }
}

function onCatchWin() {
  const e = hooked;
  const sp = e.sp;
  const rar = RARITIES[sp.raridade];
  const perfect = catchGame.perfect;
  run.combo++;
  run.best = Math.max(run.best, run.combo);
  const pts = Math.round(rar.pontos * (1 + e.sizeN * 0.5) * comboMult() * (perfect ? 1.5 : 1));
  run.score += pts;
  const { isNew, isRecord } = Save.registerCatch(sp, e.cm);
  run.catches.push({ id: sp.id, cm: e.cm, pts, perfect, combo: run.combo });
  if (isNew) run.newSpecies.push(sp.id);

  const fx = Math.max(140, Math.min(W - 140, hook.x)), fy = hook.y;
  addFloat(`+${pts}`, fx, fy - 30, '#f2c46b', 32);
  addFloat(`${sp.nome}  ·  ${fmtCm(e.cm)}`, fx, fy - 2, rar.cor, 20, 2);
  if (perfect) addFloat('PERFEITO  x1,5', fx, fy + 22, '#9fe0b4', 17, 1.8);
  if (isNew) addFloat('NOVA ESPÉCIE', fx, fy - 62, '#ffffff', 22, 2.2);
  else if (isRecord) addFloat('NOVO RECORDE', fx, fy - 62, '#ffffff', 20, 2);
  const coins = Math.round(rar.moedas * (1 + e.sizeN * 0.5));
  run.coins += coins;
  Save.addCoins(coins);
  addFloat(`+${coins} moedas`, fx, fy + 46, '#e0c98a', 18, 1.8);

  let extraY = fy + 70;
  if (rar.tempo) {
    run.time += rar.tempo;
    addFloat(`+${rar.tempo} s`, fx, extraY, '#a9d4e6', 20, 1.8);
    extraY += 24;
  }
  if (run.combo % COMBO_BAIT === 0 && run.baits < START_BAITS) {
    run.baits++;
    addFloat('+1 isca', fx, extraY, '#9fe0b4', 20, 1.8);
  }
  addSplash(hook.x, fy, Art.rgba(rar.cor, 0.9), 18);
  Sfx.win();
  if (isNew) Sfx.newFish();

  entities = entities.filter(x => x !== e);
  hooked = null;
  catchGame = null;
  scareNearby();
  hook.cooldown = 0.5;
  state = 'play';
}

function onCatchLose() {
  const e = hooked;
  e.hooked = false;
  e.fleeing = true;
  e.speed = Math.max(e.speed * 3, 260);
  run.combo = 0;
  addFloat('Escapou', hook.x, hook.y - 20, '#e09a8f', 22);
  Sfx.lose();
  hooked = null;
  catchGame = null;
  scareNearby();
  hook.cooldown = 0.7;
  state = 'play';
}

function onTrash(e) {
  e.hit = true;
  run.baits--;
  run.combo = 0;
  hook.bait = false;
  hook.cooldown = 1.1;
  addFloat(`−1 isca  ·  ${e.def.nome}`, hook.x, hook.y - 24, '#e09a8f', 20);
  addSplash(hook.x, hook.y, 'rgba(120,100,70,0.8)', 10);
  Sfx.trash();
  if (run.baits <= 0) {
    addFloat('Sem iscas', W / 2, H / 2, '#ffffff', 36, 1.5);
    endDelay = 1.2;
  }
}

// ---------- UPDATE ----------
function update(dt) {
  t += dt;

  if (state !== 'paused') {
    spawnTimer -= dt;
    // telas em pé são estreitas, mas fundas: a altura também conta
    const density = (W / 960) * Math.min(1.7, H / BASE_H);
    const maxEntities = Math.round((state === 'menu' || state === 'over' ? 10 : 11) * density);
    if (spawnTimer <= 0 && entities.length < maxEntities) {
      spawnEntity();
      spawnTimer = rand(0.5, 1.05) / density;
    }
  }
  if (state === 'paused') return;

  for (const e of entities) {
    if (e.hooked) {
      e.x = hook.x + Math.sin(t * 30) * 2;
      e.y = hook.y + (e.sp.len * e.sp.h * e.scale) * 0.15;
      continue;
    }
    if (e.scared > 0) e.scared -= dt;
    e.x += e.dir * (e.scared > 0 ? e.speed + 220 : e.speed) * dt;
    if (e.kind === 'fish') {
      e.y = e.baseY + Math.sin(t * 1.6 + e.phase) * 7;
    } else {
      e.y = e.baseY + Math.sin(t * 1.2 + e.phase) * 5;
      e.rot += e.spin * dt;
    }
  }
  entities = entities.filter(e => e.hooked || (e.x > -240 && e.x < W + 240));

  if (Math.random() < dt * 3 * (W / 960)) bubbles.push({ x: rand(20, W - 20), y: SAND_Y, r: rand(1.5, 3.5), s: rand(30, 60) });
  for (const b of bubbles) { b.y -= b.s * dt; b.x += Math.sin(t * 3 + b.r) * 0.3; }
  bubbles = bubbles.filter(b => b.y > WATER_Y);
  for (const m of motes) { m.x += Math.sin(t * 0.3 + m.a) * 4 * dt; m.y += Math.cos(t * 0.25 + m.a) * 3 * dt; }

  for (const s of splashes) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 400 * dt; s.life -= dt; }
  splashes = splashes.filter(s => s.life > 0);
  for (const f of floats) { f.y -= 30 * dt; f.life -= dt; }
  floats = floats.filter(f => f.life > 0);

  if (state === 'play' || state === 'catch') {
    run.time -= dt;
    const sec = Math.ceil(run.time);
    if (sec <= 10 && sec !== run.lastTick && sec > 0) { run.lastTick = sec; Sfx.tick(); }
  }

  if (state === 'play') {
    const tx = Math.max(40, Math.min(W - 30, pointer.x));
    const ty = Math.max(WATER_Y + 14, Math.min(SAND_Y - 14, pointer.y));
    const k = Math.min(1, dt * 9);
    hook.x += (tx - hook.x) * k;
    hook.y += (ty - hook.y) * k;

    if (hook.cooldown > 0) {
      hook.cooldown -= dt;
      if (hook.cooldown <= 0 && !hook.bait && run.baits > 0) hook.bait = true;
    }

    if (endDelay > 0) {
      endDelay -= dt;
      if (endDelay <= 0) { endRound(); return; }
    } else if (run.time <= 0) {
      run.time = 0;
      endRound();
      return;
    } else if (hook.cooldown <= 0 && hook.bait) {
      const hx = hook.x + 6, hy = hook.y + 6;
      for (const e of entities) {
        if (e.fleeing || e.hit) continue;
        if (e.kind === 'fish') {
          const rx = Math.max(14, e.sp.len * 0.42 * e.scale);
          const ry = Math.max(11, e.sp.len * e.sp.h * 0.5 * e.scale);
          const cx = e.x + e.dir * e.sp.len * 0.05 * e.scale;
          const dx = (hx - cx) / rx, dy = (hy - e.y) / ry;
          if (dx * dx + dy * dy < 1) { onBite(e); break; }
        } else {
          const dx = hx - e.x, dy = hy - e.y;
          if (dx * dx + dy * dy < 24 * 24) { onTrash(e); break; }
        }
      }
    }
  } else if (state === 'catch') {
    if (run.time < 0) run.time = 0;
    const res = catchGame.update(dt, pointer.down || keyHold);
    if (res === 'win') onCatchWin();
    else if (res === 'lose') onCatchLose();
    if (state === 'play' && run.time <= 0) endRound();
  }
}

// ---------- DRAW ----------
function drawText(text, x, y, size, color, align = 'center', weight = 700, spacing = 0) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

function hudPanel(x, y, w, h) {
  Art.roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(12,20,26,0.55)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawHUD() {
  const label = 'rgba(220,228,230,0.65)';
  const compact = W < 700; // celular em pé: tudo em uma linha, sem o saldo de moedas

  // pontos / peixes / combo
  hudPanel(16, 14, compact ? 216 : 230, 58);
  drawText('PONTOS', 30, 32, 12, label, 'left', 600, 2);
  drawText(String(run.score), 30, 62, 30, '#f2c46b', 'left', 700);
  drawText('PEIXES', 132, 32, 12, label, 'left', 600, 2);
  drawText(String(run.catches.length), 132, 62, 24, '#ffffff', 'left', 600);
  if (run.combo >= 2) {
    drawText('COMBO', 186, 32, 12, label, 'left', 600, 2);
    drawText(`x${comboMult().toFixed(2).replace('.', ',')}`, 186, 62, 22, '#9fe0b4', 'left', 700);
  }

  // tempo
  const sec = Math.max(0, Math.ceil(run.time));
  const tm = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const tx = compact ? 290 : W / 2, tw = compact ? 100 : 112;
  hudPanel(tx - tw / 2, 14, tw, compact ? 58 : 52);
  drawText(tm, tx, compact ? 55 : 52, 34, sec <= 10 ? '#e8786b' : '#ffffff', 'center', 700, 1);

  // moedas
  if (!compact) {
    hudPanel(W - 282, 14, 98, 52);
    drawText('MOEDAS', W - 233, 31, 11, label, 'center', 600, 2);
    drawText(String(Save.data.coins), W - 233, 57, 23, '#e0c98a', 'center', 700);
  }

  // iscas
  if (compact) {
    hudPanel(W - 116, 14, 100, 58);
  } else {
    hudPanel(W - 176, 14, 160, 52);
    drawText('ISCAS', W - 162, 45, 12, label, 'left', 600, 2);
  }
  for (let i = 0; i < START_BAITS; i++) {
    const ix = W - 96 + i * 26, iy = compact ? 33 : 30;
    ctx.save();
    ctx.globalAlpha = i < run.baits ? 1 : 0.22;
    ctx.strokeStyle = '#d3d9dd';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(ix, iy + 14);
    ctx.arc(ix + 5, iy + 14, 5, Math.PI, 0, true);
    ctx.lineTo(ix + 10, iy + 9);
    ctx.stroke();
    ctx.restore();
  }
}

function draw() {
  ctx.setTransform(VIEW_SCALE * DPR, 0, 0, VIEW_SCALE * DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  Art.drawBackground(ctx, W, H, WATER_Y, SAND_Y, t, VIEW_SCALE * DPR);

  // partículas em suspensão
  ctx.fillStyle = 'rgba(220,230,210,0.18)';
  for (const m of motes) {
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.s, 0, Math.PI * 2);
    ctx.fill();
  }
  // bolhas
  ctx.strokeStyle = 'rgba(220,240,240,0.4)';
  ctx.lineWidth = 1;
  for (const b of bubbles) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (const e of entities) {
    if (e.kind === 'fish') {
      Art.drawFish(ctx, e.sp, e.x, e.y, e.scale, e.dir, t + e.phase, { wiggle: e.hooked ? 25 : e.fleeing || e.scared > 0 ? 18 : 8 });
    } else {
      Art.drawTrash(ctx, e.def.id, e.x, e.y, e.scale, e.rot, t);
    }
  }
  Art.drawDepthFog(ctx, W, H, WATER_Y);

  const playing = state === 'play' || state === 'catch' || state === 'paused' || (state === 'over' && run);
  const tension = state === 'catch' ? 1 : 0;
  rodTipNow = Art.drawDockAndPlayer(ctx, WATER_Y, t, tension, Save.look);

  if (playing) {
    ctx.strokeStyle = 'rgba(235,235,225,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rodTipNow.x, rodTipNow.y);
    const sag = state === 'catch' ? 0 : 30;
    ctx.quadraticCurveTo((rodTipNow.x + hook.x) / 2, Math.max(rodTipNow.y, hook.y - 22) + sag * 0.5, hook.x, hook.y - 22);
    ctx.stroke();
    Art.drawHook(ctx, hook.x, hook.y, hook.bait && hook.cooldown <= 0.3, t);
  }

  for (const s of splashes) {
    ctx.globalAlpha = Math.max(0, s.life * 1.5);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (run && state !== 'menu') drawHUD();

  if (state === 'catch' && catchGame) catchGame.draw(ctx, t, W, H);

  for (const f of floats) {
    ctx.globalAlpha = Math.min(1, f.life / (f.max * 0.4));
    drawText(f.text, f.x, f.y, f.size, f.color, 'center', 700, 1);
  }
  ctx.globalAlpha = 1;
}

// ---------- LOOP ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  UI.tick(t);
  UI.$('btn-pause').classList.toggle('hidden', state !== 'play' && state !== 'catch');
  requestAnimationFrame(frame);
}

// ---------- ENTRADA ----------
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * W;
  pointer.y = ((e.clientY - r.top) / r.height) * H;
}
// no toque o anzol anda junto com o arrasto, sem ficar escondido embaixo do dedo
function dragHook(e) {
  if (e.pointerId !== pointer.id) return;
  const r = canvas.getBoundingClientRect();
  if (state === 'play') {
    const nx = pointer.x + ((e.clientX - pointer.lastX) / r.width) * W * TOUCH_GAIN;
    const ny = pointer.y + ((e.clientY - pointer.lastY) / r.height) * H * TOUCH_GAIN;
    pointer.x = Math.max(40, Math.min(W - 30, nx));
    pointer.y = Math.max(WATER_Y + 14, Math.min(SAND_Y - 14, ny));
  }
  pointer.lastX = e.clientX;
  pointer.lastY = e.clientY;
}
canvas.addEventListener('pointermove', e => (e.pointerType === 'touch' ? dragHook(e) : toCanvas(e)));
canvas.addEventListener('pointerdown', e => {
  pointer.touch = e.pointerType === 'touch';
  pointer.id = e.pointerId;
  pointer.lastX = e.clientX;
  pointer.lastY = e.clientY;
  if (!pointer.touch) toCanvas(e);
  pointer.down = true;
  Sfx.init();
  if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
});
const release = () => { pointer.down = false; };
const releaseOne = e => { if (e.pointerId === pointer.id) release(); };
canvas.addEventListener('pointerup', releaseOne);
canvas.addEventListener('pointercancel', releaseOne);
canvas.addEventListener('contextmenu', e => e.preventDefault());
// trocou de aplicativo ou bloqueou a tela
document.addEventListener('visibilitychange', () => {
  if (document.hidden && (state === 'play' || state === 'catch')) { release(); pauseGame(); }
});
window.addEventListener('blur', () => { release(); keyHold = false; if (state === 'play' || state === 'catch') pauseGame(); });

window.addEventListener('keydown', e => {
  if (e.code === 'Space' && (state === 'play' || state === 'catch')) {
    keyHold = true;
    e.preventDefault();
  }
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (state === 'play' || state === 'catch') pauseGame();
    else if (state === 'paused') resumeGame();
    else if (e.code === 'Escape') UI.back();
  }
});
window.addEventListener('keyup', e => { if (e.code === 'Space') keyHold = false; });

let stateBeforePause = 'play';
function pauseGame() {
  stateBeforePause = state;
  state = 'paused';
  UI.show('pause');
}
function resumeGame() {
  UI.hideAll();
  last = performance.now();
  state = stateBeforePause;
}
function quitToMenu() {
  // saiu no meio da partida: os peixes já pescados contam
  if (run && state === 'paused') Cloud.finishRun(run);
  state = 'menu';
  run = null;
  floats = [];
  catchGame = null;
  if (hooked) { hooked.hooked = false; hooked.fleeing = true; hooked = null; }
  UI.showMenu();
}

// ---------- INÍCIO ----------
resize();
Save.load();
Sfx.muted = Save.data.muted;
UI.init();
UI.showMenu();
Cloud.init();
for (let i = 0; i < Math.round(7 * W / 960); i++) {
  spawnEntity();
  entities[entities.length - 1].x = rand(80, W - 80);
}
requestAnimationFrame(frame);
