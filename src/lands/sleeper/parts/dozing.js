import { ink } from '../../../art/brush.js'

// Two who sleep below the floors: one in the luggage net of Third Class, who has never bought a ticket, and the
// cat in the place where another engine would have its works. Steps over their heads open an eye, and when she
// sits still right above them they lift their heads to listen.
const R = Math.round
const near = 70

/** 0 asleep, 1 an eye is open, 2 the head is up. */
function heeds({ hero, quiet }, x) {
  const far = Math.abs(hero.x - x)
  return far > near ? 0 : quiet >= 1 && far < near / 2 ? 2 : 1
}

/** In the net, `x` and `y` the middle of the coat. */
function stowaway({ d, disk }, x, y, { w, t }) {
  const heed = heeds(w, x)
  const breath = w.reduced ? 0 : R(Math.sin(t * 1.3) * 0.7)
  disk(ink, x, y - breath, 13, 7)
  disk('#8a7a88', x, y - breath, 12, 6)
  // A coat over the knees, with a patch.
  d('#6d5a70', x + 2, y - 3 - breath, 8, 6)
  d('#a5743c', x + 4, y - 2 - breath, 3, 3)
  const head = y - 3 - (heed === 2 ? 4 : 0)
  disk(ink, x - 12, head, 5)
  disk('#d9a98c', x - 12, head, 4)
  d('#5c344a', x - 16, head - 4, 9, 3)
  if (heed) d(ink, x - 14, head, 2, 2)
  else d('#5c344a', x - 15, head + 1, 3, 1)
}

/** On the shelf below the engine. */
function cat({ d, disk }, x, y, { w, t }) {
  const heed = heeds(w, x)
  const breath = w.reduced ? 0 : R(Math.sin(t * 1.1) * 0.7)
  disk(ink, x, y - breath, 21, 7)
  disk('#77708c', x, y - breath, 20, 6)
  d('#a9a2c0', x - 6, y - 6 - breath, 14, 1)
  // The tail hangs over the edge and has a life of its own.
  const swing = w.reduced ? 0 : R(2 * Math.sin(t * (heed ? 3.1 : 0.8)))
  for (let v = 0; v < 12; v++) d('#77708c', x + 17 + R((swing * v) / 11), y + 3 + v, 3, 1)
  const head = y - 4 - (heed === 2 ? 5 : 0)
  disk(ink, x - 15, head, 7)
  disk('#77708c', x - 15, head, 6)
  const twitch = !w.reduced && t % 7 < 0.16 ? 1 : 0
  d('#77708c', x - 20, head - 8, 3, 4)
  d('#77708c', x - 12, head - 8 + twitch, 3, 4)
  if (heed) {
    const look = w.hero.x < x ? 0 : 1
    for (const u of [-18, -13]) {
      d('#ffcc87', x + u, head - 1, 3, 2)
      d(ink, x + u + look, head - 1, 1, 2)
    }
  } else for (const u of [-18, -13]) d('#ffcc87', x + u, head, 2, 1)
}

/** By the number of the carriage: what sleeps there, and where from the left end of what hangs below it. */
export const dozing = { 1: [stowaway, 168, 14], 9: [cat, 154, 15] }
