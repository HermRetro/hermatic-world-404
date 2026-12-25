import { ink } from '../../art/brush.js'
import { got } from '../kit/text/gained.js'

// Six things that people of the lands have left on the old ring road round the sea. They lie there free to take,
// each in one of its regions, and are hers as soon as she is there.
const cap = ({ d }, x, y) => {
  d(ink, x - 8, y - 8, 15, 8)
  d('#30546a', x - 7, y - 7, 12, 4)
  d('#4a9392', x - 6, y - 7, 9)
  d('#ffcc87', x - 7, y - 3, 13)
  d('#22243f', x + 1, y - 2, 8, 2)
}
const bowls = ({ d }, x, y) => {
  for (const [u, color, light] of [
    [-10, '#4a9392', '#99e3ca'],
    [1, '#d9655a', '#ffb27e'],
  ]) {
    d(ink, x + u, y - 7, 11, 5)
    d(ink, x + u + 2, y - 3, 7, 3)
    d(color, x + u + 1, y - 6, 9, 3)
    d(color, x + u + 3, y - 3, 5)
    d(light, x + u + 1, y - 6, 9)
  }
  // The chipped one.
  d(ink, x + 8, y - 7, 2, 2)
}
const nightcap = ({ d }, x, y) => {
  for (let n = 0; n < 9; n++) d(ink, x - 7 + n, y - 4 - n, 14 - n, 2)
  for (let n = 0; n < 8; n++) d(n % 4 < 2 ? '#a285be' : '#fff5d9', x - 6 + n, y - 4 - n, 12 - n)
  d(ink, x - 8, y - 5, 15, 5)
  d('#fff5d9', x - 7, y - 4, 13, 3)
  d(ink, x + 5, y - 12, 5, 5)
  d('#fff5d9', x + 6, y - 11, 3, 3)
}
const coat = ({ d }, x, y) => {
  d(ink, x - 12, y - 8, 24, 8)
  d('#98544e', x - 11, y - 7, 22, 6)
  d('#c98a5e', x - 11, y - 7, 22, 2)
  d('#fff5d9', x - 11, y - 7, 5, 4)
  d(ink, x - 1, y - 7, 1, 6)
  for (const u of [3, 7]) d('#ffcc87', x + u, y - 4, 2, 2)
}
const hat = ({ d }, x, y) => {
  d(ink, x - 11, y - 4, 22, 4)
  d('#8a5a48', x - 10, y - 3, 20, 2)
  d(ink, x - 6, y - 10, 12, 7)
  d('#a8705a', x - 5, y - 9, 10, 5)
  d('#d49a78', x - 5, y - 9, 8)
  d('#4a9392', x - 5, y - 5, 10)
}
const sparrow = ({ d }, x, y) => {
  // Made of tin, with a key in its back and a tag on its foot.
  d(ink, x - 6, y - 9, 11, 7)
  d('#a7a4bd', x - 5, y - 8, 9, 5)
  d('#dcd9e6', x - 5, y - 8, 9)
  d('#98544e', x - 5, y - 5, 5, 2)
  d(ink, x + 4, y - 11, 6, 6)
  d('#a7a4bd', x + 5, y - 10, 4, 4)
  d(ink, x + 7, y - 9)
  d('#efa855', x + 10, y - 8, 2)
  d(ink, x - 3, y - 13, 5, 3)
  d('#efa855', x - 2, y - 12, 3)
  d(ink, x - 1, y - 2, 1, 2)
  d('#fff5d9', x - 5, y - 2, 4, 2)
}

/** What lies in which region of the ring, and where. */
export const left = {
  rail: { item: 'item:cap', x: 229, draw: cap },
  frost: { item: 'item:bowls', x: 1292, draw: bowls },
  basin: { item: 'item:nightcap', x: 1214, draw: nightcap },
  cloud: { item: 'item:coat', x: 1296, draw: coat },
  ember: { item: 'item:hat', x: 1288, draw: hat },
  glass: { item: 'item:sparrow', x: 1294, draw: sparrow },
}

const lies = (g) => {
  const one = left[g.away.zone.id]
  return one && g.wild && !g.wild.found.has(one.item) ? one : null
}

/** She takes what lies there by walking up to it. Says whether she did. */
export function pickUp(g) {
  const { hero, ride, zone } = g.away
  const one = ride ? null : lies(g)
  if (!one || Math.abs(hero.x - one.x) > 11 || Math.abs(hero.y - zone.ground(one.x)) > 18) return false
  g.wild.found.add(one.item)
  got(g.wild, one.item)
  return true
}

/** `b` is the brush of the region, `ox` where its picture begins. */
export function paintLeft(b, g, ox, t) {
  const one = lies(g)
  if (!one) return
  const x = one.x - ox
  const y = g.away.zone.ground(one.x) + 1
  one.draw(b, x, y)
  // A glint now and then, as on everything that wants to be found.
  const u = g.world.reduced ? 0 : (t % 3.2) - 0.4
  if (u < 0 || u > 0.4) return
  b.d('#fff5d9', x - 7, y - 15, 1, 5)
  b.d('#fff5d9', x - 9, y - 13, 5)
}
