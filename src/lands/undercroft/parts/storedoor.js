import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { counting, knock, polite, showKnocks, silence } from '../../kit/parts/gates/knocks.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { prompts } from '../../words.js'
import { brass } from '../furniture/piece.js'

// Doors without houses. Behind most of them somebody still has something against the way she comes in; behind the
// warm one nobody says anything, but it knocks back.

const R = Math.round
const S = Math.sin
const [wide, tall] = [30, 50]
const leaves = {
  red: ['#6b3346', '#8a4a5b', '#b8645f'],
  green: ['#2f4d58', '#41707a', '#6f9fa0'],
  blue: ['#36406e', '#4d5a8e', '#8088b8'],
  wood: ['#6d3945', '#9f514b', '#c57351'],
  warm: ['#9f514b', '#c57351', '#ffcc87'],
}
const pictures = Object.fromEntries(
  Object.entries(leaves).map(([name, [low, face, light]]) => [
    name,
    still(wide, tall, ({ d }) => {
      d(ink, 0, 0, wide, tall)
      d('#5d5680', 1, 1, wide - 2, tall - 1)
      d('#a9a0bd', 1, 1, wide - 2)
      d(ink, 4, 4, 22, tall - 4)
      d(low, 5, 5, 20, tall - 5)
      d(face, 6, 6, 18, tall - 7)
      for (const v of [10, 30]) {
        d(low, 9, v, 12, 14)
        d(light, 9, v, 12)
      }
      d(brass[4], 21, 27, 2, 3)
    }),
  ]),
)
// What lies behind: a cupboard as deep as a broom, and the broom.
const room = still(wide, tall, ({ d, line }) => {
  d(ink, 0, 0, wide, tall)
  d('#5d5680', 1, 1, wide - 2, tall - 1)
  d('#3a2338', 5, 5, 20, tall - 5)
  d('#5a2f3a', 6, 6, 18, tall - 12)
  d('#8a4a45', 7, 7, 16, 12)
  line(ink, 10, 12, 17, 38, 4)
  line('#c98a5b', 11, 12, 18, 38, 2)
  d(ink, 13, 37, 12, 11)
  d('#e0a052', 14, 38, 10, 9)
  for (const u of [15, 18, 21]) d('#b9743f', u, 40, 1, 7)
  // It wears a nightcap.
  d(ink, 7, 7, 8, 7)
  d('#8d9fb0', 8, 8, 6, 5)
  d('#f4e3d2', 7, 12, 8, 2)
})

const kind = {
  touchedBy:{bobbin:true},
  layer: -1,
  reach: 8,
  start(it, w) {
    silence(it)
    it.open = w.kept(it) ? 1 : 0
    it.turn = 0
    it.asks = -1
  },
  prompt: (it, w) => (!w.hero.ground || it.open ? null : prompts.knock),
  wants: () => null,
  use: knock,
  step(it, w, dt) {
    const n = counting(it, w, dt)
    if (n && it.warm && n === polite) it.answered = w.time + 2.9
    // Somebody was there all the time, and does not like to be asked twice.
    if (n && !it.warm && !it.answers.length) it.asks = w.time + 0.3
    if (it.asks > 0 && w.time > it.asks) {
      it.asks = -1
      if (it.says && !w.line) w.say(it.says, it, { murmur: true })
      else w.noise('hush', it.x, it.y - 20)
    }
    if (it.answered && w.time > it.answered) {
      it.answered = 0
      it.opens = true
      w.noise('door', it.x, it.y - 20)
      done(w, it)
    }
    if (it.opens && it.open < 1) it.open = Math.min(1, it.open + dt * 1.6)
  },
  light: (it) => (it.warm ? { x: it.x, y: it.y - 24, radius: 34 + 20 * it.open } : null),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const shake = it.jolt > 0 && !w.reduced ? 1 : 0
    if (!it.open) {
      pictures[it.color](b.ctx, x + shake, y)
      if (it.warm && !w.reduced)
        // The air before it trembles a little.
        for (let v = 0; v < 12; v++)
          if ((v + R(t * 4)) % 7 < 3) b.d('#ffcc87', x + 12 + R(2 * S(v * 0.7 - t * 2)), y - 40 - v)
      return
    }
    room(b.ctx, x, y)
    const leaf = R(20 * (1 - it.open))
    if (leaf) b.d(leaves[it.color][1], x - 10, y - tall + 5, leaf, tall - 5)
    else b.d(leaves[it.color][1], x - 15, y - tall + 4, 4, tall - 4)
    for (let i = 0; i < 2; i++) {
      const u = w.reduced ? (i + 0.6) / 2 : (t * 0.25 + i / 2) % 1
      write(b, 'z', x + 4 + u * 10, y - 46 - u * 18, {
        font: u > 0.5 ? 'plain' : 'small',
        color: '#a9a3c4',
      })
    }
  },
  near: showKnocks,
}

/**
 * A door that leans against the rock: E knocks, and three knocks are the polite knock.
 *
 * - `says` what is said behind it; `color` red, green, blue, wood or warm
 * - `warm` it answers three knocks with three and opens, for good; `sets` is that signal
 */
export const storeDoor = ({ warm = false, color = warm ? 'warm' : 'wood', ...more }) => ({
  kind,
  warm,
  replies: warm,
  color,
  w: 24,
  h: tall,
  era: 'now',
  ...more,
})
