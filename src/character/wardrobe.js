import { cells, stamp, trace, K, W } from './cells.js'
import { clamp } from './limbs.js'

// What a land may dress her in, over every pose she has (see stances.js). Nothing of her own is drawn
// anew: each garment hangs from her neck and hips, wherever the pose has them, and goes on in layers
// between hers.

// No cloth reaches below this row.
const floor = 36
/** @returns {[number, number]} */
const unit = ([x0, y0], [x1, y1]) => {
  const far = Math.hypot(x1 - x0, y1 - y0) || 1
  return [(x1 - x0) / far, (y1 - y0) / far]
}
/** @returns {[number, number]} */
const along = ([x, y], [u, v], far) => [x + u * far, y + v * far]
/** @type {(list: Point[]) => Point} */
const halfway = (list) => {
  const mean = (n) => list.reduce((sum, one) => sum + one[n], 0) / list.length
  return [mean(0), mean(1)]
}

/** @typedef {[number, number]} Point */

/**
 * Neck, hips and hem of whatever she is doing.
 * @returns {[Point, Point, Point]}
 */
function spineOf({ crownAt = [0, 0], legs, trunk, low = 0, sway = 0, hem = 0 }, long) {
  const [dx, dy] = crownAt
  const flat = trunk === 'flat'
  /** @type {Point} */
  const neck = [dx + (flat ? 17 : 11.5), dy + (flat ? 17 : 21) - low]
  /** @type {Point} */
  const hips = legs.length ? halfway(legs.map((leg) => leg.path[0])) : [dx + 10, dy + 28]
  /** @type {Point} */
  const knees = legs.length ? halfway(legs.map((leg) => leg.path[1])) : [dx + 10, dy + 34]
  // On her way the hem trails behind. On the run it flaps, and is high enough to show her boots.
  const flap = clamp(sway * 0.6 + hem, -3, 4)
  const [x, y] = along(hips, unit(hips, knees), long - Math.min(2, Math.max(0, hem)))
  return [neck, hips, [x + flap, y]]
}

/** Cloth around a spine, wider towards its hem, where it is cut off straight. */
function drape(put, [neck, hips, hem], [narrow, waist, wide], color) {
  const cloth = new Set()
  const sweep = (from, to, a, b) => {
    const steps = 24
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const [x, y] = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u]
      const r = a + (b - a) * u
      for (let v = Math.ceil(y - r); v <= y + r; v++)
        for (let h = Math.ceil(x - r); h <= x + r; h++)
          if ((h - x) ** 2 + (v - y) ** 2 <= r * r) cloth.add(h + ',' + v)
    }
  }
  sweep(neck, hips, narrow, waist)
  sweep(hips, hem, waist, wide)
  const down = unit(hips, hem)
  const inside = (x, y) =>
    y <= floor &&
    cloth.has(x + ',' + y) &&
    ((x - hem[0]) * down[0] + (y - hem[1]) * down[1] <= 0.5 ||
      (x - hips[0]) * down[0] + (y - hips[1]) * down[1] <= 0)
  for (const key of cloth) {
    const [x, y] = key.split(',').map(Number)
    if (!inside(x, y)) continue
    const edge = ![
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ].every(([u, v]) => inside(u, v))
    put(x, y, edge ? K : color)
  }
  return inside
}

// A seam from her neck to the hem, a little towards where she looks.
const seam = (put, [neck, hips, hem], inside, color, gap = 1) => {
  const cut = [neck, hips, hem].map(([x, y]) => [Math.round(x - 2), Math.round(y)])
  let n = 0
  trace([cut[1], cut[2]], (x, y) => {
    if (x === undefined || !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y + 1)) return
    if (n++ % 4 === 0 && y % gap === 0) put(x, y, color)
  })
}

const hood = cells([
  '..............KKKK......',
  '...........KKKKKKKK.....',
  '........KKKKKKKKKKKK....',
  '......KKKKKKKKKKKKKKK...',
  '....KKKKKKKKKKKKKKKKKK..',
  '...KKKKKKKKKKKKKKKKKKKK.',
  '..KKKKKKKKKKKKKKKKKKKKK.',
  '..KKKKK........KKKKKKKK.',
  '.KKKKK..........KKKKKKKK',
  '.KKKK............KKKKKKK',
  '.KKKK............KKKKKKK',
  '.KKKK............KKKKKKK',
  '.KKKK............KKKKKKK',
  '.KKKK............KKKKKKK',
  '.KKKK............KKKKKKK',
  '.KKKK............KKKKKKK',
  '.KKKK............KKKKKKK',
  '.KKKKK..........KKKKKKKK',
  '.KKKKKK........KKKKKKKKK',
  '.KKKKKKKK....KKKKKKKKKKK',
  '..KKKKKKKKKKKKKKKKKKKKKK',
  '...KKKKKKKKKKKKKKKKKKKK.',
  '....KKKKKKKKKKKKKKKKKK..',
])
const hat = cells([
  '......KKKKKKKKKK......',
  '.....KKKKKKKKKKKK.....',
  '.....KKKKKKKKKKKK.....',
  '.....KKKKKKKKKKKK.....',
  '.....KWWWWWWWWWWK.....',
  '.KKKKKKKKKKKKKKKKKKKK.',
  'KKKKKKKKKKKKKKKKKKKKKK',
  '.WWWWWWWWWWWWWWWWWWWW.',
])
const collar = cells([
  'WWW..............WWW',
  'WKKW............WKKW',
  'WKKKW..........WKKKW',
  'WKKKKW........WKKKKW',
  'WKKKKKW......WKKKKKW',
  'WKKKKKKWWWWWWKKKKKKW',
  '.WKKKKKKKKKKKKKKKKW.',
  '..WWWWWWWWWWWWWWWW..',
])

const lead = {
  flat: cells(['.KKKKK', '.KWWWK', 'KKKKKK', 'KWKKKK', 'KKKKKK']),
  back: cells(['.KKKK', 'KKWWK', 'KKKWK', 'KKKWK', 'KWKKK', 'KKKKK']),
  ahead: cells(['KKKK.', 'KWWKK', 'KWKKK', 'KWKKK', 'KKKWK', 'KKKKK']),
}
const soles = { flat: [-2, -1], back: [0, -3], ahead: [-3, -3] }
const turned = { toe: 'flat', down: 'flat' }

/**
 * What hangs on her. Every part draws one layer: `body` over her clothes, `crown` over her head,
 * `boot` instead of a boot. `sleeve` is the colour of her arms in it.
 */
const wardrobe = {
  cloak: {
    body(put, pose) {
      const spine = spineOf(pose, 5)
      const inside = drape(put, spine, [4.5, 6.5, 8.5], K)
      seam(put, spine, inside, W)
    },
    crown: (put, { crownAt: [x, y] }) => stamp(put, hood, x - 2, y - 2),
  },
  // As dark as her hair, with a pale edge wherever cloth lies on cloth.
  coat: {
    body(put, pose) {
      const spine = spineOf(pose, 5.5)
      const inside = drape(put, spine, [5.5, 7.5, 9], K)
      seam(put, spine, inside, W, 3)
    },
    crown(put, { crownAt: [x, y], low = 0 }) {
      // Low on the ground it folds down, clear of her eyes.
      const folded = Math.min(3, low)
      stamp(put, collar.slice(folded), x, y + 14 + folded - low)
      stamp(put, hat, x, y - 3)
    },
  },
  boots: {
    boot(put, kind, [x, y]) {
      const shape = turned[kind] ?? kind
      stamp(put, lead[shape], x + soles[shape][0], y + soles[shape][1])
    },
  },
}

/** What a land may set `h.wears` to. */
export const garments = Object.keys(wardrobe)
export const garment = (name) => (name ? wardrobe[name] : undefined) ?? {}
