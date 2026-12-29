import { pixels } from '@hermretro/hermatic-engine/core/pixels'

// What is written over the picture on the desktop, and the keys drawn beside it.
export const ink = '#10152e',
  paper = '#fff3d6',
  peach = '#ffcc87',
  ice = '#acdfff'

function face(ctx, centered, large) {
  ctx.textAlign = centered ? 'center' : 'left'
  ctx.textBaseline = 'top'
  ctx.font = large ? '16px Retro' : '8px Retro'
  ctx.fillStyle = ink
}

export function text(ctx, value, x, y, color = paper, centered = false, large = false) {
  face(ctx, centered, large)
  ctx.fillText(value, x, y + (large ? 2 : 1))
  ctx.fillStyle = color
  ctx.fillText(value, x, y)
}

// The sky or a platform can pass behind the name from any direction.
export function caption(ctx, value, x, y, color = paper) {
  face(ctx, true, false)
  ctx.fillText(value, x - 1, y)
  ctx.fillText(value, x + 1, y)
  ctx.fillText(value, x, y - 1)
  ctx.fillText(value, x, y + 1)
  ctx.fillStyle = color
  ctx.fillText(value, x, y)
}

export function key(ctx, x, y, label) {
  const d = pixels(ctx)
  const w = label.length * 6 + 9
  d('#10152ecf', x, y, w, 15)
  d('#8692b6', x + 1, y, w - 2)
  d('#606984', x + 1, y + 14, w - 2)
  d('#8692b6', x, y + 1, 1, 13)
  d('#606984', x + w - 1, y + 1, 1, 13)
  text(ctx, label, x + 5, y + 4)
}
