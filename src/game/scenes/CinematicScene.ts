import Phaser from 'phaser';
import { ENDING, OPENING, type StoryBeat } from '../config/story';
import { color } from '../config/palette';
import { forestLayers, panoramaForeground } from '../assets/ForestArt';
import { loadPuduSprite } from '../assets/PuduSprite';
import type { ForestAudio } from '../ui/Audio';

export interface CinematicBridge {
  audio: ForestAudio;
  reducedMotion(): boolean;
  caption(text: string, progress: number): void;
  finished(): void;
}

export class CinematicScene extends Phaser.Scene {
  private layers: Phaser.GameObjects.Image[] = [];
  private atmosphere!: Phaser.GameObjects.Graphics;
  private index = -2;
  private elapsed = 0;
  private playing = false;
  private current?: StoryBeat;
  private beats = OPENING;

  constructor(private bridge: CinematicBridge) { super('cinematic'); }

  preload() { loadPuduSprite(this); }

  create(data?: { play?: boolean; ending?: boolean }) {
    this.index = -2;
    this.elapsed = 0;
    this.playing = Boolean(data?.play);
    this.beats = data?.ending ? ENDING : OPENING;
    this.layers = [];
    // Prepare all panoramas before timing the first line.
    for (const beat of this.beats) {
      forestLayers(this, beat.weather);
      panoramaForeground(this, beat.tableau);
    }
    this.atmosphere = this.add.graphics().setDepth(8);
    this.apply(0, this.beats[0]);
    if (this.playing && !this.bridge.reducedMotion()) this.cameras.main.fadeIn(650, 9, 10, 20);
  }

  update(_time: number, ms: number) {
    if (!this.current || !this.atmosphere) return;
    this.elapsed += Math.min(ms / 1000, .075);
    if (this.playing && this.elapsed >= this.current.seconds) {
      const next = this.beats[this.index + 1];
      if (!next) {
        this.playing = false;
        this.bridge.finished();
        return;
      }
      this.elapsed = 0;
      this.apply(this.index + 1, next);
    }
    const beat = this.current;
    const motion = !this.bridge.reducedMotion();
    const ratio = this.playing ? Math.min(1, this.elapsed / beat.seconds) : 0;
    const amount = motion ? ratio * ratio * (3 - 2 * ratio) : 0;
    const pan = this.playing ? Phaser.Math.Linear(beat.from, beat.to, amount) : 133;
    const zoom = this.playing ? Phaser.Math.Linear(1, beat.zoom, amount) : 1;
    this.layers.forEach((image, i) => image.setPosition(
      -Math.round(pan * [.18, .42, .75, 1][i] + (zoom - 1) * 280), -Math.round((zoom - 1) * 190),
    ).setScale(zoom));

    const g = this.atmosphere;
    g.clear();
    if (beat.weather === 'storm' && motion) {
      g.lineStyle(1,color(4),.34);
      for (let i=0;i<115;i++) {
        const x = (i*97 + this.elapsed*62)%662 - 14, y = (i*143 + this.elapsed*300)%360;
        g.lineBetween(x,y,x-4,y+10);
      }
    } else if (motion) {
      g.fillStyle(color(11),.55);
      for (let i=0;i<22;i++) g.fillRect((i*91+this.elapsed*8)%640,132+(i*43+this.elapsed*3)%173,1+(i%6===0?1:0),1);
    }
    if (!this.playing) return;
    const reveal = motion ? Math.max(0, Math.floor((this.elapsed - .22) * 27)) : beat.text.length;
    const progress = (this.index + ratio) / this.beats.length;
    this.bridge.caption(beat.text.slice(0, reveal), progress);
    g.fillStyle(color(36));
    g.fillRect(0,0,640,15).fillRect(0,343,640,17);
    const incoming = this.index > 0 ? Math.max(0, 1-this.elapsed/.65) : 0;
    const outgoing = Math.max(0, (this.elapsed-(beat.seconds-.66))/.66);
    if (motion && Math.max(incoming,outgoing) > 0) g.fillStyle(color(36),Math.max(incoming,outgoing)).fillRect(0,0,640,360);
  }

  private apply(index: number, beat: StoryBeat) {
    this.current = beat;
    this.index = index;
    const keys = forestLayers(this, beat.weather);
    const textures = [keys.sky, keys.far, keys.mid, panoramaForeground(this,beat.tableau)];
    if (!this.layers.length) this.layers = textures.map((key, i) => this.add.image(0,0,key).setOrigin(0).setDepth(i));
    else this.layers.forEach((image,i)=>image.setTexture(textures[i]));
    if (this.playing) {
      this.bridge.audio.setScene(beat.weather === 'storm' ? 'rain' : 'dawn');
      if (beat.cue) this.bridge.audio.play(beat.cue);
    }
  }
}
