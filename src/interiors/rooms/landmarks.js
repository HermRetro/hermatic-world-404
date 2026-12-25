import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, cream } from '../../art/brush.js'

// What the telescope shows once its dome turns again: the other landmarks, each as it is now. A piece that is home is
// seen whole, and otherwise what lies behind its hole.
const side = 80
const pictures = new Map()

/** The great holes of the road by the lands their pieces lie in, as things of the road. */
const holeOf = (g, land) => g.wild.lands.get('road').things.find((it) => it.name === 'great-' + land)

function moon({ d }, whole) {
  d('#172445', 0, 0, side, side)
  for (const [x, y] of [
    [9, 12],
    [66, 9],
    [71, 58],
    [14, 66],
    [40, 5],
  ])
    d(cream, x, y)
  for (let i = -28; i <= 28; i++) {
    const w = Math.round(Math.sqrt(28 * 28 - i * i))
    d('#fff8da', 40 - w, 40 + i, whole ? 2 * w + 1 : w + [3, -4, 1, -2][((i + 28) >> 3) % 4])
  }
}

function whole(land, paint) {
  if (!pictures.has(land)) {
    const image = canvas(side, side)
    paint(brush(image.getContext('2d')))
    pictures.set(land, image)
  }
  return pictures.get(land)
}

/** Paints the landmark a piece from `land` belongs to, twice its size, with its middle at `x`. */
export function landmarkView(b, g, land, x, t) {
  const { ctx } = b
  ctx.save()
  ctx.translate(x - side, -side)
  ctx.scale(2, 2)
  if (land === 'deadair') moon(b, g.wild.on(null, 'road/home-deadair'))
  else {
    const it = holeOf(g, land)
    if (it && g.wild.on(null, 'road/home-' + land)) ctx.drawImage(whole(land, it.picture), 0, 0)
    else if (it) {
      ctx.beginPath()
      ctx.rect(0, 0, side, side)
      ctx.clip()
      it.view(b, 0, t)
    }
  }
  b.d(ink, 0, side, side, 4)
  ctx.restore()
}
