import { ink, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { prompts } from '../../../words.js'

// What the voices of a choir look like. A low note is long, full or low down, so
// that one sees which is which before she touches it. `lit` while it sounds.

// Glasses on a board: the more water, the lower.
function glass(b, x, y, note, { lit, up }) {
  const { d } = b
  d(ink, x - 8, y - 4, 16, 4)
  d('#9f514b', x - 8, y - 3, 16, 2)
  const v = y - 4 - up
  const water = 14 - note * 2.5
  d(ink, x - 5, v - 20, 1, 20)
  d(ink, x + 4, v - 20, 1, 20)
  d(ink, x - 5, v - 1, 10, 1)
  d('#33416f', x - 4, v - 20, 8, 19)
  d(lit ? '#ffcc87' : '#4f8fae', x - 4, v - 1 - water, 8, water)
  d(lit ? cream : '#9fd6de', x - 4, v - 1 - water, 8, 1)
  d('#c5e3e8', x - 3, v - 18, 1, 15)
  if (lit) emit(b.ctx, x, v - 10, 24, '#ffcc87', 0.7)
}

// Pipes of an organ on one chest: the longer, the lower.
function pipe(b, x, y, note, { lit, up }) {
  const { d } = b
  d(ink, x - 7, y - 8, 14, 8)
  d('#7c4050', x - 7, y - 7, 14, 6)
  d(peach, x - 7, y - 7, 14, 1)
  const tall = 40 - note * 6
  const v = y - 8 - up
  d(ink, x - 5, v - tall - 1, 10, tall + 1 + up)
  d('#857d96', x - 4, v - tall, 8, tall)
  d('#c5b6b1', x - 4, v - tall, 3, tall)
  d(cream, x - 4, v - tall, 8, 1)
  d(ink, x - 3, v - 11, 6, 4)
  d(lit ? '#ffcc87' : '#403c58', x - 2, v - 10, 4, 2)
  if (lit) emit(b.ctx, x, v - 9, 22, '#ffcc87', 0.8)
}

// Lamps on posts: the higher, the higher.
function lamp(b, x, y, note, { lit, up }) {
  const { d, disk } = b
  const tall = 16 + note * 6
  d(ink, x - 4, y - 2, 8, 2)
  d(ink, x - 2, y - tall, 4, tall)
  d('#8d5f6b', x - 1, y - tall, 1, tall)
  const v = y - tall - 5 - up
  disk(ink, x, v, 5, 6)
  disk(lit ? '#ffcc87' : '#5b4a6e', x, v, 4, 5)
  d(lit ? cream : '#857d96', x - 2, v - 3, 2, 4)
  d(ink, x - 3, v - 7, 6, 2)
  if (lit) emit(b.ctx, x, v, 34, '#ffcc87', 1)
}

export const choirs = {
  glasses: { gap: 20, h: 26, says: prompts.tap, sound: 'glass-note', paint: glass },
  pipes: { gap: 18, h: 48, says: prompts.press, sound: 'organ', paint: pipe },
  lamps: { gap: 24, h: 48, says: prompts.touch, sound: 'chime', paint: lamp },
}
