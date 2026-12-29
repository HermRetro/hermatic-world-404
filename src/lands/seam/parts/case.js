import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { toward } from '../../kit/numbers.js'
import { ink } from '../look/tones.js'
import { cloth, joins, pattern, spine, threads } from './volume.js'

// The one bookcase that stands on both sides of the line and is the same on both. Five volumes are lent; once
// the thread runs through all of them it turns like a page, and there is something behind it.
const R = Math.round
const plinth = 10
const high = 26
const wide = 88
const tall = 63
const wood = { light: '#a99c94', face: '#7b7180', shade: '#4f4760', dark: '#332d49' }
const greys = ['#5b5672', '#6b6680', '#4d4a68', '#7a7488', '#575f7c']

const front = still(wide, tall, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d(wood.light, 1, 1, w - 2, 2)
  d(wood.face, 1, 3, w - 2, 3)
  for (const u of [1, w - 4]) {
    d(wood.face, u, 6, 3, h - 7)
    d(wood.light, u, 6, 1, h - 7)
  }
  // The upper shelf is full. They are bound in no colour anybody could name.
  d(wood.dark, 4, 6, w - 8, 18)
  for (let u = 4, n = 0; u < w - 6; n++) {
    const thick = 3 + ((n * 7) % 4)
    const tone = greys[(n * 3) % greys.length]
    const gap = (n * 5) % 4
    d(ink, u + thick, 7 + gap, 1, 17 - gap)
    d(tone, u, 8 + gap, Math.min(thick, w - 4 - u), 16 - gap)
    if (n % 3 === 0) d(cloth.gold, u, 12 + gap, Math.min(thick, w - 4 - u), 1)
    u += thick + 1
  }
  d(wood.light, 4, 24, w - 8, 1)
  d(wood.face, 4, 25, w - 8, 2)
  // The five gaps, each as wide as a volume, with a paper label under it.
  d('#191430', 4, 27, w - 8, h - plinth - 27)
  for (let n = 1; n < 5; n++) d('#262043', 3 + n * 16, 27, 1, h - plinth - 27)
  d(wood.light, 4, h - plinth, w - 8, 1)
  d(wood.face, 1, h - plinth + 1, w - 2, plinth - 2)
  for (let n = 0; n < 5; n++) {
    d(ink, 8 + n * 16, h - 7, 8, 4)
    d('#e8cf98', 9 + n * 16, h - 6, 6, 2)
  }
})

const gapsOf = (it) =>
  (it.gaps ??= it.land.things.filter((one) => one.berth).sort((a, b) => a.berth - b.berth))
const chain = (it) => gapsOf(it).map(({ has }, n, all) => joins(has, all[n + 1]?.has))

// The mirror copy from the Rim lives above the real spines. Without it a
// lens shows the ends of the player's own thread, including both halves of
// a false join whose height happens to be right.
function readBack(it, b, w) {
  const copy = w.on(it.land, 'pattern')
  if (!copy && it.readUntil <= w.time) return
  const gaps = gapsOf(it)
  const y = R(it.y) - 57
  for (const [n, gap] of gaps.entries()) {
    const x = R(gap.x) - 8
    const mark = copy ? pattern[n] : gap.has?.volume
    b.d(ink, x, y, 16, 18)
    if (!mark) continue
    spine(b, mark, x, y + 1, 16)
    if (it.readUntil <= w.time || !gap.has) continue
    const next = gaps[n + 1]?.has
    if (!next) continue
    const joined = joins(gap.has, next)
    const a = threads[gap.has.volume].right
    const z = threads[next.volume].left
    // The two combs meet at a join. A broken stitch leaves a gap.
    for (let j = 0; j < Math.max(a[1], z[1]); j++) {
      const at = y + 21 + j * 2
      b.d(ink, x + 11, at, 10, 2)
      const tone = joined ? '#b7e3d0' : '#e69b7d'
      if (j < a[1]) b.d(tone, x + 12, at, joined ? 4 : 3)
      if (j < z[1]) b.d(tone, x + 16 + (joined ? 0 : 1), at, joined ? 4 : 3)
    }
  }
}

const running = 1.6
const kind = {
  layer: -2,
  toolPoint: (it) => ({ x: it.x, y: it.y - 24 }),
  touchedBy: {
    lens(it, w) {
      it.readUntil = w.time + 12
      w.noise('lens-click', it.x, it.y - 24)
    },
  },
  start(it, w) {
    it.readUntil = 0
    it.open = w.kept(it)
    it.linked = null
    it.runs = null
    it.gleam = [0, 0, 0, 0]
  },
  step(it, w, dt) {
    const links = chain(it)
    for (let n = 0; n < 4; n++) {
      it.gleam[n] = Math.max(0, it.gleam[n] - dt)
      // One more piece of the thread holds.
      if (links[n] && it.linked && !it.linked[n]) {
        it.gleam[n] = 1.2
        w.noise('thread', gapsOf(it)[n].x + 8, it.y - 24)
      }
    }
    it.linked = links
    if (it.open) return
    if (!links.slice(0, 4).every(Boolean)) {
      it.runs = null
      return
    }
    it.runs = (it.runs ?? 0) + dt
    if (it.runs < running) return
    it.open = true
    w.noise('rope', it.x, it.y - 30)
    done(w, it, { x: it.x + 24, y: it.y - 24 })
  },
  paint(it, b, w) {
    front(b.ctx, it.x, it.y)
    const { d, ctx } = b
    const top = R(it.y) - plinth - high
    for (const [n, { has, x }] of gapsOf(it).entries()) {
      if (!has) continue
      const left = R(x) - 8
      const bright = it.gleam[n] > 0 || it.gleam[n - 1] > 0
      spine(b, has.volume, left, top, high, bright)
      if (!it.linked?.[n]) continue
      // Sewn together: the two spines have no edge between them.
      const v = top + high - 7 - threads[has.volume].right[0] * 7
      d(cloth.light, left + 15, v - 4, 2, 10)
      d(cloth.thread, left + 13, v, 6, 2)
    }
    readBack(it, b, w)
    if (it.runs === null || it.open) return
    // A light goes along the thread from the knot to the needle.
    const u = Math.min(1, it.runs / running) * 80
    const one = Math.min(4, Math.floor(u / 16))
    const has = gapsOf(it)[one].has
    if (!has) return
    const [from, to] = [threads[has.volume].left[0], threads[has.volume].right[0]]
    const v = top + high - 7 - (from + (to - from) * ((u % 16) / 16)) * 7
    d('#ffffff', it.x - 40 + u - 2, v - 1, 5, 4)
    emit(ctx, it.x - 40 + u, v, 30, 0xfff3bb, 0.9)
  },
}

const slot = (n) => {
  const made = rest({ takes: 'volume', sets: undefined, keep: true, back: true })
  return {
    ...made,
    w: 16,
    h: plinth + high,
    id: 'gap-' + n,
    berth: n,
    dx: (n - 3) * 16,
    kind: { ...made.kind, reach: 12, seat: (it) => [R(it.x), R(it.y) - plinth], paint: () => {} },
  }
}

/** Its square is the one in its middle; the gaps are the five squares round that. */
export const lentCase = (options) => [
  { kind, w: wide, h: tall, free: true, ...options },
  ...[1, 2, 3, 4, 5].map(slot),
]

// ---- its last upright, which turns like a page

const page = still(18, 64, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d(wood.face, 1, 1, w - 2, h - 2)
  d(wood.light, 1, 1, w - 2, 2)
  d(wood.light, 1, 1, 1, h - 2)
  d(wood.shade, w - 3, 3, 2, h - 4)
  for (const [v, tallness] of [
    [7, 20],
    [31, 24],
  ]) {
    d(wood.dark, 4, v, 10, tallness)
    d(wood.face, 5, v + 1, 8, tallness - 2)
    d(wood.light, 5, v + tallness - 2, 8, 1)
  }
  d(cloth.gold, 12, 34, 2, 5)
})

const turning = {
  layer: 1,
  mark: (it) => (it.turn < 0.7 ? 'left' : null),
  start(it, w) {
    it.turn = w.meets(it) ? 1 : 0
  },
  box: (it) =>
    it.turn < 0.7 ? { left: it.x - 7, right: it.x + 7, top: it.y - it.h, bottom: it.y } : null,
  step(it, w, dt) {
    const goal = w.meets(it) ? 1 : 0
    if (it.turn === goal) return
    if (it.turn === 0) w.noise('great-slide', it.x, it.y - 30)
    it.turn = toward(it.turn, goal, dt * 0.8)
    if (it.turn === 1) w.noise('paper', it.x, it.y - 30)
  },
  paint(it, b) {
    // Its hinge is on the far side, so it goes thin from the left.
    const [x, y] = [R(it.x) + 9, R(it.y) - 64]
    const left = Math.max(3, R(18 * Math.cos((it.turn * Math.PI) / 2)))
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - left, y, left, 64)
    ctx.clip()
    page(ctx, x - 9, y + 64)
    ctx.restore()
    if (left < 18) b.d(ink, x - left, y, 1, 64)
  },
}
export const lastUpright = (options) => ({ kind: turning, w: 16, h: 64, ...options })
