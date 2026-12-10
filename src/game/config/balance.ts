export const BALANCE = { width: 1600, height: 1200, tile: 16, speed: 62, sprint: 1.72, stamina: 100, drain: 29, regen: 20, health: 100, invincible: 1.25, foodCount: 160, enemyCap: 18, spawnEvery: 7, fixedStep: 1 / 60 } as const;
export const FOODS = [
  { name: 'Hierbas', xp: 5, weight: 32, respawn: 15, color: 9 },
  { name: 'Brotes tiernos', xp: 10, weight: 25, respawn: 19, color: 10 },
  { name: 'Hojas de chilco', xp: 15, weight: 18, respawn: 23, color: 28 },
  { name: 'Frutos de murta', xp: 20, weight: 12, respawn: 28, color: 35 },
  { name: 'Maqui', xp: 25, weight: 8, respawn: 33, color: 32 },
  { name: 'Frutilla chilena', xp: 30, weight: 5, respawn: 38, color: 17 },
] as const;
export const PREDATORS = {
  fox: { name: 'Zorro', level: 2, speed: 53, detection: 120, chase: 4, damage: 16, radius: 8, color: 21 },
  dog: { name: 'Perro asilvestrado', level: 3, speed: 72, detection: 145, chase: 8, damage: 19, radius: 9, color: 41 },
  kodkod: { name: 'Güiña', level: 4, speed: 79, detection: 78, chase: 2, damage: 14, radius: 6, color: 14 },
  puma: { name: 'Puma', level: 5, speed: 59, detection: 160, chase: 5, damage: 28, radius: 11, color: 15 },
} as const;
export type PredatorKind = keyof typeof PREDATORS;
export const xpForLevel = (level: number) => 40 + (level - 1) * 35;
