import { layoutFor } from '../../src/scene/layout.js'

// Vite also builds the camera on checkouts that predate the walking map.
const modules = import.meta.glob('../../src/explore/{routes,walk,view}.js', { eager: true })
let canvas, view
export function walkScene({ walk, x, y }, hour) {
  const { districts } = modules['../../src/explore/routes.js']
  const { wander } = modules['../../src/explore/walk.js']
  if (!view) {
    const { landscape } = modules['../../src/explore/view.js']
    canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 320
    view = landscape(canvas.getContext('2d'), layoutFor({ clientWidth: 640, clientHeight: 320 }))
  }
  const game = wander()
  game.site = districts.get(walk)
  game.started = game.reduced = true
  game.night = hour >= 18 || hour < 6
  Object.assign(game.hero, { x, y: y + 64, lastFloor: y + 64, ground: game.site.floor })
  view.paint(game, 0, () => {})
  return canvas
}
