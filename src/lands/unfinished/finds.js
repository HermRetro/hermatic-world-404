import { cat } from '../kit/parts/creatures/cat.js'
import { girlThen } from '../kit/parts/finds/girl.js'
import { page } from '../kit/parts/finds/page.js'
import { note } from '../kit/parts/notes/note.js'
import { socket } from '../kit/parts/sockets/socket.js'
import { hole } from '../kit/parts/squares/hole.js'
import { square } from '../kit/parts/squares/square.js'
import { at } from '../kit/place.js'
import { stool } from './look/household.js'
import { papers } from './papers.js'
import { calendar, legged, pushed, twelve, unused } from './parts/before.js'
import { cordEnd } from './parts/cord-end.js'
import { dots } from './parts/dots.js'
import { stuck } from './parts/drawers.js'
import { deeds, fireside } from './parts/fireside.js'
import { leaf } from './parts/leaf.js'
import { litter } from './parts/litter.js'
import { moths } from './parts/moths.js'
import { counter, stall } from './parts/stall.js'
import { stamp } from './parts/stamp.js'
import { crack, light, strand } from './parts/strand.js'
import { prints, signs } from './texts.js'

// Everything there is to find besides what the puzzles give. Each has something in the picture that gives it away.
export const finds = [
  // One leaf of the tree is square. Its place is the wide drawer of the chest, and out of that come the moths.
  at(72, 33, leaf({ id: 'square-leaf', art: 'unfinished-1', of: 'tree', to: [28, 32] })),
  at(72, 33, square({ art: 'unfinished-1', gone: true })),
  at(59, 50, stuck({ id: 'stuck-drawer', after: 'home:unfinished-1' })),
  at(59, 50, hole({ art: 'unfinished-1' })),
  at(59, 49, moths({ id: 'moths', after: 'home:unfinished-1' })),

  // Inside the hill, where there was no hill yet: a chair, a candle, and the other end of the line.
  at(56, 31, crack({ dx: 6, long: 14 })),
  at(56, 35, light({ dx: 3 })),
  at(55, 35, stool),
  at(
    56,
    33,
    note({
      id: 'first-sheet',
      look: 'blue',
      lies: 'pinned',
      leaves: papers.firstSheet,
      free: true,
      dx: 6,
    }),
  ),
  at(53, 35, strand({ id: 'white-line', words: prints.hollow, to: [34, -40] })),

  // Somebody else sits at the other end of it and draws.
  at(236, 35, girlThen({ id: 'girl:unfinished', does: 'draw', sits: true, says: undefined })),

  // Too high for the street: the roof of the house is as high as one needs.
  at(194, 23, page({ id: 'page:visitors-8' })),

  at(77, 29, stamp({ id: 'stamp', text: signs.stamp, reply: signs.reply })),

  // The cord of the big lamp has come off its plug. Whoever has a cable can do what the plug did, only the other way.
  at(70, 52, socket({ id: 'lamp-mains', look: 'plate', free: true, gives: 'power' })),
  at(78, 52, socket({ id: 'lamp-cord', look: 'plate', free: true, takes: 'power', sets: 'unplugged' })),
  at(78, 52, cordEnd({ id: 'cord-end', to: [17, -150] })),

  // Woken by a pot, at the window: `outlines/cat.js`.
  at(189, 31, cat({ id: 'cat', gone: true, spots: [[-20 * 16, 64], [-3 * 16, 0]] })), // prettier-ignore

  // A warm place where the great sheet folds over.
  at(37, 8, litter({ id: 'litter', to: [-26, -52, -78] })),

  // The next time she comes, whoever stays has a stall.
  at(168, 35, stall({ id: 'stall', sets: 'stall' })),
  at(166, 35, counter({ id: 'counter', of: 'stall', dx: 8 })),

  // When all of it has ink for good.
  at(151, 35, fireside({ id: 'fireside', dx: 6 })),
  at(87, 32, deeds({ id: 'deeds', places: 5 })),

  at(236, 35, dots({ id: 'dots', to: [10, -5] })),

  // The old page. It was a tidy morning, and there were twelve.
  at(62, 47, { ...twelve }),
  at(72, 45, calendar({ day: prints.inkRoomCalendar })),
  at(69, 53, { ...pushed }),
  at(124, 53, { ...unused }),
  at(91, 49, { ...legged }),
]
