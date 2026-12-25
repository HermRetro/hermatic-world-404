import { pack } from '../stream/library.js'
import { $ } from './elements.js'

// The map of everywhere. A finger or the arrow keys move it; two fingers, the wheel, plus and minus look
// closer or farther. Home goes back to her.
const steps = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }
// Pixels of the map for one square, from the whole world on a phone to a single room.
const zooms = [1 / 6, 1 / 3, 1, 2, 3, 4]
const closest = zooms.length - 1
const square = 16

/** Whether there is more to show than the old road. */
export const wandered = (g) => [...(g.wild?.seen ?? [])].some((key) => !key.includes('@'))

const look = { x: 0, y: 0, zoom: zooms[3] }
let step = 3
let game = null
// The place she is at stands under the heading until the map is moved.
let moved = false

function draw() {
  const { worldMap, placeAt } = pack('satchel')
  const cv = $('#chart')
  cv.pins = worldMap(game, cv, look)
  if (moved) $('#location').textContent = placeAt(game, look.x, look.y)
}

function move(dx, dy) {
  look.x -= (dx * square) / look.zoom
  look.y -= (dy * square) / look.zoom
  moved = true
  draw()
}

// Whatever lies under `u`, `v` stays there.
function zoom(to, u = 0, v = 0) {
  const next = Math.max(0, Math.min(closest, to))
  if (next === step) return
  look.x += u * square * (1 / look.zoom - 1 / zooms[next])
  look.y += v * square * (1 / look.zoom - 1 / zooms[next])
  step = next
  look.zoom = zooms[step]
  $('#nearer').disabled = step === closest
  $('#farther').disabled = !step
  draw()
}

function home() {
  Object.assign(look, pack('satchel').herPlace(game))
  moved = true
  draw()
}

// A pixel of the map is a pixel of the page, or two on a very large screen.
function fit(cv) {
  const unit = cv.clientHeight > 600 ? 2 : 1
  cv.width = Math.round(cv.clientWidth / unit) || cv.width
  cv.height = Math.round(cv.clientHeight / unit) || cv.height
}

/** Where a pointer is, counted in pixels of the map from its middle. */
function from(cv, e) {
  const box = cv.getBoundingClientRect()
  const scale = cv.width / box.width
  return [(e.clientX - box.left) * scale - cv.width / 2, (e.clientY - box.top) * scale - cv.height / 2]
}

function fingers(cv) {
  const down = new Map()
  let apart = 0
  /** @param {number[][]} two */
  const gap = ([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1])
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId)
    down.set(e.pointerId, from(cv, e))
    if (down.size === 2) apart = gap([...down.values()])
  }
  cv.onpointermove = (e) => {
    const last = down.get(e.pointerId)
    if (!last) return
    const now = from(cv, e)
    down.set(e.pointerId, now)
    if (down.size === 1) return move(now[0] - last[0], now[1] - last[1])
    if (down.size > 2) return
    const [a, b] = down.values()
    const wide = gap([a, b])
    if (wide > apart * 1.35 || wide < apart / 1.35) {
      zoom(step + Math.sign(wide - apart), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
      apart = wide
    }
  }
  // After a flick a browser takes the next tap, on whatever button, for the end of its own scrolling.
  cv.ontouchstart = (e) => e.preventDefault()
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = (e) => void down.delete(e.pointerId)
  let rolled = 0
  cv.onwheel = (e) => {
    e.preventDefault()
    // A touchpad rolls in many small bits.
    rolled += e.deltaMode ? e.deltaY * 40 : e.deltaY
    if (Math.abs(rolled) < 40) return
    zoom(step - Math.sign(rolled), ...from(cv, e))
    rolled = 0
  }
}

/**
 * Moves the map with a key. True if the key was meant for it.
 * @param {{ code?: string, key?: string }} press
 */
export function chartKey({ code, key }) {
  if (steps[code]) move(steps[code][0] * 60, steps[code][1] * 60)
  else if (key === '+' || key === '=') zoom(step + 1)
  else if (key === '-') zoom(step - 1)
  else if (code === 'Home') home()
  else return false
  return true
}

/** Lays the map out around her. The desktop has a canvas of its own size for it, and no fingers. */
export function worldChart(g) {
  const cv = $('#chart')
  const { afresh, herPlace, placeAt } = pack('satchel')
  const { x, y } = herPlace(g)
  game = g
  Object.assign(look, { x, y })
  moved = false
  afresh()
  if (cv.isConnected) {
    fit(cv)
    fingers(cv)
  }
  $('#nearer').onclick = () => zoom(step + 1)
  $('#farther').onclick = () => zoom(step - 1)
  $('#here').onclick = home
  draw()
  return g.land ? placeAt(g, x, y) : ''
}

/** Draws it again where it lies: more of it has arrived, or the window has another shape. */
export function redrawChart() {
  fit($('#chart'))
  draw()
}
