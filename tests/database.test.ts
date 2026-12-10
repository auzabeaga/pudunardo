import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
test('PostgreSQL migration enforces ownership, immutable submissions and server-only verified ranking',async()=>{
  const db=new PGlite();
  const alice='00000000-0000-4000-8000-000000000001',bob='00000000-0000-4000-8000-000000000002';
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to anon,authenticated; insert into auth.users values ('${alice}'),('${bob}'); create publication supabase_realtime;`);
    await db.exec(await readFile(new URL('../supabase/migrations/20261210234921_initial_scores.sql',import.meta.url),'utf8'));
    await db.exec(`set role authenticated; set request.jwt.claim.sub='${alice}'; insert into public.score_submissions(user_id,score,seconds,level,seed) values ('${alice}',100,30,2,48721);`);
    assert.equal((await db.query('select * from public.score_submissions')).rows.length,1);
    await assert.rejects(db.exec(`insert into public.score_submissions(user_id,score,seconds,level,seed) values ('${bob}',100,30,2,1)`),/row-level security/);
    await assert.rejects(db.exec('update public.score_submissions set score=9999'),/permission denied/);
    await assert.rejects(db.exec('delete from public.score_submissions'),/permission denied/);
    await assert.rejects(db.exec(`insert into public.score_submissions(user_id,score,seconds,level,seed,created_at) values ('${alice}',100,30,2,1,now())`),/permission denied/);
    await assert.rejects(db.exec(`insert into public.score_submissions(user_id,score,seconds,level,seed) values ('${alice}',-1,30,2,1)`),/check constraint/);
    await assert.rejects(db.exec(`insert into public.verified_scores(submission_id,score,seconds,level,seed) values (1,100,30,2,1)`),/permission denied/);
    await db.exec(`set request.jwt.claim.sub='${bob}'`);assert.equal((await db.query('select * from public.score_submissions')).rows.length,0);
    await db.exec(`reset role; set role service_role; insert into public.verified_scores(submission_id,score,seconds,level,seed) values (1,100,30,2,48721); reset role; set role anon;`);
    assert.equal((await db.query('select * from public.verified_scores')).rows.length,1);
    await assert.rejects(db.exec('select * from public.score_submissions'),/permission denied/);
    await assert.rejects(db.exec(`insert into public.score_submissions(user_id,score,seconds,level,seed) values ('${alice}',100,30,2,1)`),/permission denied/);
    await db.exec('reset role');
    const tables=await db.query<{tablename:string}>('select tablename from pg_publication_tables');assert.ok(tables.rows.some(r=>r.tablename==='verified_scores'));assert.ok(!tables.rows.some(r=>r.tablename==='score_submissions'));
  }finally{await db.close();}
});

test('online profiles are isolated and the public ranking exposes only the top ten nicknames and scores', async () => {
  const db = new PGlite();
  const alice = '00000000-0000-4000-8000-000000000001';
  const bob = '00000000-0000-4000-8000-000000000002';
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable
        as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
      insert into auth.users values ('${alice}'), ('${bob}');
      create publication supabase_realtime;
    `);
    for (const name of ['20261210234921_initial_scores.sql', '20261210235001_online_leaderboard.sql']) {
      await db.exec(await readFile(new URL(`../supabase/migrations/${name}`, import.meta.url), 'utf8'));
    }
    await db.exec(`set role authenticated; set request.jwt.claim.sub = '${alice}';
      insert into public.player_profiles(user_id) values ('${alice}') on conflict do nothing;
      update public.player_profiles set nickname = 'Pudú del sur';
      insert into public.score_submissions(user_id, score, seconds, level, seed, foods_eaten)
        select '${alice}', n, 3, 1, 42, 2 from generate_series(1, 11) n;
    `);
    await assert.rejects(db.exec("update public.player_profiles set nickname = '<script>'"), /check constraint/);
    await assert.rejects(db.exec(`insert into public.player_profiles(user_id) values ('${bob}')`), /row-level security/);
    await assert.rejects(db.exec(`insert into public.score_submissions(user_id, score, seconds, level, seed) values ('${bob}', 999, 1, 1, 42)`), /row-level security/);
    await db.exec(`set request.jwt.claim.sub = '${bob}'; update public.player_profiles set nickname = 'Ajeno';`);
    assert.equal((await db.query('select * from public.player_profiles')).rows.length, 0);
    assert.equal((await db.query('select * from public.score_submissions')).rows.length, 0);
    await assert.rejects(db.exec("update public.global_leaderboard set entries = '[]'"), /permission denied/);
    await db.exec('reset role; set role anon');
    const result = await db.query<{entries: {nickname:string;score:number}[]}>('select entries from public.global_leaderboard');
    assert.deepEqual(result.rows[0].entries, Array.from({length:10}, (_, i) => ({nickname:'Pudú del sur',score:11-i})));
    await assert.rejects(db.exec('select * from public.player_profiles'), /permission denied/);
    await assert.rejects(db.exec('select * from public.score_submissions'), /permission denied/);
    await assert.rejects(db.exec('select * from public.verified_scores'), /permission denied/);
    await db.exec('reset role');
    const publications = await db.query<{tablename:string}>("select tablename from pg_publication_tables where pubname = 'supabase_realtime'");
    assert.deepEqual(publications.rows, [{tablename:'global_leaderboard'}]);
  } finally {
    await db.close();
  }
});
