import { passing } from '../../kit/behind/index.js'
import { halo } from '../../kit/behind/marks.js'

// The same four lamps as before the Night Watch, seen from elsewhere: here there is not even a ledge, only
// four lights in single file on their way through the far wall. Nobody is under them.
const S = Math.sin

export const lampsAlone = (options) =>
  passing({
    wide: 130,
    pace: 20,
    way: -1,
    large: false,
    sits: 'stops',
    path: (u) => 9 * S(u * 11) - 16 * u,
    paint({ d, ctx }, s, it) {
      const many = s.w.on(null, 'mines/fifth') ? 5 : 4
      for (let n = 0; n < many; n++) {
        const x = [58, 26, -8, -44, -66][n]
        const bob = Math.round(1.6 * S(it.gone * 0.32 + n * 1.9)) + (n === 4 ? 5 : 0)
        halo(ctx, x, bob, 9, '#ffcc87')
        d('#ffcc87', x - 1, bob - 1, 2, 3)
        d('#fff3bb', x - 1, bob, 1, 1)
        s.shine(x, bob, 16, '#ffcc87', 0.6)
      }
    },
    ...options,
  })

// Somebody has laid a table in the far wall. For everything that is put right in the mine one more window has
// light, and in the end somebody small sits there.
const deeds = [
  'sent:una',
  'item:fork',
  'home:mines-1',
  'home:mines-2',
  'home:overflow-4',
  'on:mines/ledger',
  'on:mines/heart',
]
const holes = [
  [0, 0],
  [11, -3],
  [22, 1],
  [6, -14],
  [17, -16],
  [29, -11],
  [38, -2],
]
export const litTable = (options) => ({
  act: {
    name: 'lit-table',
    paint({ x, y }, { d, ctx }, s) {
      const many = deeds.filter((name) => s.w.found.has(name) || s.w.on(null, name.slice(3))).length
      for (const [n, [dx, dy]] of holes.entries()) {
        const [u, v] = [Math.round(x + dx), Math.round(y + dy)]
        d('#0b0f22', u - 1, v - 1, 7, 9)
        if (n > many) {
          d('#1d1c3d', u, v, 5, 1)
          continue
        }
        halo(ctx, u + 2, v + 3, 11, '#ffcc87')
        d('#ffcc87', u, v, 5, 7)
        d('#fff3bb', u, v, 5, 2)
        // The first one is the table itself: a line of light with cups on it.
        if (!n) d('#6d3945', u, v + 5, 5, 1)
        s.shine(u + 2, v + 3, 22, '#ffcc87', 0.6)
      }
      if (!s.w.on(null, 'mines/fifth')) return
      d('#11172f', x + 1, y + 2, 2, 3)
      d('#ffffff', x + 1, y + 3, 1, 1)
    },
  },
  ...options,
})
