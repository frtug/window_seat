-- Online play: a queue that fills one ride at a time, first come, first served.
-- Only the game's own server may call this. Browsers never talk to the database.

create table public.online_matches (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default clock_timestamp(),
  closes_at timestamptz not null,
  starts_at timestamptz, -- empty while players can still join
  vehicle text not null,
  seed bigint not null
);
create index online_matches_waiting on public.online_matches (created_at) where starts_at is null;

create table public.online_players (
  id uuid primary key, -- secret: only this player's browser knows it
  match_id uuid not null references public.online_matches on delete cascade,
  seat smallint not null check (seat between 0 and 4),
  name text not null,
  seen_at timestamptz not null default clock_timestamp(),
  unique (match_id, seat)
);

create table public.online_answers (
  player_id uuid not null references public.online_players on delete cascade,
  question smallint not null,
  correct boolean not null,
  points integer not null,
  ms integer not null,
  primary key (player_id, question)
);

alter table public.online_matches enable row level security;
alter table public.online_players enable row level security;
alter table public.online_answers enable row level security;

-- Everything that changes a waiting ride takes this lock first, so two players never get the same seat.
create function public.online_lock() returns void language sql set search_path = '' as $$
  select pg_catalog.pg_advisory_xact_lock(7203115);
$$;

-- Removes players who closed the page, then starts the ride if its minute is over.
-- A player who is still alone gets another minute.
create function public.online_tidy() returns void language plpgsql set search_path = '' as $$
begin
  delete from public.online_players p using public.online_matches m
    where m.id = p.match_id and m.starts_at is null and p.seen_at < clock_timestamp() - interval '12 seconds';
  delete from public.online_matches m
    where m.starts_at is null and not exists (select 1 from public.online_players p where p.match_id = m.id);
  update public.online_matches m set
    starts_at = case when n.players >= 2 then clock_timestamp() end,
    closes_at = case when n.players >= 2 then m.closes_at else clock_timestamp() + interval '60 seconds' end
  from (select match_id, count(*) as players from public.online_players group by match_id) n
  where n.match_id = m.id and m.starts_at is null and m.closes_at <= clock_timestamp();
end $$;

-- What one player may know. Empty when the player is not in a ride.
create function public.online_state(p_player uuid) returns jsonb language plpgsql set search_path = '' as $$
declare
  ride public.online_matches;
begin
  select m.* into ride from public.online_matches m join public.online_players p on p.match_id = m.id where p.id = p_player;
  if ride.id is null then return null; end if;
  if ride.starts_at is null then
    perform public.online_lock();
    update public.online_players set seen_at = clock_timestamp() where id = p_player;
    perform public.online_tidy();
    select m.* into ride from public.online_matches m join public.online_players p on p.match_id = m.id where p.id = p_player;
    if ride.id is null then return null; end if;
  end if;
  return jsonb_build_object(
    'now', floor(extract(epoch from clock_timestamp()) * 1000),
    'closesAt', floor(extract(epoch from ride.closes_at) * 1000),
    'startsAt', floor(extract(epoch from ride.starts_at) * 1000),
    'vehicle', ride.vehicle,
    'seed', ride.seed,
    'me', (select seat from public.online_players where id = p_player),
    'players', (
      select jsonb_agg(jsonb_build_object(
        'seat', p.seat, 'name', p.name,
        'points', coalesce(a.points, 0), 'correct', coalesce(a.correct, 0), 'ms', coalesce(a.ms, 0)
      ) order by p.seat)
      from public.online_players p
      left join lateral (
        select sum(points) as points, count(*) filter (where correct) as correct, sum(ms) as ms
        from public.online_answers where player_id = p.id
      ) a on true
      where p.match_id = ride.id
    )
  );
end $$;

-- Takes the next free seat in the oldest waiting ride, or opens a new one. The fifth player starts the ride.
create function public.online_join(p_player uuid, p_names text[], p_vehicle text, p_seed bigint)
returns jsonb language plpgsql set search_path = '' as $$
declare
  ride uuid;
  players integer;
begin
  perform public.online_lock();
  delete from public.online_matches where created_at < clock_timestamp() - interval '1 day';
  perform public.online_tidy();
  if not exists (select 1 from public.online_players where id = p_player) then
    select id into ride from public.online_matches where starts_at is null order by created_at limit 1;
    if ride is null then
      insert into public.online_matches (closes_at, vehicle, seed)
        values (clock_timestamp() + interval '60 seconds', p_vehicle, p_seed) returning id into ride;
    end if;
    insert into public.online_players (id, match_id, seat, name) values (
      p_player, ride,
      (select min(s) from generate_series(0, 4) s where s not in (select seat from public.online_players where match_id = ride)),
      (select n from unnest(p_names) n where n not in (select name from public.online_players where match_id = ride) limit 1)
    );
    select count(*) into players from public.online_players where match_id = ride;
    if players = 5 then update public.online_matches set starts_at = clock_timestamp() where id = ride; end if;
  end if;
  return public.online_state(p_player);
end $$;

-- Only while waiting. After the start, the ride goes on without the player.
create function public.online_leave(p_player uuid) returns void language plpgsql set search_path = '' as $$
begin
  perform public.online_lock();
  delete from public.online_players p using public.online_matches m
    where p.id = p_player and m.id = p.match_id and m.starts_at is null;
  perform public.online_tidy();
end $$;

-- The first answer counts. The server has already checked it and the time.
create function public.online_answer(p_player uuid, p_question integer, p_correct boolean, p_points integer, p_ms integer)
returns boolean language sql set search_path = '' as $$
  with added as (
    insert into public.online_answers values (p_player, p_question, p_correct, p_points, p_ms)
    on conflict do nothing returning 1
  )
  select exists (select 1 from added);
$$;

revoke all on public.online_matches, public.online_players, public.online_answers from anon, authenticated;
revoke execute on function
  public.online_lock(), public.online_tidy(), public.online_state(uuid), public.online_join(uuid, text[], text, bigint),
  public.online_leave(uuid), public.online_answer(uuid, integer, boolean, integer, integer)
  from public, anon, authenticated;
grant select, insert, update, delete on public.online_matches, public.online_players, public.online_answers to service_role;
grant execute on function
  public.online_lock(), public.online_tidy(), public.online_state(uuid), public.online_join(uuid, text[], text, bigint),
  public.online_leave(uuid), public.online_answer(uuid, integer, boolean, integer, integer)
  to service_role;
