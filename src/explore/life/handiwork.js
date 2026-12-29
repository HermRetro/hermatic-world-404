import { cream, ink, peach } from '../../art/brush.js'
import { folk } from '../../lands/kit/parts/folk/folk.js'
import { hull } from '../../lands/kit/behind/marks.js'
const { sin, cos, PI, round } = Math
const brass = '#c87b49',
  silver = '#b4dfe5',
  teal = '#438093'

// All coordinates follow the shoulder of the wearer, including while seated.
// The contact hand, the tool and the result share a single phase.
function survey(n, at) {
  const rise = [0, 2, 6, 9, 9, 9, 4, 1][n]
  return {
    near: [8, 3 - rise],
    far: [5, 4 - rise],
    gaze: rise > 5 ? 1 : -1,
    prop(b) {
      const [x, y] = at(7, 1 - rise)
      b.d(ink, x - 3, y - 3, 16, 7)
      b.d(brass, x - 2, y - 2, 14, 5)
      b.d(peach, x - 2, y - 2, 14)
      b.d(ink, x + 9, y - 4, 6, 9)
      b.d(teal, x + 10, y - 3, 4, 7)
      b.d(silver, x + 12, y - 3, 2, 5)
      b.d(ink, x + 3, y - 2, 2, 6)
    },
  }
}

function camera(n, at) {
  const raise = [1, 3, 7, 8, 8, 8, 6, 2][n]
  return {
    near: [9, 5 - raise],
    far: [5, 5 - raise],
    gaze: raise < 6 ? -1 : 0,
    prop(b) {
      const [x, y] = at(8, 2 - raise)
      b.d(ink, x - 5, y - 6, 14, 12)
      b.d('#8e4f49', x - 3, y - 5, 10, 9)
      b.d(peach, x - 3, y - 5, 10)
      b.d(ink, x + 4, y - 4, 9, 9)
      b.d(teal, x + 5, y - 3, 7, 7)
      b.d(silver, x + 9, y - 2, 2, 4)
      b.d(ink, x - 2, y - 8, 5, 3)
      b.d(n === 5 ? cream : brass, x - 1, y - 7, 3)
    },
  }
}
function tune(n, at) {
  const r = [-4, -2, -1, 0, 2, 2, 1, 0][n]
  return {
    near: [10, 3 + r],
    far: [5, 6],
    gaze: -1,
    prop(b) {
      const [x, y] = at(5, 2)
      b.d(ink, x - 4, y - 5, 13, 12)
      b.d(teal, x - 3, y - 4, 11, 10)
      b.d(silver, x - 3, y - 4, 10, 2)
      b.line(ink, x - 1, y - 4, x + 3, y - 16, 2)
      b.disk(peach, x + 4, y - 16, 2)
      b.disk(ink, x + 3, y + 2, 3)
      b.line(cream, x + 3, y + 2, x + 5, y + r)
    },
  }
}
function fork(n, at) {
  const tilt = [0, 0, 1, 4, 2, 1, 0, 0][n]
  return {
    near: [9, 4 - tilt],
    far: [3, 9],
    gaze: n < 4 ? -1 : 0,
    prop(b) {
      const [x, y] = at(9, 4 - tilt)
      b.d(peach, x, y - 5, 2, 7)
      for (const q of [-1, 1]) {
        const u = x + q * 3
        b.line(silver, u, y - 6, x, y - 4, 2)
        b.line(silver, u, y - 6, u + q * (n === 4 ? 1 : 0), y - 14, 2)
        if (n === 4 || n === 5) b.d(cream, u + q * 3, y - 12, 1, 4)
      }
    },
  }
}
function punch(n, at) {
  const lift = [0, 2, 4, 6, 1, 0, 0, 0][n]
  return {
    near: [9, 3 - lift],
    far: [6, 6],
    gaze: -1,
    prop(b) {
      const [x, y] = at(8, 6)
      b.d(ink, x - 7, y - 1, 16, 6)
      b.d(cream, x - 6, y, 14, 4)
      b.d('#b3424a', x - 3, y, 2, 4)
      if (n > 3) b.disk('#954043', x + 2, y + 1, 2)
      b.d(ink, x - 1, y - 7 - lift, 5, 7)
      b.d(brass, x, y - 6 - lift, 3, 5)
      b.d('#d06b47', x - 2, y - 2 - lift, 7, 3)
    },
  }
}
function reel(n, at) {
  const [x, y] = at(9, 3)
  const a = (n * PI) / 8
  return {
    near: [7, 7],
    far: [6, 7],
    gaze: -1,
    prop(b) {
      b.disk(ink, x, y, 8)
      b.disk('#b48765', x, y, 7)
      for (let j = 0; j < 4; j++)
        b.disk(ink, x + round(4 * sin(a + (PI * j) / 2)), y + round(4 * cos(a + (PI * j) / 2)), 2)
      b.disk(peach, x, y, 1)
      b.line(ink, x + 5, y + 4, x + 9, y + 9, 2)
      b.line(ink, x + 9, y + 9, x + 14, y + 6 + sin(a * 2) * 2, 2)
    },
  }
}
function sieve(n, at) {
  const k = round(3 * sin((n * PI) / 4))
  return {
    near: [6 + k, 5],
    far: [6 + k, 5],
    gaze: -1,
    prop(b) {
      const [x, y] = at(8 + k, 4)
      b.disk(ink, x, y, 10, 5)
      b.disk(brass, x, y, 9, 4)
      b.disk('#754051', x, y - 1, 8, 2)
      for (let i = 0; i < 5; i++) b.d(peach, x - 6 + i * 3, y - 2 - ((i + n) % 2), 2, 2)
    },
  }
}
function brush(n, at) {
  const f = [0, 1, 3, 4, 6, 6, 4, 1][n]
  return {
    near: [10, 3 - f],
    far: [4, 8],
    gaze: f > 3 ? 0 : -1,
    prop(b) {
      const [x, y] = at(10, 3 - f)
      b.line(brass, x - 3, y + 4, x + 5, y - 7, 2)
      b.line(silver, x + 5, y - 6, x + 7, y - 9, 2)
      hull(b, '#f9cc71', [
        [x + 6, y - 9],
        [x + 11, y - 15],
        [x + 10, y - 10],
        [x + 8, y - 8],
      ])
    },
  }
}

export const benchWork = {
  sorting: punch,
  gantry: punch,
  negative: reel,
  rubber: brush,
  organ: fork,
  bazaar: sieve,
  archive: survey,
}

const tasks = {
  scope: survey,
  camera,
  aerial: tune,
  horn: fork,
  basket: sieve,
  stall: sieve,
  easel: brush,
}
const cache = new Map()
export function atWork(actor, kind) {
  const task = tasks[kind]
  if (!task) return actor
  if (!cache.has(actor)) cache.set(actor, new Map())
  const roles = cache.get(actor)
  if (!roles.has(task)) roles.set(task, folk({ pace: 3, parts: { ...actor.parts, work: task } }))
  return roles.get(task)
}
