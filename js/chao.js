// VANAE — itens no chão: recompensa que não coube na mochila fica onde foi ganha, por TEMPO segundos, até o herói voltar e pegar.
// Quem põe aqui é VA.inv.receber (js/inventario.js) e VA.premios.ganharReliquia (js/premios.js).
// O tempo só corre com o jogo andando: para no menu, nas conversas e nas cenas.
// Acabou o tempo: comida e poção somem de vez. Arma, relíquia e item de missão vão para o quadro da guilda, para ninguém ficar preso na história.
// No save: est.chao = [{ id, q, mapa, nome, x, y, t }] · est.perdidos = [{ id, q }] (no quadro da guilda)
(function () {
  const VA = window.VA, H = VA.historia, $ = (id) => document.getElementById(id);
  const TEMPO = 5 * 60;
  const CH = (VA.chao = { TEMPO });
  const lista = (e) => (e.chao = e.chao || []), guardados = (e) => (e.perdidos = e.perdidos || []);
  const nome = (o) => VA.ITENS[o.id].nome + (o.q > 1 ? ` ×${o.q}` : ''), some = (id) => VA.ITENS[id].tipo === 'consumivel';
  CH.relogio = (t) => { const s = Math.max(0, Math.ceil(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  // um lugar livre perto do herói, sem ficar em cima de outro item
  function lugar(c, e) {
    const p = c.player, perto = lista(e).filter((o) => o.mapa === c.mapaId);
    for (const r of [24, 34, 46]) for (let i = 0; i < 8; i++) {
      const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 4), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.8;
      if (VA.lutas34.kit.cabe(c, x, y) && !perto.some((o) => Math.hypot(o.x - x, o.y - y) < 22)) return [Math.round(x), Math.round(y)];
    }
    return [Math.round(p.x), Math.round(p.y)];
  }
  // deixa o item no chão, ao lado do herói
  CH.soltar = function (id, q = 1) {
    const e = VA.estado, c = VA.cena;
    if (!c || !c.player || !c.player.active) { CH.guardar(e, id, q); return; }
    const [x, y] = lugar(c, e);
    lista(e).push({ id, q, mapa: c.mapaId, nome: c.def.nome, x, y, t: TEMPO }); c.chaoNovo = true;
    VA.sfx('item'); VA.ui.aviso(`Mochila cheia: ${VA.ITENS[id].nome} ficou no chão por 5 minutos`);
  };
  CH.guardar = function (e, id, q = 1) { guardados(e).push({ id, q }); VA.ui.aviso(`${VA.ITENS[id].nome}: guardado no quadro da guilda`); };
  // o item foi entregue ou chegou de novo: tira do chão e do quadro
  CH.tirar = (id) => { const e = VA.estado; e.chao = lista(e).filter((o) => o.id !== id); e.perdidos = guardados(e).filter((o) => o.id !== id); };
  // item de missão que não está com o herói: diz onde está. null = não ficou para trás
  CH.falta = function (id) {
    const e = VA.estado, o = lista(e).find((x) => x.id === id), n = VA.ITENS[id].nome;
    if (o) return `(${n} ficou no chão: ${o.nome}. Falta ${CH.relogio(o.t)} para sumir.)`;
    return guardados(e).some((x) => x.id === id) ? `(${n} está no quadro da guilda, em Tryburg.)` : null;
  };

  // ---------- o desenho no mapa ----------
  function criar(c, o) {
    const cai = !!c.chaoNovo, cor = some(o.id) ? 0xbfe4ff : 0xffe08a;
    const v = { o, t: 0, alto: cai ? 26 : 4 };
    v.sombra = c.add.ellipse(o.x, o.y, 13, 5, 0x000000, 0.35).setDepth(0.7);
    v.luz = c.add.image(o.x, o.y - 8, 'luz').setBlendMode(Phaser.BlendModes.ADD).setTint(cor).setScale(0.3).setAlpha(0.4).setDepth(o.y - 1);
    v.im = c.add.image(o.x, o.y - 10, 'icone_' + VA.ITENS[o.id].icone).setDepth(o.y);
    v.tx = c.add.text(o.x, o.y - 20, '', { fontFamily: '"Jersey 10", "Pixelify Sans", monospace', fontSize: '10px', color: '#ffffff', stroke: '#120a1a', strokeThickness: 3, resolution: 4 }).setOrigin(0.5, 1).setDepth(950000);
    v.it = { x: o.x, y: o.y, raio: 24, acao: 'pegar_chao', topo: o.y - 32, rotulo: 'Pegar' }; c.interativos.push(v.it);
    return v;
  }
  function apagar(c, v) { [v.sombra, v.luz, v.im, v.tx].forEach((x) => x.destroy()); c.interativos = c.interativos.filter((i) => i !== v.it); }

  let hudTexto = null;
  function hud(e) {
    const l = lista(e), menor = l.reduce((a, o) => (!a || o.t < a.t ? o : a), null), t = menor ? `${l.length > 1 ? l.length + ' itens' : 'Item'} no chão|${CH.relogio(menor.t)}` : '';
    if (t === hudTexto) return; hudTexto = t; const el = $('chao-hud'); el.classList.toggle('oculto', !menor); if (!menor) return;
    const [a, b] = t.split('|'); el.innerHTML = `${a} <br><b>${b}</b>`; el.classList.toggle('pouco', menor.t < 60);
  }

  // todo quadro (js/premios.js)
  let salvo = 0;
  CH.quadro = function (c, dt) {
    const e = VA.estado, l = lista(e);
    if (l.length && !VA.ui.ocupado && !c.travado && !c.emCena && !c.saindo) {
      for (const o of l.slice()) {
        const antes = o.t; o.t -= dt / 1000;
        if (antes > 60 && o.t <= 60) VA.ui.aviso(`Falta 1 minuto para sumir do chão: ${VA.ITENS[o.id].nome}`);
        if (o.t > 0) continue;
        l.splice(l.indexOf(o), 1);
        if (some(o.id)) VA.ui.aviso(`O tempo acabou: ${nome(o)} sumiu`);
        else { guardados(e).push({ id: o.id, q: o.q }); VA.ui.aviso(`O tempo acabou: ${nome(o)} foi para o quadro da guilda`); }
        VA.salvar();
      }
      salvo += dt; if (salvo > 20000) { salvo = 0; VA.salvar(); }
    }
    if (!c.chaoVis) { c.chaoVis = []; c.events.once('shutdown', () => { c.chaoVis = null; }); } // a cena é a mesma quando troca o mapa: os desenhos antigos já não existem
    const vis = c.chaoVis;
    if (vis.length || l.length) {
      c.chaoVis = vis.filter((v) => l.includes(v.o) || (apagar(c, v), false));
      l.forEach((o) => { if (o.mapa === c.mapaId && !c.chaoVis.some((v) => v.o === o)) c.chaoVis.push(criar(c, o)); });
      c.chaoNovo = false;
      for (const v of c.chaoVis) {
        const o = v.o; v.t += dt; v.alto += (4 + Math.sin(v.t / 260) * 1.6 - v.alto) * Math.min(1, dt / 110);
        v.im.setY(Math.round(o.y - 8 - v.alto)).setAlpha(o.t < 30 && Math.floor(o.t * 4) % 2 ? 0.35 : 1);
        v.luz.setAlpha(0.34 + Math.sin(v.t / 300) * 0.1);
        const s = CH.relogio(o.t); if (v.tx.text !== s) v.tx.setText(s).setColor(o.t < 60 ? '#ff8a70' : '#ffffff');
      }
    }
    hud(e);
  };

  // ---------- pegar (F) ----------
  // devolve false quando não coube
  function passar(e, l, o) {
    const i = l.indexOf(o); l.splice(i, 1);
    if (VA.inv.dar(o.id, o.q) !== false) return true;
    l.splice(i, 0, o); return false;
  }
  H.falas.pegar_chao = async function (c) {
    const e = VA.estado, l = lista(e), p = c.player, o = l.filter((x) => x.mapa === c.mapaId).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!o) return null;
    if (passar(e, l, o)) VA.ui.aviso('Pegou: ' + nome(o));
    else { VA.sfx('negado'); VA.ui.aviso(`Mochila cheia. Guarde algo no baú e volte: falta ${CH.relogio(o.t)}`); }
    return null;
  };

  // ---------- quadro da guilda ----------
  const mural = H.falas.g_mural;
  H.falas.g_mural = async function (cena) {
    const e = VA.estado, l = guardados(e);
    if (l.length) {
      await VA.ui.falar([l.length > 1 ? 'Embaixo do quadro tem uma caixa: "Achados e perdidos". Alguém trouxe as coisas que você deixou no chão.' : 'Embaixo do quadro tem uma caixa: "Achados e perdidos". Alguém trouxe uma coisa que você deixou no chão.']);
      for (const o of l.slice()) {
        if (passar(e, l, o)) VA.ui.aviso('Pegou: ' + nome(o));
        else { VA.sfx('negado'); await VA.ui.falar(['A sua mochila está cheia. O resto continua guardado na caixa.']); break; }
      }
      VA.salvar();
    }
    return mural(cena);
  };
  VA.missoes.alertas.push(() => { const n = guardados(VA.estado).length; return n ? [{ t: n > 1 ? `Há ${n} itens seus no quadro da guilda` : 'Há um item seu no quadro da guilda' }] : []; });
})();
