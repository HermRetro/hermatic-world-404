import { ink, peach } from '../../../../art/brush.js'
import { load } from './load.js'

const R = Math.round

function paintBarrel({ d }, w, h) {
  const staves = ['#74384b', '#c87758', '#a7564a', '#79404b', '#533044']
  for (let v = 0; v < h; v++) {
    const half = 6 + R(2 * Math.sin((Math.PI * v) / (h - 1)))
    const x = w / 2
    d(ink, x - half, v, 2 * half)
    for (let i = 0; i < 5; i++) {
      const from = R(x - half + 1 + ((2 * half - 2) * i) / 5)
      d(staves[i], from, v, R(x - half + 1 + ((2 * half - 2) * (i + 1)) / 5) - from)
    }
  }
  for (const v of [0, 4, 13, 17]) {
    const half = v % 17 ? 8 : 7
    d(ink, w / 2 - half, v, 2 * half, 3)
    d('#64526a', w / 2 - half + 1, v + 1, 2 * half - 2)
    d('#da8d71', w / 2 - half + 2, v + 1, 6)
    d(peach, w / 2 - half + 3, v + 1, 2)
  }
  d(peach, 3, 0, 9)
  d(ink, 9, 9, 2, 2)
}

/** A barrel floats high, carries her across water, and rolls down slopes or wherever she pushes it. */
export const barrel = (more = {}) =>
  load({
    name: 'barrel',
    w: 16,
    h: 20,
    paint: paintBarrel,
    floats: true,
    solid: true,
    rolls: true,
    ...more,
  })
