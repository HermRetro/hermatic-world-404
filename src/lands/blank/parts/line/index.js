// The line that grows under her feet. On the white front of the sheet she can walk off anything: where
// nothing else holds her a stroke does, and it is there for good. On the dark back the same strokes hold
// her, the wrong way round, and nothing new can be drawn.
//
// She herself stands on one floor, the foothold: the stroke under her and the next one to each side.
// Everything else stands on the strands. So a crossing is decided here alone, at its corner, and nowhere else.

import { fits } from '../../../kit/body.js'
import { colOf, leftOf, rowOf, size, topOf } from '../../../kit/tiles.js'
import { onward, endOf } from './route.js'
import { drying, flick, tip } from './nib.js'
import { paper } from './sheet.js'
import { strands } from './strands.js'
import { cornerAhead, goesOn } from './surface.js'
import { behind, depthOf, falling, inFront, level, sheet, strokes, tiltOf } from './strokes.js'

/** Down on a slope of the line: so fast she slides, in pixels a second. */
const slide = 260
// A stroke so little above her feet still catches her out of the air.
const reach = 3

const foothold = {
  always: true,
  floorAt: { kind: 'boards', slip: slide, firm: true, hers: true },
  steps: 'paper',
  touchedBy: { ink: flick },
  toolPoint: tip,
  start(it) {
    Object.assign(it, { on: null, next: {}, left: null })
    it.land.state.foot = it
  },
  floor(it, x, w) {
    const h = w.hero
    const col = colOf(x) - it.land.col0
    if (!h) return null
    if (it.whose !== h || (!it.on && !h.ground)) return below(it, w, h, col, x)
    if (it.on?.col === col) return under(it, w, h, it.on, x)
    for (const way of [-1, 1]) {
      const next = it.next[way]
      if (next && next.col === col && (it.on || (x - next.edge) * way >= 0))
        return under(it, w, h, next, x)
    }
    return null
  },
  // Decides in the very moment she moves, with the keys she holds now.
  push(it, w, h, input, dt) {
    if (!busy(it, w, h)) return
    look(it, w, h, dt)
    // What she was told about this column a moment ago may be another now.
    w.columns?.clear()
  },
}

const yOf = (it, stroke, x) => it.paper.heightOf(stroke, x, depthOf)

// Coming off a roof that falls to the right she still has it at her back, and that holds her a pixel higher than
// the stroke that begins there.
function under(it, w, h, stroke, x) {
  const y = yOf(it, stroke, x)
  return stroke.kind === falling && !fits(w, h, x, y) && fits(w, h, x, y - 1) ? y - 1 : y
}

// In the air she draws nothing. The next stroke at or below her feet catches her.
function below(it, w, h, col, x) {
  if (!inFront(col) && !behind(col)) return null
  const page = pageOf(it, w, h)
  const top = rowOf(h.y - reach) - it.land.row0 - 1
  let best = null
  for (let row = top; row < top + 4; row++)
    for (const stroke of page.in(col, row)) {
      const y = page.heightOf(stroke, x, depthOf)
      if (y >= h.y - reach && (best === null || y < best)) best = y
    }
  return best
}

function pageOf(it, w, h) {
  if (!it.paper || it.old !== !!h.old) {
    it.old = !!h.old
    it.paper = paper(w, it.land, it.old)
  }
  return it.paper
}

// The stroke of a square that runs through this height, if one does.
function through(it, col, x, y, slack) {
  let best = null
  let gap = slack + 1
  const row = rowOf(y) - it.land.row0
  for (const r of [row - 1, row])
    for (const stroke of it.paper.in(col, r)) {
      const far = Math.abs(yOf(it, stroke, x) - y)
      if (far < gap) [best, gap] = [stroke, far]
    }
  return best
}

const alike = (a, b) => a && b && a.col === b.col && a.row === b.row && a.kind === b.kind

/** Finds out which stroke she is on, and draws it if it is new. */
function tend(it, w, h) {
  if (it.whose !== h) Object.assign(it, { whose: h, on: null, next: {} })
  pageOf(it, w, h)
  const x = Math.round(h.x)
  const y = Math.round(h.y)
  const col = colOf(x) - it.land.col0
  const before = it.on
  if (h.ground === it) {
    const near = (one) => one && one.col === col && Math.abs(yOf(it, one, x) - y) <= 3
    // With half a foot past its end she still stands on the last stroke.
    const toes = before && Math.abs(x - leftOf(it.land.col0 + before.col) - size / 2) <= size / 2 + 6
    it.on =
      [before, it.next[-1], it.next[1]].find(near) ?? through(it, col, x, y, 2) ?? (toes ? before : null)
  } else if (h.ground && !h.ground.land && !(h.choice < 0)) {
    // Where the line runs along solid ground, as at the fold, it is the line she walks on.
    it.on = through(it, col, x, y, 1)
    if (it.on) h.ground = it
  } else it.on = null
  if (it.on?.col === col && !alike(it.on, before)) ink(it, w, h)
}

function ink(it, w, h) {
  const { col, row, kind } = it.on
  const { line, threads, wet } = it.land.state
  const way = h.vx < 0 ? -1 : 1
  if (!line.draw(col, row, kind)) return
  threads.add(col, row, kind)
  wet.push({ col, row, kind, way, at: w.time })
  // The pen: every second square is enough, and one hears whether it goes up or down.
  if (col % 2) return
  const tilt = tiltOf(kind, way)
  w.noise('pencil-paper', h.x, h.y, { volume: 0.22, pitch: 0.38 - tilt * 0.06 + (row % 3) * 0.01 })
}

/** Decides where the line goes on to both sides of her. */
function look(it, w, h, dt) {
  const choice = h.choice ?? 0
  it.next = {}
  // Half a step off a thing the line already holds her, but it is that thing she comes from.
  if (it.on) it.left = null
  else if (h.ground !== it) it.left = h.ground
  for (const way of [-1, 1]) {
    const corner = it.on ? endOf(it.on, way) : h.ground ? cornerAhead(w, h, it.land, it, way) : null
    if (!corner) continue
    const fresh = drying(it, w, h, corner, way)
    it.next[way] = fresh
      ? { ...fresh, edge: corner.edge }
      : it.on
        ? fromLine(it, w, h, corner, way, choice)
        : offGround(it, corner, way, choice)
  }
  const way = Math.sign(h.vx)
  const next = way && !it.on && it.next[way]
  // The first step off the edge already belongs to the line, or she would drop a little before it holds her.
  if (next && (next.edge - Math.round(h.x)) * way <= Math.abs(h.vx) * dt + 2) h.ground = it
  if (way && choice && it.on) cross(it, h, way, choice, dt)
}

const there = (page, ground) => ({ drawn: page.holds, free: page.free, ground })

function fromLine(it, w, h, corner, way, choice) {
  const x = leftOf(it.land.col0 + corner.col)
  // Where the line runs into something solid, that takes her on.
  const ground = goesOn(w, h, it, way > 0 ? x - 1 : x, topOf(it.land.row0 + corner.row), way)
  return onward(corner, way, choice, there(it.paper, ground))
}

function offGround(it, corner, way, choice) {
  const { edge, ground, whole } = corner
  if (!whole) {
    // Off a thing in the middle of a square, the line begins right there.
    const stroke = { col: way > 0 ? corner.col : corner.col - 1, row: corner.row, kind: level, tilt: 0 }
    return !corner.tilt && it.paper.free(stroke) ? { ...stroke, edge } : null
  }
  // What only stands about leaves her level, unless she asks for more.
  const loose = it.left?.land && corner.tilt !== -choice
  const next = onward(loose ? { ...corner, tilt: 0 } : corner, way, choice, there(it.paper, ground))
  return next && { ...next, edge }
}

// Two slopes cross in the middle of a square. Passing it she may change from one to the other.
function cross(it, h, way, choice, dt) {
  const { on } = it
  if (on.kind === level) return
  const tilt = tiltOf(on.kind, way)
  if (tilt === -choice) return
  const other = it.paper.in(on.col, on.row, way).find((one) => one.tilt === -tilt)
  const away = (leftOf(it.land.col0 + on.col) + size / 2 - h.x) * way
  if (other && away >= 0 && away <= Math.abs(h.vx) * dt + 1) it.on = other
}

/** Puts out for this step what holds everybody else. Asking twice is harmless. */
function lay({ land }, w) {
  const all = land.state.threads.all()
  if (all.length && !w.floors.includes(all[0])) w.floors.push(...all)
}

const near = (land, h) => {
  const col = colOf(h.x) - land.col0
  return col >= 2 * sheet.left - sheet.right - 6 && col < sheet.right + 6
}

function busy(it, w, h) {
  if (!near(it.land, h) || h.ride || h.hold) {
    it.on = null
    return false
  }
  tend(it, w, h)
  lay(it, w)
  return true
}

/**
 * All a land needs for it: `ground` and `step` go into its own, `things` among its things.
 * `drawn` is what somebody has drawn before her, as `[col, row, kind]`.
 */
export function line({ at, drawn = [] }) {
  const [left, top] = at
  return {
    ground(land) {
      const { kept, state } = land
      state.line = strokes(kept.line)
      if (!kept.line) for (const one of drawn) state.line.draw(...one)
      state.threads = strands(land)
      for (const one of state.line.all()) state.threads.add(...one)
      state.wet = []
      // Written out only when somebody saves: she draws a stroke every few steps.
      Object.defineProperty(kept, 'line', {
        enumerable: true,
        configurable: true,
        get: () => state.line.text(),
      })
    },
    step(land, w) {
      if (w.hero) busy(land.state.foot, w, w.hero)
      // Whatever sits on a line stays on it, however far off she is.
      lay(land.state.foot, w)
    },
    // As large as the sheet with both its sides: it is always about her.
    things: {
      kind: foothold,
      id: 'line',
      x: left + sheet.left * size,
      y: top + sheet.rows * size,
      w: 2 * (sheet.right - sheet.left) * size,
      h: sheet.rows * size,
    },
  }
}
