// Shore settlements share the horizon, never a floor plan.
// prettier-ignore
export const land = {
  samehill:{
    road:[[149,-103],[291,-103],[485,31],[584,31],[788,-111],[918,-111],[1125,58],[1297,58],[1450,-72],[1637,-72],[1792,51]],
    walls:[['rock',[477,510,-6],[510,548,-43],[548,582,-6]]],
    walks:[
      ['First Summit','timber',172,-148,295,-148],['Second Summit','timber',337,-192,467,-192],
      ['Long Way Around','rope',505,-149,638,-128,767,-173],['Third Summit','stone',810,-215,973,-215],
      ['False Horizon','rope',1011,-175,1203,-122,1341,-158],['Last Summit','timber',1378,-118,1576,-118],
      ['Yesterday’s Hill','static',1009,-258,1133,-258,1325,-319],
    ],worker:[5,1391,1559,'hiker',null,'I can see my own back from here.'],animal:[0,228,'goat',35],
    signal:[3,947,'focus','Line up the peaks','A fourth hill slides into view.'],prize:[1282,'Twice-folded map','The folds never quite meet.'],
  },
  marsh:{
    road:[[182,119],[335,119],[459,48],[722,48],[916,158],[1123,158],[1355,25],[1486,25],[1642,-72],[1819,-72]],
    spans:[[146,405],[743,1192]],walls:[['root',[1657,1709,-113],[1709,1754,-148],[1754,1796,-109]]],
    hollow:['Crayfish Bend',1094,[[464,243],[571,243],[623,186],[680,204],[824,342],[1179,342]]],
    walks:[
      ['Reed Loft','reed',411,-106,758,-106],['Hanging Net','rope',770,-76,838,-56,904,-73],
      ['Eel Pot','pier',935,-30,1047,-30],['Pontoon','hull',1088,16,1256,16],
      ['Plume','reed',813,-151,1015,-151],['Heron’s Watch','reed',1051,-201,1189,-201],
      ['Feather Bed','reed',1224,-244,1361,-261,1500,-225],
    ],house:['reed','Bittern Baskets',603,0,-48,'ship',165,57],
    worker:[0,429,530,'netboy',null,'Herons leave one feather for every fish.'],animal:[2,999,'frog',31],
    signal:[5,1130,'wind','Unbind the rushes','The reeds bend into a nest.'],prize:[1450,'Reed whistle','A tiny frog answers.'],
  },
  'twilight-ruins':{
    road:[[107,66],[335,66],[512,-56],[678,-56],[803,21],[954,21],[1179,155],[1451,155],[1636,48],[1765,48]],
    walls:[['brick',[141,188,30],[188,244,-8],[244,293,27]]],
    hollow:['The Lime Kiln',1374,[[712,148],[800,148],[951,311],[1081,339],[1450,339]]],
    walks:[
      ['Chancel','stone',532,-103,691,-103],['Keystone','stone',720,-148,815,-148],
      ['West Transept','stone',855,-194,997,-194],['Fallen Colonnade','stone',1022,-149,1187,-106,1288,-106],
      ['Masons’ Hut','tile',1321,-60,1534,-60],['Scaffold','timber',1566,-13,1667,-13],
      ['Sun Arch','quartz',614,-236,709,-259,820,-239],
    ],house:['mosaic','Goldleaf Studio',1401,4,56,'ramp',-164,-42],
    worker:[4,1337,1430,'ori',null,'An arch is a circle with half of it buried.'],animal:[0,602,'mouse',43],
    signal:[2,895,'focus','Set the last mirror','Sunlight fills a gap in the arches.'],prize:[659,'Gilt tessera','Part of a much larger eye.'],
  },
  'crystal-caverns':{
    road:[[146,-54],[323,-54],[533,89],[674,89],[912,246],[1087,246],[1340,77],[1519,77],[1709,-31],[1817,-31]],
    spans:[[701,1162]],walls:[['crystal',[172,223,-89],[223,274,-127],[274,312,-95]]],
    walks:[
      ['Cleft','quartz',542,45,661,45],['Geode','quartz',699,0,789,0],
      ['Prism Column','quartz',820,-44,961,-44],['Splinter','quartz',702,-89,815,-89],
      ['Bifurcation','quartz',842,-136,1011,-136],['Violet Fang','quartz',1048,-182,1121,-182],
      ['Split Spectrum','quartz',1162,-226,1345,-226],['White Light','mist',945,-289,1124,-272],
    ],animal:[4,935,'bat',54],signal:[6,1192,'chime','Play the violet note','All the colours sound as one.'],prize:[991,'Clear crystal','A rainbow hiding in a stone.'],
  },
  shore:{
    road:[[189,136],[410,136],[642,3],[882,3],[1041,-90],[1151,-90],[1363,22],[1488,22],[1662,105],[1764,105]],
    spans:[[95,523],[1478,1823]],walls:[['cargo',[239,288,99],[288,340,62],[340,393,102]]],
    walks:[
      ['Pilots’ Walk','pier',566,-138,936,-138],['Leeward','cloth',970,-179,1097,-179],
      ['Weather Cross','timber',1134,-227,1271,-227],['Top Sail','cloth',985,-269,1100,-269],
      ['Crow’s Nest','timber',793,-315,945,-315],['Foremast','rope',452,-323,628,-295,762,-358],
    ],house:['pilot','Lantern Pilots',761,0,73,'spiral',-150,-37],
    worker:[0,594,770,'fen',null,'A sail for the ship that never came in.'],animal:[2,1194,'sandpiper',41],
    signal:[4,835,'signal','Hoist the pilot flag','The old ship raises its last line.'],prize:[504,'Tin spyglass','A single ship sails across its lens.'],
  },
  coast:{
    road:[[158,-81],[310,-81],[487,5],[599,5],[818,138],[1099,138],[1303,9],[1459,9],[1641,-93],[1773,-93]],
    spans:[[394,654],[1243,1501]],walls:[['rock',[1648,1686,-129],[1686,1729,-167],[1729,1764,-132]]],
    hollow:['Smuggler’s Salt Pan',1047,[[421,298],[518,298],[650,365],[702,365],[765,322],[1138,322]]],
    walks:[
      ['Washed Up','hull',160,-128,324,-128],['Boat Hook','timber',354,-119,435,-91],
      ['Beached','hull',472,-50,644,-50],['Barnacle Row','pier',673,-4,1038,-4],
      ['Old Hull','hull',1075,-48,1246,-48],['Rib End','timber',1289,-93,1391,-93],
      ['Whale Road','basalt',1021,-198,1134,-173,1251,-138],
    ],house:['scrim','The Bone Carver',900,3,-65,'ramp',163,42],
    worker:[3,709,793,'ash','crate','If you listen, the bones remember swimming.'],animal:[2,570,'crab',52],
    signal:[5,1323,'chime','Tap the rib','The spine of an old giant surfaces.'],prize:[1068,'Whale ivory','The carving on it is still swimming.'],
  },
  ember:{
    road:[[155,42],[338,42],[507,-70],[667,-70],[882,57],[1027,57],[1191,157],[1369,157],[1592,-5],[1735,-5]],
    walls:[['wood',[182,225,5],[225,271,-36],[271,311,3]]],
    hollow:['Firebreak',1343,[[483,221],[590,221],[742,134],[812,165],[953,307],[1038,341],[1422,341]]],
    walks:[
      ['Ash Bed','basalt',530,-114,660,-114],['Fire Ladder','root',692,-159,847,-137],
      ['Snag','root',884,-183,971,-183],['Firewatch','timber',1008,-224,1212,-224],
      ['Black Bough','root',1251,-178,1420,-157],['Scar','basalt',1453,-112,1524,-112],
      ['Cinder Cone','basalt',1554,-66,1682,-66],['New Growth','root',685,-263,797,-290,969,-268],
    ],animal:[4,1337,'squirrel',51],signal:[3,1076,'steam','Pour water on the coals','Green shoots open under the smoke.'],prize:[719,'Redwood seed','It needed the fire to open.'],
  },
  glass:{
    road:[[123,-34],[306,-34],[546,117],[761,117],[1008,-43],[1167,-43],[1363,89],[1505,89],[1705,-59],[1821,-59]],
    walls:[['crystal',[147,188,-72],[188,234,-108],[234,276,-71]]],
    walks:[
      ['Furnace Gallery','basalt',435,-49,782,-49],['Glassblower','quartz',812,-93,922,-93],
      ['Sand Lens','quartz',960,-138,1161,-138],['Cut Glass','quartz',1195,-185,1326,-185],
      ['Needle Eye','quartz',1068,-226,1152,-226],['Hourglass','quartz',853,-273,1029,-273],
      ['Mirage','mist',540,-264,681,-316,815,-316],
    ],house:['glassworks','The Glass Lung',649,0,-59,'stone',162,47],
    worker:[0,462,567,'mender','case','The sand still falls upwards at noon.'],animal:[2,1082,'snail',45],
    signal:[5,900,'focus','Turn the hourglass','The mirage stays put this time.'],prize:[586,'Grain of time','One second of a very hot afternoon.'],
  },
  silent:{
    road:[[135,-75],[263,-75],[476,69],[607,69],[718,12],[962,12],[1159,119],[1353,119],[1506,36],[1643,36],[1771,-51]],
    walls:[['brick',[488,523,32],[523,560,-7],[560,596,28]],['metal',[1512,1551,1],[1551,1591,-38],[1591,1629,-3]]],
    hollow:['Whisper Exchange',1314,[[668,220],[775,220],[917,331],[994,331],[1038,303],[1392,303]]],
    walks:[
      ['Front Steps','stone',147,-121,264,-121],['Print Row','tile',300,-167,474,-167],
      ['Letter Wire','rope',512,-212,618,-184,713,-219],['Dead Letter Office','tile',749,-176,1024,-176],
      ['Night Edition','cloth',1065,-132,1217,-132],['The Stop','iron',1251,-86,1394,-86],
      ['News Flash','paper',743,-265,952,-275,1104,-311],
    ],house:['press','The Unprinted Times',864,3,59,'iron',-166,-42],
    worker:[3,772,889,'postman','parcel','We print a blank page every morning.'],animal:[4,1146,'cat',42],
    signal:[2,674,'ink','Ink the rollers','A headline stretches over the rooftops.'],prize:[1056,'Tomorrow’s paper','The only story is about you.'],
  },
  basin:{
    draft:[894,2,'gravity'],
    road:[[146,-93],[253,-93],[508,53],[641,53],[930,236],[1111,236],[1292,119],[1431,119],[1626,-27],[1796,-27]],
    walls:[['crystal',[951,993,197],[993,1039,163],[1039,1080,196]]],
    walks:[
      ['Impact','basalt',516,9,627,9],['Oblique','basalt',663,-36,771,-36],
      ['Dark Matter','basalt',802,-82,974,-64],['Meteor Train','quartz',1011,-111,1165,-111],
      ['Apogee','quartz',1207,-154,1384,-154],['Return','mist',993,-197,1168,-197],
      ['Stardust','mist',663,-195,812,-240,956,-240],
    ],animal:[4,1298,'goat',52],signal:[5,1051,'still','Watch the sky','Dust from the tail settles into a trail.'],prize:[712,'Warm meteor','One side still faces the sun.'],
  },
}
