import { at } from '../kit/place.js'
import { source } from '../sound/source.js'

// What is heard here besides what she wakes herself.

/** Planks are hollow, needles of crystal are thin, and the felt swallows her feet. */
export const sound = { steps: { 1: 'stone', 2: 'wood', 3: 'metal', 4: 'ice', 5: false, 6: 'ice' } }

/**
 * One low tone that is held. Far out at the Night Watch it is almost gone, and close to the heart it fills the
 * hall. Once the four have been struck in time the mine hums their song over it.
 */
export function music(w, land) {
  const [col, row] = [(w.hero.x - land.left) / 16, (w.hero.y - land.top) / 16]
  const sung = w.on(land, 'heart')
  if (col > 120 && row < 20) return { mix: { floor: 0.3, second: sung ? 0.12 : 0 }, room: 'far' }
  const near = Math.max(0, 1 - Math.hypot(col - 104, (row - 42) * 1.5) / 60)
  // Una hums at her desk, and does not know it.
  const humming = col > 40 && col < 80 && row < 16 ? 0.14 : 0
  return {
    mix: { floor: 0.5 + 0.4 * near, lead: humming, second: sung ? 0.22 + 0.3 * near : 0 },
    room: row < 60 ? 'hall' : 'wall',
  }
}

// No stray crystal notes among the stones that answer her.
export const vault = {
  breath: [165, 1.6, 0.022],
  small: [
    ['drip', 8.3, 0.5],
    ['behind:rumble', 39, 0.6],
    ['creak', 17, 0.32],
  ],
}
export const shaft = {
  breath: [320, 1.1, 0.024],
  small: [
    ['behind:chain', 14, 0.45],
    ['drip', 9.1, 0.4],
    ['creak', 23, 0.35],
  ],
}

const quietly = (col, row, options) =>
  at(col, row, source({ range: 260, volume: 0.5, free: true, ...options }))

/** Things that make a noise where they are drawn. */
export const voices = [
  quietly(151, 13, { id: 'sounds-stove', sound: 'fire', every: 3.1, when: 'home:overflow-4' }),
  quietly(132, 35, { id: 'sounds-wheels', sound: 'tick', every: 2.7, volume: 0.35 }),
  quietly(52, 13, { id: 'sounds-pencil', sound: 'pencil', every: 9, volume: 0.3 }),
  // Who sits still hears more: the two faces breathe, the shaft draws air, somebody walks far off.
  quietly(5, 35, { id: 'sounds-mouth', sound: 'great-breath', every: 7, hidden: true, range: 380 }),
  quietly(4, 55, { id: 'sounds-second', sound: 'great-breath', every: 9, hidden: true, range: 380 }),
  quietly(114, 6, { id: 'sounds-shaft', sound: 'gust', every: 11, hidden: true, range: 480 }),
  quietly(127, 13, {
    id: 'sounds-watch',
    sound: 'steps',
    every: 1.6,
    hidden: true,
    volume: 0.25,
    range: 420,
  }),
  quietly(69, 24, { id: 'sounds-chain', sound: 'chain', every: 13, volume: 0.25, range: 300 }),
]
