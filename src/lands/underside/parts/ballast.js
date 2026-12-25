import { hand } from '../../kit/parts/loads/load.js'

// Stones that lie in the basket are there for good, also when the game has been loaded. Everything else goes home.
const seats = [-24, -4]
/** Two stones hold the basket down by themselves. */
export const enough = 2

const inside = (one, basket) => one.under === basket && !one.turned

const kind = {
  always: true,
  start(it, w) {
    const { land } = it
    it.basket = land.things.find((one) => one.name === 'basket')
    it.stones = land.things.filter((one) => it.names.includes(one.name))
    // Whoever sleeps because she is far away weighs as much as before.
    it.basket.freight = it.stones
    for (const [n, stone] of it.stones.entries()) {
      if (!(land.kept.stones & (1 << n))) continue
      stone.turned = false
      hand(w, stone, Math.round(it.basket.x) + seats[n], Math.round(it.basket.y))
      stone.slipX = stone.slipY = 0
      stone.under = it.basket
      stone.seatX = stone.x - Math.round(it.basket.x)
      stone.seatY = 0
      stone.placed = { state: land.state, x: stone.x, y: stone.y }
    }
  },
  step(it, w) {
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
