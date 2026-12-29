// The tide and the high glacier share the same curtain of light. It has
// to pass behind both mountain silhouettes, even on the smallest screen.
export function curtain({ d }, f) {
  if (f.id !== 'frost' && (f.id !== 'drowned' || !f.partner)) return
  const { t, ox, W, night, partner } = f
  if (!night && !partner) return
  const offset = Math.round(ox / 4)
  for (let x = 0; x < W; x += 2) {
    const u = x + offset
    const y = 65 + Math.sin(u * 0.021 + t * 0.17) * 16 + Math.sin(u * 0.043 - t * 0.24) * 8
    const h = 31 + 14 * Math.sin(u * 0.061 + t * 0.32) + 7 * Math.sin(u * 1.4)
    d(night ? '#318bc423' : '#73ebcd15', x, y - h, 2, h)
    d(night ? '#50e8bc46' : '#50e8bc24', x, y - h * 0.5, 2, h * 0.5 + 1)
    d(night ? '#91ffd877' : '#bafdda41', x, y, 2, 2)
    d('#a59ef036', x, y + 2, 2, 4)
  }
}
