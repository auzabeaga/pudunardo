import Phaser from 'phaser';
import { cssColor } from '../config/palette';
import { Random } from '../world/random';
import type { Forest, DecorationKind } from '../world/Forest';
import { BALANCE, FOODS } from '../config/balance';
type Pen = (x: number, y: number, w: number, h: number, c: number) => void;
function texture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (r: Pen, ctx: CanvasRenderingContext2D) => void) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!; ctx.imageSmoothingEnabled = false;
  const rect: Pen = (x,y,rw,rh,c) => { ctx.fillStyle = cssColor(c); ctx.fillRect(Math.round(x),Math.round(y),rw,rh); };
  draw(rect,ctx); scene.textures.addCanvas(key,canvas);
}
export function createAnimalTextures(scene: Phaser.Scene) {
  for (const kind of ['pudu','fox','dog','kodkod','puma']) for (let frame = 0; frame < 8; frame++) {
    texture(scene,`${kind}-${frame}`,40,40,(r) => {
      const pudu = kind === 'pudu', fox = kind === 'fox', cat = kind === 'kodkod', puma = kind === 'puma';
      const body = pudu ? 14 : fox ? 21 : cat ? 14 : puma ? 15 : 41;
      const light = pudu ? 15 : fox ? 22 : cat ? 16 : puma ? 16 : 42;
      const dark = pudu ? 13 : fox ? 20 : cat ? 13 : puma ? 14 : 40;
      const bob = frame % 2, foot = frame % 4 < 2 ? 1 : -1, eat = frame >= 6 ? 4 : 0;
      r(7,30,25,3,6); r(9,29,20,4,6);
      // Outline, then warm body, rump, chest and neck.
      r(7,15+bob,20,13,18); r(6,17+bob,24,9,18);
      r(8,15+bob,17,11,body); r(10,14+bob,13,3,body);
      r(10,15+bob,12,3,light); r(7,20+bob,5,5,dark);
      r(19,19+bob,8,7,body); r(21,23+bob,5,4,light);
      r(10+foot,25,3,7,18); r(19-foot,25,3,7,18); r(12-foot,25,3,5,dark); r(24+foot,24,3,6,dark);
      r(10+foot,25,2,5,body); r(19-foot,25,2,5,body);
      r(23,11+eat+bob,9,11,18); r(24,11+eat+bob,7,10,body);
      r(29,16+eat+bob,6,5,body); r(31,17+eat+bob,4,3,light);
      r(34,17+eat+bob,2,2,36); r(29,13+eat+bob,2,2,36); r(29,13+eat+bob,1,1,45);
      if (pudu) {
        r(21,6+eat+bob,4,8,18); r(22,7+eat+bob,2,5,15); r(29,5+eat+bob,4,7,18); r(30,6+eat+bob,2,4,16);
        r(5,16+bob,4,4,14); r(9,19+bob,2,2,16); r(13,20+bob,2,2,16);
      } else {
        r(23,7+eat+bob,3,6,dark); r(29,7+eat+bob,3,5,dark);
        if (fox) { r(0,20,10,5,21); r(0,19,4,5,17); r(25,19+eat,6,3,17); }
        else { r(1,21,8,3,body); r(0,18,3,5,dark); }
        if (cat) for (const [x,y] of [[10,18],[14,22],[18,17],[22,20]]) r(x,y,2,2,18);
        if (puma) { r(7,15,2,10,body); r(3,23,7,3,body); }
      }
    });
  }
}
export function createEnvironmentTextures(scene: Phaser.Scene) {
  for (let variant = 0; variant < 4; variant++) {
    texture(scene,`tree-${variant}`,64,80,(r) => {
      const rng = new Random(800+variant);
      r(12,68,43,7,6); r(22,65,23,10,6);
      r(28,39,9,31,12); r(30,42,4,27,13); r(33,42,2,25,14); r(24,69,9,3,13); r(35,68,8,3,12);
      const tiers = [[27,4,15],[16,12,32],[9,23,47],[4,35,55],[9,48,47],[17,58,34]];
      for (const [x,y,w] of tiers) { r(x,y,w,11,6); r(x+2,y,w-4,8,7); r(x+4,y-2,w-8,6,7); }
      for (let i=0;i<60;i++) { const x=rng.int(8,53), y=rng.int(12,59); if (Math.abs(x-32)<(y<24?15:25)) r(x,y,rng.int(2,6),2,rng.next()<.28?8:7); }
      r(20,14,13,2,8);r(13,30,12,2,8);r(9,42,10,2,8);r(25,25,9,2,9);r(33,18,8,2,8);r(17,50,8,2,8);
    });
    for (const kind of ['fern','bush','quila','nalca','rock','log'] as DecorationKind[]) texture(scene,`${kind}-${variant}`,40,40,(r) => {
      const rng = new Random(80+variant);
      r(7,30,27,4,6);
      if (kind === 'rock') { r(10,17,20,14,40);r(13,13,13,5,41);r(9,21,24,8,40);r(13,16,11,7,42);r(11,28,15,3,7);r(24,18,4,10,39);r(16,15,6,2,43); }
      else if (kind === 'log') { r(3,22,33,9,12);r(4,21,29,6,13);r(5,23,27,2,14);r(4,29,27,2,18);r(31,21,6,10,15);r(33,23,2,6,13);r(7,20,15,2,7);r(15,18,8,3,8); }
      else if (kind === 'bush' || kind === 'nalca') {
        r(19,22,2,12,13);
        for (let i=0;i<6;i++) { const x=rng.int(4,25),y=rng.int(14,24); r(x,y,10,7,7);r(x+2,y-2,6,6,kind==='nalca'?8:7);r(x+1,y,7,1,8); }
        if (kind === 'nalca') {r(8,16,12,3,9);r(21,12,11,3,8);r(19,16,1,11,10);}
      } else {
        for (let i=0;i<5;i++) { const x=8+i*5, top=rng.int(10,23); r(x,top,1,32-top,8); for(let y=top;y<28;y+=4){r(x-3,y,4,2,7);r(x+1,y-2,4,2,kind==='fern'?9:8);} }
        r(18,19,2,13,9);
      }
    });
  }
  FOODS.forEach((food,i) => texture(scene,`food-${i}`,16,16,(r) => {
    r(3,12,10,2,6);r(7,7,2,7,8);r(3,8,5,3,8);r(9,6,4,3,9);
    if (i<2) {r(5,3,2,7,food.color);r(9,2,2,6,food.color);r(3,6,3,2,10);}
    else {r(3,6,3,3,food.color);r(8,4,3,3,food.color);r(10,9,3,3,food.color);r(3,6,1,1,17);r(8,4,1,1,17);}
  }));
  texture(scene,'spark',2,2,r => r(0,0,2,2,11));
}
export function createGround(scene: Phaser.Scene, forest: Forest) {
  texture(scene,'forest-ground',BALANCE.width,BALANCE.height,(r) => {
    r(0,0,BALANCE.width,BALANCE.height,6);
    const rng = new Random(forest.seed+1);
    for (let y=0;y<BALANCE.height;y+=16) for(let x=0;x<BALANCE.width;x+=16) {
      const clearing = Math.hypot(x-800,y-600)<92;
      const path = forest.onPath(x,y);
      const water = forest.water(x,y);
      const base = water ? 1 : path ? 7 : clearing ? 7 : rng.next()<.22?7:6;
      r(x,y,16,16,base);
      for(let j=0;j<4;j++) {
        const px=x+rng.int(0,14),py=y+rng.int(0,14);
        r(px,py,water?rng.int(2,5):rng.int(1,3),1,water?(rng.next()<.4?3:2):path?(rng.next()<.4?8:6):rng.next()<.1?8:7);
      }
      if (path && rng.next()<.08) r(x+5,y+6,3,2,13);
      if (water && rng.next()<.15) r(x,y+2,8,1,4);
    }
    // Plank crossing at the main east-west path.
    const bridgeX=forest.riverX(600);
    for (let x=bridgeX-38;x<bridgeX+45;x+=6) {r(x,577,5,48,13);r(x,578,4,2,14);r(x,621,5,2,12);}
    r(bridgeX-40,580,86,2,14); r(bridgeX-40,619,86,2,14);
    // Tiny forest flowers and fallen leaves, all from Apollo.
    for(let i=0;i<450;i++){const x=rng.int(20,1580),y=rng.int(20,1180);if(!forest.water(x,y)&&!forest.onPath(x,y)){r(x,y,2,1,rng.pick([8,9,14,11]));}}
  });
}
