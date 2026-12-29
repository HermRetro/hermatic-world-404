import { hull, limb } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { lamp, ring, stain, windowpane } from '../scenery/near/workshop.js'
import { footing, motes } from '../scenery/near/strip.js'

const { sin, cos, PI, round, max, abs } = Math

// All heights refer to the sill where the old road meets the new chamber.
// Take the short dam or drop into the nest, descend below the water bell,
// climb over the flats, follow the ore seam back up to the winding floor.
// prettier-ignore
export default {
  burrows: {
    name: 'Hazel Warren',
    profile: [[92,-42],[177,-42],[308,44],[476,44],[612,141],[727,141],[836,179],[1160,179],
      [1294,75],[1370,75],[1500,-21],[1768,-21],[1842,10],[1920,0]],
    spans: [[680,842]],
    walks: [
      ['Woven Dam',[[505,-96],[570,-96],[700,-158],[810,-158]],[[429,483,44],[343,401,90]],null],
    ],
    ridges: [['clay',[1525,1602,-64],[1602,1666,-101],[1666,1736,-65]]],
    focus: 1070,
    paint: warren,
  },
  waterworks: {
    name: 'The Diving Bell',
    profile: [[152,-74],[406,-74],[592,95],[707,130],[915,130],[1044,37],[1137,37],
      [1298,148],[1410,148],[1540,56],[1697,56],[1805,-39],[1920,0]],
    spans: [[572,732],[875,1024],[1244,1455]],
    ridges: [['pipe',[208,272,-119],[272,334,-157],[334,392,-119]]],
    walks: [
      ['Pressure Line',[[1128,-134],[1200,-134],[1360,-88],[1472,-88]],null,[[1495,1556,48],[1582,1640,94]]],
    ],
    focus: 820,
    paint: divingBell,
  },
  undercroft: {
    name: 'The Hanging Borough',
    profile: [[107,0],[227,96],[524,96],[707,208],[867,208],[1043,82],[1142,82],
      [1237,132],[1368,92],[1618,92],[1752,-28],[1810,-28],[1920,0]],
    spans: [[707,883],[1575,1695]],
    walks: [
      ['Slate Mile',[[565,-96],[644,-96],[758,-164],[902,-164],[1067,-206],[1124,-206],[1277,-96],[1350,-96]],
        [[488,542,51],[402,461,98],[320,376,142]],[[1375,1426,45],[1454,1508,94],[1530,1592,138]]],
    ],
    focus: 955,
    trail: 'Slate Mile',
    paint: borough,
  },
  mines: {
    name: 'Violet Throat',
    profile: [[99,-54],[214,-54],[342,-163],[584,-163],[730,-51],[818,8],[1002,170],[1136,170],
      [1290,43],[1536,43],[1667,-57],[1700,-57],[1815,40],[1920,0]],
    spans: [[661,845],[1284,1439]],
    ridges: [['crystal',[368,434,-206],[434,486,-239],[486,557,-205]]],
    walks: [
      ['Splitter',[[939,-110],[1015,-110],[1165,-149],[1274,-149]],null,
        [[1296,1356,50],[1376,1432,99],[1456,1516,142]]],
    ],
    focus: 1100,
    trail:'Splitter',
    paint: throat,
  },
  clockwork: {
    name: 'The Singing Hour',
    profile: [[130,-32],[286,74],[730,74],[876,186],[1052,186],[1216,58],[1300,58],
      [1424,-38],[1652,-38],[1826,54],[1920,0]],
    spans: [[340,494],[869,1102],[1512,1633]],
    walks: [
      ['Winding Floor',[[757,-216],[1209,-216],[1375,-178],[1430,-178]],
        [[678,733,47],[592,654,97],[511,565,144],[435,485,192],[351,409,240]],[[1453,1509,44],[1531,1593,90]]],
    ],
    focus: 992,
    trail: 'Winding Floor',
    discovery: 'A brass cuckoo rouses above the dial and sets the hands in motion.',
    paint: cuckoo,
  },
  still: {
    name: 'The Silver Bath',
    profile: [[101,54],[194,54],[323,-26],[424,-26],[558,94],[788,94],[957,165],[1134,165],
      [1299,30],[1413,30],[1571,-99],[1660,-99],[1804,-9],[1920,0]],
    spans: [[316,431],[853,1046],[1186,1291]],
    walks: [
      ['Drying Rack',[[810,-95],[906,-95],[1025,-42],[1121,-42]],
        [[730,784,44],[649,708,91],[565,624,139]],null],
    ],
    focus: 990,
    trail: 'Drying Rack',
    discovery: 'The unexposed negative becomes a moving portrait of a moon hare.',
    paint: silver,
  },
}

// A bundle of hazel switches cradles the sleeper. From the top of the dam
// you see where the nuts are stored before you see who gathered them.
function warren(add, p) {
  const { dark, face, shadow, trim } = stain(p)
  const tawny = blend(trim, p.rim, 0.39)
  for (const x of [295, 600, 1570]) {
    add(x, 138, 548, (b, move, foot) => {
      for (const side of [-1, 1]) {
        const curl = x === 600 ? -1 : 1
        const angle = side * curl
        const stem = [
          [side * 74, -527, 22],
          [side * 96, -291, 18],
          [side * 79, -244, 15],
          [side * 50, -209, 14],
          [side * 42, -191, 14],
          [side * 51, -170, 12],
          [side * 80, -146, 10],
          [side * 89, -118, 9],
          [side * (82 + angle * 7), -95, 8],
          [side * (67 + angle * 18), -57, 6],
          [side * 116, foot(side * 116) + 19, 3],
        ]
        limb(b, dark, stem, 3)
        limb(b, face, stem)
        limb(b, p.mid, stem, -2, 2)
        limb(b, shadow, [
          [side * 86, -126, 6],
          [side * 106, -114, 4],
          [side * 113, -92, 3],
          [side * 110, -81, 1],
        ])
        const a = side * 49
        for (const i of [-1, 1]) {
          const v = -201 - i * 17
          b.line(shadow, a, v, a + i * 18 * side, v - 41, 2)
          b.disk(shadow, a + i * 17 * side, v - 26, 11, 17)
          b.disk(trim, a + i * 17 * side, v - 28, 8, 12)
          b.disk(p.mid, a + i * 17 * side, v - 38, 10, 6)
        }
      }
      footing(b, p, 135, foot)
      motes(move, p, 0, -16, 122, 190, false, 7)
    })
  }
  add(1042, 200, 240, (b, move, foot) => {
    b.disk(dark, 0, -16, 157, 58)
    for (let i = 0; i < 150; i++) {
      const x = b.between(-142, 142)
      const v = -35 + b.between(-20, 24) - x * x * 0.002
      b.line(i % 2 ? shadow : face, x, v, x + b.between(-19, 17), v - 17, 3)
    }
    footing(b, p, 176, foot, 12)
    move((b, t) => {
      const breath = sin(t * 1.75)
      const y = -77 + round(2 * breath)
      const ear = 3 * Math.pow(max(0, cos(1.7 * t)), 28)
      b.disk(dark, 33, y, 87, 65)
      b.disk(trim, 34, y, 83, 62)
      b.disk(tawny, 24, y - 15, 67, 47)
      for (let j = 0; j < 16; j++) {
        const u = 3.8 + j * 0.11
        b.line(trim, 33 + 74 * cos(u), y + 51 * sin(u), 34 + 59 * cos(u), y + 45 * sin(u))
      }
      b.disk(dark, -54, y - 35, 24)
      b.disk(tawny, -53, y - 36, 20)
      b.disk(face, -53, y - 36, 14)
      b.disk(dark, -40, y + 2, 57, 47)
      b.disk(tawny, -39, y + 1, 54, 44)
      b.disk(dark, -6, y - 23 - ear, 24)
      b.disk(trim, -6, y - 23 - ear, 21)
      b.disk(face, -6, y - 23 - ear, 15)
      b.disk(trim, -10, y - 17, 11)
      b.disk(blend(p.light, tawny, 0.56), -68, y + 16, 36, 19)
      b.disk(dark, -103, y + 11, 7, 5)
      b.d(p.rim, -105, y + 8, 4, 2)
      b.line(dark, -57, y - 4, -49, y, 2)
      b.line(dark, -49, y, -39, y - 5, 2)
      for (let i = -1; i <= 1; i++)
        b.line(shadow, -77, y + 13 + 4 * i, -121, y + 10 + i * 14 + breath * 2)
      for (let i = 0; i < 2; i++) {
        b.disk(face, -60 + i * 27, -39, 14, 8)
        b.disk(tawny, -60 + i * 27, -41, 12, 6)
      }
      const tail = [
        [108, -82, 13],
        [126, -58, 16],
        [117, -35, 18],
        [67, -24, 18],
        [21, -28, 16],
        [-2, -37 + 3 * breath, 9],
      ]
      limb(b, dark, tail, 3)
      limb(b, trim, tail)
      limb(b, face, tail, -5, 2)
      for (let i = 0; i < 7; i++)
        b.line(p.mid, -107 + i * 30, -17, -135 + i * 29, -41 + 12 * sin(i * 3), 4)
    })
  })
}

// Pressurised glass. Tiny fish can disappear under the brass rim, but
// stay well inside it as the school turns in the inspection window.
function divingBell(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  const brass = blend(p.light, p.mid, 0.54)
  for (const x of [327, 1355]) {
    add(x, 116, 530, (b, move, foot) => {
      for (const v of [-33, 34]) {
        const y = v < 0 ? (x === 327 ? -171 : -136) : -80
        b.d(dark, v - 26, y, 53, 330)
        b.d(face, v - 24, y, 22, 301)
        b.d(shadow, v - 6, y, 25, 302)
        b.d(trim, v - 21, y, 3, 303)
        for (let j = y; j < 120; j += 54) {
          b.d(dark, v - 29, j, 59, 7)
          b.d(trim, v - 27, j, 51)
        }
        b.disk(dark, v, y, 32)
        b.disk(face, v, y, 29)
        b.disk(p.near, v, y, 24)
        for (let j = -16; j <= 16; j += 8) b.d(shadow, v + j, y - 19, 3, 38)
        move((b, t) => {
          for (let j = 0; j < 12; j++) {
            const k = (t * 0.14 + j / 12) % 1
            b.disk(p.rim + '80', v + sin(t * 2 + j * 8) * 11, y - 2 - 160 * k, 1 + 2 * sin(PI * k))
          }
        })
      }
      footing(b, p, 110, foot, 4, true)
    })
  }
  add(806, 194, 546, (b, move, foot) => {
    for (const s of [-1, 1]) {
      b.d(dark, s * 52 - 2, -540, 5, 350)
      for (let y = -540; y < -196; y += 12) {
        b.d(shadow, s * 52 - 4, y, 9, 8)
        b.d(face, s * 52 - 3, y, 2, 7)
      }
      b.disk(dark, s * 52, -195, 10)
    }
    b.disk(dark, 0, -120, 105, 99)
    b.disk(brass, 0, -119, 99, 95)
    b.disk(shadow, 0, -114, 98, 92)
    b.d(dark, -107, -121, 215, 120)
    b.d(face, -101, -120, 201, 103)
    b.d(shadow, 68, -120, 31, 100)
    for (const sign of [-1, 1]) {
      b.d(brass, sign * 95, -110, 2, 74)
      for (let i = 0; i < 3; i++) b.d(shadow, sign * 90 - 5, -87 + i * 9, 10, 4)
    }
    b.d(dark, -124, -32, 249, 26)
    b.d(brass, -121, -30, 240, 6)
    for (let v = -110; v <= 110; v += 20) b.disk(face, v, -16, 3)
    b.disk(dark, 0, -111, 81)
    b.disk(brass, 0, -111, 77)
    b.disk(p.mid, 0, -110, 73)
    b.disk(dark, 0, -111, 66)
    b.disk(blend(p.haze, p.mid, 0.33), 0, -111, 61)
    for (let i = 0; i < 20; i++) {
      const a = (i * PI) / 10
      b.disk(dark, 70 * cos(a), -111 + 70 * sin(a), 2)
    }
    for (let y = 0; y < 100; y++) {
      const w = round(Math.sqrt(61 ** 2 - (y - 38) ** 2))
      b.d(blend(p.mid, p.near, y * 0.007), -w, y - 149, w * 2 + 1)
    }
    move((b, t) => {
      for (let j = 0; j < 6; j++) {
        const a = 0.56 * t + 1.24 * j
        const x = 42 * sin(a),
          y = -110 + 28 * sin(2 * a + 0.43) + 4 * sin(t + j)
        const d = cos(a) >= 0 ? 1 : -1
        const c = j % 2 ? glow : p.rim
        const length = 5 + 6 * abs(cos(a))
        b.disk(c, x, y, length, 5)
        const u = x - d * length
        hull(b, c, [
          [u + d, y],
          [u - d * 6, y - 5 + sin(t * 8 + j)],
          [u - d * 6, y + 5 + sin(t * 8 + j)],
        ])
        b.disk(dark, x + length * d * 0.54, y - 1, 1)
      }
      b.line('#e6ffff76', -44, -129, -18, -155, 3)
      b.line('#e6ffff76', -41, -119, -32, -128)
      for (let j = 0; j < 7; j++) {
        const k = (t * 0.5 + j * 0.32) % 1
        b.disk(p.light + '75', 23 + 12 * sin(j * 13 + k * 4), -74 - 76 * k, 1 + sin(PI * k))
      }
      halo(b.ctx, -16, -124, 55, p.rim)
    })
  })
}

// The pulley road hangs by two cables. The cabin stays upright as it
// slows under the terminal arches and follows the sag between the towers.
function borough(add, p) {
  const { dark, face, shadow, trim } = stain(p)
  for (const [at, h] of [
    [298, 183],
    [1584, 232],
  ]) {
    add(at, 153, h + 93, (b, move, foot) => {
      for (const s of [-1, 0, 1]) {
        const v = -h + abs(s) * (s < 0 ? 108 : 55),
          x = s * 76
        b.d(dark, x - 37, v, 75, -v + 161)
        b.d(p.mid, x - 33, v + 4, 51, -v + 117)
        b.d(shadow, x + 18, v + 4, 15, -v + 117)
        hull(b, dark, [
          [x - 41, v],
          [x - 8, v - 29],
          [x + 42, v],
        ])
        hull(b, face, [
          [x - 38, v - 1],
          [x - 8, v - 27],
          [x + 14, v - 1],
        ])
        b.d(shadow, x + 3, v - 28, 9, 27)
        for (let y = v + 21; y <= foot(x); y += 34) {
          b.d(face, x - 34, y - 17, 66)
          for (let j = -1; j <= 1; j++) windowpane(b, p, x - 7 + j * 17, y, 4, 9, b.rnd() < 0.18)
        }
      }
      lamp(move, p, 24, -h - 8, 38, 3)
      footing(b, p, 151, foot, 4, true)
    })
  }
  add(966, 335, 578, (b, move) => {
    const slack = (x) => round(-370 + 47 * (1 - (x / 236) ** 2) - x * 0.1)
    for (const s of [-1, 1]) {
      const x = 236 * s,
        y = slack(x)
      b.d(dark, x - 52, y, 105, 608)
      b.d(shadow, x - 46, y, 90, 606)
      b.d(face, x - 42, y, 5, 604)
      b.d(p.mid, x + 24, y, 14, 604)
      for (let n = y + 102; n < 110; n += 37) {
        b.d(dark, x - 52, n - 18, 105, 6)
        for (const i of [-1, 0, 1]) windowpane(b, p, x + 18 * i, n, 5, 10, b.rnd() < 0.25)
      }
      b.disk(dark, x, y, 52)
      b.disk(face, x, y, 46)
      b.disk(dark, x, y, 37)
      b.d(dark, x - 37, y, 75, 63)
      b.d(trim, x - 46, y + 63, 93, 3)
      b.d(dark, x - 3, y - 94, 7, 51)
      b.disk(trim, x, y - 96, 4)
      for (const i of [-1, 1]) b.line(shadow, x + i * 38, y - 28, x, y - 82, 4)
      b.disk(face, x, y, 13)
      b.disk(trim, x, y, 7)
    }
    for (let x = -236; x <= 236; x++) {
      b.d(dark, x, slack(x), 1, 4)
      b.d(trim, x, slack(x))
      b.d(shadow, x, slack(x) + 11, 1, 2)
    }
    move((b, t) => {
      const x = round(229 * sin(t * 0.24))
      const y = slack(x)
      for (const i of [-1, 1]) {
        const a = x + i * 6,
          v = slack(a)
        b.disk(dark, a, v, 5)
        b.disk(face, a, v, 3)
        b.line(dark, a, v, x + i * 19, y + 29, 3)
      }
      b.d(dark, x - 29, y + 25, 59, 34)
      b.d(trim, x - 26, y + 28, 53, 27)
      b.d(p.light, x - 24, y + 30, 49, 18)
      for (let i = -2; i <= 2; i++) b.d(dark, x + i * 10 - 5, y + 30, 2, 18)
      for (const i of [-10, 10]) {
        b.disk(shadow, x + i, y + 40, 3)
        b.disk(shadow, x + i, y + 47, 4, 5)
      }
      b.d(dark, x - 29, y + 48, 59, 4)
      b.d(face, x - 26, y + 52, 53, 4)
      halo(b.ctx, x, y + 39, 42, p.light)
    })
  })
}

function throat(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  // Scattered chips in the approach grow into a concert of resonators.
  // The travelling pulse reaches each tip later than the one before it.
  for (const [at, extent, h] of [
    [294, 113, 135],
    [675, 118, 167],
    [1094, 261, 376],
    [1646, 140, 152],
  ]) {
    add(at, extent, h + 108, (b, move, foot) => {
      const count = at === 1094 ? 8 : 3
      for (let i = 0; i < count; i++) {
        const rank = i % 2 === 0 ? i / 2 : count - (i + 1) / 2
        const n = (rank / (count - 1)) * 2 - 1
        const x = round(n * (extent - 34)),
          y = foot(x) + 49
        const v = round(
          -h * (1 - 0.48 * abs(n)) + 34 * sin(rank * 17) + (at === 1094 && abs(n) < 0.3 ? 175 : 0),
        )
        const w = round(extent * 0.129 * (1 - 0.38 * abs(n)))
        const a = round(x * 0.69)
        const tip = v - 33
        hull(b, dark, [
          [a - w - 14, y],
          [x - w - 4, v + 7],
          [x, tip - 5],
          [x + w + 5, v + 11],
          [a + w + 17, y],
        ])
        hull(b, face, [
          [a - w - 8, y],
          [x - w, v + 7],
          [x, tip],
          [x + w, v + 12],
          [a + w + 9, y],
        ])
        hull(b, shadow, [
          [a, y],
          [x, v + 23],
          [x + w, v + 11],
          [a + w + 9, y],
        ])
        hull(b, trim, [
          [x - w, v + 7],
          [x, tip],
          [x + w, v + 12],
          [x, v + 23],
        ])
        hull(b, p.rim, [
          [x - w, v + 7],
          [x, tip],
          [x, v + 23],
        ])
        b.line(trim, x - w + 2, v + 9, a - w, y)
        b.line(trim, x, v + 24, a, y)
        for (let j = 1; j < 5; j++) b.line(p.mid, x - w + 6, v + 36 + 5 * j, x - 6, v + 34 + j * 5)
        move((b, t) => {
          const k = (t * 0.12 + 2 - rank * 0.048) % 1
          const flare = Math.pow(max(0, cos(PI * 2 * k)), 12)
          if (flare > 0.01) {
            b.ctx.globalAlpha = flare
            halo(b.ctx, x, tip + 32, 49, p.light)
            b.line(glow, x, tip, x - w, v + 7, 2)
            b.line(glow, x, tip, x + w, v + 12, 2)
            b.ctx.globalAlpha = 1
          }
          b.d(glow, x + 7 * sin(k * 9), tip - 64 * k, 1 + flare, 2)
        })
      }
      if (at === 1094) {
        // Rock has split away from the central prism. Its loose facets
        // turn in the same current as the rising motes.
        move((b, t) => {
          const y = -335 + round(8 * sin(t * 1.27))
          const x = round(3 * sin(t * 0.78))
          halo(b.ctx, x, y, 86, p.rim)
          const a = round(31 * sin(t * 0.44))
          for (const s of [-1, 1]) {
            hull(b, dark, [
              [x, y - 58],
              [x + 40 * s, y - 8],
              [x, y + 55],
            ])
            hull(b, s > 0 ? trim : p.rim, [
              [x, y - 53],
              [x + 35 * s, y - 8],
              [x, y + 48],
            ])
            hull(b, s > 0 ? face : trim, [
              [x, y - 53],
              [x + 35 * s, y - 8],
              [x + a, y + 9],
            ])
            b.line(glow, x, y - 54, x + 35 * s, y - 8)
            b.line(glow, x + 35 * s, y - 8, x + a, y + 9)
          }
          b.line(glow, x + a, y + 9, x, y + 48)
          for (let n = 0; n < 8; n++) {
            const phase = (n * PI) / 4 + t * 0.5
            const u = x + 65 * cos(phase),
              v = y + 22 * sin(phase) - 17 * cos(phase)
            if (sin(phase) < 0 && abs(u - x) < 27) continue
            hull(b, glow, [
              [u, v - 7],
              [u - 3, v],
              [u, v + 6],
              [u + 3, v],
            ])
          }
        })
      }
      footing(b, p, extent - 1, foot, 16)
      motes(move, p, 0, -8, extent, 138)
    })
  }
}

// Clockwork's fluted organ pipes frame a bird-sized cuckoo house.
// The two weights take opposed strokes as its hands advance.
function cuckoo(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  for (const [at, side] of [
    [336, 1],
    [1560, -1],
  ]) {
    add(at, 178, 423, (b, move, foot) => {
      for (let j = 0; j < 7; j++) {
        const x = side * (j - 3) * 40,
          y = -76 - j * 39
        b.d(dark, x - 18, y, 37, 140 - y)
        b.d(face, x - 15, y, 22, 131 - y)
        b.d(trim, x - 9, y, 6, 122 - y)
        b.d(shadow, x - 14, y + 29, 18, 13)
        b.d(dark, x - 14, y + 29, 18, 6)
        b.d(dark, x - 20, y, 41, 5)
        b.d(trim, x - 18, y + 2, 29, 2)
        move((b, t, found) => {
          if (!found) return
          const v = (2 + t * 0.52 - j * 0.096) % 1
          if (v > 0.6) return
          b.ctx.globalAlpha = sin((v * PI) / 0.6)
          b.disk(glow, x + 5 * sin(v * 14), y - v * 114, 2)
          halo(b.ctx, x, y - v * 114, 18, glow)
          b.ctx.globalAlpha = 1
        })
      }
      footing(b, p, 162, foot, 11, true)
    })
  }
  add(886, 213, 584, (b, move, foot) => {
    b.d(dark, -62, -235, 125, 376)
    b.d(shadow, -54, -235, 109, 350)
    b.d(dark, -42, -235, 84, 345)
    b.d(dark, -116, -401, 233, 251)
    b.d(face, -109, -397, 219, 236)
    b.d(shadow, -101, -397, 203, 231)
    hull(b, dark, [
      [-157, -367],
      [0, -527],
      [157, -367],
    ])
    hull(b, face, [
      [-135, -367],
      [0, -500],
      [135, -367],
    ])
    hull(b, shadow, [
      [-126, -367],
      [0, -490],
      [126, -367],
    ])
    b.disk(trim, 0, -398, 57)
    b.disk(dark, 0, -398, 51)
    b.d(dark, -51, -401, 103, 39)
    b.d(trim, -61, -364, 123, 6)
    for (const sign of [-1, 1]) {
      b.line(trim, 0, -517, sign * 146, -371, 3)
      for (let i = 0; i < 10; i++) {
        const a = sign * (25 + 11 * i)
        b.disk(trim, a, -483 + 11 * i, 5)
      }
    }
    b.disk(dark, 0, -247, 107)
    b.disk(trim, 0, -247, 101)
    b.disk(face, 0, -247, 97)
    b.disk(shadow, 0, -247, 82)
    ring(b, trim, 0, -247, 75, 75)
    for (let i = 0; i < 60; i++) {
      const a = (PI * i) / 30,
        r = i % 5 === 0 ? 81 : 89
      b.line(
        i % 5 === 0 ? p.rim : trim,
        94 * sin(a),
        -247 + 94 * cos(a),
        r * sin(a),
        -247 + r * cos(a),
        i % 5 === 0 ? 3 : 1,
      )
    }
    footing(b, p, 145, foot, 2, true)
    move((b, t, found) => {
      for (const sign of [-1, 1]) {
        const v = -78 + sign * 26 * sin(t * 1.9),
          u = sign * 22
        b.d(trim, u, -154, 2, v + 154)
        b.disk(dark, u, v, 13, 22)
        b.disk(face, u, v, 10, 19)
        b.d(trim, u - 6, v - 12, 3, 18)
      }
      const now = found ? Math.floor(t) : 0
      for (const [r, a] of [
        [58, (now * PI) / 30 + 1],
        [41, (now * PI) / 360 - 1],
      ]) {
        b.line(dark, 0, -247, r * sin(a), -247 - r * cos(a), 6)
        b.line(p.rim, 1, -246, 1 + r * sin(a), -246 - r * cos(a), 2)
      }
      b.disk(dark, 0, -247, 9)
      b.disk(glow, 0, -247, 5)
      if (!found) {
        for (const s of [-1, 1]) b.disk(glow, 10 * s, -395, 2)
        halo(b.ctx, 0, -397, 34, p.rim)
        return
      }
      const y = -414 + round(3 * sin(3 * t)),
        spread = max(0, cos(3 * t)) ** 8
      b.disk(dark, 0, -386, 37, 24)
      b.disk(trim, 0, -386, 32, 20)
      b.disk(glow, 5, -384, 22, 18)
      b.disk(dark, 4, y, 26)
      b.disk(trim, 4, y, 23)
      b.disk(face, -1, -385, 13, 15)
      b.disk(shadow, -4, -387, 9, 10)
      b.line(trim, -1, -385, 13, -378, 3)
      b.disk(dark, 13, y - 3, 8)
      b.disk(p.light, 13, y - 4, 4)
      b.disk(dark, 15, y - 4, 2)
      hull(b, glow, [
        [25, y - 3],
        [47, y - 3 - 7 * spread],
        [25, y + 1],
      ])
      hull(b, p.rim, [
        [25, y + 2],
        [43, y + 1 + 6 * spread],
        [25, y + 9],
      ])
      for (const i of [-13, 11]) b.d(dark, i, -369, 4, 5)
      halo(b.ctx, 33, y - 3, 22, p.rim)
    })
  })
}

// The silver on the paper still catches the red lamp when the negative
// is empty. Above the baths the outline resolves into its own animal.
function silver(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  const wash = blend(p.mid, '#963d4e', 0.52)
  for (const [at, side] of [
    [280, 1],
    [1519, -1],
  ]) {
    add(at, 165, 445, (b, move, foot) => {
      const y = -76
      b.d(dark, -118, y, 237, 197)
      b.d(face, -118, y, 237, 12)
      b.d(shadow, -111, y + 17, 222, 78)
      b.d(trim, -106, y + 6, 212)
      for (let i = -1; i <= 1; i++) {
        const x = i * 64
        const high = -168 - i * 25 * side
        b.d(dark, x - 1, -432, 3, high + 432)
        b.d(face, x - 22, high, 45, 48)
        b.d(shadow, x - 19, high + 4, 39, 36)
        b.disk(trim, x, high + 18, 10)
        b.disk(shadow, x + 4 * side, high + 14, 9)
        b.d(dark, x - 5, high - 6, 11, 9)
        move((b, t) => {
          const v = (t * 0.44 + i * 0.24 + 2) % 1
          b.d(glow, x, high + 48 + (y - high - 48) * v * v, 2, 3)
          if (v < 0.29) b.d(glow, x - v * 48, y + 1, v * 96)
        })
      }
      footing(b, p, 160, foot, 5, true)
    })
  }
  add(878, 251, 619, (b, move) => {
    b.ctx.translate(0, -60)
    for (const s of [-1, 1]) {
      b.d(dark, 93 * s - 2, -521, 5, 247)
      b.d(face, 93 * s, -514, 1, 245)
      b.d(shadow, 184 * s - 1, -514, 3, 292)
      b.disk(glow, 184 * s, -215, 11)
      hull(b, dark, [
        [184 * s - 21, -216],
        [184 * s - 5, -234],
        [184 * s + 5, -234],
        [184 * s + 21, -216],
      ])
      halo(b.ctx, 184 * s, -207, 50, p.rim)
    }
    b.d(dark, -143, -284, 287, 203)
    b.d(trim, -139, -281, 279, 197)
    b.d(face, -134, -275, 269, 183)
    b.d(shadow, -124, -269, 249, 161)
    for (const s of [-1, 1]) {
      b.d(dark, s * 93 - 10, -292, 21, 29)
      b.d(trim, s * 93 - 6, -288, 5, 21)
    }
    for (let i = -117; i < 120; i += 10) b.d(dark, i, -101, 6, 4)
    for (let i = 0; i < 82; i++) b.d(trim, b.between(-120, 120), b.between(-265, -116), 1)
    for (let i = -3; i <= 3; i++) b.pine(i * 34, -108, abs(i) * 25 + 13, p.near)
    move((b, t, found) => {
      b.ctx.translate(0, -60)
      const blink = max(0, sin(0.93 * t)) ** 60
      if (!found) {
        const y = -193 + 62 * sin(t * 0.72)
        b.d(wash + 'a8', -124, y - 4, 249, 11)
        b.d(trim, -124, y, 249)
        b.disk(trim, 0, -177, 20)
        b.disk(shadow, -4, -180, 18)
        return
      }
      // The silver outline stays attached to the roots of both ears.
      for (const s of [-1, 1]) {
        const a = round(s * (41 + 8 * sin(1.6 * t + s)))
        const ear = [
          [12 * s, -171, 9],
          [a, -223, 13],
          [round(a * 1.23), -254, 2],
        ]
        limb(b, p.near, ear, 3)
        limb(b, trim, ear)
        limb(b, shadow, ear, -4)
        b.line(glow, 18 * s, -177, a, -224)
      }
      b.disk(p.near, 0, -129, 53, 21)
      b.disk(p.near, 0, -160, 39, 37)
      b.disk(trim, 0, -159, 36, 34)
      b.disk(face, 0, -157, 32, 33)
      b.disk(shadow, 0, -138, 24, 14)
      b.disk(glow, 0, -180, 9)
      b.disk(face, -3, -183, 8)
      halo(b.ctx, 1, -180, 34, p.light)
      for (const s of [-1, 1]) {
        b.disk(dark, 20 * s, -159, 6, round(8 - 7 * blink))
        if (blink < 0.72) b.disk(p.light, 20 * s - 1, -161, 2)
        for (let i = -1; i <= 1; i++)
          b.line(trim, 15 * s, -142 + i * 3, 57 * s, -144 + i * 10 + sin(t * 2) * 2)
      }
      hull(b, glow, [
        [-5, -148],
        [6, -148],
        [0, -143],
      ])
      for (let i = 0; i < 10; i++) {
        const x = sin(i * 13.4) * 97,
          y = -249 + 89 * abs(cos(i * 1.34))
        if (abs(x) < 54) continue
        const r = round(2 + 2 * sin(t * 1.4 + i))
        b.d(glow, x - r, y, r * 2 + 1)
        b.d(glow, x, y - r, 1, r * 2 + 1)
      }
    })
  })
}
