import { brush, ink, peach, cream } from '../art/brush.js'

function openDoor(b, x, y, amount, cabin) {
  const { d, ctx } = b
  const radius = cabin ? 10 : 16
  const left = x - radius
  const width = radius * 2 + 1
  const edge = left + Math.round(width * Math.cos(amount * 1.4))
  const height = (u) => (cabin ? 42 : Math.round(37 + Math.sqrt(256 - (u - x) ** 2)))
  ctx.globalAlpha = amount
  for (let u = left; u <= x + radius; u++) {
    const top = y - height(u)
    const wood = (u - left) % 4 === 0 ? '#904659' : '#513045'
    d(u < edge ? wood : '#4e283d', u, top, 1, y - top - 2)
    if (u >= edge) d('#e39456', u, y - 27, 1, 25)
  }
  for (const rise of [10, 33]) d(ink, left, y - rise, edge - left, 2)
  d(peach, edge - 3, y - 21, 2, 3)
  d(cream, edge, y - 32, 1, 30)
  for (let j = 0; j < 10; j++) {
    ctx.globalAlpha = amount * (10 - j) * 0.047
    d(peach, edge - j * 2, y - 2 + j, width - (edge - left) + 4 * j)
  }
  ctx.globalAlpha = 1
}

export function threshold(ctx, exit, x, y) {
  const { anchor: a, reach } = exit
  const b = brush(ctx)
  if (exit.cutaway) openDoor(b, x, y, reach, a.cabin)
  if (a.kind === 'secret') {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const dx = side * (3 + (j % 3) + reach * (8 + j * 2))
        const rise = 7 * j + reach * 13
        b.d(j % 2 ? '#7ce0cc' : cream, x + dx, y - rise, 2, 2)
      }
    }
  }
}

// Draw after both light and character. A short fully covered interval hides
// the exact relocation even at low frame rates or after a delayed import.
export function veil(ctx, { W, H }, exit, x, y, t) {
  const { anchor: a, cover, reach, wet, departing } = exit
  if (!ctx) return
  ctx.save()
  const { d } = brush(ctx)
  if (a.kind === 'waterfall') {
    ctx.globalAlpha = reach * 0.86
    for (let i = 0; i < 21; i++) {
      const u = x + i * 2 - 20
      const drop = (t * 145 + i * 19) % 74
      d(i % 3 ? '#58bcce' : '#b6ffff', u, y - 76 + drop, 2, Math.min(76 - drop, 12))
      d('#cbfffe', u, y - 2 - Math.sin(i + t * 10) ** 2 * 6, 2, 2)
    }
  }
  if (cover > 0) {
    const mist = a.kind === 'mist'
    const color = wet ? '#295c76' : mist ? '#344860' : '#10142b'
    ctx.globalAlpha = cover
    d(color, 0, 0, W, H)
    if (cover < 1 && !mist) {
      ctx.globalAlpha = 1
      if (wet) {
        for (let u = 0; u < W; u += 6) {
          const h = Math.max(0, (H + 40) * cover - ((u * 13) % 40))
          d(color, u, departing ? 0 : H - h, 6, h)
        }
      } else {
        const radius = (1 - cover) * (Math.max(x, W - x) + H * 0.75)
        for (let v = 0; v < H; v += 4) {
          const w = Math.max(0, radius - Math.abs(v - y + 24) * 0.75)
          if (x > w) d(color, 0, v, x - w, 4)
          if (x + w < W) d(color, x + w, v, W - x - w, 4)
        }
      }
    }
  }
  ctx.restore()
}
