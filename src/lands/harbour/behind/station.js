import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { little } from '../look/flags.js'
import { byHour, mid } from './tones.js'
import { hung } from './visits.js'

// On the middle one of the three rocks out there somebody has a mast of their own. Whoever lights the lamp on Lamp
// Rock gets an answer from there, one sentence on each evening, and always the next one.
const R = Math.round
export const sentences = [
  ['she'],
  ['she', 'where'],
  ['kettle', 'not', 'up'],
  ['not', 'kettle', 'up'],
  ['not', 'she', 'come'],
]
const [wait, each] = [2.5, 1.1]
const [pole, high, gap] = [13, 58, 11]

const mast = byHour(60, 90, 74, (b, part) => {
  const c = mid[part]
  b.d(c.rock, pole, -high, 2, high + 3)
  b.d(c.edge, pole, -high, 1, high)
  b.d(c.rock, pole - 5, -high + 3, 20, 2)
  b.line(c.rope, pole + 1, -high + 4, pole - 8, 0)
  b.disk(c.lamp, pole, -high - 1, 1)
})

/** Somebody of fourteen pixels. `arm` goes from hanging down to straight up. */
function keeper(b, w, x, y, arm) {
  const c = mid[w.hour() > 7 && w.hour() < 18 ? 'day' : 'night']
  const dark = c === mid.day ? '#33345f' : '#0f1229'
  b.d(dark, x - 2, y - 14, 5, 5)
  b.d('#d99a72', x + 1, y - 13, 2, 3)
  b.d(dark, x - 2, y - 9, 5, 6)
  b.d('#a45658', x - 2, y - 9, 5, 2)
  b.d(dark, x - 2, y - 3, 2, 3)
  b.d(dark, x + 1, y - 3, 2, 3)
  const hand = R(6 * arm)
  b.line(dark, x + 2, y - 8, x + 5, y - 5 - hand)
}

export const station = (options) => ({
  act: {
    name: 'station',
    start(it) {
      it.lit = 0
      it.says = null
      it.tug = 0
    },
    step(it, w, dt) {
      const { land } = it
      const lamp = w.on(land, 'lens-lamp') && it.near
      it.lit = lamp ? it.lit + dt : 0
      it.tug = toward(it.tug, it.lit > 0.6 ? 1 : 0, dt * 2)
      if (!lamp) {
        if (!w.on(land, 'lens-lamp')) it.says = null
        return
      }
      if (it.says || it.lit < wait) return
      const { kept } = land
      if (kept.answerDay !== w.sky.day()) {
        kept.answerDay = w.sky.day()
        kept.answers++
      }
      it.says = sentences[Math.min(sentences.length, Math.max(1, kept.answers)) - 1]
      it.since = w.time
    },
    paint(it, b, s) {
      const { ctx } = b
      const { w } = s
      const [x, y] = [R(it.x), R(it.y)]
      mast(ctx, w, x, y)
      if (hung(it, w) === 'slack') slackLine(b, x + pole, y - high)
      keeper(b, w, x + 8, y, it.tug)
      s.shine(x + pole, y - high, 16, '#ffcc87', 0.5)
      if (!it.says) return
      for (const [n, name] of it.says.entries()) {
        const up = w.reduced ? 1 : smooth((w.time - it.since - n * each) / each)
        if (up <= 0) continue
        const v = y - high + 6 + n * gap + R((1 - up) * (high - 18 - n * gap))
        little(b, name, x + pole + 3, v, 1, w.reduced ? 0 : s.t + n)
      }
    },
  },
  ...options,
})

/** The line of the kite that nobody held has come down over this mast and over the edge of the rock. */
function slackLine(b, x, y) {
  const tone = '#a5705f'
  const edge = [x - 31, y + high]
  for (let n = 0; n < 24; n++) {
    const at = (k) => [
      x + (edge[0] - x) * k,
      y + 3 + (edge[1] - y - 3) * k + 26 * 4 * k * (1 - k) * (k < 0.8 ? 1 : (1 - k) * 5),
    ]
    b.line(tone, ...at(n / 24).map(R), ...at((n + 1) / 24).map(R))
  }
  b.line(tone, R(edge[0]), R(edge[1]), R(edge[0]) - 1, R(edge[1]) + 38)
  b.d('#b5533f', R(edge[0]) - 4, R(edge[1]) + 37, 6, 3)
  b.d('#ffcc87', R(edge[0]) - 2, R(edge[1]) + 40, 2, 4)
}
