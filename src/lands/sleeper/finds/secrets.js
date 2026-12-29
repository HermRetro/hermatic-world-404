import { at } from '../../kit/place.js'
import { keyhole } from '../../kit/parts/instruments/keyhole.js'
import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { listener } from '../../kit/parts/tapes/listener.js'
import { toy } from '../../kit/parts/toy.js'
import { thermal } from '../../kit/parts/currents/winds.js'
import { drawn } from '../../kit/text/pages.js'
import { prompts } from '../../words.js'
import drawings from '../drawings.js'
import { deckchair, summer } from '../parts/attic.js'
import { clueWall, watcher } from '../parts/clues.js'
import { countingRail } from '../parts/counting.js'
import { cow } from '../parts/cow-hat.js'
import { bells, dreamPanes, staffBed } from '../parts/dreams.js'
import { kennel, paw, squeaker } from '../parts/kennel.js'
import { mist } from '../parts/mist.js'
import { molehill, trapdoor } from '../parts/molehill.js'
import { only } from '../parts/only.js'
import { dinner, mirrored, sideboard } from '../parts/pantry.js'
import { candle, door, sandwiches, treeRoom } from '../parts/picnic.js'
import { riding } from '../parts/riding.js'
import { scale } from '../parts/scale.js'
import { seat } from '../parts/seat.js'
import { toytrain } from '../parts/toytrain.js'
import { agnesTrunk, chuteAndBin, turnip } from '../parts/turnips.js'
import { papers, prints, signs } from '../texts.js'

// Whatever nobody has to find: the rooms behind something, what goes by with the country, and what the passengers
// dream. Each of them can be seen from somewhere before one knows how to get there.
const now = { era: 'now', free: true }
const cards = Object.fromEntries(
  Object.entries(drawn(papers, drawings)).map(([name, { title, ...leaf }]) => [
    name,
    { title, leaves: [leaf] },
  ]),
)
const lines = (text) => {
  const [title, ...rest] = text.split('\n')
  return { title, leaves: rest.join('\n') }
}

// Inside the counter of the Mail Van.
const dogBox = [
  at(133, 33, kennel({ dx: 8 })),
  at(133, 33, toy({ ...squeaker, id: 'dog-ball', word: prompts.press, ...now })),
  at(135, 33, label({ text: signs.dogBox, look: 'brass', up: 32, ...now })),
  at(130, 33, { kind: paw, id: 'paw', w: 12, h: 12, dy: -6, ...now }),
]

// Behind the sideboard of the Dining Car.
const pantry = [
  at(227, 26, {
    kind: { layer: -1, paint: (it, b) => sideboard(b.ctx, it.x, it.y) },
    w: 66,
    h: 48,
    ...now,
  }),
  at(232, 26, { kind: dinner, id: 'dinner', w: 92, h: 30, dx: 8, ...now }),
  at(234, 26, only(label({ text: signs.pantry, look: 'card', up: 38, when: '!arrival', ...now }))),
  at(223, 24, { kind: mirrored, id: 'mirrored', w: 22, h: 34, ...now }),
  at(225, 26, note({ ...cards.list, id: 'marten-list', lies: 'pinned' })),
]

// On the hill, and in the crown of the great tree.
const treeSeat = seat({ id: 'tree-seat', rides: 'crown', along: 71, high: 10, free: true })
// Nailed to the thatch above the door, so it is painted after the house.
const plate = label({ text: signs.treeMat, look: 'brass', ...now })
const doorSign = { ...plate, kind: { ...plate.kind, layer: 4 } }

const outside = [
  at(
    300,
    5,
    riding(toy({ ...sandwiches, id: 'picnic', word: prompts.take, ...now }), { on: 'hill', along: 322 }),
  ),
  // The funnel is warm by itself, and an umbrella is enough.
  at(387, 16, thermal({ id: 'funnel-steam', w: 56, h: 206, source: 'none', ...now })),
  at(
    300,
    9,
    riding({ kind: treeRoom, id: 'tree-room', w: 150, h: 46, era: 'now' }, { on: 'crown', along: 112 }),
  ),
  at(300, 9, treeSeat),
  at(
    300,
    9,
    riding({ kind: candle, id: 'candle', w: 12, h: 30, era: 'now' }, { on: 'crown', along: 100 }),
  ),
  at(
    300,
    9,
    riding(toy({ ...door, id: 'tree-door', word: prompts.knock, ...now }), { on: 'crown', along: 173 }),
  ),
  at(300, 9, riding(doorSign, { on: 'crown', along: 135, up: 16 })),
]

const dreams = [
  at(
    275,
    27,
    listener({ id: 'night-cone',dx:-4, tune: 'nightwatch', look: 'cone', sets: 'quiet', faces: -1, ...now }),
  ),
  at(273, 27, staffBed()),
  at(260, 27, dreamPanes),
  at(275, 33, toy({ ...bells, id: 'bell-board', dy: -26, ...now })),
]

// The Dining Car once there is heat in the pipes, and what somebody else has pinned to its wall.
const dining = [
  at(219, 33, only(mist())),
  at(214, 33, clueWall({ dx: 8, dy: -50 })),
  at(214, 33, watcher()),
]

const baggage = [
  at(299, 33, toytrain({ runs: 'toy-train' })),
  at(299, 33, keyhole({ id: 'toy-key', sets: 'toy-train', seconds: 45, up: 6, era: 'now' })),
  at(317, 33, trapdoor()),
  at(317, 33, molehill({ id: 'molehill', era: 'now' })),
  at(
    317,
    34,
    note({ ...lines(prints.delveCard), id: 'delve-card', look: 'notice', when: 'sample', ...now }),
  ),
  at(319, 33, label({ text: signs.earth, look: 'card', up: 34, dx: -6, ...now })),
]

// What goes down the chute, and who says thank you.
const works = [
  at(352, 33, chuteAndBin()),
  at(349, 31, turnip({ id: 'turnip', era: 'now', free: true, dx: 4 })),
  at(344, 33, agnesTrunk()),
]

// Under the roof of the yellow house lies what she has written to herself.
const attic = [
  at(180, 27, { kind: summer, id: 'summer', w: 196, h: 58, ...now }),
  at(183, 27, toy({ ...deckchair, id: 'deckchair', word: prompts.open, ...now })),
  at(
    179,
    27,
    note({
      ...cards.attic,
      id: 'card-attic',
      look: 'postcard',
      lies: 'leaning',
      sets: 'card-read',
      era: 'now',
    }),
  ),
  at(
    180,
    27,
    note({ ...cards.atticAgain, id: 'card-again', look: 'postcard', when: 'card-read', era: 'now' }),
  ),
]

export const secrets = [
  dogBox,
  pantry,
  outside,
  dreams,
  dining,
  baggage,
  works,
  attic,
  at(43, 33, countingRail()),
  at(300, 33, cow()),
  at(200, 20, scale()),
]
