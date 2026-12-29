import { box, contour } from '@hermretro/hermatic-engine/physics/collision'

// One continuous cross-section in road coordinates. Shafts may start in
// an existing cellar. There is no scene change at the district line.
// Heights are relative to the deep datum, distances to the western mouth.
/** @type {Array<[string,string,number,Array<[string,number,string?,string?]>,number[][],number[][],number[]?]>} */
// prettier-ignore
const cuts = [
  ['flour', 'The Flour Run', 438, [
    ['whispering-pines',9330],['sunset-lake',446,null,'bell']
  ], [[0,0],[105,0],[216,109],[304,109],[401,48],[552,47],[645,-8],[716,-8]],
  [[134,264,-36],[304,409,-89],[447,556,-125]]],
  ['rookery','The Long Footprint',652,[
    ['samehill',7170,'Between Days','bird'],['marsh',695,null,'bird']
  ], [[0,0],[104,0],[330,141],[462,141],[625,32],[702,32],[842,158],[1055,158],[1205,45]],
  [[217,318,26],[349,458,-18],[490,603,-59],[645,738,-102],[772,890,-74],[922,1090,72]]],
  ['nursery','The Root Cellar',868,[
    ['burrows',4750,'The Mother Bed'],['burrows',6500,'The Hatchery','bell'],['waterworks',358,'Pump Gallery','bell']
  ], [[0,0],[96,0],[240,-92],[338,-92],[547,46],[680,46],[903,-123],[1160,-123],[1377,46],[1459,46],[1601,144],[1902,144],[2066,8],[2225,8],[2472,164],[2652,164],[2848,-14],[3098,-14],[3288,80]],
  [[485,634,-38],[668,758,-79],[793,850,-123],[881,1220,-168],[2008,2150,-42],[2188,2380,-83],[2412,2611,-125],[2642,2804,-92]]],
  ['lung','The Mainspring',1084,[
    ['mines',9018,'The Copper Lung','bell'],['mines',10932,'The Bat Cathedral'],['clockwork',324,null,'bell']
  ], [[0,0],[160,0],[304,129],[584,129],[776,-34],[966,-34],[1087,62],[1429,62],[1655,-141],[1810,-141],[2025,21],[2184,21],[2340,146],[2530,146],[2732,-22],[2826,-22]],
  [[162,277,-43],[312,556,-76],[595,734,-89],[762,951,-128],[997,1174,-92],[1220,1434,-60],[2214,2317,0],[2351,2480,-24],[2514,2640,-62]]],
  ['whale','The Sounding',683,[
    ['shore',7034,'Whale Fall'],['coast',273,null,'prism']
  ], [[0,0],[122,0],[307,174],[561,174],[747,16],[919,16]],
  [[168,299,-41],[336,431,-69],[461,554,-103],[604,726,-56]], [58,330,536]],
  ['tide','The Salt Library',591,[
    ['drowned',6437,'Low Street'],['drowned',8423,null,'prism']
  ], [[0,0],[125,0],[316,119],[606,119],[769,-22],[866,-22],[1076,176],[1476,176],[1671,32],[1837,32],[1986,-65]],
  [[354,488,78],[525,627,33],[669,773,-65],[819,1030,-107],[1076,1340,-61],[1376,1551,-30],[1591,1740,-10]],[0,1122,1444]],
  ['choir','The Glass Organ',573,[
    ['twilight-ruins',6940,'Choir Below','bell'],['crystal-caverns',417,'Mirror Grotto','bell']
  ], [[0,0],[231,0],[363,106],[621,106],[829,-54],[942,-54],[1056,21],[1157,21]],
  [[146,256,-45],[288,395,-81],[430,560,-123],[604,763,-98],[809,957,-112]]],
  ['ice','The Thaw',199,[
    ['frost',3800],['frost',6956,'The Blue Hour','bell']
  ], [[0,0],[158,0],[512,208],[694,208],[945,35],[1140,35],[1360,191],[1616,191],[1880,-7],[1998,-7],[2265,200],[2539,200],[2745,55],[2930,55],[3156,-66]],
  [[1064,1220,-8],[1256,1395,-49],[1429,1602,-31],[1640,1830,-55],[2090,2438,14],[2495,2754,2]],[87,1373,1616]],
  ['hush','Platform None',809,[
    ['silent',4913,'Whisper Exchange','prism'],['silent',5750,null,'house'],['silent',7006,'Night Laundry','bell']
  ], [[0,0],[178,0],[335,138],[629,138],[771,15],[957,15],[1088,-50],[1450,-50],[1653,116],[1852,116],[2093,-28]],
  [[375,552,95],[586,667,51],[1046,1217,-96],[1250,1430,-141],[1460,1586,-171],[1620,1788,-121]]],
  ['margin','The Paper Estuary',411,[
    ['edge',7120,null,'prism'],['unfinished',499,null,'ink'],['unfinished',1516,null,'ink']
  ], [[0,0],[172,0],[343,-137],[541,-137],[719,32],[1040,32],[1196,-32],[1294,-32],[1454,93],[1644,93],[1902,-54],[2076,-54]],
  [[83,185,-55],[223,315,-161],[359,606,-195],[633,824,-143],[871,975,-97],[1350,1480,-59],[1519,1678,-102],[1724,1891,-139]]],
  ['weft','The Stitch Below',819,[
    ['seam',5750,null,'prism'],['seam',7374],['rainwell',1007,'The Spring','bell']
  ], [[0,0],[173,0],[398,171],[716,171],[906,10],[1098,10],[1406,258],[1650,258],[1870,119],[2190,119],[2388,284],[2620,284],[2823,412],[2937,412]],
  [[175,344,-45],[390,586,-90],[630,882,-45],[990,1167,-35],[1214,1444,6],[1483,1582,45],[1879,2004,76],[2046,2260,37]]],
  ['orchard','The Lamplighter’s Garden',602,[
    ['amber',7472,null,'bell'],['ember',1465]
  ], [[0,0],[169,0],[386,165],[585,165],[835,-46],[1137,-46],[1282,56],[1397,56],[1545,-42],[1673,-42]],
  [[164,352,-43],[397,507,-87],[535,684,-126],[731,905,-93],[951,1140,-104]]],
  ['zero','The Unlisted Quarter',747,[
    ['silent',8820,null,'zero'],['basin',534,null,'zero']
  ], [[0,0],[96,0],[230,91],[468,91],[629,-31],[822,-31],[966,112],[1107,112],[1244,16],[1314,16]],
  [[132,281,-39],[313,448,-83],[481,571,-123],[609,803,-166],[842,927,-126],[972,1139,-85],[1185,1255,-30]]],
]

export const seals = { hush: 360, choir: 497, margin: 977 }
export const signatures = Object.keys(seals)
export const impression = (id) => 'imprint-' + id
export const memories = [
  'bird',
  'house',
  'splice',
  'empty-tide',
  'zero',
  'homecoming',
  ...signatures.map((id) => 'seal-' + id),
  ...cuts.map(([id]) => impression(id)),
]

export function burrow(districts) {
  for (const s of districts.values()) {
    s.mouths = []
    s.passages = []
  }
  for (const [id, name, datum, entries, bends, spans, pool] of cuts) {
    const mouths = entries.map(([where, at, trail, lock]) => {
      const site = districts.get(where)
      const ground = trail ? site.walks.find((w) => w.trail === trail) : site.floor
      const x = site.left + at
      return { site, x, ground, y: ground.surface(x), lock }
    })
    const first = mouths[0],
      last = mouths.at(-1)
    const start = first.x
    const points = bends.map(([a, v]) => [start + a, datum + v])
    const left = start - 63,
      right = last.x + 63
    const bed = contour([[left, points[0][1]], ...points, [right, points.at(-1)[1]]])
    const cut = {
      id,
      name,
      datum,
      start,
      left,
      right,
      bed,
      mouths,
      steps: [],
      mark: seals[id],
      baffle: null,
      pool: pool && { top: datum + pool[0], from: start + pool[1], to: start + pool[2] },
    }
    // A stone tongue forces a dive under a flooded lintel. The dry
    // path is always wider than the traveller, even at the banks.
    if (cut.pool) {
      const center = (cut.pool.from + cut.pool.to) / 2
      const site = mouths.find((p) => p.site.left <= center && p.site.right >= center).site
      const top = cut.pool.top - 12
      cut.baffle = box(center - 35, top, center + 35, top + 44, {
        site,
        cut,
        id: 'stone-' + id,
        trail: name,
        index: -1,
        surface: () => top,
      })
      cut.steps.push(cut.baffle)
    }
    const stages = [[left, right, 0], ...spans.map(([a, z, v]) => [start + a, start + z, datum + v])]
    for (const site of new Set(mouths.map((p) => p.site))) {
      site.passages.push(cut)
      for (const [index, [a, z, y]] of stages.entries()) {
        const l = Math.max(site.left, a),
          r = Math.min(site.right, z)
        if (l >= r) continue
        const profile =
          index === 0
            ? [[l, bed.surface(l)], ...points.filter(([x]) => x > l && x < r), [r, bed.surface(r)]]
            : [
                [l, y],
                [r, y],
              ]
        cut.steps.push(
          contour(profile, { site, trail: name, id: 'deep-' + id + '-' + index, cut, index }),
        )
      }
    }
    for (const p of mouths) p.site.mouths.push({ ...p, cut })
  }
}
