(() => {
'use strict';
const $ = id => document.getElementById(id);
const screens = ['intro','menu','game','settings'].reduce((o,k)=>(o[k]=$(k),o),{});
const canvas=$('gameCanvas'),ctx=canvas.getContext('2d',{alpha:false});
const saveKey='jumpventure-save-v1';
let save=loadSave(),settings={sound:true,effects:true,touch:true,...save.settings};
let state='intro',paused=false,frame=0,last=0,raf=0,world=null,player=null,camera=0,coins=0,keys={},touch={},particles=[],shake=0,audio=null;
const W=1280,H=720,GRAVITY=1900;
function loadSave(){try{return JSON.parse(localStorage.getItem(saveKey))||{totalCoins:0,best:1,unlocked:1,settings:{}}}catch{return{totalCoins:0,best:1,unlocked:1,settings:{}}}}
function persist(){save.settings=settings;localStorage.setItem(saveKey,JSON.stringify(save))}
function show(name){Object.values(screens).forEach(s=>s.classList.add('hidden'));screens[name].classList.remove('hidden');state=name}
function sound(freq=440,duration=.08,type='sine',volume=.035){if(!settings.sound)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch{}}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.floor(r.width*d));canvas.height=Math.max(1,Math.floor(r.height*d));ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)}
new ResizeObserver(resize).observe(canvas);
function makeStars(){const host=$('introStars');for(let i=0;i<75;i++){const e=document.createElement('i');e.className='intro-star';e.style.left=Math.random()*100+'%';e.style.top=Math.random()*100+'%';e.style.setProperty('--d',(1.5+Math.random()*3)+'s');e.style.animationDelay=(-Math.random()*3)+'s';host.append(e)}}
makeStars();
function enterMenu(){screens.intro.classList.add('fade');setTimeout(()=>{show('menu');updateMenu()},650)}
$('skipIntro').onclick=enterMenu;setTimeout(()=>{if(state==='intro')enterMenu()},4200);
function updateMenu(){$('menuCoins').textContent=String(save.totalCoins).padStart(3,'0');$('menuBest').textContent=String(save.best).padStart(2,'0');$('continueButton').style.opacity=save.unlocked>1?'1':'.45'}
$('settingsOpen').onclick=()=>{show('settings');$('soundSetting').checked=settings.sound;$('effectsSetting').checked=settings.effects;$('touchSetting').checked=settings.touch};
$('settingsClose').onclick=()=>{show('menu');updateMenu()};
$('soundSetting').onchange=e=>{settings.sound=e.target.checked;persist()};
$('effectsSetting').onchange=e=>{settings.effects=e.target.checked;persist()};
$('touchSetting').onchange=e=>{settings.touch=e.target.checked;document.getElementById('game').classList.toggle('touch-hidden',!settings.touch);persist()};
$('resetSave').onclick=()=>{if(confirm('Wirklich alle Fortschritte und Kristalle löschen?')){save={totalCoins:0,best:1,unlocked:1,settings};persist();show('menu');updateMenu()}};
const platformData=[
 [0,610,530,42],[620,545,170,24],[860,470,180,24],[1110,540,160,24],[1370,600,350,42],[1770,520,170,24],[2010,440,180,24],[2250,520,170,24],[2500,600,320,42],[2880,535,170,24],[3110,460,180,24],[3370,535,170,24],[3610,600,400,42],[4070,520,180,24],[4320,445,180,24],[4580,520,170,24],[4820,600,500,42]
];
function startGame(){coins=0;camera=0;particles=[];paused=false;world={length:5320,platforms:platformData.map((p,i)=>({x:p[0],y:p[1],w:p[2],h:p[3],type:i%4===0?'moss':'stone'})),crystals:[],enemies:[],checkpoint:0};for(let x=360;x<5000;x+=180+Math.random()*65){const p=world.platforms.find(p=>x>p.x-70&&x<p.x+p.w+40);if(p)world.crystals.push({x,y:p.y-42-Math.random()*12,taken:false,bob:Math.random()*6})}world.enemies=[{x:1510,y:560,min:1400,max:1680,v:70,alive:true},{x:2740,y:560,min:2580,max:2780,v:85,alive:true},{x:3920,y:560,min:3700,max:4020,v:95,alive:true},{x:4490,y:405,min:4330,max:4480,v:65,alive:true}];player={x:100,y:510,vx:0,vy:0,w:40,h:56,ground:false,face:1,alive:true,invuln:0,anim:0};$('coinCount').textContent='000';$('sectionNumber').textContent='01';$('levelProgress').style.width='0%';$('pauseOverlay').classList.add('hidden');$('gameOverOverlay').classList.add('hidden');$('completeOverlay').classList.add('hidden');show('game');document.getElementById('game').classList.toggle('touch-hidden',!settings.touch);resize();toast('GRÜNE HÖHEN','01 — DER ANFANG');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
$('playButton').onclick=startGame;$('continueButton').onclick=startGame;
function toast(a,b){const el=$('levelToast');el.innerHTML=a+'<span>'+b+'</span>';el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2500)}
function pause(){if(state!=='game'||!player||!player.alive)return;paused=true;$('pauseOverlay').classList.remove('hidden');sound(260,.12,'triangle')}
$('pauseButton').onclick=pause;$('resumeButton').onclick=()=>{$('pauseOverlay').classList.add('hidden');paused=false;last=performance.now();raf=requestAnimationFrame(loop)};
$('restartButton').onclick=startGame;$('retryButton').onclick=startGame;$('exitButton').onclick=()=>{show('menu');updateMenu()};$('gameOverMenu').onclick=()=>{show('menu');updateMenu()};$('completeMenu').onclick=()=>{show('menu');updateMenu()};
$('nextButton').onclick=()=>{startGame();toast('NEUER ABSCHNITT','MEHR ZU ENTDECKEN')};
function gameOver(){if(!player.alive)return;player.alive=false;shake=12;sound(100,.35,'sawtooth',.06);setTimeout(()=>$('gameOverOverlay').classList.remove('hidden'),450)}
function complete(){paused=true;save.unlocked=Math.max(save.unlocked,2);save.best=Math.max(save.best,2);persist();sound(660,.12);setTimeout(()=>{$('completeText').textContent='Du hast '+coins+' Kristalle in diesem Abschnitt gesammelt.';$('completeOverlay').classList.remove('hidden')},450)}
function addParticle(x,y,color,n=8){if(!settings.effects)return;for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*250,vy:-Math.random()*220,life:.45+Math.random()*.4,color,size:2+Math.random()*4})}
function move(dt){if(paused||!player.alive)return;const left=keys.ArrowLeft||keys.KeyA||touch.left,right=keys.ArrowRight||keys.KeyD||touch.right,jump=keys.Space||keys.ArrowUp||keys.KeyW||keys.KeyZ||touch.jump;
const accel=left||right?1900:0;if(left){player.vx-=accel*dt;player.face=-1}else if(right){player.vx+=accel*dt;player.face=1}else player.vx*=Math.pow(.0008,dt);
player.vx=Math.max(-340,Math.min(340,player.vx));if(jump&&player.ground){player.vy=-720;player.ground=false;sound(380,.09,'triangle');addParticle(player.x+20,player.y+55,'#8deac6',5)}
player.vy=Math.min(1050,player.vy+GRAVITY*dt);const oldY=player.y;player.x+=player.vx*dt;player.y+=player.vy*dt;player.ground=false;
for(const p of world.platforms){if(player.x+player.w>p.x&&player.x<p.x+p.w&&oldY+player.h<=p.y+8&&player.y+player.h>=p.y&&player.vy>=0){player.y=p.y-player.h;player.vy=0;player.ground=true}}
player.x=Math.max(0,Math.min(world.length-player.w,player.x));if(player.y>850)gameOver();
for(const c of world.crystals){c.bob+=dt*3;if(!c.taken&&Math.abs((player.x+20)-c.x)<29&&Math.abs((player.y+25)-(c.y+Math.sin(c.bob)*5))<36){c.taken=true;coins++;save.totalCoins++;persist();$('coinCount').textContent=String(coins).padStart(3,'0');sound(740,.1,'sine');addParticle(c.x,c.y,'#83f5d0',12)}}
for(const e of world.enemies){if(!e.alive)continue;e.x+=e.v*dt;if(e.x<e.min||e.x>e.max)e.v*=-1;if(player.invuln>0){}else if(player.x+player.w>e.x&&player.x<e.x+42&&player.y+player.h>e.y&&player.y<e.y+42){if(player.vy>120&&player.y+player.h<e.y+25){e.alive=false;player.vy=-440;sound(190,.12,'square');addParticle(e.x+20,e.y+20,'#ffb46d',14)}else{player.invuln=1.5;player.vx=player.x<e.x?-360:360;player.vy=-360;shake=8;sound(130,.2,'sawtooth',.05)}}}
if(player.invuln>0)player.invuln-=dt;player.anim+=dt*Math.abs(player.vx)*.025;camera=Math.max(0,Math.min(world.length-W,player.x-W*.36));$('levelProgress').style.width=Math.min(100,player.x/world.length*100)+'%';if(player.x>world.length-145)complete();
for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=450*dt;p.life-=dt}particles=particles.filter(p=>p.life>0);
}
function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function draw(){const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#72b8c2');grad.addColorStop(.58,'#b4d9c8');grad.addColorStop(1,'#e1e9c9');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
const sun=ctx.createRadialGradient(960-camera*.04,130,10,960-camera*.04,130,230);sun.addColorStop(0,'#fff6cb88');sun.addColorStop(1,'#fff6cb00');ctx.fillStyle=sun;ctx.fillRect(650,0,600,360);
for(let layer=0;layer<3;layer++){const speed=.12+layer*.13;ctx.fillStyle=['#7faea8','#5b988e','#397b70'][layer];for(let i=-1;i<7;i++){const x=((i*330-camera*speed)%2310+2310)%2310-250;const y=480-layer*45;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+95,y-140-layer*18,x+190,y);ctx.quadraticCurveTo(x+260,y-95,x+360,y);ctx.lineTo(x+360,H);ctx.lineTo(x,H);ctx.fill()}}
ctx.save();ctx.translate(-camera,0);
for(const p of world.platforms){ctx.fillStyle=p.type==='moss'?'#397d62':'#426d69';roundRect(ctx,p.x,p.y,p.w,p.h,8);ctx.fillStyle=p.type==='moss'?'#86d6a5':'#88b8a5';roundRect(ctx,p.x,p.y,p.w,9,5);ctx.fillStyle='#244e4c';for(let j=18;j<p.w-10;j+=35)roundRect(ctx,p.x+j,p.y+18,18,4,2)}
for(const c of world.crystals){if(c.taken)continue;const y=c.y+Math.sin(c.bob)*5;ctx.save();ctx.translate(c.x,y);ctx.rotate(Math.sin(c.bob*.7)*.15);ctx.shadowColor='#65ffe0';ctx.shadowBlur=22;ctx.fillStyle='#8effdf';ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(11,-3);ctx.lineTo(7,12);ctx.lineTo(-7,12);ctx.lineTo(-11,-3);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#e2fff4';ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(3,-2);ctx.lineTo(-2,2);ctx.closePath();ctx.fill();ctx.restore()}
for(const e of world.enemies){if(!e.alive)continue;ctx.fillStyle='#34535a';roundRect(ctx,e.x,e.y+10,42,32,12);ctx.fillStyle='#ffbd7b';roundRect(ctx,e.x+5,e.y,32,28,12);ctx.fillStyle='#172c38';roundRect(ctx,e.x+11,e.y+9,6,8,3);roundRect(ctx,e.x+26,e.y+9,6,8,3);ctx.fillStyle='#fff';ctx.fillRect(e.x+12,e.y+10,3,3);ctx.fillRect(e.x+27,e.y+10,3,3)}
// Goal beacon
ctx.fillStyle='#f0f3db';ctx.fillRect(world.length-125,360,7,240);ctx.fillStyle='#72e5b8';ctx.beginPath();ctx.moveTo(world.length-118,365);ctx.lineTo(world.length-48,388);ctx.lineTo(world.length-118,415);ctx.fill();ctx.fillStyle='#244e4c';ctx.beginPath();ctx.ellipse(world.length-121,604,34,8,0,0,Math.PI*2);ctx.fill();
for(const p of particles){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
if(player.alive){ctx.save();if(player.invuln>0&&Math.floor(frame/5)%2===0)ctx.globalAlpha=.35;const x=player.x,y=player.y;ctx.translate(x+20,y+28);if(player.face<0)ctx.scale(-1,1);const bob=player.ground?Math.sin(player.anim)*2:0;ctx.translate(0,bob);ctx.fillStyle='#1b3c4b';roundRect(ctx,-16,-25,32,45,11);ctx.fillStyle='#f2b78a';ctx.beginPath();ctx.arc(0,-20,15,0,Math.PI*2);ctx.fill();ctx.fillStyle='#21465a';roundRect(ctx,-16,-32,32,12,6);ctx.fillStyle='#79f2c0';roundRect(ctx,-17,-8,34,24,8);ctx.fillStyle='#f4f4dc';roundRect(ctx,-13,13,12,16,5);roundRect(ctx,3,13,12,16,5);ctx.fillStyle='#254454';roundRect(ctx,-16,26,15,7,3);roundRect(ctx,2,26,15,7,3);ctx.fillStyle='#193441';ctx.fillRect(5,-23,3,5);ctx.fillRect(-6,-23,3,5);ctx.restore()}
ctx.restore();
}
function loop(t){if(state!=='game'||paused)return;const dt=Math.min(.033,(t-last)/1000||.016);last=t;frame++;move(dt);if(shake>0)shake=Math.max(0,shake-35*dt);ctx.save();if(shake)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);draw();ctx.restore();raf=requestAnimationFrame(loop)}
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.code==='Escape'&&state==='game')paused?$('resumeButton').click():pause()});
window.addEventListener('keyup',e=>keys[e.code]=false);window.addEventListener('blur',()=>{keys={};touch={};if(state==='game'&&!paused)pause()});
document.querySelectorAll('[data-control]').forEach(btn=>{const key=btn.dataset.control;const down=e=>{e.preventDefault();touch[key]=true;btn.setPointerCapture?.(e.pointerId)};const up=e=>{e.preventDefault();touch[key]=false};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',up)});
canvas.addEventListener('pointerdown',()=>{if(state==='game'&&settings.touch&&player?.ground)touch.jump=true});canvas.addEventListener('pointerup',()=>touch.jump=false);
window.addEventListener('gamepadconnected',()=>toast('CONTROLLER ERKANNT','GAMEPAD-BEREIT')); 
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
show('intro');
})();