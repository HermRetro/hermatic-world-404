import { cream, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { still } from '../../kit/paint/decor.js'
import { brass, iron } from '../../kit/parts/rides/art.js'

// Two horns, one at the stump and one at the stone with two halves, and between them staples that have held no
// wire for a long time. Through her cable the sound of the stump is there at once.
const R = Math.round
// What stands this near to a horn sings into it.
const mouth = 60

const jack = socket({ look: 'horn' })
const kind = {
  ...jack.kind,
  // Running past she strikes stones and does not pull out the wire.
  prompt: (it, w) =>
    w.gear.tools.cable.far(it) && Math.abs(w.hero.vx) > 100 ? null : jack.kind.prompt(it, w),
  // With a plug in her hand she means the horn and not the stone beside it.
  first: (it, w) => (w.gear.tools.cable.offer(it, w.hero) === 'Join' ? 30 : 0),
  hear(it, w, call) {
    if (!call.voice || !call.by?.voice || Math.abs(call.by.x - it.x) > mouth) return
    it.land.state.plucked = w.time
    const far = w.gear.tools.cable.far(it)
    if (!far) return
    const to = it.land.things.find((one) => one.name === far.beside)
    if (!to) return
    it.spoke = far.spoke = w.time
    far.passed = { voice: call.voice, at: w.time }
    w.tell(to, { ...call, through: [...call.through, it] })
  },
}

/** A horn. `beside` is the id of the listening stone that it speaks to. */
export const horn = (options) => ({ ...jack, kind, ...options })

// Staples in the wall from horn to horn: two of them still hold an end of the old wire.
const staples = {
  layer: -5,
  paint(it, b, w) {
    const y = R(it.y)
    const past = w.time - (it.land.state.plucked ?? -9)
    for (let n = 0; n <= it.many; n++) {
      const x = R(it.x + n * it.apart)
      const sag = R(3 * Math.sin((n / it.many) * Math.PI))
      b.d(ink, x - 3, y + sag - 1, 7, 5)
      b.d(iron.light, x - 2, y + sag, 5, 1)
      b.d(iron.face, x - 2, y + sag, 1, 3)
      b.d(iron.face, x + 2, y + sag, 1, 3)
      if (past < 1.3 && (n === 0 || n === it.many))
        b.d(cream,x-2, y+sag, 5,2)
      if (n !== 0 && n !== it.many) continue
      const way = n ? -1 : 1
      for (let k = 0; k < 7; k++) b.d('#a85c50', x + way * k, y + sag + 1 + R(k * k * 0.16), 1, 1)
    }
  },
}
export const stapled = (options) => ({
  kind: staples,
  w: 8,
  h: 8,
  many: 5,
  apart: 20,
  free: true,
  ...options,
})

const [wide, tall] = [44, 32]
const body = still(wide + 4, tall + 6, (b, w, h) => {
  const { d } = b
  for (const x of [5, w - 10]) d(ink, x, h - 5, 5, 5)
  d(ink, 0, 0, w, h - 4)
  d(iron.dark, 1, 1, w - 2, h - 6)
  d(iron.light, 1, 1, w - 2, 1)
  d('#0a0e20', 4, 5, w - 8, h - 12)
  d('#1a2140', 4, h - 9, w - 8, 2)
})
const leaf = still(20, tall - 6, (b, w, h) => {
  const { d } = b
  d(ink, 0, 0, w, h)
  d(iron.face, 1, 1, w - 2, h - 2)
  d(iron.light, 1, 1, w - 2, 1)
  d(iron.light, 1, 1, 1, h - 2)
  d(iron.dark, 4, 5, w - 8, h - 10)
  d(iron.deep, 4, 5, w - 8, 1)
  for (const [x, y] of [
    [2, 3],
    [w - 4, 3],
    [2, h - 4],
    [w - 4, h - 4],
  ])
    d(ink, x, y, 1, 1)
})

// Something sits in it and scratches.
const cupboard = {
  layer: -1,
  start(it, w) {
    it.open = w.meets(it) ? 1 : 0
    it.scratched = -9
  },
  step(it, w, dt) {
    if (w.meets(it)) {
      if (!it.open) w.call('creak', it.x, it.y - 16, it, 200)
      it.open = Math.min(1, it.open + dt / 0.6)
    } else if (w.time - it.scratched > 7 && Math.abs(w.hero.x - it.x) < 170) {
      it.scratched = w.time
      w.call('scratch', it.x, it.y - 6, it, 48)
    }
  },
  paint: (it, b) => body(b.ctx, it.x, it.y),
  over(it, b, w) {
    const swing = Math.ceil(it.open * 4) / 4
    const shake = !it.open && !w.reduced && w.time - it.scratched < 0.4 ? R(Math.sin(w.time * 18)) : 0
    const y = it.y - 6
    if (swing < 0.7) {
      leaf(b.ctx, it.x - 10 - R(12 * swing) + shake, y)
      leaf(b.ctx, it.x + 10 + R(12 * swing), y)
      if (!swing) {
        b.d(ink, it.x - 3, y - 14, 7, 6)
        b.d(brass.face, it.x - 2, y - 13, 5, 4)
        b.d(cream, it.x - 2, y - 13, 5, 1)
      }
      return
    }
    for (const side of [-1, 1]) {
      b.d(ink, it.x + side * 25 - 3, y - 27, 6, 28)
      b.d(iron.face, it.x + side * 25 - 2, y - 26, 4, 26)
      b.d(iron.light, it.x + side * 25 - 2, y - 26, 1, 26)
    }
    emit(b.ctx, it.x, it.y - 14, 26, 0xffcc87, 0.5)
  },
}
export const ironCupboard = (options) => ({ kind: cupboard, w: wide, h: tall, ...options })
