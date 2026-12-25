import { earth, masonry, timber, backing } from '../../kit/paint/matter.js'
import { torn } from '../../kit/paint/edges.js'
import { fittings, growth } from '../../kit/paint/fittings.js'

// A piece of hillside from a place where it had just rained. It has kept its green, a little paler than it was.
const deep = '#13263d'

const tuft = (b, s) => {
  if (s.chance() > 0.55) return
  for (let n = 0; n < 4; n++) {
    const u = s.chance() * 15
    const long = 2 + Math.floor(s.chance() * 5)
    b.d('#8fc09a', s.x - 8 + u, s.floor(u) - long, 1, long + 1)
    b.d('#e6f5cd', s.x - 8 + u, s.floor(u) - long, 1, 1)
  }
  if (s.chance() < 0.16) {
    const u = 3 + s.chance() * 9
    b.d('#4f8a80', s.x - 8 + u, s.floor(u) - 6, 1, 6)
    b.d('#fff3d6', s.x - 9 + u, s.floor(u) - 8, 3, 2)
    b.d('#ffcc87', s.x - 8 + u, s.floor(u) - 8, 1, 1)
  }
}

const roots = (b, s) => {
  if (s.chance() > 0.3) return
  let x = s.x - 6 + s.chance() * 12
  const long = 8 + s.chance() * 20
  for (let v = 0; v < long; v++) {
    if (v % 4 === 3) x += s.chance() < 0.5 ? -1 : 1
    b.d(v < long * 0.6 ? '#2f5f6b' : '#264a5e', x, s.roof(8) - 2 + v, v < long / 3 ? 2 : 1, 1)
  }
}

// What lies in the ground of a place where things grow: bulbs, a bone, the ways of worms, a lost boot.
function within(b, s, k) {
  if (!(s.flags & k.solid) || s.stuff !== 1) return
  for (let u = -2; u <= 2; u++) for (let v = -2; v <= 1; v++) if (s.open(u, v)) return
  const [x, y] = [s.x, s.y + 4]
  const what = s.chance()
  if (what < 0.05) {
    b.disk('#275263', x, y, 5)
    b.disk('#2f5f6b', x - 1, y - 1, 3)
    b.line('#275263', x, y - 5, x + 2, y - 10, 2)
    for (const u of [-3, 0, 3]) b.d('#1d3750', x + u, y + 5, 1, 4)
  } else if (what < 0.08) {
    b.line('#2b5265', x - 6, y + 2, x + 6, y - 2, 3)
    for (const [u, v] of [
      [-8, 1],
      [-7, 4],
      [6, -4],
      [7, -1],
    ])
      b.disk('#2b5265', x + u, y + v, 2)
  } else if (what < 0.17) {
    for (let n = 0; n < 34; n++) b.d('#1c3851', x - 17 + n, y + 4 * Math.sin(n * 0.26 + what * 90), 3, 3)
  } else if (what < 0.19) {
    b.d('#275263', x - 5, y - 9, 6, 12)
    b.d('#275263', x - 5, y, 13, 5)
    b.d('#2f5f6b', x - 5, y - 9, 6, 1)
  }
}
within.along = 2
within.across = 2

export const hillside = {
  materials: {
    1: earth({
      floor: ['#e6f5cd', '#a5d0a2', '#5c9a86', '#35706f', '#275263', '#1f3c54'],
      floorDepths: [2, 6, 12, 20, 32, 46],
      roof: ['#3d6f78', '#2b5265', '#1f3c54'],
      roofDepths: [2, 7, 16],
      side: ['#5c9a86', '#35706f', '#275263', '#1d3750'],
      sideDepths: [2, 6, 13, 26],
      deep,
      joint: '#35706f',
      fleck: '#ffffff',
      stones: ['#0f1d33', '#1d3750', '#275263', '#3d6f78'],
    }),
    // The house and its garden walls.
    2: masonry({
      face: '#6b5f86',
      light: '#8d7f9f',
      rim: '#c9b3b8',
      mortar: '#2a2648',
      worn: '#5a5077',
      cap: ['#fff3d6', '#c9a08a'],
      deep: '#2a2648',
      course: 8,
      brick: 16,
      fade: 60,
    }),
    3: timber({
      face: '#8a6a6e',
      light: '#b48f86',
      rim: '#fff3d6',
      gap: '#2a2648',
      dark: '#694c5c',
      nail: '#fff3d6',
      deep: '#242644',
    }),
    // What the pump stands on: bare rock, two squares thick.
    4: earth({
      floor: ['#f2f0ea', '#c4c9d8', '#8c97b5', '#5f6c93', '#414d78'],
      floorDepths: [2, 6, 12, 20, 32],
      roof: ['#6f7ba0', '#4c5882', '#333f69'],
      roofDepths: [2, 6, 14],
      side: ['#c4c9d8', '#7f8bab', '#55628a', '#3a4672'],
      sideDepths: [2, 6, 12, 24],
      deep: '#1c2549',
      joint: '#5f6c93',
      stones: ['#131a38', '#28345f', '#414d78', '#6f7ba0'],
    }),
  },
  back: backing({ tones: ['#152940', '#1a3049', '#1f3852', '#25415b'], reach: 30 }),
  passes: [
    torn({ edge: '#0f2036', most: 9 }),
    fittings({
      plank: ['#b48f86', '#8a6a6e', '#5a4454'],
      rim: '#fff3d6',
      cord: '#c9a08a',
      prop: ['#694c5c', '#b48f86'],
      arms: 3,
    }),
    within,
    growth({ spikes: 0, roots: 0, stones: 0.05, floor: tuft, roof: roots }),
  ],
}
