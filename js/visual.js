// VANAE — personalização: o que o herói veste. A janela só abre no armário do quarto dele e na loja de roupa de Tryburg (balcão e provador).
// É só aparência: não muda vida, dano nem defesa.
// PEÇA NOVA: 1) o desenho entra em PECAS (js/bonecos.js) ou em js/bonecos-elenco.js; 2) uma linha em ITENS, aqui embaixo.
//   lugar: um de LUGARES · de: quais heróis podem usar (sem isso, todos) · padrao: de quais heróis já faz parte
//   preco: vende na loja de roupa (sem preço, todo mundo já tem)
//   item: só aparece com este item (VA.ITENS) no inventário; foi para o baú, sai do corpo; voltou, aparece de novo
//   premio: não se compra, ganha-se. É a função que diz se já ganhou · como: o que falta fazer (aparece na loja)
//   muda: o que troca no boneco quando a peça está em uso · mudaDe: o mesmo, só para um herói
// No save: est.visual = { templario: { capa: 'nada', cabeca: 'alpha_teste' } } e est.roupas = ['capa_viagem', ...] (as compradas).
(function () {
  const VA = window.VA, { R, linha, obj } = VA.desenho, $ = (id) => document.getElementById(id);
  const HEROIS = ['anao', 'templario', 'barbaro', 'paladina', 'pirata'];
  const LUGARES = { cabeca: 'Cabeça', rosto: 'Rosto', pescoco: 'Pescoço', capa: 'Capa', roupa: 'Roupa', escudo: 'Escudo' };
  // tirar: o que muda no boneco e o nome do cartão. A roupa não sai
  const TIRA = { cabeca: { elmo: 'nenhum' }, rosto: {}, pescoco: {}, capa: { capa: 'nenhuma' }, escudo: { escudo: 'nenhum' } };
  const SEM = { cabeca: { anao: 'Sem elmo', barbaro: 'Sem elmo', paladina: 'Sem tiara', pirata: 'Sem chapéu' }, rosto: 'Sem tapa-olho', pescoco: { anao: 'Sem cachecol', templario: 'Sem cachecol', barbaro: 'Sem cachecol', paladina: 'Sem cachecol', pirata: 'Sem cachecol' }, capa: { barbaro: 'Sem pele' }, escudo: 'Sem escudo' };
  const semNome = (l, c) => (typeof SEM[l] === 'string' ? SEM[l] : SEM[l][c]) || 'Sem capa';

  // ---------- ícones (16 x 16) ----------
  const capa = (p, cruz) => (g) => { for (let y = 3; y < 14; y++) { const l = 3 + Math.round((y - 3) * 0.32); R(g, p[1], 8 - l, y, l * 2, 1); R(g, p[0], 8 - l, y, 2, 1); R(g, p[2], 6 + l, y, 2, 1); } R(g, p[0], 4, 2, 8, 2); R(g, '#ffd24c', 7, 2, 2, 2); if (cruz) { R(g, cruz, 7, 6, 2, 6); R(g, cruz, 5, 8, 6, 2); } [4, 8, 11].forEach((x) => g.clearRect(x, 13, 1, 1)); };
  const ICONES = {
    escudo: (g) => VA.iconesArte.escudo(g),
    sombreiro: (g) => { const p = ['#f8dc88', '#dcb050', '#a87c30']; R(g, p[1], 6, 2, 4, 2); R(g, p[0], 6, 2, 2, 1); R(g, p[1], 5, 4, 6, 3); R(g, p[0], 5, 4, 2, 3); R(g, p[2], 10, 4, 1, 3); [5, 7, 9].forEach((x) => { R(g, '#e8443c', x, 7); R(g, '#fff6e0', x + 1, 7); }); R(g, '#3c9c54', 5, 8, 6, 1); R(g, p[1], 1, 9, 14, 2); R(g, p[0], 1, 8, 1, 2); R(g, p[2], 14, 8, 1, 2); for (let x = 1; x < 15; x++) R(g, ['#e8443c', '#ffd24c', '#3c9c54'][x % 3], x, 11); R(g, p[2], 3, 12, 10, 1); },
    nada: (g) => { linha(g, 4, 4, 11, 11, '#8a7680'); linha(g, 11, 4, 4, 11, '#8a7680'); },
  };

  const PALHA = ['#f8dc88', '#dcb050', '#a87c30', '#74521c'], VERDE = ['#6aa468', '#487c4c', '#305638', '#1e3826'], BRANCA = ['#ffffff', '#f0e8dc', '#ccc0b4', '#988c88'], CLA = ['#5a8ad8', '#3c64b0', '#2a4680', '#1a2c54'];
  const ESCURA = ['#5c5480', '#352f50', '#221d36', '#141022'], MAR = ['#4a6ab0', '#34508c', '#243a68', '#162444'];
  const BRASA = ['#a8a0ac', '#746c7c', '#4c4656', '#2c2834'], AURORA = ['#ffe4d8', '#f0b4a8', '#c07c80', '#804c5c'], NEVE = ['#f4fcff', '#b8dcec', '#7cacc8', '#4c7894'], FUNDO = ['#4cb0a8', '#2c7c80', '#1e545c', '#123840'], CRISTAL = ['#c8fff8', '#6cdcd8', '#3c9cac', '#24607c'];
  const daHistoria = (id) => (f) => !!f['hp_' + id];
  const ITENS = {
    // cabeça
    alpha_teste: { nome: 'Alpha Teste', lugar: 'cabeca', icone: ICONES.sombreiro, muda: { elmo: 'sombreiro', cores: { elmo: PALHA } }, desc: 'Um chapéu mexicano. Presente para quem jogou VANAE durante os testes.' },
    chapeu_palha: { nome: 'Chapéu de Palha', lugar: 'cabeca', preco: 40, muda: { elmo: 'palha', cores: { elmo: PALHA, enfeite: '#c8445a' } }, desc: 'Leve e fresco. Bom para um dia de sol.' },
    capuz_lobo: { nome: 'Capuz de Lobo', lugar: 'cabeca', de: ['barbaro'], preco: 140, muda: { elmo: 'lobo', cores: { elmo: ['#b8bcc8', '#888ea0', '#5e6478', '#3c4052'], enfeite: ['#ffd24c', '#c08890', '#1c1626', '#fff8e8'] } }, desc: 'Um capuz com orelhas e dentes. O Ragnar diz que o lobo se rendeu.' },
    bandana: { nome: 'Bandana Vermelha', lugar: 'cabeca', de: ['pirata'], preco: 60, muda: { elmo: 'bandana', cores: { elmo: ['#ec5a50', '#c03038', '#8a1e30', '#581224'], enfeite: ['#fff6e0', '#fff6e0', '#e4dccc', '#bcb09c'] } }, desc: 'Um lenço vermelho com um nó atrás. Não voa com o vento.' },
    gorro_boneco: { nome: 'Gorro do Boneco', lugar: 'cabeca', premio: (f) => !!f.bonecoFeito, como: 'Ajude a Mila, em Porto Cinza', muda: { elmo: 'gorro', cores: { elmo: ['#6ca0ec', '#4474c8', '#2e5096', '#1c3468'], enfeite: ['#ffffff', '#ffffff', '#dce8f4', '#a8bcd0'] } }, desc: 'Azul, com pompom branco. O General Nariz tem um igual.' },
    boina_carteiro: { nome: 'Boina de Carteiro', lugar: 'cabeca', premio: (f) => f.q_cartas >= 2, como: 'Ajude o Baltazar, em Chronos', muda: { elmo: 'boina', cores: { elmo: ['#5a8cd0', '#2c5a9a', '#1e4074', '#12284c'], enfeite: ['#fdeaa0', '#f0c454', '#c08a30', '#7a4a1c'] } }, desc: 'Azul, com um botão dourado. Com ela, todo cachorro late para você.' },
    chapeu_capita: { nome: 'Chapéu da Capitã', lugar: 'cabeca', premio: (f) => f.q_garrafas >= 2, como: 'Ajude a Dolores, na Ilha dos Náufragos', muda: { elmo: 'tricornio', cores: { elmo: ['#4a6ab0', '#2c4480', '#1c2e5c', '#101c3c'], enfeite: ['#fdeaa0', '#f0c454', '#c08a30', '#7a4a1c'] } }, desc: 'Azul, com a borda dourada. Foi da Dolores por vinte anos de mar.' },
    coroa_flores6: { nome: 'Coroa de Flores', lugar: 'cabeca', premio: (f) => f.q_flor6 >= 3, como: 'Termine a missão Flores sem nome', muda: { elmo: 'flores', cores: { elmo: ['#ffc8dc', '#f884b4', '#dc4c90', '#7c2454'], enfeite: ['#dcf4b0', '#8ccc68', '#4c9450', '#24543c'] } }, desc: 'Flor-do-fogo trançada num galho fino. Ela só nasce onde já queimou.' },
    boina_pintor: { nome: 'Boina de Pintor', lugar: 'cabeca', premio: (f) => f.q_gato5 >= 3, como: 'Ajude a Amália, em Abadir', muda: { elmo: 'boina', cores: { elmo: ['#ec6a6a', '#c43c48', '#8e2438', '#5a1428'], enfeite: ['#fff4b0', '#face3e', '#d0942a', '#7a4a1c'] } }, desc: 'Vermelha, com um pingo amarelo. O pingo não sai. Já tentaram.' },
    chapeu_fundo: { nome: 'Chapéu do Fundo', lugar: 'cabeca', de: ['pirata'], premio: daHistoria('pirata'), como: 'Termine a história do Jack', muda: { cores: { elmo: FUNDO, enfeite: ['#ffffff', '#f4ead0', '#d0c09c', '#948466'] } }, desc: 'Passou cem anos debaixo da água e ficou verde. O Jack diz que melhorou.' },
    elmo_cristal: { nome: 'Elmo de Cristal', lugar: 'cabeca', de: ['anao'], premio: daHistoria('anao'), como: 'Termine a história do Tokinho', muda: { cores: { elmo: CRISTAL, enfeite: ['#e4d4ff', '#b494ec', '#8460c8', '#5a3c98'] } }, desc: 'Feito com pedras da mina que canta. Se bater nele, ele responde.' },
    // pescoço
    cachecol_pipo: { nome: 'Cachecol do Pipo', lugar: 'pescoco', premio: (f) => f.q_pipo >= 3, como: 'Ajude a Rosa, em Riverwood', muda: { pescoco: 'cachecol' }, desc: 'Vermelho e branco, feito pela Rosa. Ainda tem pelo do Totó.' },
    // rosto
    tapa_olho: { nome: 'Tapa-olho', lugar: 'rosto', de: ['pirata'], preco: 40, muda: { rosto: 'tapaolho' }, desc: 'O Jack enxerga bem dos dois olhos. É só pelo estilo.' },
    // capa
    capa_cavaleiro: { nome: 'Capa Vermelha', lugar: 'capa', de: ['templario'], padrao: ['templario'], icone: capa(['#e8524a', '#bc2c38', '#861c30'], '#fff6e0'), muda: {}, desc: 'A capa da ordem do Thomas, com a cruz branca nas costas.' },
    capa_azul: { nome: 'Capa Azul', lugar: 'capa', de: ['paladina'], padrao: ['paladina'], icone: capa(['#4a78c8', '#34589c', '#243e74']), muda: {}, desc: 'A capa que a Celeste usa desde que virou paladina.' },
    pele_urso: { nome: 'Pele de Urso', lugar: 'capa', de: ['barbaro'], padrao: ['barbaro'], icone: capa(['#a8805a', '#80583a', '#5c3c26']), muda: {}, desc: 'Quente e pesada. Veio do norte com o Ragnar.' },
    capa_sol: { nome: 'Capa do Sol', lugar: 'capa', de: ['paladina'], preco: 150, icone: capa(BRANCA, '#f0c048'), muda: { capa: 'sol', cores: { capa: BRANCA } }, desc: 'Branca, com a barra dourada e um sol nas costas.' },
    capa_cla: { nome: 'Capa do Clã', lugar: 'capa', de: ['anao'], preco: 150, icone: capa(CLA, '#f0c048'), muda: { capa: 'cla', cores: { capa: CLA } }, desc: 'Azul, com a marca do clã do Tokinho em dourado.' },
    capa_viagem: { nome: 'Capa de Viagem', lugar: 'capa', preco: 90, icone: capa(VERDE), muda: { capa: 'viagem', cores: { capa: VERDE } }, mudaDe: { anao: { capa: 'viagemAnao' } }, desc: 'Uma capa verde e simples. Aguenta chuva, poeira e estrada.' },
    capa_brasa: { nome: 'Capa de Cinza', lugar: 'capa', de: ['templario'], premio: daHistoria('templario'), como: 'Termine a história do Thomas', icone: capa(BRASA, '#ff9a3c'), muda: { cores: { capa: BRASA, escudo: ['#ffc070', '#ff9a3c', '#c0303a', '#a8b0c8', '#6a7090', '#6a4224'] } }, desc: 'Cinza como o mosteiro, com a cruz da cor da brasa. Ela não queima mais.' },
    pele_gelo: { nome: 'Pele de Gelo', lugar: 'capa', de: ['barbaro'], premio: daHistoria('barbaro'), como: 'Termine a história do Ragnar', icone: capa(NEVE), muda: { cores: { capa: NEVE, ombro: NEVE, enfeite: NEVE } }, desc: 'Pelo claro que o Drengr trocou no inverno. É a pele mais quente do norte.' },
    // roupa
    armadura_aurora: { nome: 'Armadura da Aurora', lugar: 'roupa', de: ['paladina'], premio: daHistoria('paladina'), como: 'Termine a história da Celeste', muda: { cores: { roupa: AURORA, ombro: AURORA, bota: AURORA, detalhe: '#f0c048' } }, desc: 'Da cor do céu quando a luz voltou para a vila.' },
    armadura_escura: { nome: 'Armadura Escura', lugar: 'roupa', de: ['templario'], preco: 180, muda: { cores: { roupa: ESCURA, ombro: ESCURA, bota: ESCURA, manga: ['#4a4268', '#2c2742', '#1e1a30', '#120f1e'], detalhe: 'ouro' } }, desc: 'A mesma armadura, pintada de escuro. A Zulmira jura que não sai na chuva.' },
    armadura_dourada: { nome: 'Armadura Dourada', lugar: 'roupa', de: ['paladina'], preco: 180, muda: { cores: { roupa: 'ouro', ombro: 'ouro', bota: ['#fff0a0', '#f0c048', '#b8842a', '#7a5018'] } }, desc: 'Brilha de longe. O Troy se olha nela.' },
    tunica_verde: { nome: 'Túnica Verde', lugar: 'roupa', de: ['anao'], preco: 120, muda: { cores: { roupa: ['#6cac5c', '#4a8446', '#326034', '#1e3e24'], manga: ['#f0dcb0', '#d0b484', '#a48658', '#6e5636'] } }, desc: 'Pano grosso, bom para a mina e para a taverna.' },
    colete_couro: { nome: 'Colete de Couro', lugar: 'roupa', de: ['barbaro'], preco: 120, muda: { corpo: 'colete', cores: { roupa: ['#b47a44', '#8e5a30', '#6a3f20', '#482812'], detalhe: ['#fff6e4', '#e4d8c0', '#bcae94', '#8c8068'] } }, desc: 'Para os dias em que até o Ragnar sente frio.' },
    casaco_azul: { nome: 'Casaco Azul', lugar: 'roupa', de: ['pirata'], preco: 150, muda: { cores: { roupa: MAR, manga: MAR, ombro: MAR } }, desc: 'Azul de capitão. Os botões são quase de ouro.' },
    // escudo
    escudo_cruz: { nome: 'Escudo da Cruz', lugar: 'escudo', de: ['templario', 'paladina'], padrao: ['templario'], item: 'escudo', icone: ICONES.escudo, muda: { escudo: 'cruz' }, desc: 'O escudo com a cruz vermelha. Só dá para usar com ele no inventário.' },
  };

  const V = (VA.visual = { ITENS, LUGARES, aberto: false });
  const pode = (it, c) => !it.de || it.de.includes(c);
  const noLugar = (c, lugar) => Object.keys(ITENS).filter((id) => ITENS[id].lugar === lugar && pode(ITENS[id], c));
  // como o herói nasce em cada lugar: uma peça, 'nada' ou null (o elmo ou a roupa dele, que não são peças da lista)
  const deSempre = (c, lugar) => noLugar(c, lugar).find((id) => (ITENS[id].padrao || []).includes(c)) || (lugar !== 'cabeca' && lugar !== 'roupa' && noLugar(c, lugar).length ? 'nada' : null);
  // tem o item que a peça pede? (save sem inventário ainda: vale o que o herói ganha no começo)
  const temItem = (est, id) => { const i = (ITENS[id] || {}).item; return !i || (Array.isArray(est.inv) ? est.inv.some((s) => s && s.id === i) : (VA.INICIAIS[est.classe] || []).some((x) => x[0] === i)); };
  V.comprou = (est, id) => { const i = ITENS[id] || {}; return i.premio ? !!i.premio(((est.principal || est).flags) || {}) : !i.preco || (est.roupas || []).includes(id); };
  // o que o herói está usando neste lugar: o nome de uma peça, 'nada' ou null (o visual de sempre, como o elmo do Tokinho)
  V.usando = function (est, lugar) {
    const c = est.classe, s = ((est.visual || {})[c] || {})[lugar], v = (s === 'nada' && TIRA[lugar]) || (ITENS[s] && ITENS[s].lugar === lugar && pode(ITENS[s], c) && V.comprou(est, s)) ? s : deSempre(c, lugar);
    return temItem(est, v) ? v : 'nada';
  };
  // junta o que cada peça troca no boneco. prova: { lugar, id } experimenta uma peça sem vestir de verdade
  function mudancas(est, prova) {
    const m = {}, c = est.classe;
    for (const lugar in LUGARES) {
      const v = prova && prova.lugar === lugar ? prova.id : V.usando(est, lugar), it = ITENS[v];
      const d = v === deSempre(c, lugar) ? {} : v === 'nada' ? TIRA[lugar] : it ? { ...it.muda, ...((it.mudaDe || {})[c] || {}) } : {};
      Object.assign(m, d, d.cores ? { cores: { ...m.cores, ...d.cores } } : null);
    }
    return m;
  }

  // veste o herói do save e devolve os outros ao visual de sempre; só redesenha quem mudou
  const feito = {};
  V.aplicar = function (est) {
    HEROIS.forEach((id) => { const m = est && est.classe === id ? mudancas(est) : {}, k = JSON.stringify(m); if ((feito[id] || '{}') === k) return; feito[id] = k; VA.bonecos.vestir(id, m); });
  };
  // o inventário mudou: a peça que depende de um item aparece ou some
  V.conferir = function () { if (VA.estado) V.aplicar(VA.estado); };
  V.por = function (lugar, id) {
    const est = VA.estado, c = est.classe, meu = { ...((est.visual || {})[c] || {}) };
    if (id === deSempre(c, lugar)) delete meu[lugar]; else meu[lugar] = id;
    est.visual = { ...est.visual, [c]: meu };
    V.aplicar(est); VA.sfx(id && id !== 'nada' ? 'item' : 'slot'); VA.salvar(); V.render();
  };

  // ---------- a janela ----------
  let lado = 0, andando = false, loja = false, prova = null, folhaProva = null, aoFechar = null;
  const VOLTA = [0, 1, 3, 2]; // frente, esquerda, costas, direita (linhas da folha)
  // figurinha da peça: o desenho próprio ou o herói vestindo ela (a cabeça ou o tronco)
  const figuras = {};
  function figura(c, lugar, id) {
    const k = c + lugar + id; if (figuras[k]) return figuras[k];
    const it = ITENS[id]; if (id === 'nada' && lugar !== 'cabeca') return (figuras[k] = obj(16, 16, ICONES.nada)); if (it && it.icone) return (figuras[k] = obj(16, 16, it.icone));
    const m = it ? { ...it.muda, ...((it.mudaDe || {})[c] || {}) } : id === 'nada' ? TIRA[lugar] : {}, f = VA.bonecos.montar(c, m), elmo = (VA.bonecos.PECAS.elmo[m.elmo || VA.bonecos.BONECOS[c].elmo] || {}).frente || [], cv = document.createElement('canvas');
    const y = lugar === 'roupa' ? 13 : (c === 'anao' ? 5 : 4) - Math.max(0, elmo.length - 6); cv.width = cv.height = 16; cv.getContext('2d').drawImage(f, (f.width / (f.width / 30) - 16) / 2, Math.max(0, y), 16, 16, 0, 0, 16, 16); return (figuras[k] = cv);
  }
  V.figura = figura;
  const ORIGINAL = { cabeca: { anao: 'Elmo do Tokinho', barbaro: 'Elmo do Ragnar', paladina: 'Tiara', pirata: 'Chapéu de Capitão', templario: 'Sem chapéu' }, roupa: { anao: 'Túnica de Couro', barbaro: 'Peito de Fora', paladina: 'Armadura de Prata', pirata: 'Casaco Vermelho', templario: 'Armadura de Ferro' } };

  function pintar() {
    const cv = $('vis-retrato'), c = VA.estado.classe, m = VA.dims(c), src = folhaProva || VA.arte.chars[c], z = innerHeight <= 520 ? 5 : 8;
    const col = andando ? m.colAndar + (Math.floor(performance.now() / 110) % m.andar) : 0;
    if (cv.width !== m.fw || cv.height !== m.fh) { cv.width = m.fw; cv.height = m.fh; }
    cv.style.width = m.fw * z + 'px'; cv.style.height = m.fh * z + 'px';
    const g = cv.getContext('2d'); g.clearRect(0, 0, m.fw, m.fh); g.drawImage(src, col * m.fw, VOLTA[lado] * m.fh, m.fw, m.fh, 0, 0, m.fw, m.fh);
  }
  let rodando = false;
  function animar() { if (!andando || !V.aberto) { rodando = false; return; } pintar(); requestAnimationFrame(animar); }
  const ligar = () => { if (!rodando) { rodando = true; requestAnimationFrame(animar); } };
  const dizer = (t) => { $('vis-desc').textContent = t; };
  const provar = (p) => { prova = p; folhaProva = p ? VA.bonecos.montar(VA.estado.classe, mudancas(VA.estado, p)) : null; };

  function cartao(lugar, id, nome, nota) {
    const est = VA.estado, it = ITENS[id], minha = V.comprou(est, id), falta = !temItem(est, id), usa = V.usando(est, lugar) === id, testa = !!prova && prova.id === id && prova.lugar === lugar, b = document.createElement('button');
    b.className = 'vis-peca' + (usa ? ' sel' : '') + (testa ? ' prova' : '') + (falta ? ' falta' : ''); b.dataset.peca = lugar + ':' + id; b.setAttribute('aria-pressed', usa); if (falta) b.setAttribute('aria-disabled', 'true');
    const t = document.createElement('span'), s = document.createElement('small'), cv = document.createElement('canvas'); t.textContent = nome; s.textContent = usa ? 'Usando' : falta ? 'Não está com você' : minha ? nota : it.premio ? (testa ? 'Provando · ' : '') + 'Ainda não ganhou' : (testa ? 'Provando · ' : '') + it.preco + ' de ouro'; t.append(s);
    cv.width = cv.height = 16; cv.getContext('2d').drawImage(figura(est.classe, lugar, id), 0, 0); b.append(cv, t);
    const texto = falta ? `Você precisa do item ${VA.ITENS[it.item].nome} no inventário para usar. Veja se ele está no baú.` : it && !minha && it.premio ? it.como + ' para ganhar esta peça.' : it ? it.desc : id === 'nada' ? 'Tira esta peça do seu herói.' : 'O jeito que o seu herói sempre usou.';
    b.onmouseenter = b.onfocus = () => dizer(texto);
    b.onclick = () => {
      if (falta) { VA.sfx('negado'); dizer(texto); return; }
      if (!minha) { provar(testa ? null : { lugar, id }); VA.sfx('slot'); V.render(); } else { if (usa && !prova) return; provar(null); if (usa) V.render(); else V.por(lugar, id); }
      const novo = document.querySelector(`.vis-peca[data-peca="${b.dataset.peca}"]`); if (novo) { novo.focus({ preventScroll: true }); VA.controles.refocar(novo); } dizer(texto);
    };
    return b;
  }

  V.render = function () {
    if (!V.aberto) return;
    const est = VA.estado, c = est.classe, cx = $('vis-lugares'), rolou = cx.scrollTop; cx.innerHTML = '';
    $('vis-titulo').textContent = loja ? 'Loja de roupa' : 'Seu armário'; $('vis-nome').textContent = est.nome; $('vis-classe').textContent = VA.CLASSES[c].nome; $('vis-ouro').textContent = est.ouro;
    for (const lugar in LUGARES) {
      const ids = noLugar(c, lugar).filter((id) => loja || V.comprou(est, id)), h = document.createElement('h4'), g = document.createElement('div'), nasce = deSempre(c, lugar);
      if (!ids.length) continue;
      h.textContent = LUGARES[lugar]; g.className = 'vis-grade';
      if (nasce === null) g.append(cartao(lugar, null, ORIGINAL[lugar][c], 'De sempre'));
      ids.forEach((id) => { const it = ITENS[id]; g.append(cartao(lugar, id, it.nome, id === nasce ? 'De sempre' : it.item ? 'Do inventário' : it.premio ? 'Prêmio seu' : it.preco ? 'Sua' : 'Presente')); });
      if (TIRA[lugar] && !(lugar === 'cabeca' && c === 'templario')) g.append(cartao(lugar, 'nada', semNome(lugar, c), 'Tirar'));
      cx.append(h, g);
    }
    cx.scrollTop = rolou;
    const it = prova && ITENS[prova.id], b = $('vis-comprar'), ganha = !!(it && it.premio), falta = it ? it.preco - est.ouro : 0;
    b.classList.toggle('oculto', !loja); b.disabled = !it || ganha || falta > 0; b.textContent = ganha ? 'Esta peça é um prêmio' : !it ? 'Escolha uma peça para provar' : falta > 0 ? `Faltam ${falta} de ouro` : `Comprar por ${it.preco} de ouro`;
    $('vis-dica').classList.toggle('oculto', loja);
    $('vis-andar').textContent = andando ? 'Parar' : 'Andar'; $('vis-padrao').disabled = !Object.keys((est.visual || {})[c] || {}).length;
    pintar(); if (andando) ligar();
  };
  V.comprar = function () {
    const est = VA.estado, p = prova, it = p && ITENS[p.id]; if (!V.aberto || !loja || !it || it.premio || V.comprou(est, p.id)) return;
    if (est.ouro < it.preco) { VA.sfx('negado'); return; }
    est.ouro -= it.preco; est.roupas = [...(est.roupas || []), p.id]; provar(null); V.por(p.lugar, p.id); VA.sfx('moeda'); if (VA.cena) VA.ui.atualizarHud(est, VA.cena.def.nome);
    const novo = document.querySelector(`.vis-peca[data-peca="${p.lugar}:${p.id}"]`); if (novo) { novo.focus({ preventScroll: true }); VA.controles.refocar(novo, true); }
    dizer(`${it.nome} é sua! Você já está usando. Ela também fica no armário do seu quarto.`);
  };
  // naLoja: mostra as peças à venda. No armário, só as que já são do herói
  V.abrir = (naLoja) => new Promise((res) => {
    aoFechar = res; loja = !!naLoja; V.aberto = true; lado = 0; andando = false; provar(null); VA.ui.ocupado = true;
    $('provador').classList.remove('oculto'); VA.sfx('abrir'); $('vis-lugares').scrollTop = 0; V.render(); dizer(loja ? 'Escolha uma peça para provar. Você só paga se comprar.' : 'Escolha uma peça para vestir ou tirar. Muda só a aparência.');
  });
  V.fechar = function () {
    if (!V.aberto) return;
    V.aberto = false; provar(null); $('provador').classList.add('oculto'); VA.sfx('voltar'); VA.ui.ocupado = false; VA.ui.fechouEm = performance.now(); VA.inv.render();
    const r = aoFechar; aoFechar = null; if (r) r();
  };

  window.addEventListener('keydown', (e) => {
    if (!V.aberto) return;
    const k = e.key.toLowerCase(); e.preventDefault(); if (e.repeat && k === 'enter') return;
    if (k === 'escape' || k === 'e' || k === 'tab') V.fechar(); else VA.controles.teclaJanela('provador', k);
  });
  window.addEventListener('DOMContentLoaded', () => {
    const gira = (d) => { lado = (lado + d + 4) % 4; VA.sfx('passar'); pintar(); };
    $('vis-esq').onclick = () => gira(1); $('vis-dir').onclick = () => gira(-1);
    $('vis-andar').onclick = () => { andando = !andando; VA.sfx('passar'); $('vis-andar').textContent = andando ? 'Parar' : 'Andar'; pintar(); if (andando) ligar(); };
    $('vis-padrao').onclick = () => { const est = VA.estado; est.visual = { ...est.visual }; delete est.visual[est.classe]; provar(null); V.aplicar(est); VA.sfx('slot'); VA.salvar(); V.render(); dizer('O seu herói voltou ao visual de sempre.'); };
    $('vis-comprar').onclick = V.comprar; $('vis-fechar').onclick = V.fechar;
    $('provador').addEventListener('mousedown', (e) => { if (e.target.id === 'provador') V.fechar(); });
  });
})();