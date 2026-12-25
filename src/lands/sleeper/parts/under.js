import { ink } from '../../../art/brush.js'
import { lineOf } from '../line.js'
import { bellies, from as inside } from './bellies.js'
import { dozing } from './dozing.js'

// What the carriages stand on. The wheels rest on the rail and turn with it: it is the rail that moves.
const size = 16
const radius = 15

function wheel(b, x, y, turn) {
  b.disk(ink, x, y, radius)
  b.disk('#4d5a86', x, y, radius - 1)
  b.disk('#1d2547', x, y, radius - 4)
  for (let n = 0; n < 4; n++) {
    const a = turn + (n * Math.PI) / 2
    b.line('#4d5a86', x, y, Math.round(x + 10 * Math.cos(a)), Math.round(y + 10 * Math.sin(a)), 2)
  }
  b.disk('#c57351', x, y, 3)
  b.d('#ffcc87', x - 1, y - 2, 2, 1)
}

function bogie(b, x, floor, phi, still) {
  const y = floor + 2 * size
  const turn = still ? 0.4 : -phi / radius
  for (const u of [-34, 34]) wheel(b, x + u, y - radius, turn + u)
  b.d(ink, x - 40, y - 25, 80, 10)
  b.d('#303a63', x - 39, y - 24, 78, 8)
  b.d('#8993ae', x - 39, y - 24, 78, 1)
  // Springs.
  for (const u of [-6, 0, 6]) b.d('#c57351', x + u - 1, y - 32, 3, 8)
  b.d(ink, x - 12, y - 34, 24, 3)
}

// Iron steps to climb back up by: each hangs from the frame on two straps.
const steps = [134, 158, 161, 197, 201]

const kind = {
  always: true,
  layer: -5,
  paint(it, b, w, t) {
    const { land } = it
    const { ctx } = b
    const middle = Math.round(-ctx.getTransform().e + ctx.canvas.width / 2)
    const floor = land.top + 36 * size
    const { phi } = lineOf(land)
    const far = ctx.canvas.width / 2 + 90
    for (let n = 0; n < 10; n++) {
      const left = land.left + n * 640
      for (const col of [6, 33]) {
        const x = left + col * size + 8
        if (Math.abs(x - middle) < far) bogie(b, x, floor, phi, w.reduced)
      }
      if (Math.abs(left + 320 - middle) > far + 200) continue
      bellies[n].flat(ctx, left + inside, floor)
      if (!dozing[n]) continue
      const [who, x, y] = dozing[n]
      who(b, left + inside + x, floor + y, { w, t })
    }
    for (const col of steps) {
      const x = land.left + col * size
      if (Math.abs(x - middle) > far) continue
      for (const u of [1, 13]) {
        b.d(ink, x + u - 1, floor - 18, 4, 18)
        b.d('#8993ae', x + u, floor - 18, 2, 18)
      }
    }
  },
}

export const under = (land) => ({
  kind,
  id: 'under',
  era: 'now',
  x: land[0] + 3200,
  y: land[1] + 38 * size,
  free: true,
  w: 6400,
  h: 40,
})
