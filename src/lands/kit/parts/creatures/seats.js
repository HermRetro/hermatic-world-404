import { since } from './being.js'
import { perchAt } from './perches.js'

// Who of a flock sits where.

// How high her headphones are while she sits.
const crown = 25
// The angle at which seeds lie in a sunflower.
const golden = 2.39996

// Every other one to the left and to the right, the first of them nearest to the middle.
const slot = (n) => (n % 2 ? 1 : -1) * (Math.floor(n / 2) + 1)

/** Gives one of a flock its seat, by the way all of them like to sit. */
export function choose(it, w, n) {
  const { place, rest } = it
  if (rest === 'row') {
    it.crowned = place.her && it.n > 2
    if (it.crowned && n === it.n - 1) return onHead(it, w, n)
    // She has her legs stretched out in front of her.
    const legs = slot(n) * w.hero?.dir > 0 ? 24 : 6
    const room = place.her ? legs : -it.wings.gap / 2
    const u = slot(n) * it.wings.gap + Math.sign(slot(n)) * room
    // On a short perch they squeeze together.
    for (let part = 1; part > 0; part -= 0.125) {
      const x = place.x + Math.round(u * part)
      const y = perchAt(w, x, place.y, place.on)
      if (y === null || y === undefined) continue
      it.seatX[n] = x
      it.seatY[n] = y
      return
    }
    it.seatX[n] = place.x
    it.seatY[n] = place.y
  } else if (rest === 'coat') {
    // Round and round, like the seeds of a sunflower.
    const r = Math.sqrt(n + 0.6) * (it.spread ?? 1.7)
    it.seatX[n] = place.x + Math.round(Math.cos(n * golden) * r)
    it.seatY[n] = place.y + Math.round(Math.sin(n * golden) * r) + 1
  } else if (rest === 'mark') {
    // Flat on the wall, in the shape of one of them.
    const u = ((n * 5) % 13) - 6
    it.seatX[n] = place.x + u * 2.2 * (it.spread ?? 1)
    it.seatY[n] = place.y + (((n * 3) % 7) - 3) * (1 + Math.abs(u) * 0.3) * 1.2 * (it.spread ?? 1)
  } else hover(it, w, n)
}

function onHead(it, w, n) {
  it.seatX[n] = w.hero.x
  it.seatY[n] = w.hero.y - crown
}

// Never twice the same round, and always about the same middle.
export function hover(it, w, n) {
  const { x, y, her } = it.place
  const slow = w.reduced ? 0 : it.clock
  const a = n * golden
  const wide = (it.spread ?? 1) * (it.wings.gap + (n % 5) * it.wings.gap * 0.7)
  if (her && w.quiet === 1 && it.art === 'light' && n === 0 && since(it) > 3) return onHead(it, w, n)
  it.seatX[n] = x + Math.cos(a + slow * (0.5 + (n % 3) * 0.23)) * wide
  const up = Math.sin(a * 1.7 + slow * (0.8 + (n % 4) * 0.17)) * wide * 0.6
  it.seatY[n] = y - Math.max(4, (it.lift ?? 14) + up)
}
