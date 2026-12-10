import { PREDATORS } from '../../config/balance';
import type { Predator, Player, GameEvent, AIState } from '../../entities/types';
import type { Forest } from '../../world/Forest';
import type { Random } from '../../world/random';
import { move } from '../collision/movement';
const transition = (e: Predator, state: AIState, timer: number) => { e.state = state; e.timer = timer; };
export function updatePredator(e: Predator, p: Player, dt: number, forest: Forest, rng: Random, level: number, events: GameEvent[]) {
  const c = PREDATORS[e.kind], distance = Math.hypot(p.x - e.x, p.y - e.y);
  e.timer -= dt;
  const visible = distance < c.detection * (p.hidden ? .19 : 1);
  if ((e.state === 'Patrol' || e.state === 'Idle' || e.state === 'Return') && visible) {
    transition(e, 'Alert', e.kind === 'puma' ? 1.4 : e.kind === 'kodkod' ? .5 : .8);
    events.push({ type: 'alert', x: e.x, y: e.y, label: c.name });
  }
  if (e.state === 'Alert' && e.timer <= 0) { e.target = { x: p.x, y: p.y }; transition(e, e.kind === 'puma' || e.kind === 'kodkod' ? 'Attack' : 'Chase', e.kind === 'puma' ? .7 : c.chase); }
  if (e.state === 'Chase') {
    if (!p.hidden) e.target = { x: p.x, y: p.y };
    if (e.timer <= 0 || (p.hidden && distance > 35)) transition(e, 'Recover', 1.5);
  }
  if (e.state === 'Attack' && e.timer <= 0) transition(e, 'Recover', 2);
  if (e.state === 'Recover' && e.timer <= 0) transition(e, 'Return', 4);
  if (e.state === 'Return') { e.target = e.home; if (e.timer <= 0 || Math.hypot(e.x - e.home.x, e.y - e.home.y) < 10) transition(e, 'Idle', 1); }
  if (e.state === 'Idle' && e.timer <= 0) { e.target = forest.randomPoint(rng, e.home, 20, 100); transition(e, 'Patrol', 4); }
  if (e.state === 'Patrol' && (e.timer <= 0 || Math.hypot(e.x - e.target.x, e.y - e.target.y) < 8)) transition(e, 'Idle', e.kind === 'kodkod' ? 3 : .8);
  if (['Patrol','Chase','Attack','Return'].includes(e.state)) {
    let dx = e.target.x - e.x, dy = e.target.y - e.y; const len = Math.hypot(dx, dy) || 1;
    const speed = c.speed * (1 + Math.min(level - 2, 10) * .025) * (e.state === 'Attack' ? 2.1 : e.state === 'Chase' ? 1 : .42);
    dx = dx / len * speed * dt; dy = dy / len * speed * dt;
    e.facing = dx < 0 ? -1 : 1;
    const oldX = e.x, oldY = e.y; move(e, dx, dy, forest, c.radius);
    if (Math.hypot(e.x - oldX,e.y - oldY) < speed * dt * .2) {
      // Local steering around a blocked trunk; never cross collision geometry.
      move(e, -dy, dx, forest, c.radius);
      if (e.state === 'Patrol') e.timer = 0;
    }
  }
  if (distance < c.radius + 7 && p.invincible <= 0 && ['Chase','Attack'].includes(e.state)) {
    p.health = Math.max(0, p.health - c.damage); p.invincible = 1.25;
    events.push({ type: 'damage', x: p.x, y: p.y, value: c.damage }); transition(e, 'Recover', 1.5);
  }
}
