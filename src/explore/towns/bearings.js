import { heroSize } from '@hermretro/hermatic-engine/physics/collision'

// Paint the upper works first, so a post can never erase a lower walk.
// Keep the order used for collision, discoveries and saves untouched.
export function tiered(decks, floor) {
  const layers = [...decks].sort((a, b) => a.top - b.top)
  for (const w of layers) {
    const below = layers.filter((q) => {
      const x = Math.max(w.left, q.left)
      return x <= Math.min(w.right, q.right) && q.surface(x) > w.surface(x)
    })
    let gap = Infinity
    for (const q of [floor, ...below]) {
      const end = Math.min(q.right, w.right)
      for (let x = Math.max(q.left, w.left); x <= end; x++)
        gap = Math.min(gap, Math.round(q.surface(x)) - Math.round(w.surface(x)))
    }
    w.fascia = gap - heroSize.height - 3
    // A disappearing bridge cannot carry the structure above it.
    const foundations = below.filter((q) => !q.secret)
    w.bearing = (x) => {
      let y = floor.surface(x)
      for (const q of foundations) if (x >= q.left && x <= q.right) y = Math.min(y, q.surface(x))
      return Math.round(y)
    }
  }
  return layers
}
