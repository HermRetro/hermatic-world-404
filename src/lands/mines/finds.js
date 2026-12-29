import { odds } from '../odds.js'
import { at } from '../kit/place.js'
import { girlThen } from '../kit/parts/finds/girl.js'
import { odd } from '../kit/parts/finds/odd.js'
import { note } from '../kit/parts/notes/note.js'
import { hole } from '../kit/parts/squares/hole.js'
import { square } from '../kit/parts/squares/square.js'
import { long } from './parts/old-one.js'
import { chord } from './parts/chord.js'
import { noLadder } from './parts/no-ladder.js'
import { stoveFire } from './parts/stove-fire.js'

// What there is to find in the mine, where AGREED.md says it lies. The square of the iron cupboard is with its
// puzzle in puzzles/points.js, the fork with Una, the tape with the night watch.

// On the wall of the cabin it breathes as wallpaper does. It comes down to somebody who looks away.
const [paper, floor] = [{ x: 7416, y: 1476 }, 1508]
const toward = (from, to, by) => from + Math.max(-by, Math.min(by, to - from))
function onTheWall(w, it) {
  if (it.mode === 'come') return [it.x, toward(it.y, floor, 1)]
  const breath = w.reduced ? 0 : Math.round(0.5 + 0.5 * Math.sin(w.time * 1.4))
  if (it.y > paper.y) return [toward(it.x, paper.x, 1), toward(it.y, paper.y, 1)]
  return [paper.x, paper.y - breath]
}
const lookedAway = (w, it) => w.hero.sit > 2 && (it.x - w.hero.x) * w.hero.dir < 0

const squares = [
  // Under the needles, and pretends to be one of them. Its hole is where one is missing.
  at(24, 13, square({ art: 'mines-1', roam: 0 })),
  at(24, 11, hole({ art: 'mines-1', view: 'stars' })),
  // It lives in the Deaf Room because it cannot bear noise, and wants her to have been still for some time.
  at(26, 65, square({ art: 'mines-2', roam: 24, trust: (w) => w.hero.sit > 2.6 })),
  at(70, 26, hole({ art: 'mines-2', view: 'dusk' })),
  at(148, 11, square({ art: 'mines-3', place: onTheWall, trust: lookedAway })),
  at(151, 11, hole({ art: 'overflow-4', view: 'stars' })),
  at(151, 11, stoveFire({ n: 4, when: 'home:overflow-4' })),
]

// The bolster can be reached when nobody lies on it, and on the old page nobody ever did.
const bedEmpty = (w) => {
  if (w.hero.old) return true
  const old = w.lands.get('mines')?.things.find((one) => one.name === 'old-one')
  return !old || old.x - long / 2 > 5040 + 7 * 16 || old.x + long / 2 < 5040 + 4 * 16
}

// The shelf under the lamp, and what the lamp shows of the way up to it.
const underTheSun = [
  at(55, 39, noLadder({ id: 'no-ladder', tall: 13, when: 'home:mines-2' })),
  at(50, 27, note({ id: 'page:nell-10', lies: 'leaning' })),
  at(53, 27, chord({ id: 'chord', reach: 5, w: 18, dx:-8, from: { x: 5040 + 104 * 16, y: 1284 + 36 * 16 } })),
]

export const finds = [
  squares,
  underTheSun,
  at(24, 4, note({ id: 'page:kit-5', lies: 'leaning' })),
  at(149, 13, note({ id: 'page:visitors-3', lies: 'pinned', dx: 14 })),
  at(5, 73, odd({ ...odds.mines, when: bedEmpty })),
  // She sits on the last of the four stones and will not be told that it rings by itself.
  at(97, 43, girlThen({ id: 'girl:mines', does: 'wait', sits: true, face: -1 })),
]
