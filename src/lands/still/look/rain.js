import { speck } from '../../kit/paint/raster.js'
import { leftOf, topOf } from '../../kit/tiles.js'

// Rain that belongs to T. From 26 on it comes from under the roof of the cave, eight squares in a second, and hangs in
// the air whenever she stands. It ends on stones, on roofs and on her. Between the breach and the foot of the Needle
// somebody is walking in it who cannot be seen: a tunnel four squares high is dry, and over its end lies a hat.
const R = Math.round
const speed = 128
const from = 26
const apart = 6
const [first, last] = [17, 117]
const roof = 6
const [drop, dusk, splash] = ['#fff3bb', '#5e5470', '#fff3bb']
const tunnel = { from: 54, to: 88, row: 62 }
const hat = { col: 86.6, brim: 17, crown: 10, high: 20 }

const mod = (n, m) => ((n % m) + m) % m

/** Upper edge of whatever is dry at `x` of the land, in pixels from the land's top, or infinity. */
export function dryAt(x) {
  const col = x / 16
  if (col < tunnel.from || col >= tunnel.to) return Infinity
  const away = Math.abs(x - hat.col * 16)
  const top = tunnel.row * 16
  if (away < hat.crown) return top - hat.high
  return away < hat.brim ? top - 3 : top
}

const grounds = new Map()
/** Where a drop ends at `x` when nothing that moves is in its way. */
function groundOf(land, w, x) {
  const known = grounds.get(x)
  if (known !== undefined) return known
  let y = topOf(land.row0 + roof)
  while (y < land.bottom && !w.plane.filled(x, y, y + 1) && !w.plane.boards(x, y)) y++
  grounds.set(x, y)
  return y
}

/** Whether it rains on her here and now. */
export function wet(land, w) {
  const { t } = land.kept
  const h = w.hero
  const col = (h.x - land.left) / 16
  if (t < from + 1 || col < first || col > last) return false
  if (h.y > land.top + dryAt(h.x - land.left)) return false
  return (
    groundOf(land, w, R(h.x)) >= h.y - 4 &&
    !w.boxes.some((b) => b.left < h.x && b.right > h.x && b.top < h.y - 40)
  )
}

export function rain(ctx, { land, w, ox, oy, W, H }) {
  const { t } = land.kept
  if (t <= from || w.hero.old || oy > land.bottom || oy + H < land.top) return
  const reduced = w.reduced
  const top = topOf(land.row0 + roof)
  const left = Math.max(ox, leftOf(land.col0 + first))
  const right = Math.min(ox + W, leftOf(land.col0 + last))
  const h = w.hero
  const over = w.boxes.filter((b) => b.right > left && b.left < right && b.top > top && b.top < oy + H)
  const now = reduced ? from + 12 : t
  ctx.save()
  const much = reduced ? Math.min(1, (t - from) / 4) * 0.55 : 0.8
  for (let n = Math.ceil(left / apart); n * apart < right; n++) {
    const x = n * apart + R(speck(n, 1, 87) * 4)
    let foot = Math.min(groundOf(land, w, x), land.top + dryAt(x - land.left))
    for (const b of over) if (x >= b.left && x < b.right && b.top < foot) foot = R(b.top)
    if (Math.abs(x - h.x) < 9 && h.y - 38 < foot && h.y > top) foot = R(h.y) - 38
    const every = 84 + R(60 * speck(n, 2, 87))
    const long = 7 + R(4 * speck(n, 3, 87))
    const gone = (now - from) * speed
    // How far a drop has come. The first left the roof at the first moment.
    const phase = speck(n, 4, 87) * every
    ctx.fillStyle = drop
    ctx.globalAlpha = much
    for (let far = mod(gone - phase, every); far <= gone && top + far < oy + H; far += every) {
      const y = top + R(far)
      if (y >= foot) {
        // The last one has just gone to pieces.
        const age = (far - (foot - top)) / speed
        if (age < 0.16 && foot > oy && !reduced) {
          ctx.fillStyle = splash
          const u = 2 + R(age * 26)
          ctx.fillRect(x - u, foot - 2 - R(age * 20), 1, 1)
          ctx.fillRect(x + u, foot - 2 - R(age * 20), 1, 1)
          ctx.fillStyle = drop
        }
        break
      }
      if (y + long < oy) continue
      const tall = Math.min(long, foot - y)
      ctx.fillRect(x, y, 1, tall)
      // Against the pale half of the sky one sees its dark side.
      ctx.fillStyle = dusk
      ctx.fillRect(x + 1, y + 2, 1, tall - 2)
      ctx.fillStyle = drop
    }
  }
  ctx.restore()
  if (t > from + 7.4 && !reduced) brim(ctx, land)
}

// Along the hat a row of drops that will not fall off.
function brim(ctx, land) {
  ctx.fillStyle = splash
  const at = R(land.left + hat.col * 16)
  let before = null
  for (let u = -hat.brim - 2; u <= hat.brim + 2; u++) {
    const y = R(land.top + dryAt(at + u - land.left))
    if (u % 2 === 0) ctx.fillRect(at + u, y - 1, 1, 1)
    // Its sides are wet as well.
    if (before !== null && Math.abs(before - y) > 4)
      for (let v = Math.min(before, y) + 2; v < Math.max(before, y); v += 3)
        ctx.fillRect(at + u, v, 1, 1)
    before = y
  }
}
