import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { beaten, gear, meshed } from '../look/gear.js'

// The lowest wheel of the clock. It stands half in the floor and fills the way from the ground to the roof, and
// whoever walks into its spokes is only pushed out again. While `when` is on it stands, and a gap lies open.
const R = Math.round
const radius = 128
const teeth = 32
const small = 32
const reach = radius + 12
const up = 64
const show = gear({
  r: radius,
  teeth,
  arms: 8,
  tones: { body: '#8a4d45', shade: '#5c344a', rim: '#ffcc87' },
})
const pinion = gear({ r: small, teeth: small / 4, tones: { body: '#6f86a8', shade: '#3c5072', rim: '#e4f1ea', hole: '#1c2640' } }) // prettier-ignore

// The pinion lies to the left, low over the water.
const angle = Math.PI - 0.32
const far = radius + small + 9
const [px, py] = [far * Math.cos(angle), far * Math.sin(angle)].map(R)
const phase = meshed({ teeth, phase: 0 }, small / 4, angle)

const axle = still(60, 60, ({ d, disk }) => {
  disk('#17101c', 30, 30, 27)
  disk('#a8624a', 30, 30, 25)
  disk('#d98a52', 29, 28, 21)
  disk('#a8624a', 30, 30, 17)
  disk('#17101c', 30, 30, 8)
  disk('#5c344a', 30, 30, 6)
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 4 + 0.2
    d('#17101c', 30 + 20 * Math.cos(a) - 1, 30 + 20 * Math.sin(a) - 1, 4, 4)
    d('#fff0c0', 30 + 20 * Math.cos(a) - 1, 30 + 20 * Math.sin(a) - 1, 2, 2)
  }
})

const kind = {
  always: true,
  layer: -4,
  start(it) {
    it.turned = 0
  },
  // Turning it is as good as a wall.
  box: (it, w) =>
    w.meets(it) ? null : { left: it.x - 108, right: it.x + 108, top: it.y - 184, bottom: it.y },
  step(it, w) {
    if (!w.meets(it)) it.turned = beaten(w)
  },
  light: (it) => ({ x: it.x, y: it.y - up, radius: 110 }),
  paint(it, b) {
    const { ctx } = b
    const { x, turned } = it
    const y = it.y - up
    // Half of it is in the floor, and there nobody sees it.
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - reach, y - reach, 2 * reach, up + reach)
    ctx.clip()
    show(ctx, x, y, -turned)
    axle(ctx, x, y + 30)
    ctx.restore()
    b.d('#17101c', x + px - 5, y + py, 10, 90)
    b.d('#3c5072', x + px - 4, y + py, 6, 90)
    pinion(ctx, x + px, y + py, phase + turned)
    emit(ctx, x, y - 20, 170, 0xffb35c, 0.8)
  },
}

/** It stands on the floor of the way it closes, its middle `up` pixels above that. */
export const lastWheel = (more) => ({ kind, w: 2 * reach, h: 2 * up, free: true, ...more })
