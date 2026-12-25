import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { oddCount } from '../../kit/parts/finds/plinth.js'
import { labels, people } from '../texts.js'
import { card, unfold } from './case.js'
import { littleMole } from './littlemole.js'

const R = Math.round
const high = 24
// So long she sits up there before word has got about, and so on.
const patience = 5
const [comes, coughs, dusts, dusted, leaves, gone] = [1.7, 4.4, 5.4, 9.2, 11, 13]
const all = 19

const stone = still(34, high, (b) => {
  b.d(ink, 0, 0, 34, 6)
  b.d('#8f8ba4', 1, 1, 32, 4)
  b.d('#c5b6b1', 1, 1, 32, 1)
  b.d(ink, 4, 6, 26, high - 6)
  b.d('#6a6787', 5, 6, 24, high - 10)
  b.d('#8f8ba4', 5, 6, 3, high - 10)
  b.d('#454163', 23, 6, 6, high - 10)
  b.d(ink, 1, high - 5, 32, 5)
  b.d('#6a6787', 2, high - 4, 30, 3)
  b.d('#c5b6b1', 2, high - 4, 30, 1)
})

/** A figure of earth, and somebody has understood the headphones as ears. */
const visitor = still(26, 36, (b) => {
  const [dark, clay, lit] = ['#7a3f49', '#9f514b', '#c57351']
  b.d(ink, 6, 16, 14, 20)
  b.d(clay, 7, 17, 12, 18)
  b.d(lit, 7, 17, 4, 18)
  b.d(ink, 12, 27, 2, 9)
  b.disk(ink, 13, 10, 8, 8)
  b.disk(clay, 13, 10, 7, 7)
  b.disk(lit, 11, 8, 4, 4)
  for (const u of [3, 22]) {
    b.disk(ink, u, 8, 3, 6)
    b.disk(lit, u, 8, 2, 5)
    b.d(dark, u, 6, 1, 5)
  }
  b.d(ink, 10, 10, 2, 2)
  b.d(ink, 15, 10, 2, 2)
  b.d(dark, 11, 14, 5, 1)
  // Thumbprints.
  b.d(dark, 15, 21, 2, 3)
  b.d(dark, 9, 29, 2, 2)
})

const onIt = (it, { hero: h }) =>
  h.sit > 0 && Math.abs(h.x - it.x) < 20 && Math.abs(h.y - (it.y - high)) < 4
const curator = (it) => it.land.things.find((one) => one.name === 'curator')
const full = (it, w) => oddCount(w) >= all

const kind = {
  layer: -1,
  start(it) {
    it.t = null
    it.sat = 0
    it.did = 0
    it.open = 0
  },
  box: (it) => ({ left: it.x - 17, right: it.x + 17, top: it.y - high, bottom: it.y, ledge: true }),
  step(it, w, dt) {
    unfold(it, w, dt)
    if (it.t === null) {
      it.sat = onIt(it, w) && !full(it, w) ? it.sat + dt : 0
      if (it.sat < patience) return
      it.t = 0
      it.did = 0
      w.noise('steps', it.x - 90, it.y, { soft: true })
      return
    }
    const still = onIt(it, w)
    // As soon as she gets up they have only been passing.
    if (!still && it.t < leaves) it.t = leaves
    it.t += dt
    const once = (n, at, what) => {
      if (it.did >= n || it.t < at || it.t > leaves + 0.1) return
      it.did = n
      what()
    }
    once(1, coughs, () => w.noise('cough', it.x - 60, it.y - 10))
    once(2, dusts, () => {
      w.noise('cloth', it.x, it.y - 50)
      const who = curator(it)
      if (who && Math.abs(who.x - it.x) < 420)
        w.say(people.curator.plinth, { ...it, y: it.y - high - 40 })
    })
    once(3, dusted, () => done(w, it, { y: it.y - high - 20 }))
    if (it.t > dusts && it.t < dusted && w.ticks % 24 === 0)
      w.puff({ x: w.hero.x + 8, y: w.hero.y - 24, count: 3, vx: 14, vy: -10, spread: 16, life: 1, colors: ['#c9b3a8', '#f3e0bb'] }) // prettier-ignore
    if (it.t > gone) {
      it.t = null
      it.sat = -20
    }
  },
  paint(it, b, w) {
    stone(b.ctx, it.x, it.y)
    if (full(it, w)) visitor(b.ctx, it.x, it.y - high)
    if (it.t === null) return
    // Nine of them, in a row, by size of interest.
    for (let n = 0; n < 9; n++) {
      const stands = it.x - 32 - 15 * n
      const late = n * 0.12
      const come = Math.min(1, Math.max(0, (it.t - late) / comes))
      const go = Math.min(1, Math.max(0, (it.t - leaves - (8 - n) * 0.08) / 1.3))
      if (come <= 0 || go >= 1) continue
      const far = go > 0 ? go : 1 - come
      const walking = far > 0 && !w.reduced
      const cough = n === 4 && it.t > coughs && it.t < coughs + 0.35 ? -1 : 0
      littleMole(b, stands - 130 * far, it.y + cough, {
        n,
        dir: go > 0 ? -1 : 1,
        step: walking ? it.t * 9 + n : null,
        gaze: go > 0 ? 0 : 0.9,
        blink: cough !== 0,
      })
    }
  },
  near(it, b, w) {
    const top = full(it, w) ? 64 : 34
    card(b, full(it, w) ? labels.visitor : labels.plinth, it.x, it.y - top, it.open)
    if (it.t === null || it.t < dusts || it.t > dusted) return
    // A duster on a very long stick, held by the last of them.
    const wave = w.reduced ? 0 : R(5 * Math.sin(it.t * 5))
    const [x, y] = [R(w.hero.x) - 6 + wave, R(w.hero.y) - 26 - Math.abs(wave >> 1)]
    b.line(ink, it.x - 40, it.y - 8, x - 4, y + 3, 3)
    b.line('#c57351', it.x - 40, it.y - 8, x - 4, y + 3, 1)
    b.disk(ink, x, y, 7, 5)
    b.disk('#a04a68', x, y, 6, 4)
    b.d('#d07a80', x - 4, y - 2, 6, 1)
    b.d('#d07a80', x - 1, y + 1, 5, 1)
  },
}

/**
 * An empty plinth. Whoever sits on it for five seconds is looked at by nine moles, and dusted. With all nineteen odd
 * things in the house a figure of earth stands on it.
 */
export const audience = (more = {}) => ({ kind, w: 34, h: high, free: true, ...more })
