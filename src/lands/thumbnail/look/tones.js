// Colours are averages here, and averages are made of numbers.
const parse = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}
const known = new Map()
const partsOf = (hex) => known.get(hex) ?? (known.set(hex, parse(hex)), known.get(hex))
const steps = 8
const mixed = new Map()

/** A colour between two, in eight steps, so that not every dot of a picture has one of its own. */
export function mix(a, b, share) {
  const n = Math.round(Math.max(0, Math.min(1, share)) * steps)
  if (!n || a === b) return a
  if (n === steps) return b
  const key = a + b + n
  let tone = mixed.get(key)
  if (tone) return tone
  if (mixed.size > 6000) mixed.clear()
  const [u, v] = [partsOf(a), partsOf(b)]
  tone =
    '#' +
    u
      .map((one, i) =>
        Math.round(one + ((v[i] - one) * n) / steps)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  mixed.set(key, tone)
  return tone
}

// The sky from the horizon upwards, the three ranges as [body, edge], and the sun or moon.
/** @type {[number, Record<string, any>][]} */
const hours = [
  [
    4.5,
    {
      sky: ['#4a4470', '#343768', '#262c5a', '#1b224c', '#141a3e', '#0e1530', '#0b1129'],
      far: ['#2b315c', '#3b4170'],
      mid: ['#212a4a', '#36406a'],
      near: ['#172339', '#2c3d52'],
      disc: '#d6f0e0',
    },
  ],
  [
    6.5,
    {
      sky: ['#ffe2b0', '#f3b193', '#c98592', '#8e6a93', '#5f5a8c', '#3d477c', '#2a3869'],
      far: ['#8f6f92', '#d99c97'],
      mid: ['#5e5a7a', '#b58a85'],
      near: ['#37475a', '#8b8f6d'],
      disc: '#fff3bb',
    },
  ],
  [
    10,
    {
      sky: ['#f4eabf', '#cfdcbb', '#9fc6ba', '#76abb5', '#558fa8', '#427898', '#356488'],
      far: ['#86a9a8', '#b9ccae'],
      mid: ['#5f8a84', '#a3b581'],
      near: ['#44695c', '#a9a25a'],
      disc: '#fff9df',
    },
  ],
  [
    15.5,
    {
      sky: ['#fff3bb', '#f2dda3', '#cfcda3', '#9cb8a6', '#6d9ba3', '#4d7d95', '#3a6484'],
      far: ['#8fa394', '#d8cd97'],
      mid: ['#698373', '#bdb26e'],
      near: ['#47614f', '#a9a25a'],
      disc: '#fff9df',
    },
  ],
  [
    18,
    {
      sky: ['#fff3bb', '#ffcc87', '#ed965b', '#c57351', '#8f5a58', '#5d4a63', '#38375f'],
      far: ['#a3665c', '#ffcc87'],
      mid: ['#6e5257', '#d99a5e'],
      near: ['#443f4c', '#a98a55'],
      disc: '#fff3bb',
    },
  ],
  [
    19.6,
    {
      sky: ['#ffcc87', '#ed965b', '#c57351', '#935560', '#694459', '#3f3560', '#232a5a'],
      far: ['#7f4f5d', '#ed965b'],
      mid: ['#533f55', '#b8705a'],
      near: ['#312f45', '#84614f'],
      disc: '#ffcc87',
    },
  ],
  [
    21.5,
    {
      sky: ['#8c5a68', '#694459', '#4a3a62', '#333162', '#232a5a', '#171f45', '#0e1530'],
      far: ['#3f3760', '#6d5272'],
      mid: ['#2c2d50', '#51486b'],
      near: ['#1d2540', '#3a4457'],
      disc: '#d6f0e0',
    },
  ],
]

let last = { at: -1, air: null }
/** All the colours of the open air at an hour. */
export function airAt(hour) {
  const at = Math.round(hour * 6) / 6
  if (last.at === at) return last.air
  // Before the first hour of the list it is still the last evening.
  const n = (hours.filter(([from]) => from <= at).length || hours.length) - 1
  const [from, a] = hours[n]
  const [to, b] = hours[(n + 1) % hours.length]
  const share = ((at - from + 24) % 24) / ((to - from + 24) % 24)
  const blend = (one, other) =>
    Array.isArray(one) ? one.map((tone, i) => mix(tone, other[i], share)) : mix(one, other, share)
  const air = Object.fromEntries(Object.keys(a).map((name) => [name, blend(a[name], b[name])]))
  last = { at, air: { ...air, night: hour < 5.5 || hour > 20.8 } }
  return last.air
}
