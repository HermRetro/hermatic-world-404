// The Round. As long as her feet do not leave the line, the flame of the lantern stands tall, and every window
// she passes with it stays bright. At the first jump it shrinks to half, the windows go dim, and where she left
// the line a drop of light remains. Coming back to it along the line makes the flame tall again, and what was
// bright is bright. Hung up or taken anew at the Hooks a round begins from the start.
//
// `land.state.round.seen` holds the names of the bright windows.
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { size } from '../../kit/tiles.js'
import { across, corner, down, pane, sheet } from '../look/places.js'
import { flame } from '../look/post.js'
import { call, wake } from './windows/dust.js'
import { everywhere } from './everywhere.js'

const windows = 18
/** A foot may miss the line for so long, in seconds, before the flame notices. */
const forgives = 0.05
/** West of this column she has arrived: planks, words and sill are hers to hop about on. */
const arrived = 34
/** The level ground at the Hooks, where the line begins. */
const terrace = { from: 94, row: 37 }
const [wide, tall] = [pane.wide * size, pane.tall * size]

const colOf = (x) => (x - corner[0]) / size
const atHooks = (h) =>
  colOf(h.x) >= terrace.from && h.x < across(sheet.left) && Math.abs(h.y - down(terrace.row)) < 3

// What she drew in the book is a line of hers as well.
function holds(land, h) {
  const { foot, tread } = land.state
  if (!h.ground) return false
  return (h.ground === foot && !!foot.on) || h.ground === tread || atHooks(h)
}

function passes(it, w, h) {
  for (const [name, pane] of it.land.state.panes) {
    if (it.seen.has(name)) continue
    if (Math.abs(h.x - pane.x) > wide / 2 + 5 || h.y < pane.y - tall || h.y - 34 > pane.y) continue
    it.seen.add(name)
    // One after another they climb the scale, so that the last sounds like the last.
    w.noise('light', pane.x, pane.y - tall / 2, { pitch: 0.8 + it.seen.size * 0.045, volume: 0.6 })
  }
}

function lose(it, w) {
  const { cloak } = it.land.state
  cloak.steady = false
  it.spark = null
  w.noise('fizzle', w.hero.x, w.hero.y - 20, { volume: 0.6 })
  if (it.last && (it.seen.size || !it.ember)) {
    const names = [...it.seen, ...(it.ember?.names ?? [])]
    it.ember = { ...it.last, names, at: w.time }
  }
  it.seen = new Set()
}

function catchLight(it, w) {
  for (const name of it.ember.names) it.seen.add(name)
  it.ember = it.spark = null
  it.land.state.cloak.steady = true
  w.noise('flare', w.hero.x, w.hero.y - 20)
}

function tend(it, w, h) {
  const { cloak } = it.land.state
  const { ember } = it
  if (ember && Math.abs(h.x - ember.x) < 12 && Math.abs(h.y - ember.y) < 14) {
    return catchLight(it, w)
  } else if (!atHooks(h)) return
  if (!cloak.steady) w.noise('flare', h.x, h.y - 20)
  cloak.steady = true
}

const kind = {
  always: true,
  layer: 2,
  toolPoint(it, w, tool) {
    if (!it.land.state.cloak?.on || w.hero.old || w.hero.x < across(30)) return null
    if (tool === 'fork') return { x: w.hero.x, y: w.hero.y - 20 }
    return it.ember && holds(it.land, w.hero) ? { x: it.ember.x, y: it.ember.y - 6 } : null
  },
  touchedBy: { fork: call, bobbin: catchLight },
  start(it) {
    Object.assign(it, { seen: new Set(), ember: null, last: null, off: 0, taken: null })
    it.land.state.round = it
  },
  step(it, w, dt) {
    const h = w.hero
    const { cloak } = it.land.state
    if (!h || !cloak) return
    if (!cloak.on) {
      if (it.taken !== null)
        Object.assign(it, { seen: new Set(), ember: null, taken: null, spark: null, asked: false })
      return
    }
    if (it.taken !== cloak.donned) {
      Object.assign(it, {
        taken: cloak.donned,
        seen: new Set(),
        ember: null,
        last: null,
        off: 0,
        spark: null,
        asked: false,
      })
    }
    const col = colOf(h.x)
    if (holds(it.land, h)) {
      Object.assign(it, { off: 0, last: { x: Math.round(h.x), y: Math.round(h.y) } })
      if (!cloak.steady || it.ember) tend(it, w, h)
    } else if (cloak.steady && col >= arrived) {
      it.off += dt
      if (it.off > forgives) lose(it, w)
    }
    wake(it, w, h)
    if (!cloak.steady) return
    passes(it, w, h)
    if (it.seen.size < windows || col >= arrived - 4 || !h.ground) return
    done(w, it, { x: h.x, y: h.y - 24 })
  },
  // The drop of light on the line.
  light: (it) => (it.ember ? { x: it.ember.x, y: it.ember.y - 6, radius: 60 } : null),
  paint(it, b, w, t) {
    if (!it.ember) return
    const { x, y } = it.ember
    const lean = w.reduced ? 0 : Math.round(Math.sin(t * 4))
    b.d(flame.outer, x - 2, y - 5, 5, 4)
    b.d(flame.middle, x - 1, y - 7, 3, 5)
    b.d(flame.inner, x, y - 5, 1, 3)
    b.d(flame.middle, x + lean, y - 9, 1, 2)
    b.d(flame.outer, x - 3, y - 1, 7, 1)
    emit(b.ctx, x, y - 5, 60, '#ffcc87', 0.9)
  },
}

export const round = (more) => ({ kind, ...everywhere, ...more })
