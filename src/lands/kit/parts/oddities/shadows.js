import { ink, rose, peach } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'
import { pose } from '../creatures/art.js'
import { outlook, parallax } from '../squares/hole.js'
import { make, groundAt, frame } from './shared.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'

const R = Math.round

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
      it.y = groundAt(w, it.x, it.y) ?? it.y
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
  // What stands before it now is seen in it a second later, or as many as it is `late`.
  step(it, w) {
    if (w.ticks % 4) return
    const { x, y, dir, low } = w.hero
    it.seen.push({ x, y, dir, low })
    if (it.seen.length > 30 * it.late) it.seen.shift()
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
 * A standing mirror that shows this place as it used to be, and her in it a second late, or `late` seconds.
 * `view` is one of those of a `hole`.
 */
export const oldMirror = make(mirror, { w: 30, h: 54, view: 'room', late: 1 })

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
      return { x, y: groundAt(w, x, it.y) }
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
