import type { Player } from '../../entities/types';
export const UPGRADES = [
  { id: 'speed', name: 'Paso ligero', detail: '+10% de velocidad al caminar y correr.', glyph: '↗', apply: (p: Player) => { p.speed *= 1.1; } },
  { id: 'stamina', name: 'Corazón del bosque', detail: '+25 de resistencia máxima.', glyph: '◇', apply: (p: Player) => { p.maxStamina += 25; p.stamina += 25; } },
  { id: 'regen', name: 'Segundo aliento', detail: '+25% de regeneración de resistencia.', glyph: '↻', apply: (p: Player) => { p.regen *= 1.25; } },
  { id: 'health', name: 'Raíces fuertes', detail: '+20 de salud máxima y actual.', glyph: '+', apply: (p: Player) => { p.maxHealth += 20; p.health += 20; } },
  { id: 'heal', name: 'Bálsamo nativo', detail: 'Recupera hasta 45 puntos de salud.', glyph: '✚', apply: (p: Player) => { p.health = Math.min(p.maxHealth, p.health + 45); } },
  { id: 'xp', name: 'Instinto recolector', detail: '+20% de experiencia de los alimentos.', glyph: '✦', apply: (p: Player) => { p.xpMultiplier += .2; } },
];
