// Coordinates are local to the new strip of the district. Each walk
// lists its material followed by the corners of its walking edge.
// The final, hidden walk returns to an earlier part of the scene.
// prettier-ignore
export const sky = {
  blank: {
    draft:[808,2,'origami'],
    road: [[174,-85],[301,-85],[485,33],[714,33],[867,114],[1063,114],[1249,-4],[1390,-4],[1505,-95],[1633,-95],[1810,30]],
    walls: [['paper',[545,590,-3],[590,643,-42],[643,690,-4]]],
    walks: [
      ['Margin','paper',290,-131,433,-112],['Line Break','paper',465,-149,568,-149],
      ['Crossed Out','paper',604,-192,768,-192,904,-143],['Carbon Copy','paper',945,-172,1070,-172],
      ['Unwritten','paper',1101,-215,1256,-215],['Second Draft','paper',925,-256,1064,-256],
      ['White Rabbit','paper',616,-294,763,-317,892,-302],
    ],
    signal: [4,1212,'ink','Dip the nib','An erased line shows through the paper.'],
    prize: [657,'Pencil hare','A rabbit in the only patch of shade.'],
    animal: [2,731,'hare',33], worker:[4,1119,1162,'unfinished',null,'The last word was a rabbit.'],
  },
  frames: {
    road: [[135,48],[317,48],[463,-32],[693,-32],[852,58],[972,58],[1149,168],[1379,168],[1596,23],[1780,23]],
    spans:[[723,1070]],walls:[['film',[159,205,12],[205,252,-22],[252,298,10]]],
    walks:[
      ['Gate Negative','film',359,-161,705,-161],['The Rushes','film',819,-201,909,-201],
      ['Stunt Double','film',740,-150,942,-150],['Curtain Call','cloth',969,-108,1162,-88,1308,-2],
      ['Last Seat','tile',1341,40,1466,40],['Intermission','film',943,-245,1013,-232,1216,-191],
    ],
    house:['cinema','The Flicker House',565,0,47,'ramp',-160,-53],
    worker:[0,398,534,'cal','case','A frame still glows after the reel stops.'],
    animal:[3,1095,'cat',35],signal:[1,854,'focus','Thread the projector','The lost frame runs backwards.'],
    prize:[1160,'Still of a running star','Someone moved between two pictures.'],
  },
  deadair:{
    draft:[940,2,'static'],
    road:[[136,12],[282,12],[492,-130],[662,-130],[862,-28],[1000,-28],[1146,95],[1312,95],[1433,39],[1580,39],[1728,-62],[1810,-62]],
    walls:[['metal',[1452,1487,5],[1487,1530,-32],[1530,1565,3]]],
    walks:[
      ['Guy Wire','rope',405,-249,506,-249,560,-199,697,-244],['Insulator','iron',745,-285,835,-285],
      ['East Antenna','iron',870,-333,1014,-333],['Open Channel','rope',681,-377,823,-377],
      ['Cloud Aerial','iron',470,-415,647,-415],['Ghost Signal','static',862,-426,1041,-435,1187,-401],
    ], winch:[471,0],worker:[4,514,623,'mender','case','Stand still and the noise will go away.'],
    signal:[3,714,'still','Listen in silence','A second aerial answers.'],prize:[1142,'Yesterday’s weather','Rain, signed by a cloud.'],
  },
  sleeper:{
    road:[[128,-53],[289,-53],[419,15],[655,15],[885,133],[1135,133],[1341,18],[1545,18],[1662,-40],[1815,-40]],
    spans:[[322,697],[1300,1558]],walls:[['cargo',[465,522,-22],[522,576,-59],[576,619,-18]]],
    walks:[
      ['Pillow Fort','cloth',185,-95,308,-95],['Blue Berth','tile',337,-136,475,-136,625,-128],
      ['Bellows','iron',660,-98,736,-98],['Dining Car','tile',773,-66,1110,-66],
      ['Footplate','iron',1137,-27,1228,-27],['Milk Run','tile',1190,-104,1393,-132,1545,-132],
    ],
    house:['diner','The Night Kitchen',995,3,-56,'ship',155,38],
    worker:[3,805,918,'luz','tray','One hot milk for the last carriage.'],animal:[1,426,'cat',49],
    signal:[3,1086,'steam','Open the samovar','Warm breath thaws the last carriage.'],
    prize:[1502,'Sugar moon','A crescent melts into the cup.'],
  },
  rail:{
    road:[[154,72],[350,72],[476,4],[593,4],[746,-98],[1010,-98],[1188,27],[1260,27],[1451,146],[1602,146],[1784,-13]],
    spans:[[1117,1373]],walls:[['ballast',[202,253,34],[253,303,-6],[303,349,31]]],
    walks:[
      ['Buffer','iron',424,-39,525,-39],['Brake Van','tile',533,-87,616,-87],
      ['West Gantry','iron',647,-130,715,-145],['Semaphore','iron',748,-189,1020,-189],
      ['Switch Points','iron',1058,-150,1199,-103],['Trolley Shed','tile',1238,-56,1552,-56],
      ['Passing Loop','iron',700,-234,986,-249,1102,-198],
    ],house:['ticket','Platform Half',1493,5,-54,'iron',-160,-48],
    worker:[5,1257,1388,'postman','parcel','The arm goes up for empty trains.'],animal:[3,810,'mouse',45],
    signal:[3,956,'signal','Pull the signal arm','A siding rises out of the viaduct.'],prize:[747,'Half ticket','A seat between two stations.'],
  },
  frost:{
    road:[[207,138],[370,138],[522,54],[711,54],[864,-62],[964,-62],[1126,-175],[1264,-175],[1460,-68],[1634,71],[1780,71]],
    walls:[['ice',[219,265,104],[265,309,62],[309,351,103]],['ice',[1134,1173,-206],[1173,1214,-242],[1214,1251,-211]]],
    walks:[
      ['Snow Cave','ice',471,11,618,11],['Serac','ice',633,-32,683,-32],['Cornice Bend','ice',703,-79,797,-99],
      ['North Face','ice',826,-144,961,-144],['Blue Scar','ice',977,-190,1036,-190],
      ['Ice Step','ice',1057,-236,1115,-236],['Avalanche Crown','ice',756,-284,920,-309,1042,-275],['Glacial Eye','ice',1076,-321,1248,-321],
      ['Sun Dog','ice',1282,-365,1456,-328,1543,-298],
    ], animal:[3,881,'goat',33],signal:[7,1201,'chime','Strike the ice','A blue note hangs over the drop.'],
    prize:[1500,'Frozen breath','It fogs the glass from inside.'],
  },
  thumbnail:{
    draft:[1053,5,'pixel'],
    road:[[194,-76],[348,-76],[452,-7],[576,-7],[765,105],[936,105],[1119,-22],[1198,-22],[1386,-122],[1567,-122],[1784,37]],
    walls:[['books',[779,822,66],[822,865,30],[865,912,67]]],
    walks:[
      ['Pixel One','block',210,-122,332,-122],['Selection','block',372,-165,495,-165],
      ['Marquee','block',515,-208,616,-208],['Alias','block',656,-162,743,-162],
      ['Broken Corner','block',782,-121,956,-121],['Invert','block',993,-165,1118,-165],
      ['Little World','block',1153,-212,1277,-212],['Full Size','block',1310,-260,1540,-260,1615,-234],
    ],animal:[4,856,'hare',50],signal:[6,1245,'focus','Widen the frame','The corner unfolds at full size.'],prize:[1559,'Pocket mountain','On the back is a full-sized shadow.'],
  },
  canopy:{
    road:[[177,51],[342,51],[491,-49],[600,-49],[872,120],[1054,120],[1230,24],[1378,24],[1566,-104],[1693,-104],[1817,-44]],
    spans:[[659,1156]],walls:[['root',[192,234,12],[234,278,-23],[278,319,13]]],
    walks:[
      ['Fork','root',470,-93,583,-93],['Honey Limb','root',605,-135,752,-127],
      ['Hive Stair','root',788,-172,916,-172],['Queen’s Door','root',690,-219,827,-219],
      ['Oriole Trail','rope',838,-264,992,-235,1136,-287],['Double Nest','root',1134,-332,1260,-331],
      ['Green Balcony','root',1011,-376,1130,-376],['Cloud Orchard','root',659,-396,783,-422,975,-421],
    ],worker:[2,806,895,'beekeeper',null,'Let the wind do the picking.'],animal:[5,1181,'squirrel',31],
    signal:[6,1044,'wind','Shake down the seeds','A branch uncoils above the hives.'],prize:[688,'Amber feather','Bees have sealed every barb in wax.'],
  },
  cloud:{
    draft:[673,2,'thermal'],
    road:[[160,-92],[324,-92],[472,-21],[662,-21],[799,63],[970,63],[1105,152],[1250,152],[1421,52],[1552,52],[1742,-55]],
    spans:[[366,781],[989,1372]],walls:[['rock',[814,858,27],[858,905,-13],[905,949,25]]],
    walks:[
      ['Rain Gauge','stone',214,-135,323,-135],['Trailing Edge','mist',356,-178,570,-141],
      ['Thunderhead','mist',608,-99,748,-99],['Drifting Shore','mist',783,-138,1049,-152],
      ['Running Wind','mist',1093,-196,1210,-188],['Cold Front','mist',1241,-231,1423,-237],
      ['Anvil','mist',960,-290,1173,-273,1212,-273],
    ],animal:[3,944,'sheep',55],signal:[5,1310,'wind','Free the weather kite','The cloud folds back on itself.'],
    prize:[995,'Quiet thunder','There is a rumble when you shake it.'],
  },
  'moonlit-heights':{
    road:[[136,83],[352,83],[572,-37],[768,-37],[965,-166],[1095,-166],[1305,-41],[1393,-41],[1543,74],[1751,74]],
    walls:[['ice',[166,223,46],[223,275,8],[275,329,42]]],
    walks:[
      ['Snow Porch','ice',495,-151,788,-151],['Moon Gate','stone',821,-194,945,-233],
      ['Rabbit Tracks','ice',991,-277,1117,-277],['High Moon','stone',1147,-323,1331,-323],
      ['Shadow Peak','ice',1369,-276,1476,-240],['Silver Horn','ice',840,-367,1002,-368,1110,-365],
    ],house:['moon','Moonmilk Dairy',660,0,57,'stone',-165,-52],
    worker:[0,532,684,'una',null,'The moon fills that bowl even in daylight.'],animal:[2,1051,'hare',31],
    signal:[3,1189,'still','Wait for the reflection','A second moon rests on the ridge.'],prize:[876,'Silver cream','It tastes of cold mornings.'],
  },
  observatory:{
    road:[[125,-76],[216,-76],[395,53],[704,53],[869,145],[1092,145],[1297,27],[1514,27],[1676,-78],[1770,-78]],
    spans:[[758,1223]],walls:[['brick',[1356,1398,-9],[1398,1445,-49],[1445,1489,-12]]],
    walks:[
      ['Meridian Hall','stone',312,-117,662,-117],['South Bearing','brass',700,-162,831,-162],
      ['Pendulum','brass',858,-206,994,-206],['Transit','brass',1032,-252,1191,-252],
      ['North Bearing','brass',1218,-203,1408,-164],['Eclipse','brass',855,-309,994,-296],
      ['Occultation','brass',618,-352,822,-352],
    ],house:['orbit','House of Orbits',525,0,-40,'spiral',155,49],
    worker:[0,342,468,'cal',null,'One star turns the wrong way.'],animal:[4,1331,'mouse',32],
    signal:[3,1089,'focus','Align the lens','The dark side of the dial comes into view.'],prize:[663,'Brass eclipse','The smallest sun has a dent.'],
  },
  edge:{
    road:[[148,-45],[247,-45],[459,104],[577,104],[800,248],[941,248],[1170,134],[1331,134],[1534,-11],[1670,-11],[1782,52]],
    spans:[[286,717],[1058,1408]],walls:[['stone',[806,845,214],[845,887,174],[887,929,209]]],
    walks:[
      ['Loose Tooth','stone',190,-90,316,-90],['Broken Mile','stone',361,-129,535,-95],
      ['Half Arch','stone',571,-55,751,-33],['Knife','stone',784,-78,905,-78],
      ['Rib','stone',937,-119,1027,-119],['The Last Inch','stone',1064,-162,1219,-162],
      ['Beyond','static',1276,-205,1444,-185,1674,-245],
    ],animal:[1,439,'mouse',25],signal:[5,1173,'still','Look over the edge','The road keeps going after its shadow ends.'],prize:[1625,'Missing mile','It weighs less than the dust on it.'],
  },
  unfinished:{
    road:[[160,41],[357,41],[562,-116],[750,-116],[930,40],[1127,40],[1220,-21],[1360,-21],[1554,-144],[1673,-144],[1838,-29]],
    walls:[['paper',[180,226,1],[226,274,-14],[274,323,3]],['paper',[997,1057,4]]],
    walks:[
      ['Draft Line','paper',592,-161,734,-161],['Rough Cut','paper',764,-200,874,-200],
      ['Glue Seam','paper',904,-220,1064,-188],['Ruler','timber',1103,-229,1331,-229],
      ['Vanishing Point','paper',1378,-275,1510,-275],['Clean Copy','paper',913,-314,1151,-340,1331,-318],
    ],worker:[3,1132,1301,'unfinished',null,'I left one line for you.'],animal:[0,680,'mouse',32],
    signal:[4,1414,'ink','Complete the stroke','A pencil line hardens beneath the ink.'],prize:[961,'First line','It keeps drawing past the edge.'],
  },
}
