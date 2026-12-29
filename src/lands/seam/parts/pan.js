import { ink } from '../../../art/brush.js'
import { shiftY } from '../../kit/body.js'
import { chain } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { size } from '../../kit/tiles.js'
import { hangTo, hemAt } from './line.js'

// The pan of the Hem. It hangs on a chain that runs under the roof to a wheel, at one of three hooks. The sea
// over it is on the same thread: whatever weighs on the pan pulls the sea down to it. And what lies in the pan is
// wet then, so nearly everything swims off, and the sea goes up again.
//
//   land.kept.hook   which hook it hangs from, 0 the lowest
//   land.kept.pan    what has stayed in it for good
const R = Math.round
/** The row whose upper line is the pan, for each hook. */
export const hooks = [55, 40, 34]
/** So high the sea hangs when nothing pulls at it. */
const rests = 30
const pace = 44
// The sea begins slowly and comes faster and faster.
const haste = { from: 30, most: 110, more: 28 }
// Relieved of its weight the sea hangs there for a moment before it goes.
const lingers = 2
const wide = 4 * size
const tall = 7
const gold = ['#562b3b', '#a8714f', '#d6a066', '#ffcc87', '#fff3bb']
const middle = 20 * size
export const wheelAt = 9.5 * size

/** Where something lies in the pan of a land that has just been loaded. */
export const inPan = (land) => [land.left + middle + 6, hemAt(land, hooks[land.kept.hook])]

function roofAt(w, x, from) {
  let y = from
  while (y > from - 40 * size && !w.plane.filled(x, y - 1, y, false, 'now')) y--
  return y
}

const kind = {
  always: true,
  layer: 1,
  start(it) {
    it.x = it.land.left + middle
    it.y = hemAt(it.land, hooks[it.land.kept.hook])
    // A save remembers the selected hook. Put both ends of a loaded
    // chain there even when the game was closed during the lift.
    if (it.land.kept.pan) it.land.state.low = it.y
    it.weighs = false
    it.eased = lingers
    it.haste = haste.from
    it.swing = 0
    it.run = 0
  },
  box: (it) => ({ left: it.x - wide / 2, right: it.x + wide / 2, top: R(it.y), bottom: R(it.y) + tall }),
  step(it, w, dt) {
    const { land } = it
    const { kept, state } = land
    const goal = hemAt(land, hooks[kept.hook])
    const far = goal - it.y
    if (far && w.glide(it, it.x, it.y + Math.max(-pace * dt, Math.min(pace * dt, far)))) {
      it.run += Math.sign(far) * pace * dt
      if (R(it.run / 12) !== R((it.run - pace * dt) / 12)) w.noise('chain', it.x, it.y, { soft: true })
      if (it.y === goal) w.call('clank', it.x, it.y, it, 160)
    }
    const load = w.load(it)
    const weighs = load > 0
    if (weighs !== it.weighs) {
      it.weighs = weighs
      it.swing = 1
      w.call('creak', it.x, it.y, it, 240)
      // It is a long way up, so she is shown what has begun to come down.
      if (weighs && it.y - state.low > 200) w.glance(it.x, state.low + 90, 1.8)
    }
    it.swing = Math.max(0, it.swing - dt)
    it.eased = weighs ? 0 : it.eased + dt
    const row = it.eased < lingers ? hooks[kept.hook] : rests
    const before = state.low
    // A full dish tows the water with it. A faster wave would leave the
    // fish in the air, releasing the brake in the middle of a lift.
    const coupled = weighs && Math.abs(state.low - it.y) <= 2
    const there = hangTo(w, land, row, dt, coupled ? pace : it.haste)
    it.haste = state.low === before ? haste.from : Math.min(haste.most, it.haste + haste.more * dt)
    if (state.low !== before)
      w.hold('water', { id: 'hem', pitch: 0, gain: 0.5, x: it.x, y: state.low, range: 600 })
    // Something is in it that stays where it is put.
    const mine = w.awake.find((one) => one.title === 'potatoes' && one.fish && one.under === it)
    const stays = mine ? mine.title : w.awake.some((one) => one.title === 'potatoes') ? '' : kept.pan
    if (stays !== kept.pan && (there || !stays)) {
      kept.pan = stays
      w.save()
      if (stays) done(w, it, { x: it.x, y: it.y })
    }
  },
  paint(it, b, w) {
    const { d } = b
    const { left } = it.land
    const [x, y] = [R(it.x), R(it.y)]
    it.roof ??= roofAt(w, x, y - 40)
    const wheel = left + wheelAt
    it.over ??= roofAt(w, wheel, it.land.top + 40 * size)
    const [top, end] = [it.roof + 10, it.over + 10]
    // Four chains from its rim to a ring, one from there to the roof, and along it to the wheel.
    const ring = Math.max(top + 6, y - 54)
    chain(b, x, top, ring, it.run)
    for (const way of [-1, 1])
      for (const u of [8, wide / 2 - 3])
        for (let n = 0; n <= 16; n++) {
          const v = n / 16
          d(n % 2 ? gold[1] : '#76607a', x + way * R(u * v), ring + R((y - ring) * v), 2, 2)
        }
    d(ink, x - 4, ring - 3, 9, 7)
    d(gold[2], x - 3, ring - 2, 7, 5)
    d(ink, x - 1, ring - 1, 3, 3)
    const steps = 60
    for (let n = 0; n <= steps; n++) {
      const u = n / steps
      const v = top + (end - top) * u + 26 * u * (1 - u)
      d(ink, wheel + (x - wheel) * (1 - u) - 1, v - 1, 4, 4)
      d(n % 2 ? '#c5a597' : '#76607a', wheel + (x - wheel) * (1 - u), v, 3, 2)
    }
    for (const [u, v, r] of [
      [x, top, it.roof],
      [wheel, end, it.over],
    ]) {
      d(ink, u - 3, r - 4, 7, v - r + 4)
      b.disk(ink, u, v, 7)
      b.disk(gold[1], u, v, 6)
      b.disk(gold[2], u - 1, v - 1, 4)
      b.disk(ink, u, v, 1)
    }
    // The dish itself, dented by all that has been put into it.
    const half = wide / 2
    d(ink, x - half - 2, y - 1, wide + 4, 4)
    d(gold[2], x - half - 1, y, wide + 2, 2)
    d(gold[4], x - half - 1, y, wide - 18, 1)
    for (let v = 0; v < 6; v++) {
      const cut = R((v * v) / 2.2)
      d(ink, x - half - 1 + cut, y + 2 + v, wide + 2 - 2 * cut)
      d(gold[v < 2 ? 2 : 1], x - half + cut, y + 2 + v, wide - 2 * cut)
    }
    d(gold[3], x - half + 5, y + 3, 20, 1)
    d(ink, x - 14, y + 8, 28, 1)
  },
}

export const pan = () => ({ kind, id: 'pan', x: 0, y: 0, w: wide, h: tall, free: true })

// ---- the wheel

function choose(it, w, way) {
  const { kept } = it.land
  const next = Math.max(0, Math.min(hooks.length - 1, kept.hook + way))
  if (next === kept.hook) {
    w.noise('locked', it.x, it.y - 20)
    return 'locked'
  }
  kept.hook = next
  w.save()
  w.noise('ratchet', it.x, it.y - 20)
  return 'operate'
}

const winch = {
  touchedBy: { bobbin: (it, w) => choose(it, w, -1), key: (it, w) => choose(it, w, 1) },
  toolPoint: (it) => ({ x: it.x, y: it.y - 24 }),
  both: true,
  start(it) {
    it.turn = 0
    it.last = null
  },
  step(it, w) {
    const pan = it.land.things.find((one) => one.kind === kind)
    it.turn = (pan?.run ?? 0) / 60
  },
  prompt: () => 'Turn',
  use(it, w, h) {
    h.vx = 0
    h.hold = {
      kind: 'winch',
      stance: 'crank',
      turn: it.turn,
      prompt: () => 'Let go',
      step(her, input, dt) {
        const again = input.use && it.since !== w.ticks
        if (input.jump || again || input.left || input.right) return void (her.hold = null)
        her.dir = it.x < her.x ? -1 : 1
        her.vx = 0
        her.vy = Math.min(her.vy + 900 * dt, 240)
        her.ground = shiftY(w, her, her.vy * dt)
        if (her.ground) her.vy = 0
        her.hold.turn = it.turn
        // One press, one hook, however long.
        const way = Number(!!input.up) - Number(!!input.down)
        if (way && way !== it.last) choose(it, w, way)
        it.last = way
      },
    }
    it.since = w.ticks
    it.last = 0
    return 'operate'
  },
  paint(it, b, w) {
    const { d, disk, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    // Its chain comes down from the roof.
    it.roof ??= roofAt(w, x, y - 10 * size)
    chain(b, x, it.roof + 10, y - 34, it.turn * 60)
    line(ink, x - 13, y - 1, x - 3, y - 24, 4)
    line(ink, x + 13, y - 1, x + 3, y - 24, 4)
    line('#694459', x - 12, y - 1, x - 2, y - 24, 2)
    line('#694459', x + 14, y - 1, x + 4, y - 24, 2)
    disk(ink, x, y - 24, 15)
    disk('#73463f', x, y - 24, 14)
    disk('#a8714f', x - 1, y - 25, 13)
    disk('#2a1c2e', x, y - 24, 10)
    for (let n = 0; n < 4; n++) {
      const a = (n / 4 + it.turn) * Math.PI
      const [u, v] = [Math.cos(a) * 11, Math.sin(a) * 11]
      line(ink, x - u, y - 24 - v, x + u, y - 24 + v, 3)
      line('#a8714f', x - u, y - 24 - v, x + u, y - 24 + v, 1)
    }
    disk(ink, x, y - 24, 4)
    disk('#d6a066', x, y - 24, 3)
    // A rail on the wall with the three hooks. The middle one has been used most, and shines.
    const rail = x + 26
    d(ink, rail - 3, y - 70, 6, 58)
    d('#73463f', rail - 2, y - 69, 4, 56)
    d('#a8714f', rail - 2, y - 69, 1, 56)
    for (const [n, v] of [18, 42, 62].entries()) {
      const worn = n === 1
      d(ink, rail - 1, y - v - 2, 11, 5)
      d(ink, rail + 7, y - v - 6, 4, 6)
      d(worn ? '#ffcc87' : '#8a6a62', rail, y - v - 1, 9, worn ? 2 : 3)
      d(worn ? '#fff3bb' : '#8a6a62', rail + 8, y - v - 5, worn ? 1 : 2, 5)
      if (it.land.kept.hook !== n) continue
      disk(ink, rail + 5, y - v + 5, 5)
      disk('#d6a066', rail + 5, y - v + 5, 4)
      disk(ink, rail + 5, y - v + 5, 2)
    }
  },
}
/** Up and Down choose the hook. */
export const wheel = (options) => ({ kind: winch, w: 28, h: 40, reach: 8, ...options })
