import { tall, wide } from '../game/notes.js'
import { closestPin } from '../lands/pins.js'

// Positions stay in drawing pixels through a resize, a rotated phone and a
// change of pixel density.
function point(cv, e, w = cv.width, h = cv.height) {
  const box = cv.getBoundingClientRect()
  return {
    x: ((e.clientX - box.left) * w) / box.width,
    y: ((e.clientY - box.top) * h) / box.height,
  }
}

const ways = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }

export function pencil(cv, book, painted) {
  let pointer = null
  let keyboard = false
  function draw() {
    book.pen.draw(cv.getContext('2d'), 0, 0, 4, keyboard)
    painted()
  }
  function mark(e, start = false) {
    const p = point(cv, e, wide, tall)
    const pen = book.pen
    if (start) pen.start(Math.floor(p.x), Math.floor(p.y))
    else pen.move(Math.floor(p.x), Math.floor(p.y))
  }
  cv.onpointerdown = (e) => {
    if (pointer != null || e.button !== 0) return
    e.preventDefault()
    cv.focus({ preventScroll: true })
    cv.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    keyboard = false
    mark(e, true)
    draw()
  }
  cv.onpointermove = (e) => {
    if (pointer !== e.pointerId) return
    for (const sample of e.getCoalescedEvents?.() ?? []) mark(sample)
    mark(e)
    draw()
  }
  cv.onpointerup =
    cv.onpointercancel =
    cv.onlostpointercapture =
      (e) => {
        if (pointer !== e.pointerId) return
        if (e.type === 'pointerup') mark(e)
        pointer = null
        book.pen.stop()
        draw()
      }
  cv.onfocus = () => {
    keyboard = true
    draw()
  }
  cv.onblur = () => {
    keyboard = false
    book.pen.stop()
    draw()
  }
  cv.onkeydown = (e) => {
    const pen = book.pen
    const way = ways[e.code]
    keyboard = true
    if (way) pen.move(pen.x + way[0], pen.y + way[1])
    else if (e.code === 'Space') pen.start()
    else if (e.code === 'Enter') {
      if (!e.repeat) pen.down ? pen.stop() : pen.start()
    } else if (e.code === 'Backspace' || ((e.metaKey || e.ctrlKey) && e.code === 'KeyZ')) pen.undo()
    else return
    e.preventDefault()
    e.stopPropagation()
    draw()
  }
  cv.onkeyup = (e) => {
    if (e.code !== 'Space') return
    book.pen.stop()
    draw()
  }
  return draw
}

// Tap a drawing to select it. While placing a pin, tapping centres that
// place under the crosshair. Dragging always moves the map.
export function pinMap(cv, tools, book, select, location) {
  const fingers = new Map()
  let tap = null
  let apart = 0
  /** @param {{x:number,y:number}[]} two */
  const gap = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y)

  function draw() {
    if (!cv.clientWidth || !cv.clientHeight) return
    const scale = cv.clientWidth > 720 ? 2 : 1
    const w = Math.round(cv.clientWidth / scale)
    const h = Math.round(cv.clientHeight / scale)
    if (cv.width !== w || cv.height !== h) Object.assign(cv, { width: w, height: h })
    cv.pins = book.drawMap(cv, Math.ceil((tools.clientWidth + 8) / scale))
    if (book.placing) location()
  }

  cv.onpointerdown = (e) => {
    if (e.button !== 0) return
    cv.setPointerCapture(e.pointerId)
    const p = point(cv, e)
    tap = fingers.size ? null : p
    fingers.set(e.pointerId, p)
    if (fingers.size === 2) apart = gap([...fingers.values()])
  }
  cv.onpointermove = (e) => {
    const last = fingers.get(e.pointerId)
    if (!last) return
    const p = point(cv, e)
    if (tap && gap([p, tap]) < 4) return
    fingers.set(e.pointerId, p)
    tap = null
    if (fingers.size === 1) book.pan(last.x - p.x, last.y - p.y)
    if (fingers.size === 2) {
      const width = gap([...fingers.values()])
      if (width > apart * 1.35 || width < apart / 1.35) {
        book.zoom(width - apart)
        apart = width
      }
    }
    draw()
  }
  cv.onpointercancel = cv.onlostpointercapture = (e) => {
    fingers.delete(e.pointerId)
    tap = null
  }
  cv.onpointerup = (e) => {
    if (!fingers.delete(e.pointerId) || !tap) return
    const { x, y } = tap
    tap = null
    if (book.placing) {
      book.pan(x - cv.width / 2, y - cv.height / 2)
      draw()
    } else {
      const id = closestPin(cv.pins, x, y - 4, 20)
      if (id) select(id)
    }
  }
  cv.onwheel = (e) => {
    e.preventDefault()
    book.zoom(-e.deltaY)
    draw()
  }
  cv.onkeydown = (e) => {
    const dir = ways[e.code]
    if (dir) {
      if (!book.placing && dir[0]) return
      const n = e.shiftKey ? 32 : 6
      book.pan(n * dir[0], n * dir[1])
    } else if (e.key === '+' || e.key === '=') book.zoom(1)
    else if (e.key === '-') book.zoom(-1)
    else if (e.code === 'Home') book.focus(false)
    else return
    e.preventDefault()
    e.stopPropagation()
    draw()
  }
  return draw
}
