import { PLAYER } from '../config/platform';
import type { Rect } from '../levels/childhood';
import { moveBody, toward, type Body } from '../systems/physics';

export interface Actions {
  move: number;
  jump: boolean;
  jumpHeld: boolean;
  dodge: boolean;
  attackHeld: boolean;
  attackReleased: boolean;
  interact: boolean;
  crouch?: boolean;
}

export type PuduPose = 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'land' | 'dodge'
  | 'butt' | 'charge' | 'eat' | 'hurt' | 'rest' | 'death' | 'crouch';

export class Pudu implements Body {
  vx = 0;
  vy = 0;
  grounded = true;
  facing: -1 | 1 = 1;
  health: number = PLAYER.health;
  stamina: number = PLAYER.stamina;
  invulnerable = 0;
  attackTime = 0;
  attackDamage = 0;
  attackUsed = false;
  dodgeTime = 0;
  charge = 0;
  rest = 0;
  eat = 0;
  hurt = 0;
  land = 0;
  private crouching = false;
  private coyote = 0;
  private bufferedJump = 0;
  private dodgeDirection: -1 | 1 = 1;
  private staminaDelay = 0;

  constructor(public x: number, public y: number) {}

  step(dt: number, input: Actions, terrain: readonly Rect[], minX: number, maxX: number) {
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.hurt = Math.max(0, this.hurt - dt);
    this.land = Math.max(0, this.land - dt);
    this.rest = Math.max(0, this.rest - dt);
    this.eat = Math.max(0, this.eat - dt);
    this.attackTime = Math.max(0, this.attackTime - dt);
    this.dodgeTime = Math.max(0, this.dodgeTime - dt);
    this.staminaDelay -= dt;
    if (this.staminaDelay <= 0) this.stamina = Math.min(PLAYER.stamina, this.stamina + PLAYER.staminaRegen * dt);
    this.coyote = this.grounded ? PLAYER.coyote : Math.max(0, this.coyote - dt);
    this.bufferedJump = input.jump ? PLAYER.jumpBuffer : Math.max(0, this.bufferedJump - dt);
    this.crouching = Boolean(input.crouch && this.grounded);
    if (this.hurt <= 0) {
      if (input.move && this.dodgeTime <= 0 && this.attackTime <= 0) this.facing = input.move < 0 ? -1 : 1;
      if (input.dodge && this.dodgeTime <= 0 && this.attackTime <= 0 && this.stamina >= PLAYER.dodgeCost) {
        this.dodgeTime = PLAYER.dodgeTime;
        this.dodgeDirection = this.facing;
        this.stamina -= PLAYER.dodgeCost;
        this.staminaDelay = .46;
        this.charge = 0;
      }
      if (input.attackHeld && this.dodgeTime <= 0 && this.attackTime <= 0) this.charge += dt;
      if (input.attackReleased) {
        if (this.dodgeTime <= 0 && this.attackTime <= 0) {
          this.attackDamage = this.charge >= PLAYER.chargeTime ? 2 : 1;
          this.attackTime = .26;
          this.attackUsed = false;
        }
        this.charge = 0;
      } else if (!input.attackHeld) {
        this.charge = 0;
      }
      if (this.dodgeTime > 0) {
        this.vx = this.dodgeDirection * PLAYER.dodgeSpeed;
      } else {
        const move = this.crouching ? 0 : input.move;
        const speed = this.attackTime > .16 ? this.facing * 134 : move * PLAYER.speed * (this.charge > .13 ? .55 : 1);
        this.vx = toward(this.vx, speed, (speed ? PLAYER.acceleration : PLAYER.braking) * dt);
      }
      if (this.bufferedJump > 0 && this.coyote > 0 && this.dodgeTime <= 0) {
        this.vy = -PLAYER.jumpSpeed;
        this.grounded = false;
        this.coyote = 0;
        this.bufferedJump = 0;
      }
    }
    if (!input.jumpHeld && this.vy < -PLAYER.jumpSpeed * PLAYER.jumpCut) this.vy = -PLAYER.jumpSpeed * PLAYER.jumpCut;
    this.vy = Math.min(PLAYER.fallLimit, this.vy + PLAYER.gravity * dt);
    const air = !this.grounded;
    const landingSpeed = this.vy;
    moveBody(this, terrain, PLAYER.halfWidth, PLAYER.height, dt);
    this.x = Math.max(minX, Math.min(maxX, this.x));
    if (air && this.grounded && landingSpeed > 100) this.land = .12;
  }

  hitFrom(sourceX: number) {
    const dodging = this.dodgeTime > PLAYER.dodgeTime - PLAYER.dodgeInvulnerable;
    if (this.invulnerable > 0 || dodging) return false;
    this.health -= 1;
    this.hurt = .20;
    this.invulnerable = PLAYER.hurtInvulnerable;
    this.charge = this.attackTime = this.dodgeTime = 0;
    this.vx = this.x < sourceX ? -145 : 145;
    this.vy = -135;
    return true;
  }

  get pose(): PuduPose {
    if (this.health <= 0) return 'death';
    if (this.hurt > 0) return 'hurt';
    if (this.dodgeTime > 0) return 'dodge';
    if (this.attackTime > 0) return 'butt';
    if (this.eat > 0 && Math.abs(this.vx) < 15) return 'eat';
    if (this.rest > 0 && Math.abs(this.vx) < 15) return 'rest';
    if (!this.grounded) return this.vy < 0 ? 'jump' : 'fall';
    if (this.land > 0) return 'land';
    if (this.crouching) return 'crouch';
    if (this.charge > .14) return 'charge';
    if (Math.abs(this.vx) > 105) return 'run';
    if (Math.abs(this.vx) > 9) return 'walk';
    return 'idle';
  }
}
