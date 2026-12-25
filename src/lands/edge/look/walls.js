import { drift, speck, tint } from '../../kit/paint/raster.js'
import { colOf, rowOf } from '../../kit/tiles.js'

// What is behind the open squares under ground: chalk in shadow, full of what lived in it. It stays a good
// deal darker than anything she can stand on.
const [left, top] = [605, -74]
const inks = (...all) => all.map((one) => tint(one))
const mod = (a, b) => ((a % b) + b) % b
const cloud = (x, y) => drift(x * 0.016, y * 0.024, 21) * 0.6 + drift(x * 0.05, y * 0.061, 22) * 0.4

const level = (x, y, far, reach, many) => {
  const n = (Math.min(1, far / reach) * 0.6 + (cloud(x, y) - 0.5) * 0.95 + 0.14) * many
  return Math.max(0, Math.min(many - 1, Math.floor(n)))
}

/** Bare chalk with its bedding, and small shells lying along it. */
function cave(tones, shell, reach = 44) {
  const c = inks(...tones)
  const [pale, dark] = inks(...shell)
  return {
    tone(x, y, far) {
      const n = level(x, y, far, reach, c.length)
      const bed = y + 6 * Math.sin(x * 0.011) + 2 * Math.sin(x * 0.05)
      if (mod(bed, 47) < 1 && drift(x * 0.03, y * 0.03, 8) > 0.42) return c[Math.max(0, n - 1)]
      const [i, j] = [Math.floor(x / 19), Math.floor(y / 17)]
      if (far > 6 && speck(i, j, 31) < 0.055) {
        // A scallop from above: ribs that spread from one point.
        const [u, v] = [x - i * 19 - 9, y - j * 17 - 4]
        const r = Math.hypot(u, v)
        const size = 3 + 4 * speck(i, j, 32)
        if (v >= 0 && r < size) return r > size - 1 || mod(u, 2) === 0 ? pale : dark
      }
      return c[n]
    },
  }
}

/** The hall of the keys: the same, and across it things as large as she is. */
function fossils(base) {
  const [bone, shade] = inks('#94879d', '#41395a')
  const col = (c) => (left + c) * 16
  const row = (r) => (top + r) * 16 + 4
  // An ammonite, twelve squares across: a spiral that widens, with ribs.
  function ammonite(x, y) {
    const [u, v] = [x - col(59), y - row(69) + 8]
    const r = Math.hypot(u, v)
    if (r > 60) return 0
    const turn = Math.atan2(v, u) / (2 * Math.PI)
    const ring = r / 15 - turn
    const [n, part] = [Math.floor(ring), ring - Math.floor(ring)]
    if (n < 0 || n > 3) return 0
    if (part < 0.12) return 2
    return mod(Math.floor(turn * (22 + 6 * n)), 2) ? 0 : part < 0.8 ? 1 : 0
  }
  // A fern: a stem that bends, and leaves that shorten towards its tip.
  function fern(x, y) {
    const v = row(72) - y
    if (v < 0 || v > 104) return 0
    const u = x - col(47) - 14 * Math.sin(v * 0.018)
    if (Math.abs(u) < 1) return 1
    const long = 22 * (1 - v / 112)
    return Math.abs(u) < long && mod(v - Math.abs(u) * 0.7, 8) < 2.4 ? 1 : 0
  }
  function fish(x, y) {
    const [u, v] = [x - col(70), y - row(71.4)]
    if (u < -34 || u > 34) return 0
    if (u > 22) return Math.abs(v) < (u - 20) * 0.8 && mod(u + v, 3) < 1.5 ? 1 : 0
    const high = 10 * Math.sqrt(Math.max(0, 1 - ((u + 5) / 28) ** 2))
    if (Math.abs(v) > high) return 0
    if (Math.abs(v) < 1) return 1
    if (u < -20) return Math.hypot(u + 25, v + 2) < 2 ? 2 : 1
    return mod(u, 5) < 1.5 ? 1 : 0
  }
  return {
    tone(x, y, far) {
      const found = far > 3 ? ammonite(x, y) || fern(x, y) || fish(x, y) : 0
      return found === 1 ? bone : found === 2 ? shade : base.tone(x, y, far)
    },
  }
}

/** Boards on end up to the height of a hand, and above them paper with small birds on it. */
function room({ paper, bird, boards, joint, rail, from }) {
  const c = inks(...paper)
  const low = inks(...boards)
  const [mark, gap, bar] = inks(bird, joint, rail)
  return {
    tone(x, y, far) {
      const under = y - (top + from) * 16 - 4
      if (under >= 0 && under < 4) return under ? low[1] : bar
      if (under > 0)
        return mod(x, 12) === 0 ? gap : low[drift(Math.floor(x / 12) * 3, y * 0.05, 6) > 0.5 ? 1 : 0]
      const [i, j] = [Math.floor(x / 22), Math.floor(y / 18)]
      const [u, v] = [mod(x + (mod(j, 2) ? 11 : 0), 22) - 10, y - j * 18 - 8]
      if (
        Math.abs(u) < 6 &&
        v === -Math.round(2 * Math.sin((Math.abs(u) * Math.PI) / 6)) &&
        speck(i, j, 3) < 0.9
      )
        return mark
      return c[level(x, y, far, 30, c.length)]
    },
  }
}

const upper = cave(['#41395a', '#4c4466', '#5a5075', '#675d82'], ['#8f8399', '#5c5273'])
const hall = cave(['#3a3352', '#463e61', '#544a6e', '#62577c'], ['#857a96', '#524d6d'], 60)
const depth = cave(['#322c49', '#3d3556', '#494065', '#554b72'], ['#7c7290', '#494065'])
const shaft = cave(['#352f4e', '#41395a', '#4c4466'], ['#6a6180', '#41395a'], 30)
const lodger = room({
  paper: ['#5b4a5f', '#6b5668', '#7c6270'],
  bird: '#a67a78',
  boards: ['#5e4659', '#6b5063'],
  joint: '#41395a',
  rail: '#c9a08f',
  from: 43,
})
const guest = room({
  paper: ['#5c5273', '#6d6284', '#7f7393'],
  bird: '#cfbcc2',
  boards: ['#7c5a68', '#8c6a72'],
  joint: '#524d6d',
  rail: '#ead0b4',
  from: 20,
})

/** Inside Ori's hut: three kinds of planks on end, as they came. */
export const boarded = (() => {
  const kinds = [
    ['#6b5063', '#7c5a68'],
    ['#74606f', '#857080'],
    ['#7d5f62', '#8f6f6c'],
  ].map((one) => inks(...one))
  const gap = tint('#524d6d')
  return {
    tone(x, y) {
      const plank = Math.floor(x / 9)
      if (mod(x, 9) === 0) return gap
      return kinds[Math.floor(3 * speck(plank, 4, 6))][drift(plank * 3, y * 0.06, 6) > 0.5 ? 1 : 0]
    },
  }
})()

/** Columns and rows of the land, both ends included; the first that fits counts.
 * @type {[number, number, number, number, { tone: Function }][]} */
const places = [
  [13, 38, 28, 46, lodger],
  [61, 17, 67, 21, guest],
  [45, 60, 76, 75, fossils(hall)],
  [44, 46, 76, 60, hall],
  [40, 34, 43, 43, shaft],
  [69, 12, 72, 28, shaft],
  [80, 50, 83, 87, shaft],
  [41, 76, 83, 88, depth],
  [112, 79, 118, 82, depth],
]

const at = (col, row) => places.find(([a, b, c, d]) => col >= a && col <= c && row >= b && row <= d)?.[4]
/** @type {{ tone: Function }[]} */
const built = [lodger, guest]
const own = [...built, places[2][4]]
/** Whether there is nothing on the wall here but chalk, so that finds may lie in it. */
export const bare = ({ col, row }) => {
  const [c, r] = [col - left, row - top]
  // The home of the stranger has drawings of its own.
  return !own.includes(at(c, r)) && !(r > 79 && c < 68)
}

export const walls = {
  tone(x, y, far) {
    const straight = at(colOf(x) - left, rowOf(y) - top)
    if (built.includes(straight)) return straight.tone(x, y, far)
    // One chalk goes over into the other along a line that wanders.
    const dust = speck(x, y, 24) * 14 - 7
    const u = x + 11 * Math.sin(y * 0.052) + 5 * Math.sin(y * 0.17) + dust
    const v = y + 9 * Math.sin(x * 0.047) + 4 * Math.sin(x * 0.19) + dust
    const one = at(colOf(u) - left, rowOf(v) - top)
    return ((built.includes(one) ? straight : one) ?? upper).tone(x, y, far)
  },
}
