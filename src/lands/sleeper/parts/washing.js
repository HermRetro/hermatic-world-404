import { ink, peach } from '../../../art/brush.js'
import { ring } from '../../kit/ring.js'
import { speck } from '../../kit/paint/raster.js'
import { rains } from './rain.js'

// The washing of Upper Lane. A pipe runs over the line from the house to the pole, so it has never been dry.
// The line is tied to the letterbox, and as long as the sheets are wet it holds the box down.
const size = 16
/** The time the sheets need once no rain falls on them, and the time to be soaked again. */
const dries = 20
const soaks = 3
const each = 0.75
const sheets = [
  { at: 0.17, w: 24, h: 40, tone: ['#fff6dc', '#b9aec6'], edge: '#cf6d62' },
  { at: 0.46, w: 20, h: 34, tone: ['#ffe2a8', '#ad93a6'], edge: '#fff6dc' },
  { at: 0.75, w: 25, h: 37, tone: ['#fff6dc', '#b9aec6'], edge: '#5d8fa8' },
]
const R = Math.round

const mix = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map((n) => {
      const [u, v] = [a, b].map((tone) => parseInt(tone.slice(n, n + 2), 16))
      return R(u + (v - u) * k)
        .toString(16)
        .padStart(2, '0')
    })
    .join('')

/** Whether the line still holds the box down. */
export const heavy = (land, w) => !w.on(land, 'aired')

/** How wet the sheets are, from 1 to 0; null when they have been taken in. */
export const damp = (land) => land.things.find((it) => it.name === 'washing')?.damp ?? null

const kind = {
  always: true,
  layer: 0,
  // Aim at the wet cloth itself. Dry sheets come down on their own.
  toolPoint: (it) => {
    const at=middle(it,0.46)
    return {x:at.x,y:at.y+28}
  },
  acceptsTool: (it) => it.damp>0,
  touchedBy: {
    umbrella(it,w,h) {
      it.wind = h.dir
      it.tug = 1
      // Under the open pipe the water is replaced faster than she can shift it.
      if(!rains(it.land))it.damp=Math.max(0,it.damp-0.38)
      w.noise('cloth',it.x,it.y-72)
      w.puff({x:it.x,y:it.y-65,vx:h.dir*50,vy:30,spread:34,count:7,colors:['#a9d3d8','#c9dcf0']})
    },
  },
  start(it, w) {
    it.box = it.land.things.find((one) => one.name === 'letterbox')
    it.damp = w.on(it.land, 'aired') ? null : 1
    it.taken = it.damp === null ? sheets.length : 0
    it.since = 0
    it.tug = it.wind = 0
  },
  step(it, w, dt) {
    it.tug = Math.max(0, it.tug - dt)
    if (!it.tug)it.wind=0
    if (it.damp === null) return
    if (it.taken || it.damp <= 0) {
      // One after another they come off the pegs and fall into the basket.
      it.since += dt
      if (it.since < each * (it.taken + 1)) return
      it.taken++
      const { x, y } = middle(it, sheets[it.taken - 1].at)
      w.play(it, it.taken - 1, { name: 'peg', sound: 'puff', up: it.y - y, aside: x - it.x, range: 200 })
      if (it.taken < sheets.length) return
      it.damp = null
      w.set(it.land, 'aired', true, true)
      ring(w, it.land, it.x, it.y - 110, { to: 34, lasts: 0.8 })
      return
    }
    it.damp = rains(it.land) ? Math.min(1, it.damp + dt / soaks) : Math.max(0, it.damp - dt / dries)
  },
  paint(it, b, w, t) {
    const { d, line } = b
    const { land } = it
    const [from, to] = ends(it)
    const wet = it.damp ?? 0
    // The pipe on its hooks, from under the eaves to the head of the pole.
    const over = land.top + 23 * size + 6
    d(ink, from.x - 4, over - 1, to.x - from.x + 4, 6)
    d('#4d5a86', from.x - 3, over, to.x - from.x + 2, 4)
    d('#a9b4c4', from.x - 3, over, to.x - from.x + 2, 1)
    for (const x of [from.x + 4, from.x + 86]) d('#c57351', x, over - 2, 3, 8)
    if (rains(land))
      for (let x = from.x + 14; x < to.x - 8; x += 5) {
        const long = land.top + 34 * size - over
        for (let k = 0; k < 2; k++) {
          const v = (t * (190 + 70 * speck(x, 1, 71)) + long * (speck(x, 2, 71) + k / 2)) % long
          if (it.taken < 3 && sheets.some((one) => Math.abs(middle(it, one.at).x - x) < 13) && v > 34)
            continue
          d(k ? '#8fb0d8' : '#c9dcf0', x, over + 5 + v, 1, 6)
        }
      }
    // The line in short pieces, sagging under what hangs on it.
    let last = [from.x, from.y]
    for (let n = 1; n <= 12; n++) {
      const { x, y } = middle(it, n / 12)
      line(ink, last[0], last[1], x, y, 2)
      line('#e8c99a', last[0], last[1], x, y, 1)
      last = [x, y]
    }
    const old = it.damp !== null && it.damp <= 0
    for (const [n, one] of sheets.entries()) {
      const { x, y } = middle(it, one.at)
      if (n >= it.taken) {
        sheet(b, one, R(x), R(y), wet, w.reduced ? 0 : t + n, w.reduced ? 0 : it.tug*(it.wind||1))
        continue
      }
      for (const u of [-one.w / 2 + 3, one.w / 2 - 3]) d(peach, x + u, y - 2, 2, 5)
      if (!old || n !== it.taken - 1) continue
      // On its way down.
      const k = Math.min(1, (it.since - each * (n + 1)) / 0.5)
      if (k < 1) crumpled(b, R(x + (it.x - 4 - x) * k), R(y + (it.y - 14 - y) * k * k), one, 1 - k * 0.5)
    }
    basket(b, R(it.x - 4), R(it.y), it.taken)
  },
}

// From a hook on the house to the collar of the box.
function ends(it) {
  const { land, box } = it
  return [
    { x: land.left + 188 * size, y: land.top + 24 * size + 12 },
    { x: land.left + 194 * size + 3, y: box ? box.lineAt() : land.top + 28 * size },
  ]
}
function middle(it, k) {
  const [from, to] = ends(it)
  const sag = 5 + 15 * (it.damp ?? 0) + (it.taken < 3 ? 3 : 0)
  return { x: R(from.x + (to.x - from.x) * k), y: from.y + (to.y - from.y) * k + sag * 4 * k * (1 - k) }
}

function sheet({ d }, one, x, y, wet, t, gust) {
  const dry = 1 - wet
  const [light, soaked] = one.tone
  const face = mix(light, soaked, wet)
  const fold = mix('#d9c3b8', '#7f7596', wet)
  const long = one.h + R(4 * wet)
  for (let u = 0; u < one.w; u++) {
    // Wet it hangs like a board; the drier it is the more it takes part in the wind.
    const lift = R(dry * 5 * Math.sin(t * 3.1 + u * 0.22) * dry + gust * (u/one.w - 0.5)*12)
    const low = long + lift
    const left = x - (one.w >> 1) + u
    d(ink, left, y - 1, 1, low + 2)
    d((u + R(t * 6 * dry)) % 9 < 3 ? fold : face, left, y, 1, low)
    d(one.edge, left, y + low - 5, 1, 2)
  }
  d(ink, x - (one.w >> 1) - 1, y, 1, long)
  d(ink, x + (one.w >> 1), y, 1, long)
  for (const u of [-one.w / 2 + 3, one.w / 2 - 4]) d(peach, x + u, y - 3, 2, 6)
  if (wet < 0.15) return
  for (const [n, u] of [-one.w / 2 + 2, one.w / 2 - 3].entries()) {
    const k = (t * 0.9 + n * 0.5) % 1
    d('#c9dcf0', x + u, y + long + 2 + R(16 * k * k), 1, 3)
  }
}

function crumpled({ d, disk }, x, y, one, k) {
  disk(ink, x, y, R(11 * k) + 1, R(9 * k) + 1)
  disk(one.tone[0], x, y, R(11 * k), R(9 * k))
  d('#d9c3b8', x - 4, y - 2, 7, 1)
}

function basket({ d, disk }, x, y, full) {
  if (full) {
    disk(ink, x, y - 12, 13, 3 + full * 2)
    disk(sheets[full - 1].tone[0], x, y - 12, 12, 2 + full * 2)
    d('#d9c3b8', x - 7, y - 14, 9, 1)
  }
  d(ink, x - 14, y - 13, 28, 13)
  for (let v = 0; v < 11; v++)
    for (let u = 0; u < 26; u += 2)
      d((u + v * 2) % 6 < 3 ? '#c57351' : '#8a4148', x - 13 + u, y - 12 + v, 2, 1)
  d('#ffcc87', x - 13, y - 13, 26, 1)
}

/** Its square is where the basket stands, below the line. */
export const washing = (more = {}) => ({
  kind,
  id: 'washing',
  era: 'now',
  free: true,
  w: 110,
  h: 170,
  ...more,
})
