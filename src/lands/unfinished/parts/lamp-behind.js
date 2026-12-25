// The big lamp behind everything goes out for a moment every few minutes, and for as long as somebody has a cable in
// the two sockets of the Ink Room. `behind/lamp.js` paints it; everybody else asks here how dark it is.
const every = 230
const first = 95
const lasts = 3.2
const [falls, calm] = [0.9, 2]

/** How far the lamp has gone out, 0 (on) to 1. More than 0.6 is dark. For rules and paint alike. */
export const dimmed = (w, land) => land.state.dim ?? 0

/** One step of it. Never at once, neither down nor up. */
export function dims(w, land, dt) {
  const out = w.on(land, 'unplugged') || (w.time > first && (w.time - first) % every < lasts)
  const step = dt / (w.reduced ? calm : falls)
  const now = dimmed(w, land)
  land.state.dim = Math.max(0, Math.min(1, now + (out ? step : -step)))
}

/** How dark the rooms are then, for `dark` of the land. */
export const gloom = (w) => 0.66 * dimmed(w, w.lands.get('unfinished'))
