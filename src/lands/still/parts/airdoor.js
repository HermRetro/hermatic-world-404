import { still } from '../../kit/paint/decor.js'
import { topOf } from '../../kit/tiles.js'
import { rows } from '../tower/supper.js'
import { between } from '../tower/times.js'

// The west door of the supper. When the floor sank away from behind it it stayed in the air, and it has never been
// told. Since the supper lies on the stump there is at least a roof under its one beam.
const R = Math.round
// Where the roof of the supper is at a time, in rows, and from when on all of the door is over it.
const roof = (t) => between(rows, t)
const from = 15.4
const [ink, dark, wood, face, light, rim] = [
  '#2a2440',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#fff3bb',
]
const frame = still(52, 70, ({ d }) => {
  // The stump of the beam, with torn ends, and the threshold on it.
  d(ink, 2, 53, 46, 11)
  d(wood, 3, 54, 43, 8)
  d(face, 3, 54, 43, 2)
  for (const [u, v] of [
    [1, 55],
    [46, 57],
    [47, 60],
  ])
    d(face, u, v, 3, 2)
  d(ink, 27, 63, 12, 7)
  d(dark, 28, 63, 10, 7)
  // Two posts and what lies across them, a moulding, a number.
  for (const u of [17, 43]) {
    d(ink, u, 6, 7, 48)
    d(wood, u + 1, 7, 5, 46)
    d(face, u + 1, 7, 2, 46)
  }
  d(ink, 14, 2, 38, 7)
  d(face, 15, 3, 36, 5)
  d(rim, 15, 3, 36, 1)
  d(ink, 29, 4, 9, 3)
  d(light, 31, 5, 5, 1)
  // The door itself stands open to the inside, so one sees only its edge.
  d(ink, 39, 9, 5, 45)
  d(light, 40, 10, 2, 43)
  d(rim, 38, 31, 2, 3)
  // The mat.
  d(ink, 2, 51, 16, 3)
  d('#a45658', 3, 51, 14, 2)
  d(light, 5, 51, 10, 1)
})

const kind = {
  layer: -1,
  reach: 16,
  touchedBy: { bobbin: true },
  prompt: (it) => (it.land.kept.t > from ? 'Knock' : null),
  // Nobody comes. Somebody inside could: the lamp in the crack goes on for a moment.
  use(it, w) {
    it.real = w.time
    w.noise('knock', it.x, it.y - 20)
    return 'operate'
  },
  start: (it) => (it.real = -9),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // It comes out from behind the supper as that goes down.
    const open = topOf(it.land.row0) + 16 * roof(it.land.kept.t) - (y - 60)
    if (open <= 0) return
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x - 40, y - 60, 80, R(open))
    b.ctx.clip()
    frame(b.ctx, x, y + 16)
    b.ctx.restore()
    const age = w.time - it.real
    if (age > 0.1 && age < 1.6) {
      b.d('#f6cd86', x + 1, y - 42, 11, 41)
      // For a moment the threshold casts a shadow of the planks
      // that used to meet it, on the other side of the glass.
      for (let i = 0; i < 7; i++) {
        const u = x - 37 - 15 * i
        if (!w.reduced && age < 0.1 + i * 0.045) continue
        b.d('#96747a', u, y + 1, 14, 2)
        b.d(rim, u, y, 5, 1)
      }
    }
  },
}

/** Give it the square above the end of the old bridge. */
export const airDoor = () => ({ kind, id: 'air-door', era: 'now', free: true, w: 20, h: 48 })
