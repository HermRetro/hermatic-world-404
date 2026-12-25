import { canvas } from '@hermretro/hermatic-engine/core/pixels'

// Her picture as it is shown. Where up and down change places she turns over: four drawings of a forward roll
// about the middle of her body, which stays where it is, so nothing jumps.
const side = 104
const cell = 2
const cells = side / cell
// The middle of her body in the cells of her picture; her soles are 17 below it.
const middle = { x: 26, y: 30 }
const beat = 0.0625
/** How far she leans forward in each drawing, and whether it is still the way she was before. */
const roll = [
  { lean: 0.55, before: true },
  { lean: 1.25, before: true },
  { lean: 1.25, before: false },
  { lean: 0.55, before: false },
]
const shown = new WeakMap()
const leaning = new WeakMap()

/** The picture of her on the screen, looking to the left and with her feet down, or null before the first. */
export const portraitOf = (h) => shown.get(h) ?? null

function leaned(image, n) {
  if (!leaning.has(image)) leaning.set(image, [])
  const made = leaning.get(image)
  if (made[n]) return made[n]
  const { lean, before } = roll[n]
  const from = new Uint32Array(image.getContext('2d').getImageData(0, 0, side, side).data.buffer)
  made[n] = canvas(side, side)
  const ctx = made[n].getContext('2d')
  const [cos, sin] = [Math.cos(lean), Math.sin(lean)]
  for (let j = 0; j < cells; j++)
    for (let i = 0; i < cells; i++) {
      const x = i - middle.x
      const y = (j - middle.y) * (before ? -1 : 1)
      const u = Math.round(x * cos - y * sin) + middle.x
      const v = Math.round(x * sin + y * cos) + middle.y
      if (u < 0 || v < 0 || u >= cells || v >= cells) continue
      const color = from[v * cell * side + u * cell]
      if (!color) continue
      ctx.fillStyle = color & 0xff ? '#fff' : '#000'
      ctx.fillRect(i * cell, j * cell, cell, cell)
    }
  return made[n]
}

/** Keeps her picture; call it with the one that is about to be shown. */
export function portraits() {
  let turned = null
  let at = Infinity
  let last = null
  let old = null
  return (h, image, dt, still) => {
    if (turned !== null && turned !== !!h.turned && !h.ride && !still) {
      at = 0
      old = last
    } else at += dt
    turned = !!h.turned
    last = image
    const n = Math.floor(at / beat)
    const now = n < roll.length ? leaned(roll[n].before ? old : image, n) : image
    shown.set(h, now)
    return now
  }
}
