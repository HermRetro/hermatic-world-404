import { speck } from '../../kit/paint/raster.js'
import { flame } from '../../kit/parts/fire/flames.js'
import { indoors, surface } from '../fog.js'
import { lampLit } from '../fold.js'
import { grass } from './colours.js'

// What a very small animal sees that creeps through the grass on a hill: blades as tall as trees, and whatever
// else is there, from below.
const R = Math.round
const S = Math.sin
const mod = (a, n) => ((a % n) + n) % n
const size = 16

/** The pixels of a round pane as rows, so that nothing is cut in half. */
function pane(ctx, x, y, r) {
  ctx.beginPath()
  for (let v = -r; v <= r; v++) {
    const half = R(Math.sqrt(r * r - v * v))
    ctx.rect(x - half, y + v, 2 * half + 1, 1)
  }
  ctx.clip()
}

const skies = {
  fog: ['#8ea3bd', '#7f95b4', '#7288a9', '#62769a', '#506289'],
  evening: ['#1c2440', '#3a4470', '#7d7a9c', '#cf9f8a', '#e9b98c'],
  room: ['#2b1c33', '#3c2539', '#472c3d', '#5c3340', '#6b3f43'],
  tea: ['#ffcc87', '#ed965b', '#c57351', '#9f514b', '#5c2f3f'],
}

function sky({ d }, x, y, r, tones) {
  for (const [n, tone] of tones.entries()) d(tone, x - r, y - r + R((2 * r * n) / 5), 2 * r + 1, 2 * r)
}

/** Blades in two rows, the nearer ones darker. They go by as it creeps. */
function blades({ d }, x, y, r, along, t, tones, many = 7) {
  for (const row of [0, 1]) {
    const wide = (2 * r + 30) / many
    for (let n = -1; n <= many; n++) {
      const shift = along * (row ? 3 : 1.4)
      const own = n + Math.floor(shift / wide)
      const u = x - r - 10 + n * wide + wide - mod(shift, wide)
      const tall = r * (1.1 + 0.8 * speck(own, row, 7)) * (row ? 1 : 1.25)
      const lean = (speck(own, row, 9) - 0.5) * r * 0.7 + 2 * S(t * 0.8 + own)
      const foot = y + r + 2
      for (let v = 0; v < tall; v++) {
        const k = v / tall
        const thick = Math.max(1, R((row ? 0.17 : 0.1) * r * (1 - k * k)))
        const at = R(u + lean * k * k)
        d(tones[row], at, foot - v, thick, 1)
        if (row && thick > 2) d(tones[2], at, foot - v, 1, 1)
      }
    }
  }
}

function boots({ d }, x, y, r) {
  for (const side of [-1, 1]) {
    const u = x + side * R(r * 0.48)
    const wide = R(r * 0.34)
    d('#ffffff', u - wide - 1, y - r, 2 * wide + 2, 2 * r)
    d('#000000', u - wide, y - r, 2 * wide, 2 * r)
    d('#ffffff', u - wide - R(r * 0.3), y + R(r * 0.3), R(r * 0.35), r)
    d('#000000', u - wide - R(r * 0.3) + 1, y + R(r * 0.3) + 1, R(r * 0.4), r)
    d('#ffffff', u - wide + 2, y - R(r * 0.4), 2, R(r * 0.7))
  }
}

/** Where the snail is, as one word and a few numbers. */
export function outlook(land, w, snail) {
  const h = w.hero
  if (land.kept.hill === 7) return 'tea'
  if (w.carried === snail) return 'hair'
  if (indoors(snail) || snail.y > land.top + 30 * size)
    return Math.abs(h.x - snail.x) < 70 && Math.abs(h.y - snail.y) < 30 ? 'boots' : 'room'
  if (snail.y < surface) return 'crown'
  return w.lit(snail.x, snail.y - 6, true) > 0.3 ? 'fire' : 'grass'
}

/**
 * Its view in a round pane. `curious` 0 to 1 is how far one of its own eyes has come round to see who is
 * looking.
 */
export function smallView(b, { land, w, snail }, x, y, r, t, curious = 0) {
  const { ctx } = b
  const what = outlook(land, w, snail)
  ctx.save()
  pane(ctx, x, y, r)
  const time = w.reduced ? 0 : t
  const tones = {
    tea: skies.tea,
    crown: skies.evening,
    room: skies.room,
    boots: skies.room,
    hair: skies.room,
  }
  sky(b, x, y, r, tones[what] ?? skies.fog)
  if (what === 'tea') for (let n = 0; n < 5; n++) bubble(b, x, y, r, time, n)
  if (what === 'crown') crown(b, x, y, r, time)
  if (what === 'fire') {
    b.disk('#c57351', x, y + R(r * 0.4), R(r * 0.95))
    b.disk('#ed965b', x, y + R(r * 0.5), R(r * 0.7))
    flame(b, x, y + r, r / 9, time)
  }
  if (what === 'boots') boots(b, x, y, r)
  if (what === 'hair') {
    b.disk('#ffffff', x, y + r, R(r * 0.95), R(r * 0.72))
    b.disk('#000000', x, y + r, R(r * 0.9), R(r * 0.66))
    // It looks out of the window as well.
    b.disk('#11172f', x, y - R(r * 0.35), R(r * 0.3))
    b.disk('#8ea3bd', x, y - R(r * 0.35), R(r * 0.22))
  }
  if (what === 'grass') {
    const lamp = land.left + 146.5 * size - snail.x
    if (lampLit(w) && Math.abs(lamp) < 12 * size) {
      const u = x + R((lamp / (12 * size)) * r * 1.2)
      for (const [n, tone] of ['#a98a94', '#ed965b', '#ffcc87', '#fff3bb'].entries())
        b.disk(tone, u, y - R(r * 0.55), R(r * (0.5 - n * 0.11)))
    }
  }
  if (what === 'grass' || what === 'fire')
    blades(b, x, y, r, snail.x, time, [grass[2], grass[1], grass[4]])
  if (curious > 0) eyeOf(b, x, y, r, curious)
  ctx.restore()
}

function bubble({ d }, x, y, r, t, n) {
  const u = (t * 0.25 + n / 5) % 1
  const at = x + R((speck(n, 3, 5) - 0.5) * 1.5 * r + 2 * S(t * 2 + n))
  d('#fff3bb', at, y + r - R(2 * r * u), Math.max(1, R(r / 9)), Math.max(1, R(r / 9)))
}

/** Down there is a sea, and hills stand in it as far as one can see. */
function crown(b, x, y, r, t) {
  for (const [n, u] of [-0.7, -0.1, 0.35, 0.62].entries()) {
    const tall = r * (0.62 - n * 0.13)
    for (let k = -tall; k <= tall; k++) {
      const high = R((tall * (1 + Math.cos((k * Math.PI) / tall))) / 2)
      b.d('#3d4b74', x + R(u * r) + R(k), y + R(r * 0.3) - high, 1, high)
    }
    b.d('#ffcc87', x + R(u * r) + 1, y + R(r * 0.3) - R(tall) - 2, 2, 2)
  }
  for (let v = R(r * 0.25); v <= r; v++) {
    const wave = R(3 * S(v * 0.9 + t * 0.6))
    b.d(v % 5 ? '#7d8daf' : '#a9b7cc', x - r + wave, y + v, 2 * r, 1)
  }
}

/** One eye on its stalk, bent all the way round. */
function eyeOf(b, x, y, r, u) {
  const reach = R(r * 0.95 * u)
  const [ex, ey] = [x + r - reach, y - R(r * 0.1) - R(4 * S(u * Math.PI))]
  const thick = Math.max(2, R(r * 0.16))
  for (let k = 0; k < reach; k++)
    b.d(k % 6 ? '#a98a94' : '#8a7088', ex + k, ey + R((k * k) / (r * 2.2)) - (thick >> 1), 1, thick)
  b.disk('#2f1b3c', ex, ey, R(r * 0.3) + 1)
  b.disk('#fff3bb', ex, ey, R(r * 0.3))
  b.disk('#1b1430', ex + R(r * 0.05), ey + R(r * 0.05), Math.max(1, R(r * 0.14)))
  b.d('#ffffff', ex - R(r * 0.06), ey - R(r * 0.08), Math.max(1, R(r * 0.06)), Math.max(1, R(r * 0.06)))
}
