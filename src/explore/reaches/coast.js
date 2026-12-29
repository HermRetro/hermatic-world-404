import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'
import { footing, motes } from '../scenery/near/strip.js'
import { stain, pennant, timber, windowpane } from '../scenery/near/workshop.js'
import { pier } from '../scenery/near/stone.js'

const { cos, sin, round, PI } = Math

// Coordinates start at the old eastern edge. The upper walks have a
// different rhythm from the ground below. A miss always returns to land.
// prettier-ignore
export default {
  shore: {
    name: 'The Walking Cottage',
    profile: [
      [130,54],[233,54],[343,-22],[461,-22],[587,78],[697,124],[796,124],
      [931,47],[1035,47],[1177,9],[1471,9],[1577,-42],[1822,-42],[1920,0],
    ],
    spans: [[560,792],[900,1081]],
    walks: [
      ['Drying Yard', [[517,-169],[604,-169],[716,-125],[829,-104],[912,-104]],
        [[438,498,48],[356,415,96]], [[936,989,50],[1008,1062,100]]],
    ],
    ridges: [['cargo',[1585,1649,-82],[1649,1710,-117],[1710,1778,-78]]],
    focus: 1325,
    paint: cottage,
  },
  coast: {
    name: 'Gale Watch',
    profile: [
      [151,-87],[226,-87],[354,24],[511,24],[636,113],[992,113],[1163,33],
      [1281,-36],[1482,-36],[1585,-112],[1673,-112],[1825,-11],[1920,0],
    ],
    spans: [[1026,1171],[1555,1678]],
    walks: [
      ['Storm Rigging', [[537,-123],[594,-123],[784,-164],[934,-228],[1090,-228]],
        [[461,514,47],[385,438,97]],
        [[1114,1171,45],[1197,1255,95],[1278,1339,142]]],
    ],
    ridges: [['rock',[693,766,67],[766,842,25],[842,895,56],[895,956,70]]],
    focus: 1006, trail: 'Storm Rigging',
    paint: storm,
  },
  drowned: {
    name: 'The Lost Pearl',
    profile: [
      [119,-64],[226,-64],[359,38],[468,119],[613,119],[732,163],[832,224],[1128,224],
      [1274,111],[1375,36],[1504,36],[1651,128],[1732,128],[1870,12],[1920,0],
    ],
    spans: [[170,299],[798,1121],[1618,1762]],
    walks: [
      ['Crown of the Reef', [[806,-127],[876,-127],[951,-151],[1044,-151],[1131,-114],[1210,-114]],
        [[720,784,49],[642,698,101],[565,621,148],[485,543,196]],
        [[1238,1297,49],[1319,1380,99]]],
    ],
    focus: 994, trail: 'Crown of the Reef',
    discovery: 'A giant oyster opens and the lost pearl shines again.',
    paint: pearl,
  },
  amber: {
    name: 'The Honey Harvest',
    // Two separate haylofts. Jump the break in the high crossing or
    // scramble over the bales resting on the threshing floor below.
    profile: [
      [116,53],[220,53],[358,-38],[517,-38],[688,68],[787,68],[887,15],[1146,15],
      [1302,117],[1605,117],[1700,39],[1810,-37],[1920,0],
    ],
    spans: [[104,209],[1408,1551]],
    walks: [
      ['Hay Loft', [[525,-186],[588,-186],[765,-155],[895,-155]],
        [[443,504,47],[361,423,98]], null],
      ['Pollen Run', [[969,-175],[1046,-175],[1188,-111],[1264,-81],[1353,-81]],
        null, [[1375,1430,51],[1451,1510,99],[1531,1591,148]]],
    ],
    ridges: [['straw',[889,969,-27],[969,1054,-62],[1054,1125,-27]]],
    focus: 724, trail: 'Hay Loft',
    paint: flowers,
  },
}

// A walking shell. Each of the legs plants on the slope until the
// opposite leg takes its weight. Only the travelling feet lift.
function cottage(add, p) {
  const { dark, face, shadow, trim } = stain(p)
  add(367, 116, 202, (b, move, foot) => {
    for (const x of [-32, 32]) {
      const h = x < 0 ? -122 : -98
      timber(b, p, x, h, 86, 4)
      pennant(move, p, x, h + 3, 46, 12)
    }
    footing(b, p, 108, foot, 4, true)
  })
  add(1335, 281, 236, (b, move, foot) => {
    const top = footing(b, p, 272, foot, 32, true)
    const red = blend(p.mid, p.far, 0.53)
    const clay = blend(p.far, p.rim, 0.39)
    const step = 1.24
    const position = (t) => round(sin(t * 0.31) * 77)
    move((b, t) => {
      const x = position(t)
      const y = round(foot(x) - 68 + 2 * sin((t * 4 * PI) / step))
      const { d, disk, line } = b
      disk(dark, x, top(x), 61, 4)
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const u = (t / step + ((i + (side > 0 ? 1 : 0)) % 2) * 0.5) % 1
          const a = t - u * step
          const lift = smooth((u - 0.5) * 2)
          const tip = round(
            side * (48 + i * 15) +
              (1 - lift) * position(a + 0.25 * step) +
              lift * position(a + 1.25 * step),
          )
          const low = top(tip) - (u < 0.5 ? 0 : 9 * sin((u - 0.5) * 2 * PI))
          const bend = x + side * (32 + i * 14)
          const knee = y + 8 - i * 7
          const root = x + side * 21
          for (const [color, w] of [
            [dark, 8],
            [i === 2 ? red : face, 5],
          ]) {
            line(color, root - 3, y + 11, bend - 3, knee, w)
            line(color, bend - 3, knee, tip - 3, low - 5, w)
          }
          disk(dark, bend, knee, 6)
          disk(i === 2 ? clay : trim, bend, knee - 1, 4)
        }
      }
      disk(dark, x, y + 5, 44, 17)
      disk(red, x, y + 4, 39, 14)
      // The house and shell share a single foundation.
      const sx = x - 9
      disk(dark, sx, y - 21, 38, 34)
      disk(trim, sx, y - 22, 35, 31)
      disk(face, sx + 4, y - 19, 31, 28)
      for (let j = 0; j < 15; j++) {
        const w = j * 0.314 - 1.19
        line(trim, sx + 26 * cos(w), y - 21 + 23 * sin(w), sx + 33 * cos(w), y - 21 + 29 * sin(w))
      }
      for (let i = 0; i <= 108; i++) {
        const a = i * 0.102
        const r = 2 + i * 0.245
        if (i % 3 === 0) disk(trim, sx + r * cos(a), y - 24 + r * sin(a), 1.5)
        disk(i < 39 ? shadow : dark, sx + r * cos(a), y - 22 + r * sin(a), 1.4)
      }
      d(dark, sx - 24, y - 79, 49, 32)
      d(red, sx - 22, y - 77, 41, 27)
      for (let j = 0; j < 5; j++) d(face, sx - 22, y - 77 + 6 * j, 41, 2)
      d(shadow, sx + 9, y - 74, 7, 24)
      d(shadow, sx + 9, y - 102, 8, 29)
      d(dark, sx + 7, y - 103, 12, 5)
      hull(b, dark, [
        [sx - 32, y - 75],
        [sx - 4, y - 104],
        [sx + 6, y - 104],
        [sx + 32, y - 75],
      ])
      hull(b, face, [
        [sx - 27, y - 78],
        [sx - 3, y - 102],
        [sx + 4, y - 102],
        [sx + 22, y - 78],
      ])
      line(clay, sx - 30, y - 77, sx - 4, y - 103, 2)
      for (let j = 0; j < 4; j++) {
        const w = 4 + 5 * j
        d(shadow, sx - w, y - 100 + j * 6, w * 2, 2)
      }
      windowpane(b, p, sx - 6, y - 64, 6, 7)
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.33 + 0.25 * i) % 1
        disk(p.haze + '3b', sx + 13 + u * 24 + sin(t + 6 * u) * 3, y - 105 - u * 43, 2 + u * 6)
      }
      for (const side of [-1, 1]) {
        const a = x + 36 + side * 10
        const v = y - 31 + side * 3 + sin(t + side) * 3
        line(dark, x + 27, y + 3, a - 2, v, 5)
        disk(dark, a, v, 9)
        disk(clay, a, v - 1, 7)
        const eye = 5 - 4 * Math.max(0, sin(t * 1.43)) ** 60
        disk(p.light, a + 1, v - 1, 5, eye)
        disk(dark, a + 2 + round(2 * cos(t * 0.31)), v, 2, eye * 0.68)
      }
      const arm = x + 66
      const v = y - 6 + 7 * sin(t * 1.32)
      line(dark, x + 24, y + 12, arm, v, 9)
      line(red, x + 24, y + 12, arm, v, 5)
      disk(dark, arm, v, 15, 11)
      disk(clay, arm, v - 1, 13, 9)
      const gap = 6 + 4 * sin(t * 2)
      const pincer = [
        [arm - 4, v - 9],
        [arm + 14, v - gap - 6],
        [arm + 24, v - gap],
        [arm + 6, v + 1],
        [arm + 22, v + 4],
        [arm + 11, v + 10],
        [arm, v + 9],
      ]
      hull(b, clay, pincer)
      for (let j = 1; j < pincer.length; j++) line(dark, ...pincer[j - 1], ...pincer[j])
      line(dark, arm + 12, v - gap * 0.3, arm + 8, v + 1)
      line(p.rim, arm - 5, v - 6, arm + 9, v - gap - 2)
    })
  })
}

function storm(add, p) {
  const { shadow, dark, face, trim } = stain(p)
  // The high path follows a chain of storm signals. A gust travels
  // down each striped streamer as the cups on the tower spin up.
  for (const [at, height, scale] of [
    [237, 105, 0.47],
    [1083, 311, 1],
    [1510, 161, 0.65],
  ]) {
    add(at, 173, height + 92, (b, move, foot) => {
      const y = -height
      const { d, disk, line } = b
      const base = round(44 * scale)
      for (const side of [-1, 1]) {
        line(dark, side * base, 66, side * 5, y + 13, 6)
        line(face, side * base, 66, side * 5, y + 13, 2)
        line(shadow, side * 5, y + 45, side * 119, foot(side * 119) + 2)
      }
      const braces = round(height / 52)
      for (let j = 0; j < braces; j++) {
        const u = j / braces
        const v = (j + 1) / braces
        const a = y + 31 + height * u
        const z = y + 31 + height * v
        const w = 5 + u * (base - 8)
        const h = 5 + v * (base - 8)
        line(dark, -w, a, h, z, 3)
        line(dark, w, a, -h, z, 3)
        line(face, -w, a, h, z)
        d(shadow, -w - 4, a, 2 * w + 9, 5)
      }
      d(dark, -2, y - 7, 6, 49)
      disk(dark, 1, y + 18, 10)
      disk(trim, 1, y + 18, 7)
      disk(p.light, 1, y + 18, 3)
      footing(b, p, 166, foot, 3, true)
      move((b, t) => {
        const phase = t * 1.23 - at * 0.0053
        const gust = (1 + sin(phase)) * 0.5
        const stripe = blend(p.far, p.light, 0.48)
        const width = round(scale * 127)
        for (let i = 1; i <= width; i++) {
          const u = i / width
          const drop = (1 - gust) * u * u * 46
          const ripple = sin(u * 8 - t * 3.2) * 6 * u
          const radius = scale * (14 - u * 8)
          const v = y + 18 + scale * (drop + ripple)
          const color = Math.floor(u * 7) % 2 ? face : stripe
          b.d(color, i, v - radius, 1, radius * 2)
          b.d(shadow + '92', i, v + radius * 0.3, 1, radius * 0.73)
          b.d(trim, i, v - radius)
        }
        for (let j = 0; j < 3; j++) {
          const a = t * 2.3 + (2 * PI * j) / 3 - 0.97 * cos(phase)
          const x = cos(a) * 46 * scale
          const z = y - 8 + sin(a) * 7
          b.line(shadow, 0, y - 8, x, z, 3)
          b.disk(dark, x, z, scale * 11, scale * 7)
          b.disk(trim, x + cos(a) * 2, z - 2, scale * 8, scale * 4)
        }
        halo(b.ctx, 1, y + 18, 22, p.light)
      })
    })
  }
}

// The old plinth rises from the low street. From the upper broken
// arch its flutes line up with the ribs on the back of a giant oyster.
function pearl(add, p) {
  const { face, shadow, trim } = stain(p)
  const shell = blend(p.rim, p.far, 0.37)
  for (const [x, height] of [
    [334, 78],
    [1557, 133],
  ]) {
    add(x, 85, height + 40, (b, move, foot) => {
      pier(b, p, 0, -height, 139, 21, true)
      footing(b, p, 82, foot, 11, true)
      for (let j = 0; j < 4; j++) {
        const u = 14 * j - 19
        b.disk(shadow, u, -height - 2, 7, 4)
        b.disk(face, u, -height - 4, 6, 3)
      }
      motes(move, p, 26, 0, 47, height + 52)
    })
  }
  add(994, 232, 467, (b, move, foot) => {
    // An echo of the pearl reaches the submerged windows. It remains
    // visible from the low street even after the crown scrolls away.
    for (const x of [-96, 90]) {
      const y = x < 0 ? -139 : -104
      b.d(p.mid, x - 27, y, 55, 181 - y)
      b.d(shadow, x + 9, y, 19, 181 - y)
      b.d(face, x - 27, y, 3, 181 - y)
      hull(b, shadow, [
        [x - 32, y],
        [x, y - 77],
        [x + 32, y],
      ])
      hull(b, face, [
        [x - 30, y],
        [x, y - 77],
        [x - 14, y],
      ])
      b.d(shadow, x - 1, y - 91, 3, 33)
      b.disk(trim, x, y - 82, 4)
      b.d(shadow, x - 30, y, 61, 6)
      b.d(trim, x - 30, y, 41)
      for (let j = 0; j < 5; j++) {
        const v = y + 21 + 26 * j
        for (const dx of [-14, 0, 14]) {
          b.disk(p.near, x + dx, v, 4, 6)
          b.d(p.near, x + dx - 4, v, 9, 11)
        }
      }
      move((b, t, found, age = Infinity) => {
        if (!found) return
        for (let j = 0; j < 5; j++) {
          const v = y + 21 + 26 * j
          const u = x + (((j * 5) % 3) - 1) * 14
          b.ctx.globalAlpha = 0.79 * smooth((age - 1.3 - 0.24 * j) / 0.86)
          b.disk(p.light, u, v, 2, 3)
          b.d(p.rim, u - 2, v, 5, 8)
          halo(b.ctx, u, v, 16, p.light)
        }
        b.ctx.globalAlpha = 1
      })
    }
    const lip = -308
    pier(b, p, 0, lip + 17, 90, 42, true)
    footing(b, p, 143, foot, 8, true)
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.208
      const x = sin(a) * 138
      const y = lip - 36 + 74 * (1 - cos(a))
      hull(b, face, [
        [0, lip + 43],
        [x - 16, y],
        [x + 16, y],
      ])
      b.disk(shadow, x, y, 17, 10)
      b.disk(shell, x, y + 2, 14, 9)
      b.line(trim, x, y, 0, lip + 38, 3)
    }
    // The light leaks through the join before the pearl is released.
    move((b, t, found, age = Infinity) => {
      const open = found ? smooth(age / 1.8) : 0
      const lift = 16 + 83 * open + 3 * sin(t * 0.97)

      const color = found ? shell : face
      for (let i = -4; i <= 4; i++) {
        const x = sin(i * 0.22) * 123
        const v = lip - lift * (1 - 0.46 * (i / 4) ** 2)
        hull(b, color, [
          [0, lip + 11],
          [x - 16, v],
          [x + 16, v],
        ])
        b.disk(color, x, v, 16, 10)
        b.disk(found ? p.rim : trim, x, v - 4, 13, 6)
        b.line(trim, x + 11, v, 0, lip + 11, 3)
      }
      b.disk(shadow, 0, lip, 104, 16)
      const q = lip + 16 - open * (71 + 4 * sin(t * 1.42))
      const glow = found ? p.light : trim
      b.disk(p.mid, 0, q, 29)
      b.disk(p.rim, 0, q - 2, 27)
      b.disk(glow, -4, q - 5, 22)
      b.disk('#f8fff5', -12, q - 14, 7)
      b.disk('#f8fff5', -4, q - 20, 2)
      b.ctx.globalAlpha = 0.22 + open * 0.78
      halo(b.ctx, 0, q, 83, p.light)
      if (found) {
        // Two rings of displaced water travel out from the opened valve.
        for (let cycle = 0; cycle < 2; cycle++) {
          const u = (t * 0.17 + cycle / 2) % 1
          b.ctx.globalAlpha = Math.sin(PI * u) * 0.55 * open
          const radius = 36 + 110 * u
          for (let i = 0; i < 65; i++) {
            const a = (i * 2 * PI) / 65
            b.d(p.light, radius * cos(a), q + 0.76 * radius * sin(a), 2)
          }
        }
      }
      b.ctx.globalAlpha = 1
      for (let i = -4; i <= 4; i++) {
        const x = sin(i * 0.22) * 130
        const v = lip + 9 - 9 * (i / 4) ** 2 + 2 * sin(i * 3)
        hull(b, shadow, [
          [0, lip + 47],
          [x - 16, v],
          [x + 17, v],
        ])
        b.disk(trim, x, v, 17, 7)
        b.disk(shell, x, v - 2, 16, 4)
        b.line(face, x, v + 6, 0, lip + 43, 3)
      }
      for (let i = 0; i < (found ? 17 : 5); i++) {
        const phase = i * 2.4 + t * 0.4
        const u = (t * 0.126 + i * 0.618) % 1
        const x = cos(phase) * (124 + 25 * sin(i))
        const v = lip + 92 - 224 * u
        b.ctx.globalAlpha = sin(u * PI) * 0.86
        b.disk(p.light, x, v, 2 + (i % 5))
        b.disk(p.mid, x, v + 1, 1 + (i % 5))
        b.d(p.light, x - 1, v - (i % 5))
      }
      b.ctx.globalAlpha = 1
    })
  })
}

function flowers(add, p) {
  const { dark, shadow, trim, face } = stain(p)
  const gold = blend(p.light, p.far, 0.7)
  const tint = blend(p.rim, p.mid, 0.42)
  function sunflower(b, x, y, ground, r) {
    const stem = x + 0.55 * r
    const root = ground(round(stem)) + 8
    b.line(dark, stem, root, x - 4, y, 9)
    b.line(face, stem, root, x - 4, y, 3)
    for (let k = 0; k < 3; k++) {
      const u = 0.33 + 0.24 * k
      const a = x + u * (stem - x)
      const v = y + u * (root - y)
      const w = (k % 2 ? -1 : 1) * r * 1.53
      hull(b, shadow, [
        [a, v],
        [a + 0.46 * w, v - 0.55 * r],
        [a + w, v - 0.4 * r],
        [a + 0.72 * w, v + 0.16 * r],
        [a + 0.33 * w, v + 0.2 * r],
      ])
      b.line(face, a, v, a + w, v - 0.4 * r, 2)
    }
    // Curled petals behind the disk. Seeds crowd towards the rim.
    for (let k = 0; k < 20; k++) {
      const a = k * PI * 0.1
      const point = (u, v) => [x + r * (cos(a) * u - sin(a) * v), y + r * (sin(a) * u + cos(a) * v)]
      const tip = point(k % 2 ? 1.46 : 1.61, 0.04)
      hull(b, k % 2 ? gold : tint, [
        point(0.56, 0),
        point(1.11, -0.22),
        tip,
        point(1.3, 0.22),
        point(0.85, 0.18),
      ])
      b.line(trim, ...point(0.5, 0.08), ...tip)
    }
    b.disk(dark, x, y, r * 0.81)
    b.disk(p.mid, x - 2, y - 2, r * 0.7)
    for (let j = 0; j < 114; j++) {
      const a = j * 2.4
      const w = r * 0.061 * Math.sqrt(j)
      b.disk(j % 4 ? shadow : trim, x + w * cos(a), y + w * sin(a), r * 0.038)
    }
  }
  for (const x of [251, 740, 1206, 1641]) {
    const high = x === 740
    const h = high ? 237 : x === 1206 ? 198 : 99
    add(x, high ? 230 : 133, h + 126, (b, move, foot) => {
      const floor = footing(b, p, high ? 226 : 132, foot, 5)
      sunflower(b, 26, -h, floor, high ? 46 : 28)
      if (high) sunflower(b, -103, -h + 45, floor, 31)
      motes(move, p, 0, 0, 151, h + 18, false, 10)
      if (!high) return
      // Hold at each flower, lift into an arc, then settle. The wings
      // fold while the bee collects pollen on the disk.
      move((b, t) => {
        const a = cos(t * 0.82 + 0.82)
        const u = smooth((a + 0.77) / 1.54)
        const x = -103 + 129 * u
        const v = -h + 44 - 45 * u - 63 * 4 * u * (1 - u) + 3 * sin(t * 5)
        const beat = 0.18 + 3 * u * (1 - u)
        const wing = 3 + (14 + 11 * sin(t * 21)) * beat
        const side = Math.tanh(-sin(t * 0.82 + 0.82) * 5)
        b.disk(p.light + 'a1', x - 7, v - wing, 7, wing)
        b.disk(p.light + 'ad', x + 7, v - wing * 0.82, 6, wing * 0.82)
        b.disk(dark, x, v, 17, 10)
        for (const shift of [-8, 2]) b.disk(gold, x + side * shift, v, 3, 9)
        b.disk(dark, x + side * 14, v - 3, 8)
        b.disk(p.light, x + side * 17, v - 5, 2)
        for (const off of [-4, 0, 4]) b.line(dark, x + off, v + 5, x + off + 3 * side, v + 12)
      })
    })
  }
}
