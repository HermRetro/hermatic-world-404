import { walkScene, routes } from './walk-scene.mjs'
import { startWalk } from './walking.mjs'

// Suggest a patch using this game's own units. A pick on the walking
// map moves the nearest control point by the distance to the ground.
function patchAt(item, pixel, view) {
  if (view.frame.ascent) return
  const { x, y } = pixel ?? item
  if (item.hasGrid && item.bounds) {
    const col = Math.floor((x - item.bounds.left) / 16)
    const row = Math.floor((y - item.bounds.top) / 16)
    if (col >= 0 && col < 40 && row >= 0 && row < 20) return { tiles: [[col, row, '#']] }
  }
  if (item.kind === 'point' && pixel) return { y }
  const site = routes?.districts.get(view.frame.walk)
  if (
    site?.heights &&
    (item.kind === 'terrain' || item.id === view.id) &&
    !item.id.includes('/trail-')
  ) {
    const i = Math.max(1, Math.min(site.heights.length - 2, Math.round((x - site.left) / 160)))
    const delta = pixel ? y - site.floor.surface(x) : 0
    return { heights: [[i, Math.round(site.heights[i] + delta)]] }
  }
}

// Load the older road renderer and its separate DOM only on first use.
// No game page or local save slot is opened by the walking map.
function roadBridge() {
  let page, ready
  function open() {
    if (ready) return ready
    page = document.createElement('iframe')
    page.width = 640
    page.height = 320
    page.tabIndex = -1
    page.setAttribute('aria-hidden', 'true')
    page.style.cssText = 'position:fixed;left:-3000px;top:0;visibility:hidden;pointer-events:none'
    ready = new Promise((resolve, reject) => {
      page.onload = () => {
        const bridge = page.contentWindow.studio
        if (bridge) resolve(bridge)
        else reject(Error('The road renderer did not start'))
      }
      page.onerror = () => reject(Error('Could not load the road renderer'))
    })
    page.src = '/404.html'
    document.body.append(page)
    return ready
  }
  return { open, dispose: () => page?.remove() }
}
export function connect() {
  const roads = roadBridge()
  return {
    size: [640, 320],
    ownsAudio: true,
    patchAt,
    canPlay: () => true,
    pan(c, view) {
      if (!view.frame.walk || view.frame.ascent) return
      const { path } = routes.districts.get(view.frame.walk)
      const site = routes.districtAt(path, c.x)
      if (site.id !== view.frame.walk) return 'walk/' + site.id
    },
    explore(camera, view, time) {
      const { x, y, hour } = camera
      const frame = { ...view.frame, x, y, local: true, panorama: false }
      if (frame.walk) return walkScene(frame, hour, time)
      return roads.open().then((bridge) => bridge.draw(frame, hour))
    },
    async start(camera, view, settings) {
      if (view.frame.walk) return startWalk(camera, view.frame, settings)
      return (await roads.open()).play({ ...view.frame, id: view.id }, camera, settings)
    },
    dispose: roads.dispose,
  }
}
