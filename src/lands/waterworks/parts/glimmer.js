// Light that water throws up onto a wall or a ceiling: a net of short bright strokes that never lies still.
const R = Math.round

const kind = {
  layer: -6,
  paint(it, b, w, t) {
    if (it.while && !it.while(w, it)) return
    const [left, top] = [R(it.x - it.w / 2), R(it.y - it.h)]
    for (let u = 0; u < it.w; u += 4) {
      const x = left + u
      const edge = Math.min(1, u / 80, (it.w - u) / 80)
      for (let n = 0; n * 13 < it.h; n++) {
        // Bands that swell and thin out, and lean against each other from row to row.
        const y =
          n * 13 + 5 * Math.sin(x * 0.031 + n * 1.9 + t * 0.35) + 2 * Math.sin(x * 0.083 - t * 0.6)
        const thick = 3.4 * edge * Math.sin(x * 0.038 - n * 2.3 + t * 0.27) * (1 - (0.6 * n * 13) / it.h)
        if (thick < 0.7 || y < 0) continue
        b.d(it.tone, x, top + R(y), 4, R(thick))
        if (thick > 2.4) b.d(it.bright, x, top + R(y), 4, 1)
      }
    }
  },
}

/** `wide` and `tall` in squares; its square is the lowest left one. `while(w, it)` says when there is water. */
export const glimmer = ({ wide, tall, tone = '#2f7f97', bright = '#5fb7c6', ...more }) => ({
  kind,
  w: wide * 16,
  h: tall * 16,
  dx: (wide - 1) * 8,
  tone,
  bright,
  free: true,
  ...more,
})
