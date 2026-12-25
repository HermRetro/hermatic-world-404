import { size } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'

// What lies in the earth between the rooms: fine roots nearly everywhere, under the grass bulbs and small nests, further
// down what fell out of people's pockets when a town stood here, and over the sleeper a thread of wool now and then.
// All of it stays dark, so that nobody takes it for a way.
const R = Math.round
const tones = ['#160c1c', '#33203a', '#452b45', '#5e3b50']
const [shade, body, light, rim] = tones

/** Whether a drawing this many squares around has nothing but earth round it. */
function deepIn(s, across, along = across) {
  for (let r = -along; r <= along; r++)
    for (let c = -across; c <= across; c++) if (s.open(c, r)) return false
  return true
}

/** Small things as rows of signs: `#` outline, `a` body, `b` light, `c` edge in the light. */
const found = {
  spoon: ['..###......', '.#cba#.....', '.#baa######', '.#aaabbbba#', '..#########'],
  button: ['..####..', '.#cbba#.', '#cb#b#a#', '#bbaaaa#', '#ba#a#a#', '.#aaaa#.', '..####..'],
  key: ['.###.......', '#cbb######.', '#b#bbbbbba#', '#baa##a#a#.', '.###..#.#..'],
  cup: ['#########..', '#cbbbbaa##.', '.#bbbaa##a#', '.#bbaaa#.#.', '..#baa###..', '..#####....'],
  bottle: ['...##...', '...#c#..', '...#b#..', '..#cba#.', '.#cbaaa#', '.#baaaa#', '.#b##aa#', '.#baaaa#', '..#####.'],
  comb: ['############', '#cbbbbbbbba#', '#b#b#b#b#ba#', '#b#b#a#a#ba#', '.#.#.#.#.##.'],
  coin: ['..###..', '.#cbb#.', '#cb#ba#', '#bb#aa#', '#ba#aa#', '.#aaa#.', '..###..'],
  shoe: ['.####......', '.#cb#......', '.#bb####...', '.#bbbbbb##.', '.#baaaaaaa#', '.##########', '.##...#####'],
  glasses: ['.####..####.', '#c..####c.a#', '#b..#..#b.a#', '#ba.#..#baa#', '.####..####.'],
  fork: ['###.......', '#cb#######', '###bbbbba#', '#ba#######', '###.......'],
} // prettier-ignore
const names = Object.keys(found)
const inks = { '#': shade, a: body, b: light, c: rim }

function thing(b, rows, x, y, flipped) {
  for (const [v, row] of rows.entries())
    for (let u = 0; u < row.length; u++)
      if (row[u] !== '.') b.d(inks[row[u]], x + (flipped ? row.length - 1 - u : u), y + v, 1, 1)
}

/** A bulb that has not made up its mind, with three hairs under it and a tip on top. */
function bulb(b, x, y) {
  b.disk(shade, x, y, 6, 6)
  b.disk(body, x, y, 5, 5)
  b.disk(light, x - 1, y - 1, 3, 4)
  b.d(rim, x - 3, y - 2, 1, 3)
  for (let v = 0; v < 5; v++) b.d(v < 2 ? light : rim, x + (v > 2 ? 1 : 0), y - 6 - v, 1, 1)
  for (const u of [-3, 0, 3]) b.line(body, x + u, y + 5, x + u * 1.6, y + 9 + (u ? 0 : 3), 1)
}

/** A hollow no larger than a fist: somebody's winter, three seeds and a bed of hair. */
function nest(b, x, y, chance) {
  b.disk(body, x, y, 11, 7)
  b.disk(shade, x, y + 1, 10, 6)
  for (let u = -8; u < 9; u += 2) b.line(light, x + u, y + 5, x + u + 3, y + 3 - Math.abs(u) / 5, 1)
  if (chance < 0.5) {
    for (const [u, v] of [[-4, 3], [0, 2], [4, 3]]) {
      b.disk(rim, x + u, y + v, 2, 2)
      b.d('#8d6f74', x + u - 1, y + v - 1, 1, 1)
    } // prettier-ignore
    return
  }
  // Somebody asleep, nose under his tail.
  b.disk(light, x, y + 2, 5, 3)
  b.disk(rim, x - 1, y + 1, 3, 2)
  b.d(shade, x - 3, y + 2, 2, 1)
}

/** A root cut across: rings. */
function rings(b, x, y, wide) {
  b.disk(shade, x, y, wide + 1, wide)
  for (let n = wide; n > 0; n -= 2) b.disk(n % 4 < 2 ? body : light, x, y, n, n * 0.85)
  b.d(shade, x, y, 1, 1)
}

/** Three or four bricks of a wall that nobody remembers. */
function bricks(b, x, y, s) {
  for (let r = 0; r < 3; r++)
    for (let n = 0; n < 3; n++) {
      if (s.chance() < 0.3 + r * 0.12) continue
      const u = x + n * 11 + (r % 2 ? 5 : 0)
      b.d(shade, u - 1, y + r * 7 - 1, 12, 8)
      b.d(body, u, y + r * 7, 10, 6)
      b.d(light, u, y + r * 7, 8, 1)
    }
}

/** A root that wanders down through the earth and forks, as far as the earth goes. */
function hair(b, s) {
  const steps = 60 + s.chance() * 110
  const bow = (s.chance() - 0.5) * 0.9
  const turn = s.chance() * 6
  const free = (x, y) => {
    const [c, r] = [Math.floor((x - s.x + 8) / size), Math.floor((y - s.y) / size)]
    return s.open(c, r) || s.open(c, r + 1) || s.open(c - 1, r) || s.open(c + 1, r)
  }
  const run = (x, y, long, lean, thick) => {
    for (let n = 0; n < long; n++) {
      x += lean + 0.6 * Math.sin(n * 0.09 + turn)
      y += 0.85
      if (free(x, y)) return
      const w = Math.max(1, R(thick * (1 - n / long)))
      b.d(shade, R(x) - 1, R(y), w + 2, 1)
      b.d(n % 9 < 6 ? body : light, R(x), R(y), w, 1)
      if (thick > 2 && (n === R(long * 0.3) || n === R(long * 0.55)))
        run(x, y, long * 0.45, lean + (n % 2 ? 0.7 : -0.7), 2)
    }
  }
  run(s.x, s.y, steps, bow, 3 + s.chance() * 2)
}

/** Whether all it would lie in is earth, and not him. */
function earthen(land, page, s) {
  const { stuff, cols } = land.pages.get(page)
  const at = (s.row - land.row0) * cols + s.col - land.col0
  return [-4, -2, 2, 4].every((n) => stuff[at + n] < 2 && stuff[at + n + cols] < 2)
}

/** A thread that has come through the ceiling and goes on somewhere. */
function wool(b, s) {
  const [from, long] = [s.chance() * 6, 60 + s.chance() * 60]
  for (let n = 0; n < long; n++) {
    const y = s.y + 8 + 9 * Math.sin(n * 0.045 + from) + 2 * Math.sin(n * 0.21)
    b.d(shade, s.x - long / 2 + n, R(y) - 1, 1, 4)
    b.d(n % 5 < 3 ? '#6a3b48' : '#7d4a4c', s.x - long / 2 + n, R(y), 1, 2)
  }
}

export function buried(b, s, k, { land, page }) {
  if (!(s.flags & k.solid) || s.stuff !== 1) return
  const row = s.row - land.row0
  if (s.chance() < 0.034) return hair(b, s)
  const luck = speck(s.col, s.row, 77)
  const [x, y] = [s.x + R(s.chance() * 8 - 4), s.y + R(s.chance() * 8)]
  if (luck < 0.012 && deepIn(s, 1)) return rings(b, x, y, 5 + R(s.chance() * 5))
  if (row < 40) {
    if (luck < 0.03 && deepIn(s, 1)) return bulb(b, x, y)
    if (luck < 0.038 && deepIn(s, 1)) return nest(b, x, y, s.chance())
  }
  if (row > 20 && luck > 0.972 && deepIn(s, 1))
    return thing(b, found[names[Math.floor(s.chance() * names.length)]], x - 5, y - 3, s.chance() < 0.5)
  if (row > 50 && luck > 0.962 && deepIn(s, 2, 1)) return bricks(b, x - 16, y - 8, s)
  if (row > 60 && luck > 0.954 && deepIn(s, 4, 1) && earthen(land, page, s)) wool(b, s)
}
// So far a root reaches out of its square, each way.
buried.across = 7
buried.along = 9
