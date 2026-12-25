import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, holderOf, release } from '../../kit/parts/loads/holders.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { toward } from '../../kit/parts/machinery.js'
import { prints } from '../texts.js'
import { ink, paper, wood } from '../look/tones.js'
import { across, isDry, onSide } from './sides.js'
import { dry } from './line.js'
import { high, slide, wide } from './slides.js'

// The exhibit of the month: a glass case without a door. Whatever becomes a book inside of it is inside of it. The
// lamp beside it throws a picture for that book onto the screen under the gallery.
const R = Math.round
const box = { w: 48, h: 48 }
const glass = still(box.w + 4, box.h + 2, ({ d, ctx }, w, h) => {
  ctx.globalAlpha = 0.2
  d('#b7e3d0', 2, 2, w - 4, h - 10)
  ctx.globalAlpha = 0.5
  for (let n = 0; n < 26; n++) d('#eefaf0', 10 + (n >> 1), 30 - n, 3)
  for (let n = 0; n < 12; n++) d('#eefaf0', 34 + (n >> 1), 18 - n, 2)
  ctx.globalAlpha = 1
  for (const u of [1, w - 4]) {
    d(ink, u - 1, 1, 5, h - 2)
    d('#d6a066', u, 2, 2, h - 8)
  }
  d(ink, 0, 0, w, 4)
  d('#ffcc87', 1, 1, w - 2)
  d('#d6a066', 1, 2, w - 2)
  d(ink, 0, h - 9, w, 9)
  d(wood.light, 1, h - 8, w - 2, 2)
  d(wood.face, 1, h - 6, w - 2, 5)
  // A cushion without a dent.
  d(ink, 13, h - 14, 26, 6)
  d('#7a3a52', 14, h - 13, 24, 4)
  d('#a4566a', 14, h - 13, 24)
  // Its card.
  d(paper.light, 20, h - 6, 12, 4)
  d(ink, 22, h - 5, 8)
})

const held = rest({ takes: () => false, sets: undefined, keep: true, back: true })
const isInside = (it, one) =>
  Math.abs(one.x - it.x) < box.w / 2 + 2 && one.y > it.y - box.h && one.y - one.h / 2 < it.y

const kind = {
  ...held.kind,
  layer: 1,
  always: true,
  reach: 10,
  seat: (it) => [R(it.x), R(it.y) - 13],
  // Its lid is of glass too. A balloon by day comes no further than that.
  floor: (it, x, w) =>
    isDry(w, it.x, it.y - 4) && Math.abs(x - it.x) < box.w / 2 + 1 ? it.y - box.h - 1 : null,
  start(it, w) {
    held.kind.start(it)
    it.land.state.showcase = it
    it.shows = null
    it.lit = 0
  },
  step(it, w, dt) {
    held.kind.step(it, w)
    const stands = isDry(w, it.x, it.y - 4)
    // Under water again it is no case, and the book is a fish that has slept well.
    if (it.has && !stands) release(w, it.has)
    if (!it.has && stands) {
      const one = w.awake.find(
        (book) =>
          book.title &&
          !book.fish &&
          !book.gone &&
          book !== w.carried &&
          !holderOf(book) &&
          w.time - (book.since ?? -9) < 0.6 &&
          isInside(it, book),
      )
      if (one) keepIt(it, w, one)
    }
    if (it.has) it.shows = it.has.title
    it.lit = toward(it.lit, it.has ? 1 : 0, dt * 2.5)
    if (it.shows && it.has) mention(it, w, prints.slides[it.shows].shows)
  },
  prompt: (it, w) => (it.has && isDry(w, it.x, it.y - 4) ? 'Take' : null),
  wants: () => null,
  use: (it, w) => w.gear.tools.carry.lift(it.has),
  paint(it, b) {
    onSide(b, it, dry, [it.x - 26, it.x + 26], () => glass(b.ctx, it.x, it.y))
  },
}

function keepIt(it, w, one) {
  entrust(w, one, it)
  w.noise('glass', it.x, it.y - 20)
  w.noise('switch', it.x - 30, it.y - 10)
  done(w, it.land.state.lantern, { x: it.x, y: it.y - 24 })
  w.glance(it.x, it.y - 60, 2.4)
}

export const showcase = (options) => ({ kind, w: box.w, h: box.h, free: true, ...options })

// ---- the lamp that throws the picture, and the screen it falls on

const lamp = still(20, 18, ({ d, disk }, w, h) => {
  d(ink, 1, 2, 16, 12)
  d('#73463f', 2, 3, 14, 10)
  d('#d6a066', 2, 3, 14)
  d('#33253a', 5, 6, 8, 1)
  d('#33253a', 5, 8, 8, 1)
  disk(ink, 10, 3, 5)
  disk('#a08263', 10, 3, 3)
  d(ink, 3, h - 4, 3, 4)
  d(ink, 12, h - 4, 3, 4)
})
const screen = still(wide + 12, high + 22, ({ d }, w, h) => {
  d(ink, 0, 0, w, 7)
  d(wood.light, 1, 1, w - 2, 4)
  d(wood.rim, 1, 1, w - 2)
  d(ink, 3, 7, w - 6, h - 14)
  d(paper.face, 4, 7, w - 8, h - 15)
  d(paper.shade, 4, 7, w - 8, 2)
  d(ink, 1, h - 8, w - 2, 5)
  d(wood.light, 2, h - 7, w - 4, 2)
  // The string one pulls it down by.
  d(ink, w >> 1, h - 3, 1, 2)
  d(wood.rim, (w >> 1) - 1, h - 2, 3, 2)
})

const projector = {
  layer: -1,
  start: (it) => (it.land.state.lantern = it),
  paint(it, b) {
    const { lit, shows } = it.land.state.showcase
    onSide(b, it, dry, [it.x - 50, it.x + 90], () => {
      const { ctx, d } = b
      const [x, top] = [R(it.screen), R(it.y) - it.hangs]
      screen(ctx, x, top + high + 22)
      lamp(ctx, it.x, it.y)
      if (lit <= 0) return
      const [left, up] = [x - wide / 2, top + 10]
      ctx.globalAlpha = lit
      ctx.drawImage(slide(shows), left, up)
      // The beam, a row at a time, wider the higher it gets.
      const from = R(it.y) - 18
      const long = from - (up + high)
      ctx.globalAlpha = 0.13 * lit
      for (let v = 0; v < long; v += 2) {
        const part = v / long
        const half = 2 + (wide / 2 - 2) * part
        d('#fff3bb', it.x + (x - it.x) * part - half, from - v - 2, 2 * half, 2)
      }
      ctx.globalAlpha = 1
      emit(ctx, x, up + high / 2, 60, 0xffe2a0, 0.8 * lit)
      emit(ctx, it.x, from, 16, 0xfff3bb, 0.8 * lit)
    })
  },
}
/** `screen` is the column its picture hangs over, `hangs` how far above its foot the roller is fixed. */
export const lantern = ({ screen: col, ...options }) => ({
  kind: projector,
  w: 18,
  h: 18,
  screen: across(col),
  free: true,
  ...options,
})
