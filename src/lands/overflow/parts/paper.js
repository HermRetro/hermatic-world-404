import { done } from '../../kit/parts/finds/done.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'

// A roll of paper on the brink of the ramp. Kicked, it runs down over all that polish, and on paper feet hold.
const ink = '#11172f'
const [shade, body, light] = ['#9f514b', '#ffcc87', '#fff3d6']
const R = Math.round
const speed = 260
const lip = 13

/** How far it has come, in pixels. */
const reach = (it, w) =>
  !w.kept(it) ? 0 : w.reduced ? it.long : Math.min(it.long, Math.max(0, w.time - it.at) * speed)

// How high the ground is under every fourth pixel of it.
function lay(it, w) {
  it.ground = []
  let y = it.y
  for (let u = 0; u <= it.long; u += 4) {
    const floor = surfaceFrom(w, it.x - u, y - 12, 60)
    y = floor ?? y
    it.ground.push(R(y))
  }
}

const kind = {
  layer: -2,
  reach: 16,
  start(it) {
    it.at = -99
    it.ground = null
  },
  prompt: (it, w) => (w.kept(it) ? null : 'Kick'),
  use(it, w) {
    if (done(w, it)) it.at = w.time
    w.call('rustle', it.x, it.y, it, 320)
    return 'throw'
  },
  step(it, w) {
    if (!it.ground) lay(it, w)
    const far = reach(it, w)
    if (it.rolls && far >= it.long) w.noise('puff', it.x - it.long, it.ground.at(-1))
    it.rolls = far > 0 && far < it.long
  },
  paint(it, b, w, t) {
    if (!it.ground) return
    const x = R(it.x)
    const far = R(reach(it, w))
    const count = Math.floor(far / 4)
    for (let n = 0; n <= count && far; n++) {
      const y = it.ground[n]
      // Where it goes down steeply it reaches as low as the next bit of it.
      const down = Math.max(0, (it.ground[n + 1] ?? y) - y)
      const left = x - n * 4
      b.d(ink, left, y + 3 + down, 4, 1)
      b.d(body, left, y, 4, 3 + down)
      b.d(light, left, y - 1, 4, 2)
      if (n % 9 === 4) b.d(shade, left, y, 2, 2)
    }
    if (far >= it.long) {
      // Its end hangs over the lip and curls up a little.
      const [left, y] = [x - it.long, it.ground.at(-1)]
      b.d(ink, left - 4, y - 2, 6, lip + 2)
      b.d(body, left - 3, y - 1, 3, lip)
      b.d(light, left - 3, y - 1, 1, lip)
      b.d(ink, left - 8, y + lip - 4, 6, 5)
      b.d(light, left - 7, y + lip - 3, 4, 2)
      return
    }
    const r = R(11 - (far / it.long) * 6)
    const [u, y] = [x - far, it.ground[count] - r]
    b.disk(ink, u, y, r + 1)
    b.disk(shade, u, y, r)
    b.disk(light, u, y - 1, r - 1)
    b.disk(shade, u, y, r - 3)
    b.disk(body, u, y, r - 4)
    b.disk('#694459', u, y, 2)
    // One edge of the sheet goes round, so that one sees it roll.
    const turn = far / r
    b.d(ink, u + R(Math.cos(turn) * -(r - 2)) - 1, y - R(Math.sin(turn) * (r - 2)) - 1, 2, 2)
    if (!far) b.d(light, u - r - 4, it.ground[0] - 2, 8, 2)
  },
}

/** A roll that runs `long` squares down to the left, over whatever ground there is, and stays there for good. */
export const paper = ({ long, ...more }) => ({ kind, w: 24, h: 24, long: long * 16, ...more })
