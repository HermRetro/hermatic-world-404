import { hull, limb, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { fir } from '../scenery/pinewood.js'
import { footing, motes } from '../scenery/near/strip.js'
import { stain } from '../scenery/near/workshop.js'

const { cos, sin, round, PI, max } = Math

// One notch in the echo. The second summit is missing and the kite is
// tethered to the old survey tower instead. Its string follows the bridle.
function downs(add, p) {
  const { dark, trim, face } = stain(p)
  for (const [i, at] of [285, 913, 1541].entries()) {
    add(at, 181, 314, (b, move, ground) => {
      const y = i === 1 ? -98 : -29
      b.d(dark, -47, y, 5, 29 - y)
      b.d(face, -46, y, 2, 29 - y)
      if (i === 1) {
        b.line(dark, -68, 14, -45, y, 4)
        b.line(dark, -22, 14, -45, y, 4)
        for (let n = 0; n < 6; n++) {
          const a = n * 3
          b.line(
            face,
            -45 + (n % 2 ? 1 : -1) * a,
            y + n * 21,
            -45 + (n % 2 ? -1 : 1) * (a + 3),
            y + (n + 1) * 21,
            2,
          )
        }
      }
      const bed = footing(b, p, 124, ground, 6)
      for (let j = -90; j <= 90; j += 6) {
        const h = 7 + b.rnd() * 10
        b.line(p.near, j, bed(j), j + h * 0.4, bed(j) - h)
        b.line(trim, j + h * 0.4, bed(j) - h, j + h * 0.4 + 2, bed(j) - h - 5, 2)
      }
      const red = blend(p.mid, '#d3423b', 0.73),
        gold = blend(p.light, p.mid, 0.09)
      move((b, t) => {
        const u = t * 0.79 - i * 0.92
        const x = 30 + 23 * sin(u),
          v = y - 106 + 13 * sin(1.87 * u)
        let a = -45,
          h = y
        for (let j = 1; j <= 16; j++) {
          const k = j / 16,
            bow = 12 * sin(PI * k)
          const c = -45 + (x + 45) * k + bow,
            d = y + (v - y) * k + bow
          b.line(face, a, h, c, d)
          a = c
          h = d
        }
        const lean = 0.35 * sin(u) - 0.35
        const point = (i, j) => [x + i * cos(lean) - j * sin(lean), v + i * sin(lean) + j * cos(lean)]
        const top = point(0, -24),
          bottom = point(0, 36)
        ;[a, h] = bottom
        for (let j = 1; j <= 22; j++) {
          const c = bottom[0] + j * 3 + 2 * sin(2 * u - j * 0.3)
          const d = bottom[1] + j * 1.6 + sin(u * 3 - j * 0.37) * j * 0.59
          b.line(dark, a, h, c, d)
          if (j % 5 === 2)
            hull(b, red, [
              [c - 4, d - 4],
              [c + 4, d + 4],
              [c + 4, d - 4],
              [c - 4, d + 4],
            ])
          a = c
          h = d
        }
        for (const side of [-1, 1]) {
          const tip = point(side * 22, -5)
          hull(b, dark, [top, tip, bottom])
          const inside = point(side * 20, -5)
          hull(b, side > 0 ? red : gold, [inside, point(0, -22), point(0, -5)])
          hull(b, side > 0 ? gold : red, [inside, point(0, -4), point(0, 32)])
        }
        b.line(dark, ...top, ...bottom)
      })
    })
  }
}

// In the lee of each reed bed the calls pass from the large throat
// pouch to the answering pair. Their feet and the pads bob together.
function chorus(add, p) {
  const { dark, face } = stain(p)
  const sage = blend(p.mid, p.rim, 0.47),
    olive = blend(p.mid, p.rim, 0.29)
  const lemon = blend(p.light, p.rim, 0.43)
  for (const at of [240, 655, 1428, 1698]) {
    add(at, 104, 175, (b, move, ground) => {
      const bed = footing(b, p, 98, ground)
      for (let i = -60; i <= 60; i += 4) {
        const y = bed(i),
          height = b.between(13, 89)
        b.line(i % 3 ? p.near : face, i, y + 3, i + height * 0.12, y - height, 2)
        if (height > 68) b.d(olive, i + height * 0.12 - 1, y - height - 13, 4, 15)
      }
      motes(move, p, 0, -16, 120, 89)
    })
  }
  for (const [at, r, delay] of [
    [1070, 54, 0],
    [1340, 28, 2.1],
    [441, 22, 3.6],
  ]) {
    add(at, r * 2 + 6, r * 3, (b, move) => {
      // A narrow sliver of pool under each pad. Its bank falls away
      // on either side, keeping the reflection local to the caller.
      for (let j = -2 * r; j <= 2 * r; j++) {
        const depth = round(r * 1.8 * (1 - (j / (2 * r)) ** 2))
        b.d(p.near, j, 0, 1, depth)
        b.d(p.mid, j, 0, 1, depth * 0.2)
      }
      move((b, t, found, age) => {
        const elapsed = Number.isFinite(age) ? age : t
        const u = elapsed * 0.86 - delay - 0.62
        const y = round(-r * 0.72 + 2 * sin(t * 1.08 - at))
        const sing = found ? smooth(age * 3 - delay) * max(0, cos(u)) ** 5 : 0
        const blink = sin(t * 1.46 + at) > 0.982
        b.disk(dark, 0, y + r * 0.72, r * 1.61, r * 0.22)
        b.disk(olive, -4, y + r * 0.65, r * 1.54, r * 0.19)
        b.disk(dark, 0, y, r, r * 0.75)
        b.disk(olive, 0, y - 1, r - 3, r * 0.72)
        for (const side of [-1, 1]) {
          const x = side * r * 0.62
          const h = y - r * 0.59
          b.disk(dark, x, h, r * 0.39)
          b.disk(sage, x, h, r * 0.35)
          b.disk(p.near, x, h, r * 0.27)
          if (!blink) {
            b.disk(lemon, x, h, r * 0.225)
            b.disk(dark, x, h, r * 0.19, r * 0.082)
            b.disk(p.light, x - r * 0.1, h - r * 0.094, r * 0.046)
          } else b.disk(olive, x, h, r * 0.27, r * 0.22)
          b.disk(sage, side * r * 0.42, y - r * 0.33, r * 0.45, r * 0.19)
          b.disk(dark, side * r * 0.97, y + r * 0.25, r * 0.3, r * 0.38)
          b.disk(olive, side * r * 0.97, y + r * 0.24, r * 0.25, r * 0.33)
          for (let i = 0; i < 3; i++)
            b.disk(sage, side * (r * 0.68 + i * r * 0.14), y + r * 0.55, r * 0.086, r * 0.046)
        }
        const size = 0.14 + sing * 0.38 + 0.022 * sin(2.3 * t)
        const v = y + r * (0.02 + size)
        b.disk(face, 0, v, r * (0.34 + size * 0.48), r * size)
        b.disk(blend(olive, lemon, 0.48 + 0.45 * sing), 0, v - 2, r * (0.3 + size * 0.43), r * size)
        b.disk(sage, 0, y - r * 0.27, r * 0.69, r * 0.32)
        for (const side of [-1, 1]) {
          b.disk(dark, side * r * 0.15, y - r * 0.33, r * 0.043, r * 0.026)
          b.line(dark, 0, y + r * 0.05, side * r * 0.69, y - r * 0.07, 2)
        }
        for (let i = 0; i < 5; i++) {
          b.d(
            i % 2 ? sage : face,
            r * (sin(t + i * 4) * 0.12 - 0.78 + i * 0.31),
            r * (0.25 + i * 0.064),
            r * (0.18 + 0.08 * sin(t * 2 + i)),
          )
        }
        if (found) {
          halo(b.ctx, 0, v, r, lemon)
          // A resting glow remains visible with motion disabled.
          for (let j = 0; j < 4; j++) {
            const phase = u + j * 2.4
            b.disk(lemon, r * 1.41 * sin(phase), y - r * (1.3 + 0.5 * cos(phase * 2)), 1.5)
          }
        }
      })
    })
  }
}

// The hart stands still among the trunks. Only the shoulder, head and
// ears move. The rack is drawn in the frame of the skull so its tiny
// lights stay on the tines all the way through a nod.
function hart(add, p) {
  const { dark, face, trim } = stain(p)
  for (const [at, h] of [
    [236, 335],
    [588, 206],
    [1250, 254],
    [1624, 365],
  ]) {
    add(at, 151, h + 63, (b, move, ground) => {
      fir(b, p, 42, ground(42), round(h * 0.74), 11, 9)
      fir(b, p, -12, ground(-12), h, 16, -8)
      footing(b, p, 145, ground, 6)
      motes(move, p, 30, -65, 143, 132, true, 8)
    })
  }
  add(910, 188, 260, (b, move, ground) => {
    const leg = (x, knee, to, c) =>
      limb(b, c, [
        [x, -89, 9],
        [knee, -47, 5],
        [to, ground(to) + 4, 3],
      ])
    leg(-50, -57, -48, p.mid)
    leg(29, 33, 45, p.mid)
    leg(-55, -79, -83, dark)
    leg(16, 11, 14, dark)
    b.disk(dark, -20, -92, 68, 26)
    b.disk(dark, -58, -92, 32, 30)
    b.disk(face, -40, -106, 43, 13)
    b.disk(p.near, -41, -99, 42, 15)
    hull(b, trim, [
      [-78, -112],
      [-101, -122],
      [-90, -102],
      [-77, -97],
    ])
    for (let i = 0; i < 16; i++)
      b.disk(trim, b.between(-67, -20), b.between(-107, -88), b.between(0.6, 1.6))
    footing(b, p, 147, ground, 2)
    move((b, t) => {
      const x = 56 + round(4 * sin(t * 0.8)),
        y = -138 + round(11 * max(0, sin(t * 0.8)) ** 3)
      limb(b, dark, [
        [21, -87, 25],
        [x - 17, -114, 18],
        [x, y, 13],
      ])
      limb(b, face, [
        [25, -103, 7],
        [x - 23, -119, 7],
        [x - 6, y, 6],
      ])
      limb(b, trim, [
        [42, -92, 1],
        [x - 2, -112, 4],
        [x + 10, y + 1, 4],
      ])
      for (const side of [-1, 1]) {
        const point = (dx, dy, r) => [x + dx * side, y + dy, r]
        const gold = side === 1 ? trim : blend(p.light, p.mid, 0.22)
        limb(b, gold, [point(0, -7, 4), point(15, -34, 3), point(46, -55, 2), point(58, -78, 1)])
        limb(b, gold, [point(15, -34, 2), point(18, -53, 2), point(12, -65, 1)])
        limb(b, gold, [point(34, -47, 2), point(39, -74, 1)])
        limb(b, gold, [point(46, -55, 2), point(64, -59, 1), point(78, -75, 0.5)])
        for (const [u, v] of [point(12, -65, 1), point(58, -78, 1), point(78, -75, 0.5)]) {
          halo(b.ctx, u, v, 14, p.light)
          b.disk(p.light, u, v, 1.2)
        }
      }
      const ear = y - 18 + sin(4 * t) * 3
      hull(b, dark, [
        [x - 5, y - 8],
        [x - 35, ear],
        [x - 24, ear + 14],
        [x - 8, y + 3],
      ])
      hull(b, face, [
        [x - 8, y - 6],
        [x - 28, ear + 5],
        [x - 17, ear + 12],
      ])
      b.disk(dark, x + 4, y, 20, 16)
      hull(b, dark, [
        [x + 10, y - 15],
        [x + 41, y + 4],
        [x + 37, y + 13],
        [x + 6, y + 14],
      ])
      b.line(face, x + 14, y - 11, x + 36, y + 3, 2)
      b.disk(p.near, x + 37, y + 6, 5, 4)
      b.disk(p.light, x + 10, y - 2, 3, sin(t * 1.93) > 0.96 ? 0.5 : 2)
    })
  })
}

// A lancet has fallen in the eastern nave. The remaining ribs hold the
// rose together, even when only the central panel is lit.
function nave(add, p) {
  const { dark, face, trim } = stain(p)
  function pier(b, x, y, w) {
    b.d(dark, x - w, y, 2 * w, 150 - y)
    b.d(p.mid, x - w + 3, y, w - 3, 150 - y)
    b.d(face, x - w + 4, y, 3, 150 - y)
    for (let j = y; j < 135; j += 17) b.d(p.near, x - w, j, w + 2)
    for (let j = 0; j < 3; j++)
      b.d(j % 2 ? trim : dark, x - w - 6 + j * 2, y + 3 * j, w * 2 + 12 - j * 4, 3)
  }
  for (const [at, h] of [
    [242, 97],
    [499, 230],
    [1646, 148],
  ]) {
    add(at, 102, 297, (b, move, ground) => {
      pier(b, -20, -h, 16)
      hull(b, dark, [
        [-28, -h],
        [8, -h - 45],
        [19, -h - 49],
        [13, -h - 32],
        [-5, -h],
      ])
      footing(b, p, 98, ground, 6, true)
      motes(move, p, 0, -9, 105, h)
    })
  }
  add(1114, 210, 411, (b, move, ground) => {
    const y = -244
    for (const side of [-1, 1]) {
      const u = side * 106
      pier(b, u, y - 16, 32)
      const edge = (step, width) => [
        side * (106 + width) * cos(step * 0.104),
        y - 16 - (126 + width) * sin(step * 0.104),
      ]
      for (let i = 0; i < (side === 1 ? 8 : 13); i++) {
        const stone = (from, to, w) => [edge(from, -w), edge(from, w), edge(to, w), edge(to, -w)]
        hull(b, dark, stone(i - 0.02, i + 1.02, 23))
        hull(b, i % 3 === 2 ? p.mid : face, stone(i + 0.1, i + 0.91, 17))
        b.line(trim, ...edge(i + 0.1, -15), ...edge(i + 0.91, -15))
      }
    }
    b.disk(dark, 0, y, 84)
    b.disk(face, 0, y, 79)
    b.disk(trim, 0, y, 74)
    b.disk(dark, 0, y, 71)
    const petals = []
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      const at = (r, b = 0) => [round(r * sin(a + b)), round(y - r * cos(a + b))]
      const petal = [at(14), at(42, -0.21), at(58, -0.17), at(68), at(58, 0.17), at(42, 0.21)]
      petals.push(petal)
    }
    b.disk(trim, 0, y, 16)
    b.disk(dark, 0, y, 13)
    b.disk(p.light, 0, y, 9)
    footing(b, p, 198, ground, 10, true)
    move((b, t, found, age) => {
      halo(b.ctx, 0, y, found ? 112 : 32, p.light)
      for (const [i, petal] of petals.entries()) {
        // Start at the petal facing the choir and run around the tracery.
        const wave = found ? smooth((age - ((i + 9) % 12) * 0.11) * 3.5) : 0
        const shadow = 0.075 + 0.075 * sin(t * 0.7 - i * 0.52)
        const light = shadow + wave * (0.68 + 0.26 * sin(t * 1.7 - i * 0.52) - shadow)
        hull(b, blend(p.mid, i % 2 ? '#ff8156' : p.light, light), petal)
        b.line(dark, ...petal[0], ...petal[3])
        b.line(dark, ...petal[1], ...petal[5])
      }
    })
    motes(move, p, 5, y + 12, 172, 94, false, 11)
  })
}

function stones(add, p) {
  const { dark, trim } = stain(p)
  function shard(b, x, y, h, r, lean) {
    const tip = [x + lean, y - h]
    const a = [x - r + lean * 0.8, y - h * 0.67],
      z = [x + r + lean * 0.8, y - h * 0.79]
    const v = [x + lean * 0.76, y - h * 0.61]
    hull(b, dark, [[x - r, y + 50], a, tip, z, [x + r, y + 50]])
    hull(b, p.mid, [[x + 1, y + 30], v, z, [x + r, y + 20]])
    hull(b, p.far, [tip, a, v])
    hull(b, trim, [tip, z, v])
    b.line(p.rim, ...tip, ...z)
  }
  for (const [at, h] of [
    [216, 147],
    [572, 83],
    [1506, 127],
    [1714, 196],
  ]) {
    add(at, 115, h + 56, (b, move, ground) => {
      shard(b, -20, ground(-20), h, 25, -16)
      shard(b, 16, ground(16), h * 0.61, 18, 24)
      footing(b, p, 103, ground, 4, true)
      motes(move, p, 18, -12, 122, h * 0.78)
    })
  }
  // The spire points to a turning seed. Two fragments orbit it in
  // opposite directions, each on a slowly tilting plane.
  add(1145, 187, 398, (b, move, ground) => {
    const y = -272
    shard(b, 0, 0, 145, 61, 0)
    shard(b, -62, 8, 89, 34, -14)
    shard(b, 46, 6, 72, 21, 39)
    footing(b, p, 168, ground, 7, true)
    move((b, t) => {
      const v = y + 7 * sin(t * 0.82)
      const light = blend(p.light, p.far, 0.23)
      for (let i = 0; i < 2; i++) {
        const r = i ? 98 : 73
        const tilt = t * 0.18 * (i ? 1 : -1)
        const point = (a) => [
          r * cos(a) * cos(tilt) - 22 * sin(a) * sin(tilt),
          v + r * cos(a) * sin(tilt) + 22 * sin(a) * cos(tilt),
        ]
        for (let j = 0; j < 58; j++)
          b.line(p.far, ...point((j * PI) / 29), ...point(((j + 1) * PI) / 29))
        b.disk(light, ...point(t + i * 3), 3)
      }
      for (let i = 0; i < 8; i++) {
        const a = t * 0.52 + (i * PI) / 4
        if (sin(a + PI / 8) < 0) continue
        const pt = (u) => [37 * cos(u), v - 7 * sin(u)]
        hull(b, blend(p.mid, p.light, 0.6 + 0.3 * cos(a)), [[0, v - 55], pt(a), pt(a + PI / 4)])
        hull(b, blend(p.near, p.rim, 0.47 + 0.4 * cos(a)), [[0, v + 52], pt(a), pt(a + PI / 4)])
      }
      halo(b.ctx, 0, v, 68, p.light)
    })
  })
}

// All five paths meet the old contour at either end. In particular, the
// eastern lip of the lookout in the marsh has no stair. A jump or a drop
// lands among the reeds and the bank rises gently to meet the pines.
// prettier-ignore
export default {
  samehill: {
    name: 'The Third Kite',
    profile: [[142,0],[263,-91],[355,-91],[530,46],[694,46],[856,13],[990,13],[1169,46],[1368,46],[1519,-91],[1635,-91],[1794,27],[1920,0]],
    spans: [[485,624],[1126,1287]],
    walks: [
      ['Survey Roof',[[781,-99],[846,-99],[941,-142],[1086,-142]],
        [[705,756,45],[623,685,95]],[[1114,1171,43],[1194,1256,91],[1282,1343,139]]],
    ],
    focus: 930, trail:'Survey Roof',paint:downs,
  },
  marsh: {
    name: 'Croaker Pool',
    profile: [[126,43],[259,43],[390,70],[535,70],[714,124],[867,124],[1076,26],[1198,26],[1320,45],[1527,45],[1685,-32],[1814,-32],[1920,0]],
    spans:[[602,698],[1482,1636]],
    walks:[
      ['Listening Post',[[554,-72],[640,-72],[777,-45],[831,-49],[894,-49]],
        [[477,531,47],[385,455,93]],null],
    ],
    focus:817,trail:'Listening Post',discovery:'The bullfrogs answer one another',paint:chorus,
  },
  'whispering-pines': {
    name:'Crown Meadow',
    profile:[[154,-64],[268,-82],[546,-82],[692,31],[812,101],[1042,101],[1200,44],[1317,-49],[1463,-49],[1737,-49],[1851,0],[1920,0]],
    ridges:[
      ['root',[319,376,-123],[376,495,-165],[495,555,-121]],
      ['root',[1382,1465,-86],[1465,1550,-123],[1550,1613,-164],[1613,1673,-120],[1673,1734,-88]],
    ],
    focus:944,paint:hart,
  },
  'twilight-ruins': {
    name:'Rose Nave',
    profile:[[103,39],[211,138],[292,138],[418,62],[786,62],[956,86],[1174,24],[1304,24],[1429,-28],[1644,-28],[1735,-118],[1794,-118],[1920,0]],
    spans:[[201,339],[1015,1098],[1670,1758]],
    walks:[
      ['East Choir',[[790,-170],[852,-170],[1022,-201],[1230,-201],[1397,-169],[1462,-169]],
        [[702,763,43],[626,682,90],[546,605,137],[466,528,182]],
        [[1487,1545,46],[1561,1628,93]]],
    ],
    focus:1231,trail:'East Choir',discovery:'The broken rose window shines again',paint:nave,
  },
  'crystal-caverns': {
    name:'The Lodestone',
    profile:[[73,0],[222,105],[510,105],[702,217],[815,217],[966,119],[1074,119],[1257,164],[1458,164],[1641,164],[1788,36],[1920,0]],
    spans:[[615,774],[1093,1157]],
    ridges:[['crystal',[263,328,62],[328,428,19],[428,492,62]]],
    walks:[
      ['Magnetic Shelf',[[817,-102],[878,-102],[1002,-143],[1102,-143],[1196,-103],[1262,-103]],
        null,[[1285,1333,41],[1351,1404,86],[1423,1473,133],[1492,1541,176],[1556,1614,218]]],
    ],
    focus:998,trail:'Magnetic Shelf',paint:stones,
  },
}
