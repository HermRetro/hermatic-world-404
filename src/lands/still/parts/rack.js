import { still } from '../../kit/paint/decor.js'

// The shelf the eight bottles stand on: a plank on three trestles, cut for them.
const [ink, dark, wood, light] = ['#2a2440', '#5a3142', '#8f4d49', '#ffcc87']
const long = 148
const plank = still(long, 18, ({ d }) => {
  for (const u of [8, 70, long - 14]) {
    d(ink, u, 4, 7, 14)
    d(dark, u + 1, 5, 5, 13)
    d(wood, u + 1, 5, 1, 13)
  }
  d(ink, 0, 0, long, 6)
  d(wood, 1, 1, long - 2, 4)
  d(light, 1, 1, long - 2, 1)
})
export const shelfHigh = 18
export const rack = () => ({
  kind: { layer: -2, paint: (it, b) => plank(b.ctx, it.x, it.y) },
  id: 'rack',
  w: long,
  h: 18,
})
