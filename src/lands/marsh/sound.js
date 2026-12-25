import { airs } from '../sound/airs.js'

// Only the first footfall of an approaching bird takes a bar away.
export const sound = {
  silent(w, { state }) {
    if (w.hero.old) return false
    return w.time < state.stillUntil || (w.time >= state.beforeStep && w.time < state.footDown)
  },
}

export function music(w, land) {
  if (!w.hero.old && w.on(land, 'low')) return { mix: 0 }
  return { mix: w.time < land.state.quieterUntil ? 0.16 : 1 }
}

export function makeRoom(it, w, range) {
  if (Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < range) it.land.state.quieterUntil = w.time + 1.5
}

// What one hears without looking. There is hardly any music here, and in some places none: where something has a
// note of its own, or where somebody is asleep. Frogs keep time; two of them agree, a third does not.
const frogs = [
  ['frog', 3.66, 0.8, 'night'],
  ['frog', 7.32, 0.5, 'night'],
  ['frog', 9.7, 0.45],
]
const shore = [
  ['lapping', 4.3, 0.5],
  ['plip', 6.1, 0.35],
  ['rain', 1.3, 0.5, 'rain'],
]
const over = (small, breath = [760, 0.6, 0.03]) => ({ breath, small })

/** @type {Record<string, { air: any, music?: number }>} */
const heard = {
  // The fog has its own way with everything beyond the lamp.
  'the hill': {
    music: 0.45,
    air: over(
      [['cricket', 2.9, 0.5, 'night'], ['behind:steps', 17, 0.8], ['snail', 27, 0.3], ...shore],
      airs.fog.breath,
    ),
  },
  // An organ is thinking somewhere in the reeds, and does not come to a decision.
  'the reeds': {
    music: 0.7,
    air: over([
      ...frogs,
      ['rustle', 3.1, 0.5],
      ['behind:organ', 13, 0.6],
      ['duck', 37, 0.4, 'day'],
      ['bee', 13, 0.4, 'day'],
      ...shore,
    ]),
  },
  // Somebody moves about overhead, where nothing is.
  'the still water': {
    music: 0.3,
    air: over(
      [
        ['plip', 3.7, 0.5],
        ['lapping', 7.1, 0.4],
        ['behind:creak', 13, 0.7],
        ['behind:steps', 23, 0.7],
        ['rain', 1.7, 0.3, 'rain'],
      ],
      [300, 0.8, 0.026],
    ),
  },
  'the attic': {
    music: 0.25,
    air: over(
      [
        ['wood', 11, 0.35],
        ['kettle', 21, 0.35],
        ['behind:lapping', 6.3, 0.6],
        ['fire', 2.7, 0.35],
        ['rain', 1.1, 0.5, 'rain'],
      ],
      [190, 1.2, 0.014],
    ),
  },
  'the cloakroom': {
    music: 0.15,
    air: over(
      [
        ['cloak', 14, 0.4],
        ['behind:talk', 19, 0.8],
        ['behind:lapping', 5.1, 0.7],
        ['coin', 41, 0.2],
      ],
      [160, 1.4, 0.02],
    ),
  },
  'the halt': {
    music: 0.6,
    air: over([
      ['twang', 23, 0.25],
      ['chain', 17, 0.3],
      ['behind:whistle', 53, 0.8],
      ['frog', 7.32, 0.5, 'night'],
      ...shore,
    ]),
  },
  // Springs settle, and far down a train that has not run for years goes over a joint.
  'the ghost train': {
    music: 0,
    air: {
      breath: [150, 1.6, 0.04],
      hum: [31, 0.014],
      small: [
        ['drip', 3.4, 0.7],
        ['spring', 19, 0.3],
        ['behind:joint', 11, 0.8],
        ['behind:giggle', 31, 0.6],
        ['creak', 13, 0.3],
      ],
    },
  },
  'the top of the Needle': {
    music: 0.4,
    air: over(
      [
        ['wind', 9, 0.4],
        ['heron', 43, 0.4],
        ['behind:lapping', 7, 0.6],
      ],
      [980, 0.6, 0.045],
    ),
  },
  'the long water': {
    music: 0.55,
    air: over(
      [...shore, ['creak', 11, 0.25], ['bubble', 13, 0.4], ['frog', 14.64, 0.4, 'night']],
      [520, 0.7, 0.034],
    ),
  },
  'the long pier': {
    music: 0.55,
    air: over(
      [...shore, ['creak', 9, 0.3], ['rope', 17, 0.3], ['fish', 23, 0.4], ['heron', 43, 0.5]],
      [560, 0.7, 0.034],
    ),
  },
  'the nest': {
    music: 0.4,
    air: over(
      [
        ['rustle', 4.7, 0.5],
        ['bough', 9, 0.4],
        ['wings', 23, 0.4],
        ['wind', 17, 0.3],
      ],
      [900, 0.7, 0.04],
    ),
  },
  // Through a wall, all of it, with an organ behind it.
  'the fair below': {
    music: 0.25,
    air: {
      ...airs.below,
      small: [
        ['bubble', 5, 0.7],
        ['behind:organ', 7.3, 0.5],
        ['behind:iron', 19, 0.8],
        ['behind:hull', 31, 0.7],
        ['plip', 5.1, 0.4],
      ],
    },
  },
  'the wheel below': {
    music: 0.25,
    air: {
      ...airs.below,
      small: [
        ['bubble', 4.1, 0.7],
        ['behind:organ', 6.1, 0.5],
        ['behind:creak', 9.7, 0.9],
        ['behind:chain', 23, 0.7],
      ],
    },
  },
  'the mill loft': {
    music: 0.35,
    air: over(
      [
        ['wood', 13, 0.4],
        ['mouse', 19, 0.4],
        ['paper', 23, 0.3],
        ['behind:wheels', 37, 0.5],
        ['rain', 1.1, 0.5, 'rain'],
        ['owl', 29, 0.4, 'night'],
      ],
      [240, 1.1, 0.022],
    ),
  },
  // Reeds are cut by day, and everything she has built talks at night.
  "Osa's yard": {
    music: 0.75,
    air: over([
      ['snap', 7.3, 0.3, 'day'],
      ['scrape', 11, 0.25, 'day'],
      ['hull', 13, 0.35, 'night'],
      ['bee', 17, 0.4, 'day'],
      ['frog', 7.32, 0.6, 'night'],
      ['cricket', 1.9, 0.6, 'night'],
      ...shore,
    ]),
  },
  'where the lights sleep': {
    music: 0.2,
    air: {
      breath: [280, 1.8, 0.018],
      hum: [50, 0.006],
      small: [
        ['drip', 7.1, 0.5],
        ['chime', 9.7, 0.18],
        ['snore', 17, 0.12],
        ['sigh', 29, 0.15],
      ],
    },
  },
  // The quiet room. The tree itself is heard, and nobody else.
  'the hollow trunk': {
    music: 0,
    air: over(
      [
        ['creak', 11, 0.55],
        ['wood', 19, 0.3],
        ['behind:great-breath', 23, 0.4],
      ],
      [210, 1.5, 0.02],
    ),
  },
  'frog hall': {
    music: 0.3,
    air: over([['cricket', 1.9, 0.6, 'night'], ['fish', 19, 0.4], ...shore]),
  },
  // What sounds here is the rain.
  'the rain cellar': {
    music: 0,
    air: { breath: [330, 1.4, 0.022], hum: [38, 0.008], small: [['behind:rain', 3.1, 0.5]] },
  },
  'the last dry place': {
    music: 0.8,
    air: over([
      ...frogs,
      ['bird', 7, 0.5, 'day'],
      ['cricket', 2.3, 0.7, 'night'],
      ['rustle', 9, 0.4],
      ...shore,
    ]),
  },
  "the hares' shaft": {
    music: 0.35,
    air: {
      breath: [230, 1.5, 0.026],
      small: [
        ['scuttle', 7, 0.4],
        ['dig', 13, 0.4],
        ['chew', 17, 0.35],
        ['behind:talk', 23, 0.6],
        ['behind:porcelain', 11, 0.5],
      ],
    },
  },
}
const above = {
  'over the hill': 'the hill',
  'over the reeds': 'the reeds',
  'over the halt': 'the halt',
  'over the last dry place': 'the last dry place',
}

/** Every room with what is heard in it. */
export const withAirs = (rooms) =>
  rooms.map((room) => {
    const own = heard[above[room.name] ?? room.name]
    return own ? { air: { ...own.air, music: own.music }, ...room } : room
  })
