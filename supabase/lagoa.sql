-- =====================================================================
--  LAGOA POUCAS BOLAS · contas, moedas, loja e rankings
--  Rode no projeto Supabase da Lagoa (não no do site Pepino).
--  Como usar: Supabase > SQL Editor > New query > cole TUDO > Run.
--  Pode rodar de novo sem problema: não apaga o progresso de ninguém.
--
--  O navegador nunca grava direto nas tabelas. Ele só chama as funções
--  daqui, e o banco recalcula pontos, moedas e preços por conta própria.
--  Mudou peixe, raridade ou preço no jogo? Mude aqui também e rode de novo.
-- =====================================================================

-- ---------- regras do jogo (iguais às de js/data.js e js/items.js) ----------
create table if not exists public.lagoa_especies (
  id       text primary key,
  raridade text not null,
  pontos   int not null,
  moedas   int not null,
  puxada   double precision not null,
  tempo    int not null,
  min_cm   double precision not null,
  max_cm   double precision not null
);
insert into public.lagoa_especies
select e.id, e.raridade, r.pontos, r.moedas, r.puxada, r.tempo, e.min_cm, e.max_cm
from (values
  ('lambari', 'comum', 6, 14), ('tilapia', 'comum', 15, 35), ('cara', 'comum', 8, 18), ('mandi', 'comum', 10, 25),
  ('baiacu', 'incomum', 8, 20), ('traira', 'incomum', 25, 50), ('piranha', 'incomum', 15, 30), ('pacu', 'incomum', 30, 60),
  ('carpa', 'raro', 35, 70), ('tucunare', 'raro', 30, 65), ('pintado', 'raro', 50, 100),
  ('pirarucu', 'epico', 120, 250), ('peixelua', 'epico', 40, 90),
  ('reibolota', 'lendario', 60, 120)
) as e (id, raridade, min_cm, max_cm)
join (values
  ('comum', 10, 3, 0.50, 0), ('incomum', 25, 8, 0.40, 0), ('raro', 60, 20, 0.32, 3),
  ('epico', 150, 50, 0.27, 5), ('lendario', 500, 200, 0.24, 8)
) as r (raridade, pontos, moedas, puxada, tempo) using (raridade)
on conflict (id) do update set raridade = excluded.raridade, pontos = excluded.pontos, moedas = excluded.moedas,
  puxada = excluded.puxada, tempo = excluded.tempo, min_cm = excluded.min_cm, max_cm = excluded.max_cm;

create table if not exists public.lagoa_itens (
  id     text primary key,
  slot   text not null,
  preco  int not null check (preco >= 0),
  puxada double precision not null default 1
);
insert into public.lagoa_itens (id, slot, preco, puxada) values
  ('vara_bambu', 'vara', 0, 1), ('vara_fibra', 'vara', 800, 1), ('vara_carbono', 'vara', 2500, 1.12),
  ('vara_rio', 'vara', 7000, 1.2), ('vara_rei', 'vara', 18000, 1.28),
  ('chapeu_bone', 'chapeu', 0, 1), ('chapeu_nenhum', 'chapeu', 0, 1), ('chapeu_boneaz', 'chapeu', 80, 1),
  ('chapeu_gorro', 'chapeu', 150, 1), ('chapeu_balde', 'chapeu', 260, 1), ('chapeu_palha', 'chapeu', 420, 1),
  ('chapeu_capitao', 'chapeu', 1200, 1), ('chapeu_coroa', 'chapeu', 5000, 1),
  ('casaco_oliva', 'casaco', 0, 1), ('casaco_marinho', 'casaco', 120, 1), ('casaco_xadrez', 'casaco', 300, 1),
  ('casaco_colete', 'casaco', 450, 1), ('casaco_chuva', 'casaco', 700, 1), ('casaco_couro', 'casaco', 1500, 1),
  ('calca_jeans', 'calca', 0, 1), ('calca_caqui', 'calca', 100, 1), ('calca_camufla', 'calca', 220, 1), ('calca_galocha', 'calca', 480, 1),
  ('barba_curta', 'barba', 0, 1), ('barba_nenhuma', 'barba', 0, 1), ('barba_bigode', 'barba', 90, 1),
  ('barba_ruiva', 'barba', 140, 1), ('barba_grisalha', 'barba', 200, 1), ('barba_velho', 'barba', 650, 1),
  ('pele_1', 'pele', 0, 1), ('pele_2', 'pele', 0, 1), ('pele_3', 'pele', 0, 1), ('pele_4', 'pele', 0, 1), ('pele_5', 'pele', 0, 1)
on conflict (id) do update set slot = excluded.slot, preco = excluded.preco, puxada = excluded.puxada;

-- ---------- jogadores e partidas ----------
create table if not exists public.lagoa_jogadores (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  nome      text not null default 'Pescador',
  foto      text,
  moedas    int not null default 0 check (moedas >= 0),
  album     jsonb not null default '{}'::jsonb,   -- { "carpa": { "count": 2, "best": 51.3 } }
  itens     text[] not null default '{}',         -- itens comprados
  visual    jsonb not null default '{}'::jsonb,   -- { "vara": "vara_fibra", ... }
  recorde   int not null default 0,
  partidas  int not null default 0,
  peixes    int not null default 0,
  criado_em timestamptz not null default now()
);
create table if not exists public.lagoa_partidas (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.lagoa_jogadores (user_id) on delete cascade,
  vara    text not null,
  inicio  timestamptz not null default clock_timestamp(),
  fim     timestamptz,            -- vazio enquanto a partida está aberta
  pontos  int not null default 0,
  moedas  int not null default 0,
  peixes  int not null default 0
);
create index if not exists lagoa_partidas_jogador on public.lagoa_partidas (user_id, pontos desc);
create index if not exists lagoa_partidas_fim on public.lagoa_partidas (fim);

-- ninguém lê nem escreve direto: só pelas funções abaixo
alter table public.lagoa_especies  enable row level security;
alter table public.lagoa_itens     enable row level security;
alter table public.lagoa_jogadores enable row level security;
alter table public.lagoa_partidas  enable row level security;
revoke all on public.lagoa_especies, public.lagoa_itens, public.lagoa_jogadores, public.lagoa_partidas from anon, authenticated;

-- ---------- funções internas ----------
create or replace function public.lagoa_estado(p_user uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nome', nome, 'foto', foto, 'moedas', moedas, 'album', album, 'itens', to_jsonb(itens),
    'visual', visual, 'recorde', recorde, 'partidas', partidas, 'peixes', peixes)
  from public.lagoa_jogadores where user_id = p_user;
$$;

-- a semana vira na segunda-feira, meia-noite, horário de Brasília
create or replace function public.lagoa_semana()
returns timestamptz language sql stable set search_path = '' as $$
  select date_trunc('week', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo';
$$;

-- ---------- ENTRAR: cria ou atualiza o jogador a cada login ----------
--  p_local = progresso de quem já jogava sem conta. Só vale na criação e tem teto,
--  porque vem do navegador. O recorde antigo não entra: o banco não viu a partida.
create or replace function public.lagoa_entrar(p_local jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := auth.uid();
  d jsonb; v_nome text; v_foto text;
  esp record; n int; v_album jsonb := '{}'; v_peixes int := 0;
  v_itens text[]; v_moedas int; v_gasto int; v_visual jsonb;
  teto constant int := 5000;
begin
  if eu is null then raise exception 'sem_login'; end if;
  -- identities vem do Discord e o usuário não consegue editar (raw_user_meta_data ele consegue)
  select identity_data into d from auth.identities
    where user_id = eu and provider = 'discord' order by last_sign_in_at desc nulls last limit 1;
  if d is null then raise exception 'sem_discord'; end if;
  v_nome := left(coalesce(nullif(trim(d #>> '{custom_claims,global_name}'), ''), nullif(trim(d ->> 'full_name'), ''),
    nullif(split_part(d ->> 'name', '#', 1), ''), 'Pescador'), 40);
  v_foto := case when d ->> 'avatar_url' like 'https://cdn.discordapp.com/%' then left(d ->> 'avatar_url', 300) end;

  insert into public.lagoa_jogadores (user_id, nome, foto) values (eu, v_nome, v_foto) on conflict (user_id) do nothing;
  if found and jsonb_typeof(p_local) = 'object' then
    begin
      for esp in select * from public.lagoa_especies loop
        n := least(greatest(coalesce((p_local #>> array['album', esp.id, 'count'])::int, 0), 0), 9999);
        if n > 0 then
          v_album := v_album || jsonb_build_object(esp.id, jsonb_build_object('count', n, 'best',
            least(greatest(coalesce((p_local #>> array['album', esp.id, 'best'])::double precision, esp.min_cm), esp.min_cm), esp.max_cm)));
          v_peixes := v_peixes + n;
        end if;
      end loop;
      select coalesce(array_agg(i.id), '{}'), coalesce(sum(i.preco), 0) into v_itens, v_gasto
        from public.lagoa_itens i where i.preco > 0 and p_local -> 'itens' ? i.id;
      v_moedas := least(greatest(coalesce((p_local ->> 'moedas')::int, 0), 0), teto);
      if v_moedas + v_gasto > teto then v_moedas := teto; v_itens := '{}'; end if;
      select coalesce(jsonb_object_agg(i.slot, i.id), '{}') into v_visual
        from public.lagoa_itens i where p_local #>> array['visual', i.slot] = i.id and (i.preco = 0 or i.id = any (v_itens));
      update public.lagoa_jogadores set album = v_album, peixes = v_peixes, itens = v_itens, moedas = v_moedas, visual = v_visual
        where user_id = eu;
    exception when data_exception then null; -- progresso local estragado: começa do zero
    end;
  end if;
  update public.lagoa_jogadores set nome = v_nome, foto = v_foto where user_id = eu;
  return public.lagoa_estado(eu);
end $$;

-- ---------- PARTIDA ----------
create or replace function public.lagoa_iniciar()
returns uuid language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); v_vara text; v_id uuid;
begin
  select coalesce(visual ->> 'vara', 'vara_bambu') into v_vara from public.lagoa_jogadores where user_id = eu for update;
  if not found then raise exception 'sem_jogador'; end if;
  -- guarda no máximo 2 partidas abertas (a atual e uma que ainda esteja sendo salva)
  delete from public.lagoa_partidas where user_id = eu and fim is null and id not in (
    select id from public.lagoa_partidas where user_id = eu and fim is null order by inicio desc limit 1);
  insert into public.lagoa_partidas (user_id, vara) values (eu, v_vara) returning id into v_id;
  return v_id;
end $$;

--  p_peixes = [{ "id": "carpa", "cm": 51.3, "combo": 4, "perfeito": true }, ...] na ordem da pesca
create or replace function public.lagoa_terminar(p_partida uuid, p_peixes jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := auth.uid();
  pa public.lagoa_partidas; esp public.lagoa_especies; peixe jsonb;
  v_album jsonb; v_puxada double precision;
  cm double precision; tam double precision; combo int; antes int := 0;
  v_pontos int := 0; v_moedas int := 0; v_n int := 0; epicos int := 0; lendarios int := 0;
  minimo double precision := 0; bonus int := 0; passou double precision;
begin
  select album into v_album from public.lagoa_jogadores where user_id = eu for update;
  if not found then raise exception 'sem_jogador'; end if;
  select * into pa from public.lagoa_partidas where id = p_partida and user_id = eu for update;
  if not found then raise exception 'partida_invalida'; end if;
  if pa.fim is not null then return public.lagoa_estado(eu); end if; -- já salva (nova tentativa)
  if jsonb_typeof(p_peixes) is distinct from 'array' or jsonb_array_length(p_peixes) > 200 then raise exception 'partida_invalida'; end if;
  select puxada into v_puxada from public.lagoa_itens where id = pa.vara;

  for peixe in select value from jsonb_array_elements(p_peixes) with ordinality order by ordinality loop
    select * into esp from public.lagoa_especies where id = peixe ->> 'id';
    if not found then raise exception 'partida_invalida'; end if;
    cm := (peixe ->> 'cm')::double precision;
    combo := (peixe ->> 'combo')::int;
    tam := (cm - esp.min_cm) / (esp.max_cm - esp.min_cm);
    if cm is null or combo is null or not (tam between -0.0001 and 1.0001) or combo not in (1, antes + 1) then
      raise exception 'partida_invalida';
    end if;
    antes := combo;
    v_pontos := v_pontos + round((esp.pontos * (1 + tam * 0.5) * (1 + least(combo, 8) * 0.25)
      * case when (peixe ->> 'perfeito')::boolean then 1.5 else 1 end)::numeric)::int;
    v_moedas := v_moedas + round((esp.moedas * (1 + tam * 0.5))::numeric)::int;
    v_n := v_n + 1;
    bonus := bonus + esp.tempo;
    minimo := minimo + 0.35 + 0.7 / (esp.puxada * v_puxada); -- tempo mínimo para encher a barra
    epicos := epicos + (esp.raridade = 'epico')::int;
    lendarios := lendarios + (esp.raridade = 'lendario')::int;
    v_album := v_album || jsonb_build_object(esp.id, jsonb_build_object(
      'count', coalesce((v_album #>> array[esp.id, 'count'])::int, 0) + 1,
      'best', greatest(coalesce((v_album #>> array[esp.id, 'best'])::double precision, 0), cm)));
  end loop;

  -- a pescaria precisa caber no tempo real que passou e no relógio da partida
  passou := extract(epoch from clock_timestamp() - pa.inicio);
  if passou > 3600 or minimo > passou + 10 or minimo > 135 + bonus or epicos > 20 or lendarios > 6 then
    raise exception 'partida_invalida';
  end if;

  update public.lagoa_partidas set fim = now(), pontos = v_pontos, moedas = v_moedas, peixes = v_n where id = pa.id;
  update public.lagoa_jogadores set moedas = moedas + v_moedas, album = v_album, peixes = peixes + v_n,
    partidas = partidas + 1, recorde = greatest(recorde, v_pontos) where user_id = eu;
  return public.lagoa_estado(eu);
exception when data_exception then raise exception 'partida_invalida';
end $$;

-- ---------- LOJA ----------
create or replace function public.lagoa_equipar(p_item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); i public.lagoa_itens;
begin
  select * into i from public.lagoa_itens where id = p_item;
  if not found then raise exception 'item_invalido'; end if;
  update public.lagoa_jogadores set visual = visual || jsonb_build_object(i.slot, i.id)
    where user_id = eu and (i.preco = 0 or i.id = any (itens));
  if not found then raise exception 'item_invalido'; end if;
  return public.lagoa_estado(eu);
end $$;

create or replace function public.lagoa_comprar(p_item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); i public.lagoa_itens;
begin
  select * into i from public.lagoa_itens where id = p_item;
  if not found then raise exception 'item_invalido'; end if;
  update public.lagoa_jogadores set moedas = moedas - i.preco, itens = itens || i.id
    where user_id = eu and i.preco > 0 and not (i.id = any (itens)) and moedas >= i.preco;
  if not found then raise exception 'compra_recusada'; end if;
  return public.lagoa_equipar(p_item);
end $$;

-- ---------- RANKINGS: a melhor partida de cada um ----------
--  p_tipo: 'semana' ou 'geral'
create or replace function public.lagoa_ranking(p_tipo text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with melhores as (
    select distinct on (user_id) user_id, pontos, vara from public.lagoa_partidas
    where fim is not null and pontos > 0 and (p_tipo = 'geral' or fim >= public.lagoa_semana())
    order by user_id, pontos desc, fim
  ), lista as (
    select rank() over (order by m.pontos desc) as pos, j.nome, j.foto, m.pontos, m.vara, coalesce(m.user_id = auth.uid(), false) as eu
    from melhores m join public.lagoa_jogadores j using (user_id)
  )
  select jsonb_build_object(
    'total', (select count(*) from lista),
    'top', coalesce((select jsonb_agg(to_jsonb(x) order by x.pos, x.nome) from (select * from lista order by pos, nome limit 50) x), '[]'),
    'eu', (select to_jsonb(l) from lista l where l.eu));
$$;

-- ranking pessoal: suas 20 melhores partidas
create or replace function public.lagoa_minhas()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.pos), '[]') from (
    select row_number() over (order by pontos desc, fim) as pos, pontos, peixes, vara, fim
    from public.lagoa_partidas where user_id = auth.uid() and fim is not null and pontos > 0
    order by pontos desc, fim limit 20) x;
$$;

-- ---------- quem pode chamar o quê ----------
revoke execute on function public.lagoa_estado(uuid), public.lagoa_semana(), public.lagoa_entrar(jsonb), public.lagoa_iniciar(),
  public.lagoa_terminar(uuid, jsonb), public.lagoa_equipar(text), public.lagoa_comprar(text), public.lagoa_ranking(text), public.lagoa_minhas()
  from public, anon, authenticated;
grant execute on function public.lagoa_entrar(jsonb), public.lagoa_iniciar(), public.lagoa_terminar(uuid, jsonb),
  public.lagoa_equipar(text), public.lagoa_comprar(text), public.lagoa_minhas() to authenticated;
grant execute on function public.lagoa_ranking(text) to anon, authenticated; -- dá para ver o ranking sem conta

-- pronto! deve aparecer "Success. No rows returned".
