import { size } from '../../tiles.js'
import { speck } from '../../paint/raster.js'
import { renamed } from '../../renamed.js'
import { span, reveal } from '../movers/machinery.js'
import { vesselKind, water } from '../water/vessel.js'
import { drops } from './shared.js'

const R = Math.round

// The deepest that is asked for counts.
function wanted(it, w) {
  if (!it.levels) return w.meets(it) ? it.full : it.low
  const asked = Object.keys(it.levels).filter((name) => w.meets(it, name))
  return Math.max(it.low, ...asked.map((name) => it.levels[name]))
}

/** A vessel of one room that stands in a square and listens to signals. */
const basinKind = {
  ...vesselKind,
  start(it, w) {
    const { x, y, w: wide, h, land } = it
    const left = (x - wide / 2 - land.left) / size
    // Its depth is counted from its floor, the level of a vessel from the top of the land.
    it.floor = (y - land.top) / size
    it.parts = [[left, it.floor - h / size, left + wide / size - 1, it.floor - 1]]
    it.marks = it.depths.map((squares) => it.floor - squares)
    it.deep = wanted(it, w)
    it.stands = it.floor - it.deep
    it.heard = 0
    vesselKind.start(it, w)
  },
  step(it, w, dt) {
    const deep = wanted(it, w)
    if (deep !== it.deep) {
      it.shown = false
      reveal(w, it, it.x, it.y - ((it.deep + deep) * size) / 2)
    }
    it.deep = deep
    it.stands = it.floor - deep
    vesselKind.step(it, w, dt)
    if (it.part < 1) stir(it, w, dt)
    if (!it.sets) return
    const full = it.deep === it.full && it.part === 1
    if (full !== !!w.on(it.land, it.sets)) w.set(it.land, it.sets, full)
  },
}

// Bubbles where it comes in, a small whirl where it runs out.
function stir(it, w, dt) {
  it.heard -= dt
  if (it.heard > 0) return
  const rising = it.goal < it.level
  it.heard = 0.7
  w.noise(rising ? 'pour' : 'bubble', it.x, it.level, { soft: true, range: 420 })
  const x = it.x + (speck(w.ticks, 3) - 0.5) * it.w * 0.8
  if (w.reduced || !it.pools.length || w.plane.filled(R(x), R(it.level) - 5, R(it.level) - 3)) return
  w.puff({
    x,
    y: it.level,
    vy: rising ? -26 : -10,
    wide: 14,
    spread: 12,
    count: Math.max(2, R(it.w / 90)),
    gravity: 60,
    colors: drops,
  })
}

/**
 * Water that rises and falls with signals, and everything that floats with it: a `vessel` of one room. Its
 * letter is the middle square of its lowest row, or the one left of the middle; the squares it can fill are
 * open ones, not `~`. Marks on the wall show every height it knows.
 *
 * - `w`, `h` its size in squares; it finds the rock inside that frame by itself
 * - `when` fills it to the top while it holds; it is `low` squares deep otherwise (0 is dry)
 * - `levels` instead of `when`: depths in squares by signal, `{ tap: 3, flood: 7 }`. The deepest
 *   one that is on counts, `low` if none is
 * - `speed` pixels a second
 * - `sets` a signal that is on while it is as deep as it can be
 * - `tone` and everything else a `vessel` takes: `wave`, `flow`, `ice` …
 *
 * @param {any} options
 */
export function basin({ w, h, when, levels, low = 0, speed = 30, sets, ...more }) {
  renamed('basin', more, { style: 'tone' })
  const known = levels ? Object.values(levels) : [h]
  return {
    ...water({ speed, ...more }),
    kind: basinKind,
    when,
    levels,
    low,
    full: Math.max(...known),
    depths: [...new Set([low, ...known])].filter((one) => one > 0),
    sets,
    h: h * size,
    free: true,
    ...span(w, more),
  }
}
