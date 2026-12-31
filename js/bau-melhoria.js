// VANAE — melhoria do baú do herói: 48, 96, 160 e 256 espaços. Quem faz é a Brida, na ferraria de Tryburg (js/comercio.js).
// A mesma janela melhora armas (BM.abrirArma): +12% de dano por melhoria, guardado em VA.estado.forja[id]. Preços: PRECOS.
// O nível do baú fica em VA.estado.bauNivel. Preços e nomes: NIVEIS. O desenho de cada baú está em js/moveis-casa.js (bau, bau_n1, bau_n2, bau_n3).
(function () {
  const VA = window.VA, $ = (id) => document.getElementById(id);
  const { R, elipse } = VA.desenho;
  const BM = (VA.bauMelhoria = { aberto: false });

  const NIVEIS = (BM.NIVEIS = [
    { nome: 'Baú de madeira', espacos: 48, preco: 0, tex: 'bau' },
    { nome: 'Baú reforçado', espacos: 96, preco: 300, tex: 'bau_n1' },
    { nome: 'Baú de ferro', espacos: 160, preco: 900, tex: 'bau_n2' },
    { nome: 'Baú dourado', espacos: 256, preco: 2000, tex: 'bau_n3' },
  ]);
  BM.nivel = (est = VA.estado) => Math.max(0, Math.min(NIVEIS.length - 1, (est && est.bauNivel) || 0));
  BM.textura = (dono, est) => (dono === est.classe && BM.nivel(est) ? NIVEIS[BM.nivel(est)].tex : dono === 'youssef' ? 'bau_escuro' : dono === 'pirata' ? 'bau_tesouro' : 'bau');
  const FALAS = [
    'Madeira boa, mas cabe pouco. Com umas tiras de ferro, ele dobra de tamanho.',
    'Ficou firme. Quer mais? Troco a madeira por chapa de ferro.',
    'Desse aí ninguém arromba. O último é o meu melhor trabalho: ferro e ouro.',
    'Maior que esse, só se for uma casa.',
  ];

  // ---------- armas ----------
  const PRECOS = (BM.PRECOS = [120, 220, 350, 500, 700]); // de +1 a +5
  BM.limite = () => { const f = VA.estado.flags; return Math.min(PRECOS.length, f.a6 ? 5 : f.a5 ? 4 : f.a2 || f.a1fim ? 3 : 2); }; // CAPÍTULO NOVO: mais um aqui
  let modo = 'bau', arma = null; // 'bau' ou 'arma'
  const armas = () => { const l = []; VA.estado.inv.forEach((s) => { const it = s && VA.ITENS[s.id]; if (it && it.tipo === 'arma' && !it.soco && !l.includes(s.id)) l.push(s.id); }); return l; };
  const icone = (id) => VA.construirItens().icones[VA.ITENS[id].icone];
  const falaArma = () => { if (!arma) return 'Você não trouxe arma nenhuma. Quer que eu bata em quê?'; const n = VA.hab.forja(arma); return n >= PRECOS.length ? 'Mais que isso, ela corta a minha bigorna.' : n >= BM.limite() ? 'Por enquanto, é o máximo que o meu ferro aguenta. Volte mais para a frente.' : n ? 'Essa eu já conheço. Dá para melhorar mais.' : 'Boa arma. Com ferro novo, ela fica melhor.'; };

  // ---------- a oficina: cena de 200 × 130 ----------
  const W = 200, H = 130, CHAO = 104;
  let g = null, fundo = null, quadro = 0, anim = null, faiscas = [];
  function pintarFundo() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d');
    R(q, '#2a2030', 0, 0, W, CHAO); // parede de pedra
    for (let l = 0; l * 9 < CHAO; l++) for (let x = (l % 2) * -8; x < W; x += 17) { const v = (l * 7 + x * 3) % 5; R(q, v < 2 ? '#362a3c' : v < 4 ? '#32273a' : '#3e3044', x + 1, l * 9 + 1, 15, 7); R(q, '#46374c', x + 1, l * 9 + 1, 15, 1); }
    R(q, '#241a20', 0, CHAO, W, H - CHAO); for (let x = 0; x < W; x += 22) for (let y = CHAO; y < H; y += 9) { R(q, (x + y) % 4 ? '#33252a' : '#3a2a2e', x + ((y / 9) % 2 ? 6 : 0), y + 1, 20, 7); }
    // forja, na esquerda
    R(q, '#1a1218', 8, 34, 48, CHAO - 34); R(q, '#5a4a56', 10, 36, 44, CHAO - 38); for (let y = 36; y < CHAO - 2; y += 8) for (let x = 10; x < 54; x += 11) R(q, (x + y) % 3 ? '#6a5864' : '#7a6672', x + ((y >> 3) % 2 ? 2 : 0), y, 9, 6);
    R(q, '#1a1218', 14, 0, 36, 38); R(q, '#4e404c', 16, 0, 32, 36); R(q, '#6a5864', 8, 32, 48, 5); R(q, '#8a7682', 8, 32, 48, 1);
    R(q, '#140a10', 17, 56, 30, 30); R(q, '#2e1016', 19, 58, 26, 28); R(q, '#6a5864', 12, 86, 40, 4); R(q, '#8a7682', 12, 86, 40, 1);
    // ferramentas na parede
    R(q, '#1a1218', 78, 20, 66, 4); R(q, '#7a5030', 78, 20, 66, 3); R(q, '#a87444', 78, 20, 66, 1);
    [[86, 0], [100, 1], [114, 0], [130, 2]].forEach(([x, t]) => { if (t === 2) { R(q, '#6c7388', x - 4, 26, 10, 10); R(q, '#2a2030', x - 2, 28, 6, 6); return; } R(q, '#8c5a34', x, 24, 2, 14); R(q, '#6c7388', x - 3, t ? 36 : 24, 8, 4); R(q, '#98a0b4', x - 3, t ? 36 : 24, 8, 1); });
    // bancada baixa, onde o baú fica
    R(q, '#1a1218', 70, 95, 72, 19); R(q, '#6b4028', 71, 96, 70, 6); R(q, '#ad7a46', 71, 96, 70, 1); R(q, '#4a2a1e', 74, 102, 64, 11); R(q, '#6b4028', 76, 102, 6, 11); R(q, '#6b4028', 130, 102, 6, 11);
    return c;
  }
  function desenhar(t) {
    const nivel = BM.nivel(), ag = anim ? t - anim.t0 : 0;
    if (!fundo) fundo = pintarFundo();
    g.drawImage(fundo, 0, 0);
    // fogo e luz
    const f = quadro >> 2;
    for (let i = 0; i < 11; i++) { const a = 7 + ((i * 5 + f * 3) % 7) + (i > 2 && i < 8 ? 6 : 0), x = 21 + i * 2; R(g, '#c8402c', x, 85 - a, 2, a); R(g, '#f08a34', x, 85 - ((a * 0.65) | 0), 2, (a * 0.65) | 0); R(g, '#ffe08a', x, 85 - ((a * 0.3) | 0), 2, (a * 0.3) | 0); }
    const luz = g.createRadialGradient(32, 76, 6, 32, 76, 92); luz.addColorStop(0, `rgba(255,140,60,${0.24 + (f % 3) * 0.03})`); luz.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = luz; g.fillRect(0, 0, W, H);
    // baú: na animação começa no antigo e vira o novo no clarão
    const novo = !anim || ag >= 2050, bau = modo === 'arma' ? arma && icone(arma) : VA.arte.objetos[NIVEIS[novo ? nivel : nivel - 1].tex];
    let esmaga = 0, clarao = 0, pulo = 0, golpe = -1;
    if (anim) {
      [560, 1120, 1680].forEach((h, i) => {
        const d = ag - h;
        if (d > -420 && d < 140) golpe = d;
        if (d >= 0 && d < 140) esmaga = 1 - d / 140;
        if (d >= 0 && anim.bateu === i) { anim.bateu++; VA.sfx('martelo'); soltar(106, 62, 16 + i * 6, ['#ffe08a', '#ff9a3c', '#fff6dc']); }
      });
      if (ag > 1680 && ag < 2050) clarao = (ag - 1680) / 370; else if (ag >= 2050 && ag < 2500) clarao = 1 - (ag - 2050) / 450;
      if (ag >= 2050 && !anim.virou) { anim.virou = true; VA.sfx('passo_feito'); soltar(106, 74, 46, ['#ffe08a', '#dcb466', '#ffffff', '#b49ad8']); if (modo === 'arma') mostrarDano(); else contar(NIVEIS[nivel - 1].espacos, NIVEIS[nivel].espacos); }
      if (ag >= 2050 && ag < 2450) pulo = Math.round(Math.sin(((ag - 2050) / 400) * Math.PI) * 9);
    }
    if (anim && ag >= 2050 && ag < 3500) { // raios atrás do baú novo
      g.save(); g.translate(106, 74); g.globalAlpha = Math.min(1, (3500 - ag) / 700) * 0.34; g.fillStyle = '#ffe08a';
      for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); const v = ag / 2600; g.moveTo(0, 0); g.lineTo(Math.cos(v) * 160, Math.sin(v) * 160); g.lineTo(Math.cos(v + 0.2) * 160, Math.sin(v + 0.2) * 160); g.fill(); }
      g.restore();
    }
    if (bau) {
      const z = modo === 'arma' ? 3 : 2, bw = bau.width * z, bh = bau.height * z, dw = Math.round(bw * (1 + esmaga * 0.07)), dh = Math.round(bh * (1 - esmaga * 0.12));
      g.drawImage(bau, 106 - (dw >> 1), 98 - dh - pulo, dw, dh);
      if (clarao) { const c = document.createElement('canvas'); c.width = bau.width; c.height = bau.height; const q = c.getContext('2d'); q.drawImage(bau, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff6dc'; q.fillRect(0, 0, c.width, c.height); g.globalAlpha = clarao; g.drawImage(c, 106 - (dw >> 1), 98 - dh - pulo, dw, dh); g.globalAlpha = 1; }
    }
    // Brida e o martelo: sobe devagar e desce de uma vez
    const s = VA.arte.chars.armeira, m = VA.dims('armeira');
    elipse(g, 164, 118, 15, 3, '#1a1218');
    // 0 = martelo de pé; negativo = na direção do baú. Sobe até atrás da cabeça, desce e fica um instante no baú
    const ang = golpe < -90 ? -0.87 + Math.min(1, (golpe + 420) / 240) * 1.5 : golpe < 0 ? 0.63 - ((golpe + 90) / 90) * 1.5 : -0.87;
    const martelo = anim && golpe !== -1;
    if (s) g.drawImage(s, (martelo && golpe > -90 ? 3 : 0) * m.fw, m.fh, m.fw, m.fh, 164 - m.fw, 118 - m.pes * 2 + (!anim && (quadro >> 5) % 2 ? 1 : 0), m.fw * 2, m.fh * 2);
    if (martelo) {
      g.save(); g.translate(150, 92); g.rotate(ang); // cabo a partir da mão
      R(g, '#1a1218', -2, -44, 5, 46); R(g, '#8c5a34', -1, -42, 3, 43); R(g, '#c88a50', -1, -42, 1, 43);
      R(g, '#1a1218', -9, -52, 19, 13); R(g, '#6c7388', -8, -51, 17, 11); R(g, '#d0d6e2', -8, -51, 17, 2); R(g, '#4a5064', -8, -42, 17, 2);
      g.restore();
    }
    faiscas = faiscas.filter((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.09; p.v--; if (p.v > 0) R(g, p.c, Math.round(p.x), Math.round(p.y), p.v > 12 ? 2 : 1, p.v > 12 ? 2 : 1); return p.v > 0 && p.y < H; });
    if (anim && ag > 3500) { const fim = anim.fim; anim = null; fim(); }
  }
  function soltar(x, y, n, cores) { for (let i = 0; i < n; i++) { const a = Math.PI * (1 + Math.random()), f = 0.6 + Math.random() * 2.2; faiscas.push({ x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, v: 18 + Math.random() * 30, c: cores[(Math.random() * cores.length) | 0] }); } }
  let antes = 0;
  function laco(t) {
    if (!BM.aberto) return;
    requestAnimationFrame(laco);
    if (t - antes < 15) return; antes = t; // telas de 120 Hz ou mais: mesma velocidade
    quadro++;
    try { desenhar(t); } catch (e) { const fim = anim && anim.fim; anim = null; BM.aberto = 'erro'; VA.mostrarErro(e, 'melhoria do baú'); if (fim) fim(); }
  }
  function mostrarDano() { const el = $('mel-conta'); el.classList.remove('oculto'); el.innerHTML = `<b>${VA.hab.textoDano(VA.ITENS[arma])}</b> de dano`; }
  // o número de espaços sobe na frente do jogador
  function contar(de, ate) {
    const el = $('mel-conta'), t0 = performance.now(); el.classList.remove('oculto');
    (function passo() { const k = Math.min(1, (performance.now() - t0) / 700); el.innerHTML = `<b>${Math.round(de + (ate - de) * k)}</b> espaços`; if (k < 1 && BM.aberto) requestAnimationFrame(passo); })();
  }

  // ---------- janela ----------
  let aoFechar = null;
  function pintarArmas(fala) {
    const est = VA.estado, L = $('mel-niveis'), lista = armas(); L.innerHTML = ''; if (!lista.includes(arma)) arma = lista[0] || null;
    $('mel-ouro').textContent = est.ouro; $('mel-fala').textContent = fala || falaArma();
    lista.forEach((id) => {
      const it = VA.ITENS[id], n = VA.hab.forja(id), li = document.createElement('li'), b = document.createElement('button'), cv = document.createElement('canvas'), tx = document.createElement('div'), nome = document.createElement('b'), d = document.createElement('small'), lado = document.createElement('span');
      cv.width = cv.height = 16; cv.getContext('2d').drawImage(icone(id), 0, 0); li.className = 'arma' + (id === arma ? ' agora' : ' prox');
      nome.textContent = VA.hab.nomeArma(id); d.textContent = n < BM.limite() ? `Dano ${VA.hab.textoDano(it)}, vai para ${VA.hab.textoDano(it, true)}` : `Dano ${VA.hab.textoDano(it)}`; tx.append(nome, d);
      lado.textContent = n >= PRECOS.length ? 'No máximo' : n >= BM.limite() ? 'Mais tarde' : PRECOS[n] + ' de ouro';
      b.disabled = !!anim; b.onclick = () => { arma = id; $('mel-conta').classList.add('oculto'); VA.sfx('slot'); pintar(); VA.controles.refocar(L.querySelector('.agora button')); };
      b.append(cv, tx, lado); li.append(b); L.append(li);
    });
    const n = arma ? VA.hab.forja(arma) : 0, pode = arma && n < BM.limite(), falta = pode ? PRECOS[n] - est.ouro : 0, b = $('mel-pagar');
    b.classList.toggle('oculto', !pode); b.disabled = !pode || falta > 0 || !!anim; if (pode) b.textContent = `Melhorar por ${PRECOS[n]} de ouro`;
    $('mel-aviso').textContent = !pode ? '' : falta > 0 ? `Faltam ${falta} de ouro.` : 'A melhoria fica na arma para sempre.';
    $('mel-sair').textContent = 'Voltar'; $('mel-sair').disabled = !!anim; $('melhoria').classList.toggle('animando', !!anim);
  }
  function pagarArma() {
    const est = VA.estado; if (anim || !arma) return; const n = VA.hab.forja(arma); if (n >= BM.limite() || est.ouro < PRECOS[n]) return;
    est.ouro -= PRECOS[n]; est.forja = est.forja || {}; est.forja[arma] = n + 1; VA.salvar(); VA.sfx('moeda'); if (VA.cena) VA.ui.atualizarHud(est, VA.cena.def.nome); VA.inv.render();
    $('mel-conta').classList.add('oculto'); anim = { t0: performance.now(), bateu: 0, virou: false, fim: () => pintar('Pronto. Sente o peso dela agora.') }; pintar('Segura aí. Isso faz barulho.');
  }
  function pintar(fala) {
    $('mel-titulo').textContent = modo === 'arma' ? 'Melhorar uma arma' : 'Melhorar o baú'; if (modo === 'arma') return pintarArmas(fala);
    const est = VA.estado, n = BM.nivel(), prox = NIVEIS[n + 1], L = $('mel-niveis'); L.innerHTML = '';
    $('mel-ouro').textContent = est.ouro;
    $('mel-fala').textContent = fala || FALAS[n];
    NIVEIS.forEach((v, i) => {
      const li = document.createElement('li'), cv = document.createElement('canvas'), tx = document.createElement('div'), lado = document.createElement('span'), nome = document.createElement('b'), esp = document.createElement('small');
      li.className = i === n ? 'agora' : i < n ? 'feito' : i === n + 1 ? 'prox' : ''; cv.width = 26; cv.height = 24;
      const b = VA.arte.objetos[v.tex]; if (b) cv.getContext('2d').drawImage(b, 0, 0);
      nome.textContent = v.nome; esp.textContent = v.espacos + ' espaços'; tx.append(nome, esp);
      lado.textContent = i === n ? 'O seu' : i < n ? 'Feito' : v.preco + ' de ouro';
      li.append(cv, tx, lado); L.append(li);
    });
    const b = $('mel-pagar'), falta = prox ? prox.preco - est.ouro : 0;
    b.classList.toggle('oculto', !prox); b.disabled = !prox || falta > 0 || !!anim;
    if (prox) b.textContent = `Melhorar por ${prox.preco} de ouro`;
    $('mel-aviso').textContent = !prox ? 'O seu baú já está no tamanho máximo.' : falta > 0 ? `Faltam ${falta} de ouro.` : 'Os seus itens continuam guardados.';
    $('mel-sair').textContent = prox ? 'Agora não' : 'Voltar'; $('mel-sair').disabled = !!anim;
    $('melhoria').classList.toggle('animando', !!anim);
  }
  function pagar() {
    if (modo === 'arma') return pagarArma();
    const est = VA.estado, prox = NIVEIS[BM.nivel() + 1];
    if (anim || !prox || est.ouro < prox.preco) return;
    // paga e guarda primeiro: se a página fechar no meio da animação, nada se perde
    est.ouro -= prox.preco; est.bauNivel = BM.nivel() + 1; VA.bau.lista(est.classe); VA.salvar();
    VA.sfx('moeda'); if (VA.cena) VA.ui.atualizarHud(est, VA.cena.def.nome);
    $('mel-conta').classList.add('oculto');
    anim = { t0: performance.now(), bateu: 0, virou: false, fim: () => pintar() };
    pintar('Segura aí. Isso faz barulho.');
  }
  BM.pagar = pagar;
  BM.abrirArma = () => { arma = null; return BM.abrir('arma'); };
  BM.abrir = (m) => new Promise((res) => {
    modo = m === 'arma' ? 'arma' : 'bau'; aoFechar = res; BM.aberto = true; anim = null; faiscas = []; VA.ui.ocupado = true;
    VA.construirArte(); g = $('mel-cena').getContext('2d'); g.imageSmoothingEnabled = false;
    $('mel-conta').classList.add('oculto'); $('melhoria').classList.remove('oculto'); VA.sfx('abrir'); pintar(); requestAnimationFrame(laco);
  });
  BM.fechar = function () {
    if (!BM.aberto || anim) return; // no meio do trabalho, espera a Brida terminar
    BM.aberto = false; $('melhoria').classList.add('oculto'); VA.sfx('voltar');
    VA.ui.ocupado = false; VA.ui.fechouEm = performance.now();
    const r = aoFechar; aoFechar = null; if (r) r();
  };

  window.addEventListener('keydown', (e) => {
    if (!BM.aberto) return;
    const k = e.key.toLowerCase(); e.preventDefault(); if (anim || e.repeat && k === 'enter') return;
    if (k === 'escape' || k === 'e' || k === 'tab') BM.fechar(); else VA.controles.teclaJanela('melhoria', k);
  });
  window.addEventListener('DOMContentLoaded', () => {
    $('mel-pagar').onclick = pagar; $('mel-sair').onclick = $('mel-fechar').onclick = BM.fechar;
    $('melhoria').addEventListener('mousedown', (e) => { if (e.target.id === 'melhoria') BM.fechar(); });
  });
})();
