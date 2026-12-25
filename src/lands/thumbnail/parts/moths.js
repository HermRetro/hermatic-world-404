import { corner } from '../lattice.js'
import { flock } from '../../kit/parts/creatures/flock.js'
import { hookOf } from './lantern-hook.js'

// Forty moths, and the lamp in the gallery is theirs. What they sit on burns and does not shine. When it goes
// out they look for the nearest other light, a lantern that is carried past they take instead, and once on a
// lantern they stay with it wherever it goes, until the bell on the summit sends them home.
const size = 16
const sees = 45 * size
const lured = 17 * size
const banished = 20
const many = 40

const spot = (col, row) => [corner[0] + col * size + 8, corner[1] + row * size]
const lampSpot = spot(105, 42)
/** How high over its foot the light of a thing is. */
const eyeOf = (one) => (one.what === 'lantern' ? 6 : 50)
const on = (one) => ({ x: one.x, y: one.y - eyeOf(one), on: null, it: one, dy: -eyeOf(one) })
const burns = (one) => !!one && !one.gone && one.lit && !hookOf(one)?.windy
const near = (it, one, far) => Math.hypot(one.x - it.x, one.y - eyeOf(one) - it.y) < far
const theirs = (it) => it.land.things.find((one) => one.name === 'lamp-a')

/** What they want to sit on now, or null for home, where they rest on the dark lamp. */
function wanted(it, w) {
  const lamp = theirs(it)
  if (it.sent > 0) return burns(lamp) ? on(lamp) : null
  const now = it.place?.it
  if (burns(now) && now.what === 'lantern') return on(now)
  const held = w.carried
  if (held?.what === 'lantern' && burns(held) && near(it, held, lured)) return on(held)
  if (burns(now)) return on(now)
  let best = null
  for (const one of it.land.things) {
    if (one !== lamp && one.what !== 'lantern') continue
    if (!burns(one) || !near(it, one, best ? best.far : sees)) continue
    best = { one, far: Math.hypot(one.x - it.x, one.y - eyeOf(one) - it.y) }
  }
  return best && on(best.one)
}

// Where they may turn, so that they fly down the chimney and not through the rock.
const corners = [
  [99, 40],
  [99, 30],
  [99, 18],
  [104, 17],
  [99, 52],
  [99, 64],
  [103, 66],
  [109, 53],
  [118, 52],
  [116, 66],
  [92, 39],
  [84, 30],
  [70, 34],
  [56, 48],
  [60, 59],
  [78, 60],
  [88, 60],
].map(([col, row]) => {
  const [x, y] = spot(col, row)
  return [x - lampSpot[0], y - lampSpot[1] + 50]
})

const plain = flock({ art: 'moth' }).kind

/** Sets all of them down on something at once, as if they had always been there. */
function seat(it, one) {
  theirs(it).cover = 0
  const place = on(one)
  const [dx, dy] = [place.x - it.x, place.y - it.y]
  for (let n = 0; n < it.n; n++) {
    it.atX[n] = it.seatX[n] += dx
    it.atY[n] = it.seatY[n] += dy
  }
  Object.assign(it, {
    place,
    covers: one,
    cover: 1,
    x: place.x,
    y: place.y,
    lastX: place.x,
    lastY: place.y,
  })
  one.cover = 1
}

const kind = {
  ...plain,
  always: true,
  start(it, w) {
    plain.start(it, w)
    it.sent = 0
    it.x = it.homeX
    it.y = it.homeY
    const { moths } = it.land.kept
    const one = it.land.things.find((other) => other.name === moths)
    if (burns(one) && (one.name === 'lamp-a' || moths === 'lantern-2')) seat(it, one)
  },
  step(it, w, dt) {
    it.sent = Math.max(0, it.sent - dt)
    // So far from everything nobody sees how they get home.
    if (it.place?.it !== w.carried && Math.hypot(it.x - it.homeX, it.y - it.homeY) > 1.6 * sees)
      if (!it.place || it.place.it === theirs(it)) plain.start(it, w)
    plain.step(it, w, dt)
    const name = it.place?.it?.name ?? 'lamp-a'
    if (it.land.kept.moths === name) return
    it.land.kept.moths = name
    w.save()
  },
}

/** What they sit on, or are on their way to: a lamp, a lantern, or null. */
export const mothsOn = (land) => land.things.find((one) => one.kind === kind)?.place?.it ?? null

/** The bell on the summit. Wherever they are they go home, and stay there for a while even in the dark. */
export function ringMoths(land) {
  const it = land.things.find((one) => one.kind === kind)
  it.sent = banished
  it.hushed = 0
}

/** They belong into the square on which their lamp stands. */
export const moths = {
  ...flock({
    id: 'moths',
    art: 'moth',
    n: many,
    goal: wanted,
    keep: () => true,
    rest: 'coat',
    spread: 2.3,
    each: 0.03,
    ways: corners,
    dims: true,
    bold: true,
    dy: -50,
  }),
  kind,
}
