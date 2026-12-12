import assert from 'node:assert/strict';
import test from 'node:test';
import { FOX, PLAYER, VIEW } from '../src/game/config/platform';
import { OPENING } from '../src/game/config/story';
import { CHILDHOOD } from '../src/game/levels/childhood';
import { Pudu, type Actions } from '../src/game/player/Pudu';
import { Campaign } from '../src/game/systems/Campaign';
import { ArenaEncounter } from '../src/game/systems/ArenaEncounter';
import { LEVELS } from '../src/game/levels/campaign';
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

test('crouching is grounded and preserves a legacy control remapped to S',()=>{
  const p = new Pudu(100,300);
  p.step(tick,{...neutral,move:-1,crouch:true},floor,0,800);
  assert.equal(p.pose,'crouch');
  assert.equal(p.facing,-1);
  assert.equal(p.x,100);
  p.step(tick,{...neutral,crouch:true,jump:true,jumpHeld:true},floor,0,800);
  assert.equal(p.pose,'jump');
  const legacy = JSON.stringify({bindings:{interact:'KeyS'}});
  const save = new LocalSave({getItem:()=>legacy,setItem:()=>{}});
  assert.equal(save.settings().bindings.interact,'KeyS');
  assert.equal(save.settings().bindings.crouch,'ArrowDown');
});

test('fox announces attacks, opens recoveries, moves into phase two and retreats alive',()=>{
  const fox=new ArenaEncounter();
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
  save.writeProgress({level:1,checkpoint:point.id,bossDefeated:false,chapterCleared:false,discoveries:['pudu','fox','invalid']});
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
  assert.ok(campaign.player.health>0);
  let nextAttack=0;
  for(let i=0;i<9000&&campaign.phase==='playing';i++){
    const fox=campaign.boss,p=campaign.player;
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
  assert.equal(campaign.boss?.phase,1);
  assert.equal(campaign.boss?.health,0);
  assert.ok(campaign.player.health>0);
  assert.equal(campaign.phase,'complete');
});

for (const {number, jumps, checkpoint, boss} of [
  {number:2,jumps:[449,877,1624,1971,2092],checkpoint:'guardian-den',boss:'puma'},
  {number:3,jumps:[317,772,1418,1960],checkpoint:'edge-arena',boss:'pack'},
] as const) {
  test(`chapter ${number} reaches and clears its encounter through movement and combat inputs`,()=>{
    const campaign = new Campaign(undefined,false,[],number);
    let nextJump=0, hold=0, nextAttack=0;
    for(let i=0;i<12000&&campaign.phase==='playing';i++){
      const p=campaign.player, encounter=campaign.boss;
      const input={...neutral,move:1};
      if(!encounter){
        if(p.grounded&&p.x>=jumps[nextJump]){
          nextJump++;
          hold=47;
          input.jump=true;
        }
        input.jumpHeld=hold-->0;
        const target=campaign.interaction;
        input.interact=target?.kind==='checkpoint'&&target.point!==campaign.checkpoint;
      } else if(!encounter.finished){
        const delta=encounter.x-p.x, distance=Math.abs(delta), side=Math.sign(delta);
        input.move=0;
        if(encounter.state==='observe'){
          input.move=distance>73?side:0;
        } else if(encounter.state==='tell'){
          input.move=distance<65?-side:0;
          input.attackHeld=encounter.move==='leap';
          input.jump=encounter.move!=='leap'&&encounter.timer<.10&&p.grounded;
          input.jumpHeld=encounter.move!=='leap'&&encounter.timer<.10;
        } else if(encounter.state==='attack'){
          input.move=encounter.move==='leap'?side:-side;
          input.jumpHeld=encounter.move!=='leap';
          input.dodge=distance<41&&Math.abs(encounter.y-p.y)<27&&p.grounded
            &&p.dodgeTime===0&&p.invulnerable===0&&p.stamina>=PLAYER.dodgeCost;
          if(input.dodge)input.move=side;
          input.attackHeld=encounter.move==='leap'&&!input.dodge;
        } else if(encounter.state==='recover'){
          input.move=distance>30||(p.facing!==side&&distance>8)?side:0;
          input.attackReleased=distance<52&&p.grounded&&p.attackTime===0&&i>=nextAttack
            &&(p.charge>=PLAYER.chargeTime||encounter.timer<.36);
          input.attackHeld=!input.attackReleased;
          if(input.attackReleased)nextAttack=i+32;
        }
      }
      campaign.step(tick,input);
      campaign.events.length=0;
    }
    assert.equal(campaign.checkpoint?.id,checkpoint);
    assert.equal(campaign.boss?.kind,boss);
    assert.equal(campaign.boss?.phase,1);
    assert.equal(campaign.boss?.health,0);
    assert.equal(campaign.phase,'complete');
    assert.ok(campaign.player.health>0);
    if(boss==='pack')assert.ok(campaign.boss.member>0);
  });
}

test('patrol routes stay on solid terrain and Miga follows and restores stamina only in chapter three',()=>{
  for(const level of Object.values(LEVELS)){
    for(const patrol of level.patrols){
      assert.ok(level.terrain.some(tile=>tile.y===patrol.y&&tile.x<patrol.x-patrol.range
        &&tile.x+tile.w>patrol.x+patrol.range), `${level.id} patrol at ${patrol.x}`);
    }
  }
  assert.equal(new Campaign().guide,undefined);
  assert.equal(new Campaign(undefined,false,[],2).guide,undefined);
  const campaign=new Campaign(undefined,false,[],3);
  const guide=campaign.guide!;
  for(let i=0;i<95;i++)campaign.step(tick,{...neutral,move:1});
  assert.equal(guide.joined,true);
  for(let i=0;i<120;i++)campaign.step(tick,neutral);
  assert.equal(campaign.interaction?.kind,'guide');
  campaign.player.stamina=20;
  campaign.step(tick,{...neutral,interact:true});
  assert.ok(campaign.player.stamina>=65);
  assert.equal(campaign.interaction,undefined);
  assert.equal(campaign.player.health,PLAYER.health);
  assert.ok(campaign.discoveries.has('dog'));
});

test('legacy completion unlocks chapter two and versioned checkpoints stay in their own level',()=>{
  const legacy={checkpoint:'clearing',foxDefeated:true,completed:true,discoveries:['pudu','fox']};
  const data=new Map([['pudunardo.platform.progress.v1',JSON.stringify(legacy)]]);
  const save=new LocalSave({getItem:key=>data.get(key)??null,setItem:(key,value)=>{data.set(key,value);}});
  assert.deepEqual(save.progress(),{level:1,checkpoint:'clearing',bossDefeated:true,chapterCleared:true,discoveries:['pudu','fox']});
  save.writeProgress({level:3,checkpoint:'edge-arena',bossDefeated:true,chapterCleared:true,discoveries:['pudu','dog']});
  assert.equal(save.progress()?.checkpoint,'edge-arena');
  assert.equal(save.progress()?.level,3);
});
