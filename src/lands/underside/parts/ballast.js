import { hand } from '../../kit/parts/loads/load.js'

// Stones that lie in the basket are there for good, also when the game has been loaded. Everything else goes home.
const seats = [-24, -4]
/** Two stones hold the basket down by themselves. */
export const enough = 2

const inside = (one, basket) => one.under === basket && !one.turned

// The slats feed the weight into two stops on the left. Give each
// stone one pixel at a time. The normal load motion handles collisions
// and carries anyone standing on it. Nothing can roll over her feet.
function settle(it, w) {
  const { basket, stones } = it
  const aboard = stones.filter((one) => inside(one, basket)).sort((a, b) => a.x - b.x)
  for (const [n, stone] of aboard.entries()) {
    if (!w.awake.includes(stone)) continue
    const dx = seats[n] - stone.seatX
    if (!dx || Math.abs(stone.vx) > 1) continue
    const { hero } = w
    const beside = hero.ground === basket && (hero.x - stone.x) * dx > 0
    if (beside && Math.abs(hero.x - stone.x) < 18) continue
    stone.seatX += Math.sign(dx)
  }
}

const kind = {
  always: true,
  start(it, w) {
    const { land } = it
    it.basket = land.things.find((one) => one.name === 'basket')
    it.stones = land.things.filter((one) => it.names.includes(one.name))
    // Whoever sleeps because she is far away weighs as much as before.
    it.basket.freight = it.stones
    let seat = 0
    for (const [n, stone] of it.stones.entries()) {
      if (!(land.kept.stones & (1 << n))) continue
      stone.turned = false
      hand(w, stone, Math.round(it.basket.x) + seats[seat++], Math.round(it.basket.y))
      stone.slipX = stone.slipY = 0
      stone.under = it.basket
      stone.seatX = stone.x - Math.round(it.basket.x)
      stone.seatY = 0
      stone.placed = { state: land.state, x: stone.x, y: stone.y }
    }
  },
  step(it, w) {
    if (!(w.ticks % 2)) settle(it, w)
    if (w.ticks % 12) return
    let stones = 0
    for (const [n, stone] of it.stones.entries()) if (inside(stone, it.basket)) stones |= 1 << n
    if (stones !== it.land.kept.stones) it.land.kept.stones = stones
  },
  paint() {},
}

/** `names` are the stones that count. The land keeps `stones`, one bit for each. */
export const ballast = ({ names, x, y }) => ({ id: 'ballast', kind, names, x, y })

/** How many are kept in the basket. */
export const stonesIn = ({ kept }) => (kept.stones & 1) + ((kept.stones >> 1) & 1)
