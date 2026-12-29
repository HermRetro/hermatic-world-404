import { boxFits } from '../../kit/boxes.js'
import { hand, holderOf } from '../../kit/parts/loads/holders.js'
import { load } from '../../kit/parts/loads/load.js'
import { limits, lineAt, wet } from './line.js'
import { inSea, middleOf, sideAtPoint, swim } from './swim.js'

// What is one thing in the library and another in the sea. It changes when its middle passes the line, whether it
// moved or the line did. In the dry it is a load like any other; in the sea it does what is in its nature.
const R = Math.round
const drops = ['#b7e3d0', '#5fb3ae', '#fff3bb']
const dust = ['#e8cf98', '#fff3bb', '#a08263']
// Out of sight for so long, it goes home by itself: sooner where the line can not fetch it any more.
const patience = { near: 45, far: 10 }
const sight = { x: 340, y: 200 }
const seen = (w, x, y) => Math.abs(x - w.hero.x) < sight.x && Math.abs(y - w.hero.y) < sight.y
// In the air a fish is no use to anybody for longer than this.
const gasping = 6
const dazed = 0.25
// A fish is painted in front of the water and not in it, or nobody would find it again.
const infront = 7
// Nobody holds still for her, so she may be a little farther away.
const arm = 24

/** Takes a new size round the same middle, and a little room if it needs some. */
function resize(it, w, [wide, tall]) {
  const middle = middleOf(it)
  Object.assign(it, { w: wide, h: tall, y: R(middle + tall / 2) })
  const free = (x, y) => boxFits(w, it, x - wide / 2, y - tall, x + wide / 2, y)
  for (let n = 0; n <= 16; n++)
    for (const [u, v] of [
      [0, -n],
      [0, n],
      [n, 0],
      [-n, 0],
    ])
      if (free(it.x + u, it.y + v)) return void Object.assign(it, { x: it.x + u, y: it.y + v })
}

function turn(it, w, side) {
  const { kind } = it
  it.side = side
  it.fish = side === wet
  it.layer = it.fish ? infront : undefined
  it.reach = it.fish ? arm : undefined
  it.x = R(it.x)
  it.vx = it.vy = it.restX = it.restY = 0
  it.under = it.placed = null
  it.wet = false
  it.leanA = it.leanB = it.slipX = it.slipY = 0
  it.since = w.time
  it.way = null
  it.content = false
  it.gasp = it.missed = 0
  it.goalX = it.lamp = null
  it.looked = it.asked = -9
  if (side === wet) {
    resize(it, w, kind.fish.size)
    kind.fish.begin?.(it, w)
    w.call('splash', it.x, it.y, it, 150)
    w.puff({ x: it.x, y: it.y - 4, vy: -50, spread: 34, wide: 7, count: 9, gravity: -40, colors: drops })
  } else {
    resize(it, w, kind.dry)
    // A fish becomes a book with a flutter of leaves, and falls.
    w.noise('paper', it.x, it.y, { pitch: 0.62, volume: 0.72 })
    w.puff({ x: it.x, y: it.y - 4, vy: -14, spread: 30, wide: 7, count: 7, gravity: 60, colors: dust })
  }
}

// It slips off her headphones where it crosses, not at her feet.
function slipOff(it, w) {
  const { x, y } = it
  it.dir = w.hero.dir
  w.gear.tools.carry.lay(w.hero)
  hand(w, it, x, y)
  it.slipX = it.slipY = 0
}

function goHome(it, w) {
  const { x, y } = it
  if (seen(w, x, y)) w.puff({ x, y: y - 4, vy: -10, spread: 20, count: 8, colors: dust })
  w.begin(it)
  w.lifted.delete(it)
}

// Whoever has gone where nobody can fetch it is back on its shelf after a while. What is where its nature takes it
// may stay for as long as the line can still come to it.
function strayed(it, w, dt) {
  const { homeX, homeY, land } = it
  const home = Math.abs(it.x - homeX) + Math.abs(it.y - homeY) < 20
  if (home || it === w.carried || seen(w, it.x, it.y) || seen(w, homeX, homeY)) {
    it.missed = 0
    return
  }
  it.missed = (it.missed ?? 0) + dt
  const [from, to] = limits(w, land).map((col) => lineAt(land, col))
  if (it.fish && (w.on(land, 'night') || (it.under && land.kept.pan === it.title))) return
  const reach = it.side === wet && it.x > from && it.x < to
  if (reach && it.content) return
  // What was put on something, a pan or a scale, was put there.
  if (it.side !== wet && it.placed) return
  if (it.missed > (reach ? patience.near : patience.far)) goHome(it, w)
}

// A fish that has just come through still has its tail on the other side, and the walls there would hold it.
function clear(it, w, dt) {
  const left = it.land.state.line + it.w / 2 - it.x
  if (w.time - it.since < 1 && left > 0 && left < it.w) swim(w, it, Math.min(50, left / dt), 0, dt)
}

function live(it, w, dt) {
  const { fish } = it.kind
  if (inSea(w, it.x, middleOf(it))) {
    it.gasp = 0
    clear(it, w, dt)
    // Caught in something it lay on, or that was put down on it: it wriggles free.
    if (it.held > 0.6) {
      resize(it, w, it.kind.fish.size)
      it.held = 0
    }
    // When the lamp of the sea is out everybody sleeps where they are.
    if (!w.on(it.land, 'night')) fish.swim(it, w, dt)
    return
  }
  // Behind the glass there is air as well: a lampshade's worth of it, and a castle full.
  it.vy = Math.min(320, it.vy + 700 * dt)
  const y = R(it.y + it.vy * dt)
  if (boxFits(w, it, it.x - it.w / 2, y - it.h, it.x + it.w / 2, y)) it.y = y
  else it.vy = w.reduced ? 0 : -60
  it.gasp += dt
  if (it.gasp > gasping) goHome(it, w)
}

// What lies still at the edge of the sea over her head can be pulled down out of it.
const inReach = (it, { hero, plane }) =>
  it.content && !!it.under && it.y < hero.y - 20 && plane.pageAt(R(hero.x), R(hero.y) - 20) !== wet

/**
 * - `name`, `w`, `h`, `paint` and all else are those of `load`, for the dry side
 * - `fish.size` its width and height in the sea, at most 14 high if it should fit through a hole of one square
 * - `fish.begin(it, w)` once when it has crossed; `it.dir` is where she was looking
 * - `fish.swim(it, w, dt)` every step in the sea. It sets `it.content` where it is as its nature wants it: such a
 *   one stays there also when nobody looks
 * - `fish.paint(it, b, w, t, x, y)` with the middle of its lower edge; also asked for its reflection at the line
 * - `dries(it, w)` once when it is a load again
 * - `stays(it, w)` says that it is kept somewhere for good and puts it there
 *
 * @param {any} options
 */
export function crossing({ fish, dries = null, stays = null, ...dry }) {
  const made = load(dry)
  /** @type {any} */
  const plain = made.kind
  /** @type {any} */
  const kind = {
    ...plain,
    // Loose bindings catch on the traveller's thread. Scales slip through.
    acceptsTool: (it, w) => !it.fish && plain.acceptsTool(it, w),
    fish,
    dry: [made.w, made.h],
    start(it, w) {
      Object.assign(it, {
        w: made.w,
        h: made.h,
        side: 'now',
        fish: false,
        layer: undefined,
        reach: undefined,
        way: null,
        content: false,
        missed: 0,
        gasp: 0,
        since: -9,
      })
      it.dir ??= 1
      plain.start(it, w)
      if (stays?.(it, w)) it.stuck = false
      if (sideAtPoint(w, it.x, middleOf(it)) !== wet) return
      // The sea stands where it belongs, so that is what it is.
      it.side = wet
      it.fish = true
      it.layer = infront
      it.reach = arm
      ;[it.w, it.h] = fish.size
      it.since = w.time
      fish.begin?.(it, w)
    },
    step(it, w, dt) {
      const there = sideAtPoint(w, it.x, middleOf(it)) === wet ? wet : 'now'
      // It has just been turned, and lies on the very border: that is no reason to turn again.
      const side = w.time - it.since < dazed ? it.side : there
      const held = w.carried === it
      if (held && side === wet && !w.on(it.land, 'ticket')) slipOff(it, w)
      else if (held || holderOf(it)) {
        it.missed = 0
        return plain.step(it, w, dt)
      }
      if (it.land.def.id !== 'seam') return plain.step(it, w, dt)
      if (side !== it.side) {
        turn(it, w, side)
        if (side !== wet) dries?.(it, w)
      }
      if (side === wet) live(it, w, dt)
      else plain.step(it, w, dt)
      strayed(it, w, dt)
    },
    // She can stand on it, but it is never in her way.
    box(it, w) {
      const box = it.side === wet ? null : plain.box(it, w)
      return box && { ...box, ledge: true }
    },
    prompt: (it, w) => (it.side !== wet || inReach(it, w) ? plain.prompt(it, w) : null),
    use(it, w, h) {
      if (it.side !== wet) return plain.use(it, w, h)
      // Out of the water by its tail, and it plumps down in front of her.
      turn(it, w, 'now')
      hand(w, it, R(h.x) + 14 * h.dir, R(h.y) - 10)
      return 'operate'
    },
    paint(it, b, w, t) {
      if (it.side !== wet || w.carried === it) plain.paint(it, b, w, t)
    },
    over(it, b, w, t) {
      if (it.side === wet && w.carried !== it) fish.paint(it, b, w, t, R(it.x), R(it.y))
      else dry.over?.(it, b, w, t)
    },
  }
  return { ...made, kind }
}
