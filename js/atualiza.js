// VANAE — atualização automática (no lugar do Ctrl + F5).
// O GitHub manda o navegador guardar os arquivos por 10 minutos. Aqui, ao abrir o jogo, cada arquivo guardado é comparado
// com o do site. Se algum mudou, só ele é baixado e a tela inicial recarrega uma vez, sozinha. Nada para trocar a cada versão.
//
// Só funciona no site. No programa (Tauri, Electron, Steam), no localhost e abrindo o arquivo direto, não faz nada: lá os arquivos já são os certos.
// Precisa ser o primeiro script do index.html e não pode depender de nenhum outro.
(function () {
  const TESTE = /[?&]testar-atualizacao/.test(location.search), casa = /(^|\.)localhost$|^127\.|^\[::1\]$/.test(location.hostname);
  if (location.protocol !== 'https:' && !TESTE) return;
  if ((casa && !TESTE) || window.__TAURI__ || window.__TAURI_INTERNALS__ || / Electron\//.test(navigator.userAgent) || !window.fetch) return;

  const doLogin = () => /[?&#](code|access_token|error)=/.test(location.search + location.hash); // voltando do Discord: não recarrega no meio
  const pagina = location.href.split('#')[0], vistos = new Set();
  let mexeu = false, olhando = false, mudou = false, botao = null, ultima = Date.now();
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, () => { mexeu = true; }, { capture: true, passive: true }));
  const jogando = () => !!(window.VA && window.VA.cena);
  const marca = (r) => r.headers.get('etag') || r.headers.get('last-modified') || '';

  // true se o arquivo guardado era diferente do que está no site (e já deixa o novo guardado)
  async function confere(u) {
    let antes = '';
    try { const r = await fetch(u, { cache: 'only-if-cached', mode: 'same-origin' }); if (r.ok) antes = marca(r); } catch (e) { /* não estava guardado */ }
    const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) return false;
    const depois = marca(r); if (antes && antes === depois) { if (r.body) r.body.cancel().catch(() => {}); return false; }
    await r.arrayBuffer(); return !!antes && !!depois;
  }
  function lista() {
    const l = doLogin() ? [] : [pagina];
    document.querySelectorAll('script[src], link[rel="stylesheet"][href]').forEach((e) => l.push(e.src || e.href));
    performance.getEntriesByType('resource').forEach((e) => l.push(e.name));
    return [...new Set(l)].filter((u) => u.startsWith(location.origin + '/') && !/\.(mp3|ogg|wav)(\?|$)/.test(u));
  }
  async function olhar(tudo) {
    if (olhando) return; olhando = true; ultima = Date.now(); if (tudo) vistos.clear();
    const l = lista().filter((u) => !vistos.has(u)); l.forEach((u) => vistos.add(u));
    const r = await Promise.all(l.map((u) => confere(u).catch(() => false))); // sem internet: segue com o que tem
    olhando = false; if (r.some(Boolean)) mudou = true; if (mudou) aplicar();
  }
  function recarregar() { try { sessionStorage.setItem('vanae_atualizou', Date.now()); } catch (e) { return; } location.reload(); }
  function aplicar() {
    if (!mudou || jogando()) { if (botao) { botao.remove(); botao = null; } return; } // no meio do jogo nunca recarrega: fica para a próxima vez que abrir
    if (doLogin()) { setTimeout(aplicar, 1500); return; }
    let quando = 0; try { quando = +sessionStorage.getItem('vanae_atualizou') || 0; } catch (e) { /* sem memória */ }
    if (!mexeu && Date.now() - quando > 20000) { recarregar(); return; }
    if (botao || !document.body) return;
    // a pessoa já está mexendo na tela inicial: só avisa
    botao = document.createElement('button'); botao.id = 'aviso-versao'; botao.textContent = 'Versão nova do jogo. Clique para atualizar'; botao.onclick = recarregar; document.body.appendChild(botao);
    const t = setInterval(() => { if (jogando() && botao) { botao.remove(); botao = null; } if (!botao) clearInterval(t); }, 500);
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => olhar()); else olhar();
  addEventListener('load', () => setTimeout(olhar, 1500)); // o que carregou depois (imagens e fontes)
  // aba esquecida aberta na tela inicial: confere de novo quando a pessoa volta
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !jogando() && Date.now() - ultima > 120000) olhar(true); });
})();
