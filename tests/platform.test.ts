import assert from 'node:assert/strict';
import test from 'node:test';
import { FOX, PLAYER, VIEW } from '../src/game/config/platform';
import { OPENING } from '../src/game/config/story';
import { CHILDHOOD } from '../src/game/levels/childhood';
import { Pudu, type Actions } from '../src/game/player/Pudu';
import { Campaign } from '../src/game/systems/Campaign';
import { FoxEncounter } from '../src/game/systems/FoxEncounter';
import { LocalSave } from '../src/game/systems/LocalSave';

const neutral: Actions = {move:0,jump:false,jumpHeld:false,dodge:false,attackHeld:false,attackReleased:false,interact:false};
const tick = VIEW.step;
const floor = [{x:0,y:300,w:800,h:100}];

test('holding jump raises the apex, while movement accelerates and lands on solid terrain',()=>{
  const hop = (held: boolean) => {
    const player = new Pudu(120,300);
    let highest = 300;
    for(let i=0;i<120;i++){
      player.step(tick,{...neutral,move:1,jump:i===0,jumpHeld:held||i===0},floor,0,800);
      highest=Math.min(highest,player.y);
      if (!i) assert.ok(player.vx>0&&player.vx<PLAYER.speed);
    }
    assert.equal(player.y,300);
    assert.equal(player.grounded,true);
    return highest;
  };
  assert.ok(hop(true) < hop(false)-16);
});

test('coyote time and buffered jump work across platform edges',()=>{
  const edge=[{x:0,y:300,w:180,h:40}];
  const player=new Pudu(174,300);
  player.vx=150;
  while(player.grounded)player.step(tick,{...neutral,move:1},edge,0,800);
  player.step(tick,{...neutral,move:1,jump:true,jumpHeld:true},edge,0,800);
  assert.ok(player.vy<0);
  const drop=new Pudu(130,286);drop.grounded=false;drop.vy=190;
  drop.step(tick,{...neutral,jump:true,jumpHeld:true},floor,0,800);
  let rose=false;
  for(let i=0;i<20;i++){drop.step(tick,{...neutral,jumpHeld:true},floor,0,800);rose ||= drop.vy<0;}
  assert.ok(rose);
});

test('dodge spends stamina and protects briefly; damage grants independent immunity',()=>{
  const player=new Pudu(100,300);
  player.step(tick,{...neutral,dodge:true},floor,0,800);
  assert.equal(player.stamina,70);
  assert.equal(player.hitFrom(110),false);
  for(let i=0;i<23;i++)player.step(tick,neutral,floor,0,800);
  assert.equal(player.hitFrom(110),true);
  assert.equal(player.hitFrom(110),false);
  assert.equal(player.health,4);
});

test('quick and charged headbutts have distinct damage',()=>{
  const p=new Pudu(110,300);
  p.step(tick,{...neutral,attackReleased:true},floor,0,800);
  assert.equal(p.attackDamage,1);
  for(let i=0;i<90;i++)p.step(tick,{...neutral,attackHeld:true},floor,0,800);
  p.step(tick,{...neutral,attackReleased:true},floor,0,800);
  assert.equal(p.attackDamage,2);
});

test('fox announces attacks, opens recoveries, moves into phase two and retreats alive',()=>{
  const fox=new FoxEncounter();
  const advance=(state:string)=>{
    for(let i=0;i<900&&fox.state!==state;i++)fox.step(tick,fox.x-90);
    assert.equal(fox.state,state);
  };
  advance('tell');
  assert.equal(fox.active,false);
  assert.equal(fox.strike(4,fox.x-30),false);
  advance('attack');
  assert.ok(fox.active);
  fox.markContact();
  assert.equal(fox.active,false);
  advance('recover');
  assert.ok(fox.strike(FOX.health-FOX.secondPhaseAt,fox.x-30));
  assert.equal(fox.phase,1);
  advance('tell');
  assert.equal(fox.move,'feint');
  advance('recover');
  assert.ok(fox.strike(FOX.secondPhaseAt,fox.x-30));
  assert.equal(fox.state,'retreat');
});

test('shelters store progress, retry starts at the checkpoint and local saves are durable',()=>{
  const campaign=new Campaign();
  const point=CHILDHOOD.checkpoints[0];
  campaign.player.x=point.x;campaign.player.y=point.y;campaign.player.health=1;
  campaign.step(tick,{...neutral,interact:true});
  assert.equal(campaign.checkpoint?.id,point.id);
  assert.equal(campaign.player.health,PLAYER.health);
  campaign.player.y=416;
  campaign.step(tick,neutral);
  assert.equal(campaign.phase,'dead');
  campaign.retry();
  assert.equal(campaign.phase,'playing');
  assert.equal(campaign.player.x,point.x);
  const map=new Map<string,string>();
  const backing={getItem:(key:string)=>map.get(key)??null,setItem:(key:string,value:string)=>{map.set(key,value);}};
  const save=new LocalSave(backing);
  save.writeProgress({checkpoint:point.id,foxDefeated:false,completed:false,discoveries:['pudu','fox','invalid']});
  assert.deepEqual(new LocalSave(backing).progress()?.discoveries,['pudu','fox']);
  assert.equal(new LocalSave(backing).progress()?.checkpoint,point.id);
  assert.ok(OPENING.reduce((seconds,beat)=>seconds+beat.seconds,0)>=35);
});

test('the authored path reaches the arena and normal combat inputs finish the chapter',()=>{
  const campaign=new Campaign();
  const jumpPositions=[380,850,1036,1174,1348,1598,1780,2074,2543,2705];
  let nextJump=0, hold=0;
  for(let i=0;i<6000&&campaign.player.x<3500&&campaign.phase==='playing';i++){
    const p=campaign.player;
    const jump=p.grounded&&p.x>=jumpPositions[nextJump];
    if(jump){nextJump++;hold=47;}
    campaign.step(tick,{...neutral,move:1,jump,jumpHeld:hold-->0,interact:campaign.interaction?.kind==='checkpoint'});
  }
  assert.equal(campaign.checkpoint?.id,'clearing');
  assert.equal(campaign.player.health,PLAYER.health);
  let nextAttack=0;
  for(let i=0;i<9000&&campaign.phase==='playing';i++){
    const fox=campaign.fox,p=campaign.player;
    const input={...neutral,move:1};
    if(fox&&!fox.finished){
      const delta=fox.x-p.x, distance=Math.abs(delta), side=Math.sign(delta);
      input.move=0;
      if(fox.state==='tell'||fox.state==='observe'){
        input.move=distance>66?side:0;input.attackHeld=fox.state==='tell';
      } else if(fox.state==='attack'){
        input.move=side;input.dodge=distance<57&&p.dodgeTime===0&&p.stamina>=PLAYER.dodgeCost;
        input.attackHeld=!input.dodge;
      } else if(fox.state==='recover'){
        input.move=distance>28||(p.facing!==side&&distance>8)?side:0;
        input.attackReleased=distance<48&&p.attackTime===0&&i>=nextAttack;
        input.attackHeld=!input.attackReleased;
        if(input.attackReleased)nextAttack=i+40;
      }
    }
    campaign.step(tick,input);
  }
  assert.equal(campaign.fox?.phase,1);
  assert.equal(campaign.fox?.health,0);
  assert.ok(campaign.player.health>0);
  assert.equal(campaign.phase,'complete');
});
