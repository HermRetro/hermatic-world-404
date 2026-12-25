import { firm, fits, footingAt, shiftX } from './body.js'
import { gripAt } from './boxes.js'
import { sense } from './sense.js'
import { size } from './tiles.js'

// On her feet she goes up and down a step of one square without a jump. Shortly before such a step she leaves
// the lower ground, and a line steeper than any slope takes her to the upper one: 16 px high on 12 px of her way.
// It ends where half a foot of hers is on top. Down she goes by the same line.
//
// While she is on it, `h.stair` says which: the step rises towards `way`, `edge` is the pixel column in which it
// begins, `top` the height of its upper ground, and `going` how she goes, up (1) or down (-1). All that time she
// stands on the ground.

const onTop = 4
const steepness = 4 / 3
// A slope may begin on the step itself: rolling as it is, its first column is up to 6 px higher than a square.
const highest = size + 6
// Farther away than this from the edge the line has come down to the ground, or there is none.
const end = onTop + Math.ceil(highest / steepness)
// What is lower than this her feet find by themselves.
const least = 3
// The ground before a step lies no deeper than this below its top.
const lowest = 2 * size
// She rises and sinks no faster than so many pixels in one step of the clock.
const quick = { upright: 3, crawling: 1 }

const R = Math.round
const columnAt = (x, way, reach) => (way > 0 ? x + reach : x - 1 - reach)
const reachOf = ({ way, edge }, x) => (way > 0 ? edge - x : x - 1 - edge)
const lineAt = (h, it, x) => it.top + sense(h) * Math.max(0, R((reachOf(it, x) - onTop) * steepness))

function smooth(w, h, x, y) {
  const held = gripAt(w, x, y - 8 * sense(h))
  return !!held && (held.grip < 1 || held.slide > 0)
}
// Rock and boards: what stays where it is and lets nobody slide.
const steady = (w, h, support, x, y) =>
  (firm(support) || support?.kind === 'boards') && !smooth(w, h, x, y)

const full = (w, h, x, y) => w.plane.filled(x, sense(h) > 0 ? y : y - 1, sense(h) > 0 ? y + 1 : y, h.old)
const carries = (w, h, x, y) => full(w, h, x, y) || (sense(h) > 0 && w.plane.boards(x, y, h.old))

/** The step up before her, or null. The ground between may rise and fall like a slope, but has no gap. */
function ahead(w, h, x, y, way) {
  const s = sense(h)
  let ground = y
  for (let reach = 0; reach < size; reach++) {
    const edge = columnAt(x, way, reach)
    let rise = 0
    while (rise <= highest && full(w, h, edge, ground - s * (rise + 1))) rise++
    if (rise > highest) return null
    ground -= s * rise
    if (rise >= least) {
      if (w.plane.sharp(edge, ground - s * 3, h.old) || smooth(w, h, edge, ground)) return null
      return { way, edge, top: ground, going: 1 }
    }
    let fall = 0
    while (!rise && fall < least && !carries(w, h, edge, ground + s * fall)) fall++
    if (fall === least) return null
    ground += s * fall
  }
  return null
}

/** The step she has just gone over the edge of, or null. */
function behind(w, h, x, y, way) {
  for (let reach = onTop; reach <= size; reach++) {
    const edge = columnAt(x, way, reach)
    if (carries(w, h, edge, y)) return { way, edge, top: y, going: -1 }
  }
  return null
}

// Whether she would come to stand on something if she sank from there.
function caught(w, h, it, x, y) {
  const s = sense(h)
  for (let v = y; (v - it.top) * s <= lowest; v += s) if (footingAt(w, h, x, v)) return true
  return false
}

// Whether there is room for her all along the line, up to its end or down to firm ground. Down as up, it leads
// over no gap: she may let go anywhere.
function clear(w, h, it) {
  const s = sense(h)
  let y = R(h.y)
  for (let x = R(h.x); reachOf(it, x) <= end; x += it.way * it.going) {
    const line = lineAt(h, it, x)
    if (it.going > 0) y = s * Math.min(s * y, s * line)
    while (it.going < 0 && y !== line) {
      const support = footingAt(w, h, x, y)
      if (support) return steady(w, h, support, x, y) && fits(w, h, x, y)
      y += s
    }
    if (!fits(w, h, x, y) || (it.going < 0 && !caught(w, h, it, x, y))) return false
    if (it.going > 0 && reachOf(it, x) <= onTop) return true
  }
  return false
}

/** Takes her along the line. False where something has come in her way, or where it leads to no ground. */
function along(w, h, dx, way) {
  const it = h.stair
  const s = sense(h)
  let x = R(h.x)
  const from = R(h.y)
  let y = from
  let left = h.low ? quick.crawling : quick.upright
  // Whoever lets go right at the edge still finishes the step. Farther from it she sinks to the ground.
  const sinks = !way && reachOf(it, x) >= size / 2
  const target = h.x + (way || sinks ? dx : it.way * it.going * Math.max(1, Math.abs(dx)))
  const step = Math.sign(R(target) - x)
  if (step) it.going = step * it.way
  if (sinks) it.going = -1

  function follow(line) {
    for (; left > 0 && y !== line; left--) {
      const next = y + Math.sign(line - y)
      if (((next - y) * s > 0 && footingAt(w, h, x, y)) || !fits(w, h, x, next)) return
      y = next
    }
  }
  function arrived() {
    if (it.going > 0 && y !== it.top) return false
    const support = footingAt(w, h, x, y)
    if (!support) return false
    h.ground = support
    h.stair = null
    return true
  }

  while (x !== R(target)) {
    if (it.going > 0) follow(lineAt(h, it, x + step))
    if (!fits(w, h, x + step, y)) {
      h.x = x
      h.y = y
      // Her feet may only need another moment to come up.
      return left === 0
    }
    x += step
    if (it.going < 0) follow(lineAt(h, it, x))
    if (!arrived()) continue
    h.x = x
    h.y = y
    return shiftX(w, h, target - x)
  }
  follow(sinks ? it.top + s * lowest : lineAt(h, it, x))
  h.x = target
  h.y = y
  if (arrived()) return true
  // The ground has gone from under the step, or only a corner is left of it: from here on she falls.
  if (sinks && y === from) h.stair = h.ground = null
  return reachOf(it, x) <= end
}

// Whatever sets her down somewhere else takes her off the line.
function near(h) {
  const reach = reachOf(h.stair, R(h.x))
  const depth = (R(h.y) - h.stair.top) * sense(h)
  return reach >= 0 && reach <= end && depth >= 0 && depth <= lowest
}

/**
 * Moves her sideways on her feet, also up and down steps of one square. `way` is where she wants to go.
 * False when something stops her.
 */
export function stroll(w, h, dx, way) {
  if (h.stair && (!h.ground || h.swimming || !near(h))) h.stair = null
  if (!h.stair) {
    const walks = way && dx * way > 0 && !h.swimming && steady(w, h, h.ground, h.x, h.y)
    if (!walks) return shiftX(w, h, dx)
    const up = ahead(w, h, R(h.x), R(h.y), way)
    if (up && (R(h.y) - lineAt(h, up, R(h.x + dx))) * sense(h) > 0 && clear(w, h, up)) h.stair = up
    else {
      if (!shiftX(w, h, dx)) return false
      if (footingAt(w, h, R(h.x), R(h.y))) return true
      const down = behind(w, h, R(h.x), R(h.y), -way)
      if (!down || !clear(w, h, down)) return true
      h.stair = down
      dx = 0
    }
  }
  if (along(w, h, dx, way)) return true
  h.stair = null
  h.ground = footingAt(w, h, R(h.x), R(h.y))
  return false
}
