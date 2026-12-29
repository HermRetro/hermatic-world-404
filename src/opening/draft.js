import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { lerp } from '@hermretro/hermatic-engine/core/math'
import { gapOf, stones, title } from '../scene/title.js'
import { bodyAt, sunsetHour } from '../nature/sun.js'
import { chance, edge, paper, size } from './squares.js'
import { stone } from './stone.js'
import { dial } from './sun.js'
import { between } from './time.js'

const R = Math.round

function graph(W, H) {
  const sheet = canvas(W, H)
  const dot = pixels(sheet.getContext('2d'))
  dot(paper, 0, 0, W, H)
  for (let x = 0; x < W; x += size) dot(x % 64 ? '#34478910' : '#4765be17', x, 0, 1, H)
  for (let y = H; y >= 0; y -= size) {
    dot((H - y) % 64 ? '#34478910' : '#4765be17', 0, y, W)
    for (let x = 0; x < W; x += size) {
      if (x % 64 === 0 && (H - y) % 64 === 0) {
        dot('#2d427e', x - 1, y, 3)
        dot('#2d427e', x, y - 1, 1, 3)
      }
      dot('#455d9c', x, y)
    }
  }
  return sheet
}

function pine(dot, x, y, height) {
  dot('#557acb', x, y - height * 0.18, 1, height * 0.18)
  for (let j = 0; j < 3; j++) {
    const foot = y - height * (0.15 + 0.226 * j)
    const w = height * (0.227 - 0.058 * j)
    dot('#496bc1', x - w, foot, 2 * w + 1)
    for (let i = 1; i <= height * 0.4; i++) {
      const dx = w * (1 - i / (height * 0.4))
      dot('#496bc1', x - dx, foot - i)
      dot('#496bc1', x + dx, foot - i)
    }
  }
}

// The first hills grow from the middle outwards. If the download takes longer,
// let the pencil keep moving until we know the real line of the shore.
function hills(ctx, t, waiting, floor, calm) {
  const { width, height } = ctx.canvas
  const dot = pixels(ctx)
  let before = height
  for (let x = 0; x < width; x += size) {
    const i = x / size
    const mid = x + size / 2
    const noise = chance(i + 61)
    const age = t - Math.abs(mid - width / 2) / Math.max(480, width / 1.2)
    const rise = 5 + 2 * Math.sin(i * 0.43 + waiting) + Math.cos(i * 0.19 - waiting)
    const sketch = R(rise + 1.25 * noise)
    const real = floor ? R((height - floor(mid)) / size) : sketch
    const count = R(lerp(sketch, real, between(t, 1.17 + noise * 0.23, 1.97 + noise * 0.14)))
    const rows = calm ? 5 : R(count * between(age, 0, 0.33 + noise * 0.13))
    const y = height - rows * size
    if (rows > 0) {
      dot('#14214e', x, y, size, height - y)
      dot('#2b4484', x, y, 1, height - y)
      for (let j = y; j < height; j += size) dot('#253d79', x, j, size)
      dot(!calm && age < 0.44 ? '#95ddff' : edge, x, y, size + 1)
      dot(edge, x, Math.min(y, before), 1, Math.abs(y - before) + 1)
      if (!calm && [2, 4, 7, 11, 12, 24, 29, 31, 34].includes(i % 36)) {
        const h = (23 + noise * 42) * between(age, 0.39, 0.72) * (1 - between(t, 1.79, 2.4))
        if (h > 4) pine(dot, mid, y, h)
      }
    }
    before = y
  }
}

// Everything on this sheet can be drawn before the game arrives.
export function draft(layout, calm) {
  const { W, H } = layout
  const grid = graph(W, H)
  const sun = bodyAt(sunsetHour, layout)
  const picture = title(layout, true)
  const blocks = stones(layout).map((one, i) => ({
    ...one,
    at: one.k * 0.14 + (8 - one.j) * 0.068 + chance(i) * 0.11,
  }))
  const pieces = [...blocks, { ...gapOf(layout), at: 1.04 }]
  return {
    sun,
    stone: stone(layout, picture),
    paper(ctx, t, progress, waiting, floor) {
      ctx.drawImage(grid, 0, 0)
      dial(ctx, sun, t, progress, calm)
      hills(ctx, t, waiting, floor, calm)
    },
    title(ctx, t) {
      if (calm || t >= 1.53) return ctx.drawImage(picture, 0, 0)
      const dot = pixels(ctx)
      for (const [i, { x, y, w, h, at }] of pieces.entries()) {
        const u = (t - at) / 0.38
        if (u < 0) continue
        const lift =
          u < 1 ? (1 - u * u) * (y + h + 3) : 2 * Math.sin(Math.PI * Math.min(1, (u - 1) / 0.28))
        const top = R(y - lift)
        if (u > 0.35 && u < 1 && i % 3 === 0) dot('#ffb04d42', x + 3, top - 9, 2, 10)
        if (u > 1 && u < 1.24 && i % 4 === 0) {
          dot('#fff0c9', x + 1, y + h - 1, 5)
          dot('#fff0c9', x + 3, y + h - 3, 1, 5)
        }
        ctx.drawImage(picture, x, y, w, h, x, top, w, h)
      }
    },
  }
}
