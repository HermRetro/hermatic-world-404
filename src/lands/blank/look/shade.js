// Shadows on the paper, of whoever is on its other side: flat and dark, in a round of light.
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { figure, ground, middle } from '../../../character/figure.js'
import { dressed } from '../../../character/dressed.js'
import { holding, moving, sit, stand } from '../../../character/stances.js'

const dark = '#05070f'
export const rounds = ['#10142f', '#1c2148']
// `figure` answers in cells: so many to a side, and so far in from its corner.
const side = 52
const [left, top] = [14, 9]

const images = new Map()
function shadeOf(name, pose, dir, tone) {
  const key = name + dir + tone
  if (images.has(key)) return images.get(key)
  const sheet = figure(pose())
  const image = canvas(side, side)
  const ctx = image.getContext('2d')
  ctx.fillStyle = tone
  for (let i = 0; i < sheet.length; i++) {
    if (!sheet[i]) continue
    const x = i % side
    ctx.fillRect(dir > 0 ? side - 1 - x : x, Math.floor(i / side), 1, 1)
  }
  images.set(key, image)
  return image
}

const poses = {
  stand: () => stand(),
  up: () => moving('', 'up'),
  lift: () => holding('umbrella'),
  sits: () => sit(),
  sitsUp: () => sit({ tilt: 2 }),
  cloak: () => dressed(stand(), 'cloak'),
  cloakLift: () => dressed(holding('umbrella'), 'cloak'),
}
for (let n = 0; n < 8; n++) poses['run' + n] = () => moving('', 'run', n)

/** Light behind the paper, in two flat rounds. */
export function round({ disk }, x, y, radius) {
  disk(rounds[0], x, y, radius)
  disk(rounds[1], x, y, Math.round(radius * 0.74))
}

/**
 * Her own shadow with its feet at `x, y`: `stand`, `up`, `lift`, `sits`, `sitsUp` or `run0` to `run7`, and with the cloak
 * on `cloak` and `cloakLift`.
 */
export function girl({ ctx }, x, y, name, dir, tone = dark) {
  const u = dir > 0 ? side - 1 - (left + middle) : left + middle
  ctx.drawImage(shadeOf(name, poses[name], dir, tone), Math.round(x) - u, Math.round(y) - (top + ground))
}
