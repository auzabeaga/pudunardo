import type Phaser from 'phaser';
import { paintCat, paintMother } from './Actors';
import { PixelBrush, noise, texture } from './PixelBrush';
import { PUDU_SPRITE, puduFrame } from './PuduSprite';
import type { Decoration, Rect } from '../levels/childhood';

export type Weather = 'dawn' | 'storm' | 'morning' | 'clearing';
export const PANORAMA_WIDTH = 960;
const W = PANORAMA_WIDTH, H = 400;

function ridge(brush: PixelBrush, y: number, strength: number, ink: number, seed: number) {
  const rand = noise(seed);
  const points: [number, number][] = [[0, y]];
  for (let x = 16; x < W; x += 16) {
    const peak = Math.sin(x / 64 + seed) * .36 + Math.sin(x / 31) * .12 + rand() * .22;
    points.push([x, y + Math.round(peak * strength)]);
  }
  points.push([W, y], [W, H], [0, H]);
  brush.polygon(points, ink);
}

function cluster(b: PixelBrush, x: number, y: number, r: number, inks: readonly [number, number, number], random: () => number) {
  const h = r * .52;
  const outline = [[-.98,.17],[-.79,-.41],[-.61,-.49],[-.52,-.83],[-.34,-.75],[-.22,-1],
    [.14,-.91],[.35,-.7],[.58,-.77],[.69,-.52],[.94,-.44],[1,.08],[.69,.39],[.54,.31],
    [.3,.66],[-.04,.57],[-.29,.71],[-.56,.48],[-.86,.43]] as const;
  b.polygon(outline.map(([dx,dy])=>[x+dx*r,y+dy*h] as const),inks[0]);
  const leaf = [[-.85,.05],[-.49,-.49],[-.26,-.42],[-.16,-.83],[.17,-.75],[.53,-.52],[.79,-.31],[.73,.08],[.31,.27],[-.18,.39],[-.49,.19]] as const;
  b.polygon(leaf.map(([dx,dy])=>[x+dx*r,y+dy*h] as const),inks[1]);
  for(let i=0;i<Math.ceil(r*.64);i++){
    const dx=(random()-.5)*r*1.45,dy=(random()-.65)*h;
    if(Math.abs(dx)/r+Math.abs(dy)/h<.91) b.box(x+dx,y+dy,random()>.57?3:1,1,i%4?inks[2]:inks[0]);
  }
}

function tree(b: PixelBrush, x: number, base: number, h: number, w: number, inks: readonly [number, number, number], seed: number) {
  const rand = noise(seed);
  const crownY = base - h;
  b.polygon([[x-w*2,base],[x-w/2,base-20],[x+w/5,crownY+h*.3],[x+w*.68,crownY+h*.25],
    [x+w,base-16],[x+w*2.7,base],[x+w,base-4],[x,base-2]], inks[0]);
  b.line(x+w/3,base-8,x+w*.39,crownY+h*.22,inks[1],Math.max(1,Math.floor(w/5)));
  for (let i = 0; i < 5; i++) {
    const dx = (i % 2 ? -1 : 1) * (w * 1.1 + rand() * w * 2.6);
    const y = crownY + h * (.16 + i * .09);
    b.line(x + w/3, y + h*.16, x + dx, y, inks[0], Math.max(1, Math.floor(w/4)));
    cluster(b,x+dx,y,w*(1.5+rand()*1.7),inks,rand);
  }
  for(let i=0;i<8;i++){
    const dx=(rand()-.5)*w*6,dy=rand()*h*.24;
    cluster(b,x+dx,crownY+dy,w*(1.4+rand()*2.0),inks,rand);
  }
  if(w>6)for(let i=0;i<20;i++){
    const py=base-rand()*h*.65, px=x+(rand()-.1)*w*.62;
    b.box(px,py,1,5+rand()*15,i%3?inks[1]:inks[0]);
  }
}

function fern(b: PixelBrush, x: number, y: number, height: number, plant: number, ink: number, lit: number, sway = 0) {
  for (let f = -2; f <= 2; f++) {
    const tipX = x + f * height * .42 + sway, tipY = y - height + Math.abs(f) * height * .22;
    b.line(x,y,tipX,tipY,ink);
    for (let n = 2; n < 9; n++) {
      const t = n / 10, px = x + (tipX-x)*t, py = y + (tipY-y)*t;
      const spread = (1-t)*height*.25;
      b.line(px,py,px-spread,py-2,plant);
      b.line(px,py,px+spread,py-3,n>5?lit:plant);
    }
  }
}

function grass(b: PixelBrush, x: number, y: number, height: number, ink: number) {
  b.polygon([[x-4,y],[x-5,y-height*.7],[x-1,y-3],[x,y-height],[x+2,y-4],[x+5,y-height*.65],[x+4,y]], ink);
}

export function forestLayers(scene: Phaser.Scene, weather: Weather) {
  const dark = weather === 'storm';
  const cleared = weather === 'clearing';
  const sky = texture(scene, `sky:${weather}`, W, H, b => {
    const bands = dark ? [0, 0, 1, 1, 2, 41] : cleared ? [39, 40, 41, 43, 16, 15] : weather === 'dawn' ? [2, 41, 42, 42, 11, 17] : [0, 2, 41, 42, 43, 11];
    bands.forEach((ink,i) => b.box(0, i*45, W, 45, ink));
    b.box(0, 270, W, H-270, bands[5]);
    if (!dark) {
      const sunX = weather === 'dawn' ? 576 : 275;
      b.oval(sunX, 111, 33, 33, 11);
      b.oval(sunX, 111, 25, 25, 17);
      b.oval(sunX, 111, 18, 18, 23);
      for (let i=0;i<14;i++) {
        const x = (i*131+44)%W, y = 74+(i*23)%93;
        b.box(x,y,23+i%7*9,1,i%3?43:17);
      }
    }
    ridge(b, 164, 96, dark ? 2 : 41, 8);
    ridge(b, 196, 103, dark ? 1 : 40, 21);
    ridge(b, 239, 96, dark ? 0 : 6, 5);
  });
  const far = texture(scene, `woods-far:${weather}`, W, H, b => {
    const rand = noise(600);
    for (let i = 0; i < 30; i++) {
      if(cleared && i%7<4) continue;
      const x = i * 35 - 24;
      const h = 93 + rand()*145;
      tree(b,x,284+rand()*20,h,2+rand()*5,dark?[1,0,39]:[40,6,41],i*41);
    }
    ridge(b, 305, 30, dark ? 0 : 6, 19);
    for (let i=0;i<80;i++) b.box(rand()*W,204+rand()*78,4+rand()*26,1,dark?2:41);
  });
  const mid = texture(scene, `woods-mid:${weather}`, W, H, b => {
    const rand = noise(941);
    const trees = [[4,334,290,13], [100,324,245,11], [219,339,282,15], [385,335,233,10], [507,340,328,16], [755,329,269,14], [883,338,328,16]];
    for (const [x,y,h,w] of trees) {
      if(!cleared||x<110||x>850) tree(b,x,y,h,w,dark?[38,0,39]:[6,7,8],x);
      else b.polygon([[x-20,y],[x-4,y-8],[x,y-31],[x+7,y-32],[x+10,y-9],[x+28,y]],40);
    }
    for (let i=0;i<39;i++) {
      const x = i*26, y = 321 + rand()*37;
      b.oval(x,y,21+rand()*13,20+rand()*10,dark?38:cleared?12:6);
      if (i%2&&(!cleared||i%3===0)) fern(b,x,y-3,16+rand()*22,dark?39:7,dark?39:8,dark?40:9);
    }
    if(!cleared)for (let i=0;i<24;i++) cluster(b,i*42-12,-8+rand()*36,22+rand()*28,dark?[38,0,39]:[6,7,8],rand);
  });
  return { sky, far, mid };
}

export function terrainTexture(scene: Phaser.Scene, rect: Rect, index: number, theme: Weather) {
  return texture(scene, `bank:${theme}:${index}`, rect.w, rect.h, b => {
    const rand = noise(index*113+76);
    const ledge = rect.h < 22;
    b.box(0,0,rect.w,rect.h,ledge?12:38);
    for (let x = 0; x < rect.w; x += 5) {
      b.box(x,0,5,3+rand()*5,theme==='clearing'?(rand()>.75?8:14):rand()>.5?8:9);
      b.box(x,5,5,3+rand()*4,theme==='clearing'?13:7);
      if (rand()>.45) b.box(x,0,2+rand()*3,1,10);
      if (rand()>.55) b.box(x,9,3,2+rand()*5,13);
      if (!ledge && rand()>.5) {
        const y = 17+rand()*(rect.h-18);
        b.polygon([[x-2,y],[x+6,y-3],[x+13,y+1],[x+9,y+4],[x,y+5]], rand()>.64?40:12);
        b.box(x+1,y,4,1,40);
      }
    }
    if (ledge) {
      b.box(0,rect.h-3,rect.w,3,18);
      for (let x=7;x<rect.w-4;x+=18) b.line(x,8,x+7,8,14);
    } else for(let x=10;x<rect.w-6;x+=34) {
      const drop = 9+rand()*22;
      b.line(x,7,x-8,drop,13,2);
      b.line(x-7,drop-2,x-11,drop+5,12,1);
    }
  });
}

export function foliage(scene: Phaser.Scene, kind: Decoration['kind'], frame = 0) {
  return texture(scene,`plant:${kind}:${frame}`, 110, 172,b=>{
    const x=55,y=164;
    switch(kind){
      case 'trunk': tree(b,x,y,150,8,[18,6,8],88); b.line(x+1,y-6,x+3,y-72,13,2); break;
      case 'canopy': tree(b,x,y,175,12,[38,6,7],73); break;
      case 'alerce': {
        b.polygon([[34,y],[42,y-11],[48,0],[59,0],[62,y-14],[77,y]],12);
        b.line(53,y-4,55,3,13,5);
        const rand=noise(423);
        for(let i=0;i<10;i++) {
          const py=13+i*10, width=12+i*2;
          b.line(55,py+9,55+(i%2?width:-width),py,6,3);
          cluster(b,55+(i%2?width:-width),py,width,[6,7,8],rand);
        }
        break;
      }
      case 'canelo': {
        tree(b,x,y,103,6,[12,7,9],781);
        for(const [dx,dy] of [[-25,-74],[12,-92],[16,-61],[-9,-82],[-16,-53]]) {
          b.oval(x+dx,y+dy,3,2,17);
          b.box(x+dx,y+dy,1,1,23);
        }
        break;
      }
      case 'filmFern':
        b.oval(x,y-10,18,9,12);
        fern(b,x,y-2,26,8,7,11,frame-1);break;
      case 'stump':
        b.polygon([[30,y],[42,y-6],[44,y-34],[63,y-33],[66,y-10],[78,y]],12);
        b.line(48,y-4,50,y-30,13,3); b.oval(54,y-33,11,4,15); b.oval(54,y-33,7,2,13);break;
      case 'fence':
        for (const dx of [-34,0,36]) {
          b.polygon([[x+dx-3,y],[x+dx-3,y-40],[x+dx+2,y-44],[x+dx+4,y]],12);
          b.line(x+dx+1,y-3,x+dx+1,y-41,14);
        }
        b.line(x-42,y-29,x+45,y-26,41); b.line(x-42,y-16,x+45,y-13,41);break;
      case 'guina':
        paintCat(b,x-2,y,0,true,true); break;
      case 'root':
        b.polygon([[8,y],[23,y-8],[40,y-26],[57,y-35],[66,y-25],[73,y-13],[101,y],[70,y-3],[53,y-12],[38,y-7]],12);
        b.line(19,y-4,54,y-28,13,3); b.line(54,y-28,70,y-12,14,2);
        b.line(35,y-12,49,y-23,8,3); b.line(70,y-11,96,y-3,7,2); break;
      case 'stone':
        b.polygon([[27,y],[32,y-12],[44,y-25],[60,y-28],[73,y-16],[79,y]],39);
        b.polygon([[33,y-10],[46,y-23],[58,y-25],[68,y-17],[54,y-13]],41);
        b.box(43,y-6,28,3,7); b.box(50,y-10,8,2,8); break;
      case 'fern':
        fern(b,x,y,32,8,7,10,frame-1); fern(b,x+13,y-1,20,7,8,9,1-frame); break;
      case 'fungi':
        for(const [dx,dy,r] of [[-13,0,5],[0,-1,8],[12,0,4]]) {
          b.box(x+dx-1,y+dy-8,2,8,16);
          b.oval(x+dx,y+dy-9,r,Math.round(r*.45),28);
          b.box(x+dx-2,y+dy-11,2,1,23);
        } break;
      case 'moss': for(let i=0;i<10;i++) grass(b,x-22+i*4,y,5+i%3*4,i%3?8:9); break;
      default: {
        const berry = kind==='maqui'?33:kind==='murta'?35:28;
        fern(b,x,y,16,8,7,10,0);
        if(kind!=='shoot') for(const [dx,dy] of [[-6,-9],[1,-13],[7,-8]]) {
          b.oval(x+dx,y+dy,3,3,berry); b.box(x+dx-1,y+dy-1,1,1,17);
        } else b.box(x,y-11,2,3,11);
      }
    }
  });
}

export function waterTexture(scene: Phaser.Scene, frame: number) {
  return texture(scene,`water:${frame}`, 42, 166,b=>{
    const rand=noise(188+frame);
    b.polygon([[13,0],[24,0],[30,148],[38,158],[41,163],[30,166],[7,165],[0,161],[12,150]],2);
    b.line(16,0,15,147,3,3);
    b.line(22,0,25,147,3,3);
    b.line(19,2,20,153,4,2);
    for(let i=0;i<45;i++) b.box(13+rand()*15,rand()*153,1,2+rand()*10,i%4?4:5);
    b.oval(20,159,19,4,3);
    b.oval(22,158,13,2,4);
    for(let i=0;i<12;i++) b.box(rand()*40,149+rand()*16,1+rand()*5,1,i%4?4:5);
  });
}

export function panoramaForeground(scene: Phaser.Scene, tableau: 'family' | 'empty' | 'prints' | 'reunion') {
  return texture(scene,`panorama:${tableau}`, W, H,b=>{
    const rand=noise(41);
    b.polygon([[0,350],[165,320],[310,319],[435,301],[535,295],[621,300],[743,313],[960,303],[960,H],[0,H]],6);
    b.polygon([[0,371],[208,347],[392,324],[522,310],[680,308],[746,311],[960,326],[960,H],[0,H]],7);
    b.polygon([[247,H],[381,345],[542,316],[730,311],[795,319],[664,337],[572,H]],13);
    for(let i=0;i<155;i++) {
      const x=rand()*W,y=325+rand()*72;
      b.box(x,y,1+rand()*7,1,i%3?8:9);
    }
    tree(b,205,359,369,18,[38,6,7],91);
    tree(b,906,332,333,17,[38,6,7],42);
    for(const [x,y,h] of [[268,351,37],[301,357,26],[392,368,43],[662,363,33],[804,340,47],[863,350,40]]) fern(b,x,y,h,8,7,10);
    const hero = {
      family:{x:507,y:333,pose:'idle',facing:1,scale:1},
      reunion:{x:581,y:333,pose:'rest',facing:-1,scale:1},
      empty:{x:549,y:330,pose:'rest',facing:1,scale:1.2},
      prints:{x:546,y:334,pose:'walk',facing:1,scale:1.2},
    } as const;
    if(tableau==='family'||tableau==='reunion') paintMother(b,tableau==='reunion'?528:557,324,1.45);
    const {x,y,pose,facing,scale} = hero[tableau];
    const frame = scene.textures.get(PUDU_SPRITE.key).get(puduFrame(pose,facing,.14));
    b.frame(frame,x-PUDU_SPRITE.size/2*scale,y-PUDU_SPRITE.feet*scale,scale);
    if(tableau==='prints') {
      for(let i=0;i<6;i++) {
        const x=585+i*24,y=327-i*2;
        b.oval(x,y,2,1,18); b.oval(x+4,y-1,2,1,18);
      }
    }
  });
}
