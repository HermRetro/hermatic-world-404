import { ink } from '../../../art/brush.js'
import { entrust } from '../../kit/parts/loads/holders.js'
import { load } from '../../kit/parts/loads/load.js'

// A cushion of felt moss. What it lies on neither hears nor rings. It weighs next to nothing and lands
// without a sound.
const felt = ['#1f3a3a', '#2f5550', '#4b776a', '#6f9a86']

function draw({ d, rnd }) {
  for (let y = 0; y < 10; y++) {
    const inset = [3, 1, 0, 0, 0, 0, 0, 0, 1, 3][y]
    d(ink, inset, y, 22 - 2 * inset, 1)
    if (y && y < 9) d(felt[y < 2 ? 3 : y < 4 ? 2 : y < 7 ? 1 : 0], inset + 1, y, 20 - 2 * inset, 1)
  }
  // Drawn in with a thread at its middle, and rough all over.
  d(felt[0], 10, 3, 2, 3)
  for (let n = 0; n < 16; n++) d(felt[n % 2 ? 3 : 0], 2 + rnd() * 18, 2 + rnd() * 6)
}

/** It comes to lie on a stone, out of her hands or thrown. The stone has it in `has`. */
export function lay(stone, w, felt) {
  if (w.carried === felt) w.carried = null
  entrust(w, felt, stone)
  w.noise('cloth', stone.x, stone.y - stone.h)
  return 'operate'
}

// Somebody has laid it there long ago.
function atHome(it, w) {
  const stone = it.lies && it.land.things.find((one) => one.name === it.lies)
  if (stone) entrust(w, it, stone)
  it.slipX = it.slipY = 0
}

/** `lies` the id of a stone it is on already. */
export const cushion = (options) => ({
  soft: true,
  ...load({ name: 'cushion', w: 22, h: 10, weight: 0.3, paint: draw, start: atHome }),
  ...options,
})
