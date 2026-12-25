import { ink } from '../../../art/brush.js'
import { decor, still } from '../../kit/paint/decor.js'
import { inscribe, sizeOfText } from '../../kit/parts/notes/shared.js'
import { at } from '../../kit/place.js'
import { signs } from '../texts.js'
import { boards, faded, lying } from './wood.js'

// Four painted ghosts on springs. They have rusted in the middle of saying it; whoever brushes past them gets
// the rest, on a board.
const R = Math.round
const S = Math.sin
const lasts = 3.4
const sheet = ['#6b7486', '#a3aaa8', '#dfe0cf']

const looks = {
  // Arms up, mouth open: the one everybody knows.
  tall: { h: 34, half: 9, eyes: [-4, 2], mouth: [-2, 13, 5, 5], arms: [-9, -7] },
  // The same one again, by somebody who was in a hurry.
  copied: { h: 32, half: 9, eyes: [-3, 2], mouth: [-1, 14, 3, 4], arms: [-6, -8], thin: true },
  // Broad, looking down past its own hem.
  low: { h: 24, half: 13, eyes: [-7, -1], mouth: [-5, 13, 6, 1], arms: [1, 3], down: true },
  // Looking over its shoulder.
  worried: { h: 33, half: 8, eyes: [1, 5], mouth: [2, 13, 3, 3], arms: [-1, -11], back: true },
}
const drawing = (name) =>
  still(46, 44, (b, w, h) => {
    const { h: tall, half, eyes, mouth, arms, thin, down, back } = looks[name]
    const x = w / 2
    const top = h - tall
    for (const [n, side] of [-1, 1].entries())
      for (const [m, tone] of [ink, sheet[n ? 0 : 1]].entries())
        b.line(
          tone,
          x + side * (half - 3),
          top + 15,
          x + side * (half + 7),
          top + 15 + arms[n],
          5 - 2 * m,
        )
    for (let v = 0; v < tall; v++) {
      const u = v / tall
      const wide = R(
        half * Math.min(1, Math.sqrt(1 - Math.max(0, 1 - v / (half * 1.1)) ** 2)) + u * u * 3,
      )
      // The hem is cut in waves, and splinters stick out of it.
      const end = v > tall - 5 ? 5 - (tall - v) : 0
      for (let i = -wide; i < wide; i++) {
        if (end && Math.abs((i + 40) % 7) < end) continue
        const edge = i < -wide + 1 || i > wide - 2
        const tone = edge ? ink : i < -wide * 0.35 ? sheet[2] : i < wide * 0.5 ? sheet[1] : sheet[0]
        b.d(thin && (i * 3 + v * 5) % 11 === 0 ? sheet[0] : tone, x + i, top + v, 1, 1)
      }
    }
    for (const u of eyes) {
      b.d(ink, x + u, top + 7, 3, down ? 2 : 5)
      if (back) b.d(sheet[2], x + u + 2, top + 8, 1, 2)
    }
    const [mx, my, mw, mh] = mouth
    b.d(ink, x + mx, top + my, mw, mh)
    // Rust has run down from the screws that hold it.
    for (const v of [tall - 12, tall - 7]) {
      b.d('#694459', x - 1, top + v, 2, 2)
      b.d(faded[2], x, top + v + 2, 1, 3)
    }
  })
const drawings = Object.fromEntries(Object.keys(looks).map((name) => [name, drawing(name)]))

/** A spring of `n` turns from `y` up to `top`, bent aside by `lean`. */
function spring(b, x, y, top, lean) {
  for (let v = 0; v < y - top; v++) {
    const u = v / (y - top)
    const at = x + R(lean * u * u) + R(4 * S(v * 1.15))
    b.d(ink, at - 1, y - v, 4, 2)
    b.d(v % 3 ? '#694459' : faded[2], at, y - v, 2, 1)
  }
}

const kind = {
  layer: -1,
  start(it) {
    it.hit = -99
    it.way = 1
  },
  step(it, w) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 15 && Math.abs(h.y - it.y) < 46
    if (near && !it.near && w.time - it.hit > lasts * 0.5) {
      it.hit = w.time
      it.way = Math.sign(h.vx) || 1
      w.noise('spring', it.x, it.y - 20)
      w.noise('creak', it.x, it.y - 30, { note: 7 })
    }
    it.near = near
  },
  paint(it, b, w) {
    const since = w.time - it.hit
    const out = since < lasts
    const calm = w.reduced ? 0 : Math.exp(-since * 1.4)
    const lean = out
      ? it.way *
        (6 * Math.min(1, since * 8) * (since > lasts - 0.4 ? 0.4 : 1) + 13 * calm * S(since * 15))
      : 4
    const up = 11 + (out ? 5 : 0)
    b.d(ink, it.x - 9, it.y - 3, 18, 3)
    b.d(boards.dark, it.x - 8, it.y - 2, 16, 2)
    spring(b, it.x, it.y - 3, it.y - up - 3, lean)
    drawings[it.look](b.ctx, it.x + R(lean), it.y - up + 1)
    if (out) board(it, b, w, R(lean), up)
  },
}

function board(it, b, w, lean, up) {
  const { w: wide, h: tall } = sizeOfText(it.text, 'plain', 110)
  const x = it.x + lean
  const y = it.y - up - looks[it.look].h - tall - 12
  b.d(ink, x - 1, y + tall + 4, 3, 10)
  lying(b, x - (wide >> 1) - 6, y - 4, wide + 12, tall + 8, { ...boards, body: '#c9ab8a', face: '#e2c79a', light: '#fff3bb', dark: '#8d6f74' }) // prettier-ignore
  inscribe(b, w, it.text, x + 1, y, { width: 110, color: '#41234b' })
}

const ghost = (n, look, more = {}) => ({
  id: 'painted-ghost-' + (n + 1),
  kind,
  look,
  text: signs.ghosts[n],
  w: 20,
  h: 46,
  ...more,
})

// Out of the drop there is a way up by three ledges. Whoever built the ride painted a hand beside each, in the paint
// that glows, for those whose cart did not go on.
const hand = decor({
  w: 22,
  h: 30,
  layer: -4,
  light: { y: -14, radius: 34, color: '#8fc7b4', power: 0.8 },
  paint(b, w, h) {
    const [dim, bright] = ['#5fa08f', '#c4ecd2']
    // One finger up, three folded, a thumb and a cuff.
    b.d(dim, 8, h - 28, 5, 15)
    b.d(bright, 8, h - 28, 3, 14)
    b.d(dim, 5, h - 17, 14, 9)
    b.d(bright, 5, h - 17, 12, 7)
    for (const x of [12, 15]) b.d('#2f2340', x, h - 17, 1, 5)
    b.d(bright, 3, h - 14, 3, 5)
    b.d(dim, 6, h - 6, 11, 4)
    for (let n = 0; n < 4; n++) b.d(bright, 6 + n * 3, h - 6, 2, 4)
  },
})

export const ghosts = [
  ...[54, 51, 48].map((row) => at(112, row, { kind: hand, w: 20, h: 28, dx: 10, dy: -8, free: true })),

  at(126, 32, ghost(0, 'tall')),
  at(120, 38, ghost(1, 'copied')),
  at(114, 43, ghost(2, 'low', { dx: 3 })),
  at(125, 55, ghost(3, 'worried')),
]
