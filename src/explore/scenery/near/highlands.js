import { hull, trailing } from '../../../lands/kit/behind/marks.js'
import { halo } from '../light.js'
import { blend } from '../palettes.js'
import { fir } from '../pinewood.js'
import { footing, motes } from './strip.js'
import { ring, pennant, stain, timber } from './workshop.js'
import { ruin, pier, vault, rubble, cluster, shard, snowbank } from './stone.js'

const { PI, sin, cos, round } = Math

function ruins(add, p) {
  rubble(add, p, 136)
  ruin(add, p, 403, 126, true)
  rubble(add, p, 657, 44)
  add(867, 91, 306, (b, move, ground) => {
    pier(b, p, -6, -233, 99, 24)
    for (const x of [-19, 5, 17]) trailing(b, x, -225, b.between(21, 91), p.near, p.mid)
    footing(b, p, 90, ground, 12, true)
    motes(move, p, 14, -34, 64, 180)
  })
  rubble(add, p, 1148, 53)
  ruin(add, p, 1417, 154)
  rubble(add, p, 1748, 73)
}

function crystals(add, p) {
  cluster(add, p, 191, 128, 13)
  cluster(add, p, 449, 174, -24)
  cluster(add, p, 861, 85, 13, p.rim)
  cluster(add, p, 1400, 187, 21)
  cluster(add, p, 1701, 107, -16)
}

function pass(add, p, x, h, side) {
  add(x, 98, h + 32, (b, move, ground) => {
    const { shadow, dark } = stain(p)
    const edge = blend(p.rim, p.far, 0.37)
    timber(b, p, 0, -h, 108, 4)
    b.d(dark, -3, -h - 4, 7, 6)
    for (const v of [4, 25]) pennant(move, p, 0, -h + v, v === 4 ? 61 : 37, v === 4 ? 14 : 7, side)
    const bed = footing(b, p, 98, ground, 5, true)
    for (let i = 0; i < 3; i++)
      b.rock(2 - i * 2, bed(0) + 8 - i * 14, 28 - i * 7, 19, [dark, shadow, p.mid, edge])
  })
}

function heights(add, p) {
  snowbank(add, p, 202, 58, 108)
  pass(add, p, 427, 117, 1)
  add(710, 153, 332, (b, move, ground) => {
    fir(b, { ...p, night: true }, -51, ground(-51) + 7, 176, 9, -16)
    fir(b, { ...p, night: true }, 23, ground(23) + 9, 292, 15, -25)
    footing(b, p, 148, ground, 5, true)
    motes(move, p, 0, -233, 171, 221, true, 11)
  })
  snowbank(add, p, 1084, 55, 109)
  pass(add, p, 1361, 91, 1)
  snowbank(add, p, 1512, 81, 108)
  pass(add, p, 1747, 92, 1)
}

function frost(add, p) {
  snowbank(add, p, 198, 95, 126)
  snowbank(add, p, 410, 68, 97)
  snowbank(add, p, 790, 177, 119)
  snowbank(add, p, 1027, 47, 78)
  add(1486, 155, 307, (b, move, ground) => {
    const { dark, face, trim } = stain(p)
    for (const side of [-1, 1]) {
      const x = side * 87
      pier(b, p, x, -120, 218, 18)
      for (let j = 0; j < 7; j++)
        b.rock(x + b.between(-19, 19), -73, 10, j * 9 + 3, [dark, p.mid, face, trim])
    }
    vault(b, p, 0, -118, 68, 38, 1.27)
    const tips = []
    for (let i = -88; i <= 88; i += 4) {
      const v = round(-124 - 1.27 * Math.sqrt(102 ** 2 - i * i))
      b.disk(p.far, i, v + 3, 10, 9)
      b.disk(blend(p.rim, p.mid, 0.31), i, v, 9, 6)
      if (i > -68 && i < 68) {
        const y = round(-124 - 1.27 * Math.sqrt(68 ** 2 - i * i))
        const length = 12 + b.rnd() * 32
        hull(b, p.far, [
          [i - 4, y],
          [i + 4, y],
          [i + 1, y + length],
        ])
        b.d(p.rim, i, y, 1, length * 0.64)
        if (i % 16 === 0) tips.push([i + 1, round(y + length) - 1])
      }
    }
    const bank = footing(b, p, 154, ground, 4, true)
    move((b, t) => {
      for (const [x, tip] of tips) {
        const age = (t * (0.27 + 0.05 * sin(x)) + 3 + x * 0.035) % 1
        const end = bank(x)
        if (age < 0.53) {
          b.ctx.globalAlpha = age / 0.53
          b.d(p.light, x, tip - 1, 2, 3)
          b.ctx.globalAlpha = 1
        } else if (age < 0.85) {
          const fall = (age - 0.53) / 0.32
          const y = tip + (end - tip) * fall ** 2
          b.d(p.rim, x, y, 1, 2 + 5 * fall)
        } else {
          const u = (age - 0.85) / 0.15
          for (const s of [-1, 1]) b.d(p.rim, x + s * u * 6, end - 24 * u * (1 - u), 2)
        }
      }
    })
  })
  snowbank(add, p, 1760, 66, 94)
}

// Perspective comes from the axes of the ellipses. The orrery is
// completely open, allowing the far dome and sky to show through it.
function instrument(add, p, x, level, r, tilt) {
  add(x, r + 57, level + r + 57, (b, move, ground) => {
    const { dark, face, trim } = stain(p)
    const { d, line, disk } = b
    const y = -level
    const foot = y + r + 11
    pier(b, p, 0, foot, 155, 16, true)
    const k = tilt < 0 ? -1 : 1
    line(dark, -k * r * 0.6, y + r * 0.75, 0, foot + 9, 6)
    line(face, -k * r * 0.6, y + r * 0.75, 0, foot + 9, 2)
    ring(b, dark, 0, y, r + 4, r + 4, 0, 5)
    ring(b, face, 0, y, r, r, 0, 4)
    ring(b, trim, 0, y, r, r)
    for (let i = 0; i < 36; i++) {
      const u = (i * PI) / 18
      const z = i % 3 === 0 ? 7 : 3
      line(
        i % 3 === 0 ? trim : face,
        r * cos(u),
        y + r * sin(u),
        (r + z) * cos(u),
        y + (r + z) * sin(u),
        2,
      )
    }
    ring(b, dark, 0, y, r + 12, r * 0.23, tilt, 3)
    ring(b, trim, 0, y, r + 12, r * 0.23, tilt)
    ring(b, face, 0, y, r * 0.4, r + 5, tilt, 2)
    const a = (r + 17) * sin(tilt),
      v = (r + 17) * cos(tilt)
    line(dark, -a, y + v, a, y - v, 3)
    line(face, -a, y + v, a, y - v)
    disk(dark, 0, y, 11)
    disk(face, 0, y, 9)
    disk(p.light, 0, y, 6)
    d(trim, -1, y - 14, 2, 5)
    footing(b, p, r + 54, ground, 6, true)
    move((b, t) => {
      const phase = t * 0.43 + x
      for (let j = 0; j < 2; j++) {
        const q = phase + j * PI
        const x = (r + 12) * cos(q)
        const z = r * 0.23 * sin(q)
        const u = x * cos(tilt) - z * sin(tilt),
          v = y + x * sin(tilt) + z * cos(tilt)
        b.disk(dark, u, v, 5)
        b.disk(j === 0 ? p.rim : trim, u, v, 3)
        if (!j) halo(b.ctx, u, v, 17, p.light)
      }
      b.ctx.globalAlpha = 0.61 + sin(phase) * 0.32
      halo(b.ctx, 0, y, 53, p.light)
      b.ctx.globalAlpha = 1
    })
  })
}

function observatory(add, p) {
  instrument(add, p, 265, 113, 56, -0.48)
  rubble(add, p, 593, 45)
  add(774, 85, 207, (b, move, ground) => {
    pier(b, p, 0, -137, 124, 20, true)
    ring(b, p.near, 0, -153, 16, 16, 0, 4)
    ring(b, p.rim, 0, -153, 16, 16)
    footing(b, p, 83, ground, 6, true)
    motes(move, p, -3, -154, 18, 60, false, 10)
  })
  instrument(add, p, 1067, 105, 48, 0.66)
  rubble(add, p, 1414, 56)
  instrument(add, p, 1730, 181, 69, -0.33)
}

function basin(add, p) {
  // A single orrery on the west shore leaves the eastern skyline open
  // for the balloon and its rigging at Meteor Rim.
  instrument(add, p, 240, 164, 79, 0.3)
  for (const [x, h] of [
    [492, 110],
    [753, 57],
    [1287, 89],
    [1488, 135],
  ]) {
    add(x, 80, h + 72, (b, move, ground) => {
      const { dark, face, trim } = stain(p)
      pier(b, p, 0, -h, 160, 10, true)
      for (const dir of [-1, 1]) {
        b.line(dark, 0, -h, dir * 23, -h - 23, 6)
        b.line(face, 0, -h, dir * 23, -h - 23, 2)
        b.line(dark, dir * 23, -h - 23, dir * 13, -h - 26, 3)
        b.line(face, dir * 23, -h - 23, dir * 13, -h - 26)
        b.disk(trim, dir * 23, -h - 23, 4)
      }
      ring(b, trim, 0, -h - 33, 15, 15)
      footing(b, p, 78, ground, 6, true)
      move((b, t) => {
        const v = -h - 33 + round(4 * sin(t * 0.71 + x))
        halo(b.ctx, 0, v, 27, p.light)
        b.disk(p.haze, 0, v, 6)
        b.disk(p.light, -2, v - 1, 4)
      })
      motes(move, p, 0, -h - 6, 20, 88, false, 8)
    })
  }
}

function glass(add, p) {
  const glint = blend(p.light, p.far, 0.45)
  for (const [x, h] of [
    [210, 116],
    [494, 73],
    [681, 152],
    [1138, 88],
    [1379, 189],
    [1654, 99],
  ]) {
    add(x, 143, h + 65, (b, move, ground) => {
      const side = round(h * 0.33)
      shard(b, p, move, -31, ground(-31) - 3, h, round(h * 0.27), side, p.light)
      shard(b, p, null, 33, ground(33) - 4, h * 0.43, 19, side * 0.49, glint)
      const bed = footing(b, p, 134, ground, 13, true)
      for (let i = -72; i <= 72; i += 6) {
        const y = bed(i)
        b.d(p.far, i, y - 2, 7, 5)
        b.d(glint, i, y - 3, 3)
      }
      move((b, t) => {
        for (let i = 0; i < 15; i++) {
          const age = (t * 0.25 + i * 0.137) % 1
          const u = round(158 * age - 79)
          b.ctx.globalAlpha = 0.59 * sin(PI * age)
          b.d(p.light, u, bed(u) - 11 - (i % 5) * 6, 5 + (i % 3))
        }
        b.ctx.globalAlpha = 1
      })
    })
  }
}

export const highlands = {
  'twilight-ruins': ruins,
  'moonlit-heights': heights,
  'crystal-caverns': crystals,
  frost,
  observatory,
  basin,
  glass,
}
