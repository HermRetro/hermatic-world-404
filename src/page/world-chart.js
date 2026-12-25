import { landNamed } from '../lands/places.js'
import { pack } from '../stream/library.js'
import { $ } from './elements.js'

const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

/** Whether there is more to show than the old road. */
export const wandered = (g) => !!g.wild?.seen.size && !!pack('lands')

/** The map of everywhere. Drag it or use the arrow keys, and roll to look closer. */
export function worldChart(g) {
  const cv = $('#chart')
  const { x, y } = g.room ? { x: g.room.outside, y: g.room.altitude } : g.hero
  const look = { x, y, zoom: 2 }
  const draw = () => pack('lands').worldMap(g, cv, look)
  const move = (dx, dy) => {
    look.x -= (dx * 16) / look.zoom
    look.y -= (dy * 16) / look.zoom
    draw()
  }
  cv.width = 720
  cv.height = 340
  let from = null
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId)
    from = [e.clientX, e.clientY]
  }
  cv.onpointermove = (e) => {
    if (!from) return
    const scale = cv.width / cv.clientWidth
    move((e.clientX - from[0]) * scale, (e.clientY - from[1]) * scale)
    from = [e.clientX, e.clientY]
  }
  cv.onpointerup = cv.onpointercancel = () => {
    from = null
  }
  cv.onwheel = (e) => {
    e.preventDefault()
    look.zoom = Math.max(1, Math.min(4, look.zoom + (e.deltaY < 0 ? 1 : -1)))
    draw()
  }
  $('#journal').onkeydown = (e) => {
    const step = steps[e.code]
    if (!step || !cv.classList.contains('world')) return
    e.preventDefault()
    move(-step[0] * 60, -step[1] * 60)
  }
  draw()
  cv.setAttribute('aria-label', 'Map of everywhere she has been')
  const room = g.land && g.wild.lands.get(g.land) && g.wild.room(g.hero)
  const name = room && room.land.def.rooms.find((r) => r.at[0] === room.i && r.at[1] === room.j)?.name
  return [landNamed(g.land)?.name, name].filter(Boolean).join(' · ')
}
