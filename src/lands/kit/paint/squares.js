import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { air, size, solid, nothing, colOf, rowOf, topOf } from '../tiles.js'
import { cell } from './ground.js'
import { lookOf } from './leaves.js'
import { plain } from './raster.js'
import { sealed } from './sealed.js'
import { stuffs } from './stuffs.js'

const across = cell / size
const middle = size / 2
// As far from any edge as a material is asked for.
const deep = 60

/**
 * A cell of ground in its sixteen-pixel squares, one colour for each: what shows of a place until its picture is
 * finished. One pixel of the image is one square.
 */
export function squares(land, name, x0, y0, cover = false) {
  const look = lookOf(land, name)
  const matters = stuffs({ look, def: land.def })
  const drawn = land.pages.get(name)
  const { cols, rows, owner, bits, stuff } = cover ? sealed(land, drawn) : drawn
  const image = canvas(across, across)
  const ctx = plain(image)
  const data = ctx.createImageData(across, across)
  const out = new Uint32Array(data.data.buffer)
  const clamp = (n, most) => Math.max(0, Math.min(most - 1, n))
  const at = (c, r) => clamp(r, rows) * cols + clamp(c, cols)
  for (let r = 0; r < across; r++)
    for (let c = 0; c < across; c++) {
      const [col, row] = [colOf(x0) - land.col0 + c, rowOf(y0) - land.row0 + r]
      const i = at(col, row)
      if (owner[i] < 0 || stuff[i] === nothing) continue
      const [x, y] = [x0 + c * size + middle, topOf(land.row0 + row) + middle]
      if (bits[i] & solid) {
        const material = matters.of(owner[i], stuff[i])
        // What one can stand on has its light edge.
        const lit = !(bits[at(col, row - 1)] & solid)
        out[r * across + c] = material.tone(x, y, lit ? 1 : deep, deep, deep)
      } else if (!(bits[i] & air)) {
        const back = look.backs?.[land.def.rooms[owner[i]]?.back] ?? look.back
        out[r * across + c] = back.tone(x, y, deep)
      }
    }
  ctx.putImageData(data, 0, 0)
  return image
}
