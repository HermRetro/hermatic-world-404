import { cord, sail, tail } from '../../lands/harbour/look/kites.js'
import { balloon } from '../../lands/harbour/look/silk.js'
import { blank, deadAir, thumbnail } from './pictures.js'
import { spotlight } from './sleeper.js'
import { blend } from './palettes.js'
import { halo } from './light.js'
import { hull, limb, smooth, trailing } from '../../lands/kit/behind/marks.js'
import { arcade, cable, cabin, crown, glow, rail, smoke, tree } from './craft.js'

const { sin, cos, round } = Math

function canopy(b, p, move) {
  const { mid, near, light } = p
  // Follow the same trunks all the way to the ropeway. The lower
  // houses stand on lateral forks, leaving the main stems visible.
  const trees = [
    [-282, -47, 25, 94],
    [-116, -177, 43, 51],
    [152, -113, 34, 82],
    [292, -201, 21, 130],
  ]
  const ground = 236
  for (const [x, v, w, y] of trees) {
    const u = x + 13
    b.ctx.save()
    b.ctx.translate(x, ground)
    const fork = tree(b, p, () => 0, ground - v, w, 13)
    for (const s of [-1, 1]) {
      const reach = round(s * (w + 26))
      const height = round(y + s * 13)
      fork(reach, height - ground, 44, round(w * 0.3))
      for (let i = 0; i < 3; i++) {
        const dx = reach + s * i * 12
        const dy = height - ground + round(b.rnd() * 15)
        const r = round(17 + b.rnd() * w * 0.94)
        crown(b, p, dx, dy, r, r * 0.62)
        trailing(b, dx, dy + 5, b.rnd() * 43 + 8, near, mid)
      }
    }
    b.ctx.restore()
    for (const dir of [-1, 1]) {
      const end = x + dir * (w + 14)
      limb(b, p.near, [
        [x + 6, v + 64, w * 0.18],
        [x + dir * w * 0.9, v + 46, w * 0.13],
        [end, v, 3],
      ])
      crown(b, p, end, v, w * 1.05, w * 0.65)
      trailing(b, end, v + 18, 42, near, mid)
    }
    crown(b, p, u, v - 12, w * 1.57, w)
    if (w > 29) {
      b.d(near, x - 34, v + 69, 72, 5)
      b.d(p.rim, x - 32, v + 69, 68)
      cabin(b, p, x, v + 69, 46, 23)
      move((b, t) => smoke(b, p, x - 13, v + 32, t + w))
    }
  }
  const startY = trees[1][1] + 62,
    endY = trees[2][1] + 62
  cable(b, mid, -116, startY, 152, endY, 24)
  move((b, t) => {
    const u = smooth(0.5 + 0.54 * sin(t * 0.31))
    const x = -116 + 268 * u
    const y = startY + (endY - startY) * u + 96 * u * (1 - u)
    const basket = x + sin(t * 1.3) * 8 * u * (1 - u)
    b.disk(near, x, y, 3)
    for (const s of [-1, 1]) b.line(near, x, y, basket + s * 8, y + 10, 2)
    b.d(near, basket - 9, y + 8, 20, 12)
    b.d(p.far, basket - 8, y + 9, 18, 9)
    b.d(p.light, basket - 2, y + 9, 3, 9)
    glow(b, basket + 10, y + 13, 10, p.light)
    for (let i = 0; i < 17; i++) {
      const phase = (t * 0.051 + i * 0.366) % 1
      b.d(p.rim + 'c4', 72 + sin(i + t * 0.51) * 114, -191 + phase * 213, 4, 2)
    }
  })
  for (const [x, , w, y] of trees) {
    const floor = y + 68
    b.d(mid, x - 42, floor, 83, 5)
    b.d(p.far, x - 42, floor, 83)
    if (w > 22) {
      cabin(b, p, x + 5, floor, 35, 17)
      if (w < 29) move((b, t) => smoke(b, p, x - 4, floor - 27, t + w))
    }
    b.line(mid, x - 36, floor + 4, x - 4, floor + 23, 3)
    b.line(mid, x + 36, floor + 4, x + 13, floor + 23, 3)
  }
  for (let i = 1; i < trees.length; i++) {
    const [a, , , v] = trees[i - 1],
      [end, , , w] = trees[i]
    const y = v + 67,
      z = w + 67
    for (const n of [0, -9]) cable(b, mid, a, y + n, end, z + n, 24, n ? 10 : 0)
    // The old bridge sags beneath its lights. Their chains share the
    // bridge's curve, then trail the wind passing through the crowns.
    move((b, t) => {
      for (const u of [0.27, 0.72]) {
        const x = a + (end - a) * u
        const v = y + (z - y) * u + 4 * u * (1 - u) * 24
        const wind = t * 1.41 - x * 0.03
        const tip = x + sin(wind) * 3
        b.line(near, x, v, tip, v + 12)
        b.d(near, tip - 3, v + 10, 7, 9)
        b.ctx.globalAlpha = 0.79 + 0.21 * sin(wind * 1.3)
        glow(b, tip, v + 14, 14, light)
        b.ctx.globalAlpha = 1
      }
    })
  }
}

function harbour(b, p, move) {
  const { d, line } = b
  for (const [x, y, i] of [
    [-299, 160, 1],
    [-104, 115, 2],
    [164, 146, 3],
  ]) {
    d(p.mid, x - 8, y, 18, 252 - y)
    d(p.near, x + 5, y, 4, 248 - y)
    d(p.near, x - 34, y, 72, 6)
    d(p.far, x - 34, y, 72)
    cabin(b, p, x - 8, y, 27, 15)
    if (i === 1) continue
    line(p.near, x + 13, y, x + 13, y - 53, 3)
    line(p.near, x + 13, y - 52, x + 64, y - 65, 3)
    line(p.mid, x + 13, y - 47, x + 62, y - 61)
    line(p.mid, x + 13, y - 26, x + 33, y - 55, 2)
    d(p.light, x + 60, y - 64, 3, 3)
    move((b, t) => {
      const angle = 0.37 + sin(t * 0.63 + i) * 0.49 + sin(t + i) * 0.17
      const u = x + 61 + sin(angle) * 17
      const v = y - 63 - cos(angle) * 17
      cord(b, [x + 61, y - 63], [u, v], 1, p.near)
      balloon(b, round(u), round(v), 10, 12, 1)
    })
  }
  move((b, t) => {
    const x = -191 + sin(t * 0.47) * 18
    const y = 38 + 8 * sin(t * 0.72)
    cord(b, [-89, 62], [x, y], 12, p.mid)
    sail(b, x, y, 19, 16, 24, 5 * sin(t * 0.56), [p.light, p.near, p.mid, p.rim])
    tail(b, x - 2.5 * sin(t * 0.56), y + 23, 53, 18 + sin(t * 0.9) * 8, t, [p.far, p.rim])
  })
}

function cloud(b, p, move) {
  const hemp = blend(p.mid, p.light, 0.42)
  for (let n = 0; n < 3; n++) {
    const x = 269 * n - 305,
      y = 135 + sin(n * 32) * 16
    const { d, line } = b
    // A striped windsock and its hoop sit on a single trussed mast.
    // A dark edge keeps both legs visible against the hazy ridge.
    for (const s of [-1, 1]) {
      line(p.near, x - 2, y - 13, x - 2 + s * 13, 254, 5)
      line(p.mid, x - 2, y - 13, x - 2 + s * 13, 254, 2)
    }
    for (let j = 0; j < 5; j++) {
      const w = 3 + j * 2
      const v = y + j * 22
      d(p.near, x - w - 2, v, 2 * w + 5, 4)
      line(p.near, x - w, v, x + w + 2, v + 23, 2)
    }
    d(p.near, x - 2, y - 42, 5, 41)
    d(hemp, x - 1, y - 41, 1, 35)
    d(p.near, x - 3, y - 42, 7, 3)
    for (const s of [-1, 1]) line(p.near, x, y - 33, x + 9, y - 33 + s * 6, 2)
    d(p.near, x + 8, y - 40, 3, 15)
    move((b, t) => {
      const gust = 0.5 + 0.5 * sin(t * 0.79 - n * 2)
      const length = round(41 + gust * 9)
      for (let i = 0; i < length; i++) {
        const u = i / length
        const h = 11 - 6 * u
        const v = y - 33 + u * ((16 - 11 * gust) * u + 4 * sin(7 * u - t * 3 + n))
        const a = x + 10 + i
        b.d(p.near, a, v - h / 2 - 1, 1, h + 2)
        b.d((u * 7) % 2 < 1 ? p.rim : p.far, a, v - h / 2, 1, h)
        b.d(hemp, a, v + h / 2 - 1)
      }
      // The gliders bank into the turn. Their two wings shorten as they
      // swing edge-on and the glancing light runs along the raised one.
      const angle = t * 0.3 + n
      const a = x + cos(angle) * 82
      const v = y - 73 + sin(angle * 2) * 13
      const reach = 19 - 11 * sin(angle) ** 2
      const nose = a - 8 * sin(angle)
      for (const dir of [-1, 1]) {
        const tip = a + dir * reach
        const height = v - 3 - dir * cos(angle) * 6
        hull(b, dir < 0 ? p.mid : p.far, [
          [nose, v - 3],
          [tip, height],
          [a, v + 3],
        ])
        b.line(dir < 0 ? p.rim : p.mid, nose, v - 3, tip, height)
      }
      b.line(p.near, a, v + 3, nose, v - 3, 2)
    })
  }
}

function sleeper(b, p, move) {
  // The little town behind the train catches three sweeping lights.
  const { d, disk, line } = b
  arcade(b, p, -357, 157, 9, 79, 32)
  for (const [x, h] of [
    [-254, 28],
    [-52, 43],
    [71, 23],
    [218, 29],
    [261, 44],
  ]) {
    cabin(b, p, x, 157, 35, h, true)
  }
  const lights = [-309, 131, 322]
  for (const x of lights) {
    d(p.near, x - 2, 97, 4, 60)
    disk(p.near, x, 97, 10)
    disk(p.far, x, 97, 7)
    d(p.light, x - 3, 96, 7, 2)
    line(p.mid, x - 8, 114, x + 11, 114, 3)
  }
  const beam = spotlight(p.light, 178, 0.25, 43)
  move((b, t) => {
    for (const [j, x] of lights.entries()) {
      const aim = -x * 0.0014 + 0.77 * sin(t * 0.47 + j * 4)
      beam(b, x, 97, aim)
      glow(b, x, 97, 14, p.light)
    }
  })
}

function railway(b, p, move) {
  arcade(b, p, -374, 127, 9, 80, 32)
  for (let x = -364; x < 350; x += 80) {
    b.d(p.mid, x, 94, 3, 32)
    b.d(p.mid, x - 6, 94, 14, 2)
    if (x < 276) cable(b, p.mid, x, 95, x + 80, 95, 5)
  }
  move((b, t) => rail(b, p, 0, 126, t))
}

function frost(b, p, move) {
  const { d, rnd } = b
  const lips = []
  const tops = []
  // The glacier parts around a tongue of open water.
  for (const dir of [-1, 1]) {
    let last = 177
    for (let i = 0; i < 29; i++) {
      const x = dir * (99 + i * 9)
      const top = round(166 - 59 * sin(i * 0.076) - rnd() * 20 + (dir > 0 ? 9 : 0))
      if (i === 0) lips.push(top)
      tops.push([x, top])
      const color = i % 5 === 0 ? p.mid : blend(p.mid, p.far, rnd())
      d(p.mid, x - 6, top, 14, 199 - top)
      d(color, x - 5, top, 9, 192 - top)
      hull(b, p.far, [
        [x - 5, top + 1],
        [x - 5, top + 29],
        [x + 4, top + 14],
        [x + 5, top],
      ])
      b.line(p.rim, x - 9 * dir, last, x, top, 3)
      d(p.near + '77', x - 4, top + 9, 2, 189 - top)
      d(p.light + 'a3', x - 3, top, 6, 3)
      last = top
    }
  }
  // A thin sheet shears off the inner edge. The floating ice only
  // moves in the open channel and the water reflects it below.
  move((b, t) => {
    const age = (t + 6) % 12
    const shore = Math.floor((t + 6) / 12) % 2
    const side = shore ? 1 : -1
    // Refraction runs along the face, preceding the split at the lip.
    for (const [x, top] of tops) {
      const lead = (Math.abs(x) - 99) / 89
      const split = x < 0 ? 18 : 6
      const light = smooth(1 - Math.abs(((t + 36 - split + lead) % 24) - 12))
      if (!light) continue
      b.ctx.globalAlpha = light * 0.63
      b.d(p.light, x - 5, top, 8, 3)
      b.d(p.rim, x - 5, top, 2, 192 - top)
      b.d(p.light, x - 3, top + 11, 1, 15)
      halo(b.ctx, x, top, 26, p.light)
    }
    b.ctx.globalAlpha = 1
    for (let i = 0; i < 4; i++) {
      const x = i * 37 - 56 + sin(t * 0.21 + i) * 6
      const lag = age - 0.68 - (76 - side * x) / 59
      const wave = lag > 0 ? 5 * Math.exp(-lag * 1.45) * sin(lag * 6) : 0
      const y = 188 + sin(t * 0.87 + i) * 1.5 - wave
      const r = 8 + i * 2
      const tilt = sin(t * 0.94 + i) + wave * 0.51
      hull(b, p.far, [
        [x - r, y - tilt],
        [x - 4, y - 4],
        [x + r, y + tilt],
        [x + r - 1, 193],
        [x - r + 2, 193],
      ])
      b.line(p.rim, x - r, y - tilt, x - 4, y - 4, 2)
      b.line(p.light, x - 4, y - 4, x + r, y + tilt, 2)
    }
    const fall = Math.min(1, age / 0.68)
    const x = side * (94 - 18 * fall)
    const y = lips[shore] + (192 - lips[shore]) * fall * fall
    if (age < 0.68) {
      b.line(p.rim, x, y - 4, x + side * (3 - 9 * fall), y + 5, 5)
      b.d(p.light, x - 2, y - 6, 5, 3)
    } else if (age < 1.9) {
      const u = (age - 0.68) / 1.22
      b.d(p.light + '98', x - 22 * u, 191, 44 * u)
      for (let j = -4; j <= 4; j++) {
        const v = Math.min(1, u * (1.1 + Math.abs(j) * 0.22))
        if (v < 1) b.d(p.light, x + j * v * 4, 191 - (17 - j * j) * 4 * v * (1 - v), 2, 2)
      }
    }
    const front = age - 0.68
    if (front > 0 && front < 3) {
      b.ctx.globalAlpha = 1 - front / 3
      b.d(p.light, side * (76 - 59 * front) - 5, 191, 11)
      b.ctx.globalAlpha = 1
    }
  })
}

export const skyways = {
  thumbnail,
  canopy,
  harbour,
  cloud,
  blank,
  deadair: deadAir,
  sleeper,
  rail: railway,
  frost,
}
