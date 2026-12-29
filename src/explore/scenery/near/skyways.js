import { cord, sail, tail } from '../../../lands/harbour/look/kites.js'
import { smooth, trailing } from '../../../lands/kit/behind/marks.js'
import { width } from '../../routes.js'
import { spotlight } from '../sleeper.js'
import { cabin, crown, shuttle, smoke } from '../craft.js'
import { span } from '../landforms.js'
import { halo } from '../light.js'
import { blend } from '../palettes.js'
import { woodcut } from '../woodcut.js'
import { footing, motes } from './strip.js'
import { cottage, lamp, pennant, ring, stain, timber, windowpane } from './workshop.js'
import { rubble } from './stone.js'

const { sin, cos, round } = Math

// The shackle at the end of the jib and the four sides of its load
// belong to the same plane. The cable is always taut.
export function crane(add, p, at, side, high, net = false) {
  add(at, 143, high + 65, (b, move, ground) => {
    const { dark, shadow, face, trim } = stain(p)
    const x = -52 * side,
      y = -high,
      z = 75 * side
    const { d, line } = b
    timber(b, p, x, y - 11, 177, 12)
    for (const i of [0, 14]) {
      line(dark, x, y + i, z, y - 18 + i, 7)
      line(face, x, y + i, z, y - 18 + i, 2)
    }
    for (let i = 0; i < 9; i++) {
      const u = x + i * 14 * side
      line(shadow, u, y - i * 2 + (i % 2) * 13, u + side * 14, y - i * 2 + 13 - (i % 2) * 13, 3)
    }
    line(dark, x, y + 69, x + side * 63, y + 6, 8)
    line(face, x, y + 69, x + side * 63, y + 6, 2)
    b.disk(dark, z, y - 10, 11)
    b.disk(face, z, y - 10, 7)
    b.disk(dark, z, y - 10, 4)
    lamp(move, p, x + side * 33, y + 38, 21, 3)
    d(dark, x - 28, y + 81, 57, 193)
    d(shadow, x - 23, y + 81, 39, 186)
    d(face, x - 29, y + 80, 58, 4)
    windowpane(b, p, x - 4, y + 102, 7, 7)
    const bed = footing(b, p, 136, ground, 14, true)
    // The winch stops clear of the highest part of the bank, including
    // both corners of the crate as the wind catches the slings.
    let bottom = y + high * 0.42
    for (let i = -28; i <= 28; i++) bottom = Math.min(bottom, bed(z + i) - 61)
    move((b, t) => {
      const travel = 0.5 + 0.5 * sin(t * 0.5 + at)
      const height = round(y + 16 + (bottom - y - 16) * travel)
      const angle = (height - y) / 8
      const sway = sin(t * 1.55 + at) * (height - y) * 0.063
      b.line(
        trim,
        z - 6 * cos(angle),
        y - 10 - 6 * sin(angle),
        z + 6 * cos(angle),
        y - 10 + 6 * sin(angle),
        2,
      )
      b.line(dark, z - 6, y - 7, z - 6 + sway, height, 2)
      b.line(face, z + 5, y - 7, z + 5 + sway, height)
      b.ctx.save()
      b.ctx.translate(round(sway), 0)
      b.disk(dark, z, height, 7)
      b.disk(trim, z, height, 3)
      for (const s of [-1, 1]) b.line(dark, z, height, z + 20 * s, height + 20, 2)
      if (net) {
        for (let i = -20; i <= 20; i += 4) {
          b.line(shadow, z + i, height + 20, z - i * 0.57, height + 45 - round((i * i) / 57), 2)
        }
        b.d(dark, z - 22, height + 19, 45, 3)
      } else {
        b.d(dark, z - 19, height + 18, 39, 31)
        b.d(shadow, z - 16, height + 21, 33, 25)
        for (const u of [-15, -3, 11]) b.d(face, z + u, height + 21, 3, 25)
        b.line(dark, z - 17, height + 20, z + 13, height + 43, 3)
        b.d(trim, z - 17, height + 18, 34)
      }
      b.ctx.restore()
    })
  })
}

function mooring(add, p, at, h, side) {
  add(at, 96, h + 26, (b, move, ground) => {
    timber(b, p, 0, -h, 95, 7)
    b.d(p.near, -13, -h + 4, 26, 4)
    pennant(move, p, side * 3, 9 - h, 63, 17, side)
    for (let i = 0; i < 3; i++) b.d(p.mid, -7, -h + 34 + 4 * i, 13, 2)
    b.line(p.near, 4 * side, -h + 31, side * 68, ground(side * 68) + 19, 2)
    footing(b, p, 94, ground, 7, true)
  })
}

function harbour(add, p) {
  crane(add, p, 187, 1, 181)
  mooring(add, p, 481, 89, 1)
  add(813, 131, 215, (b, move, ground) => {
    const { dark, face } = stain(p)
    for (const x of [-42, 38]) timber(b, p, x, -62, 176, 9)
    b.line(dark, -46, 4, 37, -54, 6)
    b.d(dark, -73, -64, 146, 10)
    b.d(face, -73, -64, 132, 2)
    cottage(b, p, move, 4, -65, 92, 41)
    lamp(move, p, -63, -55, 21)
    footing(b, p, 128, ground, 5, true)
  })
  mooring(add, p, 1225, 75, -1)
  crane(add, p, 1678, -1, 211)
}

// Loose islands shed grit into the space below them. Their curved rims
// have no straight highlight or posts to suggest a walkable deck.
function garden(add, p, at, high, r, tree) {
  add(at, r + 31, high + r + 86, (_, move) => {
    const { dark, shadow, face, trim } = stain(p)
    const cut = woodcut(2 * r + 32, 196, p.seed * 6151 + at, r + 16, 100)
    const b = cut.b
    for (let j = -r; j <= r; j++) {
      const f = Math.sqrt(1 - (j / r) ** 2)
      const v = -round(f * r * 0.23 + b.rnd() * 3)
      const h = round(f * r * (0.5 + sin(j * 0.16) * 0.14) + b.rnd() * 5)
      b.d(dark, j, v, 1, h)
      b.d(shadow, j, v, 1, h * 0.6)
      b.d(face, j, v, 1, h * 0.32)
      if (b.rnd() > 0.23) b.d(trim, j, v - 1, 2, b.rnd() * 5 + 2)
      if (b.rnd() > 0.93) trailing(b, j, v + h * 0.47, b.between(21, 39), shadow, face)
    }
    const strokes = []
    const carry = (fn) => strokes.push(fn)
    if (tree) {
      timber(b, p, 0, -65, -7, 4)
      crown(b, p, -6, -60, 30, 22)
      crown(b, p, 21, -53, 18, 16)
      lamp(carry, p, 22, -51, 19, 3, 0.3)
    } else cabin(b, p, 0, -round(r * 0.22), 44, 30, true)
    motes(carry, p, -7, 21, r, 116, true, 9)
    const image = cut.finish()
    move((b, t) => {
      const swell = t * 0.53 - at * 0.012
      b.ctx.save()
      b.ctx.translate(round(4 * cos(swell)), -high + round(7 * sin(swell)))
      b.ctx.drawImage(image, -r - 16, -100)
      for (const stroke of strokes) stroke(b, t)
      b.ctx.restore()
    })
  })
}

function cloud(add, p) {
  garden(add, p, 154, 199, 63, false)
  // Keep the tree on the windward side, clear of the first ice steps.
  garden(add, p, 362, 274, 56, true)
  garden(add, p, 1454, 121, 71, false)
  for (const [x, h] of [
    [465, 167],
    [1090, 194],
    [1690, 146],
  ]) {
    add(x, 129, h + 63, (b, move, ground) => {
      const { dark, face, trim } = stain(p)
      timber(b, p, -39, -41, 75)
      b.d(dark, -49, -40, 23, 5)
      footing(b, p, 126, ground, 1)
      move((b, t) => {
        // The line bows in a lull and pulls tight as the kite leans
        // into a gust. Wind reaches the ribbons last.
        const wind = t * 0.79 - x * 0.008
        const gust = sin(wind)
        const u = 30 + gust * 29
        const v = -h + 10 * gust - 4 * sin(1.41 * t + x)
        const lean = 11 * cos(wind) + sin(2.16 * t + x) * 3
        cord(b, [-39, -34], [u, v], 15 - 10 * gust, face)
        sail(b, u, v, 30 - Math.abs(lean) * 0.61, 31, 45, lean, [p.rim, face, trim, p.near])
        tail(b, u - lean * 0.5, v + 45, 51, 21 + 12 * sin(wind - 0.51), t, [p.rim, p.far])
      })
    })
  }
}

function dish(add, p, at, r, level, side) {
  add(at, r + 67, level + r + 60, (b, move, ground) => {
    const { dark, shadow, face, trim } = stain(p)
    const y = -level
    for (const s of [-1, 1]) {
      b.line(dark, s * 29, 90, 0, y, 9)
      b.line(face, s * 29, 90, 0, y, 2)
    }
    const k = side * 0.67
    const point = (i, d) => [cos(k) * i - sin(k) * d, y + cos(k) * d + sin(k) * i]
    for (let i = -r; i <= r; i++) {
      const f = Math.sqrt(1 - (i / r) ** 2)
      b.line(dark, ...point(i, 0), ...point(i, f * 0.57 * r), 3)
      b.line(shadow, ...point(i, 0), ...point(i, f * 0.49 * r), 2)
      b.line(face, ...point(i, 0), ...point(i, f * 0.17 * r), 2)
    }
    for (let i = -r; i <= r; i += r / 4) b.line(p.mid, ...point(i, 0), ...point(0, r * 0.44))
    ring(b, dark, 0, y, r, r * 0.16, k, 3)
    ring(b, face, 0, y, r, r * 0.16, k)
    const [a, v] = point(0, -r * 0.8)
    for (const s of [-1, 1]) b.line(dark, ...point(s * r * 0.7, 0), a, v, 2)
    b.disk(dark, a, v, 8)
    b.disk(trim, a, v, 3)
    footing(b, p, r + 62, ground, 6, true)
    move((b, t) => {
      const phase = (t * 0.32 + at * 0.05) % 1
      b.ctx.globalAlpha = 0.6 * (1 - phase) ** 2
      halo(b.ctx, a, v, 39, p.light)
      for (let j = 0; j < 3; j++) {
        const z = phase * 0.86 + j * 0.12
        const [x, q] = point(0, -r * (0.9 + z))
        ring(b, p.light, x, q, 9 + z * 52, 3 + z * 7, k)
      }
      b.ctx.globalAlpha = 1
    })
  })
}

function deadair(add, p) {
  dish(add, p, 258, 63, 104, 1)
  dish(add, p, 986, 46, 112, -1)
  dish(add, p, 1627, 86, 140, -1)
  for (const x of [587, 1299]) {
    add(x, 80, 456, (b, move, ground) => {
      const { dark, face } = stain(p)
      const y = x === 587 ? -392 : -322
      for (let i = 0; i < 2; i++) {
        timber(b, p, -11 + 22 * i, y, 161, 4)
        for (let v = y + 11; v < 12; v += 39) b.line(dark, 22 * i - 11, v, 11 - 22 * i, v + 39, 3)
      }
      for (const q of [11, 37, 63]) {
        b.d(dark, -34, y + q, 69, 6)
        b.d(face, -34, y + q, 66)
      }
      b.d(dark, -2, y - 28, 5, 44)
      b.disk(face, 0, y - 26, 5)
      footing(b, p, 80, ground, 14, true)
      move((b, t) => {
        const u = sin(t * 2.4 + x)
        b.ctx.globalAlpha = 0.5 + 0.45 * u
        halo(b.ctx, 0, y - 26, 32, p.light)
        b.disk(p.light, 0, y - 26, 3)
        b.ctx.globalAlpha = 1
      })
    })
  }
}

// Folds gather into a brass tie below the stage lights, then fan out
// again. The curtain continues a little above the highest carriage.
function curtain(add, p, at, side, y = -425) {
  add(at, 129, 535, (b, move) => {
    const { dark, face, trim } = stain(p)
    const wine = blend(p.mid, '#8c2945', p.night ? 0.2 : 0.59)
    const silk = blend(wine, p.rim, 0.36)
    const knot = -119
    for (let j = y; j < 205; j++) {
      const u = (j - knot) / (j < knot ? y - knot : 205 - knot)
      const w = round(22 + 62 * u * u)
      const x = round(w * side * 0.31)
      for (let i = -w; i <= w; i++) {
        const cut = sin((i / w) * 16 + u * 2)
        const color = cut < -0.59 ? dark : cut < 0.13 ? p.mid : cut < 0.87 ? wine : silk
        b.d(color, x + i, j)
      }
    }
    const v = round(0.31 * 22 * side)
    b.d(dark, v - 25, knot - 3, 51, 14)
    b.d(face, v - 25, knot - 2, 50, 9)
    b.d(trim, v - 23, knot - 2, 42, 2)
    lamp(move, p, v + side * 26, knot + 2, 36, 6, 0.19)
  })
}

function sleeper(add, p) {
  const beam = spotlight(p.light, 324, 0.17, 21)
  curtain(add, p, 228, -1)
  curtain(add, p, 817, 1)
  curtain(add, p, 1461, -1)
  curtain(add, p, 1750, 1)
  for (const x of [436, 1084]) {
    add(x, 208, 394, (b, move, ground) => {
      const { dark, shadow, face } = stain(p)
      const y = -51
      for (const s of [-1, 1]) timber(b, p, s * 42, y, 164, 7)
      b.d(dark, -69, y, 138, 13)
      b.d(face, -67, y + 2, 107, 2)
      b.disk(dark, 0, y - 6, 23, 19)
      b.disk(shadow, 0, y - 9, 17)
      footing(b, p, 116, ground, 7, true)
      move((b, t) => {
        beam(b, 0, y - 14, 0.46 * sin(t * 0.37 + x))
        b.disk(face, 0, y - 14, 10, 7)
        b.disk(p.light, 0, y - 15, 5, 4)
        halo(b.ctx, 0, y - 15, 29, p.light)
      })
    })
  }
}

function rail(add, p) {
  rubble(add, p, 1080, 61)
  add(188, 151, 303, (b, move, ground) => {
    const { dark, shadow, face, trim } = stain(p)
    for (const s of [-1, 1]) {
      timber(b, p, s * 46, -113, 154, 10)
      b.line(dark, s * 45, -16, -s * 45, -108, 6)
    }
    b.d(dark, -78, -121, 157, 17)
    b.d(face, -77, -118, 131, 2)
    b.d(shadow, -53, -170, 111, 49)
    for (let i = -2; i <= 2; i++) windowpane(b, p, i * 21, -146, 7, 9, i !== 1)
    b.d(dark, -66, -179, 134, 13)
    b.d(trim, -64, -179, 122, 2)
    b.d(dark, 26, -208, 13, 31)
    b.d(face, 23, -210, 18, 6)
    move((b, t) => smoke(b, p, 32, -210, t))
    footing(b, p, 149, ground, 6, true)
  })
  for (const [x, h] of [
    [353, 116],
    [1136, 138],
    [1459, 108],
    [1734, 142],
  ]) {
    add(x, 82, h + 61, (b, move, ground) => {
      const { dark, face, trim } = stain(p)
      timber(b, p, 0, -h, 117, 7)
      for (const y of [-h + 18, -h + 42]) b.d(dark, -17, y, 34, 5)
      b.disk(dark, 0, -h, 18)
      b.disk(face, 0, -h, 13)
      b.disk(dark, 0, -h, 10)
      footing(b, p, 82, ground, 4, true)
      // Project each signal onto the viaduct. The arm drops before
      // the engine arrives and rises once the last carriage clears it.
      const track = (x / width - 0.5) * span
      move((b, t) => {
        const clear = smooth((Math.abs(shuttle(t).x - track) - 65) / 48)
        const a = 0.69 * clear
        const u = cos(a) * 52,
          v = -sin(a) * 52
        b.line(dark, 0, -h, u, v - h, 8)
        b.line(trim, 0, -h + 1, u, v - h + 1, 4)
        b.line(face, u * 0.73, v * 0.73 - h, u * 0.87, v * 0.87 - h, 5)
        b.disk(dark, 0, -h, 8)
        b.disk(trim, 0, -h, 5)
        b.ctx.globalAlpha = 1 - 0.65 * clear
        b.disk(p.light, 0, -h, 5)
        halo(b.ctx, 0, -h, 28, p.light)
        b.ctx.globalAlpha = 1
      })
    })
  }
}

export const skyways = { harbour, cloud, deadair, sleeper, rail }
