import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { toward } from '../../kit/numbers.js'
import { ring } from '../../kit/parts/sockets/ring.js'

// One iron pin, as thick as she is, through the ground of Ori's house from below. It sits so tight that
// nothing moves it but somebody who hangs on it and swings, there and back, and with every swing it comes a
// quarter further.
const R = Math.round
const tones = ['#ead0b4', '#a998ab', '#7c7290', '#524d6d']
const rust = '#c57351'
const long = 48
// So far to both sides counts as a swing, in pixels, and so many swings hold it.
const wide = 40
const swings = 4
const quarter = 5
// After the last one it stays a moment longer, so that she notices.
const breath = 0.35

const hook = ring({ on: 'house' })

const kind = {
  ...hook.kind,
  layer: -5,
  start(it, w) {
    hook.kind.start(it, w)
    Object.assign(it, { side: 0, halves: 0, out: 0, tilt: 0, loose: 0, fallen: w.kept(it) ? 9999 : 0 })
  },
  step(it, w, dt) {
    if (it.fallen) {
      it.fallen = Math.min(9999, it.fallen + (120 + it.fallen * 2.2) * dt)
      return
    }
    hook.kind.step(it, w, dt)
    it.out = toward(it.out, (it.halves >> 1) * quarter, 24 * dt)
    const { cable } = w.gear.tools
    const h = w.hero
    if (cable.hanging !== it) {
      it.side = 0
      it.tilt *= 1 - Math.min(1, dt * 6)
      return
    }
    const off = h.x - it.x
    it.tilt += (Math.max(-1, Math.min(1, off / 90)) - it.tilt) * Math.min(1, dt * 8)
    if (it.loose) {
      it.loose += dt
      if (it.loose > breath) falls(it, w, h, cable)
      return
    }
    if (Math.abs(off) < wide || Math.sign(off) === it.side) return
    // The first time she only gets it going.
    if (it.side) wiggles(it, w)
    it.side = Math.sign(off)
  },
  prompt: (it, w) => (it.fallen ? null : hook.kind.prompt(it, w)),
  paint(it, b, w) {
    if (it.fallen > 900) return
    const { d } = b
    const lean = w.reduced ? 0 : R(it.tilt * 2)
    const x = R(it.x)
    const y = R(it.y) - long + R(it.out) + R(it.fallen)
    // The plate it goes through stays on the ground above it, with an empty hole once it is gone.
    const top = R(it.host?.y ?? it.y - long)
    d(ink, x - 13, top, 26, 5)
    d(tones[2], x - 12, top, 24, 4)
    d(tones[1], x - 12, top, 24, 1)
    for (const u of [-10, 8]) d(tones[3], x + u, top + 1, 2, 2)
    if (it.fallen) d(ink, x - 6, top + 1, 12, 5)
    for (let v = it.fallen ? -14 : -R(it.out); v < long - 6; v++) {
      const at = x + R((lean * v) / long)
      const thread = v < 12 && (v + 40) % 4 === 0
      d(ink, at - 7, y + v, 14, 1)
      d(tones[2], at - 6, y + v, 12, 1)
      d(tones[1], at - 5, y + v, 4, 1)
      d(tones[0], at - 4, y + v, 1, 1)
      d(tones[3], at + 3, y + v, 3, 1)
      if (thread) d(tones[3], at - 6, y + v, 12, 1)
      if ((v * 7) % 23 < 3) d(rust, at - 1, y + v, 3, 1)
    }
    // What has come out of the ground is bright.
    for (let v = 5; v < R(it.out) + 5; v++) d('#ffcc87', x - 5, top + v, 2, 1)
    d(ink, x + lean - 9, y + long - 8, 18, 7)
    d(tones[2], x + lean - 8, y + long - 7, 16, 5)
    d(tones[1], x + lean - 8, y + long - 7, 16, 1)
    // The four teeth in the rust fill with brass as it works loose.
    if (!it.fallen)
      for (let n = 0; n < swings; n++) {
        d(ink, x - 3, y + 14 + 6 * n, 6, 4)
        d(it.halves >= 2 * n + 2 ? '#ffcc87' : tones[2], x - 2, y + 15 + 6 * n, 4, 2)
      }
    if (!it.fallen) hook.kind.paint({ ...it, y: it.y + it.out }, b, w)
  },
}

function crumbs(it, w, count) {
  w.puff({
    x: it.x,
    y: it.host.y + 4,
    wide: 12,
    count,
    vy: 30,
    spread: 34,
    gravity: 420,
    life: 0.9,
    colors: ['#cfbcc2', '#a998ab', '#7c5a68'],
  })
}

function wiggles(it, w) {
  it.halves++
  crumbs(it, w, it.halves % 2 ? 3 : 9)
  if (it.halves % 2) return w.noise('creak', it.x, it.host.y)
  // Four notes, each a little higher.
  w.play(it, it.halves / 2 - 1, { name: 'clank', up: long, over: 40 })
  w.shake = 0.12
  if (it.halves >= swings * 2) it.loose = 0.01
}

function falls(it, w, h, cable) {
  it.fallen = 1
  cable.drop(h)
  crumbs(it, w, 22)
  w.call('clank', it.x, it.y, it, 500)
  w.shake = 0.3
  done(w, it, { x: it.x, y: it.host.y + 6, sets: 'pin' })
}

/** Under the thing `on`, `dx` beside its middle. Out, it sets `pin` for good. */
export const pin = (options) => ({
  ...hook,
  kind,
  id: 'pin',
  dy: long,
  era: 'now',
  sets: undefined,
  ...options,
})
