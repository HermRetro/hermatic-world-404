import { airs as beds } from '../sound/airs.js'

// What the town sounds like. Its waltz limps: in every second bar a beat is missing. From the floor of the post
// office, where a clock still goes, the beat is there, and on the old page nothing was ever missing.

/** One air for each house. The last number is how loud, the one before how many seconds between. */
const airs = {
  // It rains, from below.
  eleven: {
    breath: [520, 1, 0.02],
    small: [
      ['drip', 1.7, 0.4],
      ['creak', 11, 0.5],
      ['behind:steps', 19, 0.9],
      ['settle', 23, 0.5],
    ],
  },
  round: {
    breath: [260, 1.6, 0.024],
    hum: [45, 0.008],
    small: [
      ['tick', 2, 0.3],
      ['creak', 7, 0.45],
      ['behind:bell', 43, 0.6],
    ],
  },
  steep: {
    breath: [420, 1, 0.026],
    small: [
      ['shutter', 17, 0.4],
      ['behind:radio-far', 31, 0.7],
      ['behind:steps', 13, 0.8],
      ['spoon', 23, 0.35],
    ],
  },
  school: {
    breath: [230, 1.4, 0.016],
    small: [
      ['chalk', 19, 0.35],
      ['wood', 9, 0.35],
      ['behind:giggle', 41, 0.6],
      ['paper', 27, 0.3],
    ],
  },
  post: {
    breath: [180, 1.2, 0.014],
    small: [
      ['stamp', 13, 0.35],
      ['paper', 7, 0.4],
      ['slide', 37, 0.3],
    ],
  },
  theatre: {
    breath: [160, 1.8, 0.02],
    small: [
      ['wood', 15, 0.4],
      ['cloth', 21, 0.35],
      ['cough', 53, 0.3],
      ['moth', 11, 0.3],
    ],
    music: 0.8,
  },
  // Very near: one walks between their suppers.
  lane: {
    breath: [310, 1.2, 0.018],
    small: [
      ['spoon', 5.3, 0.4],
      ['porcelain', 8.7, 0.35],
      ['behind:talk', 11, 1],
      ['kettle', 29, 0.4],
      ['drip', 13, 0.5],
    ],
    music: 0.85,
  },
  lamps: {
    breath: [700, 0.8, 0.012],
    small: [
      ['glass', 9, 0.25],
      ['chain', 21, 0.3],
      ['wire', 31, 0.25],
    ],
  },
  tower: {
    breath: [150, 1.8, 0.03],
    small: [
      ['rubble', 13, 0.4],
      ['behind:great-bell', 61, 0.5],
      ['drip', 7, 0.6],
      ['wings', 23, 0.35],
    ],
  },
  bench: {
    breath: [200, 1.4, 0.016],
    small: [
      ['wood', 7, 0.45],
      ['tick', 1.1, 0.25],
      ['creak', 16, 0.4],
    ],
  },
  inn: {
    breath: [210, 1.4, 0.02],
    small: [
      ['fire', 2.2, 0.6],
      ['purr', 12, 0.3],
      ['porcelain', 15, 0.3],
      ['behind:hum', 33, 0.7],
    ],
  },
  cellar: {
    breath: [140, 1.8, 0.026],
    small: [
      ['drip', 4.7, 0.7],
      ['paper', 17, 0.3],
      ['behind:knock', 37, 0.7],
    ],
    music: 0.6,
  },
  // Behind so many doors there is always a little wind of somewhere else.
  doors: {
    breath: [600, 0.8, 0.034],
    small: [
      ['door', 27, 0.25],
      ['behind:gull', 31, 0.6],
      ['wood', 9, 0.4],
      ['creak', 13, 0.4],
    ],
  },
}

// The balcony clock belongs to both pages. Let the waltz count its third beat.
const street = {
  ...beds.street,
  small: beds.street.small.filter(([name]) => name !== 'behind:clock'),
}

export function clock(land, w) {
  const beat = Math.floor(w.bar * 3)
  const last = land.state.clockBeat
  land.state.clockBeat = beat
  if (last !== 1 || beat !== 2 || w.time < land.state.nextTick) return
  land.state.nextTick = w.time + w.barLong * 0.6
  const x = land.left + 90 * 16
  const y = land.top + 33 * 16
  w.noise('tock', x, y, { pitch: 0.74, volume: 0.65, range: 1480, depth: 0.18 })
}

// By column and row: its air, and how the waltz is heard there.
const quiet = { beat: 0, run: 0, second: 0 }
const places = {
  '0,0': [airs.eleven, { room: 'wall' }],
  '1,0': [airs.round, { mix: { beat: 0 } }],
  '2,0': [airs.steep, {}],
  '3,0': [airs.school, { room: 'far', mix: { second: 0.4 } }],
  '0,1': [street, { room: 'far', mix: { beat: 0.5 } }],
  '1,1': [street, { room: 'hall' }],
  '2,1': [airs.post, { whole: 1 }],
  '3,1': [airs.theatre, { room: 'hall' }],
  '0,2': ['cistern', { room: 'wall', mix: { beat: 0 } }],
  '1,2': [street, { room: 'hall' }],
  '2,2': [airs.lane, { mix: { beat: 0.7 } }],
  '3,2': [airs.lamps, { room: 'wall', mix: { beat: 0.4 } }],
  '0,3': [airs.tower, { room: 'far', mix: quiet }],
  '1,3': [airs.tower, { room: 'far', mix: quiet }],
  '2,3': [airs.bench, { room: 'wall', mix: { beat: 0.4 } }],
  '3,3': [airs.inn, { whole: 1 }],
  // The armchair is for listening to everybody else.
  '0,4': ['hush', null],
  // Nearly nothing, and somebody breathes.
  '1,4': [{ breath: [90, 1.4, 0.05], small: [['great-breath', 9, 0.5], ['drip', 11, 0.5]], music: 0.5 }, { room: 'far', mix: quiet }], // prettier-ignore
  '2,4': [airs.cellar, { room: 'wall', mix: quiet }],
  '3,4': [airs.doors, { room: 'far', mix: { beat: 0, second: 0.5 } }],
}

/** As if from a small loudspeaker two streets off, and with every beat. */
const then = { whole: 1, room: 'speaker' }
const heard = (music) => (w) => (w.hero.old ? then : music)

export const sound = {
  like: 'undercroft',
  steps: { 1: 'dirt', 2: 'stone', 4: 'paper', 5: 'stone', 6: 'stone' },
}

/** The rooms with what is heard in them. */
export const voiced = (rooms) =>
  rooms.map((room) => {
    const [air, music] = places[room.at.join()] ?? []
    if (!air) return room
    return { ...room, air, ...(music && { music: heard(music) }) }
  })
