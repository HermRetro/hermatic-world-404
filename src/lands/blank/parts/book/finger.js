// A finger or the mouse on the open leaf. The first square it touches is filled or cleared, and wherever it is
// drawn on to, the same is done. What it touched waits in a list for the rules, which know nothing of the page.
import { tall, wide } from './leaves.js'

// The leaf was painted here last, in pixels of the picture; `desk.lies` is written by paint.js.
function squareAt({ lies }, canvas, e) {
  if (!lies) return null
  const box = canvas.getBoundingClientRect()
  const x = ((e.clientX - box.left) * canvas.width) / box.width - lies.x
  const y = ((e.clientY - box.top) * canvas.height) / box.height - lies.y
  const [u, v] = [Math.floor(x / lies.cell), Math.floor(y / lies.cell)]
  if (u >= 0 && u < lies.seen && v >= 0 && v < tall) return { u: lies.from + u, v }
  // The turned corner, below the last square and a little beyond it.
  return u >= lies.seen - 1 && u <= lies.seen + 1 && v >= tall - 1 && v <= tall + 1
    ? { u: wide, v: tall - 1 }
    : null
}

/** Listens until the function it gives back is called. Where there is no page there are no fingers. */
export function touched(desk) {
  const canvas = globalThis.document?.querySelector?.('#game')
  desk.touches = []
  if (!canvas?.addEventListener) return () => {}
  let finger = null
  const tell = (e, begins) => {
    const square = squareAt(desk, canvas, e)
    if (square) desk.touches.push({ ...square, begins })
    return !!square
  }
  const heard = {
    pointerdown(e) {
      if (finger !== null || e.button || !tell(e, true)) return
      finger = e.pointerId
      canvas.setPointerCapture?.(finger)
    },
    pointermove(e) {
      if (e.pointerId === finger) tell(e, false)
    },
    pointerup(e) {
      if (e.pointerId !== finger) return
      finger = null
      desk.touches.push({ lifts: true })
    },
  }
  heard.pointercancel = heard.pointerup
  for (const name in heard) canvas.addEventListener(name, heard[name])
  return () => {
    for (const name in heard) canvas.removeEventListener(name, heard[name])
  }
}
