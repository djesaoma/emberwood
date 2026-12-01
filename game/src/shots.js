// Frozen scenes drawn by the real renderer; each seed retains the same terrain and props.
import { placeBuilding, addResource } from './world.js';
export function stageShot(name,world) {
 const scene=['start','play','build','end'].includes(name)?name:'start';
 if(scene==='start') {
  world.time=0;world.day=1;world.days=0;world.gathered=0;world.built=0;world.defeated=0;world.hunted=0;
  world.stock={wood:0,stone:0,berry:0,fibre:0,meat:0,roast:0,roastMeat:0};
  world.buildings=[];world.wolves=[];world.boars=[];world.events=[];world.won=false;world.deathCause=null;
  Object.assign(world.player,{x:640,y:390,health:100,hunger:100,cooldown:0,invulnerable:0,swing:0,moving:false});
  world.message='Dawn in the clearing · a new ember, a new beginning';world.messageTime=99;world.selected=null;
  return 'title';
 }
 const sites=scene==='play'?[{kind:'fire',x:825,y:365}]:[{kind:'fire',x:825,y:410},{kind:'shelter',x:991,y:326},{kind:'trap',x:1020,y:505},{kind:'pyre',x:1080,y:415}];
 world.resources=world.resources.filter(r=>!sites.some(b=>Math.hypot(r.x-b.x,r.y-b.y)<100) && !(r.x>610 && r.x<860 && r.y>225 && r.y<460));
 world.stock=scene==='play'?{wood:17,stone:9,berry:5,fibre:4,meat:2,roast:2,roastMeat:1}:{wood:44,stone:22,berry:8,fibre:12,meat:2,roast:2,roastMeat:1};
 world.gathered=scene==='play'?45:102;
 for(const b of sites) {
  world.player.x=b.x;world.player.y=b.y;placeBuilding(world,b.kind,b.x,b.y);
 }
 world.player.x=883;world.player.y=450;world.player.health=94;world.player.hunger=78;world.player.facing=-1;
 world.time=scene==='play'?32:scene==='build'?313:340;
 world.days=scene==='play'?0:2;world.day=world.days+1;
 world.wolves=[{x:1148,y:530,hp:3,angle:2.8,cooldown:1,flash:0,retreat:0,lunge:0}];
 world.boars=[];world.won=false;world.deathCause=null;
 if(scene==='play') {
  const pine=addResource(world,'wood',795,315);pine.hits=2;
  world.player.x=746;world.player.y=335;world.player.swing=0.22;world.player.facing=-0.38;
  world.boars.push({x:658,y:335,hp:4,angle:0,cooldown:1,flash:0,retreat:0,charge:0,chargeAngle:0,windup:0.3,wander:2});
  world.events.push({type:'chop',x:795,y:310});world.wolves[0].y=424;
  world.message='';
 } else if(scene==='build') {
  world.buildings.find(b=>b.kind==='fire').fuel=10;
  world.message='Night 3 / 7 · feed the ember, prepare the signal pyre.';
 } else {
  world.player.x=1000;world.player.y=520;world.player.health=0;world.player.hunger=9;world.defeated=4;world.deathCause='wolves';
  world.buildings.find(b=>b.kind==='fire').fuel=0;
  world.wolves=[{x:1040,y:502,hp:3,angle:2.8,cooldown:1,flash:0,retreat:0,lunge:0},{x:948,y:544,hp:3,angle:-2,cooldown:1,flash:0,retreat:0,lunge:0},{x:877,y:228,hp:3,angle:2,cooldown:1,flash:0,retreat:0,lunge:0}];
  world.message='The wolves took you.';
 }
 world.messageTime=scene==='play'?0:99;world.selected=null;
 return scene==='end'?'over':'play';
}
