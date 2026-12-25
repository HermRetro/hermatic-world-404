import { cream, peach } from '../../../art/brush.js'
import { act } from '../../kit/stance.js'
import { across, corner } from '../lattice.js'
import { coarse, fine } from '../rooms/index.js'

// The chimney is five squares wide and in the dark four, and the great square is five wide in any light. So it
// goes up as far as the narrow place, jams there, thinks about it and sinks down again.

const R = Math.round
const cols = [97, 101]
const rows = [22, 68]
const narrow = 30
const stops = corner[1] + narrow * 16 + 80

const rock = (map, col, row) => /[#&@%=+[\]]/.test(map[row][col])
/** The blocks that are in the way in the dark. */
const tight = []
for (let row = rows[0]; row <= rows[1]; row++)
  for (let col = cols[0]; col <= cols[1]; col++) {
    const i = (row >> 1) * across + (col >> 1)
    if (rock(coarse, col, row) && !rock(fine, col, row) && !tight.includes(i)) tight.push(i)
  }

const way = { up: 3.6, thinks: 1.5, down: 2.6 }

function jam(it, w) {
  it.land.state.jammed = true
  w.call('thud', it.x, it.y - 80, it, 700)
  w.noise('scrape', it.x, it.y - 80)
  if (w.reduced) return
  w.shake = 0.3
  for (const side of [-1, 1])
    w.puff({
      x: it.x + side * 38,
      y: it.y - 84,
      vy: -30,
      spread: 34,
      count: 9,
      gravity: 260,
      life: 1.1,
      colors: [peach, '#ed965b', cream],
    })
}

function rise(it, w, h) {
  const from = { x: h.x, y: h.y }
  const foot = it.y
  // Left by her on the way, it lies down here again.
  it.rest = { x: it.x, y: foot }
  let [phase, spent] = ['in', 0]
  const next = (name) => ([phase, spent] = [name, 0])
  const trip = {
    land: it.land.id,
    stance: 'sit',
    safe: true,
    // Its own glow would light the narrow place, so on the way up it keeps it to itself.
    jams: true,
    step(her, input, dt) {
      spent += dt
      if (phase === 'in') {
        const u = Math.min(1, spent / 0.4)
        her.x = from.x + (it.x - from.x) * u
        her.y = from.y + (it.y - 80 - from.y) * u - 60 * u * (1 - u)
        if (u === 1) next('up')
        her.vx = her.vy = 0
        return
      }
      if (phase === 'up') {
        // Slower and slower: it gets narrower, or it only feels like that.
        const u = Math.min(1, spent / way.up)
        it.y = foot + (stops - foot) * (1 - (1 - u) ** 2.2)
        if (u === 1) {
          it.y = stops
          jam(it, w)
          act(her, 'startle')
          next('thinks')
        }
      } else if (phase === 'thinks') {
        it.y = stops + (w.reduced || spent > 0.5 ? 0 : Math.floor(spent * 14) % 2)
        if (spent > way.thinks) next('down')
      } else {
        const u = Math.min(1, spent / way.down)
        it.y = stops + (foot - stops) * u * u * (3 - 2 * u)
        if (u === 1) {
          it.y = foot
          it.jolt = 0.2
          w.call('thud', it.x, it.y, it, 300)
          her.ride = it.trip = null
          her.ground = null
        }
      }
      her.x = it.x
      her.y = her.lastFloor = it.y - 80
      her.vx = her.vy = 0
      her.trail = [{ x: her.x, y: foot - 80, dir: her.dir, steady: true }]
    },
  }
  Object.assign(h, { ride: trip, ground: null, hold: null, low: false })
  h.sit = h.buffer = h.coyote = 0
  it.trip = trip
  // Only the thump comes from it here, no stitches: it does not know the way yet.
  it.line = null
  w.noise('great-lift', it.x, it.y)
  return 'ride'
}

/** A great square made with `big`, that does not go home before its signal is on but tries to. */
export function jamming(square, word) {
  const { kind } = square
  const own = {
    prompt: (it, w) => (kind.prompt(it, w) ? word : null),
    wants: (it, w) => (kind.prompt(it, w) ? word : null),
    use: (it, w, h) => (w.meets(it) ? kind.use(it, w, h) : rise(it, w, h)),
    light: (it, w) => (it.trip?.jams ? null : kind.light(it, w)),
  }
  // In everything else it is one of the great squares, and is still known as one.
  return { ...square, kind: Object.assign(Object.create(kind), own) }
}

// What it has left on the bricks, again and again.
const scratches = [
  [0, 3, 9],
  [3, 9, 6],
  [1, 14, 12],
  [5, 21, 5],
  [0, 27, 8],
  [2, 33, 5],
]
const watching = {
  always: true,
  layer: -3,
  start: (it) => (it.waited = 0),
  step(it, w) {
    // For good, once the windmill has its shaft again.
    const home = !!w.on(it.land, 'road/home-thumbnail')
    const { sharp } = it.land.state
    const clear = home || tight.every((i) => sharp[i])
    if (clear !== !!w.on(it.land, 'flue')) w.set(it.land, 'flue', clear, home)
    if (clear && !it.clear) w.noise('great-lift', it.x, it.y)
    it.clear = clear
  },
  paint(it, { d }, w) {
    const [x, y] = [R(it.x), R(it.y) - 40]
    // In the dark the western wall stands a square further in.
    const wall = w.plane.pageAt(x - 40, y - 8) === 'now' || w.on(it.land, 'flue') ? 40 : 24
    // Only where there is a wall: in the dark it ends higher up.
    const on = (side, v, long) => w.plane.filled(x + side, y + v, y + v + long)
    for (const [n, v, long] of scratches) {
      if (on(-wall - 4, v, long)) {
        d('#ffcc87', x - wall + (n % 2), y + v, 1 + (n % 3), long)
        d('#c57351', x - wall + (n % 2) + 1 + (n % 3), y + v + 2, 1, long - 2)
      }
      if (on(44, v + 1, long)) d('#ffcc87', x + 39 - (n % 3), y + v + 1, 1 + (n % 3), long)
    }
    if (on(44, 16, 1)) d('#fff3bb', x + 37, y + 16, 3, 1)
    if (on(-wall - 4, 19, 1)) d('#fff3bb', x - wall, y + 19, 3, 1)
  },
}
/** Says with `flue` whether the great square fits, and shows where it does not. Stands in row 32. */
export const flue = { id: 'flue-watch', kind: watching, w: 80, h: 48, sets: 'flue', free: true }
