// Somebody breathes under all of this, once in eight seconds, and the whole land has it from one clock.
const [draws, holds, lets] = [3, 0.5, 3.5]
const whole = 8
// So long he holds his breath when something was loud.
const startled = 5

/** How full he is at a moment of a breath, from 0 to 1. Even all the way, so that nobody on him is thrown. */
export function fullness(t) {
  if (t < draws) return t / draws
  if (t < draws + holds) return 1
  return Math.max(0, 1 - (t - draws - holds) / lets)
}

/** The land's clock: `level` from 0 to 1, `way` 1 in, -1 out, 0 between, `held` seconds he still listens. */
export function startBreath(land) {
  land.state.breath = { t: 0, level: 0, way: 1, held: 0 }
}

export function stepBreath(land, w, dt) {
  const breath = land.state.breath
  if (w.stopped) return
  if (breath.held > 0) {
    breath.held -= dt
    breath.way = 0
    return
  }
  breath.t = (breath.t + dt) % whole
  breath.level = fullness(breath.t)
  breath.way = breath.t < draws ? 1 : breath.t > draws + holds && breath.level > 0 ? -1 : 0
}

/** The breath, for whatever leans, rises or blows with it. Undefined while the land is not here. */
export const breathOf = (w) => w.lands.get('burrows')?.state.breath

const loud = new Set(['thud', 'bell', 'crack', 'roar'])
/** What hears for him: something loud near by, and he holds his breath. */
export function listen(it, w, { name }) {
  const breath = breathOf(w)
  if (breath && loud.has(name)) breath.held = startled
}
