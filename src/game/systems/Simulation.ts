import { BALANCE, FOODS, PREDATORS, xpForLevel } from '../config/balance';
import type { PredatorKind } from '../config/balance';
import { Forest } from '../world/Forest';
import { Random } from '../world/random';
import type { Food, Player, Predator, Input, GameEvent } from '../entities/types';
import { move } from './collision/movement';
import { createFoods, spawnPredator, unlocked } from './spawning/Spawner';
import { updatePredator } from './ai/PredatorAI';
import { UPGRADES } from './progression/upgrades';
export type Phase = 'menu' | 'playing' | 'paused' | 'upgrade' | 'over';
export class Simulation {
  forest: Forest; rng: Random; player: Player; foods: Food[]; predators: Predator[] = [];
  phase: Phase = 'menu'; time = 0; level = 1; xp = 0; totalXP = 0; eaten = 0; score = 0; spawnClock = 0; nextId = 0;
  choices: typeof UPGRADES = []; events: GameEvent[] = []; seen = new Set<PredatorKind>();
  constructor(public seed: number) {
    this.rng = new Random(seed); this.forest = new Forest(seed);
    this.player = { x: 800, y: 600, health: BALANCE.health, maxHealth: BALANCE.health, stamina: BALANCE.stamina, maxStamina: BALANCE.stamina, speed: BALANCE.speed, regen: BALANCE.regen, xpMultiplier: 1, invincible: 0, hidden: false, moving: false, running: false, facing: 1, eating: 0, exhausted: false };
    this.foods = createFoods(this.forest, this.rng);
  }
  start() { this.phase = 'playing'; }
  pause() { if (this.phase === 'playing') this.phase = 'paused'; else if (this.phase === 'paused') this.phase = 'playing'; }
  step(dt: number, input: Input) {
    if (this.phase !== 'playing') return;
    const p = this.player;
    this.time += dt; p.invincible = Math.max(0, p.invincible - dt); p.eating = Math.max(0, p.eating - dt);
    const length = Math.hypot(input.x, input.y); p.moving = length > 0;
    if (p.exhausted && p.stamina >= p.maxStamina * .25) p.exhausted = false;
    p.running = input.sprint && p.moving && !p.exhausted && p.stamina > 0;
    p.stamina = Math.max(0, Math.min(p.maxStamina, p.stamina + (p.running ? -BALANCE.drain : p.regen) * dt));
    if (p.stamina <= 0) p.exhausted = true;
    if (length > 0) {
      const speed = p.speed * (p.running ? BALANCE.sprint : 1); move(p,input.x / length * speed * dt,input.y / length * speed * dt,this.forest);
      if (input.x) p.facing = input.x < 0 ? -1 : 1;
    }
    p.hidden = !p.running && this.forest.hiding(p.x,p.y);
    for (const food of this.foods) {
      if (food.cooldown > 0) { food.cooldown = Math.max(0, food.cooldown - dt); continue; }
      if (Math.hypot(p.x - food.x,p.y - food.y) < 13) {
        const config = FOODS[food.kind], xp = Math.round(config.xp * p.xpMultiplier);
        food.cooldown = config.respawn; this.xp += xp; this.totalXP += xp; this.eaten++; p.eating = .45;
        this.events.push({ type: 'food', x: food.x, y: food.y, value: xp, label: config.name });
      }
    }
    for (const e of this.predators) {
      e.aiClock += dt;
      const far = Math.hypot(e.x - p.x,e.y - p.y) > 400;
      if (!far || e.aiClock >= .2) { updatePredator(e,p,e.aiClock,this.forest,this.rng,this.level,this.events); e.aiClock = 0; }
    }
    // Retire distant enemies; the bounded population can follow exploration indefinitely.
    this.predators = this.predators.filter(e => Math.hypot(e.x - p.x,e.y - p.y) < 650);
    this.spawnClock += dt;
    if (this.level >= 2 && this.spawnClock >= BALANCE.spawnEvery / (1 + this.level * .08)) { this.spawnClock = 0; this.spawn(this.rng.pick(unlocked(this.level))); }
    this.score = Math.floor(this.totalXP * 10 + this.time * 3);
    if (p.health <= 0) { this.phase = 'over'; this.events.push({type:'end', x:p.x,y:p.y}); return; }
    this.checkLevel();
  }
  checkLevel() {
    if (this.xp < xpForLevel(this.level)) return;
    this.xp -= xpForLevel(this.level); this.level++; this.phase = 'upgrade';
    const pool = [...UPGRADES]; this.choices = [];
    for (let i = 0; i < 3; i++) this.choices.push(pool.splice(this.rng.int(0,pool.length - 1),1)[0]);
    this.events.push({ type: 'level', x:this.player.x,y:this.player.y });
    const kind = (Object.keys(PREDATORS) as PredatorKind[]).find(k => PREDATORS[k].level === this.level);
    if (kind) this.spawn(kind);
  }
  choose(id: string) {
    if (this.phase !== 'upgrade') return;
    const choice = this.choices.find(c => c.id === id); if (!choice) return;
    choice.apply(this.player); this.choices = []; this.phase = 'playing'; this.checkLevel();
  }
  spawn(kind: PredatorKind) {
    if (this.predators.length >= Math.min(BALANCE.enemyCap, 2 + this.level * 2)) return;
    const e = spawnPredator(kind,this.nextId++,this.forest,this.rng,this.player);
    if (e) { this.predators.push(e); this.seen.add(kind); }
    if (kind === 'dog' && this.rng.next() < .45 && this.predators.length < BALANCE.enemyCap) {
      const pack = spawnPredator(kind,this.nextId++,this.forest,this.rng,this.player); if (pack) this.predators.push(pack);
    }
  }
}
