import { looks } from '../../kit/parts/folk/index.js'
import { lineOf } from '../line.js'

// Every other lap the five mice go for a ride on the platform. Where the heap is they hop up on it, wave, and hop
// down again before it is gone; and over Third Class they get off through the hatch.
const size = 16
const deck = 17
const lap = 8320
const R = Math.round
/** Where on the platform each of them stands, and how far from the left edge of the train it goes up and comes back. */
const seats = [4.2, 5.2, 6.2, 7.2, 8.1]
const spots = [282.8, 283.8, 285.2, 286.4, 287.4]
const [front, hatch] = [398, 61]
const leap = 0.42

export const outOf = (land) => !!land.state.scouts
const heapRow = (col) => (col < 285 ? 15 : 16)

function begin(it) {
  it.mice = seats.map(() => ({ at: 'deck', t: 0 }))
}

const kind = {
  always: true,
  layer: 4,
  start: begin,
  step(it, w, dt) {
    const { land } = it
    it.deck ??= land.things.find((one) => one.name === 'halt-deck')
    const col = (it.deck.x - land.left) / size
    const trip = Math.floor(lineOf(land).phi / lap) % 2 === 0 && !w.on(land, 'gangway')
    const here = trip && !it.deck.away && col < front && col + 12 > hatch
    if (!here && land.state.scouts) begin(it)
    land.state.scouts = here
    if (!here) return
    for (const [n, one] of it.mice.entries()) {
      one.t += dt
      const [on, to] = [col + seats[n], spots[n]]
      if (one.at === 'deck' && on < to + 0.4 && on > to - 6) turn(one, 'up')
      else if (one.at === 'up' && one.t > leap) turn(one, 'heap')
      // As long as there is platform under them.
      else if (one.at === 'heap' && (one.t > 1.15 || col + 23 < to + 2) && col + 23.5 > to)
        turn(one, 'down')
      else if (one.at === 'down' && one.t > leap) turn(one, 'back')
      if (one.at === 'heap') one.back = to - col
      if (one.at === 'down' && !one.said) {
        one.said = true
        w.noise('hop', land.left + to * size, it.y, { soft: true, pitch: 1.4 })
      }
    }
  },
  paint(it, b, w, t) {
    const { land } = it
    if (!land.state.scouts) return
    const x0 = it.deck.x - land.left
    for (const [n, one] of it.mice.entries()) {
      const heap = [spots[n] * size, heapRow(spots[n]) * size]
      const from = [x0 + seats[n] * size, deck * size]
      const back = [x0 + (one.back ?? seats[n]) * size, deck * size]
      const k = one.at === 'up' || one.at === 'down' ? Math.min(1, one.t / leap) : 0
      const ends = {
        deck: [from, from],
        up: [from, heap],
        heap: [heap, heap],
        down: [heap, back],
        back: [back, back],
      }
      const [[ax, ay], [bx, by]] = ends[one.at]
      const x = ax + (bx - ax) * k
      const y = ay + (by - ay) * k - (k ? 26 * Math.sin(Math.PI * k) : 0)
      if (x < hatch * size) continue
      const waves = one.at === 'heap' || (one.at !== 'up' && Math.sin(t * 0.9 + n) > 0.6)
      const pose = {
        act: waves ? 'wave' : 'idle',
        n: R(t * 5) % 2,
        gaze: 0,
        blink: (t + n) % 3.1 < 0.13,
      }
      looks.pupil.show(b.ctx, R(land.left + x), R(land.top + y), pose, one.at === 'up' ? 1 : -1)
    }
  },
}

function turn(one, at) {
  one.at = at
  one.t = 0
}

export const scouts = () => ({
  kind,
  id: 'scouts',
  era: 'now',
  free: true,
})
