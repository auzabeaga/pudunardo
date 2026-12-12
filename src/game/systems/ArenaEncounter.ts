import { BOSSES, type BossTuning, type FoxMove } from '../config/platform';
import { CHILDHOOD } from '../levels/childhood';
import type { Arena, BossKind } from '../levels/types';
import { toward } from './physics';

export type FoxState = 'intro' | 'observe' | 'tell' | 'attack' | 'recover' | 'phase' | 'retreat' | 'gone';

export class ArenaEncounter {
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  facing: -1 | 1 = -1;
  state: FoxState = 'intro';
  move: FoxMove = 'lunge';
  timer = 1.45;
  health: number;
  phase = 0;
  patternIndex = 0;
  flash = 0;
  private hit = false;
  readonly tuning: BossTuning;
  member = 0;

  constructor(private arena: Arena = CHILDHOOD.arena, readonly kind: BossKind = 'fox') {
    this.x = arena.foxX;
    this.y = arena.floor;
    this.tuning = BOSSES[kind];
    this.health = this.tuning.health;
  }

  get benches() {
    return this.kind==='pack'
      ? [{x:this.arena.left+32,y:this.arena.floor,facing:1},{x:this.arena.right-30,y:this.arena.floor,facing:-1}]
      : [];
  }

  step(dt: number, playerX: number) {
    this.timer -= dt;
    this.flash = Math.max(0, this.flash - dt);
    if (this.state === 'gone') return;
    if (this.state === 'intro' && this.timer <= 0) this.enter('observe', .55);
    if (this.state === 'phase' && this.timer <= 0) this.enter('observe', .37);
    if (this.state === 'recover' && this.timer <= 0) {
      if (this.kind === 'pack') {
        // One dog passes the lead; the others wait at the edges without hitboxes.
        const bench = this.benches[this.member % 2];
        this.member++;
        this.x = bench.x;
        this.vx = 0;
      }
      this.enter('observe', this.phase ? .38 : .6);
    }

    if (this.state === 'observe') {
      this.facing = playerX < this.x ? -1 : 1;
      const distance = Math.abs(this.x - playerX);
      const speed = distance > this.tuning.range - 16 ? this.facing * (this.tuning.approach + (this.phase ? 19 : 0)) : 0;
      this.vx = toward(this.vx, speed, 485 * dt);
      if (this.timer <= 0 && distance < this.tuning.range) {
        const pattern = this.tuning.patterns[this.phase];
        this.move = pattern[this.patternIndex++ % pattern.length];
        this.enter('tell', this.tuning.moves[this.move].tell);
      }
    } else if (this.state === 'tell') {
      const ready = this.tuning.moves[this.move];
      if (this.move === 'feint' && this.timer > .45 && this.timer < .68) this.vx = -this.facing * 48;
      else this.vx = 0;
      if (this.timer <= 0) {
        this.facing = playerX < this.x ? -1 : 1;
        this.vy = -ready.jump;
        this.vx = this.facing * ready.speed * (this.phase ? 1.12 : 1);
        this.hit = false;
        this.enter('attack', ready.active);
      }
    } else if (this.state === 'attack') {
      this.vy += 550 * dt;
      this.y = Math.min(this.arena.floor, this.y + this.vy * dt);
      if (this.timer <= 0) {
        this.y = this.arena.floor;
        this.vx *= .34;
        this.enter('recover', this.tuning.moves[this.move].recovery);
      }
    } else if (this.state === 'retreat') {
      this.vx = 168;
      this.facing = 1;
      if (this.timer <= 0) this.enter('gone', 0);
    } else {
      this.vx = toward(this.vx, 0, 560 * dt);
    }
    this.x += this.vx * dt;
    if (this.state !== 'retreat') this.x = Math.max(this.arena.left + 26, Math.min(this.arena.right - 18, this.x));
  }

  get vulnerable() { return this.state === 'recover'; }
  get active() { return this.state === 'attack' && !this.hit; }
  get finished() { return this.state === 'retreat' || this.state === 'gone'; }
  markContact() { this.hit = true; }

  strike(damage: number, fromX: number) {
    if (!this.vulnerable || this.flash > .09) return false;
    this.health = Math.max(0, this.health - damage);
    this.flash = .15;
    this.vx = fromX < this.x ? 75 : -75;
    if (!this.health) this.enter('retreat', 1.32);
    else if (!this.phase && this.health <= this.tuning.secondPhaseAt) {
      this.phase = 1;
      this.patternIndex = 0;
      this.enter('phase', 1);
    }
    return true;
  }

  private enter(state: FoxState, duration: number) {
    this.state = state;
    this.timer = duration;
  }
}
