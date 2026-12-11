import type Phaser from 'phaser';
import { PixelBrush, texture } from './PixelBrush';
import type { PuduPose } from '../player/Pudu';
import type { FoxState } from '../systems/FoxEncounter';

const gait = [[0, 0], [-5, 4], [0, 0], [5, -4]] as const;

export function paintPudu(b: PixelBrush, x: number, y: number, pose: PuduPose, frame = 0, scale = 1, adult = false) {
  const P = (points: readonly (readonly [number, number])[], c: number) =>
    b.polygon(points.map(([dx, dy]) => [x + dx * scale, y + dy * scale] as const), c);
  const R = (dx: number, dy: number, w: number, h: number, c: number) =>
    b.box(x + dx * scale, y + dy * scale, w * scale, h * scale, c);
  const moving = pose === 'run' || pose === 'walk';
  const [rear, front] = moving ? gait[frame % 4] : [0, 0];
  const air = pose === 'jump' || pose === 'fall' || pose === 'dodge';
  const curled = pose === 'rest' || pose === 'death';
  const bob = curled ? 9 : pose === 'land' ? 3 : pose === 'dodge' ? 4 : pose === 'hurt' ? -3 : frame % 2;
  const crouch = pose === 'butt' ? 7 : pose === 'charge' ? 5 : pose === 'eat' ? 10 + frame % 2 : curled ? 7 : 0;
  const stretch = pose === 'butt' ? 7 : pose === 'dodge' ? 2 : 0;
  const stroke = 18;
  for (const [at, stride, foreground] of [[-10, -rear, 0], [7, -front, 0], [-12, rear, 1], [5, front, 1]]) {
    const end = air ? (at < 0 ? -4 : 5) : stride;
    const foot = air ? -7 : curled ? -3 : stride ? -2 : 0;
    P([[at - 3, -15 + bob], [at + 3, -15 + bob], [at + 1 + end, foot - 4], [at + 2 + end, foot], [at - 3 + end, foot], [at - 4, -7 + bob]], stroke);
    P([[at - 2, -14 + bob], [at + 1, -14 + bob], [at + end, foot - 3], [at - 2 + end, foot - 3]], foreground ? 14 : 13);
  }
  P([[-19,-16+bob],[-22,-20+bob],[-16,-22+bob],[-13,-18+bob]], stroke);
  P([[-18,-18+bob],[-21,-20+bob],[-16,-21+bob],[-15,-19+bob]], 16);
  P([[-18,-21+bob],[-12,-25+bob],[0,-25+bob],[9,-23+bob],[13,-17+bob],[10,-10+bob],[3,-7+bob],[-12,-9+bob],[-18,-13+bob]], stroke);
  P([[-17,-20+bob],[-11,-24+bob],[1,-23+bob],[8,-21+bob],[11,-16+bob],[8,-11+bob],[1,-9+bob],[-12,-11+bob],[-16,-14+bob]], 14);
  P([[-17,-17+bob],[-12,-13+bob],[1,-13+bob],[9,-17+bob],[8,-11+bob],[1,-9+bob],[-12,-11+bob]], 13);
  P([[-14,-22+bob],[-9,-24+bob],[0,-23+bob],[5,-21+bob],[-12,-20+bob]], 15);
  if (!adult) {
    R(-13,-20+bob,2,2,16); R(-8,-22+bob,2,1,17); R(-6,-18+bob,2,1,16);
    R(-2,-21+bob,2,1,16); R(-12,-16+bob,1,1,16);
  }

  const headY = crouch + bob;
  const h = (points: readonly (readonly [number, number])[], ink: number) =>
    P(points.map(([dx, dy]) => [dx + stretch, dy + headY]), ink);
  h([[1,-26],[4,-34],[10,-37],[17,-33],[19,-27],[24,-25],[25,-22],[22,-19],[13,-19],[10,-14],[6,-13],[2,-18]], stroke);
  h([[3,-25],[5,-32],[11,-35],[17,-31],[18,-26],[22,-24],[23,-21],[20,-20],[13,-21],[9,-16],[6,-16],[4,-19]], 14);
  h([[5,-32],[10,-35],[15,-34],[17,-29],[12,-30],[8,-28]], 15);
  h([[9,-24],[14,-25],[19,-24],[23,-23],[22,-20],[16,-20],[11,-21],[9,-19]], 16);
  h([[13,-34],[16,-42],[20,-43],[20,-39],[18,-34]], stroke);
  h([[15,-35],[17,-41],[19,-42],[19,-39],[17,-35]], 15);
  h([[6,-34],[1,-39],[-1,-43],[3,-45],[9,-42],[11,-36],[9,-34]], stroke);
  h([[7,-35],[3,-39],[1,-42],[3,-43],[8,-41],[10,-37],[9,-35]], 15);
  h([[7,-37],[4,-39],[3,-42],[5,-41],[8,-39],[9,-37]], 16);
  R(22 + stretch, -24 + headY, 3, 3, 36);
  const blink = pose === 'rest' || pose === 'death' || (pose === 'idle' && frame === 3);
  R(15 + stretch, -30 + headY + Number(blink), 3, blink ? 1 : 4, 36);
  if (!blink) R(16 + stretch, -30 + headY, 1, 1, 45);
}

export function paintFox(b: PixelBrush, x: number, y: number, state: FoxState, frame: number) {
  const low = state === 'tell' ? 4 : state === 'recover' ? 3 : 0;
  const running = state === 'attack' || state === 'retreat' || state === 'observe';
  const [back, front] = running ? gait[frame % 4] : [0, 0];
  const P = (points: readonly (readonly [number, number])[], ink: number) =>
    b.polygon(points.map(([dx, dy]) => [x + dx, y + dy + low] as const), ink);
  const R = (dx: number, dy: number, w: number, h: number, ink: number) =>
    b.box(x + dx, y + dy + low, w, h, ink);
  P([[-12,-18],[-26,-23],[-41,-20],[-44,-12],[-36,-8],[-21,-11],[-13,-13]], 18);
  P([[-13,-17],[-27,-21],[-39,-18],[-42,-12],[-35,-10],[-20,-13]], 28);
  P([[-31,-19],[-40,-18],[-42,-12],[-35,-10],[-31,-12]], 17);
  for (const [at, stride] of [[-14, back], [-9, -back], [8, front], [14, -front]]) {
    P([[at-3,-14],[at+2,-14],[at+stride+2,-2-low],[at+stride+2,-low],[at+stride-3,-low],[at-4,-7]], 18);
    P([[at-2,-13],[at+1,-13],[at+stride,-5-low],[at+stride-2,-5-low]], 20);
  }
  P([[-19,-19],[-12,-25],[6,-23],[15,-27],[20,-20],[16,-10],[-13,-10],[-19,-14]], 18);
  P([[-17,-19],[-11,-23],[7,-21],[14,-25],[18,-19],[14,-12],[-12,-12],[-16,-15]], 28);
  P([[-16,-18],[-10,-21],[9,-20],[6,-17],[-10,-17]], 29);
  P([[9,-21],[12,-29],[14,-38],[19,-34],[20,-29],[23,-37],[26,-34],[25,-27],[28,-23],[37,-21],[37,-18],[32,-15],[21,-16],[15,-13],[12,-16]], 18);
  P([[13,-24],[15,-35],[18,-33],[19,-27],[23,-34],[24,-31],[24,-26],[27,-22],[33,-21],[34,-18],[30,-17],[21,-18],[17,-15],[14,-17]], 28);
  P([[13,-20],[19,-20],[25,-21],[31,-20],[34,-18],[29,-17],[21,-17],[16,-14]], 17);
  R(25,-25,3,2,36); R(26,-25,1,1,23); R(34,-21,3,3,36);
}

export function puduTexture(scene: Phaser.Scene, pose: PuduPose, frame: number) {
  return texture(scene, `pudu:${pose}:${frame}`, 64, 56, brush => paintPudu(brush, 29, 48, pose, frame));
}

export function foxTexture(scene: Phaser.Scene, state: FoxState, frame: number) {
  return texture(scene, `fox:${state}:${frame}`, 96, 48, brush => paintFox(brush, 49, 42, state, frame));
}

export function ruloTexture(scene: Phaser.Scene, blink: boolean) {
  return texture(scene,`rulo:${Number(blink)}`,82,51,b=>{
    b.polygon([[16,33],[8,25],[9,17],[14,15],[13,21],[21,30]],18);
    b.line(11,18,11,23,42,2);
    for(const [x,y] of [[22,39],[28,40],[48,39],[53,39]]){
      b.box(x,y,5,9,18);b.box(x+1,y,3,6,41);
    }
    b.polygon([[15,31],[22,25],[41,24],[49,23],[53,28],[56,39],[48,44],[23,43],[17,39]],18);
    b.polygon([[17,32],[23,27],[40,26],[48,25],[53,30],[53,38],[47,41],[23,41],[19,38]],41);
    b.polygon([[20,30],[26,27],[38,26],[45,28],[42,33],[25,33]],42);
    b.polygon([[45,26],[45,16],[52,10],[63,11],[68,16],[67,23],[75,24],[77,28],[74,32],[64,34],[54,34]],18);
    b.polygon([[47,25],[46,17],[53,12],[62,13],[66,17],[66,24],[74,25],[75,28],[72,30],[62,32],[54,32]],42);
    b.polygon([[54,14],[49,16],[46,22],[46,29],[50,33],[54,31],[56,22]],39);
    b.polygon([[61,25],[68,24],[75,26],[75,29],[70,31],[63,31],[60,29]],44);
    b.box(63,blink?21:19,2,blink?1:3,36);b.box(74,25,3,3,36);
  });
}
