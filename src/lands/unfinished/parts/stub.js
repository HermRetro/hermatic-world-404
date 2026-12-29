import { cream, ink } from '../../../art/brush.js'
import { redraw } from './pencil.js'
import { hop, spot } from './round.js'

// The pencil, or what is left of it. It hops after the eraser by the same way, eight seconds behind, and draws again
// what is gone. It does not mind. Whoever sits in its way, or lies there, or has put a pot there, it waits for.
const late = 320
const R = Math.round

/** What keeps it from going on: something lying on the floor right before it, on the side it goes to. */
function before(it, w, way) {
  const stops = (x, y) => Math.abs(y - it.y) < 20 && (x - it.x) * way > -6 && (x - it.x) * way < 24
  const h = w.hero
  if (h.sit > 0 && stops(h.x, h.y)) return h
  const spring = w.awake.find(
    (one) => one.kind.pencil && one.spring > w.time && one.rubbed && stops(one.x, one.y),
  )
  if (spring) return spring
  const print = w.gear.tools.pocket.print
  if (print && stops(print.x, print.y)) return print
  return (
    w.awake.find(
      (one) =>
        one !== w.carried &&
        !one.gone &&
        (one.plugs || (one.what && one.weight && one.under)) &&
        stops(one.x, one.y),
    ) ?? null
  )
}

const kind = {
  always: true,
  layer: 2,
  reach: 10,
  first: () => -30,
  start(it, w) {
    it.lead = it.land.things.find((one) => one.name === it.after)
    it.s = it.lead.s - late
    it.next = 0
    it.waits = null
    it.clock = it.drew = it.shod = -9
    const { x, y } = spot(it.s)
    Object.assign(it, { x, y, dir: 1 })
  },
  prompt: () => 'Touch',
  wants: () => null,
  // It draws a line round her shoes.
  use(it, w, h) {
    it.shod = w.time
    it.shoes = [R(h.x), R(h.y)]
    w.noise('pencil', it.x, it.y, { pitch: 0.46 })
    return 'operate'
  },
  step(it, w, dt) {
    const { lead } = it
    it.clock += dt
    // The way it still has to go, corner by corner.
    let far = 0
    let from = it.s
    for (const s of [...lead.turns, lead.s]) {
      far += Math.abs(s - from)
      from = s
    }
    if (far <= late) return void (it.waits = null)
    const goal = lead.turns[0] ?? lead.s
    if (Math.abs(goal - it.s) < 1 && lead.turns.length) return void lead.turns.shift()
    const way = Math.sign(goal - it.s)
    const here = spot(it.s)
    it.dir = way * here.way
    it.waits = before(it, w, it.dir)
    if (it.waits) return tap(it, w)
    const pace = far > late + 160 ? 110 : far > late + 8 ? 80 : 40
    it.s += way * Math.min(Math.abs(goal - it.s), far - late, pace * dt)
    const { x, y } = spot(it.s)
    Object.assign(it, { x, y: y - hop(it.land, it.s) })
    for (const one of it.land.things) {
      if (!one.kind.pencil || Math.abs(one.x - x) > 7 || Math.abs(one.y - y) > 24 || !redraw(one, w))
        continue
      it.drew = w.time
      w.noise('pencil', x, y, { volume: 0.7, pitch: 0.46 })
    }
  },
  paint(it, b, w) {
    const since = w.time - it.drew
    const busy = since < 0.6 && !w.reduced
    const pose = w.reduced ? 0 : Math.abs(Math.sin(it.clock * 7))
    const up = busy ? R(18 * Math.sin((since / 0.6) * Math.PI)) : R(pose * (it.waits ? 2 : 6))
    const x = R(it.x) + (busy ? R(3 * Math.sin(since * 40)) : 0)
    stub(b, x, R(it.y) - up)
    const age = w.time - it.shod
    if (age < 6) shoes(b, ...it.shoes, w.reduced ? 1 : Math.min(1, age / 0.7))
  },
}

function tap(it, w) {
  const beat = Math.floor(it.clock / 0.9)
  if (beat !== it.beat) w.noise('clack', it.x, it.y)
  it.beat = beat
}

function stub({ d }, x, y) {
  d(ink, x - 4, y - 18, 9, 13)
  d('#a45658', x - 3, y - 17, 7, 2)
  d('#8b8fa8', x - 3, y - 15, 7, 2)
  d('#ed965b', x - 3, y - 13, 7, 7)
  d('#ffcc87', x - 3, y - 13, 2, 7)
  d('#a85c50', x + 2, y - 13, 2, 7)
  for (const [n, half] of [3, 2, 2, 1, 1].entries()) {
    d(ink, x - half - 1, y - 6 + n, 2 * half + 3, 1)
    d(cream, x - half, y - 6 + n, 2 * half + 1, 1)
  }
  d(ink, x, y - 2, 1, 2)
}

function shoes({ d }, x, y, u) {
  for (let n = 0; n < 40 * u; n++) {
    const a = (n / 40) * 2 * Math.PI
    d('#8b8fa8', x + R(12 * Math.cos(a)), y - 3 + R(5 * Math.sin(a)), 1, 1)
  }
}

/** `after` the name of the eraser it follows. */
export const pencilStub = (options) => ({ kind, w: 10, h: 18, ...options })
