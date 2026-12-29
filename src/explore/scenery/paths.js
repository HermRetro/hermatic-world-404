// The desktop player clips pixel spans. Merge adjacent columns of equal
// height so the level parts of a street need just one rectangle.
export function columns(ctx, left, right, edge, level) {
  const end = Math.round(right)
  let x = Math.round(left)
  while (x < end) {
    const start = x
    const y = Math.round(edge(x))
    x++
    while (x < end && Math.round(edge(x)) === y) x++
    ctx.rect(start, Math.min(level, y), x - start, Math.abs(level - y))
  }
}

export function clipSlope(ctx, left, right, level, surface, step = 1, below = false) {
  ctx.beginPath()
  if (typeof document === 'undefined') columns(ctx, left, right, surface, level)
  else if (below) {
    ctx.moveTo(left, surface(left))
    for (let x = left + step; x <= right; x += step) ctx.lineTo(x, surface(x))
    ctx.lineTo(right, level)
    ctx.lineTo(left, level)
  } else {
    ctx.moveTo(left, level)
    ctx.lineTo(right, level)
    for (let x = right; x >= left; x -= step) ctx.lineTo(x, surface(x))
    ctx.closePath()
  }
  ctx.clip()
}

// Append a disc to the current path. The iris also includes the outer
// screen rectangle and fills the area outside this disc.
export function circle(ctx, x, y, r) {
  if (typeof document !== 'undefined') {
    ctx.moveTo(x + r, y)
    ctx.arc(x, y, r, 0, 2 * Math.PI, true)
    return
  }
  for (let j = Math.ceil(-r); j <= r; j++) {
    const half = Math.round(Math.sqrt(r * r - j * j))
    ctx.rect(x - half, y + j, half * 2, 1)
  }
}
