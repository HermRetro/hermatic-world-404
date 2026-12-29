import { still } from '../../kit/paint/decor.js'
import { gear } from './gear.js'

// The wheels that matter: those of the trains and those she can lift. All teeth are of one size, one tooth of each
// wheel is cream so that its way can be read, and a tin flag on the axle leans the way it goes.
const R = Math.round
const ink = '#17101c'
export const tones = {
  brass: { body: '#a8624a', shade: '#85494a', rim: '#ffcc87' },
  dark: { body: '#6d4a50', shade: '#4a3040', rim: '#c5a597' },
  polished: { body: '#d98a52', shade: '#a8624a', rim: '#fff3bb' },
  wood: { body: '#8a4a43', shade: '#5f3540', rim: '#dd9a62' },
  ink: { body: '#4872ac', shade: '#283c70', rim: '#a7e8ec' },
  ice: { body: '#68b3bf', shade: '#2f7f97', rim: '#e4f1ea' },
}

const shows = new Map()
/** A wheel of radius 8, 16 or 32: as many teeth as pixels. Its body is a little smaller, so that teeth mesh. */
export function wheelOf(r, tone = 'brass') {
  const name = r + tone
  if (!shows.has(name)) shows.set(name, gear({ r: r - 2, teeth: r, tones: tones[tone] }))
  return shows.get(name)
}

/**
 * Draws one at `x, y`, `turned` so many quarters of a tooth. `lean` -1, 0 or 1 is where its flag points, `shape`
 * another picture for one that has lost its own.
 */
export function drawWheel(
  b,
  x,
  y,
  { r, tone = 'brass', turned = 0, lean = 0, bare = false, shape = null },
) {
  ;[x, y] = [R(x), R(y)]
  ;(shape ?? wheelOf(r, tone))(b.ctx, x, y, turned)
  const a = ((turned / 4 + 0.5) * 2 * Math.PI) / r
  const [u, v] = [x + (r - 0.5) * Math.cos(a), y + (r - 0.5) * Math.sin(a)]
  b.d(tone === 'ice' ? '#2f7f97' : '#fff3bb', u - 1, v - 1, 3, 3)
  if (bare) return
  flag(b, x, y, lean)
}

function flag(b, x, y, lean) {
  b.d(ink, x - 2, y - 2, 5, 5)
  b.d('#fff3bb', x - 1, y - 1, 2, 2)
  if (!lean) {
    b.d(ink, x - 1, y + 2, 3, 6)
    b.d('#9f514b', x, y + 2, 1, 5)
    return
  }
  for (let n = 1; n < 6; n++) {
    b.d(ink, x + lean * n - (lean < 0 ? 1 : 0), y - 2 - n, 3, 4)
    b.d('#c5a597', x + lean * n, y - 1 - n, 1, 2)
  }
  b.d('#ffcc87', x + lean * 5 - (lean < 0 ? 1 : 0), y - 7, 2, 3)
}

const stud = still(16, 16, ({ d, disk }) => {
  disk(ink, 8, 8, 7)
  disk('#5c344a', 8, 8, 6)
  disk('#85494a', 7, 7, 4)
  disk(ink, 8, 8, 3)
  d('#ffcc87', 6, 6, 4, 4)
  d('#fff3bb', 6, 6, 2, 1)
  for (const [x, y] of [
    [3, 7],
    [12, 7],
    [7, 3],
    [7, 12],
  ])
    d('#d98a52', x, y)
})
/** A pin on the wall with nothing on it. */
export const drawPin = (b, x, y) => stud(b.ctx, x, y + 8)

/** A brass plate with an arrow, for the end of a train: it leans the way the last wheel goes. */
export function drawArrow(b, x, y, lean, up = false) {
  ;[x, y] = [R(x), R(y)]
  b.d(ink, x - 11, y - 7, 23, 15)
  b.d('#85494a', x - 10, y - 6, 21, 13)
  b.d('#ffcc87', x - 10, y - 6, 21, 1)
  b.d('#3a2030', x - 8, y - 4, 17, 9)
  const tone = lean ? '#fff3bb' : '#a8624a'
  for (let n = 0; n < 5; n++) {
    // What lifts and lowers has its arrow upright.
    if (!lean) b.d(tone, x - 4 + n * 2, y, 1, 1)
    else if (up) b.d(tone, x - n, y - lean * (4 - n) + 0, 2 * n + 1, 1)
    else b.d(tone, x + lean * (4 - n), y - n, 1, 2 * n + 1)
  }
}
