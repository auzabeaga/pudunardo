import Phaser from 'phaser';
import { VIEW } from '../config/platform';
import { color } from '../config/palette';
import { CHILDHOOD } from '../levels/childhood';
import { Campaign, type CampaignEvent } from '../systems/Campaign';
import { foxTexture, puduTexture, ruloTexture } from '../assets/Actors';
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
  private fox!: Phaser.GameObjects.Image;
  private rulo!: Phaser.GameObjects.Image;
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

  constructor(private bridge: PlatformBridge) { super('platform'); }

  create() {
    const { sky, far, mid } = forestLayers(this,'dawn');
    this.sky = this.add.tileSprite(0,0,640,360,sky).setOrigin(0).setScrollFactor(0).setDepth(-8);
    this.far = this.add.tileSprite(0,0,640,360,far).setOrigin(0).setScrollFactor(0).setDepth(-7);
    this.mid = this.add.tileSprite(0,0,640,360,mid).setOrigin(0).setScrollFactor(0).setDepth(-6);
    this.food.clear();
    this.ferns = [];
    this.falls = [];
    this.particles = [];
    this.remainder = this.halt = this.clock = 0;
    this.previousCampaign = undefined;
    CHILDHOOD.terrain.forEach((tile,i)=>this.add.image(tile.x,tile.y,terrainTexture(this,tile,i)).setOrigin(0).setDepth(-1));
    for (const drop of CHILDHOOD.waterfalls) {
      const view = this.add.image(drop.x,drop.y,waterTexture(this,0)).setOrigin(.5,0).setDisplaySize(42,drop.h).setDepth(-2);
      this.falls.push(view);
    }
    for (let i=0;i<4;i++) { waterTexture(this,i); foliage(this,'fern',i); }
    for (const d of CHILDHOOD.decor) {
      const view = this.add.image(d.x,d.y+8,foliage(this,d.kind)).setOrigin(.5,1).setDepth(d.kind==='fern'?1:-2);
      if (d.kind==='fern') this.ferns.push(view);
    }
    for (const item of CHILDHOOD.foods) {
      this.food.set(item.id,this.add.image(item.x,item.y+15,foliage(this,item.kind)).setOrigin(.5,1).setDepth(0));
    }
    for (const point of CHILDHOOD.checkpoints) {
      this.add.image(point.x-6,point.y+8,foliage(this,'root')).setOrigin(.5,1).setDepth(-2);
      this.add.image(point.x+21,point.y+8,foliage(this,'fungi')).setOrigin(.5,1).setDepth(1);
    }
    for (const pose of poses) for (let i=0;i<4;i++) puduTexture(this,pose,i);
    for (const state of ['intro','observe','tell','attack','recover','phase','retreat','gone'] as const) {
      for (let i=0;i<4;i++) foxTexture(this,state,i);
    }
    this.player = this.add.image(0,0,puduTexture(this,'idle',0)).setOrigin(29/64,48/56).setDepth(2);
    this.fox = this.add.image(0,0,foxTexture(this,'intro',0)).setOrigin(49/96,42/48).setFlipX(true).setDepth(2);
    this.rulo = this.add.image(4203,310,ruloTexture(this,false)).setOrigin(.5,48/51).setFlipX(true).setDepth(2);
    ruloTexture(this,true);
    this.signals = this.add.graphics().setDepth(3);
    this.weather = this.add.graphics().setScrollFactor(0).setDepth(5);
    this.cameras.main.setBounds(0,0,CHILDHOOD.width,VIEW.height);
  }

  update(_time: number, ms: number) {
    if (!this.player) return;
    const campaign = this.bridge.campaign();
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
    const focus = campaign.fox && !campaign.fox.finished ? (CHILDHOOD.arena.left + CHILDHOOD.arena.right)/2 : campaign.player.x + campaign.player.facing*36;
    return Phaser.Math.Clamp(focus-320,0,CHILDHOOD.width-640);
  }

  private render(campaign: Campaign, dt: number) {
    const cam = this.cameras.main;
    cam.setScroll(Math.round(Phaser.Math.Linear(cam.scrollX,this.cameraTarget(campaign),Math.min(1,dt*8))),0);
    this.sky.tilePositionX = Math.floor(cam.scrollX*.11);
    this.far.tilePositionX = Math.floor(cam.scrollX*.28);
    this.mid.tilePositionX = Math.floor(cam.scrollX*.58);
    const p = campaign.player;
    const speed = p.pose==='run' ? 14 : p.pose==='walk' ? 9 : p.pose==='idle' ? 2 : 7;
    const pFrame = p.pose==='idle' && this.clock%4>3.65 ? 3 : Math.floor(this.clock*speed)%3;
    this.player.setTexture(puduTexture(this,p.pose,pFrame)).setPosition(Math.round(p.x),Math.round(p.y))
      .setFlipX(p.facing<0).setAlpha(p.invulnerable>0 && Math.floor(p.invulnerable*19)%2 ? .58 : 1);
    const g = this.signals;
    g.clear();
    const fox = campaign.fox;
    this.rulo.setVisible(campaign.foxDefeated).setTexture(ruloTexture(this,this.clock%3>.2&&this.clock%3<.36));
    this.fox.setVisible(Boolean(fox && fox.state!=='gone'));
    if (fox) {
      this.fox.setTexture(foxTexture(this,fox.state,Math.floor(this.clock*11)%4)).setPosition(Math.round(fox.x),Math.round(fox.y)).setFlipX(fox.facing<0);
      this.fox.setAlpha(fox.flash>0?.62:1);
      if (fox.state==='tell'||fox.state==='phase') {
        const x = fox.x+fox.facing*24;
        g.fillStyle(color(23)).fillRect(x,fox.y-54,2,8).fillRect(x,fox.y-44,2,2);
        g.fillStyle(color(28),.82).fillRect(fox.x-16,fox.y-1,32,1);
      }
      if (fox.vulnerable) {
        g.fillStyle(color(11),.82);
        g.fillRect(fox.x-12,fox.y-36,2,2).fillRect(fox.x-9,fox.y-39,1,1);
      }
    }
    for (const point of CHILDHOOD.checkpoints) {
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
    if (event.cue==='fox'||event.cue==='retreat'||event.cue==='rest') return;
    if (this.particles.length>68) return;
    const count = event.cue==='foot'?2:event.cue==='impact'?10:5;
    const ink = event.cue==='hurt'?28:event.cue==='eat'?11:event.cue==='impact'?23:16;
    for(let i=0;i<count;i++) {
      const a=i*2.4;
      this.particles.push({x:event.x,y:event.y-1,vx:Math.sin(a)*43,vy:-18-Math.cos(a)*35,life:.27+i*.018,ink});
    }
  }
}
