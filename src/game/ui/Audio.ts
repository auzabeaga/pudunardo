import type { Cue } from '../systems/Campaign';
import type { Settings } from '../systems/LocalSave';

export type Soundscape = 'dawn' | 'rain' | 'forest' | 'fox' | 'edge' | 'quiet';
const motifs: Record<Soundscape, readonly number[]> = {
  dawn: [196, 293.66, 329.63, 392, 293.66, 246.94, 329.63, 0],
  rain: [146.83, 0, 220, 174.61, 0, 130.81, 196, 0],
  forest: [196, 0, 293.66, 246.94, 220, 329.63, 0, 293.66],
  fox: [110, 110, 155.56, 130.81, 110, 164.81, 155.56, 98],
  edge: [130.81,0,196,146.83,0,174.61,0,130.81],
  quiet: [0],
};

/** Original score and stylized forest sounds synthesized locally with Web Audio. */
export class ForestAudio {
  private ctx?: AudioContext;
  private music?: GainNode;
  private effects?: GainNode;
  private air?: GainNode;
  private filter?: BiquadFilterNode;
  private timer?: number;
  private step = 0;
  private scene: Soundscape = 'dawn';

  constructor(private readonly settings: () => Settings) {}

  unlock() {
    try {
      if (!this.ctx) this.setup();
      void this.ctx?.resume().catch(() => {});
    } catch { /* Audio availability does not affect the game. */ }
  }

  setScene(scene: Soundscape) {
    if (this.scene !== scene) this.step = 0;
    this.scene = scene;
    this.mix();
  }

  mix() {
    const ctx = this.ctx;
    if (!ctx || !this.music || !this.effects || !this.air || !this.filter) return;
    const settings = this.settings();
    this.music.gain.setTargetAtTime(settings.music, ctx.currentTime, .16);
    this.effects.gain.setTargetAtTime(settings.effects, ctx.currentTime, .16);
    this.air.gain.setTargetAtTime(this.scene === 'rain' ? .35 : this.scene === 'quiet' ? 0 : .13, ctx.currentTime, .6);
    this.filter.frequency.setTargetAtTime(this.scene === 'rain' ? 1550 : 310, ctx.currentTime, .8);
  }

  play(cue: Cue | 'bark' | 'stream') {
    const bus = this.effects;
    if (!bus || !this.ctx || this.ctx.state !== 'running') return;
    const sounds: Record<Cue | 'bark' | 'stream', [number, number, number, OscillatorType]> = {
      foot: [91, 42, .07, 'triangle'], land: [105, 37, .15, 'triangle'],
      dodge: [180, 70, .16, 'sine'], eat: [540, 790, .16, 'sine'],
      rest: [280, 440, .55, 'sine'], hurt: [155, 45, .25, 'sawtooth'],
      impact: [180, 54, .16, 'triangle'], boss: [82, 68, 1, 'triangle'],
      discover: [380, 570, .32, 'sine'],
      retreat: [220, 330, .55, 'sine'], bark: [142, 62, .15, 'triangle'],
      stream: [290, 185, .45, 'sine'],
    };
    const [from, to, length, wave] = sounds[cue];
    const quiet = cue === 'foot' || cue === 'stream' ? .052 : .22;
    this.note(bus, from, to, length, quiet, wave);
    if (cue === 'bark') this.note(bus, 102, 53, .18, .17, 'sawtooth', .23);
  }

  dispose() {
    window.clearInterval(this.timer);
    void this.ctx?.close().catch(() => {});
  }

  private setup() {
    const ctx = this.ctx = new AudioContext();
    this.music = ctx.createGain();
    this.effects = ctx.createGain();
    this.air = ctx.createGain();
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    let current = 0;
    for (let i = 0; i < samples.length; i++) {
      current = current * .71 + (Math.random() * 2 - 1) * .29;
      samples[i] = current;
    }
    const wind = ctx.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;
    wind.connect(this.filter).connect(this.air).connect(this.effects);
    this.music.connect(ctx.destination);
    this.effects.connect(ctx.destination);
    wind.start();
    this.mix();
    this.timer = window.setInterval(() => this.musicTick(), 500);
  }

  private musicTick() {
    if (!this.ctx || this.ctx.state !== 'running' || !this.music) return;
    const motif = motifs[this.scene];
    const beat = this.step++;
    const f = motif[beat % motif.length];
    if (!f) return;
    const boss = this.scene === 'fox';
    this.note(this.music, f, f, boss ? .36 : 1.4, boss ? .105 : .16, boss ? 'triangle' : 'sine');
    if (beat % 4 === 0) this.note(this.music, f / 2, f / 2, 1.95, .09, 'sine');
    if ((this.scene === 'forest' || this.scene === 'dawn') && beat % 11 === 3 && this.effects) {
      this.note(this.effects, 1320, 1770, .13, .052, 'sine', .16);
      this.note(this.effects, 1550, 1200, .14, .044, 'sine', .36);
    }
  }

  private note(bus: GainNode, from: number, to: number, length: number, volume: number, wave: OscillatorType, delay = 0) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(.001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + .025);
    gain.gain.exponentialRampToValueAtTime(.001, t + length);
    osc.connect(gain).connect(bus);
    osc.start(t);
    osc.stop(t + length + .01);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }
}
