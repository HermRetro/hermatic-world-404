import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { air, colOf, rowOf, size, solid } from '../tiles.js'
import { bordersOf, second } from './borders.js'
import { drift, speck, tint } from './raster.js'

// Rock that ends in a level line with open air below it would hang in the sky. So something hangs there or lies
// before it: the crowns of a wood that stands above, with its far trunks going down into the mist, or a bank of
// cloud. It is only a picture. Where a shaft goes through, and near anything that can be walked on, there is none.
// And where a sheet of paper is torn off, its edge is lighter and throws a shadow.
const long = 256
const [up, down] = [44, 220]
const tall = up + down
// So far below the line there has to be nothing but air for something to hang there.
const deep = 112
// So far leaves reach over a trunk beside them, and up over the rock above them.
const lap = 12
const rise = 30

// Rows of clumps, the farthest first: the height of their middles below the line, how far apart, how large.
const kinds = {
  crowns: { rows: [[54, 27, 30], [32, 23, 24], [8, 19, 19]], stems: true }, // prettier-ignore
  cloud: { rows: [[2, 40, 34], [16, 46, 32], [34, 38, 26]], lit: true }, // prettier-ignore
}

const bitsOf = ({ sheet, col0, row0 }, x, y, none) => {
  const [c, r] = [colOf(x) - col0, rowOf(y) - row0]
  return c < 0 || c >= sheet.cols || r < 0 || r >= sheet.rows ? none : sheet.bits[r * sheet.cols + c]
}

/** Whether there is rock above the line and open air under it, so far down. */
function bare({ first, second: lower, line }, x, far) {
  // Past the end of a land nothing hangs from it, and nothing hangs into what nobody has drawn.
  if (!(bitsOf(first, x, line - 1, air) & solid)) return false
  for (let y = line; y < line + far; y += size) if (!(bitsOf(lower, x, y, solid) & air)) return false
  return true
}

/** Whether rock goes on through the line there, as a trunk does that stands under the wood. */
const stands = ({ first, second: lower, line }, x) =>
  (bitsOf(first, x, line - 1, air) & bitsOf(lower, x, line, air) & solid) > 0

const open = (border, from, to, far, trunks = false) => {
  for (let x = from; x < to + size; x += size) {
    const u = Math.min(x, to)
    if (!bare(border, u, far) && !(trunks && stands(border, u))) return false
  }
  return true
}

/** Trunks of the wood above that stand far behind, down to where the mist has them. */
function stems(put, border, x0, tone) {
  for (let n = Math.floor((x0 - 40) / 118); n * 118 < x0 + long + 40; n++) {
    const middle = Math.round((n + 0.2 + 0.6 * speck(n, 4, 76)) * 118)
    const half = 5 + 6 * speck(n, 5, 76)
    const foot = 150 + 40 * speck(n, 6, 76)
    if (!open(border, middle - half - 50, middle + half + 50, foot)) continue
    for (let v = 0; v < foot; v++) {
      const wave = Math.round(2 * Math.sin(v / 23 + n))
      const flare = v > foot - 40 ? ((v - foot + 40) / 16) ** 2 : 0
      for (let x = Math.round(middle - half - flare) + wave; x < middle + half + flare + wave; x++)
        if (v < foot - 46 || drift(x / 26, v / 3, 78) > (v - foot + 46) / 46) put(x, v, tone)
    }
  }
}

/** How many pixels a place before a trunk lies from the open air beside it, at most a few. */
function beside(border, x) {
  let past = 0
  while (past <= lap && !bare(border, x - past, deep) && !bare(border, x + past, deep)) past++
  return past
}

/** How far leaves reach up there: raggedly, and only over rock. */
function climbs({ first, line }, x, row) {
  const high = Math.round(rise * (1.4 * drift(x / 13, row * 9, 75) - 0.2) + 3 * speck(x >> 1, row, 75))
  let up = 0
  while (up < high && bitsOf(first, x, line - 1 - up, air) & solid) up++
  return up
}

function clumps(put, border, x0, row, [middle, across, radius], { body, rim, leaf }, lit) {
  for (let n = Math.floor((x0 - 60) / across); n * across < x0 + long + 60; n++) {
    const cx = Math.round((n + 0.6 * speck(n, row, 72)) * across)
    const cy = Math.round(middle + 24 * (drift(n * 0.41, row * 9, 73) - 0.5))
    const r = radius * (0.7 + 0.5 * speck(n, row, 71))
    // Towards an end the lower ones stay back, so that it comes out round.
    const back = r + 20 * (lit ? row : 2 - row) + 16 * speck(n, row, 70)
    // Crowns stand close to a trunk, a few leaves before it.
    if (!open(border, cx - back, cx + back, deep, !lit)) continue
    for (let x = Math.ceil(cx - r); x < cx + r; x++) {
      const past = lit ? 0 : beside(border, x)
      if (past > lap) continue
      const top = lit ? Math.ceil(cy - r) : -climbs(border, x, row)
      for (let v = top; v < cy + r * (lit ? 1.4 : 1); v++) {
        if (past > lap * drift(v / 6, x / 20, 69)) continue
        const [dx, dy] = [x - cx, (v - cy) * 1.2]
        // Leaves make a scalloped edge, cloud a smooth one.
        const turn = Math.atan2(dy, dx)
        const rough = lit ? 0 : 3 * Math.abs(Math.sin(turn * 5 + n)) + speck(x >> 1, v >> 1, 74)
        // A heap is broad at its foot.
        const far = Math.hypot(dx, lit && dy > 0 ? dy * 0.45 : dy) + rough
        // Crowns go on up to the rock they hang from.
        if (far >= r && (lit || dy > 0 || Math.abs(dx) > r - 3)) continue
        // The foot of a bank goes out in lying strokes.
        const thin = lit && v - cy - 6
        if (thin > 0 && drift(x / 34, v / 3, 77) < thin / 26) continue
        const edge = far > r - 2 && (lit ? dy < -r * 0.25 : dy > r * 0.2)
        const leafy = !lit && speck((x + (v >> 1) * 3) >> 2, v >> 1, 79) > 0.9
        put(x, v, edge ? rim : leafy ? leaf : body)
      }
    }
  }
}

function paintHem(border, colors, x0) {
  const { rows, stems: trunks, lit = false } = kinds[border.hem]
  const image = canvas(long, tall)
  const ctx = image.getContext('2d')
  const data = ctx.createImageData(long, tall)
  const out = new Uint32Array(data.data.buffer)
  const put = (x, v, tone) => {
    if (x >= x0 && x < x0 + long && v >= -up && v < down) out[(v + up) * long + x - x0] = tone
  }
  const tones = colors.map((tone) => tint(tone))
  const light = tones.at(-1)
  if (trunks) stems(put, border, x0, tones[0])
  for (const [row, spec] of rows.entries()) {
    const body = tones[row]
    const next = tones[Math.min(rows.length - 1, row + 1)]
    const front = row === rows.length - 1
    clumps(put, border, x0, row, spec, { body, rim: lit || front ? light : next, leaf: front ? light : next }, lit) // prettier-ignore
  }
  ctx.putImageData(data, 0, 0)
  return image
}

const coats = ({ tones }) => (typeof tones[0] === 'string' ? [{ tones, shows: () => 1 }] : tones)
/** A piece of what hangs at a border, in the colours of every hour it has. */
const hemOf = (border, x) => ({
  coats: coats(border).map(({ tones, shows }) => ({ image: paintHem(border, tones, x), shows })),
  x,
  y: border.line - up,
})

const [paper, shadow] = ['#fff8ec', 'rgba(10, 14, 40, 0.45)']

/** The torn edge of the first sheet along an upright line, and its shadow on the second. */
function paintTear(border, y0) {
  const { line, wide, torn, from, to } = border
  const image = canvas(2 * wide + 16, long)
  const ctx = image.getContext('2d')
  const x0 = line - wide
  for (let y = Math.max(y0, from); y < Math.min(y0 + long, to); y++) {
    let x = x0
    while (!second(border, x, y)) x++
    const thick = torn + Math.round(2 * drift(y / 9, 2, 80))
    ctx.fillStyle = shadow
    ctx.fillRect(x - x0, y - y0, 4 + Math.round(3 * drift(y / 40, 7, 81)), 1)
    ctx.fillStyle = paper
    ctx.fillRect(x - x0 - thick + 1, y - y0, thick, 1)
  }
  return { coats: [{ image, shows: () => 1 }], x: x0, y: y0 }
}

/** What lies along a border, in pieces that are painted once and again when the ground there has changed. */
export function hems() {
  const made = new WeakMap()
  return (ctx, w, lands, { ox, oy, W, H }) => {
    for (const land of lands)
      for (const border of bordersOf(land)) {
        const { first, second: other, hem, torn, line, from, to, wide, upright } = border
        if ((!hem && !torn) || first !== land) continue
        const [before, behind] = hem ? [up, down] : [wide, wide + 16]
        const [near, length, start, end] = upright ? [ox, W, oy, oy + H] : [oy, H, ox, ox + W]
        if (line - before > near + length || line + behind < near) continue
        const stamp = first.sheet.changed.length + ' ' + other.sheet.changed.length
        if (made.get(border)?.stamp !== stamp) made.set(border, { stamp, pieces: new Map() })
        const { pieces } = made.get(border)
        for (let n = Math.floor(Math.max(start, from) / long) * long; n < Math.min(end, to); n += long) {
          if (!pieces.has(n)) pieces.set(n, hem ? hemOf(border, n) : paintTear(border, n))
          const { coats, x, y } = pieces.get(n)
          const seen = coats.findLastIndex(({ shows }) => shows(w) >= 1)
          for (const { image, shows } of coats.slice(Math.max(0, seen))) {
            ctx.globalAlpha = shows(w)
            if (ctx.globalAlpha > 0) ctx.drawImage(image, x, y)
          }
          ctx.globalAlpha = 1
        }
      }
  }
}
