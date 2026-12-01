// Transient feedback and oscillator/noise audio. No files, downloads or audio before a gesture.
import { createRandom } from './random.js';
export function createEffects(seed = 5) {
 const random = createRandom(seed);
 const particles = [];
 let audio = null, master = null, noise = null, muted = false, shake = 0, crackle = 0;
 function unlock() {
  if (!audio) {
   const Audio = window.AudioContext || window.webkitAudioContext;
   if (!Audio) return;
   audio = new Audio(); master = audio.createGain(); master.gain.value = muted ? 0 : 0.24; master.connect(audio.destination);
   noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
   const data = noise.getChannelData(0);
   for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
  }
  if (audio.state === 'suspended') audio.resume().catch(() => {});
 }
 function tone(freq, end, duration, volume, type = 'sine', delay = 0) {
  if (!audio || audio.state !== 'running') return;
  const now = audio.currentTime + delay, source = audio.createOscillator(), gain = audio.createGain();
  source.type = type; source.frequency.setValueAtTime(freq, now); source.frequency.exponentialRampToValueAtTime(Math.max(10,end), now + duration);
  gain.gain.setValueAtTime(0.001,now); gain.gain.exponentialRampToValueAtTime(volume,now + 0.008); gain.gain.exponentialRampToValueAtTime(0.001,now + duration);
  source.connect(gain); gain.connect(master); source.start(now); source.stop(now + duration + 0.02);
  source.onended = () => { source.disconnect(); gain.disconnect(); };
 }
 function rustle(duration, volume, frequency) {
  if (!audio || audio.state !== 'running') return;
  const now = audio.currentTime, source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
  source.buffer = noise; filter.type = 'lowpass'; filter.frequency.value = frequency;
  gain.gain.setValueAtTime(volume,now); gain.gain.exponentialRampToValueAtTime(0.001,now + duration);
  source.connect(filter); filter.connect(gain); gain.connect(master); source.start(now, random() * 0.5); source.stop(now + duration);
  source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
 }
 function play(event) {
  const colors = { chop:'#c99859', pickup:'#f8cd78', build:'#dfbc83', bite:'#be5544', hit:'#eee0b8', eat:'#b1b568', fuel:'#ffb84e' };
  if (event.type !== 'growl') {
   for(let i=0;i<12;i++) {
    if (particles.length >= 220) particles.shift();
    const angle = random() * Math.PI * 2, speed = 20 + random() * 80;
    particles.push({x:event.x,y:event.y-12,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-35,life:0.4+random()*0.5,max:0.9,color:colors[event.type] || '#e5c888',size:2+random()*3});
   }
  }
  if(event.type==='chop') { tone(160,65,0.1,0.38,'triangle'); rustle(0.07,0.2,1200); }
  if(event.type==='pickup' || event.type==='build') { tone(480,620,0.16,0.2); tone(720,960,0.28,0.15,'sine',0.09); }
  if(event.type==='eat') tone(350,170,0.11,0.18,'triangle');
  if(event.type==='bite') { shake = 0.22; tone(95,34,0.2,0.5,'triangle'); rustle(0.16,0.3,600); }
  if(event.type==='hit') { tone(570,180,0.2,0.18,'sawtooth'); rustle(0.08,0.16,1600); }
  if(event.type==='growl') { tone(78,45,0.65,0.16,'sawtooth'); tone(83,49,0.6,0.12,'triangle'); }
 }
 function update(dt, nearFire = false) {
  shake = Math.max(0,shake-dt);
  for(let i=particles.length-1;i>=0;i--) {
   const p=particles[i]; p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=85*dt;
   if(p.life<=0) particles.splice(i,1);
  }
  crackle-=dt;
  if(nearFire && crackle<=0) { rustle(0.035+random()*0.05,0.06,900); crackle=0.12+random()*0.4; }
 }
 return { particles, get shake(){return shake;}, get muted(){return muted;}, update, play, unlock,
  toggle(){muted=!muted;if(master) master.gain.value=muted?0:0.24;},
  quiet(){ if(audio && audio.state==='running') audio.suspend().catch(()=>{}); }
 };
}
