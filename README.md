<div align="center">

<img src="docs/banner.jpg" alt="VANAE: um jogo baseado em uma mesa de RPG" width="100%">

<br><br>

![Versão](https://img.shields.io/badge/vers%C3%A3o-pr%C3%A9--alpha%20v0.0.4-e0b96a?style=for-the-badge&labelColor=1a1009)
![Feito com Phaser 3](https://img.shields.io/badge/feito%20com-Phaser%203-e0b96a?style=for-the-badge&labelColor=1a1009)
![Idioma](https://img.shields.io/badge/idioma-pt--BR-e0b96a?style=for-the-badge&labelColor=1a1009)

**Um RPG 2D em pixel art, visto de cima, com rolagens de d20 e uma névoa roxa que não devia estar ali.**

[📜 Página do jogo](https://pepino-dev.github.io/SitePepino/vanae.html) · [⌨️ Controles](#%EF%B8%8F-controles) · [🛠️ Para desenvolver](#%EF%B8%8F-para-desenvolver)

</div>

---

## ⚜️ A história

Tryburg dorme tranquila até a névoa subir do rio. Na Taverna do Youssef, cinco aventureiros descobrem um medalhão marcado com uma mão negra e um nome que ninguém queria ouvir de novo: **Vanae**.

O jogo se inspira em uma campanha de RPG de mesa. O prólogo tem dois capítulos jogáveis:

| | Capítulo | O que acontece |
|:---:|---|---|
| **1** | A Névoa sobre Tryburg | A taverna, as Sombras da ponte e o medalhão |
| **2** | Os Lobos de Riverwood | A estrada, a fogueira, a vila e a Toca do Lobo-Alfa |

## 🖼️ Prints

| | |
|:---:|:---:|
| <img src="docs/taverna.jpg" alt="Conversa com o Youssef na taverna"><br>**A Taverna do Youssef** | <img src="docs/exploracao.jpg" alt="Ragnar e o Troy na Estrada da Floresta"><br>**A Estrada da Floresta** |
| <img src="docs/fogueira.jpg" alt="O grupo em volta da fogueira"><br>**As histórias na fogueira** | <img src="docs/combate.jpg" alt="O grupo enfrenta o Lobo-Alfa"><br>**O Lobo-Alfa** |

## ⚔️ Escolha seu herói

| Herói | Classe | PV | Arma |
|---|---|:---:|---|
| **Thomas Berard** | Templário | 55 | Espada |
| **Celeste** | Paladina | 48 | Tridente |
| **Ragnar de Valhalla** | Bárbaro | 60 | Machado |
| **Jack Pardal** | Pirata | 40 | Faca |
| **Tokinho** | Anão | 68 | Martelo de duas mãos |

Os outros quatro vão com você na estrada e lutam ao seu lado. O Troy, o cachorro da Celeste, também vai.

## ✨ O que já tem

- 🎲 **Combate com dados:** cada ataque rola um d20 contra a CA do alvo, com críticos e dano por arma.
- 🐺 **Primeiro chefe:** o Lobo-Alfa, que uiva pela matilha e entra em fúria na metade da vida.
- 🌗 **Dia e noite:** o relógio anda, os postes acendem e a luz das janelas muda.
- 📜 **Diário de Lore:** as páginas da história que você descobre, com ilustrações em pixel art.
- 🎒 **Inventário, baús, XP e missões** dos moradores de Riverwood.
- 🎚️ **Três dificuldades** e save automático no navegador.

## ⌨️ Controles

| Tecla | Ação | Tecla | Ação |
|:---:|---|:---:|---|
| `W` `A` `S` `D` | Andar | `1` a `8` | Escolher item |
| `Shift` | Correr | `E` | Inventário |
| `Espaço` | Pular | `M` | Mapa |
| `Ctrl` ou `C` | Agachar | `R` | Rolagens |
| `F` | Interagir | `Esc` | Menu |
| `Clique` | Atacar | | |

🎮 **Controle de Xbox ou PlayStation** (no PC ou no celular):

| Xbox | PlayStation | Ação | Xbox | PlayStation | Ação |
|:---:|:---:|---|:---:|:---:|---|
| Analógico esquerdo | Analógico esquerdo | Andar | `LB` `RB` | `L1` `R1` | Trocar de item |
| `RT` | `R2` | Correr | `View` | `Create` | Inventário |
| `Y` | `△` | Interagir, confirmar | `LT` | `L2` | Mapa |
| `X` | `□` | Atacar | `R3` | `R3` | Rolagens |
| `A` | `✕` | Pular | `Menu` | `Options` | Menu |
| `B` | `○` | Agachar, voltar | | | |

📱 **Celular e tablet:** arraste o dedo no lado esquerdo da tela para andar e use os botões da direita.

## 🛠️ Para desenvolver

O jogo é feito em JavaScript puro com [Phaser 3](https://phaser.io), sem instalação e sem build.

1. Baixe o repositório.
2. Abra o `index.html` no navegador. É preciso ter internet para carregar o Phaser.

Se preferir um servidor local, rode dentro da pasta e abra `http://localhost:8137`:

```powershell
powershell -ExecutionPolicy Bypass -File servidor.ps1
```

O guia dos arquivos e de como trocar os sprites está no [LEIA-ME.md](LEIA-ME.md).

## 🤝 Quer ajudar?

O projeto procura **artista** e **sound designer**. Achou um bug ou quer participar? Fale com o [@fekkho no Discord](https://discord.com/users/847913524054851665).

## 📖 Créditos

- **Criação e desenvolvimento:** Felipe ([@fekkho](https://github.com/fekkho))
- **Sprites dos personagens:** Universal LPC Spritesheet Generator, com licenças CC-BY-SA 3.0, GPL 3.0 e OGA-BY 3.0. A lista de autores está em [CREDITOS-SPRITES.txt](CREDITOS-SPRITES.txt).
- **Músicas (provisórias):** trilha do Club Penguin. Os direitos são da Disney, e este projeto não tem ligação com ela.
- **Fonte do título:** Cinzel, com [licença OFL](fontes/Cinzel-OFL.txt)

<div align="center">
<br>
<img src="assets/logo-simbolo.png" alt="Símbolo do VANAE" width="70">

*Em pré-alpha: espere bugs, e cuidado com a névoa.*

</div>
