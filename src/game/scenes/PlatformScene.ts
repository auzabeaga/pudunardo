import Phaser from 'phaser';
import { VIEW } from '../config/platform';
import { color } from '../config/palette';
import type { FoxState } from '../systems/ArenaEncounter';
import { Campaign, type CampaignEvent } from '../systems/Campaign';
import { dogTexture, foxTexture, puduTexture, pumaTexture } from '../assets/Actors';
import { foliage, forestLayers, terrainTexture, waterTexture } from '../assets/ForestArt';
import type { Actions, PuduPose } from '../player/Pudu';

export interface PlatformBridge {
  campaign(): Campaign;
  active(): boolean;
  input(): Actions;
  motion(): boolean;
  event(event: CampaignEvent): void;
  frame(campaign: Campaign): void;
}

const poses: PuduPose[] = ['idle','walk','run','jump','fall','land','dodge','butt','charge','eat','hurt','rest','death'];
interface Particle { x: number; y: number; vx: number; vy: number; life: number; ink: number }

export class PlatformScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Image;
  private boss!: Phaser.GameObjects.Image;
  private rulo!: Phaser.GameObjects.Image;
  private guide!: Phaser.GameObjects.Image;
  private patrolViews: Phaser.GameObjects.Image[] = [];
  private packViews: Phaser.GameObjects.Image[] = [];
  private sky!: Phaser.GameObjects.TileSprite;
  private far!: Phaser.GameObjects.TileSprite;
  private mid!: Phaser.GameObjects.TileSprite;
  private signals!: Phaser.GameObjects.Graphics;
  private weather!: Phaser.GameObjects.Graphics;
  private food = new Map<string, Phaser.GameObjects.Image>();
  private ferns: Phaser.GameObjects.Image[] = [];
  private falls: Phaser.GameObjects.Image[] = [];
  private particles: Particle[] = [];
  private remainder = 0;
  private halt = 0;
  private clock = 0;
  private previousCampaign?: Campaign;
  private renderedLevel?: Campaign['level'];

  constructor(private bridge: PlatformBridge) { super('platform'); }

  create() {
    const level = this.bridge.campaign().level;
    this.renderedLevel = level;
    const { sky, far, mid } = forestLayers(this,level.weather);
    this.sky = this.add.tileSprite(0,0,640,360,sky).setOrigin(0).setScrollFactor(0).setDepth(-8);
    this.far = this.add.tileSprite(0,0,640,360,far).setOrigin(0).setScrollFactor(0).setDepth(-7);
    this.mid = this.add.tileSprite(0,0,640,360,mid).setOrigin(0).setScrollFactor(0).setDepth(-6);
    this.food.clear();
    this.ferns = [];
    this.falls = [];
    this.particles = [];
    this.remainder = this.halt = this.clock = 0;
    this.previousCampaign = undefined;
    level.terrain.forEach((tile,i)=>this.add.image(tile.x,tile.y,terrainTexture(this,tile,i,level.weather)).setOrigin(0).setDepth(-1));
    for (const drop of level.waterfalls) {
      const view = this.add.image(drop.x,drop.y,waterTexture(this,0)).setOrigin(.5,0).setDisplaySize(42,drop.h).setDepth(-2);
      this.falls.push(view);
    }
    for (let i=0;i<4;i++) { waterTexture(this,i); foliage(this,'fern',i); }
    for (const d of level.decor) {
      const view = this.add.image(d.x,d.y+8,foliage(this,d.kind)).setOrigin(.5,1).setDepth(d.kind==='fern'||d.kind==='guina'?1:-2);
      if(d.kind==='guina') view.setScale(.49).setPosition(d.x,d.y+4);
      if (d.kind==='fern') this.ferns.push(view);
    }
    for (const item of level.foods) {
      this.food.set(item.id,this.add.image(item.x,item.y+15,foliage(this,item.kind)).setOrigin(.5,1).setDepth(0));
    }
    for (const point of level.checkpoints) {
      this.add.image(point.x-6,point.y+8,foliage(this,'root')).setOrigin(.5,1).setDepth(-2);
      this.add.image(point.x+21,point.y+8,foliage(this,'fungi')).setOrigin(.5,1).setDepth(1);
    }
    for (const pose of poses) for (let i=0;i<4;i++) puduTexture(this,pose,i);
    for (const state of ['intro','observe','tell','attack','recover','phase','retreat','gone'] as const) {
      for (let i=0;i<4;i++) {
        foxTexture(this,state,i);
        if(level.boss==='puma')pumaTexture(this,state,i);
      }
    }
    this.player = this.add.image(0,0,puduTexture(this,'idle',0)).setOrigin(29/64,48/56).setDepth(2);
    this.boss = this.add.image(0,0,foxTexture(this,'intro',0)).setFlipX(true).setDepth(2);
    this.rulo = this.add.image(4203,310,dogTexture(this,'rulo',0)).setOrigin(.5,48/51).setFlipX(true).setDepth(2);
    this.guide = this.add.image(0,0,dogTexture(this,'guide',0)).setOrigin(.5,48/51).setScale(.56).setDepth(2);
    this.patrolViews = level.patrols.map(()=>this.add.image(0,0,foxTexture(this,'observe',0)).setDepth(2));
    this.packViews = level.boss==='pack'?Array.from({length:2},()=>this.add.image(0,0,dogTexture(this,'dog',0)).setOrigin(.5,48/51).setAlpha(.67).setDepth(0)):[];
    this.signals = this.add.graphics().setDepth(3);
    this.weather = this.add.graphics().setScrollFactor(0).setDepth(5);
    this.cameras.main.setBounds(0,0,level.width,VIEW.height);
  }

  update(_time: number, ms: number) {
    if (!this.player) return;
    const campaign = this.bridge.campaign();
    if (campaign.level !== this.renderedLevel) return;
    const dt = Math.min(ms/1000,.08);
    const active = this.bridge.active();
    if (campaign !== this.previousCampaign) {
      this.previousCampaign = campaign;
      this.remainder = this.halt = 0;
      this.cameras.main.setScroll(this.cameraTarget(campaign),0);
    }
    if (active) {
      this.clock += dt;
      this.halt = Math.max(0,this.halt-dt);
      if (!this.halt) {
        this.remainder += dt;
        while (this.remainder >= VIEW.step) {
          campaign.step(VIEW.step,this.bridge.input());
          this.remainder -= VIEW.step;
        }
      }
      for (const event of campaign.events.splice(0)) this.react(event);
    } else this.remainder = 0;
    this.render(campaign,active ? dt : 0);
    this.bridge.frame(campaign);
  }

  private cameraTarget(campaign: Campaign) {
    const { arena, width } = campaign.level;
    const focus = campaign.boss && !campaign.boss.finished
      ? Phaser.Math.Clamp(campaign.player.x, arena.left+279,arena.right-279)
      : campaign.player.x + campaign.player.facing*36;
    return Phaser.Math.Clamp(focus-320,0,width-640);
  }

  private render(campaign: Campaign, dt: number) {
    const cam = this.cameras.main;
    cam.setScroll(Math.round(Phaser.Math.Linear(cam.scrollX,this.cameraTarget(campaign),Math.min(1,dt*8))),0);
    this.sky.tilePositionX = Math.floor(cam.scrollX*.11);
    this.far.tilePositionX = Math.floor(cam.scrollX*.28);
    this.mid.tilePositionX = Math.floor(cam.scrollX*.58);
    const p = campaign.player;
    const speed = p.pose==='run' ? 14 : p.pose==='walk' ? 9 : p.pose==='idle' ? 2 : 7;
    const pFrame = p.pose==='idle'
      ? (this.clock%4>3.65?3:Math.floor(this.clock*speed)%2)
      : Math.floor(this.clock*speed)%4;
    this.player.setTexture(puduTexture(this,p.pose,pFrame)).setPosition(Math.round(p.x),Math.round(p.y))
      .setFlipX(p.facing<0).setAlpha(p.invulnerable>0 && Math.floor(p.invulnerable*19)%2 ? .58 : 1);
    const g = this.signals;
    g.clear();
    const boss = campaign.boss;
    const gait = Math.floor(this.clock*11)%4;
    const blink = this.clock%3>.2&&this.clock%3<.36?3:0;
    this.rulo.setVisible(campaign.number===1&&campaign.bossDefeated).setTexture(dogTexture(this,'rulo',blink));
    this.boss.setVisible(Boolean(boss && boss.state!=='gone'));
    if (boss) {
      if(boss.kind==='fox') this.boss.setTexture(foxTexture(this,boss.state,gait)).setOrigin(49/96,42/48);
      else if(boss.kind==='puma') this.boss.setTexture(pumaTexture(this,boss.state,gait)).setOrigin(66/128,50/56);
      else this.boss.setTexture(dogTexture(this,boss.member%3===0?'rulo':'dog',gait,boss.state==='attack'||boss.state==='observe'||boss.state==='retreat')).setOrigin(.5,48/51);
      this.boss.setPosition(Math.round(boss.x),Math.round(boss.y)).setFlipX(boss.facing<0).setAlpha(boss.flash>0?.62:1);
      if (boss.state==='tell'||boss.state==='phase') {
        const x = boss.x+boss.facing*24;
        g.fillStyle(color(23)).fillRect(x,boss.y-54,2,8).fillRect(x,boss.y-44,2,2);
        g.fillStyle(color(28),.82).fillRect(boss.x-16,boss.y-1,32,1);
      }
      if (boss.vulnerable) {
        g.fillStyle(color(11),.82);
        g.fillRect(boss.x-12,boss.y-36,2,2).fillRect(boss.x-9,boss.y-39,1,1);
      }
    }
    this.packViews.forEach((view,i)=>{
      const bench=boss?.benches[i];
      view.setVisible(Boolean(bench&&!boss?.finished&&Math.abs(bench.x-boss!.x)>58));
      if(bench)view.setPosition(bench.x,bench.y).setFlipX(bench.facing<0);
    });
    const guide = campaign.guide;
    this.guide.setVisible(Boolean(guide));
    if(guide){
      const moving=guide.joined&&Math.abs(guide.x-p.x)>17&&!(boss&&!boss.finished);
      this.guide.setPosition(Math.round(guide.x),Math.round(guide.y)).setFlipX(guide.facing<0)
        .setTexture(dogTexture(this,'guide',moving?gait:blink,moving));
      if(!guide.helped&&Math.abs(guide.x-p.x)<110)g.fillStyle(color(11)).fillRect(guide.x,guide.y-27,3,3);
    }
    campaign.patrols.forEach((animal,i)=>{
      const view=this.patrolViews[i];
      const pose: FoxState = animal.state==='patrol'?'observe':animal.state;
      if(animal.kind==='fox') view.setTexture(foxTexture(this,pose,gait)).setOrigin(49/96,42/48).setScale(.65);
      else view.setTexture(dogTexture(this,'dog',gait,animal.state==='patrol'||animal.state==='attack'||animal.state==='retreat')).setOrigin(.5,48/51).setScale(.80);
      view.setVisible(animal.visible).setPosition(Math.round(animal.x),Math.round(animal.y)).setFlipX(animal.facing<0);
      if(animal.state==='tell')g.fillStyle(color(23)).fillRect(animal.x,animal.y-39,2,6).fillRect(animal.x,animal.y-31,2,2);
    });
    for (const point of campaign.level.checkpoints) {
      g.fillStyle(color(42),.35).fillRect(point.x-10,point.y-9,20,9);
      g.fillStyle(color(11),campaign.checkpoint?.id===point.id?.85:.45).fillRect(point.x-4,point.y-6,8,2);
    }
    for (const [id,image] of this.food) image.setVisible(!campaign.foods.has(id));
    const frame = Math.floor(this.clock*9)%4;
    this.falls.forEach((view,i)=>view.setTexture(waterTexture(this,(frame+i)%4)));
    this.ferns.forEach((view,i)=>view.setTexture(foliage(this,'fern',this.bridge.motion()?(Math.floor(this.clock*2)+i)%3:0)));
    for (let i=this.particles.length-1;i>=0;i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life<=0) { this.particles.splice(i,1); continue; }
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=122*dt;
      g.fillStyle(color(p.ink),Math.min(1,p.life*4)).fillRect(Math.round(p.x),Math.round(p.y),2,2);
    }
    const weather = this.weather;
    weather.clear();
    weather.fillStyle(color(11),.045).fillRect(0,213,640,19).fillRect(0,245,640,9);
    if (campaign.level.weather==='storm'&&this.bridge.motion()) {
      weather.lineStyle(1,color(4),.24);
      for (let i=0;i<52;i++) {
        const x=(i*97+this.clock*66)%650, y=(i*147+this.clock*257)%366;
        weather.lineBetween(x,y,x-4,y+8);
      }
    }
    if (this.bridge.motion()) for (let i=0;i<24;i++) {
      const x=(i*67+this.clock*(6+i%7))%640,y=62+(i*37+this.clock*3)%233;
      weather.fillStyle(color(11),.44).fillRect(Math.round(x),Math.round(y),i%7?1:2,1);
    }
  }

  private react(event: CampaignEvent) {
    this.bridge.event(event);
    if (event.cue==='impact' || event.cue==='hurt') {
      this.halt=.047;
      if (this.bridge.motion()) this.cameras.main.shake(102,.0027);
    }
    if (event.cue==='boss'||event.cue==='retreat'||event.cue==='rest'||event.cue==='discover') return;
    if (this.particles.length>68) return;
    const count = event.cue==='foot'?2:event.cue==='impact'?10:5;
    const ink = event.cue==='hurt'?28:event.cue==='eat'?11:event.cue==='impact'?23:16;
    for(let i=0;i<count;i++) {
      const a=i*2.4;
      this.particles.push({x:event.x,y:event.y-1,vx:Math.sin(a)*43,vy:-18-Math.cos(a)*35,life:.27+i*.018,ink});
    }
  }
}
