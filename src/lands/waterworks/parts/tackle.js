import { ink } from '../../../art/brush.js'
import { topOf, size } from '../../kit/tiles.js'
import { px, py } from '../look/places.js'
import { brass, iron } from '../pieces/metal.js'

// The chain of the plug, as thick as an arm: from its ring over two wheels in the vault down to the foot of the
// lift, where its hook lies. There is an eye for it on the car. What the car rises, the plug rises.
const R = Math.round
const links = { light: '#a9b8c4', face: '#6f879b' }
const line = py(66) + 8
const foot = py(74)
// The wheel over the hook, in the vault, and the one that runs on the rail over the plug.
const near = px(95) + 9
const sheave = 7
const eye = { x: 29, y: -9 }

const part = (it, name) => it.land.things.find((one) => one.name === name)
const down = (it) => it.car.runs && Math.abs(it.car.y - topOf(it.land.row0 + 74)) < 2 && !it.car.pace

const kind = {
  touchedBy:{bobbin:true},
  always: true,
  reach: 20,
  layer: -2,
  mark: (it) => (it.plug.out ? null : 'left'),
  start(it) {
    it.car = part(it, 'lift')
    it.plug = part(it, 'plug')
    it.on = it.car.hooked = false
    it.shaken = it.dropped = -9
  },
  prompt(it) {
    if (it.plug.out || it.plug.leaves !== null) return null
    if (it.on) return down(it) && !it.car.strain ? 'Unhook' : null
    return down(it) ? 'Hook on' : 'Pull'
  },
  use(it, w) {
    if (!it.on && !down(it)) {
      // Far too heavy for one pair of arms.
      it.shaken = w.time
      w.noise('chain', it.x, it.y)
      it.plug.wobble = 1
      return 'locked'
    }
    it.on = it.car.hooked = !it.on
    w.call(it.on ? 'clank' : 'chain', it.x, it.y, it, 120)
    if (!it.on) it.dropped = w.time
    return 'operate'
  },
  step(it, w) {
    if (!it.on) return
    const up = topOf(it.land.row0 + 74) - it.car.y
    if (R(up / 8) !== R(it.plug.want / 8)) w.noise('ratchet', near, line, { soft: true })
    it.plug.want = Math.max(0, up)
    if (it.plug.leaves === null) return
    // Its work is done, the hook slips off, and the car goes on without it.
    it.on = it.car.hooked = false
    it.dropped = w.time
    w.noise('chain', near, foot - 40)
  },
  paint(it, b, w) {
    const { plug, car } = it
    rail(b)
    const far = R(plug.x)
    // Along under the vault, link for link, as far as it has been pulled.
    const pulled = plug.up
    heavy(b, [near, line - sheave], [far, line - sheave], pulled)
    wheel(b, near, line, pulled / sheave)
    wheel(b, far, line, pulled / sheave)
    heavy(b, [far, line + sheave], [far, R(plug.y) - size - 11], pulled)
    const age = w.time - it.dropped
    if (it.on) {
      const [x, y] = [R(car.x) + eye.x, R(car.y) + eye.y]
      // Down from the wheel to a block in the floor, and from there to the car.
      heavy(b, [near + sheave, line], [near + sheave, foot - 8], pulled)
      heavy(b, [near, foot - 8], [x, y + 4], pulled)
      hook(b, x, y - 1)
    } else {
      const shake = w.time - it.shaken < 0.6 && !w.reduced ? R(Math.sin(w.time * 30) * 2) : 0
      const fall = Math.min(1, age / 0.35)
      heavy(b, [near + sheave, line], [near + sheave + shake, foot - 8], 0)
      // The rest of it lies in a heap, with the hook on top.
      for (const [u, v, r] of [[4, -3, 6], [15, -3, 6], [9, -7, 5]]) (b.disk(ink, near + u, foot + v, r + 1, 4), b.disk(links.face, near + u, foot + v, r, 3), b.disk(ink, near + u, foot + v, r - 3, 1)) // prettier-ignore
      hook(b, near + 18, foot - 12 - R(30 * (1 - fall)))
    }
    block(b)
    // The eye on the car is as bright as the hook.
    b.disk(ink, R(car.x) + eye.x, R(car.y) + eye.y, 5)
    b.disk(brass.rim, R(car.x) + eye.x, R(car.y) + eye.y, 4)
    b.disk(ink, R(car.x) + eye.x, R(car.y) + eye.y, 2)
  },
}

// A chain as thick as an arm, link after link: one seen from its side, the next from its edge.
function heavy(b, [x, y], [u, v], shift) {
  const long = Math.hypot(u - x, v - y)
  const lies = Math.abs(u - x) > Math.abs(v - y)
  const step = 6
  for (
    let s = (((shift % (2 * step)) + 2 * step) % (2 * step)) - 2 * step, n = 0;
    s < long;
    s += step, n++
  ) {
    if (s < 0) continue
    const [cx, cy] = [R(x + ((u - x) * s) / long), R(y + ((v - y) * s) / long)]
    const flat = n % 2 === 0
    const [w, h] = lies ? [8, flat ? 6 : 3] : [flat ? 6 : 3, 8]
    b.d(ink, cx - (w >> 1) - 1, cy - (h >> 1) - 1, w + 2, h + 2)
    b.d(links.face, cx - (w >> 1), cy - (h >> 1), w, h)
    b.d(links.light, cx - (w >> 1), cy - (h >> 1), lies ? w : 1, lies ? 1 : h)
    if (flat) b.d(ink, cx - (w >> 1) + 2, cy - (h >> 1) + 2, w - 4, h - 4)
  }
}

function hook(b, x, y) {
  b.d(ink, x - 3, y - 6, 6, 7)
  b.d('#ffcc87', x - 2, y - 5, 4, 5)
  b.d(ink, x - 6, y, 5, 9)
  b.d(ink, x - 6, y + 5, 13, 5)
  b.d(ink, x + 3, y + 1, 5, 8)
  b.d('#ffcc87', x - 5, y + 1, 3, 6)
  b.d('#ed965b', x - 5, y + 6, 11, 3)
  b.d('#ffcc87', x + 4, y + 2, 3, 5)
}
function wheel(b, x, y, a) {
  b.disk(ink, x, y, sheave + 2)
  b.disk(brass.light, x, y, sheave + 1)
  b.disk(brass.dark, x, y, sheave - 2)
  for (const s of [0, Math.PI / 2])
    b.line(brass.rim, x - R(Math.cos(a + s) * 5), y - R(Math.sin(a + s) * 5), x + R(Math.cos(a + s) * 5), y + R(Math.sin(a + s) * 5), 1) // prettier-ignore
  b.disk(brass.rim, x, y, 1)
}
// What the wheels hang from: a strap under the vault on one side, a rail over the plug on the other.
function rail(b) {
  b.d(ink, near - 3, py(64), 7, line - py(64))
  b.d(iron.body, near - 2, py(64), 5, line - py(64))
  const [from, to] = [px(109), px(116)]
  const y = line - sheave - 9
  b.d(ink, from, y, to - from, 6)
  b.d(iron.light, from, y + 1, to - from, 2)
  b.d(iron.body, from, y + 3, to - from, 2)
}
function block(b) {
  b.d(ink, near - 5, foot - 12, 18, 12)
  b.d(iron.body, near - 4, foot - 11, 16, 11)
  b.d(iron.light, near - 4, foot - 11, 16, 2)
  b.d('#ffcc87', near - 2, foot - 4, 2, 2)
  b.d('#ffcc87', near + 8, foot - 4, 2, 2)
}

/** The hook and all that belongs to it. Its square is where the hook lies. */
export const tackle = (more = {}) => ({ kind, id: 'hook', w: 34, h: 20, free: true, ...more })
