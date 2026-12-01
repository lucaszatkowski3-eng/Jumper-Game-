(() => {
'use strict';
const $=id=>document.getElementById(id),canvas=$('gameCanvas'),ctx=canvas.getContext('2d',{alpha:false});
const saveKey='jumpventure-save-v2';
const worlds=[
 {name:'GRÜNE HÖHEN',subtitle:'DIE VERLORENE WALDROUTE',sky:['#72b8c0','#c1dfb2'],far:'#8bbd9a',mid:'#477e65',ground:'#39704d',top:'#9bd477',rock:'#755d4d',accent:'#ffe17c',hazard:'#b74d4b',enemy:'#dc9364',kind:'forest'},
 {name:'SANDMEER',subtitle:'DAS FLÜSTERN DER DÜNEN',sky:['#edaa68','#f9d79b'],far:'#d9a16c',mid:'#c07c52',ground:'#a85f42',top:'#e6b866',rock:'#89513e',accent:'#fff0a0',hazard:'#9d4c3f',enemy:'#9d604d',kind:'desert'},
 {name:'FROSTGIPFEL',subtitle:'DURCH DEN EWIGEN WINTER',sky:['#5c91bd','#c3e8ed'],far:'#9bc7d7',mid:'#5e94b4',ground:'#47718e',top:'#c6eff0',rock:'#526b88',accent:'#b4fff3',hazard:'#6a9ec0',enemy:'#8aabd0',kind:'ice'},
 {name:'GLUTKERN',subtitle:'AM RAND DES FEUERMEERS',sky:['#342d51','#a34f53'],far:'#70465a',mid:'#56384e',ground:'#3b3047',top:'#e77a4b',rock:'#29283d',accent:'#ffd06b',hazard:'#ff8b38',enemy:'#b35a4d',kind:'lava'}
];
let save=loadSave(),settings={sound:true,effects:true,touch:true,...save.settings},state='intro',worldIndex=0,world=null,player=null,camera=0,coins=0,keys={},touch={},particles=[],shake=0,paused=false,frame=0,last=0,raf=0,audio=null;
const W=640,H=360,GRAVITY=1150;
function loadSave(){try{return JSON.parse(localStorage.getItem(saveKey))||{totalCoins:0,best:1,unlocked:1,settings:{}}}catch{return{totalCoins:0,best:1,unlocked:1,settings:{}}}}
function persist(){save.settings=settings;localStorage.setItem(saveKey,JSON.stringify(save))}
function show(name){['intro','menu','game','settings'].forEach(k=>$(k).classList.toggle('hidden',k!==name));state=name}
function sound(freq=440,duration=.08,type='square',volume=.025){if(!settings.sound)return;try{audio||=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch{}}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.floor(r.width*d));canvas.height=Math.max(1,Math.floor(r.height*d));ctx.imageSmoothingEnabled=false}
new ResizeObserver(resize).observe(canvas);
function makeStars(){for(let i=0;i<65;i++){const e=document.createElement('i');e.className='intro-star';e.style.left=Math.random()*100+'%';e.style.top=Math.random()*100+'%';e.style.setProperty('--d',(1+Math.random()*2)+'s');e.style.animationDelay=(-Math.random()*3)+'s';$('introStars').append(e)}}
makeStars();
function enterMenu(){ $('intro').classList.add('fade');setTimeout(()=>{show('menu');updateMenu()},600)}
$('skipIntro').onclick=enterMenu;setTimeout(()=>{if(state==='intro')enterMenu()},3500);
function updateMenu(){$('menuCoins').textContent=String(save.totalCoins).padStart(3,'0');$('menuBest').textContent=String(save.best).padStart(2,'0')}
document.querySelectorAll('.world-card').forEach(card=>card.addEventListener('click',()=>{worldIndex=Number(card.dataset.world);document.querySelectorAll('.world-card').forEach(c=>c.classList.toggle('selected',c===card));sound(520,.06)}));
$('settingsOpen').onclick=()=>{show('settings');$('soundSetting').checked=settings.sound;$('effectsSetting').checked=settings.effects;$('touchSetting').checked=settings.touch};
$('settingsClose').onclick=()=>{show('menu');updateMenu()};
$('soundSetting').onchange=e=>{settings.sound=e.target.checked;persist()};
$('effectsSetting').onchange=e=>{settings.effects=e.target.checked;persist()};
$('touchSetting').onchange=e=>{settings.touch=e.target.checked;$('game').classList.toggle('touch-hidden',!settings.touch);persist()};
$('resetSave').onclick=()=>{if(confirm('Wirklich alle Fortschritte und Kristalle löschen?')){save={totalCoins:0,best:1,unlocked:1,settings};persist();show('menu');updateMenu()}};
function buildWorld(index){const biome=worlds[index],platforms=[];let x=0,y=310,seed=1337+index*91;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};while(x<2400){const w=120+Math.floor(rand()*95);platforms.push({x,y,w,h:20});x+=w+42+Math.floor(rand()*32);y=Math.max(218,Math.min(310,y+(rand()-.52)*62));y=Math.round(y/10)*10}platforms.push({x:2400,y:310,w:260,h:20});const crystals=[];for(const p of platforms){for(let cx=p.x+38;cx<p.x+p.w-12;cx+=55+Math.floor(rand()*25)){if(rand()>.16)crystals.push({x:cx,y:p.y-30-rand()*12,taken:false,bob:rand()*6})}}
const enemies=platforms.filter((p,i)=>i>1&&i%3===1).map((p,i)=>({x:p.x+p.w*.55,y:p.y-22,min:p.x+15,max:p.x+p.w-30,v:(i%2?1:-1)*(25+rand()*22),alive:true}));
const hazards=[];platforms.forEach((p,i)=>{if(i>2&&i%5===3)hazards.push({x:p.x+p.w*.48,y:p.y-7,w:18,h:7})});
return{biome,index,length:2660,platforms,crystals,enemies,hazards,decor:Array.from({length:90},()=>({x:rand()*2660,y:rand()*250,s:2+Math.floor(rand()*5),phase:rand()*6}))}}
function startGame(){const biome=worlds[worldIndex];world=buildWorld(worldIndex);coins=0;camera=0;particles=[];paused=false;player={x:34,y:250,vx:0,vy:0,w:18,h:27,ground:false,face:1,anim:0,pose:'idle',poseTime:0,invuln:0,land:0,alive:true,coyote:0};$('coinCount').textContent='000';$('sectionNumber').textContent='01';$('levelProgress').style.width='0%';$('pauseOverlay').classList.add('hidden');$('gameOverOverlay').classList.add('hidden');$('completeOverlay').classList.add('hidden');$('game').classList.toggle('touch-hidden',!settings.touch);$('pauseButton').focus({preventScroll:true});show('game');resize();toast(biome.name,biome.subtitle);last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
$('playButton').onclick=startGame;$('continueButton').onclick=startGame;
function toast(a,b){const el=$('levelToast');el.innerHTML=a+'<span>'+b+'</span>';el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300)}
function pause(){if(state!=='game'||!player?.alive)return;paused=true;$('pauseOverlay').classList.remove('hidden');sound(260,.12)}
$('pauseButton').onclick=pause;$('resumeButton').onclick=()=>{$('pauseOverlay').classList.add('hidden');paused=false;last=performance.now();raf=requestAnimationFrame(loop)};
$('restartButton').onclick=startGame;$('retryButton').onclick=startGame;
function backMenu(){show('menu');updateMenu()}
$('exitButton').onclick=backMenu;$('gameOverMenu').onclick=backMenu;$('completeMenu').onclick=backMenu;
$('nextButton').onclick=()=>{worldIndex=(worldIndex+1)%worlds.length;document.querySelectorAll('.world-card').forEach(c=>c.classList.toggle('selected',Number(c.dataset.world)===worldIndex));startGame()};
function gameOver(){if(!player.alive)return;player.alive=false;player.pose='hurt';shake=7;sound(100,.3,'sawtooth',.045);setTimeout(()=>$('gameOverOverlay').classList.remove('hidden'),420)}
function complete(){paused=true;save.unlocked=Math.max(save.unlocked,worldIndex+2);save.best=Math.max(save.best,worldIndex+1);persist();sound(660,.1);setTimeout(()=>{$('completeText').textContent='Du hast '+coins+' Kristalle in '+worlds[worldIndex].name+' gesammelt.';$('completeOverlay').classList.remove('hidden')},350)}
function burst(x,y,color,n=8){if(!settings.effects)return;for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*100,vy:-Math.random()*100,life:.35+Math.random()*.4,color,size:1+Math.floor(Math.random()*3)})}
function move(dt){if(paused||!player.alive)return;const left=keys.ArrowLeft||keys.KeyA||touch.left,right=keys.ArrowRight||keys.KeyD||touch.right,jump=keys.Space||keys.ArrowUp||keys.KeyW||keys.KeyZ||touch.jump;
const wasGround=player.ground;if(left){player.vx-=900*dt;player.face=-1}else if(right){player.vx+=900*dt;player.face=1}else player.vx*=Math.pow(.001,dt);player.vx=Math.max(-155,Math.min(155,player.vx));
if(jump&&(player.ground||player.coyote>0)){player.vy=-410;player.ground=false;player.coyote=0;player.pose='jump';player.poseTime=0;sound(360,.08);burst(player.x+9,player.y+25,'#f3e5a5',4)}
player.vy=Math.min(620,player.vy+GRAVITY*dt);const oldY=player.y;player.x+=player.vx*dt;player.y+=player.vy*dt;player.ground=false;
for(const p of world.platforms){if(player.x+player.w>p.x&&player.x<p.x+p.w&&oldY+player.h<=p.y+4&&player.y+player.h>=p.y&&player.vy>=0){player.y=p.y-player.h;player.vy=0;player.ground=true}}
if(player.ground&&!wasGround){player.land=.16;burst(player.x+9,player.y+26,'#d7e3bb',5);sound(145,.035,'triangle',.012)}if(!player.ground&&wasGround)player.coyote=.09;else player.coyote=Math.max(0,player.coyote-dt);
player.x=Math.max(0,Math.min(world.length-player.w,player.x));if(player.y>440)gameOver();
for(const c of world.crystals){c.bob+=dt*4;if(!c.taken&&Math.abs(player.x+9-c.x)<15&&Math.abs(player.y+13-(c.y+Math.sin(c.bob)*3))<21){c.taken=true;coins++;save.totalCoins++;persist();$('coinCount').textContent=String(coins).padStart(3,'0');sound(760,.08,'sine');burst(c.x,c.y,'#fff09a',9)}}
for(const e of world.enemies){if(!e.alive)continue;e.x+=e.v*dt;if(e.x<e.min||e.x>e.max)e.v*=-1;if(player.invuln<=0&&player.x+player.w>e.x&&player.x<e.x+18&&player.y+player.h>e.y&&player.y<e.y+20){if(player.vy>70&&player.y+player.h<e.y+12){e.alive=false;player.vy=-265;sound(190,.1);burst(e.x+9,e.y,'#ffcb7a',10)}else{player.invuln=1.2;player.vx=player.x<e.x?-180:180;player.vy=-210;player.pose='hurt';player.poseTime=0;shake=5;sound(120,.15,'sawtooth',.04)}}}
for(const h of world.hazards){if(player.x+player.w>h.x&&player.x<h.x+h.w&&player.y+player.h>h.y&&player.y<h.y+h.h&&player.invuln<=0){player.invuln=.9;player.vy=-190;player.vx=-player.face*125;shake=4}}
if(player.invuln>0)player.invuln-=dt;player.anim+=dt*Math.abs(player.vx);player.poseTime+=dt;if(player.land>0)player.land-=dt;
if(!player.ground)player.pose=player.vy<0?'jump':'fall';else if(player.land>0)player.pose='land';else if(Math.abs(player.vx)>12)player.pose='run';else player.pose='idle';
camera=Math.max(0,Math.min(world.length-W,player.x-W*.36));$('levelProgress').style.width=Math.min(100,player.x/world.length*100)+'%';
for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=250*dt;p.life-=dt}particles=particles.filter(p=>p.life>0);if(player.x>world.length-100)complete()}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function pixelCharacter(p){const x=Math.round(p.x),y=Math.round(p.y),run=Math.floor(p.anim*11)%4,air=p.pose==='jump'||p.pose==='fall',land=p.pose==='land',blink=p.pose==='hurt'&&Math.floor(frame/3)%2===0;ctx.save();if(p.invuln>0&&Math.floor(frame/4)%2===0)ctx.globalAlpha=.35;ctx.translate(x+9,y);if(p.face<0)ctx.scale(-1,1);
const airFrame=Math.floor(p.poseTime*9)%3;const legA=air?(p.pose==='jump'?[-3,-1,1][airFrame]:[1,2,0][airFrame]):land?2:[0,1,3,1][run],legB=air?(p.pose==='jump'?[1,2,0][airFrame]:[-1,1,2][airFrame]):land?2:[2,0,1,3][run],arm=p.pose==='jump'?[4,3,5][airFrame]:p.pose==='fall'?[-1,1,0][airFrame]:[0,2,0,-2][run];
rect(-6,5,12,10,'#24445a');rect(-5,3,10,9,'#e7a36f');rect(-6,0,12,5,'#3b2e49');rect(-8,3,4,3,'#3b2e49');rect(4,3,4,3,'#3b2e49');
rect(-3,6,2,2,'#fff3c9');rect(3,6,2,2,'#fff3c9');if(!blink){rect(-2,7,2,3,'#26324b');rect(3,7,2,3,'#26324b')}else rect(-2,8,2,1,'#26324b');
rect(-6,13+(p.pose==='idle'&&Math.floor(p.poseTime*3)%4===0?-1:0),12,8,'#59bd83');rect(-7,14,2,6,'#397b65');rect(5,14,2,6,'#397b65');rect(-7,14+arm,3,6,'#e7a36f');rect(5,14-arm,3,6,'#e7a36f');rect(-6,20,12,3,'#304d69');
rect(-5,22+legA,4,4,'#e7a36f');rect(1,22+legB,4,4,'#e7a36f');rect(-6,25+legA,5,2,'#43354b');rect(1,25+legB,6,2,'#43354b');
rect(-7,1,14,2,'#f6d16f');rect(-5,-2,10,3,'#f6d16f');rect(-2,-3,4,2,'#fff0ae');
if(p.pose==='jump'){rect(-10,10,3,4,'#e7a36f');rect(7,8,3,4,'#e7a36f')}ctx.restore()}
function drawSky(){const b=world.biome,g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,b.sky[0]);g.addColorStop(1,b.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
if(b.kind==='forest'){rect(500,35,34,34,'#ffe5a0');rect(508,27,18,8,'#ffe5a0');for(let i=0;i<7;i++){const x=((i*125-camera*.12)%850+850)%850-90;rect(x,120,18,150,'#47785f');rect(x-16,108,50,45,'#4d8c68');rect(x-10,92,38,35,'#5ca576')}}
else if(b.kind==='desert'){rect(490,38,44,44,'#fff0b0');rect(498,30,28,8,'#fff0b0');for(let i=0;i<5;i++){const x=((i*170-camera*.1)%900+900)%900-90;rect(x,175,110,45,'#d39b66');rect(x+15,165,78,10,'#e8b47a')}}
else if(b.kind==='ice'){rect(485,35,40,40,'#d9fbff');for(let i=0;i<70;i++){const x=(i*97+Math.floor(frame*.08))%640,y=(i*53)%210;rect(x,y,2,2,'#e5ffff')}}
else{rect(488,35,40,40,'#ffb05d');rect(482,29,52,6,'#ffb05d');for(let i=0;i<6;i++){const x=((i*125-camera*.13)%820+820)%820-80;rect(x,120,90,90,'#644057');rect(x+25,90,40,35,'#75445a');rect(x+38,76,15,20,'#b95d50')}}
const far=world.biome.far,mid=world.biome.mid;for(let i=-1;i<7;i++){let x=((i*150-camera*.17)%900+900)%900-150;ctx.fillStyle=far;ctx.beginPath();ctx.moveTo(x,245);ctx.lineTo(x+65,130+(i%3)*15);ctx.lineTo(x+155,245);ctx.fill();x=((i*190-camera*.3)%1100+1100)%1100-180;ctx.fillStyle=mid;ctx.beginPath();ctx.moveTo(x,285);ctx.lineTo(x+75,175+(i%2)*18);ctx.lineTo(x+180,285);ctx.fill()}
}
function drawPlatform(p){const b=world.biome,x=p.x,y=p.y;rect(x,y,p.w,p.h,b.rock);rect(x,y,p.w,5,b.top);rect(x,y+5,p.w,2,b.ground);for(let xx=x+8;xx<x+p.w-5;xx+=13){rect(xx,y+10,5,3,b.ground);rect(xx+5,y+15,4,2,'#17243b55')}if(b.kind==='forest'){for(let xx=x+7;xx<x+p.w;xx+=25){rect(xx,y-3,3,3,'#d5e7a0')}}if(b.kind==='ice'){for(let xx=x+8;xx<x+p.w-5;xx+=22){rect(xx,y+2,7,2,'#eaffff')}}if(b.kind==='lava'){for(let xx=x+8;xx<x+p.w;xx+=29){rect(xx,y-3,8,3,'#ffb34e')}}}
function drawWorld(){drawSky();ctx.save();ctx.translate(-Math.floor(camera),0);
for(const d of world.decor){if(d.x<camera-20||d.x>camera+W+20)continue;const x=Math.floor(d.x),y=Math.floor(d.y);if(world.biome.kind==='forest'){rect(x,y,2,d.s+3,'#345e4b');rect(x-3,y-2,8,5,'#6cae76')}else if(world.biome.kind==='desert'){rect(x,y,2,d.s+5,'#a85f42');rect(x-3,y+1,8,2,'#e2b56c')}else if(world.biome.kind==='ice'){rect(x,y,2,d.s+4,'#e2ffff');rect(x-2,y+2,6,2,'#8dc9df')}else{rect(x,y,3,d.s+3,'#f7a15a');rect(x-2,y+3,7,2,'#ffcb68')}}
for(const p of world.platforms)drawPlatform(p);
for(const h of world.hazards){for(let x=h.x;x<h.x+h.w;x+=6){ctx.fillStyle=world.biome.hazard;ctx.beginPath();ctx.moveTo(x,h.y+h.h);ctx.lineTo(x+3,h.y);ctx.lineTo(x+6,h.y+h.h);ctx.fill()}}
for(const c of world.crystals){if(c.taken)continue;const cy=c.y+Math.sin(c.bob)*3,x=c.x;rect(x-2,cy-5,5,10,world.biome.accent);rect(x-4,cy-2,9,5,'#fff4c2');rect(x-1,cy-3,2,6,'#ffffff')}
for(const e of world.enemies){if(!e.alive)continue;const x=Math.round(e.x),y=Math.round(e.y),w=world.biome.enemy;rect(x+2,y+5,14,12,w);rect(x,y+9,18,8,w);rect(x+3,y+2,4,5,'#fff0c4');rect(x+11,y+2,4,5,'#fff0c4');rect(x+4,y+4,2,3,'#29314a');rect(x+12,y+4,2,3,'#29314a');rect(x+2,y+17,5,3,'#29314a');rect(x+12,y+17,5,3,'#29314a')}
const gx=world.length-90;rect(gx,220,4,90,'#29334e');rect(gx+4,222,38,20,world.biome.accent);rect(gx+4,242,27,5,'#fff0c4');rect(gx-10,310,30,5,'#26334e');
for(const p of particles){ctx.globalAlpha=Math.max(0,p.life);rect(p.x,p.y,p.size,p.size,p.color)}ctx.globalAlpha=1;
if(player.alive)pixelCharacter(player);ctx.restore()}
function draw(){drawWorld()}
function loop(t){if(state!=='game'||paused)return;const dt=Math.min(.035,(t-last)/1000||.016);last=t;frame++;move(dt);if(shake>0)shake=Math.max(0,shake-25*dt);ctx.save();if(shake)ctx.translate(Math.round((Math.random()-.5)*shake),Math.round((Math.random()-.5)*shake));ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);draw();ctx.restore();raf=requestAnimationFrame(loop)}
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.code==='Escape'&&state==='game')paused?$('resumeButton').click():pause()});
window.addEventListener('keyup',e=>keys[e.code]=false);window.addEventListener('blur',()=>{keys={};touch={};if(state==='game'&&!paused)pause()});
document.querySelectorAll('[data-control]').forEach(btn=>{const key=btn.dataset.control,down=e=>{e.preventDefault();touch[key]=true;try{btn.setPointerCapture(e.pointerId)}catch{}},up=e=>{e.preventDefault();touch[key]=false};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',up)});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
show('intro');
})();