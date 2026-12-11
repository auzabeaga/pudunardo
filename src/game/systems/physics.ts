import type { Rect } from '../levels/childhood';

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
}

export function overlaps(body: Body, rect: Rect, halfWidth: number, height: number) {
  return body.x + halfWidth > rect.x && body.x - halfWidth < rect.x + rect.w
    && body.y > rect.y && body.y - height < rect.y + rect.h;
}

/** Axis resolution with swept crossings; Y is the bottom of the actor. */
export function moveBody(body: Body, bounds: readonly Rect[], halfWidth: number, height: number, dt: number) {
  const fromX = body.x;
  let nextX = fromX + body.vx * dt;
  for (const rect of bounds) {
    if (body.y <= rect.y || body.y - height >= rect.y + rect.h) continue;
    if (body.vx > 0 && fromX + halfWidth <= rect.x && nextX + halfWidth > rect.x) {
      nextX = rect.x - halfWidth;
    } else if (body.vx < 0 && fromX - halfWidth >= rect.x + rect.w && nextX - halfWidth < rect.x + rect.w) {
      nextX = rect.x + rect.w + halfWidth;
    }
  }
  if (nextX !== fromX + body.vx * dt) body.vx = 0;
  body.x = nextX;

  const fromY = body.y;
  let nextY = fromY + body.vy * dt;
  body.grounded = false;
  for (const rect of bounds) {
    if (body.x + halfWidth <= rect.x || body.x - halfWidth >= rect.x + rect.w) continue;
    if (body.vy >= 0 && fromY <= rect.y && nextY >= rect.y) {
      nextY = rect.y;
      body.grounded = true;
    } else if (body.vy < 0 && fromY - height >= rect.y + rect.h && nextY - height <= rect.y + rect.h) {
      nextY = rect.y + rect.h + height;
    }
  }
  if (body.grounded || nextY !== fromY + body.vy * dt) body.vy = 0;
  body.y = nextY;
}

export function toward(value: number, target: number, distance: number) {
  return value < target ? Math.min(target, value + distance) : Math.max(target, value - distance);
}
