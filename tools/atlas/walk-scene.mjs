import { references } from './walk-state.mjs'
import { ascentAt } from './walk-session.mjs'
import { layoutFor } from '../../src/scene/layout.js'

// Vite also builds the camera on checkouts that predate the walking map.
const modules = import.meta.glob('../../src/explore/{routes,walk,view,traversal,inside/rooms}.js', {
  eager: true,
})
export const routes = modules['../../src/explore/routes.js']
export const walking = modules['../../src/explore/walk.js']
export const traversal = modules['../../src/explore/traversal.js']
for (const door of modules['../../src/explore/inside/rooms.js']?.doors ?? [])
  references(routes).addDoor(door)

export function renderer() {
  const { landscape } = modules['../../src/explore/view.js']
  const image = document.createElement('canvas')
  image.width = 640
  image.height = 320
  const view = landscape(image.getContext('2d'), layoutFor({ clientWidth: 640, clientHeight: 320 }))
  return { image, paint: view.paint }
}

let scene, camera
export function walkScene(frame, hour, time = 0) {
  const { walk, x, y } = frame
  if (!scene) {
    scene = renderer()
    camera = walking.wander()
    camera.started = true
  }
  camera.site = routes.districts.get(walk)
  camera.climb = ascentAt(routes, frame) ?? null
  camera.reduced = !time
  camera.time = time / walking.rate
  camera.rotation = camera.time
  camera.night = hour >= 18 || hour < 6
  // The native camera raises its anchor during a climb. Measure it in the
  // renderer itself to center the requested world pixel through transitions.
  let offset = camera.climb ? 16 : 64
  for (let i = 0; i < 6; i++) {
    camera.warp++
    const target = y + offset
    Object.assign(camera.hero, {
      x,
      y: target,
      lastFloor: target,
      ground: camera.climb?.line ?? camera.site.floor,
    })
    let shift
    scene.paint(camera, 0, (_, point) => {
      shift = point.y - 160
    })
    if (!camera.climb || shift === offset) break
    offset = shift
  }
  return scene.image
}
