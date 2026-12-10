/* Jumpventure Level Library · Release 6.0.0
   54 handcrafted-and-assembled platform routes across nine worlds, including nine finale boss stages.
   Coordinates use a 480 × 270 virtual canvas. Platforms: [x,y,width,height].
*/
(() => {
 const worlds=[
  {id:"forest",kind:"forest",decor:"forest",music:"forest",names:["DER ERSTE SCHRITT","DIE ALTEN BAUMKRONEN","ÜBER DEM MOOSPFAD","DAS VERBORGENE TAL","DIE WALDLICHTUNG"],sub:"Zwischen Wurzeln, Lichtungen und alten Baumriesen",heights:[[210,188,202,176,198,184,207,177,194,210],[198,174,205,183,164,192,171,202,180,210],[205,181,160,190,170,202,177,155,190,210],[190,165,198,172,153,184,160,195,170,210],[184,158,190,164,148,177,153,185,158,210]],gaps:[40,42,45,47,50],widths:[126,120,114,108,102],mechanic:"springs"},
  {id:"desert",kind:"desert",decor:"desert",music:"desert",wind:true,names:["DIE FLÜSTERNDEN DÜNEN","DURCH DEN SANDSTURM","DIE VERLORENE OASE","ÜBER DIE ROTEN KLIPPEN","DAS HERZ DER WÜSTE"],sub:"Die Dünen wandern und der Wind wird stärker",heights:[[205,185,205,175,198,180,205,170,195,210],[195,172,195,164,188,168,198,158,184,210],[210,180,160,190,165,198,174,154,185,210],[190,162,185,155,180,150,190,160,180,210],[185,155,180,150,172,145,185,152,174,210]],gaps:[42,45,48,51,54],widths:[122,116,110,104,98],mechanic:"wind"},
  {id:"ice",kind:"ice",decor:"ice",music:"ice",slippery:true,names:["ÜBER DEM EWIGEN EIS","DIE FROSTBRÜCKE","DURCH DEN SCHNEEFALL","DIE BLAUE SCHLUCHT","DER GIPFELWIND"],sub:"Spiegelglatte Wege und schmale Eisbrücken",heights:[[195,174,195,165,188,160,190,155,182,210],[188,160,182,150,176,148,185,153,178,210],[180,153,175,145,168,140,180,148,170,210],[175,148,168,138,160,135,174,142,165,210],[168,142,160,132,155,130,168,138,158,210]],gaps:[43,46,49,52,55],widths:[118,112,106,100,94],mechanic:"ice"},
  {id:"lava",kind:"lava",decor:"lava",music:"lava",names:["DER WEG INS GLUTMEER","DIE SCHWARZEN FELSEN","ÜBER DEM LAVASTROM","DIE GLUTKAMMER","DAS FEUERHERZ"],sub:"Aktive Feueröffnungen und schmale sichere Inseln",heights:[[200,178,198,168,190,162,194,165,188,210],[190,168,188,158,182,153,186,158,180,210],[185,160,180,150,174,145,180,150,174,210],[178,153,174,145,168,138,174,145,168,210],[170,145,165,135,160,130,168,138,160,210]],gaps:[44,47,50,53,56],widths:[116,110,104,98,92],mechanic:"vents"},
  {id:"storm",kind:"storm",decor:"storm",music:"storm",wind:true,names:["DIE ERSTEN HIMMELSINSELN","ÜBER DEN WOLKEN","DER STURMKAMM","DIE ZERBROCHENE BRÜCKE","AUGE DES ORKANS"],sub:"Schwebende Inseln, Böen und weite Sprünge",heights:[[195,170,190,160,184,155,180,150,178,210],[188,160,180,150,174,145,178,148,170,210],[180,152,174,142,168,138,172,140,165,210],[172,145,165,135,160,130,166,135,158,210],[165,138,158,128,154,125,160,130,152,210]],gaps:[46,49,52,55,58],widths:[114,108,102,96,90],mechanic:"storm"},
  {id:"crystal",kind:"crystal",decor:"crystal",music:"crystal",slippery:true,names:["DAS LEUCHTENDE TOR","DIE HALLEN DER ECHOS","KRISTALLGARTEN","DIE VERSUNKENE KAMMER","HERZ DER KATAKOMBEN"],sub:"Kristallplattformen, tiefe Schächte und uralte Wächter",heights:[[198,176,195,165,188,160,190,158,182,210],[190,165,185,155,178,148,184,150,176,210],[182,155,176,145,170,138,178,142,168,210],[174,148,168,138,162,132,172,136,162,210],[166,140,160,130,155,125,165,130,155,210]],gaps:[44,47,50,53,56],widths:[114,106,100,94,88],mechanic:"crystal"}
 ,
  {id:"moss",kind:"moss",decor:"moss",music:"moss",names:["DIE VERSUNKENEN TORE","WURZELN DER VERGANGENHEIT","DIE GRÜNE KATHEDRALE","DAS VERGESSENE LABYRINTH","HERZ DER MOOSRUINEN"],sub:"Verwachsene Tempel, bröckelnde Mauern und verborgene Pfade",heights:[[198,178,195,170,188,164,190,160,184,210],[190,168,186,158,180,152,184,154,176,210],[184,160,178,150,172,145,178,148,170,210],[176,152,170,142,164,138,170,142,162,210],[168,145,162,135,158,130,165,136,158,210]],gaps:[45,48,51,54,57],widths:[112,106,100,94,88],mechanic:"springs"},
  {id:"ocean",kind:"ocean",decor:"ocean",music:"ocean",wind:true,names:["LICHT UNTER WASSER","DIE KORALLENBRÜCKE","DURCH DEN BLAUEN GRABEN","DIE VERSUNKENE STADT","ABGRUND DER GEZEITEN"],sub:"Leuchtende Korallen, Strömungen und uralte Tiefsee-Ruinen",heights:[[200,180,198,172,190,165,190,160,184,210],[192,170,188,162,182,155,184,154,178,210],[185,162,180,152,174,145,178,148,170,210],[178,154,172,144,166,138,172,142,164,210],[170,146,164,136,158,130,166,136,158,210]],gaps:[46,49,52,55,58],widths:[110,104,98,92,86],mechanic:"wind"},
  {id:"cosmic",kind:"cosmic",decor:"cosmic",music:"cosmic",slippery:true,names:["DAS ERSTE STERNENFELD","ZWISCHEN DEN ASTEROIDEN","DER NEBELKORRIDOR","DIE SCHWARZE SONNE","AM ENDE DES UNIVERSUMS"],sub:"Schwebende Gesteinsinseln, Sternennebel und kosmische Anomalien",heights:[[195,174,192,166,186,158,188,154,180,210],[188,164,182,154,176,148,180,148,172,210],[180,156,174,146,168,140,174,142,166,210],[172,148,166,138,160,132,168,136,160,210],[164,140,158,130,152,124,162,130,154,210]],gaps:[47,50,53,56,59],widths:[108,102,96,90,84],mechanic:"crystal"}
 ];
 const finaleNames=["DIE WURZEL DES URWALDS","DAS HERZ DER DÜNEN","DER EWIGE GIPFEL","DER FEUERTHRON","DAS AUGE DES STURMS","DIE KRONE DER KRISTALLE","DER VERGESSENE KÖNIG","DER ABGRUNDWÄCHTER","DAS LETZTE STERNENTOR"];
 const bossNames=["WURZELWÄCHTER","DÜNENKOLLOSS","FROSTRIESE","MAGMAKÖNIG","STURM-TITAN","KRISTALLWÄCHTER","STEINHÜTER","TIEFSEEVORSTEHER","ASTRALER HÜTER"];
 const levels=[];
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 worlds.forEach((world,w)=>{
  for(let n=0;n<6;n++){
   const difficulty=w*5+Math.min(n,5),heights=world.heights[Math.min(n,4)],platforms=[[0,225,230,45]],crystals=[[105,187]],enemies=[],hazards=[],vents=[],springs=[];
   let x=230,lastY=225;
   for(let i=0;i<10;i++){
    const variation=((i*7+w*3+n*5)%5)-2;
    const gap=40+difficulty*.78+variation*.65;
    const width=135-difficulty+((i%3)-1)*2;
    x+=gap;
    const y=clamp(heights[i],lastY-22,lastY+20);
    platforms.push([Math.round(x),y,Math.round(width),14]);
    if(i%2===0||n>1)crystals.push([Math.round(x+width*.48),y-27-((i+w)%2)*5]);
    if(i>=2&&i<9&&i%(difficulty>=15?2:3)===0)enemies.push([Math.round(x+width*.48),y-16,x+8,x+width-24]);
    if(difficulty>=30&&i===5)enemies.push([Math.round(x+width*.68),y-16,x+8,x+width-24]);
    const hazardCadence=Math.max(2,5-Math.floor(difficulty/10));
    if(i>=2&&i<9&&(i+w+n)%hazardCadence===0)hazards.push([Math.round(x+width*.62),y-9,18+(n>2?4:0),9]);
    if(w>=2&&i===7)hazards.push([Math.round(x+width*.2),y-9,18,9]);
    if(w>=4&&i===4)hazards.push([Math.round(x+width*.7),y-9,18,9]);
    if(w>=3&&i===7)enemies.push([Math.round(x+width*.35),y-16,x+8,x+width-24]);
    if(world.mechanic==="springs"&&i===2+n%2)springs.push([x+width/2-14,y,28]);
    if(world.mechanic==="vents"&&i>=2&&i<9&&i%3===1)vents.push([x+width/2-13,y,26,22,(i+w+n)*.37]);
    if(world.mechanic==="crystal"&&i>=3&&i<9&&i%3===0)vents.push([x+width/2-12,y,24,18,(i+w+n)*.51]);
    x+=width;lastY=y;
   }
   // A deliberate two-step arrival replaces the old oversized, empty end runway.
   const approachY=clamp(lastY+((n+w)%2?5:-5),145,210);
   const approachX=x+34+difficulty*.22;
   platforms.push([Math.round(approachX),approachY,72,14]);
   const finalX=approachX+72+34+difficulty*.18;
   const finalY=clamp(approachY+((w+n)%3-1)*4,150,210);
   const isBoss=n===5;
   const finalWidth=isBoss?230:184;
   platforms.push([Math.round(finalX),finalY,finalWidth,50]);
   crystals.push([Math.round(finalX+48),finalY-29],[Math.round(finalX+92),finalY-29]);
   const goalX=Math.round(finalX+(isBoss?190:145));
   const level={id:world.id+"-"+String(n+1).padStart(2,"0"),world:w,difficulty,title:n===5?finaleNames[w]:world.names[n],subtitle:world.sub+" · Abschnitt "+(n+1),section:n+1,parTime:Math.round(55+difficulty*1.3),length:goalX+95,start:{x:28,y:180},goal:{x:goalX,y:finalY},platforms,crystals,enemies,hazards,vents,springs,decor:world.decor,music:world.music};
   if(world.wind)level.wind=true;
   if(world.slippery)level.slippery=true;
   if(w===5)level.gravityScale=.9;if(w===7)level.gravityScale=.94;if(w===8)level.gravityScale=.88;
   if(n>=2&&platforms[5])hazards.push([platforms[5][0]+24,platforms[5][1]-9,20,9]);
   if(n>=3&&platforms[8])hazards.push([platforms[8][0]+platforms[8][2]/2,platforms[8][1]-9,22,9]);
   if(isBoss){
    const bossName=bossNames[w];
    const hp=3+Math.floor(w/2);
    level.boss={name:bossName,x:finalX+88,y:finalY-39,min:finalX+34,max:finalX+139,hp,maxHp:hp,speed:38+w*2,pattern:w%3};
   }
   levels.push(level);
  }
 });
 window.JUMPVENTURE_LEVELS=levels;
})();
