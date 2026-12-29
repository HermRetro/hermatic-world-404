import { ink, peach } from '../../../../art/brush.js'
import { bar, rope } from '../../../kit/parts/movers/machinery.js'
import { size } from '../../../kit/tiles.js'

// The rope with everything it runs through, the marks of those who went before, and a cat who sleeps at the wrong end.
const R = Math.round
const [dark, base, light] = ['#452b3e', '#8a5a4c', '#d48a59']

/** The arm it hangs from, out over the shaft. */
function arm(b, x, y) {
  bar(b, ink, x - 7, y - 2, x + 28, y - 2, 7)
  bar(b, '#6d3945', x - 6, y - 1, x + 28, y - 1, 5)
  b.d('#c57351', x - 6, y - 1, 34, 1)
  bar(b, ink, x + 8, y + 3, x + 27, y + 20, 5)
  bar(b, '#6d3945', x + 8, y + 3, x + 27, y + 20, 3)
  b.disk(ink, x, y + 5, 6)
  b.disk('#6b7ba6', x, y + 5, 4)
  b.disk('#dfe3da', x - 1, y + 4, 1)
}

/** A post with an iron eye. The rope runs through it, so that it can go around the corner. */
function eye(b, x, y) {
  b.d(ink, x - 12, y - 22, 7, 22)
  b.d('#6d3945', x - 11, y - 21, 5, 21)
  b.d('#c57351', x - 11, y - 21, 1, 21)
  b.d(ink, x - 6, y - 21, 11, 3)
  b.d(ink, x - 6, y - 13, 11, 3)
  b.d(ink, x + 3, y - 20, 3, 9)
  b.d('#a9b6cf', x - 5, y - 20, 9, 1)
  b.d('#6b7ba6', x - 5, y - 12, 9, 1)
}

/** Loose hemp where people come down. */
function hemp(b, x, y) {
  for (let u = -26; u <= 26; u++) {
    const h = R(8 * Math.sqrt(1 - (u / 27) ** 2)) - ((u * 7) & 3 ? 0 : 1)
    b.d(ink, x + u, y - h - 1, 1, h + 1)
    b.d(base, x + u, y - h, 1, h)
    if ((u & 3) === 0) b.d(light, x + u, y - h, 1, Math.min(3, h))
    if ((u & 7) === 3) b.d('#5a3745', x + u, y - R(h / 2), 3, 1)
  }
}

/** Two heels, dragged from the right to the left. Longer the farther out. */
function heels(b, x, y) {
  for (const [col, long] of [
    [4, 9],
    [7.5, 12],
    [12.5, 14],
    [14, 17],
    [19, 20],
    [22, 24],
    [27, 30],
    [29.5, 34],
  ]) {
    const from = R(x + col * size)
    b.d('#f0d0a0', from - long, y, long, 1)
    b.d('#f0d0a0', from - long + 5, y + 3, long, 1)
    b.d(ink, from, y - 1, 2, 2)
    b.d(ink, from + 5, y + 2, 2, 2)
  }
}

/** A cat on a coil, with a paw through the hemp. What is pulled at the one end comes out of the cat. */
function sleeper(b, x, y, long, breath) {
  const [head, tail] = [x + 6 + long, x - 12]
  b.d(ink, tail, y - 8 - breath, head - tail + 2, 9 + breath)
  b.d(ink, tail - 3, y - 5, 5, 6)
  b.d('#4f3f68', tail + 1, y - 7 - breath, head - tail, 7 + breath)
  b.d('#7c6a92', tail + 2, y - 7 - breath, head - tail - 1, 2)
  for (let u = tail + 5; u < head - 3; u += 5 + (long >> 3)) b.d('#372a4e', u, y - 7 - breath, 2, 3)
  // The end of the tail hangs over.
  b.d(ink, tail - 4, y - 3, 4, 9)
  b.d('#4f3f68', tail - 3, y - 3, 2, 8)
  b.d(ink, head - 1, y - 10, 12, 11)
  b.d(ink, head, y - 13, 3, 4)
  b.d(ink, head + 7, y - 13, 3, 4)
  b.d('#4f3f68', head, y - 9, 10, 9)
  b.d('#4f3f68', head + 1, y - 11, 1, 3)
  b.d('#4f3f68', head + 8, y - 11, 1, 3)
  b.d('#7c6a92', head + 1, y - 9, 7, 2)
  b.d(ink, head + 2, y - 5, 2, 1)
  b.d(ink, head + 6, y - 5, 2, 1)
  b.d('#dfb3ad', head + 4, y - 3, 2, 1)
  // The paw that holds on to it.
  b.d(ink, head + 8, y - 2, 8, 4)
  b.d('#7c6a92', head + 9, y - 1, 6, 2)
}

/** Everything that stays where it is, and the rope as long as nobody has it. */
export function paintShaft(it, b, w) {
  const [x, y] = [R(it.homeX), R(it.homeY)]
  arm(b, x, it.top)
  heels(b, x, y)
  hemp(b, x, y)
  eye(b, x, y)
  const still = w.reduced || it.cat > 3
  sleeper(
    b,
    x + 12 * size,
    y - 9,
    Math.max(0, R(it.cat)),
    still ? 0 : Number(Math.sin(w.time * 1.8) > 0),
  )
  if (it.wound) {
    for (const v of [19,22,25]) b.d('#ffcc87',x-5,y-v,11,2)
  }
  const foot = it.phase === 'loose' ? it.end.y : y - 16
  rope(b, x, it.top + 9, foot)
  if (it.phase !== 'loose') return
  // Its end is a loop, spliced for two hands.
  const end = [R(it.end.x), R(it.end.y)]
  if (end[0] - x > 3) line(b, x, y - 16, ...end, 0)
  b.d(ink, end[0] - 4, end[1] - 5, 9, 11)
  b.d(light, end[0] - 3, end[1] - 4, 7, 9)
  b.d(peach, end[0] - 3, end[1] - 4, 7, 1)
  b.d(ink, end[0] - 1, end[1] - 1, 3, 4)
}

// The thinner the farther it is pulled, and it hums.
function line(b, x0, y0, x1, y1, hum) {
  const far = x1 - x0
  const [n, thick] = [Math.max(1, R(far / 24)), far > 250 ? 1 : 2]
  let [px, py] = [x0, y0]
  for (let i = 1; i <= n; i++) {
    const k = i / n
    const sag = Math.sin(k * Math.PI) * Math.max(0, 5 - far / 60)
    const beat = hum && i < n ? hum * (i % 2 ? 1 : -1) * 2 : 0
    const [x, y] = [R(x0 + far * k), R(y0 + (y1 - y0) * k + sag + beat)]
    bar(b, dark, px, py - 1, x, y - 1, thick + 2)
    bar(b, light, px, py, x, y, thick)
    if (thick > 1) b.d(peach, px, py, 3, 1)
    ;[px, py] = [x, y]
  }
}

/** Taut, from the eye to her hands. */
export function paintRope(it, b, w) {
  if (it.phase === 'loose') return
  const [x, y] = [R(it.homeX), R(it.homeY)]
  const hum = w.reduced ? 0 : it.hum * Math.sin(w.time * 60)
  const [end, hand] = [R(it.end.x), R(it.end.y) + 2]
  line(b, x, y - 16, end, hand, hum)
  // Brass stops gather by her hand. The fourth touches the others at full pull.
  if (it.phase !== 'walk') return
  for (let n = 0; n < (it.taut ? 4 : it.rings); n++) {
    const u = end - 18 - 5 * n
    b.d(ink,u-1,hand-3,5,8)
    b.d(it.taut ? '#a5f3ee' : '#ffcc87',u,hand-2,3,6)
  }
}
