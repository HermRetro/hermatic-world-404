import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { between } from './time.js'

const turn = 2 * Math.PI
const gold = '#ffe2a0'

export function glow(ctx, x, y, r, color, strength) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color)
  light.addColorStop(1, color + '00')
  ctx.save()
  ctx.globalAlpha *= strength
  ctx.fillStyle = light
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  ctx.restore()
}

export function spark(ctx, x, y, r) {
  glow(ctx, x, y, r * 4, gold, 0.44)
  const dot = pixels(ctx)
  dot(gold, x - r, y, 2 * r + 1)
  dot(gold, x, y - r, 1, 2 * r + 1)
  dot('#fff7ca', x - 1, y, 3)
  dot('#fff7ca', x, y - 1, 1, 3)
}

function ring(dot, x, y, r, color, part = 1) {
  const steps = Math.ceil(r * 6.4)
  for (let i = 0; i < part * steps; i++) {
    const a = (i / steps - 0.25) * turn
    dot(color, x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
}

// The loading ring is centred on the sun in the first picture.
export function dial(ctx, { x, y, r }, t, progress, calm) {
  const dot = pixels(ctx)
  const drawn = calm ? progress : Math.min(progress, Math.max(0, (t - 0.04) / 1.68))
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * turn
    const tick = (d, color) => dot(color, x + Math.cos(a) * d, y + Math.sin(a) * d)
    tick(r, '#708bdf')
    if (i % 5 === 0) for (let d = 4; d <= 6; d++) tick(r + d, '#506aba')
  }
  const lit = calm ? 0 : between(t, 1.58, 1.88)
  if (!calm) glow(ctx, x, y, 94, '#fb9760', 0.11 * drawn + 0.14 * lit)
  const radius = Math.round(r * lit)
  if (radius) {
    for (let j = -radius; j <= radius; j++) {
      const w = Math.round(Math.sqrt(radius * radius - j * j))
      dot('#ffde8a', x - w, y + j, 2 * w + 1)
    }
  }
  ring(dot, x, y, r, '#ffdc8f', drawn)
  if (calm) return
  if (drawn < 1) {
    const a = (drawn - 0.25) * turn
    spark(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 3)
  } else if (t < 2.22) {
    const age = between(t, 1.72, 2.22)
    ctx.globalAlpha = 1 - age
    ring(dot, x, y, r + age * 22, gold)
    ctx.globalAlpha = 1
  }
}

// A single ring of rays runs just ahead of the first squares of colour.
export function burst(ctx, { x, y }, t, reach) {
  if (reach <= 0 || t >= 2.31) return
  const dot = pixels(ctx)
  ctx.globalAlpha = 1 - between(t, 1.78, 2.31)
  glow(ctx, x, y, 96, '#ffd781', 0.32)
  ring(dot, x, y, reach + 10, '#ffdb91')
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * turn
    for (let d = 15; d <= 23; d++)
      dot(gold, x + Math.cos(a) * (reach + d), y + Math.sin(a) * (reach + d))
  }
  ctx.globalAlpha = 1
}
