import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { K } from '../../../character/cells.js'
import { figure, ground, middle } from '../../../character/figure.js'
import * as as from '../../../character/stances.js'

// Somebody who looks exactly like her: as she once came by here, or as large as a hill in the fog. Drawings only,
// in the cells of her own portrait.
const side = 52
const [left, top] = [middle + 14, ground + 9]
const R = Math.round
const pictures = new Map()
const most = 48

function likeness(pose) {
  const key = JSON.stringify(pose)
  let image = pictures.get(key)
  if (image) return image
  image = canvas(side, side)
  const ctx = image.getContext('2d')
  figure(pose).forEach((value, i) => {
    if (!value) return
    ctx.fillStyle = value === K ? '#000' : '#fff'
    ctx.fillRect(i % side, Math.floor(i / side), 1, 1)
  })
  if (pictures.size >= most) pictures.delete(pictures.keys().next().value)
  pictures.set(key, image)
  return image
}

/** Draws her with her feet at `x, y`, looking to the left or, with `dir` 1, to the right. */
export function drawHer({ ctx }, x, y, dir, pose) {
  ctx.save()
  ctx.translate(R(x), R(y))
  if (dir > 0) ctx.scale(-1, 1)
  ctx.drawImage(likeness(pose), -left, -top)
  ctx.restore()
}

/**
 * The cells of a pose, from the crown down, as `[column from her middle, row, how many, black?]`.
 * @returns {[number, number, number, boolean][]}
 */
export function runsOf(pose, rows) {
  const sheet = figure(pose)
  /** @type {[number, number, number, boolean][]} */
  const runs = []
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < side;) {
      const value = sheet[y * side + x]
      const from = x++
      while (x < side && sheet[y * side + x] === value) x++
      if (value) runs.push([from - left, y, x - from, value === K])
    }
  return runs
}

const raised = as.arm([7, 24], [-1, 21], [-4, 12], 'palm')
const half = as.arm([7, 24], [0, 24], [-3, 18], 'palm')
/** A hand lifted, up to the brim of her hair and no farther. */
export const greeting = (up) => {
  const pose = as.stand(0, 'ahead')
  return up < 0.3 ? pose : { ...pose, arms: [pose.arms[0], up < 0.7 ? half : raised] }
}
export { as }
