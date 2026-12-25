// Something small that answers when she touches it, and wants nothing for it. Its drawing gets the seconds since
// it was last touched and moves by them, so that nothing goes on while nobody plays with it.
const R = Math.round

const kind = {
  start(it, w) {
    it.at = -99
    it.turns = 0
    const host = it.rides && it.land.things.find((one) => one.name === it.rides)
    if (host) {
      it.off = [it.homeX - (host.first?.[0] ?? host.homeX), it.homeY - (host.first?.[1] ?? host.homeY)]
      Object.defineProperty(it, 'host', { value: host, configurable: true })
      follow(it)
    }
    it.begin?.(it, w)
  },
  step(it, w, dt) {
    if (it.host) follow(it)
    it.lives?.(it, w, dt)
  },
  prompt(it, w) {
    if (!it.asks || !w.meets(it)) return null
    return typeof it.asks === 'function' ? it.asks(it, w) : it.asks
  },
  // With something on her head E is for that.
  wants: () => null,
  // Whatever else is in reach comes first.
  first: () => -6,
  use(it, w, h) {
    const event = it.does?.(it, w, h)
    it.at = w.time
    it.turns++
    return event ?? 'operate'
  },
  hear(it, w, call) {
    if (call.by !== it) it.hears?.(it, w, call)
  },
  light: (it, w) => it.shines?.(it, w) ?? null,
  paint(it, b, w, t) {
    if (!w.meets(it) || !it.draw) return
    const { ctx } = b
    ctx.save()
    ctx.translate(R(it.x), R(it.y))
    it.draw(b, { it, w, t, age: w.time - it.at })
    ctx.restore()
  },
}

function follow(it) {
  it.x = it.host.x + it.off[0]
  it.y = it.host.y + it.off[1]
}

/** To and fro after it was touched, from 1 to -1 and ever less; still for whoever wants no movement. */
export const swing = ({ w, age }, fast = 9, fades = 2.2) =>
  w.reduced || age > 6 ? 0 : Math.sin(age * fast) * Math.exp(-age * fades)

/** From 0 to 1 and back to 0 within so many seconds after it was touched. */
export const pulse = ({ age }, long) => (age < long ? Math.sin((age / long) * Math.PI) : 0)

/**
 * - `asks` the word on the button, or `(it, w) =>` it or null
 * - `does(it, w, h)` what happens at once; it may answer an event
 * - `draw(b, { it, w, t, age })` around its foot at (0, 0)
 * - `begin(it, w)`, `lives(it, w, dt)`, `hears(it, w, call)`, `shines(it, w)` as `start`, `step`, `hear`, `light`
 * - `rides` the name of a piece it stands on and goes along with
 */
export const toy = (options) => ({ kind, w: 16, h: 24, layer: -1, reach: 12, era: 'now', ...options })
