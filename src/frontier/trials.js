import { brush, ink, cream, peach } from '../art/brush.js'
import { pot, whistle } from './art/rigging.js'
import { constellation } from './puzzles/details.js'

// Crossings have their own constellations. The lamps and markers stay in
// world space so a player can turn back to pick up a missed part of a route.
const trials = {
  coast: {
    points: [
      [546, 236],
      [711, 236],
      [890, 236],
    ],
    label: 'Haul net',
    stars: [-23, 2, -10, 12, 10, 12, 22, 2, 0, 2, 0, -20, 14, -5, 0, 2, -23, 2],
  },
  rail: {
    points: [
      [492, 188],
      [691, 188],
      [897, 188],
    ],
    label: 'Whistle',
    stars: [-23, 0, -12, -13, 6, -13, 20, 0, 6, 13, -12, 13, -23, 0],
  },
  ember: {
    // The rope is tied to a branch at the centre. A gap opens just to its right.
    sky: [804, 42],
    points: [
      [598, 216],
      [842, 216],
    ],
    stars: [-20, -16, -12, 0, 0, 8, 12, 0, 20, -16],
  },
  cloud: {
    points: [
      [552, 181],
      [724, 127],
      [923, 88],
    ],
    stars: [-22, 7, 0, -9, 22, 7, 0, 1, -22, 7],
  },
}

function firefly({ d, disk }, x, y, t) {
  const flap = Math.round(2 * Math.cos(10 * t))
  disk('#ffbb5360', x, y, 11)
  for (const s of [-1, 1]) {
    const u = x + 5 * s
    disk('#3a3154', u, y - 3 + flap, 4, 3)
    disk('#a0d7d5', u, y - 3 + flap, 3, 2)
    d(cream, u - 1, y - 4 + flap, 3)
  }
  disk(ink, x, y - 4, 3)
  disk('#503347', x, y, 5)
  disk('#ffac4d', x, y, 4)
  disk(cream, x, y, 3)
  d('#fff', x - 1, y - 1, 2, 2)
  for (let j = 0; j < 3; j++) {
    const u = x + Math.cos(j * 2.1 + t) * 14
    const v = y + Math.sin(j * 2.1 + t) * 11
    d('#503347', u - 1, v - 1, 4, 4)
    d(peach, u, v, 2, 2)
    d(cream, u - 2, v - 2, 2)
    d(cream, u + 2, v - 2, 2)
  }
}

export function createTrials(saved) {
  const masks = {}
  for (const [id, trial] of Object.entries(trials)) {
    const v = saved?.[id]
    masks[id] = Number.isInteger(v) && v >= 0 && v < 2 ** trial.points.length ? v : 0
  }
  const solved = (id) => !!trials[id] && masks[id] === 2 ** trials[id].points.length - 1
  function target(a, manual, reach = 0) {
    const id = a.zone.id
    const trial = trials[id]
    if (!a.ride || !trial || manual !== !!trial.label) return -1
    const { x, y } = a.hero
    return trial.points.findIndex(
      ([u, v], i) =>
        !(masks[id] & (1 << i)) &&
        // The long cast has to face the buoy. The hand-held net
        // and the signal whistle still work in either direction.
        (!reach || (u - x) * a.hero.dir >= -12) &&
        Math.abs(x - u) < (reach || (manual ? 46 : 22)) &&
        (manual || Math.abs(y - v) < (reach || 23)),
    )
  }
  function collect(a, manual, reach = 0) {
    const i = target(a, manual, reach)
    if (i < 0) return
    const id = a.zone.id
    masks[id] |= 1 << i
    const [x, y] = trials[id].points[i]
    a.caught = { x, y, index: i, age: 0 }
    if (solved(id)) return 'Constellation found'
    const count = trials[id].points.filter((_, j) => masks[id] & (1 << j)).length
    return (
      (id === 'coast' ? 'Pearl' : id === 'rail' ? 'Echo' : 'Firefly') +
      ' ' +
      count +
      '/' +
      trials[id].points.length
    )
  }
  function paint(ctx, f) {
    const trial = trials[f.id]
    if (!trial) return
    const b = brush(ctx)
    if (solved(f.id)) {
      const [x, y] = trial.sky ?? [720, 62]
      constellation(b, x - f.ox, y, trial.stars, f.t)
    }
    trial.points.forEach(([u, v], i) => {
      const x = u - f.ox,
        lit = masks[f.id] & (1 << i)
      if (x < -20 || x > f.W + 20) return
      if (f.id === 'coast') pot(b, f, x, v, i, lit)
      else if (f.id === 'rail') whistle(b, f, x, v, lit)
      else if (!lit) firefly(b, x, v - 21, f.t + i)
    })
  }
  return {
    save: () => ({ ...masks }),
    label: (a) => (target(a, true) >= 0 ? trials[a.zone.id].label : null),
    collect,
    lights: (id) => trials[id]?.points.map((_, i) => !!(masks[id] & (1 << i))) ?? [],
    paint,
    solved,
  }
}
