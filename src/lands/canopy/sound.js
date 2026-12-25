import { windAt } from '../kit/parts/currents/winds.js'
import { at } from '../kit/place.js'
import { source } from '../sound/source.js'
import { airs } from '../sound/airs.js'
import { gustIn } from './parts/wind.js'
import { yOf } from './squares.js'

// Over the crowns the wind has a high voice and in the Street a low one. In the lee it has none, and there one
// hears everything else.
const voice = {
  always: true,
  start: (it) => (it.air = it.gust = 0),
  step(it, w) {
    const h = w.hero
    if (!h || w.landOf(h.x, h.y - 8) !== it.land) return
    if (w.ticks % 6 === 0) {
      it.air = Math.abs(windAt(w, h.x, h.y - 16)) / 240
      it.lanes ??= it.land.things.filter((one) => one.parts && one.dir)
      const lane = it.lanes.find((one) => one.kind.wind?.(one, h.x, h.y - 16))
      it.gust = lane ? gustIn(lane, h.x) : 0
    }
    if (it.air < 0.1) return
    const high = h.y < yOf(16)
    w.hold('wind', {
      id: it.id,
      pitch: (high ? 4 : 0) + 4 * it.gust,
      gain: Math.min(0.75, 0.22 + 0.25 * it.air + 0.25 * it.gust),
    })
  },
}

const hears = (col, row, options) => at(col, row, source({ range: 300, free: true, ...options }))
export const sounds = [
  at(100, 5, { kind: voice, id: 'wind-voice', free: true }),
  // Under the grass somebody breathes, very slowly.
  hears(72, 21, { sound: 'great-breath', every: 10, range: 520, when: '!flown' }),
  hears(52, 73, { sound: 'frog', every: 7.3, range: 420 }),
  hears(101, 51, { sound: 'tock', every: 2, range: 260 }),
  hears(194, 34, { sound: 'fire', every: 1.9, range: 220 }),
  hears(74, 69, { sound: 'steam', every: 9, range: 260 }),
  hears(16, 51, { sound: 'tick', every: 3.8, volume: 0.26, range: 180 }),
].flat()

// The inn and Ash's kitchen are behind bark. The shaft drips between landings.
const inn = {
  breath: [240, 1.3, 0.022],
  small: [
    ['spoon', 5.2, 0.38],
    ['porcelain', 9, 0.3],
    ['behind:talk', 12, 0.75],
  ],
}
const shaft = {
  breath: [190, 1, 0.028],
  small: [
    ['drip', 4.1, 0.5],
    ['wood', 17, 0.32],
  ],
}
// The moving lanes supply the upper wind. Only the loaded branches creak.
const crowns = {
  ...airs.treetops,
  breath: [340, 0.9, 0.02],
  small: airs.treetops.small.filter(([name]) => !name.includes('bough')),
}
const rooms = {
  '0,1': airs.den,
  '2,1': inn,
  '4,1': airs.parlour,
  '2,2': shaft,
}
export const voiced = (room) => ({ ...room, air: rooms[room.at.join()] ?? room.air ?? crowns })

export function music(w, land) {
  const { x, y, gliding } = w.hero
  const col = Math.floor((x - land.left) / 640)
  const row = Math.floor((y - land.top - 8) / 320)
  if (gliding) {
    const joined = land.state.flyingFinches ?? 0
    return { mix: { lead: 1, second: joined / 8, floor: 0, beat: 0, run: 0 } }
  }
  if (row === 3) return { room: col === 2 ? 'speaker' : 'far' }
  if ((col === 0 && row === 1) || (col === 1 && row === 2)) return { room: 'wall' }
  return {}
}
