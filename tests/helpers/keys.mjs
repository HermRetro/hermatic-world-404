import { roadAction } from '../../src/game/index.js'
import { landView } from '../../src/lands/scene.js'

// The centre of each E key in the picture, in world coordinates, by the outline it wears.
export function keys({ screen }, g, W = 480) {
  const view = { ox: g.hero.x - W / 2, oy: g.hero.y - 205, W, H: 320 }
  screen.calls.length = 0
  landView().front(screen.getContext(), g, view, 0, roadAction(g))
  return screen.calls
    .filter((s) => s.startsWith('fillRect,') && s.endsWith(',19,21'))
    .map((s) => {
      const [, x, y] = s.split(',').map(Number)
      return [x + 9, y + 10]
    })
}
