import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { cool, gold } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../paint/raster.js'
import { boxFits } from '../body.js'
import { topOf } from '../tiles.js'
import { measure, write } from '../text/write.js'
import { pose, quarter } from './creatures/art.js'
import { outlook, parallax } from './squares.js'

// Small things that are wrong with the page, for ordinary places: one on a screen
// at most, and whole places around it. Each is quiet, stays where it is, keeps to
// clean square edges and does the same thing on every visit, so nobody takes it
// for a mistake of the game. Those that can be mended take `sets` (a signal kept
// for good) and stay mended.
const R = Math.round
const S = Math.sin
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
const make = (kind, usual) => (own) => ({ kind, ...usual, ...own })

const away = (it, w) => Math.hypot(w.hero.x - it.x, w.hero.y - 17 - (it.y - it.h / 2))
// What hangs on a wall can be reached from the floor below it.
const onWall = 32
const inside = (it, h, more = 0) =>
  Math.abs(h.x - it.x) < it.w / 2 + more && h.y > it.y - it.h && h.y - 30 < it.y

function mend(it, w, sound = 'square') {
  w.keep(it)
  if (it.sets) w.set(it.land, it.sets, true, true)
  w.noise(sound, it.x, it.y - it.h / 2)
  w.event ??= 'mend'
}

// A drawing made once. `paint(b)` works in its own pixels from the upper left corner.
function plate(w, h, paint) {
  let image = null
  return () => {
    if (image) return image
    image = canvas(w, h)
    paint(brush(image.getContext('2d'), 71))
    return image
  }
}

// The painted ground near a height, also beside an old trail.
function groundAt(it, w, x, y) {
  if (it.floor && !w.plane.landAt(x, y - 8)) return R(it.floor(x))
  for (let v = R(y) - 10; v < y + 16; v++)
    if (w.plane.filled(R(x), v, v + 1) || w.plane.boards(R(x), v)) return v
  return null
}

function frame(d, x, y, w, h) {
  d(ink, x - 4, y - 4, w + 8, h + 8)
  d('#6d3945', x - 3, y - 3, w + 6, h + 6)
  d(rose, x - 3, y - 3, w + 6, 1)
  d(rose, x - 3, y - 3, 1, h + 6)
  d(peach, x - 1, y - 3, R(w / 3), 1)
  d(ink, x - 1, y - 1, w + 2, h + 2)
}

// The nail and the string it hangs from.
function nail(b, x, top, half) {
  b.line('#694459', x - half, top, x, top - 7)
  b.line('#694459', x + half, top, x, top - 7)
  b.d(ink, x - 1, top - 9, 3, 3)
  b.d(peach, x, top - 8, 1, 1)
}

// ---- weather and animals ----

const rain = {
  layer: 1,
  start(it) {
    it.fell = it.beat = 0
  },
  step(it, w, dt) {
    const { hero: h } = w
    if (!inside(it, h, 6)) return
    // It falls as far as she moves, and by itself only while she sits in it.
    const speed = w.quiet > 0.95 ? 190 : 1.3 * Math.hypot(h.vx, h.vy)
    it.fell += speed * dt
    if (Math.floor(it.fell / 34) === it.beat) return
    it.beat = Math.floor(it.fell / 34)
    w.noise('drip', it.x, h.y - 20)
  },
  paint(it, b) {
    const { d } = b
    const x = R(it.x)
    const half = it.w / 2
    d('#2f7f97', x - half - 5, it.y - 1, it.w + 10, 2)
    d('#a5f3ee', x - half, it.y - 1, 6, 1)
    d('#a5f3ee', x + 3, it.y - 1, half, 1)
    drops(it, b, 0)
    // Drops that have already hit the ground and got no further.
    for (let i = 0; i < 4; i++) {
      const u = x - half + 3 + R(speck(i, 7) * (it.w - 6))
      const up = 2 + ((i + it.beat) % 3)
      d('#d8f4ff', u - 2, it.y - 1 - up, 1, 1)
      d('#d8f4ff', u + 2, it.y - 2 - up, 1, 1)
      d('#5fb7c6', u, it.y - 2, 1, 1)
    }
  },
  near: (it, b) => drops(it, b, 1),
}
function drops(it, { d }, part) {
  const left = R(it.x - it.w / 2)
  const count = R((it.w * it.h) / 70)
  for (let i = part; i < count; i += 2) {
    const long = 3 + (i % 4)
    const u = R(speck(i, 1, 5) * (it.w - 1))
    const v = R((speck(i, 2, 5) * it.h + it.fell * (0.85 + 0.3 * speck(i, 3, 5))) % it.h)
    const top = it.y - it.h + v
    d(i % 3 ? '#5fb7c6' : '#7fcfdc', left + u, top, 1, Math.min(long, it.h - v))
    if (v + long < it.h) d('#d8f4ff', left + u, top + long, 1, 1)
  }
}
/**
 * A column of rain that got stuck: the drops hang where they were. They fall exactly as far as
 * somebody moves among them, and rain down while she sits in it. `w` by `h` pixels, foot on the ground.
 */
export const stuckRain = make(rain, { w: 26, h: 128 })

const plumage = { colors: { T: '#30546a', L: '#4a9392', H: '#99e3ca', O: '#efa855', o: '#e17c50' } }
const small = {
  up: pose(
    [
      '......KKKK...',
      '.....KLHHLK..',
      '.....KLLKwKK.',
      '....KKLLLLGGG',
      '...KLLLOOOKK.',
      '..KLHLLOOOK..',
      '.KTLLHLOOOK..',
      'KTTTLLLOOoK..',
      'KTTTTLOOoK...',
      '.KKTTOOoK....',
      '...KKKKK.....',
      '....R.R......',
      '....R.RR.....',
    ],
    plumage,
  ),
  down: pose(
    [
      'KK...........',
      'KTKKK........',
      '.KTTLKKK.....',
      '..KTLHLLKK...',
      '..KTTLLHLLK..',
      '...KTLLLLLLK.',
      '...KOOOOLHLLK',
      '....KoOOOLLwK',
      '.....KKoOOLKK',
      '.....R.KKKKG.',
      '.....R.R..GG.',
      '.....RRRR.G..',
    ],
    plumage,
  ),
  high: pose(
    [
      '...K.........',
      '...KTK.......',
      '...KTTK......',
      '....KTTKKKK..',
      'KKKKKTLLLHLK.',
      'KTTLLLLLLLwGG',
      '.KKKoOOOOOK..',
      '....KKKKKK...',
    ],
    plumage,
  ),
  low: pose(
    [
      '........KKK..',
      'KKKKKKKKLHLK.',
      'KTTLLTTTLLwGG',
      '.KKKTTTOOOK..',
      '...KTTKKKK...',
      '...KTK.......',
      '...KK........',
    ],
    plumage,
  ),
}
const bird = {
  layer: 1,
  start(it, w) {
    it.gone = w.kept(it)
    it.calm = it.jam = 0
    it.flown = null
  },
  step(it, w, dt) {
    it.jam = Math.max(0, it.jam - dt)
    if (it.flown !== null) {
      it.flown += dt
      if (it.flown > 3) it.gone = true
      return
    }
    const nods = Math.floor(w.time / 0.5)
    if (nods !== it.nods && nods % 2 && !it.jam) w.noise('tick', it.x, it.y, { volume: 0.4 })
    it.nods = nods
    if (w.quiet < 1 || away(it, w) > 110) return
    it.calm += dt
    if (it.calm < 1.4) return
    it.flown = 0
    mend(it, w, 'bird')
  },
  // A bang jolts it, and it goes on with exactly the same thing.
  hear(it, w, { name }) {
    if (name !== 'drip') it.jam = 1.2
  },
  paint(it, b, w) {
    const x = R(it.x)
    if (it.flown !== null) {
      const u = it.flown
      const beat = w.reduced ? 'low' : Math.floor(u * 7) % 2 ? 'low' : 'high'
      return small[u < 0.4 ? 'up' : beat](b, x + R(70 * Math.max(0, u - 0.4)), it.y - R(26 * u * u), 1)
    }
    b.d(peach, x + 4, it.y - 1, 3, 1)
    small[it.jam || it.nods % 2 ? 'down' : 'up'](b, x, it.y, 1)
  },
}
/**
 * A bird that has two pictures and does them over and over, at the same crumb. It is not shy. If she
 * sits beside it for a while it comes unstuck, looks up and flies away for good. `sets`
 */
export const stuckBird = make(bird, { w: 14, h: 13 })

const leaf = {
  layer: 2,
  start(it) {
    it.began = null
    it.caught = -9
  },
  step(it, w) {
    it.began ??= w.time
    const { hero: h } = w
    const [x, y, down] = leafAt(it, w)
    if (down || Math.abs(h.x - x) > 9 || y < h.y - 38 || y > h.y) return
    it.caught = w.time
    it.began = w.time + 2.4
    w.noise('rustle', x, y, { volume: 0.5 })
  },
  paint(it, { d }, w) {
    const x = R(it.x)
    d('#9f514b', x - 6, it.y - 2, 14, 2)
    d('#c37746', x - 2, it.y - 2, 5, 2)
    d('#ed965b', x - 3, it.y - 4, 5, 2)
    d('#c37746', x + 1, it.y - 4, 5, 2)
    const [u, v, down] = leafAt(it, w)
    if (!down) falling(d, u, v, w)
  },
  // The one she caught sits in her hair for a moment.
  near(it, { d }, w) {
    if (w.time - it.caught < 2) falling(d, R(w.hero.x) + 3, R(w.hero.y) - 35, w, 0)
  },
}
function falling(d, x, y, w, turn = Math.floor(w.time * 1.7) % 2) {
  d('#ed965b', x - 2, y - 1, turn ? 3 : 5, turn ? 4 : 2)
  d(peach, x - 2, y - 1, turn ? 1 : 3, 1)
  d('#9f514b', x + (turn ? 0 : 2), y + 1, 1, 1)
}
/** @returns {[number, number, boolean]} */
function leafAt(it, w) {
  const age = Math.max(0, w.time - (it.began ?? w.time)) % it.every
  const u = Math.min(1, age / (it.every * 0.62))
  return [R(it.x + 15 * S(u * 11) * (1 - u * u)), R(it.y - 5 - it.h * (1 - u)), u === 1]
}
/**
 * The same leaf falls the same way onto the same small heap, every `every` seconds, from `h` pixels
 * up. When she catches it, it sticks in her hair for a moment. Then it falls again.
 */
export const sameLeaf = make(leaf, { w: 18, h: 110, every: 8 })

// ---- shadows and mirrors ----

function shade(ctx, draw) {
  ctx.save()
  ctx.globalAlpha = 0.8
  draw()
  ctx.restore()
}

const pointing = {
  layer: -2,
  paint(it, b) {
    const { d, ctx } = b
    const x = R(it.x)
    const { y } = it
    shade(ctx, () => {
      const u = x + 13
      d('#0b1027', u, y - 46, 3, 46)
      if (it.points === 'up' || it.points === 'down') {
        const way = it.points === 'up' ? -1 : 1
        for (let i = 0; i < 8; i++) d('#0b1027', u + 1 - i, y - 42 + way * (i - 8), 2 * i + 1, 1)
        d('#0b1027', u - 3, y - 42 - (way > 0 ? 9 : 0), 9, 10)
        return
      }
      const left = it.points > 0 ? u - 4 : u - 22
      d('#0b1027', left, y - 44, 29, 11)
      for (let i = 0; i < 9; i++)
        d('#0b1027', it.points > 0 ? left + 29 + i : left - 1 - i, y - 47 + i, 1, 17 - 2 * i)
    })
    // The post itself carries nothing at all.
    d(ink, x - 3, y - 37, 6, 39)
    d('#6d3945', x - 2, y - 36, 4, 36)
    d(rose, x - 2, y - 36, 1, 36)
    d(peach, x - 2, y - 36, 4, 1)
    d('#472a3c', x + 1, y - 30, 1, 28)
    d(ink, x - 1, y - 31, 1, 2)
    d(ink, x, y - 22, 1, 1)
  },
}
/**
 * A bare post whose shadow on the wall has a sign: the shadow points the way. `points` 1 to the right,
 * -1 to the left, `'up'` or `'down'`. It needs a wall behind it.
 */
export const wrongShadow = make(pointing, { w: 14, h: 38, points: 1 })

const silhouette = { colors: { K: '#0b1027' } }
const cats = {
  step: pose(
    [
      'K..............K.K..',
      'K..............KKK..',
      'KK............KKKKK.',
      '.KK..KKKKKKKKKKKKKK.',
      '..KKKKKKKKKKKKKKKK..',
      '...KKKKKKKKKKKKKK...',
      '...KKKKKKKKKKKKK....',
      '...KKKKKKKKKKKKK....',
      '..KKK.KK...KKKKK....',
      '..KK...KK..KK..KK...',
      '.KK.....K.KK....KK..',
      '.K......K.K......K..',
    ],
    silhouette,
  ),
  pass: pose(
    [
      '...............K.K..',
      'KK.............KKK..',
      'KK............KKKKK.',
      '.KK..KKKKKKKKKKKKKK.',
      '..KKKKKKKKKKKKKKKK..',
      '...KKKKKKKKKKKKKK...',
      '...KKKKKKKKKKKKK....',
      '...KKKKKKKKKKKKK....',
      '....KKKK...KKKK.....',
      '....KKK....KKK......',
      '....KK.....KKK......',
      '....KK......KK......',
    ],
    silhouette,
  ),
  sit: pose(
    [
      '......K.K..',
      '......KKK..',
      '.....KKKKK.',
      '.....KKKKK.',
      '.....KKKK..',
      '....KKKKK..',
      '...KKKKKK..',
      '..KKKKKKK..',
      '..KKKKKKK..',
      '..KKKKKKK..',
      '..KKKKKKKK.',
      'K.KKKKKKKK.',
      'KKKKKKKKKKK',
    ],
    silhouette,
  ),
  curl: pose(
    [
      '....KKKKK.......',
      '..KKKKKKKKK.K.K.',
      '.KKKKKKKKKKKKKK.',
      'KKKKKKKKKKKKKKKK',
      'KKKKKKKKKKKKKKK.',
      '.KKKKKKKKKKKKK..',
    ],
    silhouette,
  ),
}
// Half widths and heights of two steps of light.
const glow = [
  [34, 24],
  [26, 32],
  [18, 21],
]
const cat = {
  layer: -3,
  start(it) {
    Object.assign(it, { mode: 'sit', wait: 2, dir: 1, went: 0, purr: 0, goal: it.homeX, count: 0 })
  },
  step(it, w, dt) {
    const { hero: h } = w
    const close = Math.abs(h.y - it.y) < 60 && Math.abs(h.x - it.x) < 150
    const spot = clamp(h.x - h.dir * 17, it.homeX - it.range, it.homeX + it.range)
    if (close && w.quiet > 0.9 && it.mode !== 'curl') {
      it.goal = spot
      it.mode = 'walk'
    } else if (close && Math.abs(h.x - it.x) < 40 && Math.abs(h.vx) > 120 && it.mode !== 'run') {
      const way = Math.sign(it.x - h.x) || 1
      it.goal = it.homeX + way * it.range
      it.mode = 'run'
    }
    if (it.mode === 'walk' || it.mode === 'run') {
      const gap = it.goal - it.x
      const step = Math.min(Math.abs(gap), (it.mode === 'run' ? 170 : 34) * dt)
      if (step > 0.01) it.dir = Math.sign(gap)
      it.x += it.dir * step
      it.went += step
      it.y = groundAt(it, w, it.x, it.y) ?? it.y
      if (Math.abs(gap) > 1) return
      it.mode = w.quiet > 0.9 && Math.abs(h.x - it.x) < 30 ? 'curl' : 'sit'
      it.wait = 2.5 + 4 * speck(it.count, 3)
      return
    }
    if (it.mode === 'curl') {
      if (w.quiet < 0.3) it.mode = 'sit'
      it.purr += dt
      if (it.purr < 3.4) return
      it.purr = 0
      return w.noise('cat', it.x, it.y, { volume: 0.4 })
    }
    it.wait -= dt
    if (it.wait > 0) return
    it.count++
    it.goal = it.homeX + (2 * speck(it.count, 1) - 1) * it.range
    it.mode = 'walk'
  },
  paint(it, b, w) {
    // There is no lamp, but where it goes the wall is a little lighter.
    const x = R(it.x)
    b.ctx.globalAlpha = 0.3
    for (const [out, up] of glow) b.d('#77699b', x - out, it.y - up, 2 * out, up)
    b.ctx.globalAlpha = 1
    shade(b.ctx, () => {
      const moves = it.mode === 'walk' || it.mode === 'run'
      const name = moves ? (Math.floor(it.went / 7) % 2 ? 'step' : 'pass') : it.mode
      cats[name](b, it.x, it.y, it.dir)
      if (it.mode === 'sit' && !w.reduced && w.time % 3 < 0.5)
        b.d('#0b1027', it.x - it.dir * 7, it.y - 4, 2, 3)
    })
  },
}
/**
 * The shadow of a cat on the wall, and no cat. It strolls and sits within `range` pixels, darts off when
 * she runs past, and curls up beside her shadow when she sits still. It needs a wall behind it.
 */
export const catShadow = make(cat, { w: 20, h: 13, range: 90 })

const mirror = {
  layer: -2,
  reach: 10,
  start(it) {
    it.seen = []
  },
  // What stands before it now is seen in it a second later.
  step(it, w) {
    if (w.ticks % 4) return
    const { x, y, dir, low } = w.hero
    it.seen.push({ x, y, dir, low })
    if (it.seen.length > 30) it.seen.shift()
  },
  paint(it, b, w, t) {
    const { d, ctx } = b
    const x = R(it.x)
    const y = it.y - 6
    d(ink, x - 15, it.y - 3, 7, 3)
    d(ink, x + 8, it.y - 3, 7, 3)
    d(rose, x - 14, it.y - 3, 5, 1)
    d(rose, x + 9, it.y - 3, 5, 1)
    frame(d, x - 11, y - 42, 22, 40)
    d('#ffcc87', x - 2, y - 49, 5, 3)
    outlook(b, it.view, x - 11, y - 42, 22, 40, parallax(w, it.x, 40), t)
    const [her] = it.seen
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 11, y - 42, 22, 40)
    ctx.clip()
    if (her) likeness(d, R(her.x), R(her.y) - 5, her.dir, her.low)
    d('#d8f4ff', x - 9, y - 40, 1, 12)
    d('#d8f4ff', x - 7, y - 40, 1, 5)
    ctx.restore()
  },
}
// Her, as well as a mirror remembers.
function likeness(d, x, y, dir, low) {
  const up = y - (low ? 20 : 33)
  d('#ffffff', x - 7, up, 14, 15)
  d('#000000', x - 6, up + 1, 12, 13)
  d('#ffffff', x - 3 + 2 * dir, up + 5, 6, 7)
  d('#000000', x + (dir > 0 ? 0 : -3) + dir, up + 7, 1, 2)
  d('#000000', x + (dir > 0 ? 3 : 0) + dir, up + 7, 1, 2)
  d('#ffffff', x - 4, up + 14, 8, 11)
  d('#000000', x - 3, up + 15, 6, 8)
  if (low) return
  d('#ffffff', x - 3, up + 24, 3, 9)
  d('#ffffff', x + 1, up + 24, 3, 9)
}
/**
 * A standing mirror that shows this place as it used to be, and her in it a second late. `view` is one
 * of the `outlooks` in squares.js.
 */
export const oldMirror = make(mirror, { w: 30, h: 54, view: 'room' })

const prints = {
  layer: 1,
  start(it) {
    it.steps = []
    it.last = null
    // Somebody walked here before anybody came, as far as the middle, and stood still.
    it.old = null
  },
  step(it, w) {
    it.old ??= Array.from({ length: 6 }, (_, i) => {
      const x = it.x - it.w / 2 + 6 + Math.min(i, 4.35) * 15
      return { x, y: groundAt(it, w, x, it.y) }
    }).filter(({ y }) => y !== null)
    const { hero: h } = w
    while (it.steps.length && w.time - it.steps[0].at > 14) it.steps.shift()
    if (!h.ground || Math.abs(h.x - it.x) > it.w / 2 || Math.abs(h.y - it.y) > 40) return
    if (it.last !== null && Math.abs(h.x - it.last) < 13) return
    it.last = h.x
    it.steps.push({ x: h.x, y: h.y, at: w.time })
  },
  paint(it, { d }, w) {
    const print = ({ x, y }) => {
      d(it.tone, R(x) - 2, y, 5, 2)
      d(ink, R(x) - 1, y + 1, 3, 1)
    }
    for (const one of it.old ?? []) print(one)
    for (const one of it.steps) if (w.time - one.at > it.late) print(one)
  },
}
/**
 * Ground on which her footprints appear `late` seconds after her feet. One trail of them was there
 * before she came: it leads to the middle and ends. `w` is how wide, `tone` the colour of a print.
 */
export const lateTracks = make(prints, { w: 160, h: 4, late: 1, tone: '#8a4f55' })

// ---- doors, signs and pictures ----

const planks = plate(38, 54, ({ d }) => {
  d(ink, 0, 0, 38, 54)
  d('#6d3945', 1, 1, 36, 53)
  d(rose, 1, 1, 36, 1)
  d(rose, 1, 1, 1, 52)
  d(ink, 5, 5, 28, 49)
  for (let i = 0; i < 5; i++) {
    d(i % 2 ? '#8a4a4c' : '#7c4250', 6 + i * 5, 6, 5, 48)
    d('#4c2c40', 10 + i * 5, 6, 1, 48)
    d('#9f5a50', 6 + i * 5, 6 + i * 3, 1, 14)
  }
  d('#c57351', 6, 6, 26, 1)
  for (const y of [13, 45]) {
    d(ink, 6, y, 22, 3)
    d(violet, 6, y, 21, 1)
    for (const x of [8, 16, 24]) d(peach, x, y + 1, 1, 1)
  }
  d(ink, 27, 33, 4, 5)
  d(peach, 28, 34, 2, 2)
})
const gap = {
  layer: -2,
  reach: 10,
  start(it) {
    it.looked = -9
  },
  prompt: () => 'Look',
  use(it, w) {
    it.looked = w.time
    if (it.to) w.glance(it.x + it.to[0] * 16, it.y + it.to[1] * 16, 2.4)
    return 'read'
  },
  paint(it, b, w, t) {
    const x = R(it.x)
    const { y } = it
    b.ctx.drawImage(planks(), x - 19, y - 54)
    outlook(b, it.view, x - 13, y - 33, 26, 8, parallax(w, it.x, 26), t)
    b.d(ink, x - 13, y - 33, 26, 1)
    b.d(rose, x - 13, y - 25, 26, 1)
    // Somebody on the other side had the same idea.
    const age = w.time - it.looked
    if (age > 2.4 || age < 0.3) return
    const shut = age % 1.1 < 0.12
    const u = x - 3 + clamp(R((w.hero.x - it.x) / 6), -4, 4)
    for (const v of [u, u + 6]) {
      b.d('#241a35', v - 2, y - 32, 5, 7)
      b.d(shut ? '#5a4069' : cream, v - 1, y - 30, 3, shut ? 1 : 3)
      if (!shut) b.d(ink, v, y - 29, 1, 2)
    }
  },
}
/**
 * A locked door with one row of squares missing at the height of her eyes. Something else lies behind it
 * (`view`, one of the `outlooks`), and when she looks, somebody looks back. With `to: [right, down]` in
 * squares the camera looks there for a moment: a place she cannot reach yet.
 */
export const gapDoor = make(gap, { w: 34, h: 54, view: 'dusk' })

const mosaic = plate(64, 48, ({ d, disk }) => {
  const night = '#33305c'
  d(night, 0, 0, 64, 48)
  d('#6a4470', 0, 12, 64, 36)
  d('#b0626e', 0, 21, 64, 27)
  d('#ed965b', 0, 27, 64, 21)
  disk('#ffdc94', 40, 25, 11)
  d('#2b2a4d', 0, 32, 64, 16)
  for (let x = 0; x < 64; x++) {
    const tall = 4 + R(3 * S(x * 0.13) + 2 * S(x * 0.37))
    d('#2b2a4d', x, 32 - tall, 1, tall)
  }
  d('#2f6f8f', 0, 34, 64, 14)
  for (const [x, y, w] of [
    [32, 35, 17],
    [35, 38, 12],
    [38, 41, 7],
    [6, 37, 9],
    [14, 43, 12],
    [50, 44, 9],
  ])
    d(x > 30 && x < 40 ? '#ffdc94' : '#5fb7c6', x, y, w, 1)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      d(ink, i * 16 + 15, j * 16, 1, 16)
      d(ink, i * 16, j * 16 + 15, 16, 1)
    }
})
const slipped = {
  layer: -3,
  reach: onWall,
  start(it, w) {
    it.u = w.kept(it) ? 1 : 0
    it.pushed = false
  },
  prompt: (it) => (it.u || it.pushed ? null : 'Push'),
  use(it, w) {
    it.pushed = true
    w.noise('scrape', it.x, it.y - 24)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.pushed || it.u === 1) return
    it.u = Math.min(1, it.u + dt / 0.55)
    if (it.u < 1) return
    mend(it, w)
    w.puff({ x: it.x + 8, y: it.y - 14, count: 4, vy: -4, spread: 14, life: 0.5 })
  },
  paint(it, { d, ctx }) {
    const x = R(it.x) - 32
    const y = it.y - 48
    const image = mosaic()
    frame(d, x, y, 64, 48)
    ctx.drawImage(image, x, y)
    if (it.u === 1) return
    d(ink, x + 32, y + 16, 16, 16)
    d(plum, x + 34, y + 18, 13, 13)
    d(violet, x + 34, y + 30, 13, 1)
    const at = x + 16 + R(16 * it.u)
    d(ink, at - 1, y + 15, 18, 19)
    ctx.drawImage(image, 32, 16, 16, 16, at, y + 16, 16, 16)
    d(peach, at, y + 16, 15, 1)
  },
}
/** A picture of tiles in the wall. One tile lies one square too far to the left, over its neighbour; E pushes it back. `sets` */
export const slippedTile = make(slipped, { w: 64, h: 48, free: true })

const boards = new Map()
function boardOf(text, points) {
  const key = text + points
  if (boards.has(key)) return boards.get(key)
  const w = 2 * Math.ceil((measure(text, 'bold') + 22) / 2)
  const paint = (b) => {
    const { d } = b
    for (let y = 0; y < 21; y++) {
      const tip = Math.max(0, R(Math.abs(y - 10) * 0.8) - (Math.abs(y - 10) === 10 ? 1 : 0))
      const left = points < 0 ? tip : y % 20 ? 0 : 1
      const right = points > 0 ? tip : y % 20 ? 0 : 1
      d(ink, left, y, w - left - right)
      if (y < 1 || y > 19) continue
      const tone = y < 2 ? '#c57351' : y > 17 ? '#5c344a' : y === 10 ? '#78404a' : '#8a4a4c'
      d(tone, left + 1, y, w - left - right - 2)
    }
    write(b, text, w / 2 - points * 2, 6, {
      font: 'bold',
      align: 'center',
      color: peach,
      shade: '#472a3c',
    })
  }
  const board = { w, image: plate(w, 21, paint) }
  boards.set(key, board)
  return board
}
const sign = {
  layer: -1,
  start(it, w) {
    it.u = w.kept(it) ? 1 : 0
    it.swaps = false
  },
  prompt: (it) => (it.u || it.swaps ? null : 'Swap'),
  use(it, w) {
    it.swaps = true
    w.noise('creak', it.x, it.y - 40)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.swaps || it.u === 1) return
    it.u = Math.min(1, it.u + dt / 0.6)
    if (it.u === 1) mend(it, w)
  },
  paint(it, { d, ctx }) {
    const { w: wide, image } = boardOf(it.text, it.points)
    const x = R(it.x)
    const { y } = it
    const half = wide / 2
    d(ink, x - 3, y - 30, 6, 32)
    d('#6d3945', x - 2, y - 30, 4, 30)
    d(rose, x - 2, y - 30, 1, 30)
    const top = y - 47
    const u = it.u * it.u * (3 - 2 * it.u)
    const over = R(12 * S(u * Math.PI))
    // The end of the sentence lies where it should begin.
    ctx.drawImage(image(), half, 0, half, 21, x - half + R(half * u), top + over, half, 21)
    ctx.drawImage(image(), 0, 0, half, 21, x - R(half * u), top - over, half, 21)
    if (it.u < 1) d(ink, x - 1, top + 1, 1, 19)
  },
}
/**
 * A signboard whose halves have changed places, so it reads the wrong way round. E swaps them back.
 * `text`, `points` 1, -1 or 0 for a board without an arrow. `sets`
 */
export const swappedSign = make(sign, { w: 30, h: 48, text: 'THIS WAY', points: 1 })

const nothing = plate(40, 32, ({ d }) => {
  d('#e9e4d4', 0, 0, 40, 32)
  d('#fffdf2', 0, 0, 40, 1)
  d('#fffdf2', 0, 0, 1, 32)
  // The little picture that says there is no picture.
  d('#8d88a8', 5, 5, 12, 11)
  d('#cfd9e8', 6, 6, 10, 9)
  d('#5fb7c6', 6, 11, 10, 4)
  d('#6b9473', 6, 12, 4, 3)
  d('#6b9473', 11, 13, 5, 2)
  d('#ffdc94', 12, 7, 2, 2)
  d('#e9e4d4', 13, 5, 4, 4)
  d('#a45658', 21, 6, 12, 1)
  d('#a45658', 21, 9, 8, 1)
})
const lost = {
  layer: -3,
  reach: onWall,
  start(it, w) {
    it.u = w.kept(it) ? 1 : 0
    it.loads = false
  },
  prompt: (it) => (it.u === 1 || it.loads ? null : 'Look'),
  use(it) {
    it.loads = true
    return 'read'
  },
  step(it, w, dt) {
    if (!it.loads || it.u === 1) return
    // It only arrives while somebody waits for it.
    if (away(it, w) > 90) it.loads = false
    const before = Math.floor(it.u * 8)
    it.u = Math.min(1, it.u + dt / 3.2)
    if (Math.floor(it.u * 8) !== before) w.noise('tick', it.x, it.y - 16)
    if (it.u === 1) mend(it, w, 'opened')
  },
  paint(it, b, w, t) {
    const x = R(it.x) - 20
    const y = it.y - 32
    nail(b, R(it.x), y - 4, 12)
    frame(b.d, x, y, 40, 32)
    if (it.u < 1) b.ctx.drawImage(nothing(), x, y)
    const rows = 4 * Math.floor(it.u * 8)
    if (!rows) return
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x, y, 40, rows)
    b.ctx.clip()
    outlook(b, it.view, x, y, 40, 32, parallax(w, it.x, 40), t)
    b.ctx.restore()
    if (it.u < 1) b.d(ink, x, y + rows, 40, 1)
  },
}
/**
 * A picture on a nail that never arrived: a white card with the small mark for it. E looks at it, and
 * while she stays it comes in from the top, four rows at a time. `view` is one of the `outlooks`. `sets`
 */
export const lostPicture = make(lost, { w: 40, h: 32, free: true, view: 'sea' })

const long = 168
const tallTree = plate(48, long, (b) => {
  const { d, disk } = b
  d('#141a44', 0, 0, 48, 112)
  d('#33305c', 0, 44, 48, 40)
  d('#5a4069', 0, 74, 48, 24)
  for (let i = 0; i < 16; i++)
    d(i % 4 ? '#93a7e0' : cream, R(speck(i, 1, 6) * 47), R(speck(i, 2, 6) * 46), 1, 1)
  for (const [x, y, r] of [
    [13, 42, 13],
    [35, 40, 13],
    [24, 32, 15],
  ]) {
    disk('#173445', x, y + 4, r, r * 0.7)
    disk('#2d5a5c', x, y, r, r * 0.7)
    disk('#4f8468', x - 2, y - 3, r * 0.7, r * 0.4)
  }
  d(ink, 18, 48, 13, 56)
  d('#6d3945', 19, 48, 11, 56)
  d('#9f514b', 19, 48, 3, 56)
  d('#472a3c', 27, 50, 2, 50)
  // An owl in its hole, half way.
  disk(ink, 24, 66, 5, 6)
  disk('#c5b6b1', 24, 68, 3, 4)
  d(peach, 22, 66, 2, 2)
  d(peach, 25, 66, 2, 2)
  d(ink, 23, 67, 1, 1)
  d(ink, 25, 67, 1, 1)
  d('#241f3f', 0, 98, 48, 70)
  d(peach, 0, 97, 48, 1)
  d(rose, 0, 98, 48, 2)
  d(plum, 0, 100, 48, 5)
  for (const [x, X, y] of [
    [20, 6, 124],
    [24, 21, 134],
    [28, 43, 122],
  ]) {
    b.line(ink, x, 100, X, y, 4)
    b.line('#6d3945', x, 100, X, y, 2)
  }
  // And at the very bottom somebody lives.
  d(ink, 8, 140, 32, 22)
  d('#8a4a45', 9, 141, 30, 20)
  d('#5a2f3a', 9, 155, 30, 6)
  d('#ffe2a0', 13, 145, 7, 7)
  d('#6d3945', 16, 145, 1, 7)
  d(ink, 27, 146, 8, 15)
  d('#c57351', 28, 147, 6, 14)
  d(peach, 32, 153, 1, 1)
  d(peach, 9, 161, 30, 1)
})
const scroller = {
  layer: -3,
  reach: onWall,
  start(it, w) {
    it.goal = w.kept(it) ? it.stops : 0
    it.at = it.goal
  },
  prompt: () => 'Scroll',
  use(it, w) {
    it.goal = it.goal === it.stops ? 0 : it.goal + 1
    w.noise('slide', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w, dt) {
    const gap = it.goal - it.at
    if (!gap) return
    it.at += Math.sign(gap) * Math.min(Math.abs(gap), dt * (gap < 0 ? 4 : 1.6))
    if (it.at === it.stops && !w.kept(it)) mend(it, w, 'opened')
  },
  paint(it, { d, ctx }) {
    const x = R(it.x) - 28
    const y = it.y - 56
    frame(d, x, y, 57, 56)
    it.image ??= it.paint ? plate(48, it.long, it.paint) : tallTree
    const deep = R(((it.long - 56) * it.at) / it.stops)
    ctx.drawImage(it.image(), 0, deep, 48, 56, x, y, 48, 56)
    d(ink, x + 48, y, 1, 56)
    d('#b9b4b0', x + 49, y, 8, 56)
    d('#e9e4d4', x + 49, y, 1, 56)
    for (const [v, way] of [
      [y + 2, 1],
      [y + 51, -1],
    ])
      for (let i = 0; i < 3; i++) d(plum, x + 53 - i, v + (way > 0 ? i : 2 - i), 2 * i + 1, 1)
    const size = R((44 * 56) / it.long)
    const v = y + 6 + R(((44 - size) * it.at) / it.stops)
    d(plum, x + 50, v, 7, size)
    d('#fffdf2', x + 50, v, 6, size - 1)
    d('#d5cdc4', x + 51, v + 1, 5, size - 2)
    d('#8d88a8', x + 52, v + (size >> 1) - 1, 3, 1)
    d('#8d88a8', x + 52, v + (size >> 1) + 1, 3, 1)
  },
}
/**
 * A picture in the wall that is longer than its frame, with the bar for it at its side. E moves it down
 * by one of `stops`; there is something at the bottom, and there it `sets`. Your own drawing is
 * `paint(b)`, 48 wide and `long` high.
 */
export const scrollbar = make(scroller, { w: 57, h: 56, free: true, stops: 3, long })

const clock = {
  layer: -3,
  start(it, w) {
    it.runs = w.kept(it)
    it.hand = 11
    it.calm = 0
  },
  step(it, w, dt) {
    const second = Math.floor(w.time)
    if (second !== it.second) {
      // One forward, one back.
      it.hand = it.runs ? it.hand + 1 : second % 2 ? 11 : 10
      w.noise(second % 2 ? 'tick' : 'tock', it.x, it.y - 12, { volume: 0.5 })
      it.second = second
    }
    if (it.runs || w.quiet < 1 || away(it, w) > 100) return
    it.calm += dt
    if (it.calm < 2) return
    it.runs = true
    mend(it, w, 'clock')
  },
  paint(it, b) {
    const { d, disk } = b
    const x = R(it.x)
    const y = it.y - 13
    nail(b, x, y - 13, 7)
    disk(ink, x, y, 13)
    disk('#9f514b', x, y, 12)
    disk(rose, x, y - 1, 11)
    disk(ink, x, y, 10)
    disk('#f3e6bf', x, y, 9)
    for (let i = 0; i < 12; i++) {
      const [u, v] = around(i, 7.6)
      d(i % 3 ? '#c9a98a' : ink, x + u, y + v, 1, 1)
    }
    b.line(plum, x, y, x - 3, y - 4)
    const [u, v] = around(it.hand, 7)
    b.line(red, x, y, x + u, y + v)
    d(ink, x, y, 1, 1)
  },
}
const around = (hour, r) => [R(r * S((hour * Math.PI) / 6)), R(-r * Math.cos((hour * Math.PI) / 6))]
/**
 * A clock on the wall whose hand goes one forward and one back. When she sits near it for a while it
 * makes up its mind, strikes and goes on for good. `sets`
 */
export const stuckClock = make(clock, { w: 26, h: 26, free: true })

// ---- what fell off the screen ----

const arrow = [
  'KK.........',
  'KWK........',
  'KWWK.......',
  'KWWWK......',
  'KWWWWK.....',
  'KWWWWWK....',
  'KWWWWWWK...',
  'KWWWWWWWK..',
  'KWWWWWWWWK.',
  'KWWWWWKKKK.',
  'KWWKWWK....',
  'KWK.KWWK...',
  'KK..KWWK...',
  '.....KK....',
]
const paperwhite = { colors: { W: '#fffdf2', K: ink, G: '#ffb45c' } }
const upright = pose(arrow, { ...paperwhite, foot: 0 })
const lying = pose(quarter(arrow), paperwhite)
const hourglass = pose(
  [
    'KKKKKKKKK',
    'KWWWWWWWK',
    'KKKKKKKKK',
    '.KWWWWWK.',
    '.KGGGGGK.',
    '..KGGGK..',
    '...KGK...',
    '..KWGWK..',
    '.KWWGWWK.',
    '.KWGGGWK.',
    'KKKKKKKKK',
    'KWWWWWWWK',
    'KKKKKKKKK',
  ],
  paperwhite,
)
const pointer = {
  layer: 1,
  start(it) {
    it.poked = it.busy = -9
    it.pokes = 0
  },
  prompt: (it, w) => (w.time < it.busy ? null : 'Poke'),
  use(it, w, h) {
    it.poked = w.time
    it.pokes++
    // Too many clicks at once.
    if (it.pokes % 5 === 0) it.busy = w.time + 3
    w.noise('switch', it.x, it.y - 4)
    const other = it.clicks && it.land.things.find((one) => !one.gone && one.name === it.clicks)
    if (!other?.kind.use || other.kind.prompt?.(other, w) === null) return 'operate'
    if (Math.hypot(other.x - h.x, other.y - h.y) > 200) w.glance(other.x, other.y - 20)
    return other.kind.use(other, w, h) ?? 'operate'
  },
  paint(it, b, w) {
    const x = R(it.x)
    const { y } = it
    const age = w.time - it.poked
    const busy = w.time < it.busy
    if (busy) hourglass(b, x, y, 1)
    else lying(b, x, y + 1 - (age < 0.12 ? 2 : 0), it.pokes % 2 ? -1 : 1)
    if (age < 0.4) {
      const far = w.reduced ? 11 : 8 + R(age * 14)
      for (const [u, v] of [
        [-1, -0.35],
        [-0.6, -0.9],
        [0, -1.15],
        [0.6, -0.9],
        [1, -0.35],
      ])
        b.line(cream, x + u * far, y - 4 + v * far, x + u * (far + 4), y - 4 + v * (far + 4))
    }
    if (busy) return
    // The grass has begun to grow over it.
    for (const [u, n] of [
      [-9, 4],
      [-4, 3],
      [6, 5],
      [8, 3],
    ]) {
      b.d(red, x + u, y - n + 1, 1, n)
      b.d(peach, x + u, y - n, 1, 1)
    }
  },
}
/**
 * The arrow of a mouse, lying in the grass. When she pokes it, it still clicks: with `clicks` the `id` of
 * another thing in this land, that thing is used, wherever it stands. The fifth click in a row is too
 * much for it for a while.
 */
export const lostPointer = make(pointer, { w: 16, h: 11 })

const masonry = plate(50, 26, (b) => {
  const { d } = b
  d(ink, 2, 4, 46, 22)
  for (let j = 0; j < 3; j++)
    for (let i = -1; i < 4; i++) {
      const x = 3 + i * 13 + (j % 2 ? 6 : 0)
      const from = Math.max(3, x)
      const w = Math.min(47, x + 12) - from
      if (w < 2) continue
      const y = 9 + j * 6
      d(speck(i, j, 9) < 0.35 ? '#494564' : violet, from, y, w, 5)
      d('#857d96', from, y, w, 1)
    }
  d(ink, 0, 2, 50, 7)
  d('#857d96', 1, 3, 48, 4)
  d('#c5b6b1', 1, 3, 48, 1)
  for (const x of [12, 25, 37]) d(ink, x, 3, 1, 5)
})
const well = {
  layer: -1,
  start(it, w) {
    it.got = w.kept(it) ? 1 : 0
  },
  light: (it) => (it.got === 1 ? { x: it.x, y: it.y - 28, radius: 40 } : null),
  step(it, w, dt) {
    if (it.got === 1 || w.quiet < 1 || away(it, w) > 60) return
    const before = Math.floor(it.got * 8)
    it.got = Math.min(1, it.got + dt / it.takes)
    if (Math.floor(it.got * 8) !== before) w.noise('drip', it.x, it.y - 20)
    if (it.got < 1) return
    mend(it, w, 'splash')
    w.puff({
      x: it.x,
      y: it.y - 24,
      wide: 12,
      vy: -60,
      count: 12,
      colors: ['#a5f3ee', cream],
      life: 0.8,
    })
  },
  paint(it, b, w) {
    const { d, disk } = b
    const x = R(it.x)
    const { y } = it
    b.ctx.drawImage(masonry(), x - 25, y - 26)
    disk(ink, x, y - 26, 21, 6)
    disk('#0b1030', x, y - 26, 19, 5)
    if (it.got === 1) {
      disk('#1f5a7d', x, y - 25, 18, 4)
      disk('#ffdc94', x + 4, y - 25, 6, 2)
      const sway = w.reduced ? 0 : R(1.6 * S(w.time * 1.3))
      d('#5fb7c6', x - 13 + sway, y - 26, 9, 1)
      d('#1f5a7d', x + 1 + sway, y - 25, 6, 1)
      return emit(b.ctx, x, y - 28, 40, cool, 0.6)
    }
    const turn = Math.floor(w.time * (w.reduced ? 1 : 2.4)) % 8
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * Math.PI - Math.PI / 2
      const late = (turn - i + 8) % 8
      const done = i < Math.floor(it.got * 8)
      const tone = done ? '#a5f3ee' : ([cream, '#a59cb4', '#6d6685'][late] ?? '#3a3f6c')
      d(tone, x - 1 + R(13 * Math.cos(a)), y - 27 + R(3.4 * S(a)), 3, 2)
    }
  },
}
/**
 * An old well in which nothing but eight dots go round: whatever should be in it is still loading. It
 * goes on only while she sits beside it, `takes` seconds in all, one drop for every dot. Then the
 * water is there, and the moon in it. `sets`
 */
export const loadingWell = make(well, { w: 50, h: 32, takes: 6 })

const bricks = (b, w, h) => {
  const { d } = b
  d('#463148', 0, 0, w, h)
  for (let j = 0; j * 8 < h; j++)
    for (let i = 0; i * 16 < w + 8; i++) {
      const x = i * 16 - (j % 2 ? 8 : 0)
      d(speck(i, j, 3) < 0.4 ? '#5a3a4c' : '#714052', x, j * 8, 15, 7)
      d(j ? '#ad6059' : peach, x, j * 8, 15, 1)
    }
}
const chosen = {
  returns: true,
  reach: 12,
  layer: -1,
  start(it) {
    it.held = false
    it.off = 0
    it.v = 0
  },
  prompt: (it) => (it.held ? 'Let go' : 'Drag'),
  use(it, w, h) {
    it.held = !it.held
    it.off = it.x - h.x
    w.noise(it.held ? 'lift' : 'switch', it.x, it.y - it.h / 2)
    return 'operate'
  },
  step(it, w, dt) {
    const { hero: h } = w
    if (it.held && (Math.abs(h.x + it.off - it.x) > 72 || Math.abs(h.y - it.y) > 90 || h.ride))
      it.held = false
    if (it.held) return drag(it, w, dt)
    // Let go, it comes down square by square until something holds it.
    it.v = fits(it, w, it.x, it.y + 1) ? it.v + 700 * dt : 0
    for (let n = Math.floor(it.v * dt + 0.5); n > 0 && fits(it, w, it.x, it.y + 1); n--)
      w.glide(it, it.x, it.y + 1)
  },
  // A floor for whoever jumps onto it, and no wall for whoever is behind it.
  box: (it) => ({
    left: R(it.x) - it.w / 2,
    right: R(it.x) + it.w / 2,
    top: R(it.y) - it.h,
    bottom: R(it.y),
    ledge: true,
  }),
  paint(it, b, w) {
    const { d, ctx } = b
    const x = R(it.x) - it.w / 2
    const y = R(it.y) - it.h
    if (Math.abs(it.x - it.homeX) > 1) empty(d, R(it.homeX) - it.w / 2, it.homeY - it.h, it.w, it.h)
    it.image ??= plate(it.w, it.h, (own) => (it.paint ?? bricks)(own, it.w, it.h))
    ctx.drawImage(it.image(), x, y)
    const march = w.reduced ? 0 : Math.floor(w.time * 5)
    marching(d, x - 1, y - 1, it.w + 2, it.h + 2, march)
    if (!it.held) return
    const side = it.off < 0 ? x + it.w : x
    upright(b, side, y + it.h / 2 + 14, 1)
  },
}
const fits = (it, w, x, y) => boxFits(w, it, R(x) - it.w / 2, y - it.h, R(x) + it.w / 2, y)
function drag(it, w, dt) {
  const want = it.homeX + 16 * R((w.hero.x + it.off - it.homeX) / 16)
  const goal = clamp(want, it.homeX - it.range, it.homeX + it.range)
  for (let n = Math.min(Math.abs(goal - it.x), 2); n > 0; n--) {
    const x = it.x + Math.sign(goal - it.x)
    // Over a step of one square it is lifted, everything else stops it.
    const up = [0, 16].find((one) => fits(it, w, x, it.y - one))
    if (up === undefined) return
    w.glide(it, x, it.y - up)
  }
  if (it.y < it.homeY && fits(it, w, it.x, it.y + 1)) w.glide(it, it.x, it.y + Math.ceil(90 * dt))
}
// What is there when something has been taken away: the grey squares of nothing.
function empty(d, x, y, w, h) {
  d('#4c4866', x, y, w, h)
  for (let v = 0; v < h; v += 4) for (let u = v % 8; u < w; u += 8) d('#6d6685', x + u, y + v, 4, 4)
  d(ink, x, y, w, 1)
  d(ink, x, y, 1, h)
}
function marching(d, x, y, w, h, shift) {
  const dash = (n) => (((n - shift) % 6) + 6) % 6 < 3
  const edge = (n, u, v) => d(dash(n) ? '#fffdf2' : ink, u, v, 1, 1)
  for (let i = 0; i < w; i++) {
    edge(i, x + i, y)
    edge(-i, x + i, y + h - 1)
  }
  for (let j = 0; j < h; j++) {
    edge(w + j, x + w - 1, y + j)
    edge(-j, x, y + j)
  }
  for (const u of [x, x + (w >> 1), x + w - 1])
    for (const v of [y, y + h - 1]) {
      d(ink, u - 2, v - 2, 5, 5)
      d('#fffdf2', u - 1, v - 1, 3, 3)
    }
}
/**
 * Something that is still selected: a dashed line runs round it. E takes hold of it, and it slides along
 * with her a square at a time, up to `range` pixels from its place, over steps of one square; E lets go
 * and it drops onto whatever is there. She can stand on it and walk through it, and where it was there
 * is nothing at all. `w` and `h` in pixels (whole squares), `paint(b, w, h)` for your own piece.
 */
export const selection = make(chosen, { w: 48, h: 32, range: 96 })

const tag = {
  layer: 3,
  start(it) {
    it.wait = 0
  },
  step(it, w, dt) {
    const still = Math.abs(w.hero.vx) < 1 && w.hero.ground && inside(it, w.hero, 6)
    it.wait = still ? it.wait + dt : 0
  },
  near(it, b, w) {
    if (it.wait < 1.1) return
    const wide = measure(it.text, 'plain') + 8
    const x = R(w.hero.x) + 12
    const y = R(w.hero.y) - 50
    b.d(ink, x - 1, y - 1, wide + 2, 15)
    b.d('#ffe9ac', x, y, wide, 13)
    b.d('#fffdf2', x, y, wide, 1)
    write(b, it.text, x + 4, y + 3, { color: '#3a3656' })
  },
}
/**
 * The small yellow label that comes up when somebody rests on a thing for a second: `text` is what the
 * page called it. Put it over anything that stands there, `w` by `h` pixels.
 */
export const tooltip = make(tag, { w: 32, h: 40, text: 'untitled' })

// ---- the same again ----

const things = {
  mushroom: plate(26, 26, ({ d, disk }) => {
    d(ink, 9, 12, 8, 14)
    d('#5fbab5', 10, 12, 6, 14)
    d('#337286', 14, 13, 2, 13)
    disk(ink, 13, 9, 12, 8)
    disk('#2f8f92', 13, 9, 11, 7)
    disk('#4fbfae', 12, 7, 8, 4)
    d('#d8ffe0', 8, 4, 3, 2)
    d('#d8ffe0', 15, 6, 3, 2)
    d('#d8ffe0', 5, 9, 2, 1)
    d('#a8f4cb', 6, 3, 8, 1)
    d('#173445', 3, 13, 20, 1)
  }),
  stone: plate(26, 26, (b) => {
    b.rock(13, 25, 12, 19)
    b.d('#a8f4cb', 6, 6, 8, 1)
    b.d('#52b19b', 5, 7, 11, 1)
    b.d(ink, 15, 12, 1, 5)
    b.d(ink, 16, 16, 1, 3)
  }),
  bush: plate(26, 26, ({ d, disk }) => {
    disk(ink, 13, 17, 13, 9)
    disk('#173445', 13, 17, 12, 8)
    disk('#2d5a5c', 10, 14, 8, 5)
    disk('#4f8468', 9, 12, 5, 3)
    disk('#2d5a5c', 19, 17, 5, 4)
    for (const [x, y] of [
      [7, 18],
      [13, 14],
      [18, 19],
    ]) {
      d(red, x, y, 2, 2)
      d(peach, x, y, 1, 1)
    }
    // The one broken twig.
    d('#6d3945', 20, 6, 1, 6)
    d('#6d3945', 21, 5, 3, 1)
  }),
}
const alike = {
  layer: -1,
  start(it, w) {
    it.bow = 0
    it.done = w.kept(it)
    it.w = (it.count - 1) * it.gap + 26
  },
  // Which of them she stands at.
  prompt(it, w) {
    return it.odd && !it.done && oddAt(it, w.hero.x) ? 'Tap' : null
  },
  use(it, w) {
    it.done = true
    mend(it, w, 'pop')
    const x = placeOf(it, it.odd - 1)
    w.puff({ x, y: it.y - 12, count: 12, vy: -50, spread: 40, colors: [cream, peach, '#a8f4cb'] })
  },
  step(it, w, dt) {
    const near = Math.abs(w.hero.x - it.x) < it.w / 2 && Math.abs(w.hero.y - it.y) < 30
    const goal = near ? clamp(w.hero.vx / 60, -3, 3) : 0
    it.bow += (goal - it.bow) * Math.min(1, dt * 9)
  },
  paint(it, b, w) {
    const image = things[it.of]()
    const bow = R(it.bow)
    for (let i = 0; i < it.count; i++) {
      if (it.done && i === it.odd - 1) continue
      const x = R(placeOf(it, i)) - 13
      // They all bow for the same step, wherever she put it down.
      b.ctx.drawImage(image, 0, 13, 26, 13, x, it.y - 12, 26, 13)
      b.ctx.drawImage(image, 0, 0, 26, 13, x + bow, it.y - 25, 26, 13)
      // One of them looks, when she is not moving.
      if (i !== it.odd - 1 || Math.abs(w.hero.vx) > 1 || w.time % 4.1 < 0.2) continue
      for (const u of [9, 15]) {
        b.d(ink, x + u - 1, it.y - 14, 4, 4)
        b.d(cream, x + u, it.y - 13, 2, 2)
      }
    }
  },
}
const placeOf = (it, i) => it.x + (i - (it.count - 1) / 2) * it.gap
const oddAt = (it, x) => Math.abs(placeOf(it, it.odd - 1) - x) < 14
/**
 * The same thing several times over, down to the same broken twig, and all of them bow when she passes
 * one. `of` mushroom, stone or bush, `count`, `gap` in pixels. With `odd` (1 is the first) one of them
 * is not the same: it opens its eyes when she stands still, and a tap makes it pop. `sets`
 */
export const copies = make(alike, { h: 24, of: 'bush', count: 3, gap: 34, odd: 0 })

// ---- light and water ----

const lantern = {
  layer: -1,
  start(it) {
    it.on = it.lit
  },
  prompt: (it) => (it.on ? 'Put out' : 'Light'),
  use(it) {
    it.on = !it.on
    return 'light'
  },
  light: (it) => (it.on ? { x: it.x, y: it.y - 34, radius: it.size * 0.6 } : null),
  paint(it, b, w, t) {
    const { d, ctx } = b
    const x = R(it.x)
    const { y } = it
    if (it.on) {
      ctx.save()
      for (const [part, alpha] of [
        [1, 0.1],
        [0.72, 0.13],
        [0.44, 0.18],
      ]) {
        const n = R(it.size * part)
        ctx.globalAlpha = alpha
        d('#ffb45c', x - (n >> 1), y - 34 - (n >> 1), n, n)
      }
      ctx.restore()
      // In the dark it opens a square, too, as well as round lights can.
      if (w.dark > 0.05)
        for (const u of [-1, 0, 1])
          for (const v of [-1, 0, 1])
            emit(ctx, x + (u * it.size) / 3, y - 34 + (v * it.size) / 3, it.size / 4, gold, 0.4)
    }
    d(ink, x - 3, y - 26, 6, 28)
    d('#6d3945', x - 2, y - 26, 4, 26)
    d(rose, x - 2, y - 26, 1, 26)
    d(ink, x - 6, y - 42, 12, 17)
    d(rose, x - 5, y - 41, 10, 2)
    d(rose, x - 5, y - 27, 10, 1)
    d(it.on ? '#ffb45c' : '#2d2a4c', x - 4, y - 38, 8, 10)
    if (!it.on) return
    d(cream, x - 2, y - 36, 4, 6)
    for (let i = 0; i < 3; i++)
      moth(d, x, y - 34, it.size * (0.24 + 0.07 * i), t * 0.13 + i * 0.37, t + i)
  },
}
// Moths fly round a light as it is.
function moth(d, x, y, r, at, t) {
  const u = (at % 1) * 4
  const side = Math.floor(u)
  const along = (u - side) * 2 * r - r
  const [dx, dy] = [
    [along, -r],
    [r, along],
    [-along, r],
    [-r, -along],
  ][side]
  d('#e8d9c0', x + dx, y + dy, Math.floor(t * 5) % 2 ? 3 : 1, 1)
}
/** A lamp whose light is a square, `size` pixels wide, and the moths fly round it in squares. E lights it and puts it out; `lit` */
export const squareLamp = make(lantern, { w: 12, h: 42, size: 104, lit: true })

const fall = {
  layer: -2,
  start(it) {
    it.beat = 0
  },
  step(it, w, dt) {
    if (!inside(it, w.hero)) return
    it.beat += dt * 6
    if (it.beat < 1) return
    it.beat = 0
    w.noise('drip', it.x, w.hero.y - 30, { volume: 0.5 })
    w.puff({
      x: w.hero.x,
      y: w.hero.y - 34,
      vy: -24,
      spread: 40,
      count: 3,
      colors: ['#a5f3ee'],
      life: 0.4,
    })
  },
  paint(it, b, w, t) {
    const { d } = b
    const x = R(it.x)
    const top = it.y - it.h
    const hole = topOf(Math.round((top + it.h * it.gap - 4) / 16))
    stream(d, x, top, hole, t, 0)
    stream(d, x, hole + 16, it.y, t, 5)
    // Nothing runs through this one square, and somebody has noticed.
    d(ink, x - 9, hole + 15, 18, 3)
    d(violet, x - 8, hole + 15, 16, 1)
    small.up(b, x, hole + 15, it.x < w.hero.x ? 1 : -1)
    d('#2f7f97', x - 15, it.y - 1, 30, 2)
    for (let n = 0; n < 9; n++)
      d(n % 3 ? '#a5f3ee' : cream, x - 13 + n * 3, it.y - 2 - (R(t * 7 + n * 5) % 4), 2, 1)
  },
}
function stream(d, x, top, end, t, salt) {
  d('#2f7f97', x - 8, top, 16, end - top)
  d('#1f5a7d', x - 8, top, 2, end - top)
  d('#1f5a7d', x + 1, top, 3, end - top)
  for (const [n, u] of [-6, -4, -1, 0, 5, 6].entries())
    for (let v = (R(t * 80) + n * 11 + salt) % 29; v < end - top - 2; v += 29)
      d(n % 2 ? '#a5f3ee' : '#5fb7c6', x + u, top + v, 1, Math.min(8 + n * 2, end - top - v))
}
/**
 * A narrow waterfall, `h` high, with one square in which there is no water: it stops above and goes on
 * below, and a small bird sits there perfectly dry. `gap` is how far down, 0 to 1.
 */
export const gapFall = make(fall, { w: 16, h: 150, gap: 0.45 })
