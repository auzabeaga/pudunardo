export interface Rect { x: number; y: number; w: number; h: number }
export interface Point { x: number; y: number }
export type LevelNumber = 1 | 2 | 3;
export type BossKind = 'fox' | 'puma' | 'pack';
export type EnemyKind = 'fox' | 'dog';
export type FoodKind = 'strawberry' | 'shoot' | 'murta' | 'maqui';
export type Scenery = FoodKind | 'fern' | 'moss' | 'fungi' | 'trunk' | 'root' | 'stone' | 'canopy'
  | 'alerce' | 'canelo' | 'filmFern' | 'stump' | 'fence' | 'guina';
export interface Decoration extends Point { kind: Scenery }
export interface Food extends Point { id: string; kind: FoodKind; health: number; stamina: number }
export interface Checkpoint extends Point { id: string; name: string }
export interface Arena { entrance: number; left: number; right: number; foxX: number; floor: number }
export interface PatrolSpawn extends Point { kind: EnemyKind; range: number }

export interface Level {
  id: string;
  name: string;
  width: number;
  start: Point;
  terrain: readonly Rect[];
  hazards: readonly Rect[];
  waterfalls: readonly (Point & {h:number})[];
  foods: readonly Food[];
  checkpoints: readonly Checkpoint[];
  signs: readonly {x:number;title:string;text:string}[];
  decor: readonly Decoration[];
  arena: Arena;
  exit: number;
  boss: BossKind;
  weather: 'dawn' | 'storm' | 'clearing';
  patrols: readonly PatrolSpawn[];
  observations: readonly (Point & {entry:string;name:string})[];
  helper?: Point;
}
