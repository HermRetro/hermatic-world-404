import { emit } from '../../../lighting/lights.js'

// The shadow of a ladder. There is no ladder. While the Miner's Sun burns it lies in the light beside the shelf
// that nobody can see from the trestle, and it bears whoever believes in it.
const R = Math.round
const [rail, rung, dark] = [6, 8, '#0a0b1a']

const kind = {
  layer: -3,
  rope: (it, w) => (w.meets(it) ? [R(it.x), R(it.y) - it.h, R(it.y)] : null),
  paint(it, b, w) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    const { ctx } = b
    ctx.save()
    // The light it lies in: a pale strip, with grains of dust that sink.
    ctx.globalAlpha = 0.16
    for (let n = 0; n < 4; n++) b.d('#ffcc87', x - 17 + n * 3, y - it.h, 34 - n * 6, it.h)
    ctx.globalAlpha = 0.82
    for (const side of [-1, 1]) b.d(dark, x + side * rail - 1, y - it.h, 2, it.h)
    for (let v = 5; v < it.h; v += rung) b.d(dark, x - rail, y - v, 2 * rail, 2)
    ctx.globalAlpha = 0.8
    for (let n = 0; n < 9; n++) {
      const fall = w.reduced ? 0 : w.time * (4 + (n % 3) * 2)
      const v = (n * 37 + fall) % it.h
      b.d('#ffe2a0', x - 15 + ((n * 11) % 30), y - it.h + v, 1, 1)
    }
    ctx.restore()
    for (const v of [30, it.h / 2, it.h - 30]) emit(ctx, x, y - v, 46, 0xffcc87, 0.35)
  },
}

/** `tall` in squares, `when` the light burns that throws it. */
export const noLadder = ({ tall, ...options }) => ({ kind, w: 14, h: tall * 16, free: true, ...options })
