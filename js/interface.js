// VANAE — peças da interface em pixel art: molduras, botões, espaços de item e ícones.
// Tudo é desenhado aqui uma vez, em canvas, e vira variável do CSS (--q-... e --ic-...), usada em interface.css.
(function () {
  const raiz = document.documentElement;
  const CT = '#2a1622'; // contorno

  // amplia sem borrar e devolve pronto para o CSS
  function url(c, z) {
    const g2 = document.createElement('canvas'); g2.width = c.width * z; g2.height = c.height * z;
    const g = g2.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, g2.width, g2.height);
    return `url(${g2.toDataURL()})`;
  }
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // moldura de 9 pedaços. camadas: [claro, meio, escuro] ou uma cor só, de fora para dentro; corte = canto arredondado
  function quadro(nome, z, camadas, miolo, corte, enfeite) {
    const e = camadas.length, N = e * 2 + 4, c = tela(N, N), g = c.getContext('2d');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = Math.min(x, N - 1 - x), dy = Math.min(y, N - 1 - y), d = Math.min(dx, dy, dx + dy - corte);
      if (d < 0) continue;
      let cor = miolo;
      if (d < e) {
        const k = camadas[d];
        if (typeof k === 'string' || !k) cor = k;
        else { const cima = dy <= dx ? y < N / 2 : x < N / 2; cor = dy <= dx ? (cima ? k[0] : k[2]) : cima ? k[1] : k[2]; }
      }
      if (cor) { g.fillStyle = cor; g.fillRect(x, y, 1, 1); }
    }
    if (enfeite) [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => enfeite((x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(a ? N - x - w : x, b ? N - y - h : y, w, h); }));
    raiz.style.setProperty('--q-' + nome, url(c, z));
  }
  const OURO = ['#fff0a8', '#f4c84c', '#b87a28'];
  const rebite = (R) => { R(2, 2, 3, 3, CT); R(2, 2, 2, 2, OURO[1]); R(2, 2, 1, 1, OURO[0]); };
  const MADEIRA = [CT, ['#eab274', '#d89858', '#7c4634'], ['#c98350', '#c07a48', '#a4603e'], ['#b06c42', '#b06c42', '#94543a'], ['#7c4634', '#8a4e38', '#c98350'], CT];
  quadro('janela', 3, [...MADEIRA, ['#d8b67c', '#e4c890', '#fff4d8']], null, 2, rebite);
  quadro('escura', 3, [CT, ['#d89858', '#c07a48', '#6c3c30'], ['#a4603e', '#9a583a', '#7c4634'], CT, '#47293a'], null, 2, (R) => { R(1, 1, 3, 3, CT); R(1, 1, 2, 2, OURO[1]); R(1, 1, 1, 1, OURO[0]); });
  quadro('placa', 2, [CT, ['#d89858', '#b87048', '#6c3c30'], ['#945238', '#8a4a36', '#6c3c30'], '#3a2028'], '#54322f', 2);
  quadro('papel', 3, [CT, ['#fffaea', '#fdeecb', '#d3b078'], ['#f8e8c4', '#f8e8c4', '#ead2a0']], '#f8e8c4', 1);
  quadro('nota', 2, ['#c79c62', ['#fff6da', '#faebc6', '#e6cb96']], '#f1dcae', 1);
  quadro('slot', 2, ['#a87848', ['#c79c62', '#d3ab70', '#f8e6bc'], ['#e0c088', '#e4c890', '#ecd4a4']], '#e8cf9c', 1);
  quadro('slot-hud', 2, [CT, ['#2e1a22', '#341e26', '#5c3834'], '#402628'], '#46292a', 1);
  quadro('escolhido', 2, [CT, OURO, ['#f4c84c', '#f4c84c', '#c88a30'], CT], null, 2);
  const botao = (nome, a, b, c, d) => quadro('b-' + nome, 3, [CT, [a, b, d], [b, b, c]], b, 1);
  botao('madeira', '#f0be80', '#c98350', '#b06c42', '#7c4634');
  botao('verde', '#c4e88c', '#76b04c', '#5c943e', '#3c6a38');
  botao('vermelho', '#f4a48c', '#c8504a', '#ac3e42', '#762a38');
  botao('azul', '#a8b4ff', '#6a78ec', '#5662d0', '#38429a');
  botao('escuro', '#9a6248', '#6a3e3a', '#5a3234', '#3c2028');

  // ---------- ícones (12×12) ----------
  const PAL = { o: CT, b: '#8a4e38', B: '#c98350', y: '#f4c84c', Y: '#fff0a8', r: '#d0444c', R: '#f48a78', w: '#fff8e4', p: '#e4c890', g: '#6fae4a', c: '#3f8cd0', C: '#a8e0f8', s: '#8a94b0', S: '#d0d8e8', v: '#7a54b8', V: '#b890e8' };
  const IC = {
    mochila: '....oooo....|...obbbbo...|..oboooobo..|..oooooooo..|.oBBBBBBBBo.|.oBBBBBBBBo.|.oooooooooo.|.obBBoyoBbo.|.obBBoyoBbo.|.obBBBoBBbo.|.obbbbbbbbo.|..oooooooo..',
    jornada: '.oo.........|.oyo........|.oboooooo...|.oboRRrrroo.|.oboRrrrrro.|.oborryrrro.|.oborrrrroo.|.oboooooo...|.obo........|.obo........|.obo........|.ooo........',
    diario: '.oooooooooo.|ovVvvvvvvvvo|ovVvvyyvvvvo|ovVvyvvyvvvo|ovVvyvvyvvvo|ovVvvyyvvvvo|ovVvvvvvvvvo|ovVvvvvvvvvo|ovoooooooooo|ovwwwwwwwwpo|ovpppppppppo|.oooooooooo.',
    historia: '.oooooooooo.|.oyyyyyyyyo.|..oCCCCCCo..|..oCyyyyCo..|...oCyyCo...|....oyyo....|....oyCo....|...oCyCCo...|..oCCyyCCo..|..oCyyyyCo..|.oyyyyyyyyo.|.oooooooooo.',
    controles: '............|..ooo..ooo..|.oSSSooSSSo.|oSSSSSSSSSSo|oSsoSSSSrSSo|osoooSScSgso|oSsoSSSSySso|oSSSoooosSso|osso....osso|oso......oso|.o........o.|............',
    sons: '....oooooooo|....occcccco|....oCCCCcco|....ocooooco|....oco..oco|....oco..oco|.ooooco..oco|oCCccooooocc|occccooCCcco|occcco.occco|.oooo..oooo.|............',
    opcoes: '.....oo.....|..oooSSooo..|.oSSSSSSSSo.|.oSssssssSo.|..osooooso..|oSSso..osSSo|osSso..osSso|..osooooso..|.oSssssssSo.|.osSSssSSso.|..ooossooo..|.....oo.....',
    mapa: '............|.ooo.ooo.oo.|oppwoppwoppo|opgpowppoprp|oggpowppoppo|opgpowpgoppo|oppbowbpobpo|opbpobppopbo|oppbowppopco|oppwowpcopco|.ooo.ooo.oo.|............',
    dado: '.oooooooooo.|owwwwwwwwwpo|owoowwwoowpo|owoowwwoowpo|owwwwwwwwwpo|owwwwoowwwpo|owwwwoowwwpo|owwwwwwwwwpo|owoowwwoowpo|owoowwwoowpo|oppppppppppo|.oooooooooo.',
    moeda: '............|...oooooo...|..oYYYyyyo..|.oYyyyyyyyo.|.oYyyBbyyyo.|.oYyyBbyyyo.|.oYyyBbyybo.|.oyyyBbyybo.|.oyyyyyyybo.|..oyybbbbo..|...oooooo...|............',
    sol: '.....oo.....|.o..oyyo..o.|.oy......yo.|...oooooo...|.ooYYYyyyoo.|oy.oYYyyyo.y|oy.oYyyyyo.y|.oooyyyyyoo.|...oooooo...|.oy......yo.|.o..oyyo..o.|.....oo.....',
    lua: '....ooooo...|..ooCwwo....|.oCwwo......|.owwwo......|oCwwo.......|owwwo.......|owwwwo....o.|oCwwwwooowo.|.oCwwwwwwCo.|..oCCwwCoo..|...ooooo....|............',
    chuva: '....oooo....|..ooCSSSoo..|.oCSSSSSSso.|oCSSSSSSSsso|oSSSSSSsssso|.oooooooooo.|............|..c...c...c.|.C...C...C..|............|...c...c....|..C...C.....',
    dev: '........ooo.|.......oSSo.|......oSSo..|.oo...oSSooo|oSSo..oSSSSo|.oSSooSSSSo.|..osSSSSooo.|...osSSo....|..obBosSo...|.obBbo.osSo.|obBbo...osso|.ooo.....oo.',
    estrela: '.....oo.....|.....oo.....|....oYyo....|....oYyo....|ooooYyyyoooo|oYYYYyyyyyyo|.oYyyyyyybo.|..oyyyyybo..|..oyyyyybo..|.oyyyoobyyo.|.oyyo..obyo.|.ooo....ooo.',
    alvo: '.....oo.....|....oYyo....|....oYyo....|...oYYyyo...|.ooYYYyyyoo.|oYYYYYyyyyyo|oyyyyyybbbbo|.ooyyybbboo.|...oyybbo...|....oybo....|....oybo....|.....oo.....',
    vida: '............|..ooo..ooo..|.oRRroorrro.|oRwRrrrrrrro|oRRrrrrrrrro|orrrrrrrrrro|.orrrrrrrro.|..orrrrrro..|...orrrro...|....orro....|.....oo.....|............',
    estamina: '.....ooooo..|....oYyyo...|...oYyyo....|..oYyyoo....|.oYyyyyyo...|.oooyyyo....|...oyyo.....|..oyyo......|..oyo.......|..oo........|............|............',
    cadeado: '...oooooo...|..oSSssSso..|..oSooooso..|..oSo..oso..|.oooooooooo.|.oYYyyyyyyo.|.oYyyooyyyo.|.oyyyooyybo.|.oyyyooyybo.|.oyybbbbbbo.|.oooooooooo.|............',
  };
  for (const k in IC) {
    const c = tela(12, 12), g = c.getContext('2d');
    IC[k].split('|').forEach((l, y) => [...l].forEach((ch, x) => { if (PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(x, y, 1, 1); } }));
    raiz.style.setProperty('--ic-' + k, url(c, 4));
  }

  // papel com fibras bem leves, que se repete dentro das janelas
  const p = tela(48, 48), g = p.getContext('2d'), r = VA.rng ? VA.rng(8) : Math.random;
  g.fillStyle = '#f4e2b8'; g.fillRect(0, 0, 48, 48);
  for (let i = 0; i < 46; i++) { g.fillStyle = r() < 0.5 ? '#f8e9c6' : '#eedaac'; g.fillRect((r() * 48) | 0, (r() * 48) | 0, 1 + ((r() * 4) | 0), 1); }
  raiz.style.setProperty('--papel-fundo', url(p, 3));

  // nome do lugar: aparece grande por um instante quando você chega e some
  let lugar = null, some = 0;
  VA.ui.lugar = function (nome) {
    if (!nome || nome === lugar) return;
    lugar = nome;
    let el = document.getElementById('lugar');
    if (!el) { el = document.createElement('div'); el.id = 'lugar'; document.body.appendChild(el); }
    el.textContent = nome; el.classList.remove('visivel'); void el.offsetWidth; el.classList.add('visivel');
    clearTimeout(some); some = setTimeout(() => el.classList.remove('visivel'), 4200);
  };
})();
