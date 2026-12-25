import { at } from '../../kit/place.js'
import { find } from '../../kit/parts/finds/find.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { note } from '../../kit/parts/notes/note.js'
import { odds } from '../../odds.js'
import { farLantern } from '../parts/far-lamp.js'
import { riding } from '../parts/riding.js'
import { beside, suitcase } from '../parts/suitcase.js'

// What there is to be found once: the pages, the odd thing, the lamp far away and the girl of the old page.
/** @type {any} */
const punch = odd({ ...odds.sleeper, when: 'case-open' })
const inCase = {
  ...punch.kind,
  step(it, w, dt) {
    ;[it.x, it.y] = beside(it)
    punch.kind.step(it, w, dt)
  },
  always: true,
}

export const pages = [
  at(21, 27, note({ id: 'page:cal-1', lies: 'pinned' })),
  at(
    300,
    14,
    riding(note({ id: 'page:cal-2', lies: 'pinned' }), { on: 'halt-deck', along: 298, up: -6 }),
  ),
  at(300, 5, riding(note({ id: 'page:cal-3', lies: 'flat' }), { on: 'hill', along: 334 })),
  at(297, 5, riding(note({ id: 'page:nell-9', lies: 'flat' }), { on: 'nest', along: 14 })),
  at(303, 5, riding(find({ id: 'teaspoon', look: 'spoon', way: 'pull' }), { on: 'nest', along: 36 })),
  at(58, 33, suitcase({ sets: 'case-open' })),
  at(60, 33, { ...punch, kind: inCase, free: true }),
  // Her hair is in the wind that has not begun yet.
  at(267, 17, girlThen({ id: 'girl:sleeper', does: 'look', face: -1 })),
  at(180, 16, farLantern()),
]
