import type { PatrolSpawn, Point } from '../levels/types';
import type { Pudu } from '../player/Pudu';
import { toward } from './physics';

export class Patrol {
  x: number;
  y: number;
  facing: -1 | 1 = -1;
  state: 'patrol' | 'tell' | 'attack' | 'recover' | 'retreat' = 'patrol';
  private timer = 0;
  private health = 2;
  private contacted = false;

  constructor(readonly spawn: PatrolSpawn) { this.x=spawn.x; this.y=spawn.y; }
  get kind() { return this.spawn.kind; }
  get active() { return this.state==='attack'&&!this.contacted; }
  get visible() { return this.state!=='retreat'||this.timer>0; }

  step(dt: number, player: Pudu, canAttack: boolean) {
    this.timer -= dt;
    const dx = player.x-this.x;
    const nearby = Math.abs(player.y-this.y)<20 && Math.abs(dx)<75;
    const low = this.spawn.x-this.spawn.range, high = this.spawn.x+this.spawn.range;
    if (this.state==='patrol') {
      if (nearby && canAttack) {
        this.facing=dx<0?-1:1;
        this.state='tell';this.timer=this.kind==='dog'?.55:.46;
      } else {
        if(this.x<=low)this.facing=1;
        if(this.x>=high)this.facing=-1;
        this.x+=this.facing*31*dt;
      }
    } else if (this.state==='tell'&&this.timer<=0) {
      this.state='attack';this.timer=.39;this.contacted=false;
    } else if (this.state==='attack') {
      this.x=Math.max(low,Math.min(high,this.x+this.facing*(this.kind==='dog'?175:151)*dt));
      if(this.timer<=0){this.state='recover';this.timer=.63;}
    } else if (this.state==='recover'&&this.timer<=0) {
      this.state='patrol';
    } else if (this.state==='retreat'&&this.timer>0) {
      this.x+=this.facing*112*dt;
    }
  }

  contact() { this.contacted=true; }

  strike(damage: number, playerX: number) {
    if(this.state==='retreat'||this.state==='attack')return false;
    this.health-=damage;
    this.facing=this.x<playerX?-1:1;
    if(this.health<=0){this.state='retreat';this.timer=.7;}
    else{this.state='recover';this.timer=.68;}
    return true;
  }
}

export class GuideDog {
  x: number;
  y: number;
  facing: -1 | 1 = 1;
  joined = false;
  helped = false;
  private trail: Point[] = [];
  private sampleIn = 0;

  constructor(start: Point) { this.x=start.x;this.y=start.y; }

  step(dt: number, player: Pudu, waiting: boolean) {
    if(!this.joined && Math.abs(this.x-player.x)<76) this.joined=true;
    if(!this.joined||waiting) return;
    this.sampleIn -= dt;
    if(this.sampleIn<=0){
      this.sampleIn=.07;
      this.trail.push({x:player.x,y:player.y});
      if(this.trail.length>9)this.trail.shift();
    }
    const target=this.trail[0];
    if(!target)return;
    if (Math.abs(target.x-this.x)>2) this.facing=target.x<this.x?-1:1;
    this.x=toward(this.x,target.x,196*dt);
    this.y=toward(this.y,target.y,420*dt);
  }
}
