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

export type FoxMove = 'lunge' | 'leap' | 'feint' | 'sweep';

export interface BossTuning {
  name: string;
  health: number;
  secondPhaseAt: number;
  moves: Record<FoxMove, {tell:number;active:number;recovery:number;speed:number;jump:number}>;
  patterns: readonly (readonly FoxMove[])[];
  approach: number;
  range: number;
}

export const FOX = {
  health: 11,
  secondPhaseAt: 6,
  moves: {
    lunge: { tell: .57, active: .32, recovery: 1.10, speed: 230, jump: 0 },
    leap: { tell: .72, active: .58, recovery: 1.28, speed: 165, jump: 148 },
    feint: { tell: .88, active: .35, recovery: 1.03, speed: 245, jump: 0 },
    sweep: { tell: .7, active: .31, recovery: 1.13, speed: 181, jump: 0 },
  },
  patterns: [
    ['lunge', 'leap', 'lunge'],
    ['feint', 'leap', 'lunge', 'leap'],
  ] satisfies FoxMove[][],
} as const;

export const BOSSES = {
  fox: { ...FOX, name:'El zorro', approach:105, range:96 },
  puma: {
    name:'El guardián', health:13, secondPhaseAt:7, approach:98,range:111,
    moves:{ ...FOX.moves,
      leap:{tell:.86,active:.74,recovery:1.38,speed:195,jump:188},
      lunge:{tell:.68,active:.37,recovery:1.16,speed:258,jump:0},
      sweep:{tell:.67,active:.42,recovery:1.23,speed:205,jump:0},
    },
    patterns:[['leap','sweep'],['lunge','leap','sweep','lunge']],
  },
  pack: {
    name:'Rulo y la jauría', health:15, secondPhaseAt:8, approach:112,range:99,
    moves:{ ...FOX.moves, lunge:{tell:.62,active:.39,recovery:1.20,speed:225,jump:0},
      feint:{tell:.79,active:.44,recovery:1.06,speed:250,jump:0},
    },
    patterns:[['lunge','feint','lunge'],['feint','leap','lunge']],
  },
} as const satisfies Record<string,BossTuning>;
