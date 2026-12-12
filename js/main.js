// VANAE — tela inicial, escolha de personagem, save e início do Phaser.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const CHAVE = 'vanae_save_v1';

  // classes baseadas nas fichas da campanha (O RPG.pptx)
  VA.CLASSES = {
    anao: { nome: 'Anão', sub: 'Guerreiro · como Tokinho', pv: 68, ouro: 790, arma: 'Martelo de 2 Mãos · 1d10', hab: 'Visão no Escuro · +4 contra ser derrubado', at: { FOR: 3, DES: 3, CON: 3, INT: 1, SAB: 4, CAR: 3 } },
    barbaro: { nome: 'Bárbaro', sub: 'Fúria · como Ragnar', pv: 60, ouro: 818, arma: 'Machado · 1d12+6', hab: 'Fúria Bárbara (2x/dia) · Esquiva Excepcional', at: { FOR: 6, DES: 6, CON: 3, INT: 1, SAB: 0, CAR: 0 } },
    paladina: { nome: 'Paladina', sub: 'Luz · como Celeste', pv: 48, ouro: 823, arma: 'Tridente · 1d10+6', hab: 'Esmagar o Mal · Cura com as Mãos', at: { FOR: 3, DES: 4, CON: 2, INT: 2, SAB: 3, CAR: 2 } },
    pirata: { nome: 'Pirata', sub: 'Mares · como Jack', pv: 40, ouro: 793, arma: 'Faca · 1d12+5', hab: 'Ataque Surpresa (+1d6) · Evasão', at: { FOR: 2, DES: 3, CON: 3, INT: 1, SAB: 2, CAR: 3 } },
    templario: { nome: 'Templário', sub: 'Fé · como Thomas', pv: 55, ouro: 236, arma: 'Espada · 1d8+4', hab: 'Curar Ferimentos · Afugentar Mortos-Vivos', at: { FOR: 3, DES: 3, CON: 3, INT: 2, SAB: 4, CAR: 2 } },
  };

  VA.salvar = function () {
    const c = VA.cena;
    if (c && c.player && c.player.active && !c.saindo) {
      VA.estado.x = Math.round(c.player.x);
      VA.estado.y = Math.round(c.player.y);
      VA.estado.dir = c.player.dir;
      VA.estado.mapa = c.mapaId;
    }
    try { localStorage.setItem(CHAVE, JSON.stringify(VA.estado)); } catch (e) { /* sem save */ }
  };
  VA.carregar = function () {
    try { return JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { return null; }
  };

  function iniciarJogo() {
    $('titulo').classList.add('oculto');
    VA.jogo = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'jogo',
      backgroundColor: '#0d0912',
      pixelArt: true,
      roundPixels: true,
      scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
      physics: { default: 'arcade', arcade: { debug: false } },
      scene: [VA.Boot, VA.Mundo],
    });
  }

  // ---------- tela de escolha ----------
  let classeEscolhida = null;
  const previews = [];
  function montarClasses() {
    const lista = $('lista-classes');
    lista.innerHTML = '';
    const arte = VA.construirArte();
    for (const id in VA.CLASSES) {
      const c = VA.CLASSES[id];
      const card = document.createElement('button');
      card.className = 'classe';
      card.dataset.id = id;
      const cv = document.createElement('canvas');
      const ext = VA.imgExternas[id];
      if (ext) { cv.width = ext.w; cv.height = ext.h; cv.className = 'externo'; previews.push({ cv, ext }); }
      else { cv.width = 16; cv.height = 24; previews.push({ cv, src: arte.chars[id] }); }
      const attrs = Object.entries(c.at).map(([k, v]) => `<span><small>${k}</small>+${v}</span>`).join('');
      card.innerHTML = `<div class="sprite"></div><h3>${c.nome}</h3><p class="sub">${c.sub}</p>
        <div class="linha"><b>PV</b> ${c.pv}</div><div class="linha"><b>Arma</b> ${c.arma}</div>
        <div class="linha hab">${c.hab}</div><div class="attrs">${attrs}</div>`;
      card.querySelector('.sprite').appendChild(cv);
      card.onclick = () => {
        classeEscolhida = id;
        [...lista.children].forEach((el) => el.classList.toggle('sel', el === card));
        validar();
      };
      lista.appendChild(card);
    }
    let f = 0, t = 0;
    const seq = [1, 0, 2, 0];
    setInterval(() => {
      t++;
      if (t % 2 === 0) f = (f + 1) % 4;
      previews.forEach(({ cv, src, ext }) => {
        const g = cv.getContext('2d');
        g.clearRect(0, 0, cv.width, cv.height);
        if (ext) {
          if (ext.walk && ext.frames) g.drawImage(ext.walk, (t % ext.frames) * ext.w, 0, ext.w, ext.h, 0, 0, ext.w, ext.h);
          else g.drawImage(ext.idle, 0, 0);
        } else if (t % 2 === 0) g.drawImage(src, seq[f] * 16, 0, 16, 24, 0, 0, 16, 24);
      });
    }, 90);
  }
  function validar() { $('btn-comecar').disabled = !(classeEscolhida && $('nome').value.trim()); }

  function novoJogo() {
    const c = VA.CLASSES[classeEscolhida];
    VA.estado = {
      v: 1,
      nome: $('nome').value.trim().slice(0, 14),
      classe: classeEscolhida,
      pv: c.pv, pvMax: c.pv, ouro: c.ouro,
      mapa: 'guilda', spawnInicial: 'inicio', x: 0, y: 0, dir: 'up',
      min: 19 * 60, dia: 1,
      flags: {},
    };
    VA.salvar();
    iniciarJogo();
  }

  // ---------- menu ----------
  function mostrarTela(id) {
    ['tela-menu', 'tela-classe'].forEach((t) => $(t).classList.toggle('oculto', t !== id));
  }

  window.addEventListener('DOMContentLoaded', async () => {
    VA.construirArte();
    await VA.carregarExternos();
    const save = VA.carregar();
    if (!save || !save.classe) $('btn-continuar').classList.add('oculto');
    else $('btn-continuar').querySelector('small').textContent = `${save.nome} · ${VA.CLASSES[save.classe] ? VA.CLASSES[save.classe].nome : ''}`;

    $('btn-novo').onclick = () => { mostrarTela('tela-classe'); $('nome').focus(); };
    $('btn-voltar').onclick = () => mostrarTela('tela-menu');
    $('btn-continuar').onclick = () => {
      VA.estado = save;
      VA.estado.spawnInicial = null;
      iniciarJogo();
    };
    $('btn-mapa').onclick = () => VA.ui.alternarMapa(true);
    $('nome').addEventListener('input', validar);
    $('nome').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !$('btn-comecar').disabled) novoJogo(); });
    $('btn-comecar').onclick = novoJogo;
    $('mapa-mundo').onclick = () => VA.ui.alternarMapa(false);
    montarClasses();
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    if (k === 'escape' && VA.ui.mapaAberto) VA.ui.alternarMapa(false);
    else if (k === 'm' && VA.jogo) VA.ui.alternarMapa();
  });
})();
