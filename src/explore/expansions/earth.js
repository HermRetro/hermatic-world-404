// Below the road. Cut chambers are part of the same collision space as the roof.
// prettier-ignore
export const earth = {
  waterworks:{
    road:[[135,-51],[217,-51],[373,56],[624,56],[778,143],[1002,143],[1240,8],[1388,8],[1559,-95],[1760,-95]],
    spans:[[277,645],[1063,1429]],walls:[['pipe',[1595,1645,-132],[1645,1706,-171],[1706,1744,-130]]],
    hollow:['Air Lock',969,[[339,295],[465,295],[557,215],[594,228],[700,327],[1053,327]]],
    walks:[
      ['Valve House','iron',398,-102,703,-102],['Waste Pipe','iron',744,-58,823,-58],
      ['Piston','brass',857,-14,923,-14],['Bypass','iron',957,29,1084,29],
      ['Drain Lip','stone',1117,29,1187,-22],['Pressure Vessel','brass',737,-147,854,-147],
      ['Water Hammer','iron',889,-192,1070,-192,1300,-152],
    ],house:['pump','The Breathing Station',514,0,68,'iron',-168,-50],
    worker:[0,427,538,'ash','crate','Hear that hiss? It means the boiler is full.'],animal:[3,1011,'newt',32],
    signal:[5,803,'steam','Bleed the valve','Steam drives the old header up.'],prize:[1241,'Singing washer','A tiny ring that whistles in the wind.'],
  },
  undercroft:{
    road:[[202,128],[360,128],[580,-19],[765,-19],[880,55],[1040,55],[1281,198],[1478,198],[1652,94],[1812,94]],
    walls:[['brick',[218,258,89],[258,296,53],[296,336,89]],['stone',[1666,1705,55],[1705,1744,22],[1744,1787,58]]],
    hollow:['Ossuary',1449,[[864,273],[967,273],[1097,368],[1171,382],[1532,382]]],
    walks:[
      ['Choir Stall','stone',598,-65,733,-65],['Blind Arch','stone',765,-109,857,-109],
      ['Vault Spring','stone',894,-156,1052,-156],['Rib Vault','stone',1079,-202,1236,-201,1350,-201],
      ['Rose Window','quartz',989,-244,1116,-246],['Votive','stone',794,-287,956,-287],
      ['Silent Choir','quartz',388,-273,582,-331,758,-331],
    ],animal:[3,1271,'bat',45],signal:[5,835,'chime','Sound the stone','The west choir answers through the wall.'],
    prize:[438,'Glass hymn','The notes can only be read by lamplight.'],
  },
  mines:{
    road:[[146,-47],[329,-47],[535,89],[730,89],[964,246],[1163,246],[1396,79],[1514,79],[1658,-15],[1811,-15]],
    walls:[['ballast',[172,216,-81],[216,272,-120],[272,309,-82]]],
    hollow:['Sunless Seam',1135,[[538,392],[627,392],[714,308],[777,345],[867,430],[1220,430]]],
    walks:[
      ['Skip Track','timber',536,-30,779,-30,928,26],['Spoil Tip','basalt',971,69,1097,69],
      ['Safety Cage','iron',1120,114,1227,114],['Shale','basalt',1247,114,1312,78],
      ['Detonator','iron',781,-79,997,-79],['Blasting Cut','basalt',1031,-110,1152,-110],
      ['Fault Trace','quartz',1192,-153,1397,-124,1492,-153],
    ],house:['assay','The Weigh Office',644,0,-49,'cage',-182,-182],
    worker:[1,982,1084,'mott',null,'A green light means the skip can go up.'],animal:[5,1100,'bat',34],
    signal:[5,1058,'signal','Flag the skip','A vein of quartz clears the rubble.'],prize:[1451,'Hollow nugget','A tiny pick rings inside it.'],
  },
  still:{
    draft:[666,3,'ripple'],
    road:[[187,95],[399,95],[532,24],[691,24],[821,-58],[918,-58],[1112,51],[1267,51],[1489,165],[1670,165],[1822,56]],
    spans:[[441,723],[995,1458]],walls:[['stone',[224,280,56],[280,332,17],[332,377,58]]],
    walks:[
      ['Inlet','stone',1119,5,1257,5],['Blind Pool','stone',1002,-64,1082,-39],
      ['Salt Shelf','quartz',856,-112,971,-106],['Stilled Wave','quartz',622,-120,747,-149,820,-149],
      ['White Eddy','mist',411,-165,573,-165],['After the Rain','mist',607,-211,799,-251,915,-201],
    ],animal:[0,1180,'frog',46],signal:[4,469,'still','Hold your breath','For a moment even the ripples are solid.'],
    prize:[868,'Unbroken ripple','A perfect circle of water.'],
  },
  root:{
    road:[[132,-92],[267,-92],[449,8],[630,8],[823,126],[1010,126],[1126,44],[1324,44],[1467,-47],[1596,-47],[1754,44]],
    walls:[['root',[1476,1510,-88],[1510,1549,-125],[1549,1584,-88]]],
    hollow:['Grub Nursery',971,[[406,302],[527,302],[590,345],[664,345],[699,310],[1057,310]]],
    walks:[
      ['Burl','cap',137,-138,236,-138],['Split Trunk','root',276,-177,416,-155],
      ['Thread Mill','root',456,-116,749,-116],['Yarn','rope',787,-162,902,-144,1031,-185],
      ['Spool','cap',1065,-229,1195,-229],['White Truffle','cap',1225,-187,1336,-187],
      ['Mycelium','cap',841,-250,936,-272,1023,-272],
    ],house:['silk','The Moth Nursery',551,2,75,'library',-152,-39],
    worker:[2,475,593,'ori',null,'That white cap drinks the whole draft.'],animal:[5,1284,'snail',32],
    signal:[4,1100,'wind','Fan the spores','A silver mushroom opens among the roots.'],
    prize:[886,'Sleeping cocoon','It twitches when the wind changes.'],
  },
  overflow:{
    road:[[163,90],[372,90],[535,-9],[700,-9],[881,-103],[1010,-103],[1218,18],[1431,18],[1625,144],[1743,144]],
    spans:[[440,721],[1083,1502]],walls:[['pipe',[205,251,53],[251,300,11],[300,347,51]]],
    walks:[
      ['Outfall','iron',570,-54,684,-54],['Clutch','iron',715,-100,770,-105],
      ['Spillway Crown','stone',797,-148,955,-154],['Intake','stone',988,-199,1112,-199],
      ['Tail Race','hull',1154,-156,1347,-156],['Chain Ferry','iron',1381,-109,1494,-109],
      ['Emergency Sluice','iron',1530,-68,1665,-68],['High Water Mark','mist',1243,-220,1352,-208,1496,-152],
    ],winch:[1636,6],animal:[4,1258,'otter',47],worker:[3,1005,1095,'fen',null,'We lost the bell in a flood.'],
    signal:[5,1460,'steam','Reverse the flow','Spray gathers along the old high water mark.'],
    prize:[1281,'Bottle of spray','Inside, a miniature whirlpool.'],
  },
  underside:{
    road:[[134,54],[328,54],[489,-57],[659,-57],[843,41],[991,41],[1186,-102],[1363,-102],[1501,-24],[1705,122],[1803,122]],
    walls:[['stone',[171,223,16],[223,271,-23],[271,306,19]]],
    walks:[
      ['Anchor Bolt','iron',1201,-147,1334,-147],['Lost Parapet','stone',1009,-191,1160,-191],
      ['Wrong Floor','tile',839,-147,976,-147],['Upstairs Down','tile',556,-139,679,-183,797,-191],
      ['Downspout','iron',420,-178,524,-178],['Reverse Roof','tile',560,-226,719,-265],
      ['Negative Space','static',753,-309,1005,-309,1173,-277],
    ],animal:[1,1080,'bat',51],signal:[5,676,'ink','Trace the missing roof','A house casts its shadow upwards.'],
    prize:[1127,'Upside-down tile','Rain beads on its underside.'],
  },
  rainwell:{
    road:[[183,129],[346,129],[484,215],[701,215],[959,57],[1089,57],[1252,-62],[1428,-62],[1611,36],[1774,36]],
    spans:[[113,422],[762,1128]],walls:[['brick',[1625,1664,-6],[1664,1712,-43],[1712,1751,-4]]],
    walks:[
      ['Copper Cup','brass',505,38,807,38],['Bell Mouth','brass',843,-7,909,-7],
      ['Drip Stone','stone',942,-53,1044,-53],['Echo','stone',806,-97,907,-97],
      ['Siphon','iron',612,-142,766,-142],['Storm Bell','brass',387,-187,577,-187],
      ['Lost Chime','quartz',468,-271,631,-232,742,-232],
    ],house:['barrel','The Rain Tuners',629,0,55,'ship',-170,-58],
    worker:[0,531,654,'mender','case','The little bells fill up first.'],animal:[4,686,'newt',42],
    signal:[5,518,'chime','Peal the storm bell','A strand of rain rings like a harp.'],
    prize:[498,'Raindrop clapper','A last drop that never fell.'],
  },
}
