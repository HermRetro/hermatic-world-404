import { tint, drift, speck } from '../../kit/paint/raster.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'

// The sky the train stands in. On board it is always evening, whatever the hour on the road may be: stars
// over the roofs, a glow low down and, far below the rails, a sea of clouds.
export const top = -2520
export const foot = -1230
const wide = 640
const high = foot - top

const heights = [-2520, -2260, -2090, -1950, -1840, -1750, -1670, -1590, foot]
const shades = [
  '#090c22',
  '#0e1230',
  '#151840',
  '#201f50',
  '#2e285c',
  '#402f64',
  '#553868',
  '#6d4468',
  '#6d4468',
].map((one) => tint(one))

const clouds = [
  { y: -1500, rise: 34, tones: ['#a8687a', '#7e4c70', '#694468'], seed: 5, stretch: 0.012 },
  { y: -1452, rise: 40, tones: ['#8f5a7c', '#5f4070', '#4c3866'], seed: 6, stretch: 0.009 },
  { y: -1398, rise: 46, tones: ['#6f5084', '#443668', '#352e5c'], seed: 7, stretch: 0.007 },
  { y: -1336, rise: 50, tones: ['#544880', '#2c2a56', '#1d2048'], seed: 8, stretch: 0.006 },
].map((one) => ({ ...one, tones: one.tones.map((tone) => tint(tone)) }))

const ordered = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

// Drifts that meet themselves at both edges, so that the picture can stand beside itself.
const looped = (x, seed, stretch) => {
  const k = x / wide
  return drift(x * stretch, seed, 40) * (1 - k) + drift((x - wide) * stretch, seed, 40) * k
}

function crest({ y, rise, seed, stretch }, x) {
  const puffs =
    Math.abs(Math.sin((x / wide) * Math.PI * 12 + seed)) * 7 +
    Math.abs(Math.sin((x / wide) * Math.PI * 28 + seed * 2)) * 3
  return y - rise * looped(x, seed, stretch) - puffs
}

let picture = null
function night() {
  if (picture) return picture
  picture = canvas(wide, high)
  const ctx = picture.getContext('2d')
  const image = ctx.createImageData(wide, high)
  const dots = new Uint32Array(image.data.buffer)
  const crests = clouds.map((one) => Array.from({ length: wide }, (_, x) => crest(one, x)))
  for (let v = 0; v < high; v++) {
    const y = top + v
    const n = Math.max(0, heights.findIndex((from) => y < from) - 1)
    // Broad quiet bands, and grain only where one goes over into the next.
    const part = 0.5 + 2.6 * ((y - heights[n]) / (heights[n + 1] - heights[n]) - 0.5)
    for (let x = 0; x < wide; x++) {
      const threshold = (ordered[((v >> 1) % 4) * 4 + ((x >> 1) % 4)] + 0.5) / 16
      let tone = shades[part > threshold ? n + 1 : n]
      for (const [i, one] of clouds.entries()) {
        const deep = y - crests[i][x]
        if (deep >= 0) tone = one.tones[deep < 2 ? 0 : deep < 16 + 8 * speck(x >> 2, i, 9) ? 1 : 2]
      }
      dots[v * wide + x] = tone
    }
  }
  ctx.putImageData(image, 0, 0)
  for (let i = 0; i < 520; i++) {
    const [x, k] = [Math.floor(speck(i, 1, 30) * wide), speck(i, 2, 30)]
    const y = Math.floor(k * k * 800)
    ctx.fillStyle = ['#fff3bb', '#c9d8f0', '#8fa0d0', '#5f6aa0'][i % 9 ? 2 + (i % 2) : i % 2]
    ctx.fillRect(x, y, 1, 1)
    if (i % 47 === 0) {
      ctx.fillRect(x - 2, y, 5, 1)
      ctx.fillRect(x, y - 2, 1, 5)
    }
  }
  return picture
}

/** Paints it over whatever is there; `from` and `W` are the left edge and the width of the view. */
export function nightSky(ctx, from, W) {
  // It goes along with her almost as fast as she does.
  const lag = Math.round(from * 0.92)
  const first = Math.floor((from - lag) / wide) * wide + lag
  for (let x = first; x < from + W; x += wide) ctx.drawImage(night(), x, top)
}
