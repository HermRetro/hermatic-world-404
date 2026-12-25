// Shadows on the paper, of whoever is on its other side: flat and dark, in a round of light.
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { figure, ground, middle } from '../../../character/figure.js'
import { still } from '../../kit/paint/decor.js'
import { holding, moving, sit, stand } from '../../../character/stances.js'

const dark = '#05070f'
export const rounds = ['#10142f', '#1c2148']
// `figure` answers in cells: so many to a side, and so far in from its corner.
const side = 52
const [left, top] = [14, 9]

const images = new Map()
function shadeOf(name, pose, dir) {
  const key = name + dir
  if (images.has(key)) return images.get(key)
  const sheet = figure(pose())
  const image = canvas(side, side)
  const ctx = image.getContext('2d')
  ctx.fillStyle = dark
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
}
for (let n = 0; n < 8; n++) poses['run' + n] = () => moving('', 'run', n)

/** Light behind the paper, in two flat rounds. */
export function round({ disk }, x, y, radius) {
  disk(rounds[0], x, y, radius)
  disk(rounds[1], x, y, Math.round(radius * 0.74))
}

/**
 * Her own shadow with its feet at `x, y`: `stand`, `up`, `lift`, `sits`, `sitsUp` or `run0` to `run7`.
 */
export function girl({ ctx }, x, y, name, dir) {
  const u = dir > 0 ? side - 1 - (left + middle) : left + middle
  ctx.drawImage(shadeOf(name, poses[name], dir), Math.round(x) - u, Math.round(y) - (top + ground))
}

// Whoever wears the cloak, seen against the light: a pointed hood, shoulders, a wide hem with two feet under it,
// and the lantern in an outstretched hand or lifted over the head. Everything hangs together, or in a shadow it
// would be a lump and a square beside it.
const hooded = [
  '.......oo...............',
  '......oooo..............',
  '.....oooooo.............',
  '....oooooooo............',
  '....ooooooooo...........',
  '...oooooooooo...........',
  '...ooooooooooo..........',
  '...ooooooooooo..........',
  '...ooooooooooo..........',
  '...oooooooooo...........',
  '....ooooooooo...........',
  '.....ooooooo............',
  '......ooooo.............',
  '.....ooooooo............',
  '....ooooooooo...........',
  '...ooooooooooo..........',
  '...ooooooooooo..........',
  '...ooooooooooo..........',
  '..oooooooooooo..........',
  '..ooooooooooooo.........',
  '..ooooooooooooo.........',
  '..ooooooooooooo.........',
  '.ooooooooooooooo........',
  '.ooooooooooooooo........',
  '.ooooooooooooooo........',
  '.ooooooooooooooo........',
  'ooooooooooooooooo.......',
  'ooooooooooooooooo.......',
  'ooooooooooooooooo.......',
  'oo.ooooo.oooo.ooo.......',
  '....ooo...ooo...........',
  '....ooo...ooo...........',
  '....oooo..oooo..........',
]
const [hoodedWide, hoodedTall] = [60, 60]
/** Where the ring of the lantern hangs, from the middle of the feet. */
const hangs = { low: [15, -18], lifted: [13, -48] }
const flames = ['#ffcc87', '#fffdf2']

function wanderer(lifted) {
  return still(hoodedWide, hoodedTall, ({ d, line }) => {
    const tone = '#8f8c94'
    const [x, y] = [hoodedWide / 2, hoodedTall]
    hooded.forEach((row, v) =>
      [...row].forEach((one, u) => one === 'o' && d(tone, x - 8 + u, y - hooded.length + v, 1, 1)),
    )
    const [a, c] = lifted ? hangs.lifted : hangs.low
    // The sleeve, then the ring, the lid and the frame with its light in it.
    if (lifted) line(tone, x + 4, y - 17, x + a - 2, y + c + 13, 3)
    else line(tone, x + 4, y - 17, x + a - 1, y + c, 3)
    const top = y + c + (lifted ? -1 : 1)
    d(tone, x + a - 1, top, 3, 1)
    d(tone, x + a - 2, top + 1, 1, 2)
    d(tone, x + a + 2, top + 1, 1, 2)
    d(tone, x + a - 3, top + 3, 7, 2)
    d(tone, x + a - 4, top + 5, 9, 8)
    d(flames[0], x + a - 2, top + 6, 5, 6)
    d(flames[1], x + a - 1, top + 7, 3, 4)
    d(tone, x + a - 3, top + 13, 7, 1)
  })
}
const wanderers = [wanderer(false), wanderer(true)]

/** Somebody in the cloak, as large as she is, in front of the light. */
export function cloaked({ ctx }, x, y, lifted, dir) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (dir < 0) ctx.scale(-1, 1)
  wanderers[lifted ? 1 : 0](ctx, 0, 0)
  ctx.restore()
}
