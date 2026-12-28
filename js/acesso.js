// VANAE — login com Discord. Só abre o menu para quem está na lista do banco (tabela vanae_acesso).
// O main.js espera VA.acesso.entrar() terminar antes de ligar o menu.
// Para testar no PC sem login: http://localhost:8137/?semlogin (só funciona em localhost).
// Com ?semlogin=dev entra como desenvolvedor (aba Dev, modo deus e cenário de teste).
//
// DESENVOLVEDOR: conta própria, com usuário e senha, criada no painel do Supabase e liberada em banco/desenvolvedor.sql.
// Quem confere é o banco (função vanae_dev). Em localhost o botão entra sem senha. O save do desenvolvedor é separado do save dos jogadores.
(function () {
  const VA = window.VA;
  const $ = (id) => document.getElementById(id);
  const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.min.js';
  const CHAVE_LOGIN = 'vanae-auth'; // própria do VANAE: a Lagoa fica no mesmo endereço (fekkho.github.io)
  const DOMINIO_DEV = '@vanae.local'; // o Supabase pede um e-mail; a pessoa digita só o usuário
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname), DEV_LOCAL = 'vanae_dev_local';
  const LIMITE = 15000; // ms até desistir de esperar o servidor

  let cliente = null;
  function conectar() {
    const cfg = window.VANAE_CONFIG || {};
    if (!cfg.supabaseUrl || !cfg.supabaseKey) return Promise.reject(new Error('sem_config'));
    if (!cliente) {
      cliente = new Promise((ok, falha) => {
        const criar = () => ok(window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
          auth: { storageKey: CHAVE_LOGIN, flowType: 'pkce' },
        }));
        if (window.supabase) { criar(); return; }
        const s = document.createElement('script');
        s.src = LIB;
        s.onload = criar;
        s.onerror = () => { cliente = null; s.remove(); falha(new Error('rede')); };
        document.head.append(s);
      });
    }
    return cliente;
  }

  // pergunta ao banco se a conta logada pode jogar: null = ninguém logado
  async function conferir() {
    const sb = await conectar();
    const { data, error } = await sb.auth.getSession();
    if (error && error.name === 'AuthRetryableFetchError') throw error;
    if (!data || !data.session) return null;
    if (((data.session.user || {}).app_metadata || {}).provider === 'email') { // conta de desenvolvedor
      const d = await sb.rpc('vanae_dev');
      if (d.error && (d.error.code === 'PGRST301' || /JWT/i.test(d.error.message || ''))) return null;
      if (d.error) throw d.error;
      if (d.data === true) return { liberado: true, usuario: 'Desenvolvedor', dev: true };
      await sb.auth.signOut({ scope: 'local' }); throw new Error('nao_dev');
    }
    const r = await sb.rpc('vanae_entrar');
    if (r.error) {
      if (r.error.code === 'PGRST301' || /sem_login|JWT/i.test(r.error.message || '')) return null; // login vencido
      throw r.error;
    }
    return r.data;
  }
  const comLimite = (p) => {
    let t;
    return Promise.race([p, new Promise((_, falha) => { t = setTimeout(() => falha(new Error('tempo')), LIMITE); })])
      .finally(() => clearTimeout(t));
  };

  function explicar(e) {
    if (e && e.message === 'nao_dev') return 'Esta conta não é de desenvolvedor.';
    if (e && (e.code === 'invalid_credentials' || /invalid login/i.test(e.message || ''))) return 'Usuário ou senha errados.';
    if (e && e.message === 'sem_config') return 'O login ainda não foi configurado.';
    if (e && (e.code === 'PGRST202' || e.code === '42883')) return 'A lista de acesso ainda não foi criada no banco.';
    return 'Sem conexão com o servidor. Confira sua internet e tente de novo.';
  }

  // mostra a mensagem e o botão do login; acao null = botão parado (esperando)
  function mostrar(msg, rotulo, acao) {
    $('sem-acesso').classList.add('oculto');
    $('menu-login').classList.remove('oculto');
    $('login-msg').textContent = msg;
    const b = $('btn-entrar');
    b.querySelector('span').textContent = rotulo;
    b.disabled = !acao;
    b.onclick = acao;
    $('login-dev').classList.toggle('oculto', !acao); if (!acao) $('form-dev').classList.add('oculto');
    if (acao) VA.carregando.fim();
  }

  // entrou no Discord, mas não pode jogar: aviso em tela cheia. encerrado = já fez parte do teste, e o tempo dela acabou
  function negar(usuario, encerrado, conferirDeNovo) {
    document.querySelectorAll('#sem-acesso [data-aviso]').forEach((x) => x.classList.toggle('oculto', (x.dataset.aviso === 'encerrado') !== encerrado));
    $('sem-acesso').setAttribute('aria-labelledby', encerrado ? 'sem-acesso-fim' : 'sem-acesso-titulo');
    $('menu-login').classList.add('oculto');
    $('sem-acesso-conta').textContent = '@' + usuario;
    $('sem-acesso-conferir').onclick = conferirDeNovo;
    $('sem-acesso-trocar').onclick = sair;
    $('sem-acesso').classList.remove('oculto');
    VA.carregando.fim();
    $('sem-acesso').querySelector('.sem-acesso-folha').focus();
  }

  async function login() {
    mostrar('Abrindo o Discord…', 'Aguarde', null);
    try {
      const sb = await comLimite(conectar());
      const { error } = await sb.auth.signInWithOAuth({
        provider: 'discord',
        options: { redirectTo: location.origin + location.pathname, scopes: 'identify' },
      });
      if (error) throw error;
    } catch (e) { mostrar(explicar(e), 'Tentar de novo', login); }
  }

  async function sair() {
    try { await (await conectar()).auth.signOut({ scope: 'local' }); } catch (e) { /* sai mesmo sem rede */ }
    try { localStorage.removeItem(CHAVE_LOGIN); sessionStorage.removeItem(DEV_LOCAL); } catch (e) { /* ok */ }
    location.reload();
  }

  // o desenvolvedor tem save e conquistas só dele: o que ele testa não mistura com o que ele joga
  function virarDev() { VA.acesso.dev = true; VA.CHAVE_SAVE = VA.CHAVE_SAVE_DEV; VA.conquistas.usarDev(); }

  function liberar(usuario) {
    $('menu-login').classList.add('oculto');
    $('menu-nav').classList.remove('oculto');
    if (VA.testes) VA.testes.montarDeus(); // o modo deus depende de quem entrou
    if (!usuario) return;
    $('conta-nome').textContent = VA.acesso.dev ? usuario : '@' + usuario;
    $('conta').classList.remove('oculto');
    $('btn-sair').onclick = sair;
  }

  // só termina quando a pessoa tem acesso
  function entrar() {
    const q = new URLSearchParams(location.search);
    if (LOCAL && q.has('semlogin')) { VA.acesso.usuario = q.get('semlogin'); if (VA.acesso.usuario === 'dev') virarDev(); liberar(''); return Promise.resolve(); }
    if (LOCAL && sessionStorage.getItem(DEV_LOCAL)) { virarDev(); liberar('Desenvolvedor'); return Promise.resolve(); }
    const CONVITE = 'O VANAE está em teste fechado. Entre com o Discord para jogar.';
    if (!location.protocol.startsWith('http')) {
      mostrar('O login só funciona no site do jogo, não no arquivo aberto direto do computador.', 'Indisponível', null);
      return new Promise(() => {});
    }
    // o Discord devolve o erro pelo endereço (pode vir depois do ?, do # ou dos dois)
    const erro = q.get('error') || new URLSearchParams(location.hash.slice(1)).get('error');
    const voltou = q.has('code');
    if (erro) history.replaceState(null, '', location.pathname);

    return new Promise((pronto) => {
      const tentar = async () => {
        mostrar('Conferindo seu acesso…', 'Aguarde', null);
        try {
          const r = await comLimite(conferir());
          if (r && r.liberado === true) { VA.acesso.usuario = r.usuario; if (r.dev) virarDev(); liberar(r.usuario); pronto(); }
          else if (r) negar(r.usuario, r.encerrado === true, tentar);
          else if (voltou) { history.replaceState(null, '', location.pathname); mostrar('O Discord não concluiu o login. Tente de novo.', 'Entrar com Discord', login); }
          else mostrar(CONVITE, 'Entrar com Discord', login);
        } catch (e) { mostrar(explicar(e), 'Tentar de novo', tentar); }
      };
      $('login-dev').onclick = () => {
        if (LOCAL) { sessionStorage.setItem(DEV_LOCAL, '1'); virarDev(); liberar('Desenvolvedor'); pronto(); return; }
        const f = $('form-dev'); f.classList.toggle('oculto'); if (!f.classList.contains('oculto')) $('dev-usuario').focus();
      };
      $('form-dev').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') $('form-dev').classList.add('oculto'); }); // as letras não mexem no menu
      $('form-dev').onsubmit = async (e) => {
        e.preventDefault(); const u = $('dev-usuario').value.trim().toLowerCase(), s = $('dev-senha').value; if (!u || !s) return;
        $('dev-senha').value = ''; mostrar('Conferindo a senha…', 'Aguarde', null);
        try {
          const sb = await comLimite(conectar()), { error } = await comLimite(sb.auth.signInWithPassword({ email: u.includes('@') ? u : u + DOMINIO_DEV, password: s }));
          if (error) throw error; await tentar();
        } catch (x) { mostrar(explicar(x), 'Entrar com Discord', login); $('form-dev').classList.remove('oculto'); $('dev-senha').focus(); }
      };
      if (erro) mostrar(erro === 'access_denied' ? 'Login cancelado.' : 'O Discord não concluiu o login. Tente de novo.', 'Entrar com Discord', login);
      else tentar();
    });
  }

  VA.acesso = { entrar };
})();
