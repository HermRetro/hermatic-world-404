import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { slats } from '../country/slats.js'
import { plank } from '../furniture/set.js'
import { trunk } from './trunk.js'

// A toy train under glass. Wound up, everything in it goes except the train.
const right = 'gomhcspwtarf'
const [wide, high] = [116, 74]
const R = Math.round
const around = 12 * 13

const stand = still(wide, high, (b, w, h) => {
  const { d } = b
  // It stands on two cases, like everything here.
  trunk(b, 34, h, 52, 20, 2)
  trunk(b, 86, h, 46, 20, 3)
  plank(d, ink, 3, h - 26, w - 6, 5, ['#ffcc87', '#a85c50'])
  d('#1c2348', 7, h - 68, w - 14, 41)
  d('#283566', 7, h - 44, w - 14, 17)
  for (let n = 0; n < 17; n++) d('#8993ae', 10 + ((n * 37) % 94), h - 66 + ((n * 23) % 19), 1, 1)
})
const glass = still(wide, high, ({ d }, w, h) => {
  for (const x of [5, w - 8]) {
    d(ink, x, h - 71, 3, 45)
    d('#ffcc87', x + 1, h - 70, 1, 43)
  }
  d(ink, 4, h - 73, w - 8, 5)
  d('#ed965b', 5, h - 72, w - 10, 2)
  for (const x of [16, 21, 74])
    for (let v = 0; v < 22; v++) d('#ffffff30', x + (v >> 1), h - 32 - v, 2, 1)
})

const kind = {
  layer: -1,
  start: (it) => (it.went = it.pace = 0),
  step(it, w, dt) {
    const on = !!w.on(it.land, it.runs)
    it.pace += ((on ? 1 : 0) - it.pace) * Math.min(1, dt * 1.5)
    if (!on && it.pace < 0.02) return void (it.pace = 0)
    const before = Math.floor(it.went / 13)
    it.went += dt * 13 * it.pace
    if (Math.floor(it.went / 13) !== before) w.noise('tick', it.x, it.y - 40, { soft: true })
  },
  paint(it, b, w) {
    const { ctx, d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    stand(ctx, x, y)
    const gone = w.reduced ? Math.floor(it.went / 13) * 13 : it.went
    const from = x - 47
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 50, y - 68, 100, 41)
    ctx.clip()
    // The tin country, hung in its right order, goes by behind the train and comes back below it.
    for (let n = 0; n < 12; n++) {
      const way = (((n * 13 - gone) % around) + around) % around
      const u = R(way) - 13
      if (u < 96) {
        d(ink, from + u, y - 58, 12, 12)
        d('#77708c', from + u + 1, y - 57, 10, 10)
        slats[right[n]].small(ctx, from + u + 2, y - 56, 8)
      } else {
        const back = from + 96 - R((u - 96) * 2.1)
        d(ink, back, y - 33, 9, 4)
        d('#4d5a86', back + 1, y - 32, 7, 2)
      }
    }
    // Ten carriages, soldered to the spot.
    d('#a9b4c4', x - 48, y - 39, 96, 1)
    for (let n = 0; n < 10; n++) {
      const u = x - 46 + n * 9
      d(ink, u, y - 48, 8, 8)
      d(['#a45658', '#d4825f', '#5d8a5e', '#7a4260', '#a85c50'][n % 5], u + 1, y - 47, 6, 6)
      d('#fff3bb', u + 2, y - 45, 1, 2)
      d('#fff3bb', u + 5, y - 45, 1, 2)
      d(ink, u + 1, y - 40, 2, 2)
      d(ink, u + 5, y - 40, 2, 2)
    }
    d(ink, x + 41, y - 52, 3, 5)
    // And somebody of tin walks and walks.
    const step = it.pace && !w.reduced ? Math.floor(it.went / 4) % 2 : 0
    disk(ink, x, y - 34, 7, 4)
    disk('#a9a2c0', x, y - 34, 6, 3)
    disk('#a9a2c0', x + 7, y - 35, 3, 3)
    d('#77708c', x + 10, y - 35, 1, 5)
    for (const [n, u] of [-4, -1, 3].entries()) d('#77708c', x + u + ((n + step) % 2), y - 31, 2, 3)
    ctx.restore()
    glass(ctx, x, y)
    d(peach, x - 14, y - 25, 28, 1)
    d(cream, x + 48, y - 60, 1, 8)
    if (it.pace) emit(ctx, x, y - 46, 58, 0xffcc87, 0.8 * it.pace)
  },
}

/** Goes while the signal `runs` is on: the keyhole in its plinth sets it. */
export const toytrain = (more = {}) => ({
  kind,
  id: 'toytrain',
  era: 'now',
  w: wide,
  h: high,
  free: true,
  ...more,
})
