import { hull, limb } from '../../lands/kit/behind/marks.js'
import { waterfall } from '../scenery/craft.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { footing, motes } from '../scenery/near/strip.js'
import { stain } from '../scenery/near/workshop.js'

const { abs, round, sin, cos, PI } = Math

// Heights here and in the side paths share the datum at the old eastern bank.
// A visitor can ignore the climbs and follow the same bed the whole way.
// prettier-ignore
export default {
  root: {
    name: 'The Seed Vault',
    profile: [
      [68, 8], [201, 105], [615, 105], [787, 164], [1096, 164], [1248, 149],
      [1436, 18], [1518, 18], [1671, -91], [1764, -91], [1881, 0], [1920, 0],
    ],
    spans: [[674,771],[1197,1303],[1489,1571]],
    // A high western approach bypasses the cracked husk. On the way
    // back the unfurled petals are visible even from the lower roots.
    walks: [
      ['Seed Loft', [[553,-122],[627,-122],[785,-81],[959,17],[1042,24],[1154,24]],
        [[475,534,43],[395,452,88],[329,378,132],[245,307,177]], null],
    ],
    ridges: [['root',[844,905,121],[905,981,82],[981,1043,121]]],
    focus: 1082, trail: 'Seed Loft',
    discovery: 'The crown opens and casts glowing seeds through the vault.',
    paint: nursery,
  },
  overflow: {
    name: 'Flood Organ',
    profile: [
      [100,0],[234,-80],[621,-80],[872,117],[988,117],[1181,9],[1508,9],
      [1662,125],[1732,125],[1882,0],[1920,0],
    ],
    spans: [[118,204],[657,754],[798,1058],[1589,1758]],
    // The short climb leads straight to the dam crest. The channel
    // below cuts down between the pipes and gives a view of the outlets.
    walks: [
      ['The Head Race', [[536,-219],[705,-219],[895,-246],[978,-246],[1142,-176],[1210,-176]],
        [[462,510,45],[380,439,89]], [[1228,1292,43],[1311,1367,89],[1391,1454,135]]],
    ],
    focus: 936,
    paint: organ,
  },
  underside: {
    name: 'The Borrowed Hour',
    profile: [
      [87,0],[266,134],[659,134],[780,52],[893,-54],[1027,-54],[1140,52],[1261,134],[1654,134],
      [1833,0],[1920,0],
    ],
    spans: [[675,786],[1134,1245]],
    // Two mirror staircases flank an hourglass whose sand falls upwards.
    ridges: [
      ['rock',[326,381,92],[381,443,53],[443,509,14],[524,579,52,true],[596,652,76,true]],
      ['rock',[1268,1324,76,true],[1341,1396,52,true],[1411,1477,14],[1477,1539,53],[1539,1594,92]],
    ],
    focus: 960,
    paint: hourglass,
  },
  seam: {
    name: 'The Unbinding',
    profile: [
      [98,0],[257,125],[527,125],[682,13],[798,13],[957,105],[1018,105],
      [1164,35],[1248,35],[1400,-35],[1752,-35],[1920,0],
    ],
    spans: [[108,185],[766,881],[920,1070],[1261,1322]],
    // Two covers of a book. Leave a jump over the spine, with an
    // approach at each outside edge in case the reader falls through.
    walks: [
      ['Verso', [[613,-109],[711,-109],[819,-142],[921,-142]],
        [[544,592,48],[466,526,94],[388,446,139],[305,365,184]], null],
      ['Recto', [[993,-164],[1077,-164],[1244,-212],[1350,-218],[1422,-218]],
        null, [[1442,1496,47],[1516,1568,90],[1593,1651,133]]],
    ],
    focus: 855, trail: 'Verso',
    discovery: 'Loose pages take wing from the gap between the stacks.',
    paint: binding,
  },
  rainwell: {
    name: 'The Blind Lake',
    profile: [
      [108,0],[232,91],[569,91],[740,234],[835,270],[1064,270],
      [1365,21],[1698,21],[1806,-48],[1860,-48],[1920,0],
    ],
    spans: [[138,206],[664,741],[804,1119],[1430,1498]],
    // A lookout over the lake can only be seen on the descent. Climb
    // back from the opposite bank for a second view under the falls.
    walks: [
      ['Spring Balcony', [[1060,100],[1127,100],[1308,-99],[1390,-119],[1518,-119]],
        null, [[1542,1595,46],[1616,1678,90]]],
    ],
    ridges: [['basalt',[302,370,48],[370,448,9],[448,514,48]]],
    focus: 913,
    paint: lake,
  },
}

// Each stem leans into the next hollow. Smaller buds repeat the sealed
// shape before the great one, and catch its spores after it blooms.
function nursery(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  for (const [at, h, sign, radius] of [
    [213, 107, 1, 18],
    [594, 184, -1, 26],
    [1201, 191, 1, 54],
    [1642, 105, -1, 20],
  ]) {
    const large = radius > 30
    add(at, large ? 201 : 123, h + radius * 3, (b, move, ground) => {
      const joint = -h + 0.6 * radius
      for (const s of [-1, 1]) {
        const path = [
          [s * 89, ground(s * 89) + 44, 13],
          [s * 59, ground(s * 59) - 7, 16],
          [s * 17, -26, 18],
          [sign * 27, -h * 0.43, 14],
          [sign * 19, -h * 0.59, 12],
          [0, joint, 8],
        ]
        limb(b, dark, path, 4)
        limb(b, shadow, path)
        limb(
          b,
          face,
          path.map(([x, y, r]) => [x - r / 2, y, r / 4]),
        )
        const a = sign * 25
        const y = -h * 0.54
        hull(b, p.mid, [
          [a, y + 29],
          [a + s * 22, y + 4],
          [a + s * 49, y - 4],
          [a + s * 65, y - 27],
          [a + s * 54, y + 7],
          [a + s * 28, y + 20],
        ])
        b.line(trim, a, y + 26, a + s * 50, y + 2)
        b.line(trim, a + s * 50, y + 2, a + s * 65, y - 27)
      }
      footing(b, p, 112, ground, 9)
      move((b, t, found) => {
        const r = radius
        const y = -h + 2 * sin(1.8 * t + at)
        const open = found && large
        // Alternating short and long petals have a common, fixed calyx.
        for (let i = 0; i < 10; i++) {
          const angle = (i * PI) / 5
          const length = r * (1.02 + (i % 2) * 0.35 + 0.05 * sin(t * 1.8 + i))
          const dx = open ? sin(angle) : 0.46 * sin(angle)
          const dy = open ? cos(angle) : 0.7 * cos(angle) - 0.32
          const petal = (u, w) => [
            u * dx * length + w * r * cos(angle),
            y + u * dy * length - w * r * sin(angle),
          ]
          hull(b, i % 2 ? face : trim, [petal(0, 0), petal(0.53, 0.31), petal(1, 0), petal(0.55, -0.37)])
          hull(b, open ? blend(p.rim, p.light, 0.12) : p.mid, [
            petal(0.18, 0),
            petal(0.55, -0.27),
            petal(1, 0),
          ])
          if (open) b.line(p.rim, ...petal(0.53, 0.28), ...petal(1, 0))
        }
        b.disk(dark, 0, y, r * 0.39, r * (open ? 0.39 : 0.61))
        b.disk(open ? glow : face, 0, y, r * 0.31, r * (open ? 0.31 : 0.53))
        b.disk(open ? p.light : glow, 0, y, r * (open ? 0.22 : 0.07), r * 0.29)
        halo(b.ctx, 0, y, open ? 80 : 24, p.light)
        if (!found) return
        for (let j = 0; j < (large ? 18 : 4); j++) {
          const age = (t * 0.13 + j * 0.39) % 1
          const x = (sin(j * 7) * r * 2 + 11 * sin(t + j)) * age
          const v = y - age * r * 2.68
          b.ctx.globalAlpha = sin(age * PI)
          b.disk(glow, x, v, 1, 2)
          b.line(p.light, x - 3, v - 4, x, v - 2)
          b.line(p.light, x + 3, v - 4, x, v - 2)
        }
        b.ctx.globalAlpha = 1
      })
    })
  }
}

// A bank of pipes fills in sequence, each sending a pulse along the
// brass throat before discharging it into the same channel.
function organ(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  for (const [at, n] of [
    [304, 1],
    [934, 3],
    [1601, 1],
  ]) {
    add(at, n === 3 ? 228 : 123, 552, (b, move, ground) => {
      const bed = footing(b, p, n === 3 ? 226 : 121, ground, 4, true)
      for (let j = -n; j <= n; j++) {
        const x = j * 56,
          y = ground(x) - 87 - (n - Math.abs(j)) * 29
        const end = bed(x)
        b.d(dark, x - 23, -552, 47, 551 + y)
        b.d(shadow, x - 18, -552, 33, 539 + y)
        b.d(face, x - 14, -552, 7, 545 + y)
        b.d(trim, x - 8, -552, 2, 549 + y)
        for (let z = y - 48; z > -530; z -= 86) {
          b.d(dark, x - 26, z, 52, 10)
          b.d(face, x - 23, z + 1, 44, 3)
          b.d(trim, x - 17, z + 1, 14, 2)
        }
        b.disk(dark, x, y, 25)
        b.disk(face, x, y, 21)
        b.disk(shadow, x, y, 18)
        b.disk(dark, x, y, 14)
        for (let i = -2; i <= 2; i++) b.d(face, x + 5 * i, y - 12, 2, 24 - abs(i) * 2)
        b.disk(dark, x, y + 14, 11, 4)
        // The upper walk sees the gauges. On the lower walk the matching
        // outlets empty in the same order as the needles above.
        const dial = -301 + abs(j) * 9
        const gauge = n === 3 && j % 2 === 0
        if (gauge) {
          b.disk(dark, x, dial, 23)
          b.disk(trim, x, dial, 20)
          b.disk(shadow, x, dial, 17)
          for (let notch = -4; notch <= 4; notch++) {
            const a = notch * 0.48
            b.d(face, x + 14 * sin(a), dial - 14 * cos(a), 2, 2)
          }
        }
        move((b, t) => {
          const beat = t * 1.69 - j * 0.87
          const pressure = (1 + sin(beat)) * 0.5
          const w = 4 + round(13 * pressure)
          if (gauge) {
            const angle = (pressure - 0.5) * 3.15
            b.line(glow, x, dial, x + 12 * sin(angle), dial - 12 * cos(angle))
            b.disk(trim, x, dial, 3)
            b.disk(glow, x, dial, 1)
          }
          b.disk(face, x, end, w + 7, 3)
          b.disk(trim, x, end - 1, w + 2, 1)
          waterfall(b, p, x - round(w / 2), y + 12, end, w, t + at)
          b.ctx.globalAlpha = 0.12 + pressure * 0.68
          b.disk(glow, x, y - 4, 3, 3)
          halo(b.ctx, x, y - 4, 22, p.rim)
          b.ctx.globalAlpha = 1
        })
      }
    })
  }
}

// Inverted gravity lifts a thread of sand into the upper bulb. On the
// descent, both banks hold the same hour in a smaller glass.
function hourglass(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  const copper = blend(p.haze, p.mid, 0.35)
  for (const at of [302, 960, 1618]) {
    const r = at === 960 ? 76 : 37
    const y = -r - 27
    add(at, r + 69, 2 * r + 80, (b, move, ground) => {
      for (const s of [-1, 1]) {
        const x = s * (r * 0.86)
        b.d(dark, x - 5, y - r - 4, 11, r * 2 + 125)
        b.d(face, x - 3, y - r - 4, 3, r * 2 + 120)
        b.disk(shadow, x, y, 10, 10)
        b.disk(copper, x, y, 6)
        b.disk(trim, x, y, 3)
        b.d(dark, -r - 1, y + s * r - 7, 2 * r + 2, 16)
        b.d(face, -r + 4, y + s * r - 4, r * 2 - 8, 3)
        b.d(copper, -r + 11, y + s * r - 3, r, 1)
        for (let v = 0; v < r - 6; v++) {
          const u = v / r
          const w = round(3 + r * (0.56 - 0.53 * cos(u * PI * 1.32)) * 0.57)
          const row = y + s * v
          b.d(face, -w - 2, row, 2 * w + 5)
          b.d(shadow, -w, row, 2 * w + 1)
          b.d(trim, -w + 2, row, 2)
          if (u > 0.38 && u < 0.67) b.d(p.rim, w - 7, row, 2)
          if (u < 0.56) continue
          const pile = abs(u - 0.56) * r * 2.8
          const extent = s === 1 ? Math.min(w - 3, pile) : w - 3
          b.d(copper, -extent, row, extent * 2 + 1)
          if ((s === -1 && u < 0.6) || (s === 1 && pile < w)) b.d(glow, -extent, row, extent * 2 + 1)
        }
      }
      footing(b, p, r + 68, ground, 12, true)
      move((b, t) => {
        for (let i = 0; i < r * 0.5; i++) {
          const u = ((t + i * 0.179) * 0.55) % 1
          const x = sin(i * 24) * 2 + sin(10 * u)
          const v = y + r * (0.58 - 1.15 * u * u)
          b.d(i % 3 ? copper : p.light, x, v, 1, 2)
        }
        for (let i = 0; i < 9; i++) {
          const u = (t * 0.72 + i * 0.315) % 1
          const x = (i % 2 ? 1 : -1) * u * r * 0.41
          const v = y - r * (0.56 - 0.17 * sin(u * PI))
          b.d(p.light, x, v, 1, 2)
        }
        halo(b.ctx, 0, y - r * 0.57, 33, p.light)
      })
    })
  }
}

function binding(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  const paper = blend(p.rim, p.light, 0.24)
  for (const at of [292, 962, 1612]) {
    const large = at === 962,
      w = large ? 136 : 74
    add(at, w + 89, 461, (b, move, ground) => {
      const y = large ? -236 : -94
      b.d(dark, -11, y, 22, 177 - y)
      // The ribbon down the spine is the first hint from the floor.
      if (large) {
        b.d(shadow, -8, y, 16, 177 - y)
        const ribbon = blend(p.haze, p.mid, 0.65)
        hull(b, ribbon, [
          [-6, y],
          [6, y],
          [6, -60],
          [0, -71],
          [-6, -60],
        ])
        for (let j = 0; j < 5; j++) {
          const v = -112 - j * 14
          b.line(face, -6, v, 6, v - 5)
        }
        b.disk(dark, 0, -91, 13)
        b.disk(trim, 0, -91, 10)
        b.disk(shadow, 0, -91, 8)
        move((b, t, found) => {
          const color = found ? p.light : trim
          b.line(color, -6, -94, 0, -89)
          b.line(color, 6, -94, 0, -89)
          if (found) halo(b.ctx, 0, -91, 22, p.light)
        })
      }
      for (let s of [-1, 1]) {
        b.line(shadow, s * 2, y + 75, s * (w - 21), y - 6, 7)
        const leaf = (u, v) => [s * w * u, y + v]
        hull(b, dark, [leaf(0, -7), leaf(1, -40), leaf(1, -13), leaf(0.1, 18), leaf(0, 18)])
        for (let i = 0; i < 8; i++) {
          const a = 7 - i
          hull(b, i % 2 ? trim : face, [
            leaf(0, a * 2),
            leaf(0.38, a * 2 - 28),
            leaf(0.96, a * 2 - 41),
            leaf(0.96, a * 2 - 34),
            leaf(0.36, a * 2 - 21),
            leaf(0, a * 2 + 5),
          ])
        }
        b.line(p.rim, 0, y, s * w * 0.38, y - 28)
        b.line(p.rim, s * w * 0.38, y - 28, s * w * 0.96, y - 41)
      }
      b.disk(shadow, 0, y + 8, 15)
      b.disk(trim, 0, y + 8, 9)
      b.disk(glow, 0, y + 8, 4)
      footing(b, p, w + 31, ground, 7)
      motes(move, p, 0, y, w * 1.5, 122)
      move((b, t, found) => {
        const phase = t * (large ? 0.25 : 0.16) + at
        const u = phase % 1
        b.ctx.globalAlpha = Math.min(1, u * 8, (1 - u) * 8)
        const tipX = -w * 0.96 * cos(u * PI),
          tipY = y - 41 - w * 0.47 * sin(u * PI)
        hull(b, trim, [
          [0, y],
          [tipX * 0.29, tipY + 8],
          [tipX, tipY],
          [tipX * 0.48, tipY + 21],
        ])
        b.line(paper, tipX, tipY, tipX * 0.29, tipY + 8)
        b.line(glow, 0, y, tipX * 0.29, tipY + 8)
        b.ctx.globalAlpha = 1
        if (!found) return
        for (let i = 0; i < (large ? 8 : 4); i++) {
          const v = (phase * 0.61 + i * 0.381) % 1
          const x = sin(i * 77 + v) * v * w * 1.17
          const z = y - 14 - v * 172
          const wing = sin(t * 6 + i) * 9
          b.ctx.globalAlpha = sin(PI * v)
          for (const s of [-1, 1]) {
            hull(b, s > 0 ? glow : paper, [
              [x, z],
              [x + s * 6, z - 4],
              [x + s * 15, z + wing],
              [x + s * 6, z + 2],
            ])
          }
        }
        b.ctx.globalAlpha = 1
      })
    })
  }
}

// A pale cave axolotl. A wave travels from shoulder to tail while the
// limbs paddle in opposite pairs and the fronds trail behind its head.
function lake(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  for (const at of [250, 517, 1337, 1670]) {
    add(at, 107, 428, (b, move, ground) => {
      const bed = footing(b, p, 105, ground, 9, true)
      for (let j = -2; j <= 2; j++) {
        const x = j * 26,
          first = ground(x) - 110 + 16 * sin(at + j)
        b.d(dark, x - 13, -428, 27, 428 + first)
        b.d(shadow, x - 8, -428, 16, 428 + first)
        b.d(face, x + 6, -428, 4, 428 + first)
        b.disk(face, x, first, 13, 4)
        if (j === 1) move((b, t) => waterfall(b, p, x - 4, first, bed(x), 9, t + at))
        else b.d(trim, x, first, 2, 6 + j)
      }
    })
  }
  add(922, 306, 231, (b, move) => {
    motes(move, p, 6, -10, 441, 203, false, 22)
    move((b, t) => {
      const gill = blend('#f4a498', p.mid, 0.29)
      const skin = blend(p.rim, p.light, 0.33)
      const phase = t * 2
      const x = round(-70 + 68 * sin(t * 0.33))
      const y = round(-96 + 13 * sin(t * 0.65) + 4 * cos(phase))
      const leg = (offset, sign) => {
        const base = x + offset
        const u = sign * sin(phase + (offset > 50 ? PI : 0))
        const foot = base + 23 + u * 12
        const a = y + 25 + u * 4
        const tone = sign > 0 ? p.rim : trim
        limb(b, tone, [
          [base, y + 7, 6],
          [base + 10, a - 3, 4],
          [foot, a, 2],
        ])
        for (let n = -1; n <= 1; n++) b.line(tone, foot, a, foot + 6, a + n * 3 + 2)
      }
      for (const start of [15, 74]) leg(start, -1)
      for (let j = 149; j >= 7; j--) {
        const q = j / 149
        const v = y + sin(phase - q * 5) * q * q * 18
        const body = round(19 * (1 - q * q))
        const fin = round(body + 12 * sin(q * PI))
        b.d(trim, x + j, v - fin, 1, fin + body)
        b.d(p.rim, x + j, v - fin, 1, 1)
        b.d(skin, x + j, v - body, 1, body * 2)
        b.d(p.rim, x + j, v + body * 0.58, 1, body * 0.42)
        b.d(glow, x + j, v - body, 1, body * 0.76)
        if (j % 7 === 1 && body > 6) b.d(face, x + j, v - body + 5, 2, 2)
      }
      leg(71, 1)
      leg(16, 1)
      for (let i = -1; i <= 1; i++) {
        const u = x + 28 - 6 * abs(i)
        const v = y - 24 + i * 16 + 3 * sin(phase + i)
        b.line(gill, x + 13, y - 7, u, v, 4)
        for (let j = 0; j < 6; j++) {
          const tip = u + j * 3
          const row = v + i * 1.32 * j
          b.line(gill, tip - 3, row - i, tip, row, 2)
          b.line(gill, tip, row, tip + 3, row - 6 + j * 0.5)
          b.line(gill, tip, row, tip + 5, row + 5 - j * 0.5)
        }
      }
      b.disk(skin, x, y, 30, 21)
      b.disk(glow, x - 5, y - 3, 25, 18)
      b.disk(skin, x - 8, y + 4, 19, 12)
      b.disk(dark, x - 12, y - 4, 4, 4)
      b.d(p.light, x - 14, y - 6, 2, 2)
      b.line(face, x - 27, y + 7, x - 10, y + 10)
      b.line(face, x - 10, y + 10, x - 2, y + 7)
      for (let j = 0; j < 4; j++) {
        const f = (t * 0.33 + j * 0.25) % 1
        b.ctx.globalAlpha = sin(f * PI)
        b.disk(p.rim, x - 32 - 17 * f + 3 * sin(7 * f), y + 4 - f * 59, 2)
      }
      b.ctx.globalAlpha = 1
    })
  })
}
