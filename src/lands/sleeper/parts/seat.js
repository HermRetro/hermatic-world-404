import { mention } from '../../kit/parts/notes/shared.js'

// Somewhere to sit down. Whoever sits stays where the seat is, wherever that is going, and is a head shorter:
// low enough for everything on the line that hangs. She gets up as soon as she wants to be elsewhere.
const floorOf = (it) => (it.on ? it.on.y : it.y)

/** Keeps a thing where it is on the part of the country it stands on, `rides`, `along` pixels from its left. */
export function follow(it) {
  if (!it.rides) return
  it.on ??= it.land.things.find((one) => one.name === it.rides)
  it.away = !!it.on.away
  it.x = Math.round(it.on.x) + it.along
  it.y = it.on.y
}

function sitting(it, w, h, input, dt) {
  follow(it)
  // The E that sat her down is still in this step.
  const { hold } = h
  hold.age += dt
  const up =
    hold.age > 0.1 && (input.left || input.right || input.jump || input.upTap || input.drop || input.use)
  h.x = it.x
  h.y = floorOf(it) - it.high
  h.vx = h.vy = 0
  h.sit = (h.sit ?? 0) + dt
  if (!up && !it.away) return
  h.hold = null
  h.sit = 0
  h.y = floorOf(it)
  h.vy = 0
  if (input.jump) h.buffer = 0.1
}

const kind = {
  always: true,
  both: true,
  layer: -2,
  reach: 12,
  acceptsTool: (it)=>!it.away,
  sign: { x: 0, y: -4 },
  step(it, w) {
    follow(it)
    if (it.text && !it.away) mention(it, w, it.text)
  },
  prompt: (it) => (it.away ? null : 'Sit'),
  use(it, w, h) {
    h.vx = h.vy = 0
    h.low = false
    h.hold = {
      kind: 'seat',
      stance: 'sit',
      age: 0,
      thing: it.on ?? it,
      step: (her, input, dt) => sitting(it, w, her, input, dt),
      prompt: () => 'Stand',
    }
    h.ground = null
    h.x = it.x
    h.y = floorOf(it) - it.high
    w.noise(it.sighs ? 'sigh' : 'creak', it.x, it.y - 12, { soft: true })
    w.puff({ x: it.x, y: floorOf(it) - it.high, vy: -10, spread: 22, count: 3, life: 0.5 })
    return 'sit'
  },
}

/**
 * A place on a bench that somebody else draws. `high` is how far its seat is over the floor. With `rides`, the
 * name of a part of the country, it goes with that, `along` pixels from its left edge. `text` is read out to
 * whoever does not see what stands beside it.
 */
export const seat = ({ high = 10, rides = null, along = 0, text = null, ...more }) => ({
  kind,
  high,
  rides,
  along,
  text,
  w: 40,
  h: 24,
  ...more,
})
