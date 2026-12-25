import { channelOf } from './channels.js'
import { speck } from '../kit/paint/raster.js'
import { calmAt } from './places.js'

// What Dead Air sounds like. In the halls there is the noise itself, and it stops when she stands: then one hears
// what the programme has behind it. The song goes out in quarters, one instrument on every channel, and only the
// mast puts it together again.
export const sound = {
  // The hum of a set, and now and then another station.
  air: {
    transmit: true,
    hum: [45, 0.03],
    small: [['radio-far', 31, 0.22]],
    music: 1,
  },
  steps: { 1: 'snow', 2: 'wood', 3: 'metal', 4: 'snow', 5: 'grass', 6: 'wood', boards: 'metal' },
}

/** The rooms behind the noise have an air of their own, and only breathing crosses the Dead Spot. */
export const airs = {
  spot: {
    music: 0,
    small: [
      ['breath', 4.8, 0.48],
      ['behind:breath', 13, 0.32],
    ],
  },
  // Valves that are warm, and somebody rewinding far away.
  interval: {
    breath: [220, 1.2, 0.012],
    hum: [45, 0.016],
    small: [
      ['tick', 2, 0.25],
      ['moth', 9, 0.4],
      ['behind:roll', 23, 0.6],
      ['creak', 17, 0.35],
    ],
    music: 1,
  },
  // Forty sets turned to the wall. One hears all of their programmes, and understands none.
  duct: {
    hum: [50, 0.034],
    small: [
      ['fuse', 11, 0.35],
      ['behind:applause', 37, 0.5],
      ['behind:talk', 13, 0.5],
      ['clack', 7, 0.3],
      ['behind:kettle', 41, 0.4],
    ],
    music: 1,
  },
  // The low tone of a picture that is only there to be looked at.
  standby: {
    breath: [180, 1, 0.01],
    hum: [57, 0.02],
    small: [
      ['static', 13, 0.3],
      ['moth', 11, 0.3],
      ['snore', 29, 0.25],
      ['chain', 19, 0.25],
    ],
    music: 1,
  },
  // Under the open sky the wires sing.
  deck: {
    breath: [520, 0.7, 0.036],
    small: [
      ['wires', 9, 0.5],
      ['radio-far', 14, 0.4],
      ['owl', 31, 0.4, 'night'],
      ['lark', 17, 0.3, 'day'],
    ],
    music: 1,
  },
}

// Clarinet, piano, strings and brush, in the order of the channels.
const parts = ['lead', 'second', 'floor', 'beat']
const [alone, together, whole] = [0.5, 0.4, 0.6]
export function music(w, land) {
  const channel = channelOf(land.state)
  const { x, y } = w.hero
  const near = calmAt(x, y - 8)?.name
  if (near === 'spot') return { mix: 0, room: 'wall' }
  const all = w.on(land, 'colour') ? whole : w.on(land, 'carrier') ? together : 0
  const mix = Object.fromEntries(parts.map((part, n) => [part, all || (n + 1 === channel ? alone : 0)]))
  // Behind the sets it comes through the wall, in the halls out of forty small loudspeakers.
  const room = all === whole ? 'near' : near === 'lower' || near === 'mast' ? 'wall' : 'speaker'
  return { mix, room }
}

/** The noise lets no rain through, and over the open roof there is only more of it. On the way home the sky is everybody's. */
export const sky = (w, land) => (land.state.away ? null : { rain: 0, snow: 0, fog: 0 })

// What one hears of each programme when it is quiet: `[voice, volume]`.
const behind = [
  [
    ['behind:thunder', 0.35],
    ['behind:wind', 0.5],
    ['behind:rain', 0.5],
  ],
  [
    ['behind:door', 0.4],
    ['behind:steps', 0.5],
    ['behind:spoon', 0.6],
  ],
  [
    ['behind:rustle', 0.6],
    ['behind:heron-step', 0.6],
    ['behind:frog', 0.5],
  ],
  [
    ['behind:cough', 0.6],
    ['behind:applause', 0.35],
    ['behind:clap', 0.5],
  ],
  [
    ['behind:sigh', 0.4],
    ['behind:crystal', 0.35],
  ],
]
const [first, between] = [3, 7]

/** The noise as long as she walks, and what is behind it once she stands. Called in every step of the land. */
export function hiss(land, w) {
  const { state } = land
  const { x, y } = w.hero
  if (x < land.left || x > land.right || y < land.top || y > land.bottom) return
  if (w.on(land, 'colour') || calmAt(x, y - 8)) return
  const channel = channelOf(state)
  const still = w.time - state.moved
  const gain = channel === 5 ? 0.12 : w.on(land, 'carrier') ? 0.3 : 0.5
  if (still < 0.6)
    w.hold('radio', { id: 'deadair/hiss', pitch: 5 - channel, gain: gain * (1 - still / 0.7) })
  const n = Math.floor((still - first) / between)
  if (n < 0) state.heard = -1
  else if (n > (state.heard ?? -1)) {
    state.heard = n
    const voices = behind[channel - 1]
    const [name, volume] = voices[Math.floor(speck(n, Math.floor(state.moved), 73) * voices.length)]
    w.noise(name, x + (speck(n, 5, 73) - 0.5) * 400, y - 30, { volume })
  }
}
