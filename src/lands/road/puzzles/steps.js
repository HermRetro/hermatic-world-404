import { emit } from '../../../lighting/lights.js'
import { ink, plum, violet, rose, peach, cream } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { prompts } from '../../words.js'
import { papers, prints } from '../texts.js'
import { at, near, stands } from '../secrets/watch.js'

// 5. In falling snow somebody of her size walks ahead of her, and only while she stands. Five times she has to wait.
// The steps end under a heavy branch, and whoever leans on that tree finds out what was below the snow.
const R = Math.round
const [first, last] = [6900, 7300]
const stretch = (last - first) / 5
const pace = 34
const cold = '#7d97c4'

const steps = {
  start: (it) => Object.assign(it, { far: 0, still: 0, fades: 0 }),
  step(it, w, dt) {
    if (w.kept(it)) return
    const h = w.hero
    it.fades = Math.max(0, Math.min(1, it.fades + (w.weather() === 'snow' ? dt : -dt / 6)))
    if (!it.fades) it.far = 0
    if (w.weather() !== 'snow') return
    const front = first + it.far
    const begun = it.far % stretch !== 0
    // Close enough to see where they have got to. A stretch once begun is seen from anywhere it covers.
    const print=w.gear.tools.pocket.print
    const here = near(h, front, at(h.x), begun ? stretch + 30 : 34, 24) && stands(h) ||
      (print && near(print,front,at(front),begun?stretch+30:34,24))
    it.still = here ? it.still + dt : 0
    if (!here || it.far >= last - first) return
    const before = Math.floor(it.far / 16)
    if (w.reduced) it.far += it.still >= 2 ? stretch : 0
    else if (it.still > 0.8) {
      const end = (Math.floor(it.far / stretch) + 1) * stretch
      it.far = Math.min(end, it.far + pace * dt)
    }
    if (w.reduced && it.still >= 2) it.still = 0
    if (Math.floor(it.far / 16) !== before)
      w.noise('step snow', first + it.far, at(first + it.far), { soft: true })
  },
  paint(it, b, w) {
    if (!it.fades || w.kept(it)) return
    b.ctx.globalAlpha = it.fades
    if(!it.far) {
      for(const v of [-3,1]) b.d(cold,first,at(first)+v,5,2)
    }
    for (let n = 0; n * 16 <= it.far && it.far; n++) {
      const x = first + n * 16
      const y = at(x) + (n % 2)
      b.d(cold, x, y - 1, 5, 2)
      b.d(cold, x + 6, y - 1, 2, 1)
      b.d('#eef6ff', x, y + 1, 7, 1)
    }
    b.ctx.globalAlpha = 1
  },
}

const cellar = 7322
const trunk = {
  touchedBy:{bobbin:true,umbrella:true},
  reach: 14,
  sign: { x: 0, y: -52 },
  start: (it) => (it.fell = -9),
  prompt(it, w) {
    const walked = it.land.things.find(({ kind }) => kind === steps)
    return !w.kept(walked) && walked.far >= last - first ? prints.lean : null
  },
  use(it, w) {
    const walked = it.land.things.find(({ kind }) => kind === steps)
    it.fell = w.time
    w.noise('snow-thud', it.x, it.y)
    w.puff({
      x: cellar,
      y: at(cellar) - 40,
      count: 46,
      wide: 26,
      vy: 60,
      spread: 46,
      gravity: 160,
      colors: [cream, '#d8e8f8', '#a9c4e4'],
    })
    done(w, walked, { x: cellar, y: at(cellar) - 12 })
    return 'operate'
  },
  atop(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y) + 2]
    const free = w.found.has('road/steps')
    const up = free ? 4 : 0
    // A young pine with one bough too many.
    for (let v = 0; v < 74; v++) {
      const half = 2 + ((74 - v) >> 5)
      d(ink, x - half - 1, y - v, 2 * half + 3)
      d('#603449', x - half, y - v, 2 * half + 1)
      d('#8a5262', x - half, y - v, 1)
    }
    for (const [v, long, way] of [
      [70, 14, -1],
      [62, 18, 1],
      [50, 20, -1],
    ])
      bough(b, x, y - v, long, way, 0.35, true)
    bough(b, x, y - 41 - up, 44, 1, free ? 0.02 : 0.24, !free)
  },
}
function bough({ d }, x, y, long, way, falls, white) {
  for (let n = 0; n < long; n++) {
    const u = x + way * n
    const v = R(y + n * falls)
    const thick = 3 + R(4 * Math.sin((n / long) * Math.PI)) + (n % 5 === 0 ? 2 : 0)
    d(ink, u, v - 1, 1, thick + 2)
    d(n % 3 ? '#2f6a63' : '#4a9392', u, v, 1, thick)
    if (!white) continue
    const high = 2 + R(5 * Math.sin((n / long) * Math.PI))
    d('#a9c4e4', u, v - high, 1, high)
    d('#f3f8ff', u, v - high, 1, Math.max(1, high - 2))
  }
}

/** The way down to whoever keeps skis for others. */
const hatch = {
  reach: 14,
  sign: { x: 0, y: -40 },
  prompt: (it, w) => (w.found.has('road/steps') ? prompts.read : null),
  use(it, w) {
    w.read(papers.skis)
    return 'operate'
  },
  light: (it, w) => (w.found.has('road/steps') ? { x: it.x, y: it.y - 4, radius: 50 } : null),
  paint(it, b, w) {
    if (!w.found.has('road/steps')) return
    const { d, line, ctx } = b
    const [x, y] = [R(it.x), R(it.y)]
    // The lid leans open against its post, the two skis lean on the lid.
    d(ink, x + 13, y - 27, 7, 29)
    d('#8a5262', x + 14, y - 26, 5, 27)
    d(rose, x + 14, y - 26, 1, 27)
    d(cream, x + 13, y - 29, 7, 2)
    for (const u of [0, 6]) {
      line(ink, x + 23 + u, y, x + 17 + u, y - 38, 4)
      line(u ? '#d2854d' : peach, x + 23 + u, y, x + 17 + u, y - 38, 2)
      d(ink, x + 14 + u, y - 40, 4, 3)
    }
    d(ink, x - 15, y - 2, 29, 17)
    d('#1b1836', x - 14, y - 1, 27, 15)
    for (let n = 0; n < 3; n++) d(n ? plum : violet, x - 13, y + n * 4, 22 - n * 6, 3)
    d('#ed965b', x + 5, y + 6, 6, 6)
    d(peach, x + 7, y + 7, 2, 4)
    emit(ctx, x + 6, y + 6, 52, undefined, 0.9)
  },
}

export const steps5 = [
  { kind: steps, id: 'steps', x: (first + last) / 2, y: at(7100), w: last - first, h: 150 },
  { kind: trunk, id: 'steps-pine', x: last, y: at(last), w: 16, h: 74 },
  { kind: hatch, id: 'ski-hatch', x: cellar, y: at(cellar), w: 32, h: 40 },
]
