// VANAE — pontos de habilidade, dons dos heróis e a conta do dano (o jogo não usa mais dados).
// Cada nível dá 1 ponto (mais 1 de bônus a cada 5 níveis). Os pontos são gastos na aba Habilidades do menu.
// A aba só abre depois do Prólogo, e só para quem conversa com a Selka, na sala de descanso da guilda (é opcional).
// Save: est.pontos = { forca: 3, ... } (só os gastos) e flags.hab (aprendeu). Os pontos de nascença ficam em NATURAL.
// Para mudar a força de alguma coisa: LISTA (por ponto), FASES (inimigos em cada capítulo) e DOM (heróis).
(function () {
  const VA = window.VA, $ = (id) => document.getElementById(id);
  const HB = (VA.hab = { MAX: 15, MARCOS: [5, 10, 15] });

  const LISTA = (HB.LISTA = [
    { id: 'forca', nome: 'Força', sigla: 'FOR', cor: '#d8685a', faz: (v) => `Golpes de perto: +${v * 6}% de dano.`,
      marcos: ['Golpe cheio: o 4º golpe seguido dá +50%.', 'Sem perdão: +20% em inimigo com pouca vida.', 'Golpe de gigante: o 4º golpe seguido dá o dobro.'] },
    { id: 'destreza', nome: 'Destreza', sigla: 'DES', cor: '#93b872', faz: (v) => `Tiros: +${v * 6}% de dano. Golpes ${Math.round(v * 1.5)}% mais rápidos.`,
      marcos: ['Pés leves: você anda 6% mais rápido.', 'No ar: o golpe logo depois de um pulo é crítico.', 'Vento: você anda 12% mais rápido.'] },
    { id: 'vida', nome: 'Vida', sigla: 'VID', cor: '#e08a9c', faz: (v) => `+${v * 6} de vida.`,
      marcos: ['Bom de garfo: comida e poção curam +25%.', 'Corpo forte: +10% de vida.', 'Fôlego de urso: a vida volta aos poucos fora da luta.'] },
    { id: 'estamina', nome: 'Estamina', sigla: 'EST', cor: '#dcb466', faz: (v) => `Golpes gastam ${v * 3}% menos. O fôlego volta ${v * 4}% mais rápido.`,
      marcos: ['Pulo leve: pular gasta a metade.', 'Embalo: cada inimigo vencido devolve fôlego.', 'Incansável: o fôlego volta quase na hora.'] },
    { id: 'defesa', nome: 'Defesa', sigla: 'DEF', cor: '#7ea6d8', faz: (v) => `Você recebe ${Math.round((1 - 1 / (1 + v * 0.05)) * 100)}% menos dano.`,
      marcos: ['Muralha: agachar corta o dano pela metade.', 'Espinhos: quem bate em você também se machuca.', 'Escudo de luz: segura um golpe inteiro a cada 20 segundos.'] },
    { id: 'sorte', nome: 'Sorte', sigla: 'SOR', cor: '#b49ad8', faz: (v) => `Golpe crítico: +${(v * 1.5).toLocaleString('pt-BR')}% de chance.`,
      marcos: ['Bom sinal: cada crítico cura 2 de vida.', 'Bolso cheio: inimigos soltam moedas.', 'Estrela da sorte: o crítico dói bem mais.'] },
  ]);
  const NATURAL = { anao: { defesa: 3, vida: 2, forca: 1 }, barbaro: { forca: 4, vida: 1, estamina: 1 }, paladina: { forca: 2, defesa: 2, vida: 1, estamina: 1 }, pirata: { destreza: 3, sorte: 2, estamina: 1 }, templario: { defesa: 2, vida: 2, estamina: 1, sorte: 1 } };
  const DOM = (HB.DOM = {
    anao: ['Pele de pedra', 'Recebe bem menos dano de tudo.'],
    barbaro: ['Fúria', 'Com pouca vida, bate 30% mais forte.'],
    paladina: ['Luz', 'Cada inimigo que ela vence cura um pouco da vida dela.'],
    pirata: ['Ataque surpresa', 'O primeiro golpe em cada inimigo dá +50% de dano.'],
    templario: ['Fé', 'Uma vez por luta, quando a vida está no fim, ele se cura.'],
  });
  // "Distribuir por mim": a ordem se repete até os pontos acabarem
  const SUGESTAO = {
    anao: ['defesa', 'forca', 'vida', 'forca', 'estamina'], barbaro: ['forca', 'vida', 'defesa', 'estamina', 'forca'], paladina: ['forca', 'defesa', 'vida', 'forca', 'estamina'],
    pirata: ['forca', 'sorte', 'defesa', 'destreza', 'vida'], templario: ['forca', 'vida', 'defesa', 'forca', 'estamina'],
  };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const cena = () => VA.cena;

  // ---------- contas ----------
  const principal = (est = VA.estado) => (est && est.principal) || est || {}; // nas histórias de personagem vale o que o herói principal aprendeu
  HB.liberado = (est) => !!(principal(est).flags || {}).prologo; // já pode aprender
  HB.aberto = (est) => HB.liberado(est) && !!(principal(est).flags || {}).hab; // já aprendeu
  HB.natural = (classe, id) => (NATURAL[classe] || {})[id] || 0;
  HB.valor = function (id, est = VA.estado) {
    if (!est) return 0; const n = HB.natural(est.classe, id); return HB.aberto(est) ? Math.min(HB.MAX, n + ((est.pontos || {})[id] || 0)) : n;
  };
  HB.marco = (id, n, est) => HB.valor(id, est) >= n;
  HB.ganhos = (est = VA.estado) => est.nivel - 1 + Math.floor(est.nivel / 5) + ((est.flags || {}).q_paginas ? 1 : 0); // as Páginas da Isadora valem 1 ponto
  HB.gastos = (est = VA.estado) => Object.values(est.pontos || {}).reduce((a, x) => a + x, 0);
  HB.livres = (est = VA.estado) => (est && HB.aberto(est) ? Math.max(0, HB.ganhos(est) - HB.gastos(est)) : 0);
  HB.vidaMax = function (est) {
    const c = VA.CLASSES[est.classe]; if (!c) return est.pvMax || 1;
    return Math.round((c.pv + (est.nivel - 1) * VA.PV_NIVEL + HB.valor('vida', est) * 6) * (HB.marco('vida', 10, est) ? 1.1 : 1));
  };
  HB.sugerir = function (est) { // espalha os pontos livres do jeito que combina com o herói
    const o = SUGESTAO[est.classe] || SUGESTAO.templario, p = (est.pontos = est.pontos || {}); let falta = HB.livres(est);
    for (let i = HB.gastos(est), k = 0; falta > 0 && k < 200; i++, k++) { const id = o[i % o.length]; if (HB.natural(est.classe, id) + (p[id] || 0) < HB.MAX) { p[id] = (p[id] || 0) + 1; falta--; } }
  };
  // a vida muda junto com os pontos (para cima ou para baixo)
  HB.aplicar = function () { const est = VA.estado, max = HB.vidaMax(est), mais = max - est.pvMax; est.pvMax = max; est.pv = lim(est.pv + Math.max(0, mais), 1, max); if (cena() && cena().def) VA.ui.atualizarHud(est, cena().def.nome); HB.selo(); };

  // ---------- força dos inimigos em cada parte da história ----------
  // No Prólogo ninguém tem pontos. Do Ato I em diante os inimigos já contam com eles (e com as armas melhoradas).
  const FASES = [[1, 1], [1.05, 1.05], [1.1, 1.1], [1.15, 1.15], [1.45, 1.45], [1.6, 1.55]]; // [vida, dano]
  HB.fase = function () {
    const est = VA.estado, f = (est && est.flags) || {};
    return FASES[f.a2 || (est && est.principal && est.nivel > 14) ? 5 : f.a1 || f.prologo ? 4 : f.capitulo4 ? 3 : f.capitulo3 ? 2 : f.capitulo2 ? 1 : 0];
  };

  // ---------- o golpe do herói ----------
  const luta = () => (VA.CLASSES[VA.estado.classe] || {}).luta || { pele: 0, dano: 0, ritmo: 1, folego: 10 };
  const FORJA = (HB.FORJA = 0.12); // cada melhoria da Brida (js/forja.js)
  HB.forja = (id, est = VA.estado) => ((est && est.forja) || {})[id] || 0;
  function base(it) { // dano médio, sem sorte
    const est = VA.estado, longe = it.estilo === 'distancia', b = (it.dano + (it.soco ? 0 : luta().dano)) * (1 + HB.forja(it.id) * FORJA);
    return b * (1 + 0.06 * HB.valor(longe ? 'destreza' : 'forca', est));
  }
  HB.dano = (it, maisForja) => { const b = maisForja ? base(it) * (1 + (HB.forja(it.id) + 1) * FORJA) / (1 + HB.forja(it.id) * FORJA) : base(it); return [Math.max(1, Math.round(b * 0.87)), Math.max(1, Math.round(b * 1.13))]; };
  HB.textoDano = (it, maisForja) => { const [a, b] = HB.dano(it, maisForja); return a === b ? String(a) : `${a} a ${b}`; };
  HB.nomeArma = (id) => VA.ITENS[id].nome + (HB.forja(id) ? ' +' + HB.forja(id) : '');
  HB.critico = (it) => Math.round(((21 - (it.crit || [20])[0]) * 5 + HB.valor('sorte') * 1.5) * 10) / 10; // chance em %
  const forcaCritico = HB.forcaCritico = (it) => (it.crit || [20, 2])[1] + HB.valor('sorte') * 0.03 + (HB.marco('sorte', 15) ? 0.5 : 0);

  HB.golpe = function (c, a, it) {
    const est = VA.estado, agora = c.time.now; let m = 0.87 + Math.random() * 0.26, texto = '';
    if (est.classe === 'barbaro' && est.pv <= est.pvMax * 0.4) m *= 1.3;
    if (est.classe === 'pirata' && !a.surpresa) { m *= 1.5; if (a.inimigo) texto = 'Surpresa!'; }
    a.surpresa = true;
    if (it.estilo !== 'distancia' && !it.soco && HB.marco('forca', 5)) { // golpes seguidos
      c.seguidos = agora - (c.golpeEm || -9999) < 2600 ? (c.seguidos || 0) + 1 : 1; c.golpeEm = agora;
      if (c.seguidos >= 4) { c.seguidos = 0; m *= HB.marco('forca', 15) ? 2 : 1.5; texto = 'Golpe cheio!'; }
    }
    if (HB.marco('forca', 10) && a.pv < a.pvMax * 0.3) m *= 1.2;
    m *= VA.premios.noGolpe(a);
    const pulou = agora < (c.puloAte || 0), noAr = HB.marco('destreza', 10) && pulou;
    if (pulou && VA.premios.tem('garra_gelo')) { m *= 1.4; c.puloAte = 0; texto = texto || 'Garra!'; } if (noAr) c.puloAte = 0;
    const critico = noAr || Math.random() * 100 < HB.critico(it);
    if (critico) { m *= forcaCritico(it); if (HB.marco('sorte', 5) && est.pv > 0) curar(2); }
    return { dano: Math.max(1, Math.round(base(it) * m * (a.casca || 1))), critico, texto };
  };
  function curar(n, cor) { const est = VA.estado, antes = est.pv; est.pv = Math.min(est.pvMax, est.pv + n); if (est.pv > antes) { VA.combate.flutuarNoJogador('+' + (est.pv - antes), cor || '#7dff8a'); if (cena()) VA.ui.atualizarHud(est, cena().def.nome); } }
  HB.curar = curar;

  // ---------- o golpe do inimigo ----------
  // devolve quanto o herói perde (0 = segurou)
  HB.defender = function (c, a, dano) {
    if (HB.marco('defesa', 15) && c.time.now > (HB.escudoEm || 0)) { HB.escudoEm = c.time.now + 20000; VA.sfx('escudo'); VA.combate.flutuarNoJogador('Segurou!', '#a8d0ff'); return 0; }
    const ag = c.player.agachado ? (HB.marco('defesa', 5) ? 0.5 : 0.7) : 1;
    return Math.max(1, Math.round(dano * VA.premios.defesa(a) * (1 - luta().pele) * ag * (0.9 + Math.random() * 0.2) / (1 + 0.05 * HB.valor('defesa'))));
  };
  HB.apanhou = function (c, a, dano) { // depois de perder vida
    const est = VA.estado;
    if (HB.marco('defesa', 10) && !a.quebrado) VA.combate.ferir(c, a, Math.max(1, Math.round(dano * 0.3)), '#a8d0ff', 'heroi');
    if (est.classe === 'templario' && est.pv > 0 && est.pv <= est.pvMax * 0.35 && !c.feUsada) { c.feUsada = true; const n = Math.round(est.pvMax * 0.25); setTimeout(() => { if (est.pv > 0) { VA.sfx('cura'); curar(n, '#ffe08a'); VA.combate.flutuarNoJogador('Fé!', '#ffe08a'); } }, 260); }
  };
  // o herói deu o último golpe
  HB.venceu = function (c, a) {
    const est = VA.estado;
    if (est.classe === 'paladina' && !a.clone) curar(Math.ceil(est.pvMax * 0.05), '#ffe08a');
    if (HB.marco('estamina', 10)) { est.estamina = Math.min(100, est.estamina + 20); c.player.exausto = false; }
    if (HB.marco('sorte', 10) && a.xp && !a.clone && c.mapaId !== 'treino') { const n = a.chefe ? 25 : 1 + Math.floor(Math.random() * 3); est.ouro += n; VA.sfx('moeda', { vol: 0.5 }); VA.combate.flutuar(c, a.x + 8, a.cy, '+' + n + ' ouro', '#ffd968'); VA.ui.atualizarHud(est, c.def.nome); }
  };
  HB.custo = (n) => n * (1 - 0.03 * HB.valor('estamina'));
  HB.custoPulo = () => (HB.marco('estamina', 5) ? 6 : 12);
  HB.volta = () => 1 + 0.04 * HB.valor('estamina') + (VA.premios.tem('apito_mestre') ? 0.25 : 0); // velocidade em que o fôlego volta
  HB.espera = () => (HB.marco('estamina', 15) ? 250 : 700);
  HB.ritmo = () => 1 - 0.015 * HB.valor('destreza');
  HB.passo = () => (HB.marco('destreza', 15) ? 1.12 : HB.marco('destreza', 5) ? 1.06 : 1);
  HB.cura = (n) => Math.round(n * (HB.marco('vida', 5) ? 1.25 : 1) * VA.premios.comida());
  // todo quadro: a luta acabou (a Fé do Thomas volta) e a vida que volta sozinha
  HB.atualizar = function (c, dt) {
    VA.premios.quadro(c, dt);
    const perto = c.alvos.some((a) => a.inimigo && !a.quebrado); const est = VA.estado;
    if (!perto && c.feUsada) c.feUsada = false;
    if (perto || est.pv >= est.pvMax || est.pv <= 0 || !HB.marco('vida', 15)) { c.regenera = 0; return; }
    c.regenera = (c.regenera || 0) + dt; if (c.regenera > 1500) { c.regenera = 0; est.pv++; VA.ui.atualizarHud(est, c.def.nome); }
  };

  // ---------- aviso no canto: pontos para usar ----------
  let selo = null, hud = false;
  HB.selo = function (v) { // v: a tela do jogo apareceu ou sumiu
    if (v !== undefined) hud = v; const b = $('pontos-hud'); if (!b || !VA.estado) return; const n = hud ? HB.livres() : 0, t = n ? String(n) : ''; if (t === selo) return; selo = t;
    b.classList.toggle('oculto', !n); $('pontos-num').textContent = n; b.title = `${n} ${n === 1 ? 'ponto' : 'pontos'} de habilidade para usar`;
  };
  HB.abrir = function () {
    if (!HB.aberto()) { VA.ui.aviso(HB.liberado() ? 'Alguém na sala de descanso da guilda pode ensinar isso.' : 'As habilidades abrem depois do Prólogo.'); return; }
    VA.pausa.alternar(true, 'habilidades');
  };
  HB.caiu = () => { if (HB.liberado() && !HB.aberto() && !VA.estado.principal) setTimeout(() => VA.ui.aviso('A Selka, na sala de descanso da guilda, pode deixar você mais forte.'), 4500); };
  HB.subiu = function (niveis) {
    if (HB.aberto()) { const n = HB.livres(); if (n) VA.ui.aviso(`Você tem ${n} ${n === 1 ? 'ponto' : 'pontos'} de habilidade.`); } else if (HB.liberado()) VA.ui.aviso('Uma força nova fica parada em você. Alguém na guilda pode explicar.');
    HB.selo();
  };

  // ---------- a aba do menu ----------
  let novos = {}; // pontos postos desde que a aba abriu: ainda dá para tirar
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  HB.entrar = () => { novos = {}; HB.desenhar(); };
  function mexer(id, s) {
    const est = VA.estado, p = (est.pontos = est.pontos || {});
    if (s > 0) { if (!HB.livres() || HB.valor(id) >= HB.MAX) { VA.sfx('negado'); return; } p[id] = (p[id] || 0) + 1; novos[id] = (novos[id] || 0) + 1; VA.sfx(HB.MARCOS.includes(HB.valor(id)) ? 'nivel' : 'slot'); }
    else { if (!novos[id]) return; p[id]--; novos[id]--; VA.sfx('voltar'); }
    HB.aplicar(); VA.salvar(); HB.desenhar(id, s);
  }
  HB.desenhar = function (foco, lado) {
    const est = VA.estado, L = $('hab-lista'); if (!L) return; const livres = HB.livres(); L.innerHTML = '';
    $('hab-pontos').textContent = livres; $('hab-topo').classList.toggle('tem', livres > 0);
    const [dn, dt] = DOM[est.classe] || ['', '']; $('hab-dom').innerHTML = `<b>Dom de ${(VA.CLASSES[est.classe] || {}).curto}: ${dn}.</b> ${dt}`;
    LISTA.forEach((h) => {
      const v = HB.valor(h.id), nat = HB.natural(est.classe, h.id), d = el('section', 'hab'); d.style.setProperty('--hab', h.cor);
      const cab = el('div', 'hab-cab'), menos = el('button', 'hab-b', '−'), mais = el('button', 'hab-b mais', '+');
      menos.dataset.h = h.id + '-'; mais.dataset.h = h.id + '+'; menos.setAttribute('aria-label', 'Tirar ponto de ' + h.nome); mais.setAttribute('aria-label', 'Pôr ponto em ' + h.nome);
      menos.disabled = !novos[h.id]; mais.disabled = !livres || v >= HB.MAX; menos.onclick = () => mexer(h.id, -1); mais.onclick = () => mexer(h.id, 1);
      cab.append(el('h3', '', h.nome), el('b', 'hab-num', `${v}/${HB.MAX}`), menos, mais);
      const barra = el('div', 'hab-barra'); for (let i = 1; i <= HB.MAX; i++) barra.append(el('i', (i <= nat ? 'nat' : i <= v ? 'cheio' : '') + (HB.MARCOS.includes(i) ? ' marco' : '')));
      const ul = el('ul'); h.marcos.forEach((t, i) => { const li = el('li', v >= HB.MARCOS[i] ? 'tem' : ''), [n, ...r] = t.split(': '); li.append(el('span', '', String(HB.MARCOS[i])), el('b', '', n + '. '), document.createTextNode(r.join(': ').replace(/^./, (x) => x.toUpperCase()))); ul.append(li); });
      d.append(cab, barra, el('p', 'hab-faz', v ? h.faz(v) : 'Nenhum ponto ainda.'), ul); L.append(d);
    });
    $('hab-auto').disabled = !livres;
    if (foco) { const b = L.querySelector(`[data-h="${foco}${lado > 0 ? '+' : '-'}"]`), o = b && !b.disabled ? b : L.querySelector(`[data-h="${foco}${lado > 0 ? '-' : '+'}"]`); if (o) VA.controles.refocar(o); }
  };
  HB.distribuir = function () { const est = VA.estado, antes = Object.assign({}, est.pontos); if (!HB.livres()) return; HB.sugerir(est); for (const k in est.pontos) novos[k] = (novos[k] || 0) + est.pontos[k] - (antes[k] || 0); VA.sfx('nivel'); HB.aplicar(); VA.salvar(); HB.desenhar(); };
  window.addEventListener('DOMContentLoaded', () => {
    if ($('hab-auto')) $('hab-auto').onclick = HB.distribuir;
    if ($('pontos-hud')) $('pontos-hud').onclick = (e) => { e.stopPropagation(); if (!VA.ui.ocupado) HB.abrir(); };
  });
})();
