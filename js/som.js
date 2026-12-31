// VANAE — música de cada lugar, da noite e das batalhas, e os volumes (aba "Volume" do menu).
// Prólogo e Ato I: 13 faixas do RandomMind (OpenGameArt), todas CC0. A cada ato novo, músicas novas; só a de vitória é sempre a mesma.
// Para trocar a de um lugar, mude MUSICAS (ou o ATOS, nos lugares do Ato II em diante). Autores e links de todas estão no LEIA-ME.
(function () {
  const VA = window.VA;
  const CHAVE = 'vanae_som_v1';
  // Volume inicial baixinho (geral 5%, música 50%), para não estourar os ouvidos.
  const som = (VA.som = Object.assign({ geral: 5, musica: 50, efeitos: 100, mudo: false }, JSON.parse(localStorage.getItem(CHAVE) || '{}')));

  // que música toca em cada mapa (o andar de cima faz parte da taverna)
  const MUSICAS = {
    tryburg: 'tryburg', guilda: 'taverna', quartos: 'taverna', treino: 'treino', estrada: 'estrada', riverwood: 'riverwood', toca: 'noite',
    lago: 'noite', templo: 'lamento', nothing: 'porto-cinza', castelo: 'porto-cinza', observatorio: 'noite', cais: 'lamento', farol: 'lamento', adega: 'lamento', ferraria: 'tryburg', padaria: 'tryburg', emporio: 'tryburg', roupas: 'tryburg', peixaria: 'riverwood',
    serpiah: 'estrada', moinho: 'lamento', moinho2: 'lamento', evergard: 'tryburg', // Ato I, Capítulo 2
    chronos: 'noite', torre1: 'lamento', torre2: 'lamento', topo: 'lamento', rio3: 'lamento', yorland: 'riverwood', ancia: 'noite', // Ato I, Capítulo 3
    hp_mosteiro: 'lamento', hp_cripta: 'lamento', hp_verao: 'riverwood', hp_solar: 'riverwood', hp_capelain: 'lamento', hp_brasa: 'estrada', hp_covil: 'noite', hp_enseada: 'estrada', hp_rubra: 'porto-cinza', hp_ilhota: 'noite', hp_morro: 'tryburg', hp_veio: 'lamento', // histórias de personagem
  };
  // Do Ato II em diante cada ato tem o seu grupo de músicas: a de cada lugar, a da noite, a de batalha, a de chefe e a dos minigames de tela cheia.
  const ATOS = [
    { // Ato II: o mar
      lugares: { conves: 'navio', porao4: 'navio', mercado4: 'mercado-ilha', naufragos: 'mar-calmo', cemiterio1: 'fundo-do-mar', cemiterio2: 'fundo-do-mar', praia4: 'mar-calmo', njark5: 'mar-calmo', abadir5: 'mercado-ilha', galeria5: 'navio', quadro5a: 'mar-calmo', quadro5b: 'fundo-do-mar', quadro5c: 'mar-noite', quadro5d: 'fundo-do-mar', bosque5: 'mar-calmo', mata6: 'mar-calmo', vila6: 'fundo-do-mar', casinha6: 'fundo-do-mar', clareira6: 'mar-noite' },
      noite: 'mar-noite', temNoite: ['conves', 'mercado4', 'naufragos', 'praia4', 'njark5', 'abadir5', 'bosque5', 'mata6'], batalha: 'batalha-ato2', chefe: 'chefe-mar', jogo: 'a-toda-vela',
    },
  ];
  const atoDe = (mapa) => ATOS.find((a) => a.lugares[mapa]);
  const DE_LUTA = ['batalha', ...ATOS.flatMap((a) => [a.batalha, a.chefe])]; // recomeçam do zero e entram rápido

  // ao ar livre, das 20h às 5h, estes lugares trocam para a música da noite
  const TEM_NOITE = ['tryburg', 'estrada', 'riverwood', 'nothing', 'ferraria', 'padaria', 'emporio', 'peixaria', 'roupas', 'hp_mosteiro', 'hp_verao', 'hp_solar', 'hp_brasa', 'hp_enseada', 'hp_morro', 'serpiah', 'evergard', 'yorland']; // as lojas seguem a música da rua
  // acerto de cada faixa, para todas soarem na mesma altura (medido nos arquivos)
  // alvo: -16,5 LUFS nos lugares, -14,5 nas lutas e -15,5 na vitória e na derrota
  const GANHO = { titulo: 1.16, taverna: 1.12, guilda: 0.67, tryburg: 0.39, riverwood: 0.54, estrada: 1.9, treino: 0.62, 'porto-cinza': 0.76, noite: 0.73, lamento: 1.01, batalha: 0.9, vitoria: 0.46, derrota: 0.45,
    navio: 1.04, 'mercado-ilha': 0.72, 'mar-noite': 0.76, 'fundo-do-mar': 1.45, 'mar-calmo': 0.87, 'a-toda-vela': 0.6, 'batalha-ato2': 0.91, 'chefe-mar': 0.72 }; // fundo-do-mar é quase só grave: um pouco acima, para parecer igual

  // a de batalha recomeça antes do silêncio do final; vitória e derrota somem depois destes segundos
  const FIM = { batalha: 70.5, 'batalha-ato2': 71.5, 'chefe-mar': 100, vitoria: 6.35, derrota: 14 };
  const INICIO = { 'batalha-ato2': 18 }; // o começo dela é muito calmo: a luta já entra na parte forte
  // o finalzinho some aos poucos, entre estes dois segundos (na de vitória, para não ouvir a plateia gritando)
  const CAUDA = { vitoria: [5.7, 6.3] };

  const faixas = {}; // nome → Audio: cada uma só é baixada quando vai tocar, e volta de onde parou
  let atual = null, nivel = 1, luta = false, fimLuta = 0, chefe = false, vinheta = null, caiu = false, baixoAte = 0;
  const volumeMusica = (n) => (som.mudo ? 0 : Math.min(1.5, (som.geral / 100) * (som.musica / 100) * (GANHO[n] || 1) * nivel));
  const salvar = () => localStorage.setItem(CHAVE, JSON.stringify({ geral: som.geral, musica: som.musica, efeitos: som.efeitos, mudo: som.mudo, efx: 1 }));
  // primeira vez com efeitos sonoros: começam em 5% de verdade, mesmo para quem já tinha aumentado o volume geral
  if (!som.efx) { som.efeitos = som.geral > 5 ? Math.max(1, Math.round(500 / som.geral)) : 100; salvar(); }

  // O iPhone e o iPad ignoram audio.volume (a música sai sempre no máximo). Por isso ela passa pelo Web Audio,
  // onde o volume funciona em todo aparelho. Aberto direto do arquivo (file://) isso sai mudo, então ali vale o audio.volume.
  const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function ligar(a) {
    const ctx = VA.sfx && VA.sfx.contexto && VA.sfx.contexto();
    if (a._ganho || a._falhou || !ctx || location.protocol === 'file:') return;
    try {
      const fonte = ctx.createMediaElementSource(a), g = ctx.createGain();
      g.gain.value = a._vol || 0; fonte.connect(g); g.connect(ctx.destination); a._ganho = g; a.volume = 1;
    } catch (e) { a._falhou = true; console.warn('[VANAE] música sem controle de volume', e); }
  }
  function volumeDe(a, v) { a._vol = v; if (a._corte !== undefined) v *= a._corte; if (a._ganho) a._ganho.gain.value = v; else a.volume = Math.min(1, v); }
  function cauda(a, [ini, fim]) { // acompanha a faixa de perto só enquanto ela toca
    clearInterval(a._cauda);
    a._cauda = setInterval(() => { const k = Math.max(0, Math.min(1, (a.currentTime - ini) / (fim - ini))); a._corte = (1 - k) * (1 - k); volumeDe(a, a._vol || 0); if (a.ended || (k >= 1 && a.paused)) clearInterval(a._cauda); }, 30);
  }

  // aumenta ou abaixa o volume aos poucos; no fim, pode parar o áudio
  function fade(audio, alvo, ms, fim) {
    clearInterval(audio._fade);
    const ini = audio._vol || 0, t0 = performance.now();
    audio._fade = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      volumeDe(audio, Math.max(0, Math.min(1.5, ini + (alvo - ini) * k)));
      if (k >= 1) { clearInterval(audio._fade); if (fim) fim(); }
    }, 40);
  }

  const visivel = (id) => { const e = document.getElementById(id); return !!e && !e.classList.contains('oculto'); };

  // inimigo vivo e perto, luta de história ou barra de chefe na tela
  function emLuta(c) {
    if (c.def && c.def.teste) return false;
    if (c.lutando || visivel('chefe')) return true;
    const p = c.player;
    return (c.alvos || []).some((a) => a.inimigo && !a.quebrado && a.pv > 0 && Math.hypot(a.x - p.x, a.y - p.y) < 190);
  }

  function escolher() {
    const c = VA.cena, est = VA.estado;
    if (!c || !c.player || !est) return visivel('titulo') ? 'titulo' : atual;
    const agora = performance.now();
    if (c.desmaiando && !caiu) { caiu = true; vinheta = 'derrota'; luta = chefe = false; recomecar('derrota'); }
    if (!c.desmaiando) caiu = false;
    if (!c.desmaiando && emLuta(c)) { luta = true; fimLuta = agora + 1800; chefe = chefe || visivel('chefe'); vinheta = null; }
    else if (luta && agora > fimLuta) { luta = false; if (chefe && !c.desmaiando) { vinheta = 'vitoria'; recomecar('vitoria'); } chefe = false; }
    const ato = atoDe(c.mapaId);
    if (luta) return ato ? (chefe ? ato.chefe : ato.batalha) : 'batalha';
    if (vinheta) { const v = faixas[vinheta]; if (!v || (!v.ended && v.currentTime < FIM[vinheta])) return vinheta; vinheta = null; }
    const j = VA.enigmas && VA.enigmas.atual && VA.enigmas.atual();
    if (j && j.cheia && !j.ambiente) return j.musica || (ato ? ato.jogo : 'noite'); // luneta e travessia. Com ambiente: true, continua a música do lugar
    if (c.musica) return c.musica; // uma cena da história pediu outra faixa
    if (c.mapaId === 'guilda' && est.flags && est.flags.prologo) return 'guilda';
    const h = est.min / 60;
    if (ato) return ato.temNoite.includes(c.mapaId) && (h >= 20 || h < 5) ? ato.noite : ato.lugares[c.mapaId];
    if (TEM_NOITE.includes(c.mapaId) && (h >= 20 || h < 5)) return 'noite';
    return MUSICAS[c.mapaId] || null;
  }

  // quem está lendo não pode brigar com a música: ela abaixa e volta sozinha
  function alturaCerta() {
    if (performance.now() < baixoAte) return 0.12;
    const j = VA.enigmas && VA.enigmas.atual && VA.enigmas.atual();
    if (j && !j.cheia) return 0.15; // enigmas de som precisam de silêncio
    if (document.body.classList.contains('em-dialogo') || visivel('narracao')) return 0.4;
    if (visivel('pausa') && !(VA.cena && VA.cena.player)) return 1; // Opções da tela inicial: dá para ouvir o volume que está ajustando
    if (visivel('pausa')) return document.getElementById('pausa').dataset.aba === 'volume' ? 1 : 0.5;
    if (visivel('bau') || visivel('melhoria') || visivel('provador') || visivel('livro') || visivel('comparar') || visivel('venda') || visivel('mapa-mundo')) return 0.6;
    return 1;
  }

  const recomecar = (n) => { if (faixas[n]) faixas[n].currentTime = INICIO[n] || 0; };

  function trocar(nome) {
    if (nome === atual) return;
    const velho = faixas[atual]; if (velho) fade(velho, 0, DE_LUTA.includes(nome) ? 500 : 1200, () => velho.pause());
    atual = nome;
    if (!nome) return;
    let a = faixas[nome];
    if (!a) { a = faixas[nome] = new Audio('assets/musica/' + nome + '.mp3'); volumeDe(a, 0); }
    a.loop = nome !== 'vitoria' && nome !== 'derrota';
    if (DE_LUTA.includes(nome)) { recomecar(nome); if (INICIO[nome] && !a.readyState) a.addEventListener('loadedmetadata', () => { if (a.currentTime < INICIO[nome]) a.currentTime = INICIO[nome]; }, { once: true }); }
    if (CAUDA[nome]) cauda(a, CAUDA[nome]);
    tocar(a);
    fade(a, volumeMusica(nome), DE_LUTA.includes(nome) || !a.loop ? 400 : 2000);
  }
  // o navegador bloqueia o som até o primeiro clique ou tecla: os eventos abaixo tentam de novo
  function tocar(a) {
    ligar(a);
    if (IOS && !a._ganho && !a._falhou && (window.AudioContext || window.webkitAudioContext) && location.protocol !== 'file:') return; // espera o primeiro toque, senão sairia no máximo
    const p = a.play(); if (p && p.catch) p.catch(() => { if (!a.loop && a.error) vinheta = null; });
  }
  som.tentar = function () { if (VA.sfx && !document.hidden) VA.sfx.acordar(); const a = faixas[atual]; if (a && a.paused && !a.ended && !document.hidden) tocar(a); };
  ['pointerdown', 'pointerup', 'keydown'].forEach((e) => window.addEventListener(e, () => som.tentar(), true)); // no celular só soltar o dedo libera

  let chegou = document.readyState === 'complete'; // a música não disputa a internet com os arquivos do jogo
  window.addEventListener('load', () => { chegou = true; });
  function passo() {
    if (!chegou) return;
    trocar(escolher());
    if (DE_LUTA.includes(atual) && faixas[atual].currentTime > FIM[atual]) recomecar(atual);
    const n = alturaCerta();
    if (n !== nivel) { const desce = n < nivel; nivel = n; if (faixas[atual]) fade(faixas[atual], volumeMusica(atual), desce ? 350 : 1400); }
  }
  setInterval(passo, 200);
  som.tocarMapa = passo; // troca de mapa (js/cenas.js)
  som.calar = (v) => { const a = faixas[atual]; if (a) { if (v) a.pause(); else a.play().catch(() => 0); } }; // o mar para, e a música para junto (js/cap4-cenas.js)
  som.abaixar = function (ms) { baixoAte = Math.max(baixoAte, performance.now() + ms); passo(); }; // sinos e notas dos enigmas
  som.agora = () => ({ faixa: atual, nivel, volume: faixas[atual] ? faixas[atual]._vol : 0, corte: faixas[atual] ? faixas[atual]._corte : 1, tempo: faixas[atual] ? faixas[atual].currentTime : 0, tocando: !!faixas[atual] && !faixas[atual].paused }); // usado pelos testes
  // aba do navegador escondida: a música para junto com o jogo
  document.addEventListener('visibilitychange', () => { const a = faixas[atual]; if (a) { if (document.hidden) a.pause(); else som.tentar(); } });
  som.aplicar = function () {
    const a = faixas[atual];
    if (a) { clearInterval(a._fade); volumeDe(a, volumeMusica(atual)); }
    VA.sfx.aplicar();
    salvar();
  };

  // ---------- aba "Volume" ----------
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
