import Phaser from 'phaser';
import './style.css';
import { VIEW } from './game/config/platform';
import { ForestAudio } from './game/ui/Audio';
import { GameUI, type Mode } from './game/ui/GameUI';
import { InputController } from './game/ui/InputController';
import { Campaign } from './game/systems/Campaign';
import { DEFAULT_BINDINGS, LocalSave, type Progress } from './game/systems/LocalSave';
import { CinematicScene } from './game/scenes/CinematicScene';
import { PlatformScene } from './game/scenes/PlatformScene';
import { PixelBrush } from './game/assets/PixelBrush';
import { paintFox, paintPudu } from './game/assets/Actors';

function localStorageOrNone() {
  try { return window.localStorage; } catch { return undefined; }
}

const save = new LocalSave(localStorageOrNone());
const settings = save.settings(matchMedia('(prefers-reduced-motion: reduce)').matches);
const audio = new ForestAudio(() => settings);
let progress = save.progress();
let campaign = new Campaign();
let mode: Mode = 'menu';
let returnTo: Mode = 'menu';
let replay = false;
let screen: 'cinematic' | 'platform' = 'cinematic';
let booted = false;
let afterBoot: (() => void) | undefined;
let streamAt = 0;
const portraits = new Map<string,string>();

function portrait(asset: string) {
  const existing = portraits.get(asset);
  if (existing) return existing;
  const art = document.createElement('canvas');
  art.width = art.height = 66;
  const b = new PixelBrush(art.getContext('2d')!);
  b.box(0,0,66,66,6);
  b.oval(33,39,25,19,7);
  if (asset==='pudu') paintPudu(b,30,53,'idle');
  else if(asset==='fox') {
    const fox = document.createElement('canvas'); fox.width=96;fox.height=48;
    paintFox(new PixelBrush(fox.getContext('2d')!),47,41,'observe',0);
    const ctx=art.getContext('2d')!;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(fox,1,14,64,36);
  } else {
    b.line(32,54,28,15,9,2);
    for (const [x,y] of [[18,32],[39,26],[21,20],[38,42],[21,46]]) {
      b.oval(x,y,8,3,8);
      b.line(x,y,31,y+6,9);
      if(asset!=='shoot') b.oval(x+2,y-3,3,3,asset==='maqui'?33:asset==='murta'?35:28);
    }
  }
  const data = art.toDataURL();
  portraits.set(asset,data);
  return data;
}

const input = new InputController(() => settings.bindings, () => mode==='playing', () => {
  if (mode==='playing') action('pause');
  else if (mode==='paused') action('resume');
  else if (mode==='opening') action('skip');
});
const ui = new GameUI(document.querySelector<HTMLElement>('#app')!, {
  action,
  settings: () => settings,
  progress: () => progress,
  setVolume(bus,value) { settings[bus]=value; save.writeSettings(settings); audio.mix(); },
  reducedMotion(value) { settings.reducedMotion=value; save.writeSettings(settings); },
  remap(name, done) {
    input.captureNext(code => {
      if (!/^[A-Za-z0-9]{2,24}$/.test(code) || code==='Tab'
        || Object.entries(settings.bindings).some(([key,existing])=>key!==name&&existing===code)) {
        done(false);return;
      }
      settings.bindings[name]=code;
      save.writeSettings(settings);
      done(true);
    });
  },
  resetBindings() { settings.bindings={...DEFAULT_BINDINGS}; save.writeSettings(settings); ui.refreshHelp(); },
  touch(name,pressed) { if(pressed)input.press(name);else input.release(name); },
  portrait,
});

const cinematic = new CinematicScene({
  audio,
  reducedMotion: () => settings.reducedMotion,
  caption: (text,progress) => ui.caption(text,progress),
  finished: () => { if (mode==='opening') closeOpening(); },
});
const platform = new PlatformScene({
  campaign: () => campaign,
  active: () => mode==='playing',
  input: () => input.sample(),
  motion: () => !settings.reducedMotion,
  event(event) {
    audio.play(event.cue);
    if(event.cue==='fox') audio.setScene('fox');
    if(event.cue==='retreat') audio.setScene('forest');
    if (['rest','eat','fox','retreat'].includes(event.cue)) persist();
  },
  frame(current) {
    if(mode!=='playing')return;
    ui.frame(current);
    if(current.elapsed>=streamAt && [461,1331,2648].some(x=>Math.abs(current.player.x-x)<75)) {
      audio.play('stream');streamAt=current.elapsed+.55;
    }
    if(current.phase==='dead'){
      mode='dead';input.clear();audio.setScene('quiet');ui.show(mode);
    } else if(current.phase==='complete'){
      persist(true); mode='complete';input.clear();audio.setScene('dawn');ui.show(mode);
    }
  },
});

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW.width,
  height: VIEW.height,
  backgroundColor: '#19332d',
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  render: { antialias: false, pixelArt: true, roundPixels: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  audio: { noAudio: true },
  scene: [cinematic,platform],
  callbacks: { postBoot: () => { booted=true; queueMicrotask(() => afterBoot?.()); } },
});
ui.show('menu');

function goScene(next: 'platform' | 'cinematic', play = false) {
  const start = () => {
    game.scene.stop(screen);
    screen=next;
    game.scene.start(next,{play});
  };
  if(booted)start();else afterBoot=start;
}

function persist(completed = progress?.completed ?? false) {
  progress = {
    checkpoint: campaign.checkpoint?.id,
    foxDefeated: campaign.foxDefeated,
    completed,
    discoveries: [...campaign.discoveries],
  };
  save.writeProgress(progress);
}

function show(next: Mode) {
  input.clear();input.cancelCapture();mode=next;ui.show(next);
}

function openCampaign(restored?: Progress) {
  campaign=new Campaign(restored?.checkpoint,restored?.foxDefeated,restored?.discoveries);
  streamAt=0;
  show('playing');
  audio.setScene('forest');
  goScene('platform');
  persist(restored?.completed ?? false);
}

function opening(replayOnly: boolean) {
  replay=replayOnly;show('opening');goScene('cinematic',true);
}

function closeOpening() {
  if(replay){show('menu');audio.setScene('dawn');goScene('cinematic');}
  else openCampaign();
}

function action(action: string) {
  audio.unlock();
  switch(action) {
    case 'new':
      if(progress){returnTo='menu';show('confirm');}else opening(false);
      break;
    case 'begin': opening(false);break;
    case 'continue': if(progress)openCampaign(progress);break;
    case 'skip': closeOpening();break;
    case 'replay': opening(true);break;
    case 'pause': audio.setScene('quiet');show('paused');break;
    case 'resume': audio.setScene(campaign.fox&&!campaign.fox.finished?'fox':'forest');show('playing');break;
    case 'retry': openCampaign(progress);break;
    case 'journal':
    case 'settings':
    case 'credits': returnTo=mode;show(action);break;
    case 'defaults': settings.bindings={...DEFAULT_BINDINGS};save.writeSettings(settings);ui.show('settings');ui.refreshHelp();break;
    case 'back': show(returnTo);break;
    case 'menu': show('menu');audio.setScene('dawn');goScene('cinematic');break;
  }
}

const background = () => { if(mode==='playing') action('pause'); };
const visibility = () => { if(document.hidden)background(); };
window.addEventListener('blur',background);
document.addEventListener('visibilitychange',visibility);
if(import.meta.env.DEV && new URLSearchParams(location.search).has('playtest')){
  Object.assign(window,{__PUDU__:{get campaign(){return campaign;},get mode(){return mode;},action,game}});
}
if(import.meta.hot) import.meta.hot.dispose(()=>{
  game.destroy(true);input.destroy();audio.dispose();ui.dispose();
  window.removeEventListener('blur',background);
  document.removeEventListener('visibilitychange',visibility);
});
