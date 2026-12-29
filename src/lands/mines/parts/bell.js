import { ink } from '../../../art/brush.js'
import { brass, wood } from '../../kit/parts/rides/art.js'
import { load } from '../../kit/parts/loads/load.js'

// The hand bell of the Fifth Cup. In her hands it is quiet, for her hand lies round it. Wherever it is set down
// or lands it rings once, and it has all three voices. The room plays the rest.
const carries = 480
// As high over the ground as the middle of what listens.
const up = 24

function draw({ d }) {
  // A turned handle, and under it a skirt that flares.
  d(ink, 5, 0, 6, 9)
  d(wood.face, 6, 1, 4, 7)
  d(wood.light, 6, 1, 1, 7)
  d(wood.dark, 6, 4, 4, 1)
  const half = [3, 4, 5, 5, 5, 6, 6, 7, 8]
  for (const [n, k] of half.entries()) {
    d(ink, 8 - k, 8 + n, 2 * k, 1)
    d(brass.face, 9 - k, 8 + n, 2 * k - 2, 1)
    d(brass.light, 9 - k, 8 + n, Math.max(1, k - 3), 1)
    d(brass.dark, 5 + k, 8 + n, 2, 1)
  }
  d(ink, 0, 16, 16, 2)
  d('#fff3bb', 1, 16, 9, 1)
  d(ink, 6, 18, 4, 2)
  d(brass.dark, 7, 18, 2, 1)
}

const bell = {
  start(it) {
    it.rungAt = -99
    it.held = false
  },
  // Set down gently it has not fallen at all, and still it rings.
  step(it, w) {
    if (w.carried === it) it.held = true
    else if (it.held && it.under) {
      it.held = false
      ring(it, w)
    }
  },
  live(it, b, w, t, x, y) {
    const past = w.time - it.rungAt
    if (past > 0.7) return
    const way = w.reduced ? 1 : Math.floor(past * 9) % 2 ? 1 : -1
    for (const side of [-1, 1]) {
      b.d('#fff3bb', x + side * (11 + way), y - 12, 1, 7)
      b.d(brass.light, x + side * (14 + way), y - 10, 1, 4)
    }
  },
}

function ring(it, w) {
  if (w.time - it.rungAt < 0.5) return
  it.rungAt = w.time
  w.call('bell', it.x, it.y - up, it, carries, { sound: 'handbell', note: 3 })
}

export const handBell = (options) => ({
  ...load({
    name: 'hand-bell',
    w: 16,
    h: 20,
    weight: 0.5,
    paint: draw,
    start: bell.start,
    step: bell.step,
    live: bell.live,
    onLand: ring,
  }),
  touchedBy: {key: ring, fork: ring},
  ...options,
})
