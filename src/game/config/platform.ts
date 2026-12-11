export const VIEW = { width: 640, height: 360, step: 1 / 120 } as const;

export const PLAYER = {
  halfWidth: 11,
  height: 23,
  health: 5,
  stamina: 100,
  speed: 150,
  acceleration: 1400,
  braking: 1750,
  gravity: 720,
  fallLimit: 390,
  jumpSpeed: 291,
  jumpCut: .47,
  coyote: .10,
  jumpBuffer: .12,
  dodgeCost: 30,
  dodgeSpeed: 286,
  dodgeTime: .20,
  dodgeInvulnerable: .15,
  staminaRegen: 35,
  hurtInvulnerable: .85,
  chargeTime: .46,
} as const;

export type FoxMove = 'lunge' | 'leap' | 'feint';

export const FOX = {
  health: 11,
  secondPhaseAt: 6,
  moves: {
    lunge: { tell: .57, active: .32, recovery: 1.10, speed: 230, jump: 0 },
    leap: { tell: .72, active: .58, recovery: 1.28, speed: 165, jump: 148 },
    feint: { tell: .88, active: .35, recovery: 1.03, speed: 245, jump: 0 },
  },
  patterns: [
    ['lunge', 'leap', 'lunge'],
    ['feint', 'leap', 'lunge', 'leap'],
  ] satisfies FoxMove[][],
} as const;
