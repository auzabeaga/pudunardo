-- Client submissions are untrusted. Only a server validator may publish verified scores.
create table public.score_submissions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null check (score between 0 and 10000000),
  seconds integer not null check (seconds between 0 and 86400),
  level smallint not null check (level between 1 and 100),
  seed bigint not null check (seed between 0 and 4294967295),
  created_at timestamptz not null default now()
);
create index score_submissions_user_created_idx on public.score_submissions(user_id, created_at desc);
alter table public.score_submissions enable row level security;
revoke all on public.score_submissions from anon, authenticated;
grant select on public.score_submissions to authenticated;
grant insert (user_id, score, seconds, level, seed) on public.score_submissions to authenticated;
grant usage on sequence public.score_submissions_id_seq to authenticated;
create policy own_submission_insert on public.score_submissions for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy own_submission_read on public.score_submissions for select to authenticated
  using ((select auth.uid()) = user_id);

-- Public table deliberately contains no user IDs or private telemetry.
create table public.verified_scores (
  id bigint generated always as identity primary key,
  submission_id bigint not null unique references public.score_submissions(id) on delete cascade,
  display_name text not null default 'Habitante del bosque' check (char_length(display_name) between 1 and 32),
  score integer not null check (score between 0 and 10000000),
  seconds integer not null check (seconds between 0 and 86400),
  level smallint not null check (level between 1 and 100),
  seed bigint not null check (seed between 0 and 4294967295),
  created_at timestamptz not null default now()
);
create index verified_scores_ranking_idx on public.verified_scores(score desc, created_at);
alter table public.verified_scores enable row level security;
revoke all on public.verified_scores from anon, authenticated;
grant select on public.verified_scores to anon, authenticated;
create policy public_verified_read on public.verified_scores for select to anon, authenticated using (true);
grant all on public.score_submissions, public.verified_scores to service_role;
grant usage, select on sequence public.score_submissions_id_seq, public.verified_scores_id_seq to service_role;

-- Local and hosted Supabase create this publication; skip it on plain PostgreSQL.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'verified_scores') then
    alter publication supabase_realtime add table public.verified_scores;
  end if;
end;
$$;
