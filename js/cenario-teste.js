// VANAE — cenário de teste (só para o dono: ver VA.testes.dono em testes.js).
// Um gramado vazio com todos os inimigos e personagens parados e um painel para escolher a animação.
// Abre pelo botão em Esc > Dev. Nada do que acontece aqui é gravado no save.
//
// GENTE NOVA aparece sozinha: a lista vem de VA.bonecos.BONECOS (bonecos.js e bonecos-elenco.js).
// INIMIGO NOVO: some uma linha em INIMIGOS, com o que ele sabe fazer, e ponha o id dele numa das FILEIRAS.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const CT = (VA.cenarioTeste = { ativo: false });
  const CHAVE = 'vanae_teste';
  const DIRS = ['down', 'left', 'right', 'up'];
  const LETRA = { down: 'b', up: 'c', left: 'e', right: 'd' };

  const NOMES = {
    anao: 'Tokinho', templario: 'Thomas', barbaro: 'Ragnar', paladina: 'Celeste', pirata: 'Jack', jack: 'Jack (visão)', kreve: 'Kreve', youssef: 'Youssef', maria: 'Maria',
    giovanni: 'Giovanni', breno: 'Breno', leo: 'Leo', guarda: 'Guarda', aldeao1: 'Bruna', aldeao2: 'Morador', aldeao3: 'Morador idoso', aldeao4: 'Rosa', laysa: 'Laysa', nana: 'Nana', pipo: 'Pipo',
    encapuzado: 'Encapuzado', pai: 'Pai', bento: 'Bento', lia: 'Lia', vera: 'Capitã Vera', imperial: 'Soldado', ivo: 'Ivo', olga: 'Dona Olga', mila: 'Mila', eloi: 'Elói',
    nortenho1: 'Nortenho 1', nortenho2: 'Nortenho 2', nortenho3: 'Nortenho 3', aldric: 'Rei Aldric', ferreiro: 'Ferreiro', crianca1: 'Criança 1', crianca2: 'Criança 2', crianca3: 'Criança 3',
    quirino: 'Mestre Quirino', firmina: 'Dona Firmina', teodoro: 'Teodoro', zeca: 'Zeca', padeirok: 'Padeiro de Chronos', baltazar: 'Baltazar', isadora: 'Isadora', youssefj: 'Youssef jovem', menina: 'Menina', dagmar: 'Dagmar', toco: 'Toco', horacio: 'Seu Horácio', nair: 'Nair', caju: 'Caju', filo: 'Dona Filó', dolores: 'Dolores', aristeu: 'Aristeu', trovoa: 'Capitã Trovoa', zared: 'Zared', v_padeira: 'Padeira', v_profa: 'Professora', v_ferreiro: 'Ferreiro', v_avo: 'Avó', v_musico: 'Músico', v_crianca: 'Menino do pião', v_mae: 'Mãe', rubina: 'Rubina', rubina_s: 'Rubina sem capuz', amalia: 'Amália', nino: 'Nino', bia: 'Bia', tadeu: 'Tadeu', cida: 'Cida', olavo: 'Olavo', pepa: 'Pepa', bras: 'Brás', pirata1: 'Pirata', pirata2: 'Pirata', feirante: 'Benê', rendeira: 'Dona Linha', lume: 'Luzia',
    mercador: 'Mercador', pescadora: 'Pescadora', menestrel: 'Menestrel', dama: 'Dama', recepcionista: 'Recepção', cozinheiro: 'Cozinheiro', garcom: 'Tessa', juca: 'Juca', cota: 'Dona Cota', abel: 'Seu Abel', ceifeira: 'Marta', lavrador: 'Lavrador', arauto: 'Arauto', isolda: 'Dama Isolda', godo: 'Sir Godofredo', calado: 'Cavaleiro Calado',
    arqueira: 'Arqueira', mago: 'Mago', cavaleira: 'Cavaleira', ladino: 'Ladino',
  };
  // ordem e nome dos botões; cada personagem só mostra os que sabe fazer
  const ACOES = { parado: 'Parado', andar: 'Andar', correr: 'Correr', atacar: 'Atacar', pular: 'Pular', agachar: 'Agachar', agandar: 'Andar agachado', deitar: 'Deitar', uivar: 'Uivar', erguer: 'Preparar golpe', girar: 'Girar machado', corrente: 'Corrente', corte: 'Golpe de lado', magia: 'Golpe de longe', tonto: 'Ficar tonto', ferido: 'Levar dano', joelhos: 'Ajoelhar', surgir: 'Surgir', cair: 'Cair / sumir' };

  // ---------- como cada um se mexe: fn(a, t) recebe o ator e o tempo da animação em ms ----------
  const ciclo = (t, ms, n) => Math.floor(t / ms) % n;
  // toca n quadros e espera antes de repetir; devolve o quadro (o último fica durante a espera)
  const umaVez = (t, ms, n, espera) => Math.min(n - 1, Math.floor((t % (ms * n + espera)) / ms));
  const textura = (a, k) => { if (a.img.scene.textures.exists(k) && a.img.texture.key !== k) a.img.setTexture(k); };
  const conta = (cena, pre) => { let n = 0; while (cena.textures.exists(pre + n)) n++; return n; };

  function bicho(tex, morde) {
    const anim = (nome, ms, espera) => (a, t) => {
      const pre = `${tex}|${LETRA[a.dir]}|${nome}|`, n = conta(a.img.scene, pre) || 1;
      textura(a, pre + (espera === undefined ? ciclo(t, ms, n) : umaVez(t, ms, n, espera)));
    };
    const f = { parado: anim('parado', 260), andar: anim('andar', 90), correr: anim('correr', 60) };
    if (morde) Object.assign(f, { atacar: anim('morder', 100, 500), uivar: anim('uivar', 130, 700), cair: anim('cair', 110, 1200) });
    return f;
  }
  const VT = { down: 'f', left: 'l', right: 'l', up: 'c' };
  const folha3 = (fn) => (a, t) => VA.bichos.pose(a.img, VT[a.dir], fn(t), a.dir === 'left'); // Vigia, Guardião e Afogado
  const sombra = (nome, ms, n, espera, volta) => (a, t) => { const v = VT[a.dir] === 'f' ? '' : VT[a.dir] + '|'; const i = espera === undefined ? ciclo(t, ms, n) : umaVez(t, ms, n, espera); textura(a, `sombra|${v}${nome}|${volta ? n - 1 - i : i}`); };
  const carrasco = (fn) => (a, t) => VA.arte34.quadroCarrasco(a.img, a.dir === 'up' ? 'c' : a.dir === 'down' ? 'f' : 'l', fn(t), a.dir === 'left');
  const RODA = ['down', 'right', 'up', 'left'];

  // inimigos das histórias e dos atos (folha de 7 quadros); os que voam batem as asas mesmo parados
  const comum = (ms, golpe, voa) => ({ parado: voa ? folha3((t) => 1 + ciclo(t, ms, 4)) : folha3(() => 0), andar: folha3((t) => 1 + ciclo(t, ms, 4)), erguer: folha3(() => 5), atacar: folha3((t) => [5, 5, 5, 6, 6, 6, 0][ciclo(t, golpe, 7)]) });

  // chefes com a animação completa (js/chefes-anima.js): as mesmas sequências da luta
  const comoNaLuta = (qual) => (a, t) => VA.chefes.toca(a.img, VT[a.dir], a.dir === 'left', qual, t);
  const doChefe = (tex) => { const f = VA.chefes.FICHA[tex]; return Object.assign({ parado: comoNaLuta('respira'), andar: folha3((t) => 1 + ciclo(t, 170, 4)), erguer: comoNaLuta('ergue'), atacar: comoNaLuta('forte') }, f.corte && { corte: comoNaLuta('corte') }, { magia: comoNaLuta('magia') }, f.corre && { correr: comoNaLuta(f.rola ? 'rola' : 'corre') }, { ferido: comoNaLuta('dor'), tonto: comoNaLuta('tonto') }); };

  // tex: textura · quadro: tem folha de quadros · pes: onde ficam os pés · virar: olha para a direita quando virado
  const INIMIGOS = [
    { id: 'troy', nome: 'Troy', tex: 'troy_0', larg: 44, faz: bicho('troy') },
    { id: 'lobo', nome: 'Lobo', tex: 'lobo_0', larg: 54, faz: bicho('lobo', true) },
    { id: 'lobo_alfa', nome: 'Lobo-Alfa', tex: 'lobo_alfa_0', larg: 60, esc: 1.25, faz: bicho('lobo_alfa', true) },
    { id: 'sombra', nome: 'Sombra', tex: 'sombra', larg: 46, vira: 'left', faz: { parado: sombra('flutua', 130, 8), atacar: sombra('golpe', 90, 5, 500), surgir: sombra('some', 90, 6, 900, true), cair: sombra('some', 80, 6, 700) } },
    { id: 'vigia', nome: 'Vigia de Pedra', tex: 'c3_vigia', quadro: true, pes: 0.92, larg: 54, faz: { parado: folha3(() => 0), andar: folha3((t) => 1 + ciclo(t, 150, 4)), erguer: folha3(() => 5), atacar: folha3((t) => [5, 5, 5, 6, 6, 0][ciclo(t, 200, 6)]) } },
    { id: 'afogado', nome: 'Afogado', tex: 'c4_espectro', quadro: true, pes: 1, larg: 46, faz: { parado: (a, t) => { folha3((u) => 1 + ciclo(u, 170, 4))(a, t); a.img.y = a.y + Math.sin(t / 260) * 3; }, erguer: folha3(() => 5), atacar: folha3((t) => [5, 5, 6, 6, 1, 2, 3, 4][ciclo(t, 130, 8)]) } },
    { id: 'rato', nome: 'Rato da Névoa', tex: 'a1_rato', quadro: true, pes: 0.9, larg: 44, faz: { parado: folha3(() => 0), andar: folha3((t) => 1 + ciclo(t, 85, 4)), erguer: folha3(() => 5), atacar: folha3((t) => [5, 5, 6, 6, 0, 0][ciclo(t, 150, 6)]) } },
    { id: 'rei_ratos', nome: 'Rei dos Ratos', tex: 'a1_rei', quadro: true, pes: 0.93, larg: 96, faz: doChefe('a1_rei') },
    { id: 'guardiao', nome: 'Guardião de Pedra', tex: 'c3_guardiao', quadro: true, pes: 0.94, larg: 100, faz: doChefe('c3_guardiao') },
    { id: 'corvo', nome: 'Corvo de Palha', tex: 'hp_corvo', quadro: true, pes: 0.92, larg: 46, faz: { parado: folha3((t) => 1 + ciclo(t, 150, 4)), erguer: folha3(() => 5), atacar: folha3((t) => [5, 5, 6, 6, 1, 2][ciclo(t, 150, 6)]) } },
    { id: 'saco', nome: 'Saco de Névoa', tex: 'hp_saco', quadro: true, pes: 0.92, larg: 44, faz: { parado: folha3(() => 0), andar: folha3((t) => 1 + ciclo(t, 110, 4)), erguer: folha3(() => 5), atacar: folha3((t) => [5, 5, 6, 6, 0, 0][ciclo(t, 150, 6)]) } },
    { id: 'espantalho', nome: 'O Espantalho', tex: 'hp_espantalho', quadro: true, pes: 0.95, larg: 100, faz: doChefe('hp_espantalho') },
    { id: 'oco', nome: 'Cavaleiro Oco', tex: 'hp_oco', quadro: true, pes: 0.95, larg: 100, faz: doChefe('hp_oco') },
    { id: 'ponteiro', nome: 'Ponteiro Solto', tex: 'hp_ponteiro', quadro: true, pes: 0.92, larg: 42, faz: comum(110, 150) },
    { id: 'cuco', nome: 'Cuco de Névoa', tex: 'hp_cuco', quadro: true, pes: 0.92, larg: 46, faz: comum(110, 150) },
    { id: 'toco', nome: 'Toco Rabugento', tex: 'hp_toco', quadro: true, pes: 0.92, larg: 46, faz: comum(110, 150) },
    { id: 'relojoeiro', nome: 'O Relojoeiro', tex: 'hp_relojoeiro', quadro: true, pes: 0.95, larg: 124, faz: doChefe('hp_relojoeiro') },
    { id: 'dama', nome: 'A Dama na Árvore', tex: 'hp_dama', quadro: true, pes: 0.96, larg: 150, faz: doChefe('hp_dama') },
    { id: 'marujo', nome: 'Marujo Afundado', tex: 'hp_marujo', quadro: true, pes: 0.92, larg: 46, faz: comum(110, 150) },
    { id: 'aguav', nome: 'Água-viva de Névoa', tex: 'hp_aguav', quadro: true, pes: 0.92, larg: 44, faz: comum(110, 150) },
    { id: 'mordedor', nome: 'Baú Mordedor', tex: 'hp_mordedor', quadro: true, pes: 0.92, larg: 48, faz: comum(110, 150) },
    { id: 'mao', nome: 'A Mão do Mar', tex: 'hp_mao', quadro: true, pes: 0.97, larg: 170, faz: doChefe('hp_mao') },
    { id: 'fiapo', nome: 'Fiapo de Névoa', tex: 'hp_fiapo', quadro: true, pes: 0.92, larg: 50, faz: comum(110, 150) },
    { id: 'borrao', nome: 'Borrão', tex: 'hp_borrao', quadro: true, pes: 0.92, larg: 50, faz: comum(110, 150) },
    { id: 'rabisco', nome: 'Rabisco', tex: 'hp_rabisco', quadro: true, pes: 0.92, larg: 62, faz: comum(100, 140) },
    { id: 'moldura', nome: 'Moldura Faminta', tex: 'hp_moldura', quadro: true, pes: 0.92, larg: 48, faz: comum(110, 150) },
    { id: 'os_que_ficaram', nome: 'Os Que Ficaram', tex: 'hp_ficaram', quadro: true, pes: 0.95, larg: 130, faz: doChefe('hp_ficaram') },
    { id: 'zared_pintor', nome: 'Zared, o Pintor', tex: 'hp_zared', quadro: true, pes: 0.95, larg: 110, faz: doChefe('hp_zared') },
    { id: 'cinza', nome: 'Noviço de Cinza', tex: 'hp_cinza', quadro: true, pes: 0.92, larg: 40, faz: comum(110, 150) },
    { id: 'boca', nome: 'Boca da Névoa', tex: 'hp_boca', quadro: true, pes: 0.92, larg: 42, faz: comum(110, 150) },
    { id: 'siri', nome: 'Siri de Casco Duro', tex: 'hp_siri', quadro: true, pes: 0.92, larg: 50, faz: comum(110, 150) },
    { id: 'aranha', nome: 'Aranha de Cristal', tex: 'hp_aranha', quadro: true, pes: 0.92, larg: 50, faz: comum(110, 150) },
    { id: 'sineiro', nome: 'Sineiro de Cinza', tex: 'hp_sineiro', quadro: true, pes: 0.95, larg: 100, faz: doChefe('hp_sineiro') },
    { id: 'fome', nome: 'Fome da Névoa', tex: 'hp_fome', quadro: true, pes: 0.95, larg: 116, faz: doChefe('hp_fome') },
    { id: 'drengr', nome: 'Drengr, o Guardião', tex: 'hp_drengr', quadro: true, pes: 0.95, larg: 120, faz: doChefe('hp_drengr') },
    { id: 'lula', nome: 'Velha do Fundo', tex: 'hp_lula', quadro: true, pes: 0.95, larg: 128, faz: doChefe('hp_lula') },
    { id: 'eco', nome: 'Eco', tex: 'hp_eco', quadro: true, pes: 0.95, larg: 108, faz: doChefe('hp_eco') },
    { id: 'carrasco', nome: 'Carrasco', tex: 'c4_carrasco', quadro: true, pes: () => VA.arte34.CARRASCO.pes, larg: 84, faz: {
      parado: carrasco((t) => ciclo(t, 480, 2)), andar: carrasco((t) => 2 + ciclo(t, 140, 4)), erguer: carrasco((t) => 6 + umaVez(t, 300, 2, 600)), atacar: carrasco((t) => [6, 6, 7, 7, 8, 9, 9, 9, 0, 0][ciclo(t, 130, 10)]),
      girar: (a, t) => { const d = a.dir; a.dir = RODA[ciclo(t, 62, 4)]; carrasco(() => 8)(a, t); a.dir = d; }, corrente: carrasco((t) => 6 + umaVez(t, 300, 2, 700) * 6), ferido: carrasco(() => 10), joelhos: carrasco(() => 11) } },
  ];

  CT.INIMIGOS = INIMIGOS; // o Livro das Criaturas (js/livro.js) usa os mesmos desenhos e animações

  // [altura dos pés no gramado, quem fica ali]; quem ficar fora daqui aparece na última fileira
  const FILEIRAS = [
    [100, ['troy', 'lobo', 'lobo_alfa', 'sombra', 'vigia', 'afogado', 'rato', 'cinza', 'boca', 'marujo']],
    [215, ['corvo', 'saco', 'siri', 'aranha', 'ponteiro', 'cuco', 'toco', 'aguav', 'mordedor', 'carrasco', 'guardiao']],
    [350, ['fiapo', 'borrao', 'rabisco', 'moldura', 'rei_ratos', 'sineiro', 'fome', 'drengr']],
    [495, ['lula', 'eco', 'espantalho', 'oco']],
    [690, ['relojoeiro', 'dama', 'mao', 'zared_pintor', 'os_que_ficaram']],
  ];

  // gente: usa as mesmas animações do jogo
  const DOS_BONECOS = {
    parado: (a) => a.cena.quieto(a.img),
    andar: (a) => { a.img.anims.timeScale = 1; a.img.anims.play(`${a.id}_${a.dir}`, true); },
    correr: (a) => { a.img.anims.timeScale = 1.6; a.img.anims.play(`${a.id}_${a.dir}`, true); },
    atacar: (a, t) => quadro(a, 'g' + VA.DIRS[a.dir] + '_' + [0, 0, 1, 2, 2][Math.min(4, ciclo(t, 90, 10))], t % 900 > 450),
    pular: (a, t) => { const k = (t % 900) / 420; quadro(a, 'pulo' + VA.DIRS[a.dir], k > 1); a.img.y = a.y - (k < 1 ? Math.round(4 * 11 * k * (1 - k)) : 0); },
    agachar: (a) => quadro(a, 'agachar' + VA.DIRS[a.dir]),
    agandar: (a) => { a.img.anims.timeScale = 1; a.img.anims.play(`${a.id}_ag_${a.dir}`, true); },
    deitar: (a) => quadro(a, 'deitado'),
  };
  function quadro(a, nome, descansa) { if (descansa) { a.cena.quieto(a.img); return; } a.img.anims.stop(); a.img.setFrame(nome); }
  function acoesDe(cena, id) {
    const m = VA.dims(id), f = { ...DOS_BONECOS };
    if (!m.golpes) delete f.atacar;
    if (m.colAgachar === undefined) delete f.agachar;
    if (!cena.anims.exists(id + '_ag_down')) delete f.agandar;
    if (m.colDeitado === undefined) delete f.deitar;
    return f;
  }

  // ---------- entrar e sair ----------
  // recarrega a página para não misturar com a história que estava rodando
  CT.abrir = function () {
    if (!VA.testes.dono()) return;
    if (VA.cena && VA.jogo && !CT.ativo) VA.salvar();
    sessionStorage.setItem(CHAVE, '1');
    location.reload();
  };
  CT.sair = function () {
    if (localStorage.getItem(VA.CHAVE_SAVE)) sessionStorage.setItem('vanae_continuar', '1'); // volta para onde estava
    location.reload();
  };
  // main.js chama ao abrir a página; devolve true quando o jogo deve começar no cenário de teste
  CT.preparar = function (save) {
    if (!sessionStorage.getItem(CHAVE)) return false;
    sessionStorage.removeItem(CHAVE);
    if (!VA.testes.dono()) return false;
    CT.ativo = true;
    VA.salvar = () => {}; // daqui em diante nada é gravado
    const c = VA.CLASSES.templario;
    const est = save && save.classe ? JSON.parse(JSON.stringify(save)) : { v: 1, nome: c.curto, classe: 'templario', pv: c.pv, pvMax: c.pv, ouro: c.ouro, nivel: 1, xp: 0, estamina: 100, dia: 1 };
    Object.assign(est, { mapa: 'teste', spawnInicial: 'inicio', x: 0, y: 0, dir: 'down', min: 12 * 60, flags: {} });
    VA.estado = est;
    return true;
  };

  // ---------- o gramado ----------
  const COLS = 10, PASSO_X = 46, PASSO_Y = 54, MARG = 56, Y_GENTE = 760;
  const gente = () => { const lista = Object.keys(VA.bonecos.BONECOS), H = ['templario', 'anao', 'barbaro', 'paladina', 'pirata']; return [...H, ...lista.filter((k) => !H.includes(k))].filter((k) => VA.arte.chars[k]); };
  VA.mapas.teste = function () {
    const W = 34, linhas = Math.ceil(gente().length / COLS), H = Math.ceil((Y_GENTE + linhas * PASSO_Y + 60) / 16);
    const m = VA.pintor.grade(W, H, 'g');
    return {
      nome: 'Cenário de teste', w: W, h: H, chao: VA.pintor.colisao(m), objetos: [], npcs: [], gatilhos: [], escuro: 'externo', semTroy: true, teste: true,
      pintura: { id: 'teste', tela: () => VA.pintor.pintar('teste', m, 'lago') },
      spawns: { inicio: { x: W * 8, y: 140, dir: 'down' } },
    };
  };

  let atores = [], alvo = 'todos', acao = 'parado', lenta = false, nomes = true, girando = false, zoom = 0;

  CT.iniciar = function (cena) {
    atores = [];
    const por = (id, nome, img, x, y, faz, o = {}) => {
      const rot = cena.add.text(x, y + 2, nome, { fontFamily: '"Jersey 10", "Pixelify Sans", monospace', fontSize: '9px', color: '#fff2d0', stroke: '#2a1622', strokeThickness: 2, resolution: 5 }).setOrigin(0.5, 0).setDepth(900010);
      const a = { id, nome, cena, img, x, y, faz, dir: 'down', acao: 'parado', t: Math.random() * 900, rot, esc: o.esc || 1, vira: o.vira, grupo: o.grupo, alto: o.alto || 26, larg: o.larg || 30 };
      img.setDepth(y); atores.push(a);
    };
    // inimigos em fileiras, cada um com o espaço que precisa e a sobra dividida entre eles
    const postos = FILEIRAS.map(([y, ids]) => [y, ids.map((id) => INIMIGOS.find((i) => i.id === id)).filter(Boolean)]), postados = postos.flatMap((f) => f[1]);
    postos[postos.length - 1][1].push(...INIMIGOS.filter((i) => !postados.includes(i)));
    postos.forEach(([y, lista]) => {
      const vao = (cena.W - 24 - lista.reduce((s, i) => s + i.larg, 0)) / lista.length; let x = 12;
      lista.forEach((i) => {
        x += (i.larg + vao) / 2;
        if (cena.textures.exists(i.tex)) {
          const pes = typeof i.pes === 'function' ? i.pes() : i.pes || 1;
          const img = (i.quadro ? cena.add.image(x, y, i.tex, 0) : cena.add.image(x, y, i.tex)).setOrigin(0.5, pes).setScale(i.esc || 1);
          por(i.id, i.nome, img, x, y, i.faz, { esc: i.esc, vira: i.vira, grupo: 'inimigos', alto: img.displayHeight, larg: i.larg });
        } else console.warn('[VANAE] cenário de teste: falta o desenho de', i.nome);
        x += (i.larg + vao) / 2;
      });
    });
    gente().forEach((id, n) => {
      const gx = MARG + (n % COLS) * PASSO_X + ((cena.W - MARG * 2) - (COLS - 1) * PASSO_X) / 2, gy = Y_GENTE + Math.floor(n / COLS) * PASSO_Y, img = cena.criarPersonagem(id, gx, gy, 'down');
      por(INIMIGOS.some((i) => i.id === id) ? 'p_' + id : id, NOMES[id] || id, img, gx, gy, acoesDe(cena, id), { grupo: 'pessoas' });
    });
    CT.marca = cena.add.graphics().setDepth(0.5);
    // tocar num personagem escolhe só ele
    cena.input.on('pointerdown', (p) => {
      const a = atores.filter((o) => Math.abs(p.worldX - o.x) < o.larg / 2 && p.worldY < o.y + 10 && p.worldY > o.y - o.alto).pop();
      if (a) escolher(a.id);
    });
    montarPainel();
    aplicarZoom();
    cena.scale.on('resize', aplicarZoom);
    cena.events.once('shutdown', () => cena.scale.off('resize', aplicarZoom));
  };

  const escolhidos = () => atores.filter((a) => alvo === 'todos' || a.grupo === alvo || a.id === alvo);
  function escolher(id) { alvo = id; const a = escolhidos(); if (a.length === 1) acao = a[0].acao; atualizarPainel(); }
  // o herói vai para a frente de quem foi escolhido no painel, e a câmera vai junto
  function irAte(id) {
    const a = atores.find((o) => o.id === id) || (id === 'todos' ? null : atores.find((o) => o.grupo === id)), p = VA.cena && VA.cena.player; if (!a || !p) return;
    if (p.body && p.body.reset) p.body.reset(a.x, a.y + 34); else p.setPosition(a.x, a.y + 34);
  }
  function mandar(nova) {
    acao = nova;
    escolhidos().forEach((a) => { a.acao = a.faz[nova] ? nova : 'parado'; a.t = 0; });
    atualizarPainel();
  }
  function virar(d) { girando = d === 'girar' ? !girando : false; if (d !== 'girar') escolhidos().forEach((a) => { a.dir = d; }); atualizarPainel(); }

  CT.atualizar = function (cena, dt) {
    VA.estado.min = 12 * 60; VA.estado.pv = VA.estado.pvMax; // sempre meio-dia e sempre inteiro
    if (girando) { CT.giro = (CT.giro || 0) + dt; const d = ['down', 'right', 'up', 'left'][ciclo(CT.giro, 900, 4)]; escolhidos().forEach((a) => { a.dir = d; }); }
    cena.anims.globalTimeScale = lenta ? 0.3 : 1;
    const passo = lenta ? dt * 0.3 : dt;
    for (const a of atores) {
      a.t += passo;
      a.img.y = a.y;
      if (a.grupo === 'inimigos') { a.img.setScale(a.esc); if (a.vira) a.img.setFlipX(a.dir === a.vira); } else a.img.dir = a.dir;
      a.faz[a.acao](a, a.t);
    }
    const g = CT.marca; g.clear();
    if (alvo !== 'todos' && alvo !== 'pessoas' && alvo !== 'inimigos') { const a = escolhidos()[0]; if (a) g.lineStyle(1.5, 0xffd968, 1).strokeEllipse(a.x, a.y - 1, a.larg * 0.8, a.larg * 0.3).fillStyle(0xffd968, 0.2).fillEllipse(a.x, a.y - 1, a.larg * 0.8, a.larg * 0.3); }
  };

  // a câmera pode passar da borda esquerda, para ninguém ficar escondido atrás do painel
  function aplicarZoom() {
    const cena = VA.cena; if (!cena || !cena.player || !cena.player.active) return;
    cena.ajustarZoom();
    const cam = cena.cameras.main, base = cam.zoom, z = Math.max(1, Math.min(8, base + zoom)), vw = cena.scale.width / z, vh = cena.scale.height / z, el = $('painel-teste');
    zoom = z - base; cam.setZoom(z); cam.setBackgroundColor('#48963f');
    const sobra = el && !el.classList.contains('fechado') ? (el.offsetWidth + 20) / z : 0, W = cena.W + sobra, by = Math.min(0, (cena.H - vh) / 2);
    cam.setBounds(-sobra + Math.min(0, (W - vw) / 2), by, Math.max(W, vw), Math.max(cena.H + 60 / z, vh));
  }
  // ---------- painel ----------
  function montarPainel() {
    let el = $('painel-teste');
    if (!el) { el = document.createElement('div'); el.id = 'painel-teste'; document.body.appendChild(el); document.body.classList.add('no-teste'); }
    el.innerHTML = `<header><b>Cenário de teste</b><button data-f="recolher" title="Recolher">–</button></header>
      <div class="pt-corpo">
        <label>Quem<select id="pt-quem"><option value="todos">Todos</option><option value="inimigos">Só inimigos e Troy</option><option value="pessoas">Só pessoas</option>
          <optgroup label="Inimigos e Troy">${atores.filter((a) => a.grupo === 'inimigos').map((a) => `<option value="${a.id}">${a.nome}</option>`).join('')}</optgroup>
          <optgroup label="Pessoas">${atores.filter((a) => a.grupo === 'pessoas').map((a) => `<option value="${a.id}">${a.nome}</option>`).join('')}</optgroup></select></label>
        <small>Ou toque em alguém no gramado</small>
        <div class="pt-grade" id="pt-acoes"></div>
        <small>Olhar para</small>
        <div class="pt-linha">${[['down', '↓', 'Frente'], ['left', '←', 'Esquerda'], ['right', '→', 'Direita'], ['up', '↑', 'Costas'], ['girar', '↻', 'Girar sozinho']].map(([d, s, n]) => `<button data-dir="${d}" title="${n}">${s}</button>`).join('')}</div>
        <small>Ver</small>
        <div class="pt-linha"><button data-f="menos" title="Afastar">−</button><button data-f="mais" title="Aproximar">+</button><button data-f="lenta">Lento</button><button data-f="nomes">Nomes</button></div>
        <button data-f="sair" class="pt-sair">Voltar ao jogo</button>
      </div>`;
    el.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      b.blur(); VA.sfx('passar'); // sem foco: o Espaço continua sendo o pulo
      if (b.dataset.acao) mandar(b.dataset.acao);
      else if (b.dataset.dir) virar(b.dataset.dir);
      else if (b.dataset.f === 'recolher') { el.classList.toggle('fechado'); b.textContent = el.classList.contains('fechado') ? '+' : '–'; aplicarZoom(); }
      else if (b.dataset.f === 'menos' || b.dataset.f === 'mais') { zoom += b.dataset.f === 'mais' ? 1 : -1; aplicarZoom(); }
      else if (b.dataset.f === 'lenta') { lenta = !lenta; atualizarPainel(); }
      else if (b.dataset.f === 'nomes') { nomes = !nomes; atores.forEach((a) => a.rot.setVisible(nomes)); atualizarPainel(); }
      else if (b.dataset.f === 'sair') CT.sair();
    };
    $('pt-quem').onchange = (e) => { escolher(e.target.value); irAte(e.target.value); e.target.blur(); };
    atualizarPainel();
  }
  function atualizarPainel() {
    const el = $('painel-teste'); if (!el) return;
    const lista = escolhidos(), sabe = Object.keys(ACOES).filter((k) => lista.some((a) => a.faz[k]));
    $('pt-quem').value = alvo;
    $('pt-acoes').innerHTML = sabe.map((k) => `<button data-acao="${k}" class="${k === acao ? 'ativa' : ''}">${ACOES[k]}</button>`).join('');
    el.querySelectorAll('[data-dir]').forEach((b) => b.classList.toggle('ativa', b.dataset.dir === 'girar' ? girando : !girando && lista.length > 0 && lista.every((a) => a.dir === b.dataset.dir)));
    el.querySelector('[data-f=lenta]').classList.toggle('ativa', lenta);
    el.querySelector('[data-f=nomes]').classList.toggle('ativa', nomes);
  }
})();
