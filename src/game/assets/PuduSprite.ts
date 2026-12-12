import type Phaser from 'phaser';
import framesUrl from './pudunardo-frames.png';
import type { PuduPose } from '../player/Pudu';

export const PUDU_SPRITE = { key: 'pudunardo-sheet', size: 48, feet: 46 } as const;
const columns = 6;

interface Animation {
  row: number;
  frames: readonly number[];
  fps?: number;
  loop?: boolean;
}

// Each pair of rows contains the reference's right and left artwork.
const animations: Record<PuduPose, Animation> = {
  idle: {row:4,frames:[0]},
  walk: {row:0,frames:[0,1,2,3,4,5],fps:9,loop:true},
  run: {row:2,frames:[0,1,2,3,4,5],fps:14,loop:true},
  crouch: {row:4,frames:[0,1,2,3],fps:16},
  jump: {row:6,frames:[1,2,3],fps:9},
  fall: {row:6,frames:[3,4],fps:9},
  land: {row:6,frames:[5]},
  dodge: {row:8,frames:[0]},
  butt: {row:8,frames:[1]},
  eat: {row:8,frames:[2]},
  hurt: {row:8,frames:[3]},
  rest: {row:8,frames:[4]},
  death: {row:8,frames:[5]},
  charge: {row:4,frames:[1,2,3],fps:10},
};

export function loadPuduSprite(scene: Phaser.Scene) {
  if (!scene.textures.exists(PUDU_SPRITE.key)) {
    scene.load.spritesheet(PUDU_SPRITE.key, framesUrl, {
      frameWidth: PUDU_SPRITE.size, frameHeight: PUDU_SPRITE.size,
    });
  }
}

export function puduFrame(pose: PuduPose, facing: -1 | 1, seconds = 0) {
  const {row, frames, fps = 0, loop} = animations[pose];
  const tick = Math.floor(seconds * fps);
  const index = loop ? tick % frames.length : Math.min(tick, frames.length - 1);
  return (row + Number(facing < 0)) * columns + frames[index];
}
