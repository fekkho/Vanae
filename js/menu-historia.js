// VANAE — aba "História" do menu (Esc): todo o progresso do jogo, uma etapa por vez (Prólogo, Ato I...).
// Cada etapa abre e fecha, e dentro dela ficam os capítulos e o Diário. As histórias de personagem têm a sua própria parte, depois do Prólogo.
// À esquerda a lista; à direita, o que foi escolhido.
//
// ETAPA NOVA: aparece sozinha quando um capítulo dela entra em T.PONTOS (js/testes.js) e em M.CAPITULOS (js/missoes.js).
// PÁGINA NOVA do Diário: diga a etapa em L.PAGINAS[id].etapa ('Ato I', 'Ato II'...). Sem isso, ela vai para o Prólogo.
(function () {
  const VA = window.VA, T = VA.testes, L = VA.lore, M = VA.missoes, $ = (id) => document.getElementById(id);
  const HM = (VA.menuHistoria = {});
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

  // o que ainda não aconteceu fica escondido, para não estragar a surpresa. O dono do jogo vê tudo (volta no tempo por aqui)
  const SEGREDO = '???';
  const heroisAbertos = () => T.dono() || !!VA.estado.flags.prologo;

  const abertos = new Map(); // o que a pessoa abriu ou fechou: 'Prólogo', 'Prólogo/diario'...
  let escolhido = null, capAnterior = -1; // escolhido: ['cap', 3], ['pagina', 'panteao'] ou ['heroi', 'anao']

  function etapas() {
    const { atual } = T.progresso(), lista = [];
    let base = 0;
    T.PONTOS.forEach((cap, ci) => {
      const [chave, resto] = cap.cap.split(': '), [numero, nome] = resto.split(' · ');
      let e = lista.find((x) => x.chave === chave);
      if (!e) { const c = M.CAPITULOS.find((q) => q[0].startsWith(chave)); lista.push((e = { chave, nome: c ? c[0] : chave, caps: [], paginas: [] })); }
      const total = cap.itens.length, feitos = Math.max(0, Math.min(total, atual - base + 1));
      e.caps.push({ ci, numero, nome: feitos || T.dono() ? nome : SEGREDO, itens: cap.itens, base, total, feitos, atual: atual >= base && atual < base + total });
      base += total;
    });
    lista.forEach((e) => { if (!T.dono() && !e.caps.some((c) => c.feitos)) e.nome = `${e.chave} · ${SEGREDO}`; });
    Object.keys(L.PAGINAS).forEach((id) => { const q = L.PAGINAS[id].etapa, e = lista.find((x) => x.chave === q) || lista[0]; e.paginas.push(id); });
    return { lista, atual, total: base };
  }

  function dobra(cls, chave, titulo, nota, aberta, corpo) {
    const d = el('section', cls + (aberta ? ' aberta' : '')), t = el('button', cls + '-topo', titulo), c = el('div', cls + '-corpo');
    t.setAttribute('aria-expanded', aberta); t.append(el('small', /\d/.test(nota) ? '' : 'txt', nota)); c.append(...corpo);
    t.onclick = () => { const a = !d.classList.contains('aberta'); abertos.set(chave, a); d.classList.toggle('aberta', a); t.setAttribute('aria-expanded', a); };
    d.append(t, c); return d;
  }
  function item(tipo, id, nome, nota, cls, notaCls) {
    const b = el('button', 'hs-item ' + (cls || ''), nome); b.dataset.k = tipo + id;
    if (nota) b.append(el('small', notaCls || '', nota));
    b.onclick = () => escolher(tipo, id); return b;
  }

  // com uma história de personagem aberta, o progresso mostrado é o do jogo principal (js/historias.js)
  const doPrincipal = (fn) => (...a) => { const e = VA.estado; if (!e || !e.principal) return fn(...a); VA.estado = e.principal; try { return fn(...a); } finally { VA.estado = e; } };
  HM.desenhar = doPrincipal(() => {
    if (!VA.estado) return;
    T.consertarDiario();
    const { lista, atual, total } = etapas(), tem = L.tem(), pct = Math.round(((atual + 1) / total) * 100);
    const capAgora = lista.flatMap((e) => e.caps).find((c) => c.atual) || lista[0].caps[0];
    // a história andou desde a última vez: mostra o capítulo de agora
    if (!escolhido || capAnterior !== capAgora.ci) { capAnterior = capAgora.ci; escolhido = ['cap', capAgora.ci]; abertos.clear(); }
    $('historia-progresso').innerHTML = `<span>Progresso</span><div class="hp-trilho"><div style="width:${pct}%"></div></div><b>${pct}%</b>`;
    const lado = $('historia-lista'); lado.innerHTML = '';
    lista.forEach((e, n) => {
      const aqui = e.caps.includes(capAgora), feitos = e.caps.reduce((s, c) => s + c.feitos, 0), todos = e.caps.reduce((s, c) => s + c.total, 0);
      const abre = (k, padrao) => (abertos.has(k) ? abertos.get(k) : padrao);
      const caps = e.caps.map((c) => item('cap', c.ci, `${c.numero.replace('Capítulo ', '')}. ${c.nome}`, c.feitos === c.total && !c.atual ? '✓' : c.atual ? 'agora' : '', c.feitos ? '' : 'futuro', c.atual ? 'aqui' : 'ok'));
      const pgs = e.paginas.filter((id) => tem.includes(id)), falta = e.paginas.length - pgs.length;
      const diario = pgs.map((id) => item('pagina', id, L.PAGINAS[id].titulo));
      if (falta) diario.push(el('p', '', falta === 1 ? 'Falta 1 página para achar.' : `Faltam ${falta} páginas para achar.`));
      const partes = [
        dobra('grupo', e.chave + '/caps', 'Capítulos', `${e.caps.filter((c) => c.feitos === c.total).length} de ${e.caps.length}`, abre(e.chave + '/caps', true), caps),
        dobra('grupo', e.chave + '/diario', 'Diário', `${pgs.length} de ${e.paginas.length}`, abre(e.chave + '/diario', false), diario),
      ];
      lado.append(dobra('etapa', e.chave, e.nome, Math.round((feitos / todos) * 100) + '%', abre(e.chave, aqui), partes));
      // depois do Prólogo, na mesma altura dele e dos atos
      if (n === 0) {
        const ms = M.personagens(), prontas = ms.filter((m) => m.feito).length;
        lado.append(dobra('etapa', 'herois', 'Histórias de personagem', ms.length ? `${prontas} de ${M.PERSONAGEM.length}` : 'em breve', abre('herois', false), M.PERSONAGEM.map(([c, nome]) => {
          const m = ms.find((p) => p.heroi === c) || {};
          return item('heroi', c, `${VA.CLASSES[c].curto}: ${heroisAbertos() ? nome : SEGREDO}`, m.feito ? '✓' : m.passo ? 'ativa' : '', m.feito || m.passo ? '' : 'futuro', m.feito ? 'ok' : 'aqui');
        })));
      }
    });
    pagina(lista, atual);
  });

  const escolher = doPrincipal((tipo, id) => { escolhido = [tipo, id]; const { lista, atual } = etapas(); pagina(lista, atual); });

  function pagina(lista, atual) {
    const P = $('historia-pagina'), [tipo, id] = escolhido; P.innerHTML = ''; P.scrollTop = 0;
    document.querySelectorAll('#historia-lista .hs-item').forEach((b) => b.classList.toggle('ativa', b.dataset.k === tipo + id));
    if (tipo === 'pagina') return L.pagina(P, id);
    if (tipo === 'heroi') {
      const c = VA.CLASSES[id], nome = M.PERSONAGEM.find((p) => p[0] === id)[1], m = M.personagens().find((p) => p.heroi === id) || {};
      if (!heroisAbertos()) { P.append(el('small', '', `História de personagem · ${c.nome}`), el('h3', '', SEGREDO), el('p', 'fraco', 'Cada herói tem a sua própria história. Elas começam depois do Prólogo.')); return; }
      const cv = el('canvas', 'hs-rosto'); cv.width = 48; cv.height = 66; VA.ui.desenharRetrato(id, cv);
      P.append(cv, el('small', '', `História de personagem · ${c.nome}`), el('h3', '', nome));
      void m; VA.historias.pagina(P, id); return;
    }
    const e = lista.find((x) => x.caps.some((c) => c.ci === id)), c = e.caps.find((x) => x.ci === id);
    P.append(el('small', '', `${e.nome} · ${c.numero}`), el('h3', '', c.nome === SEGREDO ? 'Capítulo escondido' : c.nome), el('p', 'fraco', T.dono() ? 'Escolha um momento para jogar de novo dali. Herói, nome, ouro e itens continuam. A história, o Diário, a hora e o nível voltam para aquele ponto.' : c.feitos ? 'O que você já viveu neste capítulo.' : 'Você ainda não chegou aqui. Continue a missão principal para descobrir.'));
    if (!T.dono()) { // voltar para um momento é só para o dono do jogo; os outros só veem o que já passou
      c.itens.slice(0, c.feitos).forEach((p, n) => { const agora = c.base + n === atual, d = el('div', 'ponto so-ver ' + (agora ? 'atual' : 'feito')), t = el('span', '', p.nome); t.append(el('small', '', (agora ? 'Você está aqui. ' : '') + p.sub)); d.append(el('i'), t); P.append(d); });
      return;
    }
    c.itens.forEach((p, n) => {
      const i = c.base + n, estado = i < atual ? 'feito' : i === atual ? 'atual' : 'futuro';
      const b = el('button', 'ponto ' + estado), t = el('span', '', p.nome), em = el('em', '', 'Jogar daqui');
      t.append(el('small', '', (estado === 'atual' ? 'Você está aqui. ' : '') + p.sub)); b.append(el('i'), t, em);
      b.onclick = () => {
        if (b.classList.contains('confirma')) return T.irPara(p.id);
        P.querySelectorAll('.confirma').forEach((x) => { x.classList.remove('confirma'); x.querySelector('em').textContent = 'Jogar daqui'; });
        b.classList.add('confirma'); em.textContent = 'Escolha de novo para ir';
      };
      b.onmouseleave = () => { b.classList.remove('confirma'); em.textContent = 'Jogar daqui'; };
      P.append(b);
    });
  }
})();
