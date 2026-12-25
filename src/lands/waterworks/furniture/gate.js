import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { at } from '../../kit/place.js'
import { brass, iron } from '../pieces/metal.js'

// The East Gate: where one paid, waited, and hung up what was wet. Over the fire somebody is bathing in stones.
const R = Math.round
const wood = { dark: '#472a3c', body: '#6d3945', light: '#9f514b', rim: '#ed965b' }

// A round picture of small stones: a face up to its chin in water, and the newt as its frame.
const stone = 3
const half = 16
const size = (2 * half + 1) * stone
/** Which stone belongs to a place: a name of `inks`, or null outside. `lid` 0 shut to 2 open. */
function laid(u, v, lid) {
  const r = Math.hypot(u, v)
  if (r > half + 0.3) return null
  const a = Math.atan2(v, u)
  if (r > half - 0.9) return 'line'
  if (r > half - 4.3) {
    // It lies all the way round and nearly has its own tail in its mouth, above on the left.
    const along = (a + 2.2 + 2 * Math.PI) % (2 * Math.PI)
    const thick = along < 0.55 ? 1.7 : 1.5 - Math.max(0, along - 3.6) * 0.5
    const off = Math.abs(r - half + 2.6)
    if (along < 0.2 && off < 0.6) return 'eye'
    if (thick > 0 && off < thick) return r > half - 2.6 ? 'newt' : 'belly'
    return 'ground'
  }
  // Water, with one line of foam that her chin breaks.
  const level = 5 + (Math.abs(u) > 6 ? R(Math.sin(u * 0.9)) : 0)
  if (v === level) return 'foam'
  if (v > level) return (u + v * 2) % 7 === 0 ? 'glint' : v > 9 ? 'deep' : 'water'
  const [x, y] = [Math.abs(u) / 6, (v + 1) / 7.5]
  if (x * x + y * y < 1) {
    if (v < -4) return (u + 20) % 4 === 0 ? 'stripe' : 'cap'
    if (v === -4) return 'band'
    if (Math.abs(u) > 1 && Math.abs(u) < 5) {
      if (v === -1) return lid > 1 && Math.abs(u) === 3 ? 'pupil' : lid > 0.5 ? 'white' : 'skin'
      if (v === 0) return lid > 0.5 ? 'shade' : 'line'
    }
    if (v === 3 && Math.abs(u) < 2) return 'lips'
    if (Math.abs(u) === 4 && v === 2) return 'cheek'
    return u > 3 ? 'shade' : 'skin'
  }
  return (u * 3 + v * 5) % 11 === 0 ? 'star' : 'ground'
}
const inks = {
  line: '#2a1d3a', ground: '#4a3d6b', star: '#6b5a90', newt: '#4f9c92', belly: '#c57351', eye: '#fff3bb',
  foam: '#e6eee6', water: '#3d7f9a', glint: '#7fd0cf', deep: '#28597a', cap: '#c4545c', stripe: '#f0c9a0',
  band: '#8a3f4c', skin: '#eac3a0', shade: '#c4937f', white: '#fff3e6', pupil: '#2a1d3a', lips: '#a45658',
  cheek: '#d98a7c',
} // prettier-ignore

const faces = []
function medallion(lid) {
  if (faces[lid]) return faces[lid]
  const image = canvas(size + 8, size + 8)
  const { d, disk } = brush(image.getContext('2d'))
  const m = (size + 8) / 2
  disk(ink, m, m, m - 1)
  disk(brass.light, m, m, m - 2)
  d(brass.rim, m - 14, 2, 28, 1)
  disk('#241a34', m, m, m - 5)
  for (let v = -half; v <= half; v++)
    for (let u = -half; u <= half; u++) {
      const name = laid(u, v, lid)
      // A few have fallen out; the rest is not quite even.
      const luck = speck(u, v, 8)
      if (!name || luck < 0.018) continue
      const [x, y] = [m + u * stone - 1, m + v * stone - 1]
      d(inks[name], x, y, stone, stone)
      if (luck > 0.7) d('#ffffff30', x, y, stone - 1, 1)
      if (luck < 0.3) d('#11172f30', x, y, stone, stone)
      d('#11172f55', x + stone - 1, y, 1, stone)
      d('#11172f55', x, y + stone - 1, stone - 1, 1)
    }
  return (faces[lid] = image)
}

const mosaic = {
  layer: -5,
  start(it) {
    it.lid = it.sat = 0
    it.seen = false
  },
  // Its eyes are shut. Whoever has sat before it for a while finds them open, but never sees them open: only while
  // she looks the other way.
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 90 && Math.abs(h.y - it.y) < 130
    it.sat = near && w.quiet === 1 ? it.sat + dt : 0
    if (it.sat > 7) it.seen = true
    const away = (it.x - h.x) * h.dir < 0 || Math.abs(h.x - it.x) > 300
    if (it.seen && !near && away && w.quiet < 1) it.lid = 2
    if (Math.abs(h.x - it.x) > 700) {
      it.lid = 0
      it.seen = false
    }
  },
  paint(it, b) {
    const image = medallion(it.lid)
    b.ctx.drawImage(image, R(it.x - image.width / 2), R(it.y - image.height))
  },
}

const bench = decor({
  w: 52,
  h: 30,
  paint({ d }, w, h) {
    d(ink, 2, 0, w - 4, 7)
    d(wood.light, 3, 1, w - 6, 5)
    d(wood.rim, 3, 1, w - 6, 1)
    d(ink, 0, h - 16, w, 6)
    d(wood.light, 1, h - 15, w - 2, 4)
    d(wood.rim, 1, h - 15, w - 2, 1)
    for (const x of [5, w - 9]) {
      d(ink, x, 6, 5, h - 6)
      d(iron.light, x + 1, 6, 3, h - 7)
      d(iron.rim, x + 1, 6, 1, h - 7)
    }
    // A newspaper somebody has folded into a boat.
    d(ink, 16, h - 21, 16, 6)
    d('#dfe3d0', 17, h - 20, 14, 4)
    d('#dfe3d0', 21, h - 24, 6, 5)
    d('#8fa3a8', 19, h - 18, 9, 1)
  },
})

// Wet things: an oilskin that still drips, two umbrellas, and a drip tray.
const rack = decor({
  w: 60,
  h: 52,
  paint({ d }, w, h) {
    d(ink, 1, 0, w - 2, 5)
    d(brass.light, 2, 1, w - 4, 3)
    d(brass.rim, 2, 1, w - 4, 1)
    for (const x of [2, w - 5]) {
      d(ink, x - 1, 3, 5, h - 3)
      d(brass.light, x, 3, 3, h - 4)
    }
    for (let v = 0; v < 33; v++) {
      const u = 6 + v * 0.1
      d(ink, 21 - u, 6 + v, 2 * u + 1, 1)
      d('#c98446', 22 - u, 6 + v, 2 * u - 1, 1)
      d('#ffcc87', 23 - u, 6 + v, 2, 1)
    }
    d('#8a5a3a', 21, 14, 1, 25)
    d('#8a5a3a', 15, 24, 5, 1)
    for (const [x, tone, light] of /** @type {any[]} */ ([
      [36, '#2f6f70', '#79b8a8'],
      [47, '#8a3f5a', '#c4848c'],
    ])) {
      d(ink, x, 3, 2, 40)
      for (let v = 0; v < 26; v++) {
        const u = 3 - v / 10
        d(ink, x - u, 10 + v, 2 * u + 2, 1)
        d(tone, x - u + 1, 10 + v, 2 * u, 1)
        d(light, x - u + 1, 10 + v, 1, 1)
      }
    }
    d(ink, 0, h - 5, w, 5)
    d(iron.light, 1, h - 4, w - 2, 3)
    d('#5fb7c6', 8, h - 4, w - 20, 1)
  },
})

// Gumboots in pairs, on the last dry tile. The third pair waits for its other half.
const boots = decor({
  w: 60,
  h: 20,
  paint({ d }, w, h) {
    const boot = (x, tone, light, high) => {
      d(ink, x - 1, h - high - 1, 8, high + 1)
      d(ink, x - 1, h - 7, 12, 7)
      d(tone, x, h - high, 6, high - 1)
      d(tone, x, h - 6, 10, 5)
      d(light, x, h - high, 6, 2)
      d(light, x + 1, h - high, 1, high - 2)
      d('#dfe3d0', x, h - 2, 10, 1)
    }
    boot(2, '#4f7a5a', '#8fc09a', 18)
    boot(10, '#4f7a5a', '#8fc09a', 18)
    boot(24, '#a45658', '#d98a7c', 13)
    boot(32, '#a45658', '#d98a7c', 13)
    boot(47, '#c98446', '#ffcc87', 16)
  },
})

/** The figures of its counter, three by five pixels each. */
const rows = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
} // prettier-ignore
const [post, arm] = [22, 40]
// One arm, a counter, and a click for everybody who goes through. After 404 it begins again.
const turnstile = {
  layer: -2,
  start(it) {
    it.count = 398
    it.turn = 1
    it.side = 0
  },
  step(it, w, dt) {
    const h = w.hero
    it.turn = Math.min(1, it.turn + dt * 2.4)
    const side = Math.abs(h.y - it.y) < 30 && Math.abs(h.x - it.x) < 60 ? Math.sign(h.x - it.x) : 0
    if (side && it.side && side !== it.side) {
      it.count = it.count >= 404 ? 1 : it.count + 1
      it.turn = 0
      w.noise(it.count === 1 ? 'clank' : 'ratchet', it.x, it.y - 24, { soft: true })
    }
    it.side = side
  },
  paint(it, { d, disk }) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 11, y - arm, post, arm)
    d(iron.body, x - 10, y - arm + 1, post - 2, arm - 1)
    d(iron.light, x - 10, y - arm + 1, 4, arm - 1)
    d(iron.rim, x - 10, y - arm + 1, 1, arm - 1)
    d(ink, x - 13, y - arm - 3, post + 4, 6)
    d(brass.light, x - 12, y - arm - 2, post + 2, 4)
    d(brass.rim, x - 12, y - arm - 2, post + 2, 1)
    d(ink, x - 9, y - 33, 18, 9)
    const text = String(it.count).padStart(3, '0')
    for (let n = 0; n < 3; n++) {
      d('#dfe3d0', x - 8 + n * 6, y - 32, 5, 7)
      const bits = rows[text[n]]
      for (let k = 0; k < 15; k++)
        if (bits[k] === '1') d(ink, x - 7 + n * 6 + (k % 3), y - 31 + R((k - (k % 3)) / 3))
    }
    // Three arms on a hub, seen a little from above.
    const a = it.turn * it.turn * (3 - 2 * it.turn) * 2.094
    for (let n = 0; n < 3; n++) {
      const s = Math.sin(a + n * 2.094)
      const c = Math.cos(a + n * 2.094)
      const long = R(16 * Math.abs(s)) + 2
      d(ink, s > 0 ? x : x - long, y - 20 + R(4 * c) - 1, long, 5)
      d(c > 0 ? brass.rim : brass.light, s > 0 ? x : x - long, y - 20 + R(4 * c), long - 1, 3)
    }
    disk(ink, x, y - 18, 5)
    disk(brass.rim, x, y - 18, 3)
    disk(brass.dark, x, y - 18, 1)
  },
}

export const gate = [
  at(181, 32, { kind: mosaic, id: 'bather', w: size + 8, h: size + 8, free: true, dx: 10, dy: -2 }),
  at(175, 35, { kind: bench, w: 52, h: 30 }),
  at(170, 34, { kind: rack, w: 60, h: 52 }),
  at(197, 35, { kind: boots, w: 60, h: 20 }),
  at(163, 35, { kind: turnstile, id: 'turnstile', w: 26, h: 44 }),
]
