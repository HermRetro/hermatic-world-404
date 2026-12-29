import { act } from '../../kit/stance.js'
import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, hand, holderOf, load, release } from '../../kit/parts/loads/load.js'
import { wings } from '../../kit/parts/creatures/wings.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'

// The queen travels in a box, and the swarm goes where she goes. In moving air it cannot keep together: it takes
// the box in its middle and brings it back to the last still place where it had settled.
const R = Math.round
const many = 34
const swift = 175
const homewards = 250
// So hard it may blow, and for so long they hold out against it.
const windy = 45
const patience = 1.3

/** The queen's box. It is so light that she jumps as high with it as without. */
export const queen = (more = {}) =>
  load({
    name: 'queen',
    w: 16,
    h: 14,
    weight: 0.5,
    solid: false,
    returns: false,
    paint(b, w, h) {
      b.d(ink, 0, 0, w, h)
      b.d('#d48a59', 1, 1, w - 2, h - 2)
      b.d('#ffcc87', 1, 1, w - 2, 2)
      b.d('#a45658', 1, h - 3, w - 2, 2)
      b.d(ink, 0, 4, w, 1)
      // A round window of wire, and a crown burnt into the lid.
      b.disk(ink, 8, 9, 4, 3)
      b.disk('#efa855', 8, 9, 3, 2)
      b.d(ink, 8, 7, 1, 5)
      b.d(ink, 5, 9, 7, 1)
      for (const u of [6, 8, 10]) b.d('#6d3945', u, 1, 1, 2)
      b.d(ink, 6, -2, 5, 2)
      b.d('#9f514b', 7, -1, 3, 1)
    },
    ...more,
  })

const boxOf = (it) => (it.box ??= it.land.things.find((one) => one.what === 'queen'))
const settled = (it, w) => w.on(it.land, it.sets)
const airAt = (w, x, y) => windAt(w, x, y)
const atHome = (box) => Math.abs(box.x - box.homeX) < 20 && Math.abs(box.y - box.homeY) < 20

/** The last still place where they had settled, or the old hive. */
function haven(it, w) {
  const [x, y] = (it.land.kept.queen || '').split(' ').map(Number)
  if (y && Math.abs(airAt(w, x, y - 8)) <= windy) return [x, y]
  it.land.kept.queen = ''
  return [boxOf(it).homeX, boxOf(it).homeY]
}

const held = { fast: true, seat: ({ by }) => [R(by.x), R(by.y) + 6] }
function fetch(it, w) {
  const box = boxOf(it)
  const hers = w.carried === box
  if (hers) {
    w.carried = null
    w.hero.carry = false
    box.loose = 0
    act(w.hero, 'startle')
  }
  it.x = box.x
  it.y = box.y
  it.goal = haven(it, w)
  it.fromX = it.x
  it.fromY = it.y
  it.far = Math.max(1, Math.hypot(it.goal[0] - it.x, it.goal[1] - it.y))
  it.gone = false
  it.went = 0
  it.mode = 'fetch'
  // Not the swarm itself holds it: whatever has `sets` and holds something would set that.
  entrust(w, box, { kind: held, land: it.land, by: it })
  w.call('rustle', it.x, it.y, it, 160)
}

const modes = {
  // The box stands where it belongs. Most of them are inside, the rest cling to its lee.
  home(it, w, dt) {
    const box = boxOf(it)
    drift(it, box.homeX + 14, box.homeY - 26, swift, dt)
    if (w.carried === box || !atHome(box)) it.mode = 'follow'
  },
  follow(it, w, dt) {
    const box = boxOf(it)
    if (box.land !== it.land && w.carried !== box) {
      w.begin(box)
      it.mode = 'home'
      return
    }
    if (holderOf(box)) return
    const far = Math.hypot(box.x - it.x, box.y - 12 - it.y)
    // Only a few steps behind her, and never lost altogether.
    drift(it, box.x, box.y - 12, far > 5 * size ? swift + (far - 5 * size) * 3 : swift, dt)
    const air = Math.max(
      Math.abs(airAt(w, box.x, box.y - 2)),
      far < 80 ? Math.abs(airAt(w, it.x, it.y)) : 0,
    )
    // Thrown through the wind the box is out of their middle at once.
    const calm = it.land.state.smoke>w.time && box.x>it.land.left+108*size
    const hard = w.carried !== box ? 4 : calm ? 0.28 : 1
    const before = it.blown
    it.blown = Math.max(0, Math.min(patience, it.blown + (air > windy ? hard : -2) * dt))
    it.gust = Math.sign(airAt(w, it.x, it.y)) * (it.blown / patience)
    if (before < 0.3 && it.blown >= 0.3) {
      w.noise('bee', it.x, it.y, { volume: 0.75 })
      it.buzz = it.clock + 3
    }
    if (it.blown >= patience && far < 110) return fetch(it, w)
    if (atHome(box) && box.under && w.carried !== box && far < 24) {
      it.mode = 'home'
      it.blown = it.gust = 0
      it.land.kept.queen = ''
      return
    }
    const down = w.carried !== box && box.under && Math.abs(box.vx) + Math.abs(box.vy) < 5
    it.rest = down && far < 24 ? it.rest + dt : 0
    // Down in the moss or on the needles there is nothing for them.
    if (down && box.y > it.land.top + it.deep * size) {
      if (it.rest > 2.5) fetch(it, w)
    } else if (it.rest > 0.8 && !it.blown) {
      it.land.kept.queen = R(box.x) + ' ' + R(box.y)
    }
  },
  fetch(it, w, dt) {
    const box = boxOf(it)
    it.went += dt * Math.max(homewards, it.far / 5) * Math.min(1, 0.3 + it.went * 0.01)
    const u = Math.min(1, it.went / it.far)
    const sway = w.reduced ? 0 : Math.sin(it.clock * 5) * 7 * Math.min(1, 4 * (1 - u))
    it.x = it.fromX + (it.goal[0] - it.fromX) * u
    it.y = it.fromY + (it.goal[1] - it.fromY) * u - 18 * Math.min(1, 6 * u, 6 * (1 - u)) + sway
    it.gust = 0
    if (u < 1) return
    release(w, box)
    hand(w, box, ...it.goal)
    box.slipX = box.slipY = 0
    it.blown = it.rest = 0
    it.mode = 'follow'
    w.call('knock', it.x, it.y, it, 120)
  },
}

function drift(it, x, y, speed, dt) {
  const [dx, dy] = [x - it.x, y - it.y]
  const far = Math.hypot(dx, dy)
  if (far < 0.5) return
  const step = Math.min(far, speed * Math.min(1, far / 26) * dt)
  it.x += (dx / far) * step
  it.y += (dy / far) * step
}

const swarmKind = {
  always: true,
  layer: 5,
  start(it) {
    it.mode = 'home'
    it.box = null
    it.clock = it.blown = it.gust = it.rest = 0
    it.wings = wings.bee
  },
  hum: () => 'bees',
  step(it, w, dt) {
    it.clock += dt
    if (it.clock >= (it.buzz ?? 1.2) && !it.blown) {
      const resting = it.mode === 'home' || it.inside
      w.noise('bee', it.x, it.y, { volume: resting ? 0.36 : 0.55, range: 260 })
      it.buzz = it.clock + (resting ? 5.4 : 2.8)
    }
    if (!settled(it, w)) return modes[it.mode](it, w, dt)
    // In their new home they stream in at the knot, and then only a few are out at a time.
    it.knot ??= it.land.things.find((one) => one.takesQueen)
    if (it.inside === undefined && w.kept(it)) Object.assign(it, { x: it.knot.x + 9, y: it.knot.y - 25 })
    it.gust = 0
    it.inside = Math.min(1, (it.inside ?? (w.kept(it) ? 1 : 0)) + dt / 3)
    drift(it, it.knot.x + 9, it.knot.y - 25, swift, dt)
    if (it.inside >= 1) done(w, it, { x: it.knot.x, y: it.knot.y - 18 })
  },
  paint(it, b, w) {
    const few = it.mode === 'home' ? 9 : R(many - (it.inside ?? 0) * (many - 8))
    const wide = it.mode === 'fetch' ? 11 : it.inside ? 12 : 17
    for (let n = 0; n < few; n++) {
      const t = w.reduced ? 0 : it.clock * (1.4 + speck(n, 3) * 1.6)
      const a = t + n * 2.39996
      const far = wide * (0.35 + 0.65 * speck(n, 4))
      // The wind draws them out into a flag.
      const torn = it.gust * (18 + 46 * speck(n, 6)) * Math.abs(it.gust)
      const x = it.x + Math.cos(a) * far + torn
      const y = it.y + Math.sin(a * 1.3 + n) * far * 0.62 + Math.abs(torn) * 0.12 * Math.sin(t * 3 + n)
      it.wings.draw(it, b, w, n, R(x), R(y), Math.sin(a) > 0 ? -1 : 1)
    }
  },
}

/**
 * The swarm. `sets` is the signal of the move, kept by the knot; `deep` the row of the land below which they do not
 * stay.
 *
 * @param {{ id: string, sets: string, deep: number }} options
 */
export const swarm = (options) => ({ kind: swarmKind, free: true, w: 40, h: 30, ...options })
