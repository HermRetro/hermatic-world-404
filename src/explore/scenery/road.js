import { paperSea } from './paper-sea.js'
import { stilt } from './stilt.js'
import { halo, shaft } from './light.js'
import { hillsInARow } from '../../lands/samehill/look/row.js'
import { wetland } from '../../lands/marsh/look/wetland.js'
import { leavers, hand, sheet } from '../../lands/edge/look/distance.js'
import { country } from '../../lands/unfinished/look/far.js'
import { plate } from './plates.js'
import { hull, limb, smooth, trailing } from '../../lands/kit/behind/marks.js'
import { blend } from './palettes.js'
import { arcade, cabin, cable, crown, glow, smoke, spire, waterfall } from './craft.js'

const { sin, cos, PI, round } = Math

function island(b, p, x, y, w, trees) {
  const { d, pine, rnd } = b
  for (let i = -w; i <= w; i++) {
    const v = y + (i / w) ** 2 * 16 + rnd() * 2
    d(p.near, x + i, v, 1, 230 - v)
    if (trees && i % 7 === 0)
      pine(x + i, v + 4, (12 + rnd() * 45) * (1 - Math.abs(i / w) * 0.65), p.near, p.mid)
  }
}

function hill(b, p, move) {
  // Each hill is the one she just left, including the lamp in its tree.
  const shapes = hillsInARow({
    period: 1280,
    from: 774,
    many: 7,
    body: p.mid,
    shade: p.near,
    rim: p.far,
    lamp: [p.light + '18', p.light + '35', p.light],
  })
  // Leave the last foot of the row in view beyond the balloon dock.
  const endOfRow = 225
  plate(b, p, shapes, endOfRow - 774, 162)
  move((b, t, touch) => {
    for (let k = 0; k < 3; k++) {
      const x = -410 + k * 205
      for (let dx = 0; dx < 300; dx += 3) {
        const y = round(178 + sin((x + dx) * 0.03 + t * 0.52 + k * 0.6) * 3 + k * 6)
        const color = dx < 60 || dx > 242 ? p.far + '25' : p.far + '53'
        b.d(color, x + dx, y, 3, 7)
      }
    }
    // One wave of light runs backwards through the repeated silhouettes.
    let end = endOfRow
    for (let j = 0; j < 7; j++) {
      const h = round(62 * 0.72 ** j + 3)
      const x = end - h * 1.3
      const y = 162 - h - round((17 * h) / 62)
      const age = touch ? touch.age - j * 0.24 : -1
      const echo = age > 0 && age < 0.68 ? sin((age * PI) / 0.68) : 0
      const pulse = smooth(0.56 + 0.62 * sin(t * 0.85 - j * 0.76))
      // Keep the slower pulse going underneath the landing echo.
      b.ctx.globalAlpha = Math.max(0.78 * pulse, echo)
      halo(b.ctx, x, y, round(h * 0.74 + 5), p.light)
      b.ctx.globalAlpha = 1
      end -= h * 2.5 + 11
    }
  })
}

function marsh(b, p, move) {
  const { near, mid, light } = p
  const fen = wetland({
    air: { body: p.mid, shade: p.near, rim: p.far, back: p.far, mist: p.sky },
    seed: 7,
    reeds: 0.67,
    tall: 30,
    trees: 5,
    height: 91,
  })
  plate(b, p, fen, -217, 197, { edge: (x) => Math.max(0, Math.abs(x) - 315) ** 2 * 0.009 })
  const { d, rnd } = b
  for (const x of [-309, 104, 307]) {
    const h = 69 + rnd() * 50
    limb(b, near, [
      [x, 200, 11],
      [x - 9, 154, 6],
      [x + 4, 190 - h, 4],
    ])
    for (let n = 0; n < 11; n++) {
      const end = x + rnd() * 110 - 55,
        y = 183 - h + rnd() * 18
      limb(b, near, [
        [x - 6, 144, 4],
        [end * 0.5 + x * 0.5, y - 4, 3],
        [end, y, 1],
      ])
      crown(b, p, round(end), round(y), 25, 16)
      for (let j = 0; j < 8; j++) trailing(b, end + rnd() * 43 - 22, y + 7, 9 + rnd() * 44, near, mid)
    }
  }
  for (const x of [-78, -17, 218]) {
    d(near, x - 12, 156, 3, 40)
    d(near, x + 12, 156, 3, 40)
    d(near, x - 24, 157, 48, 4)
    cabin(b, p, x, 156, 31, 18)
  }
  cable(b, near, -84, 161, -10, 161, 9)
  move((b, t) => {
    // A flash on one bank answers the next, crossing the reeds in small
    // groups. Each insect's own climb and turn has a slightly different beat.
    for (let n = 0; n < 26; n++) {
      const phase = t * 1.34 - n * 0.46 + sin(n * 19) * 0.61
      const pulse = smooth(1.28 * sin(phase))
      if (!pulse) continue
      const drift = t * (0.72 + 0.16 * sin(n * 5)) + n * 7.6
      const x = n * 22 - 278 + sin(drift) * 13
      const y = 157 + sin(drift * 1.4) * 19 + 10 * sin(n * 37)
      b.ctx.globalAlpha = pulse
      halo(b.ctx, x, y, 11, light)
      b.d(light, x, y, 2, 2)
    }
    b.ctx.globalAlpha = 1
  })
}

function pines(b, p, move) {
  const { mid, near, light } = p
  const { pine, d, rnd } = b
  for (let x = -388; x < 390; x += 11 + rnd() * 19) {
    const open = 1 - Math.exp(-((x + 23) ** 2) / 12000)
    const h = (65 + rnd() * 100) * open * Math.min(1, (436 - Math.abs(x)) * 0.008)
    pine(x, 211, h + 15, mid, blend(mid, p.far, 0.25))
    d(mid, x, 206, 6, 64)
  }
  for (const x of [-277, -219, 237]) {
    const top = -42 + sin(x) * 21
    d(near, x - 6, top + 45, 13, 189 - top)
    d(near, x - 1, top - 14, 3, 76)
    d(mid, x + 3, top + 51, 2, 150 - top)
    for (let i = 1; i < 187; i += Math.min(12, 4 + i / 11) + rnd() * 5) {
      for (const dir of [-1, 1]) {
        const length = round(Math.min(59, 4 + i * 0.62) * (0.46 + rnd() * 0.53))
        for (let j = 0; j <= length; j++) {
          const v = top + i + j * 0.4 + sin((PI * j) / length) * 4
          d(near, x + j * dir, v, 1, (1 - j / length) * 21 + rnd() * 9)
          if (dir === 1 && rnd() < 0.38) d(mid, x + j, v - 1, 2, 4)
        }
      }
    }
  }
  island(b, p, -44, 178, 41, false)
  cabin(b, p, -45, 179, 45, 22)
  for (let x = -410; x <= 410; x++) {
    const y = 185 + sin(x * 0.033) * 7 + Math.max(0, Math.abs(x) - 335) * 0.61
    d(near, x, y, 1, 240 - y)
    if (rnd() > 0.55) d(near, x, y - 3, 1, 4)
  }
  move((b, t, touch, viewer, bounds) => {
    if (bounds && (bounds.right < -111 || bounds.left > 108)) return
    smoke(b, p, -59, 143, t)
    // The crowns part and close overhead. Each opening casts one shaft;
    // the pool of light below follows the same gap through the needles.
    const sway = 5 * sin(t * 1.17) + 2 * sin(t * 2.17)
    for (let j = 0; j < 5; j++) {
      const a = 33 + j * 6 + sway
      const width = 0.5 + 0.5 * sin(t * 0.91 - j * 1.7)
      shaft(
        b.ctx,
        bounds,
        light + (j % 2 ? '0c' : '19'),
        -79,
        184,
        a + 31,
        a + 33 + width * 3,
        a - 72 + width * 14,
        a - 87,
      )
    }
    const x = -33 + sway
    halo(b.ctx, x, 160, 55, light)
    for (let i = 1; i <= 24; i++) {
      const age = (t * (0.034 + (i % 4) * 0.012) + i * 0.39) % 1
      const y = 42 + age * 137
      b.ctx.globalAlpha = sin(age * PI)
      b.d(light + 'ab', x + (181 - y) * 0.42 + sin(i * 4 + t * 0.43) * 21, y)
    }
    b.ctx.globalAlpha = 1
  })
}

function sailboat(b, p, t) {
  // The dinghy tacks before reaching the shallows. The sails turn edge-on
  // and refill on the other side, while the mast heels around its foot.
  const angle = t * 0.14 - 0.8
  const x = round(12 + 91 * sin(angle))
  const tack = Math.tanh(4 * cos(angle))
  const heel = 1.6 * sin(t * 1.78) - 1.9 * tack
  const water = 192
  const y = water - 4 + round(0.7 * sin(t * 1.67))
  const cloth = blend(p.haze, p.light, 0.5)
  const billow = 1.4 + 0.9 * sin(t * 2.1)
  for (const side of [-1, 1]) {
    const h = side < 0 ? 21 : 13
    const w = side * tack * (side < 0 ? 13 : 8)
    for (let i = 0; i < h; i++) {
      const u = i / h
      const a = (heel * (h - i)) / 23
      const width = w * (u + sin(u * PI) * billow * 0.085)
      b.d(side < 0 ? cloth : p.far, x + a, y + i - h - 2, width)
    }
  }
  b.line(p.mid, x, y, x + heel, y - 26)
  b.line(p.rim, x + heel, y - 26, x + heel - tack * 5, y - 26 + sin(4 * t))
  hull(b, p.near, [
    [x - 14, y],
    [x + 14, y],
    [x + 8, water + 1],
    [x - 8, water + 1],
  ])
  b.d(p.rim, x - 12, y, 24)
  for (let i = 0; i < 6; i++) {
    const age = (t * 0.53 + i * 0.37) % 1
    b.ctx.globalAlpha = (1 - age) * Math.abs(cos(angle))
    b.d(p.light, x - tack * (9 + age * 34), water - 1 - (i % 2), 3 + 5 * age)
  }
  b.ctx.globalAlpha = 1
}

// The inlet opens between two low spits. The flooded roots lie on
// the same side of the waterline as their own rippling reflections.
function shallows(b, p, move) {
  stilt(p, move)
  island(b, p, -342, 178, 80, false)
  island(b, p, 336, 163, 85, true)
  island(b, p, 258, 184, 53, false)
  b.pine(314, 174, 84, p.near, p.mid)
  b.pine(338, 169, 121, p.near, p.mid)
  const wood = blend(p.mid, p.near, 0.62)
  limb(b, wood, [
    [-328, 185, 7],
    [-329, 136, 5],
    [-315, 114, 3],
    [-321, 74, 1],
  ])
  limb(b, wood, [
    [-328, 146, 4],
    [-354, 127, 3],
    [-366, 107, 1],
  ])
  limb(b, wood, [
    [-318, 118, 3],
    [-286, 109, 2],
    [-272, 86, 1],
  ])
  for (const [x, y] of [
    [-354, 127],
    [-290, 111],
    [-280, 99],
    [-313, 116],
  ])
    trailing(b, x, y, 11 + b.rnd() * 31, wood, p.mid)
  const stems = []
  for (const u of [-249, 220]) {
    for (let i = 0; i < 17; i++) {
      const x = u + (b.rnd() - 0.5) * 45
      const h = 4 + b.rnd() * 19
      b.line(wood, x, 194, x - 2, 193 - h * 0.65)
      if (i % 3) stems.push([x, h])
    }
  }
  move(({ line, d }, t, touch, viewer, bounds) => {
    for (const [x, h] of stems) {
      if (bounds && (x + 2 < bounds.left || x - 6 > bounds.right)) continue
      const v = x - 3 + 2 * sin(t * 1.65 - x * 0.082)
      line(p.near, x - 2, 193 - h * 0.65, v, 192 - h)
      d(wood, v, 187 - h, 2, 5)
      d(p.rim + '72', v, 187 - h)
    }
  })
}

// The headrace spills into the lake beneath the first ruined arches.
function headrace(b, p, move) {
  const { d, line } = b
  const trim = blend(p.mid, p.haze, 0.39)
  const stone = blend(p.near, p.mid, 0.58)
  island(b, p, -316, 184, 91, false)
  island(b, p, -70, 179, 65, true)
  island(b, p, 282, 172, 125, true)
  arcade(b, p, -66, 124, 5, 62, 32)
  for (const x of [38, 147]) {
    d(stone, x - 14, 100, 28, 98)
    d(p.near, x + 5, 101, 10, 95)
    for (let y = 113; y < 192; y += 9) d(p.near + '7a', x - 14, y, 25)
    for (const y of [101, 128, 175]) {
      d(p.near, x - 16, y, 33, 4)
      d(trim, x - 16, y, 32)
    }
    d(p.near, x - 7, 111, 10, 7)
    d(p.light + 'ad', x - 6, 112, 3, 5)
    d(p.light + '81', x - 2, 112, 3, 5)
    for (let i = -14; i <= 11; i += 9) d(stone, x + i, 96, 6, 5)
  }
  for (const x of [54, 130]) {
    d(p.near, x, 104, 2, 29)
    line(p.mid, x, 105, x + (x === 54 ? -16 : 16), 97, 2)
  }
  cable(b, stone, 53, 104, 131, 104, 8)
  d(stone, 52, 125, 81, 7)
  d(trim, 52, 125, 81)
  d(p.near, 52, 132, 81, 4)
  move((b, t) => {
    for (const [x, w] of [
      [56, 6],
      [65, 2],
      [111, 14],
      [127, 2],
    ])
      waterfall(b, p, x, 133, 192, w, t)
    for (let j = 0; j < 5; j++) {
      const age = (j * 0.2 + t * 0.33) % 1
      const x = (j % 2 ? 60 : 118) + sin(t + j * 17) * 8
      b.disk(p.light + '14', x + age * 14, 190 - age * 12, 4 + 8 * age, 3 + 3 * age)
    }
  })
}

function lake(b, p, move, index) {
  if (index === 1) return shallows(b, p, move)
  if (index === 2) return headrace(b, p, move)
  // Keep the water open behind the lodge and let a sail cross the bay.
  island(b, p, -309, 176, 115, true)
  island(b, p, -209, 180, 61, false)
  island(b, p, 303, 170, 114, true)
  island(b, p, 340, 167, 53, false)
  for (const [x, y, h] of [
    [-338, 180, 80],
    [-315, 181, 59],
    [-170, 183, 53],
    [221, 180, 79],
    [245, 180, 111],
  ])
    b.pine(x, y, h, p.near, p.mid)
  for (let i = 0; i < 2; i++) cabin(b, p, 308 + i * 34, 176, 23, 14 + i * 7)
  move((b, t, touch, viewer, bounds) => {
    if (bounds && (bounds.right < -136 || bounds.left > 160 || bounds.bottom < 154)) return
    sailboat(b, p, t)
  })
}

// Bank over the arches, then fold the wings and skim the water on the
// way back. The tips trail the shoulders for the first part of each beat.
function swifts(b, ink, rim, t, perches) {
  for (const [i, [perch, top]] of perches.entries()) {
    const u = Math.max(0, ((t - i * 0.32 + 19) % 19) - 2.5) / 16.5
    const turn = u * 2 * PI
    const x = perch + (1 - cos(turn)) * (157 - i * 5)
    const y =
      top - 2 - sin(turn) * (54 + 3 * i) + (1 - cos(turn)) * 8 + sin(4 * turn + i) * sin(turn) * 12
    if (!u) {
      b.d(ink, x - 1, y, 3, 2)
      b.d(ink, x + 1, y - 1, 2)
      continue
    }
    const dir = Math.sign(sin(turn))
    const stroke = t * 13.7 + i * 2.7
    const glide = smooth(1.5 * sin(turn * 3 + i * 0.4))
    const bank = cos(turn)
    b.d(ink, x - 2, y, 5, 2)
    b.d(ink, x - dir * 3, y + 1, 2)
    for (const side of [-1, 1]) {
      const shoulder = y - 1 + side * bank * 1.2 + (1 - glide) * 2 * sin(stroke)
      const tip = y + 1 + side * bank * 3 + (1 - glide) * 4 * sin(stroke - 0.64)
      const reach = side * (5 + glide - 1.6 * Math.abs(bank))
      b.line(ink, x, y, x + side * 2, shoulder, 2)
      b.line(ink, x + side * 2, shoulder, x + reach, tip)
      if (dir > 0 && tip < y) b.d(rim, x + reach, tip - 1, 2)
    }
  }
}

function ruins(b, p, move) {
  const { d, rnd } = b
  const { far, mid, near, light } = p
  for (let i = 0; i < 16; i++) {
    const x = i * 44 - 338
    const top = 98 + rnd() * 83
    d(far, x, top, 8, 202 - top)
    d(far, x - 2, top, 12, 4)
    if (i % 4) d(far, x, top + 4, 15, 4)
  }
  arcade(b, p, -365, 108, 3, 87, 44)
  arcade(b, p, 11, 79, 4, 87, 46)
  arcade(b, p, -250, 151, 3, 78, 34)
  const perches = []
  for (const x of [-113, 19, 278]) {
    const y = x < 0 ? 108 : 79
    d(mid, x - 14, y - 28, 23, 28)
    d(near, x + 3, y - 28, 6, 28)
    d(near, x - 8, y - 19, 6, 19)
    d(mid, x - 18, y - 32, 31, 5)
    d(p.far, x - 18, y - 32, 31)
    for (let i = 0; i < 5; i++) {
      const top = round(y - 32 - rnd() * 12)
      const u = x - 15 + i * 5
      d(mid, u, top, 5, 13)
      if (x < 0) perches.push([u + 2, top])
    }
  }
  for (let x = -357; x < 341; x += 38) {
    const n = x + round(rnd() * 26)
    if (n > -108 && n < 14) continue
    const y = n < 0 ? 108 : 79
    d(near, n, y - 8, 3, 10)
    trailing(b, n, y + 7, rnd() * 20 + 6, mid, far)
  }
  const ink = blend(near, '#14152a', 0.59)
  move((b, t) => {
    waterfall(b, p, 11, 78, 191, 14, t)
    waterfall(b, p, -105, 106, 191, 12, t + 0.5)
    for (const x of [-113, 19, 278]) glow(b, x - 5, x < 0 ? 95 : 66, 11, light)
    swifts(b, ink, p.rim, t, perches)
  })
}

export function crystals(b, p, move) {
  const { rnd } = b
  for (const [x, h] of [
    [-279, 83],
    [-164, 47],
    [82, 164],
    [269, 74],
  ]) {
    halo(b.ctx, x, 153, 87, p.light)
    const extent = h > 100 ? 3 : 2
    for (let n = -extent; n <= extent; n++) {
      const height = h * (1 - Math.abs(n) * 0.19) * (0.63 + rnd() * 0.42)
      const u = x + n * 18
      const v = height * 0.16 * n + 9 * sin(x)
      const y = 200 - height
      spire(b, p, u, 200, 15, height, v)
      // A landing sends a ripple out to either side. It climbs the inner
      // face of each prism at a common speed, reaching the high tips last.
      const tip = u + v
      function shine(b, age, strength) {
        if (age <= 0 || age >= 1.3) return
        const rise = smooth((age * 177) / height)
        const x = u + v * rise
        const z = 200 - height * rise
        b.ctx.globalAlpha = strength * smooth(age * 6) * smooth((1.3 - age) * 2.5)
        b.line(p.light, x - 7 * (1 - rise), z + 3, x + 3, z - 1)
        halo(b.ctx, x, z, 27, p.light)
        if (rise > 0.96) {
          const size = n ? 2 : 5
          b.d(p.light, tip, y - size, 1, size * 2 + 1)
          b.d(p.light, tip - size, y, size * 2 + 1)
        }
        b.ctx.globalAlpha = 1
      }
      move((b, t, touch) => {
        shine(b, (t + 14 - u / 126) % 10, 0.64)
        if (touch) shine(b, touch.age - Math.abs(u - touch.x) / 324, 0.91)
      })
    }
  }
}

function heights(b, p, move) {
  const stops = [
    [-343, 168],
    [-217, 127],
    [48, 94],
    [316, 143],
  ]
  const sag = [0, 9, 23, 21]
  for (let i = 0; i < stops.length; i++) {
    const [x, y] = stops[i]
    hull(b, p.mid, [
      [x - 6, 221],
      [x - 2, y],
      [x + 2, y],
      [x + 8, 221],
    ])
    b.d(p.mid, x - 12, y, 24, 3)
    if (!i) continue
    const [a, other] = stops[i - 1]
    cable(b, p.mid, a, other, x, y, sag[i])
    b.d(p.near, x - 3, y - 2, 7, 4)
  }
  // A single gondola passes the pylons and slows only at the two huts.
  for (const [x, y] of [stops[0], stops.at(-1)]) {
    b.d(p.mid, x - 21, y + 16, 43, 4)
    b.line(p.mid, x - 16, y + 19, x, y + 31, 2)
    b.line(p.mid, x + 16, y + 19, x, y + 31, 2)
    cabin(b, p, x, y + 16, 32, 16)
  }
  move((b, t) => {
    const travel = smooth(0.5 - 0.53 * cos(t * 0.146))
    const x = round(stops[0][0] + (stops.at(-1)[0] - stops[0][0]) * travel)
    const i = stops.findIndex(([end], index) => index > 0 && end >= x)
    const [a, top] = stops[i - 1],
      [end, bottom] = stops[i]
    const u = (x - a) / (end - a)
    const y = round(top + (bottom - top) * u + 4 * u * (1 - u) * sag[i])
    const taut = 4 * travel * (1 - travel)
    const car = x - round(taut * (2.3 * sin(t * 0.292) + 1.1 * sin(t * 1.4)))
    b.d(p.near, x - 3, y - 1, 7, 3)
    for (const dir of [-1, 1]) {
      b.disk(p.near, x + dir * 3, y - 1, 2)
      b.line(p.mid, x, y, car + dir * 5, y + 8, 2)
    }
    b.d(p.near, car - 12, y + 7, 25, 3)
    b.d(p.rim, car - 10, y + 7, 21)
    b.d(p.near, car - 10, y + 10, 21, 13)
    b.d(p.mid, car - 10, y + 18, 21, 3)
    for (const dx of [-8, 1]) b.d(p.light + 'ab', car + dx, y + 11, 8, 5)
    halo(b.ctx, car, y + 13, 16, p.light)
  })
}

function observatory(b, p, move) {
  const { d, disk } = b
  const { mid, near, light, far } = p
  arcade(b, p, -358, 162, 9, 74, 28)
  for (const [x, w] of [
    [-246, 31],
    [-68, 72],
    [107, 39],
    [245, 31],
  ]) {
    const y = 160 - w * 0.64 - (w > 65 ? 20 : 0)
    disk(mid, x, y, w, w * 0.86)
    disk(near, x + 7, y, w - 7, w * 0.82)
    d(mid, x - w, y, 2 * w, 163 - y)
    d(near, x + w * 0.33, y, w * 0.67, 163 - y)
    for (let i = 0; i < 5; i++) {
      const r = (i * w) / 5
      for (let j = 0; j < 30; j++) {
        const a = (j * PI) / 60
        for (const s of [-1, 1]) d(far, x + s * r * sin(a), y - w * 0.84 * cos(a), 1, 3)
      }
    }
    d(near, x - w - 4, y, 2 * w + 8, 6)
    d(far, x - w - 4, y, 2 * w + 8)
    for (let a = -w + 9; a < w - 4; a += 12) {
      d(near, x + a, y + 10, 5, 14)
      d(light + 'b0', x + a + 1, y + 12, 2, 9)
    }
    if (w < 65) continue
    // The telescope tracks one wandering star across the opening between
    // the piers. Both turn about the bearing on the dome.
    const pivot = y - 49
    move((b, t) => {
      const angle = 0.41 + sin(t * 0.36) * 0.26
      const u = cos(angle),
        v = -sin(angle)
      const barrel = (color, a, z, width, offset = 0) =>
        b.line(
          color,
          x + a * u - v * offset,
          pivot + a * v + u * offset,
          x + z * u - v * offset,
          pivot + z * v + u * offset,
          width,
        )
      barrel(near, -15, 84, 11)
      barrel(mid, -14, 83, 6, -1)
      barrel(far, -14, 82, 1, -5)
      barrel(near, 72, 90, 17)
      barrel(far, 73, 90, 2, -7)
      barrel(mid, 85, 91, 15)
      barrel(p.rim, 90, 91, 11)
      b.disk(near, x, pivot, 11)
      b.disk(far, x, pivot, 7)
      b.disk(near, x, pivot, 5)
      b.disk(p.rim, x, pivot, 2)
      for (let j = 0; j < 18; j++) {
        const a = 0.41 + sin(t * 0.36 - j * 0.022) * 0.26
        const h = x + cos(a) * 137,
          k = pivot - sin(a) * 137
        if (!j) {
          glow(b, h, k, 17, light)
          b.d(light, h - 4, k, 9)
          b.d(light, h, k - 4, 1, 9)
        } else b.d(light + (j < 7 ? '83' : '3f'), h, k, 2)
      }
    })
  }
}

function edge(b, p, move) {
  const air = { body: p.mid, shade: p.near, lit: p.rim, pale: p.haze, dots: p.light }
  const list = [
    [-372, 129, 115, 38, 'arch'],
    [-268, 65, 69, 25, 'tree'],
    [-162, 139, 128, 55, 'swing'],
    [-4, 77, 94, 32, 'road'],
    [143, 155, 151, 43, 'pond'],
    [316, 89, 76, 23, ''],
  ]
  plate(b, p, sheet(), -551, 400)
  const pieces = leavers({ air, seed: 3, list })
  plate(b, p, pieces, 0, 0)
  // A single pencil line becomes a house and its fir tree. Following
  // the same line backwards keeps the eraser on the marks it removes.
  const sketch = [
    [66, 135],
    [80, 129],
    [91, 127],
    [91, 98],
    [83, 98],
    [118, 69],
    [154, 98],
    [91, 98],
    [91, 127],
    [112, 127],
    [112, 108],
    [127, 108],
    [127, 127],
    [145, 127],
    [145, 98],
    [145, 127],
    [177, 132],
    [177, 114],
    [159, 114],
    [171, 95],
    [164, 95],
    [177, 72],
    [191, 95],
    [184, 95],
    [196, 114],
    [177, 114],
    [177, 132],
    [198, 138],
    [211, 144],
  ]
  const lengths = [0]
  for (let j = 1; j < sketch.length; j++) {
    const [x, y] = sketch[j - 1]
    lengths.push(lengths[j - 1] + Math.hypot(sketch[j][0] - x, sketch[j][1] - y))
  }
  move((b, t) => {
    pieces.live(b, { t, foot: 0, left: -432, right: 432 })
    const at = (t + 3) % 18
    const drawn = lengths.at(-1) * smooth(Math.min(at / 9, (17 - at) / 5))
    let [x, y] = sketch[0]
    const lead = p.night ? '#394976' : '#5167a4'
    const light = smooth(Math.min(at - 8.8, 12.5 - at) * 2)
    if (light) {
      b.ctx.globalAlpha = light
      b.d('#ffdf9e', 100, 108, 8, 10)
      b.d(lead, 104, 108, 1, 10)
      b.d(lead, 100, 112, 8)
      halo(b.ctx, 104, 113, 21, '#ffde93')
      b.ctx.globalAlpha = 1
    }
    for (let i = 1; i < sketch.length && drawn > lengths[i - 1]; i++) {
      const u = Math.min(1, (drawn - lengths[i - 1]) / (lengths[i] - lengths[i - 1]))
      const a = x + (sketch[i][0] - x) * u
      const v = y + (sketch[i][1] - y) * u
      b.line(lead, x, y, a, v, 2)
      x = a
      y = v
    }
    const lift = at > 17 ? sin((at - 17) * PI) : sin(PI * smooth((at - 9) / 3))
    const wrist = round(x + 9 * lift),
      tip = round(y - 22 * lift)
    const rub = smooth((at - 10.3) / 0.4) * smooth((17.7 - at) / 0.4)
    if (rub < 1) {
      b.ctx.globalAlpha = 1 - rub
      hand(b, wrist, tip, false)
      b.ctx.globalAlpha = 1
    }
    if (rub) {
      b.ctx.globalAlpha = rub
      hand(b, wrist, tip, true)
      b.ctx.globalAlpha = 1
    }
  })
}

function unfinished(b, p, move, index) {
  if (index) return paperSea(b, p, move)
  // The same drawing as the old room, down to the crooked house.
  // Pins are in the paper. All real footing stands on the workshop floor.
  const art = country({ tones: ['#1d3a68', '#1a3260', '#3f6fa6', '#8db8e0'] })
  const slope = (x) => Math.max(0, Math.abs(x) - 314) ** 2 * 0.018
  plate(b, p, art, -639, 161, { edge: slope })
  const { d } = b
  for (let n = -5; n <= 5; n++) {
    const x = n * 66,
      y = 37 + sin(n) * 23
    d(p.far + '8f', x, 0, 1, 140)
    d(p.rim + '85', x - 3, y, 7)
    d(p.rim + '85', x, y - 3, 1, 7)
  }
  for (let i = 0; i < 4; i++) d(p.rim + '62', -330, 31 + i * 27, 661 - i * 37)
  const pins = [-178, 273]
  for (const x of pins) {
    d(p.near, x - 3, -88, 6, 132)
    d(p.far, x, 0, 2, 44)
  }
  // The compass turns on its pin. The trace stays where it has passed.
  move((b, t) => {
    for (const [i, x] of pins.entries()) {
      const y = 45
      const angle = t * (i ? 0.48 : -0.39) + i * PI
      const r = i ? 45 : 33
      for (let n = 0; n < 141; n++) {
        const a = angle - (i ? 0.035 : -0.035) * n
        b.d(n < 89 ? p.rim + 'ac' : p.far, x + cos(a) * r, y + sin(a) * r, 2, 1)
      }
      // The secondary nib is geared to the compass, leaving a six-petal
      // construction line where the two arms meet.
      const nib = (a) => [
        x + r * (0.61 * cos(a) + 0.21 * cos(5 * a)),
        y + r * (0.61 * sin(a) - 0.21 * sin(5 * a)),
      ]
      for (let n = 0; n < 228; n++) {
        const a = angle - (i ? 0.026 : -0.026) * n
        b.d(n < 115 ? p.rim + '9a' : p.far, ...nib(a))
      }
      const u = x + r * cos(angle),
        v = y + r * sin(angle)
      b.line(p.near, x, y, u, v, 4)
      b.line(p.far, x, y, u, v, 2)
      b.disk(p.near, x, y, 5)
      b.disk(p.light, x, y, 2)
      b.d(p.rim, u - 1, v - 1, 3, 3)
      const tip = nib(angle)
      b.line(p.far, u, v, ...tip, 2)
      b.disk(p.light, ...tip, 1)
    }
  })
}

export const road = {
  samehill: hill,
  marsh,
  'whispering-pines': pines,
  'sunset-lake': lake,
  'twilight-ruins': ruins,
  'crystal-caverns': crystals,
  'moonlit-heights': heights,
  observatory,
  edge,
  unfinished,
}
