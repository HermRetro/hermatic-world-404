const [left, top] = [-12240, -316]
const [lip, foot, head, below] = [left + 45 * 16, left + 47 * 16, left + 65 * 16, top + 31 * 16]
const quick = -120

/** The silver slope carries her off as long as she does not walk up it. On the lip nobody stops who comes fast. */
export function grip(x, y, { hero }) {
  if (x < lip || x > head || y > below) return null
  if (x < foot) return hero.vx < quick ? { grip: 0, slide: 0 } : null
  return { grip: 0.5, slide: hero.dir > 0 ? 0 : 330 }
}

/** Over the lip she keeps her speed, far enough for the roof of the shelter. */
export function launch(land, h) {
  if (land.state.slid && !h.ground && !h.ride && !h.climbing) {
    h.aloft = h.flung = true
    h.vy = Math.min(h.vy, -70)
  }
  land.state.slid = !!h.ground && h.x > lip - 8 && h.x < foot && h.y < below && h.vx < quick
}
