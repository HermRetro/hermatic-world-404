import { rolling } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'

// The mountains of the other shore. They hang into the evening with their tips over the water, and in the
// water the same mountains stand: far away it is the same world twice, touching in one line.
const R = Math.round
/** Middle, half its width at the top, how far its tip stays over the water, how much it leans. */
const peaks = [
  [150, 190, 8, 26],
  [430, 120, 96, -18],
  [640, 150, 44, 14],
  [905, 230, 4, -34],
  [1130, 110, 120, 20],
]
// By height: in shadow, in light, and the edge towards the evening.
/** @type {[number, string, string, string][]} */
const tones = [
  [-300, '#235f7a', '#2b6d88', '#4f8fa0'],
  [-220, '#205470', '#28627d', '#4f8fa0'],
  [-160, '#1e4864', '#265571', '#5a8096'],
  [-105, '#1c3b57', '#254863', '#7d6d88'],
  [-55, '#1d2f4b', '#2a3b58', '#a3565c'],
  [0, '#241f3f', '#3a2b4b', '#dd8160'],
]
const toneAt = (y) => tones.find(([to]) => y < to) ?? tones.at(-1)
// One tone runs out into the next in dashes, as the bands of the sky do: what lies under `y` already, and
// whether a dash of it stands at `x` in this row.
function early(y) {
  const n = tones.findIndex(([to]) => y < to)
  const near = n < 0 ? Infinity : tones[n][0] - y
  if (near > 14 || !tones[n + 1]) return null
  return {
    tones: tones[n + 1],
    dash: (x) => (Math.floor(x / 3) + (near >> 1)) % (near < 5 ? 2 : 4) === 0,
  }
}

const rough = rolling(720, [
  [5, 3],
  [13, 2.4],
  [31, 1.6],
])
/** Where one of them is at a height: its middle, and how far it goes to the left and to the right. */
function flanks(n, y) {
  const [middle, wide, gap, lean] = peaks[n]
  const u = Math.max(0, -gap - y) / (430 - gap)
  // Shoulders: it narrows in steps, as rock does.
  const half =
    wide * (0.62 * Math.min(1.3, u) ** 1.5 + 0.38 * (Math.floor(Math.min(1.3, u) * 6) / 6) ** 1.3)
  const wild = Math.min(1, half / 26)
  const x = middle + lean * (1 - Math.min(1, u)) + rough(y * 2 + n * 130) * 0.6 * wild
  const side = (salt) => 2 * Math.min(1, (-gap - y) / 24) + half + rough(salt) * wild
  const [l, r] = [side(y * 3 + n * 90), side(-y * 3 + n * 57)]
  return [x, Math.max(0, l), Math.max(0, r)]
}

const period = 1280
const turns = [-period, 0, period]
/** Whether a mountain stands before this place of the sky. */
export const covered = (x, y) =>
  peaks.some(([, , gap], n) => {
    if (y >= -gap) return false
    const [middle, l, r] = flanks(n, y)
    return turns.some((turn) => x >= middle + turn - l - 1 && x <= middle + turn + r + 1)
  })

/** Painted into the layer that holds the horizon, whose height is 0; it repeats after `period`. */
export function* mountains(b, up) {
  for (const [n, [middle, wide, gap]] of peaks.entries()) {
    for (const turn of turns) {
      if (middle + turn + wide * 1.7 < 0 || middle + turn - wide * 1.7 > period) continue
      for (let y = -up; y < -gap; y++) {
        const [x, l, r] = flanks(n, y)
        const [, dark, light, rim] = toneAt(y)
        b.d(dark, x + turn - l, y, l + r + 1, 1)
        // The side towards the evening, broken by gullies that run down to the tip.
        const ridge = l * 0.1 + 5 * Math.sin(y * 0.06 + n)
        if (r - ridge > 1) b.d(light, x + turn + ridge, y, r - ridge, 1)
        const next = early(y)
        for (let i = R(-l); next && i < r; i++)
          if (next.dash(R(x) + i)) b.d(next.tones[i > ridge ? 2 : 1], x + turn + i, y, 1, 1)
        for (const k of [0.36, 0.66])
          if (speck(R(y / 7), n, k * 50) > 0.25)
            b.d(dark, x + turn + r * k + 3 * Math.sin(y * 0.09 + k * 9), y, 2 + r * 0.05, 1)
        b.d(rim, x + turn + r, y, 1, 1)
        // In the water it is shorter and broken into rows.
        const v = R(-y * 0.55) + 2
        if (y % 2 || v > 210) continue
        const shift = R(2 * Math.sin(v * 0.7) + 1.5 * Math.sin(v * 0.23))
        b.d(v < 16 ? '#33294a' : v < 46 ? '#1c2745' : '#142040', x + turn - l + shift, v, l + r, 1)
        if (v < 60) b.d(v < 24 ? '#8a4d58' : '#33456b', x + turn + r + shift - 2, v, 3, 1)
      }
      village(b, n, turn)
    }
    yield
  }
}

// Small houses stand on the steep sides, for whoever lives that way up, their roofs towards the water. Their
// windows are lit in sky.js, because sometimes they go out.
function* houses(n) {
  for (let k = 0; k < 7; k++) {
    if (speck(n, k, 41) < 0.4) continue
    const y = -90 - k * 34 - R(speck(n, k, 42) * 16)
    const [x, l, r] = flanks(n, y)
    if (Math.min(l, r) < 9) continue
    const side = speck(n, k, 43) > 0.45 ? 1 : -1
    yield { y, wide: 9 + R(speck(n, k, 44) * 5), u: R(x + (side > 0 ? r - 4 : 4 - l)) }
  }
}

let panes = null
/** The upper left corners of all windows, within one period of the layer. */
export const homes = () =>
  (panes ??= peaks.flatMap((_, n) =>
    [...houses(n)].flatMap(({ u, y, wide }) =>
      (wide > 11 ? [-3, 2] : [-3]).map((dx) => [u + dx, y - 1]),
    ),
  ))

function village(b, n, turn) {
  for (const { y, wide, u: middle } of houses(n)) {
    const u = middle + turn
    const from = u - R(wide / 2)
    const [, dark, light, rim] = toneAt(y)
    b.d(dark, from - 1, y - 6, wide + 2, 14)
    b.d(light, from, y - 6, wide, 13)
    b.d(dark, from, y - 6, 2, 13)
    // The roof: eaves, and then rows that get shorter downwards.
    b.d(rim, from - 2, y + 7, wide + 4, 1)
    for (let j = 0; j < 6; j++)
      b.d(y > -160 ? '#4a3350' : '#3a4a70', from - 1 + j * 1.2, y + 8 + j, wide + 2 - j * 2.4, 1)
  }
}
