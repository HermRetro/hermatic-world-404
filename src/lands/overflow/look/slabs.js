import { still } from '../../kit/paint/decor.js'
import { figure, grain } from './digits.js'

const ink = '#0e1530'
const R = Math.round
export const side = 48

const tones = {
  dark: {
    face: '#242644',
    low: '#1d1f3c',
    light: '#3a3656',
    rim: '#fff3d6',
    digit: '#fff3d6',
    shade: '#a9a2c0',
  },
  // What stands before a dot has been settled.
  pale: {
    face: '#605878',
    low: '#565070',
    light: '#7d7497',
    rim: '#fff3d6',
    digit: '#a9a2c0',
    shade: '#7d7497',
  },
}

function slab(digit, { face, low, light, rim, digit: tone, shade }) {
  return still(side, side, ({ d }) => {
    d(ink, 0, 0, side, side)
    d(face, 1, 1, side - 2, 23)
    d(low, 1, 25, side - 2, side - 26)
    d(rim, 1, 0, side - 2, 2)
    d(light, 1, 2, side - 2, 1)
    d(light, 1, 25, side - 2, 1)
    d(light, 1, 3, 1, 21)
    const [x, y] = [R((side - 7 * grain) / 2), R((side - 10 * grain) / 2) + 1]
    for (const [off, color] of [
      [1, ink],
      [0, tone],
    ])
      figure(digit).forEach((row, v) =>
        [...row].forEach((on, u) => {
          if (on === '#')
            d(v > 7 && !off ? shade : color, x + u * grain + off, y + v * grain + off, grain, grain)
        }),
      )
    d(ink, 0, 23, side, 2)
    pins({ d })
  })
}

// The axle a flap turns on comes out at both sides.
function pins({ d }) {
  for (const x of [1, side - 5]) {
    d(ink, x - 1, 20, 6, 8)
    d('#c9a08a', x, 21, 4, 6)
    d('#ffcc87', x, 21, 4, 1)
  }
}

// The flaps of a nought hang folded at the sides, and between them there is only its outline on a wire.
const empty = still(side, side, (b) => {
  const { d } = b
  for (const x of [0, side - 5]) {
    d(ink, x, 0, 5, side)
    d('#3a3656', x + 1, 1, 3, side - 2)
    d('#a9a2c0', x + 1, 1, 1, side - 2)
  }
  const squares = figure(0)
  const [x, y] = [R((side - 7 * grain) / 2), R((side - 10 * grain) / 2) + 1]
  const on = (u, v) => squares[v]?.[u] === '#'
  for (let v = 0; v < 10; v++)
    for (let u = 0; u < 7; u++) {
      if (!on(u, v)) continue
      const [left, top] = [x + u * grain, y + v * grain]
      if (!on(u, v - 1)) d('#a9a2c0', left, top, grain, 1)
      if (!on(u, v + 1)) d('#a9a2c0', left, top + grain - 1, grain, 1)
      if (!on(u - 1, v)) d('#a9a2c0', left, top, 1, grain)
      if (!on(u + 1, v)) d('#a9a2c0', left + grain - 1, top, 1, grain)
    }
  d('#3a3656', 5, 23, x - 5, 1)
  d('#3a3656', x + 7 * grain, 23, side - 5 - x - 7 * grain, 1)
  pins(b)
})
export const drawn = Object.fromEntries(
  Object.entries(tones).map(([name, own]) => [
    name,
    [empty, ...Array.from({ length: 9 }, (_, n) => slab(n + 1, own))],
  ]),
)
