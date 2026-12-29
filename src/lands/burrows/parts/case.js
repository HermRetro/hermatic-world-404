import { ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { mention, sizeOfText } from '../../kit/parts/notes/shared.js'
import { write } from '../../kit/text/write.js'
import { ticket } from './booth.js'
import { people } from '../texts.js'
import { exhibit, linesFor } from './exhibits.js'

const R = Math.round
const high = 16
const widest = 118

const stand = still(28, 22, (b) => {
  b.d(ink, 0, 4, 28, 5)
  b.d('#c57351', 1, 5, 26, 3)
  b.d('#ffcc87', 1, 5, 26, 1)
  b.d(ink, 2, 9, 24, 13)
  b.d('#6d3945', 3, 9, 22, 12)
  b.d('#9f514b', 3, 9, 3, 12)
  b.d('#472a3c', 21, 9, 4, 12)
  // The card on its front, with two lines nobody can read from over there.
  b.d(ink, 7, 11, 14, 8)
  b.d('#f3e0bb', 8, 12, 12, 6)
  b.d('#694459', 10, 13, 8, 1)
  b.d('#694459', 10, 15, 6, 1)
})
const glass = still(24, 26, (b) => {
  b.d('#a59cb4', 0, 0, 24, 1)
  b.d('#a59cb4', 0, 0, 1, 26)
  b.d('#605878', 23, 0, 1, 26)
  b.d('#d8f4ff', 3, 3, 1, 13)
  b.d('#d8f4ff', 5, 3, 1, 6)
  b.d('#d8f4ff', 20, 15, 1, 6)
})

/** The two lines of a label, held out larger while she stands before it: `open` from 0 to 1. */
export function card(b, lines, x, bottom, open) {
  if (open <= 0) return
  const [wrong, right] = lines.map((text) => sizeOfText(text, 'small', widest - 12))
  const gap = 5
  const wide = Math.max(wrong.w, right.w) + 13
  const tall = Math.max(1, R((wrong.h + right.h + 2 * gap + 10) * open))
  const [left, top] = [R(x) - (wide >> 1), R(bottom) - tall]
  b.d(ink, left - 1, top - 1, wide + 2, tall + 2)
  b.d('#f3e0bb', left, top, wide, tall)
  b.d(peach, left, top, wide, 1)
  b.d('#cfa982', left, top + tall - 1, wide, 1)
  if (open < 1) return
  /** @type {{ font: 'small', align: 'center', width: number }} */
  const says = { font: 'small', align: 'center', width: widest - 12 }
  write(b, lines[0], R(x), top + 5, { ...says, color: '#2a2140' })
  b.d('#cfa982', left + 6, top + 6 + wrong.h + 2, wide - 12, 1)
  write(b, lines[1], R(x), top + 5 + wrong.h + 2 * gap, { ...says, color: '#694459' })
}

/** How far a card is held out, for a thing with `open`. True while she stands before it. */
export function unfold(it, w, dt, reach = 15) {
  const { hero } = w
  const there = Math.abs(hero.x - it.x) < reach && Math.abs(hero.y - it.y) < 20
  const goal = there ? 1 : 0
  if (w.reduced) it.open = goal
  else it.open += Math.max(-dt * 6, Math.min(dt * 6, goal - it.open))
  return there
}

const kind = {
  layer: -1,
  start(it) {
    it.open = 0
  },
  step(it, w, dt) {
    const shut = !it.open
    if (unfold(it, w, dt) && shut) w.noise('paper', it.x, it.y - high, { volume: 0.22, pitch: 0.48 })
    mention(it, w, linesFor(it.shows).join(' '))
  },
  paint(it, b) {
    stand(b.ctx, it.x, it.y)
    exhibit(b, it.shows, it.x, it.y - high)
    glass(b.ctx, it.x, it.y - high)
  },
  near: (it, b) => card(b, linesFor(it.shows), it.x, it.y - high - 34, it.open),
}

/** A case of the museum with one of the twelve `exhibits` in it. She reads its label by standing before it. */
export const showcase = ({ shows, ...more }) => ({ kind, shows, w: 28, h: 44, ...more })

/** Which label belongs to something she has brought. */
export function nameOf(one) {
  if (one.what === 'boot') return 'loanBoot'
  return one.what in names ? names[one.what] : one.what
}
const names = { clod: 'earth', torch: 'stick' }

const loans = {
  layer: -1,
  reach: 12,
  start(it) {
    it.open = 0
    it.has = it.held = null
  },
  seat: (it) => [it.x, it.y - high],
  step(it, w, dt) {
    unfold(it, w, dt)
    if (it.has) it.held = it.has
    else if (it.held) {
      const who = it.land.things.find((one) => one.name === 'curator')
      if (w.carried === it.held && who && Math.abs(who.x - it.x) < 330)
        w.say([people.curator.takeBack], who)
      it.held = null
    }
  },
  prompt: () => null,
  paint(it, b) {
    stand(b.ctx, it.x, it.y)
    if(!it.has) ticket(b,it.x,it.y-12)
  },
  near(it, b) {
    // Under this glass anything may stand, so it is only a frame and stays open to her.
    b.d('#a59cb4', it.x - 12, it.y - high - 26, 24, 1)
    b.d('#a59cb4', it.x - 12, it.y - high - 26, 1, 24)
    b.d('#605878', it.x + 11, it.y - high - 26, 1, 24)
    if (it.has) card(b, linesFor(nameOf(it.has)), it.x, it.y - high - 34, it.open)
  },
}

/** The case for what is on loan. The booth puts it there, and she may have it back. */
export const loanCase = (more = {}) => ({ kind: loans, w: 28, h: 44, ...more })
