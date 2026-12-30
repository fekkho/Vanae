// VANAE — depois do prólogo, o grupo não segue mais o herói: cada um tem um lugar fixo em cada cenário, com uma fala dali.
// Para mudar alguém de lugar, troque os números: [x, y, para onde olha, fala]. O modo Dev mostra o x e o y do herói na tela.
// Cenário fora da lista: vale o que o mapa já faz (a guilda tem os lugares dela). Lista vazia: ninguém entra (o farol é apertado).
(function () {
  const VA = window.VA, H = VA.historia;
  const POSTOS = (VA.POSTOS = {
    // lugares das histórias de personagem: ninguém espera lá
    hp_mosteiro: {}, hp_cripta: {}, hp_verao: {}, hp_solar: {}, hp_capelain: {}, hp_brasa: {}, hp_covil: {}, hp_enseada: {}, hp_rubra: {}, hp_ilhota: {}, hp_morro: {}, hp_veio: {},
    tryburg: {
      templario: [392, 488, 'right', 'Eu achei um mapa do meu velho mosteiro. Vou voltar lá e reconstruir uma parede por vez.'],
      paladina: [300, 420, 'right', 'O rei me chamou pra guarda dele. Eu disse que o Troy vem junto. Ele aceitou.'],
      barbaro: [505, 278, 'down', 'Tem uma praça inteira no norte me esperando. Vou andar até lá. A pé. É assim que profeta faz.'],
      pirata: [722, 392, 'right', 'Comprei um navio. Barato demais. Tem uma caveira vermelha na vela. ...Não faz essa cara.'],
      anao: [630, 560, 'up', 'Vou abrir a mina do meu clã. Devagar. E cantando.'],
    },
    treino: {
      templario: [262, 160, 'left', 'Esse cristal brilha mais desde aquela noite. Ou sou eu que estou olhando melhor.'],
      paladina: [304, 268, 'right', 'Os novatos seguram a lança ao contrário. Todos. Eu também segurava.'],
      barbaro: [54, 150, 'right', 'Esse espantalho me olhou torto.'],
      pirata: [380, 268, 'left', 'Eu não treino. Eu supervisiono.'],
      anao: [72, 272, 'up', 'Quem empilhou essas caixas não entende de caixa.'],
    },
    estrada: {
      templario: [806, 470, 'right', 'Dormimos mal aqui, uma vez. Hoje parece um bom lugar.'],
      paladina: [926, 414, 'down', 'O Troy enterrou alguma coisa neste acampamento. Ele não me conta o quê.'],
      barbaro: [846, 506, 'up', 'Foi aqui que eu lutei com vinte lobos! ...Tá, foram menos.'],
      pirata: [806, 424, 'right', 'Mata fechada, nenhum mar. Se eu sumir, procurem no riacho.'],
      anao: [734, 524, 'right', 'Boa lenha. Bom machado. Eu podia ficar o dia todo aqui.'],
    },
    riverwood: {
      templario: [466, 312, 'left', 'As janelas estão abertas. Era só disso que esta vila precisava.'],
      paladina: [250, 272, 'left', 'As crianças pedem o Troy todo dia. As mães agora também.'],
      barbaro: [352, 330, 'right', 'Contei a história do Alfa três vezes hoje. Na última, ele cuspia fogo.'],
      pirata: [690, 396, 'right', 'O pescador deixou eu remar. Um pouquinho. Perto da margem.'],
      anao: [522, 556, 'up', 'O ferreiro daqui baixou o preço pra mim. Milagre maior que o dos faróis.'],
    },
    toca: {
      templario: [286, 86, 'right', 'O altar apagou. Eu volto às vezes, só para ter certeza.'],
      paladina: [440, 200, 'left', 'O Alfa só estava preso, coitado. Tomara que ele tenha achado uma floresta grande.'],
      barbaro: [404, 104, 'up', 'Bons ossos. Dava uma cadeira.'],
      pirata: [186, 410, 'left', 'Joguei uma moeda na poça. Pedi um navio. Funcionou, mais ou menos.'],
      anao: [228, 268, 'left', 'Toca é caverna. Caverna é comigo. Me deixa aqui um pouco.'],
    },
    lago: {
      templario: [590, 506, 'up', 'A água voltou a ter ondas. Pequenas. Já é alguma coisa.'],
      paladina: [430, 548, 'up', 'O Troy latiu para o próprio reflexo. O reflexo ganhou.'],
      barbaro: [718, 616, 'right', 'Fogueira, barraca e ninguém tentando me afogar. Gostei deste lago.'],
      pirata: [304, 420, 'up', 'Água parada não me engana. Mas o cais é bom para pensar.'],
      anao: [862, 646, 'left', 'Eu fico aqui em cima. Do seco. Onde se respira.'],
    },
    templo: {
      templario: [530, 400, 'up', 'Já olhei esses painéis umas dez vezes. Sempre acho uma coisa nova.'],
      paladina: [390, 400, 'up', 'Cinco luzes em volta dela, neste desenho. Alguém sabia da gente antes da gente.'],
      barbaro: [396, 478, 'right', 'Eu juro que não vou bater no sino. ...Só uma vez?'],
      pirata: [742, 704, 'up', 'Um navio com um círculo vermelho na vela, lá na parede. Eu não gostei nada disso.'],
      anao: [236, 776, 'left', 'Esses espelhos têm trezentos anos e nenhum parafuso solto. Isso é trabalho.'],
    },
    nothing: {
      templario: [500, 388, 'up', 'O Imperador parou de proibir as orações na praça. Uma lei a menos. Faltam muitas.'],
      paladina: [644, 806, 'left', 'A neve é o lugar preferido do Troy. Perdi ele duas vezes, no mesmo monte.'],
      barbaro: [674, 736, 'up', 'Foi aqui que a gente enfrentou o Carrasco. Eu conto para quem passa. E para quem não passa.'],
      pirata: [936, 762, 'right', 'Aquele ali é o meu. A vela veio com caveira. Eu juro que veio assim.'],
      anao: [764, 628, 'right', 'O Elói me mostrou a estrela do meu clã. Parece um martelo. Ele disse que parece uma colher.'],
    },
    observatorio: {
      templario: [92, 272, 'left', 'O mundo é maior do que eu lembrava. Este globo, por exemplo, não cabe no mosteiro.'],
      paladina: [246, 268, 'right', 'O Elói anota tudo. Tem uma página inteira só sobre o Troy.'],
      barbaro: [118, 136, 'up', 'Tantos livros. Li um. Tinha figura.'],
      pirata: [292, 142, 'up', 'Com estas cartas de estrelas, eu chego em qualquer porto. Até nos que me proibiram.'],
      anao: [104, 206, 'left', 'Engrenagem de latão, feita à mão. Se eu desmontar, eu monto de novo. Prometo.'],
    },
    castelo: {
      templario: [140, 134, 'up', 'Vidro colorido num castelo tão sério. Ainda há esperança.'],
      paladina: [360, 134, 'up', 'A guarda daqui fica parada o dia inteiro. O Troy não ia passar no teste.'],
      barbaro: [140, 344, 'right', 'Me pediram para falar baixo. EU ESTOU FALANDO BAIXO.'],
      pirata: [368, 344, 'left', 'Cinco saídas, dois guardas distraídos. Não que eu esteja contando.'],
      anao: [424, 456, 'left', 'Coluna boa. Pedra do norte. Nota oito.'],
    },
    cais: {
      templario: [612, 222, 'left', 'Três faróis acesos. Eu venho aqui de noite só para ver.'],
      paladina: [740, 306, 'left', 'O Troy sabe a hora de cada barco. Ele espera todos.'],
      barbaro: [536, 156, 'right', 'Me ofereceram trabalho carregando caixa. Carreguei todas. Não era para carregar todas.'],
      pirata: [296, 470, 'down', 'Eu aprendi a nadar neste cais. Empurrado. Bons tempos.'],
      anao: [246, 216, 'left', 'Daqui eu vejo o mar inteiro. E ele não me molha. Perfeito.'],
    },
    farol: {},
    adega: {}, // o herói explora sozinho; o grupo chega na hora do chefe (ninho, em js/ato1.js)
  });

  const livre = (est) => !!(est && est.flags && est.flags.prologo);
  Object.keys(POSTOS).forEach((id) => {
    const velho = VA.mapas[id];
    if (!velho) return;
    VA.mapas[id] = (est) => {
      const d = velho(est);
      if (!livre(est)) return d;
      d.grupo = false;
      d.npcs = (d.npcs || []).filter((n) => !VA.CLASSES[n.id]);
      const longe = VA.grupoLonge && VA.grupoLonge(est); // o grupo está viajando: só aparece onde a viagem passa (postosViagem, em js/cap4-mapas.js)
      Object.entries(longe ? (VA.postosViagem && VA.postosViagem(est, id)) || {} : POSTOS[id]).forEach(([c, [x, y, dir]]) => { if (c !== est.classe) d.npcs.push({ id: c, char: c, x, y, dir, fala: 'heroi_' + c }); });
      return d;
    };
  });

  // a fala de cada lugar
  const doLugar = (c) => { const m = VA.cena && VA.cena.mapaId, p = livre(VA.estado) && !(VA.grupoLonge && VA.grupoLonge(VA.estado)) && POSTOS[m] && POSTOS[m][c]; return p ? VA.ui.falar([H.F(c, VA.CLASSES[c].curto, p[3])]) : null; };
  ['falaCap2', 'falaRiverwood'].forEach((k) => { const antes = H[k]; if (antes) H[k] = function (c) { return doLugar(c) || antes.apply(this, arguments); }; });

  // o Troy fica com a Celeste; se você joga com ela, ele continua indo atrás
  VA.postoTroy = function (cena) {
    if (!livre(VA.estado) || !cena.troy || VA.estado.classe === 'paladina') return;
    const c = cena.npcs.find((n) => n.dados && n.dados.id === 'paladina');
    if (!c) { cena.troy.img.destroy(); cena.troy = null; return; }
    const t = cena.troy; t.fixo34 = { x: c.x + (c.dir === 'right' ? -17 : 17), y: c.y + 3 }; t.x = t.fixo34.x; t.y = t.fixo34.y; t.dir = c.dir === 'right' ? 'd' : 'e';
  };
})();
