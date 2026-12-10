import { BALANCE, FOODS, PREDATORS, type PredatorKind } from '../../config/balance';
import type { Food, Point, Predator } from '../../entities/types';
import type { Forest } from '../../world/Forest';
import type { Random } from '../../world/random';
export function createFoods(forest: Forest, rng: Random): Food[] {
  return Array.from({ length: BALANCE.foodCount }, (_, id) => {
    let roll = rng.next() * 100, kind = 0;
    for (let i = 0; i < FOODS.length; i++) { roll -= FOODS[i].weight; if (roll < 0) { kind = i; break; } }
    const point = forest.randomPoint(rng, id < 20 ? { x: 800, y: 600 } : undefined, 0, id < 20 ? 95 : Infinity);
    return { ...point, id, kind, cooldown: 0 };
  });
}
export function spawnPredator(kind: PredatorKind, id: number, forest: Forest, rng: Random, player: Point): Predator | undefined {
  const point = forest.randomPoint(rng, player, 175, 265);
  if (Math.hypot(point.x - player.x,point.y - player.y) < 175) return;
  return { ...point, id, kind, state: 'Patrol', timer: 3, home: { ...point }, target: forest.randomPoint(rng, point, 20, 70), facing: 1, aiClock: 0 };
}
export function unlocked(level: number): PredatorKind[] { return (Object.keys(PREDATORS) as PredatorKind[]).filter(k => PREDATORS[k].level <= level); }
