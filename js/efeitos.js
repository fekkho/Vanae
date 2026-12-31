// VANAE — efeitos sonoros. Nenhum arquivo de áudio: cada som é montado na hora (Web Audio).
// Uso: VA.sfx('nome') ou VA.sfx('nome', { vol: 0.5 }). O volume vem da aba "Volume" (geral × efeitos).
(function () {
  const VA = window.VA;
  const AC = window.AudioContext || window.webkitAudioContext;
  const OFF = window.OfflineAudioContext || window.webkitOfflineAudioContext;

  // ---------- instrumentos ----------
  // nota: f → f2 em d segundos; chiado: ruído passando por um filtro
  function kit(ctx, saida) {
    const t0 = ctx.currentTime;
    const envelope = (no, o) => {
      const g = ctx.createGain(), t = t0 + (o.t || 0), a = o.a || 0.004;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(o.v || 0.3, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + o.d);
      no.connect(g); g.connect(saida);
      return [t, t + a + o.d + 0.02];
    };
    const nota = (o) => {
      const os = ctx.createOscillator();
      os.type = o.tipo || 'square';
      const t = t0 + (o.t || 0);
      os.frequency.setValueAtTime(o.f, t);
      if (o.meio) { os.frequency.exponentialRampToValueAtTime(o.meio, t + o.d * 0.35); }
      if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
      if (o.vib) { // tremida na altura (uivos, vozes)
        const l = ctx.createOscillator(), lg = ctx.createGain();
        l.frequency.value = o.vib; lg.gain.value = o.f * (o.vibF || 0.03);
        l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + o.d + 0.1);
      }
      let no = os;
      if (o.corte) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.corte; os.connect(fl); no = fl; }
      const [i, f] = envelope(no, o);
      os.start(i); os.stop(f);
    };
    const chiado = (o) => {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter();
      s.buffer = ruido(ctx); s.loop = true;
      fl.type = o.tipo || 'lowpass'; fl.Q.value = o.q || 0.8;
      const t = t0 + (o.t || 0);
      fl.frequency.setValueAtTime(o.f, t);
      if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
      s.connect(fl);
      // o filtro de faixa deixa passar bem menos som: compensa no volume
      const [i, f] = envelope(fl, fl.type === 'bandpass' ? { ...o, v: (o.v || 0.3) * 1.8 } : o);
      s.start(i, Math.random()); s.stop(f);
    };
    const arpejo = (fs, o) => fs.forEach((f, i) => nota({ ...o, f, t: (o.t || 0) + i * o.passo }));
    return { nota, chiado, arpejo };
  }
  const buffers = new WeakMap();
  function ruido(ctx) {
    let b = buffers.get(ctx);
    if (!b) {
      b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      buffers.set(ctx, b);
    }
    return b;
  }

  // ---------- os sons ----------
  const tri = 'triangle', sen = 'sine', ser = 'sawtooth';
  const SONS = {
    // menu e janelas
    passar: ({ nota }) => nota({ f: 620, f2: 700, d: 0.035, v: 0.16, tipo: tri }),
    clicar: ({ nota }) => { nota({ f: 440, d: 0.04, v: 0.22 }); nota({ f: 660, d: 0.07, v: 0.2, t: 0.035 }); },
    voltar: ({ nota }) => { nota({ f: 520, d: 0.04, v: 0.2 }); nota({ f: 350, d: 0.07, v: 0.2, t: 0.035 }); },
    abrir: ({ chiado, nota }) => { chiado({ f: 900, f2: 3200, d: 0.13, v: 0.22, tipo: 'bandpass' }); nota({ f: 330, f2: 495, d: 0.1, v: 0.2, tipo: tri }); },
    negado: ({ nota }) => { nota({ f: 170, d: 0.07, v: 0.22 }); nota({ f: 130, d: 0.11, v: 0.22, t: 0.08 }); },
    slot: ({ nota, chiado }) => { nota({ f: 300, f2: 240, d: 0.04, v: 0.3, tipo: tri }); chiado({ f: 2500, d: 0.02, v: 0.14 }); },
    mochila: ({ chiado }) => { chiado({ f: 1400, f2: 600, d: 0.1, v: 0.4, tipo: 'bandpass' }); chiado({ f: 700, f2: 1800, d: 0.09, v: 0.3, tipo: 'bandpass', t: 0.09 }); },
    comecar: ({ arpejo, nota }) => { arpejo([294, 370, 440, 587], { passo: 0.09, d: 0.28, v: 0.2 }); nota({ f: 147, d: 0.7, v: 0.35, tipo: tri }); },

    // diálogos
    letra: ({ nota }, o) => nota({ f: (o.f || 200) * (0.95 + Math.random() * 0.1), d: 0.03, v: 0.13, tipo: o.f ? 'square' : tri, corte: 1400 }),
    avancar: ({ nota }) => nota({ f: 380, f2: 480, d: 0.045, v: 0.2, tipo: tri }),

    // avisos e história
    aviso: ({ arpejo }) => arpejo([659, 880], { passo: 0.08, d: 0.22, v: 0.25, tipo: tri }),
    objetivo: ({ arpejo }) => arpejo([440, 554, 659], { passo: 0.09, d: 0.3, v: 0.22, tipo: tri }),
    missao: ({ arpejo }) => arpejo([392, 523, 659, 784], { passo: 0.08, d: 0.26, v: 0.2 }),
    item: ({ arpejo }) => arpejo([523, 659, 784, 1047], { passo: 0.055, d: 0.2, v: 0.24, tipo: tri }),
    moeda: ({ nota }) => { nota({ f: 988, d: 0.06, v: 0.2 }); nota({ f: 1319, d: 0.22, v: 0.2, t: 0.06 }); },
    pagina: ({ chiado }) => { chiado({ f: 2200, f2: 5000, d: 0.11, v: 0.35, tipo: 'bandpass' }); chiado({ f: 4200, f2: 1500, d: 0.12, v: 0.28, tipo: 'bandpass', t: 0.1 }); },
    narracao: ({ nota }) => [196, 294, 392].forEach((f, i) => nota({ f, d: 1.5, v: 0.17, a: 0.12, t: i * 0.1, tipo: tri })),
    capitulo: ({ nota, chiado }) => {
      [0, 0.55].forEach((t) => { nota({ f: 95, f2: 42, d: 0.5, v: 0.6, tipo: sen, t }); chiado({ f: 320, d: 0.12, v: 0.25, t }); });
      [147, 220, 294].forEach((f, i) => nota({ f, d: 2, v: 0.15, a: 0.2, t: 0.6 + i * 0.05, tipo: ser, corte: 900 }));
    },
    tremor: ({ chiado, nota }) => { chiado({ f: 130, f2: 70, d: 1.5, v: 0.9, a: 0.15 }); for (let i = 0; i < 5; i++) nota({ f: 62, f2: 35, d: 0.2, v: 0.5, tipo: sen, t: 0.1 + i * 0.27 }); },
    susto: ({ nota, chiado }) => { nota({ f: 520, meio: 900, f2: 380, d: 0.55, v: 0.2, tipo: ser, corte: 1800, vib: 13, vibF: 0.06 }); chiado({ f: 1500, d: 0.4, v: 0.1, tipo: 'bandpass' }); },
    vanae: ({ nota, chiado }, o) => { // o grito: cada um dos sete é mais grave e mais cheio
      const k = 1 - (o.i || 0) * 0.07;
      [1, 1.06, 1.5].forEach((m) => nota({ f: 230 * k * m, meio: 340 * k * m, f2: 110 * k * m, d: 0.62, v: 0.17, tipo: ser, corte: 1500, vib: 17, vibF: 0.05 }));
      chiado({ f: 900, f2: 250, d: 0.5, v: 0.3, tipo: 'bandpass' }); nota({ f: 70, f2: 38, d: 0.5, v: 0.45, tipo: sen });
    },
    cinzas: ({ chiado }) => chiado({ f: 3000, f2: 350, d: 1.5, v: 0.35, a: 0.05, tipo: 'bandpass' }),
    sombrio: ({ nota, chiado }) => { [98, 104, 147].forEach((f) => nota({ f, f2: f * 0.94, d: 1.5, v: 0.16, a: 0.25, tipo: ser, corte: 600 })); chiado({ f: 400, f2: 1100, d: 1.2, v: 0.14, a: 0.4, tipo: 'bandpass', q: 3 }); },
    brilho: ({ arpejo }) => arpejo([784, 988, 1175, 1568, 1976], { passo: 0.07, d: 0.5, v: 0.13, tipo: sen }),
    // Capítulos 3 e 4: sino afinado (f = nota), água correndo e vento de tempestade
    sino: ({ nota }, o) => { const f = (o && o.f) || 520; nota({ f, d: 1.3, v: 0.26, tipo: sen }); nota({ f: f * 2.01, d: 0.8, v: 0.1, tipo: sen }); nota({ f: f * 2.98, d: 0.4, v: 0.07, tipo: sen }); nota({ f: f * 5.4, d: 0.12, v: 0.04, tipo: tri }); },
    agua: ({ chiado, nota }) => { chiado({ f: 500, f2: 1600, d: 0.7, v: 0.3, tipo: 'bandpass' }); chiado({ f: 1800, f2: 500, d: 0.9, v: 0.2, tipo: 'bandpass', t: 0.35 }); nota({ f: 300, f2: 620, d: 0.12, v: 0.1, tipo: sen, t: 0.1 }); },
    vento: ({ chiado }) => { chiado({ f: 300, f2: 900, d: 1.2, v: 0.32, tipo: 'bandpass' }); chiado({ f: 900, f2: 260, d: 1.6, v: 0.28, tipo: 'bandpass', t: 0.9 }); },
    gelo: ({ arpejo }) => arpejo([2093, 1760, 1480, 1245], { passo: 0.08, d: 0.45, v: 0.11, tipo: sen }),
    coracao: ({ nota }) => [0, 0.2, 0.95, 1.15].forEach((t, i) => nota({ f: i % 2 ? 58 : 72, f2: 36, d: 0.17, v: 0.75, tipo: sen, t })),
    apagar: ({ chiado, nota }) => { chiado({ f: 1800, f2: 300, d: 0.6, v: 0.32, a: 0.03, tipo: 'bandpass' }); nota({ f: 392, f2: 130, d: 0.7, v: 0.16, tipo: sen }); },
    batidas: ({ nota, chiado }) => [0, 0.2, 0.4, 0.85, 1.03].forEach((t) => { nota({ f: 175, f2: 85, d: 0.08, v: 0.6, tipo: tri, t }); chiado({ f: 800, d: 0.03, v: 0.3, t }); }),
    rangido: ({ nota }) => [0, 0.32, 0.66].forEach((t, i) => nota({ f: 210 + i * 18, meio: 300, f2: 190, d: 0.24, v: 0.13, a: 0.04, tipo: ser, corte: 1000, vib: 28, vibF: 0.07, t })),
    passarinho: ({ nota }) => [0, 0.13, 0.26, 0.62, 0.74].forEach((t, i) => nota({ f: 2300 + (i % 3) * 260, meio: 3100, f2: 2500, d: 0.09, v: 0.16, tipo: sen, t })),
    corvo: ({ nota }) => [0, 0.32].forEach((t) => nota({ f: 520, meio: 640, f2: 400, d: 0.2, v: 0.2, tipo: ser, corte: 1700, vib: 45, vibF: 0.12, t })),
    canecas: ({ nota }) => [0, 0.16, 0.5].forEach((t, i) => { nota({ f: 1350 + i * 140, d: 0.12, v: 0.15, tipo: tri, t }); nota({ f: 240, f2: 150, d: 0.05, v: 0.3, tipo: tri, t }); }),
    fogo: ({ chiado }) => { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) chiado({ f: 1200 + Math.random() * 2600, d: 0.02 + Math.random() * 0.03, v: 0.15 + Math.random() * 0.3, tipo: 'bandpass', t: i * 0.06 + Math.random() * 0.05 }); },

    // bichos
    latido: ({ nota, chiado }) => [0, 0.2].forEach((t) => { nota({ f: 420, meio: 620, f2: 260, d: 0.11, v: 0.34, tipo: ser, corte: 1600, t }); chiado({ f: 1300, d: 0.06, v: 0.18, tipo: 'bandpass', t }); }),
    rosnado: ({ nota, chiado }) => { nota({ f: 84, f2: 68, d: 0.5, v: 0.42, a: 0.05, tipo: ser, corte: 650, vib: 32, vibF: 0.25 }); chiado({ f: 360, f2: 240, d: 0.45, v: 0.25, a: 0.05, tipo: 'bandpass' }); },
    uivo: ({ nota }) => { nota({ f: 270, meio: 520, f2: 330, d: 1.3, v: 0.32, a: 0.12, tipo: tri, vib: 5.5, vibF: 0.025 }); nota({ f: 272, meio: 523, f2: 332, d: 1.3, v: 0.1, a: 0.15, tipo: ser, corte: 900 }); },
    mordida: ({ chiado, nota }) => { chiado({ f: 2600, f2: 500, d: 0.07, v: 0.55 }); nota({ f: 210, f2: 65, d: 0.14, v: 0.5, tipo: tri }); },

    // luta
    balanco: ({ chiado }) => chiado({ f: 900, f2: 2800, d: 0.13, v: 0.36, a: 0.03, tipo: 'bandpass', q: 1.4 }),
    pesado: ({ chiado }) => chiado({ f: 350, f2: 1100, d: 0.24, v: 0.5, a: 0.08, tipo: 'bandpass', q: 1.2 }),
    estocada: ({ chiado }) => chiado({ f: 1600, f2: 4200, d: 0.09, v: 0.34, a: 0.015, tipo: 'bandpass', q: 1.6 }),
    soco: ({ chiado }) => chiado({ f: 600, f2: 1500, d: 0.08, v: 0.34, a: 0.02, tipo: 'bandpass' }),
    tiro: ({ chiado, nota }) => { chiado({ f: 5000, f2: 400, d: 0.22, v: 0.65 }); nota({ f: 160, f2: 42, d: 0.2, v: 0.55, tipo: tri }); },
    flecha: ({ nota, chiado }) => { nota({ f: 290, f2: 150, d: 0.12, v: 0.3, tipo: tri, vib: 40, vibF: 0.1 }); chiado({ f: 2400, f2: 5200, d: 0.14, v: 0.22, tipo: 'bandpass' }); },
    acerto: ({ chiado, nota }) => { chiado({ f: 1900, f2: 500, d: 0.06, v: 0.45 }); nota({ f: 230, f2: 95, d: 0.09, v: 0.42 }); },
    critico: ({ chiado, nota }) => { chiado({ f: 3600, f2: 400, d: 0.13, v: 0.5 }); nota({ f: 310, f2: 70, d: 0.18, v: 0.4 }); nota({ f: 1175, d: 0.22, v: 0.14, t: 0.03 }); },
    errou: ({ chiado }) => chiado({ f: 2200, f2: 800, d: 0.11, v: 0.2, tipo: 'bandpass' }),
    esquiva: ({ chiado, nota }) => { chiado({ f: 800, f2: 2600, d: 0.12, v: 0.25, tipo: 'bandpass' }); nota({ f: 420, f2: 640, d: 0.08, v: 0.14, tipo: tri }); },
    ferido: ({ nota, chiado }) => { nota({ f: 330, f2: 110, d: 0.16, v: 0.36 }); chiado({ f: 900, f2: 300, d: 0.1, v: 0.35 }); },
    desmaio: ({ arpejo }) => arpejo([392, 330, 262, 196], { passo: 0.17, d: 0.36, v: 0.28, tipo: tri }),
    quebrar: ({ chiado, nota }) => { chiado({ f: 1500, f2: 300, d: 0.28, v: 0.6 }); [0, 0.06, 0.13].forEach((t) => nota({ f: 260 - t * 700, f2: 90, d: 0.07, v: 0.35, tipo: tri, t })); },
    dissipar: ({ chiado, nota }) => { chiado({ f: 2600, f2: 400, d: 0.55, v: 0.32, a: 0.03, tipo: 'bandpass' }); nota({ f: 520, f2: 90, d: 0.5, v: 0.17, tipo: ser, corte: 1100 }); },
    libertar: ({ chiado, arpejo }) => { chiado({ f: 900, f2: 3200, d: 0.7, v: 0.2, a: 0.1, tipo: 'bandpass' }); arpejo([330, 440, 554, 659], { passo: 0.1, d: 0.4, v: 0.17, tipo: sen, t: 0.1 }); },
    furia: ({ nota, chiado }) => { nota({ f: 120, meio: 190, f2: 60, d: 0.9, v: 0.4, a: 0.05, tipo: ser, corte: 900, vib: 26, vibF: 0.2 }); chiado({ f: 700, f2: 260, d: 0.8, v: 0.4, a: 0.05, tipo: 'bandpass' }); },
    chefe: ({ nota }) => { [0, 0.4].forEach((t) => nota({ f: 80, f2: 40, d: 0.4, v: 0.65, tipo: sen, t })); [110, 131, 156].forEach((f) => nota({ f, d: 1.4, v: 0.15, a: 0.05, t: 0.4, tipo: ser, corte: 800 })); },
    invocar: ({ nota, chiado }) => { nota({ f: 130, f2: 780, d: 0.65, v: 0.2, a: 0.08, tipo: tri, vib: 14, vibF: 0.08 }); chiado({ f: 500, f2: 3500, d: 0.65, v: 0.18, a: 0.2, tipo: 'bandpass' }); },
    surgir: ({ chiado, nota }) => { chiado({ f: 3500, f2: 200, d: 0.4, v: 0.4 }); nota({ f: 220, f2: 55, d: 0.4, v: 0.4, tipo: ser, corte: 900 }); },
    cura: ({ arpejo }) => arpejo([659, 988], { passo: 0.06, d: 0.2, v: 0.13, tipo: sen }),
    pocao: ({ nota, arpejo }) => { [0, 0.11, 0.22].forEach((t) => nota({ f: 190, f2: 390, d: 0.07, v: 0.36, tipo: sen, t })); arpejo([523, 659, 784], { passo: 0.07, d: 0.25, v: 0.18, tipo: tri, t: 0.34 }); },
    comer: ({ chiado }) => [0, 0.14, 0.28].forEach((t) => chiado({ f: 1700, f2: 600, d: 0.06, v: 0.5, tipo: 'bandpass', t })),
    xp: ({ nota }) => { const f = 880 + Math.random() * 260; nota({ f, f2: f * 1.35, d: 0.08, v: 0.17, tipo: sen }); },
    nivel: ({ arpejo, nota }) => { arpejo([392, 523, 659, 784, 1047], { passo: 0.09, d: 0.36, v: 0.2 }); [523, 659, 784].forEach((f) => nota({ f, d: 0.8, v: 0.11, t: 0.46, tipo: tri })); },

    // mundo
    pulo: ({ nota }) => nota({ f: 210, f2: 430, d: 0.12, v: 0.2, tipo: tri }),
    porta: ({ nota, chiado }) => { nota({ f: 130, meio: 180, f2: 115, d: 0.22, v: 0.13, a: 0.03, tipo: ser, corte: 800, vib: 24, vibF: 0.08 }); nota({ f: 120, f2: 60, d: 0.09, v: 0.5, tipo: tri, t: 0.2 }); chiado({ f: 600, d: 0.05, v: 0.3, t: 0.2 }); },
    escada: ({ nota, chiado }) => [0, 0.13, 0.26, 0.39].forEach((t, i) => { nota({ f: 150 + (i % 2) * 22, f2: 80, d: 0.06, v: 0.42, tipo: tri, t }); chiado({ f: 700, d: 0.03, v: 0.22, t }); }),
    passagem: ({ chiado }) => chiado({ f: 350, f2: 1200, d: 0.4, v: 0.22, a: 0.1, tipo: 'bandpass' }),
    cama: ({ chiado }) => { chiado({ f: 1000, f2: 350, d: 0.25, v: 0.35, a: 0.03 }); chiado({ f: 700, f2: 1300, d: 0.2, v: 0.2, a: 0.04, tipo: 'bandpass', t: 0.2 }); },
    bau: ({ nota, chiado }) => { nota({ f: 160, meio: 260, f2: 200, d: 0.26, v: 0.14, a: 0.03, tipo: ser, corte: 1000, vib: 22, vibF: 0.08 }); chiado({ f: 900, d: 0.05, v: 0.35 }); },
    martelo: ({ nota, chiado }) => { chiado({ f: 3600, f2: 1200, d: 0.05, v: 0.4, tipo: 'bandpass' }); nota({ f: 190, f2: 70, d: 0.12, v: 0.6, tipo: tri }); [1480, 2230, 3310].forEach((f, i) => nota({ f, d: 0.34 - i * 0.08, v: 0.13 - i * 0.03, tipo: sen })); }, // ferraria
    bau_fecha: ({ nota, chiado }) => { nota({ f: 140, f2: 58, d: 0.13, v: 0.6, tipo: tri }); chiado({ f: 900, d: 0.05, v: 0.35 }); },
    // cozinha: um som para cada coisa que se faz, e um para cada coisa pronta
    corte: ({ nota, chiado }) => { chiado({ f: 3200, f2: 1400, d: 0.05, v: 0.3, tipo: 'bandpass' }); nota({ f: 210, f2: 95, d: 0.08, v: 0.5, tipo: tri, t: 0.03 }); chiado({ f: 900, d: 0.03, v: 0.25, t: 0.03 }); },
    corte_torto: ({ nota, chiado }) => { nota({ f: 150, f2: 70, d: 0.14, v: 0.4, tipo: tri }); chiado({ f: 500, d: 0.09, v: 0.25 }); },
    borbulha: ({ nota }) => [0, 0.09, 0.2].forEach((t) => { const f = 170 + Math.random() * 240; nota({ f, f2: f * 2.1, d: 0.07, v: 0.16, tipo: sen, t: t + Math.random() * 0.05 }); }),
    estala: ({ chiado }) => [0, 0.07, 0.19].forEach((t) => chiado({ f: 2400 + Math.random() * 2400, d: 0.016, v: 0.14, tipo: 'bandpass', t: t + Math.random() * 0.04 })),
    transborda: ({ chiado }) => chiado({ f: 5200, f2: 2600, d: 0.35, v: 0.13, a: 0.04, tipo: 'bandpass' }),
    tempero: ({ chiado }) => [0, 0.09, 0.18].forEach((t) => chiado({ f: 6200, f2: 4200, d: 0.045, v: 0.3, a: 0.01, tipo: 'bandpass', t })),
    esteira: ({ nota, chiado }) => { nota({ f: 74, f2: 60, d: 0.09, v: 0.2, tipo: tri }); chiado({ f: 420, d: 0.05, v: 0.1 }); nota({ f: 88, f2: 70, d: 0.07, v: 0.14, tipo: tri, t: 0.16 }); },
    concha: ({ nota, chiado }) => { chiado({ f: 700, f2: 1500, d: 0.16, v: 0.2, tipo: 'bandpass' }); nota({ f: 260, f2: 520, d: 0.1, v: 0.16, tipo: sen, t: 0.05 }); },
    pingo: ({ nota }) => { nota({ f: 420, f2: 190, d: 0.08, v: 0.3, tipo: tri }); nota({ f: 640, f2: 900, d: 0.05, v: 0.1, tipo: sen, t: 0.05 }); },
    // Pedra da Volta (js/pedra.js)
    pedra_liga: ({ nota, chiado }) => { [330, 494, 659].forEach((f, i) => nota({ f, d: 0.7, a: 0.05, v: 0.1, tipo: sen, t: i * 0.09, vib: 6, vibF: 0.01 })); chiado({ f: 2400, f2: 5200, d: 0.5, v: 0.04, tipo: 'bandpass', a: 0.1 }); },
    pedra_sobe: ({ nota, arpejo }) => { nota({ f: 165, f2: 660, d: 1.1, a: 0.25, v: 0.14, tipo: tri }); arpejo([659, 784, 988, 1175, 1319, 1568, 1976, 2349], { passo: 0.13, d: 0.22, v: 0.07, tipo: sen }); },
    pedra_vai: ({ nota, chiado }) => { nota({ f: 1760, f2: 110, d: 0.45, v: 0.16, tipo: tri }); chiado({ f: 6000, f2: 300, d: 0.5, v: 0.2, tipo: 'bandpass' }); nota({ f: 82, f2: 41, d: 0.5, v: 0.26, tipo: sen }); },
    pedra_chega: ({ nota, chiado, arpejo }) => { chiado({ f: 400, f2: 6000, d: 0.25, v: 0.14, tipo: 'bandpass' }); nota({ f: 98, f2: 55, d: 0.4, v: 0.24, tipo: sen, t: 0.22 }); arpejo([1976, 1568, 1319, 988], { passo: 0.1, d: 0.5, v: 0.08, tipo: sen, t: 0.24 }); },
    servido: ({ nota }) => [[784, 0], [1175, 0.08]].forEach(([f, t]) => { nota({ f, d: 0.4, v: 0.18, tipo: sen, t }); nota({ f: f * 2.76, d: 0.12, v: 0.05, tipo: tri, t }); }),
    passo_feito: ({ arpejo, nota }) => { arpejo([392, 523, 659, 784], { passo: 0.09, d: 0.2, v: 0.22, tipo: tri }); [523, 659, 1047].forEach((f) => nota({ f, d: 0.7, v: 0.12, tipo: tri, t: 0.38 })); },
    prato_feito: ({ arpejo, nota }) => { arpejo([523, 523, 523, 698, 880], { passo: 0.12, d: 0.18, v: 0.2, tipo: tri }); [698, 880, 1047, 1397].forEach((f) => nota({ f, d: 1.1, v: 0.11, tipo: tri, t: 0.62 })); },
    pino: ({ nota }) => { nota({ f: 1250, d: 0.03, v: 0.24 }); nota({ f: 1700, d: 0.09, v: 0.2, t: 0.03, tipo: tri }); },
    alaude: ({ nota }) => { const e = [262, 294, 330, 392, 440, 523][(Math.random() * 6) | 0]; nota({ f: e, d: 0.5, v: 0.3, a: 0.005, tipo: 'triangle' }); nota({ f: e * 2, d: 0.22, v: 0.08, tipo: 'triangle' }); },
    trovao: ({ nota, chiado }) => { chiado({ f: 3800, f2: 300, d: 0.22, v: 0.6 }); chiado({ f: 260, f2: 60, d: 2.1, v: 0.75, a: 0.05, t: 0.08 }); nota({ f: 62, f2: 34, d: 1.6, v: 0.4, t: 0.1, a: 0.05 }); },
    onda: ({ chiado }) => { chiado({ f: 500, f2: 1700, d: 0.5, v: 0.32, a: 0.25, tipo: 'bandpass', q: 0.8 }); chiado({ f: 2400, f2: 700, d: 0.8, v: 0.22, a: 0.1, t: 0.4, tipo: 'bandpass', q: 0.7 }); },
    ranger: ({ nota }) => { nota({ f: 150, f2: 118, d: 0.4, v: 0.13, a: 0.08, tipo: 'sawtooth', corte: 700 }); nota({ f: 122, f2: 160, d: 0.3, v: 0.1, a: 0.06, t: 0.36, tipo: 'sawtooth', corte: 600 }); },
    chuva: ({ chiado }) => chiado({ f: 5200, f2: 4200, d: 1.7, v: 0.13, a: 0.5 }),
    baque: ({ nota, chiado }) => { nota({ f: 120, f2: 44, d: 0.3, v: 0.7 }); chiado({ f: 900, f2: 200, d: 0.28, v: 0.5 }); chiado({ f: 2600, d: 0.08, v: 0.3 }); },
    vento: ({ chiado }) => chiado({ f: 420, f2: 900, d: 1.8, v: 0.2, a: 0.8, tipo: 'bandpass', q: 2.4 }),
    sinoNavio: ({ nota }) => { [880, 1320, 2217].forEach((f, i) => nota({ f, d: 1.2 - i * 0.3, v: 0.22 / (i + 1), a: 0.003 })); },
    gazua: ({ nota, chiado }) => { nota({ f: 240, f2: 140, d: 0.11, v: 0.28 }); chiado({ f: 3200, d: 0.04, v: 0.3 }); },
    // a terra sem nome (Ato II, Capítulo 6): vento comprido entre as ruínas, e uma vinheta grave, de mistério
    ventania: ({ chiado }) => { chiado({ f: 240, f2: 560, d: 2.4, v: 0.34, a: 1.1, tipo: 'bandpass', q: 3 }); chiado({ f: 700, f2: 320, d: 2.2, v: 0.2, a: 0.9, tipo: 'bandpass', q: 6, t: 1.2 }); },
    cadeado: ({ chiado, arpejo }) => { chiado({ f: 2600, d: 0.04, v: 0.45 }); arpejo([659, 880, 1109], { passo: 0.07, d: 0.25, v: 0.22, tipo: tri, t: 0.07 }); },
  };

  // ---------- tocar ----------
  let ctx = null, mestre = null, nasceu = 0;
  const som = () => VA.som || { geral: 5, efeitos: 100, mudo: false };
  const volume = () => (som().mudo ? 0 : (som().geral / 100) * (som().efeitos / 100));
  // o navegador só libera áudio depois do primeiro clique ou tecla
  function acordar() {
    if (!AC) return;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return; }
      nasceu = performance.now();
      const lim = ctx.createDynamicsCompressor(); // segura os picos quando vários sons tocam juntos
      lim.threshold.value = -8; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.12;
      mestre = ctx.createGain();
      mestre.gain.value = volume();
      lim.connect(mestre); mestre.connect(ctx.destination);
      ctx.entrada = lim;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  window.addEventListener('pointerdown', acordar, true);
  window.addEventListener('keydown', acordar, true);
  // touchend/pointerup: em celular, o dedo encostando ainda não conta como gesto; só soltar conta
  window.addEventListener('pointerup', acordar, true);

  // sons de menu dividem a vez (um clique não toca três sons juntos); os outros têm um intervalo mínimo
  const MENU = new Set(['passar', 'clicar', 'voltar', 'abrir', 'avancar', 'slot', 'mochila']);
  const PREMIO = new Set(['item', 'aviso', 'missao', 'pagina']);
  const ESPERA = { letra: 35, rosnado: 350, uivo: 1200, porta: 250, acerto: 45, xp: 45, negado: 180, sombrio: 900, objetivo: 400, moeda: 120, dissipar: 90, libertar: 200 };
  const ultimo = {};
  const sfx = (VA.sfx = function (nome, o) {
    if (!ctx || !SONS[nome]) return;
    const agora = performance.now();
    if (ctx.state !== 'running' && agora - nasceu > 400) return;
    const v = volume();
    if (v <= 0) return;
    const grupo = MENU.has(nome) ? 'menu' : PREMIO.has(nome) ? 'premio' : nome;
    const u = ultimo[grupo], espera = grupo === 'menu' ? 60 : grupo === 'premio' ? 250 : ESPERA[nome] || 30;
    // passar o mouse não segura o som do clique que vem logo depois
    if (u && agora - u.t < espera && !(u.nome === 'passar' && nome !== 'passar')) return;
    ultimo[grupo] = { t: agora, nome };
    o = o || {};
    try {
      mestre.gain.value = v;
      let saida = ctx.entrada;
      if (o.vol !== undefined) { saida = ctx.createGain(); saida.gain.value = o.vol; saida.connect(ctx.entrada); }
      SONS[nome](kit(ctx, saida), o);
      if (nome === 'sino' && VA.som && VA.som.abaixar) VA.som.abaixar(2600); // dá para ouvir a nota
      sfx.tocados = (sfx.tocados || 0) + 1;
    } catch (e) { console.warn('[VANAE] som', nome, e); } // som nunca pode travar o jogo
  });
  sfx.aplicar = () => { if (mestre) mestre.gain.value = volume(); };
  sfx.acordar = acordar; // o controle também tenta liberar o som (js/controles.js)
  sfx.contexto = () => ctx; // a música passa pelo mesmo contexto (js/som.js)
  sfx.acordado = () => !!ctx && ctx.state === 'running';
  sfx.nomes = Object.keys(SONS);
  // desenha o som sem tocar (para testes): devolve as amostras
  sfx.gravar = async (nome, o) => {
    const c = new OFF(1, 44100 * 3, 44100);
    SONS[nome](kit(c, c.destination), o || {});
    return (await c.startRendering()).getChannelData(0);
  };
  // volume menor quanto mais longe do herói (0 = fora do alcance)
  sfx.perto = (cena, x, y, alcance) => (cena && cena.player ? Math.max(0, 1 - Math.hypot(cena.player.x - x, cena.player.y - y) / (alcance || 160)) : 0);

  // ---------- diálogos: voz de cada personagem e sons que o narrador descreve ----------
  const VOZ = { anao: 135, barbaro: 115, templario: 165, paladina: 300, pirata: 185, youssef: 105, laysa: 275, guarda: 125, bento: 120, lia: 290, vera: 235, imperial: 128, ivo: 190, olga: 240, mila: 360, eloi: 130, encapuzado: 88, pai: 96, maria: 280 };
  sfx.voz = (f) => {
    if (!f.n) return 0; // narrador: batidinha neutra
    if (/dama/i.test(f.n)) return 82;
    if (VOZ[f.c]) return VOZ[f.c];
    let h = 0;
    for (const ch of String(f.n)) h = (h * 31 + ch.charCodeAt(0)) % 997;
    return 150 + (h % 130);
  };
  const DEIXAS = [
    [/Troy late/, 'latido'],
    [/rosn/i, 'rosnado'],
    [/\buivo\b/, 'uivo'],
    [/Três batidas/, 'batidas'],
    [/^Um grito|Jack GRITA/, 'susto'],
    [/coração/, 'coracao'],
    [/suspiro|se apaga/, 'apagar'],
    [/chão tremer/, 'tremor'],
    [/rodas rangendo/, 'rangido'],
    [/passarinho canta|^Amanhece/, 'passarinho'],
    [/corvo/, 'corvo'],
    [/canecas batendo/, 'canecas'],
    [/(fogo|fogueira) estala/i, 'fogo'],
    [/runas .*acendem|metal brilha/, 'brilho'],
    [/gelad[oa]/i, 'gelo'],
    [/toma (a )?forma|névoa roxa|aura negra|olhos .*roxos|sussurr|pontinhos roxos|boca não mexe|capuz escuro/i, 'sombrio'],
  ];
  sfx.deixa = (f) => {
    if (f.som) { if (Array.isArray(f.som)) sfx(...f.som); else sfx(f.som); return; } // som escolhido para esta frase
    if (f.n) { if (/dama/i.test(f.n)) sfx('sombrio', { vol: 0.6 }); return; }
    const d = DEIXAS.find(([re]) => re.test(f.t));
    if (d) sfx(d[1]);
  };

  // ---------- menus: todo botão, opção e espaço de item ----------
  const BOTOES = 'button, label.opcao, #pausa a';
  let sobre = null;
  document.addEventListener('pointerover', (e) => {
    const b = e.target.closest ? e.target.closest(BOTOES) : null;
    if (b && b !== sobre && !b.disabled) sfx('passar');
    sobre = b;
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest) return;
    if (e.target.closest('.slot')) return sfx('slot');
    const b = e.target.closest(BOTOES);
    if (b && !b.disabled) sfx(/voltar|fechar|-nao$|pausa-continuar/.test(b.id) ? 'voltar' : 'clicar');
  }, true);

  // soltar uma barra de volume toca uma amostra, para ouvir como ficou
  window.addEventListener('DOMContentLoaded', () => {
    ['som-geral', 'som-efeitos'].forEach((id) => { const r = document.getElementById(id); if (r) r.addEventListener('change', () => sfx('moeda')); });
  });
})();
