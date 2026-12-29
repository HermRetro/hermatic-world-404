// Layouts in section. Coordinates are local to the last bank, including
// negative elevations for climbs. Each route has a way back on foot.
export function detours(site, { ledge, ride, open, animal, local }) {
  const j = site.journey
  function operate(deck, at, device, label, ...targets) {
    const key = 'use-' + device
    const x = j.left + at
    j.device = { ground: deck, x, y: deck.surface(x), label, device, key }
    j.keys.push(key)
    for (const w of targets) w.secret = key
  }
  switch (site.id) {
    case 'deadair': {
      ledge('Ground Wire', 'static', 186, 28, 363)
      ledge('Test Tone', 'static', 395, -19, 472, -35)
      ledge('Coil', 'iron', 501, -79, 617)
      ride('Short Wave', 'pulse', 697, -119, 1019, -234, 46, 4.4, -87)
      const aerial = ledge('Listening Dish', 'iron', 1099, -273, 1298)
      operate(
        aerial,
        1230,
        'tuner',
        'Tune the receiver',
        ledge('Lost Broadcast', 'static', 1321, -314, 1416),
        ledge('The Weather Balloon', 'mist', 1449, -357, 1658, -338),
      )
      local(aerial, 1122, 1169, 'mender', 'case', 'Even the lightning comes in pairs.')
      break
    }
    case 'sleeper': {
      // Start from the eastern cutting, follow the luggage back west.
      ledge('Left Luggage', 'timber', 1465, -48, 1573)
      ledge('Dining Car', 'tile', 1200, -91, 1438, -90)
      ride('Pillow Express', 'pillow', 1111, -131, 660, -149, 52, 5.1, -58)
      const bunk = ledge('Upper Berth', 'linen', 381, -190, 572)
      ledge('Reading Lamp', 'brass', 246, -236, 347)
      open(
        bunk,
        ledge('Night Light', 'dream', 376, -279, 733),
        ledge('Dreaming Spires', 'dream', 767, -320, 1108, -360),
      )
      animal(bunk, 476, 'cat', 68)
      break
    }
    case 'cloud': {
      ride('Wind Kite', 'kite', 263, 8, 599, -216, 47, 5.8, -58)
      ledge('Vapour Trail', 'mist', 685, -256, 933, -291)
      ledge('Thunderhead', 'mist', 967, -336, 1096)
      ledge('Weather Vane', 'iron', 1129, -379, 1293)
      const eye = ledge('The Eye', 'mist', 883, -424, 1098)
      open(
        eye,
        ledge('Silver Lining', 'mist', 648, -400, 845, -390),
        ledge('Rain Shadow', 'mist', 327, -312, 617, -356),
      )
      animal(eye, 991, 'sheep', 63)
      break
    }
    case 'moonlit-heights': {
      ledge('Snowshoe', 'ice', 1350, -36, 1466)
      ledge('Hare Tracks', 'glide', 1105, -111, 1321, -79)
      ride('Waxing Moon', 'crescent', 1021, -153, 791, -317, 46, 5.1, -84)
      const ice = ledge('Lunar Ridge', 'ice', 466, -402, 713, -355)
      local(ice, 520, 645, 'una', null, 'The shadow points the other way at the top.')
      const stone = ledge('Moonstone', 'quartz', 295, -443, 431)
      open(
        stone,
        ledge('Moonbow', 'dream', 463, -485, 752, -506),
        ledge('Dark Side', 'glide', 785, -471, 1230, -334),
      )
      break
    }
    case 'observatory': {
      const sill = ledge('Lens Polisher', 'stone', 174, 42, 318)
      ledge('Tripod', 'brass', 350, -1, 438, -24)
      ledge('Equatorial Mount', 'brass', 470, -69, 661, -91)
      ride('Orrery', 'planet', 738, -136, 1110, -136, 44, 6.5, -186)
      const focus = ledge('Eyepiece', 'brass', 1192, -175, 1387)
      operate(
        focus,
        1329,
        'iris',
        'Open the iris',
        ledge('Red Shift', 'starlight', 1413, -220, 1519),
        ledge('Blue Shift', 'starlight', 1554, -265, 1701),
        ledge('North Star', 'starlight', 1211, -349, 1519, -308),
      )
      local(sill, 208, 285, 'cal', null, 'On clear nights we open both eyes.')
      break
    }
    case 'edge': {
      ledge('Survey Peg', 'stone', 544, -122, 668)
      ledge('Fraying Road', 'block', 699, -156, 867, -108)
      ledge('Dead Pixel', 'block', 895, -143, 950)
      const end = ledge('End of File', 'block', 982, -185, 1117)
      const next = ledge('Carry Bit', 'static', 1153, -231, 1285)
      open(end, next)
      open(
        next,
        ledge('Negative Space', 'block', 1311, -188, 1411),
        ledge('Continuation', 'static', 1443, -132, 1700, -38),
      )
      break
    }
    case 'samehill': {
      // Either peak can be first. Both have to cast their shadows
      // before the reflection can hold the traveller's weight.
      const a = ledge('Yesterday', 'stone', 466, -97, 596)
      const z = ledge('Tomorrow', 'stone', 1324, -97, 1454)
      open(a, ledge('West Shadow', 'dream', 634, -139, 818, -153))
      open(z, ledge('East Shadow', 'dream', 1102, -153, 1286, -139))
      const both = ledge('Today', 'dream', 854, -193, 1066)
      both.secret = 'folded-hill'
      j.keys.push(both.secret)
      j.twins = [a.opens, z.opens]
      animal(a, 530, 'hare', 32)
      animal(z, 1388, 'hare', 32)
      break
    }
    case 'whispering-pines': {
      const stump = ledge('Sap Cut', 'knot', 536, 28, 711)
      ledge('Twisted Bough', 'knot', 739, -16, 944, -51)
      ledge('Red Squirrel', 'knot', 976, -95, 1116)
      ride('Sycamore', 'samara', 888, -137, 588, -264, 47, 4.8, -38)
      const loft = ledge('The Lookout', 'timber', 318, -305, 511)
      open(
        loft,
        ledge('First Smoke', 'knot', 540, -348, 690),
        ledge('Fire Watch', 'timber', 722, -391, 982),
      )
      animal(stump, 635, 'squirrel', 61)
      local(loft, 351, 462, 'hiker', null, 'I can see the bakery chimney from here.')
      break
    }
    case 'sunset-lake': {
      const pier = ledge('East Jetty', 'pier', 190, 12, 370)
      ride('The Tender', 'tender', 454, -27, 936, -27, 52, 6)
      ledge('Boat House', 'tile', 1022, -70, 1190)
      const mast = ledge('Main Topsail', 'sail', 838, -115, 991)
      open(mast, ledge('Topgallant', 'sail', 719, -159, 807), ledge('High Tide', 'sail', 500, -202, 688))
      animal(pier, 287, 'sandpiper', 60)
      break
    }
    case 'twilight-ruins': {
      const ruin = ledge('Choir Stall', 'stone', 817, 66, 889)
      ledge('Chancel', 'stone', 918, 21, 1001, 12)
      ledge('Fallen Vault', 'stone', 759, -33, 886)
      ledge('Rose Window', 'tracery', 659, -78, 731)
      const glass = ledge('Clerestory', 'tracery', 763, -122, 1017, -135)
      operate(
        glass,
        961,
        'organ',
        'Play the pipes',
        ledge('Resonance', 'tracery', 1049, -179, 1191),
        ledge('Evening Hymn', 'tracery', 1226, -219, 1516, -169),
      )
      animal(ruin, 854, 'mouse', 21)
      break
    }
    case 'burrows': {
      ledge('Nut Store', 'root', 862, 99, 966)
      ride('Puffball', 'puff', 787, 58, 685, -89, 45, 4.5, -14)
      const loft = ledge('Moss Bed', 'root', 396, -130, 605, -133)
      ledge('Seed Pocket', 'cap', 251, -172, 362)
      const bank = ledge('Granary', 'root', 395, -215, 628)
      open(
        bank,
        ledge('Catkins', 'root', 658, -252, 808),
        ledge('Nursery', 'root', 837, -265, 1116, -181),
      )
      animal(loft, 520, 'hare', 59)
      break
    }
    case 'undercroft': {
      ledge('Stone Basin', 'stone', 264, 74, 385)
      ledge('Ash Pan', 'iron', 417, 35, 526, -9)
      ledge('Smoke Shelf', 'stone', 555, -53, 685)
      ledge('Flue', 'stone', 715, -97, 811)
      ride('Incense', 'censer', 890, -141, 1210, -141, 43, 4.7, 83)
      const altar = ledge('Votive Loft', 'stone', 1286, -180, 1537)
      open(
        altar,
        ledge('Night Vigil', 'flame', 1107, -213, 1255),
        ledge('Saints’ Row', 'flame', 820, -283, 1076, -255),
      )
      local(altar, 1322, 1495, 'ori', null, 'We each keep one burning.')
      break
    }
    case 'clockwork': {
      ledge('Winding Key', 'brass', 420, -72, 558)
      ride('Long Pendulum', 'pendulum', 640, -114, 1220, -114, 47, 5.3, 136)
      ledge('Minute Hand', 'brass', 1302, -157, 1536, -185)
      const noon = ledge('High Noon', 'brass', 1572, -229, 1692)
      const chime = ledge('One O’Clock', 'tick', 1364, -272, 1542)
      open(noon, chime)
      open(
        chime,
        ledge('Quarter Past', 'tick', 1007, -343, 1332, -311),
        ledge('Half Past', 'tick', 753, -296, 974),
      )
      break
    }
    case 'still': {
      // An undeveloped picture gradually fills in from its four corners.
      const neg = ledge('Exposure', 'photo', 599, 42, 749)
      const fix = ledge('Fixer', 'photo', 778, -1, 872)
      const print = ledge('Silver Bath', 'photo', 908, -44, 1081, -59)
      const frame = ledge('Contact Sheet', 'photo', 1116, -99, 1289)
      open(neg, fix)
      open(fix, print)
      open(print, frame)
      open(
        frame,
        ledge('Flashbulb', 'photo', 917, -142, 1085),
        ledge('Family Portrait', 'photo', 568, -186, 889),
      )
      break
    }
    case 'overflow': {
      ledge('Float Valve', 'iron', 928, 128, 1089)
      ride('Air Lock', 'bubble', 847, 87, 847, -154, 48, 5.5)
      const lip = ledge('Siphon', 'iron', 511, -225, 766, -196)
      ledge('Blowhole', 'iron', 368, -267, 480)
      const vent = ledge('Steam Chest', 'iron', 126, -307, 337)
      open(
        vent,
        ledge('Back Pressure', 'mist', 365, -350, 654),
        ledge('Condensation', 'mist', 692, -304, 1034, -248),
      )
      animal(lip, 643, 'newt', 76)
      break
    }
    case 'underside': {
      ledge('Right Side Up', 'block', 873, -6, 1042)
      ledge('Inverted Sill', 'mirror', 734, -49, 841)
      ledge('Falling Up', 'mirror', 563, -91, 701)
      const roof = ledge('Hanging Square', 'mirror', 359, -136, 527)
      open(
        roof,
        ledge('Reflected Street', 'mirror', 560, -177, 847, -214),
        ledge('Inside Out', 'block', 876, -255, 1208, -307),
      )
      break
    }
    case 'seam': {
      ledge('Pin Cushion', 'linen', 837, 94, 970)
      ledge('Eyelet', 'linen', 754, 51, 803)
      ride('Flying Shuttle', 'shuttle', 882, 9, 1281, -122, 48, 4.9, -21)
      const cloth = ledge('Selvedge', 'linen', 1364, -164, 1559)
      operate(
        cloth,
        1486,
        'loom',
        'Pull the thread',
        ledge('Backstitch', 'stitch', 1116, -207, 1332),
        ledge('Hem', 'stitch', 778, -293, 1084, -248),
      )
      break
    }
    case 'rainwell': {
      ride('Reverse Rain', 'geyser', 552, 162, 552, -140, 49, 5.7)
      const ledgeA = ledge('Tufa Shelf', 'basalt', 638, -186, 831)
      ledge('Dripstone', 'basalt', 863, -227, 960)
      const fountain = ledge('Rain Catcher', 'basalt', 992, -269, 1257)
      open(
        fountain,
        ledge('The Deluge', 'rain', 802, -311, 962),
        ledge('Walking Rain', 'rain', 376, -277, 768, -358),
      )
      animal(ledgeA, 742, 'frog', 60)
      break
    }
    case 'shore': {
      const flat = ledge('Salt Flats', 'reed', 259, 12, 405)
      ride('Island Turtle', 'turtle', 496, -27, 1024, -27, 55, 7.4, -16)
      const shell = ledge('Conch', 'shell', 1113, -68, 1301)
      open(
        shell,
        ledge('Mother of Pearl', 'shell', 1333, -110, 1437),
        ledge('Breaker', 'shell', 1472, -143, 1716, -76),
      )
      animal(flat, 322, 'crab', 33)
      break
    }
    case 'coast': {
      ledge('Keel', 'wreck', 1340, 100, 1560)
      ledge('Anchor Chain', 'chain', 1213, 60, 1306)
      ledge('Gun Deck', 'wreck', 1048, -65, 1180, 19)
      const hull = ledge('Figurehead', 'wreck', 824, -106, 1014)
      ride('Storm Petrel', 'petrel', 737, -147, 398, -275, 48, 5, -46)
      const top = ledge('Beacon Room', 'stone', 138, -316, 315)
      open(
        top,
        ledge('Sea Light', 'beam', 350, -360, 640),
        ledge('Safe Passage', 'beam', 677, -314, 1030, -236),
      )
      animal(hull, 914, 'sandpiper', 60)
      break
    }
    case 'ember': {
      ledge('Fire Ring', 'basalt', 1046, 74, 1175)
      ride('Phoenix Leaf', 'cinder', 963, 32, 1102, -225, 42, 4.8, -58)
      const tree = ledge('Green Shoot', 'knot', 1180, -267, 1371)
      ledge('New Bark', 'knot', 1399, -311, 1491)
      const seed = ledge('Fire Cone', 'knot', 1203, -355, 1368)
      open(
        seed,
        ledge('Second Spring', 'knot', 915, -393, 1168),
        ledge('First Leaves', 'knot', 615, -287, 881, -352),
      )
      animal(tree, 1279, 'squirrel', 65)
      break
    }
    case 'basin': {
      const rim = ledge('Crater Lake', 'quartz', 639, 132, 767)
      ledge('Impact Glass', 'glass', 797, 91, 890)
      ride('Falling Star', 'meteor', 976, 47, 1290, -217, 46, 5.6, -81)
      const comet = ledge('Perihelion', 'starlight', 1372, -263, 1643, -307)
      open(
        comet,
        ledge('Comet Tail', 'starlight', 1088, -323, 1342, -302),
        ledge('Aphelion', 'starlight', 707, -254, 1055, -359),
      )
      animal(rim, 697, 'goat', 36)
      break
    }
  }
}
