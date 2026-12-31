# VANAE — o jogo (Alpha v3.2.0)

As notas de cada versão (o que mudou em relação à anterior) ficam na tela inicial: clique em "Notas · Alpha v3.2.0", no canto de baixo.

Fonte do título: Cinzel (`fontes/Cinzel.ttf`, licença livre OFL em `fontes/Cinzel-OFL.txt`).

RPG 2D em pixel art com câmera de cima no estilo Stardew Valley, baseado na campanha VANAE.

## Como jogar
- **Jeito fácil:** dê dois cliques em `index.html` (o Phaser já vem na pasta `lib`; a internet serve só para o login e as fontes).
- **Servidor local (opcional):** no PowerShell, dentro desta pasta: `powershell -ExecutionPolicy Bypass -File servidor.ps1` e abra http://localhost:8137

**Controles:** WASD/setas para mover · Shift para correr · F para interagir e avançar diálogos (Espaço e Enter também avançam) · Espaço para pular · Ctrl ou C para agachar (liga/desliga) · F numa cama para deitar e recuperar PV · Clique para atacar/usar o item · 1-8 ou rodinha para trocar de item · E (ou I/Tab) para o inventário · Esc para o menu · M para o mapa de Vanae

**Controle (Xbox ou PlayStation) e toque:** a lista completa está na aba Controles do menu. O jogo mostra as dicas do último aparelho usado, e os botões de toque aparecem quando a tela é tocada.

**Combate:** sem dados. Encostou, acertou. O dano de cada arma está em `js/itens.js`, e a conta (habilidades, melhoria da Brida, crítico, defesa) em `js/habilidades.js`. Cada herói começa com uma arma de perto e uma de longe (`VA.INICIAIS`). Os espantalhos ficam no Campo de Treinamento, ao lado da taverna (`treino` em `js/mapas.js`): tutorial com o Mestre Hálvar, livro de invocação (criaturas já enfrentadas na história) e cristal de cura. Os baús dos quartos têm 32 espaços (`js/bau.js`), e a Brida, na ferraria de Tryburg, aumenta o do herói para 64, 128 e 256 (`js/bau-melhoria.js`); o dos amigos só abre forçando o cadeado (3 erros = 3 minutos de espera).

Música: `assets/musica/`, as do Prólogo e do Ato I são 13 faixas do RandomMind (OpenGameArt), todas CC0. Para trocar a de um lugar, edite `MUSICAS` em `js/som.js`. Volume na aba "Volume" do menu (começa em 5%).

| Arquivo | Nome original | Onde toca |
|---|---|---|
| `titulo.mp3` | [The Bard's Tale](https://opengameart.org/content/medieval-the-bards-tale) | Tela inicial |
| `taverna.mp3` | [The Old Tower Inn](https://opengameart.org/content/medieval-the-old-tower-inn) | Taverna e quartos |
| `guilda.mp3` | [Minstrel Dance](https://opengameart.org/content/medieval-minstrel-dance) | Guilda, depois do prólogo |
| `tryburg.mp3` | [Market Day](https://opengameart.org/content/medieval-market-day) | Tryburg |
| `riverwood.mp3` | [Harvest Season](https://opengameart.org/content/medieval-harvest-season) | Riverwood |
| `estrada.mp3` | [Exploration](https://opengameart.org/content/medieval-exploration) | Estrada da Floresta |
| `treino.mp3` | [Rejoicing](https://opengameart.org/content/medieval-rejoicing) | Campo de Treinamento |
| `porto-cinza.mp3` | [King's Feast](https://opengameart.org/content/medieval-kings-feast) | Porto Cinza e castelo |
| `noite.mp3` | [Rising Moon](https://opengameart.org/content/fantasy-rising-moon) | Noite, lago, observatório, Toca, luneta e travessia |
| `lamento.mp3` | [Lament for a Warrior's Soul](https://opengameart.org/content/fantasy-lament-for-a-warriors-soul) | Templo, Cais Velho e faróis |
| `batalha.mp3` | [Battle](https://opengameart.org/content/medieval-battle) | Lutas e chefes |
| `vitoria.mp3` | [Victory](https://opengameart.org/content/medieval-victory-theme) | Depois de vencer um chefe (cortada em 6 segundos) |
| `derrota.mp3` | [Defeat](https://opengameart.org/content/medieval-defeat-theme) | Quando o herói desmaia |

O jogo salva sozinho no navegador (a opção "Continuar" aparece na tela inicial).

**Músicas do Ato II** (todas CC0, do OpenGameArt). A cada ato novo, músicas novas; dentro do ato elas se repetem, e a de vitória é sempre a mesma. Para trocar, edite `ATOS` em `js/som.js`.

| Arquivo | Nome original | Onde toca |
|---|---|---|
| `navio.mp3` | [Pirate's Orchestra](https://opengameart.org/content/pirates-orchestra-208), de Dizzy Crow | No navio, de dia |
| `mercado-ilha.mp3` | [Crowded Pub](https://opengameart.org/content/crowded-pub), de Bobjt | Ilha do Mercado |
| `batalha-ato2.mp3` | [Call to Battle](https://opengameart.org/content/call-to-battle), de Eldritch Grim | Lutas |
| `mar-noite.mp3` | [7 seas under the moon](https://opengameart.org/content/7-seas-under-the-moon), de Bobjt | Mar e ilhas, de noite |
| `fundo-do-mar.mp3` | [Eyes of the Ocean](https://opengameart.org/content/eyes-of-the-ocean), de Tsorthan Grove | Cemitério de Navios |
| `mar-calmo.mp3` | [Barque sur le lac](https://opengameart.org/content/barque-sur-le-lac), de Komiku (Loyalty Freak Music) | Praia do Naufrágio e Ilha dos Náufragos |
| `a-toda-vela.mp3` | [Treasure Hunter](https://opengameart.org/content/treasure-hunter), de TAD | Minigames de tela cheia |
| `chefe-mar.mp3` | [Chest of Adventure](https://opengameart.org/content/chest-of-adventure), de Eldritch Grim | Chefe |

## O que já tem
- **Prólogo: A Taverna do Youssef**: o grupo original da mesa — Thomas Berard (templário), Celeste (paladina), Ragnar de Valhalla (bárbaro), Jack Pardal (pirata) e Tokinho (anão) — mora no andar de cima da taverna do velho Youssef, em Tryburg, um quarto para cada um (`js/mapas.js`, mapa `quartos`; móveis em `js/moveis.js`). Você começa no quarto do seu herói e desce a escada; os outros estão nas mesas.
- **Estamina:** correr, pular e golpes corpo a corpo gastam; a barra fica acima dos itens. Depois de conversar com todos, Tryburg fica livre para explorar.
- **Prólogo: Capítulo 1 — A Névoa sobre Tryburg**: ao sair da taverna, uma névoa roxa sobe do rio. Na ponte, quatro Sombras da Névoa atacam (elas batem de volta; se o PV zerar, você acorda na sua cama). Uma delas deixa o Medalhão da Mão Negra, e o Youssef conta a lenda de Vanae.
- **Prólogo: Capítulo 3 — O Templo Afundado** e **Capítulo 4 — O Coração do Mar**: Lago Espelho, templo, Porto Cinza, Cais Velho e o fim do prólogo, com enigmas, chefes e missões secundárias.
- **Ato I: Capítulo 1 — O quadro de avisos**: a guilda passa três pedidos, as pessoas dormem sem acordar e a Adega Funda se abre embaixo da guilda. Chefe: o Rei dos Ratos.
- **Ato I: Capítulo 2 — Os campos que não acordam**: Serpiah, a vila que dorme em pé, o Moinho Velho e o torneio de Evergard. Chefes: o Espantalho e o Cavaleiro Oco. Arquivos: `js/cap2-arte.js` (desenhos), `js/cultura.js` (o que só existe em cada vila), `js/cap2-mapas.js` (mapas), `js/cap2-jogos.js` (minigames), `js/cap2-cenas.js` (cenas) e `js/ato1-cap2.js` (passos e falas curtas).
- **Ato I: Capítulo 3 — A cidade da hora parada**: Chronos, a Torre do Relógio (dois tempos), Yorland e a árvore anciã. Chefes: o Relojoeiro e a Dama na Árvore. Arquivos: `js/cap3-arte.js` (desenhos e lutas), `js/cap3-mapas.js` (mapas), `js/cap3-jogos.js` (minigames), `js/cap3-cenas.js` (cenas) e `js/ato1-cap3.js` (passos e falas curtas).
- **Ato II: Capítulo 4 — Mar aberto**: o navio por dentro, com a cozinha embaixo do convés, a Ilha do Mercado, a Ilha dos Náufragos, o Cemitério de Navios e a praia do outro lado. Chefe: a Mão do Mar. Arquivos: `js/cap4-arte.js` (desenhos e lutas), `js/navio-arte.js` (o navio por dentro), `js/cap4-mapas.js` (mapas), `js/cap4-jogos.js` (minigames), `js/cap4-cenas.js` (cenas) e `js/ato2-cap4.js` (passos, falas curtas e Diário).
- **Ato II: Capítulo 5 — O pintor de Abadir**: o acampamento na Praia do Naufrágio, a estrada de Njark, a vila de Abadir, o Estúdio, três quadros por dentro e o bosque. Chefe: o Zared. Arquivos: `js/cap5-arte.js` (desenhos), `js/cap5-luta.js` (lutas), `js/cap5-mapas.js` (mapas), `js/cap5-jogos.js` (minigames), `js/cap5-cenas.js` (cenas) e `js/ato2-cap5.js` (passos, falas curtas e Diário).
- **Ato II: Capítulo 6 — A terra sem nome**: a Estrada Velha, a vila em ruínas, a Casa Pequena e a clareira. Chefe: Os Que Ficaram. Arquivos: `js/cap6-arte.js` (desenhos), `js/cap6-luta.js` (lutas), `js/cap6-mapas.js` (mapas), `js/cap6-jogos.js` (minigames), `js/cap6-cenas.js` (cenas) e `js/ato2-cap6.js` (passos, falas curtas e Diário).
- **Histórias de personagem**: uma história solo e opcional para cada herói, em três partes, com minigame, chefe e lugares próprios. Abrem na aba História do menu, em qualquer momento. O herói principal fica guardado e volta igual.
- O roteiro antigo (capítulos II a V e o final) está em `VANAE GAME\notas\historia-plano.md`.
- As cenas do futuro (morte do Jack, "O Grito", do `Vanae.docx`) estão guardadas em `js/historia.js` para o final da história.
- 5 classes tiradas das fichas: Anão, Bárbaro, Paladina, Pirata e Templário.
- Câmera que segue o jogador e para nas bordas, relógio com dia e noite, luzes nos postes e janelas, NPCs andando pela cidade.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `js/arte.js` | Toda a pixel art (gerada por código). Personagens em `VA.PERSONAGENS`. |
| `js/bonecos.js` | O motor dos bonecos (peças, cores e animações). |
| `js/bonecos-elenco.js` | Heróis e moradores: roupas, cabelos, chapéus e quem usa o quê. |
| `js/bichos.js` | Troy, lobos e outros inimigos, com as animações da Sombra. |
| `js/atualiza.js` | Atualização automática no site (no lugar do Ctrl + F5). No programa e no localhost ela se desliga sozinha. |
| `js/chefes-anima.js` | Animação dos chefes: os quadros do meio de cada golpe (erguer, segurar, bater, voltar, golpe de longe, dor). |
| `js/cenario-teste.js` | Cenário de teste (Esc > Dev): todos os personagens num gramado, com botões de animação. Só aparece para a conta de desenvolvedor. Inimigo novo entra na lista `INIMIGOS`. |
| `js/livro.js` | Livro das Criaturas, no campo de treino: a janela e a lista de quem pode ser chamado. Inimigo novo entra em `LISTA` com o mesmo id de `INIMIGOS`. As cópias não dão XP nem ouro. |
| `js/mapas.js` | Mapas (Tryburg e o interior da Guilda), objetos, NPCs e portas. |
| `js/historia.js` | Diálogos e cutscenes. É aqui que se escreve a história. |
| `js/cenas.js` | Câmera, movimento, colisão, noite e interação. |
| `js/itens-arte.js` | Desenho de todos os itens (16×16). |
| `js/moveis-casa.js` | Desenho dos móveis da taverna e dos quartos. |
| `js/atmosfera.js` | Sol, chuva, tempestade e os efeitos de batalha. |
| `js/dev.js` | Aba Dev do menu: modo deus, tempo, hora, lugares, itens e cenário de teste. Só aparece para a conta de desenvolvedor. |
| `js/itens.js` | Armas, consumíveis, inventário inicial de cada classe e o espantalho. |
| `js/inventario.js` | Barra de itens e janela do inventário. |
| `js/combate.js` | Ataques, projéteis, golpes dos inimigos e números de dano. |
| `js/campo.js` | Missão do Mestre Hálvar e o campo de treino reformado: mapa, tiro ao alvo, boneco de medir e mesa de comparar armas. |
| `js/campo-jogos.js` | Os quatro minigames dessa missão: serra, forja, cristais e runas. |
| `js/premios.js` | Prêmios: relíquias, armas especiais, o que cada chefe e cada missão dá, o cartão e os achados. Chefe novo entra em `CHEFES`; missão secundária nova entra em `MISSOES`. |
| `js/chao.js` | Itens no chão: recompensa que não coube na mochila espera 5 minutos (`TEMPO`), com cronômetro. Depois, comida some e o resto vai para o quadro da guilda. |
| `js/habilidades.js` | Pontos de habilidade, dons dos heróis, a conta do dano e a força dos inimigos em cada capítulo. |
| `js/conquistas.js` | A aba Conquistas e a faixa que aparece na tela. |
| `js/selka.js` | A mística da guilda, que ensina as habilidades. |
| `js/ui.js` | Caixa de diálogo, HUD, objetivo, grito e cartões de capítulo. |
| `js/controles.js` | Controle de Xbox e PlayStation, botões de toque, foco dos menus e dicas de cada aparelho. |
| `js/camera.js` | Câmera: aproximar e afastar, com o limite calculado para cada mapa. |
| `js/mapa.js` | Mapa de Vanae desenhado por código: regiões, névoa conforme a história e viagem rápida entre os lugares já visitados. |
| `js/pintor.js` | Pinta o chão inteiro de um mapa numa imagem só (grama, água, neve, pedra). Usado nos mapas novos. |
| `js/arte-cap34.js` | Arte dos Capítulos 3 e 4: objetos, construções, chefes e personagens novos. |
| `js/arte-vilas.js` | Arte dos cenários antigos refeita: casas, taverna, árvores e objetos. |
| `js/cenarios.js` | Veste os mapas de `js/mapas.js` com o chão pintado, a arte nova e os enfeites. |
| `js/vivo.js` | O que se mexe no cenário: chamas, água, fonte e arbustos. |
| `js/mapas-cap34.js` | Lago Espelho e Templo Afundado. |
| `js/combate-cap34.js` | Inimigos e chefes novos, com os avisos no chão. |
| `js/enigmas.js` | Janela dos enigmas, comportas, coro dos sinos e pescaria. |
| `js/travessia.js` | Minigames de tela cheia: constelações e travessia de navio. |
| `js/arte-reino.js` | Sprite animado do Carrasco e ferramentas de desenho. |
| `js/arte-cidade.js` | Arte de Porto Cinza, castelo, observatório, faróis e moradores. |
| `js/mapas-reino.js` | Porto Cinza, castelo, observatório, Cais Velho e interior dos faróis. |
| `js/moradores.js` | Vida dos moradores: rotas, tarefas e objetos na mão. |
| `js/guilda.js` | Guilda Speratum depois do prólogo: salão, fachada, pátio e falas. |
| `js/venda.js` | Vender itens nas lojas: preços (`VALOR`), o que não se vende e a janela com "Comprar de volta". |
| `js/comercio.js` | Lojas e bancas de Tryburg e Riverwood: fachadas, preços, falas dos lojistas e a borda escura dos objetos. |
| `js/interface.js` | Desenho das telas e menus (com `interface.css`). |
| `js/lore-cap34.js` | Páginas novas do Diário, com arte, e a linha do tempo do prólogo. |
| `js/capitulo3.js` | História e missões do Capítulo 3. |
| `js/capitulo4.js` | História e missões do Capítulo 4, final do prólogo e epílogo. |
| `js/menu.js` | Acampamento animado do menu principal e palco, ficha e retratos da escolha de herói. |
| `js/carregando.js` | Tela de carregamento (fogueira, dicas e aviso quando um arquivo não chega). É o primeiro arquivo a rodar. |
| `js/postos.js` | Depois do prólogo: o lugar fixo e a fala de cada amigo em cada cenário. |
| `js/missoes.js` | Aba Jornada: missão principal, alertas da guilda, histórias de personagem ativas, missões secundárias e o botão Seguir. |
| `js/menu-historia.js` | Aba História: etapas que abrem e fecham (Prólogo, Histórias de personagem, Ato I), com capítulos e Diário. |
| `js/bau-melhoria.js` | Melhoria do baú: níveis, preços, janela e animação da Brida. |
| `menu.css` | Visual do menu do jogo (Esc), do baú e da melhoria do baú. |
| `js/ato1.js` | História do Ato I, Capítulo 1. |
| `js/visual.js` | Personalização: peças que o herói veste, tira ou compra (só aparência). A janela abre no armário do quarto e na loja de roupa. |
| `js/lojas.js` | Lojas por dentro: ferraria, padaria, mercearia, loja de roupa e peixaria (móveis, salas, portas e conversas). |
| `js/adega.js` | Adega Funda: mapa, arte, Rato da Névoa e Rei dos Ratos. |
| `js/ala-guilda.js` | Ala nova da guilda: sala de descanso, restaurante, palco e alçapão. |
| `js/pedra.js` | A Pedra da Volta: viagem pelo mapa, animação de sumir e chegar, e a regra da mochila. |
| `js/cozinha.js` | Minigame de cozinha em tela cheia: picar, ferver, temperar e servir na esteira. |
| `js/historias.js` | Motor das histórias de personagem: entrar, parar, continuar, terminar, guardar o herói principal e a volta no tempo. |
| `js/historias-cenas.js` | As cinco histórias: falas, passos, objetivos e lugares no mapa. É aqui que se muda o texto delas. |
| `js/historias-mapas.js` | Os doze mapas das histórias. |
| `js/historias-arte.js` | Objetos, chefes e lembranças das histórias. |
| `js/historias-mosteiro.js` | O mosteiro da história do Thomas: em ruínas e reconstruído. |
| `js/historias-sol.js` | O palacete, a vila de praia e a capela da história da Celeste. |
| `js/historias-lugares.js` | A aldeia da neve, o navio, a ilhota, o morro e a mina das histórias do Ragnar, do Jack e do Tokinho. |
| `js/historias-jogos.js` | Os cinco minigames das histórias. |
| `js/main.js` | Tela inicial, escolha de classe e save. |

## Mudando ou criando personagens
Os personagens são desenhados por código: corpo, cabelo, chapéu, roupa e cores são peças separadas.
- Trocar roupa ou cor de alguém: `js/bonecos-elenco.js`.
- Peça ou cor nova: `PECAS` e `TINTAS` em `js/bonecos.js`.
- Troy, lobos e inimigos: `js/bichos.js`.

## Próximos passos
1. Ato III, Capítulo 7.
