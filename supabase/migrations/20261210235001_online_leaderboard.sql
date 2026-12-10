create table public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  nickname text not null default 'Habitante del bosque',
  created_at timestamptz not null default now(),
  constraint valid_nickname check (
    char_length(nickname) between 2 and 24
    and nickname = btrim(nickname)
    and nickname ~ '^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 _-]+$'
  )
);
alter table public.player_profiles enable row level security;
revoke all on public.player_profiles from public, anon, authenticated;
grant select on public.player_profiles to authenticated;
grant insert (user_id, nickname), update (nickname) on public.player_profiles to authenticated;
create policy own_profile_read on public.player_profiles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy own_profile_insert on public.player_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy own_profile_update on public.player_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

alter table public.score_submissions
  add column run_id uuid not null default gen_random_uuid(),
  add column foods_eaten integer not null default 0 check (foods_eaten between 0 and 100000),
  add constraint unique_player_run unique (user_id, run_id);
grant insert (run_id, foods_eaten) on public.score_submissions to authenticated;
create index score_submissions_rank_idx on public.score_submissions(score desc, created_at, id);

-- Expose only the top ten public nicknames and scores. Raw runs stay private.
create table public.global_leaderboard (
  singleton boolean primary key default true check (singleton),
  entries jsonb not null default '[]'::jsonb check (
    jsonb_typeof(entries) = 'array' and jsonb_array_length(entries) <= 10
  )
);
insert into public.global_leaderboard default values;
alter table public.global_leaderboard enable row level security;
revoke all on public.global_leaderboard from public, anon, authenticated;
grant select on public.global_leaderboard to anon, authenticated;
create policy public_top_ten on public.global_leaderboard for select to anon, authenticated using (true);

create schema if not exists pudunardo_private;
revoke all on schema pudunardo_private from public, anon, authenticated;
create function pudunardo_private.refresh_leaderboard() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare next_entries jsonb;
begin
  -- Serialize refreshes and read the latest committed rows after obtaining the lock.
  perform 1 from public.global_leaderboard where singleton for update;
  select coalesce(jsonb_agg(jsonb_build_object('nickname', ranks.nickname, 'score', ranks.score)
    order by ranks.score desc, ranks.created_at, ranks.id), '[]'::jsonb)
  into next_entries
  from (
    select coalesce(p.nickname, 'Habitante del bosque') as nickname, s.score, s.created_at, s.id
    from public.score_submissions s
    left join public.player_profiles p using (user_id)
    order by s.score desc, s.created_at, s.id
    limit 10
  ) ranks;
  update public.global_leaderboard set entries = next_entries
    where singleton and entries is distinct from next_entries;
  return null;
end;
$$;
revoke all on function pudunardo_private.refresh_leaderboard() from public, anon, authenticated;
create trigger refresh_ranking_after_run after insert or update or delete on public.score_submissions
  for each statement execute function pudunardo_private.refresh_leaderboard();
create trigger refresh_ranking_after_nickname after insert or update or delete on public.player_profiles
  for each statement execute function pudunardo_private.refresh_leaderboard();

-- Reserve verified data for a future server validator.
drop policy public_verified_read on public.verified_scores;
revoke all on public.verified_scores from public, anon, authenticated;
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'verified_scores') then
      alter publication supabase_realtime drop table public.verified_scores;
    end if;
    alter publication supabase_realtime add table public.global_leaderboard;
  end if;
end;
$$;
-- Initialize the snapshot if a previous installation already has submissions.
update public.score_submissions set score = score where false;
