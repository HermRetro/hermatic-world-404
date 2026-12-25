import { brush } from '../../art/brush.js'
import { fog } from '../kit/behind/index.js'
import { drift, speck } from '../kit/paint/raster.js'
import { beacon } from './look/beacon.js'
import { cliffs, leavers, sheet } from './look/distance.js'
import { household } from './look/household.js'
import { landed } from './look/landed.js'
import { close, passersby } from './sky/index.js'
import { paintEvening } from './look/evening.js'

const far = {
  body: '#d2abb8',
  shade: '#c39bae',
  lit: '#f1d8d0',
  pale: '#e6c4c4',
  dots: '#f8e8dc',
}
const mid = {
  body: '#bb9bb0',
  shade: '#a487a3',
  lit: '#f1d8d0',
  pale: '#d8b8c0',
  dots: '#f8e8dc',
}
const near = {
  body: '#a58ca6',
  shade: '#957d9b',
  lit: '#e6c4c4',
  pale: '#c4a7b6',
  flint: '#7c6a8a',
}

const east = { left: 9680 + 1700, top: -1180, right: 13520, bottom: 420 }
// Gone before she comes to the end of the road: from there on nothing lies below.
const west = { left: 9680, top: -1180, right: 9680 + 1000, bottom: 420 }

// The rooms of a house, one after the other.
const rooms = {
  period: 2400,
  list: [
    [660, 90, 110, 44, 'door'],
    [860, 10, 130, 52, 'stairs'],
    [1070, -90, 128, 46, 'bed'],
    [1270, 60, 116, 40, 'table'],
    [1440, -60, 84, 36, 'clock'],
    [1600, 40, 150, 58, 'chimney'],
  ],
}

const below = { left: 9680 + 41 * 16, top: -1180 + 640, right: 13520, bottom: 520 }

export const layers = [
  { name: 'paper', depth: 0.93, y: -430, rooms: [east], art: sheet() },
  {
    name: 'far',
    depth: 0.84,
    y: -430,
    art: leavers({
      air: far,
      seed: 3,
      list: [
        [40, -150, 150, 46, 'road'],
        [250, -20, 90, 34, ''],
        [390, 70, 210, 60, 'pond'],
        [560, -210, 60, 24, ''],
        [690, -60, 170, 58, 'tree'],
        [900, 130, 80, 30, ''],
        [980, -130, 230, 70, 'road'],
        [1260, 20, 110, 40, 'swing'],
        [1390, -230, 70, 26, 'tree'],
        [160, 190, 130, 44, ''],
        [760, 260, 190, 60, 'road'],
        [1180, 240, 90, 36, ''],
      ],
    }),
  },
  {
    name: 'mist',
    depth: 0.8,
    y: -300,
    drift: 3,
    art: fog({ color: '#fff6ea', high: 60, down: 500, thick: 0.3, seed: 5 }),
  },
  {
    name: 'mid',
    depth: 0.62,
    y: -430,
    art: leavers({
      air: mid,
      seed: 11,
      period: 1900,
      up: 460,
      down: 640,
      home: [-130, -170],
      list: [
        [120, -190, 130, 60, 'road'],
        [470, 118, 220, 84, 'arch'],
        [840, -90, 90, 44, 'tree'],
        [1130, 150, 260, 96, 'road'],
        [1500, -150, 180, 74, ''],
        [1720, 60, 110, 46, ''],
        [300, 330, 200, 80, 'tree'],
        [900, 420, 140, 56, ''],
        [1420, 470, 230, 84, 'arch'],
      ],
    }),
  },
  // One more piece, with somebody on it, for whoever sits at the end of the road.
  { name: 'beacon', depth: 0.8, y: -780, rooms: ["The Road's End"] },
  // Where all of it comes down. From the road there is nothing to be seen below: one has to come down as well.
  { name: 'landed', depth: 0.68, y: 420 },
  // Where somebody with long legs can wade. Half of whoever does is evening already.
  { name: 'deep', depth: 0.5, y: 650, rooms: [below], shows: () => 0.55 },
  {
    name: 'household',
    depth: 0.52,
    y: -860,
    // High up, for her to look at on the long flight.
    art: household(rooms),
  },
  { name: 'cliffs', depth: 0.4, y: -560, rooms: [west], art: cliffs({ air: near, seed: 9 }) },
]

export const front = close

export const actors = [
  ...passersby({ rooms, far, mid }),
  { on: 'landed', ...landed({ x: 9680 + 160 * 16 }), rooms: [below] },
  beacon({
    on: 'beacon',
    id: 'lantern:edge',
    from: { x: 11128, y: -636 },
    hint: { x: 9680 + 184 * 16, y: -1180 + 61 * 16 },
  }),
]

// The old road paints its woods all the way behind this land. Here they are taken out down to the sky, and
// at the border they are let in again in patches, so that one country goes over into the other.
const piece = 4
const border = 330

// Large tongues with torn edges, and crumbs before them.
const veil = (x, y) =>
  0.55 * drift(x / 130, y / 34, 61) + 0.27 * drift(x / 23, y / 11, 62) + 0.18 * speck(x, y, 63)

/** Runs `paint` over this land's own sky, with nothing of the old road's behind it. */
export function ownCountry(ctx, scene, paint) {
  const { ox, oy, W, H, land } = scene
  const from = Math.max(land.left, ox)
  const to = land.left + border
  ctx.save()
  ctx.beginPath()
  ctx.rect(Math.max(to, ox), oy, Math.max(0, ox + W - Math.max(to, ox)), H)
  // Clearings with ragged edges, each row of them as few long pieces.
  for (let y = Math.floor(oy / piece) * piece; from < to && y < oy + H; y += piece) {
    let start = null
    const end = Math.min(to, ox + W)
    for (let x = Math.floor(from / piece) * piece; x < end + piece; x += piece) {
      const kept = -0.05 + (1.1 * (x - land.left)) / border
      if (x < end && veil(x, y) < kept) start ??= x
      else if (start !== null) {
        ctx.rect(start, y, x - start, piece)
        start = null
      }
    }
  }
  ctx.clip()
  paintEvening(brush(ctx), scene)
  paint()
  ctx.restore()
}
