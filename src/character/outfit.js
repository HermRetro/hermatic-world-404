import portrait from './portrait.json' with { type: 'json' }

// Two tips of hair share the first rows of the shirt in the source portrait.
export const baseRows = portrait.map((row, y) => {
  if (y < 44 || y >= 52) return row
  if (y < 46) return row.slice(0, 12) + '.'.repeat(24) + row.slice(36)
  return '.'.repeat(row.length)
})

// Each path starts at the shoulder. Offsets are outward and down in portrait
// pixels, so the same small set of bends works on both sides of the shirt.
const sleeves = {
  rest: [
    [2, 2],
    [4, 4],
    [4, 6],
    [4, 8],
  ],
  back: [
    [2, 2],
    [4, 4],
    [6, 6],
  ],
  bent: [
    [2, 2],
    [4, 4],
    [6, 4],
  ],
  low: [
    [2, 2],
    [4, 4],
    [6, 2],
  ],
  reach: [
    [2, 2],
    [4, 2],
    [7, 0],
  ],
  lift: [
    [2, 2],
    [4, 2],
    [6, 0],
    [6, -1],
  ],
  hold: [
    [2, 2],
    [4, 2],
    [6, 0],
    [6, -3],
  ],
  high: [
    [2, 2],
    [4, 2],
    [6, 0],
    [6, -2],
    [6, -5],
  ],
}

const swing = ['reach', 'bent', 'rest', 'back', 'back', 'back', 'rest', 'bent']
export function strideArms(frame) {
  return [swing[frame], swing[(frame + 4) % 8]]
}

function arm(ctx, x, y, side, pose) {
  const path = sleeves[pose]
  const [end, drop] = path.at(-1)
  const handX = x + side * end
  const handY = y + drop

  // Trace the sleeve and the rounded hand together to avoid a seam at the wrist.
  ctx.fillStyle = '#fff'
  for (const [dx, dy] of [[0, 0], ...path]) {
    ctx.fillRect(x + side * dx - 4, y + dy - 2, 8, 4)
    ctx.fillRect(x + side * dx - 2, y + dy - 4, 4, 8)
  }
  ctx.fillRect(handX - 5, handY - 2, 10, 4)
  ctx.fillRect(handX - 4, handY - 3, 8, 6)
  ctx.fillRect(handX - 3, handY - 4, 6, 8)
  ctx.fillRect(handX - 2, handY - 5, 4, 10)
  ctx.fillStyle = '#000'
  ctx.fillRect(x - 2, y - 2, 4, 4)
  for (const [dx, dy] of path) ctx.fillRect(x + side * dx - 2, y + dy - 2, 4, 4)
  ctx.fillRect(handX - 3, handY - 2, 6, 4)
  ctx.fillRect(handX - 2, handY - 3, 4, 6)
  ctx.fillStyle = '#fff'
  ctx.fillRect(handX - 1, handY - 2, 2, 4)
}

function artwork(ctx, rows, x, y, top, bottom, left, right) {
  for (let j = top; j < bottom; j++) {
    const row = rows[j]
    for (let i = left; i < right;) {
      const start = i
      const color = row[i++]
      while (i < right && row[i] === color) i++
      if (color === '.') continue
      ctx.fillStyle = color === 'K' ? '#000' : '#fff'
      ctx.fillRect(x + start, y + j, i - start, 1)
    }
  }
}

export function drawHead(ctx, x, y) {
  artwork(ctx, baseRows, x, y, 0, 46, 0, 48)
  ctx.fillStyle = '#000'
  ctx.fillRect(x + 16, y + 32, 2, 2)
}

export function drawShirt(ctx, x, y, left = 'rest', right = 'rest') {
  arm(ctx, x + 14, y + 46, -1, left)
  arm(ctx, x + 28, y + 46, 1, right)
  // Keep both original stripes intact even when the elbows turn inward.
  artwork(ctx, portrait, x, y, 42, 52, 14, 28)
}
