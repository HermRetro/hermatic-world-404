import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { lever } from '../../kit/parts/switches/lever.js'
import { pigeonCard } from '../parts/cards.js'
import { duet } from '../parts/duet.js'
import { letterbox } from '../parts/letterbox.js'
import { loft, lowest } from '../parts/loft.js'
import { outgoing } from '../parts/post.js'
import { returned } from '../parts/returned.js'
import { express } from '../parts/express.js'
import { tap } from '../parts/tap.js'
import { washing } from '../parts/washing.js'
import { xOf } from '../line.js'
import { papers, people, prints, signs } from '../texts.js'

// Upper Lane. Burl writes to the yellow house and the yellow house is on the train. The post comes past it on
// the arm of the Crossing, but the letterbox hangs too low, because the washing is wet, because it always rains;
// and the rain has a tap.
const tenth = {
  title: papers.tenth.title,
  look: 'letter',
  leaves: [{ text: papers.tenth.text, by: papers.tenth.by }],
}
const [name, ...rest] = prints.address.split('\n')
const nine = {
  title: name,
  look: 'letter',
  leaves: [{ text: rest.join('\n') + '\n\n' + prints.returned }],
}

// He never moves while she looks on, neither out of the one place nor into the other.
const moving = {
  always: true,
  step(it, w) {
    const { land } = it
    if (w.on(land, 'moved') || !w.on(land, 'lane')) return
    const col = (w.hero.x - land.left) / 16
    if (col > 36 && col < 84) return
    if (col > 144 && col < 191) return
    w.set(land, 'moved', true, true)
  },
}

// When the Water stands over the chimney, its cloud goes out by the door.
const chimney = {
  always: true,
  start: (it) => (it.puffs = 0),
  step(it, w, dt) {
    const x = xOf(it.land, 'a') + 296
    const over = Math.abs(x - it.x) < 34
    if (over && !it.over) {
      it.puffs = 1.6
      it.land.state.cloud = w.time + 5
      w.call('steam', it.x, it.y - 180, it, 260)
    }
    it.over = over
    if (it.puffs <= 0) return
    const before = Math.floor(it.puffs / 0.16)
    it.puffs -= dt
    if (Math.floor(it.puffs / 0.16) === before) return
    w.puff({
      x: it.land.left + 188 * 16 + 8,
      y: it.y - 34,
      vx: 26,
      vy: -14,
      spread: 26,
      count: 4,
      life: 1.6,
      colors: ['#d9d3e6', '#a9b4c4', '#c9a0a8'],
    })
  },
}

const knocker = {
  prompt: () => 'Knock',
  reach: 8,
  use(it, w) {
    w.call('knock', it.x, it.y - 30, it, 200)
    w.say(people.odile.knock, it)
    return 'operate'
  },
}
const knock = (col, dx) =>
  at(col, 33, { kind: knocker, id: 'knock-' + col, era: 'now', w: 8, h: 40, dx, free: true })

const { pigeonholes: holes } = prints
const cards = [
  [127, 'A', holes.agnes],
  [129, '4', holes.four],
  [131, 'L', holes.littleWanting],
  [133, 'M', holes.moon],
  [135, 'U', holes.upperLane],
  [137, 'Y', holes.you],
  [139, 'T', prints.underT],
].map(([col, letter, text]) => at(col, 25, pigeonCard({ id: 'card-' + letter, letter, text })))

export const upperLane = [
  at(348, 33, tap({ id: 'tap', text: signs.tap })),
  at(191, 33, washing({ dx: 0 })),
  at(194, 33, letterbox()),
  at(159, 33, outgoing({ paper: tenth })),
  at(51, 33, returned({ id: 'returned', paper: nine })),
  cards,
  at(125, 33, express({ id: 'express', up: 9 })),
  at(156, 33, lever({ id: 'flap-lever', sets: 'flap', style: 'iron', era: 'now' })),
  at(196, 33, label({ text: signs.garden, look: 'stake', era: 'now', free: true })),
  at(...lowest, loft()),
  at(184, 33, { kind: chimney, id: 'cloud', era: 'now', w: 16, h: 16, free: true }),
  at(185, 33, duet()),
  at(10, 10, { kind: moving, id: 'removal', era: 'now', w: 16, h: 16, free: true }),
  knock(172, -10),
  knock(188, -2),
]
