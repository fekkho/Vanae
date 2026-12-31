// VANAE — conquistas: a aba do menu, a faixa que aparece na tela e a conta do progresso.
// Valem para o jogador, não para um save: ficam em outra gaveta do navegador (vanae_conquistas_v2) e não mexem no save.
// Conquista nova: uma linha em LISTA. "v" devolve quanto já fez, "de" é quanto precisa. secreta: só mostra o nome depois de feita.
(function () {
  const VA = window.VA, $ = (id) => document.getElementById(id);
  let CHAVE = 'vanae_conquistas_v2'; // v2: zerada junto com os saves, na v2.3.0
  const CQ = (VA.conquistas = {});
  let dados = { feitas: {}, n: {} };
  const ler = () => { dados = { feitas: {}, n: {} }; try { dados = Object.assign(dados, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { /* começa do zero */ } };
  ler(); CQ.usarDev = () => { CHAVE = 'vanae_dev_conquistas_v2'; ler(); };
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) { /* sem espaço */ } };
  const n = (k) => dados.n[k] || 0, soma = (k, q) => { dados.n[k] = n(k) + (q || 1); };

  // ---------- de onde vem cada conta ----------
  const HEROIS = ['templario', 'paladina', 'barbaro', 'pirata', 'anao'];
  const pr = () => (VA.estado && VA.estado.principal) || VA.estado; // nas histórias de personagem, olha o save principal
  const f = () => pr().flags || {};
  const bens = () => { const e = pr(), l = [...(e.inv || [])]; Object.entries(e.baus || {}).forEach(([k, b]) => { if (k === e.classe) l.push(...(b || [])); }); return new Set(l.filter(Boolean).map((s) => s.id)); };
  const armas = () => [...bens()].filter((id) => VA.ITENS[id] && VA.ITENS[id].tipo === 'arma').length;
  const chefes = () => { const g = f(); return [g.cap2 || g.c2 >= 10, g.cap3 || g.c3 >= 7, g.cap4 || g.c4 >= 5, g.prologo, g.a1fim, g.a2 >= 4, g.a2 >= 14, g.a3 >= 7, g.a3 >= 12, g.a4 >= 8, g.a5 >= 7, g.a6 >= 8, ...HEROIS.map((h) => g['hp_' + h])].filter(Boolean).length; };
  const pedidos = () => Object.values(VA.missoes.PEDIDOS).filter((q) => q[1](f())).length;
  const historias = () => HEROIS.filter((h) => f()['hp_' + h]).length;
  const maiorHab = () => (VA.hab.aberto() ? Math.max(...VA.hab.LISTA.map((h) => VA.hab.valor(h.id))) : 0);
  const forjaMax = () => Math.max(0, ...Object.values(pr().forja || {}));
  const sim = (x) => (x ? 1 : 0);

  const LISTA = (CQ.LISTA = [
    ['História', [
      { id: 'cap1', nome: 'Primeira noite', desc: 'Termine o Capítulo 1 do Prólogo.', ic: 'medalhao', v: () => sim(f().cap1) },
      { id: 'cap2', nome: 'A floresta respira', desc: 'Termine o Capítulo 2 do Prólogo.', ic: 'berrante', v: () => sim(f().cap2) },
      { id: 'cap3', nome: 'O fundo do lago', desc: 'Termine o Capítulo 3 do Prólogo.', ic: 'peixe_lua', v: () => sim(f().cap3) },
      { id: 'prologo', nome: 'Os faróis acesos', desc: 'Termine o Prólogo.', ic: 'livro_nevoas', v: () => sim(f().prologo) },
      { id: 'a1', nome: 'Rei sem trono', desc: 'Termine o Capítulo 1 do Ato I.', ic: 'salame', v: () => sim(f().a1fim) },
      { id: 'a2', nome: 'Convidado de honra', desc: 'Termine o Capítulo 2 do Ato I.', ic: 'c2_fita', v: () => sim(f().a2fim) },
      { id: 'a3', nome: 'Três horas e um minuto', desc: 'Termine o Capítulo 3 do Ato I.', ic: 'c2_relogio', v: () => sim(f().a3fim) },
      { id: 'a4', nome: 'Três segundos', desc: 'Termine o Capítulo 4, no Ato II.', ic: 'k4_carta', v: () => sim(f().a4fim) },
      { id: 'a5', nome: 'Ninguém fica parado', desc: 'Termine o Capítulo 5, no Ato II.', ic: 'k5_broche', v: () => sim(f().a5fim) },
    { id: 'a6', nome: 'Alguém lembra', desc: 'Termine o Capítulo 6, no Ato II.', ic: 'lamparina_vila', v: () => sim(f().a6fim) },
    ]],
    ['Heróis', [
      ...[['templario', 'Pedra sobre pedra', 'maca_pesada'], ['paladina', 'Guarda de verdade', 'tridente'], ['barbaro', 'Profeta de Capelain', 'machado'], ['pirata', 'Capitão Pardal', 'pistola'], ['anao', 'A mina canta de novo', 'martelo']]
        .map(([id, nome, ic]) => ({ id: 'hp_' + id, nome, desc: `Termine a história de ${{ templario: "Thomas", paladina: "Celeste", barbaro: "Ragnar", pirata: "Jack", anao: "Tokinho" }[id]}.`, ic, v: () => sim(f()['hp_' + id]) })),
      { id: 'hp_todas', nome: 'Cinco caminhos', desc: 'Termine a história dos cinco heróis.', ic: 'aneis', de: 5, v: historias },
    ]],
    ['Descobertas', [
      { id: 'diario10', nome: 'Curiosidade', desc: 'Ache 10 páginas do Diário.', ic: 'livro_nevoas', de: 10, v: () => (pr().lore || []).length },
      { id: 'diario', nome: 'Sei de tudo', desc: 'Ache todas as páginas do Diário.', ic: 'bestiario', de: () => Object.keys(VA.lore.PAGINAS).length, v: () => (pr().lore || []).length },
      { id: 'isadora', nome: 'Letra bonita', desc: 'Junte as páginas perdidas da Isadora.', ic: 'livro_nevoas', v: () => sim(f().q_paginas) },
      { id: 'pedidos3', nome: 'Boa vizinhança', desc: 'Faça 3 missões secundárias.', ic: 'pao', de: 3, v: pedidos },
      { id: 'pedidos', nome: 'Todo mundo te conhece', desc: 'Faça todas as missões secundárias.', ic: 'bolo_mel', de: () => Object.keys(VA.missoes.PEDIDOS).length, v: pedidos },
      { id: 'campo', nome: 'Mão na massa', desc: 'Ajude o Mestre Hálvar a reformar o campo de treino.', ic: 'martelo', v: () => sim(f().q_campo >= 2) },
      { id: 'selka', nome: 'O que a bola viu', desc: 'Converse com quem lê a força das pessoas.', ic: 'joia_rubi', secreta: true, v: () => sim(f().hab) },
      { id: 'moeda', nome: 'Ninguém viu', desc: 'Pegue uma moeda da fonte de Tryburg.', ic: 'aneis', secreta: true, v: () => sim(f().moedaFonte) },
      { id: 'cadeado', nome: 'Dedos leves', desc: 'Abra um cadeado que não é seu.', ic: 'faca', secreta: true, v: () => sim(n('cadeado')) },
    ]],
    ['Lutas', [
      { id: 'mata25', nome: 'Pegando o jeito', desc: 'Dê o último golpe em 25 inimigos.', ic: 'espada', de: 25, v: () => n('mortes') },
      { id: 'mata150', nome: 'Terror da névoa', desc: 'Dê o último golpe em 150 inimigos.', ic: 'espada_bastarda', de: 150, v: () => n('mortes') },
      { id: 'crit50', nome: 'Bem no ponto', desc: 'Acerte 50 golpes críticos.', ic: 'punhal_prata', de: 50, v: () => n('criticos') },
      { id: 'pulos', nome: 'Pés no ar', desc: 'Escape de 10 golpes pulando.', ic: 'gungnir', de: 10, v: () => n('pulos') },
      { id: 'chefes5', nome: 'Caça grande', desc: 'Vença 5 chefes.', ic: 'maca_pesada', de: 5, v: chefes },
      { id: 'chefes', nome: 'Nenhum de pé', desc: 'Vença todos os chefes.', ic: 'martelo', de: 16, v: chefes },
      { id: 'inteiro', nome: 'Sem beijar o chão', desc: 'Vença um chefe sem cair nenhuma vez.', ic: 'escudo', v: () => sim(n('inteiro')) },
      { id: 'sozinho', nome: 'Deixa comigo', desc: 'Vença um chefe com a ajuda do grupo desligada.', ic: 'sabre', v: () => sim(n('sozinho')) },
    ]],
    ['Força', [
      { id: 'nivel10', nome: 'Gente grande', desc: 'Chegue ao nível 10.', ic: 'berrante', de: 10, v: () => pr().nivel || 1 },
      { id: 'nivel18', nome: 'Nome conhecido', desc: 'Chegue ao nível 18.', ic: 'medalhao', de: 18, v: () => pr().nivel || 1 },
      { id: 'hab5', nome: 'Primeiro poder', desc: 'Leve uma habilidade até 5.', ic: 'pocao_cura', de: 5, v: maiorHab },
      { id: 'hab10', nome: 'Mão firme', desc: 'Leve uma habilidade até 10.', ic: 'pocao_forte', de: 10, v: maiorHab },
      { id: 'hab15', nome: 'Mestre', desc: 'Leve uma habilidade até 15.', ic: 'joia_rubi', de: 15, v: maiorHab },
    ]],
    ['Posses', [
      { id: 'ouro1', nome: 'Bolso pesado', desc: 'Ganhe 1.000 de ouro.', ic: 'aneis', de: 1000, v: () => n('ouro') },
      { id: 'ouro5', nome: 'Rico de verdade', desc: 'Ganhe 5.000 de ouro.', ic: 'joia_rubi', de: 5000, v: () => n('ouro') },
      { id: 'forja1', nome: 'Ferro quente', desc: 'Melhore uma arma com a Brida.', ic: 'martelo', v: () => sim(forjaMax()) },
      { id: 'forja3', nome: 'Obra da Brida', desc: 'Leve uma arma até +3.', ic: 'machado', de: 3, v: forjaMax },
      { id: 'armas5', nome: 'Parede cheia', desc: 'Tenha 5 armas diferentes, na mochila ou no baú.', ic: 'espingarda', de: 5, v: armas },
      { id: 'roupas3', nome: 'Na moda', desc: 'Compre 3 peças de roupa.', ic: 'escudo', de: 3, v: () => (pr().roupas || []).length },
      { id: 'bau', nome: 'Cabe tudo', desc: 'Leve o seu baú até o tamanho máximo.', ic: 'bestiario', de: 3, v: () => pr().bauNivel || 0 },
    ]],
  ]);
  LISTA[0][1].concat(LISTA[1][1].filter((c) => c.id !== 'hp_todas')).forEach((c) => { c.historia = true; }); // o nome conta parte da história: fica escondido até ganhar
  const TODAS = LISTA.flatMap(([, l]) => l);
  const alvo = (c) => (typeof c.de === 'function' ? c.de() : c.de || 1);
  const quanto = (c) => { try { return Math.min(alvo(c), c.v() || 0); } catch (e) { return 0; } };

  // ---------- o que o jogo avisa ----------
  const valendo = () => VA.jogo && VA.estado && !(VA.cena && VA.cena.def && VA.cena.def.teste) && !(VA.cenarioTeste && VA.cenarioTeste.ativo);
  // no campo de treino nada conta, para não virar lugar de juntar conquista
  const treino = () => VA.combate.noTreino();
  CQ.marcar = (k) => { if (valendo() && !treino()) { soma(k); sujo = true; } };
  CQ.caiu = () => { if (VA.cena && !treino()) VA.cena.caiuNaLuta = true; };
  CQ.venceu = function (a) {
    if (!valendo() || a.clone || treino()) return; if (a.ultimo === 'heroi') soma('mortes');
    if (a.chefe) { if (!VA.cena.caiuNaLuta) soma('inteiro'); if (!VA.combate.ajuda()) soma('sozinho'); }
    if (a.chefe) VA.cena.caiuNaLuta = false; sujo = true;
  };

  // ---------- conferir de tempos em tempos ----------
  let sujo = false, ouroAntes = null, saveAntes = null;
  function conferir() {
    if (!valendo()) { ouroAntes = null; return; }
    const est = VA.estado; if (saveAntes !== est) { saveAntes = est; ouroAntes = null; }
    if (ouroAntes !== null && est.ouro > ouroAntes) { soma('ouro', est.ouro - ouroAntes); sujo = true; } ouroAntes = est.ouro;
    const novas = TODAS.filter((c) => !dados.feitas[c.id] && quanto(c) >= alvo(c));
    novas.forEach((c) => { dados.feitas[c.id] = Date.now(); });
    if (novas.length > 3) faixa({ nome: novas.length + ' conquistas', desc: 'Tudo o que você já fez entrou na conta.', ic: 'medalhao' }); // save antigo: um aviso só
    else novas.forEach(faixa);
    if (novas.length || sujo) { sujo = false; guardar(); }
  }
  setInterval(conferir, 1500);

  // ---------- a faixa ----------
  const fila = []; let mostrando = false;
  function faixa(c) { fila.push(c); if (!mostrando) proxima(); }
  function proxima() {
    const c = fila.shift(); mostrando = !!c; if (!c) return;
    if (VA.ui.ocupado || (VA.cena && (VA.cena.emCena || VA.cena.travado))) { fila.unshift(c); setTimeout(proxima, 700); return; } // espera a conversa acabar
    const d = $('conquista'); $('conquista-nome').textContent = c.nome; $('conquista-desc').textContent = c.desc; VA.inv.desenharIcone($('conquista-ic'), c.ic);
    d.classList.remove('oculto', 'sai'); VA.sfx('passo_feito');
    setTimeout(() => { d.classList.add('sai'); setTimeout(() => { d.classList.add('oculto'); proxima(); }, 420); }, 4200);
  }

  // ---------- a aba ----------
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  let filtro = '';
  CQ.desenhar = function () {
    conferir(); const L = $('conq-lista'), F = $('conq-filtros'), feitas = TODAS.filter((c) => dados.feitas[c.id]).length; L.innerHTML = ''; F.innerHTML = '';
    $('conq-total').textContent = `${feitas} de ${TODAS.length}`;
    ['', ...LISTA.map((g) => g[0])].forEach((g) => { const b = el('button', g === filtro ? 'ativa' : '', g || 'Tudo'); b.onclick = () => { filtro = g; CQ.desenhar(); VA.controles.refocar($('conq-filtros').querySelector('.ativa')); }; F.append(b); });
    LISTA.filter(([g]) => !filtro || g === filtro).forEach(([g, l]) => {
      const s = el('section', 'conq-grupo'), h = el('h4', '', g); h.append(el('small', '', `${l.filter((c) => dados.feitas[c.id]).length} de ${l.length}`)); const gr = el('div', 'conq-grade');
      l.forEach((c) => {
        const feita = !!dados.feitas[c.id], oculta = c.secreta && !feita, de = alvo(c), q = feita ? de : quanto(c), d = el('div', 'conq' + (feita ? ' feita' : '')), cv = el('canvas'), t = el('div'); cv.width = cv.height = 16;
        VA.inv.desenharIcone(cv, c.ic); t.append(el('b', '', oculta ? 'Secreta' : c.historia && !feita && !VA.testes.dono() ? '???' : c.nome), el('p', '', oculta ? 'Continue explorando.' : c.desc));
        if (!oculta && de > 1 && !feita) { const b = el('div', 'conq-barra'), i = el('i'); i.style.width = (q / de) * 100 + '%'; b.append(i); t.append(b); d.append(cv, t, el('span', '', `${q.toLocaleString('pt-BR')}/${de.toLocaleString('pt-BR')}`)); } else d.append(cv, t, el('span', '', feita ? 'Feita' : ''));
        gr.append(d);
      });
      s.append(h, gr); L.append(s);
    });
  };
})();
