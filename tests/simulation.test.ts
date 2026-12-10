import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Simulation } from '../src/game/systems/Simulation';
import { Forest } from '../src/game/world/Forest';
import { FOODS, PREDATORS, xpForLevel, type PredatorKind } from '../src/game/config/balance';
import { updatePredator } from '../src/game/systems/ai/PredatorAI';
const idle={x:0,y:0,sprint:false};
const fresh=()=>{const s=new Simulation(48721);s.foods=[];s.start();return s;};
test('seed reproduces terrain, food and reachable spawns',()=>{
  const a=new Simulation(48721),b=new Simulation(48721);assert.deepEqual(a.foods,b.foods);assert.deepEqual(a.forest.decorations,b.forest.decorations);
  assert.ok(a.forest.reachable.size>4000);
  for(const f of a.foods){assert.ok(a.forest.isFree(f.x,f.y,12));assert.ok(a.forest.reachable.has(a.forest.cell(f.x,f.y)));}
  for(let i=0;i<a.forest.decorations.length;i++){const d=a.forest.decorations[i];if(d.radius)for(const other of a.forest.decorations.slice(i+1))if(other.radius)assert.ok(Math.hypot(d.x-other.x,d.y-other.y)>=d.radius+other.radius);}
});
test('normalized diagonal, sprint drain, exhaustion and recovery',()=>{
  const a=fresh(),b=fresh();const origin={...a.player};
  for(let i=0;i<30;i++){a.step(1/60,{x:1,y:0,sprint:false});b.step(1/60,{x:1,y:1,sprint:false});}
  const distance=(s:Simulation)=>Math.hypot(s.player.x-origin.x,s.player.y-origin.y);
  assert.ok(Math.abs(distance(a)-distance(b))<.01);
  const s=fresh();s.player.stamina=.1;s.step(1/60,{x:1,y:0,sprint:true});assert.equal(s.player.exhausted,true);
  s.step(1/60,{x:1,y:0,sprint:true});assert.equal(s.player.running,false);
  for(let i=0;i<100;i++)s.step(1/60,idle);assert.ok(s.player.stamina>25);assert.equal(s.player.exhausted,false);
});
test('all foods grant configured XP, cooldown prevents double collection and regrows',()=>{
  for(let kind=0;kind<FOODS.length;kind++){
    const s=fresh();s.foods=[{x:s.player.x,y:s.player.y,id:0,kind,cooldown:0}];
    s.step(1/60,idle);assert.equal(s.totalXP,FOODS[kind].xp);assert.equal(s.eaten,1);
    s.step(1/60,idle);assert.equal(s.eaten,1);
    s.player.x+=50;for(let i=0;i<(FOODS[kind].respawn+1)*60;i++)s.step(1/60,idle);
    assert.equal(s.foods[0].cooldown,0);
  }
});
test('level selection pauses simulation, offers three unique upgrades and unlocks every predator',()=>{
  const s=fresh();
  for(let level=2;level<=5;level++){
    s.xp=xpForLevel(s.level);s.step(1/60,idle);assert.equal(s.phase,'upgrade');assert.equal(s.level,level);
    const time=s.time;s.step(1,idle);assert.equal(s.time,time);assert.equal(new Set(s.choices.map(c=>c.id)).size,3);
    s.choose('invalid');assert.equal(s.phase,'upgrade');s.choose(s.choices[0].id);assert.equal(s.phase,'playing');
  }
  assert.deepEqual(new Set(s.predators.map(e=>e.kind)),new Set(Object.keys(PREDATORS)));
  for(const e of s.predators){assert.ok(Math.hypot(e.x-s.player.x,e.y-s.player.y)>=175);assert.ok(s.forest.isFree(e.x,e.y,12));}
});
test('all predators telegraph before pursuit, puma bursts and recovers',()=>{
  const s=fresh();for(const kind of Object.keys(PREDATORS) as PredatorKind[]){
    s.spawn(kind);const e=s.predators.at(-1)!;e.x=820;e.y=600;e.state='Idle';e.timer=1;
    updatePredator(e,s.player,.05,s.forest,s.rng,5,s.events);assert.equal(e.state,'Alert');
    updatePredator(e,s.player,1.5,s.forest,s.rng,5,s.events);assert.ok(['Chase','Attack'].includes(e.state));
    if(kind==='puma'){e.timer=.01;updatePredator(e,s.player,.02,s.forest,s.rng,5,s.events);assert.equal(e.state,'Recover');}
  }
});
test('vegetation hides when walking, running exposes; invulnerability gates damage and defeat stops simulation',()=>{
  const s=fresh(),d=s.forest.decorations.find(d=>d.radius===0&&s.forest.isFree(d.x,d.y))!;
  s.player.x=d.x;s.player.y=d.y;s.step(1/60,idle);assert.equal(s.player.hidden,true);
  s.step(1/60,{x:1,y:0,sprint:true});assert.equal(s.player.hidden,false);
  s.player.x=800;s.player.y=600;s.player.health=1;s.spawn('fox');const e=s.predators[0];e.x=800;e.y=600;e.state='Chase';e.timer=3;e.target={x:800,y:600};
  s.step(1/60,idle);assert.equal(s.phase,'over');assert.equal(s.player.health,0);const t=s.time;s.step(1,idle);assert.equal(s.time,t);
});
test('trunks, river and boundaries block player; bridge remains traversable',()=>{
  const forest=new Forest(48721);const tree=forest.decorations.find(d=>d.radius>0)!;assert.equal(forest.isFree(tree.x,tree.y),false);assert.equal(forest.isFree(-1,600),false);assert.equal(forest.isFree(forest.riverX(200),200),false);assert.equal(forest.isFree(forest.riverX(600),600),true);
});
