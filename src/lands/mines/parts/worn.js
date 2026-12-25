import { emit } from '../../../lighting/lights.js'
import { face } from '../look/face.js'

// The two faces in the rock. They only are there: what they hear and say again belongs to the puzzles.
const kind = {
  layer: -6,
  light: (it) => ({ x: it.x, y: it.y - it.h / 2, radius: it.h * 0.7 }),
  paint(it, b, w) {
    // Its lower half moves by one pixel, about as often as somebody asleep breathes.
    const breath = w.reduced ? 0 : Math.round(0.5 + 0.5 * Math.sin(w.time * 0.9))
    const lip = Math.round(it.h * 0.79)
    const { ctx } = b
    const part = (from, to, down) => {
      ctx.save()
      ctx.beginPath()
      ctx.rect(it.x - it.w, it.y - it.h + from, 2 * it.w, to - from)
      ctx.clip()
      it.face(ctx, it.x, it.y + down)
      ctx.restore()
    }
    part(0, lip, 0)
    part(lip, it.h + 2, breath)
    emit(ctx, it.x - it.w * 0.2, it.y - it.h * 0.62, it.h * 0.85, 0x8d86c8, 0.5)
  },
}

const [wide, tall] = [104, 82]
/** The Old Mouth. It has far too many grooves in its lip. */
export const old = (options) => ({ kind, face: face(wide, tall, 13), w: wide, h: tall, ...options })
/** The one that says everything twice, two seconds later. */
export const second = (options) => ({ kind, face: face(108, 142, 2), w: 108, h: 142, ...options })
