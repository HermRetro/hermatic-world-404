import { piece } from '../../kit/parts/pieces/index.js'
import { pieceKind } from '../../kit/parts/pieces/piece.js'
import { size } from '../../kit/tiles.js'
import { cab, grilles } from '../look/cab.js'

// A tram that goes on foot. It moves for as long as she walks up and down in it, and rolls back to where she got in when
// she sits down. Whatever is in its way it waits for. Empty it keeps to the side of the cave she is on, and also only
// while she walks. Its place is its own and not the tower's.
const speed = 13 * size
const back = 10 * size
const running = 196
const half = 72
// So near its middle she is inside and clear of both doors.
const clear = half - 15

const near = (a, b) => Math.abs(a - b) < 1

const kind = {
  ...pieceKind,
  start(it, w) {
    pieceKind.start(it, w)
    const { state } = it.land
    it.far = (it.east - it.west) * size
    // Where it is, in pixels from its first stop, where she got in, and where she is taken.
    it.s = 0
    it.entered = null
    it.travel = 0
    it.shut = [1, 0]
    it.lit = w.on(it.land, 'tram') ? 1 : 0
    it.last = 1
    state.rang = -9
  },
  box(it) {
    const list = pieceKind.box(it)
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const doors = []
    if (it.shut[0] > 0.5)
      doors.push({ left: x - half, right: x - half + 4, top: y - 80, bottom: y - 16 })
    if (it.shut[1] > 0.5)
      doors.push({ left: x + half - 4, right: x + half, top: y - 80, bottom: y - 16 })
    return doors.length ? [...list, ...doors] : list
  },
  step(it, w, dt) {
    pieceKind.step(it, w, dt)
    const { land } = it
    const h = w.hero
    const on = w.on(land, 'tram')
    const chimes = w.time - land.state.rang < 3
    it.lit += ((on || chimes ? 1 : 0) - it.lit) * Math.min(1, dt * 5)
    const within = Math.abs(h.x - it.x) < half && h.y < it.y - 12 && h.y > it.y - 82
    const aboard = within || w.rests(h.ground, it)
    if (!aboard) it.entered = null
    else if (it.entered === null && (Math.abs(h.x - it.x) < clear || !within))
      it.entered = it.s < it.far / 2 ? 0 : it.far
    if (on && !h.ride && w.landOf(h.x, h.y - 8) === land) drive(it, w, h, aboard, dt)
    doors(it, w, dt)
  },
  near: (it, b) => grilles(it, b),
}

function drive(it, w, h, aboard, dt) {
  const walks = Math.min(1, Math.abs(h.vx) / running)
  let [goal, pace] = [null, 0]
  if (aboard) {
    if (it.entered === null) return
    if (h.sit > 0.4) [goal, pace] = [it.entered, back]
    else [goal, pace] = [it.entered ? 0 : it.far, speed * walks]
  } else {
    const nearer = Math.abs(h.x - it.homeX) < Math.abs(h.x - it.homeX + it.far)
    ;[goal, pace] = [nearer ? 0 : it.far, 1.6 * speed * walks]
  }
  if (!pace || near(it.s, goal)) return
  // The grille has to be down first.
  if (it.shut[0] < 0.6 || it.shut[1] < 0.6) return void (it.leaves = true)
  const way = Math.sign(goal - it.s)
  const step = Math.min(Math.abs(goal - it.s), pace * dt)
  const from = it.x
  it.go(it.homeX - (it.s + way * step), it.homeY)
  it.s = it.homeX - it.x
  it.travel += from - it.x
  if (Math.floor(from / 48) !== Math.floor(it.x / 48))
    w.noise('clack', it.x, it.y - 80, { quiet: !aboard })
  if (!near(it.s, goal)) return
  w.noise('brake', it.x, it.y - 70)
  if (aboard) w.noise('chime', it.x, it.y - 60)
}

// Shut on the way, and at a stop on the side where there is nothing to step on.
function doors(it, w, dt) {
  const docked = near(it.s, 0) ? 0 : near(it.s, it.far) ? 1 : null
  const goals = [docked === 1 && !it.leaves ? 0 : 1, docked === 0 && !it.leaves ? 0 : 1]
  // None comes down on her toes.
  const h = w.hero
  const inDoor = h.y > it.y - 82 && h.y < it.y + 8 && Math.abs(Math.abs(h.x - it.x) - half) < 14
  it.leaves = false
  for (const n of [0, 1]) {
    if (goals[n] && inDoor && it.shut[n] < 0.5) continue
    it.shut[n] += Math.max(-4 * dt, Math.min(4 * dt, goals[n] - it.shut[n]))
  }
}

/** Between two stops: `east` and `west` are its left column there. `time` is what stands on its plate. */
export function tram({ east, west, row, time }) {
  const [it, ...crew] = piece({
    id: 'cab',
    corner: [east, row],
    map: ['=========', '.........', '.........', '.........', '========='],
    bare: true,
    draw: cab,
  })
  return [{ ...it, kind, east, west, time }, ...crew]
}

/** At 4:04 it is four minutes past four: it rings, and for once both of its lamps are lit, power or none. */
export function atItsTime(w, land) {
  land.state.rang = w.time
  const it = land.things.find((one) => one.name === 'cab')
  w.noise('triangle', it.x, it.y - 60)
}
