import { ink, peach } from '../../../art/brush.js'
import { toward } from '../../kit/numbers.js'
import { lineOf } from '../line.js'

// Nine birds on the upper wire of the Poles. They look at her. When she sits they all look down at something on
// the belt, as if she had asked. Whenever the country starts or stops the wire jerks, and up they go.
const size = 16
const first = 258
const apart = 13
const count = 9
const away = 7
const R = Math.round

/** The upper wire as `pieces.js` draws it, in pixels below the upper edge of the land. */
function wire(x) {
  const u = ((x - 72) % 166) / 166
  return 9.3 * size + 17.6 * 4 * u * (1 - u)
}

export function stepBirds(land, w, dt, it) {
  const running = lineOf(land).rest === null
  if (it.running !== undefined && it.running !== running) it.flown = away
  it.running = running
  it.flown = Math.max(0, (it.flown ?? 0) - dt)
  it.up = toward(it.up ?? 0, it.flown > 0 ? 1 : 0, dt * (it.flown > 0 ? 1.4 : 0.5))
}

function sitting({ d, disk }, x, y, look, down) {
  disk(ink, x, y - 5, 4, 5)
  // The tail hangs over the wire on the side it does not look to.
  d(ink, x - look * 4 - (look < 0 ? 0 : 1), y - 3, 2, 6)
  d('#3a3a66', x - 2, y - 8, 1, 5)
  const [head, beak] = down ? [x + look * 4, y - 6] : [x + look * 2, y - 10]
  disk(ink, head, beak, 3)
  d(peach, head + (look > 0 ? 3 : -4), beak + (down ? 2 : 0), 2, 1)
}

function flying({ d }, x, y, wing) {
  d(ink, x - 3, y, 7, 2)
  for (let n = 1; n < 7; n++) {
    const v = R(-wing * n * 0.7)
    d(ink, x - 2 - n, y + v, 1, 2)
    d(ink, x + 2 + n, y + v, 1, 2)
  }
}

export function birds(b, left, top, { land, w, t }) {
  const { up = 0 } = land.state.folk.birds ?? {}
  const down = w.quiet >= 1
  for (let n = 0; n < count; n++) {
    const at = first + n * apart
    const [x, y] = [left + at, top + R(wire(at))]
    if (up < 0.04 || w.reduced) {
      // With reduced motion they are gone for as long as the others are in the air.
      if (up < 0.5) sitting(b, x, y, w.hero.x < x ? -1 : 1, down)
      continue
    }
    const turn = t * 1.7 + n * 0.7
    const wing = Math.sin(t * 15 + n * 2)
    flying(
      b,
      R(x + up * (70 * Math.cos(turn) - n * 5)),
      R(y - up * (62 + 26 * Math.sin(turn * 1.3) + n * 3)),
      wing,
    )
  }
}
