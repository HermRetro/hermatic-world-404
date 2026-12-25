import { beaten } from '../gear.js'
import { sound } from '../../../kit/behind/stage.js'
import { hull } from '../../../kit/behind/marks.js'

// The largest of the far wheels loses a tooth. It falls without a sound, and nine seconds later one hears it arrive.
// From then on the whole country skips a beat with every turn. Somebody is seen about it on a later visit: first
// there is a scaffold with a lamp, then there are two men on it, and at last a new tooth, which is of wood.
const R = Math.round
const land = (w) => w.lands.get('clockwork')
const teeth = 24
const lostOne = 17
const wood = { body: '#c08a5c', rim: '#f3d3a8' }
const brass = { body: '#5b3a35', rim: '#a06c42' }

/** What is to be seen of it: 0 nothing yet, 1 a gap, 2 a scaffold, 3 two men, 4 the wooden tooth. */
export function mended(w) {
  const fell = land(w)?.kept.toothAt
  if (!fell) return 0
  const since = w.visits('clockwork') - fell
  return since < 1 ? 1 : since < 2 ? 2 : since < 4 ? 3 : 4
}

/** For `lost` of the layer. */
export function lost(w, k) {
  if (k !== lostOne) return brass
  const stage = mended(w)
  return stage === 0 ? brass : stage === 4 ? wood : null
}

/** How far that country has gone, in quarter teeth. A wheel with a gap stands still for a beat on every turn. */
export function limping(w) {
  const gone = beaten(w)
  const stage = mended(w)
  if (stage === 0 || stage === 4) return gone
  const full = Math.floor(gone / 4)
  const [turns, now] = [Math.floor(full / (teeth + 1)), full % (teeth + 1)]
  return 4 * (turns * teeth + now) + (now < teeth ? gone - 4 * full : 0)
}

const far = 157
/** `x, y` is the axle of the wheel. Once in a game. */
export const falling = (more) => ({
  act: {
    name: 'tooth',
    large: true,
    fade: 0.1,
    lasts: 10,
    begin(it, w) {
      // It breaks off on the left side of the wheel, where most of it is seen.
      it.from = [it.homeX - far * 0.95, it.homeY - far * 0.3]
      it.thud = false
      land(w).kept.toothAt = w.visits('clockwork')
    },
    hold(it, w) {
      this.step(it, w)
    },
    step(it, w) {
      if (it.age > 9 && !it.thud) {
        it.thud = true
        sound(it, w, 'thud', { volume: 0.7 })
      }
      if (it.age > 9.5) it.over = true
    },
    paint(it, b, s) {
      const [x0, y0] = it.from
      const t = Math.max(0, it.age - 0.6)
      const y = y0 + 60 * t * t
      if (s.w.reduced || y > s.bottom + 30) return
      const a = -0.9 + t * 1.6
      const [c, n] = [Math.cos(a), Math.sin(a)]
      const x = x0 - 9 * t
      const spot = (u, v) => [x + u * c - v * n, y + u * n + v * c]
      hull(b, brass.body, [spot(-11, 8), spot(-6, -8), spot(6, -8), spot(11, 8)])
      b.line(brass.rim, ...spot(-6, -8), ...spot(6, -8), 1)
    },
  },
  ...more,
})

const ink = '#2a1c26'
function scaffold({ d, line }, men, t) {
  // It stands on the roofs, and leans against the tower.
  for (const u of [-30, 0, 30]) {
    d(ink, u - 1, -150, 3, 150)
    d('#7a4e38', u - 1, -150, 1, 150)
  }
  for (let v = -150; v < 0; v += 30) {
    d(ink, -36, v, 73, 3)
    d('#7a4e38', -36, v, 73, 1)
    line(ink, -30, v + 30, 0, v, 1)
  }
  d(ink, 14, -170, 1, 20)
  d('#ffcc87', 12, -168, 5, 5)
  d('#fff3bb', 13, -167, 3, 2)
  for (let n = 0; n < men; n++) {
    const x = n ? 18 : -16
    const nod = Math.floor(t + n * 0.5) % 2
    d(ink, x - 2, -164, 5, 14)
    d('#8a4d45', x - 1, -161, 2, 7)
    d(ink, x - 3, -169 + nod, 7, 5)
    d('#d99a72', x - 1, -168 + nod, 3, 3)
    // One holds, the other hits.
    if (n) for (let k = 0; k < 9; k++) d(ink, x - 3 - k, R(-160 - (nod ? k * 0.9 : -k * 0.2)), 2, 2)
    else d(ink, x + 2, -161, 9, 2)
  }
}

/** Stands beside the wheel for as long as somebody is at work on it. */
export const menders = (more) => ({
  act: {
    name: 'menders',
    start(it, w) {
      it.stage = mended(w)
    },
    step(it, w) {
      it.stage = mended(w)
      // Two men who hit something should be heard now and then.
      const beat = Math.floor(w.time)
      if (it.stage === 3 && it.near && beat !== it.beat && beat % 8 < 3)
        sound(it, w, 'tap', { volume: 0.3 })
      it.beat = beat
      if (it.stage === 4 && !w.on(it.land, 'wooden-tooth')) w.set(it.land, 'wooden-tooth', true, true)
    },
    paint(it, b, s) {
      if (it.stage !== 2 && it.stage !== 3) return
      b.ctx.save()
      b.ctx.translate(R(it.x), R(it.y))
      scaffold(b, it.stage === 3 ? 2 : 0, s.t)
      b.ctx.restore()
      s.shine(it.x + 14, it.y - 166, 22, 0xffb978, 0.5)
    },
  },
  ...more,
})
