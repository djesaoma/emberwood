// Original canvas painting: forest, forager, wildlife, structures, light and carved-wood HUD.
import { FIELD, FONT, BUILD_NAMES, BUILD_RADIUS, RECIPES } from './config.js';
import { createRandom, distance } from './random.js';
import { dayPhase, nightAmount, lightRadius, canBuild, placementTarget, deathMessage } from './world.js';
export function createRenderer(canvas) {
 const c=canvas.getContext('2d');
 const shade=document.createElement('canvas');shade.width=1280;shade.height=720;
 const s=shade.getContext('2d');
 const terrain=document.createElement('canvas');terrain.width=1280;terrain.height=720;
 let view={scale:1,x:0,y:0};
 const cream='#f4e6bd', gold='#e8b862', muted='#b9c5a0';
 function ellipse(x,y,rx,ry,color,ctx=c) {ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
 function line(points,color,width=2,ctx=c) {ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
 function poly(points,color,ctx=c) {ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
 function text(value,x,y,size=18,color=cream,align='left') {c.font=`${size}px ${FONT}`;c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(value,x,y);}
 function tracked(value,x,y,size=14,color=muted,gap=2) {c.font=`${size}px ${FONT}`;c.fillStyle=color;c.textAlign='left';for(const letter of value){c.fillText(letter,x,y);x+=c.measureText(letter).width+gap;}}
 function panel(x,y,w,h,alpha=0.96) {
  c.save();c.globalAlpha=alpha;
  poly([[x+10,y],[x+w-10,y],[x+w,y+10],[x+w,y+h-10],[x+w-10,y+h],[x+10,y+h],[x,y+h-10],[x,y+10]],'#142a23');
  line([[x+12,y+4],[x+w-12,y+4],[x+w-4,y+12],[x+w-4,y+h-12],[x+w-12,y+h-4],[x+12,y+h-4],[x+4,y+h-12],[x+4,y+12],[x+12,y+4]],'#8b8050',1);
  line([[x+17,y+9],[x+w-17,y+9]],'#455c42',1);
  for(const xx of [x+13,x+w-13]) for(const yy of [y+14,y+h-14]) {ellipse(xx,yy,2,2,gold);}
  c.restore();
 }
 function pine(x,y,scale=1,variant=0,ctx=c) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ellipse(4,5,43,15,'#12291f55',ctx);
  poly([[-6,4],[7,4],[4,-72],[-3,-74]],'#70513a',ctx);
  line([[0,0],[0,-67]],'#b08b53',2,ctx);
  const colors=['#173e31','#20533b','#2d6343','#3d7650'];
  for(let layer=0;layer<4;layer++) {
   const base=-14-layer*19,w=40-layer*7,tip=base-51+layer*3;
   poly([[-w-4,base],[-w+8,base-13],[-w+3,base-11],[-12,tip+18],[0,tip],[15,tip+24],[w-6,base-14],[w+3,base-6],[w,base+2],[12,base-3],[2,base+6],[-15,base]],colors[layer],ctx);
   line([[-w+11,base-3],[-10,base-13],[-2,tip+12]],'#7d9a5c44',2,ctx);
   line([[4,tip+20],[13,base-12],[w-6,base-4]],'#112c2966',2,ctx);
   for(let i=0;i<4;i++){const xx=-w+15+i*(w*2-25)/4;line([[xx,base-4],[xx+6,base-7]],'#b2b27333',1,ctx);}
  }
  if(variant>0.6) ellipse(-8,-78,3,2,'#b6ad58',ctx);
  ctx.restore();
 }
 function paintTerrain() {
  const t=terrain.getContext('2d'),random=createRandom(89471);
  t.fillStyle='#244b35';t.fillRect(0,0,1280,720);
  const clearing=t.createRadialGradient(660,370,70,640,370,680);
  clearing.addColorStop(0,'#65804c');clearing.addColorStop(0.53,'#45683e');clearing.addColorStop(1,'#142f29');t.fillStyle=clearing;t.fillRect(0,0,1280,720);
  for(let i=0;i<750;i++) {const x=random()*1280,y=random()*720;ellipse(x,y,8+random()*32,3+random()*10,['#c3b06b0b','#162f2314','#81935615'][i%3],t);}
  t.strokeStyle='#ae99622a';t.lineWidth=62;t.lineCap='round';t.beginPath();t.moveTo(790,720);t.bezierCurveTo(700,510,980,490,830,360);t.bezierCurveTo(730,250,480,450,300,360);t.bezierCurveTo(170,300,190,200,180,110);t.stroke();
  t.strokeStyle='#e1c9840c';t.lineWidth=35;t.stroke();
  for(let i=0;i<1800;i++) {
   const x=random()*1280,y=110+random()*610,h=3+random()*8;
   const color=['#a1aa6544','#183c2b88','#65895488','#bac08033'][i%4];
   line([[x-3,y],[x-1,y-h],[x+1,y],[x+5,y-h*0.7]],color,1,t);
   if(i%25===0) {ellipse(x,y-5,2,2,'#e4d18c88',t);ellipse(x+4,y-2,1.4,1.4,'#e4d18c66',t);}
  }
  for(let i=0;i<100;i++) {
   const x=random()*1280,y=random()*720;
   if(x<85 || x>1200 || y<126 || y>655) pine(x,y,0.9+random()*0.6,random(),t);
  }
  for(let i=0;i<33;i++){const x=random()*1280,y=120+random()*520;if(x>110 && x<1170)continue;line([[x,y],[x-8,y-15],[x,y-5],[x+12,y-17]],'#6c8951',2,t);}
  for(let i=0;i<24;i++){const x=90+random()*1100,y=160+random()*400;ellipse(x,y,2+random()*3,1.5,'#d3bb6b66',t);}
 }
 function drawResource(r) {
  if(r.regrow>0) {
   if(r.kind==='wood'){ellipse(r.x,r.y,12,7,'#584d30');ellipse(r.x,r.y-3,11,6,'#a48b53');ellipse(r.x,r.y-3,6,3,'#665b36');}
   else if(r.kind==='berry'){ellipse(r.x,r.y,23,10,'#2f5336');line([[r.x-12,r.y],[r.x,r.y-19],[r.x+12,r.y]],'#74855a',2);}
   return;
  }
  const x=r.x,y=r.y;
  if(r.kind==='wood') pine(x,y,0.88+r.variant*0.22,r.variant);
  if(r.kind==='stone') {
   ellipse(x+4,y+6,31,12,'#152d2666');
   poly([[x-28,y],[x-20,y-25],[x+1,y-37],[x+25,y-21],[x+28,y-1],[x+7,y+9]],'#7c8982');
   poly([[x-20,y-25],[x+1,y-37],[x+25,y-21],[x+5,y-17]],'#b3b4a0');
   poly([[x+5,y-17],[x+25,y-21],[x+28,y-1],[x+7,y+9]],'#586e6b');
   line([[x-14,y-16],[x-3,y-19],[x+2,y-10]],'#d0c9aa77',2);
  }
  if(r.kind==='berry') {
   ellipse(x,y+2,29,12,'#18372b66');
   for(let i=0;i<7;i++){const a=i*2.4;ellipse(x+Math.cos(a)*16,y-12+Math.sin(a)*8,14,11,i%2?'#466b3c':'#62804a');}
   for(let i=0;i<9;i++){const a=i*2.4,xx=x+Math.cos(a)*20,yy=y-12+Math.sin(a)*10;ellipse(xx,yy,3.8,4.2,'#b04d3a');ellipse(xx-1,yy-1.3,1.3,1.2,'#f2b38a');}
  }
  if(r.kind==='fibre') {
   ellipse(x,y+3,24,7,'#1e3a2866');
   for(let i=0;i<9;i++){const a=(i-4)*0.2,xx=x+Math.sin(a)*24,yy=y-20-Math.cos(a)*10;line([[x+(i-4)*2,y],[xx,yy]],i%2?'#b3a269':'#d0b777',2);line([[xx,yy+7],[xx-3,yy+2],[xx,yy+4],[xx+4,yy-1]],'#d1bd83',2);}
  }
 }
 function drawFire(b,time,ghost=false) {
  const x=b.x,y=b.y;
  ellipse(x,y,37,19,'#25332688');ellipse(x,y,29,14,'#5a4931');
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2;ellipse(x+Math.cos(a)*31,y+Math.sin(a)*14,7,5,i%2?'#8e9580':'#68766d');}
  line([[x-19,y-6],[x+17,y+6]],'#a47645',9);line([[x-16,y+6],[x+18,y-8]],'#6a4b30',8);
  if(b.fuel>0 || ghost){
   const heat=Math.min(1,b.fuel/60),scale=0.45+0.55*heat;
   c.save();c.translate(x,y);c.scale(scale,scale);c.translate(-x,-y);c.globalAlpha=0.5+0.5*heat;
   const glow=c.createRadialGradient(x,y-10,1,x,y-10,60);glow.addColorStop(0,'#ffb74a66');glow.addColorStop(1,'#ffb74a00');c.fillStyle=glow;c.fillRect(x-60,y-70,120,120);
   const flicker=Math.sin(time*9)*4;
   poly([[x-14,y-6],[x-17,y-22],[x-7,y-39],[x-6,y-25],[x+3,y-58-flicker],[x+14,y-32],[x+11,y-21],[x+20,y-18],[x+11,y-1],[x,y+3]],'#de6731');
   poly([[x-10,y-8],[x-3,y-24],[x+4,y-42-flicker],[x+10,y-20],[x+13,y-8],[x,y+1]],'#ffbf4f');
   poly([[x-5,y-7],[x+1,y-25],[x+8,y-7],[x+1,y-2]],'#fff0ac');
   for(let i=0;i<7;i++){const age=(time*0.45+i*0.143)%1;ellipse(x+Math.sin(i*11+age*4)*14,y-20-age*65,1.3*(1-age)+0.4,2,'#ffd47c');}
   for(let i=0;i<3;i++){const age=(time*0.12+i/3)%1;ellipse(x+Math.sin(age*8+i)*15,y-55-age*90,7+age*12,6+age*5,`rgba(194,194,153,${(1-age)*0.09})`);}
   c.restore();
  }
 }
 function drawShelter(b) {
  const x=b.x,y=b.y;
  ellipse(x+3,y+5,64,25,'#102b2566');
  poly([[x-45,y],[x,y-76],[x+48,y],[x+29,y+10],[x-27,y+10]],'#493d2b');
  poly([[x-57,y-4],[x-9,y-86],[x+16,y-83],[x+61,y-4],[x+48,y+3],[x+1,y-68],[x-43,y+5]],'#99834c');
  poly([[x+1,y-68],[x+16,y-83],[x+61,y-4],[x+48,y+3]],'#6d693b');
  for(let i=0;i<7;i++){const yy=y-13-i*9;line([[x-48+i*5.2,yy],[x+44-i*4.9,yy-4]],i%2?'#b4a160':'#7b7844',4);}
  poly([[x-23,y+5],[x,y-48],[x+24,y+5]],'#1b3027');
  line([[x-37,y+8],[x,y-71],[x+37,y+8]],'#c4a56b',5);
  line([[x-42,y+8],[x+43,y+8]],'#6b4c32',4);
  ellipse(x,y+2,16,5,'#b5a26455');
 }
 function drawTrap(b) {
  const x=b.x,y=b.y;ellipse(x,y+1,30,10,'#253b2a88');
  line([[x-24,y+3],[x+25,y-7]],'#87633b',6);line([[x-22,y-6],[x+23,y+6]],'#a0824a',5);
  for(let i=0;i<5;i++){const xx=x-19+i*9;poly([[xx-4,y],[xx+1,y-28-(i%2)*4],[xx+5,y+2]],'#dbc28a');line([[xx+1,y-21],[xx+3,y]],'#8a6c41',2);}
 }
 function drawPyre(b,time) {
  const x=b.x,y=b.y;ellipse(x,y+4,47,18,'#1a2b2788');
  for(let i=0;i<5;i++) {
   const yy=y-i*13,half=35-i*5;
   line([[x-half,yy-8],[x+half,yy+2]],b.lit?'#a76e3e':'#747c72',11);
   line([[x-half,yy+2],[x+half,yy-8]],b.lit?'#d39754':'#9a9f8a',9);
   ellipse(x+half,yy-8,4,5,b.lit?'#e8b76d':'#c0c1a5');
  }
  line([[x-25,y-9],[x-8,y-68],[x+10,y-64],[x+27,y-8]],b.lit?'#ce9352':'#646f68',5);
  if(b.lit) {
   const flicker=Math.sin(time*9)*7;
   poly([[x-25,y-48],[x-33,y-88],[x-12,y-119],[x-10,y-91],[x+7,y-159-flicker],[x+32,y-102],[x+28,y-61],[x,y-37]],'#e97832');
   poly([[x-14,y-48],[x-12,y-90],[x+8,y-127-flicker],[x+20,y-78],[x+11,y-43]],'#ffd16b');
   for(let i=0;i<8;i++){const age=(time*0.1+i/8)%1;ellipse(x+Math.sin(age*5+i)*18,y-110-age*220,14+age*28,12+age*15,`rgba(204,206,181,${(1-age)*0.27})`);}
  }
 }
 function drawBuilding(b,time) { if(b.kind==='fire')drawFire(b,time);else if(b.kind==='shelter')drawShelter(b);else if(b.kind==='pyre')drawPyre(b,time);else drawTrap(b); }
 function drawForager(p,time) {
  c.save();c.translate(p.x,p.y);
  ellipse(3,4,19,8,'#10241d88');
  const walk=p.moving?Math.sin(time*13)*5:0;
  line([[-7,-9],[-8+walk,2]],'#342e23',7);line([[6,-9],[8-walk,3]],'#342e23',7);
  poly([[-14,-11],[-12,-31],[0,-43],[13,-31],[17,-8],[4,-4],[-3,-9]],p.invulnerable>0?'#e8b99b':'#a44d35');
  poly([[1,-39],[13,-30],[17,-8],[6,-6]],'#723a2e');
  line([[-10,-10],[-6,-29]],'#d48450',2);
  ellipse(-1,-39,14,16,'#ba6040');
  poly([[-14,-38],[-10,-51],[1,-57],[12,-46],[14,-33],[6,-27],[-9,-29]],'#b65b3c');
  ellipse(0,-37,8,9,'#483d2c');poly([[-5,-43],[6,-44],[8,-34],[-1,-30],[-7,-35]],'#d3ae79');
  line([[-8,-46],[0,-52],[9,-43]],'#de9456',2);
  ellipse(3,-38,1.1,1.5,'#25342c');
  line([[-14,-28],[-21,-18]],'#895b3b',6);ellipse(-21,-17,4,4,'#d9b17b');
  // Lantern hangs outside the silhouette, so the player reads even at contact-sheet size.
  line([[14,-28],[26,-19]],'#bb8250',6);line([[25,-21],[25,-9]],'#3f3e2b',2);
  const lantern=c.createRadialGradient(26,-7,0,26,-7,30);lantern.addColorStop(0,'#ffdc8c66');lantern.addColorStop(1,'#ffb75400');c.fillStyle=lantern;c.fillRect(-5,-38,63,63);
  poly([[20,-13],[31,-13],[33,-2],[19,-2]],'#ffcf6b');line([[19,-14],[32,-14],[33,-1],[18,-1],[19,-14]],'#493f2c',2);line([[22,-15],[22,-20],[28,-20],[29,-15]],'#b4a15f',2);
  if(p.swing>0) {
   c.save();c.rotate(p.facing);line([[11,-12],[47,-16]],'#be995c',5);
   c.strokeStyle='#f5db9a';c.lineWidth=3;c.beginPath();c.arc(0,-10,54,-0.65,0.5);c.stroke();c.restore();
  }
  c.restore();
 }
 function drawWolf(w,time) {
  c.save();c.translate(w.x,w.y);c.scale(w.angle>Math.PI/2 || w.angle< -Math.PI/2?-1:1,1);
  ellipse(0,4,32,9,'#0c221e88');
  const gait=Math.sin(time*8+w.x)*3,base=w.flash>0?'#fff0c5':'#7d8f90';
  line([[-19,-7],[-18+gait,6]],'#4d6368',5);line([[11,-7],[15-gait,6]],'#809795',5);
  poly([[-24,-19],[-38,-26],[-31,-9],[-18,-7]],'#647d7d');
  ellipse(-3,-14,26,12,base);poly([[-22,-20],[-8,-28],[11,-23],[23,-12],[-2,-13]],w.flash>0?'#ffffff':'#a2b0a7');
  poly([[12,-19],[20,-35],[29,-26],[35,-29],[39,-16],[49,-12],[47,-6],[30,-4],[18,-9]],base);
  poly([[20,-34],[23,-27],[27,-28]],'#374e56');poly([[35,-28],[35,-21],[39,-20]],'#374e56');
  ellipse(36,-17,2.6,2,'#eee9ad');ellipse(37,-17,0.8,1.3,'#263f41');ellipse(47,-10,3,2.3,'#243c43');
  line([[29,-5],[41,-3]],'#c8c9b6',1.4);c.restore();
 }
 function drawBoar(b,time) {
  c.save();c.translate(b.x,b.y);c.scale(Math.cos(b.angle)<0?-1:1,1);
  ellipse(0,5,36,12,'#17282088');
  const gait=b.windup>0?0:Math.sin(time*(b.charge>0?16:7)+b.x)*3;
  line([[-20,-9],[-22+gait,7]],'#392e26',7);line([[13,-9],[17-gait,7]],'#49372c',7);
  ellipse(-4,-18,32,21,b.flash>0?'#f2d6a3':'#75523b');
  poly([[-31,-24],[-22,-40],[-15,-32],[-6,-42],[0,-34],[9,-38],[16,-21]],'#46372d');
  ellipse(22,-17,20,15,b.flash>0?'#fff0c5':'#9d7050');ellipse(40,-11,9,9,'#b18a65');
  poly([[15,-26],[15,-41],[27,-32]],'#624432');
  ellipse(30,-22,2,2,b.windup>0?'#ffb36b':'#1c2922');ellipse(44,-12,1.5,2,'#413128');
  poly([[29,-8],[35,-14],[37,-25],[41,-18],[39,-7],[33,-2]],'#f2e0ad');
  line([[-35,-14],[-42,-19],[-39,-26]],'#44392c',3);c.restore();
 }
 function drawAtmosphere(world) {
  const time=world.time,night=nightAmount(world);
  if(night<1) {
   c.save();c.globalAlpha=(1-night)*0.045;
   for(let i=0;i<5;i++){const x=(i*293+time*7)%1600-150,y=180+(i%3)*130;ellipse(x,y,135,32,'#fbf1bf');ellipse(x+64,y-14,97,31,'#fbf1bf');}
   c.restore();
  }
  if(night>0) for(let i=0;i<32;i++) {
   const x=85+(i*137)%1100+Math.sin(time*0.6+i)*15,y=165+(i*71)%390+Math.cos(time*0.7+i)*12;
   c.globalAlpha=night*(0.3+0.7*Math.abs(Math.sin(time*1.4+i)));
   ellipse(x,y,2,2,'#d4e69c');ellipse(x,y,5,5,'#cadd7911');c.globalAlpha=1;
  }
  // Blue night is masked out by actual campfire radii, not an unrelated visual circle.
  s.clearRect(0,0,1280,720);s.globalCompositeOperation='source-over';s.fillStyle=`rgba(7,22,39,${night*0.69})`;s.fillRect(0,0,1280,720);
  s.globalCompositeOperation='destination-out';
  for(const b of world.buildings) if(b.kind==='fire' && b.fuel>0) {
   const radius=lightRadius(b),g=s.createRadialGradient(b.x,b.y,20,b.x,b.y,radius+30);
   g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(0.7,'rgba(0,0,0,0.85)');g.addColorStop(1,'rgba(0,0,0,0)');s.fillStyle=g;s.fillRect(b.x-radius-30,b.y-radius-30,2*radius+60,2*radius+60);
  }
  for(const b of world.buildings)if(b.kind==='pyre' && b.lit) {
   const g=s.createRadialGradient(b.x,b.y-50,20,b.x,b.y-50,240);g.addColorStop(0,'#000000');g.addColorStop(1,'#00000000');s.fillStyle=g;s.fillRect(b.x-240,b.y-290,480,480);
  }
  const p=world.player,lg=s.createRadialGradient(p.x,p.y,2,p.x,p.y,70);lg.addColorStop(0,'#000000bb');lg.addColorStop(1,'#00000000');s.fillStyle=lg;s.fillRect(p.x-70,p.y-70,140,140);
  s.globalCompositeOperation='source-over';c.drawImage(shade,0,0);
  for(const b of world.buildings) if(b.kind==='fire' && b.fuel>0) {
   c.save();c.globalAlpha=0.25+0.75*Math.min(1,b.fuel/60);
   const g=c.createRadialGradient(b.x,b.y-10,5,b.x,b.y-10,lightRadius(b)+20);g.addColorStop(0,'#ffac432e');g.addColorStop(0.65,'#ffa23d14');g.addColorStop(1,'#ffb84400');c.fillStyle=g;c.fillRect(b.x-190,b.y-200,380,390);
   c.setLineDash([2,11]);c.strokeStyle=`rgba(234,191,103,${0.1+night*0.2})`;c.lineWidth=1;c.beginPath();c.arc(b.x,b.y,lightRadius(b),0,Math.PI*2);c.stroke();c.restore();
  }
  const dusk=dayPhase(world)>55 && dayPhase(world)<80 ? Math.sin((dayPhase(world)-55)/25*Math.PI)*0.12:0;
  c.fillStyle=`rgba(202,116,48,${dusk})`;c.fillRect(0,0,1280,610);
 }
 function icon(kind,x,y,scale=1) {
  c.save();c.translate(x,y);c.scale(scale,scale);
  if(kind==='wood'){line([[-12,6],[10,-6]],'#9f7448',12);ellipse(10,-6,5,6,'#d7b57c');ellipse(10,-6,2,3,'#8f663d');line([[-12,1],[3,-7]],'#d7a768',2);}
  if(kind==='stone'){poly([[-14,6],[-12,-7],[0,-14],[14,-5],[11,10],[-4,13]],'#8a9c96');poly([[-12,-7],[0,-14],[14,-5],[0,-2]],'#c4c6aa');}
  if(kind==='berry'){line([[0,0],[0,-16],[7,-19]],'#8fa25a',3);ellipse(7,-16,8,3,'#9eaf60');ellipse(-5,1,8,9,'#b85a44');ellipse(6,3,8,9,'#cf7051');ellipse(-7,-2,2,2,'#f2bc87');}
  if(kind==='hunger'){poly([[-15,-2],[15,-2],[10,10],[5,13],[-5,13],[-10,10]],'#c3ad64');line([[-15,-2],[15,-2]],'#f4e6bd',3);line([[-6,16],[6,16]],'#e8b862',2);line([[-6,-8],[-9,-13],[-6,-19]],'#e5d5a0',2);line([[5,-8],[2,-13],[5,-19]],'#e5d5a0',2);}
  if(kind==='fibre'){for(let i=0;i<4;i++){line([[-9+i*6,12],[-5+i*5,-14]],'#d0b777',3);line([[-6+i*5,-6],[-10+i*5,-11],[-5+i*5,-9],[i*5,-14]],'#bca56b',2);}line([[-11,6],[13,6]],'#826947',3);}
  if(kind==='meat'){line([[4,2],[15,-10]],'#ded3ad',6);ellipse(15,-12,4,4,'#f2e3b9');ellipse(19,-8,4,4,'#f2e3b9');ellipse(-4,5,13,10,'#b65d49');ellipse(-6,3,7,5,'#dd9271');}
  if(kind==='roast'){ellipse(0,9,18,5,'#c4c6aa');ellipse(0,8,14,3,'#727c67');ellipse(0,1,14,10,'#a65f2d');ellipse(-3,-2,10,6,'#d49a46');line([[-7,-4],[-4,2]],'#754423',2);line([[1,-5],[4,1]],'#754423',2);line([[-6,-13],[-8,-18],[-5,-23]],'#e5d5a0',2);line([[6,-13],[4,-18],[7,-23]],'#e5d5a0',2);}
  if(kind==='heart'){c.fillStyle='#ce7961';c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-27,-5,-12,-21,0,-9);c.bezierCurveTo(12,-21,27,-5,0,12);c.fill();line([[-9,-7],[-6,-10]],'#efbc8c',2);}
  c.restore();
 }
 function drawHud(world,effects) {
  panel(25,20,286,91,0.94);
  icon('heart',50,46,0.62);icon('hunger',50,82,0.65);
  text('HEALTH',72,41,12,muted);text(Math.ceil(world.player.health)+' / 100',288,41,14,cream,'right');
  c.fillStyle='#352d25';c.fillRect(72,48,215,8);c.fillStyle='#c7795c';c.fillRect(72,48,215*Math.max(0,world.player.health)/100,8);
  text('HUNGER',72,77,12,muted);text(Math.ceil(world.player.hunger)+' / 100',288,77,14,cream,'right');
  c.fillStyle='#352d25';c.fillRect(72,84,215,8);c.fillStyle='#c3ad64';c.fillRect(72,84,215*world.player.hunger/100,8);
  panel(449,20,398,134,0.94);
  const phase=dayPhase(world),night=phase>=75,angle=phase/120*Math.PI*2-Math.PI/2;
  ellipse(490,64,29,29,'#c2a363');ellipse(490,64,25,25,'#344e3c');
  c.save();c.beginPath();c.arc(490,64,23,0,Math.PI*2);c.clip();c.fillStyle='#b6aa71';c.fillRect(466,40,48,25);c.fillStyle='#203c42';c.fillRect(466,65,48,26);c.restore();
  ellipse(490+Math.cos(angle)*18,64+Math.sin(angle)*18,night?5:6,night?5:6,night?'#dde4be':'#ffe1a0');line([[490,64],[490+Math.cos(angle)*19,64+Math.sin(angle)*19]],'#ead99e',1.4);ellipse(490,64,2,2,cream);
  text('DAY '+String(world.day).padStart(2,'0'),536,49,24,cream);
  text(night?'Night · '+Math.ceil(120-phase)+'s to dawn':phase>55?'Dusk · '+Math.ceil(75-phase)+'s to night':'Daylight · '+Math.ceil(75-phase)+'s',536,71,14,gold);
  text(world.days>=7?'7 / 7 nights survived · F at pyre':'Night '+world.day+' / 7 · light the pyre to escape',536,96,13,cream);
  const fire=world.buildings.find(b=>b.kind==='fire' && b.fuel>0) || world.buildings.find(b=>b.kind==='fire');
  const fuel=fire?Math.max(0,Math.min(140,fire.fuel)):0,fuelColor=fire?(fuel<15?'#ed7863':gold):'#89977d';
  text(fire?'EMBER '+Math.ceil(fuel)+'s':'EMBER — no campfire yet',468,120,15,fuelColor);
  if(fire)text('F · +35s',828,120,14,muted,'right');
  c.fillStyle='#352d25';c.fillRect(468,130,360,8);c.fillStyle=fuelColor;c.fillRect(468,130,360*fuel/140,8);
  panel(1011,20,244,91,0.94);tracked('THE CLEARING',1032,45,13,gold,1.6);
  text(world.gathered+' gathered   /   '+world.built+' built',1032,72,18,cream);
  text('P pause  ·  M '+(effects?.muted?'sound off':'sound on'),1032,94,13,muted);
  panel(25,617,1230,86,0.98);
  const kinds=['wood','stone','berry','fibre','meat','roast'];
  for(let i=0;i<6;i++) {
   const x=38+i*66;icon(kinds[i],x+15,652,0.7);
   const count=String(world.stock[kinds[i]]);text(count,x+35,657,count.length>2?17:24,cream);text(['WOOD','STONE','BERRY','FIBRE','MEAT','ROAST'][i],x+3,686,11,muted);
   if(i<5)line([[x+65,638],[x+65,685]],'#43553d',1);
  }
  line([[443,632],[443,688]],'#867b4e',1);
  const buildKinds=['fire','shelter','trap','pyre'];
  for(let i=0;i<4;i++) {
   const kind=buildKinds[i],x=458+i*160,selected=world.selected===kind;
   if(selected){c.fillStyle='#56644088';c.fillRect(x-4,628,152,65);}
   text(String(i+1),x+3,658,23,selected?gold:muted);
   text(BUILD_NAMES[kind],x+28,650,16,cream);
   const recipe=RECIPES[kind],cost=Object.entries(recipe).map(([key,n])=>n+' '+key).join(' + ');
   const afford=Object.entries(recipe).every(([key,n])=>world.stock[key]>=n);
   text(cost,x+28,676,12,afford?gold:'#9d9e82');
   if(i<3)line([[x+151,638],[x+151,685]],'#43553d',1);
  }
  line([[1100,632],[1100,688]],'#867b4e',1);
  text(world.stock.roast>0?'E · eat roast ('+world.stock.roast+')':'E · eat berry',1114,650,14,cream);
  text('C cook · F feed',1114,677,13,muted);
  if(world.messageTime>0) {
   c.font=`17px ${FONT}`;const width=Math.min(1000,c.measureText(world.message).width+44);
   panel(640-width/2,566,width,35,0.93);c.fillStyle=gold;c.fillRect(640-width/2,566,5,35);text(world.message,640,589,17,cream,'center');
  }
 }
 function drawInteraction(world,pointer,screen) {
  if(screen!=='play') return;
  if(world.selected) {
   const existing=world.selected==='pyre' && pointer && world.buildings.find(b=>b.kind==='pyre' && distance(b,pointer)<55);
   if(existing){text(world.days>=7?'Click · light signal pyre':'Pyre needs 7 survived nights',existing.x,existing.y-93,15,gold,'center');return;}
   const spot=placementTarget(world,pointer||world.player),valid=canBuild(world,world.selected,spot.x,spot.y);
   c.save();c.globalAlpha=0.5;drawBuilding({kind:world.selected,...spot,fuel:105,lit:false},world.time);c.restore();
   const radius=BUILD_RADIUS[world.selected];c.strokeStyle=valid?'#efdc9c':'#dc745b';c.fillStyle=valid?'#d7d89922':'#dc745b33';c.lineWidth=2;c.beginPath();c.ellipse(spot.x,spot.y,radius+8,radius*0.5+6,0,0,Math.PI*2);c.fill();c.stroke();
   text(valid?'Click to build':'Blocked or need stock',spot.x,spot.y+43,15,valid?cream:'#ffc5a3','center');return;
  }
  const candidates=[];
  function candidate(target,label,y,color=cream,pointerRange=0,pointerDistance=Infinity) {
   const boost=pointerRange?96*Math.max(0,1-pointerDistance/pointerRange):0;
   candidates.push({target,label,x:target.x,y,color,score:distance(target,world.player)-boost});
  }
  for(const r of world.resources)if(r.regrow===0 && distance(r,world.player)<87) {
   const hover=pointer?Math.min(distance(r,pointer)/42,Math.hypot(r.x-pointer.x,r.y-30-pointer.y)/60):Infinity;
   candidate(r,'G / click · '+({wood:'pine',stone:'stone',berry:'berries',fibre:'dry brush'}[r.kind]),r.y+55,cream,1,hover);
  }
  for(const creature of [...world.wolves,...world.boars])if(distance(creature,world.player)<=91) {
   const boar=world.boars.includes(creature);
   candidate(creature,(boar?'Boar · '+creature.hp+' / 4 — ':'')+'click · swing',creature.y+35,boar?gold:cream,48,pointer?distance(creature,pointer):Infinity);
  }
  for(const b of world.buildings)if(distance(b,world.player)<=92) {
   if(b.kind==='fire') {
    const cook=b.fuel>0 && (world.stock.meat>0 || world.stock.berry>0)?' · C · cook':'';
    candidate(b,'F · feed ember · +35s ('+Math.ceil(b.fuel)+'s left)'+cook,b.y-65,gold);
   } else if(b.kind==='pyre' && !b.lit) {
    candidate(b,world.days>=7?'F · light signal pyre':'Survive 7 nights to light',b.y+43,gold);
   }
  }
  const chosen=candidates.sort((a,b)=>a.score-b.score)[0];
  if(chosen) {
   const r=chosen.target;
   if(world.resources.includes(r)) {
    c.strokeStyle='#c2d09a66';c.lineWidth=3;c.beginPath();c.arc(r.x,r.y+12,21,0,Math.PI*2);c.stroke();
    c.strokeStyle=gold;c.beginPath();c.arc(r.x,r.y+12,21,-Math.PI/2,-Math.PI/2+Math.PI*2*(r.hits/r.maxHits));c.stroke();
   }
   c.font=`14px ${FONT}`;const width=c.measureText(chosen.label).width+20;
   panel(chosen.x-width/2,chosen.y-19,width,38,0.99);
   text(chosen.label,chosen.x,chosen.y,14,chosen.color,'center');
  }
  for(const b of world.buildings)if(b.kind==='pyre' && chosen?.target!==b) {
   const label=b.lit?'Signal pyre · rescue is coming':world.days>=7?'Signal pyre · light with F':'Signal pyre · lights on night 7';
   c.font=`14px ${FONT}`;
   if(chosen && Math.abs(b.y+43-chosen.y)<24 && Math.abs(b.x-chosen.x)<(c.measureText(label).width+c.measureText(chosen.label).width)/2+12)continue;
   const width=c.measureText(label).width+20;
   panel(b.x-width/2,b.y+43-19,width,38,0.99);
   text(label,b.x,b.y+43,14,b.lit?gold:cream,'center');
  }
  if(!chosen && world.buildings.some(b=>b.kind==='shelter' && distance(b,world.player)<39))text('Sheltered · healing',world.player.x,world.player.y+30,16,'#d5dfa0','center');
 }
 function drawScreen(world,screen,best) {
  if(screen==='play')return;
  const paused=screen==='paused',over=screen==='over',won=screen==='won';
  const x=paused?390:62,y=paused?205:155,w=paused?500:494,h=paused?278:392;
  panel(x,y,w,h,0.97);
  if(paused) {
   tracked('A MOMENT BY THE FIRE',x+114,y+66,12,gold,1.3);text('The woods can wait.',x+w/2,y+119,36,cream,'center');
   text('Your ember, hunger and night are paused.',x+w/2,y+160,18,muted,'center');
   text('P / Esc / Enter to return',x+w/2,y+221,21,gold,'center');return;
  }
  tracked(won?'THE SIGNAL FIRE BURNS':over?'THE LAST EMBER FADES':'A SMALL FIRE. A LONG NIGHT.',x+38,y+44,12,gold,1.8);
  text(won?'Rescue is coming.':over?deathMessage(world):'Emberwood',x+37,y+113,won?36:over?34:58,cream);
  text(won?'Seven nights. One ember carried home.':over?'The clearing falls quiet.':'tend the last ember',x+40,y+147,20,gold);
  line([[x+39,y+169],[x+w-39,y+169]],'#61734b',1);
  if(over || won) {
   text(String(world.days).padStart(2,'0'),x+39,y+242,64,cream);text('DAYS SURVIVED',x+141,y+209,13,gold);text('Best '+best+' days',x+141,y+237,18,muted);
   text(world.gathered+' gathered   ·   '+world.built+' built   ·   '+world.defeated+' wolves driven off',x+40,y+280,16,cream);
   text(won?'The signal fire burns — rescue is coming.':'A new dawn is another chance.',x+40,y+313,18,muted);
   text('Enter or click · kindle again',x+40,y+360,22,gold);
  } else {
   text('Survive 7 nights · light the signal pyre to escape',x+40,y+199,16,gold);
   text('Gather, hunt and cook. Build before dark.',x+40,y+230,20,cream);
   text('WASD / arrows move · Shift run · click gather / swing',x+40,y+270,14,muted);
   text('G gather · E eat · C cook · F feed fire / light pyre',x+40,y+294,14,muted);
   text('1 campfire · 2 shelter · 3 trap · 4 signal pyre',x+40,y+318,14,muted);
   text('P / Esc pause · M sound',x+40,y+340,14,muted);
   text('Enter or click · tend the ember',x+40,y+371,22,gold);
  }
 }
 function resize() {
  const ratio=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(window.innerWidth*ratio);canvas.height=Math.round(window.innerHeight*ratio);
  const scale=Math.min(canvas.width/FIELD.width,canvas.height/FIELD.height);view={scale,x:(canvas.width-1280*scale)/2,y:(canvas.height-720*scale)/2};
 }
 function draw(world,screen='play',best=0,effects=null,pointer=null) {
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#0e211d';c.fillRect(0,0,canvas.width,canvas.height);
  c.setTransform(view.scale,0,0,view.scale,view.x,view.y);c.save();c.beginPath();c.rect(0,0,1280,720);c.clip();
  const shake=effects?.shake||0;if(shake>0)c.translate(Math.sin(world.time*121)*shake*18,Math.cos(world.time*117)*shake*12);
  c.drawImage(terrain,0,0);
  const actors=[...world.resources.map(r=>({y:r.y,draw:()=>drawResource(r)})),...world.buildings.map(b=>({y:b.y,draw:()=>drawBuilding(b,world.time)})),...world.wolves.map(w=>({y:w.y,draw:()=>drawWolf(w,world.time)})),...world.boars.map(b=>({y:b.y,draw:()=>drawBoar(b,world.time)})),{y:world.player.y,draw:()=>drawForager(world.player,world.time)}];
  actors.sort((a,b)=>a.y-b.y);for(const a of actors)a.draw();
  drawAtmosphere(world);
  if(effects)for(const p of effects.particles){c.globalAlpha=Math.max(0,p.life/p.max);ellipse(p.x,p.y,p.size,p.size*0.6,p.color);}c.globalAlpha=1;
  drawInteraction(world,pointer,screen);c.restore();
  if(['play','paused'].includes(screen))drawHud(world,effects);
  drawScreen(world,screen,best);
 }
 paintTerrain();resize();window.addEventListener('resize',resize);
 return {draw};
}
