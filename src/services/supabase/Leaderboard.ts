import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';

export interface Run {
  score: number;
  seconds: number;
  level: number;
  seed: number;
  foods_eaten: number;
  created_at: string;
}
export interface RankedRun { nickname: string; score: number }
interface PendingRun { id: string; userId?: string; run: Run }
const LOCAL_KEY = 'pudunardo-runs-v1';
const QUEUE_KEY = 'pudunardo-pending-v1';
const DEFAULT_NAME = 'Habitante del bosque';
export const NICKNAME_PATTERN = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 _-]{2,24}$/;

function readList<T>(key: string): T[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function storeList(key: string, list: unknown[]) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch {
    // Private browsing or storage limits must not interfere with gameplay.
  }
}

export class Leaderboard {
  private client?: SupabaseClient;
  private channel?: RealtimeChannel;
  private sessionRequest?: Promise<string | undefined>;
  private userId?: string;
  private pending = readList<PendingRun>(QUEUE_KEY);
  private syncing = false;
  private disposed = false;
  private onChange: () => void = () => {};
  status: 'local' | 'online' = 'local';
  nickname = DEFAULT_NAME;
  get configured() { return Boolean(this.client); }

  constructor() {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key?.startsWith('sb_publishable_')) return;
    try {
      this.client = createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true },
        global: { fetch: (input, init) => {
          const timeout = AbortSignal.timeout(5000);
          const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
          return fetch(input, { ...init, signal });
        } },
      });
    } catch {
      // An invalid configuration leaves local play available.
    }
  }

  local(): Run[] {
    return readList<Run>(LOCAL_KEY)
      .filter(run => run && Number.isFinite(run.score) && Number.isFinite(run.seconds))
      .slice(0, 10);
  }

  connect(onChange: () => void) {
    if (!this.client) return;
    this.onChange = onChange;
    window.addEventListener('online', this.reconnect);
    this.channel = this.client.channel('pudunardo-top-ten')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'global_leaderboard' }, onChange)
      .subscribe(status => { if (status === 'SUBSCRIBED') onChange(); });
    this.reconnect();
  }

  private reconnect = () => { void this.ensureSession().then(() => this.flush()); };

  private ensureSession(): Promise<string | undefined> {
    if (!this.client || this.disposed) return Promise.resolve(undefined);
    if (this.userId && this.status === 'online') return Promise.resolve(this.userId);
    return this.sessionRequest ??= this.loadSession().finally(() => { this.sessionRequest = undefined; });
  }

  private async loadSession() {
    const client = this.client!;
    try {
      const current = await client.auth.getSession();
      if (current.error) throw current.error;
      const login = current.data.session ? current : await client.auth.signInAnonymously();
      const userId = login.data.session?.user.id;
      if (login.error || !userId || this.disposed) return;
      this.userId = userId;
      const profile = await client.from('player_profiles')
        .upsert({ user_id: userId }, { onConflict: 'user_id', ignoreDuplicates: true });
      if (profile.error) throw profile.error;
      const result = await client.from('player_profiles').select('nickname').eq('user_id', userId).single();
      if (result.error || this.disposed) return;
      this.nickname = result.data.nickname;
      this.status = 'online';
      this.onChange();
      return userId;
    } catch {
      this.status = 'local';
    }
  }

  async setNickname(value: string): Promise<boolean> {
    const nickname = value.trim();
    if (!NICKNAME_PATTERN.test(nickname)) return false;
    const userId = await this.ensureSession();
    if (!userId || !this.client) return false;
    try {
      const result = await this.client.from('player_profiles').update({ nickname })
        .eq('user_id', userId).select('nickname').single();
      if (result.error) return false;
      this.nickname = result.data.nickname;
      return true;
    } catch {
      return false;
    }
  }

  async ranking(): Promise<RankedRun[] | null> {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client.from('global_leaderboard').select('entries').single();
      if (error || !Array.isArray(data?.entries)) return null;
      return data.entries as RankedRun[];
    } catch {
      return null;
    }
  }

  save(run: Run) {
    storeList(LOCAL_KEY, [...this.local(), run].sort((a, b) => b.score - a.score).slice(0, 10));
    if (!this.client) return;
    this.pending.push({ id: crypto.randomUUID(), userId: this.userId, run });
    this.pending = this.pending.slice(-100);
    storeList(QUEUE_KEY, this.pending);
    void this.flush();
  }

  private async flush() {
    if (this.syncing || !this.client || !this.pending.length || this.disposed) return;
    this.syncing = true;
    try {
      const userId = await this.ensureSession();
      if (!userId) return;
      while (this.pending.length && !this.disposed) {
        const entry = this.pending.find(item => !item.userId || item.userId === userId);
        if (!entry) return;
        entry.userId = userId;
        storeList(QUEUE_KEY, this.pending);
        const { run } = entry;
        const result = await this.client.from('score_submissions').upsert({
          user_id: userId,
          run_id: entry.id,
          score: run.score,
          seconds: Math.floor(run.seconds),
          level: run.level,
          seed: run.seed,
          foods_eaten: run.foods_eaten,
        }, { onConflict: 'user_id,run_id', ignoreDuplicates: true });
        if (result.error && result.error.code !== '23514') {
          this.status = 'local';
          return;
        }
        this.pending = this.pending.filter(item => item.id !== entry.id);
        storeList(QUEUE_KEY, this.pending);
        this.onChange();
      }
    } catch {
      this.status = 'local';
    } finally {
      this.syncing = false;
    }
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('online', this.reconnect);
    if (this.channel) void this.client?.removeChannel(this.channel);
    this.client?.auth.stopAutoRefresh();
  }
}
