import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { stones, title } from '../scene/title.js'
import { bodyAt, sunsetHour } from '../nature/sun.js'
import { chance, plan, size } from './squares.js'
import { stone } from './stone.js'

const R = Math.round
const turn = 1.15

// What can be seen before the game itself is there: squared paper, the stones of the 404 falling into
// place, the ring of a sun that closes as far as the game has arrived, and one idea for the land after
// the other.
export function draft(layout, calm) {
  const { W, H, phone } = layout
  const sun = bodyAt(sunsetHour, layout)
  const picture = title(layout)
  const blocks = stones(layout).map((one, n) => ({
    ...one,
    at: calm ? 0 : one.k * 0.13 + (8 - one.j) * 0.06 + chance(n) * 0.1,
  }))
  // One comes later than all the others, and will not stay.
  const last = stone(layout)
  const late = Math.max(...blocks.map(({ at }) => at)) + 0.5
  const landed = late + 0.36
  const cols = Math.ceil(W / size)
  const middle = Math.floor(cols / 2)
  // How many squares high the land stands in every column, and how high it wants to.
  const heights = new Array(cols).fill(calm ? 5 : 0)
  const wait = new Array(cols).fill(0)
  let aim = heights.slice()
  // Whatever an idea wants to put on the land: a column each, and how far it has grown.
  let sketches = []
  let round = 0,
    next = 0.15,
    drawn = 0,
    settled = false

  function idea(n) {
    const base = phone ? 6 : 4.6
    return heights.map((_, c) => {
      const wave = 2.1 * Math.sin(c * 0.29 + n * 2.3) + 1.7 * Math.sin(c * 0.12 + n * 4.1)
      return Math.max(2, Math.min(phone ? 11 : 8, R(base + wave + (chance(c + n * 131) - 0.5) * 1.8)))
    })
  }
  function dreams(n) {
    const list = []
    for (let c = 1; c < cols - 1; c++) {
      if (chance(c * 7 + n * 57) < 0.76 || list.at(-1)?.c === c - 1) continue
      const kind = chance(c * 13 + n * 31)
      list.push({ c, grown: 0, tall: R(26 + kind * 40), house: kind > 0.7 })
    }
    return list
  }
  // Every change runs outwards from one column like a ring in water.
  function ripple(to, from) {
    aim = to
    for (let c = 0; c < cols; c++) wait[c] = Math.abs(c - from) * 0.024
  }

  return {
    sun,
    landed,
    stone: last,
    get settled() {
      return settled
    },
    /** The land as it will be. From now on there are no other ideas. */
    settle(floor, from) {
      settled = true
      ripple(
        heights.map((_, c) => Math.max(1, R((H - floor(c * size + size / 2)) / size))),
        Math.floor(from / size),
      )
    },
    step(t, dt, share) {
      drawn += (share - drawn) * (1 - Math.exp(-dt * 5))
      if (share === 1 && drawn > 0.985) drawn = 1
      if (calm) {
        if (settled) for (let c = 0; c < cols; c++) heights[c] = aim[c]
        return
      }
      if (!settled && t > next) {
        ripple(idea(round), R(middle + (chance(round) - 0.5) * cols * 0.7))
        sketches = [
          ...sketches.filter((one) => one.grown > 0).map((one) => ({ ...one, gone: true })),
          ...dreams(round),
        ]
        round++
        next = t + turn
      }
      for (const one of sketches) {
        const ready = !one.gone && !settled && heights[one.c] === aim[one.c] && wait[one.c] <= 0
        one.grown = Math.max(0, Math.min(1, one.grown + (ready ? dt : -dt) * 5))
      }
      for (let c = 0; c < cols; c++) {
        wait[c] -= dt
        while (wait[c] <= 0 && heights[c] !== aim[c]) {
          heights[c] += Math.sign(aim[c] - heights[c])
          wait[c] += 0.045
        }
      }
    },
    get closed() {
      return drawn === 1
    },
    /** Squared paper. */
    paper(ctx, t) {
      const dot = pixels(ctx)
      for (let y = H - size; y > 0; y -= size)
        for (let x = size; x < W; x += size) {
          const far = Math.hypot(x - W / 2, y - H / 2) / 520
          if (calm || t > far) dot(plan.dot, x, y)
        }
    },
    /** The squares of the land that nobody has built yet. */
    land(ctx, open) {
      const dot = pixels(ctx)
      for (let c = 0; c < cols; c++) {
        const x = c * size
        for (let r = 0; r < heights[c]; r++) {
          if (!open(c, r)) continue
          const y = H - (r + 1) * size
          dot(plan.land, x, y, size, size)
          dot(plan.line, x, y, size)
          dot(plan.line, x, y, 1, size)
        }
        const top = heights[c]
        if (!top || !open(c, top - 1)) continue
        dot(plan.edge, x, H - top * size, size + 1)
        const before = c ? heights[c - 1] : top
        const low = Math.min(before, top),
          high = Math.max(before, top)
        dot(plan.edge, x, H - high * size, 1, (high - low) * size)
      }
    },
    /** What might stand on it, in thin lines. */
    sketches(ctx) {
      ctx.strokeStyle = plan.idea
      ctx.lineWidth = 1
      for (const { c, grown, tall, house } of sketches) {
        const h = R(tall * grown)
        if (h < 6) continue
        const x = c * size + size / 2 + 0.5
        const foot = H - heights[c] * size + 0.5
        ctx.beginPath()
        if (house) {
          const wall = Math.min(h, 16)
          ctx.rect(x - 11, foot - wall, 22, wall)
          ctx.moveTo(x - 14, foot - wall)
          ctx.lineTo(x, foot - wall - h * 0.3)
          ctx.lineTo(x + 14, foot - wall)
        } else {
          ctx.moveTo(x, foot)
          ctx.lineTo(x, foot - h * 0.16)
          for (let j = 0; j < 3; j++) {
            const y = foot - h * (0.16 + j * 0.25)
            const w = h * (0.24 - j * 0.055)
            ctx.moveTo(x - w, y)
            ctx.lineTo(x, y - h * 0.34)
            ctx.lineTo(x + w, y)
            ctx.closePath()
          }
        }
        ctx.stroke()
      }
    },
    /** The ring closes with what has arrived. */
    ring(ctx, t) {
      const dot = pixels(ctx)
      const { x, y, r } = sun
      const steps = R(r * 6.4)
      for (let i = 0; i < steps; i++) {
        const u = i / steps
        const a = u * 2 * Math.PI - Math.PI / 2
        const on = u <= drawn
        if (!on && i % 6 > 1) continue
        dot(on ? '#ffdb91' : plan.line, x + Math.cos(a) * r, y + Math.sin(a) * r)
      }
      if (drawn >= 1 || calm) return
      const a = drawn * 2 * Math.PI - Math.PI / 2
      const glint = Math.sin(t * 5) > 0 ? 3 : 2
      dot('#fff6d0', x + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, glint, glint)
    },
    title(ctx, t) {
      if (calm || t >= landed) {
        ctx.drawImage(picture, 0, 0)
        if (!calm) last.hold(ctx)
        return
      }
      for (const { x, y, w, h, at } of blocks) {
        const u = (t - at) / 0.3
        if (u < 0) continue
        // It falls, lands and gives a little.
        const lift = u < 1 ? (1 - u * u) * (y + h) : u < 1.2 ? -1 : 0
        ctx.drawImage(picture, x, y, w, h, x, R(y - lift), w, h)
      }
      const u = (t - late) / 0.3
      if (u >= 0) last.hold(ctx, 0, u < 1 ? (u * u - 1) * 150 : u < 1.2 ? 1 : 0)
    },
  }
}
