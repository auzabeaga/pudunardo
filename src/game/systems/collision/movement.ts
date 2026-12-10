import type { Point } from '../../entities/types';
import type { Forest } from '../../world/Forest';
export function move(entity: Point, dx: number, dy: number, forest: Forest, radius = 7) {
  if (forest.isFree(entity.x + dx, entity.y, radius)) entity.x += dx;
  if (forest.isFree(entity.x, entity.y + dy, radius)) entity.y += dy;
}
