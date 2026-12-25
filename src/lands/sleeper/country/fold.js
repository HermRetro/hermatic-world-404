// At the tail the country runs over a roller and down into the dark. Up to the last carriage it is flat; from
// there on every strip of it is a little lower and a little narrower than the one before.
const round = 150
const strip = 4
const until = (round * Math.PI) / 2

/** Where something `far` pixels beyond the edge comes to lie: `[left, down]`. */
export const bent = (far) =>
  far <= 0
    ? [far, 0]
    : far >= until
      ? [round, round]
      : [round * Math.sin(far / round), round * (1 - Math.cos(far / round))]

const inFront = 60

/**
 * Shows a part of the country between `left` and `right`: `flat` paints what still lies level, and what has
 * gone over the roller is copied from `art`, a drawing with the upper edge at `y`, strip by strip.
 */
export function bend(ctx, land, flat, { left, right, art, y }) {
  const edge = land.left - inFront
  if (right > edge) {
    if (left < edge) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(edge, y - 200, right - edge + 200, 1400)
      ctx.clip()
    }
    art?.flat(ctx, left, y)
    flat()
    if (left < edge) ctx.restore()
  }
  if (!art || left >= edge) return
  const before = ctx.globalAlpha
  for (let far = 0; far < until; far += strip) {
    const u = edge - far - strip - left
    if (u < 0 || u >= right - left) continue
    const [x, down] = bent(far + strip)
    const [near] = bent(far)
    const wide = Math.max(1, Math.round(x) - Math.round(near))
    ctx.globalAlpha = before * Math.max(0, 1 - (far / until) ** 3)
    art.strip(ctx, Math.round(u), strip, Math.round(edge - x), Math.round(y + down), wide)
  }
  ctx.globalAlpha = before
}
