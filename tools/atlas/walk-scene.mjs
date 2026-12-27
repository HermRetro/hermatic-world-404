import { layoutFor } from '../../src/scene/layout.js'

// Vite also builds the camera on checkouts that predate the walking map.
const modules = import.meta.glob('../../src/explore/{routes,walk,view}.js', { eager: true })
export const routes = modules['../../src/explore/routes.js']
export const walking = modules['../../src/explore/walk.js']

export function renderer() {
  const { landscape } = modules['../../src/explore/view.js']
  const image = document.createElement('canvas')
  image.width = 640
  image.height = 320
  const view = landscape(image.getContext('2d'), layoutFor({ clientWidth: 640, clientHeight: 320 }))
  return { image, paint: view.paint }
}

let scene, camera
export function walkScene({ walk, x, y }, hour, time = 0) {
  if (!scene) {
    scene = renderer()
    camera = walking.wander()
    camera.started = true
  }
  camera.site = routes.districts.get(walk)
  camera.reduced = !time
  camera.warp++
  camera.time = time / walking.rate
  camera.night = hour >= 18 || hour < 6
  Object.assign(camera.hero, { x, y: y + 64, lastFloor: y + 64, ground: camera.site.floor })
  scene.paint(camera, 0, () => {})
  return scene.image
}
