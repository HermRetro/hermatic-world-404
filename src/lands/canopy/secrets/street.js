import { cream, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { flock } from '../../kit/parts/creatures/index.js'
import { wings } from '../../kit/parts/creatures/wings.js'
import { done } from '../../kit/parts/finds/done.js'
import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { at } from '../../kit/place.js'
import { drawn } from '../../kit/text/pages.js'
import { broken } from '../../kit/text/write.js'
import { prompts } from '../../words.js'
import drawings from '../drawings.js'
import { labels, papers, prints, signs } from '../texts.js'

// What there is to read along the Street and above it, and a secret for whoever counts finches.
const R = Math.round
const S = Math.sin
const pages = drawn(papers, drawings)

// ---- nine finches on a rail ----

const rail = decor({
  w: 100,
  h: 22,
  layer: -1,
  paint(b, w, h) {
    for (const u of [2, 48, 94]) {
      b.d(ink, u - 1, 0, 5, h)
      b.d('#9f514b', u, 1, 3, h - 1)
    }
    b.d(ink, 0, 5, w, 5)
    b.d('#d48a59', 0, 6, w, 2)
    b.d('#8d4c47', 0, 8, w, 1)
  },
})
// Its paint has come off a little at the beak, and it has a peg for a tail.
const peg = {
  layer: 3,
  touchedBy: { bobbin: true },
  reach: 13,
  start: (it, w) => void ((it.open = w.kept(it) ? 1 : 0), (it.pulled = -9)),
  prompt: (it, w) => (w.time - it.pulled > 1 ? prompts.pull : null),
  use(it, w) {
    it.pulled = w.time
    w.noise('creak', it.x, it.y)
    done(w, it)
    return 'lever'
  },
  step(it, w, dt) {
    const goal = w.kept(it) ? 1 : 0
    it.open = w.reduced ? goal : Math.min(goal, it.open + dt * 0.9)
  },
  paint(it, b, w, t) {
    const age = w.time - it.pulled
    const dips = age < 0.6 && !w.reduced ? R(4 * S((age / 0.6) * Math.PI)) : 0
    const [x, y] = [R(it.x), R(it.y) - 17 + dips]
    cupboard(b, x - 52, R(it.y), it.open, w.reduced ? 0 : t)
    b.d(ink, x - 1, y - 1, 3, 5)
    wings.finch.draw(it, b, w, 0, x, y, -1, 'sit')
    b.d('#d48a59', x + 4, y - 4, 4, 2)
    b.d('#9f514b', x - 5, y - 8, 1, 2)
  },
}
/** What the innkeeper sleeps in, or has slept in, or would: one for every guest she never had. */
function cupboard(b, x, y, open, t) {
  const wide = R(29 * open)
  // It hangs from the roots of the meadow, by two hooks.
  for (const u of [-22, 19]) {
    b.d(ink, x + u - 1, y - 98, 5, 25)
    b.d('#d48a59', x + u, y - 97, 3, 24)
    b.d(ink, x + u - 3, y - 101, 9, 5)
    b.d('#c5b6b1', x + u - 2, y - 100, 7, 2)
  }
  b.d(ink, x - 33, y - 78, 66, 6)
  b.d('#d48a59', x - 32, y - 77, 64, 2)
  b.d('#9f514b', x - 32, y - 75, 64, 2)
  b.d(ink, x - 30, y - 74, 60, 48)
  b.d('#41234b', x - 28, y - 72, 56, 44)
  b.d('#8d4c47', x - 28, y - 68, 56, 2)
  for (const [n, [tone, light]] of [['#c5b6b1', cream], ['#8e79b8', '#b7a5d6'], ['#4a9392', '#a5d8d8'], ['#d9655a', '#ee8a5e']].entries()) {
    const u = x - 21 + n * 14
    const sways = R(S(t * 1.1 + n) * 1.2)
    b.d(ink, u - 5, y - 67, 12, 30 + (n % 2) * 4)
    b.d(tone, u - 4, y - 66, 10, 28 + (n % 2) * 4)
    b.d(light, u - 4 + sways, y - 66, 4, 26)
    b.d(cream, u - 1, y - 66, 4, 2)
    // Each with a cap of its own, and every cap with a bobble.
    b.d(ink, u - 3, y - 72, 8, 4)
    b.d(light, u - 2, y - 71, 6, 3)
    b.d(cream, u + 5 + sways, y - 69, 2, 2)
  }
  emit(b.ctx, x, y - 48, 40, '#ffbe74', 0.35 * open)
  // Two doors that open to the sides.
  for (const side of [-1, 1]) {
    const from = side < 0 ? x - 30 : x + 30 - (29 - wide)
    if (wide < 29) {
      b.d(ink, from, y - 74, 30 - wide, 48)
      b.d('#6d3945', from + 1, y - 72, 28 - wide, 44)
      b.d('#9f514b', from + 1, y - 72, 28 - wide, 1)
      // Two panels, each with a finch cut out of it, and a knob.
      for (const v of wide < 14 ? [-68, -47] : []) {
        b.d('#41234b', from + 4, y + v, 21 - wide, 16)
        b.d('#9f514b', from + 4, y + v + 16, 21 - wide, 1)
        if (wide < 4) (b.d('#d48a59', from + 11, y + v + 6, 6, 4), b.d('#d48a59', from + 15, y + v + 4, 4, 3))
      }
      b.d('#ffcc87', side < 0 ? from + 25 - wide : from + 2, y - 50, 2, 3)
    }
    b.d('#9f514b', side < 0 ? x - 34 : x + 30, y - 73, R(4 * open), 46)
  }
} // prettier-ignore

const balcony = [
  at(90, 24, { kind: rail, w: 100, h: 22, dx: 2 }),
  at(89, 24, flock({ id: 'rail-finches', n: 8, home: [0, -150], goal: [2, -16], weighs: 0, shy: 34 })),
  at(93, 24, { kind: peg, id: 'scarf', w: 16, h: 26, dx: -2 }),
]

// ---- papers ----

const post = decor({
  w: 10,
  h: 46,
  layer: -2,
  paint(b, w, h) {
    b.d(ink, 1, 0, 8, h)
    b.d('#6d3945', 2, 1, 6, h - 1)
    b.d('#d48a59', 2, 1, 1, h - 1)
    b.d('#c2453f', 1, 6, 8, 3)
  },
})
// Burnt into the lid of the queen's box, wherever that is.
const stamp = {
  start: (it) => void (it.beside = false),
  step(it, w) {
    it.box ??= it.land.things.find((one) => one.what === 'queen')
    it.x = it.box.x
    it.y = it.box.y
    if (w.carried !== it.box) mention(it, w, prints.queen)
  },
}

export const street = [
  balcony,
  at(145, 35, { kind: post, w: 10, h: 46, dx: 6 }),
  at(145, 35, note({ id: 'page:nell-4', lies: 'pinned', dx: 6 })),
  at(117, 35, sign({ id: 'notice', text: broken(signs.notice), width:84, up:32, look: 'board' })),
  at(130, 35, { kind: stamp, id: 'stamp', w: 12, h: 14, free: true }),
  at(109, 35, sign({ id: 'menu', text: prints.menu, stuff: 'pale', up: 27, dx: -37 })),
  at(
    4,
    4,
    note({
      id: 'ropeway-note',
      ...papers.ropeway,
      leaves: pages.ropeway,
      look: 'child',
      lies: 'pinned',
    }),
  ),
  at(100, 32, note({ id: 'hat-shop', ...papers.hatShop, leaves: pages.hatShop, look: 'torn', lies: 'flat', dx: -7 })), // prettier-ignore
  // The middle of the nest lies two squares below its rim.
  at(136, 8, sign({ id: 'high-street', text: signs.nest, dx: 4, up: 49 })),
  at(186, 45, label({ id: 'boot-tag', text: labels.boot, look: 'tag', up: 14, free: true, dx: 10 })),
].flat(2)
