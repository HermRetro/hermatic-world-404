import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'

// What the way back of the country runs on: rollers between two irons, a string over them, and small lamps.
// All of it stands still, and she is carried past.
const step = 240

export function rollers(b, land, middle, y, phi, still) {
  const { d } = b
  const first = Math.ceil((middle - 420 - land.left) / step)
  const last = Math.floor((middle + 420 - land.left) / step)
  // The canvas the pieces lie on.
  const from = Math.max(land.left - 180, middle - 420)
  const to = Math.min(land.right + 90, middle + 420)
  for (const [v, tone] of [
    [5, '#5c344a'],
    [6, '#a08090'],
    [7, '#5c344a'],
  ])
    d(tone, from, y + v + 8, to - from, 1)
  for (let n = first; n <= last; n++) {
    const x = land.left + n * step + 40
    if (x < land.left - 100 || x > land.right + 60) continue
    // An iron from the frame of the train down to the roller.
    d(ink, x - 4, y - 190, 8, 260)
    d('#303a63', x - 3, y - 190, 6, 260)
    d('#4d5a86', x - 3, y - 190, 1, 260)
    for (let v = -180; v < 60; v += 34) d('#8993ae', x - 1, y + v, 2, 2)
    b.disk(ink, x, y + 24, 12)
    b.disk('#7c4650', x, y + 24, 10)
    b.disk('#a85c50', x, y + 24, 6)
    const turn = still ? n : phi / 11 + n
    for (const a of [0, 2.1, 4.2])
      d(
        ink,
        Math.round(x + 7 * Math.cos(turn + a)) - 1,
        Math.round(y + 24 + 7 * Math.sin(turn + a)) - 1,
        3,
        3,
      )
    // A lamp on a short arm.
    const [u, v] = [x + 15, y - 108]
    d(ink, x + 3, v - 8, 14, 3)
    d(ink, u - 4, v - 6, 9, 11)
    d('#ed965b', u - 3, v - 4, 7, 8)
    d('#fff3bb', u - 1, v - 3, 3, 5)
    emit(b.ctx, u, v, 90, 0xff9a51, 0.8 * b.ctx.globalAlpha)
    // A string with knots goes from iron to iron: whoever is lost down here can follow it.
    for (let w = 0; w < step; w += 2) {
      const k = w / step
      d('#b0564e', x + w, Math.round(y - 78 + 64 * k * (1 - k)), 2, 1)
    }
    for (const w of [60, 120, 180]) {
      const k = w / step
      d('#ff8a6d', x + w - 1, Math.round(y - 79 + 64 * k * (1 - k)), 3, 3)
    }
  }
}
