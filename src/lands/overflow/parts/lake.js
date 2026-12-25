import { big } from '../../kit/parts/squares/big.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { dashes } from '../look/pointer.js'
import { places } from './arrow.js'

// The piece of lake that is always on its way. The Arrow lifts it out of its cradle and lets it go over the
// bin, the bin has no bottom, and the ramp brings it back. Only on the cliff does it stay.
const large = 80
const hover = 10
const cradle = { x: places[1].x, y: places[1].y + large }
// So long it lies in its cradle before it can be had again.
const lying = 6
const pull = 900
const [sliding, falling] = [270, 430]
// It does not come down on whoever is in the dip or in its way out.
const dip = { left: -816, right: -664, top: 3360 }
const brink = -626

const R = Math.round
const lakeOf = (land) => land.things.find((one) => one.name === 'big')
const flying = (it) => it.trip || it.done
const flat = Array.from({ length: 19 }, (_, n) => n * 4 - 36)

// How low its foot can be with its middle at `x`: on whatever reaches up highest under it.
function rest(w, x, y) {
  let top = cradle.y + hover
  for (const u of flat) top = Math.min(top, surfaceFrom(w, x + u, y, 400) ?? top)
  return top
}

const inTheDip = (h, it) =>
  h.ground !== it && h.x > dip.left && h.x < dip.right && h.y > dip.top && h.y < dip.top + 180

function home(line, it, w) {
  line.phase = 'cradle'
  line.since = w.time
  line.v = 0
  w.call('thud', it.x, it.y, it, 420)
  if (!w.reduced)
    w.puff({
      x: it.x - 40,
      y: it.y,
      wide: 80,
      count: 12,
      spread: 40,
      vy: -40,
      colors: ['#a5d8d8', '#e4f0f5'],
    })
}

function tumble(line, it, w, dt) {
  const from = line.phase
  if (from === 'fall') {
    line.v = Math.min(falling, line.v + pull * dt)
    line.floor ??= rest(w, it.x, it.y)
    if (!w.glide(it, it.x, Math.min(line.floor, it.y + line.v * dt))) return void (line.v = 0)
    if (it.y < line.floor) return
    line.phase = 'slide'
    line.v = line.pace = 0
    w.call('thud', it.x, it.y, it, 420)
    return
  }
  if (it.x < brink + 40 && it.x > brink - 30 && inTheDip(w.hero, it)) return void (line.pace = 0)
  line.pace = Math.min(sliding, line.pace + 380 * dt)
  const x = Math.max(cradle.x, it.x - line.pace * dt)
  const low = Math.min(rest(w, x, it.y - 12), cradle.y)
  line.v = low > it.y + 5 ? Math.min(falling, line.v + pull * dt) : 0
  const y = line.v ? Math.min(low, it.y + line.v * dt) : low
  if (!w.glide(it, x, y)) return void (line.pace = 0)
  if (x === cradle.x && y === cradle.y) home(line, it, w)
}

// The dashed line round it, and what happens to it as long as that holds it.
const line = {
  always: true,
  layer: -4,
  start(it) {
    it.phase = null
    it.crawl = 0
  },
  step(it, w, dt) {
    const piece = lakeOf(it.land)
    if (!piece || flying(piece)) return void (it.phase = 'gone')
    if (!it.phase) {
      // It lies where it was when she left: free on the cliff, and otherwise in the cradle.
      it.phase = w.on(it.land, 'free') ? 'free' : 'cradle'
      it.since = w.time - lying
      if (it.phase === 'cradle') Object.assign(piece, cradle)
    }
    Object.assign(it, { x: piece.x, y: piece.y })
    if (it.phase === 'fall' || it.phase === 'slide') {
      if (!w.reduced) it.crawl += dt * 14
      tumble(it, piece, w, dt)
    }
  },
  paint(it, b) {
    if (it.phase === 'free' || it.phase === 'gone' || it.phase === 'held' || !it.phase) return
    dashes(b, R(it.x) - 43, R(it.y) - 84, R(it.x) + 43, R(it.y) + 3, Math.floor(it.crawl))
  },
}

const lineOf = (piece) => piece.land.things.find((one) => one.kind === line)

/** The piece as the Arrow finds it. Its place in the list is the one it rides home from. */
export const lake = () => {
  const piece = big({
    art: 'overflow',
    when: 'free',
    rests: [1, 2, 3],
    grasp(it, w) {
      const own = lineOf(it)
      return own?.phase === 'cradle' && w.time - own.since >= lying ? [it.x, it.y - large] : null
    },
    taken: (it) => (lineOf(it).phase = 'held'),
    let(it, w, n) {
      const own = lineOf(it)
      if (n === 1) return home(own, it, w)
      if (n === 2) return void Object.assign(own, { phase: 'fall', v: 0, floor: null })
      own.phase = 'free'
      w.set(it.land, 'free', true, true)
    },
  })
  // Set down on the cliff it stands behind the way: she goes past it, and rides home when she likes.
  const box = (it) => (lineOf(it)?.phase === 'free' ? null : piece.kind.box(it))
  return { ...piece, kind: Object.assign(Object.create(piece.kind), { box }) }
}

export const dashedLine = () => ({
  kind: line,
  id: 'dashed-line',
  w: large,
  h: large,
  ...cradle,
  free: true,
})
