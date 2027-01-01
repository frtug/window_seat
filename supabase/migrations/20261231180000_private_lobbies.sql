-- Private lobbies: a ride that only people with its link can join. The host starts it.
-- Public matches keep working the same way. Run this after 20261231120000_online_play.sql.

alter table public.online_matches add column code text; -- empty for public matches
alter table public.online_players add column joined_at timestamptz not null default clock_timestamp();
-- One waiting ride for each code. A new one can open under the same code for a rematch.
create unique index online_matches_lobby on public.online_matches (code) where starts_at is null;

-- In a lobby, players often go to another app to send the link, so they keep their seat for longer.
-- A lobby never starts by itself.
create or replace function public.online_tidy() returns void language plpgsql set search_path = '' as $$
begin
  delete from public.online_players p using public.online_matches m
    where m.id = p.match_id and m.starts_at is null
      and p.seen_at < clock_timestamp() - case when m.code is null then interval '12 seconds' else interval '10 minutes' end;
  delete from public.online_matches m
    where m.starts_at is null and not exists (select 1 from public.online_players p where p.match_id = m.id);
  update public.online_matches m set
    starts_at = case when n.players >= 2 then clock_timestamp() end,
    closes_at = case when n.players >= 2 then m.closes_at else clock_timestamp() + interval '60 seconds' end
  from (select match_id, count(*) as players from public.online_players group by match_id) n
  where n.match_id = m.id and m.starts_at is null and m.code is null and m.closes_at <= clock_timestamp();
end $$;

-- The seat of the player who came first. If that player is away for half a minute, the next one takes over.
create function public.online_host(p_ride uuid) returns smallint language sql stable set search_path = '' as $$
  select seat from public.online_players where match_id = p_ride
    order by seen_at < clock_timestamp() - interval '30 seconds', joined_at, seat limit 1;
$$;

create or replace function public.online_state(p_player uuid) returns jsonb language plpgsql set search_path = '' as $$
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
    'code', ride.code,
    'host', public.online_host(ride.id),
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

-- Gives a player the next free seat. The fifth player starts the ride.
create function public.online_seat(p_player uuid, p_ride uuid, p_names text[]) returns void language plpgsql set search_path = '' as $$
begin
  insert into public.online_players (id, match_id, seat, name) values (
    p_player, p_ride,
    (select min(s) from generate_series(0, 4) s where s not in (select seat from public.online_players where match_id = p_ride)),
    (select n from unnest(p_names) n where n not in (select name from public.online_players where match_id = p_ride) limit 1)
  );
  update public.online_matches set starts_at = clock_timestamp()
    where id = p_ride and (select count(*) from public.online_players where match_id = p_ride) = 5;
end $$;

-- Public matches: as before, but never a seat in somebody's lobby.
create or replace function public.online_join(p_player uuid, p_names text[], p_vehicle text, p_seed bigint)
returns jsonb language plpgsql set search_path = '' as $$
declare
  ride uuid;
begin
  perform public.online_lock();
  delete from public.online_matches where created_at < clock_timestamp() - interval '1 day';
  perform public.online_tidy();
  if not exists (select 1 from public.online_players where id = p_player) then
    select id into ride from public.online_matches where starts_at is null and code is null order by created_at limit 1;
    if ride is null then
      insert into public.online_matches (closes_at, vehicle, seed)
        values (clock_timestamp() + interval '60 seconds', p_vehicle, p_seed) returning id into ride;
    end if;
    perform public.online_seat(p_player, ride, p_names);
  end if;
  return public.online_state(p_player);
end $$;

-- Opens the lobby with this code, or takes a seat in it.
create function public.online_lobby(p_player uuid, p_names text[], p_vehicle text, p_seed bigint, p_code text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  ride uuid;
begin
  perform public.online_lock();
  delete from public.online_matches where created_at < clock_timestamp() - interval '1 day';
  perform public.online_tidy();
  if not exists (select 1 from public.online_players where id = p_player) then
    select id into ride from public.online_matches where starts_at is null and code = p_code;
    if ride is null then
      insert into public.online_matches (closes_at, vehicle, seed, code)
        values (clock_timestamp() + interval '1 day', p_vehicle, p_seed, p_code) returning id into ride;
    end if;
    perform public.online_seat(p_player, ride, p_names);
  end if;
  return public.online_state(p_player);
end $$;

-- The host starts the ride. Players who have been away for a minute stay behind.
create function public.online_start(p_player uuid) returns jsonb language plpgsql set search_path = '' as $$
declare
  ride uuid;
begin
  perform public.online_lock();
  select m.id into ride from public.online_matches m join public.online_players p on p.match_id = m.id
    where p.id = p_player and m.starts_at is null and m.code is not null;
  if ride is not null then
    update public.online_players set seen_at = clock_timestamp() where id = p_player;
    if public.online_host(ride) = (select seat from public.online_players where id = p_player) then
      delete from public.online_players where match_id = ride and seen_at < clock_timestamp() - interval '1 minute';
      update public.online_matches set starts_at = clock_timestamp()
        where id = ride and (select count(*) from public.online_players where match_id = ride) >= 2;
    end if;
  end if;
  return public.online_state(p_player);
end $$;

revoke execute on function
  public.online_host(uuid), public.online_seat(uuid, uuid, text[]),
  public.online_lobby(uuid, text[], text, bigint, text), public.online_start(uuid)
  from public, anon, authenticated;
grant execute on function
  public.online_host(uuid), public.online_seat(uuid, uuid, text[]),
  public.online_lobby(uuid, text[], text, bigint, text), public.online_start(uuid)
  to service_role;
