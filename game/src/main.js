// One fixed-step loop. Shot mode paints twice and never starts simulation.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createInput } from './input.js';
import { createWorld, stepWorld, interact, eatFood, cookFood, fuelFire, placeBuilding, placementTarget, tell, deathMessage } from './world.js';
import { createRenderer } from './render.js';
import { createEffects } from './effects.js';
import { stageShot } from './shots.js';
const params=new URLSearchParams(window.location.search);
const parsed=Number.parseInt(params.get('seed') || '',10);
const seed=Number.isFinite(parsed)?parsed:Math.floor(Math.random()*4294967296);
const canvas=document.getElementById('game'),status=document.getElementById('status');
const renderer=createRenderer(canvas),effects=createEffects(seed+913);
let world=createWorld(createRandom(seed)),screen='title',best=0,run=0;
try {best=Math.max(0,Number.parseInt(localStorage.getItem('emberwood.days')||'0',10)||0);} catch { /* Private/offline storage can be unavailable. */ }
function announce(message) {status.textContent=message;}
function drainEvents() {for(const event of world.events)effects.play(event);world.events.length=0;}
const shot=params.get('shot');
if(shot) {
 screen=stageShot(shot,world);best=Math.max(best,world.days);drainEvents();
 let painted=0;
 function paintShot(){renderer.draw(world,screen,best,effects);if(++painted<2)requestAnimationFrame(paintShot);else {window.__shotReady=true;announce('Emberwood '+shot+' scene ready.');}}
 requestAnimationFrame(paintShot);
} else {
 stageShot('start',world);world.events.length=0;
 const input=createInput(canvas);
 let accumulator=0,last=performance.now();
 function startGame() {
  world=createWorld(createRandom(seed+run++));screen='play';accumulator=0;effects.particles.length=0;effects.unlock();
  announce('Gather supplies, hunt boars and cook at a fire. Survive 7 nights, then light a signal pyre.');
 }
 function pause() {screen='paused';accumulator=0;effects.quiet();announce('Paused. P or Escape to resume.');}
 function resume() {screen='play';accumulator=0;effects.unlock();announce('Back in the clearing.');}
 function clickAction() {
  const p=input.pointer;
  if(p.y>=617) {
   if(p.x>=458 && p.x<1098) world.selected=['fire','shelter','trap','pyre'][Math.floor((p.x-458)/160)];
   else if(p.x>=1114) eatFood(world);
   return;
  }
  if(world.selected) {
   if(world.selected==='pyre' && world.buildings.some(b=>b.kind==='pyre' && Math.hypot(b.x-p.x,b.y-p.y)<55))interact(world,p);
   else {const spot=placementTarget(world,p);placeBuilding(world,world.selected,spot.x,spot.y);}
  } else interact(world,p);
 }
 function actions() {
  for(const action of input.take()) {
   if(action==='Blur') {if(screen==='play')pause();continue;}
   if(action==='KeyM'){effects.toggle();continue;}
   if(action!=='Click' && action!=='Enter' && action!=='Space' && screen!=='play' && screen!=='paused')continue;
   if(['title','over','won'].includes(screen) && ['Click','Enter','Space'].includes(action)){effects.unlock();startGame();continue;}
   if(screen==='paused') {if(['KeyP','Escape','Enter','Space','Click'].includes(action))resume();continue;}
   if(screen!=='play')continue;
   effects.unlock();
   if(action==='Escape' && world.selected){world.selected=null;tell(world,'Build cancelled.');}
   else if(action==='KeyP' || action==='Escape')pause();
   else if(action==='KeyE')eatFood(world);
   else if(action==='KeyC')cookFood(world);
   else if(action==='KeyF')fuelFire(world);
   else if(['Digit1','Digit2','Digit3','Digit4'].includes(action)){
    world.selected=['fire','shelter','trap','pyre'][Number(action.slice(-1))-1];tell(world,world.selected==='pyre'?'Aim to build; click an existing pyre to light it after 7 nights.':'Aim nearby, click to build. Esc cancels.');
   } else if(action==='Click')clickAction();
   else if(action==='KeyG' && !world.selected)interact(world,world.player,true);
   if(world.won){finishGame(true);break;}
  }
 }
 function finishGame(won=false) {
  screen=won?'won':'over';best=Math.max(best,world.days);effects.quiet();
  if(!won) {world.deathCause=world.deathCause || 'unknown';tell(world,deathMessage(world));}
  try {localStorage.setItem('emberwood.days',String(best));} catch { /* Best score still lasts this visit. */ }
  announce((won?'The signal fire burns — rescue is coming.':deathMessage(world))+' '+world.days+' days survived, '+world.gathered+' gathered, '+world.built+' built, '+world.defeated+' wolves driven off.');
 }
 function frame(now) {
  requestAnimationFrame(frame);
  const elapsed=Math.min(0.25,Math.max(0,(now-last)/1000));last=now;actions();
  if(screen==='play') {
   accumulator+=elapsed;
   while(accumulator>=STEP && screen==='play') {
    const movement=input.movement();stepWorld(world,STEP,movement);
    if(world.player.health<=0)finishGame();
    else if(world.won)finishGame(true);
    else if(!world.selected && (movement.gather || (input.pointer.held && input.pointer.y<566))) interact(world,input.pointer,movement.gather);
    drainEvents();effects.update(STEP,world.buildings.some(b=>b.kind==='fire' && b.fuel>0 && Math.hypot(b.x-world.player.x,b.y-world.player.y)<180));
    accumulator-=STEP;
   }
  } else accumulator=0;
  renderer.draw(world,screen,best,effects,input.pointer);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden && screen==='play')pause();});
 announce('Emberwood. Enter or click to tend the last ember.');requestAnimationFrame(frame);
}
