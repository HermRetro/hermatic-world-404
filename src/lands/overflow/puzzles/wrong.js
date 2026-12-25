import { at } from '../../kit/place.js'
import { prints } from '../texts.js'
import { boxes, thanks } from '../parts/boxes.js'

const { words } = prints
const step = { left: -2640 + 180 * 16, right: -2640 + 184 * 16, y: 2564 + 36 * 16 }

// 2, Nothing Is Wrong. One presses OK by habit and stands at last on a stair built by agreeing. The last box
// asks for something else.
export const wrong = [
  ...boxes(164, 55, {
    id: 'box',
    texts: prints.boxes,
    buttons: prints.buttons,
    blue: { 3: words.boxFour, 7: words.boxEight },
    parting: prints.cancel,
    goal: (h) => h.y === step.y && h.x > step.left && h.x < step.right,
  }),
  // Everybody climbs with their back to it.
  at(164, 45, thanks({ id: 'z', dx: 8, text: prints.ninth, button: prints.buttons[1] })),
]
