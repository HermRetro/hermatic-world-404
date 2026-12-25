// The small sounds of a place: what is always there under the music, and what
// comes and goes. With the headphones on they are a murmur behind a window.
//
// `breath` is moving air: [pitch, narrowness, level]. `hum` is a held note:
// [key, level]. `small` lists what is heard now and then: [name, seconds between, level, when],
// where `when` is 'day', 'night', 'rain' or nothing. A name with `behind:` is far off.
// `music` is how much of the music is left in such a place, 1 unless it says otherwise.
//
// A land may bring one of its own: `sound: { air: loft }` or `air: loft` in a room, written like those here and
// kept in its own folder. `{ ...airs.den, small: [...] }` changes one that is there.

/**
 * @typedef {{ breath?: number[], hum?: number[], small?: any[][], music?: number }} Air
 * @type {Record<string, Air>}
 */
export const airs = {
  warren: {
    breath: [260, 1.2, 0.02],
    small: [
      ['mouse', 11, 0.5],
      ['dig', 17, 0.5],
      ['chew', 23, 0.4],
      ['behind:snore', 19, 0.8],
      ['rubble', 37, 0.25],
      ['kettle', 31, 0.4],
      ['behind:great-breath', 16, 0.5],
    ],
  },
  den: {
    breath: [200, 1.5, 0.018],
    small: [
      ['snore', 9, 0.35],
      ['fire', 2.2, 0.6],
      ['behind:clock', 41, 0.5],
    ],
  },
  cave: {
    breath: [220, 1.8, 0.026],
    small: [
      ['drip', 3.4, 0.9],
      ['drip', 5.9, 0.5],
      ['bat', 21, 0.6],
      ['behind:rubble', 29, 0.8],
      ['behind:giant', 67, 0.6],
    ],
  },
  cistern: {
    breath: [330, 1.4, 0.03],
    hum: [38, 0.014],
    small: [
      ['drip', 2.3, 1],
      ['drip', 4.1, 0.6],
      ['bubble', 13, 0.6],
      ['behind:pump', 7, 0.8],
      ['behind:iron', 31, 0.6],
      ['lapping', 6.3, 0.4],
    ],
  },
  pipes: {
    breath: [620, 1.6, 0.022],
    hum: [45, 0.012],
    small: [
      ['drip', 5.3, 0.8],
      ['steam', 17, 0.35],
      ['iron', 23, 0.3],
      ['behind:pour', 11, 0.8],
      ['behind:knock', 27, 0.9],
    ],
  },
  street: {
    breath: [310, 1.2, 0.022],
    small: [
      ['wood', 13, 0.35],
      ['creak', 19, 0.35],
      ['behind:clock', 47, 0.8],
      ['behind:steps', 29, 0.9],
      ['drip', 9, 0.5],
      ['behind:phone', 83, 0.8],
    ],
  },
  parlour: {
    breath: [180, 1.2, 0.012],
    small: [
      ['tick', 1.463, 0.35],
      ['wood', 17, 0.3],
      ['behind:talk', 23, 0.9],
      ['behind:steps', 31, 0.7],
    ],
  },
  mine: {
    breath: [190, 1.8, 0.03],
    small: [
      ['drip', 6.7, 0.7],
      ['behind:knock', 9, 1],
      ['behind:cart', 31, 0.9],
      ['crystal', 19, 0.25],
      ['rubble', 27, 0.3],
      ['creak', 23, 0.35],
    ],
  },
  works: {
    breath: [240, 1.2, 0.026],
    hum: [38, 0.016],
    small: [
      ['tick', 0.7317, 0.5],
      ['gears', 5.1, 0.4],
      ['steam', 13, 0.4],
      ['behind:drum', 2.927, 0.7],
      ['ratchet', 17, 0.35],
      ['kettle', 37, 0.35],
    ],
  },
  treetops: {
    breath: [900, 0.7, 0.04],
    small: [
      ['bird', 4.3, 0.8, 'day'],
      ['bird', 9.1, 0.5, 'day'],
      ['rustle', 6, 0.6],
      ['wings', 21, 0.6],
      ['owl', 14, 0.7, 'night'],
      ['cricket', 2.6, 0.7, 'night'],
      ['creak', 17, 0.3],
      ['bough', 19, 0.35],
      ['pigeon', 23, 0.4, 'day'],
      ['cuckoo', 67, 0.4, 'day'],
      ['lark', 31, 0.3, 'day'],
    ],
  },
  reeds: {
    breath: [760, 0.6, 0.03],
    small: [
      ['frog', 3.7, 0.8, 'night'],
      ['frog', 9.7, 0.5],
      ['cricket', 1.9, 0.8, 'night'],
      ['bee', 13, 0.5, 'day'],
      ['heron', 43, 0.5],
      ['bubble', 11, 0.5],
      ['behind:horn', 59, 0.7],
      ['duck', 37, 0.4, 'day'],
      ['rain', 1.7, 0.35, 'rain'],
    ],
  },
  rigging: {
    breath: [560, 0.9, 0.05],
    small: [
      ['rope', 9, 0.5],
      ['flap', 6.1, 0.6],
      ['gull', 17, 0.6, 'day'],
      ['iron', 21, 0.25],
      ['behind:bell', 37, 0.7],
      ['twang', 27, 0.3],
      ['halyard', 3.7, 0.35],
      ['wires', 15, 0.4],
      ['puffin', 23, 0.45],
      ['lapping', 5.9, 0.5],
      ['hull', 29, 0.35],
    ],
  },
  cliff: {
    breath: [430, 1.1, 0.055],
    small: [
      ['gust', 11, 0.6],
      ['gull', 27, 0.5, 'day'],
      ['rubble', 19, 0.35],
      ['behind:water', 7, 0.8],
      ['behind:thunder', 71, 0.6],
      ['behind:great-breath', 9, 0.7],
      ['wires', 21, 0.35],
    ],
  },
  carriage: {
    breath: [170, 0.9, 0.05],
    small: [
      ['wheels', 1.463, 0.5],
      ['creak', 11, 0.35],
      ['glass', 13, 0.25],
      ['behind:snore', 17, 0.8],
      ['behind:whistle', 53, 0.9],
      ['joint', 5.3, 0.7],
      ['porcelain', 19, 0.25],
      ['rain', 1.1, 0.4, 'rain'],
    ],
  },
  station: {
    breath: [280, 1, 0.02],
    small: [
      ['behind:train', 23, 1],
      ['tick', 1, 0.3],
      ['paper', 17, 0.5],
      ['behind:whistle', 41, 0.9],
      ['flaps', 29, 0.4],
      ['behind:far-train', 47, 0.8],
    ],
  },
  heap: {
    breath: [150, 1.4, 0.028],
    small: [
      ['roll', 5.3, 0.4],
      ['hop', 7.9, 0.4],
      ['coin', 19, 0.3],
      ['behind:rubble', 13, 0.8],
      ['copy', 23, 0.3],
      ['behind:hull', 23, 0.7],
    ],
  },
  drawing: {
    breath: [3200, 1.2, 0.007],
    small: [
      ['paper', 7.3, 0.6],
      ['scrape', 13, 0.3],
      ['behind:sigh', 29, 0.8],
      ['pencil', 5.3, 0.5],
      ['scissors', 31, 0.25],
    ],
  },
  fog: {
    breath: [350, 0.7, 0.035],
    small: [
      ['frog', 5.85, 0.6],
      ['behind:steps', 11.7, 1],
      ['behind:owl', 23.4, 0.9],
      ['snail', 27, 0.3],
    ],
  },
  halt: { hum: [50, 0.02], small: [['behind:tick', 4, 0.9]] },
  below: {
    breath: [140, 1.6, 0.045],
    hum: [33, 0.02],
    small: [
      ['bubble', 5, 0.7],
      ['behind:giant', 31, 0.8],
      ['behind:bell', 23, 0.8],
      ['lapping', 4.3, 0.6],
      ['plip', 3.1, 0.5],
      ['behind:giggle', 29, 0.5],
    ],
  },
  // The hum of a set that is on with nothing to show.
  dead: {
    breath: [2600, 0.4, 0.006],
    hum: [45, 0.03],
    small: [
      ['static', 9, 0.4],
      ['radio-far', 17, 0.35],
    ],
    music: 0.5,
  },
  coarse: {
    breath: [500, 3, 0.016],
    small: [
      ['step square', 3, 0.3],
      ['hop', 11, 0.3],
      ['behind:glitch', 19, 0.6],
      ['cards', 23, 0.3],
    ],
  },
  between: {
    breath: [300, 1.4, 0.026],
    hum: [38, 0.012],
    small: [
      ['tear', 17, 0.25],
      ['behind:knock', 13, 1],
      ['drip', 7, 0.5],
      ['paper', 11, 0.35],
      ['tick', 1, 0.2],
      ['behind:plip', 5, 0.8],
      ['thread', 19, 0.3],
    ],
  },
  white: { small: [['behind:sigh', 37, 0.5]] },
  // Nothing at all. It is only quiet because everywhere else is not.
  hush: { music: 0 },
  open: {
    breath: [500, 0.7, 0.035],
    small: [
      ['bird', 7, 0.7, 'day'],
      ['cricket', 2.3, 0.8, 'night'],
      ['rustle', 9, 0.5],
      ['owl', 19, 0.6, 'night'],
    ],
  },
}
