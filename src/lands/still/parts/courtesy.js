import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { measure, sizeOf, write } from '../../kit/text/write.js'
import { engraved, tablet } from '../look/tablet.js'
import { end } from '../tower/times.js'

// Over the arch of the porch stands a request. The blow with which the belfry came down has cracked the stone, and
// the lower half of every letter lies four pixels aside. It is true all the same: whoever sits down goes up.
const R = Math.round
const [wide, high] = [96, 28]
const aside = 4
const slab = tablet(wide, high)

const cut = new Map()
/** The words by themselves, once, to be laid down in two halves. */
function letters(text) {
  if (!cut.has(text)) {
    const image = canvas(measure(text, 'bold'), sizeOf('bold').height)
    write(brush(image.getContext('2d'), 71), text, 0, 0, { font: 'bold', color: engraved })
    cut.set(text, image)
  }
  return cut.get(text)
}

const kind = {
  always: true,
  layer: -1,
  start(it) {
    it.rode = false
    it.slid = null
  },
  // She came up from the valley to the Lip with what had brought her down.
  step(it, w) {
    if (w.kept(it)) return
    const { land } = it
    const h = w.hero
    const aboard = (h.ground?.aboard ?? h.ground)?.name === 'belfry'
    if (aboard && land.kept.t >= 35) it.rode = true
    const lip = h.x > land.left + 118 * 16 && h.y > land.top + 27 * 16 && h.y < land.top + 35 * 16
    if (!it.rode || !lip || !h.ground || land.kept.t >= end) return
    const belfry = land.things.find((one) => one.name === 'belfry')
    done(w, it, { x: belfry.x, y: belfry.y - 80 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y) - it.up]
    slab(b.ctx, x, y)
    // They slide back into place the first time she sees them again.
    if (w.kept(it)) it.slid ??= w.time
    const u = it.slid === null ? 0 : Math.min(1, Math.max(0, (w.time - it.slid - 0.5) / 0.5))
    const off = R(aside * (1 - u))
    const image = letters(it.text)
    const { width, height } = image
    const half = height >> 1
    const [left, top] = [x - (width >> 1) - (off >> 1), y - (high >> 1) - half]
    b.ctx.drawImage(image, 0, 0, width, half, left, top, width, half)
    b.ctx.drawImage(image, 0, half, width, height - half, left + off, top + half, width, height - half)
    // The crack, up to the letters.
    if (u === 1) return
    for (let i = 2; i < 20; i++)
      for (const at of [x - (wide >> 1) + i, x + (wide >> 1) - 2 - i])
        b.d(engraved, at, top + half - ((i * 7) % 11 > 6 ? 1 : 0), 1, 1)
  },
}

/** Lies on the wall `up` pixels over its square. */
export const courtesy = ({ text, up }) => ({
  kind,
  id: 'please-sit',
  free: true,
  text,
  up,
  w: wide,
  h: up + high,
})
