import { size, colOf, rowOf, leftOf, topOf, water } from '../tiles.js'

/** Waters with a name, for whoever wants another one than the land's own. */
export const tints = {
  moss: { skin: '#b9f5c0', glint: '#5fae8a', shallow: '#2f7f6d', deep: '#163f4c' },
  rust: { skin: '#ffcc87', glint: '#c57351', shallow: '#8a4d4c', deep: '#3a2a48' },
  moon: { skin: '#eafff6', glint: '#93beff', shallow: '#5b6fa8', deep: '#262f62' },
  tea: { skin: '#fff3bb', glint: '#ffcc87', shallow: '#c57351', deep: '#5c2f3f' },
}
/** The colours of a water: a name from above, colours, or neither for the land's own. */
export const toned = (land, tone) => ({
  ...land.look?.water,
  ...(typeof tone === 'string' ? tints[tone] : tone),
})

/** The sheet a square of a land is painted from. Nobody else decides which page the picture shows. */
export const sheetAt = (land, w, col, row) =>
  land.pages?.size > 1
    ? (land.pages.get(w.plane.pageAt(leftOf(col) + 8, topOf(row) + 8, false)) ?? land.sheet)
    : land.sheet

// Still water from the map and pools that rise and fall share one look: a
// bright skin, a few drifting glints and a body that darkens with depth.
export function waters({
  skin = '#a5f3ee',
  glint = '#5fb7c6',
  shallow = '#2f7f97',
  deep = '#16365c',
} = {}) {
  const steps = [
    { a: 0, b: 10, alpha: 0.42, tone: shallow },
    { a: 10, b: 34, alpha: 0.5, tone: shallow },
    { a: 34, b: 90, alpha: 0.58, tone: deep },
    { a: 90, b: Infinity, alpha: 0.7, tone: deep },
  ]
  function body(ctx, x, y, w, depth, below) {
    for (const { a, b, alpha, tone } of steps) {
      const from = Math.max(a, below)
      const to = Math.min(b, below + depth)
      if (from >= to) continue
      ctx.globalAlpha = alpha
      ctx.fillStyle = tone
      ctx.fillRect(x, y + from - below, w, to - from)
    }
    ctx.globalAlpha = 1
  }
  // `way` is where the water lies: 1 below the skin, -1 above it.
  function edge(ctx, x, y, w, t, { wave = 1, way = 1 } = {}) {
    ctx.fillStyle = skin
    for (let u = 0; u < w; u += 8) {
      const px = x + u
      const lift = Math.round(
        wave * (0.8 * Math.sin(px * 0.11 + t * 2.1) + 0.5 * Math.sin(px * 0.043 - t * 1.3)),
      )
      ctx.globalAlpha = 0.85
      ctx.fillRect(px, y + lift, Math.min(8, w - u), 1)
      ctx.globalAlpha = 0.28
      ctx.fillRect(px, y + lift + (way > 0 ? 1 : -2), Math.min(8, w - u), 2)
    }
    ctx.globalAlpha = 1
  }
  function glints(ctx, x, y, w, t, { run = 0, way = 1 } = {}) {
    ctx.fillStyle = glint
    ctx.globalAlpha = 0.5
    for (let u = Math.ceil((x - run) / 37) * 37; u + run < x + w - 12; u += 37) {
      const v = 6 + ((u * 7) % 23)
      const s = Math.round(run + 5 * Math.sin(t * 0.7 + u))
      ctx.fillRect(Math.max(x, u + s), y + v * way, 9, 1)
    }
    ctx.globalAlpha = 1
  }
  function skinOf(ctx, x, y, w, t) {
    edge(ctx, x, y, w, t)
    glints(ctx, x, y, w, t)
  }

  return {
    tones: { skin, glint, shallow, deep },
    body,
    edge,
    glints,
    // Map water, square by square, only where it can be seen.
    still(ctx, land, view, t) {
      const { sheet, col0, row0 } = land
      const { cols, rows } = sheet
      const c0 = Math.max(0, colOf(view.ox) - col0)
      const c1 = Math.min(cols - 1, colOf(view.ox + view.W) - col0)
      const r0 = Math.max(0, rowOf(view.oy) - row0)
      const r1 = Math.min(rows - 1, rowOf(view.oy + view.H) - row0)
      const wet = (c, r) =>
        r >= 0 && r < rows && (sheetAt(land, view.w, col0 + c, row0 + r).bits[r * cols + c] & water) > 0
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          if (!wet(c, r)) continue
          let end = c
          const top = !wet(c, r - 1)
          while (end + 1 <= c1 && wet(end + 1, r) && !wet(end + 1, r - 1) === top) end++
          let above = 0
          while (above < 7 && wet(c, r - above - 1)) above++
          const x = leftOf(col0 + c)
          const y = topOf(row0 + r) + (top ? 3 : 0)
          const w = (end - c + 1) * size
          body(ctx, x, y, w, size - (top ? 3 : 0), above * size - (above ? 3 : 0))
          if (top) skinOf(ctx, x, y, w, t)
          c = end
        }
      }
    },
    pool(ctx, { left, top, right, bottom, level = top }, t) {
      body(ctx, left, top, right - left, bottom - top, top - level)
      if (top === level) skinOf(ctx, left, top, right - left, t)
    },
  }
}
