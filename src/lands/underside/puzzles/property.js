import { odds } from '../../odds.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { label } from '../../kit/parts/notes/label.js'
import { drawers, opened, prize } from '../parts/drawers.js'
import { prints, signs } from '../texts.js'

// Lost Property. The number on the ticket is printed the right way up, and it is the paper that is not.
const [left, top] = [1200, 2564]
const place = { x: left + 152.5 * 16, y: top + 14 * 16 }
/** A number, seen by whoever stands on the other floor. */
const turnedOver = (text) =>
  [...text]
    .reverse()
    .map((one) => ({ 6: '9', 9: '6' })[one] ?? one)
    .join('')

export const property = [
  drawers({
    id: 'drawers',
    ...place,
    right: turnedOver(prints.ticket),
    turned: prints.ticket,
    label: signs.sock,
    roof: 128,
  }),
  {
    ...label({ text: signs.drawers, look: 'brass', up: 74 }),
    id: 'drawers-sign',
    x: place.x - 26,
    y: place.y,
  },
  {
    ...odd({ ...odds.underside, when: opened }),
    x: place.x + prize[0],
    y: place.y + prize[1] - 1,
  },
]
