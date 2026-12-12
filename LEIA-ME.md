# VANAE — o jogo (protótipo v0.1)

RPG 2D em pixel art com câmera de cima no estilo Stardew Valley, baseado na campanha VANAE.

## Como jogar
- **Jeito fácil:** dê dois cliques em `index.html` (precisa de internet para carregar o Phaser e as fontes).
- **Servidor local (opcional):** no PowerShell, dentro desta pasta: `powershell -ExecutionPolicy Bypass -File servidor.ps1` e abra http://localhost:8137

**Controles:** WASD/setas para mover · Shift para correr · E/Espaço para interagir e avançar diálogos · M para o mapa de Vanae

O jogo salva sozinho no navegador (a opção "Continuar" aparece na tela inicial).

## O que já tem
- **Prólogo: "O Grito"**: Guilda Speratum → conversas com Kreve, Giovanni, Breno, Léo e a encapuzada → o chão treme → praça de Tryburg → Jack no mastro → VANAE ×7.
- 5 classes tiradas das fichas: Anão, Bárbaro, Paladina, Pirata e Templário.
- Câmera que segue o jogador e para nas bordas, relógio com dia e noite, luzes nos postes e janelas, NPCs andando pela cidade.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `js/arte.js` | Toda a pixel art (gerada por código). Personagens em `VA.PERSONAGENS`. |
| `js/mapas.js` | Mapas (Tryburg e o interior da Guilda), objetos, NPCs e portas. |
| `js/historia.js` | Diálogos e cutscenes. É aqui que se escreve a história. |
| `js/cenas.js` | Câmera, movimento, colisão, noite e interação. |
| `js/ui.js` | Caixa de diálogo, HUD, objetivo, grito e cartões de capítulo. |
| `js/main.js` | Tela inicial, escolha de classe e save. |

## Colocando sprites desenhados
1. Crie uma pasta em `VANAE GAME\` com o nome do personagem: `templario`, `anao`, `barbaro`, `paladina`, `pirata` (ou de um NPC: `kreve`, `maria`, `giovanni`...).
2. Coloque dentro `idle.png` (parado) e, se tiver, `walk.gif` (andando).
3. Rode `powershell -ExecutionPolicy Bypass -File gerar-sprites.ps1` dentro da pasta `jogo`.
4. Pronto: o jogo usa o sprite novo no lugar do gerado por código. O tamanho no mundo é ajustado sozinho (`VA.ALTURA_SPRITE` em `js/arte.js`).

Por enquanto cada sprite tem uma vista só (de frente). Ao andar para a direita ele é espelhado.

## Próximos passos sugeridos
1. Capítulo I: o funeral, a carta do "R", a bebida rubi do Kreve e o esgoto.
2. Combate por turnos com as regras do RPG (d20, PV, testes de CON/MEN).
3. Inventário e as peças de ouro, prata e cobre.
4. Arte própria: substituir os sprites gerados por desenhos do grupo.
5. Co-op online para jogar com os amigos.
