// VANAE — HISTÓRIAS DE PERSONAGEM (v2.1.0): o motor. Uma história solo por herói, em três partes, opcional.
// Como funciona: ao começar, o jogo "volta no tempo". VA.estado passa a ser o do herói da história, com mochila própria,
// e o seu jogo inteiro (posição, ouro, itens, baús, roupas) fica guardado dentro dele, em VA.estado.principal.
// É um save só: se o jogo fechar no meio, "Continuar" volta para a história, e o principal está lá dentro, intacto.
//   VA.estado.hist      = { id, p, xp }  história em andamento e o passo
//   VA.estado.principal = o save principal inteiro
//   principal.hp[id]    = história pausada (o estado do herói dela)
//   principal.flags.hp_<id> = história terminada
// Conteúdo: historias-cenas.js · mapas: historias-mapas.js · arte e lutas: historias-arte.js · minigames: historias-jogos.js
(function () {
  const VA = window.VA, H = VA.historia, F = H.F, S = VA.cap34, M = VA.missoes, T = VA.testes, L = VA.lutas34;
  const HP = (VA.historias = { lista: {} });
  const ORDEM = (HP.ORDEM = ['templario', 'paladina', 'barbaro', 'pirata', 'anao']);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  HP.ativa = () => (VA.estado && VA.estado.hist) || null;
  HP.principal = () => (VA.estado ? VA.estado.principal || VA.estado : null);
  const flagsP = () => (HP.principal() || {}).flags || {};
  HP.feita = (id) => !!flagsP()['hp_' + id];
  // passo da história neste estado; 99 = visita depois de terminada
  HP.passo = (est, id) => (est.hist && est.hist.id === id ? est.hist.p : 99);
  HP.mapas = {}; // mapa -> história
  HP.registrar = function (id, def) {
    HP.lista[id] = def;
    def.mapas.forEach((m) => { HP.mapas[m] = id; H.MAPAS34.push(m); });
    for (const k in def.acoes) H.falas[`hp_${id}_${k}`] = (cena) => def.acoes[k](cena, HP.passo(VA.estado, id));
  };

  // ==================== o efeito de voltar no tempo ====================
  function tempo(volta, texto) {
    const cv = document.createElement('canvas'), el = document.createElement('div'), t0 = performance.now();
    el.id = 'hp-tempo'; el.style.cssText = 'position:fixed;inset:0;z-index:70;opacity:0;transition:opacity .7s;background:#120c1e;overflow:hidden';
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated'; el.appendChild(cv);
    const p = document.createElement('p'); p.textContent = texto; p.style.cssText = 'position:absolute;left:0;right:0;bottom:16%;margin:0;text-align:center;color:#f4e4b8;font-size:1.5rem;text-shadow:0 2px 0 #1a1020,0 0 10px #1a1020'; el.appendChild(p);
    document.body.appendChild(el);
    const z = Math.max(2, Math.round(innerHeight / 240)), w = (cv.width = Math.ceil(innerWidth / z)), h = (cv.height = Math.ceil(innerHeight / z)), g = cv.getContext('2d'), D = VA.desenho;
    const r = VA.rng(11), grao = Array.from({ length: 120 }, () => [r() * 6.28, r() * Math.hypot(w, h) * 0.6, 0.4 + r(), r()]), cor = volta ? ['#3a2a18', '#8a6430', '#d8a850', '#fbe8b0'] : ['#1c2448', '#4a5ca8', '#8ea4ec', '#e4ecff'];
    let fim = false, sinal = volta ? -1 : 1;
    const quadro = (t) => {
      if (fim) return; const s = (t - t0) / 1000, cx = w >> 1, cy = Math.round(h * 0.44), gira = sinal * (s * 0.5 + s * s * 0.55);
      g.fillStyle = '#120c1e'; g.fillRect(0, 0, w, h);
      grao.forEach(([a, d, v, k]) => { const dd = volta ? (d + s * 60 * v) % (w * 0.6) : Math.abs((d - s * 60 * v) % (w * 0.6)), an = a + gira * 0.4 * v; D.R(g, cor[1 + ((k * 3) | 0)], (cx + Math.cos(an) * dd) | 0, (cy + Math.sin(an) * dd * 0.7) | 0, k > 0.7 ? 2 : 1, 1); });
      const R0 = Math.min(w, h) * 0.3;
      [[1, 2], [0.93, 1], [0.6, 1]].forEach(([k, c]) => { for (let i = 0; i < 300; i++) { const a = (i / 300) * 6.2832; D.R(g, cor[c], Math.round(cx + Math.cos(a) * R0 * k), Math.round(cy + Math.sin(a) * R0 * k)); } });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 - 1.5708; for (let j = 0; j < (i % 3 ? 3 : 7); j++) D.R(g, cor[3], Math.round(cx + Math.cos(a) * (R0 * 0.88 - j)) - (i % 3 ? 0 : 1), Math.round(cy + Math.sin(a) * (R0 * 0.88 - j)), i % 3 ? 1 : 2, 1); }
      [[gira * 5, 0.8, 2], [gira * 0.9, 0.5, 3]].forEach(([a, k, c]) => { const x = Math.round(cx + Math.cos(a - 1.57) * R0 * k), y = Math.round(cy + Math.sin(a - 1.57) * R0 * k); D.linha(g, cx, cy, x, y, cor[c]); D.linha(g, cx + 1, cy, x + 1, y, cor[c]); });
      D.circulo(g, cx, cy, 3, cor[3]); requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro); void el.offsetWidth; el.style.opacity = 1; VA.sfx('passagem'); setTimeout(() => VA.sfx('sino', { vol: 0.4 }), 500); setTimeout(() => VA.sfx('sino', { vol: 0.6 }), 1300);
    return { cheio: VA.esperar(2300), sair: async () => { el.style.opacity = 0; await VA.esperar(720); fim = true; el.remove(); } };
  }

  // ==================== troca de estado ====================
  let trocando = false;
  // "monta" devolve o novo estado. Tudo é gravado de uma vez só, já com o principal dentro.
  async function trocar(monta, volta, texto, depois) {
    if (trocando) return; trocando = true;
    const cena = VA.cena; cena.emCena = true; cena.travado = true; cena.parar(cena.player);
    try {
      VA.salvar(); // guarda a posição de agora
      cena.saindo = true; // daqui em diante a posição não é mais gravada
      const fx = tempo(volta, texto); await fx.cheio;
      const est = monta(); VA.estado = est;
      VA.inv.garantir(est); VA.xp.garantir(est); VA.visual.aplicar(est); if (depois) depois(est);
      VA.ui.chefe(null); VA.salvar();
      VA.cena.scene.restart({ mapa: est.mapa, spawn: null });
      await VA.esperar(1100); if (VA.xp.hud) VA.xp.hud(); VA.ui.atualizarHud(est, VA.cena.def.nome);
      await fx.sair();
    } catch (e) { VA.mostrarErro ? VA.mostrarErro(e, 'histórias') : console.error(e); const o = document.getElementById('hp-tempo'); if (o) o.remove(); VA.cena.saindo = VA.cena.emCena = VA.cena.travado = false; } finally { trocando = false; }
  }
  const semPos = (est) => { delete est.spawnPulo; est.spawnInicial = null; return est; };
  // marcas de quem já terminou o prólogo: o jogo todo reconhece este estado
  const FLAGS = { intro: true, desceu: true, tutorialFeito: true, tutorialTreino: true, noiteNaTaverna: true, nevoa: true, sombras: true, cap1: true, capitulo2: true, c2: 11, cap2: true, capitulo3: true, c3: 9, cap3: true, capitulo4: true, c4: 9, cap4: true, prologo: true, a1: 1 };
  function por(est, id, p) { // coloca o herói no começo de um passo
    const d = HP.lista[id], q = d.passos[p]; est.hist.p = p; est.mapa = q.mapa || d.passos.slice(0, p + 1).reverse().find((x) => x.mapa).mapa;
    const sp = VA.mapas[est.mapa](est).spawns, s = sp[q.spawn] || sp[Object.keys(sp)[0]]; est.x = s.x; est.y = s.y; est.dir = s.dir || 'down'; const h = d.passos.slice(0, p + 1).reverse().find((x) => x.min !== undefined); if (h) est.min = h.min; return est;
  }
  function novoEstado(pr, id, p) {
    const c = VA.CLASSES[id], n = Math.max(10, pr.nivel || 1), pv = c.pv + (n - 1) * VA.PV_NIVEL;
    const est = Object.assign(clone(pr), { nome: c.curto, classe: id, nivel: n, xp: 0, pvMax: pv, pv, ouro: 0, estamina: 100, inv: null, sel: 0, baus: {}, chao: [], perdidos: [], min: 600, dia: 14, forja: {}, flags: { ...FLAGS, troy: id === 'paladina' }, hist: { id, p: 0, xp: 0 }, principal: pr });
    est.pontos = {}; VA.hab.sugerir(est); est.pv = est.pvMax = VA.hab.vidaMax(est); // o herói da história já vem com os pontos no lugar; dá para mexer na aba Habilidades
    delete est.hp; delete est.principal.hist; semPos(est); return por(est, id, p || 0);
  }
  HP.motivo = function () { // por que não dá para começar agora (null = dá)
    const c = VA.cena; if (!VA.jogo || !c || !c.player || !c.player.active || (c.def && c.def.teste)) return 'Abra o jogo primeiro.';
    if (!flagsP().prologo) return 'As histórias de personagem abrem no fim do Prólogo.';
    if (trocando || c.saindo || c.emCena || c.lutando || (c.alvos || []).some((a) => a.inimigo && !a.quebrado && a.pv > 0 && Math.hypot(a.x - c.player.x, a.y - c.player.y) < 320)) return 'Agora não. Espere a luta ou a conversa acabar.';
    return null;
  };
  // começa, continua ou joga de novo a partir de um passo
  HP.entrar = async function (id, passo) {
    const m = HP.motivo(); if (m) { VA.ui.aviso(m); VA.sfx('negado'); return; }
    if (HP.ativa()) await HP.pausar(true); if (HP.ativa()) return;
    const pr = VA.estado, salvo = (pr.hp || {})[id], retoma = salvo && passo === undefined;
    await trocar(() => {
      const base = VA.estado; if (retoma) { const e = clone(base.hp[id]); delete base.hp[id]; e.principal = base; return semPos(e); }
      if (base.hp) delete base.hp[id]; return semPos(novoEstado(base, id, passo || 0));
    }, true, 'Três semanas atrás…', () => { if (!retoma) { VA.inv.dar('pocao_cura', 5); VA.inv.dar('pocao_forte', 2); } });
    const cena = VA.cena; if (!cena || !HP.ativa()) return;
    if (!retoma && !passo) { cena.emCena = cena.travado = true; await VA.ui.cartao('História de ' + VA.CLASSES[id].curto, HP.lista[id].nome); cena.emCena = cena.travado = false; }
    HP.chegou(cena);
  };
  // guarda a história no meio e volta para o jogo principal
  HP.pausar = async function (quieto) {
    const a = HP.ativa(); if (!a) return; const c = VA.cena;
    if (c.emCena || c.lutando || c.saindo) { VA.ui.aviso('Agora não. Espere a luta ou a conversa acabar.'); return; }
    await trocar(() => { const e = VA.estado, pr = e.principal; delete e.principal; pr.hp = pr.hp || {}; pr.hp[a.id] = clone(e); return semPos(pr); }, false, 'De volta ao presente…');
    if (!quieto) { VA.ui.aviso('História pausada. Ela continua de onde parou.'); }
  };
  // terminou: devolve o principal e entrega a recompensa (só na primeira vez)
  HP.terminar = async function () {
    const a = HP.ativa(), id = a.id, d = HP.lista[id], xp = Math.min(400, a.xp || 0); let nova = false, coube = true;
    await VA.ui.cartao('Fim da história de ' + VA.CLASSES[id].curto, d.nome);
    await trocar(() => { const e = VA.estado, pr = e.principal; pr.flags = pr.flags || {}; nova = !pr.flags['hp_' + id]; pr.flags['hp_' + id] = true; if (nova) pr.ouro += 200 + (e.ouro || 0); return semPos(pr); }, false, 'De volta ao presente…', (pr) => {
      if (!nova) return; coube = VA.inv.dar(d.lembranca) !== false;
      if (!coube) { const b = (pr.baus = pr.baus || {})[pr.classe]; const i = b ? b.findIndex((s) => !s) : -1; if (i >= 0) b[i] = { id: d.lembranca, q: 1 }; else pr.flags['hp_deve_' + id] = true; }
    });
    const c = VA.cena;
    if (nova) { VA.ui.aviso('Recompensa: 200 de ouro'); VA.ui.aviso(coube ? 'Recebeu: ' + VA.ITENS[d.lembranca].nome : 'Mochila cheia: a lembrança espera no quadro da guilda ou no seu baú'); VA.ui.aviso('Lugar novo no mapa: ' + d.lugar.nome); VA.xp.ganhar(120 + xp, c); } else VA.ui.aviso('História completa de novo.');
    VA.salvar();
  };

  // ==================== durante a história ====================
  const daHist = () => { const a = HP.ativa(); return a ? HP.lista[a.id] : null; };
  HP.ir = function (p) { // avança para o passo p
    const a = HP.ativa(); if (!a) return; a.p = p; VA.ui.objetivo(H.objetivoAtual()); VA.salvar();
  };
  HP.obj = () => { const a = HP.ativa(), q = a && HP.lista[a.id].passos[a.p]; return q ? (typeof q.obj === 'function' ? q.obj(VA.estado.flags) : q.obj) : null; };
  HP.parte = (id, p) => HP.lista[id].passos[Math.min(p, HP.lista[id].passos.length - 1)].parte;
  // muda de mapa no meio da história, com ou sem tela de parte
  HP.mapa = async function (mapa, spawn, p, titulo, sub) {
    const cena = VA.cena; S.travar(cena, true); if (p !== undefined) VA.estado.hist.p = p; const q = daHist().passos[HP.ativa().p]; if (q.min !== undefined) VA.estado.min = q.min;
    const cam = cena.cameras.main; await new Promise((r) => { cam.once('camerafadeoutcomplete', r); cam.fade(600, 0, 0, 0, true); }); cena.saindo = true;
    const sp = VA.mapas[mapa](VA.estado).spawns[spawn]; Object.assign(VA.estado, { mapa, x: sp.x, y: sp.y, dir: sp.dir }); VA.salvar();
    if (!titulo) { S.irMapa(mapa, spawn); return; }
    HP.segura = true; await VA.ui.cartao(titulo, sub, async () => { S.irMapa(mapa, spawn); await VA.esperar(900); VA.cena.emCena = VA.cena.travado = true; }); HP.segura = false; HP.chegou(VA.cena);
  };
  HP.chegou = async function (cena) {
    const d = daHist(); if (!d || cena.saindo) return; cena.emCena = cena.travado = false; VA.ui.objetivo(H.objetivoAtual()); VA.salvar();
    if (d.entrar) await d.entrar(cena, HP.ativa().p);
  };
  // luta: solta o herói, espera acabar e segura de novo
  HP.lutar = async function (cena, criar, volta) { S.travar(cena, false); await L.lutar(cena, criar, { volta }); S.travar(cena, true); };


  // ---------- ganchos ----------
  const objAntes = H.objetivoCap2; H.objetivoCap2 = () => (HP.ativa() ? HP.obj() : objAntes());
  const entrarAntes = H.aoEntrarCap2;
  H.aoEntrarCap2 = async function (cena) {
    if (HP.mapas[cena.mapaId]) { VA.ui.chefe(null); Object.assign(cena, { lutando: false, luta34: null, levantando34: false, avisos34: [], orbes34: [], protegido34: 0 }); }
    if (HP.ativa()) { if (!trocando && !HP.segura) await HP.chegou(cena); return true; }
    if (HP.mapas[cena.mapaId]) return true;
    for (const id of ORDEM) if (VA.estado.flags['hp_deve_' + id] && VA.inv.dar(HP.lista[id].lembranca)) { delete VA.estado.flags['hp_deve_' + id]; VA.ui.aviso('Recebeu: ' + VA.ITENS[HP.lista[id].lembranca].nome); }
    return entrarAntes(cena);
  };
  const evAntes = H.eventoCap2;
  H.eventoCap2 = function (cena, id) {
    const h = HP.mapas[cena.mapaId]; if (!h) return evAntes(cena, id);
    if (cena.emCena || cena.travado || cena.saindo) return true;
    const p = HP.passo(VA.estado, h);
    if (p === 99) { if (id === 'saida') sairVisita(cena); return true; }
    if (id === 'saida') { if (cena.luta34 || cena.time.now < (cena.semSaida || 0)) return true; cena.semSaida = cena.time.now + 2500; recuar(cena, 'Você ainda tem o que fazer aqui.'); return true; }
    const e = HP.lista[h].eventos; if (e && e[id]) e[id](cena, p); return true;
  };
  async function recuar(cena, t) { const p = cena.player, s = Object.values(cena.def.spawns)[0]; S.travar(cena, true); await VA.ui.falar([t]); const d = Math.hypot(s.x - p.x, s.y - p.y) || 1; await cena.andarAte(p, p.x + ((s.x - p.x) / d) * 26, p.y + ((s.y - p.y) / d) * 26, 70); cena.parar(p); S.travar(cena, false); }
  async function sairVisita(cena) {
    if (cena.time.now < (cena.semSaida || 0)) return; cena.semSaida = cena.time.now + 2000; S.travar(cena, true);
    const v = await VA.ui.falar([{ t: 'O caminho de volta até Tryburg é longo, mas é bonito.', op: [{ t: 'Voltar para Tryburg', v: 1 }, { t: 'Ficar mais um pouco', v: 0 }] }]);
    S.travar(cena, false); if (v === 1) cena.irPara('tryburg', 'guilda_porta'); else recuar(cena, 'Você fica mais um pouco.');
  }
  // sozinho: sem companheiros por perto (cura e mão amiga do grupo ficam de fora)
  const compAntes = H.companheiros; H.companheiros = () => (HP.ativa() ? [] : compAntes());
  const xpAntes = VA.xp.ganhar;
  VA.xp.ganhar = function (q, cena) { const a = HP.ativa(); if (!a) return xpAntes(q, cena); a.xp = (a.xp || 0) + Math.round(q * 0.5); };
  // viagem rápida, pedra e troca de herói ficam para depois
  const PV = VA.pedraVolta, motAntes = PV.motivo, garAntes = PV.garantir;
  PV.motivo = () => (HP.ativa() ? 'Você está numa lembrança. Termine ou pause a história para viajar.' : motAntes());
  PV.garantir = (q) => { if (!HP.ativa()) garAntes(q); };
  window.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('pausa-heroi');
    if (b) b.addEventListener('click', (e) => { if (!HP.ativa()) return; e.stopImmediatePropagation(); e.preventDefault(); VA.sfx('negado'); VA.ui.aviso('Termine ou pause a história antes de trocar de herói.'); }, true);
  });
  const irAntes = T.irPara; T.irPara = function (...a) { if (HP.ativa()) { VA.sfx('negado'); VA.ui.aviso('Termine ou pause a história de personagem primeiro.'); return; } return irAntes.apply(T, a); };

  // ==================== quadro da guilda ====================
  const muralAntes = H.falas.g_mural;
  H.falas.g_mural = async function (cena) {
    const f = VA.estado.flags; if (!f.prologo) return muralAntes(cena);
    const v = await VA.ui.falar([{ t: 'O quadro da guilda. De um lado, as missões. Do outro, cinco papéis com os nomes dos heróis.', op: [{ t: 'Ver as missões', v: 'm' }, { t: 'Histórias de personagem', v: 'h' }, { t: 'Sair', v: 0 }] }]);
    if (v === 'm') return muralAntes(cena); if (v !== 'h') return;
    const op = ORDEM.map((id) => ({ t: `${VA.CLASSES[id].curto}: ${HP.lista[id].nome}${HP.feita(id) ? ' ✔' : (VA.estado.hp || {})[id] ? ' (pausada)' : ''}`, v: id }));
    const id = await VA.ui.falar([{ t: 'Cada papel guarda o que um herói viveu nas três semanas depois da festa. Qual você quer lembrar?', op: [...op, { t: 'Nenhuma agora', v: 0 }] }]); if (!id) return;
    const ok = await VA.ui.falar([HP.lista[id].resumo, { t: `Você vai jogar com ${VA.CLASSES[id].heroi}. Seu herói, sua mochila e sua missão ficam guardados até a volta.`, op: [{ t: HP.feita(id) ? 'Lembrar de novo' : 'Voltar no tempo', v: 1 }, { t: 'Agora não', v: 0 }] }]);
    if (ok === 1) setTimeout(() => { cena.emCena = false; HP.entrar(id); }, 80);
  };

  // ==================== menus ====================
  VA.historiasPersonagem = VA.historiasPersonagem || [];
  VA.historiasPersonagem.push(() => ORDEM.filter((id) => HP.lista[id]).map((id) => {
    const a = HP.ativa(), pr = HP.principal() || {}, s = (pr.hp || {})[id], agora = a && a.id === id, p = agora ? a.p : s ? s.hist.p : null;
    return { heroi: id, passo: agora ? HP.obj() : s ? 'Pausada. Continue pelo quadro da guilda ou pela aba História.' : null, prog: p === null ? '' : `Parte ${HP.parte(id, p)} de 3`, lugar: HP.feita(id) ? 'hp_' + id : null, feito: HP.feita(id) && !agora && !s };
  }));
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const botao = (t, fn) => { const b = el('button', 'm-seguir', t); b.style.cssText = 'margin:8px 8px 0 0;padding:8px 16px;font-size:1rem;width:auto'; b.onclick = fn; return b; };
  const fechaE = (fn) => () => { VA.pausa.alternar(false); setTimeout(fn, 120); };
  // página do herói na aba História (js/menu-historia.js chama)
  HP.pagina = function (P, id) {
    const d = HP.lista[id], a = HP.ativa(), aqui = a && a.id === id, pausada = ((HP.principal() || {}).hp || {})[id], feita = HP.feita(id);
    P.append(el('p', '', d.resumo));
    if (aqui) P.append(el('p', '', 'Agora: ' + HP.obj()), botao('Pausar e voltar ao presente', fechaE(() => HP.pausar())));
    else {
      const m = HP.motivo(); if (m && !/^Agora/.test(m)) { P.append(el('p', 'fraco', m)); return; }
      P.append(botao(pausada ? 'Continuar a história' : feita ? 'Jogar de novo' : 'Voltar no tempo', fechaE(() => HP.entrar(id))));
    }
    P.append(el('p', 'fraco', 'Opcional. Dá para jogar a qualquer momento, parar no meio e voltar. Seu herói, sua mochila e sua missão ficam guardados.' + (feita ? ' O lugar dela já aparece no seu mapa.' : ' Quem termina ganha um lugar novo no mapa.')));
    if (feita) { const u = el('div'); u.append(el('p', 'fraco', 'Jogar a partir de:')); d.partes.forEach((n, i) => u.append(botao(`Parte ${i + 1}: ${n}`, fechaE(() => HP.entrar(id, d.passos.findIndex((q) => q.parte === i + 1)))))); P.append(u); }
  };
  // com a história aberta, a Jornada mostra só ela
  const jornada = M.desenhar;
  M.desenhar = function () {
    const a = HP.ativa(); if (!a) return jornada(); const d = HP.lista[a.id], P = document.getElementById('m-principal'), O = document.getElementById('m-opcionais'); P.innerHTML = O.innerHTML = '';
    const cab = el('div', 'm-cab'); cab.append(el('b', '', 'História de personagem')); P.append(cab, el('h3', '', d.nome), el('small', 'm-cap', `${VA.CLASSES[a.id].curto} · Parte ${HP.parte(a.id, a.p)} de 3: ${d.partes[HP.parte(a.id, a.p) - 1]}`), el('p', 'm-agora', HP.obj()), botao('Pausar e voltar ao presente', fechaE(() => HP.pausar())));
    O.append(el('p', 'm-vazio', 'Você está numa lembrança. A missão principal espera do jeito que você deixou.'));
  };

  // ==================== mapa: só quem terminou vê ====================
  HP.noMapa = function () { ORDEM.forEach((id) => { const l = HP.lista[id].lugar; if (!VA.mapa.LUGARES.some((x) => x.id === 'hp_' + id)) VA.mapa.LUGARES.push(Object.assign({ id: 'hp_' + id, mapas: HP.lista[id].mapas, aberto: (f) => !!f['hp_' + id] }, l)); }); };
})();
