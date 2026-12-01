/* Jumpventure Level Library
   Add levels here. Each level is data-only; the engine handles physics, rendering and saves.
   Coordinates use a 480 × 270 virtual canvas. Platforms: [x,y,width,height].
*/
window.JUMPVENTURE_LEVELS = [
 {id:"forest-01",world:0,title:"DER ERSTE SCHRITT",subtitle:"Ein neuer Morgen im alten Wald",length:1900,start:{x:28,y:180},goal:{x:1830,y:190},platforms:[[0,225,230,45],[270,205,130,18],[438,184,120,18],[600,215,170,18],[815,185,120,18],[970,210,160,18],[1175,180,140,18],[1360,210,150,18],[1555,185,140,18],[1735,220,165,50]],crystals:[[120,188],[320,170],[485,148],[705,178],[865,149],[1090,173],[1425,174],[1785,184]],enemies:[[500,164,465,545],[1040,190,985,1110],[1600,165,1570,1670]],hazards:[[690,208,26,10],[1440,203,24,10]],decor:"forest",music:"forest",springs:[[340,205,28]]},
 {id:"desert-01",world:1,title:"DIE FLÜSTERNDEN DÜNEN",subtitle:"Die Sonne kennt jeden Schritt",length:1940,start:{x:28,y:180},goal:{x:1870,y:190},platforms:[[0,225,190,45],[235,204,120,18],[405,180,115,18],[565,210,150,18],[760,185,120,18],[925,210,130,18],[1100,185,150,18],[1295,210,130,18],[1470,180,140,18],[1650,215,290,55]],crystals:[[100,188],[285,169],[450,144],[675,176],[815,151],[1150,150],[1345,174],[1740,179]],enemies:[[460,160,430,490],[990,190,950,1030],[1530,160,1500,1580]],hazards:[[620,203,30,10],[1335,203,25,10]],decor:"desert",music:"desert",wind:true},
 {id:"ice-01",world:2,title:"ÜBER DEM EWIGEN EIS",subtitle:"Wo jeder Atemzug zu Sternen wird",length:1980,start:{x:28,y:180},goal:{x:1910,y:190},platforms:[[0,225,205,45],[250,195,115,18],[410,170,115,18],[570,205,135,18],[750,175,120,18],[920,205,120,18],[1085,175,145,18],[1280,205,125,18],[1450,175,140,18],[1635,210,345,60]],crystals:[[115,188],[300,159],[455,134],[675,171],[800,141],[1130,141],[1330,171],[1710,174]],enemies:[[460,150,430,495],[970,180,940,1020],[1510,150,1480,1560]],hazards:[[620,198,26,10],[1330,198,26,10]],decor:"ice",music:"ice",slippery:true},
 {id:"lava-01",world:3,title:"DER WEG INS GLUTMEER",subtitle:"Mut ist heißer als jedes Feuer",length:2020,start:{x:28,y:180},goal:{x:1950,y:190},platforms:[[0,225,190,45],[235,200,105,18],[390,175,110,18],[545,210,125,18],[715,180,110,18],[870,210,115,18],[1030,180,130,18],[1205,210,115,18],[1365,175,120,18],[1530,205,120,18],[1695,220,325,50]],crystals:[[100,188],[275,164],[435,139],[640,176],[760,149],[1080,149],[1415,144],[1755,188]],enemies:[[435,155,410,470],[920,190,890,970],[1415,155,1380,1470]],hazards:[[595,203,28,10],[1250,203,28,10],[1580,198,28,10]],decor:"lava",music:"lava",vents:[[610,210,28,22,0],[1300,210,28,22,1.2]]}
];
(() => {
 const base=window.JUMPVENTURE_LEVELS.slice();
 const names=[
 ["DER ERSTE SCHRITT","DIE ALTEN BAUMKRONEN","ÜBER DEM MOOSPFAD","DAS VERBORGENE TAL","DIE WALDLICHTUNG"],
 ["DIE FLÜSTERNDEN DÜNEN","DURCH DEN SANDSTURM","DIE VERLORENE OASE","ÜBER DIE ROTEN KLIPPEN","DAS HERZ DER WÜSTE"],
 ["ÜBER DEM EWIGEN EIS","DIE FROSTBRÜCKE","DURCH DEN SCHNEEFALL","DIE BLAUE SCHLUCHT","DER GIPFELWIND"],
 ["DER WEG INS GLUTMEER","DIE SCHWARZEN FELSEN","ÜBER DEM LAVASTROM","DIE GLUTKAMMER","DAS FEUERHERZ"]];
 const subtitles=[
 ["Ein neuer Morgen im alten Wald","Zwischen den hohen Wipfeln","Ein stiller Pfad voller Geheimnisse","Tief im grünen Tal","Das Licht weist dir den Weg"],
 ["Die Sonne kennt jeden Schritt","Der Wind wird stärker","Ein grüner Fleck im Sand","Vorsicht an den Klippen","Die letzte Prüfung wartet"],
 ["Wo jeder Atemzug zu Sternen wird","Der Boden ist spiegelglatt","Der Winter zeigt seine Kraft","Ein tiefer Abgrund","Nur Mut bringt dich hinauf"],
 ["Mut ist heißer als jedes Feuer","Die Felsen sind scharfkantig","Der Strom versperrt den Weg","Hitze und Timing entscheiden","Stelle dich dem Feuerherz"]];
 const expanded=[];
 base.forEach((source,world)=>{for(let n=0;n<5;n++){const level=JSON.parse(JSON.stringify(source));level.id=source.id.replace("-01","-"+String(n+1).padStart(2,"0"));level.title=names[world][n];level.subtitle=subtitles[world][n];level.section=n+1;if(n>0){level.platforms=level.platforms.map((p,i)=>[p[0],Math.max(145,Math.min(225,p[1]+(((i+n)%3)-1)*((n%2)?8:5))),p[2],p[3]]);level.crystals=level.crystals.map((c,i)=>[c[0]+((i+n)%2?8:-5),Math.max(132,Math.min(194,c[1]+((i+n)%3-1)*5))]);level.enemies=level.enemies.map((e,i)=>[e[0]+((n%2)?12:-8),e[1],e[2]+((n%2)?8:-6),e[3]+((n%2)?16:8)]);if(n===1)level.platforms.push([205,210,48,12],[740,180,48,12],[1135,175,48,12]);if(n===2)level.platforms.push([190,196,45,12],[520,190,50,12],[900,188,48,12],[1320,185,48,12]);if(n===3)level.platforms.push([205,185,60,12],[730,205,55,12],[1125,170,60,12],[1510,190,55,12]);if(n===4)level.platforms.push([195,198,48,12],[380,190,55,12],[705,175,50,12],[1060,195,55,12],[1430,165,55,12]);if(n>=2)level.hazards.push([760+n*17,205,20+(n%2)*8,10]);if(n>=3)level.enemies.push([1180+n*12,155,1160+n*12,1240+n*12]);if(n===4)level.hazards.push([1510,200,30,10]);if(world===0&&n===3)level.springs.push([1030,205,28]);if(world===3&&n>=2)level.vents.push([900+n*22,210,28,22,n*.45]);}level.world=world;expanded.push(level);}});
 window.JUMPVENTURE_LEVELS=expanded;
})();
