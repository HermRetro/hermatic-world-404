import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { gapOf, title } from '../scene/title.js'
import { chance } from './squares.js'

const R = Math.round
// The last stone of the zero, in seconds after the sun's ring has closed: it works loose, falls out of the figure,
// comes down in the grass, hops once and lies still before she is there.
const loosens = 2.2,
  falls = 2.62,
  lands = 3.12,
  rests = 3.5
const side = 16

/** The stone that does not stay in the zero, for as long as it is on its way into the grass. */
export function stone(layout) {
  const { x, y, w, h } = gapOf(layout)
  const whole = title(layout, true)
  // By itself, larger where it comes nearer, on any of its sides.
  function show(ctx, u, v, size, turn) {
    ctx.save()
    ctx.translate(R(u), R(v))
    ctx.rotate((R(turn * 8) / 8) * 2 * Math.PI)
    ctx.fillStyle = '#1b1836'
    ctx.fillRect(-R(size / 2) - 1, -R(size / 2) - 1, R(size) + 2, R(size) + 2)
    ctx.drawImage(whole, x, y, w, h, -R(size / 2), -R(size / 2), R(size), R(size))
    ctx.restore()
  }
  /** In its place among the others, moved by so many pixels. */
  function hold(ctx, dx = 0, dy = 0) {
    if (dx || dy) ctx.drawImage(whole, x, y, w + 2, h, x + dx, R(y + dy), w + 2, h)
    else ctx.drawImage(whole, x - 2, y - 2, w + 5, h + 4, x - 2, y - 2, w + 5, h + 4)
  }
  function dust(ctx, at, floor, age) {
    if (age < 0 || age > 0.4) return
    const dot = pixels(ctx)
    for (let n = 0; n < 9; n++) {
      const way = (chance(n) - 0.5) * 2
      const up = 26 * age * (1 + chance(n + 9)) - 90 * age * age
      dot(n % 3 ? '#ffce81' : '#a45658', at + way * 60 * age, floor - 1 - Math.max(0, up), n % 2 ? 1 : 2)
    }
  }

  return {
    hold,
    /** @param {{ x: number, y: number, picture: HTMLCanvasElement }} block where it lies in the grass, and how */
    fall(ctx, b, block) {
      if (b < loosens) return hold(ctx)
      if (b < falls) {
        // It shakes, and with every time it stands out a little farther.
        const u = (b - loosens) / (falls - loosens)
        return hold(ctx, Math.floor(u * 6) % 2, u > 0.6 ? 1 : 0)
      }
      const floor = block.y - side / 2
      const way = Math.sign(block.x - x)
      const first = block.x - way * 26
      const u = clamp((b - falls) / (lands - falls), 0, 1)
      const v = clamp((b - lands) / (rests - lands), 0, 1)
      dust(ctx, first, block.y, b - lands)
      if (v === 1) return this.lie(ctx, block)
      const size = w + (side - w) * u
      const [u0, v0] = [x + w / 2, y + h / 2]
      const at = v ? first + way * 26 * v : u0 + (first - u0) * u
      const down = v ? floor - 44 * v * (1 - v) : v0 + (floor - v0) * u * u
      show(ctx, at, down, size, way * (u * 1.5 + v / 2))
    },
    /** As it lies in the game. */
    lie(ctx, { x, y, picture }) {
      ctx.drawImage(picture, x - picture.width / 2, y - picture.height + side)
    },
  }
}
