import { BALANCE } from '../config/balance';
import { Random } from './random';
import type { Point } from '../entities/types';
export type DecorationKind = 'tree' | 'fern' | 'rock' | 'log' | 'bush' | 'nalca' | 'quila';
export interface Decoration extends Point { kind: DecorationKind; radius: number; variant: number }
export class Forest {
  readonly decorations: Decoration[] = [];
  readonly reachable = new Set<string>();
  readonly grid = new Map<string, Decoration[]>();
  constructor(public seed: number) {
    const rng = new Random(seed);
    for (let y = 32; y < BALANCE.height - 32; y += 32) for (let x = 32; x < BALANCE.width - 32; x += 32) {
      const px = x + rng.int(-7, 7), py = y + rng.int(-7, 7);
      if (this.onPath(px, py) || Math.hypot(px - 800, py - 600) < 95 || this.water(px, py)) continue;
      if (rng.next() > .62) continue;
      const kind = rng.pick<DecorationKind>(['tree','tree','fern','fern','bush','nalca','quila','rock','log']);
      const radius = kind === 'tree' ? 9 : kind === 'rock' ? 9 : kind === 'log' ? 12 : 0;
      if(radius && this.nearby(px,py).some(d=>d.radius && Math.hypot(d.x-px,d.y-py)<radius+d.radius+3))continue;
      const d = { x: px, y: py, kind, radius, variant: rng.int(0, 3) };
      this.decorations.push(d);
      const key = this.key(px, py); this.grid.set(key, [...this.grid.get(key) ?? [], d]);
    }
    // Flood-fill the collision grid: food and predators only use the player's component.
    const queue: Point[] = [{ x: 800, y: 600 }]; this.reachable.add('50,37');
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i];
      for (const [dx, dy] of [[16,0],[-16,0],[0,16],[0,-16]]) {
        const q = { x: p.x + dx, y: p.y + dy }, key = this.cell(q.x, q.y);
        if (!this.reachable.has(key) && this.isFree(q.x, q.y, 10)) { this.reachable.add(key); queue.push(q); }
      }
    }
  }
  key(x: number, y: number) { return `${Math.floor(x / 64)},${Math.floor(y / 64)}`; }
  cell(x: number, y: number) { return `${Math.floor(x / 16)},${Math.floor(y / 16)}`; }
  onPath(x: number, y: number) { return Math.abs(y - (600 + Math.sin(x / 170) * 65)) < 28 || Math.abs(x - (800 + Math.sin(y / 150) * 90)) < 26; }
  riverX(y: number) { return 1130 + Math.sin(y / 110) * 32; }
  water(x: number, y: number) { return Math.abs(x - this.riverX(y)) < 16 && Math.abs(y - 600) > 40; }
  nearby(x: number, y: number) {
    const list: Decoration[] = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) list.push(...this.grid.get(this.key(x + dx * 64, y + dy * 64)) ?? []);
    return list;
  }
  isFree(x: number, y: number, radius = 7) {
    if (x < 24 || y < 24 || x > BALANCE.width - 24 || y > BALANCE.height - 24 || this.water(x - radius, y) || this.water(x + radius, y)) return false;
    return !this.nearby(x, y).some(d => d.radius > 0 && Math.hypot(d.x - x, d.y - y) < radius + d.radius);
  }
  hiding(x: number, y: number) { return this.nearby(x, y).some(d => ['bush','fern','quila','nalca'].includes(d.kind) && Math.hypot(d.x - x, d.y - y) < 14); }
  randomPoint(rng: Random, origin?: Point, minDistance = 0, maxDistance = Infinity): Point {
    for (let n = 0; n < 2000; n++) {
      const p = { x: rng.int(32, BALANCE.width - 32), y: rng.int(32, BALANCE.height - 32) };
      const dist = origin ? Math.hypot(p.x - origin.x, p.y - origin.y) : 0;
      if (this.isFree(p.x, p.y, 12) && this.reachable.has(this.cell(p.x,p.y)) && dist >= minDistance && dist <= maxDistance) return p;
    }
    // A bounded caller must skip the spawn if no valid point exists.
    if (origin) return { ...origin };
    return { x: 800, y: 600 };
  }
}
