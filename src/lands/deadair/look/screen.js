import { snow } from '../../kit/screen/effects.js'
import { channelOf, leaving, stands, sweep } from '../channels.js'
import { aloft, calm, fray, open } from '../places.js'

// The noise itself. The noise of the ground stays with the ground, the noise of the air drifts against the way
// she goes, so shapes stand out while she walks. When she stands there is only air, and what lives in it.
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

const near = ({ ox, oy, W, H }, { x, y, r }) =>
  x + r > ox && x - r < ox + W && y + r > oy && y - r < oy + H

/** Whatever says `clears` makes a circle without snow round its middle: sets, lamps, tones. */
export const circles = (scene) =>
  scene.w.awake
    .filter((it) => it.land === scene.land && it.clears && scene.w.here(it, false))
    .map((it) => ({ x: it.x, y: it.y - it.h / 2, r: it.clears }))
    .filter((one) => near(scene, one))

export function noise(scene) {
  const { land, w } = scene
  const { state } = land
  if (w.on(land, 'colour')) return []
  const { hero } = w
  const away = (v) => (Math.abs(v) > 20 ? -Math.sign(v) * drifts : 0)
  const still = stands(land, w)
  return [
    snow({
      ...grains[channelOf(state) - 1],
      cut,
      bright,
      shade: 1,
      fray,
      hush: still,
      stays: w.reduced ? 1 : state.tuned,
      drift: still ? [0, 0] : [away(hero.vx), away(hero.vy)],
      written: w.reduced ? 1 : Math.min(1, (w.time - state.turned) / sweep),
      clear: [...(leaving(land, w) ? [...aloft, ...open] : calm), ...circles(scene)],
    }),
  ]
}
