import { cellar } from '../expansions/cellars.js'
import { drift } from '../../lands/kit/paint/raster.js'
import { gallerySteps } from '../gallery.js'
import { paint, wheel, note, bag, crate, lineOf } from '../life/craft.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
const { round, sin } = Math

// The planked ceiling is the drop entrance. A freight winch and the last
// few surviving parts of the building lead out on opposite sides.
export function passages(s, branch) {
  const t = s.town
  if (!t) return
  const start = s.left + t.start
  function cut(name, profile, exit, steps) {
    const w = branch(
      s,
      name,
      profile.map(([x, y]) => [start + x, t.base + y]),
      s.floor,
      'winch',
      null,
      true,
    )
    w.understreet = true
    t.below = w
    gallerySteps(
      w,
      t.start + exit,
      steps.map(([a, z, y]) => [t.start + a, t.start + z, y]),
    )
  }
  if (t.extension?.hollow) {
    const [name, exit, profile] = t.extension.hollow
    cut(name, profile, exit, [
      [exit - 95, exit - 42, 46],
      [exit - 177, exit - 125, 92],
      [exit - 262, exit - 212, 138],
    ])
    return
  }
  switch (s.id) {
    case 'harbour':
      cut(
        'Undelivered',
        [
          [417, 150],
          [516, 150],
          [650, 196],
          [778, 243],
          [1150, 242],
        ],
        1051,
        [
          [958, 1016, 47],
          [876, 927, 93],
          [788, 842, 136],
        ],
      )
      break
    case 'burrows':
      cut(
        'The Mother Bed',
        [
          [562, 309],
          [717, 309],
          [866, 420],
          [1187, 420],
        ],
        1137,
        [
          [1043, 1098, 46],
          [962, 1011, 89],
          [878, 928, 133],
        ],
      )
      break
    case 'drowned':
      cut(
        'Low Street',
        [
          [334, 176],
          [414, 176],
          [533, 247],
          [947, 245],
        ],
        799,
        [
          [710, 758, 48],
          [626, 683, 94],
          [540, 597, 139],
        ],
      )
      break
    case 'amber':
      cut(
        'Badger Drain',
        [
          [551, 203],
          [662, 203],
          [841, 203],
          [1035, 179],
        ],
        874,
        [
          [777, 834, 48],
          [699, 750, 96],
          [618, 668, 141],
        ],
      )
      break
  }
}

export function* undercity(b, p, w, move) {
  const c = paint(p)
  const { left, right } = w
  const { d, disk, line } = b
  const floor = (x) => round(w.surface(x))
  const roof = (x) => round(w.support.surface(x))
  const id = w.site.id
  const light = blend(c.light, c.shade, 0.5)
  const wall = blend(c.ink, c.iron, 0.39)
  const rock = blend(wall, c.shade, 0.32)
  const seam = blend(wall, c.wood, 0.25)
  const bed = blend(c.pine, c.ink, 0.46)
  for (let x = left; x <= right; x++) {
    if (x % 96 === 0) yield
    const high = roof(x),
      low = floor(x)
    d(wall, x, high, 1, low - high + 5)
    const t = absRib(x - left)
    d(c.dark, x, high, 1, 15 + t * 19)
    d(c.ink, x, low - 7, 1, 9)
    if (id === 'drowned') {
      d(c.iron, x, low - 26, 1, 23)
      if (x % 19 === 0) d(c.steel + '66', x, low - 22, 12)
    }
    if (id === 'amber' || id === 'burrows') {
      const wave = drift(x * 0.013, 0, p.seed)
      const h = round(11 + 8 * t + 10 * drift(x * 0.06, 7, p.seed))
      const height = round((low - high) * (0.53 + 0.25 * wave))
      d(rock, x, low - height, 1, height)
      d(seam, x, low - height, 1, 3 + round(t * 5))
      d(bed, x, low - h - 7, 1, h + 7)
      if (x % 5 === 0) d(c.pine, x, low - h - 9, 1, 6)
    }
  }
  if (w.site.town.extension) return cellar(b, c, w, roof, floor, move)
  for (let a = left + 79; a < right - 69; a += 120) {
    yield
    const v = floor(a),
      u = roof(a)
    if (id === 'harbour') {
      d(c.ink, a - 4, u, 9, v - u)
      d(c.shade, a - 2, u, 4, v - u)
      line(c.ink, a, u + 76, a + 54, u + 19, 6)
      line(c.wood, a, u + 76, a + 54, u + 19, 2)
      if (a > left + 100 && a < left + 380) {
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 3; k++) {
            const x = a + 14 + j * 29,
              y = v - 106 + k * 22
            d(c.ink, x, y, 28, 21)
            d(c.shade, x + 2, y + 2, 23, 16)
            if ((k + j) % 3 === 1) note(b, c, x + 14, y + 12)
          }
      }
    } else if (id === 'drowned') {
      const r = 39 + (a % 7)
      for (let i = -r; i <= r; i++) {
        const h = round(Math.sqrt(r * r - i * i))
        d(c.iron, a + i, v - 79 - h, 1, 80 + h)
        if (Math.abs(i) < r - 8) d(c.ink, a + i, v - 68 - h, 1, 67 + h)
      }
      d(c.steel, a - r - 4, v - 74, r * 2 + 8, 3)
      for (let j = 0; j < 5; j++) d(c.steel + '60', a - r + j * 13, v - 19 + j * 4, 29)
    } else {
      const reach = id === 'amber' ? 43 : 65
      if (id === 'burrows') {
        const bulb = a + 9
        d(c.ink, bulb - 1, u, 3, reach + 16)
        disk(c.ink, bulb, u + reach + 18, 12, 16)
        disk(c.pine, bulb, u + reach + 19, 10, 14)
        disk(c.sage, bulb, u + reach + 22, 8, 10)
        disk(c.light, bulb, u + reach + 24, 4, 7)
        move((pen, t) => halo(pen.ctx, bulb, u + reach + 24, 37 + 6 * sin(t + a), c.light))
      }
      for (let j = -4; j <= 4; j++) {
        const x = a + 10 * j,
          y = u + reach + round(23 * sin(j + a))
        line(c.shade, a, u, x, y, 3)
        if (id === 'burrows') {
          disk(j % 2 ? c.pine : bed, x, y, 5, 8)
          disk(c.sage, x - 1, y - 3, 2, 3)
        }
      }
    }
    if ((a - left - 79) % 240 === 0) {
      d(c.ink, a + 16, u, 2, 51)
      d(c.wood, a + 11, u + 46, 12, 14)
      d(light, a + 13, u + 48, 8, 9)
      halo(b.ctx, a + 17, u + 48, 47, c.light)
    }
  }
  const x = left + 145,
    y = floor(x)
  if (id === 'harbour') {
    crate(b, c, x - 5, y, 38, 30)
    note(b, c, x + 15, y - 37)
    lineOf(b, c.wood, x - 48, y - 32, x + 67, y - 25, 16, 3)
    move((b, t) => {
      const f = (t * 0.22) % 1
      const u = round(x + 47 + 8 * sin(t * 2))
      b.d(c.ice, u, y - 112 + f * 96, 8, 4)
      b.d(c.cloth, u + 1, y - 113 + f * 96, 6)
    })
  } else if (id === 'amber') {
    for (let i = 0; i < 3; i++) bag(b, c, x + i * 20, floor(x + i * 20), 9)
  } else if (id === 'drowned') {
    move((b, t) => wheel(b, c, x, y - 55, 28, t * 0.11))
  }
  if (id !== 'harbour')
    move((b, t) => {
      for (let j = 0; j < 19; j++) {
        const u = left + 40 + ((j * 97) % (right - left - 80))
        const v = floor(u) - 12 - ((t * 10 + 29 * j) % 78)
        b.disk(id === 'drowned' ? c.ice + '75' : c.sage, u + sin(t + j) * 3, v, 1)
      }
    })
}
function absRib(x) {
  return Math.abs(sin(x * 0.028)) ** 4
}
