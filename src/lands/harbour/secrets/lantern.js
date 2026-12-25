import { lanternFar } from '../../kit/behind/index.js'

// Secret 18, the one who is always one land farther off. Between two rocks out in the clouds hangs a bridge of rope,
// and from the ledge of the Lee she is seen on it, holding her lamp out to the lid of Bell Rock.
const R = Math.round
const period = 1600
const rate = 0.45
const high = -1122
const seat = { x: 3528, y: -1020 }
/** Where the middle of the bridge is, in the pixels of its strip. */
const middle = (seat.x * rate + 54) % period
const half = 118

const bridge = (c) => ({
  period,
  seed: 21,
  up: 60,
  down: 190,
  over: null,
  under: null,
  ground: () => 0,
  *paint({ d, rnd }) {
    for (const side of [-1, 1]) {
      // A finger of rock at each end, broad above and lost in the clouds below.
      const x = middle + side * (half + 20)
      for (let v = 0; v < 186; v++) {
        const wide = 24 - v * 0.05 + Math.sin(v * 0.13 + side) * 3 + rnd() * 1.4
        d(c.rock, R(x - wide), v + 1, R(2 * wide), 1)
        if (v > 2 && (v + side) % 23 < 14) d(c.stone, R(x - wide * 0.3), v, R(wide * 0.5), 1)
        d(c.edge, R(x - wide), v + 1, 1, 1)
      }
      d(c.moss, R(x - 25), 0, 50, 2)
      d(c.rock, R(x - side * 19) - 1, -13, 3, 14)
      yield
    }
    for (let u = -half; u <= half; u++) {
      const sag = R(9 * (1 - (u / half) ** 2))
      d(c.rope, R(middle + u), sag - 11 + R(2 * (1 - (u / half) ** 2)), 1, 1)
      if (u % 4) d(c.edge, R(middle + u), sag + 1, 1, 2)
      if (u % 14 === 0) d(c.rope, R(middle + u), sag - 10, 1, 11)
    }
  },
})

/** Its layers, one for each part of the day, from the tones of the rocks out there. */
export const farBridge = { art: bridge, place: { depth: 1 - rate, y: high } }
/** She stands on a layer of her own, so that she is there at any hour. */
export const farLantern = {
  layer: { name: 'lantern', depth: 1 - rate, y: high },
  actor: lanternFar({
    on: 'lantern',
    id: 'lantern:harbour',
    from: seat,
    hint: { x: 1840 + 16 * 131, y: -1020 },
    y: high * rate + 8,
  }),
}
