import { write } from '../../kit/text/write.js'
import { drift, speck } from '../../kit/paint/raster.js'

// What is seen from the bed in compartment 4: the whole of the old line in one minute and four greys. Everything
// goes by once, and it begins and ends at the same platform.
const [black, dark, mid, light] = ['#141f1c', '#3d5247', '#879c80', '#d6dfc4']
export const minute = 60
const near = 70
/** From where on nothing but the last hill goes by. */
export const last = 0.9

const hill = (x, seed, high) =>
  high * drift(x * 0.012, seed, 31) + 0.3 * high * drift(x * 0.05, seed, 32)

const pine = (d, x, y, tall) => {
  for (let v = 0; v < tall; v++) {
    const half = Math.round(((v % 9) + 3) * (0.35 + v / tall) * 0.62)
    d(v % 9 < 2 ? dark : black, x - half, y - tall + v, 2 * half + 1, 1)
  }
  d(black, x - 1, y - 2, 3, 6)
}
const sights = {
  pine: (b, x, y) => pine(b.d, x, y, 36),
  tall: (b, x, y) => pine(b.d, x, y, 52),
  cabin({ d }, x, y) {
    for (let v = 0; v < 10; v++) d(black, x - 4 - v * 1.6, y - 28 + v, 8 + v * 3.2, 1)
    d(dark, x - 15, y - 18, 30, 18)
    d(light, x + 2, y - 13, 7, 7)
    d(black, x + 5, y - 13, 1, 7)
    d(black, x - 10, y - 12, 7, 12)
    d(mid, x - 9, y - 30, 3, 6)
  },
  lake(b, x, y) {
    b.d(light, x - 120, y - 6, 240, 14)
    for (let n = 0; n < 22; n++) b.d(mid, x - 118 + ((n * 47) % 226), y - 4 + ((n * 5) % 11), 12, 1)
    // Letters as large as houses, standing in the water on their own feet.
    b.ctx.save()
    b.ctx.translate(x - 34, y - 44)
    b.ctx.scale(4, 4)
    write(b, '404', 0, 0, { font: 'plain', color: black })
    b.ctx.restore()
  },
  arch({ d, disk }, x, y) {
    d(dark, x - 24, y - 50, 48, 54)
    disk(mid, x, y - 22, 14, 18)
    d(mid, x - 14, y - 22, 29, 26)
    d(black, x - 24, y - 52, 48, 3)
  },
  crystal({ d }, x, y) {
    for (const [u, tall, wide] of [
      [-14, 26, 7],
      [0, 48, 10],
      [13, 32, 7],
    ])
      for (let v = 0; v < tall; v++) {
        const half = Math.min(wide, 1 + v * 0.5)
        d(dark, x + u - half, y - tall + v, half, 1)
        d(light, x + u, y - tall + v, half * 0.6, 1)
      }
  },
  dome({ d, disk }, x, y) {
    disk(black, x, y, 47, 46)
    disk(mid, x, y, 45, 44)
    for (const u of [-24, -8, 8, 24]) d(dark, x + u, y - 40 + Math.abs(u) * 0.5, 1, 50)
    d(dark, x - 44, y - 16, 88, 2)
    d(light, x - 2, y - 58, 3, 14)
  },
  // Nobody who has walked the old line has seen one of these there.
  lamp(b, x, y) {
    b.d(black, x, y - 30, 2, 32)
    b.d(black, x - 4, y - 37, 10, 9)
    b.d(light, x - 3, y - 36, 8, 7)
  },
}
/** @type {[number, keyof typeof sights][]} */
const line = [
  [60, 'pine'],
  [96, 'tall'],
  [116, 'lamp'],
  [150, 'pine'],
  [188, 'tall'],
  [240, 'pine'],
  [300, 'tall'],
  [335, 'pine'],
  [420, 'cabin'],
  [490, 'pine'],
  [540, 'tall'],
  [600, 'pine'],
  [800, 'lake'],
  [1130, 'arch'],
  [1200, 'arch'],
  [1236, 'lamp'],
  [1270, 'arch'],
  [1400, 'crystal'],
  [1520, 'crystal'],
  [1580, 'crystal'],
  [1660, 'crystal'],
  [1800, 'pine'],
  [1900, 'tall'],
  [2030, 'pine'],
  [2076, 'lamp'],
  [2120, 'tall'],
  [2450, 'dome'],
]
const long = 3000

// Somebody on the last hill, with something over her ears.
function friend({ d }, x, y, wave) {
  d(black, x - 3, y - 7, 6, 7)
  d(black, x - 3, y - 14, 7, 7)
  d(light, x - 1, y - 11, 4, 3)
  d(dark, x - 5, y - 12, 2, 4)
  d(dark, x + 4, y - 12, 2, 4)
  d(dark, x - 4, y - 15, 9, 1)
  if (wave === null) return
  for (let n = 0; n < 8; n++) d(black, x + 4 + n * 0.3 + (wave * n) / 5, y - 7 - n, 2, 1)
}

/** The old platform, as long as nobody has whistled. `stopped` is what its clock says. */
function platform(b, W, H) {
  const { d, disk } = b
  d(light, 0, 0, W, H)
  d(mid, 0, H * 0.45, W, H)
  for (let x = 0; x < W; x += 2) {
    const y = H * 0.55 - hill(x, 3, 12)
    d(dark, x, y, 2, H)
  }
  const y = Math.round(H * 0.8)
  d(black, 0, y, W, H)
  d(light, 0, y, W, 1)
  d(black, W * 0.62, H * 0.28, 2, H)
  disk(black, W * 0.62 + 1, H * 0.3, 8)
  disk(light, W * 0.62 + 1, H * 0.3, 6)
  // One minute to.
  d(black, W * 0.62 + 1, H * 0.3 - 5, 1, 6)
  d(black, W * 0.62, H * 0.3 - 5, 1, 4)
  d(black, W * 0.12, y - 12, 18, 3)
  d(black, W * 0.12 + 1, y - 9, 2, 9)
  d(black, W * 0.12 + 15, y - 9, 2, 9)
}

/**
 * Paints into a frame of `W` by `H` whose upper left corner is the origin. `u` is how much of the minute has gone,
 * or null for the platform; `met` whether nobody sits on the last hill any more.
 */
export function journey(b, W, H, u, t, met, answered=false, still=false) {
  if (u === null) return platform(b, W, H)
  const { d, disk } = b
  // With the motion turned down the journey is eight still postcards.
  if (still) {
    u = u>=last ? 0.95 : [0.047, 0.145, 0.255, 0.37, 0.47, 0.61, 0.714, 0.83][Math.floor(u*8/last)]
    t=0
  }
  const gone = u * minute
  const white = Math.max(0, Math.min(1, (u - 0.82) / 0.1))
  const snow = u > 0.62 && u < 0.8
  d(light, 0, 0, W, H)
  disk(mid, W * 0.78, H * 0.24, 9)
  disk(light, W * 0.78 + 3, H * 0.24 - 2, 8)
  const ground = Math.round(H * 0.74)
  for (let x = 0; x < W; x += 2) {
    const far = ground - 6 - hill(x + gone * 12, 5, H * 0.34)
    d(white > 0.6 ? light : mid, x, far, 2, H)
  }
  const at = u * (long + W) * (1 / last)
  for (const [place, kind] of line) {
    const x = Math.round(W + place - at)
    if (x <= -140 || x >= W + 140) continue
    sights[kind](b, x, ground + 4)
    if (answered && kind==='cabin') {
      // The same cloth, hanging outside a house on all later journeys.
      pennant(b,x-21,ground+4)
      friend(b,x+18,ground+4,Math.sin(t*3))
    }
  }
  for (let x = 0; x < W; x += 2) {
    const y = ground + 6 - hill(x + gone * near, 9, 7)
    d(snow || white > 0.2 ? light : dark, x, y, 2, H)
    if (!snow && white <= 0.2 && speck(Math.floor(x + gone * near) >> 1, 3, 12) > 0.86)
      d(black, x, y - 3, 1, 3)
  }
  if (snow)
    for (let n = 0; n < 30; n++) {
      const fall = (t * 26 + n * 37) % H
      d(light, (n * 53 - gone * 40 + 8000) % W, fall, 2, 2)
    }
  // Everything has gone by. One hill is left, and it takes its time.
  if (u > last) {
    const k = (u - last) / (1 - last)
    const x = Math.round(W * (1.2 - 1.5 * k))
    for (let v = -70; v < 70; v += 2) d(mid, x + v, ground + 6 - 26 * Math.cos((v / 70) * 1.57), 2, H)
    const lifts = k > 0.32 ? Math.sin(t * 5) : null
    if (!met) friend(b, x, ground - 19, lifts)
    if (answered) pennant(b,x-9,ground-19)
  }
  // The posts of the line, close by.
  const post = 150 - ((gone * near * 2) % 150)
  if (u < last && !still) d(black, post, 0, 3, H)
}

function pennant({d},x,y) {
  d(black,x,y-26,1,27)
  for(let i=0;i<4;i++) {
    d(black,x-13+i*3,y-26,4,8)
    d(light,x-12+i*3,y-25+(i%2)*3,3,3)
  }
}
