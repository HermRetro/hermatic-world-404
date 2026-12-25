import { peach, cream } from '../../art/brush.js'

// Everybody she can meet, on the bank of the picture in the cabin.
// Seen from the fire: backs, mostly, and the light on them. `x` is the middle, `tall` from foot to hair.
export const people = [
  { x: 9, y: 166, tall: 27, coat: '#5d6fa4', hair: '#fce2bb', hat: 'wide' },
  { x: 19, y: 172, tall: 21, coat: '#a5524f', hair: '#a5524f', hat: 'lamp' },
  { x: 28, y: 165, tall: 29, coat: '#3f5a6b', hair: '#52405e', has: 'pole' },
  { x: 37, y: 173, tall: 23, coat: '#c9a45a', hair: '#fce2bb', hat: 'veil' },
  { x: 47, y: 167, tall: 25, coat: '#704a78', hair: '#dc7145' },
  { x: 55, y: 175, tall: 17, coat: '#d2854d', hair: '#f3bd6b', has: 'net' },
  { x: 63, y: 168, tall: 28, coat: '#2f6b6a', hair: '#fce2bb', hat: 'high' },
  { x: 73, y: 173, tall: 24, coat: '#8a4a5a', hair: '#52405e', hat: 'scarf' },
  { x: 82, y: 167, tall: 22, coat: '#6b7a4a', hair: '#f3bd6b' },
  { x: 111, y: 168, tall: 26, coat: '#b5604a', hair: '#fce2bb', hat: 'cap' },
  { x: 120, y: 174, tall: 20, coat: '#4a5a8a', hair: '#dc7145', hat: 'post', has: 'bag' },
  { x: 129, y: 167, tall: 30, coat: '#5b4a68', hair: '#52405e' },
  { x: 138, y: 173, tall: 24, coat: '#2f7f97', hair: '#a5524f', hat: 'round' },
  { x: 146, y: 173, tall: 24, coat: '#a8664e', hair: '#ac8a8a' },
  { x: 156, y: 166, tall: 27, coat: '#e0a85a', hair: '#52405e', hat: 'wide' },
  { x: 165, y: 172, tall: 22, coat: '#7b4a62', hair: '#f3bd6b', hat: 'scarf' },
  { x: 174, y: 167, tall: 28, coat: '#46618a', hair: '#fce2bb', has: 'pole' },
  { x: 184, y: 173, tall: 23, coat: '#a45658', hair: '#863d49', hat: 'round' },
]

function hatOf({ d }, hat, x, top) {
  if (hat === 'wide') {
    d('#8a5a3c', x - 5, top + 1, 11, 1)
    d('#c08a50', x - 2, top - 1, 5, 2)
  } else if (hat === 'lamp') {
    d('#c9a45a', x - 3, top - 1, 7, 3)
    d(cream, x + 3, top, 2, 2)
  } else if (hat === 'veil') {
    d('#e6cf9a', x - 5, top, 11, 1)
    d('#e6cf9a', x - 3, top - 1, 7, 1)
    d('#cbb086', x - 4, top + 1, 9, 6)
  } else if (hat === 'high') {
    d('#23244b', x - 4, top + 1, 9, 1)
    d('#33375f', x - 2, top - 4, 5, 5)
    d('#c0705a', x - 2, top, 5, 1)
  } else if (hat === 'cap') {
    d('#6b7a4a', x - 3, top - 1, 7, 3)
    d('#8f9a5a', x - 3, top - 1, 5, 1)
  } else if (hat === 'post') {
    d('#33375f', x - 3, top - 1, 7, 3)
    d(peach, x - 3, top + 1, 7, 1)
  } else if (hat === 'round') {
    d('#d8a06a', x - 3, top - 1, 7, 2)
    d('#d8a06a', x - 2, top - 2, 5, 1)
  }
}

/** One of them, with the light of the fire on the back. */
export function person(b, one) {
  const { d, line } = b
  const { x, y, tall, coat, hair, hat, has } = one
  const top = y - tall
  const neck = top + 7
  const low = y - 5
  // A dark edge first, so that nobody is lost in his neighbour.
  d('#2b2140', x - 4, top + 1, 9, 7)
  d('#2b2140', x - 5, neck, 11, low - neck + 1)
  d('#2b2140', x - 4, low, 9, 6)
  // Long shadows run away from the fire.
  d('#4b3350', x - 4, y, 9, 1)
  d(coat, x - 4, neck + 1, 9, low - neck - 1)
  d(coat, x - 3, neck, 7, 1)
  d('#2b2140', x, low - 4, 1, 4)
  d('#33284c', x - 3, low, 3, 5)
  d('#33284c', x + 1, low, 3, 5)
  // The side towards the fire is warm.
  const side = x < 96 ? 1 : -1
  d('#ffb870', x + 4 * side, neck + 1, 1, low - neck - 1)
  d(coat, x + 3 * side, neck + 1, 1, low - neck - 1)
  d(hair, x - 3, top + 1, 7, 6)
  d(hair, x - 2, top, 5, 1)
  d('#ffd9a0', x + 3 * side, top + 2, 1, 4)
  hatOf(b, hat, x, top)
  if (hat === 'scarf') {
    d('#dc7145', x - 4, neck - 1, 9, 2)
    d('#dc7145', x - 3 * side, neck + 1, 2, 7)
  }
  if (has === 'pole') line('#c08a50', x - 6 * side, y, x - 6 * side, top - 6)
  if (has === 'net') {
    line('#c08a50', x + 6 * side, y - 1, x + 6 * side, top - 6)
    d('#e6cf9a', x + 6 * side - 2, top - 10, 5, 1)
    d('#e6cf9a', x + 6 * side - 2, top - 10, 1, 5)
    d('#e6cf9a', x + 6 * side + 2, top - 10, 1, 5)
  }
  if (has === 'bag') {
    line('#6d3945', x - 3, neck + 1, x + 4, low - 5)
    d('#6d3945', x + 2, low - 6, 6, 6)
    d('#a8664e', x + 2, low - 6, 6, 2)
    d(cream, x + 4, low - 8, 3, 2)
  }
}
