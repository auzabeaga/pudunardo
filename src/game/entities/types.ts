import type { PredatorKind } from '../config/balance';
export interface Point { x: number; y: number }
export interface Player extends Point { health: number; maxHealth: number; stamina: number; maxStamina: number; speed: number; regen: number; xpMultiplier: number; invincible: number; hidden: boolean; running: boolean; moving: boolean; facing: number; eating: number; exhausted: boolean }
export type AIState = 'Idle' | 'Patrol' | 'Alert' | 'Chase' | 'Attack' | 'Recover' | 'Return';
export interface Predator extends Point { id: number; kind: PredatorKind; state: AIState; timer: number; home: Point; target: Point; facing: number; aiClock: number }
export interface Food extends Point { id: number; kind: number; cooldown: number }
export interface Input { x: number; y: number; sprint: boolean }
export interface GameEvent extends Point { type: 'food' | 'damage' | 'level' | 'end' | 'alert'; value?: number; label?: string }
