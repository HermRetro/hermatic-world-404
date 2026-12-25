import { drawn } from '../../kit/text/pages.js'
import { done } from '../../kit/parts/finds/done.js'
import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { at } from '../../kit/place.js'
import drawings from '../drawings.js'
import { blindCord, shopWindow } from '../parts/shopwindow.js'
import { only } from '../parts/only.js'
import { crown, soldiers, watchMarks } from '../parts/soldiers.js'
import { train } from '../parts/train.js'
import { labels, papers } from '../texts.js'

// Puzzle 8, The Night Watch. A wheel that turns at one end of the shop, one that stands at the other, eighteen
// squares apart, and eight men with a wheel on their hats. That they march is not the point: that they stand is.
const leaves = drawn(papers, drawings)

const watchTrain = train({
  id: 'watch-train',
  h: 50,
  plan: [
    [0, crown, 16, { way: 1 }],
    [18 * 16, crown, 16, { name: 'blind' }],
  ],
  ends: 'blind',
  bars: [[18 * 16, crown, 18 * 16, 0]],
  beats(it, w, way) {
    it.runs2 = way ? (it.runs2 ?? 0) + 1 : 0
    // Two beats of the whole row, and up it goes.
    if (it.runs2 !== 2 || w.kept(it)) return
    done(w, it, { x: it.x, y: it.y - 130, sets: 'blind' })
    const men = it.land.things.find((one) => one.name === 'watch')
    if (men) men.served = true
  },
})

export const nightWatch = [
  at(168, 35, watchMarks({ id: 'watch-marks', leaf: [5, 6] })),
  at(166, 35, watchTrain),
  at(175, 32, soldiers({ id: 'watch', train: 'watch-train', dx: -6 })),
  // It hangs on a piece of the wall that can swing away.
  at(
    177,
    35,
    only(
      label({ text: labels.soldiers, look: 'card', width: 130, up: 20, dx: -4 }),
      (w, it) => !w.on(it.land, 'cupboard'),
    ),
  ),
  at(185, 35, blindCord({ id: 'blind-cord', to: 'shop-window', dy: -crown, up: 136, over: 16 * 16 })),
  at(166, 29, shopWindow({ id: 'shop-window', of: 'watch' })),
  at(167, 29, note({ id: 'window-leaf', leaves: leaves.soldiers, when: 'blind', dx: 4 })),
]
