import { at } from '../kit/place.js'
import { lamp } from '../kit/parts/lamps/lamp.js'

// One evening light for every carriage. The square of a hanging lamp is the ceiling it hangs from.
const hung = (look, color, cord, ...squares) =>
  squares.map(([col, row]) => at(col, row, lamp({ look, color, cord, hang: true, free: true })))

const amber = 0xff9a51
const rose = 0xf08a7a
const ice = 0x8fd8e8
const plum = 0xc99ae0
const green = 0xb8e09a

export const lamps = [
  hung('lantern', amber, 14, [15, 23], [34, 23]),
  hung('lantern', rose, 16, [50, 21], [67, 24]),
  hung('bulb', ice, 20, [87, 22], [110, 27]),
  hung('lantern', amber, 18, [126, 21], [138, 21]),
  hung('lantern', amber, 3, [180, 29]),
  hung('paper', rose, 10, [206, 21], [215, 27], [226, 27], [234, 29]),
  hung('paper', plum, 6, [246, 20], [253, 20], [261, 20], [273, 21]),
  hung('bulb', amber, 4, [243, 29], [257, 29], [270, 29]),
  hung('storm', amber, 12, [309, 21]),
  at(290, 27, lamp({ look: 'candle' })),
  hung('lantern', green, 14, [327, 21], [351, 21]),
  hung('lantern', amber, 10, [329, 28], [343, 28]),
  hung('lantern', amber, 10, [366, 21]),
  hung('paper', rose, 4, [382, 27]),
  at(396, 33, lamp({ look: 'storm' })),
]
