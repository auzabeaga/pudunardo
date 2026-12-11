export interface Rect { x: number; y: number; w: number; h: number }
export type Plant = 'fern' | 'moss' | 'fungi' | 'shoot' | 'strawberry' | 'murta' | 'maqui';
export interface Decoration { x: number; y: number; kind: Plant | 'trunk' | 'root' | 'stone' | 'canopy' }
export interface Food { id: string; x: number; y: number; kind: 'strawberry' | 'shoot' | 'murta' | 'maqui'; health: number; stamina: number }
export interface Checkpoint { id: string; x: number; y: number; name: string }

// Coordinates are authored in world pixels. Actor Y coordinates mark the feet.
export const CHILDHOOD = {
  id: 'childhood',
  name: 'El bosque de la infancia',
  width: 4260,
  start: { x: 82, y: 296 },
  terrain: [
    { x: 0, y: 296, w: 410, h: 90 }, { x: 412, y: 321, w: 102, h: 72 },
    { x: 514, y: 296, w: 360, h: 91 }, { x: 874, y: 268, w: 160, h: 112 },
    { x: 1034, y: 296, w: 258, h: 91 }, { x: 1292, y: 321, w: 108, h: 72 },
    { x: 1400, y: 296, w: 222, h: 91 }, { x: 1622, y: 271, w: 160, h: 110 },
    { x: 1782, y: 296, w: 330, h: 91 }, { x: 2178, y: 278, w: 176, h: 110 },
    { x: 2354, y: 296, w: 238, h: 91 }, { x: 2592, y: 323, w: 138, h: 72 },
    { x: 2730, y: 296, w: 370, h: 91 }, { x: 3100, y: 310, w: 1160, h: 85 },
    { x: 146, y: 252, w: 118, h: 13 }, { x: 270, y: 217, w: 78, h: 13 },
    { x: 443, y: 273, w: 62, h: 14 }, { x: 590, y: 244, w: 112, h: 14 },
    { x: 728, y: 207, w: 142, h: 16 }, { x: 899, y: 231, w: 61, h: 14 },
    { x: 1098, y: 253, w: 101, h: 13 }, { x: 1240, y: 231, w: 145, h: 16 },
    { x: 1416, y: 249, w: 58, h: 13 }, { x: 1511, y: 224, w: 110, h: 13 },
    { x: 1798, y: 258, w: 125, h: 15 }, { x: 1950, y: 226, w: 112, h: 14 },
    { x: 2104, y: 261, w: 68, h: 13 }, { x: 2257, y: 232, w: 79, h: 14 },
    { x: 2422, y: 244, w: 112, h: 14 }, { x: 2572, y: 270, w: 154, h: 16 },
    { x: 2803, y: 253, w: 91, h: 14 }, { x: 2926, y: 211, w: 105, h: 14 },
    { x: 3062, y: 247, w: 124, h: 15 }, { x: 3305, y: 260, w: 96, h: 15 },
    { x: 4140, y: 271, w: 120, h: 14 },
  ] satisfies Rect[],
  hazards: [
    { x: 414, y: 311, w: 98, h: 10 },
    { x: 1302, y: 311, w: 88, h: 10 },
    { x: 2598, y: 310, w: 126, h: 13 },
  ] satisfies Rect[],
  waterfalls: [{ x: 461, y: 170, h: 145 }, { x: 1331, y: 153, h: 160 }, { x: 2648, y: 185, h: 134 }],
  foods: [
    { id: 'shoot-1', x: 214, y: 245, kind: 'shoot', health: 0, stamina: 55 },
    { id: 'fruit-1', x: 790, y: 200, kind: 'strawberry', health: 2, stamina: 0 },
    { id: 'murta-1', x: 1184, y: 288, kind: 'murta', health: 1, stamina: 35 },
    { id: 'shoot-2', x: 1536, y: 216, kind: 'shoot', health: 0, stamina: 55 },
    { id: 'maqui-1', x: 2010, y: 218, kind: 'maqui', health: 1, stamina: 35 },
    { id: 'murta-2', x: 2334, y: 269, kind: 'murta', health: 1, stamina: 35 },
    { id: 'fruit-2', x: 2970, y: 202, kind: 'strawberry', health: 2, stamina: 0 },
    { id: 'fruit-3', x: 3436, y: 300, kind: 'strawberry', health: 2, stamina: 0 },
  ] satisfies Food[],
  checkpoints: [
    { id: 'roots', x: 1058, y: 296, name: 'Refugio entre raíces' },
    { id: 'water', x: 2374, y: 296, name: 'Abrigo de la cascada' },
    { id: 'clearing', x: 3480, y: 310, name: 'Raíz sobre el claro' },
  ] satisfies Checkpoint[],
  signs: [
    { x: 93, title: 'El bosque de la infancia', text: 'Tu madre pasó por aquí. Sigue las huellas hacia el este.' },
    { x: 310, title: 'Cruza el arroyo', text: 'Mantén el salto para llegar más alto.' },
    { x: 1050, title: 'Agua fría', text: 'Sube por las raíces para pasar por encima de la corriente.' },
    { x: 1840, title: 'Bajo el dosel', text: 'Las huellas se desvían hacia un claro. Aún son recientes.' },
    { x: 3110, title: 'Hay alguien más', text: 'Entre las hojas, un movimiento rompe el silencio.' },
  ],
  decor: [
    { x: 51, y: 296, kind: 'trunk' }, { x: 111, y: 295, kind: 'fern' },
    { x: 178, y: 291, kind: 'fungi' }, { x: 325, y: 295, kind: 'root' },
    { x: 385, y: 292, kind: 'fern' }, { x: 563, y: 295, kind: 'moss' },
    { x: 707, y: 296, kind: 'trunk' }, { x: 862, y: 294, kind: 'fern' },
    { x: 909, y: 267, kind: 'fungi' }, { x: 1049, y: 296, kind: 'root' },
    { x: 1118, y: 294, kind: 'fern' }, { x: 1510, y: 295, kind: 'stone' },
    { x: 1650, y: 271, kind: 'trunk' }, { x: 1741, y: 268, kind: 'fern' },
    { x: 1864, y: 295, kind: 'root' }, { x: 2089, y: 294, kind: 'fern' },
    { x: 2224, y: 277, kind: 'stone' }, { x: 2393, y: 294, kind: 'root' },
    { x: 2525, y: 293, kind: 'fungi' }, { x: 2790, y: 296, kind: 'trunk' },
    { x: 2912, y: 293, kind: 'fern' }, { x: 3013, y: 294, kind: 'fungi' },
    { x: 3225, y: 309, kind: 'trunk' }, { x: 3398, y: 307, kind: 'fern' },
    { x: 3473, y: 310, kind: 'root' }, { x: 3642, y: 307, kind: 'stone' },
    { x: 3973, y: 307, kind: 'fern' }, { x: 4144, y: 308, kind: 'trunk' },
  ] satisfies Decoration[],
  arena: { entrance: 3575, left: 3550, right: 4110, foxX: 3950, floor: 310 },
  exit: 4165,
} as const;
