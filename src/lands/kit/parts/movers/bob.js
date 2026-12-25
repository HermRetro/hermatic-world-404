import { ink } from '../../../../art/brush.js'
import { wayOf } from '../../keys.js'
import { size } from '../../tiles.js'
import { looks, bar, casing } from './machinery.js'
import { toward } from '../../numbers.js'
import { pieceKind } from '../pieces/piece.js'
import { body, machine, tell } from './shared.js'

const R = Math.round
const S = Math.sin
const C = Math.cos
const degree = Math.PI / 180

const pivotOf = (it) => it.homeY - it.h - it.long
const spot = (it, angle) => [it.homeX + it.long * S(angle), pivotOf(it) + it.long * C(angle) + it.h]

/** Her keys, once she has stood on it for a second: 1 with its motion, -1 against it. */
function driven(it, w, input) {
  const side = wayOf(input)
  if (it.stood < 1 || !side) return 0
  // From rest it sets off to the side she leans to.
  if (it.width < 0.4 * degree) {
    it.turn = side > 0 ? 0 : Math.PI
    it.width = 0.4 * degree
  }
  return side * Math.sign(C(it.turn)) || 1
}

// Without rails the keys that drive it would walk her off its plain deck before it has begun to swing.
const railing = 14
function rails(it) {
  const [left, right] = [R(it.x) - it.w / 2, R(it.x) + it.w / 2]
  const bottom = R(it.y) - it.h
  const post = (x) => ({ left: x, top: bottom - railing, right: x + 3, bottom, ledge: false })
  return [post(left), post(right - 3)]
}

const bobKind = machine({
  box: (it) => (it.railed ? [...pieceKind.box(it), ...rails(it)] : pieceKind.box(it)),
  start(it, w) {
    it.turn = it.phase * 2 * Math.PI
    it.width = it.by === 'clock' && w.meets(it) ? it.most * degree : 0
    it.angle = it.width * S(it.turn)
    it.stood = it.help = 0
    ;[it.x, it.y] = spot(it, it.angle)
  },
  push(it, w, h, input, dt) {
    if (it.by === 'clock') return
    it.stood = w.rests(h.ground, it) ? it.stood + dt : 0
    it.help = driven(it, w, input)
  },
  step(it, w, dt) {
    const most = it.most * degree
    const rate = (2 * Math.PI) / it.period
    if (it.by === 'clock') it.width = toward(it.width, w.meets(it) ? most : 0, dt * most * 0.35)
    else {
      it.width = Math.max(0, Math.min(most, it.width + (it.help * it.push * degree * dt) / it.period))
      it.help = 0
    }
    if (!it.width && !it.angle) return
    const before = Math.sign(C(it.turn))
    it.turn = (it.turn + rate * dt) % (2 * Math.PI)
    const angle = it.width * S(it.turn)
    if (it.go(...spot(it, angle))) it.angle = angle
    else {
      // It knocks against something and swings back from there.
      it.angle = Math.asin(Math.max(-1, Math.min(1, (it.x - it.homeX) / it.long)))
      it.width = Math.min(it.width, Math.abs(it.angle))
      if (Math.abs(it.width * rate * it.long) > 30) w.call('knock', it.x, it.y, it, 160)
      it.turn = Math.sign(it.angle || 1) * (Math.PI / 2) + 0.01
    }
    if (it.width > 2 * degree && Math.sign(C(it.turn)) !== before) {
      w.noise('creak', it.homeX, pivotOf(it), { soft: true })
      tell(it, w, 'comes')
    }
  },
  under(it, b) {
    if (it.held === false) return
    const c = looks[it.style]
    const [x, top, pivot] = [R(it.x), R(it.y) - it.h, pivotOf(it)]
    casing(b, it.homeX - 13, pivot - 5, 27, 12, 'iron')
    for (const side of [-1, 1]) {
      const [u, v] = [it.homeX + side * 4, x + side * (it.w / 2 - 5)]
      bar(b, ink, u - 2, pivot + 4, v - 2, top + 2, 5)
      bar(b, c.mid, u - 1, pivot + 4, v - 1, top + 2, 3)
      bar(b, c.light, u - 1, pivot + 4, v - 1, top + 2)
    }
    for (const { left, top: high, bottom } of it.railed ? rails(it) : []) {
      b.d(ink, left - 1, high - 1, 5, bottom - high + 1)
      b.d(c.mid, left, high, 3, bottom - high)
      b.d(c.light, left, high, 1, bottom - high)
      b.d(c.rim, left, high, 3, 1)
    }
    b.disk(ink, it.homeX, pivot + 4, 4)
    b.disk('#ef9954', it.homeX, pivot + 4, 2)
  },
})

/**
 * A floor at the end of a long rod. She drives it: a key along its motion makes it swing wider, against it
 * narrower, and without one it goes on as it is for ever. Or a clock does, and she never. It is a piece and
 * takes everything a piece does; it knocks against what is in its way and swings back. Its letter is the
 * square under the roof. Returns a list of things.
 *
 * - `long` squares from the roof to the deck
 * - `period` seconds to and fro
 * - `most` degrees it swings to each side at most
 * - `push` degrees a whole swing with the right key adds
 * - `by` 'her' or 'clock'; with a clock `when` are the signals it waits for and `phase` where it begins, 0 to 1
 * - `wide` squares of a plain deck in `style`, with a rail at both ends if she drives it; `rails` false or true
 *   says otherwise, and with `boards` she jumps up through it. Or `map` for one of any shape
 * - `held` false if the land paints what holds it
 * - `calls` the name of a sound it calls each time it turns round
 *
 * `it.angle` says how far it is out, in radians, and `it.width` how far it swings just now.
 *
 * @param {any} [options]
 */
export function bob({
  long = 11,
  period = 3.4,
  most = 53,
  push = 6,
  by = 'her',
  phase = 0,
  dy = 0,
  map,
  rails: railed = by === 'her' && !map,
  ...more
} = {}) {
  const how = { long: long * size, period, most, push, by, phase, map, railed }
  const [it, ...crew] = body(bobKind, { ...how, ...more })
  // Its letter is a square under the roof, and it hangs that much lower.
  const lower = long * size + it.h - size + dy
  return [{ ...it, dy: lower }, ...crew.map((one) => ({ ...one, dy: lower }))]
}
