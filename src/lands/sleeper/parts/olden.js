import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { air } from '../../kit/tiles.js'
import { pieceAt } from '../line.js'

// The train on its last evening. On the old page it is full to the last seat and stands at its platform, and
// everybody looks at the time, one after another, from the engine to the tail. Until somebody whistles.
// The same people sit in the glass today, whenever the Tunnel makes a mirror of it.
const size = 16
const speed = 240
const starts = 8

/** Whoever has a seat: column of the middle, floor, coat, hat, and which way he looks. */
const seats = [
  [10, 34, 0, 1, 1],
  [22, 28, 3, 0, -1],
  [44, 34, 1, 0, 1],
  [47, 34, 0, 1, -1],
  [57, 34, 2, 2, 1],
  [60, 34, 1, 1, -1],
  [73, 34, 3, 0, 1],
  [92, 34, 1, 2, 1],
  [110, 34, 0, 0, -1],
  [130, 34, 2, 1, 1],
  [170, 34, 3, 2, 1],
  [174, 34, 1, 0, -1],
  [188, 34, 2, 1, 1],
  [209, 34, 0, 2, 1],
  [213, 34, 1, 1, -1],
  [220, 34, 3, 0, 1],
  [225, 34, 2, 1, -1],
  [245, 28, 1, 0, 1],
  [259, 28, 0, 2, 1],
  [272, 28, 2, 0, 1],
  [275, 28, 3, 1, -1],
  [292, 34, 1, 1, 1],
  [306, 34, 0, 0, -1],
  [327, 34, 3, 2, 1],
  [340, 34, 2, 0, -1],
]
const coats = ['#5a5f78', '#7c5f6e', '#48504c', '#8a7a66']

/** One of them, on a bench of his own. `look` 0 to 1 is how far his watch is out of the pocket. */
function traveller({ d, disk }, x, y, coat, hat, way, look, bench = true) {
  const tone = coats[coat]
  if (bench) {
    d(ink, x - 13, y - 17, 27, 4)
    d('#a9a08a', x - 12, y - 16, 25, 1)
    for (const u of [-11, 9]) d(ink, x + u, y - 13, 3, 13)
  }
  // Boots, knees, coat, head.
  d(ink, x + way * 7 - 3, y - 14, 6, 14)
  d(tone, x + way * 7 - 2, y - 13, 4, 10)
  d(ink, x - 7, y - 33, 14, 18)
  d(tone, x - 6, y - 32, 12, 16)
  d('#c9c4ae', x + way * 2 - 1, y - 32, 2, 10)
  d(ink, x - 5, y - 43, 11, 11)
  d('#d8d2ba', x - 4, y - 42, 9, 9)
  d(ink, x + way * 2, y - 39 + Math.round(look), 1, 2)
  if (hat === 0) {
    d(ink, x - 8, y - 44, 17, 3)
    d(tone, x - 4, y - 49, 9, 6)
    d(ink, x - 4, y - 45, 9, 1)
  } else if (hat === 1) {
    disk(ink, x, y - 43, 9, 4)
    d('#c9c4ae', x - 5, y - 46, 10, 2)
  } else {
    d(ink, x - 5, y - 56, 11, 14)
    d(tone, x - 4, y - 55, 9, 11)
    d(ink, x - 8, y - 44, 17, 2)
  }
  if (look <= 0.02) return
  const v = Math.round(y - 22 - 7 * look)
  d(ink, x + way * 4 - 3, v - 1, 7, 6)
  d('#e8e2ca', x + way * 4 - 2, v, 5, 4)
  d(ink, x + way * 4, v + 1, 1, 2)
}

const every = 10
/** From front to tail, one after another, and then all at once they are patient again. */
function glance(n, t, land) {
  const late = land.state.whistled
  if (late !== undefined && t - late > 60) return 0
  const u = (((t - (seats.length - n) * 0.3) % every) + every) % every
  return u < 1.6 ? Math.min(1, u * 4, (1.6 - u) * 4) : 0
}

// ---- windows

const inside = (col) => {
  const [room, c] = [Math.floor(col / 40), col % 40]
  return c > 3 && c < 36 && (room !== 9 || c < 14) && room !== 4
}
const known = new WeakMap()
/** Every square of a page through which one looks out of a carriage. */
function panes(land, name) {
  const page = land.pages.get(name)
  const all = known.get(land) ?? known.set(land, new Map()).get(land)
  const old = all.get(name)
  if (old) return old
  const list = []
  for (let row = 22; row < 34; row++)
    for (let col = 0; col < 400; col++) {
      const saloon = name === 'then' && col >= 164 && col < 196 && row > 21
      if ((inside(col) || saloon) && page.bits[row * page.cols + col] & air) list.push([col, row])
    }
  all.set(name, list)
  return list
}

/** Everything that is painted between two edges is only seen through the glass there. */
function through(ctx, land, name, from, to, paint) {
  ctx.save()
  ctx.beginPath()
  let any = false
  for (const [col, row] of panes(land, name)) {
    const x = land.left + col * size
    if (x + size < from || x > to) continue
    ctx.rect(x, land.top + row * size, size, size)
    any = true
  }
  if (any) {
    ctx.clip()
    paint()
  }
  ctx.restore()
}

// ---- the old page

const gone = (land, t) => {
  const since = land.state.whistled
  if (since === undefined) return 0
  const s = Math.max(0, t - since)
  return s < starts ? (speed * s * s) / (2 * starts) : speed * (s - starts / 2)
}
const end = 6400 + 260

// Behind the glass stands the platform; it ends somewhere, and after it comes the country.
function view({ d, disk, line }, land, from, to, far, t) {
  const foot = land.top + 34 * size
  const past = land.left + end - far
  for (let x = Math.floor(from / 2) * 2; x < to; x += 2) {
    const u = x + far
    d('#e8e2ca', x, land.top + 21 * size, 2, 14 * size)
    const hills = foot - 40 - 34 * drift((x + far * 0.3) * 0.011, 4, 41)
    d('#b9b49a', x, hills, 2, 160)
    const wood = foot - 20 - 26 * drift(u * 0.02, 6, 42) - 12 * speck(Math.floor(u / 6), 1, 43)
    if (x > past) d('#6d7468', x, wood, 2, 160)
  }
  for (let n = Math.floor((from + far) / 170); n * 170 - far < to + 40; n++) {
    const x = n * 170 - far
    if (x > past) {
      d('#3d3f3a', x, land.top + 21 * size, 4, 14 * size)
      continue
    }
    // Lamps, and those who have come to see the others off.
    d('#3d3f3a', x, foot - 74, 3, 74)
    disk('#fff9e0', x + 1, foot - 78, 6)
    const [u, wave] = [x + 74, Math.round(3 * Math.sin(t * 6 + n))]
    d('#55584f', u - 6, foot - 36, 12, 36)
    disk('#55584f', u, foot - 41, 6)
    if (!far) continue
    line('#55584f', u + 4, foot - 32, u + 11, foot - 46 + wave, 3)
    d('#fff9e0', u + 9, foot - 54 + wave, 8, 7)
  }
  if (past > from) {
    d('#8a8672', from, foot - 6, Math.min(to, past) - from, 40)
    d('#fff9e0', from, foot - 6, Math.min(to, past) - from, 1)
  }
}

const old = {
  always: true,
  layer: -30,
  start(it, w) {
    if (w.on(it.land, 'whistle')) it.land.state.whistled = -999
  },
  paint(it, b, w, t) {
    const { land } = it
    const h = w.hero
    const [from, to] = [h.x - 70, h.x + 70]
    if (to < land.left || from > land.right) return
    const now = w.time
    through(b.ctx, land, 'then', from, to, () => view(b, land, from, to, gone(land, now), t))
    for (const [n, [col, row, coat, hat, way]] of seats.entries()) {
      const x = land.left + col * size
      if (x < from - 20 || x > to + 20) continue
      const look = w.reduced ? n % 2 : glance(n, now, land)
      traveller(b, x, land.top + row * size, coat, hat, way, look)
    }
  },
}

/** What the handheld shows of the train: those who sit in it, and what they see. */
export const olden = (land) => ({
  kind: old,
  id: 'olden',
  era: 'then',
  x: land[0] + 3200,
  y: land[1] + 34 * size,
  w: 6400,
  h: 200,
  free: true,
})

// ---- the glass in the Tunnel

/** In the glass they sit where one sees them: two in every window over the corridor. */
function guests(land) {
  const row = 31
  const cols = panes(land, 'now').flatMap(([col, at]) => (at === row ? [col] : []))
  const list = []
  for (let n = 0, from = 0; n < cols.length; n++) {
    if (cols[n + 1] === cols[n] + 1) continue
    const [left, right] = [cols[from], cols[n] + 1]
    from = n + 1
    if (right - left < 3) continue
    const seed = left * 7
    const at = right - left > 4 ? [left + 1.3, right - 1.3] : [(left + right) / 2]
    for (const [k, col] of at.entries())
      list.push([col, 33, (seed + k) % 4, (left + k * 2 + (left >> 3)) % 3, k ? -1 : 1])
  }
  return list
}

const glass = {
  always: true,
  layer: -4,
  start: (it) => Object.assign(it, { still: 0, met: null, guests: guests(it.land) }),
  step(it, w, dt) {
    const h = w.hero
    const { land } = it
    const dark = h.x > land.left && h.x < land.right && pieceAt(land, h.x)?.letter === 't'
    it.still = dark && Math.abs(h.vx) < 4 && h.ground ? it.still + dt : 0
    if (it.still < 4 || it.met) return void (it.met = it.still ? it.met : null)
    // Whoever has stood there for a while is offered a seat by the one who sits nearest.
    let least = 90
    for (const one of it.guests) {
      const far = Math.abs(land.left + one[0] * size - h.x)
      if (far < least && Math.abs(land.top + one[1] * size - h.y) < 60) [it.met, least] = [one, far]
    }
    if (it.met) w.noise('sigh', h.x, h.y - 20, { soft: true })
  },
  paint(it, b, w) {
    const { land } = it
    const { ctx } = b
    const middle = -ctx.getTransform().e + ctx.canvas.width / 2
    const [from, to] = [middle - ctx.canvas.width / 2, middle + ctx.canvas.width / 2]
    const seen = it.guests.filter(([col]) => {
      const x = land.left + col * size
      return x > from - 20 && x < to + 20 && pieceAt(land, x)?.letter === 't'
    })
    if (!seen.length) return
    through(ctx, land, 'now', from, to, () => {
      const before = ctx.globalAlpha
      for (const one of seen) {
        const [col, row, coat, hat, way] = one
        const x = land.left + col * size
        // It comes and goes with the edge of the Tunnel, softly.
        const { left } = pieceAt(land, x)
        const deep = Math.min(x - left, left + 640 - x) / 60
        ctx.globalAlpha = before * 0.8 * Math.max(0, Math.min(1, deep))
        const turned = it.met === one
        const side = turned ? Math.sign(w.hero.x - x) || 1 : -way
        const aside = turned ? -side * Math.min(12, (it.still - 4) * 14) : 0
        traveller(b, x + Math.round(aside), land.top + row * size, coat, hat, side, 0)
      }
      ctx.globalAlpha = before
    })
  },
}

/** In the windows, as long as it is dark behind them, sits everybody who once had a seat there. */
export const mirror = (land) => ({
  kind: glass,
  id: 'mirror',
  era: 'now',
  x: land[0] + 3200,
  y: land[1] + 34 * size,
  w: 6400,
  h: 200,
  free: true,
})

// ---- the whistle

const doors = [358, 318, 278, 238, 198, 158, 118, 78, 38]
const cord = {
  touchedBy: {bobbin:true, flag:true},
  layer: 1,
  reach: 26,
  first: () => 20,
  start: (it) => Object.assign(it, { pulled: 9, shut: doors.length }),
  step(it, w, dt) {
    it.pulled += dt
    const h = w.hero
    // All the doors, one after another, down the whole train, each a little farther off.
    while (it.shut < doors.length && it.pulled > 1.4 + it.shut * 0.42) {
      const n = it.shut++
      w.noise('door', h.x - 30 - n * 24, h.y - 20, { pitch: 1 - n * 0.02 })
      if (n === 3) w.noise('applause', h.x - 160, h.y - 20, { soft: true })
    }
  },
  prompt: () => 'Pull',
  use(it, w) {
    it.pulled = 0
    w.call('whistle', it.x, it.y - 20, it, 900)
    if (w.on(it.land, 'whistle')) return 'operate'
    it.shut = 0
    it.land.state.whistled = w.time + 5
    done(w, it, { y: it.y - 12 })
    return 'operate'
  },
  paint(it, b, w) {
    const { d } = b
    const down = it.pulled < 0.9 ? Math.round(9 * Math.sin((it.pulled / 0.9) * Math.PI)) : 0
    const sway = w.reduced || it.pulled < 0.9 ? 0 : Math.round(1.4 * Math.sin(w.time * 1.7))
    const [x, y, top] = [Math.round(it.x), Math.round(it.y) + down, it.land.top + 22 * size]
    b.line('#55584f', x, top, x + sway, y - 12, 2)
    d(ink, x + sway - 5, y - 13, 11, 6)
    d('#fff9e0', x + sway - 4, y - 12, 9, 4)
    d(ink, x + sway - 1, y - 7, 2, 6)
  },
}

/** It hangs in the cab, on the old page only. Its square is its lower end. */
export const whistle = () => ({
  kind: cord,
  id: 'whistle-cord',
  sets: 'whistle',
  era: 'then',
  w: 14,
  h: 20,
  free: true,
})

// What is left of it today: a bracket, and a bit of cord that nobody ever took down.
export const bracket = {
  layer: -1,
  paint(it, { d }) {
    const [x, y] = [Math.round(it.x), it.land.top + 22 * size]
    d(ink, x - 6, y - 1, 13, 6)
    d('#ffcc87', x - 5, y, 11, 1)
    d('#9b4c40', x - 5, y + 1, 11, 3)
    d(ink, x - 1, y + 5, 3, 9)
    d('#c9a0a8', x, y + 5, 1, 8)
    d('#c9a0a8', x - 1, y + 13, 1, 2)
    d('#c9a0a8', x + 1, y + 13, 1, 3)
  },
}
