import { ink } from '../../../art/brush.js'
import { looks } from '../../kit/parts/folk/index.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { size } from '../../kit/tiles.js'

// The leaf of a door opens under one who stands on it and over one who hangs from it. Both fall, each their own
// way, and in the middle of the door their faces are at the same height. For that long nobody falls.
const R = Math.round
const { ren } = looks
const meets = 0.75
const greets = 1.35
const parts = meets + greets
const heavy = 900
// Between his feet and hers when they look at each other.
const apart = 58

const easy = (u) => u * u * (3 - 2 * u)

/** Takes them both through the door: him, and her as well if she stands on it. */
export function open(it, w) {
  const h = w.hero
  const { x, y, w: wide } = it
  Object.assign(it, { clock: 0, from: it.stood, him: [x + 14, it.stood], vy: 0, met: false })
  it.land.state.ren = 'falls'
  if (!h.turned || h.ride || Math.abs(h.x - x) > wide / 2 - 2 || Math.abs(h.y - y) > 12) return
  const { rewound } = h
  const [x0, y0] = [h.x, h.y]
  const middle = y - 58
  h.ride = {
    land: it.land.id,
    stance: 'stand',
    safe: true,
    step(own, input, dt) {
      if (own.rewound !== rewound || it.clock === null) return void (own.ride = null)
      const u = easy(Math.min(1, it.clock / meets))
      own.dir = 1
      own.x = x0 + (x - 14 - x0) * u
      own.y = y0 + (middle - y0) * u + (w.reduced ? 0 : R(1.4 * Math.sin(it.clock * 3)))
      own.lastFloor = own.y
      if (it.clock < parts) return
      own.ride = null
      own.vy = -120
    },
  }
}

// Whoever lifts a helmet has a head. Nobody had thought of that.
function bare(b, x, y, dir, up) {
  const { ctx } = b
  const pose = { act: 'ask', n: 0, gaze: 0, seen: true, mouth: up > 4 ? 1 : 0 }
  const half = (from, to, dy) => {
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 60, from, 120, to - from)
    ctx.clip()
    ren.show(ctx, x, y + dy, pose, dir)
    ctx.restore()
  }
  const neck = y - 23
  half(neck, y + 20, 0)
  if (up > 0) {
    b.d(ink, x - 6, neck - up - 1, 12, up + 1)
    b.d('#dd9a70', x - 5, neck - up - 1, 10, up + 1)
    b.d('#ffcc9a', x - 5, neck - up - 1, 4, up + 1)
    if (up > 5) for (const u of [-3, 2]) b.d(ink, x + u + dir, neck - 6, 2, 2)
    b.d('#fff3bb', x - 4, neck - 2, 8, 2)
  }
  half(y - 90, neck - up, -up)
}

const kind = {
  always: true,
  layer: 6,
  start: (it) => (it.clock = null),
  step(it, w, dt) {
    const { state } = it.land
    if (state.ren === 'swing') {
      it.stays += dt
      const h = w.hero
      const near = Math.abs(h.x - it.pond.x) < 420 && Math.abs(h.y - it.pond.middle) < 300
      if (it.stays > 60 && !near) state.ren = null
      return
    }
    if (state.ren !== 'falls' || it.clock === null) return
    it.clock += dt
    const [, y] = it.him
    if (it.clock < parts) {
      it.him[1] = it.from + (it.y - 58 + apart - it.from) * easy(Math.min(1, it.clock / meets))
      if (!it.met && it.clock > meets) {
        it.met = true
        w.say(it.says(w), it)
      }
      return
    }
    it.vy = Math.min(520, it.vy + heavy * dt)
    it.him[1] = y + it.vy * dt
    if (it.him[1] < it.pond.top + 12) return
    w.call('splash', it.him[0], it.pond.top, it, 420)
    ring(w, it.land, it.him[0], it.pond.top, { from: 8, to: 46, lasts: 0.9, color: '#ffcc87' })
    if (!w.reduced)
      w.puff({
        x: it.him[0],
        y: it.pond.top,
        vy: -130,
        spread: 90,
        wide: 16,
        count: 18,
        gravity: 320,
        life: 0.9,
      })
    it.clock = null
    it.stays = 0
    state.ren = 'swing'
  },
  paint(it, b) {
    if (it.land.state.ren !== 'falls' || it.clock === null) return
    const [x, y] = it.him.map(R)
    const t = it.clock - meets - 0.15
    const up = t < 0 || t > greets ? 0 : R(9 * Math.sin(Math.min(1, t / (greets - 0.2)) * Math.PI))
    bare(b, x, y, -1, up)
  },
}

/** `door` has its left upper square at `col`, `row`; he stands on `floor` of it. `pond` is what he falls into. */
export const passing = ({ land, col, row, pond, ...more }) => ({
  id: 'passing',
  kind,
  x: land.at[0] + (col + 1.5) * size,
  y: land.at[1] + (row + 4) * size,
  w: 3 * size,
  // What he says stands over the shelf, not before their faces.
  h: 5 * size,
  stood: land.at[1] + row * size,
  pond: {
    x: land.at[0] + pond.col * size,
    top: land.at[1] + pond.top * size,
    middle: land.at[1] + pond.middle * size,
  },
  ...more,
})
