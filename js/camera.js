// VANAE — câmera: aproximar e afastar (teclas + e -, 0 volta ao normal; no controle, analógico direito; em Ajustes, os botões).
// O limite é calculado para cada mapa, pelo tamanho dele e da tela. Mapa novo não precisa de nada aqui.
// Regras: 1) o zoom é sempre um número inteiro, para o desenho não tremer; 2) ao ar livre, afastar nunca passa da borda do mapa;
// 3) dentro de casa e em caverna, nunca passa da sobra pintada em volta; 4) nas cenas da história, a câmera volta ao normal.
(function () {
  const VA = window.VA, $ = (id) => document.getElementById(id);
  const PASSOS = 2, MENOR = 2; // até 2 passos para cada lado; menos que 2x fica pequeno demais
  const NOMES = { '-2': 'Bem longe', '-1': 'Longe', 0: 'Normal', 1: 'Perto', 2: 'Bem perto' };
  const CAM = (VA.camera = {});

  // o zoom de sempre, pelo tamanho da tela
  CAM.normal = (cena) => Math.max(2, Math.floor(Math.min(cena.scale.width / 300, cena.scale.height / 210)));
  // até onde a câmera anda com este zoom
  CAM.area = function (cena, z) {
    const vw = cena.scale.width / z, vh = cena.scale.height / z;
    // a barra de itens cobre a parte de baixo da tela: a câmera pode descer além do mapa,
    // para que portas e saídas na borda de baixo nunca fiquem escondidas
    const alto = cena.H + Math.ceil(VA.controles.alturaHud() / z);
    // se o mapa for menor que a tela, centraliza
    return { x: cena.W < vw ? (cena.W - vw) / 2 : 0, y: alto < vh ? (alto - vh) / 2 : 0, w: Math.max(cena.W, vw), h: Math.max(alto, vh) };
  };
  // com este zoom, a tela mostra só o que foi pintado?
  CAM.cabe = function (cena, z) {
    const a = CAM.area(cena, z), sobra = cena.def.escuro === 'externo' ? 0 : VA.pintor.MARGEM * 16;
    return a.x >= -sobra && a.y >= -sobra && a.x + a.w <= cena.W + sobra && a.y + a.h <= cena.H + VA.pintor.MARGEM * 16;
  };
  // quantos passos dá para afastar e aproximar neste mapa
  CAM.limites = function (cena) {
    const n = CAM.normal(cena); let longe = 0;
    while (longe < PASSOS && n - longe - 1 >= MENOR && CAM.cabe(cena, n - longe - 1)) longe++;
    return [-longe, PASSOS];
  };
  const pronta = () => { const c = VA.cena; return c && c.player && c.player.active && c.def ? c : null; };
  // o passo que vale agora: a escolha do jogador, dentro do limite deste mapa
  CAM.passo = function (cena) {
    const q = Math.round(+VA.opcoes.zoom || 0), l = cena ? CAM.limites(cena) : [-PASSOS, PASSOS];
    return Math.max(l[0], Math.min(l[1], q));
  };
  function por(cena, z) {
    const cam = cena.cameras.main, a = CAM.area(cena, z);
    cam.setZoom(z); cam.setBounds(a.x, a.y, a.w, a.h);
  }
  // chefe muito alto: a câmera sobe um pouco na luta, para o rosto e os golpes dele aparecerem
  const ALTOS = { 'O Relojoeiro': 46, 'A Dama, na árvore anciã': 70, 'A Mão do Mar': 150 };
  function subir(cena, dt) {
    const cam = cena.cameras.main, a = cena.luta34 && cena.alvos && cena.alvos.find((o) => o.chefe && !o.quebrado && ALTOS[o.nome]);
    if (!a && !cam.subiu) return; const o = cam.followOffset, quer = a ? Math.min(ALTOS[a.nome], (cena.scale.height / cam.zoom) * (cena.longeCam ? 0.33 : 0.28)) : 12;
    o.y = Math.abs(quer - o.y) < 0.5 ? quer : o.y + (quer - o.y) * Math.min(1, dt / 350); cam.subiu = !!a || o.y !== quer;
  }
  // sem seguir o herói é cena da história: cada uma foi montada no zoom normal
  // cena.longeCam = quantos pontos de altura precisam caber na tela (chefe maior que o cenário). Vai de 0,25 em 0,25, e nunca mostra a borda do mapa
  function recuo(cena, n) { let z = n; while (z - 0.25 >= 1 && cena.scale.height / z < cena.longeCam) z -= 0.25; while (z < n && !CAM.cabe(cena, z)) z += 0.25; return z; }
  const alvo = (cena) => { const n = CAM.normal(cena) + (cena.def.teste || !cena.cameras.main._follow ? 0 : CAM.passo(cena)); return cena.longeCam ? Math.min(n, recuo(cena, CAM.normal(cena))) : n; };
  // ao entrar no mapa ou mudar o tamanho da tela: direto, sem animação
  CAM.ajustar = (cena) => por(cena, alvo(cena));
  CAM.quadro = function (cena, dt) {
    if (cena.def.teste) return; // o cenário de teste tem os botões dele
    const z = cena.cameras.main.zoom, para = alvo(cena); subir(cena, dt);
    if (z !== para) { const falta = Math.abs(para - z), anda = Math.max(falta * Math.min(1, dt / 90), dt * 0.004); por(cena, anda >= falta ? para : z + Math.sign(para - z) * anda); }
    mostrar();
  };

  let mostrado = null;
  function mostrar() {
    const c = pronta(), p = CAM.passo(c), l = c ? CAM.limites(c) : [-PASSOS, PASSOS], k = p + '/' + l;
    if (k === mostrado || !$('cam-nome')) return; mostrado = k;
    $('cam-nome').textContent = NOMES[p]; $('cam-menos').disabled = p <= l[0]; $('cam-mais').disabled = p >= l[1];
  }
  let sumir = 0;
  function avisar(texto) {
    const el = $('cam-aviso'); el.textContent = texto; el.classList.add('aparece');
    clearTimeout(sumir); sumir = setTimeout(() => el.classList.remove('aparece'), 1300);
  }
  // d: 1 aproxima, -1 afasta, 0 volta ao normal
  CAM.mudar = function (d, noMenu) {
    const c = pronta(); if (c && c.def.teste) return;
    const antes = CAM.passo(c), l = c ? CAM.limites(c) : [-PASSOS, PASSOS], p = d ? Math.max(l[0], Math.min(l[1], antes + d)) : 0;
    if (d && p === antes) { VA.sfx('negado'); if (!noMenu) avisar(d > 0 ? 'A câmera já está bem perto' : 'Não dá para afastar mais aqui'); return; }
    VA.opcoes.zoom = p; VA.salvarOpcoes(); VA.sfx('passar'); mostrar(); if (!noMenu) avisar('Câmera: ' + NOMES[p].toLowerCase());
  };

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; // Ctrl e + é o zoom do navegador
    const d = e.key === '+' || e.key === '=' ? 1 : e.key === '-' || e.key === '_' ? -1 : e.key === '0' ? 0 : null;
    if (d === null || VA.controles.camada() !== 'mundo' || VA.ui.ocupado || /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) return;
    e.preventDefault(); CAM.mudar(d);
  });
  window.addEventListener('DOMContentLoaded', () => {
    $('cam-menos').onclick = () => CAM.mudar(-1, true); $('cam-mais').onclick = () => CAM.mudar(1, true); mostrar();
  });
})();