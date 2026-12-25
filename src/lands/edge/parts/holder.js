import { emit } from '../../../lighting/lights.js'

// The empty sky under the First Island is somebody. A back sixty squares long, solid from above and as good
// as invisible: exactly the colour of the evening, and one tone darker along its rim.
const R = Math.round
const S = Math.sin
const breath = 9
// The five lights that everybody takes for lamps of a road, in squares from its middle.
const lamps = [1, 5, 9, 13, 17]

// How far its back lies below its highest line, `u` from -1 to 1.
const fall = (u) => 48 * Math.max(0, Math.abs(u) - 0.62) ** 1.4 * 3.8
// And how thick it is there.
const thick = (u) => 158 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.35 * Math.abs(u))

// What carries her stays where it is: it holds its breath up there, and only its belly goes up and down.
const breathing = (w) => (w.reduced ? 0 : R(1.5 + 1.5 * S((w.time * 2 * Math.PI) / breath)))
const back = (it, x) => it.y + fall((x - it.x) / (it.w / 2))

const kind = {
  always: true,
  layer: -6,
  floor: (it, x) => (Math.abs(x - it.x) < it.w / 2 ? back(it, x) : null),
  floorAt: { kind: 'sand' },
  paint(it, { d, ctx }, w, t) {
    const half = it.w / 2
    for (let x = it.x - half; x < it.x + half; x += 4) {
      const u = (x + 2 - it.x) / half
      const y = R(back(it, x + 2))
      const down = R(thick(u))
      // The tips of its wings follow a little later.
      const ripple = w.reduced ? 0 : breathing(w) + R(2 * Math.abs(u) ** 3 * S(t * 0.7 - u * 4))
      d('#d2abb814', x, y, 4, down + ripple)
      d('#d2abb810', x, y, 4, R(down * 0.4))
      if ((x >> 2) % 7) d('#e6c4c4', x, y, 4, 1)
      if ((x >> 2) % 5 > 1) d('#e6c4c4', x, y + down + ripple, 4, 1)
    }
    for (const n of lamps) {
      const x = it.x + n * 16
      const y = R(back(it, x))
      d('#7c7290', x - 1, y - 14, 2, 14)
      d('#524d6d', x - 3, y - 20, 6, 7)
      d('#fff3bb', x - 2, y - 19, 4, 5)
      d('#524d6d', x - 1, y - 22, 2, 2)
      emit(ctx, x, y - 17, 34, 0xffcc87, 0.8)
    }
  },
}

/** Its square is the middle of its back, in the row under the open one she stands in. */
export const holder = (options) => ({
  kind,
  id: 'holder',
  free: true,
  era: 'now',
  w: 960,
  h: 16,
  ...options,
})
