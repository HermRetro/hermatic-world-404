// The entry the test of the desktop canvas builds: every room of the benches and of the lands that are
// finished, painted the way the desktop player does it.
import { advance, newGame } from '../../src/game/index.js'
import { lands as finished } from '../../src/lands/places.js'
import { compose, scene } from '../../src/native/layers.mjs'
import { facing, paint, resize, upright } from '../../src/scene/render.js'
import { landPack, lands } from '../../src/stream/rules.js'
import { patience } from '../../src/lands/kit/paint/patience.js'
export { cell } from '../../src/lands/kit/paint/ground.js'

const benches = import.meta.glob('../lands/benches/*.js', { eager: true, import: 'default' })
export const all = [...finished.map(({ id }) => landPack(id).default), ...Object.values(benches)].filter(
  (land) => land?.id && land.rooms,
)

// Everything in sight is painted to its end, so that whatever a land can draw is drawn.
patience.sight = Infinity

const [wide, high] = [640, 320]
function begin(def) {
  const g = newGame()
  g.started = true
  const w = lands().wake(g, { found: ['gear:handheld', 'gear:cable', 'gear:umbrella'] })
  return { g, land: w.lands.get(def.id) ?? w.raise(def) }
}

function frames(g, canvas, count) {
  scene.clientWidth = canvas.width
  scene.clientHeight = canvas.height
  resize(g, true)
  for (let frame = 0; frame < count; frame++) {
    advance(g, {})
    paint(g, 1 / 60, null)
    compose(canvas.getContext('2d'), facing, upright)
  }
}

/** Calls `told(room, paint)` for every room of a land. */
export function paintRooms(def, canvas, told) {
  const { g, land } = begin(def)
  for (let top = land.top; top < land.bottom; top += high)
    for (let left = land.left; left < land.right; left += wide)
      told([(left - land.left) / wide, (top - land.top) / high].join(), () => {
        lands().visit(g, { land: land.id, x: left + wide / 2, y: top + high / 2 })
        frames(g, canvas, 2)
      })
}

/** Paints one place until nothing is left to do there, in a new game or in the one it answers with. */
export function paintRoom(def, canvas, game) {
  const { g, land } = game ?? begin(def)
  lands().visit(g, { land: land.id, x: land.left + wide / 2, y: land.top + high / 2 })
  // Also what she would only see next, however slow the computer is.
  patience.ahead = patience.old = Infinity
  frames(g, canvas, 30)
  return { g, land }
}
