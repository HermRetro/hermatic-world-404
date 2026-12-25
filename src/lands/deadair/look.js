import { emit } from '../../lighting/lights.js'
import {
  aerials,
  boards,
  doorposts,
  doorways,
  grown,
  rail,
  rods,
  stairs,
  stars,
} from './look/fixtures.js'
import { summit } from './look/summit.js'
import { develop } from './look/develop.js'
import { materials } from './look/materials.js'
import { numeral, rims, step } from './look/numerals.js'
import { noise } from './look/screen.js'
import { papered, wall } from './look/walls.js'
import { xOf, yOf } from './places.js'

// The red lamp on top of the mast and the smaller ones in it. They shine through all of the snow and say where up is.
const lamps = [4, 22, 40, 64, 84].map((row) => [xOf(140), yOf(row)])

function life(ctx, scene) {
  const { ox, oy, W, H, w } = scene
  develop(ctx, scene)
  summit(ctx, scene)
  for (const [x, y] of lamps) {
    if (x < ox - 90 || x > ox + W + 90 || y < oy - 90 || y > oy + H + 90) continue
    ctx.fillStyle = '#c57351'
    ctx.fillRect(x - 3, y - 3, 6, 6)
    ctx.fillStyle = '#ffcc87'
    ctx.fillRect(x - 1, y - 2, 2, 2)
    // One breath in eight seconds.
    const breath = w.reduced ? 0.8 : 0.8 + 0.2 * Math.sin(w.time * 0.8)
    emit(ctx, x, y, 84, '#c4503c', 0.55 * breath)
  }
  numeral(ctx, scene)
}

function edges(ctx, scene) {
  rims(ctx, scene)
  step(ctx, scene)
}

const passes = [boards, grown, aerials, doorways, rail]

export const look = {
  materials,
  back: wall,
  passes,
  pages: {
    serial: { back: papered, passes: [stairs, ...passes.slice(1), doorposts] },
    quiz: { passes: [...passes, rods] },
    fifth: { passes: [stars, ...passes.slice(1)] },
  },
  air: false,
  screen: noise,
  life,
  front: edges,
  water: {},
}
