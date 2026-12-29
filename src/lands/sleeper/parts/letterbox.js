import { cream, ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { xOf } from '../line.js'
import { bag } from './mailbag.js'
import { armAt } from './post.js'
import { heavy } from './washing.js'

// The letterbox of Upper Lane, on a pole that a passing arm can reach once the box is at the top. It can be
// wound up with a crank at the foot, unless something wet is tied to it.
const size = 16
const [low, high] = [29 * size, 26 * size]
const R = Math.round

const kind = {
  always: true,
  layer: 1,
  reach: 9,
  touchedBy: { key:true, bobbin:true },
  toolPoint: (it)=>({x:it.x, y:it.y-28}),
  sign: { x: 0, y: -40 },
  start(it, w) {
    it.up = w.on(it.land, 'pole') ? 1 : 0
    it.goal = it.up
    it.v = it.strain = it.turn = it.flap = 0
    it.has = !!w.on(it.land, 'lane')
    it.flies = null
    it.before = null
    it.lineAt = () => boxTop(it) + 2
  },
  prompt: (it) => (it.goal ? null : 'Raise'),
  use(it, w) {
    if (heavy(it.land, w)) {
      it.strain = 1
      const sheets = it.land.things.find(one=>one.name==='washing')
      if(sheets)sheets.tug=1
      w.call('creak', it.x, it.y - 60, it, 200)
      w.noise('drip', it.x - 40, it.y - 40)
      return 'locked'
    }
    it.goal = 1
    w.set(it.land, 'pole', true, true)
    w.noise('lever', it.x, it.y - 20)
    return 'operate'
  },
  step(it, w, dt) {
    it.strain = Math.max(0, it.strain - dt * 1.3)
    it.flap = Math.max(0, it.flap - dt * 0.8)
    if (it.up < it.goal) {
      const before = it.up
      it.up = Math.min(1, it.up + dt / 1.6)
      it.turn += dt * 9
      if (Math.floor(before * 9) !== Math.floor(it.up * 9)) w.noise('ratchet', it.x, it.y - 60)
      if (it.up === 1) w.call('clank', it.x, boxTop(it), it, 200)
    }
    if (it.flies) return fly(it, w, dt)
    passed(it, w)
  },
  paint(it, b, w) {
    const { d, disk, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    const top = boxTop(it)
    // A chain up the pole, and the crank at its foot.
    for (let v = top + 34; v < y - 26; v += 6) d(v % 12 < 6 ? '#8993ae' : '#4d5a86', x + 5, v, 2, 4)
    d(ink, x - 6, y - 36, 13, 16)
    d('#4d5a86', x - 5, y - 35, 11, 14)
    d('#8993ae', x - 5, y - 35, 11, 1)
    const a = it.turn + Math.sin(it.strain * 3.1) * 0.8
    const [u, v] = [x + 9 * Math.cos(a), y - 28 + 9 * Math.sin(a)]
    line(ink, x, y - 28, u, v, 4)
    line('#ffcc87', x, y - 28, u, v, 2)
    disk(ink, u, v, 3)
    disk('#a92f3a', u, v, 2)
    // The box itself: red enamel with a little roof, a slot and a hook below.
    d(ink, x - 13, top + 2, 26, 25)
    d('#a92f3a', x - 12, top + 3, 24, 23)
    d('#e2574e', x - 12, top + 3, 24, 6)
    d('#7b2235', x - 12, top + 22, 24, 4)
    for (let n = 0; n < 5; n++) d(ink, x - 11 + n * 2.6 - 4, top + 2 - n, 30 - n * 5.2, 1)
    d('#ff8a72', x - 13, top + 1, 26, 1)
    const lid = it.flap && !w.reduced ? R(4 * Math.abs(Math.sin(it.flap * 14)) * it.flap) : 0
    d(ink, x - 8, top + 12, 16, 4)
    d(cream, x - 8, top + 11 - lid, 16, 2)
    d(ink, x - 2, top + 26, 4, 6)
    d('#c57351', x - 1, top + 26, 2, 5)
    // A little flag says that there is something for somebody.
    const waves = it.has ? 0 : 9
    d(ink, x + 12, top - 2 + waves, 3, 14 - waves / 2)
    d(it.has ? '#ffcc87' : '#c57351', x + 13, top - 5 + waves, 9, 6)
    if (it.has && !it.flies) bag(b, x, top + 30, 0)
    if (it.flies) bag(b, R(it.flies.x), R(it.flies.y), it.flies.t * 5)
  },
}

function boxTop(it) {
  const pulls = Math.sin(Math.min(1, it.strain) * Math.PI) * 5
  return R(it.land.top + low + (high - low) * it.up - pulls)
}

// The arm comes by once in every round. Too low, the box can only clap after it.
function passed(it, w) {
  const { land } = it
  const x = xOf(land, 'c') + armAt[0]
  const { before } = it
  it.before = x
  if (before === null || before - x > 40 || !(before > it.x && x <= it.x) || it.has) return
  if (it.up < 1) {
    it.flap = 1
    w.noise('clap', it.x, boxTop(it))
    return
  }
  it.has = land.state.delivered = true
  it.flies = { x: it.x + 6, y: land.top + armAt[1], t: 0 }
}

function fly(it, w, dt) {
  const { flies } = it
  flies.t += dt
  const k = Math.min(1, flies.t / 0.45)
  const from = it.land.top + armAt[1]
  Object.assign(flies, {
    x: it.x + 6 * (1 - k),
    y: from + (boxTop(it) + 30 - from) * k - 12 * Math.sin(k * Math.PI),
  })
  if (k < 1) return
  it.flies = null
  it.flap = 1
  w.noise('thud', it.x, boxTop(it))
  w.noise('paper', it.x, boxTop(it))
  w.puff({ x: it.x, y: boxTop(it) + 30, count: 8, spread: 24, colors: ['#e8c99a', cream], speed: 30 })
  done(w, it, { y: boxTop(it) + 14 })
}

/** Its square is the one at the foot of the pole. `lane` is set when a bag has been left. */
export const letterbox = (more = {}) => ({
  kind,
  id: 'letterbox',
  sets: 'lane',
  era: 'now',
  free: true,
  w: 28,
  h: 44,
  ...more,
})
