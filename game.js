(() => {
"use strict";
const $=id=>document.getElementById(id),canvas=$("gameCanvas"),ctx=canvas.getContext("2d",{alpha:false});
const W=480,H=270,GRAVITY=1050,MAX_DT=.032,STORE="jumpventure-save-v4";
const DEFAULT_BINDINGS={left:"KeyA",right:"KeyD",jump:"Space",pause:"Escape"};
const BIOMES=[
 {name:"GRÜNE HÖHEN",sub:"DER RUF DES WALDES",sky:["#70b5bf","#d0dcae"],far:"#91b69a",mid:"#527e68",near:"#315c4d",ground:"#765b45",top:"#9acb70",rock:"#59483e",accent:"#ffe18b",enemy:"#c77c58",hazard:"#d85c52",kind:"forest"},
 {name:"SANDMEER",sub:"DAS FLÜSTERN DER DÜNEN",sky:["#e9a46c","#f7d29a"],far:"#e1b17c",mid:"#c78b61",near:"#a9654d",ground:"#a85e42",top:"#e8bd71",rock:"#78483c",accent:"#fff0a5",enemy:"#9c5e4d",hazard:"#91483d",kind:"desert"},
 {name:"FROSTGIPFEL",sub:"DURCH DEN EWIGEN WINTER",sky:["#5e91b8","#d2eff0"],far:"#a8d1d9",mid:"#6e9db5",near:"#47758e",ground:"#68899a",top:"#d3f0e9",rock:"#49677e",accent:"#c1fff6",enemy:"#799ebd",hazard:"#6ca8c5",kind:"ice"},
 {name:"GLUTKERN",sub:"AM RAND DES FEUERMEERS",sky:["#342d50","#b35a54"],far:"#795064",mid:"#5a3b54",near:"#382d42",ground:"#493847",top:"#ed8150",rock:"#282638",accent:"#ffd06b",enemy:"#b95b4d",hazard:"#ff9146",kind:"lava"}
];
let save=loadSave(),legacySettings=save.settings||{},settings={sound:true,effects:true,controlMode:legacySettings.controlMode||(legacySettings.touch===false?"keyboard":"auto"),keybinds:{...DEFAULT_BINDINGS,...legacySettings.keybinds}},state="intro",worldIndex=0,levelIndex=0,level=null,player=null,camera=0,coins=0,keys={},touch={},particles=[],frame=0,last=0,raf=0,paused=false,shake=0,audio=null,elapsed=0,jumpWasDown=false,gamepadJumpWasDown=false,waitingForBind=null,autoControlOverride=null;
function loadSave(){try{return JSON.parse(localStorage.getItem(STORE))||JSON.parse(localStorage.getItem("jumpventure-save-v3"))||{totalCoins:0,unlocked:0,best:0,lastWorld:0,settings:{}}}catch{return{totalCoins:0,unlocked:0,best:0,lastWorld:0,settings:{}}}}
function persist(){save.settings=settings;try{localStorage.setItem(STORE,JSON.stringify(save))}catch{}}
function show(name){["intro","menu","game","settings"].forEach(k=>$(k).classList.toggle("hidden",k!==name));state=name}
function resolvedControlMode(){if(settings.controlMode==="keyboard"||settings.controlMode==="touch")return settings.controlMode;return autoControlOverride||(window.matchMedia?.("(pointer:coarse)").matches||navigator.maxTouchPoints>0?"touch":"keyboard")}
function applyControlMode(){const mode=resolvedControlMode();$("game").classList.toggle("control-touch",mode==="touch");$("game").classList.toggle("control-keyboard",mode==="keyboard");$("controlModeHelp").textContent=settings.controlMode==="auto"?(mode==="touch"?"Touchgerät erkannt · Bildschirmsteuerung aktiv":"Tastaturgerät erkannt · Bildschirmsteuerung ausgeblendet"):mode==="touch"?"Touch-Steuerung ist aktiv.":"PC-Steuerung ist aktiv · Bildschirmknöpfe ausgeblendet";return mode}
function keyLabel(code){return ({Space:"LEERTASTE",Escape:"ESC",ArrowLeft:"←",ArrowRight:"→",ArrowUp:"↑",ArrowDown:"↓",ShiftLeft:"SHIFT",ControlLeft:"STRG",AltLeft:"ALT",Enter:"ENTER"})[code]||code.replace(/^Key|^Digit/,"").replace(/^Numpad/,"NUM ")}
function updateKeybindUI(){document.querySelectorAll("[data-bind]").forEach(button=>{const action=button.dataset.bind;button.textContent=waitingForBind===action?"TASTE DRÜCKEN…":keyLabel(settings.keybinds[action]);button.classList.toggle("listening",waitingForBind===action)})}
function sound(freq=440,duration=.08,type="square",volume=.022){if(!settings.sound)return;try{audio||=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}catch{}}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));ctx.imageSmoothingEnabled=false}
if("ResizeObserver"in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener("resize",resize);
function updateMenu(){$("menuCoins").textContent=String(save.totalCoins).padStart(3,"0");$("continueButton").style.opacity=save.best>=0&&save.lastWorld!==undefined?".95":".65"}
function stars(){for(let i=0;i<55;i++){const e=document.createElement("i");e.className="intro-star";e.style.left=Math.random()*100+"%";e.style.top=Math.random()*100+"%";e.style.animationDelay=(-Math.random()*3)+"s";$("introStars").append(e)}}
stars();
let introTimer=setTimeout(enterMenu,3200);
function enterMenu(){if(state!=="intro")return;clearTimeout(introTimer);show("menu");updateMenu()}
$("skipIntro").onclick=enterMenu;$("intro").addEventListener("pointerdown",enterMenu);
window.addEventListener("keydown",e=>{if(waitingForBind){e.preventDefault();if(e.code==="Escape"){waitingForBind=null;updateKeybindUI();return}settings.keybinds[waitingForBind]=e.code;waitingForBind=null;updateKeybindUI();persist();sound(620,.06);return}if(state==="intro"&&e.code!=="Tab"){enterMenu();return}if(state==="game"&&settings.controlMode==="auto")autoControlOverride="keyboard";if(Object.values(settings.keybinds).includes(e.code)||["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))e.preventDefault();keys[e.code]=true;if(state==="game"&&(e.code===settings.keybinds.pause||e.code==="Escape")){if(paused)resume();else pause()}if(state==="game")applyControlMode()});
window.addEventListener("keyup",e=>{keys[e.code]=false});
document.addEventListener("pointerdown",e=>{if(state==="game"&&settings.controlMode==="auto"&&e.pointerType==="touch"){autoControlOverride="touch";applyControlMode()}});
window.addEventListener("blur",()=>{keys={};touch={};if(state==="game"&&!paused)pause()});
document.querySelectorAll(".world-card").forEach(card=>card.addEventListener("click",()=>{worldIndex=Number(card.dataset.world);document.querySelectorAll(".world-card").forEach(c=>c.classList.toggle("selected",c===card));sound(520,.06)}));
$("settingsOpen").onclick=()=>{show("settings");$("soundSetting").checked=settings.sound;$("effectsSetting").checked=settings.effects;$("controlModeSetting").value=settings.controlMode;updateKeybindUI();applyControlMode()};
$("settingsClose").onclick=()=>{waitingForBind=null;show("menu");updateMenu()};
$("soundSetting").onchange=e=>{settings.sound=e.target.checked;persist()};
$("effectsSetting").onchange=e=>{settings.effects=e.target.checked;persist()};
$("controlModeSetting").onchange=e=>{settings.controlMode=e.target.value;autoControlOverride=null;persist();applyControlMode()};
document.querySelectorAll("[data-bind]").forEach(button=>button.addEventListener("click",()=>{waitingForBind=button.dataset.bind;updateKeybindUI()}));
$("resetKeys").onclick=()=>{settings.keybinds={...DEFAULT_BINDINGS};waitingForBind=null;updateKeybindUI();persist()};
$("resetSave").onclick=()=>{if(confirm("Wirklich alle Kristalle und Fortschritte löschen?")){save={totalCoins:0,unlocked:0,best:0,lastWorld:0,lastLevel:0,settings};persist();show("menu");updateMenu()}};
function startGame(index=worldIndex){const found=window.JUMPVENTURE_LEVELS.findIndex(item=>item.world===index);startLevel(found>=0?found:0)}
function startLevel(index=levelIndex){levelIndex=index;level=structuredClone(window.JUMPVENTURE_LEVELS[levelIndex]);worldIndex=level.world;const biome=BIOMES[worldIndex];coins=0;camera=0;particles=[];paused=false;elapsed=0;frame=0;shake=0;jumpWasDown=false;player={x:level.start.x,y:level.start.y,vx:0,vy:0,w:13,h:22,face:1,ground:false,coyote:0,buffer:0,invuln:0,pose:"idle",poseTime:0,anim:0,land:0,alive:true};level.platforms=level.platforms.map(([x,y,w,h])=>({x,y,w,h}));level.crystals=level.crystals.map(([x,y])=>({x,y,taken:false,phase:(x%31)/5}));level.enemies=level.enemies.map(([x,y,min,max],i)=>({x,y,min,max,baseX:x,v:(i%2?1:-1)*36,alive:true,phase:i}));level.hazards=level.hazards.map(([x,y,w,h])=>({x,y,w,h}));level.vents=(level.vents||[]).map(([x,y,w,h,offset])=>({x,y,w,h,offset,phase:0,active:false}));level.decor=Array.from({length:12},(_,i)=>({x:(i*257+113)%level.length,y:205+(i*11)%35,size:2+(i%3),phase:i*.7}));$("coinCount").textContent="000";$("hudWorldNo").textContent="WELT "+String(worldIndex+1).padStart(2,"0");$("hudWorldName").textContent=biome.name;$("levelProgress").style.width="0%";$("progressPercent").textContent="0%";["pauseOverlay","gameOverOverlay","completeOverlay"].forEach(id=>$(id).classList.add("hidden"));autoControlOverride=null;applyControlMode();show("game");resize();toast(biome.name,level.title);last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);save.lastWorld=worldIndex;save.lastLevel=levelIndex;persist()}
$("playButton").onclick=()=>startGame(worldIndex);$("continueButton").onclick=()=>{if(Number.isInteger(save.lastLevel)&&window.JUMPVENTURE_LEVELS[save.lastLevel])startLevel(save.lastLevel);else startGame(save.lastWorld??worldIndex)};
function toast(a,b){const el=$("levelToast");const section=window.JUMPVENTURE_LEVELS.slice(0,levelIndex+1).filter(item=>item.world===worldIndex).length;el.innerHTML="<small>WELT "+String(worldIndex+1).padStart(2,"0")+" · ABSCHNITT "+String(section).padStart(2,"0")+"</small><b>"+a+"</b>";el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2200)}
function pause(){if(state!=="game"||!player?.alive||paused)return;paused=true;$("pauseOverlay").classList.remove("hidden");sound(260,.12)}
function resume(){$("pauseOverlay").classList.add("hidden");paused=false;last=performance.now();raf=requestAnimationFrame(loop)}
$("pauseButton").onclick=pause;$("resumeButton").onclick=resume;$("restartButton").onclick=()=>startLevel(levelIndex);$("retryButton").onclick=()=>startLevel(levelIndex);
function backMenu(){cancelAnimationFrame(raf);show("menu");updateMenu()}
$("exitButton").onclick=backMenu;$("gameOverMenu").onclick=backMenu;$("completeMenu").onclick=backMenu;
$("nextButton").onclick=()=>{if(levelIndex+1<window.JUMPVENTURE_LEVELS.length)startLevel(levelIndex+1);else backMenu()};
function gameOver(){if(!player.alive)return;player.alive=false;player.pose="hurt";shake=8;sound(100,.3,"sawtooth",.04);setTimeout(()=>$("gameOverOverlay").classList.remove("hidden"),400)}
function complete(){if(paused)return;paused=true;save.unlocked=Math.max(save.unlocked,worldIndex+1);save.best=Math.max(save.best,worldIndex+1);persist();sound(680,.13,"triangle",.04);$("completeText").textContent="Du hast "+BIOMES[worldIndex].name+" gemeistert. Ein weiterer Teil deiner Reise ist geschafft.";$("resultCoins").textContent=coins;$("resultTime").textContent=formatTime(elapsed);$("nextButton").innerHTML=levelIndex+1<window.JUMPVENTURE_LEVELS.length?"NÄCHSTER ABSCHNITT <b>→</b>":"ZURÜCK ZUM MENÜ <b>↗</b>";setTimeout(()=>$("completeOverlay").classList.remove("hidden"),300)}
function formatTime(s){const n=Math.floor(s);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")}
function burst(x,y,color,n=8){if(!settings.effects)return;for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*95,vy:-25-Math.random()*100,life:.35+Math.random()*.45,max:.8,color,size:1+Math.floor(Math.random()*3)})}
function overlaps(a,b){return a.x+a.w>b.x&&a.x<b.x+b.w&&a.y+a.h>b.y&&a.y<b.y+b.h}
function inputState(){let left=keys[settings.keybinds.left]||touch.left,right=keys[settings.keybinds.right]||touch.right,jump=keys[settings.keybinds.jump]||touch.jump;let gp=navigator.getGamepads?.()[0];if(gp){left=left||gp.axes[0]<-.35||gp.buttons[14]?.pressed;right=right||gp.axes[0]>.35||gp.buttons[15]?.pressed;jump=jump||gp.buttons[0]?.pressed||gp.buttons[1]?.pressed||gp.buttons[12]?.pressed}return{left,right,jump}}
function update(dt){if(paused||!player.alive)return;elapsed+=dt;const input=inputState(),p=player,wasGround=p.ground;
if(input.left){p.vx-=900*dt;p.face=-1}else if(input.right){p.vx+=900*dt;p.face=1}else p.vx*=Math.pow(level.slippery?.16:.0007,dt);
if(level.wind)p.vx+=Math.sin(elapsed*1.35)*30*dt;p.vx=Math.max(-178,Math.min(178,p.vx));
if(input.jump&&!jumpWasDown)p.buffer=.13;jumpWasDown=input.jump;p.buffer=Math.max(0,p.buffer-dt);
if(p.buffer>0&&(p.ground||p.coyote>0)){p.vy=-410;p.ground=false;p.coyote=0;p.buffer=0;p.pose="jump";p.poseTime=0;sound(350,.09,"square",.018);burst(p.x+6,p.y+21,BIOMES[worldIndex].accent,5)}
p.vy=Math.min(620,p.vy+GRAVITY*dt);const oldY=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.ground=false;
for(const plat of level.platforms){if(p.x+p.w>plat.x&&p.x<plat.x+plat.w&&oldY+p.h<=plat.y+5&&p.y+p.h>=plat.y&&p.vy>=0){p.y=plat.y-p.h;p.vy=0;p.ground=true;if(level.springs?.some(s=>p.x+p.w>s[0]&&p.x<s[0]+s[2])){p.vy=-500;p.ground=false;sound(220,.12,"triangle",.025);burst(p.x+6,p.y+20,"#c7f18d",10)}}}
if(p.ground&&!wasGround){p.land=.14;burst(p.x+6,p.y+21,"#e4dfbd",4);sound(145,.035,"triangle",.009)}
if(!p.ground&&wasGround)p.coyote=.11;else p.coyote=Math.max(0,p.coyote-dt);
p.x=Math.max(0,Math.min(level.length-p.w,p.x));if(p.y>H+70){gameOver();return}
for(const c of level.crystals){c.phase+=dt*4;if(!c.taken&&Math.abs(p.x+6-c.x)<13&&Math.abs(p.y+10-(c.y+Math.sin(c.phase)*2.5))<17){c.taken=true;coins++;save.totalCoins++;persist();$("coinCount").textContent=String(coins).padStart(3,"0");sound(760,.08,"sine",.025);burst(c.x,c.y,"#fff0a5",9)}}
for(const e of level.enemies){if(!e.alive)continue;e.x+=e.v*dt;if(e.x<e.min||e.x>e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.v*=-1}const box={x:e.x,y:e.y,w:17,h:15};if(p.invuln<=0&&overlaps(p,box)){if(p.vy>55&&p.y+p.h<e.y+10){e.alive=false;p.vy=-255;sound(180,.1);burst(e.x+8,e.y,"#ffc778",11)}else{p.invuln=1.1;p.vx=p.x<e.x?-180:180;p.vy=-205;p.pose="hurt";p.poseTime=0;shake=5;sound(115,.16,"sawtooth",.035)}}}
for(const h of level.hazards){if(overlaps(p,h)&&p.invuln<=0){p.invuln=.9;p.vy=-220;p.vx=-p.face*140;shake=5;sound(100,.1,"sawtooth",.02);burst(p.x+6,p.y+12,BIOMES[worldIndex].hazard,7)}}
for(const v of (level.vents||[])){v.phase=(elapsed+v.offset)%2.7;v.active=v.phase<.95;if(v.active&&overlaps(p,{x:v.x,y:v.y-v.h,w:v.w,h:v.h})&&p.invuln<=0){p.invuln=1;p.vy=-240;p.vx=-p.face*150;shake=5;burst(p.x+6,p.y+10,"#ff9b4d",10)}}
if(p.invuln>0)p.invuln-=dt;if(p.ground&&(input.left||input.right)&&Math.abs(p.vx)>22)p.anim+=dt*Math.abs(p.vx)*.007;p.poseTime+=dt;if(p.land>0)p.land-=dt;
if(!p.ground)p.pose=p.vy<0?"jump":"fall";else if(p.land>0)p.pose="land";else if((input.left||input.right)&&Math.abs(p.vx)>22)p.pose="run";else p.pose="idle";
camera=Math.max(0,Math.min(level.length-W,p.x-W*.36));const percent=Math.min(100,Math.floor(p.x/(level.length-50)*100));$("levelProgress").style.width=percent+"%";$("progressPercent").textContent=percent+"%";
for(const q of particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=230*dt;q.life-=dt}particles=particles.filter(q=>q.life>0);
if(p.x+p.w>level.goal.x)complete()}
function R(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()}
function background(){const b=BIOMES[worldIndex],g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,b.sky[0]);g.addColorStop(1,b.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
if(b.kind==="forest"){R(390,28,34,34,"#ffe7a5");R(398,20,18,8,"#ffe7a5");for(let i=0;i<4;i++){const x=((i*177-camera*.12)%650+650)%650-50;R(x,120,13,100,"#47755e");R(x-13,101,39,45,i%2?"#4d8c68":"#5b9b70");R(x-8,86,29,30,"#6aaa75")}}
if(b.kind==="desert"){R(390,28,39,39,"#fff0b0");for(let i=0;i<3;i++){const x=((i*225-camera*.1)%700+700)%700-60;poly([[x,200],[x+65,155],[x+145,200]],i%2?"#d39b6d":"#e4b47d");R(x+24,166,45,3,"#f1cb8b")}}
if(b.kind==="ice"){R(395,30,31,31,"#e4ffff");for(let i=0;i<28;i++){const x=(i*83+Math.floor(frame*.25))%480,y=(i*47)%180;R(x,y,1,1,"#eaffff")}}
if(b.kind==="lava"){R(390,28,39,39,"#ffb45e");R(383,22,53,6,"#ffb45e");for(let i=0;i<4;i++){const x=((i*170-camera*.12)%700+700)%700-60;poly([[x,205],[x+45,115+(i%3)*16],[x+110,205]],i%2?"#70465a":"#59394f");R(x+42,110,5,12,"#b85c50")}}
const far=b.far,mid=b.mid,near=b.near;
for(let i=-1;i<4;i++){let x=((i*130-camera*.13)%700+700)%700-100;poly([[x,224],[x+54,125+(i%3)*12],[x+140,224]],far);x=((i*175-camera*.27)%800+800)%800-100;poly([[x,244],[x+67,158+(i%2)*12],[x+170,244]],mid)}
if(b.kind==="forest"){for(let i=0;i<4;i++){let x=((i*177-camera*.38)%650+650)%650-40;R(x,166,9,83,"#684b3e");poly([[x-17,176],[x+4,123],[x+25,176]],near);poly([[x-13,151],[x+4,104],[x+21,151]],"#39765a")}}
if(b.kind==="desert"){for(let i=0;i<3;i++){let x=((i*225-camera*.25)%700+700)%700-50;R(x,188,4,36,"#9d6349");R(x-5,184,14,4,"#d9aa70");R(x-2,177,4,8,"#64804e");R(x+3,180,4,5,"#64804e")}}
if(b.kind==="ice"){for(let i=0;i<4;i++){let x=((i*175-camera*.32)%650+650)%650-30;poly([[x,210],[x+22,125],[x+39,210]],"#d5eff0");poly([[x+10,170],[x+22,125],[x+29,170]],"#f4ffff")}}
if(b.kind==="lava"){for(let i=0;i<4;i++){let x=((i*170-camera*.3)%650+650)%650-30;poly([[x,212],[x+25,132],[x+49,212]],"#493347");R(x+18,136,4,10,"#ed7850");R(x+12,146,3,7,"#ffb45e")}}
}
function platform(p){const b=BIOMES[worldIndex];R(p.x,p.y+5,p.w,p.h,b.rock);R(p.x,p.y,p.w,5,b.top);R(p.x,p.y+5,p.w,2,b.ground);for(let x=p.x+10;x<p.x+p.w-5;x+=27){R(x,p.y+12,4,2,b.ground)}
if(b.kind==="forest"){for(let x=p.x+5;x<p.x+p.w;x+=25){R(x,p.y-3,3,3,"#d8e9a2");R(x+5,p.y-2,2,2,"#d8e9a2")}}
if(b.kind==="desert"){for(let x=p.x+8;x<p.x+p.w;x+=29){R(x,p.y+8,7,2,"#d99b60")}}
if(b.kind==="ice"){for(let x=p.x+8;x<p.x+p.w-5;x+=23){R(x,p.y+1,8,2,"#f1ffff");R(x+3,p.y+7,2,5,"#9fcbd7")}}
if(b.kind==="lava"){for(let x=p.x+8;x<p.x+p.w;x+=28){R(x,p.y-3,8,3,"#ffb15e");R(x+2,p.y-6,3,3,"#ffda78")}}}
function hero(p){const run=Math.floor(p.anim*4)%4,air=p.pose==="jump"||p.pose==="fall",af=Math.floor(p.poseTime*8)%3,legA=air?(p.pose==="jump"?[-3,-1,1][af]:[1,2,0][af]):p.pose==="land"?2:[0,2,4,1][run],legB=air?(p.pose==="jump"?[1,2,0][af]:[-1,1,2][af]):p.pose==="land"?2:[3,0,1,4][run],arm=air?(p.pose==="jump"?-4:3):[0,2,0,-2][run],blink=p.pose==="hurt"&&Math.floor(frame/4)%2===0;
ctx.save();ctx.translate(Math.round(p.x+6),Math.round(p.y));if(p.face<0)ctx.scale(-1,1);if(p.invuln>0&&Math.floor(frame/4)%2===0)ctx.globalAlpha=.4;
R(-5,5,10,12,"#2c4050");R(-5,3,10,9,"#e7a16d");R(-6,0,12,5,"#4a3548");R(-8,3,4,3,"#4a3548");R(4,3,4,3,"#4a3548");
if(!blink){R(-2,7,2,3,"#29334b");R(3,7,2,3,"#29334b")}else R(-2,8,2,1,"#29334b");
R(-5,13,10,8,"#58bb82");R(-6,14,2,5,"#34795e");R(4,14,2,5,"#34795e");R(-7,14+arm,3,5,"#e7a16d");R(5,14-arm,3,5,"#e7a16d");R(-5,20,10,3,"#344b68");
R(-4,22+legA,3,4,"#e7a16d");R(1,22+legB,3,4,"#e7a16d");R(-5,25+legA,5,2,"#49374a");R(1,25+legB,5,2,"#49374a");
R(-7,1,14,2,"#f6d36e");R(-5,-2,10,3,"#f6d36e");R(-2,-3,4,2,"#fff2b0");R(-7,12,14,3,"#e45f55");R(4,14,7,3,"#e45f55");
if(p.pose==="jump"){R(-9,8,3,4,"#e7a16d");R(6,7,3,4,"#e7a16d")}ctx.restore()}
function drawWorld(){const b=BIOMES[worldIndex];background();ctx.save();ctx.translate(-Math.floor(camera),0);
for(const d of level.decor){if(d.x<camera-15||d.x>camera+W+15)continue;const x=Math.floor(d.x),y=Math.floor(d.y);if(b.kind==="forest"){R(x,y,2,d.size+4,"#345f4c");R(x-3,y-3,8,5,d.phase%2?"#6da979":"#7bb37b")}
else if(b.kind==="desert"){R(x,y,2,d.size+5,"#9f6549");R(x-3,y+1,8,2,"#e2b875")}
else if(b.kind==="ice"){R(x,y,2,d.size+4,"#eaffff");R(x-2,y+2,6,2,"#94c9dc")}
else{R(x,y,3,d.size+4,"#f19a58");R(x-2,y+3,7,2,"#ffc66d")}}
for(const p of level.platforms)platform(p);
for(const s of (level.springs||[])){R(s[0],s[1]-5,s[2],5,"#f2c56b");R(s[0]+4,s[1]-9,s[2]-8,4,"#fff0a5");R(s[0]+2,s[1]-1,4,4,"#e17d62");R(s[0]+s[2]-6,s[1]-1,4,4,"#e17d62")}
for(const v of (level.vents||[])){R(v.x,v.y,v.w,4,"#5a3441");if(v.active){for(let xx=v.x+2;xx<v.x+v.w;xx+=8)poly([[xx,v.y],[xx+4,v.y-v.h],[xx+8,v.y]],"#ff9b4d");R(v.x+v.w/2-3,v.y-v.h-4,6,4,"#ffd06b")}else{R(v.x+v.w/2-2,v.y-3,4,3,"#a85e50")}}
for(const h of level.hazards){for(let x=h.x;x<h.x+h.w;x+=10)poly([[x,h.y+h.h],[x+4,h.y],[x+8,h.y+h.h]],b.hazard)}
for(const c of level.crystals){if(c.taken)continue;const y=c.y+Math.sin(c.phase)*2.5;R(c.x-2,y-6,5,12,b.accent);R(c.x-5,y-2,10,5,"#fff5cf");R(c.x-1,y-4,2,8,"#fff")}
for(const e of level.enemies){if(!e.alive)continue;const x=Math.round(e.x),y=Math.round(e.y),s=Math.sin(frame*.2+e.phase)*1.5;R(x+2,y+4+s,13,10,b.enemy);R(x,y+8+s,17,7,b.enemy);R(x+3,y+1+s,4,5,"#fff0c9");R(x+11,y+1+s,4,5,"#fff0c9");R(x+4,y+3+s,2,3,"#28334a");R(x+12,y+3+s,2,3,"#28334a");R(x+2,y+15+s,4,2,"#28334a");R(x+12,y+15+s,4,2,"#28334a")}
const gx=level.goal.x;R(gx,level.goal.y-55,4,55,"#29364b");R(gx+4,level.goal.y-53,29,18,b.accent);R(gx+4,level.goal.y-35,21,3,"#fff0c9");R(gx-8,level.goal.y,26,4,"#29364b");
for(const q of particles){ctx.globalAlpha=Math.max(0,q.life/q.max);R(q.x,q.y,q.size,q.size,q.color)}ctx.globalAlpha=1;if(player.alive)hero(player);ctx.restore()}
function draw(){ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);drawWorld()}
function loop(t){if(state!=="game"||paused)return;const dt=Math.min(MAX_DT,(t-last)/1000||.016);last=t;frame++;update(dt);if(shake>0)shake=Math.max(0,shake-24*dt);if(shake){ctx.save();ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);draw();ctx.restore()}else draw();raf=requestAnimationFrame(loop)}
document.querySelectorAll("[data-control]").forEach(btn=>{const key=btn.dataset.control,down=e=>{e.preventDefault();touch[key]=true;try{btn.setPointerCapture(e.pointerId)}catch{}},up=e=>{e.preventDefault();touch[key]=false};btn.addEventListener("pointerdown",down);btn.addEventListener("pointerup",up);btn.addEventListener("pointercancel",up);btn.addEventListener("lostpointercapture",up)});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
show("intro");
})();