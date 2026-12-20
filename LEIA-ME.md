# VANAE — o jogo (pré-alpha v0.0.4)

As notas de cada versão (o que mudou em relação à anterior) ficam na tela inicial: clique em "Pré-alpha v0.0.4 · notas".

Fonte do título: Cinzel (`fontes/Cinzel.ttf`, licença livre OFL em `fontes/Cinzel-OFL.txt`).

RPG 2D em pixel art com câmera de cima no estilo Stardew Valley, baseado na campanha VANAE.

## Como jogar
- **Jeito fácil:** dê dois cliques em `index.html` (precisa de internet para carregar o Phaser e as fontes).
- **Servidor local (opcional):** no PowerShell, dentro desta pasta: `powershell -ExecutionPolicy Bypass -File servidor.ps1` e abra http://localhost:8137

**Controles:** WASD/setas para mover · Shift para correr · F para interagir e avançar diálogos (Espaço e Enter também avançam) · Espaço para pular · Ctrl ou C para agachar (liga/desliga) · F numa cama para deitar e recuperar PV · Clique para atacar/usar o item · 1-8 ou rodinha para trocar de item · E (ou I/Tab) para o inventário · Esc para o menu · M para o mapa de Vanae

**Controle (Xbox ou PlayStation) e toque:** a lista completa está na aba Controles do menu. O jogo mostra as dicas do último aparelho usado, e os botões de toque aparecem quando a tela é tocada.

**Combate:** cada ataque rola d20 + bônus (FOR para corpo a corpo, DES à distância) contra a CA do alvo. Acertando, rola o dano da arma; dá crítico na faixa da arma (ex.: 19–20 ×2). As armas e itens iniciais de cada classe vêm das fichas (`js/itens.js`). Os espantalhos ficam no Campo de Treinamento, ao lado da taverna (`treino` em `js/mapas.js`): tutorial com o Mestre Hálvar, livro de invocação (criaturas já enfrentadas na história) e cristal de cura. Os baús dos quartos têm 32 espaços (`js/bau.js`); o dos amigos só abre forçando o cadeado (3 erros = 3 minutos de espera).

Música: `assets/musica/` (taverna.mp3 na taverna e nos quartos, area_treinamento.mp3 no campo de treino). Para pôr música em outro mapa, edite `MUSICAS` em `js/som.js`. Volume na aba "Sons" do menu (começa em 5%).

O jogo salva sozinho no navegador (a opção "Continuar" aparece na tela inicial).

## O que já tem
- **Prólogo: A Taverna do Youssef**: o grupo original da mesa — Thomas Berard (templário), Celeste (paladina), Ragnar de Valhalla (bárbaro), Jack Pardal (pirata) e Tokinho (anão) — mora no andar de cima da taverna do velho Youssef, em Tryburg, um quarto para cada um (`js/mapas.js`, mapa `quartos`; móveis em `js/moveis.js`). Você começa no quarto do seu herói e desce a escada; os outros estão nas mesas.
- **Estamina:** correr, pular e golpes corpo a corpo gastam; a barra fica acima dos itens. Depois de conversar com todos, Tryburg fica livre para explorar.
- **Prólogo: Capítulo 1 — A Névoa sobre Tryburg**: ao sair da taverna, uma névoa roxa sobe do rio. Na ponte, quatro Sombras da Névoa atacam (elas batem de volta; se o PV zerar, você acorda na sua cama). Uma delas deixa o Medalhão da Mão Negra, e o Youssef conta a lenda de Vanae.
- O roteiro completo (capítulos II a V e o final) está em `VANAE GAME\historia-plano.md`.
- As cenas do futuro (morte do Jack, "O Grito", do `Vanae.docx`) estão guardadas em `js/historia.js` para o final da história.
- 5 classes tiradas das fichas: Anão, Bárbaro, Paladina, Pirata e Templário.
- Câmera que segue o jogador e para nas bordas, relógio com dia e noite, luzes nos postes e janelas, NPCs andando pela cidade.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `js/arte.js` | Toda a pixel art (gerada por código). Personagens em `VA.PERSONAGENS`. |
| `js/mapas.js` | Mapas (Tryburg e o interior da Guilda), objetos, NPCs e portas. |
| `js/historia.js` | Diálogos e cutscenes. É aqui que se escreve a história. |
| `js/cenas.js` | Câmera, movimento, colisão, noite e interação. |
| `js/itens.js` | Armas, consumíveis, ícones, inventário inicial de cada classe e o espantalho. |
| `js/inventario.js` | Barra de itens e janela do inventário. |
| `js/combate.js` | Ataques, projéteis, rolagens d20 e números de dano. |
| `js/ui.js` | Caixa de diálogo, HUD, objetivo, grito e cartões de capítulo. |
| `js/controles.js` | Controle de Xbox e PlayStation, botões de toque, foco dos menus e dicas de cada aparelho. |
| `js/main.js` | Tela inicial, escolha de classe e save. |

## Colocando sprites do PixelLab
1. Crie uma pasta em `VANAE GAME\` com o nome do personagem: `templario`, `anao`, `barbaro`, `paladina`, `pirata` (ou de um NPC: `kreve`, `maria`, `giovanni`...).
2. No PixelLab, gere o personagem com **4 direções** e exporte cada pose como `.zip`. Jogue os `.zip` na pasta, sem extrair (pastas extraídas com `metadata.json` também funcionam).
   O nome do estado define a pose: `idle` (obrigatório), `walking`, `jumping` e `attack`.
3. Rode `powershell -ExecutionPolicy Bypass -File gerar-sprites.ps1` dentro da pasta `jogo`.
4. Pronto: o jogo usa o sprite novo no lugar do gerado por código. O tamanho no mundo é ajustado sozinho (`VA.ALTURA_SPRITE` em `js/arte.js`).

Como cada pose tem uma imagem por direção, a caminhada alterna "parado" e "andando" (de frente e de costas, o passo é espelhado para trocar a perna). Sem pose de ataque, ele ataca na pose parado. Para desativar um personagem, renomeie a pasta com `_` na frente (ex.: `_templario`).

## Colocando sprites do gerador LPC (grátis)
1. Abra o herói pelo link em `VANAE GAME\herois-lpc.md` e ajuste se quiser.
2. Clique em **Spritesheet (PNG)** e **Credits (TXT)** e salve os dois na pasta do herói (ex.: `VANAE GAME\anao\`).
3. Rode `powershell -ExecutionPolicy Bypass -File gerar-sprites.ps1` dentro da pasta `jogo`.

Se a pasta tiver uma folha LPC (`.png`), ela tem prioridade sobre os `.zip` do PixelLab. O script guarda só as linhas de andar, golpe e pulo, e junta os créditos em `CREDITOS-SPRITES.txt`. A licença (CC-BY-SA / GPL) exige mostrar esses créditos junto com o jogo.

## Próximos passos sugeridos
1. Capítulo I: o funeral, a carta do "R", a bebida rubi do Kreve e o esgoto.
2. Combate por turnos com as regras do RPG (d20, PV, testes de CON/MEN).
3. Inventário e as peças de ouro, prata e cobre.
4. Arte própria: substituir os sprites gerados por desenhos do grupo.
5. Co-op online para jogar com os amigos.
