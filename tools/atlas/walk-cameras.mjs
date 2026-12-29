// Fit a 640 × 320 camera to the actual collision contour, including tuned
// landings. Keep the named west, middle and east anchors as a road grows.
const halfWidth = 320
const clamp = (low, x, high) => Math.min(high, Math.max(low, x))

export function floorCameras({ left, right, floor }) {
  const middle = (left + right) / 2
  const inset = Math.min(halfWidth, Math.floor((right - left) / 4))
  const anchors = [
    { x: left + inset, key: 'west' },
    { x: middle, key: '' },
    { x: right - inset, key: 'east' },
  ]
  const stops = []
  for (const anchor of anchors) {
    const prev = stops.at(-1)
    if (prev) {
      const span = anchor.x - prev.x
      const count = Math.ceil(span / (2 * halfWidth))
      for (let i = 1; i < count; i++) stops.push({ x: prev.x + Math.round((span * i) / count) })
    }
    stops.push(anchor)
  }

  const frames = []
  // Each stop is responsible for the floor halfway to either neighbor.
  // Leave 40 px for the traveller above and 16 px below for the footing.
  function fit(a, b, x, key) {
    let low = floor.surface(a)
    let high = low
    const include = (y) => {
      low = Math.min(low, y)
      high = Math.max(high, y)
    }
    for (const [u, y] of floor.points) if (u > a && u < b) include(y)
    include(floor.surface(b))
    const minY = Math.ceil(high) - 144
    const maxY = Math.floor(low) + 120
    if (minY > maxY && b - a > 1) {
      const mid = Math.floor((a + b) / 2)
      if (x < mid) {
        fit(a, mid, x, key)
        fit(mid, b, Math.floor((mid + b) / 2))
      } else {
        fit(a, mid, Math.floor((a + mid) / 2))
        fit(mid, b, x, key)
      }
      return
    }
    const y = clamp(minY, Math.round(floor.surface(x)) - 64, maxY)
    frames.push({ key: key ?? 'bank-' + (x - left), x, y })
  }
  for (const [i, { x, key }] of stops.entries()) {
    const a = i ? Math.round((stops[i - 1].x + x) / 2) : left
    const b = i + 1 < stops.length ? Math.round((stops[i + 1].x + x) / 2) : right
    fit(a, b, x, key)
  }
  return frames
}

// A patch can target a knot far beyond the requested thumbnail. Compare
// both revisions at one camera and keep the original framing when possible.
export function previewPoint(item, updates) {
  for (const [index, y] of updates) {
    const before = item.profile[index - 1]
    if (before === y) continue
    const x = item.origin + (item.knots?.[index][0] ?? 160 * index)
    if (Math.abs(item.x - x) < 288 && Math.max(Math.abs(item.y - before), Math.abs(item.y - y)) < 144)
      return item
    return { ...item, x, y: Math.round((before + y) / 2), bounds: undefined }
  }
}
