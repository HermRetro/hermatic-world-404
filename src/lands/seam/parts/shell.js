import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { listener } from '../../kit/parts/tapes/listener.js'
import { ink } from '../look/tones.js'
import { floorOf, across } from './sides.js'

// A horn of a shell, grown into the passage to the Rim until nobody fits through. It hears what is played to it;
// for the right tune it pulls itself up into the rock as far as it can.
const R = Math.round
const tones = ['#5a3f6e', '#8d6a9c', '#c9a6d8', '#f1dcf2']
const box = { w: 26, h: 60 }

const horn = still(box.w + 12, box.h + 2, ({ d, disk }, w, h) => {
  // The mouth, wide and turned to where she comes from, then the coil in five turns, each smaller.
  const c = w / 2
  disk(ink, c + 2, h - 17, 17, 17)
  disk(tones[1], c + 2, h - 17, 16, 16)
  disk(tones[3], c + 6, h - 17, 11, 13)
  disk(tones[0], c + 7, h - 16, 8, 10)
  disk('#2a1c3e', c + 8, h - 15, 5, 7)
  for (const [u, v, r] of [
    [-3, 36, 12],
    [1, 46, 9],
    [-1, 54, 6],
    [1, 59, 4],
  ]) {
    disk(ink, c + u, h - v, r + 1, r * 0.8 + 1)
    disk(tones[1], c + u, h - v, r, r * 0.8)
    disk(tones[2], c + u - 2, h - v - 1, r * 0.7, r * 0.5)
    d(tones[3], c + u - r * 0.5, h - v - r * 0.5, r * 0.8, 1)
  }
  // Its ribs.
  for (let n = 0; n < 7; n++) d(tones[2], c - 13 + n * 2, h - 26 + ((n * 3) % 5), 1, 16 - n)
  for (let n = 0; n < 5; n++) d(tones[0], c - 12 + n * 3, h - 22 + n, 1, 14)
})

const made = listener({ tune: 'amethyst', look: 'shell', sets: 'rim' })
const kind = {
  ...made.kind,
  layer: 1,
  step(it, w, dt) {
    if (!it.goal && w.on(it.land, 'rim')) it.open = it.goal = 1
    made.kind.step(it, w, dt)
  },
  mark: (it) => (it.open < 0.94 ? 'left' : null),
  box(it) {
    if (it.open > 0.94) return null
    return { left: it.x - 9, right: it.x + 9, top: it.y - it.h, bottom: it.y - R((it.h - 6) * it.open) }
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const { ctx } = b
    const up = R(it.open * (it.h - 8))
    const no = it.no > 0 && !w.reduced ? R(1.5 * Math.sin(it.no * 30)) : 0
    // While it hears music it breathes a little.
    const breath = it.nod ? 1 : 0
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 24, it.roof, 48, y - it.roof)
    ctx.clip()
    horn(ctx, x + no, y - up + breath)
    ctx.restore()
    if (w.time - it.sung < 1.4 || it.open > 0) emit(ctx, x + 6, y - 16 - up, 34, 0xc9a6d8, 0.7)
  },
  start(it, w) {
    made.kind.start(it, w)
    it.roof = floorOf(1)
    // Under the roof of its own column.
    while (it.roof < it.y - 20 && w.plane.filled(across(161), it.roof, it.roof + 1)) it.roof += 1
  },
}
export const shell = (options) => ({ ...made, kind, w: 18, h: 48, ...options })
