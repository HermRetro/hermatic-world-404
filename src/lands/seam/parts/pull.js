import { cream, ink } from '../../../art/brush.js'
import { shiftX, shiftY } from '../../kit/body.js'
import { size } from '../../kit/tiles.js'
import { leadTo, limits, lineAt, pins } from './line.js'
import { turtleAt } from './stool.js'

// The brass pull of the zip. It hangs on the line at the height of her hand, on whatever storey she is, as long
// as there is a floor there. While she holds it the line goes with her: her one half is in the library, the other
// in the sea, and the walls of both count.
const R = Math.round
// Pixels a second over dry ground and in the sea.
const ashore = 70
const afloat = 60
const near = 220
// So far below her feet a floor may be, and so deep may it fall away before her.
const depth = 5 * size
const step = 2 * size

/** The height of the floor at the line below `y`, or null. */
function floorAt(w, x, y, deep) {
  for (let v = y; v <= y + deep; v++)
    for (const u of [0, -1]) if (w.plane.filled(x + u, v, v + 1) || w.plane.boards(x + u, v)) return v
  return null
}

function lead(it, w, h, input, dt) {
  const { land } = it
  const { state } = land
  // The press that took it is still in her hand in the first step.
  const again = input.use && w.ticks > it.since + 1
  const turtle = turtleAt(w, land, h.y)
  it.offer = turtle ? 'Tie on' : 'Let go'
  if (again && turtle) {
    turtle.tied = true
    turtle.wait = 0
    w.noise('thread', turtle.x, turtle.y)
    w.call('snap', turtle.x, turtle.y, it, 120)
  }
  if (input.jump || again || input.drop) return void (h.hold = null)
  const way = Number(!!input.right) - Number(!!input.left)
  if (way !== it.snagged) it.snagged = 0
  const [from, to] = limits(w, land).map((col) => lineAt(land, col))
  const pace = w.levelAt(R(h.x) + 1, R(h.y) - 20) === null ? ashore : afloat
  const before = { x: h.x, y: h.y }
  if (way) {
    h.dir = way
    const goal = Math.max(from, Math.min(to, h.x + way * pace * dt))
    const ahead = floorAt(w, R(goal) + way * 6, R(h.y) - 3, step + 3)
    const went = ahead !== null && goal !== h.x && shiftX(w, h, goal - h.x)
    h.vx = went ? way * pace : 0
    if (went && R(h.x) !== state.line && !leadTo(w, land, R(h.x), { held: true }))
      Object.assign(h, before)
    h.against = went ? 0 : way
    if (!went && w.time - it.told > 0.6) {
      it.told = w.time
      state.snag = { at: w.time, x: state.line, y: h.y - 18 }
      if (!it.snagged) w.noise('line-twang', h.x, h.y - 18)
      it.snagged = way
    }
  } else h.vx = h.against = 0
  const speed = Math.min(1, Math.abs(h.x - before.x) / dt / ashore)
  if (speed) it.snagged = 0
  w.hold('thread', {
    id: it.name,
    x: h.x,
    y: h.y - 18,
    pitch: -5 + 5 * speed,
    gain: 0.12 + 0.26 * speed,
  })
  state.led = w.ticks
  h.vy = Math.min(h.vy + 1200 * dt, 300)
  const support = shiftY(w, h, h.vy * dt)
  h.ground = support
  if (support) h.vy = 0
  it.idle = support ? 0 : it.idle + dt
  if (it.idle > 0.6) h.hold = null
}

// Where a pin still holds the line, its clasp comes first for whoever is on the right side of it.
const clasped = ({ land }, w) =>
  pins.some(
    ({ id, col, clasp }) =>
      !w.on(land, id) &&
      Math.abs(lineAt(land, col) - land.state.line) < 24 &&
      w.plane.pageAt(R(w.hero.x), R(w.hero.y) - 20) === clasp,
  )

const kind = {
  always: true,
  layer: 10,
  start(it) {
    it.told = -9
    it.snagged = 0
    it.idle = 0
    it.ready = false
  },
  step(it, w, dt) {
    const { state } = it.land
    const h = w.hero
    it.x = state.line
    const held = h.hold?.kind === 'pull'
    const close = Math.abs(h.x - state.line) < near && h.y > it.land.top && h.y < it.land.bottom
    const floor = close ? floorAt(w, state.line, R(h.y) - 3, depth) : null
    it.ready = floor !== null && Math.abs(h.y - floor) < depth
    const goal = held ? h.y : (floor ?? it.y)
    // It slides along the thread to where she is.
    const far = goal - it.y
    it.y += Math.abs(far) > 400 ? far : Math.max(-420 * dt, Math.min(420 * dt, far))
  },
  prompt: (it, w) =>
    it.ready && !w.hero.hold && !clasped(it, w) && Math.abs(w.hero.y - it.y) < 40 ? 'Pull' : null,
  use(it, w, h) {
    if (!it.ready) return null
    h.vx = 0
    it.idle = 0
    // She takes it where it is: the middle of her body goes to the line.
    if (!shiftX(w, h, it.land.state.line - h.x)) return 'locked'
    it.since = w.ticks
    it.offer = 'Let go'
    h.hold = {
      kind: 'pull',
      stance: 'hold',
      prompt: () => it.offer,
      step: (her, input, dt) => lead(it, w, her, input, dt),
    }
    return 'operate'
  },
  over(it, b, w, t) {
    if (!it.ready && w.hero.hold?.kind !== 'pull') return
    const { d } = b
    const x = R(it.x)
    const y = R(it.y) - 24 + (w.reduced ? 0 : R(0.7 * Math.sin(t * 1.9)))
    // The slider, a link and the leaf she takes hold of.
    d(ink, x - 4, y - 3, 9, 8)
    d('#d6a066', x - 3, y - 2, 7, 6)
    d(cream, x - 3, y - 2, 7, 1)
    d(ink, x - 1, y - 2, 3, 3)
    d(ink, x - 2, y + 5, 5, 11)
    d('#d6a066', x - 1, y + 5, 3, 10)
    d(cream, x - 1, y + 5, 1, 9)
    d(ink, x, y + 11, 1, 2)
  },
}

/** One for the whole land. */
export const pull = () => ({ kind, id: 'pull', x: 0, y: 0, w: 12, h: 30, reach: 12, free: true })
