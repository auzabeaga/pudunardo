import type Phaser from 'phaser';
import { cssColor } from '../config/palette';

type Point = readonly [number, number];

export class PixelBrush {
  constructor(private readonly ctx: CanvasRenderingContext2D) {
    ctx.imageSmoothingEnabled = false;
  }

  box(x: number, y: number, w: number, h: number, ink: number) {
    this.ctx.fillStyle = cssColor(ink);
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  frame(frame: Phaser.Textures.Frame, x: number, y: number, scale: number) {
    const image = frame.source.image;
    if (image) this.ctx.drawImage(image, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight,
      Math.round(x), Math.round(y), Math.round(frame.cutWidth * scale), Math.round(frame.cutHeight * scale));
  }

  polygon(points: readonly Point[], ink: number) {
    this.ctx.fillStyle = cssColor(ink);
    const ys = points.map(p => p[1]);
    for (let y = Math.ceil(Math.min(...ys)); y < Math.max(...ys); y++) {
      const cuts: number[] = [];
      const row = y + .5;
      for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i], [x2, y2] = points[(i + 1) % points.length];
        if ((y1 <= row && y2 > row) || (y2 <= row && y1 > row)) cuts.push(x1 + (row - y1) * (x2 - x1) / (y2 - y1));
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i < cuts.length; i += 2) {
        const x = Math.ceil(cuts[i] - .5);
        this.ctx.fillRect(x, y, Math.ceil(cuts[i + 1] - .5) - x, 1);
      }
    }
  }

  oval(x: number, y: number, rx: number, ry: number, ink: number) {
    for (let dy = -ry; dy <= ry; dy++) {
      const dx = Math.round(rx * Math.sqrt(1 - (dy / ry) ** 2));
      this.box(x - dx, y + dy, dx * 2 + 1, 1, ink);
    }
  }

  line(x1: number, y1: number, x2: number, y2: number, ink: number, width = 1) {
    const length = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= length; i++) this.box(
      x1 + (x2 - x1) * i / length, y1 + (y2 - y1) * i / length, width, width, ink,
    );
  }
}

export function texture(scene: Phaser.Scene, key: string, width: number, height: number, draw: (brush: PixelBrush) => void) {
  if (scene.textures.exists(key)) return key;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(new PixelBrush(canvas.getContext('2d')!));
  scene.textures.addCanvas(key, canvas);
  return key;
}

export function noise(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
