// Homeward, played before a window in which she sits. One after another all the small ones get up and walk out
// of their frames. When the last has gone it is evening in all windows at once, and for a while it stays so.
import { ring } from '../../../kit/parts/finds/rings.js'
import { across, down } from '../../look/places.js'

const [apart, walking, lasts] = [0.7, 6, 50]

/** Whether every window shows the same evening now. */
export const evening = (land, w) => {
  const { home } = land.state
  return !!home && w.time >= home.falls && w.time < home.until
}

/** Begins at this window and goes on with those that are nearest to the one before. */
export function homeward(it, w) {
  const { state } = it.land
  if (state.home && w.time < state.home.until) return
  const left = [...state.panes.values()].filter(
    (one) => one.open === 1 && w.found.has('lantern:' + one.of) && !w.kept(one),
  )
  const starts = new Map()
  for (let at = it; at;) {
    starts.set(at.of, w.time + 1.5 + starts.size * apart)
    left.splice(left.indexOf(at), 1)
    const far = (one) => Math.hypot(one.x - at.x, one.y - at.y)
    at = left.sort((a, b) => far(a) - far(b))[0]
  }
  const falls = w.time + 1.5 + starts.size * apart + walking
  state.home = { starts, falls, until: falls + lasts, told: false }
}

/** Notices when the evening falls. That she has seen it is kept. */
export const keeper = {
  id: 'evenings',
  x: across(100),
  y: down(20),
  kind: {
    always: true,
    step({ land }, w) {
      const { home } = land.state
      if (!home || home.told || w.time < home.falls) return
      home.told = true
      if (!w.on(land, 'home')) w.event ??= 'secret'
      w.set(land, 'home', true, true)
      for (const { x, y } of land.state.panes.values())
        if (w.hero && Math.hypot(x - w.hero.x, y - w.hero.y) < 400) ring(w, land, x, y - 24)
      w.noise('done-mend', w.hero?.x ?? 0, w.hero?.y ?? 0, { volume: 0.7 })
    },
  },
}
