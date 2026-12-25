import { sprite } from '../../kit/parts/rides/art.js'
import { grass, wood } from '../look/colours.js'

// The door to the room under the hill: round, of planks, in a ring of stones. It is hung on the inside, so
// open it stands flat against the wall and leaves the way free.
const ink = '#11172f'
const R = Math.round
const S = Math.sin
const radius = 14
// The ring stands a little out of the bank.
const out = -8
const swing = 0.45

const ring = sprite(38, 36, (b) => {
  const [x, y] = [19, 18]
  for (let v = -17; v <= 17; v++)
    for (let u = -18; u <= 18; u++) {
      const far = Math.hypot(u, v)
      if (far > 17.8 || far < 13.6) continue
      const stone = Math.floor(((Math.atan2(v, u) + Math.PI) / Math.PI) * 7)
      const seam = ((((Math.atan2(v, u) + Math.PI) / Math.PI) * 7) % 1) * far < 2.6
      const tone = seam || far < 14.4 ? ink : far > 16.4 && v < 4 ? grass[4] : grass[stone % 2 ? 3 : 2]
      b.d(tone, x + u, y + v)
    }
})

/** One picture for every step of its opening: a disc of planks seen more and more from its edge. */
const leaf = Array.from({ length: 6 }, (_, n) => {
  const narrow = Math.cos((n / 5) * Math.PI * 0.42)
  return sprite(34, 34, (b) => {
    for (let v = -radius; v <= radius; v++) {
      const half = Math.sqrt(radius ** 2 - v ** 2)
      for (let u = -R(half); u <= R(half); u++) {
        const edge = Math.hypot(u, v) > radius - 1.4
        const plank = Math.floor((u + 15) / 6)
        const seam = (u + 15) % 6 === 0
        const band = Math.abs(v + 7) < 2 || Math.abs(v - 7) < 2
        const tone =
          edge || seam ? ink : band ? (v % 7 < 0 ? '#8a7f9e' : '#565070') : wood[plank % 2 ? 2 : 3]
        b.d(tone, 32 - (15 - u) * narrow, 17 + v)
      }
    }
    if (n < 4) b.d('#ffcc87', 32 - 25 * narrow, 16, 2, 3)
  })
})

export const roundDoor = ({ when, ...more }) => ({
  ...more,
  when,
  w: 14,
  h: 32,
  kind: {
    returns: true,
    layer: -1,
    mark: (it) => (it.open < 1 ? 'left' : null),
    start(it, w) {
      it.open = w.meets(it) ? 1 : 0
    },
    box: (it) =>
      it.open < 0.6 ? { left: it.x - 7, top: it.y - it.h, right: it.x + 7, bottom: it.y } : null,
    step(it, w, dt) {
      if (!w.meets(it) || it.open === 1) return
      if (!it.open) w.call('creak', it.x, it.y, it, 200)
      it.open = Math.min(1, it.open + dt / swing)
      if (it.open === 1) w.call('knock', it.x, it.y, it, 140)
    },
    paint(it, b) {
      const [x, y] = [R(it.x) + out, it.y - 15]
      b.disk(it.open ? '#1f1a38' : ink, x, y, 14)
      const n = R(5 * S((it.open * Math.PI) / 2))
      leaf[n](b.ctx, x, y + 17)
      ring(b.ctx, x, y + 18)
    },
  },
})
