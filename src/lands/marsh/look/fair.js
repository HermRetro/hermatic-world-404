import { hull, limb } from '../../kit/behind/marks.js'

// The fair at the bottom of the lake, as far as it only stands there: dim shapes in dim water, a little
// lighter than what is behind them. Whatever turns, lights up or answers is set before it by those who come
// after. Nothing of this is ground.
const R = Math.round
const S = Math.sin
const C = Math.cos
const [shade, body, light, rim] = ['#0a1626', '#275562', '#3d7680', '#66a6a2']
const [plum, faded] = ['#553f76', '#7d5a80']
const bulb = '#8fc7b4'

/** Every place on a wire that hangs through between two points. */
/** @param {number[]} ends */
function wire([x0, y0, x1, y1, sag]) {
  const n = Math.max(2, R(Math.abs(x1 - x0) / 3))
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)]
  })
}
/** The two wires from the hub of the wheel to everything around. */
const wires = (x, y) => [
  [x - 34, y + 128, x - 214, y + 96, 34],
  [x + 34, y + 128, x + 214, y + 98, 30],
]

/** Dead bulbs on it. */
function garland(b, ends) {
  for (const [i, [x, y]] of wire(ends).entries()) {
    b.d(light, x, y, 3, 1)
    if (i % 5 !== 2) continue
    b.d(shade, x - 1, y + 1, 4, 5)
    b.d(i % 3 ? bulb : faded, x, y + 2, 2, 3)
  }
}

/** The big dipper: a line of rails over trestles, once round itself, and off into the dark. */
function dipper(b, x, y) {
  const way = []
  const run = (from, to, f) => {
    for (let n = 0; n <= 40; n++) way.push(f(from + ((to - from) * n) / 40))
  }
  run(0, 1, (u) => [x + 150 * u, y + 40 - 96 * S(u * 1.9) + 62 * u * u])
  const [cx, cy, r] = [x + 232, y + 74, 62]
  run(0, 1, (u) => [x + 150 + 82 * u, y + 11 + 125 * u ** 1.25])
  run(0.25, -0.75, (u) => [cx + r * C(u * 2 * Math.PI), cy + r * S(u * 2 * Math.PI)])
  run(0, 1, (u) => [cx + 74 * u, cy + r - 26 * S(u * 1.5)])
  // The trestles under the first hill go down into the shelf.
  for (let n = 0; n < 5; n++) {
    const [u, v] = way[n * 10 + 2]
    for (const [n, tone] of [shade, body].entries()) {
      const dx = 1 - n
      b.line(tone, u - 5 + dx, v, u - 11 + dx, y + 196, 2)
      b.line(tone, u + 5 + dx, v, u + 11 + dx, y + 196, 2)
    }
    for (let w = v + 16; w < y + 180; w += 34) b.line(body, u - 7, w, u + 9, w + 30)
  }
  for (const [n, tone] of [shade, body, light].entries())
    for (const [i, [u, v]] of way.entries()) {
      const [x0, y0] = way[Math.max(0, i - 1)]
      b.line(tone, x0 - 2 + n, y0 - 2 + n, u - 2 + n, v - 2 + n, 7 - 2 * n)
    }
  for (const [n, [u, v]] of way.entries()) if (n % 4 === 0) b.d(rim, u, v - 1, 2, 1)
  // One car has stopped at the very top and has not made up its mind.
  const [u, v] = way[22]
  b.d(shade, u - 13, v - 14, 26, 13)
  b.d(faded, u - 12, v - 13, 24, 9)
  b.d(rim, u - 12, v - 13, 24, 1)
  b.d(shade, u - 8, v - 15, 6, 5)
  b.d(shade, u + 3, v - 15, 6, 5)
}

/** A tower with a slide wound round it. It leans, and has leant further every year. */
function tower(b, x, y) {
  const tall = 214
  const lean = (v) => (v / tall) ** 1.4 * 26
  for (let v = 0; v < tall; v++) {
    const half = 21 - (v / tall) * 7
    const u = x + lean(v)
    b.d(shade, u - half - 1, y - v, 2 * half + 2, 1)
    b.d(body, u - half, y - v, 2 * half, 1)
    b.d(light, u - half, y - v, 2, 1)
    const turn = (v % 46) / 46
    const out = half + 9
    // The slide shows in front, goes round behind, and shows again.
    if (turn < 0.62) {
      const along = -out + (2 * out * turn) / 0.62
      b.d(shade, u + along - 6, y - v - 5, 13, 7)
      b.d(plum, u + along - 5, y - v - 4, 11, 4)
      b.d(rim, u + along - 5, y - v - 4, 11, 1)
    }
    if (v % 46 === 38) {
      b.d(shade, u - 4, y - v, 8, 11)
      b.d(faded, u - 3, y - v + 1, 6, 9)
    }
  }
  const [tx, ty] = [x + lean(tall), y - tall]
  hull(b, shade, [
    [tx - 24, ty + 2],
    [tx + 24, ty + 6],
    [tx + 9, ty - 37],
  ])
  hull(b, plum, [
    [tx - 21, ty],
    [tx + 21, ty + 4],
    [tx + 9, ty - 34],
  ])
  b.line(rim, tx - 21, ty, tx + 9, ty - 34)
  b.line(faded, tx - 6, ty, tx + 9, ty - 32, 3)
  b.d(rim, tx + 8, ty - 46, 1, 12)
  b.d(faded, tx + 9, ty - 46, 11, 5)
}

/** A stall under a striped roof. Whoever sold here has let the shutter down. */
export const stall = (wide, lean) =>
  function (b, x, y) {
    const tall = 44
    for (const side of [-1, 1]) {
      b.line(shade, x + side * (wide / 2 - 6), y + 4, x + side * (wide / 2 - 6) + lean, y - tall, 5)
      b.line(body, x + side * (wide / 2 - 6), y + 4, x + side * (wide / 2 - 6) + lean, y - tall, 3)
    }
    b.d(shade, x - wide / 2 + 6 + lean / 3, y - 19, wide - 12, 20)
    b.d(body, x - wide / 2 + 7 + lean / 3, y - 18, wide - 14, 18)
    b.d(rim, x - wide / 2 + 4 + lean / 3, y - 20, wide - 8, 2)
    for (let u = 0; u < wide; u++) {
      const stripe = Math.floor(u / 9) % 2
      const n = u / wide - 0.5
      const from = y - tall - 20 + R(30 * n * n) + R((lean * n) / 2)
      const down = 24 + R(4 * Math.abs(S((u * Math.PI) / 9)))
      b.d(shade, x - wide / 2 + u + lean, from - 1, 1, down + 2)
      b.d(stripe ? faded : body, x - wide / 2 + u + lean, from, 1, down)
      b.d(stripe ? '#7a5a72' : rim, x - wide / 2 + u + lean, from, 1, 1)
    }
  }

/** Two pairs of legs for a wheel of thirteen squares, and wires to everything around. */
function pylon(b, x, y) {
  const foot = y + 16 * 16
  for (const [n, tone] of [shade, body].entries())
    for (const side of [-1, 1])
      limb(
        b,
        tone,
        [
          [x + side * 4, y, 4],
          [x + side * 58, foot, 5],
        ],
        1 - n,
      )
  for (let n = 1; n < 6; n++) {
    const [u, v] = [4 + n * 9, y + n * 42]
    b.line(shade, x - u, v + 1, x + u, v + 1, 4)
    b.line(body, x - u, v, x + u, v, 2)
    b.line(body, x - u, v, x + u + 9, v + 42)
  }
  b.disk(shade, x, y, 11)
  b.disk(faded, x, y, 9)
  b.disk(body, x, y, 5)
  b.d(rim, x - 6, y - 7, 9, 1)
  for (const ends of wires(x, y)) garland(b, ends)
}

/**
 * Where bulbs hang in the fair: on the wires, along the first hill of the big dipper, round the roof of the
 * tower and under those of the stalls. `far` is how far each is from `x, y`.
 */
export function strings(x, y, { left, top }) {
  const place = ([col, row]) => [left + col * 16 + 8, top + row * 16]
  const all = wires(...place([200, 41])).flatMap((ends) => wire(ends).filter((_, i) => i % 5 === 2))
  const [dx, dy] = place([143, 34])
  for (let n = 0; n <= 14; n++)
    all.push([dx + (150 * n) / 14, dy + 34 - 96 * S((n / 14) * 1.9) + 62 * (n / 14) ** 2])
  const [tx, ty] = place([185, 56])
  for (let n = 0; n < 5; n++) all.push([tx + 26 - 22 + n * 11, ty - 209 + n])
  for (let n = 0; n < 4; n++) all.push([tx + ((38 + n * 46) / 214) ** 1.4 * 26, ty - 33 - n * 46])
  for (const [spot, wide, lean] of stalls)
    for (let u = 6; u < wide; u += 13)
      all.push([place(spot)[0] - wide / 2 + u + lean, place(spot)[1] - 38])
  return all.map(([u, v]) => ({ x: R(u), y: R(v), far: Math.hypot(u - x, v - y) }))
}
/** @type {[[number, number], number, number][]} */
const stalls = [
  [[164, 56], 74, 5],
  [[156, 45], 58, -3],
]

/** By column and row of the land. The stall over the mound between the wheel and the cabin moves: see mound.js. */
export const fair = [
  { at: [143, 34], draw: dipper },
  { at: [185, 56], draw: tower },
  { at: [200, 41], draw: pylon },
  ...stalls.map(([at, wide, lean]) => ({ at, draw: stall(wide, lean) })),
]
