import { hull, limb, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { footing, motes } from '../scenery/near/strip.js'
import { stain, pennant, timber } from '../scenery/near/workshop.js'

const { sin, cos, PI, abs, round, max } = Math
const turn = PI * 2

// Each successive crop is printed on a coarser grid. The same hare
// jumps between the prints. It turns and comes back when it runs out
// of room, like a tiny animation caught in the proof sheet.
function proofs(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const [i, size] of [3, 5, 7].entries()) {
    const h = size * 17
    const w = size * 22
    add(430 + i * 498, w + 40, h * 2 + 106, (b, move, ground) => {
      const y = -h - 37
      for (const s of [-1, 1]) {
        const x = s * (w - 13)
        b.d(dark, x - 6, y, 13, 75 - y)
        b.d(shadow, x - 4, y, 6, 75 - y)
      }
      b.d(dark, -w - 9, y - h - 10, w * 2 + 18, h * 2 + 21)
      b.d(trim, -w - 4, y - h - 5, w * 2 + 8, h * 2 + 10)
      b.d(shadow, -w - 2, y - h - 3, w * 2 + 4, h * 2 + 6)
      for (let j = -17; j < 17; j++) {
        const col = blend(p.sky, p.haze, round((j + 17) / 4) / 9)
        b.d(col, -w, y + j * size, w * 2, size)
      }
      for (let u = -22; u < 22; u++) {
        const high = round(2 + 2 * sin(u * 0.3))
        const low = round(9 + 3 * cos(u * 0.41))
        b.d(p.far, u * size, y + high * size, size, h - high * size)
        b.d(face, u * size, y + low * size, size, h - low * size)
        b.d(p.mid, u * size, y + low * size + size, size, h - low * size - size)
      }
      for (let k = 0; k < 5; k++) {
        const reach = round(Math.sqrt(25 - k * k))
        b.d(
          blend(p.haze, p.light, 0.7),
          (9 - reach) * size,
          y + (-9 - k) * size,
          reach * 2 * size,
          size * (2 * k + 1),
        )
      }
      footing(b, p, w + 37, ground, 1, true)
      move((b, t) => {
        const frame = (t * 0.55 + 1.45) % 6
        const back = frame >= 3
        const f = (back ? 6 - frame : frame) - i
        // A tiny afterimage remains in the printing block between hops.
        const travelling = f >= 0 && f < 1
        const u = travelling ? f : 0.5
        const x = round(-28 + u * 56)
        const v = round(6 - 14 * sin(PI * u))
        b.ctx.globalAlpha = travelling ? 1 : 0.15
        function block(dx, dy, a, breadth, c = dark) {
          const left = back ? -x - dx - a : x + dx
          const start = max(-22, left)
          const end = Math.min(22, left + a)
          if (end > start)
            b.d(c, start * size, y + (v + dy) * size, (end - start) * size, breadth * size)
        }
        block(-5, -1, 8, 4)
        block(-4, -2, 5, 1)
        block(-7, -2, 2, 2, p.light)
        block(-7, 2, 4, 2)
        block(2, 2, 4, 1)
        block(1, -4, 5, 4)
        block(1, -6, 2, 2)
        block(-2, -7, 4, 2)
        block(4, -3, 1, 1, p.light)
        b.ctx.globalAlpha = 1
      })
    })
  }
}

// Bright facial disks sit inside a dark outline. The eyelids close
// from above rather than scaling the pupils with the whole face.
function owl(b, p, x, y, r, t) {
  const { dark, shadow, face, trim } = stain(p)
  const mask = blend(p.rim, p.far, 0.5)
  const glow = blend(p.light, p.haze, 0.33)
  const blink = Math.min(1, abs(sin(t * 0.56 + 1.3)) * 18)
  for (const s of [-1, 1]) {
    hull(b, dark, [
      [x + s * r, y],
      [x + s * r * 1.06, y - r * 1.13],
      [x, y - r * 0.4],
    ])
    hull(b, trim, [
      [x + s * r * 0.7, y - r * 0.44],
      [x + s * r * 0.97, y - r],
      [x + s * r * 0.85, y],
    ])
  }
  b.disk(dark, x, y, r, r * 0.77)
  for (const s of [-1, 1]) {
    const u = x + s * r * 0.42
    b.disk(face, u, y, r * 0.53, r * 0.6)
    b.disk(mask, u, y + r * 0.04, r * 0.46, r * 0.51)
    // Short feather tips follow the lower edge of each facial disc.
    for (let i = -1; i <= 1; i++) {
      const a = u + i * r * 0.17
      const v = y + r * (0.42 - 0.05 * abs(i))
      b.line(face, a, v, a + s * r * 0.07, v + r * 0.08, Math.max(1, round(r / 24)))
    }
    b.disk(shadow, u, y, r * 0.32, r * 0.33)
    const h = round(blink * r * 0.25)
    if (h > 0) {
      b.disk(glow, u, y, r * 0.23, h)
      b.disk(dark, u + round(sin(t * 0.92) * r * 0.07), y, r * 0.11, h * 0.72)
      b.d(p.light, u - r * 0.05, y - h * 0.54, max(1, r * 0.05), max(1, r * 0.05))
    } else b.d(dark, u - r * 0.26, y, r * 0.52, 2)
  }
  hull(b, dark, [
    [x - r * 0.18, y + r * 0.12],
    [x + r * 0.18, y + r * 0.12],
    [x, y + r * 0.57],
  ])
  hull(b, p.rim, [
    [x - r * 0.1, y + r * 0.14],
    [x + r * 0.1, y + r * 0.14],
    [x, y + r * 0.43],
  ])
}

function rookery(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const [at, h] of [
    [306, 184],
    [1624, 221],
  ]) {
    add(at, 142, h + 145, (b, move, ground) => {
      for (const side of [-1, 1]) {
        b.pine(side * 58, ground(side * 58) + 25, h + side * 15, shadow, face)
      }
      footing(b, p, 140, ground, 7)
      motes(move, p, 4, -90, 109, 126, false, 9)
    })
  }
  add(922, 249, 442, (b, move, ground) => {
    for (const side of [-1, 1]) {
      const x = side * 158
      limb(b, dark, [
        [x, 60, 41],
        [x - side * 26, -152, 25],
        [x + side * 5, -277, 20],
        [x + side * 31, -431, 14],
      ])
      limb(b, shadow, [
        [x - 11, 60, 18],
        [x - side * 26 - 9, -152, 11],
        [x + side * 5 - 7, -277, 10],
        [x + side * 31 - 6, -431, 5],
      ])
      limb(b, dark, [
        [x, -248, 17],
        [x + side * 42, -267, 13],
        [side * 214, -321, 4],
      ])
      for (let j = 0; j < 26; j++) {
        const u = x + b.between(-50, 48),
          v = b.between(-371, -319)
        b.disk(shadow, u, v, 31, 28)
        b.disk(face, u, v - 8, 27, 18)
      }
    }
    limb(b, dark, [
      [-139, -124, 21],
      [-77, -155, 15],
      [20, -167, 17],
      [129, -203, 10],
    ])
    limb(b, face, [
      [-139, -136, 9],
      [-70, -162, 7],
      [20, -177, 6],
      [129, -208, 2],
    ])
    const x = -71
    b.disk(dark, x, -207, 44, 58)
    b.disk(face, x, -211, 35, 53)
    for (let j = 0; j < 4; j++) {
      for (let s = -2; s <= 2; s++) {
        const u = x + 10 * s + (j % 2) * 3,
          v = -227 + j * 14
        b.line(shadow, u - 4, v, u, v + 4, 2)
        b.line(shadow, u, v + 4, u + 4, v, 2)
      }
    }
    for (const s of [-1, 1]) {
      b.disk(shadow, x + s * 37, -213, 13, 41)
      b.disk(trim, x + s * 20, -157 + s * -5, 9, 4)
    }
    b.disk(dark, 37, -188, 58, 16)
    footing(b, p, 243, ground, 5)
    motes(move, p, 15, -100, 109, 112, false, 8)
    move((b, t, found, age) => {
      owl(b, p, x + round(4 * sin(t * 0.48)), -258 + round(3 * cos(t * 0.8)), 48, t)
      for (const s of [-1, 1]) {
        const wake = found ? smooth((age - 0.23 * (s + 1)) / 0.75) : 0
        const y = -192 - round(wake * 37 + (2 + 4 * wake) * sin(t * 1.8 + s))
        if (wake > 0) b.disk(face, 43 + s * 22, y + 14, 19, 18)
        owl(b, p, 43 + s * 22, y, 19, t + 1.77 * s)
      }
      b.disk(shadow, 37, -185, 60, 17)
      for (let n = 0; n < 13; n++) {
        const u = n * 8 - 18
        const y = -182 - (n % 3) * 4 - (n - 6) ** 2 * 0.25
        b.line(n % 2 ? face : trim, u, y, u + 19, y + (n % 2 ? -6 : 5), 2)
      }
    })
  })
}

// The mooring line, lift bags and propeller shaft all move with the
// gondola except where the tether meets the harbour bollard.
function drydock(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  const canvas = blend(p.rim, p.far, 0.62)
  for (const [at, h, side] of [
    [310, 153, 1],
    [1566, 108, -1],
  ]) {
    add(at, 111, h + 48, (b, move, ground) => {
      timber(b, p, 0, -h, 98, 7)
      pennant(move, p, 0, -h + 7, 65, 16, side)
      b.line(shadow, side * 2, -h + 28, side * 68, ground(side * 68) + 16, 2)
      footing(b, p, 108, ground, 4, true)
    })
  }
  add(1002, 293, 394, (b, move, ground) => {
    for (const x of [-188, 188]) {
      const top = ground(x) - 88
      timber(b, p, x, top, ground(x) + 63, 10)
      b.d(dark, x - 18, top, 36, 9)
      b.disk(trim, x, top - 2, 4)
    }
    footing(b, p, 287, ground, 1, true)
    move((b, t) => {
      const u = round(11 * sin(t * 0.32))
      const v = -259 + round(8 * sin(t * 0.64))
      for (const s of [-1, 1]) {
        b.line(shadow, 188 * s, ground(188 * s) - 88, u + 58 * s, v + 71, 2)
        b.line(dark, u + 60 * s, v + 76, u + 87 * s, v + 36, 2)
        b.line(dark, u + 60 * s, v + 76, u + 29 * s, v + 41)
      }
      b.ctx.save()
      b.ctx.translate(u, v)
      hull(b, shadow, [
        [95, -11],
        [153, -61],
        [169, -61],
        [151, -6],
        [163, 36],
        [145, 36],
      ])
      hull(b, canvas, [
        [112, -18],
        [153, -61],
        [169, -61],
        [164, -47],
        [136, -26],
      ])
      b.disk(dark, 0, 0, 149, 59)
      b.disk(face, -6, -5, 142, 53)
      b.disk(canvas, -8, -12, 137, 44)
      b.disk(trim, -16, -20, 124, 34)
      b.disk(blend(p.rim, p.light, 0.31), -42, -34, 82, 13)
      for (let i = -3; i <= 3; i++) {
        const x = i * 36
        const h = round(55 * Math.sqrt(1 - (x / 145) ** 2))
        b.line(shadow, x, -h, x + 5 * i, 0)
        b.line(shadow, x + 5 * i, 0, x, h)
      }
      b.d(shadow, -149, -3, 298, 7)
      b.d(trim, -148, -2, 292, 2)
      for (const x of [-117, 0, 117]) b.disk(p.light, x, 0, 3)
      hull(b, dark, [
        [-82, 65],
        [57, 65],
        [79, 76],
        [50, 92],
        [-51, 92],
      ])
      b.d(face, -61, 66, 108, 14)
      for (let j = -52; j < 47; j += 13) b.d(p.light, j, 69, 7, 6)
      const r = sin(t * 9)
      b.line(dark, 66, 77, 93, 77, 4)
      b.disk(trim, 94, 77, 4, max(1, abs(r) * 23))
      b.disk(dark, 92, 77, 4)
      halo(b.ctx, -67, 75, 15, p.light)
      b.ctx.restore()
    })
  })
}

// The wingtips follow the shoulders a beat later and a ripple travels
// out from the pectoral fins all the way along the tail.
function shoal(add, p) {
  const { dark, face, trim } = stain(p)
  const silk = blend(p.rim, p.light, 0.22)
  for (const [at, scale, y] of [
    [425, 0.44, -141],
    [969, 1, -129],
    [1353, 0.5, -182],
    [1554, 0.32, -91],
  ]) {
    add(at, round(292 * scale), round(131 * scale - y), (_, move) => {
      move((b, t) => {
        const phase = t * 1.33 + at
        const x = round(cos(t * 0.24 + at) * 68 * scale)
        const v = round(y + sin(phase / 2) * 19 * scale)
        const pt = (a, h) => [x + scale * a, v + h * scale]
        const wave = (n) => sin(phase - n) * 36
        const start = pt(-31, -5)
        const end = pt(81, 6)
        const wing = (side, col, lining) => {
          const ahead = [],
            aft = [],
            crease = []
          for (let i = 0; i <= 18; i++) {
            const q = i / 18
            const v = side * (9 + q * 40) + q * wave(q * 1.19)
            const front = 3 + q * q * 88
            const back = 81 - 30 * sin(q * PI) + 10 * q
            ahead.push(pt(front, v))
            aft.push(pt(back, v))
            crease.push(pt(front * 0.62 + back * 0.38, v))
          }
          hull(b, col, [...ahead, ...aft.reverse()])
          hull(b, lining, [...ahead, ...crease.reverse()])
          for (let i = 1; i < ahead.length; i++) b.line(silk, ...ahead[i - 1], ...ahead[i])
        }
        wing(-1, dark, face)
        let prev = end
        for (let i = 1; i <= 25; i++) {
          const r = i / 25
          const next = pt(81 + r * 126, 6 + r * 32 * sin(phase - r * 5))
          b.line(i === 25 ? silk : dark, ...prev, ...next, i < 6 ? 2 : 1)
          prev = next
        }
        hull(b, dark, [start, pt(1, -18), pt(33, -17), end, pt(5, 19), pt(-28, 8)])
        hull(b, trim, [start, pt(1, -18), pt(33, -17), end, pt(8, 6)])
        hull(b, silk, [pt(-28, 8), pt(8, 6), end, pt(5, 19)])
        for (const side of [-1, 1]) {
          hull(b, face, [
            start,
            pt(-39, side * 7),
            pt(-55, side * 14 + sin(phase) * 4),
            pt(-50, side * 17),
            pt(-29, side * 15),
            pt(-8, side * 12),
          ])
        }
        b.disk(dark, ...pt(-21, 0), 5 * scale)
        b.disk(p.light, ...pt(-22, 0), 2.7 * scale)
        wing(1, face, trim)
        for (let j = 0; j < 4; j++) b.disk(silk, ...pt(7 + j * 8, -8 + sin(j) * 4), 1.8 * scale)
      })
    })
  }
}

function hart(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const at of [236, 566, 1470, 1672]) {
    add(at, 105, 219, (b, move, ground) => {
      for (const x of [-38, -11, 45]) b.pine(x, ground(x) + 8, b.between(113, 193), shadow, face)
      footing(b, p, 100, ground, 0, true)
    })
  }
  add(968, 221, 265, (b, move, ground) => {
    const fur = blend(p.mid, p.far, 0.58)
    const light = blend(p.rim, p.light, 0.41)
    const x = -52
    // The animal is bedded down, legs folded into the drift.
    b.disk(dark, 52, -31, 114, 52)
    b.disk(shadow, 65, -44, 98, 39)
    b.disk(face, 73, -48, 82, 33)
    limb(b, shadow, [
      [-4, -42, 39],
      [-33, -76, 28],
      [x, -114, 17],
    ])
    limb(b, face, [
      [18, -40, 25],
      [-17, -75, 19],
      [x + 8, -114, 9],
    ])
    for (let i = 0; i < 20; i++)
      b.disk(blend(fur, p.rim, 0.46), b.between(34, 117), b.between(-66, -49), b.between(1, 2.6))
    for (const s of [-1, 1]) {
      const u = x + s * 13
      const tine = (dx, y, r) => [u + dx * s, y, r]
      const antler = [
        tine(0, -124, 6),
        tine(25, -151, 5),
        tine(57, -159, 3),
        tine(75, -178, 2),
        tine(71, -199, 1),
      ]
      limb(b, trim, antler)
      for (let j = 1; j <= 3; j++) {
        const [a, v] = antler[j]
        const tip = [a + s * (j === 3 ? 21 : -14), v - 31, 1]
        limb(b, trim, [[a, v, 3], [a + s * (j === 3 ? 17 : -15), v - 16, 2], tip])
        const [h, k] = tip
        move((b, t) => {
          halo(b.ctx, h, k, 19, p.light)
          const r = 3 + round(2 * sin(t * 1.4 + j + s))
          b.d(light, h - r, k, 2 * r + 1)
          b.d(p.light, h, k - r, 1, 2 * r + 1)
        })
      }
      hull(b, face, [
        [x, -105],
        [x + s * 47, -142],
        [x + s * 39, -116],
        [x + s * 18, -105],
      ])
    }
    b.disk(shadow, x, -117, 28, 24)
    hull(b, fur, [
      [x - 23, -133],
      [x + 23, -133],
      [x + 15, -95],
      [x + 8, -81],
      [x - 9, -81],
      [x - 15, -95],
    ])
    hull(b, trim, [
      [x - 17, -129],
      [x, -139],
      [x + 17, -129],
      [x, -99],
    ])
    b.disk(dark, x, -85, 9, 5)
    for (const s of [-1, 1]) {
      b.line(dark, x + s * 11, -109, x + s * 21, -113, 3)
      b.line(light, x + s * 12, -111, x + s * 18, -113)
    }
    footing(b, p, 211, ground, 14, true)
    move((b, t) => {
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.24 + i * 0.045) % 1
        b.ctx.globalAlpha = 0.38 * sin(PI * u)
        b.disk(p.rim, x - 3 - 71 * u, -82 - 24 * u + i * 3, 2 + u * 15, 1 + u * 8)
      }
      b.ctx.globalAlpha = 1
    })
  })
}

function orrery(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  const brass = blend(p.mid, '#f1ae70', 0.62)
  for (const at of [374, 1606]) {
    add(at, 111, 186, (b, move, ground) => {
      b.d(dark, -32, -86, 64, 191)
      b.d(shadow, -22, -86, 35, 189)
      b.disk(shadow, 0, -86, 39, 38)
      b.disk(face, -6, -93, 30, 29)
      b.d(dark, -4, -125, 10, 43)
      b.d(trim, -39, -89, 79, 2)
      b.d(p.light, -10, -55, 7, 24)
      footing(b, p, 100, ground, 3, true)
    })
  }
  add(959, 237, 423, (b, move, ground) => {
    const y = -257
    for (const s of [-1, 1]) {
      b.line(dark, s * 82, 71, s * 20, y + 54, 13)
      b.line(face, s * 82, 71, s * 20, y + 54, 3)
    }
    b.d(shadow, -17, y, 34, 300)
    b.d(face, -9, y, 6, 300)
    for (let i = 0; i < 144; i++) {
      const a = (i * turn) / 144
      const r = i % 3 ? 101 : 107
      b.line(i % 3 ? trim : brass, cos(a) * 98, y + sin(a) * 98, cos(a) * r, y + sin(a) * r, 2)
    }
    footing(b, p, 180, ground, 14, true)
    move((b, t, found, age) => {
      const orbit = (r, k, angle) => [cos(angle) * r, y + sin(angle) * r * 0.29 + cos(angle) * k]
      // Split the orbit at the line of nodes to carry the moons both
      // behind and in front of the lamp as they travel around.
      for (const side of [-1, 1]) {
        if (side === 1) {
          halo(b.ctx, 0, y, 92, p.rim)
          b.disk(brass, 0, y, 33)
          b.disk(p.rim, -3, y - 3, 30)
          b.disk(p.light, -8, y - 7, 21)
        }
        for (let i = 0; i < 3; i++) {
          const r = 79 + 43 * i,
            k = 66 - i * 57
          const point = (a) => orbit(r, k, a)
          const phase = (t * (0.54 - 0.15 * i) + 2.18 * i) % turn
          for (let j = 0; j < 52; j++) {
            b.line(
              side < 0 ? face : brass,
              ...point((side * j * PI) / 52),
              ...point((side * (j + 1) * PI) / 52),
              2,
            )
          }
          if (sin(phase) * side < 0) continue
          const [x, v] = point(phase)
          b.disk(dark, x, v, 10 + i * 2)
          b.disk(trim, x - 2, v - 3, 7 + i * 2)
          if (found && age > i * 0.41) {
            const light = smooth((age - i * 0.41) / 0.65)
            b.disk(p.light, x - 4, v - 4, max(1, light * (5 + i * 2)))
            const a = t * 1.5 + i
            b.disk(p.light, x + cos(a) * 26 * light, v + sin(a) * 18 * light, 4)
            halo(b.ctx, x, v, 26, p.light)
          }
        }
      }
    })
  })
}

function margins(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const [at, h, w, side] of [
    [358, 146, 54, 1],
    [1186, 268, 157, -1],
    [1610, 106, 77, -1],
  ]) {
    add(at, w + 69, h + 97, (b, move, ground) => {
      // A book resting on its spine, the sky pulling loose leaves up
      // through the cleft between its covers.
      for (const s of [-1, 1]) {
        const x = w * s
        hull(b, dark, [
          [0, 34],
          [x * 0.91, -h],
          [x * 1.1, -h - 7],
          [s * 18, 42],
        ])
        hull(b, shadow, [
          [0, 19],
          [x * 0.38, -h * 0.86],
          [x * 0.97, -h],
          [s * 4, 29],
        ])
        for (let j = 1; j < 13; j++) {
          const u = j / 13
          const tip = x * (0.4 + u * 0.55)
          const y = -h * (0.86 + 0.14 * u)
          b.line(j % 3 ? face : trim, s * 5, 21, tip, y)
          b.line(j % 3 ? face : trim, tip, y, tip - 5 * s, y - 3)
        }
        b.line(trim, x * 1.04, -h - 5, s * 12, 34, 2)
        for (const y of [0.74, 0.82, 0.86]) {
          const u = x * y
          b.line(face, u * 0.94, -h * y, u * 1.12, -h * y + 4, 3)
        }
        if (at === 1186) {
          const page = (n, y) => [
            x * y * (0.37 + 0.6 * n),
            -h * y * (0.86 + 0.135 * n) - 13 * sin(n * PI),
          ]
          const corners = []
          for (let i = 0; i <= 15; i++) corners.push(page(i / 15, 0.95))
          for (let i = 15; i >= 0; i--) corners.push(page(i / 15, 0.32))
          hull(b, face, corners)
          for (let k = 0; k < 11; k++) {
            const v = 0.46 + k * 0.039
            for (let l = 0; l < (k % 4 === 0 ? 4 : 7); l++) {
              const u = 0.16 + l * 0.098
              b.line(shadow, ...page(u, v), ...page(u + 0.088, v))
            }
          }
        }
      }
      footing(b, p, w + 57, ground, 3, true)
      move((b, t) => {
        for (let j = 0; j < 7; j++) {
          const q = (t * 0.098 + j / 7) % 1
          const wave = turn * q * 2 + j
          const y = -h * q * 1.29
          const x = side * (q * w * 0.36 + sin(wave) * 14)
          const span = 17 * cos(wave)
          b.ctx.globalAlpha = Math.min(1, 5 * (1 - q))
          hull(b, j % 2 ? trim : face, [
            [x - span, y],
            [x + span, y - 8],
            [x + span - 6, y - 26],
            [x - span - 6, y - 17],
          ])
          b.line(p.rim, x - span, y, x + span, y - 8)
          for (let n = 0; n < 3; n++)
            b.line(
              shadow,
              x - 2 - n - span * 0.63,
              y - 8 - n * 3,
              x - 2 - n + span * 0.63,
              y - 13 - n * 3,
            )
        }
        b.ctx.globalAlpha = 1
      })
    })
  }
}

// The prints enlarge, the high roost is a one-way spur, the airship
// floats between two loading ramps. The last book hangs over a long drop.
// prettier-ignore
export default {
  thumbnail:{
    name:'Proof Garden',paint:proofs,focus:926,
    profile:[[132,-35],[256,64],[521,64],[724,-8],[849,-8],[1020,35],[1094,31],[1179,31],[1322,18],[1659,18],[1763,105],[1794,105],[1920,0]],
    ridges:[['paper',[262,334,24],[334,404,-14],[404,477,24]]],
    spans:[[813,1048],[1704,1826]],
    walks:[['Crop Marks',[[1263,-107],[1333,-107],[1427,-117],[1498,-117]],[[1186,1243,42],[1105,1164,88]],[[1521,1574,42],[1592,1646,85]]]]
  },
  canopy:{
    name:'Owl Nursery',paint:rookery,focus:911,trail:'The Blind',
    discovery:'The two owlets lift their heads out of the old nest.',
    profile:[[109,0],[276,-108],[384,-108],[513,-29],[702,-29],[881,19],[1027,19],[1305,175],[1404,175],[1589,9],[1671,-7],[1824,18],[1920,0]],
    spans:[[1087,1244],[1351,1479]],
    walks:[['The Blind',[[816,-224],[888,-224],[984,-230],[1118,-230]],[[737,797,47],[655,712,96],[575,626,145]],null]]
  },
  harbour:{
    name:'Balloon Works',paint:drydock,focus:1002,trail:'Gasbag Loft',
    profile:[[125,95],[254,95],[409,6],[677,6],[868,104],[1081,104],[1241,56],[1527,56],[1622,-8],[1723,-8],[1826,-64],[1920,0]],
    spans:[[181,302],[890,1082],[1556,1652]],
    walks:[['Gasbag Loft',[[711,-136],[780,-136],[949,-111],[1065,-111],[1157,-128],[1227,-128]],
      [[633,692,47],[548,609,92]],[[1246,1305,43],[1321,1378,93],[1394,1457,134]]]]
  },
  cloud:{
    name:'Ray Migration',paint:shoal,focus:971,
    profile:[[120,-82],[271,-115],[387,-89],[486,-44],[630,74],[756,134],[836,116],[940,153],[1011,153],[1208,39],[1421,-139],[1528,-139],[1701,-49],[1808,-63],[1920,0]],
    spans:[[466,742],[791,1010],[1140,1315],[1691,1808]]
  },
  'moonlit-heights':{
    name:'Antler Hollow',paint:hart,focus:954,
    profile:[[112,-88],[371,-88],[543,-196],[658,-199],[800,-85],[886,-69],[1097,-69],[1272,-165],[1389,-165],[1546,-89],[1690,17],[1772,17],[1834,-10],[1920,0]],
    spans:[[598,714],[1441,1549]],
    ridges:[['ice',[152,214,-130],[214,273,-170],[273,339,-130]]],
    walks:[['Cornice',[[1226,-291],[1301,-291],[1373,-278],[1430,-278]],null,[[1446,1500,50],[1519,1566,100],[1581,1626,148],[1643,1688,197],[1706,1752,245]]]]
  },
  observatory:{
    name:'The Brass Heavens',paint:orrery,focus:947,trail:'Solar Arc',
    discovery:'The three planets slowly gather luminous satellites.',
    profile:[[123,68],[262,68],[459,-64],[592,-64],[795,17],[929,59],[1027,59],[1196,-44],[1403,-44],[1530,-142],[1618,-142],[1810,26],[1920,0]],
    spans:[[100,267],[769,922],[1449,1598]],
    walks:[['Solar Arc',[[697,-209],[764,-209],[919,-185],[991,-185],[1125,-181],[1201,-181]],
      [[620,674,46],[539,594,95]],[[1225,1284,42],[1308,1362,87]]]]
  },
  edge:{
    name:'The Last Binding',paint:margins,focus:1189,trail:'The Spine',
    profile:[[113,19],[309,174],[407,174],[557,46],[749,46],[900,170],[1072,170],[1245,224],[1353,224],[1508,123],[1684,123],[1823,-6],[1920,0]],
    spans:[[162,346],[612,873],[1032,1295],[1541,1661]],
    walks:[['The Spine',[[837,-93],[905,-93],[1024,-74],[1174,-30],[1246,-30],[1379,-15],[1453,-15]],
      [[757,814,47],[678,733,89]],[[1478,1530,46],[1553,1618,88]]]]
  }
}
