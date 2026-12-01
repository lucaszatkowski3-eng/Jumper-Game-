/* Jumpventure Level Library · Release 2.2.1
   Six worlds with five distinct, progressively harder platform layouts each.
   Coordinates use a 480 × 270 virtual canvas. Platforms: [x,y,width,height].
*/
(() => {
 const worlds=[
  {id:"forest",kind:"forest",decor:"forest",music:"forest",names:["DER ERSTE SCHRITT","DIE ALTEN BAUMKRONEN","ÜBER DEM MOOSPFAD","DAS VERBORGENE TAL","DIE WALDLICHTUNG"],sub:"Zwischen Wurzeln, Lichtungen und alten Baumriesen",heights:[[210,188,202,176,198,184,207,177,194,210],[198,174,205,183,164,192,171,202,180,210],[205,181,160,190,170,202,177,155,190,210],[190,165,198,172,153,184,160,195,170,210],[184,158,190,164,148,177,153,185,158,210]],gaps:[42,44,46,48,50],widths:[122,116,110,104,98],mechanic:"springs"},
  {id:"desert",kind:"desert",decor:"desert",music:"desert",wind:true,names:["DIE FLÜSTERNDEN DÜNEN","DURCH DEN SANDSTURM","DIE VERLORENE OASE","ÜBER DIE ROTEN KLIPPEN","DAS HERZ DER WÜSTE"],sub:"Die Dünen wandern und der Wind wird stärker",heights:[[205,185,205,175,198,180,205,170,195,210],[195,172,195,164,188,168,198,158,184,210],[210,180,160,190,165,198,174,154,185,210],[190,162,185,155,180,150,190,160,180,210],[185,155,180,150,172,145,185,152,174,210]],gaps:[44,48,50,53,56],widths:[116,110,104,98,92],mechanic:"wind"},
  {id:"ice",kind:"ice",decor:"ice",music:"ice",slippery:true,names:["ÜBER DEM EWIGEN EIS","DIE FROSTBRÜCKE","DURCH DEN SCHNEEFALL","DIE BLAUE SCHLUCHT","DER GIPFELWIND"],sub:"Spiegelglatte Wege und schmale Eisbrücken",heights:[[195,174,195,165,188,160,190,155,182,210],[188,160,182,150,176,148,185,153,178,210],[180,153,175,145,168,140,180,148,170,210],[175,148,168,138,160,135,174,142,165,210],[168,142,160,132,155,130,168,138,158,210]],gaps:[45,48,51,54,58],widths:[112,106,100,94,88],mechanic:"ice"},
  {id:"lava",kind:"lava",decor:"lava",music:"lava",names:["DER WEG INS GLUTMEER","DIE SCHWARZEN FELSEN","ÜBER DEM LAVASTROM","DIE GLUTKAMMER","DAS FEUERHERZ"],sub:"Aktive Feueröffnungen und schmale sichere Inseln",heights:[[200,178,198,168,190,162,194,165,188,210],[190,168,188,158,182,153,186,158,180,210],[185,160,180,150,174,145,180,150,174,210],[178,153,174,145,168,138,174,145,168,210],[170,145,165,135,160,130,168,138,160,210]],gaps:[46,50,53,57,60],widths:[110,104,98,92,86],mechanic:"vents"},
  {id:"storm",kind:"storm",decor:"storm",music:"storm",wind:true,names:["DIE ERSTEN HIMMELSINSELN","ÜBER DEN WOLKEN","DER STURMKAMM","DIE ZERBROCHENE BRÜCKE","AUGE DES ORKANS"],sub:"Schwebende Inseln, Böen und weite Sprünge",heights:[[195,170,190,160,184,155,180,150,178,210],[188,160,180,150,174,145,178,148,170,210],[180,152,174,142,168,138,172,140,165,210],[172,145,165,135,160,130,166,135,158,210],[165,138,158,128,154,125,160,130,152,210]],gaps:[48,52,56,60,64],widths:[108,102,96,90,84],mechanic:"storm"},
  {id:"crystal",kind:"crystal",decor:"crystal",music:"crystal",slippery:true,names:["DAS LEUCHTENDE TOR","DIE HALLEN DER ECHOS","KRISTALLGARTEN","DIE VERSUNKENE KAMMER","HERZ DER KATAKOMBEN"],sub:"Kristallplattformen, tiefe Schächte und uralte Wächter",heights:[[198,176,195,165,188,160,190,158,182,210],[190,165,185,155,178,148,184,150,176,210],[182,155,176,145,170,138,178,142,168,210],[174,148,168,138,162,132,172,136,162,210],[166,140,160,130,155,125,165,130,155,210]],gaps:[46,50,54,58,62],widths:[108,100,94,88,82],mechanic:"crystal"}
 ];
 const levels=[];
 worlds.forEach((world,w)=>{
  for(let n=0;n<5;n++){
   const heights=world.heights[n],platforms=[[0,225,230,45]],crystals=[[105,187]],enemies=[],hazards=[],vents=[],springs=[];
   let x=230;
   for(let i=0;i<10;i++){
    const difficulty=w*5+n,gap=38+difficulty*1.65+((i*7+w*3+n)%3)*.5,width=130-difficulty*1.5+((i+w)%2)*7;
    x+=gap;const y=heights[i];platforms.push([x,y,width,14]);
    if(i%2===0||n>1)crystals.push([x+Math.round(width*.48),y-27-((i+w)%2)*5]);
    if(i>=1&&i%(n>=3?2:3)===0)enemies.push([x+Math.round(width*.48),y-16,x+8,x+width-24]);
    if(i>=2&&((i+w+n)%Math.max(2,5-n))===0)hazards.push([x+Math.round(width*.62),y-9,18+(n>2?5:0),9]);if(w>=2&&i===7)hazards.push([x+Math.round(width*.2),y-9,18,9]);if(w>=4&&i===4)hazards.push([x+Math.round(width*.7),y-9,18,9]);if(w>=3&&i===7)enemies.push([x+Math.round(width*.35),y-16,x+8,x+width-24]);
    if(world.mechanic==="springs"&&i===2+n%2)springs.push([x+width/2-14,y,28]);
    if(world.mechanic==="vents"&&i>=2&&i%3===1)vents.push([x+width/2-13,y,26,22,(i+w+n)*.37]);
    if(world.mechanic==="crystal"&&i>=3&&i%3===0)vents.push([x+width/2-12,y,24,18,(i+w+n)*.51]);
    x+=width;
   }
   const endGap=38+(w*5+n)*1.65+((w+n)%3)*.5,endX=x+endGap;platforms.push([endX,220,300,50]);crystals.push([endX+135,184],[endX+225,184]);
   const goalX=endX+245;
   const level={id:world.id+"-"+String(n+1).padStart(2,"0"),world:w,title:world.names[n],subtitle:world.sub+" · Abschnitt "+(n+1),section:n+1,length:goalX+100,start:{x:28,y:180},goal:{x:goalX,y:190},platforms,crystals,enemies,hazards,vents,springs,decor:world.decor,music:world.music};
   if(world.wind)level.wind=true;if(world.slippery)level.slippery=true;if(w===5)level.gravityScale=.9;
   if(n>=2)level.hazards.push([platforms[5][0]+24,platforms[5][1]-9,20,9]);
   if(n>=3){const p=platforms[8];level.hazards.push([p[0]+p[2]/2,p[1]-9,22,9]);}
   if(n===4&&w===3){platforms.push([endX-180,220,480,50]);level.boss={name:"WÄCHTER DES GLUTKERNS",x:endX-105,y:181,min:endX-175,max:endX-55,hp:3,maxHp:3,speed:38};}
   if(n===4&&w===5){platforms.push([endX-190,220,500,50]);level.boss={name:"KRISTALLWÄCHTER",x:endX-110,y:181,min:endX-185,max:endX-45,hp:5,maxHp:5,speed:48};}
   levels.push(level);
  }
 });
 window.JUMPVENTURE_LEVELS=levels;
})();