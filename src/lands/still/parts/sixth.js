import { rest } from '../../kit/parts/loads/rest.js'
import { beginning, before } from '../tower/times.js'

// The sixth place at the table: no chair, only a floor that four feet and two heels have worn. A chair put there stays
// for good. Whoever sits on it until the hand is at the beginning, and goes on sitting, finds out that it was not.
const patience = 3
// Sitting she counts as seated a little later than she starts to sit down.
const settled = 0.4
const high = 11
// So near she stands when she has just put the chair there.
const beside = 26
const R = Math.round
/** @type {any} */
const waiting = rest({ takes: 'chair', sets: 'chair', keep: true, look: 'shelf', onTake: settles })

function settles(it, w) {
  w.noise('wood', it.x, it.y)
  w.puff({ x: it.x, y: it.y - 2, count: 10, spread: 34, life: 0.5, colors: ['#ffe3a3', '#c99e78'] })
}

/** Whoever sits down right before the chair means the chair. */
function seated(it, w, h) {
  if (h.ground === it || !h.ground || !(h.sit > 0.1 && h.sit < settled)) return
  if (Math.abs(h.x - it.x) > beside || Math.abs(h.y - it.y) > 2) return
  Object.assign(h, { x: it.x, y: R(it.y) - high, ground: it })
  w.noise('wood', it.x, it.y)
}

const kind = {
  ...waiting.kind,
  layer: -1,
  touchedBy: {
    lens(it, w) {
      it.seen = w.time
      w.noise('wood', it.x, it.y)
    },
  },
  acceptsTool: (it) => !it.has,
  reach: 18,
  start(it, w) {
    waiting.kind.start(it, w)
    it.waits = 0
  },
  seat: (it) => [R(it.x), R(it.y)],
  // The chair itself is no floor while it is in its place, so its place is one.
  box: (it) =>
    it.has
      ? { left: R(it.x) - 7, right: R(it.x) + 7, top: R(it.y) - high, bottom: R(it.y), ledge: true }
      : null,
  step(it, w, dt) {
    waiting.kind.step(it, w, dt)
    const { land } = it
    const { state, kept } = land
    const h = w.hero
    if (it.has) seated(it, w, h)
    const sits = h.ground === it && h.sit > settled
    const was = it.waits
    it.waits = sits && kept.t <= beginning ? Math.min(patience, it.waits + dt) : 0
    if (Math.floor(it.waits) > Math.floor(was)) w.noise('tick', it.x, it.y - 40)
    // For the clocks: how far their pale marks have come out.
    state.waits = it.waits
    state.first = it.waits >= patience ? before : beginning
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // Four dents where its feet stood, and between them the boards are bare.
    b.d('#c9976a', x - 12, y, 26, 1)
    b.d('#e6c28a', x - 6, y, 15, 1)
    for (const u of [-6, 4]) b.d('#5a3142', x + u, y, 3, 2)
    if (it.has) return
    // The glass catches the tracks of the missing chair. The same
    // backs appear in the portrait and on the other side of the road.
    if (w.time - it.seen < 6) {
      for (const u of [-6, 6]) {
        b.d('#8cc6d0', x + u, y - 10, 1, 10)
        b.d('#fff3bb', x + u - 1, y - 2, 3, 2)
      }
      b.d('#fff3bb', x - 7, y - 11, 15, 1)
      b.d('#8cc6d0', x - 7, y - 23, 2, 12)
      b.d('#fff3bb', x - 6, y - 23, 6, 1)
      return
    }
    // Where its back always touched the wall the paper is worn as well.
    b.d('#8a6a68', x - 7, y - 21, 3, 9)
    b.d('#8a6a68', x - 7, y - 13, 12, 2)
  },
}

export const sixth = () => ({ ...waiting, kind, id: 'sixth', w: 16, h: 20, free: true, comfy: true })
