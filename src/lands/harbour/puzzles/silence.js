import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { outline } from '../../kit/parts/instruments/index.js'
import { fence } from '../parts/fence.js'
import { tibb } from '../parts/tibb.js'
import { signs } from '../texts.js'

// Puzzle 12, say nothing: Tibb and the fence, and the door somebody has drawn on it for whoever has ink.
const [half, tall] = [12, 58]
const leaf = {
  paint({ x, y }, b) {
    const left = x - half
    b.d(ink, left - 2, y - tall - 2, 2 * half + 4, tall + 2)
    b.d('#0e1530', left, y - tall, 2 * half, tall)
    // What is behind it goes on and on.
    for (let v = 12; v < tall; v += 15) b.d('#3a3656', left + 6, y - tall + v, 2 * half - 6, 2)
    b.d('#3a3656', left + 15, y - tall, 2, tall)
    // The leaf stands open, blue as the ink.
    b.d('#1b3566', left, y - tall, 9, tall)
    b.d('#2f649c', left, y - tall, 7, tall)
    b.d('#8fc4ee', left, y - tall, 7, 1)
    b.d('#1b3566', left + 1, y - tall + 6, 5, 16)
    b.d('#1b3566', left + 1, y - tall + 30, 5, 20)
    b.d('#dfeeff', left + 5, y - tall + 26, 2, 3)
  },
}

export const silence = [
  at(0, 39, fence({ id: 'fence', when: 'planks', door: 'inked', drawn: 'drawn-door' })),
  at(
    0,
    39,
    outline({
      id: 'drawn-door',
      sets: 'inked',
      when: '!planks',
      dx: 8,
      lines: [
        [
          [-half, 0],
          [-half, -tall],
          [half, -tall],
          [half, 0],
        ],
        [
          [-half + 5, -tall + 8],
          [half - 5, -tall + 8],
          [half - 5, -tall + 24],
          [-half + 5, -tall + 24],
          [-half + 5, -tall + 8],
        ],
      ],
      ring: [half - 5, -26],
      becomes: leaf,
    }),
  ),
  at(19, 32, tibb({ id: 'tibb', mast: 'west', lays: 'fence', sets: 'planks' })),
  at(28, 34, label({ text: signs.tibb, look: 'stake', up: 30 })),
]
