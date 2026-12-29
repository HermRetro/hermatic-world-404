import { speck } from '../../kit/paint/raster.js'
import { bench, elbow, pipe, trestles, washing } from './terrace.js'

// There is a dark line around the ground that can leave. Tilt the
// lower hem. The top remains exactly where her boots and any cargo sit.
const R = Math.round
const line = '#2b2b48'
const chalk = ['#fff3e2', '#ead9d3', '#cfbcc2', '#a998ab', '#7c7290']
const cave = ['#cfbcc2', '#a998ab', '#7c7290', '#5c5273', '#41395a']
const tops = {
  road: ['#ead0b4', '#a998ab', '#7c7290'],
  meadow: ['#ffcc87', '#e6b7a4', '#a998ab'],
  cave: ['#cfbcc2', '#a998ab', '#7c7290'],
  key: ['#fff6ea', '#cfbcc2', '#a998ab'],
}

/** How much lower the square `n` of `wide` lies, for a slab that is leaning over. */
const dip = (it, n, wide, w) => (w.reduced ? 0 : Math.max(0, R(2 * it.lean * ((2 * n + 1) / wide - 1))))

/** Whether the line is thick just now: always while it shakes, and in blinks after a bell. */
function bold(it, w) {
  if (it.mode === 'heeds') return w.reduced || Math.floor(it.wait * 5) % 2 === 1
  return it.shaking > 0.08
}

const shaken = (it, w) =>
  it.mode === 'home' && it.shaking > 0 && !w.reduced ? R(it.shaking / it.after + Math.sin(w.time * 60) * 0.6) : 0

function block({ d }, it, n, x, y) {
  const tones = it.like === 'cave' || it.like === 'key' ? cave : chalk
  const top = tops[it.like]
  const at = R(it.homeX) + n
  d(tones[1], x, y, 16, 16)
  d(tones[0], x, y + 3, 5 + R(5 * speck(at, 1, 3)), 9)
  d(tones[2], x, y + 10, 16, 6)
  d(tones[3], x, y + 13, 16, 3)
  // Short strokes down, as in all chalk here, and a flint or a shell now and then.
  for (let u = 1; u < 16; u += 3) d(tones[2], x + u, y + 5, 1, 2 + R(6 * speck(at, u, 5)))
  if (speck(at, 2, 9) < 0.4) {
    d(tones[4], x + 5, y + 10, 5, 3)
    d(tones[3], x + 5, y + 10, 3, 1)
  }
  d(top[0], x, y, 16, 1)
  d(top[1], x, y + 1, 16, 2)
  if (it.like === 'road') {
    d(top[2], x + 15, y + 1, 1, 4)
    d(top[1], x, y + 3, 16, 1)
    d(top[2], x, y + 4, 16, 1)
  }
  if (it.like !== 'meadow') return
  // Grass that does not move, whatever the wind does.
  for (let u = 0; u < 16; u += 2) {
    const high = 1 + R(3 * speck(at, u, 7))
    d(top[1], x + u, y - high, 1, high)
    if (high > 2) d(top[0], x + u, y - high)
  }
}

function hem({ d }, it, x, y, first, last, thick, shift = 0) {
  if (shift > 0) d(chalk[4], x, y + 16 - thick, 16, shift)
  d(line, x, y + 16 - thick + shift, 16, thick)
  d(line, x, y + 3, 16, 1)
  if (first) d(line, x, y, thick, 16 + shift)
  if (last) d(line, x + 16 - thick, y, thick, 16 + shift)
}

/** A plain slab, square by square. */
export function drawSlab(it, b, w) {
  const wide = it.w / 16
  const left = R(it.x) - it.w / 2
  const top = R(it.y) - it.h
  const thick = bold(it, w) ? 2 : 1
  for (let n = 0; n < wide; n++) {
    const x = left + n * 16
    const shift = dip(it, n, wide, w) + shaken(it, w)
    block(b, it, n, x, top)
    if (it.marked) hem(b, it, x, top, !n, n === wide - 1, thick, shift)
  }
}

/** The lower end of the stovepipe, the middle of its lower edge. */
export const pipeEnd = (it) => {
  const [left, top] = [it.x - it.w / 2, it.y - 16]
  return it.stays ? [left - 24, top + 48] : [left + 7.5 * 16, top + 64]
}

/** What the house adds to its ground: what stands on it, the line all the way round, and roots below. */
export function drawHouse(it, b, w) {
  const { d } = b
  const left = R(it.x) - it.w / 2
  const top = R(it.y) - 16
  const thick = bold(it, w) ? 2 : 1
  for (let n = 0; n < 16; n++) {
    const x = left + 8 + n * 26 + R(9 * speck(n, 3, 2))
    const long = 10 + R(26 * speck(n, 4, 2))
    for (let v = 0; v < long; v++)
      d(
        v < long / 2 ? '#7c5a68' : '#a67a78',
        x + R(2 * Math.sin(v * 0.2 + n)),
        top + 15 + v,
        v < 8 ? 2 : 1,
      )
  }
  d(line, left, top + 16 - thick, it.w, thick)
  d(line, left, top + 2, thick, 14)
  d(line, left + it.w - thick, top + 2, thick, 14)
  const sway = w.reduced ? 0 : 1.2 * Math.sin(w.time * 0.9)
  // On the needle it has no room below, and comes out at the side.
  if (it.stays) elbow(b, left, top)
  else pipe(b, left + 7.5 * 16, top + 16)
  washing(b, left + 10, top, 86, sway)
  trestles(b.ctx, left + 18.5 * 16, top + 1)
  // Under the island there is no room for a bench. It was only a bench.
  if (!it.stays) bench(b.ctx, left + 24.5 * 16, top + 1)
}
