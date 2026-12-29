import { snow } from '../../kit/screen/effects.js'
import { channelOf, leaving, stands, sweep } from '../channels.js'
import { middle } from '../parts/glass.js'
import { aloft, calm, calmAt, fray, open } from '../places.js'

// The noise itself. The noise of the ground stays with the ground, the noise of the air drifts against the way
// she goes, so shapes stand out while she walks. When she stands the walls fade to their rims and the broadcast comes up.
//
// Everything is painted in colour, ground lighter than `cut` and air darker. Then a place without snow is simply
// the picture, and in the snow its light and shade are more or fewer light grains.
export const cut = 0.34
const bright = 0.9
const drifts = 22

// Each programme is known by its grain and by a breath of its own colour.
const grains = [
  { grain: 2, air: ['#10172f', '#2a3661'], ground: ['#26335e', '#6d7fb6'], edge: '#b3c1ea' },
  { grain: [2, 4], air: ['#17152f', '#38325f'], ground: ['#37305c', '#8a78ab'], edge: '#cdbbe0' },
  { grain: [4, 2], air: ['#0f1a28', '#294052'], ground: ['#25404f', '#688f99'], edge: '#b4d3d0' },
  {
    grain: [4, 4],
    bond: true,
    air: ['#0d1231', '#253069'],
    ground: ['#212f6c', '#5a74bd'],
    edge: '#a9c0f2',
  },
  { grain: 2, air: ['#070a1a', '#44527e'], ground: ['#1d2548', '#4a5a88'], edge: '#8d9cc4' },
]
// Once the mast sends, the reception is better: the noise is finer, and paler where there is ground.
const paler = [
  { ground: ['#41507f', '#8293c6'], edge: '#cad2e7' },
  { ground: ['#574b7a', '#9e8cbb'], edge: '#dccde0' },
  { ground: ['#3e5e6b', '#7fa3aa'], edge: '#caded5' },
  { ground: ['#37498b', '#728bcd'], edge: '#c3d1ed' },
  { ground: ['#2e3960', '#5e6e9a'], edge: '#afb8cc' },
]
const finer = (v) => Math.max(2, v - 1)
const clean = grains.map((one, n) => ({ ...one, ...paler[n], grain: [one.grain].flat().map(finer) }))

// Every minute and a half a bar wanders down the picture, as on any old set. Inside it there is no snow, so that one
// sees for a moment what is really there. With reduced motion there is none.
const [wanders, every, thick] = [9, 90, 58]
/** The bar as a plot of the world, or null. */
export function bar({ land, w, ox, oy, W, H }) {
  const t = (w.time + 40) % every
  if (w.reduced || t > wanders || w.on(land, 'colour') || leaving(land, w)) return null
  const top = Math.round(oy - thick + ((H + thick) * t) / wanders)
  return { left: ox - 40, right: ox + W + 40, top, bottom: top + thick }
}

const near = ({ ox, oy, W, H }, { x, y, r }) =>
  x + r > ox && x - r < ox + W && y + r > oy && y - r < oy + H

// Somebody far behind the snow who `clears` has it round the lamp in their hand, wherever in the picture that is.
function distant({ land, w, ox, oy, W, H }) {
  const far = w.on(land, 'colour') ? [] : (land.state.behind?.far ?? [])
  return far
    .filter((it) => it.clears && it.shown > 0)
    .map(({ x, y, dir, raised = 0, clears, layer }) => ({
      x: Math.round(x + dir * 3 + (ox + W / 2) * (1 - layer.rate)),
      y: Math.round(y - 4 - 8 * raised + (oy + H / 2) * (1 - layer.rate)),
      r: clears + Math.round(5 * raised),
    }))
}

// What does not come to her yet lies behind something, and must not shine through it.
const hidden = ({ land, w }, { trust }) => trust && !w.on(land, trust)

/** Whatever says `clears` makes a circle without snow round its middle: sets, lamps, tones. */
export const circles = (scene) =>
  scene.w.awake
    .filter((it) => it.land === scene.land && it.clears && !hidden(scene, it) && scene.w.here(it, false))
    .map((it) => ({ x: it.x, y: it.y - it.h / 2, r: it.clears }))
    .concat(distant(scene))
    .filter((one) => near(scene, one))

// As much of the picture as has any snow in it. Every pixel of that is thought about, so in the calm rooms there
// should be little of it, or none.
const grid = 8
function snowed({ ox, oy, W, H, land }) {
  // Its programme still runs when the camera is at the Crown below.
  // The torn edge ends at the boundary, even on a very tall screen.
  const bottom = Math.min(oy + H, land.bottom)
  const area = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
  for (let y = Math.floor((oy - 4) / grid) * grid + 4; y < bottom; y += grid)
    for (let x = Math.floor(ox / grid) * grid; x < ox + W; x += grid) {
      if (x >= area.left && x < area.right && y >= area.top && y < area.bottom) continue
      if (calmAt(x + 4, y + 4)) continue
      area.left = Math.min(area.left, x)
      area.top = Math.min(area.top, y)
      area.right = Math.max(area.right, x + grid)
      area.bottom = Math.max(area.bottom, y + grid)
    }
  return area.left < area.right ? area : { left: ox, top: oy, right: ox, bottom: oy }
}

// The colour runs out from the middle of the hall until there is no snow left.
const runs = 190
const spread = ({ state }, w) =>
  state.spreads ? [{ x: middle[0], y: middle[1], r: Math.round((w.time - state.spreads) * runs) }] : []

export function noise(scene) {
  const { land, w } = scene
  const { state } = land
  if (w.on(land, 'colour')) return []
  const { hero } = w
  const away = (v) => (Math.abs(v) > 20 ? -Math.sign(v) * drifts : 0)
  const still = stands(land, w)
  const home = leaving(land, w)
  const through = bar(scene)
  return [
    snow({
      ...(home ? {} : { area: snowed(scene) }),
      ...(w.on(land, 'carrier') ? clean : grains)[channelOf(state) - 1],
      cut,
      bright,
      shade: 1,
      reception: w.on(land, 'carrier') ? 0.91 : 0.81,
      fray,
      hush: still,
      stays: w.reduced ? 1 : state.tuned,
      drift: still ? [0, 0] : [away(hero.vx), away(hero.vy)],
      written: w.reduced ? 1 : Math.min(1, (w.time - state.turned) / sweep),
      clear: [
        ...(home ? [...aloft, ...open] : calm),
        ...(through ? [through] : []),
        ...spread(land, w),
        ...circles(scene),
      ],
    }),
  ]
}
