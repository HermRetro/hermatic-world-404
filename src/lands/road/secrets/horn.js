import { listener } from '../../kit/parts/tapes/listener.js'
import { enter } from '../../kit/parts/squares/moods.js'
import { roll } from '../../kit/parts/squares/moves.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { at } from './watch.js'

// 29. A flower like an ear, and it is not hard of hearing. To the tune of the way home whatever loose square is
// about on the road comes and sits down round it, for as long as somebody might tell a story.
const x = -385
const side = 16
const stays = 14
const hears = 1500
const unseen = 372
const busy = new Set(['home', 'leap', 'away', 'circle'])

/** Its place in the round, from the middle outwards. */
const seat = (n) => x + (n % 2 ? 1 : -1) * (2 + (n >> 1)) * side

// It comes tumbling like any other, sits, and gets up again when nothing more is played.
function circle(it, w) {
  const gap = it.goal - it.x
  if (w.time > it.until) return enter(it, 'wait', 1)
  if (Math.abs(gap) > side / 2) return void roll(it, w, Math.sign(gap), 0.09)
  if (!it.sat) ring(w, it.land, it.x, it.y - 8, { from: 4, to: 14, lasts: 0.5 })
  it.sat = true
}

function gather(it, w) {
  const loose = it.land.things.filter(
    (one) =>
      one.kind.square &&
      !one.gone &&
      !busy.has(one.mode) &&
      Math.abs(one.x - x) < hears &&
      w.carried !== one,
  )
  loose.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
  for (const [n, one] of loose.entries()) {
    const goal = seat(n)
    if (Math.abs(one.x - w.hero.x) > unseen) {
      one.x = w.hero.x + Math.sign(one.x - w.hero.x) * unseen
      one.y = at(one.x)
      one.under = null
    }
    // It keeps its own manners for everything else.
    one.moods = { ...one.moods, circle }
    Object.assign(one, { goal, until: w.time + stays, sat: false, trusts: false })
    enter(one, 'circle')
  }
}

const flower = listener({ id: 'horn', tune: 'homeward', look: 'flower', x, y: at(x) })
const kind = {
  ...flower.kind,
  hear(it, w, call) {
    flower.kind.hear(it, w, call)
    if (call.name === it.call && call.by !== it) it.asked = w.time + 1.5
  },
  step(it, w, dt) {
    flower.kind.step(it, w, dt)
    if (!it.asked || w.time < it.asked) return
    it.asked = 0
    gather(it, w)
    ring(w, it.land, it.x, it.y - 40)
  },
}
export const hornFinds = [{ ...flower, kind }]
