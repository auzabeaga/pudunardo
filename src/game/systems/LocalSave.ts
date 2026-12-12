import { LEVELS } from '../levels/campaign';
import type { LevelNumber } from '../levels/types';
import { JOURNAL } from '../config/story';

export const DEFAULT_BINDINGS = {
  left: 'KeyA', right: 'KeyD', jump: 'Space', dodge: 'ShiftLeft', attack: 'KeyJ', interact: 'KeyE', pause: 'Escape', crouch:'KeyS',
};
export type ActionName = keyof typeof DEFAULT_BINDINGS;
export type Bindings = Record<ActionName, string>;
export interface Settings {
  music: number;
  effects: number;
  reducedMotion: boolean;
  bindings: Bindings;
}
export interface Progress {
  level: LevelNumber;
  checkpoint?: string;
  bossDefeated: boolean;
  chapterCleared: boolean;
  discoveries: string[];
}
const PROGRESS = 'pudunardo.platform.progress.v2';
const LEGACY_PROGRESS = 'pudunardo.platform.progress.v1';
const SETTINGS = 'pudunardo.platform.settings.v1';

export class LocalSave {
  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem'> | undefined) {}

  progress(): Progress | undefined {
    const raw = this.read(PROGRESS)??this.read(LEGACY_PROGRESS);
    if (!raw) return;
    const level = raw.level===2||raw.level===3 ? raw.level : 1;
    const bossDefeated = raw.bossDefeated===true||raw.foxDefeated===true;
    return {
      level,
      checkpoint: LEVELS[level].checkpoints.find(point => point.id === raw.checkpoint)?.id,
      bossDefeated,
      chapterCleared: bossDefeated&&(raw.chapterCleared===true||raw.completed===true),
      discoveries: Array.isArray(raw.discoveries)
        ? [...new Set(raw.discoveries.filter(id => JOURNAL.some(entry => entry.id === id)))]
        : [],
    };
  }

  settings(reducedMotion = false): Settings {
    const raw = this.read(SETTINGS);
    const volume = (value: unknown, fallback: number) =>
      typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
    const bindings = { ...DEFAULT_BINDINGS };
    const source = raw?.bindings;
    if (source && typeof source === 'object') {
      const saved = source as Record<string, unknown>;
      for (const action of Object.keys(bindings) as ActionName[]) {
        const code = saved[action];
        if (typeof code === 'string' && /^[A-Za-z0-9]{2,24}$/.test(code)) bindings[action] = code;
      }
      if (saved.crouch === undefined) {
        const occupied = new Set(Object.entries(bindings).filter(([action]) => action !== 'crouch').map(([,code]) => code));
        const crouchKeys = [DEFAULT_BINDINGS.crouch,'ArrowDown','KeyC','KeyX','KeyV','KeyZ','KeyQ','ControlLeft'];
        bindings.crouch = crouchKeys.find(code => !occupied.has(code)) ?? DEFAULT_BINDINGS.crouch;
      }
    }
    return {
      music: volume(raw?.music, .35),
      effects: volume(raw?.effects, .55),
      reducedMotion: typeof raw?.reducedMotion === 'boolean' ? raw.reducedMotion : reducedMotion,
      bindings: new Set(Object.values(bindings)).size === Object.keys(bindings).length ? bindings : { ...DEFAULT_BINDINGS },
    };
  }

  writeProgress(value: Progress) { this.write(PROGRESS, value); }
  writeSettings(value: Settings) { this.write(SETTINGS, value); }

  private read(key: string): Record<string, unknown> | undefined {
    try {
      const value = JSON.parse(this.storage?.getItem(key) ?? 'null');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : undefined;
    } catch { return undefined; }
  }

  private write(key: string, value: unknown) {
    try { this.storage?.setItem(key, JSON.stringify(value)); } catch { /* Local play stays available. */ }
  }
}
