// VANAE — tela de carregamento: a fogueira acesa enquanto o jogo abre, ao entrar no mundo e na primeira visita a cada lugar.
// É o primeiro arquivo a rodar (index.html). O desenho da tela fica no <style> do index.html, para aparecer antes de tudo.
(function () {
  const VA = (window.VA = window.VA || {});
  const $ = (id) => document.getElementById(id);
  const el = $('carregando'), barra = $('carrega-barra'), frase = $('carrega-frase'), fogo = $('carrega-fogo'), ajuda = $('carrega-ajuda');
  const FRASES = ['Acendendo a fogueira…', 'Afiando as espadas…', 'Procurando o Troy…', 'Enchendo as canecas…', 'Contando as moedas…', 'Abrindo as janelas da taverna…'];
  const DICAS = ['Golpes fortes aparecem pintados no chão antes de acertar.', 'Aperte M para abrir o mapa de Vanae.', 'A Pedra da Volta só funciona se estiver na sua mochila.', 'Dormir numa cama recupera a sua vida.', 'Converse com todo mundo: alguns moradores têm missões.', 'Segure Shift para correr, mas cuide do fôlego.', 'Prefere lutas mais tranquilas? A dificuldade muda no menu, em Ajustes.', 'Nos inimigos comuns, só ganha experiência quem dá o último golpe.', 'Depois do Prólogo, a Selka espera você na sala de descanso da guilda.', 'A Brida melhora as suas armas depois do Prólogo.'];
  let aberta = true, falhou = false, desde = performance.now(), n = 0, demora = 0, troca = 0;

  // ---------- a fogueira: 4 quadros prontos que só trocam de opacidade (continua viva com o jogo carregando) ----------
  function quadro(k) {
    const c = document.createElement('canvas'); c.width = 26; c.height = 28;
    const g = c.getContext('2d'), R = (cor, x, y, w, h) => { g.fillStyle = cor; g.fillRect(x, y, w || 1, h || 1); };
    const ALT = [[2, 5, 9, 12, 16, 13, 10, 6, 3], [3, 4, 8, 14, 14, 15, 9, 7, 2], [2, 6, 11, 13, 17, 12, 8, 5, 3], [3, 7, 9, 11, 15, 14, 11, 5, 2]][k];
    const chama = (folga, cor, esc) => ALT.forEach((h, i) => { const a = Math.round(h * esc) - folga; if (a > 0 && i >= folga && i < 9 - folga) R(cor, 4 + i * 2, 21 - a, 2, a); });
    ALT.forEach((h, i) => R('#2a1622', 3 + i * 2, 20 - h, 4, h + 1)); // contorno
    chama(0, '#d8442c', 1); chama(1, '#f08a2c', 0.85); chama(2, '#ffc850', 0.7); chama(3, '#fff0b0', 0.5);
    [[6, 3], [19, 6], [9, 1], [17, 2]].forEach(([x, y], i) => { if (i !== k) R(i % 2 ? '#ffc850' : '#f08a2c', x, (y + k * 2) % 8); });
    R('#2a1622', 1, 20, 24, 7); R('#7c4630', 2, 21, 22, 2); R('#a8683c', 2, 21, 22, 1); R('#5c3024', 4, 24, 18, 2); R('#8a5034', 4, 24, 18, 1); // lenha
    [2, 22].forEach((x) => { R('#d8a468', x, 21, 2, 2); }); [4, 20].forEach((x) => R('#d8a468', x, 24, 2, 2));
    return c;
  }
  for (let k = 0; k < 4; k++) fogo.appendChild(quadro(k));

  const sorte = (l) => l[(Math.random() * l.length) | 0];
  const encher = (p) => { barra.style.transform = `scaleX(${Math.max(0.03, Math.min(1, p))})`; };
  // espera a tela ser pintada de verdade antes de começar o trabalho pesado
  const pintou = () => new Promise((ok) => { let f = false; const fim = () => { if (!f) { f = true; ok(); } }; requestAnimationFrame(() => requestAnimationFrame(fim)); setTimeout(fim, 150); });

  function vigiar() {
    clearTimeout(demora);
    demora = setTimeout(() => { if (aberta && !falhou) { ajuda.firstElementChild.textContent = 'Está demorando mais que o normal. '; ajuda.hidden = false; } }, 20000);
  }

  const C = (VA.carregando = {
    // muda a frase e a barra; devolve uma promessa que espera a tela atualizar
    passo(texto, p) { if (texto && !falhou) frase.textContent = texto; if (p !== undefined) encher(p); return pintou(); },
    // abre a tela no meio do jogo
    mostrar(texto) {
      aberta = true; desde = performance.now(); clearTimeout(troca);
      el.classList.add('no-jogo'); el.classList.remove('sai'); el.hidden = false; ajuda.hidden = true;
      $('carrega-dica').textContent = sorte(DICAS); frase.textContent = texto || sorte(FRASES);
      vigiar();
      return pintou();
    },
    // fecha com um esmaecer; fica no mínimo meio segundo, para não piscar
    fim() {
      if (!aberta || falhou) return; // faltou um arquivo: o aviso com 'Tentar de novo' fica
      aberta = false; clearTimeout(demora); encher(1);
      troca = setTimeout(() => { el.classList.add('sai'); troca = setTimeout(() => { el.hidden = true; }, 380); }, Math.max(60, 500 - (performance.now() - desde)));
    },
    aberta: () => aberta,
  });

  // ---------- enquanto a página abre: a barra anda a cada arquivo que chega ----------
  $('carrega-dica').textContent = sorte(DICAS);
  $('carrega-recarregar').onclick = () => location.reload();
  document.addEventListener('load', (e) => {
    if (!aberta || !e.target || e.target.tagName !== 'SCRIPT') return;
    n++; encher(0.8 * (1 - Math.exp(-n / 24)));
    if (n % 14 === 0 && !falhou) frase.textContent = FRASES[(n / 14) % FRASES.length];
  }, true);
  // um arquivo do jogo não chegou: avisa em vez de ficar parado para sempre
  document.addEventListener('error', (e) => {
    const s = e.target && e.target.tagName === 'SCRIPT' && e.target.getAttribute('src');
    if (!aberta || !s || !/^(js|lib)\//.test(s)) return;
    falhou = true; frase.textContent = 'Um pedaço do jogo não chegou.'; ajuda.firstElementChild.textContent = 'Confira a internet e tente de novo. '; ajuda.hidden = false;
  }, true);
  vigiar();
})();
