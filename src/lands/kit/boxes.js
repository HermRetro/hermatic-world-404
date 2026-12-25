// What stands on one page only is not there for whoever is on the other.
export const away = (b, old) => b.era && (b.era === 'then') !== !!old

// Crates, lifts, stones and loose squares are plain boxes.
export function boxFits(w, self, left, top, right, bottom) {
  const old = self?.era === 'then'
  for (let x = left; ; x = Math.min(x + 6, right - 1)) {
    if (w.plane.filled(x, top, bottom, old)) return false
    if (x === right - 1) break
  }
  for (const b of w.boxes) {
    if (b.thing === self || b.ledge || away(b, old)) continue
    if (b.left < right && b.right > left && b.top < bottom && b.bottom > top) return false
  }
  return true
}

/**
 * Moves a box a whole number of pixels, stopping at ground and other boxes.
 * Fractions are kept on the box until they add up.
 */
export function shove(w, it, dx, dy) {
  it.restX = (it.restX ?? 0) + dx
  it.restY = (it.restY ?? 0) + dy
  let hitX = false
  let hitY = false
  const wide = it.w / 2
  const old = it.era === 'then'
  for (let n = Math.round(it.restX); n; n -= Math.sign(n)) {
    const x = it.x + Math.sign(n)
    if (!boxFits(w, it, x - wide, it.y - it.h, x + wide, it.y)) {
      it.restX = 0
      hitX = true
      break
    }
    it.x = x
    it.restX -= Math.sign(n)
  }
  for (let n = Math.round(it.restY); n; n -= Math.sign(n)) {
    const y = it.y + Math.sign(n)
    const onBoards =
      n > 0 &&
      (w.plane.boards(it.x - wide + 1, it.y, old) ||
        w.plane.boards(it.x, it.y, old) ||
        w.plane.boards(it.x + wide - 1, it.y, old))
    const onLedge =
      n > 0 &&
      w.boxes.some((b) => b.ledge && b.top === it.y && b.left < it.x + wide && b.right > it.x - wide)
    if (onBoards || onLedge || !boxFits(w, it, it.x - wide, y - it.h, it.x + wide, y)) {
      it.restY = 0
      hitY = true
      break
    }
    it.y = y
    it.restY -= Math.sign(n)
  }
  return { hitX, hitY }
}
