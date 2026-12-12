import { PLAYER } from '../config/platform';
import { LEVELS } from '../levels/campaign';
import type { Checkpoint, LevelNumber } from '../levels/types';
import { Pudu, type Actions } from '../player/Pudu';
import { ArenaEncounter } from './ArenaEncounter';
import { GuideDog, Patrol } from './TrailAnimals';
import { overlaps } from './physics';

export type CampaignPhase = 'playing' | 'dead' | 'complete';
export type Cue = 'foot' | 'land' | 'dodge' | 'eat' | 'rest' | 'hurt' | 'impact' | 'boss' | 'retreat' | 'discover';
export interface CampaignEvent { cue: Cue; x: number; y: number }

export class Campaign {
  player: Pudu;
  boss?: ArenaEncounter;
  phase: CampaignPhase = 'playing';
  checkpoint?: Checkpoint;
  readonly foods = new Set<string>();
  readonly discoveries: Set<string>;
  readonly events: CampaignEvent[] = [];
  bossDefeated: boolean;
  readonly level;
  patrols: Patrol[];
  guide?: GuideDog;
  elapsed = 0;
  private nextFoot = 0;

  constructor(checkpointId?: string, bossDefeated = false, discoveries: readonly string[] = [], readonly number: LevelNumber = 1) {
    this.level = LEVELS[number];
    this.discoveries = new Set([...discoveries, 'pudu']);
    this.checkpoint = this.level.checkpoints.find(checkpoint => checkpoint.id === checkpointId);
    this.bossDefeated = bossDefeated;
    const point = this.checkpoint ?? this.level.start;
    this.player = new Pudu(point.x, point.y);
    this.patrols = this.level.patrols.map(spawn=>new Patrol(spawn));
    if(this.level.helper) this.guide = new GuideDog(this.checkpoint??this.level.helper);
  }

  step(dt: number, input: Actions) {
    if (this.phase !== 'playing') return;
    this.elapsed += dt;
    const p = this.player;
    const arena = this.level.arena;
    if (!this.boss && !this.bossDefeated && p.x >= arena.entrance) {
      this.boss = new ArenaEncounter(arena,this.level.boss);
      this.discoveries.add(this.level.boss==='pack'?'dog':this.level.boss);
      this.emit('boss');
    }
    const arenaLocked = Boolean(this.boss && !this.boss.finished);
    const wasGrounded = p.grounded;
    p.step(dt, input, this.level.terrain, arenaLocked ? arena.left : 18, arenaLocked ? arena.right : this.level.width - 22);
    if (!wasGrounded && p.land > .11) this.emit('land');
    if (input.dodge && p.dodgeTime >= PLAYER.dodgeTime - dt) this.emit('dodge');
    if (p.grounded && Math.abs(p.vx) > 52 && this.elapsed > this.nextFoot) {
      this.nextFoot = this.elapsed + .26;
      this.emit('foot');
    }
    if (input.interact) this.interact();

    for (const hazard of this.level.hazards) {
      if (p.grounded && overlaps(p, hazard, PLAYER.halfWidth - 2, PLAYER.height) && p.hitFrom(hazard.x + hazard.w / 2)) {
        this.emit('hurt');
        break;
      }
    }

    if (!arenaLocked) this.patrolCombat(dt);
    this.guide?.step(dt,p,arenaLocked);
    if (this.boss) this.combat(dt, this.boss);
    if (p.y > 415 || p.health <= 0) {
      p.health = 0;
      this.phase = 'dead';
    } else if (this.bossDefeated && p.x >= this.level.exit) {
      this.phase = 'complete';
    }
  }

  get interaction() {
    const p = this.player;
    const checkpoint = this.level.checkpoints.find(point => Math.abs(p.x - point.x) <= 28 && Math.abs(p.y - point.y) < 16);
    if (checkpoint) return { kind: 'checkpoint' as const, point: checkpoint };
    const food = this.level.foods.find(item => !this.foods.has(item.id) && Math.abs(p.x - item.x) <= 22 && Math.abs(p.y - item.y) < 25);
    if (food) return { kind: 'food' as const, point: food };
    const observation = this.level.observations.find(point=>!this.discoveries.has(point.entry)&&Math.abs(p.x-point.x)<29&&Math.abs(p.y-point.y)<27);
    if(observation)return {kind:'observation' as const,point:observation};
    const guide=this.guide;
    if(guide&&!guide.helped&&!this.boss&&Math.abs(p.x-guide.x)<40&&Math.abs(p.y-guide.y)<22)return {kind:'guide' as const,point:guide};
  }

  retry() {
    const point = this.checkpoint ?? this.level.start;
    this.player = new Pudu(point.x, point.y);
    this.foods.clear();
    this.boss = undefined;
    this.patrols = this.level.patrols.map(spawn=>new Patrol(spawn));
    if(this.level.helper) this.guide = new GuideDog(this.checkpoint??this.level.helper);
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
    } else if(target.kind==='observation'){
      this.discoveries.add(target.point.entry);
      this.emit('discover');
    } else if(target.kind==='guide'){
      target.point.helped=true;
      this.discoveries.add('dog');
      this.player.stamina=Math.min(PLAYER.stamina,this.player.stamina+45);
      this.emit('discover');
    } else {
      this.foods.add(target.point.id);
      this.discoveries.add(target.point.kind);
      this.player.health = Math.min(PLAYER.health, this.player.health + target.point.health);
      this.player.stamina = Math.min(PLAYER.stamina, this.player.stamina + target.point.stamina);
      this.player.eat = .43;
      this.emit('eat');
    }
  }

  private patrolCombat(dt: number) {
    const p = this.player;
    let occupied = this.patrols.some(animal=>animal.state==='tell'||animal.state==='attack');
    for (const animal of this.patrols) {
      if (Math.abs(animal.x-p.x)>650) continue;
      animal.step(dt,p,!occupied);
      occupied ||= animal.state==='tell'||animal.state==='attack';
      const distance = Math.abs(animal.x-p.x), height = Math.abs(animal.y-p.y);
      if (distance<85 && height<28 && !this.discoveries.has(animal.kind)) {
        this.discoveries.add(animal.kind);
        this.emit('discover');
      }
      if (this.attackConnects(animal.x,animal.y) && animal.strike(p.attackDamage,p.x)) {
        p.attackUsed=true;
        this.emit('impact',animal.x,animal.y-13);
      } else if (animal.active && distance<24 && height<18 && p.hitFrom(animal.x)) {
        animal.contact();
        this.emit('hurt');
      }
    }
  }

  private attackConnects(x: number, y: number) {
    const p=this.player, dx=x-p.x;
    return !p.attackUsed && p.attackTime>.065 && p.attackTime<.21 && Math.abs(y-p.y)<20
      && Math.abs(dx)<(p.attackDamage>1?60:47) && dx*p.facing>=-5;
  }

  private combat(dt: number, boss: ArenaEncounter) {
    const p = this.player;
    boss.step(dt, p.x);
    const dx = boss.x-p.x;
    const dy = Math.abs(boss.y-p.y);
    if (this.attackConnects(boss.x,boss.y) && boss.strike(p.attackDamage,p.x)) {
      p.attackUsed = true;
      this.emit('impact', boss.x, boss.y - 15);
    }
    if (boss.active && Math.abs(dx)<(boss.kind==='puma'?35:27) && dy<21 && p.hitFrom(boss.x)) {
      boss.markContact();
      this.emit('hurt');
    }
    if (boss.finished && !this.bossDefeated) {
      this.bossDefeated = true;
      this.emit('retreat', boss.x, boss.y);
    }
  }

  private emit(cue: Cue, x = this.player.x, y = this.player.y) { this.events.push({ cue, x, y }); }
}
