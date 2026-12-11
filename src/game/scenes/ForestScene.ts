import Phaser from 'phaser';
import { Simulation } from '../systems/Simulation';
import { BALANCE } from '../config/balance';
import { color } from '../config/palette';
import { createAnimalTextures, createEnvironmentTextures, createGround } from '../assets/PixelAssets';
import { ASSETS } from '../assets/manifest';
import type { Input } from '../entities/types';
const PLAYER_FRAME_SIZE = 40;
const PLAYER_FACING = { down: 0, left: 1, right: 2, up: 3 } as const;
export interface SceneBridge { simulation: Simulation; input: () => Input; onFrame: () => void; onEffect: (kind: string) => void }
export class ForestScene extends Phaser.Scene {
  bridge: SceneBridge;
  private playerView!: Phaser.GameObjects.Image;
  private playerFacingRow: number = PLAYER_FACING.down;
  private foodViews: Phaser.GameObjects.Image[] = [];
  private enemyViews = new Map<number, Phaser.GameObjects.Image>();
  private trees: { view: Phaser.GameObjects.Image; x: number; y: number }[] = [];
  private effects!: Phaser.GameObjects.Graphics;
  private accumulator = 0;
  private motes: { x:number; y:number; phase:number }[] = [];
  private renderedSimulation?: Simulation;
  private effectsPool: { x:number; y:number; vx:number; vy:number; life:number; active:boolean; c:number }[] = Array.from({length:64},()=>({x:0,y:0,vx:0,vy:0,life:0,active:false,c:11}));
  constructor(bridge: SceneBridge) { super('forest'); this.bridge=bridge; }
  preload() {
    this.load.spritesheet(ASSETS.player, `${import.meta.env.BASE_URL}assets/sprites/pudunardo.png`, {
      frameWidth: PLAYER_FRAME_SIZE,
      frameHeight: PLAYER_FRAME_SIZE,
    });
  }
  create() {
    createAnimalTextures(this); createEnvironmentTextures(this); this.build();
    this.events.once('shutdown',()=>{this.enemyViews.clear();this.foodViews=[];this.trees=[];});
  }
  private build() {
    const sim=this.bridge.simulation;
    this.tweens.killAll();
    this.children.removeAll(true); this.enemyViews.clear(); this.trees=[];this.foodViews=[];
    this.renderedSimulation=sim; this.accumulator=0;
    for(const p of this.effectsPool) p.active=false;
    createGround(this,sim.forest);
    this.add.image(0,0,'forest-ground').setOrigin(0).setDepth(-100);
    for(const d of sim.forest.decorations) {
      const view=this.add.image(d.x,d.y,`${d.kind}-${d.variant}`).setOrigin(.5,d.kind==='tree'?.9:.8).setDepth(d.y);
      if(d.kind==='tree')this.trees.push({view,x:d.x,y:d.y});
    }
    this.foodViews=sim.foods.map(f=>this.add.image(f.x,f.y,`food-${f.kind}`).setDepth(f.y).setOrigin(.5,.7));
    this.playerFacingRow = PLAYER_FACING.down;
    this.playerView = this.add.image(sim.player.x, sim.player.y, ASSETS.player, 0).setOrigin(.5, 34 / PLAYER_FRAME_SIZE);
    this.effects=this.add.graphics().setDepth(10000);
    const camera=this.cameras.main;camera.setBounds(0,0,BALANCE.width,BALANCE.height);
    camera.startFollow(this.playerView,true,.09,.09);camera.roundPixels=true;
    camera.centerOn(sim.player.x,sim.player.y);
    this.motes=Array.from({length:22},(_,i)=>({x:(i*79)%480,y:(i*43)%270,phase:i}));
  }
  update(_time:number,delta:number) {
    if(!this.playerView)return;
    if(this.renderedSimulation!==this.bridge.simulation)this.build();
    const sim=this.bridge.simulation,dt=Math.min(delta/1000,.1);
    const { x: previousX, y: previousY } = sim.player;
    if(sim.phase==='playing') {
      this.accumulator+=dt;
      while(this.accumulator>=BALANCE.fixedStep){sim.step(BALANCE.fixedStep,this.bridge.input());this.accumulator-=BALANCE.fixedStep;}
    } else this.accumulator=0;
    const p=sim.player,animTime=sim.phase==='menu'?_time/1000:sim.time;
    const moveX = p.x - previousX, moveY = p.y - previousY;
    if (moveX || moveY) {
      // Keep the last direction at rest and use the dominant axis on diagonals.
      this.playerFacingRow = Math.abs(moveX) + 0.001 >= Math.abs(moveY)
        ? (moveX < 0 ? PLAYER_FACING.left : PLAYER_FACING.right)
        : (moveY < 0 ? PLAYER_FACING.up : PLAYER_FACING.down);
    }
    const stride = p.moving ? Math.floor(animTime * (p.running ? 15 : 9)) % 4 : 0;
    // A small dip around the shared hoof anchor reads as a bite without shifting the camera.
    const bite = p.eating > 0 ? 1 - 0.12 * Math.sin(Math.min(1, p.eating / .45) * Math.PI) : 1;
    this.playerView
      .setPosition(Math.round(p.x), Math.round(p.y))
      .setFrame(this.playerFacingRow * 4 + (p.eating > 0 ? 0 : stride))
      .setScale(1, bite)
      .setDepth(p.y)
      .setAlpha(p.invincible > 0 ? (Math.floor(p.invincible * 12) % 2 ? .4 : 1) : (p.hidden ? .6 : 1));
    for(let i=0;i<sim.foods.length;i++)this.foodViews[i].setVisible(sim.foods[i].cooldown<=0);
    for(const e of sim.predators) {
      let view=this.enemyViews.get(e.id);
      if(!view){view=this.add.image(e.x,e.y,`${e.kind}-0`).setOrigin(.5,.8);this.enemyViews.set(e.id,view);}
      const moving=['Chase','Attack','Patrol','Return'].includes(e.state);
      view.setPosition(Math.round(e.x),Math.round(e.y)).setFlipX(e.facing<0).setDepth(e.y).setTexture(`${e.kind}-${moving?Math.floor(animTime*10)%4:4}`);
      view.setScale(e.kind==='puma'?1.22:e.kind==='kodkod'?.8:1);
      view.setAlpha(e.kind==='kodkod'&&e.state==='Idle'?.4:1);
    }
    const ids=new Set(sim.predators.map(e=>e.id));for(const [id,view] of this.enemyViews)if(!ids.has(id)){view.destroy();this.enemyViews.delete(id);}
    for(const t of this.trees)t.view.setAlpha(Math.abs(p.x-t.x)<29&&p.y<t.y&&p.y>t.y-63?.45:1);
    const events=sim.events.splice(0);
    for(const event of events) {
      this.bridge.onEffect(event.type);
      if(event.type==='food'||event.type==='damage') {
        const text=this.add.text(event.x,event.y-20,event.type==='food'?`+${event.value} XP`:`−${event.value}`,{fontFamily:'monospace',fontSize:'8px',color:event.type==='food'?'#d0da91':'#cf573c',backgroundColor:'#19332d',padding:{x:2,y:1}}).setOrigin(.5).setDepth(10001);
        this.tweens.add({targets:text,y:event.y-43,alpha:0,duration:850,onComplete:()=>text.destroy()});
        for(let i=0;i<8;i++){const particle=this.effectsPool.find(f=>!f.active);if(particle)Object.assign(particle,{active:true,x:event.x,y:event.y-5,vx:Math.cos(i*.8)*18,vy:Math.sin(i*.8)*18-12,life:.65,c:event.type==='food'?11:28});}
        if(event.type==='damage'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)this.cameras.main.shake(100,.002);
      }
    }
    this.effects.clear();
    const camera=this.cameras.main;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) for(const m of this.motes){const x=camera.scrollX+(m.x+Math.sin(animTime*.18+m.phase)*13+480)%480,y=camera.scrollY+(m.y-animTime*1.5+2700)%270;this.effects.fillStyle(color(11),.32).fillRect(Math.round(x),Math.round(y),1,1);}
    for(const f of this.effectsPool)if(f.active){f.life-=dt;if(f.life<=0){f.active=false;continue;}f.x+=f.vx*dt;f.y+=f.vy*dt;this.effects.fillStyle(color(f.c),Math.min(1,f.life*2)).fillRect(Math.round(f.x),Math.round(f.y),2,2);}
    for(const e of sim.predators)if(e.state==='Alert'){this.effects.lineStyle(1,color(28),.8);this.effects.strokeCircle(Math.round(e.x),Math.round(e.y),14+Math.sin(animTime*12)*2);this.effects.fillStyle(color(23)).fillRect(e.x-1,e.y-26,2,6).fillRect(e.x-1,e.y-18,2,2);}
    this.bridge.onFrame();
  }
}
