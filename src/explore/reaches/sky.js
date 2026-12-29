import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { footing, motes } from '../scenery/near/strip.js'
import { lamp, stain, timber, windowpane } from '../scenery/near/workshop.js'

const { sin, cos, PI, round, abs, max } = Math

// The book is seen edge-on from the fold above it. Each leaf bends
// back around the spine before a little flight of paper swifts escapes.
function binding(add, p) {
  const { dark, face, trim, shadow } = stain(p)
  const paper = blend(p.light, p.mid, 0.28)
  for (const [at, scale] of [
    [267, 1],
    [578, 0.58],
    [1634, 0.76],
  ]) {
    add(at, 145, 204, (b, move, foot) => {
      for (let i = -2; i <= 2; i++) {
        const x = i * 29
        const h = round(foot(x) - scale * (72 + 57 * b.rnd()))
        const c = i === 0 ? face : i % 2 ? shadow : p.mid
        b.d(dark, x - 15, h, 30, 160 - h)
        b.d(c, x - 14, h + 2, 25, 160 - h)
        b.d(trim, x - 13, h + 2, 2, 160 - h)
        for (const j of [6, 9, 30, 58]) b.d(trim, x - 12, h + j, 24, 2)
        b.disk(dark, x, h + 43, 6, 9)
        b.disk(trim, x, h + 43, 2, 5)
      }
      footing(b, p, 140, foot, 4, true)
      motes(move, p, 3, -89, 77, 71)
    })
  }
  add(1212, 249, 275, (b, move, foot) => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 131; i++) {
        const x = i * s
        const y = -71 - round(32 * sin(i * 0.019) + 3 * sin(i * 0.04))
        b.d(dark, x, y, 1, 240)
        b.d(face, x, y, 1, 42)
        for (let j = 4; j < 38; j += 4) b.d(trim, x, y + j + round(sin(i * 0.04 + j / 7)))
        b.d(paper, x, y, 1, 6)
        b.d(shadow, x, y + 47, 1, 18)
        b.d(trim, x, y + 46, 1, 2)
      }
    }
    // Cloth tail of the binding hanging over the fore edge.
    hull(b, '#9e4349', [
      [-4, -69],
      [4, -69],
      [10, -8],
      [4, -15],
      [0, -8],
    ])
    b.line(p.rim, -2, -69, 2, -17)
    footing(b, p, 233, foot, 4, true)
    move((b, t) => {
      const cycle = t / 6 + 0.41,
        turn = PI * Math.min(1, (cycle % 1) * 1.68)
      // The page is nearly vertical halfway through a turn, so
      // outline it before adding ink along the inside of the curve.
      for (const outside of [true, false]) {
        for (let i = 0; i < 131; i++) {
          const a = turn - sin(turn) * (1 - i / 131) * 0.48
          const x = round(i * cos(a))
          const curve = 32 * sin(i * 0.019) + 3 * sin(i * 0.04)
          const y = -71 - curve - i * sin(a) * 0.79
          if (outside) b.d(dark, x - 1, y - 3, 4, 7)
          else b.d(a < PI / 2 ? p.light : paper, x, y - 2, 2, 4)
        }
      }
      for (let j = 0; j < 5; j++) {
        const age = (cycle + 1.72 - 0.037 * j) % 1
        const x = 109 - 303 * age + sin(j * 7) * age * 43,
          y = -109 - 143 * age + 8 * sin(age * 8 + j)
        const rise = sin(age * 35 + j) * 12
        b.ctx.globalAlpha = sin(PI * age)
        hull(b, trim, [
          [x - 8, y],
          [x + 6, y + 3],
          [x + 16, y + rise - 6],
          [x - 1, y],
        ])
        hull(b, paper, [
          [x - 11, y + 1],
          [x + 14, y - 1],
          [x + 4, y + 4],
        ])
        hull(b, p.light, [
          [x - 5, y + 1],
          [x + 7, y + rise],
          [x + 4, y + 3],
        ])
      }
      b.ctx.globalAlpha = 1
    })
  })
}

// A revolving picture drum. The poses are successive exposures of
// the same leaping hare. The frames narrow as they turn out of view.
function drum(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  const stock = blend(p.haze, p.light, 0.5)
  for (const at of [254, 1654]) {
    add(at, 116, 170, (b, move, foot) => {
      for (const x of [-29, 29]) timber(b, p, x, -82, 150, 5)
      b.d(dark, -52, -115, 104, 58)
      b.d(face, -49, -112, 98, 52)
      for (let i = 0; i < 3; i++) windowpane(b, p, (i - 1) * 29, -87, 10, 18, i === 1)
      b.d(dark, -57, -120, 114, 8)
      lamp(move, p, 51, -113, 66)
      footing(b, p, 111, foot, 0, true)
    })
  }
  add(1057, 254, 239, (b, move, foot) => {
    const { disk, d } = b
    d(dark, -51, -75, 103, 191)
    d(face, -45, -75, 24, 191)
    disk(dark, 0, -48, 95, 18)
    disk(face, 0, -52, 86, 13)
    d(dark, -189, -171, 379, 98)
    disk(dark, 0, -171, 189, 24)
    disk(shadow, 0, -171, 180, 18)
    disk(face, 0, -169, 43, 12)
    disk(dark, 0, -171, 33, 8)
    disk(dark, 0, -73, 189, 23)
    footing(b, p, 246, foot, 6, true)
    move((b, t) => {
      const total = 16
      for (let i = 0; i < total; i++) {
        const a = (i * 2 * PI) / total - t * 0.39
        const q = cos(a)
        if (q <= 0.08) continue
        const x = round(sin(a) * 186),
          y = round(-118 + 24 * q),
          w = round(32 * q)
        b.d(q < 0.46 ? face : q < 0.8 ? trim : stock, x - w, y - 34, w * 2, 68)
        for (const u of [-20, 0, 20])
          for (const j of [-41, 40]) b.d(trim, x + (u - 4) * q, y + j, 8 * q, 4)
        if (q < 0.4) continue
        const phase = (i * PI) / 4
        const hop = (1 + cos(phase)) * 0.5
        const base = y + 14 - round(20 * hop)
        const reach = 3 + 12 * hop
        b.disk(dark, x, base, round(12 * q), 6)
        b.disk(dark, x + 11 * q, base - 5, round(6 * q), 5)
        b.disk(dark, x - 12 * q, base - 4, round(3 * q))
        for (const j of [0, 5]) {
          b.line(dark, x + 10 * q, base - 8, x + (6 - 6 * hop - j) * q, base - 18 + j, 3)
          b.line(dark, x - 7 * q, base + 1, x - (reach + 4 - j) * q, base + 6 - j, 3)
          b.line(dark, x + 4 * q, base + 2, x + (reach + 6 - j) * q, base + 6 - j, 2)
        }
        b.d(p.light, x + 13 * q, base - 7)
      }
    })
  })
}

// The antenna picks out the wing tips first. At the top of the
// receiver the scattered points resolve into a shoal in the air.
function frequency(add, p) {
  const { dark, face, trim } = stain(p)
  const cyan = blend(p.light, '#35dfe3', 0.44)
  for (const [at, h] of [
    [296, 113],
    [1518, 143],
    [1708, 82],
  ]) {
    add(at, 102, h + 61, (b, move, foot) => {
      for (let k = -1; k < 2; k += 2) {
        b.line(dark, 0, -h, k * 31, 94, 5)
        b.line(face, 1, -h, k * 31, 94)
      }
      for (let j = 0; j < h; j += 16) {
        const w = round((31 * j) / (h + 94))
        b.line(dark, -w, j - h, w, j + 16 - h, 2)
        b.line(dark, w, j - h, -w, j + 16 - h, 2)
      }
      b.d(dark, -2, -h - 32, 5, 37)
      for (let i = 0; i < 3; i++) b.d(face, -17 + i * 3, -h - 25 + 6 * i, 35 - i * 6, 2)
      footing(b, p, 101, foot, 7, true)
      move((b, t, found) => {
        b.disk(found ? cyan : p.rim, 0, -h - 32, 3)
        b.ctx.globalAlpha = 0.52 + 0.48 * sin(t * 2 + at)
        halo(b.ctx, 0, -h - 32, 25, found ? cyan : p.rim)
        b.ctx.globalAlpha = 1
      })
    })
  }
  add(958, 396, 475, (b, move, foot) => {
    for (const x of [-54, 54]) {
      timber(b, p, x, -72, 128, 11)
      b.line(dark, x, -73, -x, 32, 6)
    }
    for (let i = -142; i <= 142; i++) {
      const y = -63 - round((i * i) / 310)
      b.d(dark, i, y, 1, 6)
      b.d(face, i, y, 1, 2)
      if (i % 7 === 0) b.line(dark, i, y, i * 0.44, -46)
    }
    for (const s of [-1, 1]) b.line(trim, s * 141, -128, 0, -172, 2)
    b.disk(dark, 0, -172, 10)
    b.disk(face, 0, -172, 6)
    footing(b, p, 188, foot, 4, true)
    move((b, t, found, age = Infinity) => {
      b.disk(found ? cyan : p.rim, 0, -172, 4)
      halo(b.ctx, 0, -172, 25, found ? cyan : p.rim)
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.34 + i / 3) % 1
        const r = 22 + 83 * u
        b.ctx.globalAlpha = 0.68 * (1 - u)
        for (let x = -r * 0.7; x < r * 0.7; x++)
          b.d(found ? cyan : p.rim, x, -172 - Math.sqrt(r * r - x * x))
      }
      b.ctx.globalAlpha = 1
      for (const [k, dx, dy] of [
        [0.42, -148, 59],
        [0.56, -130, -64],
        [1, 15, 0],
      ]) {
        const phase = t * 0.92 + dx
        const x = dx + sin(0.32 * t) * 77,
          y = dy - 311 + cos(phase) * 11
        const point = (a, v) => [round(x + a * k), round(y + v * k)]
        const fin = sin(phase) * 53
        const nose = point(46, -4),
          tail = point(-35, 4)
        const wings = [point(-48, -61 + fin * 0.64), point(-54, 38 + fin)]
        if (found) {
          // A single pulse crosses the three sets of stars in turn.
          b.ctx.globalAlpha = Math.min(1, max(0, (age - (1 - k) * 1.5) * 1.9))
          for (const [i, tip] of wings.entries()) {
            hull(b, i ? trim : face, [
              nose,
              point(15, -13 + 24 * i),
              tip,
              point(-12, i ? 11 : -16),
              tail,
            ])
            b.line(cyan, ...nose, ...tip)
          }
          hull(b, cyan, [nose, point(27, -10), point(-39, 2), point(22, 7)])
          let last = tail
          for (let n = 1; n <= 28; n++) {
            const next = point(-35 - 4 * n, 4 + sin(phase - n * 0.2) * 0.55 * n)
            b.line(cyan, ...last, ...next)
            last = next
          }
          b.disk(dark, ...point(31, -4), round(3 * k))
          b.ctx.globalAlpha = 1
        }
        for (const star of [nose, tail, ...wings]) {
          b.disk(found ? p.light : p.rim, ...star, round(2 * k))
          halo(b.ctx, ...star, 10, p.light)
        }
      }
    })
  })
}

// A folded tail fills the width of the berth. Only the flank rises
// and falls. A twitch of the ear disturbs the stars in the canopy.
function berth(add, p) {
  const { dark, face, trim, shadow } = stain(p)
  const rust = blend(p.mid, '#e4733b', p.night ? 0.44 : 0.68),
    copper = blend(rust, p.light, 0.28)
  const fur = blend(p.light, '#ffeed0', 0.58)
  for (const [at, s] of [
    [466, 1],
    [1374, -1],
  ]) {
    add(at, 160, 274, (b, move, foot) => {
      for (let i = -1; i <= 1; i++) {
        const x = i * 62
        const y = foot(x) - 146
        timber(b, p, x, y, 143, 5)
        b.line(dark, x, y, x + 41 * s, y - 13, 4)
        b.line(trim, x, y, x + 41 * s, y - 13)
        lamp(move, p, x + s * 39, y - 13, 31 + 13 * i, 6, 0.19)
      }
      footing(b, p, 153, foot, 3, true)
    })
  }
  add(947, 258, 281, (b, move, foot) => {
    const { d, disk } = b
    d(dark, -169, -61, 339, 226)
    d(shadow, -164, -56, 328, 143)
    for (const side of [-1, 1]) {
      timber(b, p, side * 165, -195, 194, 8)
      disk(face, side * 165, -193, 11)
      disk(trim, side * 165, -196, 8)
      d(dark, side * 165 - 2, -212, 5, 12)
      b.line(trim, side * 165, -192, 0, -241, 2)
      for (let j = 0; j < 4; j++) windowpane(b, p, side * (19 + j * 38), -25, 14, 19, j !== 1)
    }
    for (let i = -161; i < 162; i++) {
      const y = -208 - round(42 * cos(i / 103))
      d(dark, i, y, 1, 17)
      d(face, i, y + 2, 1, 4)
      d(trim, i, y + 3)
      if (i % 37 === 0) {
        d(trim, i, y + 13, 1, 14 + abs(i % 23))
        disk(p.light, i, y + 27 + abs(i % 23), 2)
      }
    }
    d(dark, -173, -67, 346, 11)
    d(face, -168, -64, 337, 3)
    footing(b, p, 249, foot, 4, true)
    move((b, t) => {
      const breath = sin(t * 1.56)
      const dy = round(breath * 2)
      const twitch = round(7 * max(0, sin(t * 1.98)) ** 28)
      const { disk } = b
      b.ctx.save()
      b.ctx.translate(0, -6)
      disk(dark, 22, -113, 110, round(54 + 3 * breath))
      disk(rust, 22, -113, 107, round(51 + 3 * breath))
      disk(copper, 30, -127 + dy, 74, round(37 + 5 * breath))
      disk(rust, 31, -119 + dy, 75, 36)
      for (const x of [-110, -52]) {
        const outer = x < -90 ? -1 : 1
        const peak = [x + outer * (14 + twitch), -182 + dy + twitch]
        hull(b, dark, [[x - 21, -114], peak, [x + 27, -124]])
        hull(b, rust, [
          [x - 18, -114],
          [peak[0], peak[1] + 9],
          [x + 20, -124],
        ])
        hull(b, shadow, [
          [x - 8, -116],
          [peak[0] - outer * 2, peak[1] + 20],
          [x + 11, -120],
        ])
      }
      const y = -115 + dy
      disk(rust, -82, y, 49, 40)
      hull(b, rust, [
        [-122, y - 14],
        [-148, y + 12],
        [-85, y + 31],
        [-37, y + 18],
        [-31, y - 1],
      ])
      hull(b, fur, [
        [-142, y + 9],
        [-112, y + 10],
        [-90, y + 18],
        [-76, y + 11],
        [-41, y + 3],
        [-51, y + 18],
        [-83, y + 34],
      ])
      for (const x of [-111, -70]) {
        b.line(dark, x - 8, y - 1, x, y + 3, 2)
        b.line(dark, x, y + 3, x + 8, y - 2, 2)
      }
      disk(dark, -91, y + 14, 6, 4)
      // The brush curls round the muzzle and hides the paws.
      disk(dark, 57, -91, 79, 31)
      disk(rust, 57, -94, 78, 31)
      hull(b, rust, [
        [-99, -78],
        [-44, -77],
        [38, -112],
        [84, -83],
        [34, -63],
        [-56, -64],
      ])
      hull(b, fur, [
        [-108, -84 + dy],
        [-69, -79],
        [-25, -88],
        [-32, -82],
        [-5, -85],
        [-16, -78],
        [0, -75],
        [-17, -65],
        [-60, -64],
        [-83, -70],
      ])
      b.line(copper, 9, -96, 61, -114, 3)
      const z = -91 + dy
      halo(b.ctx, -100, z, 20, p.light)
      b.disk(p.light, -100, z, 2)
      for (const x of [-121, -66]) {
        for (const j of [0, 1, 2]) b.d(copper, x + j * 4, y + 6 - (j % 2), 2, 1)
      }
      b.ctx.restore()
      const age = (t * 0.15 + 0.27) % 1
      const x = round(-104 + 44 * age + 6 * sin(10 * age))
      const star = round(-118 - age * 94)
      b.ctx.globalAlpha = sin(PI * age)
      b.d(p.light, x - 3, star, 7)
      b.d(p.light, x, star - 4, 1, 9)
      b.disk(p.light, x, star, 1)
      halo(b.ctx, x, star, 12, p.light)
      b.ctx.globalAlpha = 1
    })
  })
}

// A test engine runs against iron rollers. The coupling rod translates
// on three identical crank pins, the rollers spin the other way.
function works(add, p) {
  const { dark, shadow, face, trim, glow } = stain(p)
  const brass = blend(p.rim, p.mid, 0.4)
  for (const [at, h] of [
    [328, 111],
    [1596, 144],
  ]) {
    add(at, 134, h + 102, (b, move, foot) => {
      for (const x of [-33, 33]) {
        timber(b, p, x, -h, 154, 6)
        b.line(dark, x, -h, -x, 5, 4)
      }
      b.d(dark, -54, -h - 49, 108, 60)
      for (let x = -52; x < 52; x += 7) {
        b.d(face, x, -h - 46, 6, 54)
        b.d(trim, x, -h - 46, 2, 54)
      }
      for (const i of [-40, -5]) b.d(shadow, -56, -h + i, 112, 4)
      hull(b, dark, [
        [-66, -h - 49],
        [0, -h - 82],
        [66, -h - 49],
      ])
      b.d(dark, -76, -h - 59, 6, h + 144)
      b.d(dark, -76, -h - 8, 32, 6)
      lamp(move, p, -72, -h - 59, 24, 5)
      footing(b, p, 132, foot, 5, true)
    })
  }
  add(922, 341, 352, (b, move, foot) => {
    const { d, disk } = b
    d(dark, -210, -37, 420, 132)
    d(face, -209, -38, 418, 4)
    for (let i = -180; i <= 180; i += 23) d(shadow, i, -30, 12, 31)
    d(dark, -164, -166, 102, 92)
    d(face, -159, -159, 92, 69)
    d(dark, -175, -175, 122, 12)
    d(brass, -172, -173, 115, 3)
    for (const x of [-137, -95]) windowpane(b, p, x, -135, 14, 17)
    for (const [x, h] of [
      [-28, 34],
      [21, 23],
      [81, 61],
    ]) {
      d(dark, x - 13, -143 - h, 27, h + 21)
      d(face, x - 11, -141 - h, 6, h + 17)
      d(dark, x - 19, -142 - h, 39, 9)
      d(trim, x - 17, -140 - h, 30, 2)
    }
    d(dark, -64, -144, 187, 63)
    d(shadow, -64, -141, 181, 53)
    d(face, -64, -139, 181, 16)
    d(trim, -64, -138, 181, 2)
    for (let i = -61; i < 117; i += 40) {
      d(dark, i, -144, 6, 61)
      d(trim, i, -142, 2, 31)
    }
    disk(dark, 120, -113, 14, 31)
    disk(trim, 119, -112, 10, 25)
    disk(shadow, 122, -112, 9, 21)
    d(dark, 112, -152, 15, 15)
    disk(glow, 122, -146, 5)
    halo(b.ctx, 122, -146, 23, p.light)
    d(dark, -171, -91, 332, 17)
    d(trim, -169, -89, 327, 3)
    hull(b, dark, [
      [115, -88],
      [143, -82],
      [165, -48],
      [127, -53],
    ])
    for (let i = 0; i < 4; i++) b.line(face, 120 + i * 6, -80, 132 + 7 * i, -54, 2)
    for (const x of [-145, -111, 86, 113]) {
      disk(dark, x, -62, 14)
      disk(face, x, -62, 10)
      disk(shadow, x, -62, 6)
      disk(dark, x, -43, 5)
    }
    footing(b, p, 326, foot, 5, true)
    move((b, t) => {
      const angle = t * 1.72
      for (const x of [-73, -14, 45]) {
        b.disk(dark, x, -70, 27)
        b.disk(brass, x, -70, 24)
        b.disk(shadow, x, -70, 21)
        for (let i = 0; i < 10; i++) {
          const a = angle + (i * PI) / 5
          b.line(face, x, -70, x + 20 * cos(a), -70 + 20 * sin(a), 3)
        }
        b.disk(dark, x, -70, 7)
        b.disk(trim, x, -70, 4)
        b.disk(dark, x, -40, 4)
        b.d(trim, x + 2 * cos(-6 * angle), -40 + 2 * sin(-6 * angle), 2, 2)
      }
      const u = round(14 * cos(angle)),
        v = round(14 * sin(angle)) - 70
      b.d(dark, -75 + u, v - 3, 124, 8)
      b.d(trim, -74 + u, v - 2, 123, 4)
      for (const x of [-73, -14, 45]) {
        b.disk(dark, x + u, v, 6)
        b.disk(brass, x + u, v, 3)
      }
      for (let i = 0; i < 13; i++) {
        const age = (t * 0.24 + i / 13) % 1
        const x = 81 - 128 * age * age + 11 * age * sin(13 * age + t)
        const y = -206 - 103 * age
        b.ctx.globalAlpha = 0.5 * (1 - age)
        b.disk(p.haze, x, y, round(7 + 25 * age), round(6 + 17 * age))
      }
      b.ctx.globalAlpha = 1
    })
  })
}

// In the wind shadow of the last crevasse an ice stag exhales.
// Each fork of the antlers catches a glint just behind the last.
function whiteout(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  const snow = blend(p.light, p.mid, 0.23)
  for (const at of [204, 684, 1654]) {
    add(at, 132, 211, (b, move, foot) => {
      for (let j = -2; j <= 2; j++) {
        const x = 32 * j,
          y = foot(x) - 68 - 49 * b.rnd()
        hull(b, dark, [
          [x - 25, 148],
          [x - 18, y],
          [x + 14, y - 35],
          [x + 32, 148],
        ])
        hull(b, face, [
          [x - 18, y],
          [x + 14, y - 35],
          [x, 68],
        ])
        hull(b, snow, [
          [x - 18, y],
          [x + 14, y - 35],
          [x + 5, y - 11],
        ])
      }
      footing(b, p, 129, foot, 6, true)
      motes(move, p, -8, -144, 110, 117, true, 9)
    })
  }
  add(1278, 268, 267, (b, move, foot) => {
    for (const [x, v, k] of [
      [-32, 3, -5],
      [51, 9, 14],
      [-20, 7, 2],
      [59, 15, -6],
    ]) {
      hull(b, v > 6 ? dark : face, [
        [x - 6, -55],
        [x + 7, -55],
        [x + v, -32],
        [x + k + 1, 21],
        [x + k - 3, 21],
        [x + v - 7, -32],
      ])
    }
    hull(b, shadow, [
      [-37, -49],
      [-51, -95],
      [-63, -105],
      [-81, -96],
      [-92, -99],
      [-88, -107],
      [-64, -121],
      [-44, -119],
      [-24, -92],
      [-6, -81],
      [50, -83],
      [71, -68],
      [70, -53],
      [45, -47],
      [12, -39],
      [-23, -41],
    ])
    hull(b, face, [
      [-46, -90],
      [-64, -114],
      [-89, -102],
      [-63, -121],
      [-44, -119],
      [-24, -92],
      [-6, -81],
      [50, -83],
      [70, -68],
      [40, -75],
      [-8, -66],
    ])
    hull(b, trim, [
      [-62, -120],
      [-43, -118],
      [-21, -89],
      [-4, -82],
      [-30, -88],
    ])
    hull(b, snow, [
      [-55, -96],
      [-40, -79],
      [-32, -55],
      [-46, -72],
      [-44, -67],
    ])
    hull(b, shadow, [
      [-57, -114],
      [-29, -128],
      [-37, -115],
    ])
    b.disk(dark, -90, -105, 3, 3)
    const tips = []
    for (const [base, side] of [
      [-58, -1],
      [-52, 1],
    ]) {
      let x = base,
        y = -116
      for (let i = 0; i < 5; i++) {
        const u = x + side * (3 + 5 * i),
          v = y - 19 + i * 2
        b.line(dark, x - 2, y - 2, u - 2, v - 2, 6 - i)
        b.line(trim, x - 1, y - 1, u - 1, v - 1, 4 - i * 0.68)
        b.line(trim, u, v, u + side * (9 - i * 4), v - 14, 2)
        tips.push([u + side * (9 - i * 4), v - 14])
        x = u
        y = v
      }
    }
    for (let i = 0; i < 51; i++)
      b.disk(i % 3 === 0 ? trim : face, round(b.rnd() * 80) - 16, -70 + round(b.rnd() * 19), 1)
    footing(b, p, 238, foot, 5, true)
    move((b, t) => {
      const wink = sin(t * 1.37) > 0.98
      b.disk(p.light, -68, -112, 3, wink ? 1 : 2)
      for (let n = 0; n < tips.length; n++) {
        const [x, y] = tips[n]
        b.ctx.globalAlpha = 0.25 + 0.72 * max(0, cos(t * 1.45 - n * 1.1))
        halo(b.ctx, x, y, 29, p.light)
        b.disk(p.light, x, y, 3)
      }
      for (let j = 0; j < 7; j++) {
        const age = (t * 0.25 + j * 0.042) % 1
        const x = -94 - age * 91,
          y = -101 + sin(age * PI) * 10 - age * age * 41
        b.ctx.globalAlpha = sin(PI * age) ** 2 * 0.36
        b.disk(p.light, x, y, round(4 + 16 * age), round(2 + 7 * age))
      }
      b.ctx.globalAlpha = 1
    })
  })
}

// prettier-ignore
export default {
 blank:{
   name:'The Unbound Library',focus:1212,paint:binding,
   profile:[[74,0],[224,-112],[311,-112],[464,-6],[739,-6],[950,122],[1342,122],[1570,-36],[1690,-36],[1821,29],[1920,0]],
   spans:[[178,317],[715,903],[1411,1511]],
   walks:[['Dog Ear',[[648,-148],[716,-148],[876,-126],[967,-168],[1030,-168]],[[567,626,47],[491,549,92]],null]],
 },
 frames:{
   name:'The Moving Picture',focus:1057,paint:drum,
   profile:[[102,20],[222,93],[442,93],[624,-54],[702,-54],[881,74],[1240,74],[1430,-66],[1695,-66],[1844,13],[1920,0]],
   spans:[[475,681],[1296,1421]],
   ridges:[['film',[267,326,53],[326,390,15],[390,432,50]]],
   walks:[['Splice Loop',[[1324,-229],[1381,-229],[1468,-204],[1516,-204]],null,[[1535,1585,45],[1602,1658,88]]]],
 },
 deadair:{
   name:'The Listening Array',focus:958,trail:'Carrier Wave',paint:frequency,
   discovery:'A constellation of manta rays resolves above the receiver.',
   profile:[[141,-36],[247,-36],[410,45],[714,45],[920,124],[1004,124],[1175,19],[1524,19],[1656,-81],[1743,-81],[1920,0]],
   spans:[[197,315],[731,1119],[1612,1750]],
   walks:[['Carrier Wave',[[794,-185],[854,-185],[966,-214],[1085,-169],[1147,-169]],[[714,774,43],[638,696,89],[567,621,133],[485,544,180]],[[1169,1221,49],[1243,1293,94],[1316,1371,138]]]],
 },
 sleeper:{
   name:'The Velvet Berth',focus:947,paint:berth,
   profile:[[162,91],[518,91],[751,-75],[1150,-75],[1384,72],[1723,72],[1841,2],[1920,0]],
   spans:[[583,777],[1165,1281]],
   ridges:[['cargo',[229,292,47],[292,367,6],[367,438,48]]],
   walks:[['Night Porter',[[1318,-116],[1507,-116]],null,[[1527,1582,47],[1600,1651,96],[1667,1721,138]]]],
 },
 rail:{
   name:'The Proving Yard',focus:922,paint:works,
   profile:[[92,-12],[217,-71],[498,-71],[704,66],[1126,66],[1284,-58],[1521,-58],[1682,47],[1744,47],[1920,0]],
   spans:[[572,721],[1608,1751]],
   ridges:[['ballast',[1329,1393,-100],[1393,1453,-143],[1453,1515,-99]]],
   walks:[['Boiler Gallery',[[474,-216],[553,-216],[628,-185],[688,-185]],[[400,452,47],[328,380,95]],null]],
 },
 frost:{
   name:'The Antler Crown',focus:1240,paint:whiteout,
   profile:[[124,62],[242,62],[461,-93],[722,-93],[972,64],[1410,64],[1503,-17],[1630,-121],[1710,-121],[1920,0]],
   spans:[[269,439],[826,945],[1485,1636]],
   walks:[['Glacier Lip',[[754,-277],[827,-277],[930,-242],[1004,-242]],[[683,736,44],[611,663,92],[535,591,134]],null]],
 },
}
