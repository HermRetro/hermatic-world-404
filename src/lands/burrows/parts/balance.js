import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { grab } from '../../kit/parts/creatures/mouths.js'

const R = Math.round
// Where a pan hangs beside the post, and how high over the floor it is when both are the same.
const [arm, level] = [17, 12]
// How long somebody behind the wall thinks about it.
const thinks = 0.9
// Whoever puts in nothing and waits is given something, too.
const patience = 3

const post = still(56, 44, (b) => {
  b.d(ink, 17, 40, 22, 4)
  b.d('#7b4442', 18, 41, 20, 2)
  b.d('#c57351', 18, 41, 20, 1)
  b.d(ink, 26, 6, 5, 35)
  b.d('#a65d4a', 27, 7, 3, 34)
  b.d('#ffcc87', 27, 7, 1, 34)
  b.disk(ink, 28, 5, 4, 4)
  b.disk('#ffcf6d', 28, 5, 3, 3)
})

/** What is put against it from the other side: always exactly right, and never the same kind of thing. */
const weights = {
  biscuit(b, x, y) {
    b.disk(ink, x, y - 3, 6, 4)
    b.disk('#d08a5c', x, y - 3, 5, 3)
    b.disk('#ffcc87', x - 1, y - 4, 3, 1)
    for (const [u, v] of [[-3, -2], [1, -4], [3, -2]]) b.d('#7b4442', x + u, y + v) // prettier-ignore
  },
  light(b, x, y) {
    // A feather and a pea.
    b.line(ink, x - 7, y - 2, x + 3, y - 7, 3)
    b.line('#eef6e6', x - 6, y - 2, x + 3, y - 7, 1)
    b.d(ink, x + 3, y - 4, 4, 4)
    b.d('#7d8a63', x + 4, y - 3, 2, 2)
  },
  even(b, x, y) {
    // An alarm clock with one foot.
    b.disk(ink, x, y - 7, 6, 6)
    b.disk('#d8893f', x, y - 7, 5, 5)
    b.disk('#fff5d9', x, y - 7, 3, 3)
    b.d(ink, x, y - 9, 1, 3)
    b.d(ink, x, y - 7, 2, 1)
    b.d(ink, x - 4, y - 14, 3, 3)
    b.d(ink, x + 2, y - 14, 3, 3)
    b.d(ink, x - 1, y - 1, 3, 1)
  },
  heavy(b, x, y) {
    // An iron weight, with a mole's lunch on it to make up what was missing.
    b.d(ink, x - 7, y - 10, 14, 10)
    b.d('#59647a', x - 6, y - 9, 12, 8)
    b.d('#8993ae', x - 6, y - 9, 12, 1)
    b.d(ink, x - 3, y - 14, 6, 5)
    b.d('#8993ae', x - 2, y - 13, 4, 2)
    b.d('#7d8a63', x + 3, y - 12, 3, 2)
  },
}
const sortOf = (one) => (one.weight <= 0.5 ? 'light' : one.weight < 1.5 ? 'even' : 'heavy')

const kind = {
  layer: 0,
  reach: 13,
  start(it) {
    it.has = null
    it.tilt = 0
    it.lies = null
    it.since = -99
    it.idle = 0
    it.paw = -99
  },
  seat: (it, one) => [it.x - arm, it.y - level + R(it.tilt) + (one.what === 'boot' ? 1 : 0)],
  prompt: () => null,
  wants: (it) => (it.has ? null : 'Weigh'),
  use(it, w) {
    grab(w, it, w.carried)
    w.noise('clank', it.x, it.y - level, { soft: true })
    return 'drop'
  },
  step(it, w, dt) {
    const h = w.hero
    // It is somebody's job, and nobody's hurry: the other pan follows after a moment.
    const wants = it.has ? sortOf(it.has) : it.idle > patience ? 'biscuit' : null
    if (wants !== it.wanted) {
      it.wanted = wants
      it.since = w.time
    }
    if (wants !== it.lies && w.time - it.since > thinks) {
      it.lies = wants
      it.paw = w.time
      w.noise(wants ? 'clank' : 'mole', it.x + arm, it.y - level, { soft: true })
    }
    const here = Math.abs(h.x - it.x) < 60 && Math.abs(h.y - it.y) < 40
    it.idle = here && (h.sit > 0.4 || it.lies === 'biscuit') ? it.idle + dt : 0
    const goal = !!it.has === !!it.lies ? 0 : it.has ? 7 : -7
    // A biscuit weighs nothing worth speaking of.
    it.tilt += ((it.lies === 'biscuit' && !it.has ? -2 : goal) - it.tilt) * Math.min(1, dt * 7)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    hole(b, x + 22, y - 32, w.time - it.paw, w.reduced)
    post(b.ctx, x, y)
    const tilt = R(it.tilt)
    const top = y - 38
    b.line(ink, x - arm, top + tilt, x + arm, top - tilt, 4)
    b.line('#d08a5c', x - arm, top + tilt - 1, x + arm, top - tilt - 1, 2)
    for (const side of [-1, 1]) {
      const [u, v] = [x + side * arm, y - level - side * tilt]
      for (const e of [-9, 9]) b.line('#d08a5c', u, top - side * tilt, u + e, v, 1)
      b.d(ink, u - 11, v, 22, 4)
      b.d('#ffcf6d', u - 10, v + 1, 20, 1)
      b.d('#a8554c', u - 9, v + 2, 18, 1)
    }
    if (it.lies) weights[it.lies](b, x + arm, y - level + tilt)
  },
}

/** A hole in the boards, out of which a paw comes for as long as it takes to put something in a pan. */
function hole(b, x, y, since, calm) {
  b.disk(ink, x, y, 8, 8)
  b.disk('#c57351', x, y, 7, 7)
  b.disk(ink, x, y, 6, 6)
  if (since > 0.6) {
    b.d('#fff3bb', x - 2, y - 1)
    b.d('#fff3bb', x + 1, y - 1)
    return
  }
  const far = calm ? 6 : R(10 * Math.sin((since / 0.6) * Math.PI))
  b.d(ink, x - 4 - far, y - 1, far + 6, 6)
  b.d('#6b5f8c', x - 3 - far, y, far + 5, 4)
  b.d('#f39b9b', x - 5 - far, y + 1, 3, 3)
}

/**
 * A pair of scales that is always right: whatever is laid into the left pan, somebody behind the wall lays as much
 * into the other. Its square is the middle of the post.
 */
export const balance = (more = {}) => ({ kind, w: 46, h: 40, ...more })
