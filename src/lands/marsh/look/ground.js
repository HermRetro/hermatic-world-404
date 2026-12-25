import { drift, speck, tint } from '../../kit/paint/raster.js'
import { earth, masonry, timber } from '../../kit/paint/matter.js'

/** Wood that is still standing: a warm edge, and a grain that runs up and down. */
function bark() {
  const rim = ['#c9b48c', '#978677', '#6d6262'].map((one) => tint(one))
  const grain = ['#2b2436', '#3a303f', '#4a4450', '#5b5058'].map((one) => tint(one))
  const [dark, deep] = ['#211c30', '#1b1a2c'].map((one) => tint(one))
  return {
    soft: true,
    deep: '#1b1a2c',
    stones: null,
    tone(x, y, up, down, across) {
      const edge = Math.min(up, down + 1, across + speck(x, y >> 2, 6))
      if (edge < 1) return rim[0]
      if (edge < 2) return rim[up < 3 ? 0 : 1]
      if (edge < 4) return rim[2]
      const bend = 5 * Math.sin(y * 0.021) + 2.5 * Math.sin(y * 0.063 + 1)
      const n = drift((x + bend) * 0.27, y * 0.022, 15)
      if (n < 0.24) return dark
      if (edge > 44) return n > 0.66 ? grain[0] : deep
      return grain[Math.min(3, Math.floor((n - 0.2) * 4.4))]
    },
  }
}

export const materials = {
  // Peat with short grass on it.
  1: earth({
    floor: ['#a9b27a', '#6f8a5e', '#3d4f50', '#2a3743'],
    roof: ['#5d6f5f', '#2a3743', '#1b2436'],
    side: ['#5d6f5f', '#2a3743', '#1b2436'],
    deep: '#11172f',
    joint: '#1b2436',
    fleck: '#e2d79a',
    stones: ['#0e1428', '#1b2436', '#243040', '#2f3d49'],
  }),
  // Boards that have been wet for as long as anybody remembers.
  2: timber({
    face: '#4a4450',
    light: '#6d6262',
    rim: '#c9b48c',
    gap: '#1a1a2e',
    dark: '#383645',
    nail: '#978677',
    deep: '#1d1d31',
  }),
  // The paint of the fair, gone pale.
  3: timber({
    face: '#694459',
    light: '#9f514b',
    rim: '#ffcc87',
    gap: '#2c1c38',
    dark: '#54374f',
    nail: '#c57351',
    deep: '#2c1c38',
  }),
  // The Needle: rock as black as the water, with a cold edge.
  4: earth({
    floor: ['#a9cfc4', '#3a6a70', '#1d3d4a', '#13263a'],
    roof: ['#3a6a70', '#1d3d4a', '#13263a'],
    side: ['#3a6a70', '#1d3d4a', '#13263a'],
    deep: '#0b1428',
    joint: '#13263a',
    fleck: '#dff2d2',
    stones: ['#070b18', '#0e1a2c', '#13263a', '#1d3d4a'],
  }),
  5: bark(),
  6: masonry({
    face: '#3d4f50',
    light: '#5d6f5f',
    rim: '#8b9a74',
    mortar: '#1b2436',
    worn: '#2a3743',
    cap: ['#e2d79a', '#8b9a74'],
    deep: '#11172f',
  }),
}
