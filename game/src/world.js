// Survival rules: seeded terrain, construction, food, time, wildlife and rescue.
import { DAY, NIGHT, PLAYER_SPEED, FIRE_RADIUS, RECIPES, BUILD_RADIUS, BUILD_NAMES, RESOURCE } from './config.js';
import { distance, clamp } from './random.js';
export function createWorld(random) {
 // roast is the total cooked stock; roastMeat is its meat subset. The rest is berry.
 const world = { random, time:0, day:1, days:0, stock:{wood:0,stone:0,berry:0,fibre:0,meat:0,roast:0,roastMeat:0}, resources:[], buildings:[], wolves:[], boars:[], events:[], gathered:0, built:0, defeated:0, hunted:0, won:false, deathCause:null, selected:null, spawn:3, boarSpawn:18, message:'Gather supplies. Survive 7 nights, then light a signal pyre.', messageTime:8, player:{x:640,y:390,health:100,hunger:100,invulnerable:0,cooldown:0,swing:0,facing:0,moving:false} };
 const anchors = [['wood',435,330],['stone',710,260],['berry',555,475],['fibre',770,500],['wood',940,240],['berry',325,440],['stone',1020,530],['fibre',400,530]];
 for(const [kind,x,y] of anchors) addResource(world,kind,x,y);
 for(let i=0;i<56;i++) {
  const x=100+random()*1080,y=160+random()*400,kind=['wood','wood','stone','berry','fibre'][i%5];
  if(Math.hypot(x-640,y-390)<100 || Math.hypot(x-820,y-380)<130) continue;
  if(world.resources.some(r=>Math.hypot(r.x-x,r.y-y)<74)) continue;
  addResource(world,kind,x,y);
 }
 return world;
}
export function addResource(world,kind,x,y) {
 const data=RESOURCE[kind];
 const resource={kind,x,y,hits:0,maxHits:data.hits,radius:data.radius,regrow:0,variant:world.random()};
 world.resources.push(resource); return resource;
}
export function dayPhase(world) { return world.time % (DAY+NIGHT); }
export function nightAmount(world) {
 const phase=dayPhase(world);
 if(phase<55) return 0;
 if(phase<80) return (phase-55)/25;
 if(phase<112) return 1;
 return (120-phase)/8;
}
export function lightRadius(fire) { return fire.fuel>0 ? FIRE_RADIUS*(0.65+0.35*Math.min(1,fire.fuel/22)) : 0; }
export function isLit(world,x,y,margin=0) {
 return world.buildings.some(b=>b.kind==='fire' && b.fuel>0 && Math.hypot(b.x-x,b.y-y)<lightRadius(b)+margin);
}
function event(world,type,x,y) { world.events.push({type,x,y}); }
export function tell(world,message) { world.message=message; world.messageTime=3.5; }
export function deathMessage(world) { return world.deathCause==='wolves'?'The wolves took you.':world.deathCause==='boar'?'The boar took you.':world.deathCause==='hunger'?'Hunger won.':'The last ember fades.'; }
export function canBuild(world,kind,x,y) {
 const recipe=RECIPES[kind]; if(!recipe || world.won || world.player.health<=0 || !Number.isFinite(x) || !Number.isFinite(y)) return false;
 const radius=BUILD_RADIUS[kind];
 if(x<80+radius || x>1200-radius || y<155+radius || y>580-radius) return false;
 if(distance(world.player,{x,y})>115) return false;
 if(Object.entries(recipe).some(([key,cost])=>world.stock[key]<cost)) return false;
 if(world.buildings.some(b=>distance(b,{x,y})<BUILD_RADIUS[b.kind]+radius+8)) return false;
 if(world.resources.some(r=>r.regrow===0 && distance(r,{x,y})<r.radius+radius+8)) return false;
 return true;
}
export function placementTarget(world,pointer) {
 const p=world.player, dx=pointer.x-p.x,dy=pointer.y-p.y, length=Math.hypot(dx,dy), scale=length>98?98/length:1;
 return {x:p.x+dx*scale,y:p.y+dy*scale};
}
function driveCreaturesFromLight(world) {
 // Check the union of all firelight so building or relighting cannot enclose wildlife.
 for(const creature of [...world.wolves,...world.boars]) {
  if(!isLit(world,creature.x,creature.y,16)) continue;
  let best=null,bestDistance=Infinity;
  for(let y=140;y<=580;y+=20) for(let x=40;x<=1240;x+=20) {
   const d=Math.hypot(x-creature.x,y-creature.y);
   if(d<bestDistance && !isLit(world,x,y,18)) {best={x,y};bestDistance=d;}
  }
  if(best) {creature.x=best.x;creature.y=best.y;creature.retreat=0.7;creature.charge=0;}
  else if(world.wolves.includes(creature)) {world.wolves.splice(world.wolves.indexOf(creature),1);world.defeated++;}
  else world.boars.splice(world.boars.indexOf(creature),1);
 }
}
export function placeBuilding(world,kind,x,y) {
 if(!canBuild(world,kind,x,y)) { tell(world,'Need stock, open ground and a spot within reach.'); return false; }
 for(const [key,cost] of Object.entries(RECIPES[kind])) world.stock[key]-=cost;
 world.buildings.push({kind,x,y,fuel:kind==='fire'?105:0,lit:false}); world.built++; world.selected=null;
 if(kind==='fire') driveCreaturesFromLight(world);
 const hint=kind==='fire'?'F feeds the ember; C cooks food.':kind==='shelter'?'Stand beneath the roof to heal.':kind==='pyre'?'Survive 7 nights, then F nearby to signal rescue.':'One creature. One sharp lesson.';
 event(world,'build',x,y); tell(world,BUILD_NAMES[kind]+' built. '+hint);
 return true;
}
export function harvest(world,resource) {
 const p=world.player;
 if(!resource || resource.regrow>0 || distance(p,resource)>87 || p.cooldown>0) return false;
 p.cooldown=0.38; p.swing=0.23; p.facing=Math.atan2(resource.y-p.y,resource.x-p.x); resource.hits++;
 event(world,'chop',resource.x,resource.y);
 if(resource.hits>=resource.maxHits) {
  const amount=RESOURCE[resource.kind].yield;
  world.stock[resource.kind]+=amount; world.gathered+=amount;
  resource.regrow=RESOURCE[resource.kind].regrow;
  event(world,'pickup',resource.x,resource.y);
  tell(world,'+'+amount+' '+({wood:'wood',stone:'stone',berry:'berries',fibre:'fibre'}[resource.kind]));
 }
 return true;
}
export function eatBerry(world) {
 if(world.stock.berry<=0) { tell(world,'Find a berry bush first.'); return false; }
 world.stock.berry--;
 if(world.player.hunger>=95) world.player.health=clamp(world.player.health+9,0,100);
 world.player.hunger=clamp(world.player.hunger+28,0,100);
 event(world,'eat',world.player.x,world.player.y); tell(world,'Sweet berries. +28 hunger; eating full restores health.'); return true;
}
export function eatFood(world) {
 if(world.player.health<=0 || world.won) return false;
 if(world.stock.roast<=0) return eatBerry(world);
 const meat=world.stock.roastMeat>0;
 world.stock.roast--; if(meat) world.stock.roastMeat--;
 world.player.hunger=clamp(world.player.hunger+(meat?60:45),0,100);
 if(meat) world.player.health=clamp(world.player.health+8,0,100);
 event(world,'eat',world.player.x,world.player.y);
 tell(world,meat?'Roast meat. +60 hunger, +8 health.':'Roast berries. +45 hunger.'); return true;
}
export function cookFood(world) {
 if(world.player.health<=0 || world.won) return false;
 const fire=world.buildings.find(b=>b.kind==='fire' && b.fuel>0 && distance(b,world.player)<=92);
 if(!fire) {tell(world,'C: stand near a lit campfire to cook.');return false;}
 const kind=world.stock.meat>0?'meat':world.stock.berry>0?'berry':null;
 if(!kind) {tell(world,'Bring raw meat or berries to the fire.');return false;}
 world.stock[kind]--;world.stock.roast++;if(kind==='meat')world.stock.roastMeat++;
 event(world,'fuel',fire.x,fire.y);
 tell(world,kind==='meat'?'Roast meat ready. E: +60 hunger, +8 health.':'Roast berries ready. E: +45 hunger.');return true;
}
export function lightPyre(world,pyre) {
 if(world.won || world.player.health<=0 || !world.buildings.includes(pyre) || pyre.kind!=='pyre' || distance(pyre,world.player)>92) return false;
 if(world.days<7) {tell(world,'Signal pyre: survive '+(7-world.days)+' more night'+(world.days===6?'':'s')+'.');return false;}
 pyre.lit=true;world.won=true;world.selected=null;
 event(world,'build',pyre.x,pyre.y);tell(world,'The signal fire burns — rescue is coming.');return true;
}
export function fuelFire(world) {
 if(world.player.health<=0 || world.won) return false;
 const nearby=world.buildings.filter(b=>(b.kind==='fire' || b.kind==='pyre') && distance(b,world.player)<=92).sort((a,b)=>distance(a,world.player)-distance(b,world.player));
 const closest=nearby[0];
 if(closest?.kind==='pyre') return lightPyre(world,closest);
 const fire=nearby.find(b=>b.kind==='fire' && b.fuel<140);
 if(!fire || world.stock.wood<1) { tell(world,'F: stand near a fire with wood, or a ready signal pyre.'); return false; }
 world.stock.wood--; fire.fuel=Math.min(140,fire.fuel+35); driveCreaturesFromLight(world);
 event(world,'fuel',fire.x,fire.y); tell(world,'The ember holds. +35 seconds of firelight.');return true;
}
function clearBody(world,x,y) {
 if(x<58 || x>1222 || y<145 || y>585) return false;
 return !world.resources.some(r=>r.regrow===0 && (r.kind==='wood' || r.kind==='stone') && Math.hypot(r.x-x,r.y-y)<r.radius+12);
}
function creatureMove(world,creature,dx,dy) {
 const x=clamp(creature.x+dx,35,1245),y=clamp(creature.y+dy,130,585);
 if(!isLit(world,x,y,12)) { creature.x=x; creature.y=y; return true; }
 return false;
}
function driveOffBoar(world,boar) {
 const index=world.boars.indexOf(boar);if(index<0)return;
 world.boars.splice(index,1);world.hunted++;world.stock.meat+=2;world.gathered+=2;
 event(world,'pickup',boar.x,boar.y);tell(world,'The boar fled. +2 raw meat. C cooks it at a lit fire.');
}
export function swingBranch(world,creature) {
 const p=world.player,boar=world.boars.includes(creature);
 if(!creature || (!boar && !world.wolves.includes(creature)) || distance(p,creature)>91 || p.cooldown>0) return false;
 p.cooldown=0.42; p.swing=0.25; p.hunger=Math.max(0,p.hunger-1.2); p.facing=Math.atan2(creature.y-p.y,creature.x-p.x);
 creature.hp--; creature.flash=0.2; creature.retreat=1.8;creature.charge=0;creature.windup=0;
 const dx=creature.x-p.x,dy=creature.y-p.y,len=Math.hypot(dx,dy)||1;
 creatureMove(world,creature,dx/len*36,dy/len*36); event(world,'hit',creature.x,creature.y);
 if(creature.hp<=0) {
  if(boar)driveOffBoar(world,creature);
  else {world.wolves.splice(world.wolves.indexOf(creature),1);world.defeated++;tell(world,'The wolf fled into the trees.');}
 }
 return true;
}
export function interact(world,pointer,nearest=false) {
 const p=world.player;
 if(world.selected==='pyre') {
  const pyre=world.buildings.find(b=>b.kind==='pyre' && distance(b,pointer)<55);
  if(pyre)return lightPyre(world,pyre);
 }
 const creature=[...world.wolves,...world.boars].filter(w=>distance(p,w)<=91 && (nearest || distance(w,pointer)<48)).sort((a,b)=>distance(a,p)-distance(b,p))[0];
 if(creature) return swingBranch(world,creature);
 const target=world.resources.filter(r=>r.regrow===0 && distance(p,r)<87 && (nearest || Math.hypot(r.x-pointer.x,r.y-30-pointer.y)<60 || distance(r,pointer)<42)).sort((a,b)=>distance(a,p)-distance(b,p))[0];
 if(target) return harvest(world,target);
 if(p.cooldown<=0 && !nearest) { p.swing=0.2; p.cooldown=0.4; p.facing=Math.atan2(pointer.y-p.y,pointer.x-p.x); }
 return false;
}
export function spawnWolf(world) {
 const edge=Math.floor(world.random()*4);
 const point=edge===0?{x:40,y:170+world.random()*380}:edge===1?{x:1240,y:170+world.random()*380}:edge===2?{x:100+world.random()*1080,y:140}:{x:100+world.random()*1080,y:582};
 if(isLit(world,point.x,point.y,18)) return;
 world.wolves.push({...point,hp:3,angle:world.random()*6.28,cooldown:1,flash:0,retreat:0,lunge:0,growl:4});
 event(world,'growl',point.x,point.y);
}
export function spawnBoar(world) {
 for(let i=0;i<20;i++) {
  const x=180+world.random()*920,y=190+world.random()*330;
  if(distance(world.player,{x,y})<135 || !clearBody(world,x,y) || isLit(world,x,y,18))continue;
  world.boars.push({x,y,hp:4,angle:world.random()*6.28,cooldown:1,flash:0,retreat:0,charge:0,chargeAngle:0,windup:0,wander:2});return;
 }
}
function springTrap(world,creature,boar=false) {
 const trap=world.buildings.find(b=>b.kind==='trap' && distance(b,creature)<32);
 if(!trap)return false;
 world.buildings.splice(world.buildings.indexOf(trap),1);creature.hp-=boar?4:3;event(world,'hit',creature.x,creature.y);
 if(creature.hp>0)return false;
 if(boar)driveOffBoar(world,creature);
 else {world.wolves.splice(world.wolves.indexOf(creature),1);world.defeated++;tell(world,'A spike trap drove a wolf away.');}
 return true;
}
function hurtPlayer(world,damage,cause) {
 const p=world.player;p.health=Math.max(0,p.health-damage);p.invulnerable=1.05;
 if(p.health<=0)world.deathCause=cause;
 event(world,'bite',p.x,p.y);
}
function stepBoars(world,dt) {
 const p=world.player,night=dayPhase(world)>=DAY;
 world.boarSpawn-=dt;
 if(!night && world.boarSpawn<=0 && world.boars.length<2) {spawnBoar(world);world.boarSpawn=40;}
 for(const boar of [...world.boars]) {
  boar.cooldown=Math.max(0,boar.cooldown-dt);boar.flash=Math.max(0,boar.flash-dt);boar.retreat=Math.max(0,boar.retreat-dt);boar.wander-=dt;
  if(springTrap(world,boar,true))continue;
  const dx=p.x-boar.x,dy=p.y-boar.y,len=Math.hypot(dx,dy)||1;
  if(night) {
   creatureMove(world,boar,(boar.x<640?-85:85)*dt,0);
   if(boar.x<45 || boar.x>1235)world.boars.splice(world.boars.indexOf(boar),1);
   continue;
  }
  if(boar.retreat>0) {boar.charge=0;boar.windup=0;boar.angle=Math.atan2(-dy,-dx);creatureMove(world,boar,-dx/len*100*dt,-dy/len*100*dt);}
  else if(boar.charge>0) {
   boar.charge=Math.max(0,boar.charge-dt);boar.angle=boar.chargeAngle;
   if(!creatureMove(world,boar,Math.cos(boar.angle)*190*dt,Math.sin(boar.angle)*190*dt)) {boar.charge=0;boar.retreat=0.7;}
  } else if(boar.windup>0) {
   boar.windup=Math.max(0,boar.windup-dt);
   if(boar.windup===0){boar.charge=0.75;boar.cooldown=2.6;}
  } else if(len<145 && boar.cooldown<=0 && !isLit(world,p.x,p.y)) {
   boar.chargeAngle=Math.atan2(dy,dx);boar.angle=boar.chargeAngle;boar.windup=0.45;
  } else {
   if(boar.wander<=0){boar.angle+=world.random()*2-1;boar.wander=2+world.random()*2;}
   if(!creatureMove(world,boar,Math.cos(boar.angle)*36*dt,Math.sin(boar.angle)*36*dt))boar.angle+=Math.PI;
  }
  if(springTrap(world,boar,true))continue;
  if(distance(boar,p)<33 && boar.charge>0 && p.invulnerable<=0 && !isLit(world,p.x,p.y)) {
   hurtPlayer(world,12,'boar');boar.retreat=1;boar.charge=0;
   if(p.health<=0)return;
  }
 }
}
function stepWolves(world,dt) {
 const p=world.player,phase=dayPhase(world),night=phase>=DAY;
 world.spawn-=dt;
 if(night && world.spawn<=0 && world.wolves.length<Math.min(8,2+world.day)) { spawnWolf(world); world.spawn=Math.max(4,10-world.day); }
 for(const wolf of [...world.wolves]) {
  wolf.cooldown=Math.max(0,wolf.cooldown-dt); wolf.flash=Math.max(0,wolf.flash-dt); wolf.retreat=Math.max(0,wolf.retreat-dt); wolf.lunge=Math.max(0,wolf.lunge-dt);wolf.growl=Math.max(0,(wolf.growl||0)-dt);
  const dx=p.x-wolf.x,dy=p.y-wolf.y,len=Math.hypot(dx,dy)||1;
  wolf.angle=Math.atan2(dy,dx);
  if(!night) {
   const toward=wolf.x<640?-1:1;
   creatureMove(world,wolf,toward*100*dt,-15*dt);
   if(wolf.x<45 || wolf.x>1235) world.wolves.splice(world.wolves.indexOf(wolf),1);
   continue;
  }
  const fire=world.buildings.find(b=>b.kind==='fire' && b.fuel>0 && distance(b,wolf)<lightRadius(b)+48);
  if(fire) {
   const angle=Math.atan2(wolf.y-fire.y,wolf.x-fire.x)+dt*0.42;
   const radius=Math.max(lightRadius(fire)+16,distance(fire,wolf));
   creatureMove(world,wolf,(fire.x+Math.cos(angle)*radius-wolf.x)*Math.min(1,dt*6),(fire.y+Math.sin(angle)*radius-wolf.y)*Math.min(1,dt*6));
   if(wolf.growl<=0) {event(world,'growl',wolf.x,wolf.y);wolf.growl=5+world.random()*5;}
  } else {
   const direction=wolf.retreat>0?-1:1;
   if(len<155 && wolf.cooldown<=0 && wolf.lunge<=0) {wolf.lunge=0.35;wolf.cooldown=1.65;}
   const speed=wolf.lunge>0?240:61+world.day*4;
   creatureMove(world,wolf,dx/len*speed*dt*direction,dy/len*speed*dt*direction);
  }
  if(springTrap(world,wolf))continue;
  if(distance(wolf,p)<31 && p.invulnerable<=0 && wolf.retreat<=0 && !isLit(world,p.x,p.y)) {
   hurtPlayer(world,17,'wolves');wolf.retreat=0.65;
   const nx=p.x+dx/len*16,ny=p.y+dy/len*16;
   if(clearBody(world,nx,ny)){p.x=nx;p.y=ny;}
   if(p.health<=0)return;
  }
 }
}
export function stepWorld(world,dt,movement={x:0,y:0}) {
 if(world.player.health<=0 || world.won) return;
 const p=world.player;
 world.time+=dt; world.days=Math.floor((world.time+0.000001)/(DAY+NIGHT)); world.day=world.days+1;
 world.messageTime=Math.max(0,world.messageTime-dt);
 p.cooldown=Math.max(0,p.cooldown-dt);p.swing=Math.max(0,p.swing-dt);p.invulnerable=Math.max(0,p.invulnerable-dt);
 p.moving=!!(movement.x || movement.y);
 const running=p.moving && movement.run && p.hunger>0;
 const speed=PLAYER_SPEED*(running?1.5:1)*dt;
 const nx=p.x+(movement.x||0)*speed,ny=p.y+(movement.y||0)*speed;
 if(clearBody(world,nx,p.y)) p.x=nx;
 if(clearBody(world,p.x,ny)) p.y=ny;
 if(p.moving) p.facing=Math.atan2(movement.y,movement.x);
 p.hunger=Math.max(0,p.hunger-dt*(0.44+(running?0.35:0)));
 if(p.hunger===0) {
  p.health=Math.max(0,p.health-dt*3.2);
  if(p.health<=0){world.deathCause='hunger';return;}
 } else if(world.buildings.some(b=>b.kind==='shelter' && distance(p,b)<39)) p.health=Math.min(100,p.health+dt*2.4);
 for(const b of world.buildings) if(b.kind==='fire') b.fuel=Math.max(0,b.fuel-dt);
 for(const r of world.resources) if(r.regrow>0) {r.regrow=Math.max(0,r.regrow-dt);if(r.regrow===0)r.hits=0;}
 stepWolves(world,dt);
 if(p.health>0)stepBoars(world,dt);
}
