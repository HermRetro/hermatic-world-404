import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'

// Four knocks go through the west of the mine: long, short, long. Something once knocked like that at a boarded
// door, and the Old Mouth has been saying it again ever since. Whoever knocks sees her own knocks written down
// the same way: a mark for each, as far from the last as she waited.
const R = Math.round
// Pixels for a second, and how long the marks stay after the last.
const [pace, stays] = [34, 5]
const gaps = [0.7, 0.4, 0.7]

/** Marks from left to right, the first at 0. `at` are the times of the knocks. */
function marks(b, x, y, knocks, w, tone) {
  if (!knocks.length || w.time - knocks.at(-1) > stays) return
  const [from] = knocks
  let last = x
  for (const [n, one] of knocks.entries()) {
    if (one > w.time) break
    const u = x + R((one - from) * Math.min(pace, 86 / Math.max(0.01, knocks.at(-1) - from)))
    // The wait before it, as a line: long or short.
    if (n) {
      b.d(ink, last + 4, y - 1, Math.max(0, u - last - 7), 3)
      b.d(tone, last + 5, y, Math.max(0, u - last - 9), 1)
    }
    const fresh = w.time - one < 0.25
    b.disk(ink, u, y, 4)
    b.disk(fresh ? cream : tone, u, y, 3)
    if (fresh) emit(b.ctx, u, y, 18, 0xffcc87, 0.7)
    last = u
  }
}

const timesFrom = (at) => gaps.reduce((all, gap) => [...all, all.at(-1) + gap], [at])

// The Old Mouth, talking to itself.
const every = 40
const mutter = {
  layer: 1,
  start(it, w) {
    it.next = w.time + 5
    it.times = []
    it.said = 0
  },
  step(it, w) {
    if (w.time >= it.next) {
      it.next = w.time + every
      it.times = timesFrom(w.time)
      it.said = 0
    }
    if (it.said < it.times.length && w.time >= it.times[it.said]) {
      it.said++
      // It is the mouth that says it, so it does not hear itself.
      const mouth = it.land.things.find((one) => one.name === it.mouth) ?? it
      mouth.spoke = w.time
      w.call('knock', it.x, it.y - 20, mouth, 256)
    }
  },
  paint: (it, b, w) => marks(b, R(it.x - 31), it.y - 8, it.times, w, '#a9a2c0'),
}
/** What a mouth says again and again: `mouth` is its id. Stands where its lips are. */
export const muttering = (options) => ({ kind: mutter, w: 40, h: 40, free: true, ...options })

// So long nobody has knocked, and she has finished.
const listens = 1.65
const longer = 1.3
const [least, most] = [0.15, 1.6]

/** Whether four knocks are long, short, long. Only how they stand to each other counts. */
export function likeTuesday(times) {
  if (times.length !== 4) return false
  const [a, b, c] = times.slice(1).map((at, n) => at - times[n])
  return [a, b, c].every((gap) => gap >= least && gap <= most) && a >= longer * b && c >= longer * b
}

const boarded = {
  touchedBy: {bobbin:true, key:true},
  toolPoint: (it,w) => ({x:it.x + Math.sign(w.hero.x-it.x)*9, y:it.y-22}),
  reach: 14,
  start(it) {
    it.times = []
    it.answers = []
    it.right = false
    it.jolt = -9
  },
  prompt: (it, w) => (w.kept(it) || it.answers.length ? null : 'Knock'),
  wants: (it, w) => (w.kept(it) || it.answers.length || w.hero.low ? null : 'Knock'),
  first: (it, w) => (w.carried ? -6 : 0),
  use(it, w) {
    if (it.times.length && w.time - it.times.at(-1) > listens) it.times = []
    it.times.push(w.time)
    it.jolt = w.time
    w.call('knock', it.x, it.y - 22, it, 200)
    return 'operate'
  },
  step(it, w) {
    if (it.answers.length) return answer(it, w)
    if (!it.times.length || it.judged === it.times[0]) return
    const quiet = w.time - it.times.at(-1)
    it.right = likeTuesday(it.times)
    // The right knock is known at once, for everything else it waits until she has done.
    if (quiet < (it.right ? 0.8 : listens)) return
    it.judged = it.times[0]
    const from = w.time + 0.5
    // Four back, just as slowly. Three quick ones mean no. A single one is only polite.
    it.answers = it.right
      ? timesFrom(from)
      : it.times.length < 4
        ? [from]
        : [from, from + 0.3, from + 0.6]
    it.told = 0
  },
  near(it, b, w) {
    marks(b, R(it.x + 16), it.y - 58, it.times, w, peach)
    marks(b, R(it.x - 80), it.y - 58, it.answers, w, '#a9a2c0')
  },
}

function answer(it, w) {
  if (it.told < it.answers.length) {
    if (w.time < it.answers[it.told]) return
    it.told++
    it.jolt = w.time
    w.call('knock-back', it.x - 12, it.y - 22, it, 200)
    return
  }
  if (w.time - it.answers.at(-1) < (it.right ? 0.9 : 1.4)) return
  it.answers = []
  it.times = []
  if (!it.right) return
  // The boards are taken down from inside.
  done(w, it)
  w.call('creak', it.x, it.y - 24, it, 260)
  w.puff({
    x: it.x,
    y: it.y - 20,
    wide: 8,
    tall: 18,
    count: 14,
    spread: 30,
    gravity: 300,
    size: 3,
    colors: ['#6d3945', '#9f514b', '#c57351'],
  })
}

/** Stands at the boarded door, which is a gate of its own. Sets `sets` for good once she has knocked right. */
export const knocking = (options) => ({ kind: boarded, w: 26, h: 48, free: true, ...options })

// On the warm bench, with her back to the door, she hears it from the other side: long, short, long.
const again = 7
const indoors = {
  start(it) {
    it.next = null
    it.due = []
  },
  step(it, w) {
    const h = w.hero
    const sits = h.sit > 1 && Math.abs(h.x - it.x) < it.w / 2 && Math.abs(h.y - it.y) < 6
    if (!sits) it.next = null
    else if (it.next === null || w.time > it.next) {
      it.due = timesFrom(w.time + 0.6)
      it.next = w.time + again
    }
    if (it.due[0] === undefined || w.time < it.due[0]) return
    it.due.shift()
    w.call('knock-back', it.door.x, it.door.y, it, 160)
  },
}
/** `door` where the knocking comes from, in the world. */
export const knockers = (options) => ({ kind: indoors, w: 72, h: 20, free: true, ...options })
