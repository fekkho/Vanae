// VANAE — música por mapa e volumes (aba "Sons" do menu de pausa).
(function () {
  const VA = window.VA;
  const CHAVE = 'vanae_som_v1';
  // Volume inicial baixinho (geral 5%, música 50%), para não estourar os ouvidos.
  const som = (VA.som = Object.assign({ geral: 5, musica: 50, efeitos: 100, mudo: false }, JSON.parse(localStorage.getItem(CHAVE) || '{}')));

  // que música toca em cada mapa (o andar de cima faz parte da taverna)
  const MUSICAS = {
    guilda: 'assets/musica/taverna.mp3',
    quartos: 'assets/musica/taverna.mp3',
    treino: 'assets/musica/area_treinamento.mp3',
  };

  let atual = null; // { src, audio }
  const volumeMusica = () => (som.mudo ? 0 : (som.geral / 100) * (som.musica / 100));
  const salvar = () => localStorage.setItem(CHAVE, JSON.stringify({ geral: som.geral, musica: som.musica, efeitos: som.efeitos, mudo: som.mudo, efx: 1 }));
  // primeira vez com efeitos sonoros: começam em 5% de verdade, mesmo para quem já tinha aumentado o volume geral
  if (!som.efx) { som.efeitos = som.geral > 5 ? Math.max(1, Math.round(500 / som.geral)) : 100; salvar(); }

  // aumenta ou abaixa o volume aos poucos; ao chegar em 0, pode parar o áudio
  function fade(audio, alvo, ms, fim) {
    clearInterval(audio._fade);
    const ini = audio.volume, t0 = performance.now();
    audio._fade = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      audio.volume = Math.max(0, Math.min(1, ini + (alvo - ini) * k));
      if (k >= 1) { clearInterval(audio._fade); if (fim) fim(); }
    }, 40);
  }

  som.tocarMapa = function (mapaId) {
    const src = MUSICAS[mapaId] || null;
    if (atual && atual.src === src) return; // mesma música (ex.: taverna ↔ quartos): continua tocando
    if (atual) { const velho = atual.audio; fade(velho, 0, 900, () => velho.pause()); }
    atual = null;
    if (!src) return;
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0;
    atual = { src, audio };
    const p = audio.play();
    if (p && p.catch) p.catch(() => {
      // navegador bloqueou o som até o primeiro clique/tecla: tenta de novo nessa hora
      const liberar = () => { if (atual && atual.audio === audio) audio.play().catch(() => {}); };
      window.addEventListener('pointerdown', liberar, { once: true });
      window.addEventListener('pointerup', liberar, { once: true }); // no celular só soltar o dedo libera
      window.addEventListener('keydown', liberar, { once: true });
    });
    fade(audio, volumeMusica(), 1400);
  };
  som.tentar = function () { if (atual && atual.audio.paused) atual.audio.play().catch(() => {}); };
  som.parar = function () { if (atual) { const a = atual.audio; fade(a, 0, 600, () => a.pause()); atual = null; } };
  som.aplicar = function () {
    if (atual) { clearInterval(atual.audio._fade); atual.audio.volume = volumeMusica(); }
    VA.sfx.aplicar();
    salvar();
  };

  // ---------- aba "Sons" ----------
  window.addEventListener('DOMContentLoaded', () => {
    const $ = (id) => document.getElementById(id);
    ['geral', 'musica', 'efeitos'].forEach((k) => {
      const r = $('som-' + k), v = $('som-' + k + '-v');
      if (!r) return;
      const mostrar = () => { v.textContent = som[k] + '%'; r.style.setProperty('--p', som[k] + '%'); };
      r.value = som[k];
      mostrar();
      r.oninput = () => { som[k] = +r.value; mostrar(); som.aplicar(); };
    });
    const mudo = $('som-mudo');
    if (mudo) { mudo.checked = som.mudo; mudo.onchange = () => { som.mudo = mudo.checked; som.aplicar(); }; }
  });
})();
