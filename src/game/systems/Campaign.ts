import { PLAYER } from '../config/platform';
import { CHILDHOOD, type Checkpoint } from '../levels/childhood';
import { Pudu, type Actions } from '../player/Pudu';
import { FoxEncounter } from './FoxEncounter';
import { overlaps } from './physics';

export type CampaignPhase = 'playing' | 'dead' | 'complete';
export type Cue = 'foot' | 'land' | 'dodge' | 'eat' | 'rest' | 'hurt' | 'impact' | 'fox' | 'retreat';
export interface CampaignEvent { cue: Cue; x: number; y: number }

export class Campaign {
  player: Pudu;
  fox?: FoxEncounter;
  phase: CampaignPhase = 'playing';
  checkpoint?: Checkpoint;
  readonly foods = new Set<string>();
  readonly discoveries: Set<string>;
  readonly events: CampaignEvent[] = [];
  foxDefeated: boolean;
  elapsed = 0;
  private nextFoot = 0;

  constructor(checkpointId?: string, foxDefeated = false, discoveries: readonly string[] = []) {
    this.discoveries = new Set([...discoveries, 'pudu']);
    this.checkpoint = CHILDHOOD.checkpoints.find(checkpoint => checkpoint.id === checkpointId);
    this.foxDefeated = foxDefeated;
    const point = this.checkpoint ?? CHILDHOOD.start;
    this.player = new Pudu(point.x, point.y);
  }

  step(dt: number, input: Actions) {
    if (this.phase !== 'playing') return;
    this.elapsed += dt;
    const p = this.player;
    const arena = CHILDHOOD.arena;
    if (!this.fox && !this.foxDefeated && p.x >= arena.entrance) {
      this.fox = new FoxEncounter();
      this.discoveries.add('fox');
      this.emit('fox');
    }
    const arenaLocked = Boolean(this.fox && !this.fox.finished);
    p.step(dt, input, CHILDHOOD.terrain, arenaLocked ? arena.left : 18, arenaLocked ? arena.right : CHILDHOOD.width - 22);
    if (p.land > .11) this.emit('land');
    if (input.dodge && p.dodgeTime >= PLAYER.dodgeTime - dt) this.emit('dodge');
    if (p.grounded && Math.abs(p.vx) > 52 && this.elapsed > this.nextFoot) {
      this.nextFoot = this.elapsed + .26;
      this.emit('foot');
    }
    if (input.interact) this.interact();

    for (const hazard of CHILDHOOD.hazards) {
      if (p.grounded && overlaps(p, hazard, PLAYER.halfWidth - 2, PLAYER.height) && p.hitFrom(hazard.x + hazard.w / 2)) {
        this.emit('hurt');
        break;
      }
    }

    if (this.fox) this.combat(dt, this.fox);
    if (p.y > 415 || p.health <= 0) {
      p.health = 0;
      this.phase = 'dead';
    } else if (this.foxDefeated && p.x >= CHILDHOOD.exit) {
      this.phase = 'complete';
    }
  }

  get interaction() {
    const p = this.player;
    const checkpoint = CHILDHOOD.checkpoints.find(point => Math.abs(p.x - point.x) <= 28 && Math.abs(p.y - point.y) < 16);
    if (checkpoint) return { kind: 'checkpoint' as const, point: checkpoint };
    const food = CHILDHOOD.foods.find(item => !this.foods.has(item.id) && Math.abs(p.x - item.x) <= 22 && Math.abs(p.y - item.y) < 25);
    if (food) return { kind: 'food' as const, point: food };
  }

  retry() {
    const point = this.checkpoint ?? CHILDHOOD.start;
    this.player = new Pudu(point.x, point.y);
    this.foods.clear();
    this.fox = undefined;
    this.events.length = 0;
    this.phase = 'playing';
  }

  private interact() {
    const target = this.interaction;
    if (!target) return;
    if (target.kind === 'checkpoint') {
      this.checkpoint = target.point;
      this.player.health = PLAYER.health;
      this.player.stamina = PLAYER.stamina;
      this.player.rest = .85;
      this.emit('rest');
    } else {
      this.foods.add(target.point.id);
      this.discoveries.add(target.point.kind);
      this.player.health = Math.min(PLAYER.health, this.player.health + target.point.health);
      this.player.stamina = Math.min(PLAYER.stamina, this.player.stamina + target.point.stamina);
      this.player.eat = .43;
      this.emit('eat');
    }
  }

  private combat(dt: number, fox: FoxEncounter) {
    const p = this.player;
    fox.step(dt, p.x);
    const dx = fox.x - p.x;
    const dy = Math.abs(fox.y - p.y);
    const reach = p.attackDamage > 1 ? 60 : 47;
    if (!p.attackUsed && p.attackTime > .065 && p.attackTime < .21 && dy < 20
      && Math.abs(dx) < reach && dx * p.facing >= -5 && fox.strike(p.attackDamage, p.x)) {
      p.attackUsed = true;
      this.emit('impact', fox.x, fox.y - 15);
    }
    if (fox.active && Math.abs(dx) < 27 && dy < 21) {
      if (p.hitFrom(fox.x)) {
        fox.markContact();
        this.emit('hurt');
      }
    }
    if (fox.finished && !this.foxDefeated) {
      this.foxDefeated = true;
      this.emit('retreat', fox.x, fox.y);
    }
  }

  private emit(cue: Cue, x = this.player.x, y = this.player.y) { this.events.push({ cue, x, y }); }
}
