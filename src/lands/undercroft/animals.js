import * as life from '../kit/parts/creatures/index.js'
import { at } from '../kit/place.js'

// Whoever has moved in. Nobody asked them, and they know their way about.

const now = { era: 'now' }

// There is one cat, and three places it likes: it sleeps in the one she has come to, and in no two at once.
const beds = [
  [2832, 1236],
  [4744, 2500],
]
const near = (n) => (w) => {
  if (!w.hero) return false
  const away = beds.map(([x, y]) => Math.hypot(w.hero.x - x, w.hero.y - y))
  return away[n] < 900 && away[n] === Math.min(...away)
}

export const animals = [
  // The top row
  at(22, 16, life.cat({ id: 'cat-valley', when: near(0), keen: 90, ...now })),
  at(57, 15, life.moths({ dy: -26, dx: 6, free: true, ...now })),
  at(85, 21, life.snail({ way: 1, ...now })),
  at(95, 15, life.mouse({ nest: 60, range: 50, ...now })),
  at(135, 16, life.mouse({ nest: -40, range: 40, ...now })),
  // The gate and the hall
  at(33, 35, life.flock({ art: 'sparrow', n: 5, goal: 'her', near: 200, ...now })),
  at(73, 37, life.pigeon({ range: 24, ...now })),
  at(58, 35, life.moths({ dx: -26, dy: -150, free: true, ...now })),
  at(53, 55, life.pigeon({ range: 50, ...now })),
  // The post office, the theatre, the bath
  at(107, 25, life.spider({ drop: 30, ...now })),
  at(123, 35, life.mouse({ nest: -20, range: 60, ...now })),
  at(36, 45, life.snail({ way: -1, ...now })),
  // The lane, Number 9, the shop
  at(80, 55, life.mole({ holes: [[96, 0]], ...now })),
  at(112, 49, life.mouse({ nest: 30, range: 30, ...now })),
  at(135, 55, life.moths({ dy: -70, free: true, ...now })),
  // The tower
  at(26, 72, life.pigeon({ range: 40, ...now })),
  at(40, 72, life.pigeon({ range: 30, ...now })),
  at(63, 72, life.pigeon({ range: 50, ...now })),
  // Number 8 and the inn. Where a web hangs nobody falls through.
  at(86, 77, life.spider({ drop: 50, dy: -230, free: true, ...now })),
  at(107, 77, life.mouse({ nest: 50, range: 60, ...now })),
  at(128, 75, life.mouse({ nest: -60, range: 60, ...now })),
  // The bottom
  at(20, 93, life.mouse({ nest: 80, range: 50, ...now })),
  at(75, 96, life.snail({ way: 1, ...now })),
  at(46, 95, life.bats({ dy: -150, free: true, ...now })),
  at(113, 90, life.fish({ count: 5, range: 20, dy: -20, ...now })),
  at(98, 95, life.beetles({ to: [60], count: 5, ...now })),
  at(141, 95, life.cat({ id: 'cat-door', when: near(1), keen: 60, ...now })),
  at(134, 95, life.mouse({ nest: -60, range: 60, ...now })),
]
