import { act } from '../../kit/stance.js'
import { at } from '../../kit/place.js'
import { enter, startle } from '../../kit/parts/squares/moods.js'
import { groundAt, hop, travel } from '../../kit/parts/squares/moves.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { period, sight } from '../fold.js'

// Round and round. A loose square that only ever runs west, and faster than she does. On a hill that comes
// round again one need not run after it: one turns about and waits. It sees too late who is standing there.
// Whoever has her back to it is jumped over.
const size = 16
const way = -1
const speed = 230
// So long it runs before it has forgotten why.
const breath = 40
const art = 'samehill-1'

// In the three hills where somebody else is to be thought of it is not there.
const absent = ({ kept }) => kept.hill >= 5 && kept.hill <= 7
const own = (it) => it.trusts || it.mode === 'home' || it.mode === 'away'

/** The next step of its run: over a stone, up a bank or down one. */
function stride(it, w) {
  // Spring clear of the tea. A stride along the top used to hide the
  // cup and could leave the square stuck over the lip of the pipe.
  const c = (it.x - it.land.left) / size
  if (c >= 142 && c < 143.6) {
    const to = it.land.left + 135.5 * size
    const floor = groundAt(w, it, to, it.y, 56, 60)
    if (floor !== null) return hop(it, to, floor, (it.x - to) / speed, 48, way)
  }
  const x = it.x + way * size
  const y = groundAt(w, it, x, it.y, 56, 60)
  if (y === null) return
  const steep = Math.abs(y - it.y)
  hop(it, x, y, steep > 7 ? 0.14 + steep / 400 : size / speed, steep > 7 ? 10 + steep / 5 : 0, way)
}

function over(it, w, h) {
  const x = h.x + way * 44
  const y = groundAt(w, it, x, it.y, 56, 60)
  if (y === null) return stride(it, w)
  hop(it, x, y, 0.46, 46 + Math.max(0, it.y - h.y), way)
  act(h, 'startle')
}

function run(it, w, dt) {
  const { land } = it
  const h = w.hero
  if (Math.hypot(h.x - it.x, h.y - it.y) < 140) it.going = w.time
  if (w.time - it.going > breath || !land.state.inside) {
    it.going = null
    return enter(it, 'wait', 1)
  }
  if (it.move && !travel(it, w, dt)) return
  const ahead = (h.x - it.x) * way
  if (ahead <= 0 || ahead > 46 || Math.abs(h.y - it.y) > 40) return stride(it, w)
  if (h.dir === way) return over(it, w, h)
  // It has seen her too late and lies at her feet. From now on it knows her.
  Object.assign(it, { going: null, runs: null, tame: true })
  startle(it)
  act(h, 'startle')
}

const loose = square({ art, runsOff: { way, speed }, roam: 24 })
const base = loose.kind
const runner = {
  ...base,
  start(it, w) {
    base.start(it, w)
    it.going = null
    it.tame = false
  },
  step(it, w, dt) {
    if (it.going !== null) return run(it, w, dt)
    // The road does not go round any more in the end, and then neither does it.
    if (!it.land.kept.hill) it.runs = null
    // Come to itself, it does not run from her again.
    if (it.mode === 'faint' && it.tame && it.wait <= dt) enter(it, 'wait')
    base.step(it, w, dt)
    if (it.mode === 'flee' && it.runs) it.going = w.time
  },
  // On the run it has no ears.
  hear: (it, w, heard) => it.going === null && base.hear(it, w, heard),
}

/** It goes round with the hill, as everything does. */
function carryOver(it, w, land) {
  const { folded } = land.state
  const round = period * size
  const h = w.hero
  const col = (it.x - land.left) / size
  let dx = folded && Math.abs(it.x + folded * round - h.x) < 24 * size ? folded * round : 0
  if (!dx && Math.abs(it.x - h.x) > round / 2) dx = Math.sign(h.x - it.x) * round
  if (!dx || col + dx / size < 80 || col + dx / size >= 200) return
  it.x += dx
  if (!it.move) return
  it.move.x += dx
  it.move.toX += dx
}

// What comes out of the open square: the fog of the whole hill.
const wisps = {
  id: 'wisps',
  era: 'now',
  kind: {
    layer: 1,
    paint(it, b, w, t) {
      if (w.found.has('home:' + art)) return
      for (let n = 0; n < 5; n++) {
        const u = (t * 0.12 + n / 5) % 1
        const x = it.x + Math.sin(t * 0.5 + n * 2) * 4 + (n % 2 ? 1 : -1) * 22 * u * u
        const wide = 3 + 13 * u
        b.disk(
          ['#bccbd6', '#a9bacc', '#8ea3bd', '#7288a9'][Math.floor(u * 4)],
          x,
          it.y + 6 - 20 * u,
          wide,
          1 + 2 * (1 - u),
        )
      }
    },
  },
}

export const things = [
  at(143, 20, hole({ art, view: 'snow', era: 'now' })),
  at(143, 19, wisps),
  at(143, 19, { ...loose, kind: runner }),
]

/** It goes and comes back while she cannot see it. */
function comeAndGo(it, w, land, first) {
  if (it.gone === absent(land)) return
  const far = (x) => Math.abs(x - w.hero.x) > sight
  if (!first && !(far(it.x) && far(it.homeX))) return
  it.gone = absent(land)
  if (!it.gone) w.begin(it)
}

/** How many squares she sees through the fog: more once the hole is closed it came out of. */
const clearest = 12
const usual = 9

export function step(land, w, dt) {
  const { state } = land
  const goal = w.found.has('home:' + art) ? clearest : usual
  state.sight ??= goal
  state.sight += Math.max(-dt, Math.min(dt * 1.2, goal - state.sight))
  const first = !state.runner
  const it = (state.runner ??= land.things.find((one) => one.art === art && !one.kind.hole))
  if (own(it) || it === w.carried) return
  comeAndGo(it, w, land, first)
  if (land.kept.hill && !it.gone) carryOver(it, w, land)
}
