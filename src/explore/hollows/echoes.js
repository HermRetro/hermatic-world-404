// On the old roads the evidence arrives before the explanation.
import { hull, limb } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { chamber, level } from './travel.js'
import { local } from '../life/travellers.js'
import { dark, hot, fire, blue, envelope, bell, beacon, glyph } from './marks.js'
import { cottage, migrant } from './horizon.js'
const { sin, cos, abs, round } = Math

export function kits(b, x, ground, t, settled) {
  const { disk, d, ctx } = b
  for (let i = 0; i < 2; i++) {
    const pace = sin(t * 0.8 + i * 0.5),
      X = x + i * 31 + (settled ? 0 : pace * 17),
      y = ground.surface(X)
    ctx.save()
    ctx.translate(round(X), round(y))
    ctx.scale(settled ? (i ? -1 : 1) : cos(t * 0.8 + i * 0.5) < 0 ? -1 : 1, 1)
    const red = i ? '#de7744' : '#b75540'
    const hip = -6 - (settled ? 0 : round(abs(2 * sin(t * 7 + i))))
    limb(b, red, [
      [-3, hip, 2],
      [-10, hip - 1, 4],
      [-16, hip - 6 + sin(t * 3) * 2, 2],
    ])
    disk(hot, -16, hip - 6 + sin(t * 3) * 2, 2)
    for (const j of [-1, 1]) {
      const step = settled ? 0 : sin(t * 7 + i) * j
      d(dark, j * 4 + step * 2, hip, 3, -hip - Math.max(0, step) * 2)
    }
    disk(red, 0, hip, 8, 4)
    hull(b, red, [
      [0, hip - 5],
      [1, hip - 14],
      [6, hip - 9],
      [11, hip - 13],
      [11, hip - 5],
      [15, hip - 4],
      [6, hip],
    ])
    d(hot, 6, hip - 4, 8, 3)
    d(dark, 8, hip - 8, settled ? 3 : 2, settled ? 1 : 2)
    d(dark, 13, hip - 5, 2, 2)
    ctx.restore()
  }
}
function nest(b, s, t, g) {
  const { d, disk, line } = b,
    x = s.left + 1410
  const y = s.highways.find((w) => w.left < x && w.right > x).surface(x)
  const fed = g.finds.has('feed-chick')
  for (let i = 0; i < 2; i++) {
    const X = x + i * 24 - 14,
      Y = y - 16 - (fed ? 10 : 0) + 2 * sin(4 * t + i)
    disk('#56645b', X, y - 7, 11, 9)
    line('#738676', X, y - 10, X - 6, Y, 6)
    disk('#93a187', X - 4, Y, 8)
    disk(dark, X - 6, Y, 5)
    disk(hot, X - 7, Y, 3)
    if (!fed || !g.night) d(dark, X - 8, Y - 1, 2, 2)
    hull(b, '#ce6e43', [
      [X - 10, Y],
      [X - 24, Y - 3],
      [X - 11, Y + 5],
    ])
  }
  for (let i = 0; i < 24; i++)
    line(i % 2 ? '#956048' : '#5a4040', x - 42 + i * 3, y - 9 + 4 * sin(i), x - 31 + i * 3, y - 1, 2)
  if (fed) for (let i = 0; i < 5; i++) d(hot, x + 47 + sin(t + i) * 6, y - i * 6 - 3, 2, 2)
}

export function mole(b, g, t, x, y) {
  const { disk, d } = b
  const dug = g.finds.has('mole-run'),
    X = x + (dug ? 46 : 9) * sin(t * 0.6),
    Y = y - 32 + 4 * cos(t)
  if (dug) {
    disk('#161326', x, y - 30, 84, 77)
    for (let i = 0; i < 30; i++) {
      const u = x + 66 * sin(i * 2 + 0.6 * t),
        v = y - 32 - 65 * abs(cos(i * 7 + t * 0.6))
      if (i % 5 === 0) halo(b.ctx, u, v, 24, blue)
      disk(blue, u, v, 1)
    }
  }
  disk('#22192d', X, Y, 61, 35)
  disk('#664153', X, Y - 4, 57, 34)
  for (let i = 0; i < 10; i++) d('#815467', X - 31 + i * 6, Y - 25 + sin(i) * 6, 4, 2)
  disk('#a97565', X + 8, Y + 6, 38, 19)
  for (const j of [-1, 1]) {
    disk(dark, X + 18 * j, Y - 9, 5)
    d(hot, X + j * 18, Y - 11, 2, 2)
    disk('#ae7261', X + 41 * j, Y + 17, 18, 12)
    for (let i = 0; i < 3; i++) disk('#edbf8f', X + 41 * j - 7 + i * 6, Y + 24, 3, 7)
  }
  disk('#4d2639', X + 3, Y, 14, 8)
  disk('#cd7269', X + 3, Y - 3, 11, 5)
}

function mooring(b, s, g, t) {
  const { d, disk, line } = b
  const x = s.left + 2245
  const w = s.highways.find((v) => v.left === s.left + 2139)
  const y = w.surface(x)
  // Tethers follow the breathing envelope. The dock stays under the cottages.
  const v = y - 115 + 4 * sin(t * 0.6)
  for (const j of [-1, 1]) {
    line(dark, x + 104 * j, v, x + 69 * j, y - 5, 2)
    line('#a07b69', x + 52 * j, v + 19, x + 51 * j, y - 5)
  }
  disk('#4a3151', x, v, 120, 46)
  for (const j of [5, 4, 3, 2, 1]) disk(j % 2 ? '#a35857' : '#cb7655', x, v - 2, j * 23, 42)
  disk('#efac62', x, v - 4, 17, 40)
  for (let i = -112; i < 109; i++) {
    const skirt = v + 27 - 13 * (i / 112) ** 2
    d('#462945', x + i, skirt, 1, 6)
    if (!(i % 15)) disk(hot, x + i, skirt + 3, 2)
  }
  d(dark, x - 77, y - 14, 146, 8)
  for (let i = 0; i < 3; i++) {
    const X = x - 58 + i * 43,
      Y = Math.round(w.surface(X))
    cottage(b, X, Y, 21, i % 2 ? '#573046' : '#763d47', '#412f4f', g.night ? hot : fire)
    d('#38273d', X - 22, Y - 2, 43, 4)
  }
  const X = x + 63
  local('hiker', 'basin').show(b.ctx, X, w.surface(X), { act: 'work', n: Math.floor(t * 4) % 8 }, -1)
  if (g.finds.has('night-parcel')) envelope(b, x - 16, y - 49)
}

export function roadside(b, g, s, t, l, r) {
  const { d, disk, line } = b
  const has = (k) => g.finds.has(k)
  const at = (a) => s.left + a
  const here = (a, span = 100) => at(a) > l - span && at(a) < r + span
  switch (s.id) {
    case 'marsh':
      if (has('bird') && here(1410)) nest(b, s, t, g)
      break
    case 'sunset-lake':
      if (has('mill-delivery') && here(375)) {
        const x = at(375),
          y = s.floor.surface(x)
        for (let i = 0; i < 3; i++) {
          disk('#c48c59', x + 14 * i, y - 8, 10, 9)
          d(hot, x - 4 + 14 * i, y - 17, 9, 4)
        }
      }
      if (has('missing-star') && here(796)) {
        const x = at(796),
          y = s.floor.surface(x) - 123
        halo(b.ctx, x, y, 57, hot)
        d(hot, x - 6, y, 13)
        d(hot, x, y - 8, 1, 17)
      }
      break
    case 'whispering-pines':
      if (here(4080, 280)) {
        if (has('fox-den')) kits(b, at(4153), s.floor, t, g.night)
      }
      break
    case 'cloud':
      if (here(2245, 182) && has('kite-mail')) mooring(b, s, g, t)
      if (here(2705, 458)) {
        for (let j = 0; j < 5; j++) {
          const x = at(2705) + ((t * 41 + j * 181) % 880) - 440
          migrant(b, x, -551 + sin(t + j) * 17 - 18 * j, t * 2 + j, '#352c53')
          if (j === 2 && has('kite-mail')) envelope(b, x, -532 + sin(t + j) * 17 - 18 * j)
        }
      }
      break
    case 'silent':
      if (here(7055, 300)) {
        const w = s.walks.find((w) => w.trail === 'Night Laundry')
        const x = at(7055),
          y = w.surface(x)
        for (let i = 0; i < 61; i++) {
          const u = x - 105 + ((i * 79) % 256)
          const v = w.surface(u) - ((i * 97 + 192 * t) % 246)
          d('#a8d6ff55', u, v, 1, 8)
          if (has('rain-barrel')) d(blue, u, w.surface(u) - 4 + 2 * sin(t * 4 + i), 2)
        }
        bell(b, x, y, has('rain-barrel'), t)
      }
      break
    case 'crystal-caverns':
      if (here(3310, 300)) {
        const x = at(3310),
          y = s.floor.surface(x) - 20
        hull(b, blue, [
          [x - 11, y],
          [x, y - 20],
          [x + 10, y],
          [x, y + 19],
        ])
        hull(b, '#6b6db5', [
          [x - 9, y],
          [x, y - 16],
          [x + 4, y],
          [x, y + 17],
        ])
        if (has('weather-glass'))
          for (let i = -2; i <= 2; i++)
            line(i % 2 ? '#afffffa9' : '#ffb7f68f', x, y, x + i * 84, y - 211)
      }
      break
    case 'unfinished':
      if (here(6496, 462)) {
        const x = at(6496)
        const handoff = has('printed-letter')
        if (handoff) {
          d(dark, x - 20, -80, 41, 52)
          d('#416899', x - 18, -78, 37, 50)
          envelope(b, x, -50, has('addressed') ? hot : blue)
          if (has('addressed')) {
            const y = -120 + sin(t) * 4
            disk(hot, x - 47, y, 16)
            disk('#273864', x - 41, y - 6, 15)
            for (let i = 0; i < 3; i++) {
              const X = x - 14 + i * 30
              const points =
                i === 1
                  ? [
                      [0, 0],
                      [0, -30],
                      [19, -30],
                      [19, 0],
                      [0, 0],
                    ]
                  : [
                      [15, 0],
                      [15, -29],
                      [0, -9],
                      [21, -9],
                    ]
              for (let k = 1; k < points.length; k++)
                line(
                  hot,
                  X + points[k - 1][0],
                  y + points[k - 1][1],
                  X + points[k][0],
                  y + points[k][1],
                  2,
                )
            }
          }
        }
        if (has('paper-flight'))
          for (let i = 0; i < 3; i++)
            migrant(
              b,
              x - ((t * 30 + i * 71) % 287),
              -78 - i * 27 + 9 * cos(i + t),
              t * 3 + i,
              '#a3cbea',
            )
      }
      break
    case 'edge':
      if (has('negative-print') && here(777, 383)) {
        for (let i = 0; i < 9; i++) {
          const x = at(845) + 32 * i,
            y = s.walks.find((w) => w.trail === 'Last Viaduct').surface(x)
          d('#94d4ed7f', x, y + 14, 1, 93)
          line('#94d4ed76', x, y + 18, x + 31, y + 63)
        }
      }
      break
  }
}

// The sorting clerk carries the developed parcel along the dry route.
// During the day the same coat is visible at the receiving press.
function errands(b, g, t) {
  const active = g.hollow === 'bazaar' && g.finds.has('low-bell')
  const flour = g.hollow === 'mill' && g.finds.has('head-water')
  const home = g.hollow === 'past' && g.finds.has('missing-star')
  if (!active && !flour && !home) return
  const a = flour ? 440 : home ? 402 : 673,
    z = flour ? 775 : home ? 1022 : 1597
  const p = (t / (flour ? 16 : 32)) % 1
  const u = 0.5 + 0.5 * cos(2 * Math.PI * p)
  const x = active && !g.night ? 1505 : a + (z - a) * u
  const ground = level(chamber(g), flour ? 'lip' : 'bed')
  const idle = u > 0.994 || u < 0.006 || g.reduced || (active && !g.night)
  const dir = p < 0.5 ? -1 : 1
  const coat = flour ? local('hiker', 'whispering-pines') : local('hiker', 'thumbnail')
  const step = idle ? null : Math.floor(x / 4) % 8
  const pose = {
    n: Math.floor(t * 4) % 8,
    act: idle ? 'work' : dir === -1 ? 'carry' : 'walk',
    step,
    holds: dir === -1 && !idle ? (flour ? 'crate' : 'parcel') : undefined,
    blink: t % 4.3 > 4.1,
  }
  coat.show(b.ctx, x, ground.surface(x), pose, dir)
}
export function lookout(b, g, t) {
  errands(b, g, t)
  const { d, disk, line } = b
  if (g.hollow === 'tree') {
    kits(b, 199, level(chamber(g), 'den'), t, g.night)
  }
  if (g.hollow === 'bazaar') {
    if (!g.finds.has('low-bell')) {
      d('#181328', 1211, -380, 890, 1140)
      for (let j = 0; j < 5; j++) d('#493049', 1211 + j * 11, -380, 7, 1140)
      for (let i = 0; i < 7; i++) {
        const y = i * 62 - 51
        d('#251b31', 1210, y, 106, 14)
        d('#78404a', 1210, y, 106, 3)
        disk('#a96b51', 1222, y + 6, 2)
      }
      // Recess the emblem to match the shutter. The real bell is below.
      d('#311d34', 1213, 307, 57, 56)
      disk('#96534d', 1241, 335, 23)
      disk('#291627', 1241, 335, 20)
      disk('#bf7752', 1241, 332, 9, 11)
      d('#ce865b', 1228, 338, 27, 3)
      disk('#c8855e', 1241, 344, 3)
      return
    }
    for (let i = 0; i < 3; i++) {
      const x = 1338 + 132 * i
      for (let j = 0; j < 7; j++) {
        const y = 146 + j * 40
        d('#17182e', x - 48, y, 108, 38)
        for (let k = 0; k < 5; k++) {
          const v = x - 42 + k * 20
          d('#56354a', v, y + 3, 18, 30)
          d('#995859', v + 6, y + 12, 6, 5)
        }
      }
    }
    for (const x of [1653, 1763]) {
      d(dark, x, 283, 9, 96)
      line('#41273b', x, 323, x + (x < 1700 ? 33 : -33), 284, 5)
    }
    d(dark, 1643, 204, 84, 81)
    d('#904849', 1647, 207, 76, 75)
    d(dark, 1652, 242, 66, 31)
    envelope(b, 1660, 263, g.finds.has('dead-letter') ? hot : blue)
    if (g.finds.has('dead-letter')) for (let j = 0; j < 3; j++) glyph(b, 1668 + 22 * j, 220, j, hot)
  }
  if (g.hollow === 'sign' && g.finds.has('lit-zero')) {
    // The road appears through the ironwork at the origin, at model scale.
    // Keep the cutaway small and tapered. A long bright stripe here
    // used to look like another catwalk directly under the balcony.
    for (const x of [118, 274]) {
      d('#17162c', x - 3, -15, 6, 127)
      d('#674050', x, -15, 2, 127)
    }
    for (let x = 55; x <= 326; x++) {
      const edge = Math.min(x - 55, 326 - x)
      const y = 92 + Math.max(0, Math.min(17, (x - 242) * 0.28)) + 2 * sin(x * 0.018)
      const depth = 3 + Math.min(42, edge * 0.62) * (1 + 0.18 * sin(x * 0.14) + 0.08 * sin(x * 0.47))
      d('#17162c', x, y, 1, depth)
      d('#4e324b', x, y, 1, Math.min(depth, 6 + sin(x * 0.08) * 3))
      d('#b37557', x, y)
    }
    cottage(b, 153, 92, 32, '#773e48', '#ab5c44', fire)
    for (let i = 0; i < 4; i++) b.pine(96 + 14 * i, 92, 54 + 11 * sin(i), '#24213b')
    d('#a25e47', 188, 49, 5, 44)
    d(hot, 180, 54, 22, 8)
    d('#764055', 260, 69, 3, 21)
    disk(fire, 261, 68, 6)
    d('#13132e', 94, 91, 148, 6)
    d('#b97750', 100, 90, 142)
    if (g.finds.has('missing-star')) {
      beacon(b, 236, 81, hot, 21)
      const y = 9 + Math.sin(t * 0.66) * 6
      disk('#873d44', 31, y, 23, 28)
      disk('#de7046', 31, y, 16, 27)
      disk(fire, 31, y, 8, 27)
      for (const j of [-1, 1]) line(dark, 31 + 13 * j, y + 22, 31 + 6 * j, y + 44)
      d('#793b43', 23, y + 43, 17, 10)
      d(fire, 25, y + 45, 13, 3)
    }
  }
}
