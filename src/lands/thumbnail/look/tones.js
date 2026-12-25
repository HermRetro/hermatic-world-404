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

// The sky from the horizon upwards, the three ranges as [body, edge], the woods on them from far to near, the
// clouds as [in the light, in the shade, between], the mist in the valleys, and the sun or moon.
/** @type {[number, Record<string, any>][]} */
const hours = [
  [
    4.5,
    {
      sky: ['#4f4672', '#383869', '#272c5a', '#1b224c', '#141a3e', '#0e1530', '#0b1129'],
      far: ['#2b315c', '#46497a'],
      mid: ['#212a4a', '#3a4470'],
      near: ['#172339', '#31445a'],
      woods: ['#262a52', '#1a2140', '#111a30'],
      cloud: ['#5a5c8c', '#2a3060', '#3a3f70'],
      mist: '#4a4a78',
      disc: '#d6f0e0',
    },
  ],
  [
    6.5,
    {
      sky: ['#ffe2b0', '#f3b193', '#c98592', '#8e6a93', '#5f5a8c', '#3d477c', '#2a3869'],
      far: ['#8f6f92', '#e0a59a'],
      mid: ['#5e5a7a', '#c0948a'],
      near: ['#37475a', '#8b8f6d'],
      woods: ['#7d6189', '#46466b', '#263449'],
      cloud: ['#ffe8c4', '#a57a99', '#d99ca0'],
      mist: '#c99aa0',
      disc: '#fff9df',
    },
  ],
  [
    10,
    {
      sky: ['#f7efc8', '#d6e6c0', '#9fd0bd', '#6fb3ba', '#4b95b0', '#35789f', '#2a5f8a'],
      far: ['#86a9a8', '#b9ccae'],
      mid: ['#5f8a84', '#a3b581'],
      near: ['#44695c', '#a9a25a'],
      woods: ['#6f9a9b', '#3f6f6c', '#2b4d48'],
      cloud: ['#fffbe6', '#9dc0c4', '#dce9d8'],
      mist: '#a9c4b4',
      disc: '#fffbe6',
    },
  ],
  [
    15.5,
    {
      sky: ['#fff3bb', '#f6dfa0', '#d3d6a4', '#98c4ab', '#62a5aa', '#40819c', '#2f668b'],
      far: ['#8fa394', '#d8cd97'],
      mid: ['#698373', '#bdb26e'],
      near: ['#47614f', '#a9a25a'],
      woods: ['#7b9288', '#4b6a5e', '#2f4a40'],
      cloud: ['#fffbe6', '#c0b993', '#ecdfb0'],
      mist: '#c3bd95',
      disc: '#fffbe6',
    },
  ],
  [
    18,
    {
      sky: ['#ffe39f', '#ffc07c', '#ed965b', '#c57351', '#8f5a58', '#5d4a63', '#38375f'],
      far: ['#a86a5e', '#ffcc87'],
      mid: ['#6e5257', '#d99a5e'],
      near: ['#443f4c', '#a98a55'],
      woods: ['#93594f', '#5c4450', '#443a4a'],
      cloud: ['#fff3bb', '#b56a5c', '#ec9c6a'],
      mist: '#b3745c',
      disc: '#fffbe0',
    },
  ],
  [
    19.6,
    {
      sky: ['#ffbe78', '#f08f58', '#cf6a52', '#9b4c58', '#6d3f60', '#443564', '#262b5c'],
      far: ['#7f4658', '#f29a5e'],
      mid: ['#4f3850', '#c56f58'],
      near: ['#2b2a42', '#8a5f50'],
      woods: ['#6b3b54', '#3d2f4c', '#31294a'],
      cloud: ['#ffd99a', '#8d4a62', '#d87a5c'],
      mist: '#8a4e60',
      disc: '#fff6cf',
    },
  ],
  [
    21.5,
    {
      sky: ['#8c5a68', '#694459', '#4a3a62', '#333162', '#232a5a', '#171f45', '#0e1530'],
      far: ['#3f3760', '#7a5a7c'],
      mid: ['#2c2d50', '#574d74'],
      near: ['#1d2540', '#3f4a60'],
      woods: ['#352f58', '#222444', '#191f3a'],
      cloud: ['#8f7aa0', '#332f5c', '#574a78'],
      mist: '#4d416a',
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
  const [far, mid, near] = air.woods
  last = {
    at,
    air: {
      ...air,
      wood: { far, mid, near },
      night: at < 5.5 || at > 20.8,
      day: at > 7 && at < 19,
      // The sun stands low and lights the clouds from below.
      low: (at >= 5.5 && at < 8) || (at > 16.5 && at <= 20.8),
    },
  }
  return last.air
}
