import { within } from '../../../kit/hours.js'
import { toward } from '../../../kit/numbers.js'

// What a crew does when nothing is said. They sleep in turn, at night all but one who has the watch; they make room
// for her; and when she sits down, one of them comes and sits beside her.
const pace = 26
const [near, polite, room] = [120, 17, 13]
// By day each may lie down for so many seconds, one after the other, and then all are up for a while.
const nap = 34

export function settled(it) {
  it.birds = it.seats.map((dx, n) => ({
    x: it.x + dx,
    y: it.feet[n],
    walks: 0,
    sleeps: 0,
    beside: false,
  }))
  it.mate = -1
}

const sits = (it, w) => {
  const h = w.hero
  return w.quiet === 1 && h.ground && Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 34
}

// Whoever is nearest and awake, once for every time she sits down.
function choose(it, w) {
  if (!sits(it, w)) return -1
  if (it.mate >= 0) return it.mate
  let best = 0
  const far = (n) => Math.abs(it.birds[n].x - w.hero.x)
  for (const n of it.birds.keys()) if (far(n) < far(best)) best = n
  return best
}

function placeOf(it, w, n) {
  const seat = it.x + it.seats[n]
  const h = w.hero
  const bird = it.birds[n]
  if (n === it.mate) return h.x + (Math.sign(bird.x - h.x) || 1) * polite
  const under = h.ground && Math.abs(h.y - bird.y) < 24 && Math.abs(h.x - seat) < room
  return under ? h.x + (seat < h.x ? -room : room) : seat
}

/** Walks as far as the ground goes on. */
function walk(it, w, bird, goal, dt, ground) {
  bird.walks = 0
  if (Math.abs(goal - bird.x) < 0.5) return true
  const x = toward(bird.x, goal, pace * dt)
  const y = ground(w, x, bird.y)
  const solid = w.plane.filled(Math.round(x), y, y + 1)
  if (!solid || Math.abs(y - bird.y) > 9) return true
  bird.walks = Math.sign(goal - bird.x)
  bird.x = x
  bird.y = y
  return false
}

export function atEase(it, w, dt, ground) {
  it.mate = choose(it, w)
  const late = within(w.hour(), [22, 5.5])
  const watch = Math.floor(w.hour()) % it.many
  const turn = Math.floor(w.time / nap) % (it.many * 2)
  for (const [n, bird] of it.birds.entries()) {
    const there = walk(it, w, bird, placeOf(it, w, n), dt, ground)
    bird.beside = there && n === it.mate
    const tired = it.many > 1 && (late ? n !== watch : turn === n * 2 + 1)
    bird.sleeps = there && !bird.beside && tired ? (late ? 2 : 1) : 0
  }
}

/** They are wanted: everybody is up, and goes back to the own place without a hurry. */
export function atWork(it, dt) {
  for (const [n, bird] of it.birds.entries()) {
    bird.sleeps = bird.walks = 0
    bird.beside = false
    bird.x = toward(bird.x, it.x + it.seats[n], pace * 3 * dt)
    if (bird.x === it.x + it.seats[n]) bird.y = it.feet[n]
  }
}
