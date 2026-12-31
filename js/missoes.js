// VANAE — aba "Jornada" do menu (Esc): o que fazer agora.
//   1) Missão principal: fixa no topo, faz o jogo avançar (ato, capítulo, próximo passo, lugar e alertas da guilda)
//   2) Histórias de personagem: só aparecem aqui enquanto estão ativas (a lista completa fica na aba História)
//   3) Missões secundárias: as que os moradores dão. No fim, as concluídas.
// O botão "Seguir" escolhe qual missão aparece no objetivo da tela.
//
// MISSÃO SECUNDÁRIA NOVA: registre em VA.missoesSecundarias (nome, passo, prog) e ponha o lugar e o "feito" em PEDIDOS, aqui embaixo.
// HISTÓRIA DE PERSONAGEM: registre em VA.historiasPersonagem uma função (f) => [{ heroi, passo, prog, lugar, feito }]. Sem "passo", não está ativa.
// CAPÍTULO NOVO: acrescente em CAPITULOS. A história põe o lugar atual em M.lugares e os alertas em M.alertas.
(function () {
  const VA = window.VA, H = VA.historia, $ = (id) => document.getElementById(id);
  const M = (VA.missoes = { lugares: [], alertas: [] });
  const fl = () => (VA.estado && VA.estado.flags) || {};

  // ---------- história principal ----------
  // [ato, capítulo, nome, já terminou?]
  const CAPITULOS = (M.CAPITULOS = [
    ['Prólogo', 1, 'A Névoa sobre Tryburg', (f) => !!f.capitulo2],
    ['Prólogo', 2, 'Os Lobos de Riverwood', (f) => !!f.capitulo3],
    ['Prólogo', 3, 'O Templo Afundado', (f) => !!f.capitulo4],
    ['Prólogo', 4, 'O Coração do Mar', (f) => !!f.prologo],
    ['Ato I · O Sono', 1, 'O quadro de avisos', (f) => !!f.a1fim],
    ['Ato I · O Sono', 2, 'Os campos que não acordam', (f) => !!f.a2fim],
    ['Ato I · O Sono', 3, 'A cidade da hora parada', (f) => !!f.a3fim],
    ['Ato II · Do outro lado', 4, 'Mar aberto', (f) => !!f.a4fim],
    ['Ato II · Do outro lado', 5, 'O pintor de Abadir', (f) => !!f.a5fim],
    ['Ato II · Do outro lado', 6, 'A terra sem nome', (f) => !!f.a6fim],
  ]);
  const TOTAL = { 'Prólogo': 4 }, totalDe = (ato) => TOTAL[ato] || 13; // a história principal tem 13 capítulos

  // cada capítulo pode dizer em que lugar do mapa fica o próximo passo: M.lugares.push((f) => 'riverwood' ou null)
  M.lugares.push((f) => {
    if (f.prologo) return null;
    if (f.capitulo4) return f.c4 >= 9 ? 'taverna' : f.c4 >= 6 ? 'cais' : 'porto';
    if (f.capitulo3) return f.c3 >= 4 && f.c3 < 8 ? 'templo' : f.c3 >= 1 ? 'lago' : 'riverwood';
    if (f.capitulo2) return f.c2 >= 7 && f.c2 < 10 ? 'toca' : f.c2 >= 5 ? 'riverwood' : 'estrada';
    return f.nevoa && !f.sombras ? 'tryburg' : 'taverna';
  });
  const lugarDaHistoria = (f) => { for (let i = M.lugares.length - 1; i >= 0; i--) { const l = M.lugares[i](f); if (l) return l; } return null; };
  const LUGAR = (id) => VA.mapa.LUGARES.find((l) => l.id === id);
  const nomeLugar = (id) => { const l = LUGAR(id); return l ? l.nome : ''; };

  // ---------- pedidos: onde terminam e quando ficam prontos ----------
  const PEDIDOS = (M.PEDIDOS = {
    'Ervas para a Nana': ['riverwood', (f) => f.q_ervas >= 2],
    'O menino Pipo': ['riverwood', (f) => f.q_pipo >= 3],
    'Peixes-lua do Bento': ['lago', (f) => f.q_peixe >= 2],
    'Páginas da Isadora': ['lago', (f) => !!f.q_paginas],
    'Lanternas dos afogados': ['lago', (f) => f.q_lant >= 2],
    'O pão da Dona Olga': ['porto', (f) => f.q_pao >= 2],
    'Um boneco sem nariz': ['porto', (f) => !!f.bonecoFeito],
    'Cartas atrasadas': ['chronos', (f) => f.q_cartas >= 2],
    'Três garrafas': ['naufragos', (f) => f.q_garrafas >= 2],
    'O gato da parede': ['abadir5', (f) => f.q_gato5 >= 3],
    'Flores sem nome': ['vila6', (f) => f.q_flor6 >= 3],
  });
  M.pedidos = (f = fl()) => (VA.missoesSecundarias || []).flatMap((fn) => fn(f) || []);

  // ---------- missões de personagem: uma história solo por herói, em três partes ----------
  const PERSONAGEM = (M.PERSONAGEM = [
    ['templario', 'O mosteiro em ruínas'], ['paladina', 'A guarda do rei'], ['barbaro', 'O profeta do norte'],
    ['pirata', 'O navio de caveira vermelha'], ['anao', 'A mina que canta'],
  ]);

  M.personagens = (f = fl()) => (VA.historiasPersonagem || []).flatMap((fn) => fn(f) || []).map((m) => ({ ...m, nome: PERSONAGEM.find((p) => p[0] === m.heroi)[1] }));
  const ativas = () => M.personagens().filter((m) => m.passo && !m.feito);

  // ---------- seguir: qual missão aparece no objetivo da tela ----------
  const seguida = () => { const s = fl().seguir; return s ? [...M.pedidos(), ...ativas()].find((p) => p.nome === s) || null : null; };
  const mostrarNaTela = VA.ui.objetivo;
  let principal = '';
  VA.ui.objetivo = function (texto) {
    principal = texto || '';
    const p = seguida(), luta = VA.cena && VA.cena.luta34; // no meio da luta vale o que a luta pede
    if (!p && fl().seguir) delete fl().seguir; // terminou: volta para a principal
    mostrarNaTela(p && !luta ? `${p.nome}: ${p.passo}` : texto);
  };
  // o passo de um pedido muda no meio do caminho (3 de 5 lanternas): confere de tempos em tempos
  setInterval(() => { if (VA.jogo && fl().seguir && !VA.ui.ocupado) VA.ui.objetivo(principal); }, 1200);
  M.seguir = (nome) => { const f = fl(); if (nome) f.seguir = nome; else delete f.seguir; VA.ui.objetivo(H.objetivoAtual()); VA.salvar(); };

  // ---------- desenha a aba ----------
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  let verFeitas = false; // a lista de concluídas começa fechada
  function botaoSeguir(nome) {
    const sim = (fl().seguir || '') === nome, b = el('button', 'm-seguir' + (sim ? ' sim' : ''), sim ? 'Seguindo' : 'Seguir');
    b.title = sim ? 'É esta que aparece no canto da tela' : 'Mostrar esta missão no canto da tela';
    b.onclick = () => { if (sim && !nome) return; M.seguir(sim ? '' : nome); M.desenhar(); }; return b;
  }
  function verNoMapa(id) {
    const l = id && LUGAR(id); if (!l) return null;
    const s = el('div', 'm-onde'); s.append(el('span', '', l.nome));
    if (l.aberto(fl())) { const b = el('button', 'm-mapa', 'Ver no mapa'); b.onclick = () => { VA.pausa.alternar(false); VA.ui.alternarMapa(true); VA.mapa.mostrar(id); }; s.append(b); }
    return s;
  }
  function missao(p, lugar) {
    const d = el('div', 'missao'), t = el('div'), lado = el('div', 'm-lado');
    t.append(el('b', '', p.nome), el('p', '', p.passo)); const pr = VA.premios.textoMissao(p.nome); if (pr) t.append(el('p', 'm-premio', pr)); const v = lugar && verNoMapa(lugar); if (v) t.append(v);
    if (p.prog) lado.append(el('i', '', p.prog)); lado.append(botaoSeguir(p.nome)); d.append(t, lado); return d;
  }
  function area(titulo, nota, itens) { const d = el('section', 'm-area'), t = el('div', 'm-topo', titulo); t.append(el('em', '', nota)); d.append(t, ...itens); return d; }

  M.desenhar = function () {
    const f = fl(), agora = CAPITULOS.find((c) => !c[3](f)) || CAPITULOS[CAPITULOS.length - 1];
    // 1) missão principal
    const P = $('m-principal'), cab = el('div', 'm-cab'); P.innerHTML = '';
    cab.append(el('b', '', 'Missão principal'), botaoSeguir(''));
    P.append(cab, el('h3', '', agora[2]), el('small', 'm-cap', `${agora[0]}, capítulo ${agora[1]} de ${totalDe(agora[0])}`), el('p', 'm-agora', H.objetivoAtual() || principal || 'Siga a história.'));
    const o = verNoMapa(lugarDaHistoria(f)); if (o) P.append(o);
    const al = M.alertas.flatMap((fn) => fn(f) || []);
    if (al.length) { const u = el('ul', 'm-alertas'); u.append(el('small', '', 'Alertas da guilda')); al.forEach((a) => u.append(el('li', a.feito ? 'feito' : '', a.t))); P.append(u); }
    // 2) histórias de personagem ativas · 3) missões secundárias · concluídas
    const O = $('m-opcionais'), hist = ativas(), sec = M.pedidos(f); O.innerHTML = '';
    if (hist.length) O.append(area('Histórias de personagem', 'opcional', hist.map((m) => missao(m, m.lugar))));
    O.append(area('Missões secundárias', 'opcional', sec.length ? sec.map((p) => missao(p, PEDIDOS[p.nome] && PEDIDOS[p.nome][0])) : [el('p', 'm-vazio', 'Nenhuma agora. Converse com os moradores para achar novas.')]));
    const prontas = Object.entries(PEDIDOS).filter(([, q]) => q[1](f));
    if (prontas.length) {
      const d = el('section', 'm-area'), t = el('button', 'm-topo', 'Concluídas'), u = el('ul', 'm-prontas'); t.append(el('em', '', String(prontas.length)));
      prontas.forEach(([n, q]) => u.append(el('li', '', `${n} (${nomeLugar(q[0])})${VA.premios.MISSOES[n] ? '. ' + VA.premios.textoMissao(n) : ''}`)));
      const pinta = () => { t.setAttribute('aria-expanded', verFeitas); u.classList.toggle('oculto', !verFeitas); };
      t.onclick = () => { verFeitas = !verFeitas; pinta(); }; pinta(); d.append(t, u); O.append(d);
    }
  };
})();
